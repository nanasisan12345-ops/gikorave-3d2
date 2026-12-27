// What the pictures of all pachinko machines share: figures, lettering, a few things to draw, the
// screen in the middle and the counter above. What belongs to one machine alone is in
// pachinko-festival.js, -sweets.js and -ninja.js. No picture is taken from anywhere.

export const size = { w: 688, h: 472 }
export const font = (n, w = 900) => w + ' ' + n + 'px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'
export const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
export const round = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }

export function firework(c, x, y, r, hue, n = 26, open = 1, seed = 1, fade = 1) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.lineCap = 'round'
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < n - ring * 6; i++) {
    const a = i / (n - ring * 6) * 6.283 + ring * .2 + rnd(seed + i) * .08, k = r * [1, .72, .42][ring] * open, k0 = k * (.18 + .55 * open)
    const g = c.createLinearGradient(x + Math.cos(a) * k0, y + Math.sin(a) * k0, x + Math.cos(a) * k, y + Math.sin(a) * k)
    g.addColorStop(0, 'hsla(' + (hue + ring * 14) + ',100%,55%,0)')
    g.addColorStop(1, 'hsla(' + (hue + ring * 14) + ',100%,' + (62 + ring * 8) + '%,' + fade + ')')
    c.strokeStyle = g
    c.lineWidth = Math.max(1, r * .022)
    c.beginPath(); c.moveTo(x + Math.cos(a) * k0, y + Math.sin(a) * k0); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); c.stroke()
    c.fillStyle = 'hsla(' + (hue + 20) + ',100%,82%,' + fade + ')'
    c.beginPath(); c.arc(x + Math.cos(a) * k, y + Math.sin(a) * k, Math.max(1, r * .026), 0, 7); c.fill()
  }
  c.restore()
}
export function lantern(c, x, y, r, color = '#e8322a', lit = 1, text = '祭') {
  const g = c.createRadialGradient(x, y - r * .1, r * .1, x, y, r * 1.1)
  g.addColorStop(0, lit > .5 ? '#fff0a8' : '#e07a5a'); g.addColorStop(.45, lit > .5 ? '#ff8a3c' : color); g.addColorStop(1, color)
  if (lit > .5) { c.save(); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(x, y, r * .6, x, y, r * 2.3); h.addColorStop(0, 'rgba(255,140,50,.36)'); h.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = h; c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); c.restore() }
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * .84, r, 0, 0, 7); c.fill()
  c.strokeStyle = 'rgba(90,10,10,.35)'; c.lineWidth = Math.max(1, r * .035)
  for (let i = -3; i <= 3; i++) { const q = i / 4, w = r * .84 * Math.sqrt(1 - q * q); c.beginPath(); c.ellipse(x, y + q * r, w, r * .06, 0, 0, 3.14); c.stroke() }
  c.fillStyle = '#23140f'
  round(c, x - r * .42, y - r * 1.13, r * .84, r * .2, r * .05); c.fill(); round(c, x - r * .42, y + r * .93, r * .84, r * .2, r * .05); c.fill()
  if (text) { c.fillStyle = '#5a0a0c'; c.font = font(r * .95); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + r * .04) }
}
export function goldfish(c, x, y, s, turn = 0, wag = 0, red = '#f0392b', flip = 1) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(s * flip, s)
  c.fillStyle = red
  const fin = (a, b, d, e, f, g) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.quadraticCurveTo((a + f) / 2 + 4, (b + g) / 2, a, b); c.fill() }
  c.globalAlpha *= .82
  fin(18, 0, 34, -18 + wag * 8, 52, -20 + wag * 14); fin(18, 0, 38, 2 + wag * 10, 56, 2 + wag * 16); fin(18, 0, 34, 20 + wag * 8, 50, 22 + wag * 14)
  fin(-4, -12, 4, -30, 18, -26); fin(-6, 11, 2, 26, 12, 24)
  c.globalAlpha /= .82
  const g = c.createLinearGradient(0, -16, 0, 16)
  g.addColorStop(0, '#ff8a5c'); g.addColorStop(.45, red); g.addColorStop(.8, '#ffb48a'); g.addColorStop(1, '#fff0dc')
  c.fillStyle = g; c.beginPath(); c.moveTo(-28, 0); c.bezierCurveTo(-24, -19, 6, -20, 24, 0); c.bezierCurveTo(6, 18, -22, 18, -28, 0); c.fill()
  c.strokeStyle = 'rgba(255,240,200,.5)'; c.lineWidth = 1.4
  for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) { c.beginPath(); c.arc(-4 + i * 7, j * 6, 4, -.9, .9); c.stroke() }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-18, -4, 5, 0, 7); c.fill(); c.fillStyle = '#1a0c10'; c.beginPath(); c.arc(-19, -4, 3, 0, 7); c.fill()
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-20, -5.4, 1.1, 0, 7); c.fill()
  c.restore()
}
// The cat of the machine in a festival coat. mood: 0 calm, 1 joy, 2 sad.
export function matsuriCat(c, x, y, s, { mood = 0, wave = 0, scoop = null } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s)
  c.lineJoin = c.lineCap = 'round'
  const ink = '#2a1414', line = (w = 3.4) => { c.strokeStyle = ink; c.lineWidth = w; c.stroke() }
  // tail, body in a blue coat, sash
  c.strokeStyle = ink; c.lineWidth = 17; c.beginPath(); c.moveTo(32, 78); c.quadraticCurveTo(72, 74, 64, 34 + wave * 8); c.stroke()
  c.strokeStyle = '#f0913c'; c.lineWidth = 10.5; c.stroke()
  c.fillStyle = '#23408f'; c.beginPath(); c.moveTo(-33, 26); c.quadraticCurveTo(-46, 72, -38, 92); c.lineTo(38, 92); c.quadraticCurveTo(46, 72, 33, 26); c.closePath(); c.fill(); line()
  c.fillStyle = '#fff6e6'; c.beginPath(); c.moveTo(-12, 24); c.lineTo(0, 60); c.lineTo(12, 24); c.fill()
  c.fillStyle = '#e2322b'; c.fillRect(-39, 62, 78, 9)
  c.strokeStyle = '#f7dca0'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, 26); c.lineTo(-7, 62); c.moveTo(14, 26); c.lineTo(7, 62); c.stroke()
  for (const k of [-1, 1]) {
    c.fillStyle = '#fff6e6'; c.beginPath(); c.ellipse(k * 21, 93, 15, 9, 0, 0, 7); c.fill(); line()
    const up = mood === 1 ? -34 - wave * 6 : k > 0 && scoop != null ? 2 : 48
    c.strokeStyle = ink; c.lineWidth = 19; c.beginPath(); c.moveTo(k * 32, 38); c.lineTo(k * (mood === 1 ? 50 : 47), up); c.stroke()
    c.strokeStyle = '#23408f'; c.lineWidth = 12.5; c.stroke()
    c.fillStyle = '#fff6e6'; c.beginPath(); c.arc(k * (mood === 1 ? 51 : 48), up - 3, 9.5, 0, 7); c.fill(); line(3)
  }
  // head
  const head = () => { c.beginPath(); c.moveTo(-56, -58); c.quadraticCurveTo(-40, -56, -24, -42); c.quadraticCurveTo(0, -48, 24, -42); c.quadraticCurveTo(40, -56, 56, -58); c.quadraticCurveTo(64, -20, 54, 2); c.quadraticCurveTo(34, 30, 0, 30); c.quadraticCurveTo(-34, 30, -54, 2); c.quadraticCurveTo(-64, -20, -56, -58); c.closePath() }
  head(); c.fillStyle = '#fffaf0'; c.fill(); c.save(); c.clip()
  c.fillStyle = '#f0913c'; c.beginPath(); c.ellipse(48, -46, 34, 34, .4, 0, 7); c.fill()
  c.fillStyle = '#3a2a2c'; c.beginPath(); c.ellipse(-50, -46, 27, 30, -.4, 0, 7); c.fill()
  c.restore(); head(); line(4)
  // twisted band
  c.lineWidth = 11; c.strokeStyle = ink; c.beginPath(); c.moveTo(-57, -25); c.quadraticCurveTo(0, -46, 57, -25); c.stroke()
  c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([6, 8]); c.strokeStyle = '#e2322b'; c.stroke(); c.setLineDash([])
  for (const k of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(14 + k * 9, -48, 9, 5, k * -.7, 0, 7); c.fill(); line(2.6) }
  // face
  for (const k of [-1, 1]) {
    c.fillStyle = 'rgba(255,120,110,.55)'; c.beginPath(); c.ellipse(k * 36, 6, 9, 5.5, 0, 0, 7); c.fill()
    c.strokeStyle = ink; c.lineWidth = 4
    if (mood === 1) { c.beginPath(); c.arc(k * 22, -5, 8, 3.4, 6.1); c.stroke() }
    else if (mood === 2) { c.beginPath(); c.arc(k * 22, -10, 8, .3, 2.8); c.stroke() }
    else { c.fillStyle = ink; c.beginPath(); c.ellipse(k * 21, -7, 6, 8, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k * 21 + 2, -10, 2.4, 0, 7); c.fill() }
    c.lineWidth = 1.8; for (const j of [-1, 1]) { c.beginPath(); c.moveTo(k * 42, -1 + j * 4); c.lineTo(k * 68, -3 + j * 8); c.stroke() }
  }
  c.fillStyle = '#e8738a'; c.beginPath(); c.ellipse(0, 2, 4, 2.8, 0, 0, 7); c.fill()
  if (mood === 1) { c.fillStyle = '#a8232f'; c.beginPath(); c.moveTo(-12, 8); c.quadraticCurveTo(0, 28, 12, 8); c.closePath(); c.fill(); line(3) }
  else { c.lineWidth = 3; c.beginPath(); c.moveTo(-10, mood === 2 ? 14 : 8); c.quadraticCurveTo(-5, mood === 2 ? 6 : 15, 0, 8); c.quadraticCurveTo(5, mood === 2 ? 6 : 15, 10, mood === 2 ? 14 : 8); c.stroke() }
  // the paper scoop of the goldfish stall
  if (scoop != null) { c.save(); c.translate(54, -8); c.rotate(.5 + scoop); c.strokeStyle = '#e2322b'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 4); c.lineTo(20, -26); c.stroke(); c.fillStyle = 'rgba(255,255,255,.86)'; c.beginPath(); c.ellipse(34, -46, 22, 24, .5, 0, 7); c.fill(); c.lineWidth = 5; c.stroke(); c.restore() }
  c.restore()
}
// The numbers: odd ones red, even ones blue, the seven in gold, as on any machine of this kind.
const letters = {
  festival: { font: h => '900 italic ' + h + 'px "Arial Black","Helvetica Neue",Impact,sans-serif', edge: '#2b0a08', rim: '#ffffff', best: '#fff6d0', seven: ['#fff3a0', '#ffb81e', '#e0520c', '#ffd24a'], odd: ['#ff9a7a', '#f0281e', '#a80c12', '#ff5a3c'], even: ['#9ad8ff', '#2a7ff0', '#1440a8', '#4aa8ff'] },
  sweets: { font: h => '900 ' + h * 1.06 + 'px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN","Arial Black",sans-serif', edge: '#5a2414', rim: '#fff8ea', best: '#fffbe0', seven: ['#fff3a0', '#ffc24a', '#f08a1e', '#ffe07a'], odd: ['#ffc2d4', '#ff5a8a', '#d82a5c', '#ff8ab0'], even: ['#c4f6e6', '#3acca6', '#128a6c', '#6ae0c0'] },
  ninja: { font: h => '900 italic ' + h * 1.04 + 'px "Franklin Gothic Heavy","Segoe UI Black","Arial Black",sans-serif', edge: '#050716', rim: '#dfe8ff', best: '#fff2b8', seven: ['#fff6c0', '#ffce3a', '#b86a08', '#ffe27a'], odd: ['#ff9a9a', '#e0202c', '#7a0614', '#ff5a5a'], even: ['#c8e4ff', '#4a86ff', '#1c2f9c', '#7ab0ff'] },
}
function figure(c, n, x, y, h, alpha = 1, hand = 'festival') {
  const l = letters[hand]
  c.save()
  c.globalAlpha = alpha
  c.translate(x, y)
  c.font = l.font(h)
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
  c.lineWidth = h * .20; c.strokeStyle = l.edge; c.strokeText(n, h * .02, h * .075)
  c.lineWidth = h * .13; c.strokeStyle = n === 7 ? l.best : l.rim; c.strokeText(n, 0, h * .05)
  const g = c.createLinearGradient(0, -h * .4, 0, h * .42), tone = n === 7 ? l.seven : n % 2 ? l.odd : l.even
  tone.forEach((s, i) => g.addColorStop([0, .46, .54, 1][i], s))
  c.fillStyle = g; c.fillText(n, 0, h * .05)
  c.restore()
}
// The figures as a machine of this name writes them.
export const numeralOf = id => (c, n, x, y, h, alpha) => figure(c, n, x, y, h, alpha, id)
// Backgrounds are painted once and kept.
export const backs = draw => {
  const kept = {}
  return kind => {
    if (kept[kind]) return kept[kind]
    const el = document.createElement('canvas')
    el.width = size.w; el.height = size.h
    draw(el.getContext('2d'), kind, size.w, size.h)
    return kept[kind] = el
  }
}
export const wash = (c, h, list, at = [0, .4, .74, 1]) => { const g = c.createLinearGradient(0, 0, 0, h); list.forEach((v, i) => g.addColorStop(at[i], v)); c.fillStyle = g; c.fillRect(0, 0, 4096, h) }
export const rays = (c, x, y, n, a, b, long = 640, part = .5) => { c.save(); c.translate(x, y); const d = 6.2832 / n, w = Math.tan(d * part) * long; for (let i = 0; i < n; i++) { c.rotate(d); c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(0, 0); c.lineTo(-w / 2, -long); c.lineTo(w / 2, -long); c.fill() } c.restore() }
// One still or moving picture. look: {numbers, blur, kind, holds, title, big, cat, ...}
export function paintScreen(c, look, time, style) {
  const { w, h } = size
  c.drawImage(style.back(look.kind ?? 'rest'), 0, 0)
  look.scene?.(c, time)
  const numeral = (c, n, x, y, h, alpha) => figure(c, n, x, y, h, alpha, style.id)
  if (look.numbers) look.numbers.forEach((n, i) => {
    const x = w * [.20, .80, .5][i], y = h * (look.small ? .20 : .49), s = look.small ? 92 : i === 2 ? 236 : 216
    if (n.spin != null) {
      // Passing numbers: the next one comes from above.
      const part = n.spin - Math.floor(n.spin), a = (7 - Math.floor(n.spin) % 7) % 7 + 1, b = a % 7 + 1
      c.save(); c.beginPath(); c.rect(x - s * .5, y - s * .62, s, s * 1.24); c.clip()
      const fast = n.fast ?? 1
      numeral(c, a, x, y + part * s * 1.1, s, fast ? .55 : 1); numeral(c, b, x, y + (part - 1) * s * 1.1, s, fast ? .55 : 1)
      c.restore()
    } else numeral(c, n.at, x, y + (n.shake ? Math.sin(time * 40) * 4 : 0), s * (n.big ?? 1))
  })
  look.over?.(c, time)
  if (look.holds != null) {
    // Balls that wait for their turn, at the lower edge.
    for (let i = 0; i < 4; i++) {
      const x = w / 2 + (i - 1.5) * 46, y = h - 30, on = i < look.holds.length, tone = on ? look.holds[i] : null
      c.fillStyle = '#1a0c1ecc'; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill()
      if (on) { const g = c.createRadialGradient(x - 5, y - 6, 2, x, y, 15); const [a, b] = { white: ['#fff', '#b8c4e8'], blue: ['#d8f4ff', '#2a8af0'], red: ['#ffe0c8', '#f0301e'], gold: ['#fffbd0', '#ffb01e'] }[tone]; g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill() }
      c.strokeStyle = '#ffd98a'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 18, 0, 7); c.stroke()
    }
  }
}
export function outlined(c, text, x, y, n, fill = '#ffe27a', edge = '#7a0a10') {
  c.font = font(n); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
  // A dark halo first: the letters stay readable over fireworks, also on a small screen.
  c.lineWidth = n * .46; c.strokeStyle = 'rgba(24,4,14,.62)'; c.strokeText(text, x, y, size.w * .95)
  c.lineWidth = n * .26; c.strokeStyle = edge; c.strokeText(text, x, y, size.w * .95)
  c.fillStyle = fill; c.fillText(text, x, y, size.w * .95)
}

// Counter above the machine: turns since the last win, wins, and the number of the machine.
export function paintCounter(c, w, h, { turns = 0, wins = 0, no = 1, note = '' }) {
  c.fillStyle = '#07080c'; c.fillRect(0, 0, w, h)
  const cell = (x, wide, title, text, ink) => {
    c.fillStyle = '#14161e'; round(c, x, 8, wide, h - 16, 10); c.fill()
    c.fillStyle = '#9aa4b8'; c.font = font(21, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, x + wide / 2, 30, wide - 12)
    c.fillStyle = ink; c.font = '700 74px "Consolas","Menlo",monospace'; c.shadowColor = ink; c.shadowBlur = 16; c.fillText(text, x + wide / 2, h * .62, wide - 14); c.shadowBlur = 0
  }
  cell(8, 190, '大当たり', wins, '#ff4a3a'); cell(206, 228, note || 'スタート', turns, note ? '#ffd24a' : '#ff8a2a'); cell(442, 110, '台番', 770 + no, '#5affa0')
}
