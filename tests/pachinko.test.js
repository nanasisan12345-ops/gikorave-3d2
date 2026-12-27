import test from 'node:test'
import assert from 'node:assert/strict'
import { begin, catchBall, enter, helping, machine, models, most, roundsOf, rushAfter, timing, valid } from '../src/pachinko.js'
import { Field, nailsOf, plans } from '../src/pachinko-board.js'
import { ballsPerPoi, firstBalls, plates, platesFor, purse } from '../src/wallet.js'
import { ball } from '../src/ledger.js'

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

test('pachinko: a shot that is too weak rolls back down the rail before the eyes of the player', () => {
  for (const power of [0, .08, .15, .25]) {
    const random = seeded(8), f = new Field(random), last = new Map()
    let fouls = 0
    for (let i = 0; i < 200 * 36; i++) {
      if (i % 36 === 0) f.shoot(power)
      const e = f.tick()
      fouls += e.filter(x => x.type === 'foul').length
      // Whatever goes has reached the lower end of the rail, a pocket or the way out.
      for (const [b, [x, y]] of last) if (!f.balls.includes(b)) { assert(y < 100, 'gone at ' + [x, y].map(Math.round)); last.delete(b) }
      // And none leaps: no more than its speed allows in a sixtieth of a second.
      for (const b of f.balls) { const l = last.get(b); if (l && !b.stage && !l[2]) assert(Math.hypot(b.x - l[0], b.y - l[1]) < 45, 'leaps at ' + [b.x, b.y].map(Math.round)); last.set(b, [b.x, b.y, b.stage]) }
    }
    if (!power) assert(fouls > 20, 'the weakest come back: ' + fouls)
  }
})

test('pachinko: on no machine a ball vanishes or leaps on its way', () => {
  for (const no of [0, 1, 2]) for (const open of [{}, { wing: true }, { great: true }]) {
    const random = seeded(17 + no), f = Object.assign(new Field(random, nailsOf(20815, no)), open), last = new Map(), { pockets } = plans[no]
    let inside = 0
    for (let i = 0; i < 250 * 36; i++) {
      if (i % 36 === 0) f.shoot(random())
      f.tick()
      for (const [b, l] of last) if (!f.balls.includes(b)) {
        const pocket = Object.values(pockets).some(q => Math.abs(l.x - q.x) < Math.max(q.w, q.tulip ?? 0, q.open ?? 0) / 2 + 14 && l.y > q.y - 16 && l.y < q.y + 30)
        assert(l.rail > 215 || pocket || l.y < -170 && Math.abs(l.x) < 60 || l.y < -185, models[no].id + ' vanishes at ' + [l.x, l.y].map(Math.round))
        last.delete(b)
      }
      for (const b of f.balls) {
        const l = last.get(b), v = Math.max(Math.hypot(b.vx, b.vy), Math.abs(b.v ?? 0))
        if (l) assert(Math.hypot(b.x - l.x, b.y - l.y) < Math.max(v, l.v) / 60 + 11, models[no].id + ' leaps at ' + [b.x, b.y].map(Math.round))
        if (b.stage && !l?.stage) inside++
        last.set(b, { x: b.x, y: b.y, v, rail: b.rail, stage: b.stage })
      }
    }
    assert(inside > 0, 'some take the way inside')
  }
})

test('pachinko: balls keep moving, also in the lower half and with a door open', () => {
  for (const no of [0, 1, 2]) for (const open of [{}, { wing: true }, { great: true }]) {
    const random = seeded(21), f = Object.assign(new Field(random, nailsOf(20814, no)), open), seen = new WeakMap()
    let shot = 0, rests = 0
    for (let i = 0; i < 400 * 36; i++) {
      // On the third board also the way on the right hand side.
      if (i % 36 === 0) { f.shoot(no === 2 && i % 72 ? .92 + random() * .08 : .38 + random() * .3); shot++ }
      f.tick()
      for (const b of f.balls) {
        if (b.rail != null || b.stage) continue
        const s = seen.get(b)
        if (!s || Math.hypot(b.x - s.x, b.y - s.y) > 9) seen.set(b, { x: b.x, y: b.y, t: 0 })
        else if (++s.t === 45) rests++
        assert(!s || s.t < 170, models[no].id + ' hangs at ' + [b.x, b.y].map(Math.round))
      }
    }
    assert(rests < shot * .02, models[no].id + ' ' + rests + ' of ' + shot + ' balls rested')
  }
})

