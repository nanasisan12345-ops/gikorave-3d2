// One card table in the room: walnut and leather (tools/blender/cards.py), printed cloth, chairs for
// four to eight, and the cards as everybody in the room may see them. Hands are held with their
// backs to the table; the page never knows more than their number.
import { T, half, flat, canvas } from './art.js'
import { rich, richGeometry, richMaterial, richUnion } from './rich.js'
import { felt } from './chips.js'
import { back, cardShape, cellOf, inks, sheet, size } from './card-faces.js'

export const wide = 1.06, pitch = .72, top = .764
// Where both tables stand, in room coordinates.
export const places = [{ x: -5.75, z: -1.35 }, { x: -5.75, z: 3.5 }]
export const rows = n => Math.ceil((n - 2) / 2)
export const long = n => wide + (rows(n) - 1) * pitch
const out = .33
// The chairs, from the end near the front wall round to the right. `dir` looks at the table.
export function chairs(n) {
  const east = rows(n), west = n - 2 - east, end = long(n) / 2 + out, side = wide / 2 + out, along = (i, k) => (i - (k - 1) / 2) * pitch
  return [
    { x: 0, z: end, dir: Math.PI },
    ...Array.from({ length: east }, (_, i) => ({ x: side, z: along(east - 1 - i, east), dir: -half })),
    { x: 0, z: -end, dir: 0 },
    ...Array.from({ length: west }, (_, i) => ({ x: -side, z: along(i, west), dir: half })),
  ]
}
// What nobody can walk through, as [w, d] around the middle of the table.
export const footprint = n => [[wide, long(n)], [2 * (wide / 2 + out + .27), rows(n) * pitch - .06], [.60, long(n) + 2 * (out + .27)]]
// Where somebody stands who gets up: in the aisle, never between a chair and the wall.
export const beside = c => ({ x: wide / 2 + out + .72, z: c.z * .9 })

