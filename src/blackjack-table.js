// The card table: half round of felt, cards that slide out of the shoe and turn over.
// Players at +z, dealer at -z. Wood and shoe come from tools/blender/tables.py.
import { T, canvas } from './art.js'
import { rich } from './rich.js'
import { ChipPile, felt } from './chips.js'
import { rankOf, ranks, suits } from './blackjack.js'

export const size = { w: .135, d: .19 }
const top = .9165, shoe = [.80, .99, -.20], half = Math.PI / 2
const red = card => [1, 2].includes(Math.floor(card / 13))

// Court cards are the cats of the hall: kitten, queen and king.
function court(c, card, w, h) {
  const rank = rankOf(card), ink = red(card) ? '#b5202c' : '#262a3c', x = w / 2, y = h * .53
  const g = c.createLinearGradient(0, h * .2, 0, h * .84)
  g.addColorStop(0, ['#ffe9b8', '#ffd9d6', '#dfe6ff'][rank - 10])
  g.addColorStop(1, '#fff8ea')
  c.fillStyle = g
  c.beginPath(); c.roundRect(w * .2, h * .19, w * .6, h * .62, 10); c.fill()
  c.strokeStyle = '#c69a45'; c.lineWidth = 3; c.stroke()
  // shoulders
  c.fillStyle = ink
  c.beginPath(); c.moveTo(w * .25, h * .80); c.quadraticCurveTo(w * .28, h * .64, x, h * .63); c.quadraticCurveTo(w * .72, h * .64, w * .75, h * .80); c.fill()
  c.fillStyle = '#f0c052'
  c.beginPath(); c.moveTo(x - 20, h * .645); c.lineTo(x, h * .72); c.lineTo(x + 20, h * .645); c.fill()
  // head with ears
  c.fillStyle = ['#ffffff', '#f6d9b0', '#56535f'][rank - 10]
  c.strokeStyle = '#2a2024'; c.lineWidth = 4; c.lineJoin = 'round'
  c.beginPath(); c.moveTo(x - 44, y - 12); c.lineTo(x - 42, y - 58); c.lineTo(x - 17, y - 40); c.quadraticCurveTo(x, y - 45, x + 17, y - 40); c.lineTo(x + 42, y - 58); c.lineTo(x + 44, y - 12); c.quadraticCurveTo(x + 44, y + 32, x, y + 33); c.quadraticCurveTo(x - 44, y + 32, x - 44, y - 12); c.closePath(); c.fill(); c.stroke()
  c.fillStyle = rank === 12 ? '#ffd45e' : '#2a2024'
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 19, y - 6, 5, 7.5, 0, 0, 7); c.fill() }
  c.strokeStyle = rank === 12 ? '#fff' : '#2a2024'; c.lineWidth = 3
  c.beginPath(); c.moveTo(x - 9, y + 12); c.quadraticCurveTo(x - 5, y + 18, x, y + 12); c.quadraticCurveTo(x + 5, y + 18, x + 9, y + 12); c.stroke()
  // cap, bow or crown
  c.fillStyle = rank === 10 ? ink : '#f0b52f'
  if (rank === 10) { c.beginPath(); c.ellipse(x, y - 47, 27, 10, 0, Math.PI, 0); c.fill(); c.fillRect(x - 30, y - 48, 60, 6) }
  else if (rank === 11) { for (const s of [-1, 1]) { c.fillStyle = '#d9304a'; c.beginPath(); c.moveTo(x + 26, y - 46); c.lineTo(x + 26 + s * 20, y - 60); c.lineTo(x + 26 + s * 20, y - 34); c.fill() } }
  else { c.beginPath(); c.moveTo(x - 28, y - 40); c.lineTo(x - 32, y - 72); c.lineTo(x - 14, y - 56); c.lineTo(x, y - 78); c.lineTo(x + 14, y - 56); c.lineTo(x + 32, y - 72); c.lineTo(x + 28, y - 40); c.fill() }
}
const spots = { 1: [[.5, .5]], 2: [[.5, .2], [.5, .8]], 3: [[.5, .2], [.5, .5], [.5, .8]], 4: [[.3, .2], [.7, .2], [.3, .8], [.7, .8]], 5: [[.3, .2], [.7, .2], [.5, .5], [.3, .8], [.7, .8]], 6: [[.3, .2], [.7, .2], [.3, .5], [.7, .5], [.3, .8], [.7, .8]], 7: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.3, .8], [.7, .8]], 8: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.5, .65], [.3, .8], [.7, .8]], 9: [[.3, .2], [.7, .2], [.3, .4], [.7, .4], [.5, .5], [.3, .6], [.7, .6], [.3, .8], [.7, .8]], 10: [[.3, .2], [.7, .2], [.5, .3], [.3, .4], [.7, .4], [.3, .6], [.7, .6], [.5, .7], [.3, .8], [.7, .8]] }
const faces = new Map()
export function cardFace(card) {
  if (faces.has(card)) return faces.get(card)
  const map = canvas(256, 360, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    paintCard(c, card, w, h)
  })
  map.anisotropy = 8
  const m = new T.MeshBasicMaterial({ map, transparent: true, alphaTest: .4, fog: false })
  faces.set(card, m)
  return m
}
// The print of a card, or of the back for -1, on a sheet of 256 by 360.
export function paintCard(c, card, w, h) {
    c.fillStyle = '#fffdf6'
    c.beginPath(); c.roundRect(1, 1, w - 2, h - 2, 22); c.fill()
    c.strokeStyle = '#cfc3b0'; c.lineWidth = 2; c.stroke()
    if (card < 0) {
      c.fillStyle = '#7d1420'
      c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 14); c.fill()
      c.save(); c.clip()
      c.strokeStyle = '#c98f3d'; c.lineWidth = 2.5
      for (let i = -12; i < 26; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(i * 26, 0); c.lineTo(i * 26 + s * h * .6, h); c.stroke() }
      c.restore()
      c.fillStyle = '#7d1420'; c.beginPath(); c.arc(w / 2, h / 2, 58, 0, 7); c.fill()
      c.strokeStyle = '#f0c66a'; c.lineWidth = 5; c.stroke()
      c.fillStyle = '#f0c66a'
      for (const [x, y, a, b] of [[0, 14, 25, 20], [-31, -9, 9, 13], [-11, -28, 10, 14], [11, -28, 10, 14], [31, -9, 9, 13]]) { c.beginPath(); c.ellipse(w / 2 + x, h / 2 + y, a, b, 0, 0, 7); c.fill() }
      return
    }
    const rank = rankOf(card), suit = suits[Math.floor(card / 13)] + '\uFE0E', ink = red(card) ? '#c01f2c' : '#1c1d2a'
    c.textAlign = 'center'; c.textBaseline = 'middle'
    if (rank > 9) court(c, card, w, h)
    else for (const [u, v] of spots[rank + 1]) {
      c.save(); c.translate(w * (.1 + u * .8), h * (.06 + v * .88)); if (v > .5) c.rotate(Math.PI)
      c.fillStyle = ink; c.font = (rank ? 58 : 150) + 'px "Segoe UI Symbol",sans-serif'; c.fillText(suit, 0, 0); c.restore()
    }
    // A large corner, to be read across the table on a phone.
    for (const turn of [0, Math.PI]) {
      c.save(); c.translate(w / 2, h / 2); c.rotate(turn); c.translate(-w / 2, -h / 2)
      c.fillStyle = '#fffdf6'; c.fillRect(6, 24, 50, 100)
      c.fillStyle = ink; c.font = `800 ${rank === 9 ? 44 : 54}px Georgia,serif`; c.fillText(ranks[rank], 34, 46, 50); c.font = '38px "Segoe UI Symbol",sans-serif'; c.fillText(suit, 34, 94); c.restore()
    }
}
function cloth() {
  const w = 2.26, d = 1.2, map = felt(w, d, 900, (c, m) => {
    const x = w / 2 * m
    c.strokeStyle = '#f0d592'; c.lineWidth = 4
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f5dfa6'
    // Words along two arcs between dealer and players.
    const arc = (text, r, size, y) => {
      c.font = `700 ${size * m}px Georgia,"Yu Mincho",serif`
      const wide = [...text].map(t => c.measureText(t).width + size * m * .08), all = wide.reduce((a, b) => a + b, 0)
      let a = half + all / r / m / 2
      for (const [i, t] of [...text].entries()) {
        a -= wide[i] / r / m / 2
        c.save(); c.translate(x + r * m * Math.cos(a), y * m + r * m * Math.sin(a)); c.rotate(a - half); c.fillText(t, 0, 0); c.restore()
        a -= wide[i] / r / m / 2
      }
    }
    arc('BLACKJACK PAYS 3 TO 2', 1.7, .058, -1.7 + .492)
    arc('ディーラーは17で止まります', 1.7, .034, -1.7 + .552)
    // Five places for the players, the middle one is played.
    for (let i = -2; i <= 2; i++) {
      const a = half + i * .40, r = .80
      c.save(); c.translate(x + r * m * Math.cos(a), .10 * m + r * m * Math.sin(a)); c.rotate(a - half)
      c.beginPath(); c.arc(0, 0, .058 * m, 0, 7); c.stroke()
      c.restore()
    }
  }, '#7a1626')
  const shape = new T.Shape([...Array(31)].map((_, i) => { const a = Math.PI * i / 30; return new T.Vector2(1.06 * Math.cos(a), -(-.30 + .91 * Math.sin(a))) }).concat([new T.Vector2(-1.06, .43), new T.Vector2(1.06, .43)]))
  const geo = new T.ShapeGeometry(shape), at = geo.attributes.position, uv = geo.attributes.uv
  // z of the table = -y of the shape; the cloth starts at z -.46.
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + .5, 1 - (-at.getY(i) + .46) / d)
  geo.rotateX(-half)
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map, fog: false }))
  mesh.position.y = top
  return mesh
}

