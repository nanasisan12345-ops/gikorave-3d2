import test from 'node:test'
import assert from 'node:assert/strict'
import * as R from '../src/roulette.js'
import * as B from '../src/blackjack.js'
import { Pusher, draw, field, giant, most, prizes } from '../src/pusher.js'
import { luck, purse, welcome } from '../src/wallet.js'
import { machine, lever, settle } from '../src/slot.js'

const seeded = seed => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const store = () => { const db = new Map(); return { getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) } }

test('roulette: the wheel, the printed layout and what each place pays', () => {
  assert.equal(new Set(R.wheel).size, 37)
  assert.equal(R.reds.size, 18)
  // Red and black take turns all round the wheel.
  for (let i = 1; i < 36; i++) assert.notEqual(R.colorOf(R.wheel[i]), R.colorOf(R.wheel[i + 1]))
  const keys = new Set()
  for (let u = -.88; u < 13; u += .05) for (let v = .02; v < 4.7; v += .05) {
    const key = R.spotAt(u, v)
    if (!key) continue
    keys.add(key)
    assert(R.numbersOf(key), key)
  }
  // 37 numbers, 57 pairs, 12 rows, 22 squares, 12 boxes outside.
  const size = n => [...keys].filter(k => !R.outside[k] && R.numbersOf(k).length === n).length
  assert.deepEqual([size(1), size(2), size(3), size(4), keys.size], [37, 57, 12, 22, 140])
  for (const key of keys) assert.equal(R.spotAt(...R.centreOf(key).map((v, i) => i && R.numbersOf(key).length === 3 && !R.outside[key] ? v - .03 : v)), key, 'a chip lies where it was put: ' + key)
  assert.equal(R.payout({ 17: 2, red: 5, '16-17': 1, dozen2: 10 }, 17), 72 + 18 + 30)
  assert.equal(R.payout({ red: 5 }, 0), 0)
  for (const bad of ['37', '1-3', '3-4', '2-3-4', '0-1', 'x', '1-1', '3-4-6-7']) assert.equal(R.numbersOf(bad), null, bad)
  assert(!R.valid({ red: R.most + 1 }) && !R.valid({}) && R.valid({ red: 5 }))
})
test('roulette is easy to win, and a beginner nearly always does', () => {
  const random = seeded(11), play = (bets, lucky, n = 30000) => { let back = 0, wins = 0; for (let i = 0; i < n; i++) { const p = R.payout(bets, R.throwBall(bets, random, lucky)); back += p; if (p > R.total(bets)) wins++ } return [back / n / R.total(bets), wins / n] }
  const [red, often] = play({ red: 10 })
  assert(red > 1.05 && red < 1.13 && Math.abs(often - R.chance('red')) < .012, red + ' ' + often)
  const [mixed] = play({ red: 10, 17: 5, dozen1: 5 })
  assert(mixed > .98 && mixed < 1.25, String(mixed))
  assert(play({ 17: 5 }, true, 4000)[1] > .87)
})
test('blackjack: counting, the legal moves and the end of a round', () => {
  const c = (...names) => names.map(n => B.ranks.indexOf(n))
  assert.deepEqual([B.count(c('A', 'K')), B.count(c('A', 'A', '9')), B.count(c('10', '6', 'A'))], [{ sum: 21, soft: true }, { sum: 21, soft: true }, { sum: 17, soft: false }])
  const round = { stake: 10, lucky: false, house: c('6', '10'), hands: [{ cards: c('8', '8'), stake: 10, done: false }], at: 0, over: false }
  assert(B.canSplit(round) && B.canDouble(round))
  const two = B.split(round, () => .1)
  assert.equal(two.hands.length, 2)
  assert(!B.canSplit(two))
  assert.equal(round.hands.length, 1, 'the round before is left as it was')
  const end = B.finish(B.stand(B.stand(two)), seeded(3))
  assert(end.closed && B.count(end.house).sum > 16 && end.paid === 20)
  const bj = B.finish({ ...round, hands: [{ cards: c('A', 'K'), stake: 10, done: true }], over: true })
  assert.deepEqual([bj.pay, bj.house.length], [25, 2])
  assert.equal(B.finish({ ...round, house: c('10', '9'), hands: [{ cards: c('10', '9'), stake: 10, done: true }], over: true }).pay, 10)
  const twice = B.double({ ...round, hands: [{ cards: c('5', '6'), stake: 10, done: false }] }, seeded(1))
  assert(twice.over && twice.hands[0].stake === 20 && twice.hands[0].cards.length === 3)
  assert.deepEqual(B.valid(JSON.parse(JSON.stringify(two))).hands, two.hands)
  for (const bad of [null, {}, { ...round, stake: 3 }, { ...round, house: [99, 1] }, { ...round, hands: [{ cards: c('8', '8'), stake: 900 }] }, end]) assert.equal(B.valid(bad), null)
})
test('blackjack played sensibly gives back a little more than it takes', () => {
  const play = (lucky, n) => {
    const random = seeded(lucky ? 5 : 21); let paid = 0, back = 0, won = 0
    for (let i = 0; i < n; i++) {
      let r = B.deal(10, random, lucky)
      while (!r.over) r = { hit: B.hit, stand: B.stand, double: B.double, split: B.split }[B.advice(r)](r, random)
      r = B.finish(r, random)
      paid += r.paid; back += r.pay; if (r.pay > r.paid) won++
    }
    return [back / paid, won / n]
  }
  const [back, won] = play(false, 60000)
  assert(back > 1.03 && back < 1.13, back + ' ' + won)
  assert(play(true, 3000)[1] > .8)
})
test('medal pusher: medals move, fall and come back, and nothing is squeezed or piled up', () => {
  const random = seeded(3), p = new Pusher(random), start = p.items.length
  assert(start > 120 && start < 260)
  let won = 0, lost = 0, gates = 0
  for (let i = 0; i < 150; i++) {
    p.drop((random() - .5) * .9)
    for (let k = 0; k < 24; k++) { const e = p.step(1 / 60); won += e.won; lost += e.lost; gates += e.gate; for (let n = 0; n < e.gate; n++) for (let m = draw(random)?.medals ?? 0; m > 0; m--) p.pour() }
  }
  assert(won > 90 && won < 420 && lost < won / 4, [won, lost, gates].join())
  assert(gates > 5)
  for (const m of p.items) {
    assert([m.x, m.y, m.z].every(Number.isFinite) && Math.abs(m.x) < .7 && m.z > field.back)
    if (!m.v) assert(m.y < field.slide + .12, 'no towers')
  }
  const again = new Pusher(random, JSON.parse(JSON.stringify(p.save())))
  assert(Math.abs(again.items.length - p.items.length) < 12)
  assert(new Pusher(random, [[1, 2]]).items.length > 120, 'a damaged store is refused')
  assert(prizes.reduce((s, v) => s + v.chance * (v.giant ? giant.worth : v.medals ?? 0), 0) < 4 && most > start)
})
test('the first casino game brings luck once, a visitor without medals gets a few to begin', () => {
  const db = store(), w = purse(db, 'a')
  assert.equal(w.greet(), welcome)
  assert.equal(w.greet(), 0)
  assert.equal(w.medals, welcome)
  assert.equal(w.beginner('roulette'), luck.length)
  assert.equal(w.beginner('slot'), 0, 'only the first game')
  assert.equal(w.prize('slot'), 0)
  const got = luck.map(() => w.prize('roulette'))
  assert.deepEqual(got, luck)
  assert.equal(w.prize('roulette'), 0)
  const again = purse(db, 'a')
  assert.equal(again.beginner('roulette'), 0)
  assert.equal(again.medals, welcome + luck.reduce((a, b) => a + b))
  assert(!again.play(again.medals + 1, 0))
  assert(again.play(5, 12, { stake: 5 }) && purse(db, 'a').table.stake === 5)
  const rich = purse(store(), 'b')
  rich.earn(9)
  assert.equal(rich.greet(), 0)
  // The slot machine: common wins four times out of five, at last the way into the bonus.
  const random = seeded(8); let wins = 0
  for (let i = 0; i < 400; i++) { const { turn, state } = lever(machine(), 1, random, 3); if (settle(state, turn, undefined, random).wins.some(v => v.count === 3)) wins++ }
  assert(wins > 300)
  const last = lever(machine(), 1, random, 1)
  assert.deepEqual([last.turn.fresh, last.state.held.length], ['cat', 1])
  assert.equal(lever(last.state, 1, random, 1).state.held.length, 1)
})