function cloth(t, n) {
  const w = wide - .238, d = long(n) - .238, map = felt(w, d, n > 4 ? 560 : 800, (c, m) => {
    const W = w * m, D = d * m
    // The weave of the cloth.
    for (let i = 0; i < W; i += 3) { c.fillStyle = i % 2 ? '#ffffff08' : '#0000000b'; c.fillRect(i, 0, 1, D) }
    for (let i = 0; i < D; i += 3) { c.fillStyle = i % 2 ? '#ffffff08' : '#0000000b'; c.fillRect(0, i, W, 1) }
    c.strokeStyle = '#e9cf94'; c.lineWidth = .0035 * m
    c.beginPath(); c.roundRect(.04 * m, .04 * m, W - .08 * m, D - .08 * m, .17 * m); c.stroke()
    c.globalAlpha = .5; c.lineWidth = .0015 * m
    c.beginPath(); c.roundRect(.05 * m, .05 * m, W - .10 * m, D - .10 * m, .16 * m); c.stroke()
    c.globalAlpha = 1
    // The seams where the table opens.
    c.fillStyle = '#0000003a'
    if (n > 4) for (const s of [-1, 1]) c.fillRect(0, D / 2 + s * (long(n) - wide) / 2 * m, W, .0025 * m)
    c.fillStyle = '#e9cf94'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (const turn of [0, Math.PI]) {
      c.save(); c.translate(W / 2, D / 2); c.rotate(turn)
      c.font = `700 ${.036 * m}px Georgia,"Yu Mincho",serif`
      c.fillText(t ? 'U N O' : '大 貧 民', 0, D / 2 - .078 * m)
      c.restore()
    }
    c.translate(W / 2, D / 2)
    if (t) return
    c.globalAlpha = .55
    c.lineWidth = .002 * m; c.beginPath(); c.arc(0, 0, .245 * m, 0, 7); c.stroke()
    c.font = `${.05 * m}px "Segoe UI Symbol",sans-serif`
    ;['♠', '♥', '♣', '♦'].forEach((s, i) => { c.save(); c.rotate(i * half); c.fillText(s + '\uFE0E', 0, -.245 * m); c.restore() })
  }, t ? '#16315e' : '#0f4a35')
  const r = .22, shape = new T.Shape(), x = w / 2, y = d / 2
  shape.moveTo(-x + r, -y); shape.lineTo(x - r, -y); shape.absarc(x - r, -y + r, r, -half, 0); shape.lineTo(x, y - r); shape.absarc(x - r, y - r, r, 0, half); shape.lineTo(-x + r, y); shape.absarc(-x + r, y - r, r, half, Math.PI); shape.lineTo(-x, -y + r); shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
  const geo = new T.ShapeGeometry(shape, 8), at = geo.attributes.position
  for (let i = 0; i < at.count; i++) geo.attributes.uv.setXY(i, at.getX(i) / w + .5, at.getY(i) / d + .5)
  geo.rotateX(-half)
  return new T.Mesh(geo, new T.MeshBasicMaterial({ map, fog: false }))
}
function tableModel(n) {
  const gap = long(n) - wide, m = new T.Matrix4()
  return richUnion('card-table-' + rows(n), [
    ['card-end', m.clone().makeTranslation(0, 0, gap / 2)],
    ['card-end', m.clone().makeRotationY(Math.PI).setPosition(0, 0, -gap / 2)],
    ...gap ? [['card-leaf', m.clone().makeScale(1, 1, gap).setPosition(0, 0, -gap / 2)]] : [],
  ])
}
// Two arrows round the middle: the colour that has to be followed and which way it goes.
const ring = () => new T.Mesh(new T.PlaneGeometry(.84, .84).rotateX(-half), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: canvas(512, 512, (c, s) => {
  c.clearRect(0, 0, s, s)
  c.translate(s / 2, s / 2)
  c.strokeStyle = c.fillStyle = '#fff'
  c.lineWidth = 26
  for (const turn of [0, Math.PI]) {
    c.save(); c.rotate(turn)
    c.beginPath(); c.arc(0, 0, 214, .32, Math.PI - .36); c.stroke()
    c.beginPath(); c.moveTo(250, 104); c.lineTo(214, 4); c.lineTo(158, 92); c.closePath(); c.fill()
    c.restore()
  }
}) }))
const glow = () => new T.Mesh(new T.PlaneGeometry(.52, .34).rotateX(-half), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, color: '#ffd36a', blending: T.AdditiveBlending, map: canvas(128, 128, (c, s) => {
  const g = c.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2)
  g.addColorStop(0, '#fff'); g.addColorStop(1, '#0000')
  c.clearRect(0, 0, s, s); c.fillStyle = g; c.fillRect(0, 0, s, s)
}) }))
function cardMaterial(map) {
  const m = richMaterial({ map, envMapIntensity: .55 }), base = m.onBeforeCompile
  m.onBeforeCompile = shader => {
    base(shader)
    // What makes it readable in a dim room comes from the print, not from white.
    shader.fragmentShader = shader.fragmentShader.replace('totalEmissiveRadiance+=vColor*', 'totalEmissiveRadiance+=diffuseColor.rgb*')
    shader.vertexShader = 'attribute float side;attribute float face;\n' + shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
float cell=side>.5?${back}.:face;vMapUv=vec2((mod(cell,8.)+uv.x)/8.,1.-(floor(cell/8.)+uv.y)/7.);`)
  }
  m.customProgramCacheKey = () => 'rich-card'
  return m
}
let shape
const most = 190, jitter = i => (Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5) % 1) - .5
const q1 = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s1 = new T.Vector3(), m4 = new T.Matrix4()

export class CardStage {
  group = new T.Group()
  constructor(t) {
    this.t = t
    this.group.name = t ? 'UNOのテーブル' : '大貧民のテーブル'
    this.body = rich('card-end')
    this.chairs = new T.InstancedMesh(richGeometry('card-chair'), this.body.material, 8)
    this.chairs.frustumCulled = false
    const geo = (shape ??= cardShape()).clone()
    this.face = new T.InstancedBufferAttribute(new Float32Array(most), 1)
    geo.setAttribute('face', this.face)
    this.cards = new T.InstancedMesh(geo, cardMaterial(sheet(t).map), most)
    this.cards.frustumCulled = false
    this.cards.count = 0
    this.lamp = rich('card-lamp')
    this.lamp.position.y = 2.1
    this.turn = glow()
    this.turn.position.y = top + .003
    this.turn.visible = false
    this.group.add(this.body, this.chairs, this.cards, this.lamp, this.turn)
    if (t) {
      this.ring = ring()
      this.ring.position.y = top + .0025
      this.ring.visible = false
      this.group.add(this.ring)
    }
    Object.assign(this, { pile: [], fly: [], dead: 0, deck: 0, hands: [], yaw: half, own: -1, playing: false, big: 1, spin: 0, last: 0, serial: 0, state: null, dirty: true })
    this.resize(4)
  }
  resize(n) {
    if (this.n === n) return
    this.n = n
    this.body.geometry = tableModel(n)
    this.dropCloth()
    this.cloth = cloth(this.t, n)
    this.cloth.position.y = top
    this.group.add(this.cloth)
    this.seats = chairs(n)
    this.chairs.count = n
    this.setChairs()
    this.onresize?.(n)
    this.dirty = true
  }
  // Who sits between the eye and the table, on the side it is seen from.
  before(i) {
    const c = this.seats[i], s = Math.sin(this.yaw), z = Math.cos(this.yaw)
    return this.playing && !!c && i !== this.own && c.x * s + c.z * z > (Math.abs(s) > .5 ? wide : long(this.n)) / 2 + .1
  }
  // The own chair is left out for whoever looks from it.
  setChairs() {
    this.seats.forEach((c, i) => this.chairs.setMatrixAt(i, this.playing && i === this.own || this.before(i) ? m4.makeScale(0, 0, 0) : m4.makeRotationY(c.dir).setPosition(c.x, 0, c.z)))
    this.chairs.instanceMatrix.needsUpdate = true
  }
  dropCloth() {
    if (!this.cloth) return
    this.cloth.removeFromParent()
    this.cloth.geometry.dispose()
    this.cloth.material.map.dispose()
    this.cloth.material.dispose()
  }
  // `state` is what the town tells everybody; `quiet`: only show how it stands, without the way there.
  show(state, quiet) {
    const was = this.state, g = state?.game, before = was?.game
    this.state = state
    this.resize(state?.size ?? 4)
    this.dirty = true
    const fresh = !before || !g || g.ply < before.ply || quiet
    if (fresh) Object.assign(this, { pile: [], fly: [], dead: 0 })
    this.hands = g ? g.count : []
    this.deck = this.t && g ? g.deck : 0
    if (this.ring) this.ring.visible = !!g && state.phase !== 'wait'
    if (!g) return
    if (this.t) {
      if (fresh) this.lay([g.top], -1, true)
      else if (state.last?.k === 'play' && g.ply !== before.ply) this.lay(state.last.cards, state.last.s)
      if (!fresh) for (const { s, n } of g.ply !== before.ply ? g.drawn : []) for (let i = 0; i < Math.min(n, 6); i++) this.deal(s, i * .11)
      if (state.last?.k === 'deal' && !quiet && (fresh || g.ply < before.ply)) this.opening(7)
      return
    }
    if (fresh) {
      if (g.field) this.lay(g.field.cards, g.field.by, true)
      if (state.last?.k === 'deal' && !quiet) this.opening(5)
    } else if (state.last?.cards && g.ply !== before.ply) {
      this.lay(state.last.cards, state.last.s)
      if (!g.field) this.sweep = .95
    } else if (!g.field && before.field) this.sweep = .55
  }
  opening(n) { for (let i = 0; i < n; i++) for (let s = 0; s < this.n; s++) this.deal(s, (i * this.n + s) * (.9 / n / this.n)) }
  hold(i) {
    const c = this.seats[i], d = .27
    return { x: c.x + Math.sin(c.dir) * d, y: 1.04, z: c.z + Math.cos(c.dir) * d, dir: c.dir }
  }
  deal(s, wait) {
    const to = this.hold(s), from = this.spot(this.t ? -.145 : 0, 0)
    this.fly.push({ face: back, wait, t: 0, from: { x: from.x, y: top + .05, z: from.z }, to, dir: to.dir })
  }
  // From the middle as the viewer sees it to the table.
  spot(x, z, big = this.big) {
    x *= big
    z *= big
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw)
    return { x: c * x + s * z, z: c * z - s * x }
  }
  lay(cards, seat, still) {
    const n = cards.length, step = n < 2 ? 0 : Math.min(.074, .38 / (n - 1)), from = seat >= 0 ? this.hold(seat) : null, turn = jitter(++this.serial) * .24, shift = this.t ? .09 : jitter(this.serial + 7) * .05, deep = this.t ? 0 : jitter(this.serial + 13) * .07
    cards.forEach((c, i) => {
      const card = { face: cellOf(this.t, c), lx: shift + (i - (n - 1) / 2) * step, lz: deep, turn: turn + (this.t ? 0 : (i - (n - 1) / 2) * -.035), wait: still ? 0 : i * .05, t: still || !from ? 1 : 0, from, order: this.serial * 30 + i }
      this.pile.push(card)
    })
    const keep = this.t ? 5 : 22
    if (this.pile.length > keep) { this.dead += this.pile.length - keep; this.pile.splice(0, this.pile.length - keep) }
  }
  clear() { this.show(null) }
  // Seen from this chair (or from outside), with the own hand on the page instead of the table.
  watch(yaw, mine, playing) {
    if (this.yaw === yaw && this.own === mine && this.playing === playing) return
    // What lies in the middle is printed larger for those who play.
    Object.assign(this, { yaw, own: mine, playing, big: playing ? 1.42 : 1, dirty: true })
    this.setChairs()
    this.lamp.visible = !playing
  }
  tick(time) {
    const dt = Math.min(.1, Math.max(0, time - this.last))
    this.last = time
    const g = this.state?.game, on = g && this.state.phase === 'play' && g.turn >= 0
    this.turn.visible = !!on
    if (on) {
      const c = this.seats[g.turn], d = .47
      this.turn.position.x = c.x + Math.sin(c.dir) * d
      this.turn.position.z = c.z + Math.cos(c.dir) * d
      this.turn.rotation.y = c.dir
      this.turn.material.opacity = .62 + .3 * Math.sin(time * 5)
    }
    if (this.ring?.visible) {
      this.ring.material.color.set(inks[g.color] ?? '#fff')
      this.ring.rotation.y -= dt * .55 * g.dir
      this.ring.scale.set(g.dir, 1, 1)
    }
    if (this.sweep > 0 && (this.sweep -= dt) <= 0) {
      this.dead += this.pile.length
      for (const c of this.pile) this.fly.push({ face: c.face, flat: true, wait: 0, t: 0, from: { ...this.spot(c.lx, c.lz), y: top + .01 }, to: { ...this.spot(-.27, -.27, 1), y: top + .012 } })
      this.pile = []
      this.dirty = true
    }
    const moving = this.fly.length || this.pile.some(c => c.t < 1)
    if (!moving && !this.dirty) return
    this.dirty = false
    let k = 0
    const put = (face, x, y, z, turn, thick = 1, s = 1) => {
      if (k >= most) return
      this.face.array[k] = face
      this.cards.setMatrixAt(k++, m4.compose(v.set(x, y, z), turn, s1.set(s, thick, s)))
    }
    const flat = (a, over) => q1.setFromEuler(e.set(0, a, over ? Math.PI : 0, 'YXZ'))
    // Stacks: what is still to be drawn, and what has been played.
    if (this.deck) { const h = Math.min(.055, this.deck * .00052), p = this.spot(-.145, 0); put(back, p.x, top + .001 + h / 2, p.z, flat(this.yaw + .05, true), h / size.h, this.big) }
    const old = Math.min(.05, this.dead * .00052)
    if (old) { const p = this.t ? this.spot(.09, 0) : this.spot(-.27, -.27, 1); put(back, p.x, top + .001 + old / 2, p.z, flat(this.yaw - .3, true), old / size.h, this.t ? this.big : .9) }
    const base = top + .0016 + (this.t ? old : 0)
    this.pile.forEach((c, i) => {
      if (c.wait > 0) c.wait -= dt
      else c.t = Math.min(1, c.t + dt * 3.4)
      const p = this.spot(c.lx, c.lz), y = base + i * .0013, w = 1 - (1 - c.t) ** 3
      if (c.t >= 1) return put(c.face, p.x, y, p.z, flat(this.yaw + c.turn), 1, this.big)
      const f = c.from
      // It leaves the hand upright and turns over on the way down.
      q2.setFromEuler(e.set(half * .72, f.dir, 0, 'YXZ'))
      put(c.face, f.x + (p.x - f.x) * w, f.y + (y - f.y) * w + .10 * Math.sin(Math.PI * c.t), f.z + (p.z - f.z) * w, q2.slerp(flat(this.yaw + c.turn), w), 1, .8 + (this.big - .8) * w)
    })
    this.fly = this.fly.filter(c => {
      if ((c.wait -= dt) > 0) return true
      c.t += dt * (c.flat ? 2.6 : 3.2)
      if (c.t >= 1) { this.dirty = true; return false }
      const w = c.t * c.t * (3 - 2 * c.t), at = n => c.from[n] + (c.to[n] - c.from[n]) * w
      put(c.face, at('x'), at('y') + .06 * Math.sin(Math.PI * c.t), at('z'), c.flat ? q1.setFromEuler(e.set(0, this.yaw, Math.PI * w, 'YXZ')) : q2.setFromEuler(e.set(0, this.yaw, Math.PI, 'YXZ')).slerp(q1.setFromEuler(e.set(half * .72, c.dir, 0, 'YXZ')), w), 1, this.big + ((c.flat ? .9 : .8) - this.big) * w)
      return true
    })
    // Fans in the hands: faces to the holder, backs to the table.
    this.hands.forEach((n, i) => {
      if (this.playing && i === this.own) return
      const show = Math.min(n, 13), h = this.hold(i), spread = Math.min(.15, 1.25 / Math.max(1, show))
      for (let j = 0; j < show; j++) {
        const a = (j - (show - 1) / 2) * spread, r = .19, side = Math.sin(a) * r, up = Math.cos(a) * r - r + .02
        q2.setFromEuler(e.set(half * .78, h.dir, 0, 'YXZ')).multiply(q1.setFromAxisAngle(v.set(0, 1, 0), a))
        const depth = j * .0016
        put(back, h.x + Math.cos(h.dir) * side + Math.sin(h.dir) * depth, h.y + up, h.z - Math.sin(h.dir) * side + Math.cos(h.dir) * depth, q2, 1, .8)
      }
    })
    this.cards.count = k
    this.cards.instanceMatrix.needsUpdate = this.face.needsUpdate = true
  }
  dispose() {
    if (this.gone) return
    this.gone = true
    this.dropCloth()
    this.chairs.dispose()
    this.cards.geometry.dispose()
    this.cards.material.dispose()
    this.cards.dispose()
    for (const m of [this.turn, this.ring]) if (m) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose() }
  }
}
// A framed board on the wall behind a table.
export const board = t => flat(0xffffff, { map: canvas(640, 220, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, t ? '#1d3f7c' : '#14593f'); g.addColorStop(1, t ? '#10264d' : '#0b3626')
  c.fillStyle = g; c.fillRect(0, 0, w, h)
  c.strokeStyle = '#e9cf94'; c.lineWidth = 5; c.strokeRect(14, 14, w - 28, h - 28)
  const { map } = sheet(t), a = map.image.width / 8, b = map.image.height / 7, cells = t ? [7, 13 + 10, 26 + 3, 39 + 11] : [44, 49, 38, 52]
  cells.forEach((cell, i) => { c.save(); c.translate(118 + (i - 1.5) * 30, 124); c.rotate((i - 1.5) * .2); c.shadowColor = '#0009'; c.shadowBlur = 8; c.drawImage(map.image, cell % 8 * a, Math.floor(cell / 8) * b, a, b, -46, -64, 92, 129); c.restore() })
  c.fillStyle = '#ffeec4'; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.font = t ? '900 96px "Arial Black",Arial,sans-serif' : '800 92px "Yu Mincho","Hiragino Mincho ProN",serif'
  c.fillText(t ? 'UNO' : '大貧民', 414, 92)
  c.font = '700 27px "Yu Gothic",Meiryo,sans-serif'; c.fillText('4〜8人　空席はNPCが入ります', 414, 164, 390)
}) })
