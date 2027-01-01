// Four club players and a mixer on the table of the DJ booth (tools/blender/djgear.py). The bodies
// are models; this puts on them what is printed, what shines, and what stands on their screens.
// Everything is found by assets/dj/gear.json: millimetres from the middle of each device, seen from
// above by the DJ (x right, z towards the DJ), and heights above the table.
import { T, canvas } from './art.js'
import { hold } from './lean.js'
import { beatOf, msOf, songs } from './dj-mix.js'
import { ranges } from './dj-moves.js'
import { keyName, match } from './dj-keys.js'
import gear from '../assets/dj/gear.json' with { type: 'json' }

const { sin, cos, abs, min, max, floor, ceil, round, PI } = Math
export { gear }
export const table = .94, mm = .00115
// The decks in the order of their numbers. As in a club they stand 3 1 | mixer | 2 4.
export const spots = [[-.4365, .020], [.4365, .020], [-.8368, .020], [.8368, .020]], mixerAt = [0, .059]
// The places of the input switches and where their knobs point; the players hang on DIGITAL and LINE.
export const inputs = [['USB A', -1.45], ['USB B', -.98], ['DIGITAL', -.55], ['LINE', 0], ['PHONO', .58], ['RETURN', 1.02], ['BLUETOOTH', 1.45]].map(([n, a]) => [n, .5 + a / 5.2])
const inks = { w: '#e8ebf2', g: '#a2a8b6', k: '#0b0c10', r: '#ff5a44', c: '#6cd6ff' }

// A place on a device as a point of the booth. The upper part of a player leans.
export function point(name, [x0, z0], x, z, y, lean) {
  if (lean) { const [h, from, t] = gear[name].tilt, dz = z - from; return new T.Vector3(x0 + x * mm, table + (h + y * cos(t) - dz * sin(t)) * mm, z0 + (from + dz * cos(t) + y * sin(t)) * mm) }
  return new T.Vector3(x0 + x * mm, table + y * mm, z0 + z * mm)
}

