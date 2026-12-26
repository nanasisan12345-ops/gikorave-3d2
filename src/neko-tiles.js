// The twelve pictures of ネコジャラ, engraved in colour. One clear sheet for the tiles on the table and
// for those of the own hand on the page. Every picture has a shape and a colour of its own.
import { canvas } from './art.js'
import { motifs } from './nekojara.js'

export const across = 4, down = 3
const W = 200, H = 264, tau = Math.PI * 2, dark = '#2b2730'
export const tones = ['#2b2a33', '#1f6cc0', '#d9527e', '#c98a12', '#c22c2a', '#0f7f74', '#5b48b5', '#e2701a', '#3b6a94', '#4b8a35', '#cf4a63', '#2b2730']

const head = (c, s, ear = .34, round = 0) => {
  // A flat wide head as it is typed: two ears, soft cheeks.
  c.beginPath()
  c.moveTo(-.86 * s, .10 * s)
  c.quadraticCurveTo(-.90 * s, -.26 * s, -.74 * s, -.44 * s)
  if (round) { c.quadraticCurveTo(-.72 * s, -(.44 + ear) * s, -.52 * s, -(.44 + ear) * s); c.quadraticCurveTo(-.34 * s, -(.42 + ear) * s, -.26 * s, -.56 * s) }
  else { c.lineTo(-.66 * s, -(.50 + ear) * s); c.lineTo(-.26 * s, -.57 * s) }
  c.quadraticCurveTo(0, -.61 * s, .26 * s, -.56 * s)
  if (round) { c.quadraticCurveTo(.34 * s, -(.42 + ear) * s, .52 * s, -(.44 + ear) * s); c.quadraticCurveTo(.72 * s, -(.44 + ear) * s, .74 * s, -.44 * s) }
  else { c.lineTo(.66 * s, -(.50 + ear) * s); c.lineTo(.74 * s, -.44 * s) }
  c.quadraticCurveTo(.90 * s, -.26 * s, .86 * s, .10 * s)
  c.quadraticCurveTo(.80 * s, .56 * s, 0, .57 * s)
  c.quadraticCurveTo(-.80 * s, .56 * s, -.86 * s, .10 * s)
  c.closePath()
}
const face = (c, tone, ear, round, inside) => {
  c.save()
  c.translate(0, 14)
  c.lineWidth = 9
  c.fillStyle = '#fffefa'; c.strokeStyle = tone
  head(c, 84, ear, round); c.fill(); c.stroke()
  c.fillStyle = c.strokeStyle = tone; c.lineWidth = 8
  inside()
  c.restore()
}
const line = (c, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke() }
const dot = (c, x, y, a, b = a) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, tau); c.fill() }
const starShape = (c, r, q, n = 5) => { c.beginPath(); for (let i = 0; i < 2 * n; i++) { const k = i % 2 ? r * q : r; c.lineTo(Math.sin(i * Math.PI / n) * k, -Math.cos(i * Math.PI / n) * k) } c.closePath() }