test('pachinko: four balls wait, and what they bring is settled when they fall in', () => {
  for (const m of models) {
    let state = seasoned()
    for (let i = 0; i < most; i++) state = enter(state, () => .5, m).state
    const more = enter(state, () => 0, m)
    assert(more.full && more.state.holds.length === most)
    const hit = begin({ ...seasoned(), holds: [{ r: m.odds.normal * .9, n: .99, m: .2, reach: m.scenes[1], tone: 'gold' }] }, m)
    assert(hit.turn.hit && hit.turn.stops.every(n => n === 7))
    assert.equal(hit.state.round.left, roundsOf(m, 7), 'the win is kept before the figures stop')
    // A miss never shows three alike, whatever the numbers were.
    const random = seeded(9)
    for (let i = 0; i < 3000; i++) {
      const b = begin({ ...seasoned(), holds: [{ r: .9, n: random(), m: random(), reach: [null, 'normal', ...m.scenes][i % 5], tone: 'white' }] }, m)
      const [x, y, z] = b.turn.stops
      assert(!b.turn.hit && !(x === y && y === z) && b.turn.stops.every(n => m.figures[n]), b.turn.stops.join())
      assert.equal(x === y, !!b.turn.reach)
      const t = timing(b.turn)
      assert(t.from <= t.stops[0] && t.stops[0] < t.stops[1] && t.stops[1] < t.stops[2] && t.stops[2] < t.end)
      assert(!t.scene || t.call < t.scene && t.scene < t.last && t.last < t.stops[2])
    }
  }
})

test('pachinko: signs promise what they should', () => {
  // The more there is to see before the last figure, the more often it wins.
  for (const m of models) {
    const random = seeded(31), seen = {}, count = (k, hit) => { const s = seen[k] ??= [0, 0]; s[0]++; if (hit) s[1]++ }
    for (let i = 0; i < 60000; i++) {
      const { turn } = begin(enter(seasoned(), random, m).state, m)
      count('tone ' + turn.tone, turn.hit); count('big ' + turn.big, turn.hit); if (turn.reach) count('steps ' + turn.steps, turn.hit)
      if (turn.big) { count('again ' + turn.again, turn.hit); count('drop ' + turn.drop, turn.hit); count('herd ' + turn.herd, turn.hit) }
    }
    const rate = k => (seen[k]?.[1] ?? 0) / (seen[k]?.[0] ?? 1), rising = (...list) => list.forEach((k, i) => assert(!i || rate(k) > rate(list[i - 1]), m.id + ' ' + list.map(k => k + ' ' + rate(k).toFixed(2)).join(', ')))
    rising('tone white', 'tone blue', 'tone red', 'tone gold'); rising('big 0', 'big 1', 'big 2', 'big 3'); rising('steps 2', 'steps 3', 'steps 4', 'steps 5')
    rising('again 0', 'again 1', 'again 2', 'again 3'); rising('drop false', 'drop true'); rising('herd false', 'herd true')
    assert.equal(rate('tone gold'), 1, 'gold never lies'); assert.equal(rate('steps 5'), 1)
    assert(rate('big 3') > .5 && rate('big 3') < 1, 'the longest picture is hot, but not certain')
  }
})