const plane = new T.PlaneGeometry(size.w, size.d).rotateX(-half)
class Card {
  group = new T.Group()
  constructor(card, hidden, from, delay) {
    this.front = new T.Mesh(plane, cardFace(card))
    this.back = new T.Mesh(plane, cardFace(-1))
    this.back.rotation.z = Math.PI
    this.group.add(this.front, this.back)
    this.group.position.set(...from)
    this.group.visible = !delay
    this.card = card
    this.wait = delay
    this.up = 0
    this.goal = { x: 0, y: 0, z: 0, up: hidden ? 0 : 1 }
  }
  step(dt) {
    if (this.wait > 0) { this.wait -= dt; this.group.visible = this.wait <= 0; return this.wait <= 0 && 'out' }
    const p = this.group.position, g = this.goal, k = 1 - Math.exp(-dt * 11), near = Math.hypot(g.x - p.x, g.z - p.z)
    p.x += (g.x - p.x) * k
    p.z += (g.z - p.z) * k
    if (near < .12) this.up += Math.sign(g.up - this.up) * Math.min(Math.abs(g.up - this.up), dt * 4.6)
    // It rises while it turns over and while it glides.
    const turn = Math.sin(Math.PI * this.up)
    p.y = g.y + Math.min(.05, near * .16) + turn * .075
    this.group.rotation.z = Math.PI * (1 - this.up)
    this.front.renderOrder = this.back.renderOrder = 1
  }
  get still() { return this.wait <= 0 && this.up === this.goal.up && Math.hypot(this.goal.x - this.group.position.x, this.goal.z - this.group.position.z) < .004 }
}

