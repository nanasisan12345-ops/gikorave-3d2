import test from 'node:test'
import assert from 'node:assert/strict'
import { RoomLive } from '../worker/live.js'
import { TurnPool } from '../worker/turn.js'
import { edge, hears, mayHear, streamAreaName, venue, viewerLimit } from '../src/live-rooms.js'
import { selectedPair, quality } from '../src/live-peer.js'
import { roomAt } from '../src/town.js'

test('broadcast slots are opt-in and do not extend into adjacent streets or unrelated bars', () => {
  for (const room of ['street', 'stairs', 'club', 'arcade', 'door0', 'door8', 'door18', 'door99', '__proto__'])
    assert.equal(venue(room), undefined)
  assert.deepEqual(['hill','plaza','door62','door17','island','sea'].map((id) => venue(id).channels), [2,3,3,2,1,1])
  assert.equal(viewerLimit(true), 5)
  assert.equal(viewerLimit(false), 20)
})

test('a broadcast is heard in the whole room, and outdoors as far as its square or quay goes', () => {
  const at = (x, z) => ({ x, z })
  for (const room of ['door62', 'door17', 'door90']) assert.ok(hears(room, at(-9, -98), at(9, -82)), room)
  assert.ok(hears('hill', at(14.2, 7), at(21.8, 0)) && hears('island', at(55, -14), at(50, -30)))
  // The fountain: from one end of the square to the other, not in the street north of it.
  assert.ok(hears('plaza', at(-12, -1), at(10, -30)))
  assert.ok(!hears('plaza', at(0, -14), at(0, -32)) && hears('plaza', at(0, -60), at(-5, -35)))
  assert.deepEqual([at(0, -14), at(0, -40)].map(p => streamAreaName('plaza', p)), ['噴水広場', '北通り'])
  // By the sea: the quay, the sand and the grounds of the hotel.
  assert.ok(hears('sea', at(25, -20), at(41, 14)) && !hears('sea', at(25, 0), at(15, 0)))
  assert.deepEqual([at(30, 11), at(15, -13), at(20, 90)].map(p => streamAreaName('sea', p)), ['ギコシーサイド', '浜', 'ホテルのまわり'])
  assert.equal(streamAreaName('door62', at(0, -90)), '開発局')
  // A step over the edge keeps the line, but not the sound.
  assert.ok(!hears('plaza', at(0, -14), at(0, -33)) && hears('plaza', at(0, -14), at(0, -33), edge) && !hears('plaza', at(0, -14), at(0, -35), edge))
})

test('the server lets in whoever may hear it on the page, also a moment late or below the lookout', () => {
  const at = (x, z) => ({ x, z })
  for (const x of [-12, 0, 9]) for (const z of [-30, -14, -1]) for (const far of [-30.9, -5]) assert.ok(mayHear('plaza', at(x, z), at(-x / 2, far)))
  assert.ok(mayHear('plaza', at(0, -32), at(0, -14)) === true && !mayHear('plaza', at(0, -45), at(0, -14)))
  // Under the lookout one stands on the beach, though the wire says far out at sea.
  assert.ok(mayHear('sea', at(16.5 + 45, 3), at(15, -14)) && !mayHear('sea', at(16.5 + 45, 3), at(35, 11)))
})

test('a voice keeps its volume, comes from the middle, and has no boom; singing is left alone', async () => {
  const made = []
  const node = type => { const n = { type, frequency: {}, gain: { set: [], setTargetAtTime(v) { this.set.push(v) } }, connect(to) { n.to = to; return to }, disconnect() { n.off = true } }; made.push(n); return n }
  const context = { state: 'running', currentTime: 0, destination: { type: 'out' }, createGain: () => node('gain'), createBiquadFilter: () => node('filter'), createMediaStreamSource: () => node('in') }
  globalThis.document = { createElement: () => ({ setAttribute() {}, play: async () => {}, pause() {}, remove() {} }) }
  const { listen } = await import('../src/live-mix.js'), stream = { getAudioTracks: () => [1], getTracks: () => [] }, parent = { append() {} }
  const line = () => { const names = []; for (let n = made.find(n => n.type === 'in'); n; n = n.to) names.push(n.type); return names }
  const voice = listen(stream, false, context, parent, () => {})
  assert.deepEqual(line(), ['in', 'highpass', 'highshelf', 'gain', 'out'])
  const gain = made.find(n => n.type === 'gain')
  assert.deepEqual([gain.channelCount, gain.channelCountMode, gain.gain.value], [1, 'explicit', 0])
  voice.update(.6); voice.update(0)
  assert.deepEqual(gain.gain.set, [.6, 0])
  voice.dispose()
  assert.ok(made.every(n => n.off))
  made.length = 0
  listen(stream, false, context, parent, () => {}, true)
  assert.deepEqual(line(), ['in', 'gain', 'out'])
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
