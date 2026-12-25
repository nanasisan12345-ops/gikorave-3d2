import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { T } = await import('../src/art.js')
const { illumination } = await import('../src/studio.js')
const { boatLights, lamps, sailCloth } = await import('../src/boat-lights.js')
const { floodlit } = await import('../src/landmarks.js')
const { bridgeLights, lamps: bridgeLamps, litTimber } = await import('../src/bridge-lights.js')
const { bridge } = await import('../src/quarter.js')
const { loadModel } = await import('../tools/model.mjs')

test('radio tower: the lamps sit on the lattice, on all four sides, clear of the deck', () => {
  for (const { at: [x, y, z], y: up, kind } of illumination) {
    const dx = Math.abs(x + 38.27), dz = Math.abs(z + 12.91), leg = 1.73 - .18 * up / 1.9
    assert(y > 6.72 && y < 6.72 + 20.4)
    if (kind === 'lattice') { assert(Math.abs(Math.max(dx, dz) - leg) < .12, up + ' ' + dx + ' ' + dz); assert(Math.abs(up - 7.96) > .36) }
  }
  const lattice = illumination.filter(l => l.kind === 'lattice')
  for (let side = 0; side < 4; side++) assert.equal(lattice.filter(l => l.side === side).length, lattice.length / 4)
})

test('yachts: the sails are lit, bulbs hang on every boat, the light on the water faces the viewer', async () => {
  const model = await loadModel('sails'), lit = sailCloth(model)
  assert.equal(lit.filter(p => p.color?.isMaterial).length, 3)
  assert.equal(lit.length, model.length)
  assert(lamps.some(l => l.at[0] > 0 && l.color === '#ff4a3a') && lamps.some(l => l.at[0] < 0 && l.color === '#4dff8e'), 'red to port, green to starboard')
  const scene = new T.Group(), boat = new T.Group()
  boat.position.set(60, -.56, 30)
  scene.add(boat)
  const tick = boatLights(scene, [boat]), strip = scene.children.find(o => o.material?.uniforms?.power)
  tick(1, 0, { x: 0, z: 0 })
  assert(!strip.visible, 'nothing by day')
  for (const [x, z] of [[20, 30], [60, 0], [90, 60]]) {
    tick(1, 1, { x, z })
    strip.updateMatrixWorld(true)
    const end = new T.Vector3(0, 0, -1).applyMatrix4(strip.matrixWorld)
    assert(strip.visible && Math.hypot(end.x - x, end.z - z) < Math.hypot(60 - x, 30 - z) - 14)
    assert(Math.hypot(end.x - x, end.z - z) > 10, 'it ends well before the viewer')
  }
})

test('drawbridge: coloured bulbs follow the timber, leave the way over it free and keep moving', async () => {
  const model = await loadModel('haneko-bridge'), lit = litTimber(model)
  assert.equal(lit.length, model.length - 1, 'the old bulbs are gone')
  assert.equal(lit.filter(p => p.color?.isMaterial).length, 2)
  const timber = model.filter(p => [0xeef0ea, 0xcfd3cd].includes(p.color)), corners = timber.flatMap(p => Array.from({ length: p.mm.length / 3 }, (_, i) => p.mm.slice(i * 3, i * 3 + 3)))
  const box = [0, 1, 2].map(k => [Math.min(...corners.map(v => v[k])) / 1000, Math.max(...corners.map(v => v[k])) / 1000])
  for (const { at } of bridgeLamps) {
    at.forEach((v, k) => assert(v > box[k][0] - .15 && v < box[k][1] + .15, at.join()))
    const [x, y, z] = at, deck = bridge.rise * (1 - (x / bridge.reach) ** 2)
    assert(Math.abs(z) > bridge.half - .05 || y > deck + 2.4, 'clear of the walkers ' + at.join())
  }
  const scene = new T.Group(), tick = bridgeLights(scene), bulbs = scene.children[0].children.find(o => o.isInstancedMesh), water = scene.children[1]
  tick(1, 0)
  assert(!water.visible, 'nothing on the water by day')
  tick(1, 1); const before = bulbs.instanceColor.array.slice()
  tick(3, 1)
  assert(water.visible)
  assert(bulbs.instanceColor.array.some((v, i) => Math.abs(v - before[i]) > .1))
  const hues = new Set(bridgeLamps.map((_, i) => { const c = new T.Color(), h = {}; bulbs.getColorAt(i, c); return Math.floor(c.getHSL(h).h * 6) }))
  assert.equal(hues.size, 6, 'every colour of the rainbow at once')
})

test('lighthouse: one floodlit paint for each colour', () => {
  assert(floodlit('#fff1cf').isMeshLambertMaterial)
  assert.equal(floodlit('#fff1cf'), floodlit('#fff1cf'))
  assert.notEqual(floodlit('#fff1cf'), floodlit('#c84941'))
})
