import test from 'node:test'
import assert from 'node:assert/strict'
import { symbols, pays, lines, reels, bets, bonus, cost, machine, spin, judge, lineWin, reachOf, windowAt, returns } from '../src/slot.js'
import { purse, medalsPerPoi, exchanges } from '../src/wallet.js'

const row = (kinds, at = 1) => kinds.map(k => ['fish', 'bell', 'yarn'].map((s, i) => i === at ? k : s))
// A machine that stops where it is told to.
const stopAt = (set, stops) => { let i = 0; return () => (stops[i] + .5) / set[i++].length }
const store = () => { const db = new Map(); return { getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) } }

test('seven symbols pay in rising order on three reels and five lines', () => {
  assert.deepEqual(symbols.map(s => pays[s]), [3, 5, 8, 12, 25, 50, 777])
  assert.equal(lines.length, 5)
  assert.equal(new Set(lines.map(String)).size, 5)
  for (const s of symbols) assert.deepEqual(lineWin([s, s, s]), { kind: s, count: 3, pay: pays[s] })
  for (const set of Object.values(reels)) for (const strip of set) for (const s of symbols) assert.ok(strip.includes(s))
})
test('one paw on the left returns the line bet, elsewhere nothing', () => {
  assert.equal(lineWin(['paw', 'fish', 'cat']).pay, 1)
  assert.equal(lineWin(['paw', 'paw', 'cat']).pay, 1)
  assert.equal(lineWin(['fish', 'paw', 'paw']), null)
})
test('wild paws complete lines only during the bonus', () => {
  assert.equal(lineWin(['paw', 'crown', 'crown']).pay, 1)
  assert.equal(lineWin(['paw', 'crown', 'crown'], true).pay, 25)
  assert.equal(lineWin(['cat', 'paw', 'cat'], true).kind, 'cat')
  assert.equal(lineWin(['paw', 'paw', 'paw'], true).pay, 3)
  assert.equal(lineWin(['paw', 'cat', 'bell'], true).pay, 1)
})
test('three cats start ten free spins; cats in the bonus add five; pay is doubled', () => {
  const find = (set, wild) => {
    for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) for (let k = 0; k < 32; k++)
      if (judge(windowAt(set, [i, j, k]), wild).some(w => w.kind === 'cat' && w.count === 3)) return [i, j, k]
  }
  const first = spin(machine(), 2, stopAt(reels.base, find(reels.base, false)))
  assert.equal(first.entered, true)
  assert.equal(first.state.free, bonus.spins)
  assert.equal(first.pay % 2, 0)
  const again = spin(first.state, 20, stopAt(reels.bonus, find(reels.bonus, true)))
  assert.equal(again.stake, 2, 'the bonus keeps the bet it was won with')
  assert.equal(again.added, 5)
  assert.equal(again.state.free, 14)
  assert.equal(again.pay, again.wins.reduce((n, w) => n + w.pay, 0) * 2 * bonus.times)
  const last = spin({ ...machine(), free: 1, bet: 1 }, 1, stopAt(reels.bonus, [0, 0, 0]))
  assert.equal(last.ended, last.state.free === 0)
})
test('a bonus cannot run for ever', () => {
  const state = { ...machine(), free: 3, played: bonus.most - 3, bet: 1 }
  for (let n = 0; n < 400; n++) {
    const next = spin(state, 1).state
    assert.ok(next.free + next.played <= bonus.most)
  }
})
test('the last reel is watched for the best line that is still open', () => {
  assert.equal(reachOf(row(['seven', 'seven', 'fish'])).kind, 'seven')
  const none = [['fish', 'crown', 'yarn'], ['bell', 'cat', 'seven'], ['fish', 'fish', 'fish']]
  assert.equal(reachOf(none), null)
})
test('medals last: the machine returns between 94 and 97 percent', () => {
  const r = returns()
  assert.ok(r.total > .94 && r.total < .97, String(r.total))
  assert.ok(r.enter > 1 / 220 && r.enter < 1 / 150, String(r.enter))
  // The played machine agrees with the count. The rare sevens are left out of both.
  let seed = 7, paid = 0, state = machine(), spins = 0
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 300000; i++) {
    if (!state.free) spins++
    const s = spin(state, 1, random)
    state = s.state
    paid += s.wins.reduce((n, w) => n + (w.kind === 'seven' ? 0 : w.pay), 0) * (s.free ? bonus.times : 1)
  }
  const share = set => set.map(s => Object.fromEntries(symbols.map(k => [k, s.filter(v => v === k).length / s.length])))
  const plain = (set, wild) => {
    const o = share(set)
    let sum = 0
    for (const a of symbols) for (const b of symbols) for (const c of symbols) {
      const w = lineWin([a, b, c], wild)
      if (w && w.kind !== 'seven') sum += o[0][a] * o[1][b] * o[2][c] * w.pay
    }
    return sum
  }
  const played = paid / spins / cost(1), counted = plain(reels.base, false) + r.enter * r.length * plain(reels.bonus, true) * bonus.times
  assert.ok(Math.abs(played - counted) < .035, played + ' ' + counted)
})
test('poi become ten medals each and everything is kept by name', () => {
  const db = store(), a = purse(db, 'a')
  assert.equal(medalsPerPoi, 10)
  assert.equal(a.exchange(1), 0)
  a.earn(7)
  assert.equal(a.exchange(5), 50)
  assert.equal(a.exchange(5), 0)
  assert.equal(a.settle(51, 0, null), false)
  assert.equal(a.settle(5, 60, { free: 3, bet: 1 }), true)
  const b = purse(db, 'a')
  assert.deepEqual([b.poi, b.medals, b.best, b.slot.free], [2, 105, 60, 3])
  assert.equal(purse(db, 'b').medals, 0)
  for (const n of [-3, .5, NaN, Infinity, '4']) assert.equal(a.exchange(n), 0)
  assert.ok(exchanges.every(Number.isInteger) && bets.every(Number.isInteger))
})
test('a damaged or missing store starts an empty purse', () => {
  assert.equal(purse({ getItem: () => '{oops', setItem() { throw Error('full') } }, 'a').earn(3), 3)
  assert.equal(purse(undefined, 'a').earn(3), 3)
  assert.equal(purse({ getItem: () => '{"poi":-5,"medals":"9","finds":3}', setItem() {} }, 'a').medals, 0)
})
