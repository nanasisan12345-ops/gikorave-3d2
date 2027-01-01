import test from 'node:test'
import assert from 'node:assert/strict'

// A drawing that only knows its size.
const sheet = () => ({ width: 0, height: 0, getContext: () => ({}) })
const T = await import('three')
const { spare, hold, renew, compact, squares, putAway, rest } = await import('../src/lean.js')
const { levels, pictureQuality } = await import('../src/quality.js')
const { packRich } = await import('../tools/pack.mjs')
const { unpackRich } = await import('../src/unpack.js')

function picture(later = false) {
  let times = 0
  const paint = () => { times++; const c = sheet(); c.width = 8; c.height = 4; return c }
  return { t: spare(new T.CanvasTexture(later ? null : paint()), paint), get times() { return times } }
}

test('the drawing behind a picture is let go once the card has it, and comes back when asked for', () => {
  const p = picture(), first = p.t.image
  p.t.onUpdate()
  assert.equal(first.width, 0)
  assert.equal(p.times, 1)
  assert.equal(p.t.image.width, 8)
  assert.equal(p.times, 2)
  const late = picture(true)
  assert.equal(late.times, 0)
  assert.equal(late.t.image.width, 8)
  assert.equal(late.times, 1)
})

test('a picture that is painted again, held, or mirrored keeps its drawing', () => {
  const live = picture()
  live.t.image.getContext('2d')
  live.t.onUpdate()
  assert.equal(live.t.image.width, 8)
  assert.equal(live.times, 1)
  const held = picture()
  assert.equal(hold(held.t), held.t)
  held.t.onUpdate()
  assert.equal(held.times, 1)
  assert.equal(held.t.image.width, 8)
  const sky = picture()
  sky.t.mapping = T.EquirectangularReflectionMapping
  sky.t.onUpdate()
  assert.equal(sky.times, 1)
  const plain = new T.Texture()
  assert.equal(hold(plain), plain)
  const season = picture(), version = season.t.version
  renew(season.t)
  assert.ok(season.t.version > version)
  assert.equal(season.t.image.width, 8)
  assert.equal(season.times, 2)
})

test('the smaller shapes keep their places, colors and directions', () => {
  const g = new T.BoxGeometry().toNonIndexed(), n = g.attributes.position.count, tint = new Float32Array(n * 3).map((_, i) => i % 7 / 6)
  g.setAttribute('color', new T.BufferAttribute(tint.slice(), 3))
  const place = g.attributes.position.array.slice(), way = g.attributes.normal.array.slice()
  compact(g, { plain: true })
  assert.deepEqual(g.attributes.position.array, place)
  assert.ok(!g.attributes.uv)
  for (let i = 0; i < n; i++) for (const [j, get] of ['getX', 'getY', 'getZ'].entries()) {
    assert.ok(Math.abs(g.attributes.color[get](i) - tint[i * 3 + j]) < 1e-4)
    assert.ok(Math.abs(g.attributes.normal[get](i) - way[i * 3 + j]) < .005)
  }
})

test('the squares of the town hold every piece once', () => {
  const list = [[0, 0], [1, 2], [40, 0], [41, 1], [-60, 90]].map(([x, z]) => new T.SphereGeometry(1, 16, 16).toNonIndexed().translate(x, 0, z))
  const parts = squares(list, 28, 900)
  assert.deepEqual(new Set(parts.flat()), new Set(list))
  assert.equal(parts.flat().length, list.length)
  assert.equal(parts.length, 3)
  assert.equal(squares(list, 28, 1e6).length, 1)
})

test('leaving a room takes it off the card but nothing the town still shows', () => {
  const shared = new T.BoxGeometry(), own = new T.BoxGeometry(), sign = picture(), rug = picture(), gone = []
  for (const [n, o] of Object.entries({ shared, own, sign: sign.t, rug: rug.t })) o.addEventListener('dispose', () => gone.push(n))
  const group = (...list) => { const g = new T.Group(); for (const [geo, map] of list) g.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map }))); return g }
  const left = putAway(group([shared, sign.t], [own, rug.t]), group([shared, sign.t]))
  assert.deepEqual(gone.sort(), ['own', 'rug'])
  assert.deepEqual([...left], [own])
  assert.equal(rug.t.image.width, 8)
  assert.equal(rug.times, 2)
  const unseen = picture(), drawn = unseen.t.image
  rest(group([own, unseen.t]))
  assert.equal(drawn.width, 0)
})

test('the models come out of their file as they went in', () => {
  const text = a => Buffer.from(a.buffer).toString('base64')
  const place = new Int16Array([1, -2, 300, 4, 5, -32767]), normal = new Int8Array([0, 127, 0, -127, 0, 5]), kind = new Uint8Array([0, 1]), index = new Uint16Array([0, 1, 1]), light = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])
  const model = { step: .001, wide: false, finish: [[255, 0, 1, 0]], place: text(place), normal: text(normal), kind: text(kind), index: text(index) }
  const file = packRich({ 'ねこ': model, lit: { ...model, light: text(light) } }), back = unpackRich(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))
  assert.deepEqual(Object.keys(back), ['ねこ', 'lit'])
  for (const m of Object.values(back)) {
    assert.equal(m.step, .001)
    assert.deepEqual(m.finish, model.finish)
    for (const [list, was] of Object.entries({ place, normal, kind, index })) {
      assert.equal(m[list].byteOffset % 4, 0)
      assert.deepEqual([...new was.constructor(m[list].buffer, m[list].byteOffset, was.length)], [...was])
    }
  }
  assert.ok(!back['ねこ'].light)
  assert.deepEqual([...back.lit.light], [...light])
})

test('the best picture is the standard, a choice is kept, and the hint comes once', () => {
  const kept = new Map(), store = globalThis.localStorage
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) } })
  try {
    let applied = 0, hints = 0
    const q = pictureQuality(() => applied++, () => hints++)
    assert.equal(q.level, 'fine')
    assert.deepEqual([q.ratio, q.shadow], [1.55, 3072])
    for (let i = 0; i < 60 * 30; i++) q.watch(1 / 60)
    assert.equal(hints, 0)
    for (let i = 0; i < 15 * 60; i++) q.watch(1 / 15)
    assert.equal(hints, 1)
    q.choose('nonsense')
    assert.equal(applied, 0)
    q.choose('light')
    assert.deepEqual([applied, q.ratio, q.shadow], [1, .87, 0])
    assert.ok(q.html().includes('value="light" selected'))
    const again = pictureQuality(() => {}, () => hints++)
    assert.equal(again.level, 'light')
    for (let i = 0; i < 15 * 60; i++) again.watch(1 / 15)
    assert.equal(hints, 1)
    assert.deepEqual(Object.values(levels).map(l => l.name), ['きれい', 'ふつう', '軽い'])
  } finally { Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store }) }
})
