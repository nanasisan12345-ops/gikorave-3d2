import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { account, read } from '../src/account.js'
import { baits, baitMost, bite, canFish, chances, creelMost, fish, readRod, rodMost, rodOf, rods, work } from '../src/fish.js'
import { finds } from '../src/finds.js'
import { act } from '../src/ledger.js'
import { bestShop, buyers, dayOf, price, thing, wanted } from '../src/market.js'
import { rooms } from '../src/room-list.js'
import { drift, pieces, sands } from '../src/shells.js'
import { tackleAt } from '../src/tackle-plan.js'
import { Ground } from '../src/town.js'

const noon = Date.UTC(2027, 0, 5, 3), pier = { room: 'sea', x: 40.6, z: 23.5, seat: -1 }, isle = { room: 'island', x: 51.4, z: -31.4, seat: -1 }
const strict = (m, op, now, pose = pier, random = Math.random) => act(m, op, { now, strict: true, pose, random })
function landed(m, now, op = {}) {
  const c = strict(m, { k: 'cast', b: 0, ...op }, now)
  assert(c)
  const at = now + c.wait + work(c.pull, m.rod) * 1000 + 200
  return { got: strict(m, { k: 'land', ok: true }, at), at }
}

test('every fish and every find has a model and somebody who buys it', () => {
  assert.equal(new Set([...fish, ...drift].map(f => f.id)).size, fish.length + drift.length)
  for (const f of fish) {
    assert(existsSync('assets/fish-' + f.id + '.glb'), f.id)
    assert(buyers.some(b => b.kind === 'fish' && b.takes[f.id]), f.name)
    assert(f.pier + f.isle > 0 && f.cm[0] < f.cm[1] && f.cm[1] < f.cm[2])
  }
  for (const d of drift) {
    assert(existsSync('assets/drift-' + d.id + '.glb'), d.id)
    assert(buyers.some(b => b.kind === 'drift' && b.takes[d.id]), d.name)
  }
  for (const b of buyers) for (const id of Object.keys(b.takes)) assert(thing(b, id), b.shop + id)
})

test('the rooms of the shops are those the town server knows', () => {
  const named = buyers.find(b => b.shop === '地下街居酒屋名無し'), at = +named.room.slice(4) - 60
  assert.equal(rooms[at].name.replaceAll(' ', ''), named.shop)
  assert.equal(new Set(buyers.map(b => b.room)).size, buyers.length)
})

test('better rods and bait bring more kinds, and big ones need the big rod', () => {
  const kinds = (rod, bait) => chances('pier', rod, bait, noon).filter(w => w > 0).length
  assert(kinds(0, 1) < kinds(1, 1) && kinds(1, 3) < kinds(2, 3))
  assert.equal(chances('isle', 1, 3, noon)[fish.findIndex(f => f.id === 'kue')], 0)
  for (let i = 0; i < 400; i++) {
    const got = bite('isle', 2, i % 4, noon), f = fish.find(f => f.id === got.id)
    assert(got.cm >= f.cm[0] && got.cm <= f.cm[2] && got.wait > 1500 && got.wait < 14000)
  }
})

test('one fishes from the pier and the rocks, not from the beach or the water', () => {
  assert(canFish(pier) && canFish(isle))
  for (const p of [{ ...pier, x: 25 }, { ...pier, swim: 1 }, { ...pier, seat: 3 }, { ...pier, room: 'street' }, { ...isle, x: 55, z: -26.4 }, null, {}]) assert(!canFish(p ?? undefined))
})

