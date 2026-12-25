import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { T, pools, bulbs } = await import('../src/art.js')
const { clubBounds, spot, plot, lampsOf, halos, nightfall, moonlight } = await import('../src/night-light.js')
const lambert = T.ShaderLib.lambert

test('a lamp lights a round pool that ends at its rim', () => {
  assert.equal(spot(0), 1)
  assert.equal(spot(1), 0)
  assert.equal(spot(3), 0)
  assert.ok(spot(.3) > spot(.6))
  const m = plot([{ x: 10, y: 0, z: 5, r: 4, power: 1, color: [1, .5, .1] }], 64)
  const at = (x, z) => { const i = Math.floor((x - m.x0) / m.w * 64), j = Math.floor((z - m.z0) / m.d * 64); return [...m.data.slice((j * 64 + i) * 4, (j * 64 + i) * 4 + 3)] }
  const [r, g, b] = at(10, 5)
  assert.ok(r > g && g > b, 'the pool keeps the colour of the lamp')
  assert.deepEqual(at(13.8, 8.8), [0, 0, 0], 'the corner outside the circle stays dark')
})

test('many lamps in one place flatten out and never wrap round to dark', () => {
  const lamp = { x: 0, y: 1, z: 0, r: 3, power: 1, color: [1, .8, .5] }
  const peak = n => Math.max(...plot(Array(n).fill(lamp), 32).data.filter((_, i) => i % 4 === 0))
  assert.ok(peak(3) > peak(1))
  assert.ok(peak(60) >= peak(3))
})

test('the Neon Club is left out of the lamp map and gets no halos', () => {
  const root = new T.Group()
  pools.length = bulbs.length = 0
  const x = (clubBounds.x0 + clubBounds.x1) / 2, z = (clubBounds.z0 + clubBounds.z1) / 2
  for (const [px, pz] of [[x, z], [5, 5]]) {
    pools.push({ root, at: new T.Vector3(px, 0, pz), w: 4, d: 4, color: 0xffcc88, opacity: .5 })
    bulbs.push({ root, at: new T.Vector3(px, 3, pz), size: .1, color: '#ffcc88' })
  }
  assert.deepEqual(lampsOf(root).map(l => [l.x, l.z]), [[5, 5]])
  const places = halos(root).at(-1).geometry.attributes.position
  assert.equal(places.count, 1)
  assert.equal(places.getX(0), 5)
  // Nothing that belongs to a room finds its way into the map of the town.
  assert.equal(lampsOf(new T.Group()).length, 0)
  pools.length = bulbs.length = 0
})

test('the night light can be switched off altogether, for the day and for rooms', () => {
  nightfall(1)
  assert.equal(lambert.uniforms.townNight.value.x, 1)
  nightfall(0)
  assert.equal(lambert.uniforms.townNight.value.x, 0)
  assert.ok(lambert.fragmentShader.includes('if(townNight.x>0.)'))
  assert.ok(lambert.vertexShader.includes('vTown=(modelMatrix*townAt).xyz'))
  // The moon is cool and dim, but never black: paths have to stay visible.
  for (const { x, y, z } of Object.values(moonlight)) assert.ok(x > .08 && x < y && y < z && z < .7)
})
