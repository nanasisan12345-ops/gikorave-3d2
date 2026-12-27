// ねずみ迷路: this time one is the mouse. All the cheese, and not into the paws of the cats.
import { W, H, face, game, mouse, put, rect, text } from './kit.js'

export const plan = [
  '###################', '#o.......#.......o#', '#.##.###.#.###.##.#', '#.................#', '#.##.#.#####.#.##.#', '#....#...#...#....#', '####.###.#.###.####', '#.......   .......#',
  '####.#.#####.#.####', '#........#........#', '#.##.###.#.###.##.#', '#o.#.....P.....#.o#', '##.#.#.#####.#.#.##', '#....#...#...#....#', '###################',
]
const size = 12, cols = 19, rows = 15, x0 = 14, y0 = 12
export const open = (c, r) => plan[r]?.[c] !== undefined && plan[r][c] !== '#'
const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]]
function create(random) {
  const s = { id: 'maze', score: 0, lives: 3, stage: 1, over: false, won: false, heard: [], t: 0 }
  let food, me, cats, sleepy = 0, pause = 70, row = 0
  const cell = (c, r) => ({ c, r, x: c * size, y: r * size, way: [0, 0] })
  function home() {
    me = { ...cell(9, 11), want: [0, 0], left: false }
    cats = [[8, 'orange', '#ffb35a'], [9, 'gray', '#aab0c4'], [10, 'pink', '#ffa8c0'], [9, 'black', '#5a566a']].slice(0, Math.min(4, 1 + s.stage)).map(([c, name, w], i) => ({ ...cell(c, 7), name, w, i, wait: 40 + i * 90 }))
    sleepy = 0
  }
  function fill() { food = plan.map(l => [...l].map(k => k === '.' ? 1 : k === 'o' ? 2 : 0)); home(); pause = 70 }
  // Moves along the lanes; decides anew only in the middle of a cell.
  function go(p, v, choose) {
    if (p.x === p.c * size && p.y === p.r * size) p.way = choose(p)
    const [a, b] = p.way
    if (!a && !b) return
    const tx = (p.c + a) * size, ty = (p.r + b) * size
    p.x += Math.sign(tx - p.x) * Math.min(v, Math.abs(tx - p.x))
    p.y += Math.sign(ty - p.y) * Math.min(v, Math.abs(ty - p.y))
    if (p.x === tx && p.y === ty) { p.c += a; p.r += b }
  }
  const free = (p, [a, b]) => open(p.c + a, p.r + b)
  function hunt(p) {
    const back = p.way.map(v => -v), list = ways.filter(w => free(p, w) && !(w[0] === back[0] && w[1] === back[1] && (back[0] || back[1])))
    if (!list.length) return back
    const goal = sleepy ? null : p.i === 1 ? { c: me.c + me.way[0] * 4, r: me.r + me.way[1] * 4 } : p.i === 2 && Math.hypot(p.c - me.c, p.r - me.r) < 5 ? { c: 1, r: 13 } : me
    // Now and then they lose the scent for a while.
    if (!goal || s.t % 1200 > 840 || random() < .14) return list[Math.floor(random() * list.length)]
    return list.sort((a, b) => Math.hypot(p.c + a[0] - goal.c, p.r + a[1] - goal.r) - Math.hypot(p.c + b[0] - goal.c, p.r + b[1] - goal.r))[0]
  }
  s.step = i => {
    s.t++
    s.heard.length = 0
    if (pause > 0) return void pause--
    const to = i.R ? ways[0] : i.L ? ways[1] : i.D ? ways[2] : i.U ? ways[3] : i.r ? ways[0] : i.l ? ways[1] : i.d ? ways[2] : i.u ? ways[3] : null
    if (to) me.want = to
    // Turning round is allowed anywhere, everything else at the next corner.
    if (me.want[0] === -me.way[0] && me.want[1] === -me.way[1] && (me.way[0] || me.way[1]) && (me.x !== me.c * size || me.y !== me.r * size)) {
      me.c += me.way[0]; me.r += me.way[1]
      me.way = me.want
    }
    go(me, 1, p => free(p, p.want) ? p.want : free(p, p.way) ? p.way : [0, 0])
    if (me.way[0]) me.left = me.way[0] < 0
    const at = { c: Math.round(me.x / size), r: Math.round(me.y / size) }, f = food[at.r][at.c]
    if (f) {
      food[at.r][at.c] = 0
      s.score += f > 1 ? 50 : 10
      if (f > 1) { sleepy = Math.max(200, 430 - s.stage * 30); row = 0; s.heard.push('clear') } else s.heard.push('tick')
      if (!food.some(l => l.some(Boolean))) { s.stage++; s.score += 500; s.heard.push('clear'); return fill() }
    }
    if (sleepy) sleepy--
    for (const p of cats) {
      if (p.wait) { p.wait--; continue }
      go(p, sleepy ? .5 : Math.min(.96, .74 + s.stage * .05), hunt)
      if (Math.abs(p.x - me.x) + Math.abs(p.y - me.y) > 8) continue
      if (sleepy) { s.score += 100 * 2 ** row++; s.heard.push('stomp'); Object.assign(p, cell(9, 7), { wait: 150 }); continue }
      s.heard.push('hurt')
      if (--s.lives < 1) return void (s.over = true)
      home()
      pause = 60
      return
    }
  }
  s.draw = g => {
    rect(g, 0, 0, W, H, '#140f24')
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = x0 + c * size, y = y0 + r * size
      if (!open(c, r)) { rect(g, x, y, size, size, '#4a3a8a'); if (r + 1 < rows && open(c, r + 1)) rect(g, x, y + size - 4, size, 4, '#2c2260'); rect(g, x, y, size, 2, '#6f5cc0'); continue }
      const f = food[r][c]
      if (f === 1) rect(g, x + 5, y + 5, 3, 3, '#ffd24a')
      if (f === 2 && s.t >> 4 & 1) { rect(g, x + 3, y + 3, 7, 7, '#5fcf6a'); rect(g, x + 5, y + 1, 3, 3, '#a8f0a0') }
    }
    const lie = sleepy && (sleepy > 90 || sleepy >> 3 & 1)
    for (const p of cats) { put(g, lie ? face('asleep', { w: '#7aa8ff', k: '#24305a' }) : face(p.name, { w: p.w }), x0 + p.x + 1, y0 + p.y + 1); if (lie) text(g, 'z', x0 + p.x + 11, y0 + p.y - 1 - (s.t >> 4) % 3, '#fff', 7) }
    if (!s.over) put(g, mouse(me.left), x0 + me.x + 1, y0 + me.y + 2 + (s.t >> 3 & 1))
    text(g, 'ネズミ×' + s.lives, 5, 6, '#fff', 8); text(g, s.stage + '階', W / 2, 6, '#ffe08a', 8, 'center'); text(g, String(s.score).padStart(5, '0'), W - 5, 6, '#fff', 8, 'right')
    if (pause > 0) { rect(g, 74, 88, 108, 20, '#140f24'); text(g, s.stage + '階　よーい……', W / 2, 98, '#ffe08a', 10, 'center') }
  }
  s.see = () => ({ me, cats, food, sleepy })
  fill()
  return s
}
export default game('maze', '十字で走る。チーズを全部食べると次の階へ。緑のまたたびで、しばらくネコが眠くなる', create)
