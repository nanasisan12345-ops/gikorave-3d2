// すし積み: plates of three come down; three of a kind in a row are eaten.
import { W, H, game, rect, text } from './kit.js'

const cols = 7, rows = 11, size = 15, x0 = 44, y0 = H - rows * size - 6
const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]]
// Everything that lies in a row of three or more, along any line.
export function eaten(grid) {
  const out = new Set()
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = grid[r][c]
    if (!k) continue
    for (const [a, b] of dirs) {
      let n = 1
      while (grid[r + b * n]?.[c + a * n] === k) n++
      if (n > 2) for (let i = 0; i < n; i++) out.add((r + b * i) * cols + c + a * i)
    }
  }
  return out
}
// Whatever has nothing under it comes down.
export function settle(grid) {
  for (let c = 0; c < cols; c++) {
    const own = grid.map(r => r[c]).filter(Boolean)
    for (let r = 0; r < rows; r++) grid[r][c] = own[r - (rows - own.length)] ?? 0
  }
}
function plate(g, k, x, y) {
  const s = size - 1
  rect(g, x, y + 9, s, 4, '#fffaf0')
  if (k === 1) { rect(g, x, y + 4, s, 5, '#e8453c'); rect(g, x + 2, y + 4, 9, 1, '#ff9a8a') }
  else if (k === 2) { rect(g, x, y + 4, s, 5, '#ff9a4a'); for (let i = 1; i < 4; i++) rect(g, x + i * 3.5, y + 4, 1, 5, '#ffe0c0') }
  else if (k === 3) { rect(g, x, y + 3, s, 6, '#ffd24a'); rect(g, x + 5, y + 3, 3, 10, '#2a3a2a') }
  else if (k === 4) { rect(g, x, y + 5, s, 8, '#22302a'); for (let i = 0; i < 5; i++) rect(g, x + 1 + i * 2.6, y + 2 + i % 2, 2, 3, '#ff5a3a') }
  else { rect(g, x + 1, y + 2, 12, 11, '#22302a'); rect(g, x + 3, y + 4, 8, 7, '#fffaf0'); rect(g, x + 5, y + 6, 4, 3, '#5fbf5a') }
}
function create(random) {
  const s = { id: 'sushi', score: 0, lives: 0, stage: 1, over: false, won: false, heard: [], t: 0 }
  const grid = Array.from({ length: rows }, () => Array(cols).fill(0)), piece = () => Array.from({ length: 3 }, () => 1 + Math.floor(random() * (s.stage > 4 ? 5 : 4)))
  let next = piece(), now, c, y, wait = 0, gone = null, chain = 0, many = 0, slide = 0
  const free = (col, r) => col >= 0 && col < cols && r < rows && (r < 0 || !grid[r][col])
  function fresh() { now = next; next = piece(); c = 3; y = -2; chain = 0; if (!free(3, 0)) s.over = true }
  // y counts in rows and is the place of the top one of the three.
  const fits = (col, at) => [0, 1, 2].every(i => free(col, Math.ceil(at) + i))
  function land() {
    now.forEach((k, i) => { const r = Math.round(y) + i; if (r >= 0) grid[r][c] = k; else s.over = true })
    now = null
    s.heard.push('step')
    look()
  }
  function look() {
    settle(grid)
    gone = eaten(grid)
    if (!gone.size) { gone = null; return fresh() }
    chain++
    wait = 26
    many += gone.size
    s.score += gone.size * 20 * chain * chain
    s.heard.push(chain > 1 ? 'clear' : 'coin')
    s.stage = 1 + Math.floor(many / 18)
  }
  s.step = i => {
    s.t++
    s.heard.length = 0
    if (gone) {
      if (--wait > 0) return
      for (const k of gone) grid[Math.floor(k / cols)][k % cols] = 0
      gone = null
      return look()
    }
    if (!now) return
    if (i.A) { now.unshift(now.pop()); s.heard.push('tick') }
    if (i.B) { now.push(now.shift()); s.heard.push('tick') }
    const way = i.R ? 1 : i.L ? -1 : i.r !== i.l && ++slide > 13 && slide % 5 === 0 ? i.r ? 1 : -1 : 0
    if (!i.r && !i.l || i.R || i.L) slide = 0
    if (way && fits(c + way, y)) c += way
    const v = i.d ? .32 : Math.min(.16, .014 + s.stage * .006)
    if (fits(c, y + v)) y += v
    else if (++wait > (i.d ? 4 : 22)) { y = Math.ceil(y); wait = 0; land() }
  }
  s.draw = g => {
    rect(g, 0, 0, W, H, '#5a2a22')
    for (let i = 0; i < 12; i++) rect(g, 0, i * 16, W, 1, '#6f382c')
    rect(g, x0 - 5, y0 - 5, cols * size + 9, rows * size + 10, '#c98a4a'); rect(g, x0 - 2, y0 - 2, cols * size + 3, rows * size + 4, '#1b1c2e')
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = x0 + k * size, yy = y0 + r * size, n = grid[r][k]
      rect(g, x, yy, size - 1, size - 1, '#24263c')
      if (n && !(gone?.has(r * cols + k) && s.t >> 2 & 1)) plate(g, n, x, yy)
    }
    now?.forEach((k, i) => { if (y + i > -.6) plate(g, k, x0 + c * size, y0 + (y + i) * size) })
    rect(g, 168, 18, 72, 66, '#1b1c2e'); text(g, 'つぎ', 204, 27, '#ffe08a', 9, 'center')
    next.forEach((k, i) => plate(g, k, 197, 35 + i * size))
    text(g, 'お客さんの数', 204, 102, '#ffe0c0', 8, 'center'); text(g, String(many), 204, 115, '#fff', 12, 'center')
    text(g, 'いそがしさ ' + s.stage, 204, 134, '#ffe08a', 9, 'center'); text(g, 'てんすう', 204, 154, '#ffe0c0', 8, 'center'); text(g, String(s.score), 204, 168, '#fff', 12, 'center')
    if (chain > 1 && gone) text(g, chain + 'れんさ！', x0 + cols * size / 2, 60, '#ffe08a', 14, 'center')
  }
  s.see = () => ({ grid, now, c, y })
  fresh()
  return s
}
export default game('sushi', '←→で動かす　Aで並びをかえる　↓ではやく落とす。同じネタを、たて・よこ・ななめに3つ', create)
