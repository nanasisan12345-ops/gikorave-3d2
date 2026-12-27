// 月までジャンプ: from cloud to cloud, a thousand metres up to the moon.
import { W, H, cat, clamp, fishy, game, put, rect, text } from './kit.js'

// Dots to a metre; how high a bounce carries: v squared over twice the pull.
export const metre = 4, goal = 1000, bounce = 4.7, pull = .15, reach = bounce * bounce / 2 / pull
function create(random) {
  const s = { id: 'moon', score: 0, lives: 1, stage: 1, over: false, won: false, heard: [], t: 0 }
  // Heights are counted upwards from the ground.
  let me = { x: W / 2 - 8, y: 0, vx: 0, vy: bounce, left: false, air: 0 }, clouds = [], food = [], eye = 0, high = 0, last = 0, end = 0
  function grow() {
    while (last < eye + H + 60 && last < goal * metre - 40) {
      const k = Math.min(1, last / (goal * metre)), step = 26 + k * 20 + random() * (reach * .74 - 26 - k * 20)
      last += Math.min(step, reach * .76)
      const wide = 38 - k * 13, r = random(), kind = r < .07 + k * .05 ? 'spring' : r < .2 + k * .3 ? 'float' : r < .3 + k * .42 && k > .12 ? 'thin' : 'cloud'
      clouds.push({ x: random() * (W - wide), y: last, w: wide, kind, v: (random() < .5 ? -1 : 1) * (.4 + k * .8), gone: 0 })
      // Never only a thin one: another stands beside it.
      if (kind === 'thin') clouds.push({ x: random() * (W - wide), y: last + 7, w: wide, kind: 'cloud', v: 0, gone: 0 })
      if (random() < .24) food.push({ x: 10 + random() * (W - 30), y: last + 24 })
    }
  }
  s.step = i => {
    s.t++
    s.heard.length = 0
    if (end) { if (++end > 130) s.over = s.won = true; return }
    me.vx += clamp((+i.r - +i.l) * 2.5 - me.vx, -.2, .2)
    if (i.l !== i.r) me.left = !!i.l
    me.x = (me.x + me.vx + 8 + W) % W - 8
    // One kick in the air for whoever has caught a fish.
    if (i.A && me.air) { me.air--; me.vy = bounce * .92; s.heard.push('jump') }
    const was = me.y
    me.vy = Math.max(-5, me.vy - pull)
    me.y += me.vy
    for (const c of clouds) {
      if (c.kind === 'float') { c.x += c.v; if (c.x < 0 || c.x > W - c.w) c.v = -c.v }
      if (c.gone) { c.gone++; continue }
      if (me.vy < 0 && was >= c.y && me.y <= c.y && me.x + 12 > c.x && me.x + 3 < c.x + c.w) {
        me.y = c.y
        me.vy = c.kind === 'spring' ? bounce * 1.5 : bounce
        s.heard.push(c.kind === 'spring' ? 'spring' : 'step')
        if (c.kind === 'thin') c.gone = 1
      }
    }
    if (me.y < 0 && high < 60) { me.y = 0; me.vy = bounce }
    for (const f of food) if (!f.got && Math.abs(f.x + 5 - me.x - 8) < 13 && Math.abs(f.y - me.y - 6) < 13) { f.got = true; me.air = Math.min(3, me.air + 1); s.heard.push('coin') }
    high = Math.max(high, me.y)
    s.score = Math.min(goal, Math.floor(high / metre))
    s.stage = 1 + Math.floor(s.score / 250)
    eye = Math.max(eye, me.y - 84)
    clouds = clouds.filter(c => c.y > eye - 12 && c.gone < 24)
    food = food.filter(f => !f.got && f.y > eye - 12)
    grow()
    if (s.score >= goal) { end = 1; s.heard.push('clear') }
    else if (me.y < eye - 24) { s.heard.push('hurt'); s.lives = 0; s.over = true }
  }
  const mix = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join() + ')'
  s.draw = g => {
    const k = Math.min(1, eye / metre / 820), up = k < .45 ? [[96, 184, 240], [240, 140, 110], k / .45] : [[240, 140, 110], [10, 12, 40], (k - .45) / .55]
    rect(g, 0, 0, W, H, mix(...up))
    if (k > .4) for (let i = 0; i < 70; i++) { g.globalAlpha = Math.min(1, (k - .4) * 2.4); rect(g, i * 67 % W, (i * 43 + eye * .12) % H, 1 + (i % 9 === 0), 1 + (i % 9 === 0), '#fff') }
    g.globalAlpha = 1
    const at = y => H - 14 - (y - eye)
    rect(g, 0, at(-2), W, 40, '#4fae7a'); for (let i = 0; i < 9; i++) { rect(g, i * 30, at(20 + i * 7 % 13), 22, 30, '#8a5a4a'); rect(g, i * 30 + 6, at(12 + i * 7 % 13), 4, 4, '#ffe08a') }
    const my = at(goal * metre + 6)
    if (my > -120) { g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(W / 2, my - 20, 74, 0, 7); g.fill(); g.fillStyle = '#e8d898'; for (const [x, y, r] of [[-30, -34, 12], [22, -52, 9], [34, -8, 14], [-14, 14, 8]]) { g.beginPath(); g.arc(W / 2 + x, my - 20 + y, r, 0, 7); g.fill() } }
    for (const c of clouds) {
      const y = at(c.y) + (c.gone ? c.gone : 0), color = { cloud: '#fff', float: '#ffd8ec', thin: '#d8e4f4', spring: '#fff' }[c.kind]
      g.globalAlpha = c.gone ? 1 - c.gone / 24 : 1
      rect(g, c.x, y, c.w, 5, color); rect(g, c.x + 4, y - 3, c.w - 12, 4, color); rect(g, c.x + 3, y + 5, c.w - 6, 2, '#00000022')
      if (c.kind === 'spring') { rect(g, c.x + c.w / 2 - 6, y - 7, 12, 3, '#e8453c'); rect(g, c.x + c.w / 2 - 2, y - 4, 4, 3, '#aeb6c8') }
      if (c.kind === 'thin') for (let i = 0; i < 3; i++) rect(g, c.x + 5 + i * 9, y + 1, 4, 1, '#8aa0c0')
      g.globalAlpha = 1
    }
    for (const f of food) put(g, fishy('#ffd24a'), f.x, at(f.y))
    if (end) { put(g, cat(s.t >> 4 & 1, false), W / 2 - 8, my - 104); rect(g, W / 2 + 14, my - 112, 2, 22, '#fff'); rect(g, W / 2 + 16, my - 112, 14, 9, '#e8453c'); text(g, '月に着いた！', W / 2, 40, '#ffe08a', 15, 'center') }
    else put(g, cat(me.vy > 0 ? 1 : 0, me.left), me.x, at(me.y) - 15)
    text(g, s.score + 'm', 5, 9, '#fff', 11); text(g, '月まで ' + (goal - s.score) + 'm', W - 5, 9, '#ffe08a', 9, 'right')
    for (let i = 0; i < me.air; i++) put(g, fishy('#ffd24a'), 6 + i * 13, 19)
  }
  s.see = () => ({ me, clouds, eye, reach })
  clouds.push({ x: W / 2 - 24, y: 40, w: 48, kind: 'cloud', v: 0, gone: 0 })
  last = 40
  grow()
  return s
}
export default game('moon', '←→で動く。雲をふむと、ひとりでに跳ねる。金の魚をとると、空中でAをおして1回跳べる', create)