/* ------- what is printed */
// Arrows and bars are drawn: not every device has letters for them.
const signs = {
  '▶': (c, s) => { c.moveTo(0, -.40 * s); c.lineTo(.72 * s, 0); c.lineTo(0, .40 * s) }, '◀': (c, s) => { c.moveTo(.72 * s, -.40 * s); c.lineTo(0, 0); c.lineTo(.72 * s, .40 * s) },
  '❙': (c, s) => c.rect(.10 * s, -.40 * s, .20 * s, .80 * s), '■': (c, s) => c.rect(.04 * s, -.34 * s, .68 * s, .68 * s), '▬': (c, s) => c.rect(0, -.13 * s, .8 * s, .26 * s), '▔': (c, s) => c.rect(0, -.08 * s, .8 * s, .16 * s),
  '❮': (c, s) => { c.moveTo(.44 * s, -.42 * s); c.lineTo(.04 * s, 0); c.lineTo(.44 * s, .42 * s); c.lineTo(.62 * s, .30 * s); c.lineTo(.34 * s, 0); c.lineTo(.62 * s, -.30 * s) }, '❯': (c, s) => { c.moveTo(.20 * s, -.42 * s); c.lineTo(.60 * s, 0); c.lineTo(.20 * s, .42 * s); c.lineTo(.02 * s, .30 * s); c.lineTo(.30 * s, 0); c.lineTo(.02 * s, -.30 * s) },
}
const wide = { '❙': .36, '❮': .72, '❯': .72 }
function write(c, text, x, y, s, align) {
  if (text === 'ᛒ') { c.lineWidth = s * .13; c.beginPath(); c.moveTo(x - .28 * s, y - .26 * s); c.lineTo(x + .26 * s, y + .24 * s); c.lineTo(x, y + .52 * s); c.lineTo(x, y - .52 * s); c.lineTo(x + .26 * s, y - .24 * s); c.lineTo(x - .28 * s, y + .26 * s); c.stroke(); return }
  const parts = text.match(/[▶◀❙■▬▔❮❯]|[^▶◀❙■▬▔❮❯]+/g) ?? [], size = parts.map(p => signs[p] ? (wide[p] ?? .84) * s : c.measureText(p).width), all = size.reduce((a, b) => a + b, 0)
  let u = align === 'l' ? x : align === 'r' ? x - all : x - all / 2
  parts.forEach((p, i) => {
    if (signs[p]) { c.save(); c.translate(u, y); c.beginPath(); signs[p](c, s); c.closePath(); c.fill(); c.restore() } else c.fillText(p, u, y)
    u += size[i]
  })
}
const sheets = new Map()
function sheet(name) {
  if (sheets.has(name)) return sheets.get(name)
  const { box, print, tilt } = gear[name], top = tilt ? tilt[3][1] : box[1], k = 3, area = [box[0], top, box[2] - box[0], box[3] - top]
  const map = canvas(round(area[2] * k), round(area[3] * k), c => {
    c.setTransform(k, 0, 0, k, -area[0] * k, -area[1] * k)
    c.textBaseline = 'middle'; c.lineCap = 'butt'
    for (const [what, ...a] of print) {
      c.fillStyle = c.strokeStyle = inks[a.at(what === 't' ? 4 : -1)] ?? inks.w
      if (what === 't') { const [text, x, z, size, , align, bold] = a; c.font = `${bold ? 700 : 500} ${size * 1.24}px "Helvetica Neue",Arial,"Yu Gothic",sans-serif`; c.textAlign = 'left'; write(c, text, x, z + size * .05, size * 1.24, align) }
      else if (what === 'l') { const [p, w] = a; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }
      else if (what === 'd') { c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); c.fill() }
      else if (what === 'b') { const [x, z, w, h] = a; c.beginPath(); c.roundRect(x - w / 2, z - h / 2, w, h, .5); c.fill() }
      else { const [x, z, r, from, to, w] = a; c.lineWidth = w; c.beginPath(); c.arc(x, z, r, from - PI / 2, to - PI / 2); c.stroke() }
    }
  }, true)
  map.anisotropy = 8
  sheets.set(name, { map, area })
  return sheets.get(name)
}
// The print of a device lies on its face, and again on top of every key that has a name.
export function prints(name, places) {
  const { map, area } = sheet(name), { box, face, tilt, keys, rounds, raised = [] } = gear[name], at = [], uv = [], index = []
  const patch = (o, x, z, w, d, y, lean) => {
    const j = at.length / 3
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const u = x + a * w / 2, v = z + b * d / 2; at.push(...point(name, o, u, v, y, lean).toArray()); uv.push((u - area[0]) / area[2], 1 - (v - area[1]) / area[3]) }
    index.push(j, j + 2, j + 1, j + 1, j + 2, j + 3)
  }
  for (const o of places) {
    patch(o, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2, box[2] - box[0] - 4, box[3] - box[1] - 4, face + .3)
    if (tilt) { const [a, b, c, d] = tilt[3]; patch(o, (a + c) / 2, (b + d) / 2, c - a - 4, d - b - 4, .3, 1) }
    for (const [x, z, w, d, y, lean] of Object.values(keys)) patch(o, x, z, w - .6, d - .6, y + .35, lean)
    for (const [x, z, r, y] of Object.values(rounds)) patch(o, x, z, r * 1.8, r * 1.8, y + .3)
    for (const [x, z, w, d, y] of raised) patch(o, x, z, w, d, y + .3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, color: '#dfe2ea', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }))
  m.renderOrder = 2
  return m
}

