import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aboard, boarding, crossing, duration, landing, sail, stop, timetable } from '../src/cruise.js'
import { passengers } from '../src/passengers.js'
import { ferry } from '../worker/ferry.js'
import { RoomLive } from '../worker/live.js'

const start = 1_800_000_000_000, dep = start + boarding
function fixture() {
  const sockets = []
  const town = {
    departure: 0, writes: 0, members: () => sockets,
    startVoyage(t) { this.departure = t; this.writes++ },
    broadcast(m) { for (const s of sockets) s.messages.push(m) },
  }
  town.live = new RoomLive(town, {})
  function join(id, point = landing(0, false)) {
    const ws = {
      state: { id, room: point.room, pose: { ...point, type: 'pose', id } }, messages: [],
      deserializeAttachment() { return structuredClone(this.state) },
      serializeAttachment(state) { this.state = structuredClone(state) },
      send(text) { this.messages.push(JSON.parse(text)) },
      request(op, t) { ferry(town, this, this.deserializeAttachment(), op, t) },
      live(op, data = {}) { town.live.handle(this, this.deserializeAttachment(), { op, ...data }, start) },
    }
    sockets.push(ws)
    return ws
  }
  return { join, town, sockets }
}

test('exact phase boundaries, continuous dock positions and no unscheduled departures', () => {
  assert.equal(timetable(0, start).phase, 'port')
  for (const [offset, phase] of [[-boarding, 'boarding'], [0, 'out'], [crossing, 'island'],
    [crossing + stop, 'back'], [duration, 'port']]) {
    const now = dep + offset
    assert.equal(timetable(dep, now).phase, phase)
    const a = sail(dep, now - 1), b = sail(dep, now)
    assert.ok(Math.hypot(a.x-b.x, a.z-b.z, a.yaw-b.yaw) < .0001)
  }
  assert.deepEqual(sail(dep, start), sail(dep, dep + duration + 1234))
  assert.deepEqual(sail(dep, dep + crossing), sail(dep, dep + crossing + stop - 1))
})

test('concurrent reservations share one departure, reject excess requests and release disconnected seats', () => {
  const { join, town, sockets } = fixture()
  const far = join('far', { x: 18, z: 11, room: 'sea' })
  far.request('board', start)
  assert.equal(town.departure, 0)
  const crew = Array.from({ length: 5 }, (_, i) => join(i + 1))
  for (const ws of crew) ws.request('board', start)
  assert.equal(town.writes, 1)
  assert.equal(town.departure, dep)
  assert.deepEqual(crew.map(s => s.state.pose.ticket?.seat), [0,1,2,3,undefined])
  assert.match(crew[4].messages.at(-1).error, /満席/)
  sockets.splice(sockets.indexOf(crew[2]), 1)
  crew[4].request('board', start + 600)
  assert.equal(crew[4].state.pose.ticket.seat, 2)
  const late = join('late')
  late.request('board', dep + 1000)
  assert.equal(late.state.pose.ticket, undefined)
  crew[0].request('leave', dep + 1500)
  assert.equal(crew[0].state.room, 'sea')
  assert.equal(crew[0].state.pose.ticket, undefined)
  late.request('board', dep + duration)
  assert.equal(town.writes, 2)
  assert.equal(late.state.pose.ticket.seat, 0)
  assert.equal(aboard(crew[1].state.pose.ticket, town.departure, dep + duration), false)
})

test('island landing opens exactly one channel, boarding stops the broadcast and frees viewer links', () => {
  const { join } = fixture()
  const host = join('host'), viewer = join('watcher')
  for (const ws of [host,viewer]) ws.request('board', start)
  for (const ws of [host,viewer]) {
    ws.request('leave', dep + crossing)
    assert.equal(ws.state.room, 'island')
    assert.equal(ws.state.pose.ticket, undefined)
  }
  host.live('start', { channel: 2 })
  assert.ok(!host.state.casting)
  host.live('start', { channel: 1 })
  assert.equal(host.state.casting, 1)
  viewer.live('start', { channel: 1 })
  assert.ok(!viewer.state.casting)
  viewer.live('watch', { host: 'host', video: false })
  assert.equal(viewer.state.links.length, 1)
  host.request('board', dep + crossing + 2000)
  assert.equal(host.state.room, 'sea')
  assert.ok(!host.state.casting)
  assert.equal(viewer.state.links.length, 0)
  host.live('start', { channel: 1 })
  assert.ok(!host.state.casting)
  viewer.request('board', dep + crossing + 3000)
  assert.deepEqual([host,viewer].map(s => s.state.pose.ticket.seat), [0,1])
})

test('a missed crossing can be recalled once from the island without replacing a running voyage', () => {
  const { join, town } = fixture()
  const guest = join('islander', landing(1,true))
  guest.request('call', start)
  guest.request('call', start + 2000)
  assert.equal(town.writes, 1)
  assert.equal(town.departure, start)
  guest.request('board', start + crossing + 1000)
  assert.equal(guest.state.pose.ticket.dep, start)
})

test('offline ride follows the clock, manual early exit and lost connections always land on dry ground', () => {
  let clock = start
  const player = { ...landing(0,false) }
  const ride = passengers(player, {
    now: () => clock, send: () => false, changed() {}, place() {}, toast() {},
  })
  ride.context().use()
  assert.equal(player.ticket.dep, dep)
  clock = dep + 10000
  ride.context().use()
  assert.equal(player.ticket, null)
  assert.equal(player.x, 39.29)
  clock = dep + duration
  ride.context().use()
  clock = ride.departure + crossing
  ride.context().use()
  assert.equal(player.room, 'island')
  clock += stop + crossing
  assert.match(ride.context().label, /迎え/)
  ride.context().use()
  clock += crossing
  ride.context().use()
  assert.equal(player.room, 'sea')
  assert.ok(player.ticket)
  ride.disconnect()
  assert.equal(player.ticket, null)
  assert.ok(player.x < 42 && player.x > 38)
})

test('the seaside has a single broadcast channel and boarding releases it', () => {
  const { join } = fixture()
  const host = join('steps', {room:'sea', x:33.28, z:5.78})
  host.live('start', {channel:1})
  assert.equal(host.state.casting,1)
  host.state.pose = landing(0,false)
  host.request('board',start)
  assert.ok(!host.state.casting)
  assert.ok(host.state.pose.ticket)
})
