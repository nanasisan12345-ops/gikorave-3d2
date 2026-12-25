import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { account, read } from '../src/account.js'
import { finds, odds, slices } from '../src/finds.js'
import { act, rummaging } from '../src/ledger.js'
import { gap, inRoom, nooks, reach } from '../src/nooks.js'
import { nameOf, pouch, trinketList, trinkets, which } from '../src/trinkets.js'

const begin = 1.8e12, minute = 60000
const fresh = (seed = 'x') => account({ seed })
const before = (n, more) => ({ room: n.room === 'town' ? 'street' : n.room, x: n.x + n.size[0] + .5, z: n.z, seat: -1, ...more })
const search = (m, i, now, more = {}) => act(m, { k: 'rummage', i }, { now, strict: true, random: () => 0, pose: before(nooks[i]), ...more })

test('corners all over the town, each with its own number', () => {
  assert.ok(nooks.length >= 100)
  assert.ok(new Set(nooks.map(n => n.room)).size >= 45)
  assert.ok(nooks.every((n, i) => n.i === i && [n.x, n.y, n.z].every(Number.isFinite) && n.size?.length === 3))
  assert.equal(inRoom('street').length, inRoom('sea').length)
  assert.ok(inRoom('door60').every(n => n.room === 'door60') && inRoom('door60').length === 2)
})
test('most corners are empty, and what is there changes with the time', () => {
  const m = fresh(), f = finds('', m), sum = { none: 0, small: 0, medals: 0, thing: 0, hoard: 0 }, rounds = 400
  let poi = 0
  for (let r = 0; r < rounds; r++) for (const n of nooks) {
    const got = f.nook(n.i, begin + r * slices.nook)
    sum[!got ? 'none' : got.thing ? 'thing' : got.medals ? 'medals' : got.poi >= 30 ? 'hoard' : 'small']++
    poi += got?.poi ?? 0
  }
  const all = rounds * nooks.length, share = k => sum[k] / all
  assert.ok(Math.abs(share('none') - (1 - odds.nook)) < .02, 'empty ' + share('none'))
  assert.ok(share('thing') > .006 && share('thing') < .02 && share('hoard') > .002 && share('hoard') < .009, JSON.stringify(sum))
  assert.ok(poi / all < .8, 'on average ' + poi / all)
  const what = r => JSON.stringify(nooks.map(n => f.nook(n.i, begin + r * slices.nook)))
  assert.notEqual(what(0), what(1))
  assert.notEqual(what(0), JSON.stringify(nooks.map(n => finds('', fresh('y')).nook(n.i, begin))), 'everybody has different luck')
})
test('one corner gives once, then only at another time', () => {
  const m = fresh(), f = finds('', m), n = nooks.find(n => f.nook(n.i, begin)?.poi), { poi } = f.nook(n.i, begin)
  assert.equal(search(m, n.i, begin).poi, poi)
  assert.equal(m.poi, poi)
  assert.equal(search(m, n.i, begin + 1000).again, true)
  assert.equal(m.poi, poi)
  let later = 0
  for (let r = 1; r < 60 && !later; r++) if (search(m, n.i, begin + r * slices.nook)?.poi) later = r
  assert.ok(later, 'there is something again one day')
  assert.ok(Object.keys(m.finds.taken).filter(k => k.startsWith('nook')).length <= 1, 'old notes are thrown away')
})
test('the town believes neither the place nor the hurry', () => {
  const m = fresh(), n = nooks[0], pose = before(n)
  for (const wrong of [undefined, { ...pose, room: 'door2' }, { ...pose, room: 'street' }, { ...pose, x: pose.x + 3 }, { ...pose, seat: 4 }, { ...pose, swim: 1 }])
    assert.equal(search(m, 0, begin, { pose: wrong }), null)
  for (const i of [-1, 1.5, '0', nooks.length, null, 'constructor']) assert.equal(act(m, { k: 'rummage', i }, { now: begin, strict: true, pose }), null)
  assert.ok(search(m, 0, begin))
  assert.equal(search(m, 1, begin + 200), null, 'nobody is that quick')
  assert.equal(act(m, { k: 'rummage', i: 0 }, { now: begin, guess: true }), null, 'a page cannot know')
  assert.ok(reach < 2 && gap(n, pose) < reach)
})
test('greed is noticed: a word, then nothing more for a while', () => {
  const m = fresh(), at = nooks.findIndex(n => n.room !== 'town')
  let now = begin
  const again = () => search(m, at, now += 1000)
  assert.deepEqual([again(), again()].map(r => r.scold), [undefined, undefined])
  assert.equal(again().scold, 1)
  assert.deepEqual([again(), again()].map(r => r.scold), [undefined, undefined], 'told once')
  assert.equal(again().scold, 2)
  assert.deepEqual(again(), { shut: true })
  const other = nooks.findIndex(n => n.room !== 'town' && n.room !== nooks[at].room)
  assert.ok(!search(m, other, now += 1000).shut, 'only there')
  now += rummaging.rest + minute
  assert.ok(!again().shut)
  // Whoever takes their time is left alone, and so is whoever looks under the benches.
  const calm = fresh()
  for (let i = 0; i < 20; i++) assert.equal(search(calm, at, begin + i * rummaging.calm * 1.01).scold, undefined)
  const out = nooks.findIndex(n => n.room === 'town')
  for (let i = 0; i < 20; i++) assert.equal(search(calm, out, begin + 1e8 + i * 1000).scold, undefined)
})
test('a day of nothing but rummaging has its end', () => {
  const m = fresh('greedy'), start = Math.floor(begin / 864e5) * 864e5 - 9 * 36e5
  let now = start
  for (let r = 0; r < 31; r++) for (const n of nooks) search(m, n.i, now = Math.max(now + 800, start + r * slices.nook))
  assert.ok(now < start + 864e5)
  assert.ok(m.poi >= 60 && m.poi < rummaging.day + 80, 'poi ' + m.poi)
})
test('odd little things stay in the purse', () => {
  const ids = Array.from({ length: 2000 }, (_, i) => which(i / 2000))
  assert.equal(new Set(ids).size, trinkets.length)
  assert.ok(ids.filter(i => i === 'gikocoin').length < 60 && which(.99999) === 'gikocoin')
  const m = fresh()
  m.pocket('key'); m.pocket('key'); m.pocket('marble')
  assert.deepEqual(read(JSON.parse(JSON.stringify(m.data))).trinkets, { marble: 1, key: 2 })
  assert.deepEqual(pouch({ key: -1, constructor: 5, marble: '3' }), {})
  assert.equal(trinketList({}), '')
  assert.match(trinketList(m.trinkets), /真ちゅうの鍵<b>×2/)
  assert.equal(nameOf('marble'), 'ビー玉')
})
test('nothing in the town tells about it', () => {
  for (const f of [...readdirSync('src').filter(f => f.endsWith('.html')).map(f => 'src/' + f), 'README.md', 'src/earnings.js', 'src/street-menu.js'])
    assert.doesNotMatch(readFileSync(f, 'utf8'), /漁|棚を調べ|ツボ|壺/, f)
})