/* ------- what shines: every lamp of all devices in one mesh, added to the dark key below it */
export class Lamps {
  constructor() { this.mixer = 1; this.at = []; this.index = []; this.list = []; this.names = new Map(); this.tint = new T.Color() }
  keep(name, from) { this.names.set(name, this.list.length); this.list.push([from, this.at.length / 3, 0]) }
  rect(name, device, o, x, z, w, d, y, lean) {
    const from = this.at.length / 3
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.at.push(...point(device, o, x + a * w / 2, z + b * d / 2, y, lean).toArray())
    this.index.push(from, from + 2, from + 1, from + 1, from + 2, from + 3)
    this.keep(name, from)
  }
  ring(name, device, o, x, z, a, b, y, n = 40, lean = 0) {
    const from = this.at.length / 3
    for (let i = 0; i < n; i++) {
      const w = i / n * 2 * PI, j = from + i * 2, k = from + (i + 1) % n * 2
      for (const r of [a, b]) this.at.push(...point(device, o, x + sin(w) * r, z + cos(w) * r, y, lean).toArray())
      this.index.push(j, j + 1, k, k, j + 1, k + 1)
    }
    this.keep(name, from)
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.at, 3))
    this.color = new T.BufferAttribute(new Uint8Array(this.at.length), 3, true)
    g.setAttribute('color', this.color)
    g.setIndex(this.index)
    this.at = this.index = null
    this.mesh = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
    this.mesh.renderOrder = 1
    return this.mesh
  }
  // color as a number, how bright from 0 to 1
  set(name, color, bright = 1) {
    if (this.mixer < 1 && !(name[0] < '4')) bright *= this.mixer
    const lamp = this.list[this.names.get(name)], step = round(max(0, min(1, bright)) * 40), key = step ? color * 64 + step : 0
    if (!lamp || lamp[2] === key) return
    lamp[2] = key
    this.tint.set(color).multiplyScalar(step / 40)
    const a = this.color.array, [r, g, b] = [this.tint.r, this.tint.g, this.tint.b].map(v => round(v * 255))
    for (let i = lamp[0]; i < lamp[1]; i++) { a[i * 3] = r; a[i * 3 + 1] = g; a[i * 3 + 2] = b }
    this.color.needsUpdate = true
  }
}

