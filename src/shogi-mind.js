// The opponent's thinking. A plain alpha-beta search written for this town: no
// downloads and no language model. It runs in its own worker (shogi-worker.js).
import { Board, startGame, move, PAWN, LANCE, KNIGHT, SILVER, GOLD, BISHOP, ROOK, KING } from './shogi.js'

const worth = [0, 100, 280, 320, 480, 540, 820, 1000, 0, 560, 550, 550, 560, 0, 1130, 1320]
const inHand = [0, 118, 310, 350, 520, 590, 900, 1100]
export const mate = 30000
const swap = worth.map((v, p) => v + (inHand[p > 8 ? p - 8 : p] ?? 0))

/* ---------- position numbers, for the table of positions already searched */
let seed = 20261225
const roll = () => (seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x297a2d39 | 0, Math.imul(seed ^ seed >>> 12, 0x5bd1e995) ^ seed >>> 14) | 0
const cellA = Array.from({ length: 31 }, () => Int32Array.from({ length: 81 }, roll)), cellB = Array.from({ length: 31 }, () => Int32Array.from({ length: 81 }, roll))
const handA = [0, 1].map(() => Array.from({ length: 9 }, () => Int32Array.from({ length: 19 }, roll))), handB = [0, 1].map(() => Array.from({ length: 9 }, () => Int32Array.from({ length: 19 }, roll)))
const size = 1 << 17
const table = { key: new Int32Array(size), move: new Int32Array(size), score: new Int16Array(size), info: new Int16Array(size) }
let keyA = 0, keyB = 0
function number(b) {
  let a = b.turn > 0 ? 0x5a5a5a5a : 0, c = b.turn > 0 ? 0x3c3c3c3c : 0
  for (let s = 0; s < 81; s++) {
    const p = b.cells[s]
    if (p) { a ^= cellA[p + 15][s]; c ^= cellB[p + 15][s] }
  }
  for (let i = 0; i < 2; i++) for (let p = 1; p < 8; p++) { const n = b.hands[i][p]; if (n) { a ^= handA[i][p][n]; c ^= handB[i][p][n] } }
  keyA = a
  keyB = c
}

/* ---------- judging a position, from the side to move */
const home = [
  // The king is best tucked away at either side of the last two ranks.
  [30, 46, 34, 10, -6, 10, 34, 46, 30],
  [34, 50, 36, 6, -14, 6, 36, 50, 34],
  [-10, -6, -14, -30, -40, -30, -14, -6, -10],
]
function evaluate(b) {
  const { cells, hands, kings } = b
  let total = 0
  for (let p = 1; p < 8; p++) total += inHand[p] * (hands[0][p] - hands[1][p])
  const kx0 = kings[0] % 9, ky0 = kings[0] / 9 | 0, kx1 = kings[1] % 9, ky1 = kings[1] / 9 | 0
  // Pieces near the enemy king weigh more once there is something in hand to drop.
  const heat0 = 5 + Math.min(9, hands[0][GOLD] * 2 + hands[0][SILVER] * 2 + hands[0][ROOK] * 3 + hands[0][BISHOP] * 2)
  const heat1 = 5 + Math.min(9, hands[1][GOLD] * 2 + hands[1][SILVER] * 2 + hands[1][ROOK] * 3 + hands[1][BISHOP] * 2)
  for (let s = 0; s < 81; s++) {
    const c = cells[s]
    if (!c) continue
    const mine = c > 0, p = mine ? c : -c, x = s % 9, y = s / 9 | 0, up = mine ? 8 - y : y
    let v = worth[p]
    if (p === KING) {
      v = up < 3 ? home[up][x] : -60 - 12 * up
    } else {
      const far = Math.max(Math.abs(x - (mine ? kx1 : kx0)), Math.abs(y - (mine ? ky1 : ky0)))
      const own = Math.max(Math.abs(x - (mine ? kx0 : kx1)), Math.abs(y - (mine ? ky0 : ky1)))
      const attacker = p === SILVER || p === GOLD || p >= 9
      if (attacker && far < 4) v += (4 - far) * (mine ? heat0 : heat1)
      if ((p === GOLD || p === SILVER) && own < 3) v += own === 1 ? 34 : 18
      if (p === PAWN) v += up * 3 + (own < 3 && up < 4 ? 8 : 0) + (x === 1 || x === 7 ? 3 : 0)
      else if (p === SILVER) v += up < 5 ? up * 6 : 20
      else if (p === KNIGHT) v += up > 2 && up < 5 ? 8 : 0
      else if (p === LANCE) v -= up * 4
      else if (p === GOLD && up > 3 && far > 3) v -= up * 9
    }
    total += mine ? v : -v
  }
  return (total + 18 * b.turn) * b.turn
}