test('a fish comes in only after it bit and was reeled in, once', () => {
  const m = account({ seed: 'a' }), c = strict(m, { k: 'cast', b: 0 }, noon)
  assert.deepEqual(Object.keys(c), ['wait', 'pull'], 'the page is not told which fish it is')
  assert.equal(strict(m, { k: 'cast', b: 0 }, noon + 500), null)
  assert.equal(strict(m, { k: 'land', ok: true }, noon + c.wait), null, 'too early')
  assert.equal(strict(m, { k: 'land', ok: true }, noon + 60000), null, 'and gone then')
  const { got, at } = landed(m, noon + 70000)
  assert(got.first && got.id && m.creel.length === 1 && m.log[got.id].n === 1)
  assert.equal(strict(m, { k: 'land', ok: true }, at + 5000), null, 'not twice')
  assert.equal(strict(m, { k: 'cast', b: 0 }, at + 9000, { ...pier, x: 25 }), null, 'not from the beach')
  assert.equal(act(m, { k: 'cast', b: 0 }, { now: at + 9000, guess: true }), null, 'a page cannot know')
  for (const b of [-1, 9, '0', null, 1.5]) assert.equal(strict(m, { k: 'cast', b }, at + 20000), null)
})

test('bait is used up, and rods are bought one after the other at the stand', () => {
  const stand = { room: 'sea', x: tackleAt.x, z: tackleAt.z, seat: -1 }, m = account({ poi: 300 })
  assert.equal(strict(m, { k: 'tackle', w: 'rod' }, noon, pier), null, 'only at the stand')
  assert.equal(strict(m, { k: 'cast', b: 1 }, noon), null)
  assert(strict(m, { k: 'tackle', w: 'worm' }, noon, stand))
  assert.equal(m.bait.worm, baits[1].many)
  assert(strict(m, { k: 'cast', b: 1 }, noon))
  assert.equal(m.bait.worm, baits[1].many - 1)
  assert(strict(m, { k: 'tackle', w: 'rod' }, noon, stand) && strict(m, { k: 'tackle', w: 'rod' }, noon, stand))
  assert.equal(m.rod, rods.length - 1)
  assert.equal(m.poi, 300 - baits[1].poi - rods[1].poi - rods[2].poi)
  for (const w of ['rod', 'paste', 'constructor', '__proto__', null, 3]) assert(!strict(m, { k: 'tackle', w }, noon, stand), String(w))
  m.data.bait.worm = baitMost
  assert(!strict(m, { k: 'tackle', w: 'worm' }, noon, stand))
})

test('a creel holds so many, and a purse that comes back is read with care', () => {
  const m = account({})
  for (let i = 0; i < creelMost; i++) m.land('aji', 20)
  assert.equal(strict(m, { k: 'cast', b: 0 }, noon), null)
  assert(strict(m, { k: 'letgo', no: 1 }, noon))
  assert(strict(m, { k: 'cast', b: 0 }, noon))
  const odd = read({ creel: [{ no: 1, id: 'whale', cm: 9 }, { no: 2, id: 'aji', cm: 1e9 }, { no: 3, id: 'aji', cm: 20, more: 'x' }, null], log: { aji: { n: 2, cm: 21 }, whale: { n: 1 } }, rod: 99, bait: { worm: 1e9 }, basket: { white: 2, gold: 5 } })
  assert.deepEqual(odd.creel, [{ no: 3, id: 'aji', cm: 20 }])
  assert.deepEqual(Object.keys(odd.log), ['aji'])
  assert(odd.rod < rods.length && odd.bait.worm === baitMost)
  assert.deepEqual(odd.basket, { white: 2 })
})

test('every shop wants two things a day and pays double for them', () => {
  for (let day = 20000; day < 20040; day++) buyers.forEach((b, i) => {
    const [a, c] = wanted(i, day), plain = Object.keys(b.takes).find(id => id !== a && id !== c)
    assert(a !== c && b.takes[a] && b.takes[c] && !thing(b, a).rare)
    const t = thing(b, a), cm = t.cm?.[2] ?? 0
    assert(price(i, a, cm, day) > price(i, a, cm, day + 1) || wanted(i, day + 1).includes(a) || price(i, a, cm, day) <= 2)
    assert(price(i, plain, thing(b, plain).cm?.[1] ?? 0, day) >= 1)
  })
  assert(price(0, 'kue', 90, 20000) === 0 && price(99, 'aji', 20, 20000) === 0 && price(0, 'constructor', 1, 1) === 0)
  assert(price(1, 'madai', 80, 20000) > price(1, 'madai', 30, 20000), 'large ones are worth more')
})