/* ------- the round display in the wheel, and the large screen */
const covers = new Map()
export function cover(i) {
  if (covers.has(i)) return covers.get(i)
  const s = songs[i], hue = i * 47 % 360
  const map = canvas(192, 192, (c, w) => {
    const draw = img => {
      c.save(); c.clearRect(0, 0, w, w); c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.clip()
      if (img) c.drawImage(img, 0, 0, w, w)
      else {
        c.fillStyle = `hsl(${hue} 62% 40%)`; c.fillRect(0, 0, w, w); c.fillStyle = `hsl(${hue + 40} 80% 62%)`; c.fillRect(0, w * .56, w, w)
        c.textAlign = 'center'; c.fillStyle = '#fff8e6'; c.font = '800 30px Arial,sans-serif'; c.fillText('GIKO', w / 2, w * .42); c.fillStyle = '#14131c'; c.font = '700 21px "Yu Gothic",Meiryo,sans-serif'; c.fillText(s.label, w / 2, w * .72, w * .72)
      }
      c.restore()
    }
    draw()
    map_image.set(i, null)
    if (s.cover) { const img = new Image(); img.onload = () => { draw(img); map.needsUpdate = true; map_image.set(i, img) }; img.src = s.cover }
  }, true)
  if (s.cover) hold(map)
  covers.set(i, map)
  return map
}
const map_image = new Map()
export const screenFace = 'Arial,"Yu Gothic",Meiryo,sans-serif'
const face = screenFace
// The Background Color of the memory stick: the bar at the head of the screen.
export const back = k => ['#12161f', '#3a1420', '#3a2410', '#33300c', '#0f3320', '#0d2f3a', '#14244a', '#2b1840'][k]
// The picture of a song, square.
export function art(c, i, x, y, s) { const img = map_image.get(i); if (img === undefined) cover(i); if (img) c.drawImage(img, x, y, s, s); else { c.fillStyle = `hsl(${i * 47 % 360} 62% 44%)`; c.fillRect(x, y, s, s) } }
// Without the picture of the song the wheel shows the mark of the town.
let mark
export const custom = () => mark ??= canvas(192, 192, (c, w) => { c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.fillStyle = '#ff9a2e'; c.fill(); c.fillStyle = '#14131c'; c.beginPath(); c.moveTo(48, 72); c.lineTo(58, 34); c.lineTo(84, 56); c.lineTo(108, 56); c.lineTo(134, 34); c.lineTo(144, 72); c.quadraticCurveTo(156, 138, 96, 142); c.quadraticCurveTo(36, 138, 48, 72); c.fill(); c.fillStyle = '#fff8e6'; for (const x of [76, 116]) { c.beginPath(); c.arc(x, 90, 7, 0, 7); c.fill() } c.textAlign = 'center'; c.font = '800 20px Arial,sans-serif'; c.fillText('GIKO TOWN', 96, 170) }, true)
const clock = ms => { const t = max(0, ms), m = floor(t / 60000); return String(m).padStart(2, '0') + ':' + (t % 60000 / 1000).toFixed(1).padStart(4, '0') }
const strips = new Map()
// The whole song as a narrow strip, drawn once.
export function strip(i, wave) {
  if (strips.has(i)) return strips.get(i)
  const o = document.createElement('canvas'), c = o.getContext('2d'), w = o.width = 472, h = o.height = 30
  for (let x = 0; x < w; x++) {
    let a = 0, b = 0
    const from = floor(x / w * wave.length), to = floor((x + 1) / w * wave.length)
    for (let j = from; j < to; j += 2) { a = max(a, wave[j] >> 4); b = max(b, wave[j] & 15) }
    c.fillStyle = '#2f7be0'; c.fillRect(x, h - a / 15 * h, 1, h); c.fillStyle = '#ffb45a'; c.fillRect(x, h - b / 15 * h * .62, 1, h); c.fillStyle = '#fff4e0'; c.fillRect(x, h - b / 15 * h * .26, 1, h)
  }
  strips.set(i, o)
  return o
}
export const screenSize = [512, 320]
export const hotInks = ['#ffb21e', '#2be070', '#4f86ff', '#ff6a2e', '#c45cff', '#22d3e6', '#ff5fa8', '#d7e34a']
export const fits = '#3dff7a'
/* ------- what can be touched on the screen while a song is on it */
const chip = (x, y, w, h, text, act, on) => ({ x, y, w, h, text, act, on })
export const loopSizes = [1 / 4, 1 / 2, 1, 2, 4, 8, 16, 32], jumpSizes = [-16, -8, -4, -1, 1, 4, 8, 16], quantizeSizes = [1 / 8, 1 / 4, 1 / 2, 1], beatJumpSizes = [.5, 1, 2, 4, 8, 16, 32, 64], vinylModes = ['TOUCH&RELEASE', 'TOUCH', 'RELEASE']
const part = n => abs(n) < 1 ? '1/' + round(1 / abs(n)) : String(abs(n))
// act: [what, value]. panel.page: which of the small panels is open.
export function chips(panel) {
  const { page } = panel, row = (y, list, wide, f) => list.map((v, i) => chip(12 + i * (488 / list.length), y, 488 / list.length - 6, wide, ...f(v, i)))
  if (page === 'grid') { const line = (y, list) => list.map(([text, what], i) => chip(12 + i * (488 / list.length), y, 488 / list.length - 6, 24, text, ['grid', what], text === '×2' ? panel.mult === 2 : text === '×1/2' && panel.mult === .5)); return [...line(177, [['SNAP GRID(CUE)', 'snap'], ['SHIFT GRID', 'shift'], ['RESET', 'reset'], ['CLOSE', 'close']]), ...line(204, [['◀1/2', 'half-'], ['1/2▶', 'half+'], ['×1/2', 'less'], ['×2', 'more'], ['−1ms', 'ms-'], ['+1ms', 'ms+']])] }
  const open = page === 'loop' ? row(152, loopSizes, 44, v => [part(v), ['loop', v], panel.ring === v]) : page === 'jump' ? row(152, jumpSizes, 44, v => [(v < 0 ? '◀ ' : '') + part(v) + (v > 0 ? ' ▶' : ''), ['jump', v]]) : page === 'key' ? [chip(206, 152, 84, 44, '−', ['shift', -1]), chip(300, 152, 84, 44, '+', ['shift', 1]), chip(398, 152, 102, 44, 'RESET', ['shift', 0])] : []
  return [...open, chip(8, 204, 98, 25, 'BEAT LOOP', ['page', page === 'loop' ? null : 'loop'], page === 'loop'), chip(112, 204, 98, 25, 'BEAT JUMP', ['page', page === 'jump' ? null : 'jump'], page === 'jump'), chip(216, 204, 98, 25, 'KEY SHIFT', ['page', page === 'key' ? null : 'key'], page === 'key'), chip(406, 204, 98, 25, 'GATE CUE', ['gate', +!panel.gate], panel.gate), chip(366, 6, 26, 26, 'i', ['page', 'info'])]
}
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + abs(n)
function drawChips(c, panel, deck) {
  if (panel.page === 'grid') { c.fillStyle = '#0a0e17f0'; c.fillRect(4, 173, screenSize[0] - 8, 58); c.fillStyle = '#05070cc0'; c.fillRect(screenSize[0] - 196, 70, 190, 20); c.textAlign = 'left'; c.fillStyle = '#ffd62e'; c.font = '700 14px ' + face; c.fillText('GRID ADJUST', screenSize[0] - 190, 81); c.textAlign = 'right'; c.fillStyle = '#cfd6e6'; c.fillText((deck?.shift0 ? (deck.shift0 > 0 ? '+' : '−') + abs(deck.shift0).toFixed(3) : '±0') + ' beat', screenSize[0] - 12, 81) } else if (panel.page) { c.fillStyle = '#0a0e17f0'; c.fillRect(4, 144, screenSize[0] - 8, 58); if (panel.page === 'key' && deck) { c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '700 26px ' + face; c.fillText(keyName(deck.key), 18, 175); c.fillStyle = deck.shift ? '#ff5a44' : '#93a0ba'; c.font = '700 22px ' + face; c.fillText(signed(deck.shift), 92, 176); c.font = '700 12px ' + face; c.fillText('半音', 134, 178) } }
  for (const { x, y, w, h, text, on } of chips(panel)) {
    c.fillStyle = on ? '#1f6fe0' : '#232b3cee'; c.beginPath(); c.roundRect(x, y, w, h, 4); c.fill()
    c.textAlign = 'center'; c.fillStyle = on ? '#fff' : '#cfd6e6'; c.font = '700 ' + (h >= 30 ? w < 90 ? 16 : 14 : 13) + 'px ' + face; if (text === '+' || text === '−') c.font = '700 30px ' + face; c.fillText(text, x + w / 2, y + h / 2 + 1, w - 6)
  }
}
// The bars of the MASTER and of this player one above the other, and how far their beats are apart.
function drawPhase(c, number, bar, lead) {
  const [w] = screenSize, me = lead?.number === number, off = !me && lead && lead.bar !== null && bar !== null ? ((bar - lead.bar) % 1 + 1.5) % 1 - .5 : null
  const line = (y, title, at, ink) => {
    c.textAlign = 'left'; c.fillStyle = ink; c.font = '700 13px ' + face; c.fillText(title, 16, y - 11)
    for (let k = 0; k < 4; k++) { const on = at !== null && floor(at) === k; c.fillStyle = on ? ink : '#1b2231'; c.fillRect(16 + k * 121, y, 115, 30); if (on) { c.fillStyle = '#ffffff70'; c.fillRect(16 + k * 121, y, 115 * (at - k), 30) } c.fillStyle = on ? '#0a0c12' : '#6d7892'; c.textAlign = 'center'; c.font = '700 17px ' + face; c.fillText(k + 1, 73 + k * 121, y + 16) }
  }
  line(82, lead ? 'MASTER　PLAYER ' + lead.number : 'MASTER　--', lead ? lead.bar : null, '#ff9a2e')
  line(160, me ? 'PLAYER ' + number + '　MASTER' : 'PLAYER ' + number, bar, '#4fb4ff')
  c.fillStyle = '#2b3242'; c.fillRect(w / 2 - 180, 129, 360, 3); c.fillStyle = '#dfe6f4'; c.fillRect(w / 2 - 1, 122, 2, 17)
  if (off !== null) { c.fillStyle = abs(off) < .03 ? '#3dff7a' : '#ff5a44'; c.fillRect(w / 2 + off * 360 - 5, 121, 10, 19) }
}
// lead: the sync MASTER, {number, bar, key}
// deck: what dj-room.js tells about it; number: which player it is
// panel: what the keys of this player are set to (src/dj-hands.js); only the DJ knows it.
export function drawScreen(c, number, deck, bpm, panel, lead) {
  const [w, h] = screenSize, song = songs[deck?.song]
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#05070c'; c.fillRect(0, 0, w, h)
  c.fillStyle = back(panel?.color ?? 0); c.fillRect(0, 0, w, 50); c.fillStyle = '#12161f'; c.fillRect(0, 232, w, 48)
  c.textBaseline = 'middle'; c.textAlign = 'center'
  c.fillStyle = song ? '#1f6fe0' : '#2b3242'; c.fillRect(20, 240, 40, 32); c.fillStyle = '#fff'; c.font = '700 11px ' + face; c.fillText('PLAYER', 40, 246.5); c.font = '800 20px ' + face; c.fillText(number, 40, 262)
  // ON AIR: the fader of this channel is up and it is heard.
  if (deck?.air && panel?.onair) { c.fillStyle = '#ff3b30'; c.fillRect(20, 233, 40, 5); c.strokeStyle = '#ff3b30'; c.lineWidth = 3; c.strokeRect(18.5, 238.5, 43, 35) }
  if (!song) { c.fillStyle = '#59627a'; c.font = '700 22px ' + face; c.fillText('Not Loaded', w / 2, 140); c.font = '700 26px ' + face; c.textAlign = 'right'; c.fillText('--:--.-', 200, 257); c.fillText('---.-', w - 24, 257); return }
  art(c, deck.song, 6, 5, 40)
  if (panel) { c.fillStyle = '#05070cc8'; c.fillRect(28, 27, 18, 18); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(37, 30); c.lineTo(43, 37); c.lineTo(31, 37); c.fill(); c.fillRect(31, 39, 12, 3) }
  c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '700 20px ' + face; c.fillText(song.label, 56, 18, 300)
  c.fillStyle = '#93a0ba'; c.font = '500 13px ' + face; c.fillText(song.genre === 'trance' ? 'Trance' : 'Disco House', 56, 38)
  // The key one hears: green when it goes with the MASTER.
  if (deck.key != null) { const good = lead && lead.number !== number && lead.key != null && match(deck.key, lead.key); c.textAlign = 'right'; c.fillStyle = good ? fits : '#cfd6e6'; c.font = '700 20px ' + face; c.fillText(keyName(deck.key), w - 74, 19); if (deck.shift) { c.fillStyle = '#ff5a44'; c.font = '700 13px ' + face; c.fillText(signed(deck.shift), w - 74, 38) } }
  c.textAlign = 'right'; c.fillStyle = '#cfd6e6'; c.font = '700 14px ' + face; c.fillText((song.tempo * (panel?.mult ?? 1)).toFixed(1), w - 12, 18); c.fillText(clock(song.long), w - 12, 38)
  const { wave, grid } = deck, pos = deck.pos, phase = !!panel?.phase, hot = panel?.hot ?? song.cue.map(b => [b, 0]), tone = j => panel && !panel.hotcolor ? '#2be070' : hotInks[j]
  if (wave && grid) {
    // A finger on the whole wave shows its place in the large one. o, mult: the beatgrid as the DJ has it.
    const b = beatOf(grid, panel?.touch ?? pos), each = panel?.zoom ?? 42, x0 = panel?.position ? w * .2 : w / 2, o = deck.shift0 ?? 0, mult = panel?.mult ?? 1, look = panel?.wavecolor ?? 2, from = b - x0 / each, mid = 141, tall = 82, ring = deck.ring
    if (phase) drawPhase(c, number, deck.bar, lead)
    else {
    if (ring) { c.fillStyle = '#ff9a2e40'; c.fillRect(x0 + (ring[0] - b) * each, 52, ring[1] * each, 178) }
    for (let x = 0; x < w; x += 2) {
      const v = wave[floor(msOf(grid, from + x / each) / 25)]
      if (v === undefined || from + x / each < 0) continue
      const a = (v >> 4) / 15 * tall, q = (v & 15) / 15 * tall
      if (look === 2) { c.fillStyle = '#2a74dc'; c.fillRect(x, mid - a, 1.6, a * 2); c.fillStyle = '#ffab4c'; c.fillRect(x, mid - q * .62, 1.6, q * 1.24); c.fillStyle = '#fff6e6'; c.fillRect(x, mid - q * .24, 1.6, q * .48) }
      else { const m = max(a, q); c.fillStyle = look ? `rgb(${round(60 + a / tall * 195)} ${round(40 + min(a, q) / tall * 160)} ${round(60 + q / tall * 195)})` : q > a * .7 ? '#a8d4ff' : '#2f7be0'; c.fillRect(x, mid - m, 1.6, m * 2) }
    }
    for (let m = ceil((from - song.bar - o) * mult); ; m++) { const at = m / mult + song.bar + o; if (at >= min(song.n, from + w / each)) break; const x = x0 + (at - b) * each, one = m % 4 === 0; if (at < 0 || !one && each / mult < 14) continue; c.fillStyle = one ? '#ff4b3c' : '#dfe6f4'; c.fillRect(x - 1, 54, 2, one ? 12 : 7); c.fillRect(x - 1, one ? 216 : 221, 2, one ? 12 : 7) }
    hot.forEach((q, j) => { if (!q) return; const x = x0 + (q[0] - b) * each; if (x > -20 && x < w) { c.fillStyle = q[1] ? '#ff9a2e' : tone(j); c.fillRect(x - 1, 54, 2, 174); c.fillRect(x, 54, 15, 15); c.fillStyle = '#0a0c12'; c.textAlign = 'center'; c.font = '800 12px ' + face; c.fillText('ABCDEFGH'[j], x + 7.5, 62) } })
    if (panel) { const x = x0 + (panel.cue - b) * each; c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(x - 7, 230); c.lineTo(x + 7, 230); c.lineTo(x, 219); c.fill() }
    // How many bars and beats it is to the next point that is kept, or to the finger.
    if (panel) { const here = beatOf(grid, pos), to = panel.touch !== null && panel.touch !== undefined ? b : panel.memory.find(m => m[0] > here + .05)?.[0]; if (to !== undefined) { const n = round((to - here) * mult), far = abs(n); c.fillStyle = '#05070cc0'; c.fillRect(6, 70, 104, 20); c.fillStyle = '#ffd62e'; c.textAlign = 'left'; c.font = '700 14px ' + face; c.fillText((n < 0 ? '+' : '−') + floor(far / 4) + '.' + (far % 4 + 1) + ' Bars', 12, 81) } }
    }
    c.drawImage(strip(deck.song, wave), 20, 285)
    hot.forEach((q, j) => { if (!q) return; c.fillStyle = q[1] ? '#ff9a2e' : tone(j); c.fillRect(20 + q[0] / song.n * 472, 280, 3, 6) })
    for (const [q] of panel?.memory ?? []) { c.fillStyle = '#ff4b3c'; c.fillRect(20 + q / song.n * 472, 315, 3, 5) }
    // Waveform Divisions: a mark every half a minute, or the parts of the song from cue to cue.
    if (panel?.divisions) [0, ...song.cue, song.out, song.n].forEach((q, j, l) => { if (j && q > l[j - 1]) { c.fillStyle = hotInks[(j - 1) % 6]; c.fillRect(20 + l[j - 1] / song.n * 472, 316, (q - l[j - 1]) / song.n * 472 - 1, 4) } })
    else if (panel) for (let q = 30000; q < song.long; q += 30000) { c.fillStyle = '#93a0ba'; c.fillRect(20 + q / song.long * 472, 316, 1, 4) }
    c.fillStyle = '#000000a0'; c.fillRect(20, 285, pos / song.long * 472, 30); const under = panel?.ghost ?? null
    // With SLIP: yellow is what is heard, white where the song is behind it.
    c.fillStyle = under === null ? '#fff' : '#ffd62e'; c.fillRect(19 + pos / song.long * 472, 282, 3, 36)
    if (panel?.touch != null) { c.fillStyle = '#ffd62e'; c.fillRect(19 + panel.touch / song.long * 472, 282, 3, 36) }
    if (under !== null) { c.fillStyle = '#fff'; c.fillRect(19 + max(0, min(1, under / song.long)) * 472, 282, 3, 36) }
  }
  c.fillStyle = panel && (panel.ghost ?? null) !== null ? '#ffd62e' : '#ff3d30'; if (!panel?.phase) c.fillRect((panel?.position ? w * .2 : w / 2) - 1.5, 52, 3, 178)
  if (panel) drawChips(c, panel, deck)
  c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '700 30px ' + face; c.fillText(clock(panel?.time ? pos : song.long - pos), 76, 260); c.font = '700 10px ' + face; c.fillStyle = '#93a0ba'; c.fillText(panel?.time ? 'TIME' : 'REMAIN', 77, 240)
  if (panel) { c.fillText(panel.playmode ? 'SINGLE' : 'CONTINUE', 119, 240); if (panel.autocue) { c.fillStyle = '#ff5a44'; c.fillText('A.CUE', 175, 240) } if (panel.smart) { c.fillStyle = '#ffd62e'; c.fillText('SMART', 214, 255) } }
  c.textAlign = 'right'; c.font = '600 18px ' + face; c.fillStyle = '#b8c2d8'; c.fillText(((deck.rate - 1) * 100 >= 0 ? '+' : '−') + Math.abs((deck.rate - 1) * 100).toFixed(2) + '%', 356, 262)
  if (panel) { c.font = '700 11px ' + face; c.fillStyle = '#8fa0c0'; c.fillText(ranges[panel.range][2], 356, 243); c.textAlign = 'left'; const word = (text, x, on, ink) => { c.fillStyle = on ? ink : '#2b3242'; c.fillText(text, x, 243) }; word('SLIP', 214, panel.slip, '#ff5a44'); word('Q ' + part(quantizeSizes[panel.qsize]), 246, panel.quantize, '#ff5a44'); word(deck.back ? 'REV' : 'MT', 284, deck.back || deck.mt, '#ff5a44'); c.textAlign = 'right' }
  if (deck.sync) { c.strokeStyle = '#ffa436'; c.lineWidth = 2; c.strokeRect(376, 238, 126, 37) }
  c.textAlign = 'left'; c.font = '700 10px ' + face
  c.fillStyle = lead?.number === number ? '#ff9a2e' : '#2b3242'; c.fillText('MASTER', 381, 249, 36); c.fillStyle = deck.sync ? '#4fb4ff' : '#2b3242'; c.fillText('SYNC', 381, 265, 36); c.textAlign = 'right'
  c.fillStyle = '#fff'; c.font = '700 30px ' + face; c.fillText(((bpm ?? song.tempo * deck.rate) * (panel?.mult ?? 1)).toFixed(1), 494, 257, 74)
}
