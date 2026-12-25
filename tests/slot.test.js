import test from 'node:test'
import assert from 'node:assert/strict'
import { symbols, pays, lines, reels, bets, bonus, odds, machine, lever, rest, helps, finish, settle, judge, lineWin, reachOf, windowAt, returns, slip, patience, pull, valid, validTurn } from '../src/slot.js'
import { purse, medalsPerPoi, exchanges } from '../src/wallet.js'

const row = (kinds, at = 1) => kinds.map(k => ['fish', 'bell', 'yarn'].map((s, i) => i === at ? k : s))
const seeded = seed => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const strips = turn => reels[turn.free ? 'bonus' : 'base']
const turnOf = more => ({ free: false, stake: 1, flag: null, paw: 0, aims: [], fresh: null, pull: slip, ...more })
const find = (set, kind, wild) => {
  for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) for (let k = 0; k < 32; k++)
    if (judge(windowAt(set, [i, j, k]), wild).some(w => w.kind === kind && w.count === 3)) return [i, j, k]
}
// Four ways to stop the reels, in any order: blindly, aiming well, always as early as
// possible, and trying to miss.
const hands = {
  blind: (turn, stops, r, random) => Math.floor(random() * 32),
  aiming: (turn, stops, r, random) => { let at = Math.floor(random() * 32); for (let k = 0; k < 32 && !helps(turn, stops, r, at); k++) at = (at + 31) % 32; return at },
  same: () => 0,
  missing: (turn, stops, r, random) => { let at = Math.floor(random() * 32); for (let k = 0; k < 32 && helps(turn, stops, r, at); k++) at = (at + 31) % 32; return at },
}
function play(hand, spins, random) {
  let state = machine(), paid = 0, n = 0, most = 0
  while (n < spins || state.free) {
    if (!state.free) n++
    const { turn, state: at } = lever(state, 1, random), stops = [null, null, null]
    for (const r of [[0, 1, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1]][Math.floor(random() * 4)]) {
      const s = rest(turn, stops, r, hands[hand](turn, stops, r, random))
      stops[r] = s.stop
    }
    const end = finish(at, turn, stops), three = end.wins.filter(w => w.count === 3)
    // Nothing that was not drawn, never two at once, and no common win is lost.
    assert.ok(three.length < 2 && three.every(w => w.kind === turn.flag || turn.aims.includes(w.kind)), hand + JSON.stringify([turn, stops]))
    if (turn.flag) assert.equal(three[0]?.kind, turn.flag)
    state = end.state
    most = Math.max(most, state.held.length)
    paid += end.wins.reduce((sum, w) => sum + (w.kind === 'seven' ? 0 : w.paid), 0)
  }
  return { paid: paid / spins / lines.length, most }
}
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
  const first = finish({ ...machine(), bet: 5, held: [{ kind: 'cat', stake: 2, age: 0 }] }, turnOf({ stake: 5, aims: ['cat'] }), find(reels.base, 'cat', false))
  assert.equal(first.entered, true)
  assert.equal(first.state.free, bonus.spins)
  assert.equal(first.state.bet, 2, 'the bonus keeps the bet it was drawn with')
  assert.equal(first.state.held.length, 0)
  const { turn, state } = lever(first.state, 20, () => .999)
  assert.equal(turn.stake, 2)
  const again = finish(state, { ...turn, flag: 'cat' }, find(reels.bonus, 'cat', true))
  assert.equal(again.added, 5)
  assert.equal(again.state.free, 14)
  assert.equal(again.pay, again.wins.reduce((n, w) => n + w.pay, 0) * 2 * bonus.times)
  assert.equal(settle({ ...machine(), free: 1, bet: 1 }, turnOf({ free: true })).ended, true)
})
test('a bonus cannot run for ever', () => {
  const state = { ...machine(), free: 3, played: bonus.most - 3, bet: 1 }, stops = find(reels.bonus, 'cat', true)
  const next = finish(state, turnOf({ free: true, flag: 'cat' }), stops).state
  assert.equal(next.free + next.played, bonus.most)
})
test('a great win waits until it is lined up, and pays the stake it was drawn with', () => {
  const seven = () => { let n = 0; return () => n++ ? 0 : odds.base.paw + odds.base.fish + odds.base.yarn + odds.base.bell + odds.base.crown + odds.base.cat + odds.base.seven / 2 }
  const { turn, state } = lever(machine(), 10, seven())
  assert.deepEqual([turn.fresh, turn.flag, turn.aims], ['seven', null, ['seven']])
  const missed = finish(state, turn, [0, 0, 1].map((at, r) => r ? at : 0).reduce((stops, at, r) => { let k = at; for (let n = 0; n < 32 && helps(turn, stops, r, k); n++) k = (k + 31) % 32; stops[r] = rest(turn, stops, r, k).stop; return stops }, [null, null, null]))
  assert.deepEqual(missed.state.held, [{ kind: 'seven', stake: 10, age: 1 }])
  const next = lever(missed.state, 1, () => .999), hit = finish(next.state, next.turn, find(reels.base, 'seven', false))
  assert.equal(hit.wins.find(w => w.kind === 'seven').paid, 7770)
  assert.equal(hit.state.held.length, 0)
})
test('a reel stops where it is pressed, and slips four symbols at most as a rule', () => {
  let far = 0, still = 0, n = 0
  const random = seeded(3)
  for (let i = 0; i < 4000; i++) {
    const { turn } = lever(machine(), 1, random), stops = [null, null, null]
    for (const r of [0, 1, 2]) {
      const at = Math.floor(random() * 32), s = rest(turn, stops, r, at)
      assert.equal((at - s.slip + 32) % 32, s.stop)
      stops[r] = s.stop
      n++
      if (s.slip > slip) far++
      if (!s.slip) still++
    }
  }
  assert.ok(far / n < .05 && still / n > .5, far / n + ' ' + still / n)
  assert.equal(pull(0), slip)
  assert.ok(pull(patience + 2) > slip)
})
test('the last reel is watched for the best line that is still open', () => {
  assert.equal(reachOf(row(['seven', 'seven', 'fish'])).kind, 'seven')
  const none = [['fish', 'crown', 'yarn'], ['bell', 'cat', 'seven'], ['fish', 'fish', 'fish']]
  assert.equal(reachOf(none), null)
  // Whichever two reels are standing.
  const [l, m, r] = row(['seven', 'seven', 'seven'])
  for (const view of [[l, m, null], [l, null, r], [null, m, r]]) assert.equal(reachOf(view).kind, 'seven')
})
test('about half of all short visits end with more medals', () => {
  const random = seeded(21), visits = []
  for (let v = 0; v < 900; v++) {
    let state = machine(), paid = 0
    for (let n = 0; n < 100 || state.free; ) {
      if (!state.free) n++
      const { turn, state: at } = lever(state, 1, random), end = settle(at, turn, undefined, random)
      paid += end.pay
      state = end.state
    }
    visits.push(paid / 100 / lines.length)
  }
  visits.sort((a, b) => a - b)
  const more = visits.filter(v => v > 1).length / visits.length
  assert.ok(more > .43 && more < .58, String(more))
  assert.ok(visits[450] > .92 && visits[90] > .55, visits[450] + ' ' + visits[90])
})
test('the machine is kind: it returns between 135 and 147 percent', () => {
  const r = returns()
  assert.ok(r.total > 1.35 && r.total < 1.47, String(r.total))
  assert.ok(r.enter > 1 / 120 && r.enter < 1 / 95, String(r.enter))
  // However the reels are stopped, the played machine agrees with the count. The rare
  // sevens are left out of both.
  const sevens = (odds.base.seven + r.enter * r.length * odds.bonus.seven * bonus.times) * pays.seven / lines.length
  for (const hand of Object.keys(hands)) {
    const { paid, most } = play(hand, 40000, seeded(7))
    assert.ok(Math.abs(paid - (r.total - sevens)) < .07, hand + ' ' + paid + ' ' + (r.total - sevens))
    assert.ok(most < 9, hand + ' keeps ' + most)
  }
})
test('a spin that was left is stopped and paid, and a damaged store is refused', () => {
  const random = seeded(5), state = machine()
  for (const flag of ['fish', 'yarn', 'bell', 'paw']) for (const stops of [[null, null, null], [rest(turnOf({ flag }), [null, null, null], 0, 9).stop, null, null]])
    assert.ok(settle(state, turnOf({ flag }), stops, random).wins.some(w => w.kind === flag && w.count === 3))
  const kept = JSON.parse(JSON.stringify({ ...machine(), bet: 5, held: [{ kind: 'seven', stake: 5, age: 2 }], turn: turnOf({ stake: 5, flag: 'bell', paw: 1 }) }))
  assert.deepEqual(valid(kept).held, kept.held)
  assert.deepEqual([validTurn(kept.turn, valid(kept)).flag, validTurn(kept.turn, valid(kept)).stake], ['bell', 5])
  assert.deepEqual(valid({ bet: 5, free: 2 }), { free: 2, played: 0, bonusWin: 0, bet: 5, held: [] }, 'a machine kept by the former version')
  for (const bad of [null, {}, { bet: 3 }, { bet: 1, held: 'x' }, { bet: 1, held: [{ kind: 'seven', stake: 1e9 }, null, { kind: 'fish', stake: 1 }] }]) assert.deepEqual(valid(bad), machine())
  for (const bad of [null, {}, { stake: 7 }, { stake: 1e9, flag: 'seven' }]) assert.equal(validTurn(bad, machine()), null)
  assert.equal(validTurn({ stake: 1, flag: 'toString' }, machine()).flag, null)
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
