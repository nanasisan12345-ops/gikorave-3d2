import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { T } = await import('../src/art.js')
const { illumination } = await import('../src/studio.js')
const { boatLights, lamps, sailCloth } = await import('../src/boat-lights.js')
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
