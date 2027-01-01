import test from 'node:test'
import assert from 'node:assert/strict'
import { cellar, menus, validOrder, visibleOrder, water, serve, bite } from '../src/orders.js'
import { isBarDrink } from '../src/serving.js'
import { atHand, bottomOf, counters, placeFor, radiusAt, recipes, shapes, timeline } from '../src/bar-plan.js'
import { dizzy, drunkenness, eyelids, hiccup, most, stageOf, stagger, stages, sway } from '../src/tipsy.js'
import { richNames } from '../tools/model.mjs'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { crews } = await import('../src/shop-staff.js')

const all = [...Object.values(cellar).flat(), water]

test('every bar with a keeper behind a counter pours at least three drinks, and only bars do', () => {
  const rooms = { 9: '地下街居酒屋名無し', 10: '地下街バー774', 12: 'バー', 13: 'BARギコ', 14: 'BARギコ下階', 16: '秘密のバー', 41: 'ホテルのバー' }
  assert.deepEqual(Object.keys(counters).sort(), Object.keys(rooms).sort())
  assert.deepEqual(Object.keys(cellar).sort(), Object.values(rooms).sort())
  for (const [i, name] of Object.entries(rooms)) {
    assert(crews[i]?.length, name)
    assert(cellar[name].length >= 3 && menus[name].length === (i === '41' ? 3 : 2), name)
    assert.equal(new Set(cellar[name].map(d => d[1])).size, cellar[name].length)
    for (const [, , about, strength] of cellar[name]) assert(about && [1, 2, 3].includes(strength))
  }
})

test('every drink has a glass, a recipe, a picture for the hand and a known style', () => {
  for (const [name, kind] of all) {
    assert(shapes[kind] && recipes[kind] && isBarDrink(kind), kind)
    assert(richNames.includes('drink-' + kind), kind)
    for (const [vessel] of recipes[kind].pours) assert(richNames.includes('drink-' + vessel), vessel)
    assert(validOrder(kind, 3) && visibleOrder('door12', false, kind, 2) && !visibleOrder('plaza', false, kind, 2))
    const p = {}
    serve(p, [name, kind])
    assert.equal(p.meal.verb, '飲む')
    assert(bite(p, 1))
  }
})

test('nothing is poured over the rim, and the making follows its order', () => {
  for (const kind of Object.keys(recipes)) {
    const s = shapes[kind], plan = timeline(kind), rim = s.inner.at(-1)[1]
    assert(s.full > bottomOf(kind) && s.full < rim - .005, kind)
    if (s.foam) assert(s.foam < rim)
    for (let h = bottomOf(kind); h <= rim; h += .002) assert(radiusAt(kind, h) >= 0 && radiusAt(kind, h) < .09)
    let full = 0, end = 0
    for (const p of plan.pours) {
      assert(p.from === full && p.to > p.from && p.t0 > end && p.t1 > p.t0, kind)
      full = p.to
      end = p.t1
    }
    assert.equal(full, 1)
    for (const t of plan.ice) assert(t < plan.pours[0].t0)
    assert(plan.trim >= end - .01 && plan.end > plan.trim && plan.end < 7.5, kind + plan.end)
  }
})

test('a glass is set down on the counter within reach of the guest who stands before it', () => {
  const at = { 9: [.4, 1.75], 10: [.72, 1.1], 12: [1.5, -.32], 13: [1, 2.52], 14: [-5.85, 7.08], 16: [-.75, -1.92] }
  for (const [i, [x, z]] of Object.entries(at)) {
    const p = placeFor(+i, x, z), c = counters[i]
    assert(p.away < atHand, i)
    assert.equal(p.y, c.top)
    assert(c.rects.some(([cx, cz, w, d]) => Math.abs(p.x - cx) <= w / 2 - .06 && Math.abs(p.z - cz) <= d / 2 - .06), i)
    // The eye is on the side of the guest.
    assert((x - p.x) * Math.sin(p.yaw) + (z - p.z) * Math.cos(p.yaw) > .3, i)
  }
  assert.equal(placeFor(11, 0, 0), null)
})

test('drink is felt a little later, goes through its stages and wears off', () => {
  const d = drunkenness(), glass = n => { for (let i = 0; i < 3; i++) d.sip(n) }, pass = s => { for (let t = 0; t < s; t += .1) d.tick(.1) }
  glass(1)
  assert.equal(d.stage, 0)
  pass(4)
  assert.equal(d.stage, 1)
  assert(!dizzy(d.level))
  glass(3)
  assert(!d.enough)
  pass(9)
  assert.equal(d.stage, 2)
  glass(3)
  // The barman counts what has been drunk, not what is felt.
  assert(d.enough)
  pass(10)
  assert.equal(d.stage, 3)
  for (let i = 0; i < 9; i++) glass(3)
  assert(d.total <= most + 1e-9)
  const before = d.left()
  for (let i = 0; i < 3; i++) d.water()
  assert(d.left() < before - 60)
  pass(before + 60)
  assert.equal(d.stage, 0)
  assert.equal(d.level, 0)
})

test('the world sways slowly and never far, and not at all for the sober', () => {
  assert.deepEqual(stages.map(s => stageOf(s.from)), [0, 1, 2, 3])
  for (let t = 0; t < 200; t += .1) {
    const s = sway(t, most), g = stagger(t, most)
    assert(Math.abs(s.roll) < .09 && Math.abs(s.yaw) < .06 && Math.abs(s.pitch) < .02 && Math.abs(s.side) < .12)
    assert(Math.abs(g.turn) < .8 && g.pace > .5 && g.pace <= 1)
    const lid = eyelids(t, most)
    assert(lid >= 0 && lid < .7)
    for (const level of [0, 1, 2]) assert.equal(Math.abs(sway(t, level).roll) + Math.abs(stagger(t, level).turn) + eyelids(t, level), 0)
    // Somebody who drank nothing has no stage at all.
    for (const stage of [undefined, 0, 1]) assert.equal(hiccup(t, 1, stage), 0)
    assert(hiccup(t, 1, 3) >= 0)
  }
})
