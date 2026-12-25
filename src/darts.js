// Darts without a screen: what a point on the board is worth, how steady a hand is, how the
// two games are counted and how the barman aims. Lengths are millimetres of a real board,
// x to the right and y up from the middle.
export const order = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
export const rings = { bull: 6.35, outer: 15.9, treble: [99.4, 107.4], double: [162, 170], rim: 225.5 }
export const perRound = 3
export const rounds = { countup: 8, zero: 12 }
export const goal = 301
const tau = Math.PI * 2

// Both parts of the bull count 50, as on the machines most people know.
export function bedAt(x, y) {
  const r = Math.hypot(x, y), { bull, outer, treble, double } = rings
  if (r <= outer) return { n: 25, times: 2, points: 50, name: 'ブル', inner: r <= bull }
  if (r > double[1]) return { n: 0, times: 0, points: 0, name: 'はずれ' }
  const n = order[Math.round(Math.atan2(x, y) / tau * 20 + 20) % 20]
  const times = r >= treble[0] && r <= treble[1] ? 3 : r >= double[0] ? 2 : 1
  return { n, times, points: n * times, name: n + (times === 3 ? 'のトリプル' : times === 2 ? 'のダブル' : '') }
}
// The middle of a bed, to aim at. A single is widest outside the treble.
export function middle(n, times = 1) {
  if (n === 25) return { x: 0, y: 0 }
  const a = order.indexOf(n) / 20 * tau, r = times === 3 ? (rings.treble[0] + rings.treble[1]) / 2 : times === 2 ? (rings.double[0] + rings.double[1]) / 2 : 134
  return { x: r * Math.sin(a), y: r * Math.cos(a) }
}

/* ------- the hand of the player */
export const hand = { wide: 80, small: 25, period: 1.3 }
// The circle in which the dart will land: it closes and opens while the dart is held, and
// closes a little less when the arm gets tired.
export function circle(held) {
  const tired = Math.min(16, Math.max(0, held - 3) * 3), small = hand.small + tired
  return small + (hand.wide - small) * (.5 + .5 * Math.cos(tau * held / hand.period))
}
export function sway(time, held) {
  const s = 3 + Math.min(4, held * .8)
  return { x: s * (Math.sin(time * 2.1) + .5 * Math.sin(time * 3.7 + 1)), y: s * (Math.cos(time * 1.7) + .5 * Math.sin(time * 4.3)) }
}
// Somewhere in the circle, rather near its middle.
export function land(at, r, random = Math.random) {
  const a = random() * tau, d = r * random() ** .75
  return { x: at.x + d * Math.cos(a), y: at.y + d * Math.sin(a) }
}

/* ------- the two games */
export function match(mode) {
  const state = { mode, round: 1, throws: [], turn: 0, score: mode === 'zero' ? [goal, goal] : [0], start: mode === 'zero' ? goal : 0, over: false, winner: -1, best: 0 }
  return {
    state,
    get left() { return perRound - state.throws.length },
    // Counts one dart. `done` when the turn is finished by it.
    hit(bed) {
      const s = state, i = s.turn
      if (s.over || s.throws.length >= perRound) return null
      s.throws.push(bed)
      let bust = false
      if (s.mode === 'zero') {
        const rest = s.score[i] - bed.points
        if (rest < 0) { bust = true; s.score[i] = s.start }
        else s.score[i] = rest
        if (!rest) { s.over = true; s.winner = i }
      } else s.score[i] += bed.points
      return { bust, won: s.winner === i, done: bust || s.over || s.throws.length === perRound }
    },
    // The next one steps up to the line.
    next() {
      const s = state
      if (s.over) return
      s.throws = []
      s.turn = (s.turn + 1) % s.score.length
      if (!s.turn) s.round++
      if (s.round > rounds[s.mode]) {
        s.over = true
        s.round = rounds[s.mode]
        // Nobody got to nothing: whoever is closer wins, the visitor on a tie.
        if (s.mode === 'zero') s.winner = s.score[0] <= s.score[1] ? 0 : 1
      }
      s.start = s.score[s.turn]
    },
  }
}
export const sum = throws => throws.reduce((n, b) => n + b.points, 0)
export function award(throws) {
  if (throws.length < perRound) return ''
  const total = sum(throws), same = throws.every(b => b.n === throws[0].n && b.times === throws[0].times)
  if (total === 180) return 'トン・エイティ！'
  if (throws.every(b => b.n === 25)) return throws.every(b => b.inner) ? 'スリー・イン・ザ・ブラック！' : 'ハットトリック！'
  if (same && throws[0].times > 1) return 'スリー・イン・ア・ベッド！'
  return total >= 151 ? 'ハイトン！' : total >= 100 ? 'ロートン！' : ''
}
// Every bed that ends the game with one dart.
export function finishes(rest) {
  const list = []
  for (const n of order) for (const times of [1, 2, 3]) if (n * times === rest) list.push({ n, times })
  if (rest === 50) list.push({ n: 25, times: 2 })
  return list
}

/* ------- the barman. The error is that of a hand, the same in every direction. */
export const levels = [{ name: 'やさしい', error: 21 }, { name: 'ふつう', error: 15.5 }, { name: 'つよい', error: 12 }]
export function choose(rest) {
  const ends = finishes(rest)
  // The widest of the beds that would end it.
  if (ends.length) return ends.find(b => b.n === 25) ?? ends.sort((a, b) => a.times - b.times)[0]
  if (rest <= 40) return { n: rest - 20, times: 1 }
  return rest <= 60 ? { n: 20, times: 1 } : { n: 25, times: 2 }
}
export function rival(rest, level, random = Math.random) {
  const { n, times } = choose(rest), at = middle(n, times), e = levels[level].error
  const d = e * Math.sqrt(-2 * Math.log(1 - random() * .9999)), a = random() * tau
  return { x: at.x + d * Math.cos(a), y: at.y + d * Math.sin(a) }
}