test('a sale happens in the shop, for what one has, up to so many a day', () => {
  const m = account({}), i = 1, shop = { room: buyers[i].room, x: 0, z: -90, seat: -1 }
  for (let n = 0; n < 9; n++) m.land('aji', 18)
  m.land('fugu', 14)
  assert.equal(strict(m, { k: 'vend', s: i, no: [1] }, noon, pier), null)
  assert.equal(strict(m, { k: 'vend', s: i, no: [10, 77, 'x', null] }, noon, shop), null, 'this shop takes no puffer')
  const a = strict(m, { k: 'vend', s: i, no: [1, 1, 1] }, noon, shop)
  assert.equal(a.n, 1, 'one fish is one fish')
  assert.equal(m.poi, a.poi)
  const rest = strict(m, { k: 'vend', s: i, no: [2, 3, 4, 5, 6, 7, 8, 9] }, noon, shop)
  assert.equal(rest.n, buyers[i].most - 1)
  assert.equal(strict(m, { k: 'vend', s: i, no: [8] }, noon, shop), null, 'enough for today')
  assert(strict(m, { k: 'vend', s: i, no: [8] }, noon + 86400000, shop))
  m.data.basket = { white: 3 }
  const j = buyers.findIndex(b => b.takes.white), door = { ...shop, room: buyers[j].room }
  for (const n of [-1, 0, .5, '2', NaN, undefined]) assert.equal(strict(m, { k: 'vend', s: j, id: 'white', n }, noon, door), null)
  assert.equal(strict(m, { k: 'vend', s: j, id: 'white', n: 1e9 }, noon, door).n, 3)
  assert.equal(m.basket.white, undefined)
})

test('the beach: open sand, new things every half hour, each picked up once by hand', () => {
  const g = new Ground()
  for (const [x, z] of sands) assert(g.can(x, z), x + ',' + z)
  assert(sands.length >= pieces * 4)
  const m = account({ seed: 'b' }), book = finds('', m), list = book.sand(noon)
  assert(list.length > pieces / 2)
  assert.notDeepEqual(list.map(s => s.id + s.x), book.sand(noon + 1800000).map(s => s.id + s.x))
  const s = list[0], here = { room: 'sea', x: s.x, z: s.z, seat: -1 }
  assert.equal(strict(m, { k: 'sand', i: s.i }, noon, { ...here, x: s.x + 6 }), null)
  assert.deepEqual(strict(m, { k: 'sand', i: s.i }, noon, here), { id: s.id })
  assert.equal(strict(m, { k: 'sand', i: s.i }, noon + 5000, here), null)
  assert(m.basket[s.id] === 1 && m.gathered[s.id] === 1)
  assert(bestShop('drift', s.id, 0, dayOf(noon)).poi >= 1)
})

test('one number tells everybody else what the rod is doing', () => {
  const seen = new Set()
  for (const level of [0, 1, 2]) {
    for (const mode of ['wait', 'fight']) { const n = rodOf(mode, level); seen.add(n); assert.deepEqual(readRod(n), { mode, level }) }
    for (const f of fish) { const n = rodOf('hold', level, f.id); seen.add(n); assert.deepEqual(readRod(n), { mode: 'hold', level, id: f.id }) }
  }
  assert.equal(seen.size, rodMost)
  for (const v of [0, -1, rodMost + 1, 1.5, '3', null, undefined, {}]) assert.equal(readRod(v), null)
  assert.match(readFileSync('worker/town.js', 'utf8'), /readRod\(msg\.rod\).*canFish\(pose\)/, 'the server looks at it too')
})
