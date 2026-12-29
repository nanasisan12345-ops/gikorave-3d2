import test from 'node:test'
import assert from 'node:assert/strict'
import { RoomLive } from '../worker/live.js'
import { TurnPool } from '../worker/turn.js'
import { acoustics, venue, viewerLimit, listenRadius, leaveRadius } from '../src/live-rooms.js'
import { selectedPair, quality } from '../src/live-peer.js'
import { roomAt } from '../src/town.js'

test('broadcast slots are opt-in and do not extend into adjacent streets or unrelated bars', () => {
  for (const room of ['street', 'stairs', 'club', 'arcade', 'door0', 'door8', 'door18', 'door99', '__proto__'])
    assert.equal(venue(room), undefined)
  assert.deepEqual(['hill','plaza','door62','door17','island','sea'].map((id) => venue(id).channels), [2,3,3,2,1,1])
  assert.equal(viewerLimit(true), 5)
  assert.equal(viewerLimit(false), 20)
})

test('mix follows camera direction, occlusion, distance and simultaneous listeners', () => {
  const mix = (x, blocked = false, count = 1) => acoustics(x, 0, { x: 1, z: 0 }, blocked, count)
  assert.ok(mix(-4).pan < 0 && mix(4).pan > 0)
  assert.equal(mix(1).gain, 1)
  assert.equal(mix(4,false,4).gain, mix(4).gain / 2)
  assert.ok(mix(4,true).cutoff < mix(4).cutoff && mix(4,true).gain < mix(4).gain)
  assert.ok(mix(3).gain > mix(7).gain && mix(7).gain > mix(listenRadius).gain)
  assert.ok(listenRadius < 12 && leaveRadius > 12)
  assert.equal(mix(12).gain, 0)
})

test('diagnostics retain candidate types without network addresses and cap video bitrate', async () => {
  const data = new Map([
    ['p', { type: 'candidate-pair', localCandidateId: 'a', remoteCandidateId: 'b', currentRoundTripTime: 0.2 }],
    ['t', { type: 'transport', selectedCandidatePairId: 'p' }],
    ['a', { candidateType: 'relay', address: 'private' }],
    ['b', { candidateType: 'host', ip: 'private' }],
  ])
  const stats = await selectedPair({ getStats: async () => data })
  assert.equal(stats.local, 'relay')
  assert.equal(stats.remote, 'host')
  assert.ok(!JSON.stringify(stats).includes('private'))
  assert.deepEqual(quality(), [640000, 1, 15])
  assert.ok(quality(350000)[0] < quality(700000)[0] && quality(1000000, 1)[1] > 1)
})

test('Metered quota is checked before issuing a short-lived TURN login, without returning API keys', async () => {
  let now = 1000, used = 0, created = 0
  const pool = new TurnPool('test-only', async (url, options) => {
    if (options.method === 'GET') {
      assert.match(url, /current_usage\?secretKey=/)
      return { ok: true, json: () => ({ quotaInGB: 0.5, usageInGB: used }) }
    }
    created++
    const { expiryInSeconds } = JSON.parse(options.body)
    assert.equal(expiryInSeconds, 900)
    return { ok: true, json: () => ({ username: 'temporary', password: 'short', apiKey: 'sensitive', expiryInSeconds }) }
  }, () => now)
  const sessions = await Promise.all([pool.prepare(), pool.prepare()])
  assert.equal(created, 1)
  assert.equal(sessions[0].available, now + 120000)
  assert.equal(sessions[0].expires, now + 900000)
  assert.doesNotMatch(JSON.stringify(sessions), /sensitive|test-only/)
  const [{ urls }] = sessions[0].iceServers
  assert.ok(urls.some((s) => s.endsWith('transport=udp')))
  assert.ok(urls.some((s) => s.startsWith('turns:') && s.endsWith('443?transport=tcp')))
  now += 35000
  used = 0.4
  assert.equal((await pool.prepare()).reason, 'quota')
  used = undefined
  now += 35000
  assert.equal((await pool.prepare()).reason, 'unsafe')
  assert.equal((await new TurnPool().prepare()).reason, 'unconfigured')
  assert.equal((await new TurnPool('test', async () => { throw Error() }).prepare()).reason, 'provider')
})

test('only usage reads retry, and the issuance cooldown survives hibernation without storing credentials', async () => {
  const saved = new Map()
  const storage = { get: key => saved.get(key), put: (key, value) => saved.set(key, value) }
  let reads = 0, writes = 0
  const request = async (_, options) => {
    if (options.method === 'GET') {
      if (!reads++) throw Error('connection')
      return { ok: true, json: () => ({ quotaInGB: 0.5, usageInGB: 0.05 }) }
    }
    writes++
    return { ok: true, json: () => ({ username: 'user', password: 'short', expiryInSeconds: 900 }) }
  }
  const pool = () => new TurnPool('test', request, () => 20000, storage)
  assert.ok((await pool().prepare()).iceServers)
  assert.equal(reads, 2)
  assert.deepEqual([...saved], [['turnNextIssue', 140000]])
  assert.equal((await pool().prepare()).reason, 'rate')
  assert.equal(writes, 1)
})

test('direct calls never contact the relay provider', () => {
  let requests = 0
  const { watch, host } = fixture({ prepare() { requests++ } })
  const guest = watch('direct')
  const { token } = guest.last('watching')
  guest.op('retry', { token, round: 0 })
  directExchange(host, guest, token)
  guest.op('ready', { token, round: 1 })
  assert.equal(requests, 0)
})

