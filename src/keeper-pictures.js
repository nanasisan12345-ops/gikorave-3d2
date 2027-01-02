// What is drawn on the desk screens of the keeper's room, on its stickers, notes, posters and toy boxes.
// All of it is made for this town; nothing is copied from a film or a shop.
import { T } from './art.js'

const { PI, sin, cos } = Math, tau = 2 * PI
const sheet = (w, h, cols, rows, draw) => {
  const c = document.createElement('canvas')
  c.width = w * cols
  c.height = h * rows
  const g = c.getContext('2d')
  draw.forEach((f, i) => { g.save(); g.translate(i % cols * w, Math.floor(i / cols) * h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g, w, h); g.restore() })
  const t = new T.CanvasTexture(c)
  t.anisotropy = 8
  return t
}
const text = (g, s, x, y, size, color, weight = 700, align = 'center') => { g.font = `${weight} ${size}px "Yu Gothic UI","Hiragino Sans",sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y) }
const disc = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, tau); g.fill() }
const fill = (g, color, x, y, w, h, r = 0) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }
function kitten(g, x, y, r, color = '#f6f2ea', ink = '#2b2b33') {
  g.fillStyle = color
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * r * .25, y - r * .7); g.lineTo(x + s * r * .78, y - r * 1.25); g.lineTo(x + s * r * .95, y - r * .3); g.fill() }
  g.beginPath(); g.ellipse(x, y, r * 1.08, r * .92, 0, 0, tau); g.fill()
  for (const s of [-1, 1]) { disc(g, x + s * r * .40, y - r * .02, r * .09, ink); disc(g, x + s * r * .68, y + r * .24, r * .12, '#f3a9a6') }
  g.strokeStyle = ink; g.lineWidth = r * .06; g.lineCap = 'round'
  g.beginPath(); g.arc(x - r * .11, y + r * .22, r * .11, 0, PI); g.arc(x + r * .11, y + r * .22, r * .11, PI, 0, true); g.stroke()
}
const stars = (g, w, h, n, seed = 1) => { for (let i = 0; i < n; i++) { const a = Math.abs(sin(i * 91.7 + seed) * 43758.5) % 1, b = Math.abs(sin(i * 37.3 + seed * 2) * 9631.3) % 1; disc(g, a * w, b * h, .6 + 1.6 * (Math.abs(sin(i * 5.1)) ** 4), 'rgba(255,255,255,.8)') } }
const planet = (g, x, y, r, a, b) => { const q = g.createLinearGradient(x - r, y - r, x + r, y + r); q.addColorStop(0, a); q.addColorStop(1, b); disc(g, x, y, r, q); g.strokeStyle = '#ffe3b0'; g.lineWidth = r * .13; g.beginPath(); g.ellipse(x, y, r * 1.6, r * .38, -.35, PI * .93, PI * 2.07, true); g.stroke() }
const ship = (g, x, y, k, turn = .6) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); g.fillStyle = '#e8ecf2'; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(20, -18, 14, 26); g.lineTo(-14, 26); g.quadraticCurveTo(-20, -18, 0, -46); g.fill(); g.fillStyle = '#d2543c'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 13, 6); g.lineTo(s * 30, 34); g.lineTo(s * 12, 27); g.fill() } disc(g, 0, -10, 7, '#4f86b8'); g.fillStyle = '#ffb24a'; g.beginPath(); g.moveTo(-8, 28); g.lineTo(0, 54); g.lineTo(8, 28); g.fill(); g.restore() }

// ---- The four screens on the desk: how the keeper's computer will look, without anybody's name on it.
const frame = (g, w, h, title) => { fill(g, '#0b1522', 0, 0, w, h); fill(g, '#14283a', 0, 0, w, 26); text(g, title, 14, 14, 14, '#a8d8e4', 600, 'left'); [['#e0745e', 18], ['#e2b45a', 36], ['#6fc08a', 54]].forEach(([c, x]) => disc(g, w - x, 13, 5, c)) }
const desk = () => sheet(512, 300, 2, 2, [
  (g, w, h) => {
    frame(g, w, h, '街の地図')
    fill(g, '#0f2f45', 14, 38, 330, 248, 6)
    g.fillStyle = '#2b4a46'; g.beginPath(); g.moveTo(14, 60); g.bezierCurveTo(120, 50, 200, 70, 236, 120); g.bezierCurveTo(262, 170, 230, 220, 210, 286); g.lineTo(14, 286); g.fill()
    g.strokeStyle = '#6d8f8c'; g.lineWidth = 5
    for (const [a, b, c, d] of [[20, 120, 220, 128], [24, 220, 214, 226], [84, 64, 80, 284], [162, 66, 158, 284]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() }
    for (let i = 0; i < 34; i++) fill(g, ['#47716c', '#54807a', '#6b8f74'][i % 3], 24 + i % 9 * 21, 74 + Math.floor(i / 9) * 52 + i % 2 * 8, 14, 17, 2)
    disc(g, 292, 86, 9, '#4d7468'); disc(g, 292, 86, 3, '#ffe9a8')
    for (const [x, y] of [[90, 124], [128, 128], [150, 226], [206, 160], [60, 220]]) { disc(g, x, y, 8, 'rgba(255,164,92,.3)'); disc(g, x, y, 4, '#ffb066') }
    for (let i = 0; i < 9; i++) { fill(g, i % 2 ? '#10202f' : '#15293b', 356, 38 + i * 27.6, 142, 25, 4); disc(g, 370, 50 + i * 27.6, 5, ['#63c9d4', '#ffab63', '#e878a6'][i % 3]); fill(g, '#4a6478', 384, 46 + i * 27.6, 50 + (i * 37) % 46, 7, 3) }
  },
  (g, w, h) => {
    frame(g, w, h, 'きょうの街')
    fill(g, '#0f1f2e', 14, 38, 484, 150, 6)
    g.strokeStyle = '#1d3a4e'; g.lineWidth = 1
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(14, 38 + i * 30); g.lineTo(498, 38 + i * 30); g.stroke() }
    for (const [c, k, o] of [['#63c9d4', 1, 0], ['#ffab63', .7, 2], ['#e878a6', .5, 4]]) { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 48; i++) g.lineTo(20 + i * 9.8, 172 - k * (54 + 42 * sin(i * .17 + o) + 14 * sin(i * .61 + o * 2))); g.stroke() }
    for (let i = 0; i < 24; i++) { const t = 18 + 54 * Math.abs(sin(i * .31 + .4)); fill(g, i === 20 ? '#ffab63' : '#3f8796', 22 + i * 20, 286 - t, 13, t, 2) }
  },
  (g, w, h) => {
    frame(g, w, h, 'メモ')
    for (let i = 0; i < 12; i++) fill(g, i % 4 ? '#3c566a' : '#6fb9c6', 24 + (i % 4 ? 18 : 0), 46 + i * 20, 130 + (i * 71) % 260, 8, 3)
  },
  (g, w, h) => { fill(g, '#08101c', 0, 0, w, h); stars(g, w, h, 90); planet(g, w * .34, h * .52, 58, '#7fd3e0', '#3a5f9c'); text(g, 'GIKO SEASIDE', w * .70, h * .42, 24, '#ffd9ad', 700); text(g, 'KEEPER', w * .70, h * .58, 34, '#8fe3ea', 800) },
])

// ---- Sixteen stickers and prints.
const round = (g, w, color) => { disc(g, w / 2, w / 2, w * .47, '#f4f1ea'); disc(g, w / 2, w / 2, w * .43, color) }
const pictures = [
  (g, w) => { round(g, w, '#1d3f63'); stars(g, w, w * .5, 12); kitten(g, w / 2, w * .58, w * .20) },
  (g, w) => { round(g, w, '#2b2350'); planet(g, w / 2, w / 2, w * .20, '#ffb36b', '#c4508a') },
  (g, w) => { round(g, w, '#e2703f'); ship(g, w * .48, w * .50, 1.5) },
  (g, w) => { g.translate(w / 2, w / 2); g.fillStyle = '#f4f1ea'; const star = r => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? r * .48 : r; g.lineTo(q * cos(a), q * sin(a)) } g.closePath(); g.fill() }; star(w * .48); g.fillStyle = '#f0b93c'; star(w * .40) },
  (g, w) => { round(g, w, '#1b6b73'); g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(w * .43, w * .76); g.lineTo(w * .46, w * .36); g.lineTo(w * .54, w * .36); g.lineTo(w * .57, w * .76); g.fill(); fill(g, '#d2543c', w * .44, w * .27, w * .12, w * .09); g.fillStyle = 'rgba(255,232,160,.8)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * .5, w * .31); g.lineTo(w * (.5 + s * .36), w * .22); g.lineTo(w * (.5 + s * .36), w * .42); g.fill() } },
  (g, w) => { fill(g, '#efe6cf', 10, 10, w - 20, w - 20, 4); text(g, 'おふろの', w / 2, w * .25, 34, '#3b4a63'); text(g, 'おゆを とめる', w / 2, w * .42, 30, '#3b4a63'); text(g, '花火 20:00', w / 2, w * .64, 36, '#b0482f'); kitten(g, w * .78, w * .84, 20, '#3b4a63', '#efe6cf') },
  (g, w) => { fill(g, '#1a2233', 6, 6, w - 12, w - 12, 8); fill(g, '#e6b63a', 16, 16, w - 32, 58, 4); for (let i = -1; i < 9; i++) { g.save(); g.beginPath(); g.rect(16, 16, w - 32, 58); g.clip(); g.fillStyle = '#1a2233'; g.beginPath(); g.moveTo(i * 36, 76); g.lineTo(i * 36 + 32, 14); g.lineTo(i * 36 + 50, 14); g.lineTo(i * 36 + 18, 76); g.fill(); g.restore() } text(g, 'さわるな', w / 2, w * .48, 46, '#f2efe6'); text(g, '（ねこは よい）', w / 2, w * .68, 27, '#e6b63a'); text(g, 'No. 774', w / 2, w * .86, 24, '#8aa0b6') },
  (g, w) => { round(g, w, '#f0c8ce'); g.fillStyle = '#c94a5e'; g.beginPath(); g.moveTo(w / 2, w * .74); g.bezierCurveTo(w * .14, w * .48, w * .26, w * .22, w / 2, w * .38); g.bezierCurveTo(w * .74, w * .22, w * .86, w * .48, w / 2, w * .74); g.fill() },
  (g, w) => { const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#15203f'); q.addColorStop(.55, '#a4496a'); q.addColorStop(1, '#f0a35c'); fill(g, '#efe7d6', 0, 0, w, w); fill(g, q, 12, 12, w - 24, w - 24); stars(g, w, w * .4, 26); planet(g, w * .68, w * .27, 26, '#ffd88a', '#d86a5a'); g.fillStyle = '#131a2c'; g.beginPath(); g.moveTo(12, w - 12); g.lineTo(12, w * .76); g.quadraticCurveTo(w * .4, w * .62, w - 12, w * .8); g.lineTo(w - 12, w - 12); g.fill(); ship(g, w * .34, w * .48, 1.1); text(g, '月まで 徒歩', w / 2, w * .88, 26, '#ffe6c2') },
  (g, w) => { const q = g.createRadialGradient(w / 2, w * .4, 10, w / 2, w * .5, w * .7); q.addColorStop(0, '#ffcf87'); q.addColorStop(.35, '#d0565f'); q.addColorStop(1, '#14203f'); fill(g, q, 0, 0, w, w); disc(g, w / 2, w * .40, 46, '#fff0cf'); g.fillStyle = '#0f1830'; fill(g, '#0f1830', 0, w * .62, w, w * .38); for (let i = 0; i < 9; i++) fill(g, 'rgba(255,214,160,.5)', w / 2 - 44 + i * 3, w * .64 + i * 7, 88 - i * 6, 2); kitten(g, w / 2, w * .58, 26, '#0f1830', '#ffcf87'); text(g, '海のむこう', w / 2, w * .80, 36, '#ffe3bd', 800); text(g, '星空シネマ 近日上映', w / 2, w * .92, 17, '#e79b7d') },
  (g, w) => { round(g, w, '#234d3c'); for (let i = 0; i < 4; i++) { g.save(); g.translate(w / 2, w / 2); g.rotate(i * PI / 2); g.fillStyle = '#9fd38a'; g.beginPath(); g.ellipse(0, -w * .15, w * .10, w * .15, 0, 0, tau); g.fill(); g.restore() } },
  (g, w) => { fill(g, '#dfe7ea', 10, 10, w - 20, w - 20, 4); for (let i = 0; i < 6; i++) fill(g, '#8fa3b0', 28, 44 + i * 30, 120 + (i * 53) % 70, 7, 3); ship(g, w * .74, w * .74, .8) },
  (g, w) => { fill(g, '#26457c', 0, 0, w, w); stars(g, w, w, 30); ship(g, w / 2, w * .46, 2.2, .5); text(g, 'SPACE LINER', w / 2, w * .88, 30, '#ffd66e', 800) },
  (g, w) => { fill(g, '#b58d5d', 0, 0, w, w); g.strokeStyle = '#8b6842'; g.lineWidth = 5; g.strokeRect(20, 20, w - 40, w - 40); kitten(g, w / 2, w * .44, 40, '#5f4428', '#b58d5d'); text(g, 'ねこの おもちゃ', w / 2, w * .80, 27, '#4b3520') },
  (g, w) => { fill(g, '#e9dcc0', 0, 0, w, w); disc(g, w / 2, w * .42, 66, '#e0744a'); kitten(g, w / 2, w * .45, 40); text(g, 'もちねこ', w / 2, w * .84, 42, '#8a3c24', 800) },
  (g, w) => { fill(g, '#a93030', 0, 0, w, w); g.fillStyle = '#f2c14a'; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * PI / 12, r = i % 2 ? 70 : 108; g.lineTo(w / 2 + r * cos(a), w * .44 + r * sin(a)) } g.fill(); kitten(g, w / 2, w * .46, 38); text(g, 'ヒーローにゃん', w / 2, w * .88, 30, '#ffe7a8', 800) },
]
export const deskScreens = desk
export const stickers = () => sheet(256, 256, 4, 4, pictures)
