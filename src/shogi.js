// Rules of shogi, shared by the page, the thinking worker and the relay.
// Squares are 0-80 from the far left as the first player sees the board: row-major,
// file 9 on the left, rank 一 at the top. The first player (先手) moves up.
// Pieces are 1-8 歩香桂銀金角飛玉, +8 when promoted, negative for the second player.
export const PAWN = 1, LANCE = 2, KNIGHT = 3, SILVER = 4, GOLD = 5, BISHOP = 6, ROOK = 7, KING = 8
export const names = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '成香', '成桂', '成銀', '', '馬', '龍']
const letters = ' PLNSGBRK'
export const start = 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1'
export const longest = 400
export const base = p => p > 8 ? p - 8 : p
export const promotes = p => p < 8 && p !== GOLD
const rankOf = s => Math.floor(s / 9)

// Steps as seen by the first player, [right, down].
const ring = [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]]
const golden = ring.slice(0, 6), cross = [[0, -1], [1, 0], [-1, 0], [0, 1]], slant = [[1, -1], [-1, -1], [1, 1], [-1, 1]]
const steps = [], slides = []
const kind = (p, step, slide = []) => { steps[p] = step; slides[p] = slide }
kind(PAWN, [[0, -1]])
kind(LANCE, [], [[0, -1]])
kind(KNIGHT, [[1, -2], [-1, -2]])
kind(SILVER, [[0, -1], ...slant])
for (const p of [GOLD, 9, 10, 11, 12]) kind(p, golden)
kind(BISHOP, [], slant)
kind(ROOK, [], cross)
kind(KING, ring)
kind(14, cross, slant)
kind(15, slant, cross)
// Per side, kind and square: squares one step away, and rays to slide along.
const near = [[], []], rays = [[], []]
for (const side of [0, 1]) for (let p = 1; p < 16; p++) {
  near[side][p] = []
  rays[side][p] = []
  if (!steps[p]) continue
  const turn = side ? -1 : 1
  for (let s = 0; s < 81; s++) {
    const x = s % 9, y = rankOf(s), on = (u, v) => u >= 0 && u < 9 && v >= 0 && v < 9
    near[side][p][s] = Int8Array.from(steps[p].map(([u, v]) => [x + u * turn, y + v * turn]).filter(a => on(...a)).map(([u, v]) => v * 9 + u))
    rays[side][p][s] = slides[p].map(([u, v]) => {
      const line = []
      for (let i = 1; on(x + u * turn * i, y + v * turn * i); i++) line.push((y + v * turn * i) * 9 + x + u * turn * i)
      return Int8Array.from(line)
    }).filter(line => line.length)
  }
}

// A move is one number: from (0-80, or 81 + kind for a drop), to, promotion.
export const encode = (from, to, up = false) => from | to << 7 | (up ? 16384 : 0)
export const fromOf = m => m & 127
export const toOf = m => m >> 7 & 127
export const upOf = m => m >= 16384
export const dropOf = m => (m & 127) > 81 ? (m & 127) - 81 : 0

