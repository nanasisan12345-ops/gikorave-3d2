// The printed sides of both packs on one sheet each: 8 across, 7 down, the back in the last place.
// 大貧民 uses the pack of the hall (blackjack-table.js), the other pack is drawn here.
import { T, canvas } from './art.js'
import { paintCard } from './blackjack-table.js'
import { colorOf, pack as unoPack, valueOf } from './uno.js'
import { pack } from './daihinmin.js'

export const across = 8, down = 7, back = 55
const W = 256, H = 360
// On a large screen the cards are shown larger, so they are printed finer there.
const scale = () => globalThis.innerWidth >= 600 && innerHeight > 500 && Math.max(innerWidth, innerHeight) >= 1000 ? 1 : .64
export const inks = ['#d5303a', '#eeb01c', '#279552', '#2768c4']
export const cellOf = (t, c) => t ? unoCell(c) : c % pack
function unoCell(c) {
  const color = colorOf(c)
  return color < 0 ? 39 + valueOf(c) : color * 13 + valueOf(c)
}
const dark = '#23222c'
const cat = (c, x, y, s) => {
  c.beginPath()
  c.moveTo(x - .50 * s, y - .08 * s)
  c.lineTo(x - .50 * s, y - .60 * s); c.lineTo(x - .22 * s, y - .42 * s)
  c.quadraticCurveTo(x, y - .47 * s, x + .22 * s, y - .42 * s)
  c.lineTo(x + .50 * s, y - .60 * s); c.lineTo(x + .50 * s, y - .08 * s)
  c.quadraticCurveTo(x + .52 * s, y + .44 * s, x, y + .45 * s)
  c.quadraticCurveTo(x - .52 * s, y + .44 * s, x - .50 * s, y - .08 * s)
  c.closePath()
}
// A shape for each colour, for eyes that do not tell them apart.
function mark(c, color, x, y, r) {
  c.beginPath()
  if (color === 0) c.arc(x, y, r, 0, 7)
  else if (color === 1) for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .52 : r * 1.2; c.lineTo(x + q * Math.sin(i * Math.PI / 5), y - q * Math.cos(i * Math.PI / 5)) }
  else if (color === 2) { c.moveTo(x, y - r * 1.05); c.lineTo(x + r * 1.1, y + r * .85); c.lineTo(x - r * 1.1, y + r * .85) }
  else c.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8)
  c.closePath()
  c.fill()
}
function sign(c, value, x, y, s, ink) {
  c.save()
  c.translate(x, y)
  c.fillStyle = c.strokeStyle = ink
  c.lineCap = c.lineJoin = 'round'
  if (value < 10) {
    c.font = `900 ${s}px "Arial Black",Arial,sans-serif`
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText(value, 0, s * .05)
    if (value === 6 || value === 9) c.fillRect(-s * .26, s * .43, s * .52, s * .07)
  } else if (value === 10) {
    c.lineWidth = s * .15
    c.beginPath(); c.arc(0, 0, s * .37, 0, 7); c.stroke()
    c.beginPath(); c.moveTo(-s * .25, s * .25); c.lineTo(s * .25, -s * .25); c.stroke()
  } else if (value === 11) {
    c.lineWidth = s * .13
    for (const turn of [0, Math.PI]) {
      c.save(); c.rotate(turn)
      c.beginPath(); c.arc(0, 0, s * .33, -2.75, -.55); c.stroke()
      c.beginPath(); c.moveTo(s * .47, -s * .30); c.lineTo(s * .33, s * .04); c.lineTo(s * .12, -s * .24); c.closePath(); c.fill()
      c.restore()
    }
  } else {
    c.font = `900 ${s * .82}px "Arial Black",Arial,sans-serif`
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText(value === 12 ? '+2' : '+4', 0, s * .04)
  }
  c.restore()
}
function paper(c) {
  c.fillStyle = '#fffdf6'
  c.beginPath(); c.roundRect(1, 1, W - 2, H - 2, 24); c.fill()
  c.strokeStyle = '#cfc3b0'; c.lineWidth = 2; c.stroke()
}
function wheel(c, x, y, r) {
  inks.forEach((ink, i) => { c.fillStyle = ink; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, i * Math.PI / 2 + Math.PI, i * Math.PI / 2 + Math.PI * 1.5); c.fill() })
}
function unoFace(c, cell) {
  paper(c)
  const color = cell < 52 ? Math.floor(cell / 13) : -1, value = color < 0 ? cell - 39 : cell % 13, ink = color < 0 ? dark : inks[color]
  const g = c.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, ink); g.addColorStop(1, ink)
  c.fillStyle = g
  c.beginPath(); c.roundRect(15, 15, W - 30, H - 30, 15); c.fill()
  c.save(); c.clip()
  // Fine rays from the middle, as engraved.
  c.strokeStyle = '#ffffff1f'; c.lineWidth = 5
  for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + 260 * Math.cos(i * Math.PI / 12), H / 2 + 260 * Math.sin(i * Math.PI / 12)); c.stroke() }
  c.restore()
  c.save()
  c.shadowColor = '#0006'; c.shadowBlur = 12; c.shadowOffsetY = 5
  c.fillStyle = '#fffaf0'
  cat(c, W / 2, H / 2 + 16, 212); c.fill()
  c.restore()
  if (color < 0) {
    c.save(); cat(c, W / 2, H / 2 + 12, 162); c.clip(); wheel(c, W / 2, H / 2 + 4, 130); c.restore()
    if (value === 14) { c.save(); c.shadowColor = '#000a'; c.shadowBlur = 10; sign(c, 14, W / 2, H / 2 + 14, 150, '#fff'); c.restore() }
    else { c.fillStyle = '#fffaf0'; for (const [x, y, a, b] of [[0, 34, 25, 20], [-31, 10, 9, 13], [-11, -9, 10, 14], [11, -9, 10, 14], [31, 10, 9, 13]]) { c.beginPath(); c.ellipse(W / 2 + x, H / 2 + y, a, b, 0, 0, 7); c.fill() } }
  } else {
    sign(c, value, W / 2, H / 2 + 20, 168, ink)
  }
  for (const turn of [0, Math.PI]) {
    c.save(); c.translate(W / 2, H / 2); c.rotate(turn); c.translate(-W / 2, -H / 2)
    if (color < 0) { wheel(c, 50, 52, 28); if (value === 14) sign(c, 14, 54, 106, 60, '#fff') }
    else { sign(c, value, 55, 58, 80, '#fffaf0'); c.fillStyle = '#fffaf0'; mark(c, color, 48, 116, 13) }
    c.restore()
  }
}
function unoBack(c) {
  paper(c)
  c.fillStyle = dark
  c.beginPath(); c.roundRect(15, 15, W - 30, H - 30, 15); c.fill()
  c.save(); c.clip()
  c.lineWidth = 9
  for (let i = 0; i < 4; i++) { c.strokeStyle = inks[i]; for (const s of [-1, 1]) { c.beginPath(); c.arc(W / 2, H / 2 + s * 206, 96 + i * 17, 0, 7); c.stroke() } }
  c.restore()
  c.fillStyle = '#fffaf0'; cat(c, W / 2, H / 2 + 9, 132); c.fill()
  c.save(); cat(c, W / 2, H / 2 + 9, 114); c.clip(); wheel(c, W / 2, H / 2 + 3, 92); c.restore()
}
function joker(c, plain) {
  paper(c)
  const ink = plain ? '#3a3d52' : '#a01c6a'
  const g = c.createRadialGradient(W / 2, H * .52, 10, W / 2, H * .52, 170)
  g.addColorStop(0, plain ? '#f3f3f6' : '#fff0c4'); g.addColorStop(1, plain ? '#d6d8e2' : '#f7c9dd')
  c.fillStyle = g; c.beginPath(); c.roundRect(56, 62, W - 112, H - 124, 12); c.fill()
  c.strokeStyle = plain ? '#8d90a3' : '#c69a45'; c.lineWidth = 3; c.stroke()
  const x = W / 2, y = H * .55
  // A cap with three bells over a grinning cat.
  const tones = plain ? ['#565a72', '#9fa3b8', '#3a3d52'] : ['#c5203c', '#f0b52f', '#6b2a9c']
  ;[[-60, -78, -30], [0, -112, 0], [60, -78, 30]].forEach(([u, v, m], i) => {
    c.fillStyle = tones[i]; c.beginPath(); c.moveTo(x - 42 + m * .5, y - 26); c.quadraticCurveTo(x + u * .5, y + v - 14, x + u, y + v); c.quadraticCurveTo(x + u * .7 + 14, y - 46, x + 42 + m * .5, y - 26); c.fill()
    c.fillStyle = plain ? '#eceef4' : '#ffd86a'; c.beginPath(); c.arc(x + u, y + v, 9, 0, 7); c.fill(); c.strokeStyle = '#2a2024'; c.lineWidth = 2; c.stroke()
  })
  c.fillStyle = '#fff'; c.strokeStyle = '#2a2024'; c.lineWidth = 4
  cat(c, x, y + 8, 92); c.fill(); c.stroke()
  c.fillStyle = '#2a2024'
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 19, y - 14); c.lineTo(x + s * 26, y); c.lineTo(x + s * 19, y + 14); c.lineTo(x + s * 12, y); c.fill() }
  c.beginPath(); c.moveTo(x - 20, y + 20); c.quadraticCurveTo(x, y + 42, x + 20, y + 20); c.quadraticCurveTo(x, y + 28, x - 20, y + 20); c.fill()
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 40px Georgia,serif'
  for (const turn of [0, Math.PI]) {
    c.save(); c.translate(W / 2, H / 2); c.rotate(turn); c.translate(-W / 2, -H / 2)
    ;[...'JOKER'].forEach((s, i) => c.fillText(s, 34, 42 + i * 38)); c.restore()
  }
}
const sheets = []
export function sheet(t) {
  if (sheets[t]) return sheets[t]
  const k = scale(), w = Math.round(W * k), h = Math.round(H * k)
  const map = canvas(w * across, h * down, c => {
    c.fillStyle = '#fffdf6'
    c.fillRect(0, 0, w * across, h * down)
    for (let i = 0; i <= back; i++) {
      if (i === 54) continue
      c.save()
      c.translate(i % across * w, Math.floor(i / across) * h)
      c.scale(w / W, h / H)
      c.beginPath(); c.rect(0, 0, W, H); c.clip()
      if (t) i === back ? unoBack(c) : unoFace(c, i)
      else if (i === back) paintCard(c, -1, W, H)
      else if (i > 51) joker(c, i === 53)
      else paintCard(c, i % 4 * 13 + ((i >> 2) + 2) % 13, W, H)
      c.restore()
    }
  })
  map.anisotropy = 8
  return sheets[t] = { map, get url() { return this.kept ??= map.image.toDataURL('image/webp', .92) } }
}
// How a card of the hand shows its place on the sheet.
export const place = cell => `${cell % across / (across - 1) * 100}% ${Math.floor(cell / across) / (down - 1) * 100}%`

