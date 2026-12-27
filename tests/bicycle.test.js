import { test } from 'node:test'
import assert from 'node:assert/strict'
import { release, seatBehind, tandem } from '../worker/tandem.js'
import { ahead, balance, behind, colorAt, colors, drive, gap, isLong, pace, parked, parts, pitch, rackBlocks, rackNear, rackPoint, racks, readBike, rideable, seatedElsewhere, second } from '../src/bicycle-plan.js'
import { Ground, height, roomAt } from '../src/town.js'
import { npcs } from '../src/actors.js'
import { longest, suitPose } from '../src/keeper-look.js'

const run = (p, ride, ground, wish, seconds, more, dt = 1 / 60) => {
  let edge = 0
  for (let t = 0; t < seconds; t += dt) if (drive(p, ride, ground, wish, dt, more).edge) edge += dt
  return edge
}
const start = (x, z, dir = 0) => ({ x, z, dir, room: roomAt(x, z) })

test('a bicycle gathers speed, is faster than running and rolls out slowly', () => {
  const g = new Ground(), p = start(-26, 20), ride = { speed: 0 }
  run(p, ride, g, { x: 0, z: 1 }, .2, { fast: true })
  assert.ok(ride.speed < 1.2)
  run(p, ride, g, { x: 0, z: 1 }, 1.8, { fast: true })
  assert.ok(ride.speed > 6.4 && ride.speed <= pace.fast)
  const z = p.z
  run(p, ride, g, null, .5)
  assert.ok(ride.speed > 4 && p.z > z + 2)
  run(p, ride, g, null, 4)
  assert.equal(ride.speed, 0)
})
test('it turns in a curve, and also right round, without leaving the ground', () => {
  const g = new Ground(), p = start(0, 20), ride = { speed: 0 }
  run(p, ride, g, { x: 0, z: 1 }, 1)
  const before = p.dir
  drive(p, ride, g, { x: 1, z: 0 }, 1 / 60)
  assert.ok(p.dir > before && p.dir < .2)
  run(p, ride, g, { x: 1, z: 0 }, 1)
  assert.ok(Math.abs(p.dir - Math.PI / 2) < .05)
  run(p, ride, g, { x: -1, z: 0 }, 1.5)
  assert.ok(Math.abs(Math.abs(p.dir) - Math.PI / 2) < .05 && Math.sin(p.dir) < 0)
  assert.ok(g.can(p.x, p.z))
})
test('the same way at a low frame rate, and never through a wall', () => {
  const ends = [1 / 120, 1 / 25].map(dt => {
    const g = new Ground(), p = start(-26, 20), ride = { speed: 0 }
    g.block(-26, 30, 6, .2, 2)
    run(p, ride, g, { x: 0, z: 1 }, 4, { fast: true }, dt)
    assert.ok(p.z < 30 && p.z > 28.5)
    assert.ok(ride.speed < 1)
    return p.z
  })
  assert.ok(Math.abs(ends[0] - ends[1]) < .25)
})
test('it comes to rest at the place that was tapped', () => {
  const g = new Ground(), p = start(-26, 20), ride = { speed: 0 }, goal = { x: -24, z: 34 }
  for (let i = 0; i < 600 && Math.hypot(goal.x - p.x, goal.z - p.z) > .26; i++) {
    const wish = { x: goal.x - p.x, z: goal.z - p.z }
    drive(p, ride, g, wish, 1 / 60, { left: Math.hypot(wish.x, wish.z) })
  }
  assert.ok(Math.hypot(goal.x - p.x, goal.z - p.z) <= .26)
  assert.ok(ride.speed < 2.2)
})
test('wheels stay out of the club, off the stairs and the hill, and say so', () => {
  const g = new Ground()
  for (const [x, z, dir, wish] of [[-12.6, -14, -Math.PI / 2, { x: -1, z: 0 }], [3.6, 3.25, Math.PI / 2, { x: 1, z: 0 }]]) {
    const p = start(x, z, dir), edge = run(p, { speed: 0 }, g, wish, 2)
    assert.ok(rideable(p), roomAt(p.x, p.z))
    assert.ok(edge > .45)
  }
  assert.equal(rideable(start(18, 3)), false)
  assert.equal(rideable(start(-54, -33.2)), false)
  assert.equal(rideable(start(55, -22)), false)
  for (const [x, z] of [[0, 13], [-32, -12], [20, 20], [-21.5, 62.4], [-12, -26]]) assert.ok(rideable(start(x, z)), x + ',' + z)
})
test('the way down to the beach can be ridden', () => {
  const p = start(9, 23, Math.PI / 2), g = new Ground()
  run(p, { speed: 0 }, g, { x: 1, z: 0 }, 2)
  assert.equal(p.room, 'sea')
  assert.ok(height(p.x, p.z) < -.4)
})
test('nobody rides while sitting, swimming, fishing, dancing or tipsy', () => {
  for (const o of [{ seat: {} }, { swim: 1 }, { rod: 1 }, { action: 'dance' }, { action: 'sit' }, { tipsy: 1 }, { ticket: 1 }, { activity: {} }, { gear: 1 }, { room: 'inside' }]) assert.ok(seatedElsewhere({ room: 'street', action: 'idle', ...o }))
  assert.equal(seatedElsewhere({ room: 'street', action: 'walk' }), false)
})
test('every rack has its bicycles within reach and keeps off the walks of the residents', () => {
  for (const r of racks) {
    assert.ok(rideable({ ...r, room: roomAt(r.x, r.z) }), r.name)
    parked.forEach((c, i) => {
      if (!c) return
      const at = { ...rackPoint(r, (2 - i) * pitch, 1.95), room: roomAt(r.x, r.z) }
      assert.equal(colorAt(r, at), c)
      assert.equal(rackNear(at), r)
    })
    const g = new Ground()
    for (const b of rackBlocks(r)) g.block(b.x, b.z, b.w, b.d, b.h)
    for (const p of npcs) if (p.tx !== undefined) for (let t = 0; t <= 1; t += .02) {
      const x = p.homeX + (p.tx - p.homeX) * t, z = p.homeZ + (p.tz - p.homeZ) * t
      assert.ok(!g.solids.some(b => Math.abs(x - b.x) < b.w + .32 && Math.abs(z - b.z) < b.d + .32), r.name + ' ' + p.name)
    }
  }
  assert.equal(new Set(parked.filter(Boolean)).size, colors.length - 1)
})
test('the racks stand clear of the soda machines', () => {
  // Where one stands to buy something, from src/streetscape.js.
  for (const [x, z] of [[-2.95, 11.44], [-32.03, 19.13], [3.47, 25.78], [-15.04, -28.85], [-23.69, -3.5]]) for (const r of racks) {
    assert.equal(rackNear({ x, z, room: roomAt(x, z) }), undefined, r.name)
    for (const b of rackBlocks(r)) assert.ok(Math.abs(x - b.x) > b.w / 2 + .5 || Math.abs(z - b.z) > b.d / 2 + .5, r.name)
  }
})
test('the town passes on a bicycle only where one can be ridden', () => {
  const pose = { room: 'street', action: 'walk', seat: -1 }
  assert.deepEqual(readBike({ bike: 2, pace: 5.64, bell: 3 }, pose), { bike: 2, pace: 5.6, bell: 3 })
  assert.deepEqual(readBike({ bike: 1, pace: 99, bell: -4 }, pose), { bike: 1, pace: pace.fast, bell: 0 })
  for (const bike of [0, 9, 1.5, '1', null]) assert.equal(readBike({ bike }, pose), undefined)
  for (const more of [{ room: 'door3' }, { room: 'club' }, { room: 'jinja' }, { swim: 1 }, { seat: 4 }, { action: 'dance' }, { tipsy: 1 }, { rod: 1 }, { gallery: true }]) assert.equal(readBike({ bike: 1 }, { ...pose, ...more }), undefined)
})
test('others ride on between two messages, but not for long', () => {
  const t = { x: 0, z: 0, dir: Math.PI / 2, pace: 6 }
  assert.ok(Math.abs(ahead(t, .2).x - 1.2) < 1e-9)
  assert.ok(ahead(t, 60).x < 3)
  assert.deepEqual(ahead({ ...t, pace: 0 }, 1), { x: 0, z: 0 })
})
test('leaning, steering and climbing follow the way that was ridden', () => {
  const s = {}, dt = 1 / 60
  let dir = 0, x = 0, z = 0
  for (let i = 0; i < 90; i++) { dir += 1.5 * dt; x += Math.sin(dir) * 6 * dt; z += Math.cos(dir) * 6 * dt; balance(s, { x, z, dir }, 0, dt, () => 0) }
  // To the left: the handlebar and the whole machine go that way.
  assert.ok(s.steer > .1 && s.lean > .1)
  assert.ok(Math.abs(s.speed - 6) < .3)
  for (let i = 0; i < 90; i++) { z += 4 * dt; balance(s, { x, z, dir: 0 }, 0, dt, (_, b) => b * .15) }
  assert.ok(Math.abs(s.climb - Math.atan(.15)) < .02)
  balance(s, { x: 50, z, dir: 0 }, 0, dt, () => 0)
  assert.equal(s.gone, 0)
  assert.ok(parts.front[2] - parts.rear[2] > .8)
})

