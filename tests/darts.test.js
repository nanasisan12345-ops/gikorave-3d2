import test from 'node:test'
import assert from 'node:assert/strict'
import { award, bedAt, choose, circle, finishes, goal, hand, land, levels, match, middle, order, perRound, rings, rival, rounds, sum, sway } from '../src/darts.js'
import { amount } from '../src/earnings.js'
import { purse } from '../src/wallet.js'

// The same draws every time.
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const bed = (n, times = 1) => bedAt(...Object.values(middle(n, times)))

test('darts: every bed lies where it does on a real board', () => {
  assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1))
  for (const n of order) for (const times of [1, 2, 3]) {
    const b = bed(n, times)
    assert.deepEqual([b.n, b.times, b.points], [n, times, n * times])
  }
  assert.equal(bedAt(0, 100).name, '20のトリプル')
  assert.equal(bedAt(100, 0).n, 6, 'six on the right')
  assert.equal(bedAt(0, -100).n, 3, 'three at the bottom')
  assert.equal(bedAt(-100, 0).n, 11)
  assert.equal(bedAt(0, 0).points, 50)
  assert.equal(bedAt(0, 12).points, 50, 'the whole bull')
  assert.equal(bedAt(0, rings.outer + 1).points, 20)
  assert.equal(bedAt(0, rings.double[1] + 1).points, 0)
  assert.equal(bedAt(400, 0).points, 0)
})

test('darts: the dart lands in the circle that was shown', () => {
  assert.equal(circle(0), hand.wide)
  assert(Math.abs(circle(hand.period / 2) - hand.small) < 1e-9)
  assert(circle(hand.period * 5.5) > hand.small + 8, 'a tired arm')
  const random = dice(5)
  for (let i = 0; i < 3000; i++) {
    const r = circle(i % 40 / 20), p = land({ x: 30, y: -20 }, r, random)
    assert(Math.hypot(p.x - 30, p.y + 20) <= r)
  }
  for (let t = 0; t < 60; t += .1) { const s = sway(t, t % 6); assert(Math.hypot(s.x, s.y) < 16) }
})

test('darts: eight rounds of three are added up', () => {
  const m = match('countup')
  for (let i = 0; i < rounds.countup; i++) {
    assert.equal(m.state.round, i + 1)
    assert.equal(m.hit(bed(20, 3)).done, false)
    m.hit(bed(20, 3))
    const last = m.hit(bed(20, 3))
    assert(last.done && !last.bust)
    assert.equal(m.hit(bed(20)), null, 'no fourth dart')
    assert.equal(award(m.state.throws), 'トン・エイティ！')
    m.next()
  }
  assert(m.state.over)
  assert.equal(m.state.score[0], 1440)
})

test('darts: 301 ends with exactly nothing, and too much takes the round back', () => {
  const m = match('zero'), s = m.state
  assert.deepEqual(s.score, [goal, goal])
  for (let i = 0; i < 3; i++) m.hit(bed(25))
  m.next()
  assert.equal(s.turn, 1)
  m.hit(bed(1))
  m.hit(bed(1))
  m.hit(bed(1))
  m.next()
  assert.deepEqual([s.turn, s.round, s.start], [0, 2, 151])
  m.hit(bed(20, 3))
  m.hit(bed(20, 3))
  const bust = m.hit(bed(20, 3))
  assert(bust.bust && bust.done)
  assert.equal(s.score[0], 151)
  s.score[0] = 32
  s.start = 32
  s.throws = []
  const end = m.hit(bed(16, 2))
  assert(end.won && end.done && s.over && s.winner === 0)
  m.next()
  assert.equal(s.round, 2, 'nothing goes on after the end')
  // Nobody finishes: the smaller rest wins.
  const long = match('zero')
  while (!long.state.over) if (long.hit(long.state.turn ? bed(2) : bedAt(999, 0)).done) long.next()
  assert.deepEqual([long.state.winner, long.state.round], [1, rounds.zero])
})

test('darts: beds that end the game, and names for a good round', () => {
  assert.deepEqual(finishes(50), [{ n: 25, times: 2 }])
  assert.deepEqual(finishes(60), [{ n: 20, times: 3 }])
  assert.equal(finishes(12).length, 3)
  assert.deepEqual(finishes(59), [])
  for (let rest = 1; rest <= goal; rest++) {
    const { n, times } = choose(rest), left = rest - n * times
    assert(left >= 0, 'the barman never aims too high: ' + rest)
    if (finishes(rest).length) assert.equal(left, 0)
  }
  assert.equal(award([bed(25), bed(25), bed(25)]), 'スリー・イン・ザ・ブラック！')
  assert.equal(award([bed(25), bed(25), bedAt(0, 12)]), 'ハットトリック！')
  assert.equal(award([bed(20), bed(20, 3), bed(20)]), 'ロートン！')
  assert.equal(award([bed(5, 2), bed(5, 2), bed(5, 2)]), 'スリー・イン・ア・ベッド！')
  assert.equal(award([bed(20, 3), bed(20, 3)]), '')
  assert.equal(sum([bed(20), bed(1)]), 21)
})

test('darts: the barman gets better with each level and an ordinary visitor can beat him', () => {
  const random = dice(77), wins = []
  // Lets go within a fifth of a second of the best moment, a finger's width beside the mark.
  const visitor = rest => { const b = choose(rest), at = middle(b.n, b.times), off = () => (random() - .5) * 17; return land({ x: at.x + off(), y: at.y + off() }, circle(hand.period / 2 + (random() - .5) * .36), random) }
  for (let level = 0; level < levels.length; level++) {
    let won = 0
    for (let k = 0; k < 600; k++) {
      const m = match('zero')
      while (!m.state.over) {
        const s = m.state, p = s.turn ? rival(s.score[1], level, random) : visitor(s.score[0])
        if (m.hit(bedAt(p.x, p.y)).done) m.next()
      }
      won += m.state.winner === 0
    }
    wins.push(won / 600)
  }
  assert(wins[0] > .85 && wins[1] > .6 && wins[1] < .85 && wins[2] > .35 && wins[2] < .6, wins.join(' '))
  let total = 0
  for (let k = 0; k < 300 * rounds.countup * perRound; k++) { const p = visitor(999); total += bedAt(p.x, p.y).points }
  assert(total / 300 > 500 && total / 300 < 850, 'count-up ' + total / 300)
})

test('darts: the best result stays on this device and good games are thanked for', () => {
  const db = new Map(), store = { getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) }
  assert.equal(purse(store, 'a').darts.best, 0)
  purse(store, 'a').keep('darts', { best: 512 })
  assert.equal(purse(store, 'a').darts.best, 512)
  purse(store, 'b').keep('darts', { best: 'x' })
  assert.equal(purse(store, 'b').darts.best, 0)
  assert.deepEqual([299, 300, 450, 600].map(points => amount.darts({ points })), [0, 3, 6, 10])
  assert.deepEqual([0, 1, 2].map(level => amount.darts({ won: true, level })), [5, 10, 15])
  assert.equal(amount.darts({ won: false, level: 2 }), 0)
})
