// 宇宙ねこ出撃: up through the stars, wave after wave, with something large at the end of every third.
import { W, H, cat, clamp, face, fishy, game, hit, put, rect, text } from './kit.js'

const top = 14
function create(random) {
  const s = { id: 'space', score: 0, lives: 3, stage: 1, over: false, won: false, heard: [], t: 0 }
  let me = { x: W / 2 - 7, y: H - 30, w: 14, h: 14, cool: 0, hurt: 90, power: 0 }, shots = [], shells = [], foes = [], gifts = [], bangs = [], boss = null, rest = 60
  function wave() {
    const n = s.stage
    if (n % 3 === 0) return void (boss = { x: W / 2 - 24, y: -40, w: 48, h: 30, hp: 34 + n * 4, full: 34 + n * 4, t: 0 })
    const many = Math.min(15, 6 + n), kind = n % 3
    for (let i = 0; i < many; i++) foes.push({ x: 24 + i % 5 * 44, y: -14 - Math.floor(i / 5) * 22 - (kind === 2 ? i * 9 : 0), w: 11, h: 9, i, kind, t: 0, hp: n > 6 ? 2 : 1, x0: 24 + i % 5 * 44 })
  }
  const bang = (x, y, big) => { bangs.push({ x, y, t: 0, big }); s.heard.push(big ? 'boom' : 'stomp') }
  const fire = (x, y, a, v) => shells.push({ x: x - 1.5, y, w: 4, h: 4, vx: Math.sin(a) * v, vy: Math.cos(a) * v })
  const aimAt = f => Math.atan2(me.x + 7 - f.x, me.y - f.y)
  s.step = i => {
    s.t++
    s.heard.length = 0
    const v = i.b ? 1.1 : 2.1
    me.x = clamp(me.x + (+i.r - +i.l) * v, 2, W - 16)
    me.y = clamp(me.y + (+i.d - +i.u) * v, top + 30, H - 17)
    if (me.hurt) me.hurt--
    if (me.power) me.power--
    if (me.cool) me.cool--
    if (i.a && !me.cool) {
      me.cool = me.power ? 7 : 10
      for (const a of me.power ? [-.18, 0, .18] : [0]) shots.push({ x: me.x + 5.5, y: me.y - 4, w: 3, h: 7, vx: Math.sin(a) * 4.4, vy: -4.4 })
      s.heard.push('shot')
    }
    if (!foes.length && !boss && rest-- < 0) { rest = 50; wave() }
    for (const f of foes) {
      f.t++
      const pace = .5 + Math.min(.6, s.stage * .05)
      if (f.kind === 1) { f.y += f.y < 26 + Math.floor(f.i / 5) * 20 ? pace * 1.6 : .1; f.x = f.x0 + 20 * Math.sin(f.t * .03) }
      else { f.y += pace; f.x = f.x0 + 34 * Math.sin(f.t * .045 + f.i) }
      if (f.y > 0 && random() < .0028 + s.stage * .0005) fire(f.x + 5, f.y + 8, clamp(aimAt(f), -.9, .9), 1.35 + s.stage * .05)
      if (f.y > H) { f.y = -14 }
    }
    if (boss) {
      const b = boss
      b.t++
      b.y += b.y < 24 ? .6 : 0
      b.x = W / 2 - 24 + 76 * Math.sin(b.t * .013)
      const every = Math.max(48, 92 - s.stage * 4)
      if (b.t > 90 && b.t % every === 0) { const mad = b.hp < b.full / 2; for (let k = mad ? -3 : -2; k <= (mad ? 3 : 2); k++) fire(b.x + 24, b.y + 28, k * .30 + aimAt({ x: b.x + 24, y: b.y + 28 }) * .4, 1.5); s.heard.push('tick') }
    }
    for (const a of [...shots, ...shells]) { a.x += a.vx; a.y += a.vy }
    for (const a of shots) {
      const f = foes.find(f => hit(a, f))
      if (f) {
        a.gone = true
        if (--f.hp) continue
        foes.splice(foes.indexOf(f), 1)
        s.score += 50 + s.stage * 10
        bang(f.x + 5, f.y + 4)
        if (random() < .09) gifts.push({ x: f.x, y: f.y, w: 10, h: 8 })
      } else if (boss && hit(a, boss)) {
        a.gone = true
        s.heard.push('tick')
        if (--boss.hp > 0) continue
        s.score += 1000
        bang(boss.x + 24, boss.y + 15, true)
        gifts.push({ x: boss.x + 19, y: boss.y + 10, w: 10, h: 8 })
        boss = null
        shells = []
      }
      if (!foes.length && !boss) { s.stage++; s.heard.push('clear') }
    }
    for (const f of gifts) { f.y += .8; if (hit(me, f)) { f.gone = true; me.power = 620; s.score += 200; s.heard.push('coin') } }
    const heart = { x: me.x + 4, y: me.y + 4, w: 6, h: 7 }
    if (!me.hurt && (shells.some(a => hit(a, heart)) || foes.some(f => hit(f, heart)) || boss && hit(boss, heart))) {
      bang(me.x + 7, me.y + 7, true)
      s.heard.push('hurt')
      if (--s.lives < 1) s.over = true
      Object.assign(me, { x: W / 2 - 7, y: H - 30, hurt: 130, power: 0 })
      shells = []
    }
    shots = shots.filter(a => !a.gone && a.y > top - 8)
    shells = shells.filter(a => a.y < H && a.y > 0 && a.x > -4 && a.x < W)
    gifts = gifts.filter(f => !f.gone && f.y < H)
    bangs = bangs.filter(b => ++b.t < (b.big ? 34 : 18))
  }
  s.draw = g => {
    rect(g, 0, 0, W, H, '#070a20')
    for (let i = 0; i < 60; i++) { const d = i % 3 + 1; rect(g, i * 67 % W, (i * 41 + s.t * d * .4) % H, d > 2 ? 2 : 1, d > 2 ? 2 : 1, ['#5a68a8', '#aab4e8', '#ffffff'][d - 1]) }
    for (const a of shots) { rect(g, a.x, a.y, 3, 7, '#ffe08a'); rect(g, a.x + 1, a.y, 1, 7, '#fff') }
    for (const a of shells) { rect(g, a.x, a.y, 4, 4, '#ff5a4a'); rect(g, a.x + 1, a.y + 1, 2, 2, '#fff') }
    for (const f of foes) { put(g, face(f.kind === 1 ? 'violet' : 'green', { w: f.kind === 1 ? '#b98aff' : '#7ae0a0', p: '#ff6a5a' }), f.x, f.y); rect(g, f.x + 1, f.y + 9, 9, 2, s.t >> 2 & 1 ? '#ffd24a' : '#ff8a4a') }
    if (boss) {
      const { x, y } = boss
      rect(g, x + 4, y + 8, 40, 20, '#5a6078'); rect(g, x, y + 14, 48, 9, '#8a92b0'); rect(g, x + 8, y + 4, 32, 10, '#c8d0e8'); rect(g, x + 14, y + 8, 7, 6, '#ff4a3c'); rect(g, x + 27, y + 8, 7, 6, '#ff4a3c')
      for (const q of [8, 32]) { rect(g, x + q, y - 4, 8, 8, '#8a92b0'); rect(g, x + q + 2, y - 7, 4, 4, '#8a92b0') }
      for (let k = 0; k < 5; k++) rect(g, x + 5 + k * 9, y + 23, 5, 4, (s.t >> 3) % 5 === k ? '#ffe08a' : '#3a4058')
      rect(g, 40, top + 5, W - 80, 4, '#3a1420'); rect(g, 40, top + 5, (W - 80) * boss.hp / boss.full, 4, '#ff4a3c')
    }
    for (const f of gifts) put(g, fishy('#ffd24a'), f.x, f.y)
    if (!(me.hurt & 4) && !s.over) {
      rect(g, me.x - 2, me.y + 8, 18, 5, '#4a7ae8'); rect(g, me.x - 2, me.y + 6, 2, 7, '#ffd24a'); rect(g, me.x + 14, me.y + 6, 2, 7, '#ffd24a')
      g.drawImage(cat(0, true), 1, 0, 10, 8, Math.round(me.x + 2), Math.round(me.y), 10, 8)
      rect(g, me.x + 5, me.y + 13, 4, 2 + (s.t >> 2 & 1) * 3, '#ff8a4a')
    }
    for (const b of bangs) for (let k = 0; k < (b.big ? 16 : 8); k++) { const a = k * .785 + (b.big ? k * .2 : 0), d = b.t * (b.big ? 1.3 + k % 3 * .4 : .9); rect(g, b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 2, 2, ['#fff', '#ffd24a', '#ff6a3a'][Math.min(2, b.t >> 3)]) }
    rect(g, 0, 0, W, top, '#10101c')
    text(g, 'ネコ×' + s.lives, 5, 7); text(g, 'WAVE ' + s.stage, W / 2, 7, '#ffe08a', 9, 'center'); text(g, String(s.score).padStart(6, '0'), W - 5, 7, '#fff', 9, 'right')
  }
  s.see = () => ({ me, foes, shells, boss })
  return s
}
export default game('space', '十字で動く　Aをおしたままで撃つ　Bでゆっくり動く。金の魚をとると、3方向に撃てる', create)
