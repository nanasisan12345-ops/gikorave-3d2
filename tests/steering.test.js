import test from 'node:test'
import assert from 'node:assert/strict'
import { loadModel } from '../tools/model.mjs'
import { createSteering } from '../src/steering.js'
import { createOrbit } from '../src/camera.js'
import { Ground, height } from '../src/town.js'
import { rooms } from '../src/room-list.js'

globalThis.Path2D = class {}
globalThis.document = {
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}) }) }),
}
const { T, Kit } = await import('../src/art.js')
const near = (a, b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1e-9, JSON.stringify([a, b]))
const away = (yaw) => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) })

test('a held key keeps its heading while the camera steps aside', () => {
  const steer = createSteering()
  for (const shown of [.5, .9, 1.6, 2.4, -2.9]) near(steer(0, -1, .5, shown), away(.5))
})

test('a newly pressed key follows the picture, and letting go starts afresh', () => {
  const steer = createSteering()
  near(steer(0, -1, .5, .5), away(.5))
  steer(0, 0, .5, 1.7)
  near(steer(0, -1, .5, 1.7), away(1.7))
  near(steer(0, -1, .5, .5), away(1.7))
  // Adding a second key looks at the screen again.
  near(steer(1, -1, .5, .5), { x: Math.cos(.5) - Math.sin(.5), z: -Math.cos(.5) - Math.sin(.5) })
})

test('turning the view turns the walk, and a hair of sway does not', () => {
  const steer = createSteering()
  near(steer(0, -1, 0, .2), away(0))
  near(steer(0, -1, .4, .6), away(.4))
  near(steer(0, 1, Math.PI, -Math.PI + .1), { x: -away(Math.PI).x, z: -away(Math.PI).z })
})

test('narrow places keep the view in the walking direction', async () => {
  await loadModel('reversi')
  const { town } = await import('../src/plaza.js'), { memoryRoom } = await import('../src/memory-rooms.js')
  const g = new Ground(), scene = new T.Scene(), kit = new Kit(scene)
  town(kit, g, scene)
  const share = (ground, box, floor, step) => {
    let n = 0, off = 0
    for (let x = box[0]; x < box[1]; x += step) for (let z = box[2]; z < box[3]; z += step) {
      if (!ground.can(x, z)) continue
      for (let i = 0; i < 8; i++) {
        const yaw = i * Math.PI / 4, y = floor(x, z), look = new T.Vector3(x, y + 1.1, z)
        const eye = new T.Vector3(x + 7.3 * Math.sin(yaw), y + 3.1, z + 7.3 * Math.cos(yaw))
        createOrbit()(ground, look, eye, 1 / 30)
        const a = Math.atan2(eye.x - x, eye.z - z) - yaw
        n++; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > .44) off++
      }
    }
    assert.ok(n > 100)
    return off / n
  }
  assert.ok(share(g, [-30, 10, -40, -28], height, 1.6) < .125, 'north street')
  assert.ok(share(g, [-30, 20, 40, 45], height, 1.6) < .07, 'south alley')
  // Only places inside the room count: a room goes by its own bounds.
  for (const [name, most] of [['地下街', .135], ['宴会場', .08], ['ラヂヲ局 舞台裏', .14]]) {
    const r = memoryRoom(scene, rooms.find(p => p.name === name))
    assert.ok(share(r.ground, [-13, 13, -104, -76], () => 0, 1.1) < most, name)
    r.dispose()
  }
})
