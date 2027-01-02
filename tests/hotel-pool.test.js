import test from 'node:test'
import assert from 'node:assert/strict'
import { basin, bath, inPool, isHotel, onHotel, poolExits, poolPoint, poolRoute, poolside, toTown } from '../src/hotel-plan.js'
import { waterAt, wetPose, swimY } from '../src/swimming.js'
import { roomAt } from '../src/town.js'

const at = (u, v) => toTown(u, v), pose = (p, more) => ({ room: 'sea', seat: -1, swim: 1, ...p, ...more })
const swimTo = (from, to) => {
  const p = { ...from }
  for (const q of poolRoute(from, to)) for (let i = 0; i < 1500 && Math.hypot(q.x - p.x, q.z - p.z) > .1; i++) {
    const d = Math.hypot(q.x - p.x, q.z - p.z)
    basin.advance(p, (q.x - p.x) / d * .06, (q.z - p.z) / d * .06)
    assert.ok(inPool(p.x, p.z), 'never through a wall')
  }
  return Math.hypot(to.x - p.x, to.z - p.z)
}

test('the pool is water, the deck beside it is not, and nobody is in both', () => {
  for (const [u, v] of [[12, 18], [18.5, 19.1], [25, 18], [28, 18]]) { const p = at(u, v); assert.ok(inPool(p.x, p.z), u + ',' + v); assert.equal(roomAt(p.x, p.z), 'sea'); assert.ok(isHotel(p.x, p.z)) }
  for (const [u, v] of [[14, 15.7], [8.8, 18], [18.5, 17], [14, 20.6], [14, 10], [NaN, 3]]) { const p = at(u, v); assert.ok(!inPool(p.x, p.z), u + ',' + v) }
  for (let u = 8; u < 31; u += .3) for (let v = 15; v < 21; v += .3) { const p = at(u, v); assert.ok(!(inPool(p.x, p.z) && onHotel(p.x, p.z, .1))) }
  assert.ok(!inPool(40, 34) && !inPool(0, 0))
})

test('one swims from end to end, round the fire as well', () => {
  const places = [[10.4, 17.2], [12, 19.3], [16.6, 17.1], [18.5, 19.2], [20.4, 17.1], [26, 17.3], [28.4, 18.3]].map(p => at(...p))
  for (const a of places) for (const b of places) if (a !== b) assert.ok(swimTo(a, b) < .12, JSON.stringify([a, b]))
})

test('wherever one is, the nearest water is water and one can climb out again', () => {
  for (let u = 9; u < 30; u += .7) for (const v of [15.7, 17, 18.4, 19.8]) {
    const p = at(u, v), w = poolPoint(p.x, p.z)
    assert.ok(inPool(w.x, w.z))
    const out = poolExits(w.x, w.z).find(q => onHotel(q.x, q.z, .3))
    assert.ok(out && Math.hypot(out.x - w.x, out.z - w.z) < 6 && poolside(out.x, out.z) < 1.25, u + ',' + v)
  }
})

test('the server takes a swimmer in the pool, but no diver, and the sea is as it was', () => {
  const p = at(14, 18), deck = at(14, 15.7)
  assert.ok(wetPose(pose(p)))
  assert.ok(!wetPose(pose(p, { swim: 2 })) && !wetPose(pose(deck)) && !wetPose(pose(p, { room: 'plaza' })) && !wetPose(pose(p, { seat: 3 })))
  assert.ok(!waterAt(p.x, p.z))
  assert.ok(wetPose(pose({ x: 44, z: 34 })) && wetPose(pose({ x: 44, z: 34 }, { swim: 2 })))
  assert.equal(swimY(1, 44, 34), -1.35)
  // The body is under the water, the feet above the tiles.
  assert.ok(swimY(1, p.x, p.z) + .17 > bath.bed && swimY(1, p.x, p.z) + .17 < bath.level)
})
