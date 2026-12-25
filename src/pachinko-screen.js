// Pictures of the pachinko machine "ネコ夏祭り": the painted board, the screen in the middle
// and the counter above. Everything is drawn here; no picture is taken from anywhere.
import { canvas } from './art.js'

export const size = { w: 688, h: 472 }
const font = (n, w = 900) => w + ' ' + n + 'px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'
const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const round = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }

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
export function numeral(c, n, x, y, h, alpha = 1) {
  c.save()
  c.globalAlpha = alpha
  c.translate(x, y)
  c.font = '900 italic ' + h + 'px "Arial Black","Helvetica Neue",Impact,sans-serif'
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
  c.lineWidth = h * .20; c.strokeStyle = '#2b0a08'; c.strokeText(n, h * .02, h * .075)
  c.lineWidth = h * .13; c.strokeStyle = n === 7 ? '#fff6d0' : '#ffffff'; c.strokeText(n, 0, h * .05)
  const g = c.createLinearGradient(0, -h * .4, 0, h * .42), tone = n === 7 ? ['#fff3a0', '#ffb81e', '#e0520c', '#ffd24a'] : n % 2 ? ['#ff9a7a', '#f0281e', '#a80c12', '#ff5a3c'] : ['#9ad8ff', '#2a7ff0', '#1440a8', '#4aa8ff']
  tone.forEach((s, i) => g.addColorStop([0, .46, .54, 1][i], s))
  c.fillStyle = g; c.fillText(n, 0, h * .05)
  c.restore()
}
// The night of the festival behind the numbers. warm: 0 at rest, 1 when it gets serious.
let backs = {}
export function backdrop(kind) {
  if (backs[kind]) return backs[kind]
  const { w, h } = size, el = document.createElement('canvas')
  el.width = w; el.height = h
  const c = el.getContext('2d'), sky = { rest: ['#141038', '#3a1c5e', '#a83a4a', '#ff9a4a'], heat: ['#3a0610', '#8a1018', '#e8401c', '#ffd24a'], sure: ['#2a0a3e', '#7a1a5a', '#e84a3a', '#ffe07a'], pool: ['#0e3a6a', '#1468a0', '#28a0c0', '#8ae0dc'] }[kind]
  const g = c.createLinearGradient(0, 0, 0, h)
  sky.forEach((s, i) => g.addColorStop([0, .4, .74, 1][i], s))
  c.fillStyle = g; c.fillRect(0, 0, w, h)
  if (kind === 'pool') {
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 5
    for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 50) * h, 40 + rnd(i + 9) * 60, 10 + rnd(i + 4) * 12, 0, .2, 2.9); c.stroke() }
  } else {
    for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,240,210,' + (.2 + rnd(i) * .6) + ')'; c.fillRect(rnd(i + 7) * w, rnd(i + 77) * h * .6, 2, 2) }
    if (kind === 'sure') { c.save(); c.translate(w / 2, h * .55); for (let i = 0; i < 24; i++) { c.rotate(6.283 / 24); c.fillStyle = i % 2 ? 'rgba(255,220,120,.16)' : 'rgba(255,90,70,.14)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -620); c.lineTo(60, -620); c.fill() } c.restore() }
    firework(c, w * .17, h * .24, 88, 18, 28, 1, 2, .85); firework(c, w * .84, h * .20, 104, 42, 30, 1, 5, .9); firework(c, w * .54, h * .14, 62, 350, 22, 1, 9, .7)
    // the scaffold in the middle and the stalls on both sides
    c.fillStyle = 'rgba(24,8,28,.88)'
    c.beginPath(); c.moveTo(w * .40, h); c.lineTo(w * .43, h * .62); c.lineTo(w * .57, h * .62); c.lineTo(w * .60, h); c.fill()
    c.beginPath(); c.moveTo(w * .39, h * .56); c.quadraticCurveTo(w * .5, h * .40, w * .61, h * .56); c.lineTo(w * .57, h * .58); c.lineTo(w * .43, h * .58); c.fill()
    for (const [x, s] of [[.02, '#e2433a'], [.20, '#f0a02c'], [.66, '#2f8ad0'], [.84, '#d23a6a']]) {
      c.fillStyle = 'rgba(30,10,24,.92)'; c.fillRect(x * w, h * .78, w * .15, h * .22)
      c.fillStyle = '#ffd98a'; c.fillRect(x * w + 8, h * .80, w * .15 - 16, h * .09)
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff4e0' : s; c.beginPath(); c.moveTo((x - .008 + i * .0278) * w, h * .79); c.lineTo((x + i * .0278 + .004) * w, h * .70); c.lineTo((x + (i + 1) * .0278 - .002) * w, h * .70); c.lineTo((x - .008 + (i + 1) * .0278) * w, h * .79); c.fill() }
    }
    for (const [x0, y0, x1, y1, n] of [[0, .10, .47, .47, 6], [1, .10, .53, .47, 6]]) for (let i = 0; i < n; i++) {
      const t = (i + .4) / n, x = (x0 + (x1 - x0) * t) * w, y = (y0 + (y1 - y0) * t + .06 * Math.sin(t * 3.14)) * h
      lantern(c, x, y, 17 - i * 1.4, '#d8261e', 1, '')
    }
  }
  return backs[kind] = el
}
// One still or moving picture. look: {numbers, blur, kind, holds, title, big, cat, ...}
export function paintScreen(c, look, time) {
  const { w, h } = size
  c.drawImage(backdrop(look.kind ?? 'rest'), 0, 0)
  look.scene?.(c, time)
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

// The painted board under the nails, 1024 for the 420 mm of the field.
export const board = () => canvas(1024, 1024, (c, s) => {
  const m = s / 420, X = v => (v + 210) * m, Y = v => (210 - v) * m
  const g = c.createLinearGradient(0, 0, 0, s)
  for (const [t, a] of [[0, '#120a3a'], [.34, '#3a1260'], [.62, '#8a1c4a'], [.82, '#c83a2a'], [1, '#7a1220']]) g.addColorStop(t, a)
  c.fillStyle = g; c.fillRect(0, 0, s, s)
  // foil: rays of thin lines that catch the light
  c.save(); c.translate(X(0), Y(20)); for (let i = 0; i < 180; i++) { c.rotate(Math.PI / 90); c.fillStyle = i % 2 ? 'rgba(255,210,140,.055)' : 'rgba(120,40,160,.06)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-10, -800); c.lineTo(10, -800); c.fill() } c.restore()
  for (const [x, y, r, u, n, k] of [[-128, 96, 150, 32, 34, 1], [138, 120, 190, 14, 38, 2], [44, 176, 110, 44, 28, 3], [-60, 172, 96, 350, 26, 4], [150, -8, 130, 40, 30, 5], [-150, -8, 100, 8, 26, 6], [178, 60, 70, 330, 20, 7]]) firework(c, X(x), Y(y), r, u, n, 1, k, .85)
  // a string of lanterns on both flanks
  for (const k of [-1, 1]) {
    c.strokeStyle = '#2a0c10'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(k * 204), Y(66)); c.quadraticCurveTo(X(k * 150), Y(-18), X(k * 98), Y(-52)); c.stroke()
    for (const [x, y, r] of [[186, 38, 34], [160, 2, 38], [132, -28, 32]]) lantern(c, X(k * x), Y(y), r)
  }
  // waves of the river with goldfish at the foot
  for (let j = 0; j < 9; j++) for (let i = -1; i < 13; i++) {
    const r = 58, x = i * r * 1.55 + (j % 2 ? r * .78 : 0), y = Y(-104) + j * 40
    for (const [q, a] of [[1, '#f6e2b0'], [.88, j % 2 ? '#16418a' : '#1c56a8'], [.62, '#f6e2b0'], [.52, '#2a78c8'], [.28, '#f6e2b0'], [.19, '#16418a']]) { c.fillStyle = a; c.beginPath(); c.arc(x, y + 34, r * q, Math.PI, 0); c.fill() }
  }
  for (const [x, y, k, t] of [[-92, -150, 1.5, -.3], [96, -146, 1.6, .3], [-40, -196, 1.2, .1], [52, -198, 1.1, -.2], [-150, -98, 1.3, .5], [152, -96, 1.3, -.5]]) goldfish(c, X(x), Y(y), k, t, .3, '#f0392b', x < 0 ? -1 : 1)
  // gold clouds round the middle piece
  c.strokeStyle = '#ffd98a'; c.lineWidth = 5
  for (const k of [-1, 1]) for (const [x, y, r] of [[106, 92, 15], [118, 84, 18], [104, -40, 14], [120, -50, 17]]) { c.fillStyle = '#e8a83a'; c.beginPath(); c.arc(X(k * x), Y(y), r * m, 0, 7); c.fill(); c.beginPath(); c.arc(X(k * x), Y(y), r * m * .55, 0, 5); c.stroke() }
  const edge = c.createRadialGradient(s / 2, s / 2, s * .40, s / 2, s / 2, s * .5)
  edge.addColorStop(0, 'rgba(10,0,20,0)'); edge.addColorStop(1, 'rgba(10,0,20,.55)')
  c.fillStyle = edge; c.fillRect(0, 0, s, s)
}, true)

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