const draw = [
  c => { // a black cat sitting, its tail round the feet
    c.fillStyle = tones[0]
    c.beginPath(); c.moveTo(-34, 92); c.quadraticCurveTo(-56, 40, -30, -4); c.lineTo(30, -4); c.quadraticCurveTo(58, 40, 36, 92); c.closePath(); c.fill()
    c.save(); c.translate(0, -44); head(c, 56, .36); c.fill(); c.restore()
    c.strokeStyle = tones[0]; c.lineWidth = 17; c.beginPath(); c.moveTo(30, 84); c.bezierCurveTo(86, 92, 88, 40, 66, 22); c.stroke()
    c.fillStyle = '#ffc93a'; dot(c, -21, -48, 10, 12); dot(c, 21, -48, 10, 12)
    c.fillStyle = tones[0]; dot(c, -21, -48, 3.2, 10); dot(c, 21, -48, 3.2, 10)
    c.fillStyle = '#f58ba5'; dot(c, 0, -31, 5, 3.6)
    c.strokeStyle = '#d8343c'; c.lineWidth = 9; c.beginPath(); c.arc(0, -40, 40, .72, Math.PI - .72); c.stroke()
    c.fillStyle = '#ffc93a'; dot(c, 0, 4, 9)
  },
  c => {
    c.save(); c.rotate(-.5)
    c.fillStyle = tones[1]
    c.beginPath(); c.moveTo(-82, 0); c.quadraticCurveTo(-30, -58, 42, -8); c.lineTo(82, -42); c.quadraticCurveTo(70, 0, 82, 42); c.lineTo(42, 8); c.quadraticCurveTo(-30, 58, -82, 0); c.fill()
    c.beginPath(); c.moveTo(-26, -32); c.quadraticCurveTo(-4, -62, 24, -44); c.lineTo(12, -22); c.fill()
    c.strokeStyle = '#d7ecff'; c.lineWidth = 6
    for (const x of [-26, -4, 18]) { c.beginPath(); c.arc(x - 22, 0, 26, -.72, .72); c.stroke() }
    c.fillStyle = '#fff'; dot(c, -56, -7, 9); c.fillStyle = dark; dot(c, -57, -7, 4.6)
    c.restore()
  },
  c => {
    c.fillStyle = tones[2]
    c.beginPath(); c.moveTo(0, -4); c.bezierCurveTo(38, -6, 66, 34, 54, 62); c.bezierCurveTo(44, 86, 20, 66, 0, 68); c.bezierCurveTo(-20, 66, -44, 86, -54, 62); c.bezierCurveTo(-66, 34, -38, -6, 0, -4); c.fill()
    for (const [x, y, r] of [[-62, -12, -.4], [-24, -50, -.12], [24, -50, .12], [62, -12, .4]]) { c.save(); c.translate(x, y); c.rotate(r); dot(c, 0, 0, 18, 25); c.restore() }
    c.fillStyle = '#ffd3df'; c.save(); c.translate(-14, 22); c.rotate(-.5); dot(c, 0, 0, 15, 8); c.restore()
  },
  c => {
    c.strokeStyle = '#c3302f'; c.lineWidth = 13; c.beginPath(); c.moveTo(-58, -70); c.quadraticCurveTo(0, -42, 58, -70); c.stroke()
    const g = c.createRadialGradient(-24, -12, 6, 0, 18, 74); g.addColorStop(0, '#ffe48a'); g.addColorStop(.55, '#e9ab25'); g.addColorStop(1, '#b87508')
    c.fillStyle = g; dot(c, 0, 20, 64); c.strokeStyle = '#8a5606'; c.lineWidth = 6; c.beginPath(); c.arc(0, 20, 64, 0, tau); c.stroke()
    c.lineWidth = 5; c.beginPath(); c.ellipse(0, 14, 63, 14, 0, 0, Math.PI); c.stroke(); c.beginPath(); c.ellipse(0, 2, 60, 14, 0, 0, Math.PI); c.stroke()
    c.fillStyle = '#4b2d06'; dot(c, 0, 46, 11); c.strokeStyle = '#4b2d06'; c.lineWidth = 9; line(c, [0, 50], [0, 80])
    c.fillStyle = '#e9ab25'; c.strokeStyle = '#8a5606'; c.lineWidth = 6; c.beginPath(); c.arc(0, -50, 13, 0, tau); c.fill(); c.stroke()
  },
  c => {
    c.fillStyle = tones[4]; dot(c, -6, -8, 66)
    c.save(); c.beginPath(); c.arc(-6, -8, 66, 0, tau); c.clip(); c.strokeStyle = '#ffb3a3'; c.lineWidth = 6
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-86 + i * 5, -72, 62 + i * 19, 0, tau); c.stroke() }
    c.strokeStyle = '#8c1414'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(74, -52 - i * 4, 44 + i * 17, 0, tau); c.stroke() }
    c.restore()
    c.strokeStyle = tones[4]; c.lineWidth = 9; c.beginPath(); c.moveTo(22, 50); c.bezierCurveTo(74, 62, 30, 92, -8, 80); c.bezierCurveTo(-44, 70, -70, 92, -78, 76); c.stroke()
  },
  c => {
    c.lineJoin = 'round'
    c.fillStyle = c.strokeStyle = tones[5]; c.lineWidth = 16; starShape(c, 76, .47); c.fill(); c.stroke()
    c.fillStyle = '#6fd3c4'; starShape(c, 40, .47); c.fill()
  },
  c => {
    c.fillStyle = tones[6]; c.beginPath(); c.arc(-4, 4, 78, .62, 5.0); c.arc(26, -16, 58, 4.72, .95, true); c.closePath(); c.fill()
    c.strokeStyle = '#cfc6ff'; c.lineWidth = 6; c.beginPath(); c.arc(-30, 2, 12, .3, 2.4); c.stroke()
    c.fillStyle = '#f0b42c'; for (const [x, y, r] of [[44, -36, 20], [58, 26, 12]]) { c.save(); c.translate(x, y); starShape(c, r, .46); c.fill(); c.restore() }
  },
  c => {
    c.strokeStyle = '#3d8a3f'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-6, 66, 4, 98); c.stroke()
    c.fillStyle = '#3d8a3f'; for (const s of [-1, 1]) { c.save(); c.translate(s * 26, 74 - s * 6); c.rotate(s * -.5); dot(c, 0, 0, 25, 10); c.restore() }
    c.fillStyle = tones[7]; for (let i = 0; i < 8; i++) { c.save(); c.translate(0, -26); c.rotate(i * tau / 8); dot(c, 0, -42, 17, 27); c.restore() }
    c.strokeStyle = '#ffd9ac'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.save(); c.translate(0, -26); c.rotate(i * tau / 8); line(c, [0, -30], [0, -52]); c.restore() }
    c.fillStyle = '#ffd13b'; dot(c, 0, -26, 23); c.fillStyle = '#7a4312'; dot(c, -8, -30, 3.4, 5); dot(c, 8, -30, 3.4, 5)
    c.strokeStyle = '#7a4312'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -25, 8, .5, Math.PI - .5); c.stroke()
  },
  c => face(c, tones[8], .34, 0, () => { // ギコ: small round eyes, an open mouth
    c.lineWidth = 6.5; for (const x of [-38, 38]) { c.beginPath(); c.arc(x, -10, 8.5, 0, tau); c.stroke() }
    c.fillStyle = '#e8606a'; c.beginPath(); c.moveTo(-15, -2); c.lineTo(15, -2); c.lineTo(23, 31); c.lineTo(-23, 31); c.closePath(); c.fill(); c.lineWidth = 7; c.stroke()
  }),
  c => face(c, tones[9], .30, 1, () => { // モナー: slanted eyes, a mouth like ∀
    c.lineWidth = 8; line(c, [-24, -20], [-46, -7]); c.lineWidth = 9; line(c, [30, -22], [46, -4])
    c.lineWidth = 7; c.fillStyle = '#ffe3dc'; c.beginPath(); c.moveTo(-21, 0); c.lineTo(21, 0); c.lineTo(0, 34); c.closePath(); c.fill(); c.stroke(); line(c, [-12, 12], [12, 12])
  }),
  c => face(c, tones[10], .34, 0, () => { // しぃ: blushing
    c.fillStyle = '#ffb0c0'; dot(c, -54, 13, 14, 9); dot(c, 54, 13, 14, 9)
    c.strokeStyle = tones[10]; c.lineWidth = 6.5; for (const x of [-33, 33]) { c.beginPath(); c.arc(x, -9, 9, 0, tau); c.stroke() }
    c.lineWidth = 7; line(c, [-11, 21], [11, 21])
    c.fillStyle = '#ff7f9c'; for (const s of [-1, 1]) { c.save(); c.translate(48 + s * 14, -60); c.rotate(s * .5); dot(c, 0, 0, 14, 10); c.restore() } c.fillStyle = '#fff3c4'; dot(c, 48, -60, 6)
  }),
  c => { // おにぎり
    c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = tones[11]; c.fillStyle = '#fffefa'
    c.beginPath(); c.moveTo(-18, -72); c.quadraticCurveTo(0, -92, 18, -72); c.lineTo(80, 42); c.quadraticCurveTo(90, 74, 58, 76); c.lineTo(-58, 76); c.quadraticCurveTo(-90, 74, -80, 42); c.closePath(); c.fill(); c.stroke()
    c.fillStyle = '#20352a'; c.beginPath(); c.roundRect(-30, 38, 60, 38, 5); c.fill()
    c.lineWidth = 7; line(c, [-16, -20], [-34, -9]); line(c, [16, -20], [34, -9])
    c.beginPath(); c.moveTo(-15, 2); c.lineTo(15, 2); c.lineTo(0, 24); c.closePath(); c.fillStyle = '#ffd9d2'; c.fill(); c.lineWidth = 6; c.stroke()
  },
]
let kept
export function sheet() {
  if (kept) return kept
  const map = canvas(W * across, H * down, c => {
    c.clearRect(0, 0, W * across, H * down)
    motifs.forEach((_, k) => {
      c.save()
      c.translate((k % across + .5) * W, (Math.floor(k / across) + .5) * H)
      c.lineCap = c.lineJoin = 'round'
      c.scale(1.06, 1.06)
      draw[k](c)
      c.restore()
    })
  })
  map.anisotropy = 8
  return kept = { map, get url() { return this.image ??= map.image.toDataURL('image/webp', .92) } }
}
export const place = k => `${k % across / (across - 1) * 100}% ${Math.floor(k / across) / (down - 1) * 100}%`
