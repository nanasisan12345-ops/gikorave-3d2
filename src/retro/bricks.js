// レンガくずし: a ball, a cushion, and walls that get in the way.
import { W, H, clamp, face, game, put, rect, text, keyNames } from './kit.js'

const top = 16, bw = 24, bh = 9, left = 8, colors = ['#e8453c', '#f0a13a', '#ffd24a', '#4fae7a', '#4a7ae8', '#a765d8', '#aeb6c8']
// 1 to 6: gone with one hit, 7: needs two.
const walls = [
  ['1111111111', '2222222222', '3333333333', '4444444444', '5555555555'],
  ['1.......1.', '12.....21.', '123333321.', '12.767.21.', '1223332211', '.55555555.'],
  ['7.6.6.6.67', '.555555555', '5.4.4.4.4.', '4444444444', '3.3.3.3.3.', '7777..7777'],
  ['...1111...', '..122221..', '.12777721.', '.12733721.', '.12777721.', '..122221..', '...1111...'],
]
function create(random) {
  const s = { id: 'bricks', score: 0, lives: 3, stage: 0, over: false, won: false, heard: [], t: 0 }
  let blocks, balls, gifts, x = W / 2, wide = 0, held = true
  const half = () => wide ? 27 : 18, y = H - 14
  function wall() {
    blocks = walls[s.stage % walls.length].flatMap((row, r) => [...row].map((k, c) => k === '.' ? null : { x: left + c * bw, y: top + 14 + r * (bh + 1), k: +k, n: k === '7' ? 2 : 1 })).filter(Boolean)
    serve()
    gifts = []
  }
  function serve() { balls = [{ x, y: y - 4, vx: 0, vy: 0 }]; held = true; wide = 0 }
  const speed = () => Math.min(3.1, 1.75 + s.stage * .16)
  function shoot(b, a) { const v = speed(); b.vx = Math.sin(a) * v; b.vy = -Math.cos(a) * v }
  s.step = i => {
    s.t++
    s.heard.length = 0
    x = clamp(x + (+i.r - +i.l) * (i.b ? 4.4 : 3), half() + 2, W - half() - 2)
    if (wide) wide--
    if (held) {
      Object.assign(balls[0], { x, y: y - 4 })
      if (i.A) { held = false; shoot(balls[0], (random() - .5) * .9); s.heard.push('jump') }
      return
    }
    for (const b of balls) {
      b.x += b.vx
      b.y += b.vy
      if (b.x < 3 && b.vx < 0 || b.x > W - 3 && b.vx > 0) { b.vx = -b.vx; s.heard.push('tick') }
      if (b.y < top + 3 && b.vy < 0) { b.vy = -b.vy; s.heard.push('tick') }
      if (b.vy > 0 && b.y > y - 3 && b.y < y + 6 && Math.abs(b.x - x) < half() + 3) { shoot(b, clamp((b.x - x) / half(), -1, 1) * 1.05); s.heard.push('step') }
      const k = blocks.find(k => b.x > k.x - 2 && b.x < k.x + bw + 1 && b.y > k.y - 2 && b.y < k.y + bh + 2)
      if (!k) continue
      // Out again on the side it came in by.
      const fromX = b.x - b.vx < k.x - 1 || b.x - b.vx > k.x + bw
      if (fromX) b.vx = -b.vx
      else b.vy = -b.vy
      if (--k.n) { s.heard.push('tick'); continue }
      blocks.splice(blocks.indexOf(k), 1)
      s.score += k.k * 10
      s.heard.push('stomp')
      if (random() < .13) gifts.push({ x: k.x + bw / 2, y: k.y, k: random() < .5 ? '長' : '増' })
    }
    balls = balls.filter(b => b.y < H + 6)
    for (const f of gifts) {
      f.y += .8
      if (f.y > y - 4 && f.y < y + 8 && Math.abs(f.x - x) < half() + 7) {
        f.got = true
        s.score += 100
        s.heard.push('coin')
        if (f.k === '長') wide = 900
        else if (balls[0]) for (const a of [-.7, .7]) { const b = { ...balls[0] }; shoot(b, a); balls.push(b) }
      }
    }
    gifts = gifts.filter(f => !f.got && f.y < H)
    if (!blocks.length) { s.score += 500; s.stage++; s.heard.push('clear'); return wall() }
    if (!balls.length) { s.heard.push('hurt'); if (--s.lives < 1) s.over = true; else serve() }
  }
  s.draw = g => {
    rect(g, 0, 0, W, H, '#161a36')
    for (let i = 0; i < 40; i++) rect(g, i * 61 % W, top + i * 37 % (H - top), 2, 2, i % 3 ? '#1f2547' : '#2a315c')
    for (const k of blocks) { rect(g, k.x, k.y, bw - 1, bh, k.k === 7 && k.n < 2 ? '#7d8498' : colors[k.k - 1]); rect(g, k.x, k.y, bw - 1, 2, '#ffffff70'); rect(g, k.x, k.y + bh - 2, bw - 1, 2, '#00000040') }
    const h = half()
    rect(g, x - h, y, h * 2, 7, '#e8453c'); rect(g, x - h, y, h * 2, 2, '#ff9a8a'); rect(g, x - h, y, 5, 7, '#ffd24a'); rect(g, x + h - 5, y, 5, 7, '#ffd24a')
    for (const b of balls) put(g, face('ball', {}), b.x - 5, b.y - 5)
    for (const f of gifts) { rect(g, f.x - 7, f.y - 5, 14, 11, f.k === '長' ? '#4a7ae8' : '#4fae7a'); text(g, f.k, f.x, f.y + 1, '#fff', 9, 'center') }
    rect(g, 0, 0, W, top, '#10101c')
    text(g, 'タマ×' + s.lives, 5, 8); text(g, (s.stage + 1) + '面', W / 2, 8, '#ffe08a', 9, 'center'); text(g, String(s.score).padStart(5, '0'), W - 5, 8, '#fff', 9, 'right')
    if (held) text(g, keyNames('Aで はじく'), W / 2, 140, s.t >> 4 & 1 ? '#fff' : '#ffe08a', 10, 'center')
  }
  s.see = () => ({ x, balls, blocks, held })
  wall()
  return s
}
export default game('bricks', '←→でクッションを動かす　Aでボールをはじく　Bで速く動く。「長」「増」を受けとめると楽になる', create)