test('the tandem is slow alone, the fastest of all with two, and heavy to turn', () => {
  const long = colors.findIndex(c => c?.long), tops = [false, true].map(both => {
    const g = new Ground(), p = start(-26, 20), ride = { speed: 0 }
    run(p, ride, g, { x: 0, z: 1 }, 2.4, { fast: true, long: true, both })
    return ride.speed
  })
  assert.ok(isLong(long) && parked.includes(long) && !isLong(1) && !isLong(undefined))
  assert.ok(tops[0] < pace.fast && tops[0] > 6 && tops[1] > pace.fast && tops[1] <= pace.both.fast)
  const g = new Ground(), a = start(0, 20), b = start(0, 20)
  drive(a, { speed: 3 }, g, { x: 1, z: 0 }, 1 / 30)
  drive(b, { speed: 3 }, g, { x: 1, z: 0 }, 1 / 30, { long: true })
  assert.ok(b.dir > 0 && b.dir < a.dir * .7)
  assert.equal(readBike({ bike: long, pace: 99 }, { room: 'street', action: 'walk', seat: -1 }).pace, pace.both.fast)
})
test('in a turn the rear wheel of the tandem follows, it does not swing out', () => {
  const g = new Ground(), p = start(0, 20), ride = { speed: 0 }, rear = () => ({ x: p.x + second.rear[2] * Math.sin(p.dir), z: p.z + second.rear[2] * Math.cos(p.dir) })
  run(p, ride, g, { x: 0, z: 1 }, 1, { long: true })
  let worst = 0
  for (let i = 0; i < 120; i++) {
    const from = rear(), dir = p.dir
    drive(p, ride, g, { x: 1, z: 0 }, 1 / 60, { long: true })
    const to = rear()
    worst = Math.max(worst, Math.abs((to.x - from.x) * Math.cos(dir) - (to.z - from.z) * Math.sin(dir)))
  }
  assert.ok(Math.abs(p.dir - Math.PI / 2) < .05)
  assert.ok(worst < .012, worst + '')
})
test('both wheels of the tandem stay on a slope', () => {
  const s = {}
  balance(s, { x: 0, z: 0, dir: 0 }, 0, 1 / 60, (_, z) => z * .15, true)
  for (const z of [parts.front[2], second.rear[2]]) assert.ok(Math.abs(s.y + z * Math.tan(s.climb) - z * .15) < 1e-6)
  assert.ok(Math.abs(behind({ x: 1, z: 2, dir: 0 }).z - 2 + gap) < 1e-9)
})
test('the second saddle: only with a yes, close by, one at a time, and it ends with the ride', () => {
  const long = colors.findIndex(c => c?.long)
  const socket = (id, x, more) => ({
    state: { id, room: 'street', pose: { type: 'pose', id, room: 'street', x, z: 13, dir: 0, seat: -1, action: 'idle', ...more } }, inbox: [],
    deserializeAttachment() { return structuredClone(this.state) },
    serializeAttachment(v) { this.state = structuredClone(v) },
    send(data) { this.inbox.push(JSON.parse(data).act) },
  })
  const a = socket('a', 0, { bike: long }), b = socket('b', 1), c = socket('c', -1), all = [a, b, c], told = []
  const send = (ws, act, id, t) => tandem(ws, ws.deserializeAttachment(), { act, id }, t, all, p => told.push(p))
  const last = ws => ws.inbox.at(-1)
  // Without having been asked nobody is taken along, and a no is a no.
  send(a, 'yes', 'b', 1000)
  assert.equal(b.state.front, undefined)
  send(b, 'ask', 'a', 2000)
  assert.equal(last(a), 'ask')
  send(a, 'no', 'b', 3000)
  assert.equal(last(b), 'no')
  send(a, 'yes', 'b', 3500)
  assert.equal(b.state.front, undefined)
  // Too late, and too far away by now.
  send(b, 'ask', 'a', 5000)
  send(a, 'yes', 'b', 26000)
  assert.equal(b.state.front, undefined)
  send(b, 'ask', 'a', 27000)
  b.state.pose.x = 30
  send(a, 'yes', 'b', 28000)
  assert.equal(last(a), 'gone')
  b.state.pose.x = 1
  send(b, 'ask', 'a', 30000)
  send(c, 'ask', 'a', 30100)
  send(a, 'yes', 'b', 31000)
  assert.equal(last(b), 'ride')
  assert.equal(last(a), 'on')
  assert.equal(b.state.front, 'a')
  assert.equal(told.at(-1).behind, 'a')
  // One place only.
  send(a, 'yes', 'c', 32000)
  assert.equal(c.state.front, undefined)
  send(c, 'ask', 'a', 33000)
  assert.equal(last(c), 'no')
  // A message from before the answer is forgiven for a moment.
  const s = b.deserializeAttachment()
  assert.equal(seatBehind(s, {}, all, 31500), 'a')
  assert.equal(seatBehind(s, { behind: true }, all, 60000), 'a')
  assert.equal(seatBehind(s, {}, all, 60000), undefined)
  release('a', all)
  assert.equal(b.state.front, undefined)
  assert.equal(b.state.pose.behind, undefined)
  // Nobody asks for a place on an ordinary bicycle, from a seat, or while tipsy.
  for (const [who, more] of [[a, { bike: 1 }], [b, { seat: 3 }], [b, { tipsy: 1 }], [b, { bike: 2 }]]) {
    const keep = who.state.pose
    who.state.pose = { ...keep, ...more }
    b.state.nextRide = 0
    b.state.ride = undefined
    send(b, 'ask', 'a', 70000)
    assert.equal(b.state.ride, undefined)
    who.state.pose = keep
  }
})

test('the short legs of the suit stay short on the pedals', () => {
  for (const side of [true, false]) for (let a = 0; a < 6.3; a += .3) {
    // Feet wherever the pedals may be, also far below.
    const p = [95, 127, 0, 0, 130, 130, 95, 127, 0, 0, 130, 130, 120 + 25 * Math.sin(a), 220 + 40 * Math.cos(a), 120 - 25 * Math.sin(a), 220 - 40 * Math.cos(a)]
    suitPose(p, { ride: { hands: [], feet: [] } }, null, side, false, 0)
    for (const i of [12, 14]) {
      const s = i === 12 ? -1 : 1, l = Math.hypot(p[i] - (side ? 107 + s * 2 : 96 + s * 20.5), p[i + 1] - 183)
      assert.ok(l <= longest && Number.isFinite(l), l + '')
    }
  }
  assert.ok(longest < 30)
})
