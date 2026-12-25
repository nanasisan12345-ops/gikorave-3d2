// The rules of ネコ夏祭り as plain data: what a ball in the start pocket is worth, how a win
// runs, and what is left to do when somebody gets up in the middle of it. The way of the
// balls is in pachinko-board.js, everything visible in pachinko-machine.js and -game.js.
export const odds = { normal: 1 / 31, hot: 1 / 9, first: 1 / 12 }
export const pay = { start: 3, wing: 1, sideL: 3, sideR: 3, great: 6 }
export const inRound = 8, most = 4, calmSpins = 14
// Odd figures lead into the rush until the next win, even ones into a short time of help.
export const figures = { 1: .10, 2: .20, 3: .11, 4: .20, 5: .11, 6: .20, 7: .08 }
// A win out of the rush is worth much more.
export const roundsOf = (n, rush = false) => n === 7 ? rush ? 16 : 10 : rush ? 6 : 3
const kinds = ['normal', 'fish', 'fire'], tones = ['white', 'blue', 'red', 'gold']

export function machine() {
  return { shown: [7, 7, 3], turns: 0, wins: 0, hot: false, help: 0, holds: [], round: null, chain: 0, won: 0, first: true }
}
const pick = (table, r) => {
  let last = null
  for (const [k, p] of Object.entries(table)) { last = k; if ((r -= p) < 0) return k }
  return last
}
const chance = state => state.hot ? odds.hot : state.first ? odds.first : odds.normal

// A ball fell into the start pocket: what will come of it is settled at once and kept.
// The colour of the ball that waits gives a hint; gold never lies.
export function enter(state, random = Math.random) {
  if (state.holds.length >= most) return { state, full: true }
  const r = random(), hit = r < chance(state), way = random(), seen = random()
  const reach = hit ? way < .16 ? 'normal' : way < .55 ? 'fish' : 'fire' : way < .062 ? 'normal' : way < .080 ? 'fish' : way < .089 ? 'fire' : null
  const tone = hit ? seen < .10 ? 'gold' : seen < .55 ? 'red' : seen < .78 ? 'blue' : 'white' : reach && reach !== 'normal' ? seen < .16 ? 'red' : seen < .5 ? 'blue' : 'white' : seen < .035 ? 'blue' : 'white'
  return { state: { ...state, holds: [...state.holds, { r, n: random(), m: random(), reach, tone }] }, full: false }
}
// The next one that waits starts to turn. The chance is that of the moment it starts.
export function begin(state) {
  const [h, ...holds] = state.holds
  if (!h || state.round) return null
  const hit = h.r < chance(state), left = +pick(figures, h.n)
  // Drawn as a miss, but the chance has risen since: it still comes with a proper reach.
  const reach = hit ? h.reach ?? 'normal' : h.reach
  const other = d => (left - 1 + d + 7) % 7 + 1
  const stops = hit ? [left, left, left] : reach ? [left, left, other(h.m < .5 ? 1 : -1)] : [left, other(1 + Math.floor(h.m * 6)), Math.floor(h.m * 6.99 * 7) % 7 + 1]
  const help = Math.max(0, state.help - 1)
  const next = { ...state, shown: stops, holds, turns: state.turns + 1, help }
  // Leaving now loses nothing: what the figures will show is already in the state.
  if (hit) win(next, left)
  return { state: next, turn: { hit, reach, stops, tone: h.tone, quick: state.hot || state.help > 0, waiting: holds.length } }
}
function win(state, figure) {
  const linked = state.hot || state.help > 0, of = roundsOf(figure, state.hot)
  Object.assign(state, { round: { figure, left: of, of, count: 0 }, wins: state.wins + 1, chain: linked ? state.chain + 1 : 1, won: linked ? state.won : 0, first: false, hot: false, help: 0 })
}
// A ball in the great pocket. Returns whether the round, and whether the whole win is over.
export function catchBall(state) {
  if (!state.round) return { state, closed: true, over: false }
  const round = { ...state.round, count: state.round.count + 1 }
  return round.count >= inRound ? endRound({ ...state, round }) : { state: { ...state, round }, closed: false, over: false }
}
export function endRound(state) {
  const round = { ...state.round, count: 0, left: state.round.left - 1 }
  if (round.left > 0) return { state: { ...state, round }, closed: true, over: false }
  const odd = round.figure % 2 === 1
  return { state: { ...state, round: null, turns: 0, hot: odd, help: odd ? 0 : calmSpins }, closed: true, over: true }
}
// The small wings help to the start pocket while luck is raised.
export const helping = state => state.hot || state.help > 0
const whole = (v, top) => Number.isInteger(v) && v > 0 ? Math.min(v, top) : 0
const part = v => typeof v === 'number' && v >= 0 && v < 1 ? v : .999
// What the browser kept, read with care.
export function valid(s) {
  if (!s || typeof s !== 'object') return machine()
  const f = whole(s.round?.figure, 7), of = f ? roundsOf(f, s.round.of === roundsOf(f, true)) : 0, left = whole(s.round?.left, of)
  return {
    shown: Array.isArray(s.shown) && s.shown.length === 3 && s.shown.every(n => figures[n]) ? [...s.shown] : [7, 7, 3],
    turns: whole(s.turns, 1e6), wins: whole(s.wins, 1e6), hot: s.hot === true, help: whole(s.help, calmSpins), chain: whole(s.chain, 1e4), won: whole(s.won, 1e8), first: s.first !== false && !s.wins,
    holds: (Array.isArray(s.holds) ? s.holds : []).slice(0, most).map(h => ({ r: part(h?.r), n: part(h?.n), m: part(h?.m), reach: kinds.includes(h?.reach) ? h.reach : null, tone: tones.includes(h?.tone) ? h.tone : 'white' })),
    round: left ? { figure: f, left, of, count: whole(s.round.count, inRound - 1) } : null,
  }
}
// No two machines are set alike: each likes one strength of the handle best, one of the three
// is generous, one is not. Drawn anew with every visit; only the figures tell, by how often
// they turn. The worst strength still gives back about what it takes.
const likes = [[.39, .45], [.48, .54], [.57, .63]], tops = [1, .5, .15], poor = -.18, width = .075
export function settings(random = Math.random) {
  const mix = list => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l }
  const best = mix(likes)
  return mix(tops).map((top, i) => ({ top, best: best[i][0] + (best[i][1] - best[i][0]) * random() }))
}
export const kindness = ({ top, best }, power) => poor + (top - poor) * Math.exp(-(((power - best) / width) ** 2))
// How long the figures turn, and when each of them stops.
export function timing(turn) {
  if (turn.reach === 'fish' || turn.reach === 'fire') return { stops: [1.1, 1.9, 13.4], call: 2.0, scene: 5.2, last: 11.6, end: 14.4 }
  if (turn.reach) return { stops: [1.1, 1.9, 7.2], call: 2.0, end: 8.0 }
  const k = turn.quick ? .34 : turn.waiting >= 3 ? .45 : turn.waiting ? .72 : 1
  return { stops: [2.4 * k, 3.2 * k, 4.4 * k], end: 4.4 * k + .55 }
}
