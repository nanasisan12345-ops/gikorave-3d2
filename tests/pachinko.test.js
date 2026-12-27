import test from 'node:test'
import assert from 'node:assert/strict'
import { begin, calmSpins, catchBall, enter, figures, inRound, machine, most, odds, pay, roundsOf, timing, valid } from '../src/pachinko.js'
import { Field, bends, nailsOf } from '../src/pachinko-board.js'
import { ballsPerPoi, firstBalls, plates, platesFor, purse } from '../src/wallet.js'

const seeded = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
const store = () => { const db = new Map(); return { getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) } }
const seasoned = () => ({ ...machine(), first: false })

test('pachinko: balls run down the board, none is lost and none gets stuck', () => {
  const random = seeded(5), f = new Field(random), ways = {}
  let shot = 0, gone = 0
  const count = list => { for (const e of list) if (e.type === 'in' && e.pocket !== undefined || e.type === 'out' || e.type === 'foul') { gone++; const k = e.type === 'in' ? e.pocket : e.type; ways[k] = (ways[k] ?? 0) + 1 } }
  for (let i = 0; i < 160 * 36; i++) { if (i % 36 === 0) { f.shoot(.42 + random() * .06); shot++ } count(f.tick()) }
  for (let i = 0; i < 60 * 20 && f.balls.length; i++) count(f.tick())
  assert.equal(f.balls.length, 0, 'the board is empty again')
  assert.equal(gone, shot, JSON.stringify(ways))
  assert(ways.start > shot * .03 && ways.start < shot * .25, 'some find the start pocket: ' + JSON.stringify(ways))
  assert(!ways.great, 'the great pocket is shut')
})

test('pachinko: balls keep moving, also in the lower half and with a door open', () => {
  for (const open of [{}, { wing: true }, { great: true }]) {
    const random = seeded(21), f = Object.assign(new Field(random, nailsOf(20814, Object.keys(open).length + (open.great ? 1 : 0))), open), seen = new WeakMap()
    let shot = 0, rests = 0
    for (let i = 0; i < 500 * 36; i++) {
      if (i % 36 === 0) { f.shoot(.38 + random() * .3); shot++ }
      f.tick()
      for (const b of f.balls) {
        if (b.rail != null || b.stage) continue
        const s = seen.get(b)
        if (!s || Math.hypot(b.x - s.x, b.y - s.y) > 9) seen.set(b, { x: b.x, y: b.y, t: 0 })
        else if (++s.t === 45) rests++
        assert(!s || s.t < 150, 'hangs at ' + [b.x, b.y].map(Math.round))
      }
    }
    assert(rests < shot * .015, rests + ' of ' + shot + ' balls rested')
  }
})

test('pachinko: four balls wait, and what they bring is settled when they fall in', () => {
  let state = seasoned()
  for (let i = 0; i < most; i++) state = enter(state, () => .5).state
  const more = enter(state, () => 0)
  assert(more.full && more.state.holds.length === most)
  const hit = begin({ ...seasoned(), holds: [{ r: odds.normal * .9, n: .99, m: .2, reach: 'fire', tone: 'gold' }] })
  assert(hit.turn.hit && hit.turn.stops.every(n => n === 7))
  assert.equal(hit.state.round.left, roundsOf(7), 'the win is kept before the figures stop')
  // A miss never shows three alike, whatever the numbers were.
  const random = seeded(9)
  for (let i = 0; i < 4000; i++) {
    const b = begin({ ...seasoned(), holds: [{ r: .9, n: random(), m: random(), reach: [null, 'normal', 'fish', 'fire'][i % 4], tone: 'white' }] })
    const [x, y, z] = b.turn.stops
    assert(!b.turn.hit && !(x === y && y === z) && b.turn.stops.every(n => figures[n]), b.turn.stops.join())
    assert.equal(x === y, !!b.turn.reach)
    const t = timing(b.turn)
    assert(t.stops[0] < t.stops[1] && t.stops[1] < t.stops[2] && t.stops[2] < t.end)
  }
})

test('pachinko: a win runs through its rounds and leads into the rush or a time of help', () => {
  for (const figure of [3, 4, 7]) {
    let state = { ...seasoned(), round: { figure, left: roundsOf(figure), of: roundsOf(figure), count: 0 } }, balls = 0, over = false
    while (!over) { const r = catchBall(state); state = r.state; over = r.over; assert(++balls < 200) }
    assert.equal(balls, roundsOf(figure) * inRound)
    assert.equal(state.hot, figure % 2 === 1)
    assert.equal(state.help, figure % 2 ? 0 : calmSpins)
    assert.equal(state.round, null)
  }
  // The same figure brings more out of the rush, and that survives a break.
  for (const n of [.05, .99]) {
    const [calm, rush] = [false, true].map(hot => begin({ ...seasoned(), hot, holds: [{ r: 0, n, m: .2, reach: null, tone: 'white' }] }).state)
    assert(rush.round.of > calm.round.of && rush.round.left === rush.round.of)
    assert.deepEqual(valid(JSON.parse(JSON.stringify(rush))).round, rush.round)
    assert.deepEqual(valid(JSON.parse(JSON.stringify(calm))).round, calm.round)
  }
  // Damaged notes give a machine that can be played.
  for (const bad of [null, 4, {}, { holds: 'x', round: { figure: 99, left: -3 }, shown: [1, 2] }, { round: { figure: 7, left: 400, count: 99 }, holds: [{ r: 5, tone: 'pink' }] }]) {
    const s = valid(bad)
    assert(s.holds.length <= most && (!s.round || s.round.left <= s.round.of && s.round.count < inRound) && s.shown.length === 3)
  }
  assert.deepEqual(valid(JSON.parse(JSON.stringify({ ...seasoned(), hot: true, chain: 3, won: 480 }))).chain, 3)
})

