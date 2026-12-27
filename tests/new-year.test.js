import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Path2D = class {}
globalThis.document = {
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }) }),
}
const { T, Kit } = await import('../src/art.js')
const { Ground, places, destinations } = await import('../src/town.js')
const { town } = await import('../src/plaza.js')
const { northStreet } = await import('../src/north.js')
const { coast } = await import('../src/coast.js')
const { shrineQuarter } = await import('../src/shrine.js')
const { gameHall } = await import('../src/arcade-front.js')
const { karaokeHouse } = await import('../src/karaoke-front.js')
const { southStreet } = await import('../src/south-street.js')
const { racks, rackBlocks } = await import('../src/bicycle-plan.js')
const { npcs } = await import('../src/actors.js')
const { waterfrontModels, richNames } = await import('../tools/model.mjs')
const { blocks, cakes, fronts, isNewYear, layout, nameOf, pineRadius, tablet, yearOf } = await import('../src/new-year-plan.js')
const { newYear } = await import('../src/new-year.js')
const { paintTablet, letters } = await import('../src/ema-art.js')
const { emaPictures } = await import('../tools/model.mjs')
const { spots } = await import('../src/shrine.js')

const root = new T.Group(), g = new Ground(), k = new Kit(root)
const core = town(k, g, root)
northStreet(k, g, root, core.clockFace)
coast(k, g, root, [], await waterfrontModels())
shrineQuarter(k, g, root)
gameHall(k, g, root)
karaokeHouse(k, g)
southStreet(k, g, root)

const at = text => Date.parse(text + '+09:00')
const { rings, pines } = layout(g.doors)
const clear = (b, p, more) => b.r ? Math.hypot(p.x - b.x, p.z - b.z) > b.r + more : Math.abs(p.x - b.x) > b.w / 2 + more || Math.abs(p.z - b.z) > b.d / 2 + more

test('the dress hangs from 28 December to 7 January by the clock of Japan', () => {
  for (const [day, up] of [['2026-12-27T23:59:59', false], ['2026-12-28T00:00:00', true], ['2026-12-31T23:59:59', true], ['2027-01-01T00:00:00', true], ['2027-01-07T23:59:59', true], ['2027-01-08T00:00:00', false], ['2027-07-01T12:00:00', false], ['2027-12-28T00:00:00', true]]) assert.equal(isNewYear(at(day)), up, day)
})
test('every shop on the list has its door, and the models are packed', () => {
  for (const name of Object.keys(fronts)) assert.ok(g.doors.some(d => d.name === name), name)
  assert.equal(rings.length, Object.values(fronts).filter(f => f.hang).length)
  assert.equal(pines.length, Object.values(fronts).filter(f => f.pines).length * 2 + 2)
  for (const n of ['pine', 'pine-low', 'ring', 'ring-low', 'mochi', 'ema']) assert.ok(richNames.includes('ny-' + n), n)
})
test('the tablet carries the year to come, with its own animal, and is never blank', async () => {
  assert.deepEqual([yearOf(at('2026-12-28T00:00:00')), yearOf(at('2026-12-31T23:59:59')), yearOf(at('2027-01-01T00:00:00')), yearOf(at('2027-12-28T00:00:00'))], [2027, 2027, 2027, 2028])
  assert.deepEqual(nameOf(2027), { era: '令和九年', sign: '丁未歳', branch: '未', animal: 7 })
  for (const [year, era, sign] of [[2024, '令和六年', '甲辰歳'], [2026, '令和八年', '丙午歳'], [2028, '令和十年', '戊申歳'], [2029, '令和十一年', '己酉歳'], [2038, '令和二十年', '戊午歳'], [2041, '令和二十三年', '辛酉歳']]) {
    const n = nameOf(year)
    assert.deepEqual([n.era, n.sign], [era, sign])
  }
  const pictures = await emaPictures()
  assert.deepEqual(Object.keys(pictures).sort(), [...Array(12).keys(), 'letters', 'seals'].map(String).sort())
  for (const [n, p] of Object.entries(pictures)) assert.ok(p.length < 300000, n + ' ' + p.length)
  // Every date of the next sixty years can be written with the letters of the sheet.
  assert.equal(new Set(letters).size, 36)
  for (let y = 2027; y < 2087; y++) { const name = nameOf(y); for (const s of name.era + name.sign) assert.ok(letters.includes(s), y + ' ' + s) }
  const c = document.createElement('canvas').getContext()
  for (let year = 2027; year < 2039; year++) paintTablet(c, nameOf(year))
})
test('a pair of pines leaves the door free', () => {
  for (const [name, { pines: pair }] of Object.entries(fronts)) if (pair) assert.ok(pair[0] - pineRadius > .58, name)
  for (const p of pines) assert.ok(Math.hypot(p.x - cakes.x, p.z - cakes.z) > 3)
})
test('nothing stands on the walks of the residents, on an arrival or against a bicycle rack', () => {
  for (const b of blocks(pines)) {
    for (const p of [...places, ...destinations, ...g.seats]) assert.ok(clear(b, p, .3), JSON.stringify([b, p.name ?? p.kind]))
    for (const p of npcs) if (p.homeX !== undefined) for (let t = 0; t <= 1; t += .02) {
      const x = p.homeX + ((p.tx ?? p.homeX) - p.homeX) * t, z = p.homeZ + ((p.tz ?? p.homeZ) - p.homeZ) * t
      assert.ok(clear(b, { x, z }, .32), p.name + ' ' + JSON.stringify(b))
    }
    for (const r of racks) for (const o of rackBlocks(r)) assert.ok(clear(b, o, Math.max(o.w, o.d) / 2), r.name)
  }
})
test('it turns solid only when nobody stands there, keeps every door open and leaves no trace', () => {
  const outside = new T.Group(), festive = newYear(g, outside), lens = new T.PerspectiveCamera(50, 1, .1, 200), player = { x: cakes.x, z: cakes.z }
  lens.position.set(0, 2, 2)
  lens.updateMatrixWorld()
  const before = [g.solids, g.sight, g.camera].map(l => [...l]), tick = day => festive.tick(at(day), { lens, night: 1, player, shown: true })
  tick('2026-12-27T23:59:59')
  assert.equal(outside.children.length, 0)
  assert.equal(g.solids.length, before[0].length)
  tick('2026-12-28T00:00:00')
  assert.ok(festive.up && outside.children[0].visible)
  assert.ok(g.can(cakes.x, cakes.z), 'whoever stands there can still move')
  player.z += 4
  tick('2026-12-28T00:00:05')
  assert.ok(!g.can(cakes.x, cakes.z))
  for (const p of pines) assert.ok(!g.can(p.x, p.z), p.name)
  const start = places[0]
  for (const name of Object.keys(fronts)) {
    const d = g.doors.find(d => d.name === name), r = g.route(start, d), end = r.at(-1)
    assert.ok(end && Math.hypot(end.x - d.x, end.z - d.z) < .4 && r.every(p => g.can(p.x, p.z, .3)), name)
  }
  assert.ok(!g.can(tablet.x, tablet.z))
  for (const [name, s] of Object.entries(spots)) {
    const end = g.route(start, s).at(-1)
    assert.ok(end && Math.hypot(end.x - s.x, end.z - s.z) < .4, name)
  }
  tick('2027-01-08T00:00:00')
  assert.ok(!festive.up && !outside.children[0].visible)
  ;[g.solids, g.sight, g.camera].forEach((l, i) => assert.deepEqual(l, before[i]))
  assert.ok(g.can(cakes.x, cakes.z))
})
