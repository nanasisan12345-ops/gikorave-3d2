import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { account, read } from '../src/account.js'
import { bite, fish } from '../src/fish.js'
import { act } from '../src/ledger.js'
import { validOrder } from '../src/orders.js'
import { atHearth, dishOf, fedMost, forgotten, grade, heat, helpings, isCut, limits, nameOf, outside, placeAt, places, readRoast, refusal, sideTime, stage, tasteOf } from '../src/roast.js'

const pose = { room: 'door60', x: .4, z: -87.8 }, start = Date.UTC(2027, 0, 5, 3)
const strict = (m, op, now, at = pose, more) => act(m, op, { now, strict: true, pose: at, ...more })
const holding = (...list) => { const m = account({}); for (const [id, cm] of list) m.land(id, cm); return m }
// Grills one fish: so long on the first side, so long on the other, counted in sides done.
function grilled(m, a, b, op = {}) {
  const { roast } = strict(m, { k: 'skewer', no: m.creel[0].no, s: 1 }, start), one = sideTime(roast) * 1000
  strict(m, { k: 'turn' }, start + a * one)
  return strict(m, { k: 'pull', ...op }, start + (a + b) * one)
}

test('twelve places round the fire, apart from each other and inside the kerb', () => {
  const all = Array.from({ length: places }, (_, i) => placeAt(i))
  for (const [i, p] of all.entries()) {
    assert(Math.max(Math.abs(p.x), Math.abs(p.z)) < 1.13 && Math.hypot(p.x, p.z) > .9)
    for (const o of all.slice(i + 1)) assert(Math.hypot(p.x - o.x, p.z - o.z) > .38)
  }
  assert(atHearth(pose) && !atHearth({ ...pose, z: -80 }) && !atHearth({ ...pose, room: 'street' }) && !atHearth(null))
})
test('every fish can be grilled and has a taste, or a reason why not', () => {
  for (const f of fish) for (const cm of f.cm) {
    const one = { id: f.id, cm }
    if (refusal(f.id)) continue
    assert(tasteOf(f.id, 2) !== 'おいしい', f.name)
    assert(helpings(one) >= 2 && helpings(one) <= 6)
    assert(sideTime(one) >= 8 && sideTime(one) <= 15)
    assert(existsSync('assets/' + (isCut(one) ? f.id === 'tako' ? 'yaki-tako' : 'yaki-fillet' : 'fish-' + f.id) + '.glb'))
    assert(nameOf(one).includes('串焼き'))
  }
})
test('both sides at the right time are perfect; there is room on either side of it', () => {
  const m = holding(['aji', 18]), got = grilled(m, 1, .97)
  assert.deepEqual([got.id, got.cm, got.grade, got.first, got.better], ['aji', 18, 2, true, true])
  assert.equal(m.creel.length, 0)
  assert.deepEqual(m.grilled.aji, { n: 1, best: 2 })
  assert(m.fed > start)
  // Three seconds early or late are still fine for the smallest one.
  for (const d of [-.1, .15]) assert.equal(grilled(holding(['iwashi', 10]), 1 + d, .95 + d).grade, 2)
})
test('raw goes back to the fire, black feeds nobody', () => {
  const m = holding(['aji', 18]), raw = grilled(m, 1, .2)
  assert(raw.raw && raw.roast)
  assert.equal(m.creel.length, 1, 'still there')
  assert.equal(strict(m, { k: 'pull' }, start + sideTime(raw.roast) * 2000).grade, 2, 'and can go on')
  const black = holding(['aji', 18]), got = grilled(black, 2, 1)
  assert.deepEqual([got.grade, black.fed, black.creel.length], [0, 0, 0])
  assert.equal(dishOf({ id: 'aji', cm: 18 }, 0), 'koge')
  assert.equal(grilled(holding(['aji', 18]), 1.4, 1).grade, 1, 'a little dark')
})
test('the words follow the colour', () => {
  assert.deepEqual([0, .5, .8, 1, 1.4, 2].map(stage), [0, 1, 2, 3, 4, 5])
  assert.equal(grade([limits.good, limits.good]), 2)
  assert.equal(grade([1, limits.raw - .01]), null)
  const r = { id: 'aji', cm: 18, s: 0, at: start, face: 0, v: [0, 0] }, v = heat(r, start + 5000)
  assert(v[0] > v[1] && v[1] > 0)
  assert.deepEqual(heat(r, start - 5000), [0, 0], 'a clock that is behind')
})
test('nothing without a fish, away from the fire or by a made-up step', () => {
  const m = holding(['fugu', 14], ['aji', 18]), [fugu, aji] = m.creel
  for (const op of [{ no: fugu.no, s: 1 }, { no: 99, s: 1 }, { no: aji.no, s: 12 }, { no: aji.no, s: -1 }, { no: aji.no, s: null }, { no: aji.no }, {}]) assert.equal(strict(m, { k: 'skewer', ...op }, start), null)
  assert.equal(strict(m, { k: 'skewer', no: aji.no, s: 1 }, start, { room: 'street', x: 0, z: 0 }), null)
  for (const k of ['turn', 'pull', 'unskewer']) assert.equal(strict(m, { k }, start), null)
  assert.equal(strict(m, { k: 'taste', from: 'v1' }, start), null, 'nobody offered it')
  assert.equal(act(m, { k: 'skewer', no: aji.no, s: 1 }, { guess: true, now: start }), null, 'the page only asks')
  strict(m, { k: 'skewer', no: aji.no, s: 1 }, start)
  assert.equal(strict(m, { k: 'pull' }, start + forgotten + 1000), null)
  assert.equal(m.creel.length, 2, 'forgotten by the fire: still in the creel')
  strict(m, { k: 'skewer', no: aji.no, s: 1 }, start)
  m.letGo(aji.no)
  assert.equal(strict(m, { k: 'turn' }, start + 1000), null, 'let go meanwhile')
})
test('a warm meal brings the fish sooner, for half an hour at most', () => {
  const m = account({})
  for (let i = 0; i < 9; i++) strict(m, { k: 'taste' }, start, pose, { treat: { id: 'kue', cm: 90, grade: 2 } })
  assert.equal(m.fed, start + fedMost)
  assert.equal(read(JSON.parse(JSON.stringify(m.data))).fed, m.fed, 'kept')
  assert.deepEqual([read({ fed: 'x', grilled: { aji: { n: 2, best: 9 }, nobody: { n: 1 } } }).fed, read({ grilled: { aji: { n: 2, best: 9 }, nobody: { n: 1 } } }).grilled], [0, { aji: { n: 2, best: 2 } }])
  const same = () => { let n = 0; return () => (n += .37) % 1 }
  assert(bite('pier', 0, 0, start, same(), true).wait < bite('pier', 0, 0, start, same(), false).wait)
})
test('what is in the hand can be shown to the others', () => {
  for (const [f, g] of [[{ id: 'aji', cm: 18 }, 2], [{ id: 'madai', cm: 60 }, 1], [{ id: 'aji', cm: 18 }, 0]]) assert(validOrder(dishOf(f, g), 3))
})
test('others get numbers only, and read them back', () => {
  const r = { no: 4, id: 'aji', cm: 18, s: 3, since: start, at: start, face: 1, v: [.123456, .9] }, o = outside(r)
  assert.deepEqual(readRoast(JSON.parse(JSON.stringify(o))), { id: 'aji', cm: 18, at: start, face: 1, v: [.123, .9], s: 3 })
  assert(JSON.stringify(o).length < 90)
  assert.equal(readRoast(undefined), null)
  assert.equal(readRoast({ f: 999 }), null)
})