test('pachinko: over many hours it gives more than it takes, and forcing it does not pay', () => {
  const play = (seed, power, shots) => {
    const random = seeded(seed), f = new Field(random)
    let state = seasoned(), out = 0, back = 0, t = 0, last = 0, wait = 0, end = 0, turn = null, linked = false
    while (out < shots) {
      t += 1 / 60
      if (t - last >= .6 && (state.round ? wait < t + 1 : state.holds.length < most)) { f.shoot(power + (random() - .5) * .04); out++; last = t }
      // As in the game: nothing changes on the board before the figures have stopped.
      f.wing = (state.hot || state.help > 0) && !state.round || !!turn?.hit && linked
      f.great = !!state.round && !turn && t > wait
      for (const e of f.tick()) {
        if (e.type === 'foul') out--
        if (e.type !== 'in') continue
        back += pay[e.pocket]
        if (e.pocket === 'start' || e.pocket === 'wing') state = enter(state, random).state
        if (e.pocket === 'great' && state.round && !turn) { const r = catchBall(state); state = r.state; if (r.closed) wait = t + 1.6 }
      }
      if (turn && t > end) { if (turn.hit) wait = t + 3.4; turn = null }
      if (!turn && !state.round && t > wait) { const b = begin(state); if (b) { linked = state.hot || state.help > 0; state = b.state; turn = b.turn; end = t + timing(turn).end } }
    }
    return back / out
  }
  const well = play(4, .4, 9000), hard = play(5, .9, 2500)
  assert(well > .75 && well < 2.1, 'played well: ' + well.toFixed(2))
  assert(hard < .7, 'played too hard: ' + hard.toFixed(2))
})

test('pachinko: the nails are set once a day, alike for everybody, and only they make the difference', () => {
  const text = b => JSON.stringify([b.set, b.pins, b.wheels]), seen = new Set()
  for (let day = 20814; day < 20834; day++) for (let no = 0; no < 3; no++) {
    const b = nailsOf(day, no)
    assert.equal(text(b), text(nailsOf(day, no)))
    seen.add(text(b))
    assert(b.pins.length > 150 && b.pins.length <= 260 && b.pins.every(p => p.every(Number.isFinite) && Math.hypot(p[0], p[1]) < 195))
    for (const [k, [low, high]] of Object.entries(bends)) assert(b.set[k] >= low && b.set[k] <= high, k)
    // A ball finds room between the end of the road and the nails over the pocket.
    const eye = b.pins.filter(p => p[1] === -78 && Math.abs(p[0]) < 12), rest = b.pins.filter(p => !eye.includes(p))
    assert.equal(eye.length, 2)
    for (const e of eye) for (const p of rest) assert(Math.hypot(p[0] - e[0], p[1] - e[1]) > 13, day + ' ' + no)
  }
  assert.equal(seen.size, 60)
  // How many balls of a thousand find the start pocket.
  const into = b => { const f = new Field(seeded(3), b); let n = 0; for (let i = 0; i < 1000 * 36; i++) { if (i % 36 === 0) f.shoot(.48); for (const e of f.tick()) if (e.pocket === 'start') n++ } return n }
  const found = [0, 1, 2, 3, 4, 5].map(i => into(nailsOf(20814 + (i / 3 | 0), i % 3)))
  assert(found.every(n => n > 10 && n < 160), found.join())
  assert(Math.max(...found) > Math.min(...found) * 1.2, found.join())
})

test('wallet: balls are lent, become plates, and the plates are worth what they cost', () => {
  const db = store(), w = purse(db, 'a')
  assert.equal(w.treat(), firstBalls)
  assert.equal(w.treat(), 0, 'only once')
  w.earn(100)
  assert.equal(w.lend(101), 0)
  assert.equal(w.lend(100), 100 * ballsPerPoi)
  assert(w.money.roll(1, 0) && w.money.roll(0, 6) && !w.money.roll(1e6, 0))
  assert.equal(w.balls, firstBalls + 2505)
  for (const p of plates) assert.equal(p.balls, p.poi * ballsPerPoi, 'bought and sold at one rate')
  assert.deepEqual(platesFor(3140), [1, 1, 1])
  w.trade()
  assert.equal(w.balls, 5, 'the rest stays')
  assert.equal(w.kobans, 2)
  const again = purse(db, 'a')
  assert.equal(again.kobans, 2, 'kept after a reload')
  assert.equal(again.sell(), 105)
  assert.equal(again.sell(), 0)
  assert.equal(again.poi, 105)
})
