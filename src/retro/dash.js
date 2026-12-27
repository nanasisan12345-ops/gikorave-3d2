// ネコ丸ダッシュ: run and jump through three streets, always to the right.
import { W, H, cat, clamp, fishy, game, hit, mouse, put, rect, seeded, text } from './kit.js'

export const tile = 16
const rows = 11, top = H - rows * tile
const looks = [
  { sky: ['#6ec6f0', '#bfeaf7'], far: '#8fc6b0', near: '#5f9f86', soil: '#b9774a', turf: '#6fc05a', name: '朝の商店街' },
  { sky: ['#ff9d6a', '#ffe0a8'], far: '#d98a7a', near: '#a8606a', soil: '#c9a066', turf: '#f0dca0', name: '夕方の浜' },
  { sky: ['#141a44', '#3a3f86'], far: '#262c62', near: '#1b2050', soil: '#5a4a7a', turf: '#8f7ac8', name: '夜の屋根の上' },
]
// A street from a number: never a gap or a step the cat could not take.
export function street(stage) {
  const r = seeded(774 + stage * 31), high = [], things = [], long = 104 + stage * 22
  let h = 2, calm = 0
  const add = (n, v) => { for (let i = 0; i < n; i++) high.push(v) }
  add(12, 2)
  while (high.length < long) {
    const at = high.length, k = r()
    if (calm < 1) { const n = 4 + Math.floor(r() * 4); add(n, h); calm++; if (r() < .75) for (let i = 0; i < 3; i++) things.push({ k: 'fish', c: at + i, r: h + 1 + (r() < .4 ? 1 : 0) }); if (n > 5 && r() < .55 + stage * .15) things.push({ k: 'mouse', c: at + n - 2, r: h }); continue }
    calm = 0
    if (k < .34) { const n = 2 + Math.floor(r() * (1.4 + stage * .5)); add(n, 0); things.push({ k: 'fish', c: at + (n - 1) / 2, r: h + 3 }) }
    else if (k < .58) h = clamp(h + (r() < .5 ? 1 : 2) * (h > 3 ? -1 : 1), 1, 5)
    else if (k < .78) { const n = 1 + (stage > 0 && r() < .5); add(1, h); for (let i = 0; i < n; i++) things.push({ k: 'spike', c: high.length + i, r: h }); add(n + 1, h) }
    else { add(1, h); const c = high.length; for (let i = 0; i < 4; i++) { things.push({ k: 'plank', c: c + i, r: h + 3 }); things.push({ k: 'fish', c: c + i, r: h + 4 }) } add(5, h) }
  }
  add(14, h)
  return { high, things, goal: high.length - 7, h }
}
function create() {
  const s = { id: 'dash', score: 0, lives: 3, stage: 0, over: false, won: false, heard: [], t: 0 }
  let map, me, foes, food, planks, spikes, eye, pause, safe
  function begin(stage) {
    map = street(stage)
    const at = t => ({ x: t.c * tile, y: H - (t.r + 1) * tile })
    foes = map.things.filter(t => t.k === 'mouse').map(t => ({ ...at(t), w: 10, h: 8, v: -.45 - stage * .1, gone: 0 })).map(f => ({ ...f, y: f.y + 8 }))
    food = map.things.filter(t => t.k === 'fish').map(t => ({ ...at(t), x: at(t).x + 3, y: at(t).y + 5, w: 10, h: 6 }))
    planks = map.things.filter(t => t.k === 'plank').map(t => ({ ...at(t), w: tile, h: 5 }))
    spikes = map.things.filter(t => t.k === 'spike').map(t => ({ x: at(t).x + 3, y: at(t).y + 7, w: 10, h: 9 }))
    me = { x: 24, y: 80, w: 9, h: 14, vx: 0, vy: 0, on: false, left: false, hurt: 0, late: 0, want: 0 }
    safe = 24
    eye = 0
    pause = 70
  }
  const floor = x => { const c = Math.floor(x / tile), h = c < 0 ? 9 : map.high[c] ?? 9; return h ? H - h * tile : H + 60 }
  // The ground under both feet, or a plank that is reached from above.
  const under = (x, y, vy) => {
    let best = Math.min(floor(x + 1), floor(x + me.w - 1))
    if (vy >= 0) for (const p of planks) if (x + me.w > p.x && x < p.x + p.w && y + me.h <= p.y + 4) best = Math.min(best, p.y)
    return best
  }
  function lose() {
    s.heard.push('hurt')
    if (--s.lives < 1) return void (s.over = true)
    Object.assign(me, { x: safe, y: floor(safe + 4) - me.h - 30, vx: 0, vy: 0, hurt: 100 })
  }
  s.step = i => {
    s.t++
    s.heard.length = 0
    if (pause > 0) return void pause--
    const way = +i.r - +i.l, fast = i.b ? 2.25 : 1.55
    me.vx += clamp(way * fast - me.vx, -.12, .12)
    if (way) me.left = way < 0
    if (me.hurt) me.hurt--
    me.want = i.A ? 7 : Math.max(0, me.want - 1)
    me.late = me.on ? 6 : Math.max(0, me.late - 1)
    if (me.want && me.late) { me.vy = -4.7; me.on = false; me.want = me.late = 0; s.heard.push('jump') }
    // Walls are the sides of a step.
    const x = clamp(me.x + me.vx, eye, map.high.length * tile - 20), side = me.vx > 0 ? x + me.w : x
    if (floor(side) < me.y + me.h - 1) me.vx = 0
    else me.x = x
    me.vy = Math.min(4.6, me.vy + (i.a && me.vy < 0 ? .16 : .30))
    me.y += me.vy
    const g = under(me.x, me.y - me.vy, me.vy)
    me.on = me.vy >= 0 && me.y + me.h >= g
    if (me.on) {
      me.y = g - me.h
      me.vy = 0
      const c = Math.floor((me.x + 4) / tile)
      if ([-1, 0, 1].every(k => map.high[c + k]) && !spikes.some(p => Math.abs(p.x - me.x) < 34)) safe = me.x
    }
    if (me.y > H + 20) return lose()
    for (const f of food) if (!f.got && hit(me, f)) { f.got = true; s.score += 50; s.heard.push('coin') }
    for (const f of foes) {
      if (f.gone) { f.gone++; continue }
      if (Math.abs(f.x - me.x) > 190) continue
      const nx = f.x + f.v, y = floor(nx + (f.v > 0 ? f.w : 0))
      if (y !== f.y + f.h || spikes.some(p => hit({ ...f, x: nx }, p))) f.v = -f.v
      else f.x = nx
      if (!hit(me, f)) continue
      if (me.vy > .6 && me.y + me.h < f.y + 7) { f.gone = 1; me.vy = i.a ? -4 : -2.8; s.score += 100; s.heard.push('stomp') }
      else if (!me.hurt) return lose()
    }
    if (!me.hurt && spikes.some(p => hit(me, p))) return lose()
    eye = clamp(me.x - 96, eye, map.high.length * tile - W)
    if (me.x > map.goal * tile) {
      s.score += 500
      s.heard.push('clear')
      if (s.stage === 2) return void (s.over = s.won = true)
      begin(++s.stage)
    }
  }
  s.draw = g => {
    const look = looks[s.stage], a = g.createLinearGradient(0, 0, 0, H)
    a.addColorStop(0, look.sky[0]); a.addColorStop(1, look.sky[1])
    g.fillStyle = a; g.fillRect(0, 0, W, H)
    if (s.stage === 2) { rect(g, 196, 26, 18, 18, '#fff2c0'); rect(g, 191, 23, 13, 13, look.sky[0]); for (let i = 0; i < 26; i++) rect(g, i * 47 % W, 18 + i * 29 % 80, 1, 1, '#fff') }
    for (const [k, c, base, size] of [[.25, look.far, 66, 34], [.5, look.near, 44, 26]]) for (let i = -1; i < 11; i++) { const n = i + Math.floor(eye * k / size), h = base + (n * 53 % 5 + 5) % 5 * 9; rect(g, n * size - eye * k, H - h, size - 3, h, c); if (k > .3) for (let j = 0; j < 3; j++) rect(g, n * size - eye * k + 5 + j * 7, H - h + 7, 3, 4, s.stage === 2 ? '#ffe08a' : '#ffffff50') }
    for (let c = Math.floor(eye / tile); c <= (eye + W) / tile; c++) {
      const h = map.high[c]
      if (!h) continue
      const x = c * tile - eye, y = H - h * tile
      rect(g, x, y, tile + 1, h * tile, look.soil)
      for (let r = 0; r < h; r++) rect(g, x + (r % 2 ? 3 : 9), y + r * tile + 9, 5, 2, '#00000026')
      rect(g, x, y, tile + 1, 5, look.turf); rect(g, x + 3, y + 5, 3, 2, look.turf); rect(g, x + 10, y + 5, 3, 3, look.turf)
    }
    for (const p of planks) { rect(g, p.x - eye, p.y, tile, 5, '#9a6238'); rect(g, p.x - eye, p.y, tile, 2, '#e0a868') }
    for (const p of spikes) for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) rect(g, p.x - eye - 2 + i * 5 + j / 4, p.y + 8 - j, 4 - j / 2, 1, j > 5 ? '#fff' : '#b8c0d0')
    for (const f of food) if (!f.got) put(g, fishy(), f.x - eye, f.y + Math.sin(s.t * .08 + f.x) * 1.5)
    for (const f of foes) if (!f.gone) put(g, mouse(f.v < 0), f.x - eye, f.y + (s.t >> 3 & 1)); else if (f.gone < 20) rect(g, f.x - eye, f.y + 6, 10, 2, '#9aa0b4')
    const gx = map.goal * tile - eye + 8, gy = H - map.h * tile
    rect(g, gx, gy - 62, 3, 62, '#f4efe2'); rect(g, gx + 3, gy - 60, 24, 15, '#e8453c'); put(g, fishy('#ffffff'), gx + 9, gy - 56)
    if (!(me.hurt & 4)) put(g, cat(me.on ? Math.abs(me.vx) > .2 ? s.t >> 3 & 1 : 0 : 1, me.left), me.x - eye - 3, me.y - 1)
    rect(g, 0, 0, W, top, '#10101c')
    text(g, 'ネコ×' + s.lives, 5, 8); text(g, looks[s.stage].name, W / 2, 8, '#ffe08a', 9, 'center'); text(g, String(s.score).padStart(5, '0'), W - 5, 8, '#fff', 9, 'right')
    if (pause > 0) { rect(g, 40, 76, W - 80, 34, '#10101ccc'); text(g, 'ステージ ' + (s.stage + 1), W / 2, 87, '#fff', 11, 'center'); text(g, looks[s.stage].name, W / 2, 101, '#ffe08a', 9, 'center') }
  }
  // For the tests: a player who sees what comes.
  s.see = () => ({ me, map, foes, spikes, floor, stage: s.stage })
  begin(0)
  return s
}
export default game('dash', '←→で走る　Aでジャンプ（長押しで高く）　Bで速く走る。ネズミは上からふんづけよう', create)
