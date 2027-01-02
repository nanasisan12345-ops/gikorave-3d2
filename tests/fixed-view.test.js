import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { Ground } from '../src/town.js'
import { cellOf, createFixed, fit, lenses, parts, stands } from '../src/fixed-view.js'

const flat = () => 0, room = (x = 6.4, z = 6) => Object.assign(new Ground(), { bounds: { x, z } })
const shown = (camera, x, y, z) => { const v = new Vector3(x, y, z).project(camera); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1 }

test('a length is divided into equal places, and everybody is in one of them', () => {
  assert.equal(parts(13, 19), 1)
  assert.equal(parts(13, 7.6), 2)
  for (let v = -6.5; v <= 6.5; v += .25) { const c = cellOf(v, -6.5, 13, 7.6); assert.ok(Math.abs(v - c.mid) <= c.half + 1e-9); assert.ok(c.i === 0 || c.i === 1) }
})

test('the whole place is in the picture, free of the buttons, on a wide screen and on a phone', () => {
  for (const [aspect, tall, low, high] of [[1.6, false, -.85, .85], [2.1, false, -.85, .85], [.46, true, -.51, .75], [.56, true, -.51, .75]]) for (const yaw of [.55, -.55, 2.6, 0, Math.PI]) for (const slope of [.62, .95, 1.15]) {
    const camera = new PerspectiveCamera(lenses.room, aspect, .06, 310), s = fit(camera, { x: 2, y: 1, z: -90, w: 3.7, d: 3.7, h: 2.2 }, yaw, slope, tall), v = new Vector3()
    camera.position.copy(s.eye); camera.lookAt(s.look); camera.updateMatrixWorld()
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const h of [0, 2.2]) { v.set(2 + a * 3.7, 1 + h, -90 + b * 3.7).project(camera); assert.ok(Math.abs(v.x) < 1 && v.y > low - .06 && v.y < high + .06, [aspect, yaw, slope, v.x, v.y].join()) }
  }
})

test('in a room the picture stands still while somebody walks from corner to corner', () => {
  const fixed = createFixed(), camera = new PerspectiveCamera(54, 1.6, .06, 310), ground = room(), inside = { plan: { i: 2 } }
  let first = null
  for (let k = 0; k <= 40; k++) {
    const at = { x: -5.5 + k * .275, y: 0, z: -95 + k * .25 }
    assert.equal(fixed.frame(camera, { ground, inside, at, level: flat, tall: false }, .05), true)
    first ??= camera.matrixWorld.toArray()
    assert.deepEqual(camera.matrixWorld.toArray(), first)
    assert.ok(shown(camera, at.x, .7, at.z))
  }
  assert.ok(fixed.away > 5)
  // The two near walls go, the far ones and the floor stay.
  const planes = fixed.cut(false), seen = (x, y, z) => planes.every(p => p.distanceToPoint(new Vector3(x, y, z)) >= 0)
  assert.ok(seen(0, 0, -90) && seen(-6.3, 1.5, -92) && seen(1, 2, -95.9))
  assert.ok(!seen(6.5, 1, -90) && !seen(0, 1, -83.9))
  fixed.leave()
  assert.equal(fixed.cut(false), null)
})

test('on a phone a room is seen in parts, and the picture changes only well beyond the edge', () => {
  const fixed = createFixed(), camera = new PerspectiveCamera(54, .46, .06, 310), ground = room(), inside = { plan: { i: 2 } }, seen = []
  for (const x of [-4, -2, .4, .8, 1.4, .4, -.4, -1.4]) { fixed.frame(camera, { ground, inside, at: { x, y: 0, z: -92 }, level: flat, tall: true }, .05); seen.push(+camera.position.x.toFixed(3)) }
  assert.equal(new Set(seen).size, 2)
  assert.deepEqual(seen.map(v => v === seen[0]), [true, true, true, true, false, false, false, true])
})

test('where a wall hides somebody another camera is taken, and where none helps the usual view goes on', () => {
  const camera = new PerspectiveCamera(54, 1.6, .06, 310), inside = { plan: { i: 2 } }, at = { x: 0, y: 0, z: -90 }
  const ground = room(); ground.block(1, -89.3, 5, .3, 6, 0)
  const fixed = createFixed(); let ok
  for (let k = 0; k < 20; k++) ok = fixed.frame(camera, { ground, inside, at, level: flat, tall: false }, .05)
  assert.ok(ok && Math.cos(fixed.yaw) < 0)
  const pit = room(); for (const [x, z, w, d] of [[.6, 0, .3, 3], [-.6, 0, .3, 3], [0, .6, 3, .3], [0, -.6, 3, .3]]) pit.block(x, z - 90, w, d, 9, 0)
  const none = createFixed()
  for (let k = 0; k < 20; k++) ok = none.frame(camera, { ground: pit, inside, at, level: flat, tall: false }, .05)
  assert.equal(ok, false)
  assert.equal(none.away, 0)
  // On a stair outside the room as well.
  assert.equal(createFixed().frame(camera, { ground: room(), inside, at: { x: 0, y: 2, z: -80 }, level: flat, tall: false }, .05), false)
})

test('whoever rides, swims or looks through something is followed as usual', () => {
  for (const more of [{}, { action: 'dance' }, { seat: { slot: { kind: 'ベンチ' } } }]) assert.equal(stands(more), true)
  for (const more of [{ swim: 1 }, { bike: 2 }, { behind: {} }, { front: {} }, { ticket: {} }, { activity: {} }, { gallery: true }, { dj: true }, { photo: {} }, { seat: { slot: { ride: true } } }]) assert.equal(stands(more), false)
})