/* ---------- search */
class Stop extends Error {}
let nodes, limit, until, killers, trail
const history = new Int32Array(32768)
function order(b, list, first, ply) {
  const { cells } = b, [k1, k2] = killers[ply] ??= [0, 0], rank = new Int32Array(list.length)
  for (let i = 0; i < list.length; i++) {
    const m = list[i], taken = Math.abs(cells[m >> 7 & 127]), from = m & 127
    rank[i] = m === first ? 1e9 : taken ? 1e7 + swap[taken] * 16 - (from < 81 ? worth[Math.abs(cells[from])] : 0) + (m >= 16384 ? 900 : 0) :
      m === k1 ? 9e6 : m === k2 ? 8.9e6 : m >= 16384 ? 5e6 : history[m]
  }
  return rank
}
// Selection by need: most positions are cut off after a move or two.
function next(list, rank, i) {
  let best = i
  for (let j = i + 1; j < list.length; j++) if (rank[j] > rank[best]) best = j
  const m = list[best], r = rank[best]
  list[best] = list[i]; rank[best] = rank[i]
  list[i] = m; rank[i] = r
  return m
}
function count() {
  if (++nodes > limit || (nodes & 511) === 0 && performance.now() > until) throw new Stop()
}
function quiet(b, alpha, beta, ply, left) {
  count()
  const stand = evaluate(b)
  if (stand >= beta || !left) return stand
  if (stand > alpha) alpha = stand
  const side = b.turn, list = b.moves(true), rank = order(b, list, -1, ply)
  let best = stand
  for (let i = 0; i < list.length; i++) {
    const m = next(list, rank, i), to = m >> 7 & 127, got = Math.abs(b.cells[to])
    if (got === KING) return mate - ply
    if (stand + swap[got] + (m >= 16384 ? 600 : 0) + 160 < alpha) continue
    // Not worth looking at: a dear piece for a guarded cheap one.
    const p = Math.abs(b.cells[m & 127])
    if (worth[p] > swap[got] && b.attacked(to, -side)) continue
    const taken = b.make(m)
    let v
    try { v = b.check(side) ? -mate : -quiet(b, -beta, -alpha, ply + 1, left - 1) } finally { b.unmake(m, taken) }
    if (v > best) best = v
    if (v > alpha) alpha = v
    if (alpha >= beta) break
  }
  return best
}
function search(b, depth, alpha, beta, ply, rest = false) {
  const check = b.check()
  if (check && ply < 24) depth++
  if (depth <= 0) return quiet(b, alpha, beta, ply, 6)
  count()
  number(b)
  const a = keyA, c = keyB, slot = a & size - 1
  let first = -1
  if (trail.lastIndexOf(c) >= 0) return 0
  if (table.key[slot] === c) {
    first = table.move[slot]
    const info = table.info[slot], bound = info & 3
    if ((info >> 2) >= depth) {
      const v = table.score[slot]
      if (Math.abs(v) < mate - 200 && (bound === 0 || bound === 1 && v >= beta || bound === 2 && v <= alpha)) return v
    }
  }
  const side = b.turn
  trail.push(c)
  try {
    // Passing the turn and still being ahead means this line can be left.
    if (!check && !rest && depth >= 3 && beta < mate - 200 && evaluate(b) >= beta) {
      b.turn = -side
      let v
      try { v = -search(b, depth - 3, -beta, 1 - beta, ply + 1, true) } finally { b.turn = side }
      if (v >= beta) return beta
    }
    const list = b.moves(), rank = order(b, list, first, ply), from = alpha
    let best = -mate + ply, pick = 0, tried = 0
    for (let i = 0; i < list.length; i++) {
      const m = next(list, rank, i), quietMove = rank[i] < 5e6, taken = b.make(m)
      let v
      try {
        if (b.check(side)) continue
        tried++
        // A pawn dropped for mate is not allowed.
        if ((m & 127) === 81 + PAWN && b.check() && !b.moves().some(n => b.safe(n))) { tried--; continue }
        const late = quietMove && tried > 5 && depth >= 3 && !check ? tried > 18 ? 2 : 1 : 0
        if (tried === 1) v = -search(b, depth - 1, -beta, -alpha, ply + 1)
        else {
          v = -search(b, depth - 1 - late, -alpha - 1, -alpha, ply + 1)
          if (v > alpha && (late || v < beta)) v = -search(b, depth - 1, -beta, -alpha, ply + 1)
        }
      } finally { b.unmake(m, taken) }
      if (v > best) { best = v; pick = m }
      if (v > alpha) alpha = v
      if (alpha >= beta) {
        if (!taken) {
          const k = killers[ply]
          if (k[0] !== m) { k[1] = k[0]; k[0] = m }
          history[m] = Math.min(4e6, history[m] + depth * depth)
        }
        break
      }
    }
    if (Math.abs(best) < mate - 200) {
      table.key[slot] = c
      table.move[slot] = pick
      table.score[slot] = best
      table.info[slot] = Math.min(60, depth) << 2 | (best >= beta ? 1 : best <= from ? 2 : 0)
    }
    return best
  } finally { trail.pop() }
}

