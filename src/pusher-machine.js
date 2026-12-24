// The medal pusher in the middle of the game corner: one cabinet for four players. Every
// side has its own sliding table, paw, screen and medals. Motion is in pusher.js.
import { T, canvas } from './art.js'
import { rich, richMaterial } from './rich.js'
import { Pusher, field, gate, giant, medal, most, nozzle, prizes, stroke } from './pusher.js'

const up = new T.Vector3(0, 1, 0)
// A flat medal with a softened rim, light enough for hundreds of them.
function disc(r, t, n) {
  const ring = [[0, t], [r * .70, t], [r * .74, t * .82], [r * .90, t * .82], [r * .94, t], [r, t * .72], [r, t * .2], [r * .96, 0]]
  const geo = new T.LatheGeometry(ring.map(([a, b]) => new T.Vector2(a, b)).reverse(), n), k = geo.attributes.position.count
  const color = new T.Color('#f0b445'), c = new Float32Array(k * 3), f = new Float32Array(k * 3)
  for (let i = 0; i < k; i++) { c.set([color.r, color.g, color.b], i * 3); f.set([1, .26, 0], i * 3) }
  geo.setAttribute('color', new T.BufferAttribute(c, 3))
  geo.setAttribute('finish', new T.BufferAttribute(f, 3))
  return geo
}
let shapes, gold
const icons = { seven: '7', giant: '●', crown: '♛', fish: '魚', paw: '肉', none: '−' }
const inks = { seven: '#ffcf3d', giant: '#ffb23d', crown: '#ff8fb0', fish: '#ff9a4a', paw: '#8fe8c4', none: '#8a93b8' }
// Three drums on a dark screen, drawn only when something changes.
export function drawScreen(c, w, h, look) {
  c.fillStyle = '#0c1030'
  c.fillRect(0, 0, w, h)
  const { drums, text, lit } = look
  if (text) {
    c.fillStyle = lit ? '#ffd65c' : '#8fe3ff'
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 52px "Yu Gothic",Meiryo,sans-serif'
    c.fillText(text, w / 2, h / 2 + 3, w * .92)
    return
  }
  drums.forEach((d, i) => {
    const x = w * (.18 + i * .32)
    c.fillStyle = lit ? '#fff3c4' : '#f4f1ff'
    c.beginPath(); c.roundRect(x - 44, 16, 88, h - 32, 12); c.fill()
    const y = h / 2
    if (d === 'paw') {
      c.fillStyle = '#e2708c'
      for (const [a, b, p, q] of [[0, 14, 22, 17], [-27, -7, 8, 11], [-10, -23, 9, 12], [10, -23, 9, 12], [27, -7, 8, 11]]) { c.beginPath(); c.ellipse(x + a, y + b, p, q, 0, 0, 7); c.fill() }
    } else if (d === 'fish') {
      c.fillStyle = '#ee7a2c'
      c.beginPath(); c.ellipse(x - 5, y, 26, 15, 0, 0, 7); c.fill()
      c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x + 36, y - 15); c.lineTo(x + 36, y + 15); c.fill()
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 18, y - 3, 4, 0, 7); c.fill()
    } else if (d === 'crown') {
      c.fillStyle = '#d9a021'
      c.beginPath(); c.moveTo(x - 29, y + 20); c.lineTo(x - 34, y - 17); c.lineTo(x - 13, y - 1); c.lineTo(x, y - 25); c.lineTo(x + 13, y - 1); c.lineTo(x + 34, y - 17); c.lineTo(x + 29, y + 20); c.fill()
    } else if (d === 'giant') {
      c.fillStyle = '#e0a126'; c.beginPath(); c.arc(x, y, 31, 0, 7); c.fill()
      c.strokeStyle = '#fff0b8'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 23, 0, 7); c.stroke()
      c.fillStyle = '#fff0b8'; c.font = '800 24px "Yu Gothic",Meiryo,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('大', x, y + 2)
    } else {
      c.fillStyle = d === 'seven' ? '#d11f33' : '#9aa2c4'
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 66px Georgia,serif'
      c.fillText(d === 'seven' ? '7' : '−', x, y + 4)
    }
  })
}
export { icons, inks }