export class BlackjackTable {
  group = new T.Group()
  cards = new Map()
  constructor() {
    this.group.name = 'ブラックジャック'
    this.pile = new ChipPile(top + .001)
    this.lane = new T.Group()
    this.lane.position.y = top + .002
    this.group.add(rich('blackjack-table'), cloth(), this.pile.group, this.lane)
  }
  // Lay out a round. New cards leave the shoe one after the other.
  show(round, open) {
    let late = 0
    const seen = new Set(), lay = (key, card, hidden, x, y, z) => {
      seen.add(key)
      let c = this.cards.get(key)
      if (c && c.card !== card) { this.lane.remove(c.group); c = null }
      if (!c) {
        this.cards.set(key, c = new Card(card, hidden, [shoe[0], shoe[1] - top, shoe[2]], late++ * .28))
        this.lane.add(c.group)
      }
      Object.assign(c.goal, { x, y, z, up: hidden ? 0 : 1 })
    }
    if (round) {
      const step = n => Math.min(.075, .40 / Math.max(1, n - 1)), n = round.house.length, wide = n < 3 ? .145 : step(n) * 1.25
      // One card for everybody first, as at a real table.
      const order = []
      round.hands.forEach((h, i) => {
        const side = round.hands.length > 1 ? (i ? .27 : -.27) : 0, s = Math.min(.062, .22 / h.cards.length)
        h.cards.forEach((card, j) => order.push([j * 2, () => lay('h' + i + j, card, false, side + (j - (h.cards.length - 1) / 2) * s, j * .0014, .215 + j * .012 * (h.cards.length < 6 ? 1 : .4))]))
      })
      round.house.forEach((card, j) => order.push([j * 2 + 1, () => lay('d' + j, card, j === 1 && !open, (j - (n - 1) / 2) * wide, j * .0014, -.095)]))
      order.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f())
    }
    for (const [key, c] of this.cards) if (!seen.has(key)) { this.lane.remove(c.group); this.cards.delete(key) }
  }
  chips(stacks) { this.pile.show(stacks) }
  get still() { return [...this.cards.values()].every(c => c.still) }
  tick(time) {
    const dt = Math.min(.1, Math.max(0, time - (this.last ?? time)))
    this.last = time
    let out = 0
    for (const c of this.cards.values()) if (c.step(dt) === 'out') out++
    this.dealt = out
  }
  clear() {
    this.show(null)
    this.chips([])
  }
  dispose() {
    if (this.gone) return
    this.gone = true
    this.group.children[1].material.map.dispose()
    this.pile.dispose()
  }
}
