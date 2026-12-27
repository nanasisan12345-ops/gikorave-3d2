// The rules of the three pachinko machines as plain data: what a ball in the start pocket is
// worth, how a win runs, and what is left to do when somebody gets up in the middle of it. The
// way of the balls is in pachinko-board.js, everything visible in pachinko-machine.js and -game.js.
//
// As in a real hall there are three kinds: one that wins often and little, one in between, and
// one that keeps its people waiting and then pours. The chances are far kinder than real ones.
//   odds    normal, while the rush lasts (hot), and before the first win ever (first)
//   pay     balls for each pocket;  each: balls in one round
//   figures how often each figure comes when it wins; odd ones lead into the rush where `odd` is set
//   rounds  [usual, three sevens] out of quiet play, `more` the same out of the rush
//   st      turns the rush lasts; 0: until the next win.  help: turns of help after an even win
//   scenes  the long pictures of a reach, from the everyday one to the one nobody forgets
//   easy    at best this share of the balls finds the start pocket: quiet, with the small wing open
export const models = [
  {
    id: 'festival', name: 'ネコ夏祭り', kind: 'ライトミドル', rush: 'お祭りラッシュ', calm: '夏祭りタイム', scenes: ['fish', 'fire', 'parade'],
    odds: { normal: 1 / 29, hot: 1 / 9, first: 1 / 12 }, pay: { start: 3, wing: 1, sideL: 3, sideR: 3, great: 6 }, each: 8,
    figures: { 1: .10, 2: .20, 3: .11, 4: .20, 5: .11, 6: .20, 7: .08 }, odd: true, rounds: [3, 10], more: [6, 16], st: 0, help: 14, right: false, easy: [.2, .4, .19],
  },
  {
    id: 'sweets', name: 'ネコの洋菓子店', kind: '甘デジ', rush: 'おかわりタイム', calm: 'おかわりタイム', scenes: ['puff', 'oven', 'cake'],
    odds: { normal: 1 / 23, hot: 1 / 9, first: 1 / 9 }, pay: { start: 2, wing: 1, sideL: 3, sideR: 3, great: 5 }, each: 6,
    figures: { 1: .15, 2: .15, 3: .15, 4: .15, 5: .15, 6: .15, 7: .10 }, odd: false, rounds: [3, 6], more: [3, 8], st: 8, help: 0, right: false, easy: [.24, .68, .3],
  },
  {
    id: 'ninja', name: '忍びの黒猫', kind: 'ミドル', rush: '月影ラッシュ', calm: '忍びの刻', scenes: ['star', 'duel', 'storm'],
    odds: { normal: 1 / 46, hot: 1 / 8, first: 1 / 20 }, pay: { start: 3, wing: 1, sideL: 3, sideR: 3, great: 8 }, each: 9,
    figures: { 1: .13, 2: .16, 3: .13, 4: .16, 5: .14, 6: .16, 7: .12 }, odd: true, rounds: [4, 9], more: [4, 10], st: 14, help: 12, right: true, easy: [.22, 1.02, .19],
  },
]
export const most = 4
const calmly = models[0], tones = ['white', 'blue', 'red', 'gold']
export const roundsOf = (m, n, rush = false) => (rush ? m.more : m.rounds)[n === 7 ? 1 : 0]

export function machine() {
  return { shown: [7, 7, 3], turns: 0, wins: 0, hot: false, st: 0, help: 0, holds: [], round: null, chain: 0, won: 0, first: true }
}
const pick = (table, r) => {
  let last = null
  for (const [k, p] of Object.entries(table)) { last = k; if ((r -= p) < 0) return k }
  return last
}
const chance = (state, m) => state.hot ? m.odds.hot : state.first ? m.odds.first : m.odds.normal