export class Board {
  // turn is 1 or -1, hands[0] belongs to the first player and is indexed by kind.
  constructor(sfen = start) {
    const [rows, turn, hands, ply] = sfen.split(' ')
    this.cells = new Int8Array(81)
    this.hands = [new Int8Array(9), new Int8Array(9)]
    this.kings = [-1, -1]
    this.turn = turn === 'w' ? -1 : 1
    this.ply = Number(ply) || 1
    let s = 0, up = 0
    for (const c of rows) {
      if (c === '/') continue
      if (c === '+') { up = 8; continue }
      if (c >= '1' && c <= '9') { s += +c; continue }
      const p = letters.indexOf(c.toUpperCase()), side = c === c.toUpperCase() ? 1 : -1
      if (p === KING) this.kings[side > 0 ? 0 : 1] = s
      this.cells[s++] = side * (p + up)
      up = 0
    }
    let n = ''
    for (const c of hands === '-' ? '' : hands) {
      if (c >= '0' && c <= '9') { n += c; continue }
      this.hands[c === c.toUpperCase() ? 0 : 1][letters.indexOf(c.toUpperCase())] = +n || 1
      n = ''
    }
  }
  // Position without the move number: equal strings are the same position.
  key() {
    let rows = '', gap = 0
    for (let s = 0; s < 81; s++) {
      const p = this.cells[s]
      if (p) {
        const c = letters[base(Math.abs(p))]
        rows += (gap || '') + (Math.abs(p) > 8 ? '+' : '') + (p > 0 ? c : c.toLowerCase())
        gap = 0
      } else gap++
      if (s % 9 === 8) { rows += (gap || '') + (s < 80 ? '/' : ''); gap = 0 }
    }
    let hands = ''
    for (const side of [0, 1]) for (const p of [7, 6, 5, 4, 3, 2, 1]) {
      const n = this.hands[side][p], c = letters[p]
      if (n) hands += (n > 1 ? n : '') + (side ? c.toLowerCase() : c)
    }
    return rows + ' ' + (this.turn > 0 ? 'b' : 'w') + ' ' + (hands || '-')
  }
  sfen() { return this.key() + ' ' + this.ply }
  // Returns the captured piece, which unmake needs back.
  make(m) {
    const { cells, turn } = this, from = m & 127, to = m >> 7 & 127, me = turn > 0 ? 0 : 1, taken = cells[to]
    if (from > 81) {
      this.hands[me][from - 81]--
      cells[to] = turn * (from - 81)
    } else {
      const p = cells[from]
      cells[from] = 0
      cells[to] = m >= 16384 ? p + turn * 8 : p
      if (p === turn * KING) this.kings[me] = to
      if (taken) this.hands[me][base(Math.abs(taken))]++
    }
    this.turn = -turn
    this.ply++
    return taken
  }
  unmake(m, taken) {
    const turn = this.turn = -this.turn, { cells } = this, from = m & 127, to = m >> 7 & 127, me = turn > 0 ? 0 : 1
    this.ply--
    if (from > 81) {
      this.hands[me][from - 81]++
      cells[to] = 0
      return
    }
    const p = m >= 16384 ? cells[to] - turn * 8 : cells[to]
    cells[from] = p
    cells[to] = taken
    if (p === turn * KING) this.kings[me] = from
    if (taken) this.hands[me][base(Math.abs(taken))]--
  }
  // Is a square attacked by this side? Looks outwards from the square.
  attacked(s, by) {
    const { cells } = this, back = by > 0 ? 1 : 0
    const close = near[back][KING][s]
    for (let i = 0; i < close.length; i++) {
      const p = cells[close[i]] * by
      if (p > 0 && near[1 - back][p][close[i]].includes(s)) return true
    }
    const jump = near[back][KNIGHT][s]
    for (let i = 0; i < jump.length; i++) if (cells[jump[i]] * by === KNIGHT) return true
    for (const [p, q, kindOf] of [[ROOK, 15, ROOK], [BISHOP, 14, BISHOP], [LANCE, LANCE, LANCE]]) for (const line of rays[back][kindOf][s]) {
      for (let i = 0; i < line.length; i++) {
        const c = cells[line[i]]
        if (!c) continue
        if (c * by === p || c * by === q) return true
        break
      }
    }
    return false
  }
  check(side = this.turn) {
    const k = this.kings[side > 0 ? 0 : 1]
    return k >= 0 && this.attacked(k, -side)
  }
  // Every move that follows the pieces, before looking at the king.
  moves(capturesOnly = false, out = []) {
    const { cells, turn } = this, me = turn > 0 ? 0 : 1
    const put = (from, to, p) => {
      const rank = me ? 8 - rankOf(to) : rankOf(to), was = me ? 8 - rankOf(from) : rankOf(from)
      const up = p < 8 && p !== GOLD && (rank < 3 || was < 3)
      if (up) out.push(encode(from, to, true))
      if (!(rank === 0 && (p === PAWN || p === LANCE)) && !(rank < 2 && p === KNIGHT)) out.push(encode(from, to))
    }
    for (let s = 0; s < 81; s++) {
      const p = cells[s] * turn
      if (p <= 0) continue
      const close = near[me][p][s], lines = rays[me][p][s]
      for (let i = 0; i < close.length; i++) {
        const c = cells[close[i]] * turn
        if (c < 0 || (c === 0 && !capturesOnly)) put(s, close[i], p)
      }
      for (const line of lines) for (let i = 0; i < line.length; i++) {
        const c = cells[line[i]] * turn
        if (c > 0) break
        if (c < 0 || !capturesOnly) put(s, line[i], p)
        if (c) break
      }
    }
    if (capturesOnly) return out
    const hand = this.hands[me]
    let pawns = 0
    if (hand[PAWN]) for (let s = 0; s < 81; s++) if (cells[s] === turn * PAWN) pawns |= 1 << s % 9
    for (let p = PAWN; p <= ROOK; p++) {
      if (!hand[p]) continue
      const first = p === KNIGHT ? 2 : p <= LANCE ? 1 : 0
      for (let s = 0; s < 81; s++) {
        if (cells[s] || (me ? 8 - rankOf(s) : rankOf(s)) < first || (p === PAWN && pawns >> s % 9 & 1)) continue
        out.push(encode(81 + p, s))
      }
    }
    return out
  }
  // Leaves the own king safe, and is not mate by a dropped pawn.
  safe(m) {
    const side = this.turn, taken = this.make(m)
    let ok = !this.check(side)
    if (ok && dropOf(m) === PAWN && this.check()) ok = this.moves().some(n => this.safe(n))
    this.unmake(m, taken)
    return ok
  }
  legal() { return this.moves().filter(m => this.safe(m)) }
}