// One card with rounded corners and a thickness. Lies flat, its face up; z- is the upper edge.
export const size = { w: .108, d: .152, h: .0011 }
export function cardShape() {
  const r = .0085, n = 4, ring = [], { w, d, h } = size
  for (const [sx, sz, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) {
    const t = (a + i / n) * Math.PI / 2
    ring.push([sx * (w / 2 - r) + r * Math.cos(t), sz * (d / 2 - r) + r * Math.sin(t)])
  }
  const at = [], normal = [], uv = [], side = [], index = [], k = ring.length
  const put = (x, y, z, nx, ny, nz, u, v, s) => { at.push(x, y, z); normal.push(nx, ny, nz); uv.push(u, v); side.push(s) }
  for (const [s, y] of [[0, h / 2], [1, -h / 2]]) {
    const start = at.length / 3
    put(0, y, 0, 0, s ? -1 : 1, 0, .5, .5, s)
    for (const [x, z] of ring) put(x, y, z, 0, s ? -1 : 1, 0, (s ? -x : x) / w + .5, z / d + .5, s)
    for (let i = 0; i < k; i++) index.push(start, ...(s ? [start + 1 + i, start + 1 + (i + 1) % k] : [start + 1 + (i + 1) % k, start + 1 + i]))
  }
  const start = at.length / 3
  for (const [x, z] of ring) { const l = Math.hypot(x, z); for (const y of [h / 2, -h / 2]) put(x, y, z, x / l, 0, z / l, .5, .014, 0) }
  for (let i = 0; i < k; i++) { const a = start + i * 2, b = start + (i + 1) % k * 2; index.push(a, b, a + 1, b, b + 1, a + 1) }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('side', new T.Float32BufferAttribute(side, 1))
  const count = at.length / 3
  geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3))
  geo.setAttribute('finish', new T.Float32BufferAttribute(Float32Array.from({ length: count * 3 }, (_, i) => [0, .5, .52][i % 3]), 3))
  geo.setIndex(index)
  return geo
}