// A ball fell into the start pocket: what will come of it is settled at once and kept.
// The colour of the ball that waits gives a hint; gold never lies.
export function enter(state, random = Math.random, m = calmly) {
  if (state.holds.length >= most) return { state, full: true }
  const r = random(), hit = r < chance(state, m), way = random(), seen = random(), [one, two, three] = m.scenes
  const reach = hit ? way < .14 ? 'normal' : way < .42 ? one : way < .74 ? two : three : way < .062 ? 'normal' : way < .078 ? one : way < .086 ? two : way < .088 ? three : null
  const tone = hit ? seen < .10 ? 'gold' : seen < .55 ? 'red' : seen < .78 ? 'blue' : 'white' : reach && reach !== 'normal' ? seen < .16 ? 'red' : seen < .5 ? 'blue' : 'white' : seen < .035 ? 'blue' : 'white'
  return { state: { ...state, holds: [...state.holds, { r, n: random(), m: random(), reach, tone }] }, full: false }
}
// Signs on the way to the last figure, drawn from what the ball brought along: how far the little
// story goes (0 to 5), how often the figures start once more, whether the cats run by, and
// whether the great ornament comes down before the end.
function omens(h, hit, reach, quick) {
  const x = (h.n * 7919 + h.m * 104729) % 1, y = (h.n * 3571 + h.m * 65537) % 1, z = (h.m * 9973) % 1, big = reach && reach !== 'normal'
  return {
    steps: quick ? 0 : hit ? x < .18 ? 5 : x < .5 ? 4 : x < .8 ? 3 : 2 : big ? x < .1 ? 4 : x < .5 ? 3 : 2 : reach ? x < .5 ? 2 : 1 : x < .05 ? 2 : x < .22 ? 1 : 0,
    again: quick || !big ? 0 : hit ? y < .3 ? 3 : y < .72 ? 2 : y < .9 ? 1 : 0 : y < .04 ? 3 : y < .22 ? 2 : y < .6 ? 1 : 0,
    herd: !quick && big && (hit ? z < .34 : z < .07),
    drop: !!big && (hit ? (x + y) % 1 < .75 : (x + y) % 1 < .12),
  }
}
// The next one that waits starts to turn. The chance is that of the moment it starts.
export function begin(state, m = calmly) {
  const [h, ...holds] = state.holds
  if (!h || state.round) return null
  const hit = h.r < chance(state, m), left = +pick(m.figures, h.n), quick = state.hot || state.help > 0
  // Drawn as a miss, but the chance has risen since: it still comes with a proper reach. The
  // longest picture would hold up the rush.
  const drawn = hit ? h.reach ?? 'normal' : h.reach, reach = quick && drawn === m.scenes[2] ? m.scenes[1] : drawn
  const other = d => (left - 1 + d + 7) % 7 + 1
  const stops = hit ? [left, left, left] : reach ? [left, left, other(h.m < .5 ? 1 : -1)] : [left, other(1 + Math.floor(h.m * 6)), Math.floor(h.m * 6.99 * 7) % 7 + 1]
  const next = { ...state, shown: stops, holds, turns: state.turns + 1, help: Math.max(0, state.help - 1) }
  if (state.hot && m.st) { next.st = Math.max(0, state.st - 1); next.hot = next.st > 0 }
  // Leaving now loses nothing: what the figures will show is already in the state.
  if (hit) win(next, left, m, state)
  return { state: next, turn: { hit, reach, big: m.scenes.indexOf(reach) + 1, stops, tone: h.tone, quick, waiting: holds.length, last: !hit && quick && !next.hot && !next.help, ...omens(h, hit, reach, quick) } }
}
function win(state, figure, m, was) {
  const linked = was.hot || was.help > 0, of = roundsOf(m, figure, was.hot)
  Object.assign(state, { round: { figure, left: of, of, count: 0 }, wins: state.wins + 1, chain: linked ? state.chain + 1 : 1, won: linked ? state.won : 0, first: false, hot: false, st: 0, help: 0 })
}
// A ball in the great pocket. Returns whether the round, and whether the whole win is over.
export function catchBall(state, m = calmly) {
  if (!state.round) return { state, closed: true, over: false }
  const round = { ...state.round, count: state.round.count + 1 }
  return round.count >= m.each ? endRound({ ...state, round }, m) : { state: { ...state, round }, closed: false, over: false }
}
// Whether a win with this figure opens the rush.
export const rushAfter = (m, figure) => !m.odd || figure % 2 === 1
export function endRound(state, m = calmly) {
  const round = { ...state.round, count: 0, left: state.round.left - 1 }
  if (round.left > 0) return { state: { ...state, round }, closed: true, over: false }
  const rush = rushAfter(m, round.figure)
  return { state: { ...state, round: null, turns: 0, hot: rush, st: rush ? m.st : 0, help: rush ? 0 : m.help }, closed: true, over: true }
}
// The small wings help to the start pocket while luck is raised.
export const helping = state => state.hot || state.help > 0
const whole = (v, top) => Number.isInteger(v) && v > 0 ? Math.min(v, top) : 0
const part = v => typeof v === 'number' && v >= 0 && v < 1 ? v : .999
// What the browser kept, read with care.
export function valid(s, m = calmly) {
  if (!s || typeof s !== 'object') return machine()
  const f = whole(s.round?.figure, 7), of = f ? roundsOf(m, f, s.round.of === roundsOf(m, f, true)) : 0, left = whole(s.round?.left, of), st = m.st ? whole(s.st, m.st) : 0
  return {
    shown: Array.isArray(s.shown) && s.shown.length === 3 && s.shown.every(n => m.figures[n]) ? [...s.shown] : [7, 7, 3],
    turns: whole(s.turns, 1e6), wins: whole(s.wins, 1e6), hot: s.hot === true && (!m.st || st > 0), st, help: whole(s.help, m.help), chain: whole(s.chain, 1e4), won: whole(s.won, 1e8), first: s.first !== false && !s.wins,
    holds: (Array.isArray(s.holds) ? s.holds : []).slice(0, most).map(h => ({ r: part(h?.r), n: part(h?.n), m: part(h?.m), reach: h?.reach === 'normal' || m.scenes.includes(h?.reach) ? h.reach : null, tone: tones.includes(h?.tone) ? h.tone : 'white' })),
    round: left ? { figure: f, left, of, count: whole(s.round.count, m.each - 1) } : null,
  }
}
// How long the figures turn, and when each of them stops. `starts`: the figures come to a halt
// and start once more; everything else is counted from the last of these starts.
export const once = 2.7
export function timing(turn) {
  const from = (turn.again ?? 0) * once, late = v => v + from
  if (turn.big) {
    // A short picture, a middle one, and one that takes its time.
    const long = [6.8, 8.4, 19.5][turn.big - 1], scene = 5.2, last = scene + long - 1.8
    return { from, stops: [1.1, 1.9, scene + long].map(late), call: late(2.0), scene: late(scene), last: late(last), end: late(scene + long + 1.2) }
  }
  if (turn.reach) return { from, stops: [1.1, 1.9, 7.2].map(late), call: late(2.0), end: late(8.0) }
  const k = turn.quick ? .34 : turn.waiting >= 3 ? .45 : turn.waiting ? .72 : 1
  return { from, stops: [2.4 * k, 3.2 * k, 4.4 * k], end: 4.4 * k + .55 }
}