function fixture(turn) {
  const sockets = []
  const town = {
    members: () => sockets, ctx: { waitUntil() {} },
    broadcast: (message) => sockets.forEach((s) => s.inbox.push(message)),
  }
  const live = new RoomLive(town, turn)
  const join = (id, room = 'plaza') => {
    const socket = {
      m: { id, room, pose: { x: 0, z: -6 } }, inbox: [],
      send(raw) { this.inbox.push(JSON.parse(raw)) },
      serializeAttachment(data) { this.m = structuredClone(data) },
      deserializeAttachment() { return structuredClone(this.m) },
      op(op, data) { return live.handle(this, this.deserializeAttachment(), { op, ...data }, Date.now()) },
      last(op) { return this.inbox.findLast((m) => m.op === op) },
    }
    sockets.push(socket)
    return socket
  }
  const host = join('host')
  host.op('start', { channel: 2 })
  const watch = (id) => {
    const p = join(id)
    p.op('watch', { host: 'host', video: false })
    return p
  }
  return { live, host, watch, join }
}

function directExchange(host, guest, token) {
  const sdp = 'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\na=sendonly\r\n'
  host.op('offer', { token, round: 1, sdp })
  guest.op('answer', { token, round: 1, sdp: sdp.replace('sendonly', 'recvonly') })
}

test('a retry without a direct exchange cannot obtain TURN credentials', async () => {
  const { watch } = fixture()
  const guest = watch('guest')
  const { token } = guest.last('watching')
  await guest.op('retry', { token, round: 0 })
  await guest.op('retry', { token, round: 1 })
  assert.equal(guest.last('ended').reason, 'negotiation')
})

test('paired trickle signaling rejects outsiders, old generations and duplicate restart requests', async () => {
  const { host, watch, join } = fixture()
  const guest = watch('guest'), other = join('other')
  const { token } = guest.last('watching')
  const sdp = 'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\na=sendonly\r\n'
  other.op('offer', { token, round: 0, sdp })
  assert.ok(!guest.last('offer'))
  host.op('offer', { token, round: 0, sdp })
  assert.equal(guest.last('offer').sdp, sdp)
  const candidates = [{ candidate: 'candidate:1 typ host', sdpMLineIndex: 0 }]
  host.op('ice', { token, round: 0, candidates })
  assert.deepEqual(guest.last('ice').candidates, candidates)
  await guest.op('retry', { token, round: 0 })
  await host.op('retry', { token, round: 0 })
  assert.equal(guest.m.links[0].round, 1)
  host.op('ice', { token, round: 0, candidates })
  assert.equal(guest.inbox.filter((m) => m.op === 'ice').length, 1)
  directExchange(host, guest, token)
  await guest.op('retry', { token, round: 1 })
  assert.equal(guest.last('ended').reason, 'unconfigured')
  assert.equal(guest.m.links.length, 0)
  assert.equal(host.m.channel, 2)
})

test('only three relay pairs at once, and quota loss affects neither direct viewers nor the broadcast', async () => {
  const turn = { check: async () => 'quota', prepare: async () => ({
    available: Date.now(), expires: Date.now() + 900000, iceServers: [{ username: 'temporary' }],
  }) }
  const { live, watch, host } = fixture(turn)
  const direct = watch('direct')
  for (let n = 0; n < 4; n++) {
    const guest = watch('relay' + n)
    const { token } = guest.last('watching')
    await guest.op('retry', { token, round: 0 })
    directExchange(host, guest, token)
    await guest.op('retry', { token, round: 1 })
    if (n < 3) assert.ok(guest.last('retry').iceServers)
    else assert.equal(guest.last('ended').reason, 'relayFull')
  }
  await live.alarm(Date.now())
  assert.equal(host.inbox.filter((m) => m.op === 'drop' && m.reason === 'quota').length, 3)
  assert.equal(host.m.channel, 2)
  assert.equal(direct.m.links.length, 1)
  assert.ok(!JSON.stringify(direct.inbox).includes('temporary'))
})

test('no TURN response survives a move while waiting for the provider', async () => {
  const request = Promise.withResolvers()
  const { watch, host } = fixture({ prepare: () => request.promise })
  const guest = watch('guest')
  const { token } = guest.last('watching')
  await guest.op('retry', { token, round: 0 })
  directExchange(host, guest, token)
  const pending = guest.op('retry', { token, round: 1 })
  guest.op('room', { room: 'hill' })
  request.resolve({ iceServers: [{ username: 'temporary' }] })
  await pending
  assert.equal(guest.m.room, 'hill')
  assert.ok(!JSON.stringify(guest.inbox).includes('temporary'))
})

test('the relay accepts every room and every outdoor area a player can walk into', async () => {
  const { rooms: indoors } = await import('../src/room-list.js'), rooms = new Set(indoors.map(r => r.id))
  for (let x = -79; x <= 79; x++) for (let z = -109; z <= 119; z++) rooms.add(roomAt(x, z))
  assert.ok(rooms.has('jinja') && rooms.has('sea') && rooms.has('island'))
  const live = new RoomLive({ members: () => [], broadcast: () => {} }, {})
  for (const room of rooms) {
    // Indoors the client announces the door it used, never the bare word.
    if (room === 'inside') continue
    let state = { id: 'walker' }
    const sent = []
    const ws = { serializeAttachment: (m) => { state = m }, deserializeAttachment: () => state, send: (s) => sent.push(JSON.parse(s)) }
    live.handle(ws, state, { op: 'room', room }, 0)
    assert.equal(state.room, room)
    assert.ok(sent.every((m) => m.op !== 'error'), room)
  }
})