test('pachinko: a win runs through its rounds and leads where its machine promises', () => {
  for (const m of models) {
    for (const figure of [3, 4, 7]) {
      let state = { ...seasoned(), round: { figure, left: roundsOf(m, figure), of: roundsOf(m, figure), count: 0 } }, balls = 0, over = false
      while (!over) { const r = catchBall(state, m); state = r.state; over = r.over; assert(++balls < 200) }
      assert.equal(balls, roundsOf(m, figure) * m.each)
      assert.equal(state.hot, rushAfter(m, figure))
      assert.equal(state.st, state.hot ? m.st : 0)
      assert.equal(state.help, state.hot ? 0 : m.help)
      assert.equal(state.round, null)
      // The rush of a machine that counts its turns ends after just as many.
      let turns = 0
      for (; helping(state) && turns < 40; turns++) state = begin({ ...state, holds: [{ r: .99, n: .1, m: .3, reach: null, tone: 'white' }] }, m).state
      assert.equal(turns, m.st && rushAfter(m, figure) ? m.st : rushAfter(m, figure) ? 40 : m.help, m.id + ' ' + figure)
    }
    // The same figure brings no less out of the rush, and that survives a break.
    for (const n of [.05, .99]) {
      const [calm, rush] = [false, true].map(hot => begin({ ...seasoned(), hot, st: m.st, holds: [{ r: 0, n, m: .2, reach: null, tone: 'white' }] }, m).state)
      assert(rush.round.of >= calm.round.of && rush.round.left === rush.round.of)
      assert.deepEqual(valid(JSON.parse(JSON.stringify(rush)), m).round, rush.round)
      assert.deepEqual(valid(JSON.parse(JSON.stringify(calm)), m).round, calm.round)
    }
    // Damaged notes give a machine that can be played.
    for (const bad of [null, 4, {}, { holds: 'x', round: { figure: 99, left: -3 }, shown: [1, 2] }, { round: { figure: 7, left: 400, count: 99 }, holds: [{ r: 5, tone: 'pink', reach: 'x' }], hot: true, st: 99 }]) {
      const s = valid(bad, m)
      assert(s.holds.length <= most && (!s.round || s.round.left <= s.round.of && s.round.count < m.each) && s.shown.length === 3 && s.st <= m.st)
    }
    assert.equal(valid(JSON.parse(JSON.stringify({ ...seasoned(), hot: true, st: m.st, chain: 3, won: 480 })), m).chain, 3)
  }
})

test('pachinko: the nails are set once a day, alike for everybody, and only they make the difference', () => {
  const text = b => JSON.stringify([b.set, b.pins, b.wheels]), seen = new Set()
  for (let day = 20814; day < 20834; day++) for (let no = 0; no < 3; no++) {
    const b = nailsOf(day, no)
    assert.equal(text(b), text(nailsOf(day, no)))
    seen.add(text(b))
    assert(b.pins.length > 150 && b.pins.length <= 260 && b.pins.every(p => p.every(Number.isFinite) && Math.hypot(p[0], p[1]) < 212))
    for (const [k, [low, high]] of Object.entries(plans[no].bends)) assert(b.set[k] >= low && b.set[k] <= high, k)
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

test('wallet: every pachinko machine keeps its own place, and no pocket pays more than its machine allows', () => {
  const w = purse(store(), 'a'), money = w.money
  money.roll(0, 4000)
  const balls = () => w.balls
  for (const [no, mark] of ['1', '2', '3'].entries()) {
    assert.deepEqual(ball(money, mark, { draw: null }), {})
    assert.equal(money.hall, no)
    const before = balls()
    ball(money, 'x', { draw: null })
    ball(money, 's', { draw: null })
    assert.equal(balls(), before - 1 + models[no].pay.start, models[no].id)
    money.keep('pachi', { ...valid(money.pachi, models[no]), turns: 10 + no })
  }
  for (const no of [2, 0, 1]) { ball(money, String(no + 1), { draw: null }); assert.equal(valid(money.pachi, models[no]).turns, 10 + no) }
})