/* ---------- a game in plain data, as kept by the relay */
const hash = text => {
  let h = 0x811c9dc5, g = 0x1b873593
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619)
    g = Math.imul(g ^ text.charCodeAt(i), 0x5bd1e995) ^ g >>> 15
  }
  return ((h >>> 0) * 1024 + (g >>> 22)).toString(36)
}
// Long enough for any real repetition, short enough for the relay to keep.
const memory = 48
export const startGame = () => {
  const b = new Board()
  return { at: b.sfen(), turn: 1, ply: 0, last: 0, seen: hash(b.key()), end: '', winner: 0, check: false }
}
const over = (game, end, winner) => ({ ...game, turn: 0, end, winner })
export const resign = (game, side) => game.turn ? over(game, '投了', 3 - side) : null
// Sides are 1 and 2 here, as in the other table game. An unlawful move is null.
export function move(game, m) {
  if (!game?.turn || !Number.isInteger(m) || m < 0 || m > 32767) return null
  const b = new Board(game.at)
  if (!b.moves().includes(m) || !b.safe(m)) return null
  const side = game.turn, taken = Math.abs(b.make(m)), check = b.check(), key = hash(b.key())
  const seen = [...game.seen.split(' '), key + (check ? '+' : '')].slice(-memory)
  const next = { at: b.sfen(), turn: 3 - side, ply: game.ply + 1, last: m, taken, seen: seen.join(' '), end: '', winner: 0, check }
  if (!b.legal().length) return over(next, '詰み', side)
  const same = seen.flatMap((s, i) => s.replace('+', '') === key ? [i] : [])
  if (same.length >= 4) {
    // Whoever gave check on every move since the first of the four loses.
    const since = seen.slice(same[0] + 1), always = first => since.filter((_, i) => (since.length - 1 - i) % 2 === first).every(s => s.endsWith('+'))
    if (always(0)) return over(next, '連続王手の千日手', 3 - side)
    if (always(1)) return over(next, '連続王手の千日手', side)
    return over(next, '千日手', 0)
  }
  if (next.ply >= longest) return over(next, longest + '手', 0)
  return next
}

/* ---------- words */
const ranks = '一二三四五六七八九', files = '９８７６５４３２１'
export const square = s => files[s % 9] + ranks[rankOf(s)]
export function describe(game, before) {
  const m = game.last, b = new Board(before.at), to = toOf(m), p = dropOf(m) || Math.abs(b.cells[fromOf(m)])
  return (before.turn === 1 ? '▲' : '△') + square(to) + names[p] + (dropOf(m) ? '打' : upOf(m) ? '成' : '')
}
