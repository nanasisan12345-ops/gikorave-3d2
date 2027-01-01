import test from 'node:test'
import assert from 'node:assert/strict'
import { seeded } from '../src/retro/kit.js'
import { beam, cables, cipher, flow, gapFor, turn } from '../src/hack-plan.js'
import { alarmFor, carts, cartStand, cellarRoom, chestDaily, chestFirst, chestStand, count, dayOf, denOf, denRoom, files, openFor, owns, placeOf, pullRest, spotOf, targets } from '../src/den-plan.js'
import { threadsOf } from '../src/bbs.js'
import { act } from '../src/ledger.js'
import { account } from '../src/account.js'
import { Hideout } from '../worker/hideout.js'
import { roomAt } from '../src/town.js'
import { embark } from '../src/swimming.js'
import { atHand } from '../src/at-hand.js'

const now = Date.UTC(2026, 11, 27, 3)
const strict = (money, op, pose, at = now) => act(money, op, { now: at, strict: true, pose, random: () => .5 })

test('a cartridge that is said to lie in a lane does not lie on the beach behind the hedge', () => {
  const c = carts.find(c => c.id === 'cross')
  assert.equal(roomAt(...c.spots[0]), 'street')
  assert.equal(roomAt(...c.spots[1]), 'sea')
})
test('a cartridge comes before the sea, the telescope and the place for a picture', () => {
  const pick = { label: 'ゲームカセットを拾う' }, dip = { label: '海に入る' }
  let wet = 0
  for (const c of carts) for (const [x, z] of c.spots ?? []) {
    const p = { x, z, room: roomAt(x, z) }, rest = { telescope: {}, pose: {}, shore: embark(p) ? dip : null }
    if (rest.shore) wet++
    assert.equal(atHand(p, { ...rest, found: pick }), pick, c.name + [x, z])
    // Once it is picked up, the place is what it was.
    assert.notEqual(atHand(p, { ...rest, found: null }), pick)
  }
  assert.ok(wet > 0, 'the one by the jetty lies where one goes into the sea')
})
test('the locks of a terminal can always be opened', () => {
  for (let seed = 1; seed < 60; seed++) for (const size of [4, 5]) {
    const random = seeded(seed * 7 + size), c = cipher(size, 4, random)
    assert.equal(new Set(c.grid).size, size * size)
    assert.equal(new Set(c.want).size, 4)
    const p = cables(size, random)
    assert.equal(flow(p).done, false)
    assert.ok(p.length >= size)
  }
  assert.equal(turn(turn(turn(turn(3)))), 3)
  for (let t = 0; t < 9; t += .1) assert.ok(beam(t, .8) >= 0 && beam(t, .8) <= 1)
  for (let i = 0; i < 40; i++) { const g = gapFor(3, 2, seeded(i)); assert.ok(g.at >= 0 && g.at + g.w <= 1 && g.w > .09) }
})
test('cables: turning alone is enough', () => {
  // Small enough to look at every way the pieces of a row and their neighbours can lie.
  for (let seed = 1; seed < 8; seed++) {
    const p = cables(3, seeded(seed)), start = [...p.tiles]
    let found = false
    for (let k = 0; k < 4 ** 9 && !found; k++) {
      p.tiles = start.map((m, i) => { for (let n = k >> i * 2 & 3; n; n--) m = turn(m); return m })
      found = flow(p).done
    }
    assert.ok(found, 'seed ' + seed)
  }
})
test('a cartridge can be picked up once, where it lies today', () => {
  const money = account(), i = carts.findIndex(c => c.spots), s = spotOf(i, dayOf(now)), pose = { room: roomAt(s.x, s.z), ...s }
  assert.equal(strict(money, { k: 'cart', i }, { ...pose, x: s.x + 9 }), null)
  assert.equal(strict(money, { k: 'cart', i }, { ...pose, room: 'door3' }), null)
  assert.equal(strict(money, { k: 'cart', i: 0 }, pose), null)
  assert.equal(strict(money, { k: 'cart', i: 99 }, pose), null)
  assert.deepEqual(strict(money, { k: 'cart', i }, pose), { i })
  assert.ok(owns(money.den, i))
  assert.equal(strict(money, { k: 'cart', i }, pose), null)
  const hidden = carts.findIndex(c => c.hidden)
  assert.equal(strict(money, { k: 'cart', i: hidden }, { room: denRoom, ...cartStand }), null)
  assert.deepEqual(strict(money, { k: 'cart', i: hidden }, { room: cellarRoom, ...cartStand }), { i: hidden })
})
test('the chest gives once a day, only to those who stand before it', () => {
  const money = account(), pose = { room: cellarRoom, ...chestStand }, before = money.poi
  assert.equal(strict(money, { k: 'chest' }, { ...pose, room: denRoom }), null)
  assert.deepEqual(strict(money, { k: 'chest' }, pose), { first: true, poi: chestFirst })
  assert.equal(money.poi, before + chestFirst)
  assert.equal(strict(money, { k: 'chest' }, pose, now + 3600000), null)
  const next = strict(money, { k: 'chest' }, pose, now + 86400000)
  assert.ok(!next.first && next.poi >= chestDaily[0] && next.poi <= chestDaily[1])
})
test('a cracked terminal pays three times a day and always has a file, until all are found', () => {
  const money = account(), pose = { room: denRoom, x: 2.4, z: -92.7 }
  assert.equal(strict(money, { k: 'crack', level: 1 }, { ...pose, room: 'door3' }), null)
  assert.equal(strict(money, { k: 'crack', level: 7 }, pose), null)
  let at = now
  for (let i = 0; i < files.length + 2; i++) {
    const got = strict(money, { k: 'crack', level: 1 }, pose, at)
    assert.equal(got.poi, i < 3 ? targets[1].pay : 0)
    assert.equal(got.file === null, i >= files.length)
    assert.equal(strict(money, { k: 'crack', level: 1 }, pose, at + 3000), null, 'too soon')
    at += 20000
  }
  assert.equal(count(money.den.files), files.length)
  assert.deepEqual(denOf({ carts: 'x', files: -4, chest: 1.5 }), { carts: 0, files: 0, chest: 0 })
})
test('the case and the alarm are told to those in the den only', () => {
  const sent = [], town = { broadcast: (m, _, who) => sent.push([m, [denRoom, cellarRoom, 'plaza'].map(room => who({ room }))]) }, h = new Hideout(town), a = { id: 'a', room: denRoom }
  h.handle(null, { id: 'x', room: 'plaza' }, { op: 'pull' }, now)
  assert.equal(sent.length, 0)
  h.handle(null, a, { op: 'pull' }, now)
  assert.equal(sent[0][0].open, now + openFor)
  assert.deepEqual(sent[0][1], [true, true, false])
  h.handle(null, a, { op: 'pull' }, now + 500)
  assert.equal(sent.length, 1, 'the book rests a moment')
  h.handle(null, a, { op: 'pull' }, now + pullRest + 1)
  assert.equal(sent[1][0].open, 0)
  h.handle(null, { id: 'b', room: cellarRoom }, { op: 'pass' }, now + 9000)
  assert.ok(sent[2][0].open > now + 9000)
  h.handle(null, { id: 'b', room: cellarRoom }, { op: 'alarm' }, now + 9000)
  h.handle(null, a, { op: 'nonsense' }, now + 9000)
  assert.equal(sent.length, 3)
  h.handle(null, a, { op: 'alarm' }, now + 9000)
  h.handle(null, a, { op: 'alarm' }, now + 9500)
  assert.equal(sent.length, 4)
  assert.equal(sent[3][0].alarm, now + 9000 + alarmFor)
})
test('the board tells what is true today, and keeps quiet about the rest', () => {
  for (let d = 0; d < 40; d++) {
    const at = now + d * 86400000, read = den => threadsOf({ now: at, favors: null, den: denOf(den), weather: '晴れ', season: '冬' }), all = read({}), text = JSON.stringify(all)
    assert.equal(all.length, 6)
    for (const t of all) for (const p of t.posts) assert.ok(p.text && p.by && !/undefined|NaN/.test(p.text + p.at + (p.note ?? '')), t.id + JSON.stringify(p))
    carts.forEach((c, i) => { if (c.spots) assert.ok(text.includes(c.hints[placeOf(i, dayOf(at))])) })
    assert.ok(!/棚をあさ|漁|揺ら|地下室|本を引|月までジャンプ/.test(text))
    assert.ok(!JSON.stringify(read({ carts: 127 })).includes('それらしいのを見た'))
  }
})
