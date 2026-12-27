// The three locks of a terminal, worked out without a page: what is drawn, what opens them.
// North, east, south, west: one bit each for the ends of a piece of cable.
export const N = 1, E = 2, S = 4, W = 8
const ways = [[N, 0, -1, S], [E, 1, 0, W], [S, 0, 1, N], [W, -1, 0, E]]
export const turn = m => (m << 1 | m >> 3) & 15
const shuffle = (list, random) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]] } return list }

// Signs in a square, and the ones to be pressed in their order. Every sign is there once.
const signs = ['ネコ', 'ギコ', 'ヤマ', 'カワ', 'ソラ', 'ウミ', 'ホシ', 'ツキ', 'ハナ', 'トリ', 'カゼ', 'ナミ', 'アメ', 'ユキ', 'モリ', 'イシ', 'タコ', 'カニ', 'クジ', 'マチ', 'ミチ', 'ハシ', 'フネ', 'オト', 'ヒル', 'ヨル', 'アサ', 'シオ']
export function cipher(size, length, random) {
  const grid = shuffle([...signs], random).slice(0, size * size)
  return { size, grid, want: shuffle(grid.map((s, i) => i), random).slice(0, length) }
}

// Cables from the left edge to the right edge. There is always a way: it is laid first, and only
// then is every piece turned.
export function cables(size, random) {
  const from = Math.floor(random() * size), to = Math.floor(random() * size), tiles = Array(size * size).fill(0), seen = new Set(), at = (x, y) => y * size + x
  const walk = (x, y) => {
    seen.add(at(x, y))
    if (x === size - 1 && y === to) return [[x, y]]
    for (const [, dx, dy] of shuffle([...ways], random)) {
      const u = x + dx, v = y + dy
      if (u < 0 || v < 0 || u >= size || v >= size || seen.has(at(u, v))) continue
      const rest = walk(u, v)
      if (rest) return [[x, y], ...rest]
    }
    return null
  }
  const way = walk(0, from)
  way.forEach(([x, y], i) => {
    const [a, b] = way[i - 1] ?? [-1, y], [c, d] = way[i + 1] ?? [size, y]
    for (const [bit, dx, dy] of ways) if (x + dx === a && y + dy === b || x + dx === c && y + dy === d) tiles[at(x, y)] |= bit
  })
  for (let i = 0; i < tiles.length; i++) {
    tiles[i] ||= [N | E, N | S, N | E | S][Math.floor(random() * 3)]
    for (let k = Math.floor(random() * 4); k > 0; k--) tiles[i] = turn(tiles[i])
  }
  const plan = { size, from, to, tiles, length: way.length }
  // Never solved from the start.
  while (flow(plan).done) tiles[at(0, from)] = turn(tiles[at(0, from)])
  return plan
}
// Which pieces have current, and whether it comes out on the other side.
export function flow({ size, from, to, tiles }) {
  const live = new Set(), next = []
  if (tiles[from * size] & W) next.push([0, from])
  while (next.length) {
    const [x, y] = next.pop(), i = y * size + x
    if (live.has(i)) continue
    live.add(i)
    for (const [bit, dx, dy, back] of ways) {
      const u = x + dx, v = y + dy
      if (tiles[i] & bit && u >= 0 && v >= 0 && u < size && v < size && tiles[v * size + u] & back) next.push([u, v])
    }
  }
  const end = to * size + size - 1
  return { live, done: live.has(end) && !!(tiles[end] & E) }
}
// A light runs to and fro between 0 and 1; it has to be stopped inside the window.
export const beam = (t, speed) => { const k = t * speed % 2; return k < 1 ? k : 2 - k }
export const gapFor = (n, level, random) => { const w = [.24, .19, .15][level] - n * .012; return { at: .08 + random() * (.84 - w), w } }