// Scores every lawful move of the root. Deeper rounds replace the last complete one.
export function think(at, { depth = 3, time = 1500, most = 1e9 } = {}) {
  const b = new Board(at), side = b.turn
  nodes = 0
  limit = most
  until = performance.now() + time
  killers = []
  trail = []
  history.fill(0)
  table.key.fill(0)
  let list = b.legal().map(m => ({ m, v: 0 })), done = 0
  if (list.length < 2) return { list, depth: 0, nodes }
  for (let d = 1; d <= depth; d++) {
    const round = []
    let alpha = -mate
    try {
      for (const { m } of list) {
        const taken = b.make(m)
        let v
        // The margin keeps the scores of near equals true, so that one can be picked by chance.
        try { v = -search(b, d - 1, -mate, -(alpha - 30), 1) } finally { b.unmake(m, taken) }
        round.push({ m, v })
        if (v > alpha) alpha = v
      }
    } catch (e) {
      if (!(e instanceof Stop)) throw e
      b.turn = side
      // A better move found before time ran out still counts.
      const best = round.sort((p, q) => q.v - p.v)[0]
      if (best && round.some(r => r.m === list[0].m)) list = [...round, ...list.filter(o => !round.some(r => r.m === o.m)).map(o => ({ ...o, v: Math.min(o.v, best.v - 31) }))]
      break
    }
    list = round.sort((p, q) => q.v - p.v)
    done = d
    if (Math.abs(list[0].v) > mate - 200) break
  }
  return { list, depth: done, nodes }
}

// Easy looks one move ahead and is often careless; normal sees simple exchanges;
// strong uses its time.
export const levels = [{ depth: 1, time: 400, noise: 260 }, { depth: 3, time: 700, noise: 45 }, { depth: 12, time: 1700, noise: 9 }]
export function choose(game, level = 1, { random = Math.random, ...bounds } = {}) {
  const { noise, ...plan } = levels[level], { list } = think(game.at, { ...plan, ...bounds })
  if (!list.length) return null
  let best, top = -Infinity
  for (const { m, v } of list) {
    const after = move(game, m)
    let rating = v
    if (Math.abs(v) < mate - 200) rating += (random() + random() - 1) * noise * (game.ply < 12 && level ? 1.6 : 1)
    // An easy opponent overlooks a mate now and then.
    else if (!level && v > 0 && random() < .4) rating = 0
    if (after?.end === '連続王手の千日手') rating = -mate * 2
    else if (after?.end === '千日手') rating = 0
    else if (after) {
      const seen = after.seen.replaceAll('+', '').split(' ')
      if (seen.filter(k => k === seen.at(-1)).length > 2) rating -= 120
    }
    if (rating > top) { top = rating; best = m }
  }
  return best
}
export { startGame }
