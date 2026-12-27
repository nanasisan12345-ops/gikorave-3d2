// ネコ横断: five letters over a street and a stream, one hop at a time.
import { W, H, cat, clamp, game, put, rect, text } from './kit.js'

const size = 16, y0 = 16, rows = 11
// From the top: the houses, water, a bank, the street, the pavement. `v`: dots a step.
const lanes = [
  null,
  { k: 'log', v: .55, long: 52, gap: 92 }, { k: 'pad', v: -.42, long: 34, gap: 66 }, { k: 'log', v: .82, long: 66, gap: 112 }, { k: 'pad', v: -.6, long: 34, gap: 74 },
  null,
  { k: 'van', v: -.95, long: 30, gap: 104 }, { k: 'bike', v: .7, long: 15, gap: 70 }, { k: 'car', v: -.62, long: 22, gap: 82 }, { k: 'car', v: .5, long: 22, gap: 88 },
  null,
]
export const homes = [16, 68, 120, 172, 224]
function create() {
  const s = { id: 'cross', score: 0, lives: 3, stage: 1, over: false, won: false, heard: [], t: 0 }
  let me, full = homes.map(() => false), time, best
  const limit = 60 * 40, fast = () => 1 + (s.stage - 1) * .16
  const start = () => { me = { x: 120, r: 10, from: null, hop: 0, left: false }; time = limit; best = 10 }
  // Where the things of a lane are: they go round and round, from one side of the picture to the other.
  function things(r, t = s.t) {
    const l = lanes[r]
    if (!l) return []
    const n = Math.ceil((W + l.long) / l.gap) + 1, round = n * l.gap, out = []
    for (let i = 0; i < n; i++) out.push({ x: ((i * l.gap + t * l.v * fast()) % round + round) % round - l.long, w: l.long })
    return out
  }
  function lose() {
    s.heard.push('hurt')
    if (--s.lives < 1) s.over = true
    else start()
  }
  s.step = i => {
    s.t++
    s.heard.length = 0
    if (--time < 0) return lose()
    const l = lanes[me.r], wet = l && me.r < 5
    if (wet) me.x += l.v * fast()
    if (me.hop) me.hop--
    else {
      const [dx, dr] = i.U ? [0, -1] : i.D ? [0, 1] : i.R ? [1, 0] : i.L ? [-1, 0] : [0, 0], r = clamp(me.r + dr, 0, 10)
      if (dx || r !== me.r) {
        me.from = { x: me.x, r: me.r }
        me.x = clamp(me.x + dx * size, 0, W - size)
        me.r = r
        me.hop = 7
        if (dx) me.left = dx < 0
        s.heard.push('step')
        if (r < best) { best = r; s.score += 10 }
      }
    }
    if (me.x < -10 || me.x > W - 6) return lose()
    if (me.hop > 2) return
    const mid = me.x + 8
    if (me.r === 0) {
      const h = homes.findIndex((x, k) => !full[k] && Math.abs(x + 8 - mid) < 13)
      if (h < 0) return lose()
      full[h] = true
      s.score += 100 + Math.floor(time / 60) * 5
      s.heard.push('coin')
      if (full.every(Boolean)) { full = homes.map(() => false); s.stage++; s.score += 500; s.heard.push('clear') }
      return start()
    }
    const on = things(me.r).some(o => mid > o.x - (me.r < 5 ? 3 : 5) && mid < o.x + o.w + (me.r < 5 ? 3 : 5))
    if (me.r < 5 ? !on : me.r > 5 && me.r < 10 && on) lose()
  }
  s.draw = g => {
    rect(g, 0, 0, W, H, '#3a7a4a')
    rect(g, 0, y0 + size, W, 4 * size, '#2f78c0'); rect(g, 0, y0 + 6 * size, W, 4 * size, '#3a3c4a')
    for (let i = 0; i < 26; i++) rect(g, (i * 71 + s.t * .3) % (W + 12) - 12, y0 + size + 5 + i * 23 % (4 * size - 6), 9, 1, '#7ab8f0')
    for (let r = 7; r < 10; r++) for (let x = 4; x < W; x += 24) rect(g, x, y0 + r * size - 1, 12, 1, '#c8c8a0')
    for (const r of [5, 10]) { rect(g, 0, y0 + r * size, W, size, '#b8a888'); for (let x = 0; x < W; x += 16) rect(g, x, y0 + r * size, 1, size, '#9a8a6c') }
    homes.forEach((x, k) => { rect(g, x - 5, y0 - 2, 26, 18, '#8a4a34'); rect(g, x - 3, y0 + 1, 22, 15, full[k] ? '#ffe08a' : '#2a1a18'); if (full[k]) put(g, cat(0, true), x + 1, y0) })
    for (let r = 1; r < 10; r++) for (const o of things(r)) {
      const y = y0 + r * size + 2, k = lanes[r].k, right = lanes[r].v > 0
      if (k === 'log') { rect(g, o.x, y + 1, o.w, 10, '#8a5a34'); rect(g, o.x, y + 1, o.w, 3, '#b07a48'); rect(g, o.x + o.w - 4, y + 1, 4, 10, '#d8a870') }
      else if (k === 'pad') for (let i = 0; i < 2; i++) { rect(g, o.x + i * 17 + 1, y + 1, 15, 11, '#3f9a5a'); rect(g, o.x + i * 17 + 3, y + 2, 11, 7, '#5fc07a'); rect(g, o.x + i * 17 + 8, y + 1, 1, 6, '#2f7a48') }
      else {
        const c = k === 'van' ? '#e8e2d0' : k === 'bike' ? '#ffd24a' : r === 8 ? '#e8453c' : '#4a7ae8'
        rect(g, o.x, y + 3, o.w, 8, c); if (k !== 'bike') rect(g, o.x + (right ? 4 : 5), y, o.w - 9, 5, k === 'van' ? '#e8e2d0' : '#bfe0ff')
        for (const q of [2, o.w - 6]) rect(g, o.x + q, y + 10, 4, 3, '#15161e')
        rect(g, right ? o.x + o.w - 2 : o.x, y + 5, 2, 2, '#fff2a0')
      }
    }
    if (!s.over) { const k = me.hop / 7, f = me.from ?? me, x = me.x + (f.x - me.x) * k, r = me.r + (f.r - me.r) * k; put(g, cat(me.hop ? 1 : 0, me.left), x, y0 + r * size - Math.sin(k * Math.PI) * 5); rect(g, x + 6, y0 + r * size + 9 - Math.sin(k * Math.PI) * 5, 6, 4, '#fff'); rect(g, x + 8, y0 + r * size + 10 - Math.sin(k * Math.PI) * 5, 2, 2, '#e8453c') }
    rect(g, 0, 0, W, 14, '#10101c')
    text(g, 'ネコ×' + s.lives, 5, 7); text(g, s.stage + '日目', 78, 7, '#ffe08a'); rect(g, 116, 5, 60, 4, '#3a3c4a'); rect(g, 116, 5, 60 * time / limit, 4, time < 600 ? '#e8453c' : '#5fcf6a'); text(g, String(s.score).padStart(5, '0'), W - 5, 7, '#fff', 9, 'right')
  }
  s.see = () => ({ me, full, things, time })
  start()
  return s
}
export default game('cross', '十字で1マスずつ跳ぶ。車をよけて、丸太と葉っぱに乗って、手紙を5けんに届けよう', create)
