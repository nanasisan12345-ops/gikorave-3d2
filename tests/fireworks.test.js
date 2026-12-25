import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { T } = await import('../src/art.js')
const { RISE, LAST, rounds, outlines, colorOf, companions, kindOf, sparks, sparkMaterial } = await import('../src/fireworks-show.js')
const { blaze } = await import('../src/fireworks.js')
const square = Array.from({ length: 40 }, (_, i) => [Math.cos(i), Math.sin(i)])
const list = (g, name) => [...g.attributes[name].array]

test('every visitor sees the very same sparks, and the next show differs', () => {
  for (const shape of [0, 1]) {
    const [a, b, c] = [16, 16, 17].map(n => sparks(shape, n, square))
    for (const name of ['position', 'how', 'shell', 'fate', 'first', 'last']) assert.deepEqual(list(a, name), list(b, name), name)
    assert.notDeepEqual(list(a, 'how'), list(c, 'how'))
    for (const { array } of Object.values(a.attributes)) assert.ok(array.every(Number.isFinite))
  }
})

test('all sparks are out before the show ends, and phones draw fewer', () => {
  for (let n = 0; n < 24; n += 8) for (let shape = 0; shape < 8; shape++) {
    const g = sparks(shape, n, square), shell = g.attributes.shell, fate = g.attributes.fate
    for (let i = 0; i < shell.count; i++) assert.ok(RISE + shell.getZ(i) + fate.getY(i) <= LAST, shape + ' ' + n)
    assert.ok(sparks(shape, n, square, true).attributes.position.count < g.attributes.position.count)
    for (const { birth } of companions(n)) assert.ok(birth > 1)
  }
})

test('the round shells come in three warm kinds and crowded sparks never add up to white', () => {
  assert.equal(new Set([0, 8, 16].map(n => kindOf(0, n).name)).size, 3)
  for (const { shell, heart } of rounds) for (const hex of [...shell, ...heart]) { const c = new T.Color(hex); assert.ok(c.r > c.g && c.g > c.b * .9, hex) }
  assert.deepEqual(Object.keys(outlines), ['1', '2', '3', '4', '5', '6', '7'])
  assert.equal(colorOf(5, 3), outlines[5][0])
  const m = sparkMaterial()
  assert.equal(m.blending, T.CustomBlending)
  assert.equal(m.blendDst, T.OneMinusSrcAlphaFactor)
})

test('the light on the sea flares up with the shell and dies away', () => {
  const births = companions(5).map(s => s.birth)
  assert.equal(blaze(-.5, births), 0)
  assert.ok(blaze(.05, births) > .7 && blaze(.05, births) <= 1)
  assert.ok(blaze(1.4, births) < blaze(.3, births))
  assert.equal(blaze(9, births) < .02, true)
})
