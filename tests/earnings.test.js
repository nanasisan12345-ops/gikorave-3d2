import test from 'node:test'
import assert from 'node:assert/strict'
import { amount, left, pay, today, words, works } from '../src/earnings.js'
import { arrived, newcomer, purse } from '../src/wallet.js'
import { Claps } from '../src/karaoke-beat.js'
import { score, songs } from '../src/karaoke-songs.js'
import { orderFor, same } from '../src/shop-help.js'

const store = () => { const db = new Map(); return { getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) } }
const noon = Date.UTC(2026, 11, 25, 3)
test('every work pays a few times a day and again after midnight in Japan', () => {
  const db = store(), w = purse(db, 'a')
  for (const [id, { times }] of Object.entries(works)) {
    const best = { shogi: 2, othello: 2, darts: { won: true, level: 2 }, hurdles: { met: 8, clear: 8, nice: 8 }, karaoke: 100, shooting: 6, scooping: 16, helping: 3, beat: { rank: 'S', level: 2, full: true }, piano: { heard: 8, nice: 8 }, daihinmin: { place: 0, n: 8 }, uno: { place: 0, n: 8 }, nekojara: { place: 0, n: 4, reach: true }, bowling: { score: 300, length: 10 }, crack: 2 }[id]
    assert.equal(left(w, id, noon), times)
    for (let i = 0; i < times; i++) assert.equal(pay(w, id, best, noon).left, times - i - 1, id)
    const over = pay(w, id, best, noon)
    assert.deepEqual([over.poi, over.full], [0, true])
    assert.match(words(over), /もうもらいました/)
  }
  const sum = w.poi
  assert.equal(sum, 60 + 45 + 45 + 30 + 30 + 20 + 20 + 30 + 45 + 45 + 36 + 36 + 30 + 36 + 45)
  // 23:59 and 0:00 in Japan.
  const last = Date.UTC(2026, 11, 25, 14, 59)
  assert.equal(today(last), '2026-12-25')
  assert.equal(left(w, 'shogi', last), 0)
  assert.equal(left(purse(db, 'a'), 'shogi', last), 0, 'kept after a reload')
  assert.equal(pay(w, 'shogi', 0, last + 60000).poi, 5)
  assert.equal(left(w, 'karaoke', last + 60000), 3)
})
test('a poor result earns nothing and costs no turn; a damaged store is harmless', () => {
  const db = store(), w = purse(db, 'a')
  for (const [id, r] of [['hurdles', { met: 8, clear: 7, nice: 7 }], ['hurdles', { met: 1, clear: 1, nice: 1 }], ['karaoke', 20], ['shooting', 0], ['helping', 0]]) assert.deepEqual(pay(w, id, r, noon), { poi: 0, left: works[id].times })
  assert.equal(words({ poi: 0, left: 2 }), '')
  assert.equal(amount.hurdles({ met: 8, clear: 8, nice: 3 }), 5)
  for (const days of [5, 'x', { date: today(noon), done: 7 }, { date: today(noon), done: { shogi: -4, karaoke: 'q' } }]) {
    w.keep('days', days)
    assert.equal(left(purse(db, 'a'), 'shogi', noon), 3)
    assert.equal(left(purse(db, 'a'), 'karaoke', noon), 3)
  }
})
test('clapping on the beat gives full points, drumming at random does not', () => {
  for (const song of songs) {
    const s = score(song), on = new Claps(s), wild = new Claps(s)
    assert(on.total > 20)
    for (let k = 0; k < on.total; k++) assert.equal(on.tap((s.intro + k * s.every) * s.beat + .05), 'nice')
    assert.equal(on.points, 100)
    for (let t = 0; t < s.total * s.beat; t += .12) wild.tap(t)
    assert(wild.points < 40, song.title + ' ' + wild.points)
    assert.equal(new Claps(s).used, false)
  }
})
test('customers order as many dishes as they should', () => {
  let n = 0
  const random = () => (n = (n + .37) % 1)
  for (const size of [2, 3, 5]) assert.equal(orderFor([1, 2, 3], size, random).reduce((a, b) => a + b), size)
  assert(same([1, 2], [1, 2]) && !same([1, 2], [2, 1]))
})

test('wallet: a newcomer gets something to begin with, once, and nobody who was here before', () => {
  const shelf = (...keys) => { const db = new Map(keys.map(k => [k, '1'])); return { get length() { return db.size }, key: i => [...db.keys()][i], getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) } }
  // The weather and the chosen figure are kept before anybody enters.
  const db = shelf('gikorave.tokyo.v1', 'gikorave.avatar.v1', 'gikorave.writer')
  assert(newcomer(db))
  arrived(db)
  assert(!newcomer(db), 'another name does not help')
  for (const k of ['gikorave.bank.v1.b', 'gikorave.wallet.v1.b', 'gikorave.stamps.v1.b', 'gikorave.music.hill', 'gikorave-3d2:visits:salt']) assert(!newcomer(shelf(k)), k)
  assert(newcomer(undefined), 'a browser that keeps nothing')
})