class Side {
  group = new T.Group()
  constructor(q, seed) {
    this.q = q
    this.yaw = q * Math.PI / 2
    this.group.rotation.y = this.yaw
    let s = seed
    this.play = new Pusher(() => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296)
    this.slide = rich('pusher-slide')
    this.paw = rich('pusher-gate')
    this.paw.position.set(0, gate.y, gate.z)
    shapes ??= [disc(medal.r, medal.t, 18), disc(giant.r, giant.t, 32)]
    gold ??= richMaterial()
    this.coins = [new T.InstancedMesh(shapes[0], gold, most + 60), new T.InstancedMesh(shapes[1], gold, 24)]
    for (const c of this.coins) c.frustumCulled = false
    this.spout = new T.Mesh(new T.CylinderGeometry(.030, .044, .10, 20, 1, true), new T.MeshStandardMaterial({ color: '#ffd873', emissive: '#7a4a10', roughness: .3, side: T.DoubleSide, fog: false }))
    this.spout.position.set(0, nozzle.y + .07, nozzle.z)
    this.spout.visible = false
    const map = this.map = canvas(384, 160, () => {})
    this.screen = new T.Mesh(new T.PlaneGeometry(.57, .23), new T.MeshBasicMaterial({ map, fog: false }))
    this.screen.position.set(0, 1.545, field.back + .044)
    this.group.add(this.slide, this.paw, ...this.coins, this.spout, this.screen)
    this.write({ text: 'メダルを入れてね' })
    this.draw()
  }
  write(look) {
    drawScreen(this.map.image.getContext('2d'), 384, 160, look)
    this.map.needsUpdate = true
  }
  begin(saved) {
    if (saved) {
      const p = new Pusher(Math.random, saved)
      this.play = p
    }
    this.play.random = Math.random
    this.active = true
    this.spout.visible = true
  }
  end() {
    this.active = false
    this.spout.visible = false
    this.write({ text: 'メダルを入れてね' })
    this.draw()
  }
  draw() {
    const m = new T.Matrix4(), at = new T.Vector3(), q = new T.Quaternion(), tilt = new T.Vector3(), one = new T.Vector3(1, 1, 1), spin = new T.Quaternion(), n = [0, 0]
    for (const c of this.play.items) {
      const i = +c.big
      if (n[i] >= this.coins[i].instanceMatrix.count) continue
      const lean = Math.hypot(c.tx, c.tz)
      q.setFromAxisAngle(up, c.turn)
      if (lean > .004) q.premultiply(spin.setFromAxisAngle(tilt.set(c.tx / lean, 0, c.tz / lean), Math.min(1.2, lean)))
      this.coins[i].setMatrixAt(n[i]++, m.compose(at.set(c.x, c.y, c.z), q, one))
    }
    n.forEach((k, i) => { this.coins[i].count = k; this.coins[i].instanceMatrix.needsUpdate = true })
    this.slide.position.z = this.play.face
    this.paw.position.x = this.play.gateX
  }
  tick() {}
  dispose() {
    if (this.gone) return
    this.gone = true
    this.map.dispose()
    for (const c of this.coins) c.dispose()
  }
}
export class PusherMachine {
  group = new T.Group()
  constructor() {
    this.group.name = 'ネコメダル'
    this.group.add(rich('pusher-body'))
    this.sides = [0, 1, 2, 3].map(q => new Side(q, 1009 + q * 7919))
    this.group.add(...this.sides.map(s => s.group))
    this.great = rich('slot-medal')
    this.great.geometry.computeBoundingBox()
    const b = this.great.geometry.boundingBox
    this.great.scale.setScalar(.88 / (b.max.x - b.min.x))
    this.great.position.y = 3.68
    this.group.add(this.great)
  }
  tick(time) { this.great.rotation.y = time * .7 }
}
export { prizes, stroke }
