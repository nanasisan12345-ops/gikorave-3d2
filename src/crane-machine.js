// What the crane game and the prize locker look like. Models come from tools/blender/crane.py,
// places and movement from crane.js. Every visitor sees their own pile and their own prizes.
import { T, canvas } from './art.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { angles, Crane, field, finger, gripped, home, hub, joint, R, swing, top } from './crane.js'
import { prizeIds, prizes } from './prizes.js'

export const floor = .86, stand = 1.20
const rail = 1.795, m = new T.Matrix4(), q = new T.Quaternion(), at = new T.Vector3(), one = new T.Vector3(1, 1, 1), up = new T.Vector3(0, 1, 0)
let shared
const parts = () => shared ??= {
  cloth: richMaterial({ envMapIntensity: .28 }),
  // Prizes that nobody has won yet are only a shape.
  shade: new T.MeshStandardMaterial({ color: '#4b4565', roughness: 1, metalness: 0, fog: false }),
  steel: new T.MeshStandardMaterial({ color: '#c3cad6', metalness: 1, roughness: .28, envMap: richMaterial().envMap, fog: false }),
  pane: new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending, map: canvas(256, 256, (c, s) => {
    const g = c.createLinearGradient(0, 0, s, s * .8)
    for (const [t, a] of [[0, .03], [.12, .03], [.2, .12], [.27, .10], [.28, .03], [.33, .03], [.34, .08], [.38, .03], [.8, .03], [.92, .06], [1, .03]]) g.addColorStop(t, 'rgba(235,248,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, s, s)
  }) }),
  beam: new T.MeshBasicMaterial({ color: '#ff9fc0', transparent: true, opacity: .20, depthWrite: false, fog: false, blending: T.AdditiveBlending }),
  spot: new T.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, map: canvas(128, 128, (c, s) => {
    c.lineWidth = 9
    c.strokeStyle = '#ff3f7a'
    c.beginPath(); c.arc(s / 2, s / 2, s * .40, 0, 7); c.stroke()
    c.fillStyle = '#ff3f7a'
    c.beginPath(); c.arc(s / 2, s / 2, s * .07, 0, 7); c.fill()
  }) }),
  flap: new T.MeshStandardMaterial({ color: '#ff9db4', transparent: true, opacity: .42, roughness: .2, metalness: 0, fog: false }),
}
// Several flat panes as one mesh. [x, y, z, width, height, turn around y, tilt]
function panes(list) {
  const pos = [], uv = [], index = [], v = new T.Vector3()
  list.forEach(([x, y, z, w, h, turn = 0, tilt = 0, area = [0, 0, 1, 1]], i) => {
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      v.set((a - .5) * w, (b - .5) * h, 0).applyEuler(new T.Euler(tilt, turn, 0, 'YXZ'))
      pos.push(v.x + x, v.y + y, v.z + z)
      uv.push(area[0] + a * (area[2] - area[0]), area[1] + b * (area[3] - area[1]))
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  return geo
}

export class CraneMachine {
  group = new T.Group()
  busy = false
  mine = true
  constructor() {
    const p = parts(), { group } = this, half = Math.PI / 2
    group.name = 'まるぬいキャッチ'
    this.lampLook = richMaterial()
    group.add(rich('crane-body'), this.lamps = rich('crane-lamps', this.lampLook))
    this.rail = rich('crane-rail')
    this.cart = rich('crane-cart')
    this.hub = new T.Group()
    this.hub.add(rich('crane-hub'))
    this.fingers = angles.map(a => {
      const turn = new T.Group(), f = rich('crane-finger')
      turn.rotation.y = -a
      f.position.set(joint[0], joint[1], 0)
      turn.add(f)
      this.hub.add(turn)
      return f
    })
    this.pole = new T.Mesh(new T.CylinderGeometry(.011, .011, 1, 12).translate(0, .5, 0), p.steel)
    this.stick = rich('crane-stick')
    this.buttonLook = richMaterial()
    this.button = rich('crane-press', this.buttonLook)
    // Both stand on the slope of the deck.
    const deck = new T.Group()
    deck.position.set(0, .896, .592)
    deck.rotation.x = Math.atan2(.068, .245)
    this.stick.position.set(-.21, .008, 0)
    this.button.position.set(.12, .008, 0)
    deck.add(this.stick, this.button)
    this.flap = new T.Mesh(new T.PlaneGeometry(.262, .232).translate(0, -.116, 0), p.flap)
    this.flap.position.set(home.x, .536, .432)
    group.add(this.rail, this.cart, this.hub, this.pole, deck, this.flap)
    // The pile: one instanced mesh for every kind there is.
    const round = new T.Sphere(new T.Vector3(0, floor + .4, 0), 1.2)
    this.pile = Object.fromEntries(prizeIds.map(id => {
      const mesh = new T.InstancedMesh(richGeometry('plush-' + id), p.cloth, 26)
      mesh.boundingSphere = round
      mesh.count = 0
      mesh.visible = false
      group.add(mesh)
      return [id, mesh]
    }))
    this.glass = new T.Mesh(panes([
      [0, 1.40, .447, 1.0, .90], [-.516, 1.36, 0, .82, .96, -half], [.516, 1.36, 0, .82, .96, half],
      [(field.chute.x - field.w) / 2, floor + field.fence / 2, field.chute.z, field.chute.x + field.w, field.fence], [field.chute.x, floor + field.fence / 2, (field.d + field.chute.z) / 2, field.d - field.chute.z, field.fence, half],
    ]), p.pane)
    this.glass.renderOrder = 4
    this.beam = new T.Mesh(new T.CylinderGeometry(.006, .006, 1, 8, 1, true).translate(0, -.5, 0), p.beam)
    this.spot = new T.Mesh(new T.PlaneGeometry(.13, .13).rotateX(-half), p.spot)
    this.beam.renderOrder = 2
    this.spot.renderOrder = 3
    this.trophy = new T.Mesh(richGeometry('plush-white'), p.cloth)
    this.trophy.visible = false
    group.add(this.glass, this.beam, this.spot, this.trophy)
    this.crane = new Crane({ random: seeded(5) })
    this.lean = { x: 0, z: 0 }
    this.aim(false)
    this.draw()
  }
  // The purse of the visitor says how the pile was left.
  connect(purse) {
    this.purse = purse
    if (!this.busy) this.load()
  }
  load() {
    const { crane, prizes } = this.purse?.() ?? {}
    if (crane) this.crane = new Crane({ saved: crane, own: prizes })
    this.draw()
  }
  aim(on) { this.beam.visible = this.spot.visible = on }
  // Where the light from the claw falls: the top of what lies below.
  under() {
    const { claw, balls } = this.crane
    let y = 0
    for (const b of balls) { const d = Math.hypot(b.x - claw.x, b.z - claw.z); if (d < R) y = Math.max(y, b.y + Math.sqrt(R * R - d * d)) }
    return y
  }
  place({ x, y, z, open }, lean = this.lean) {
    this.rail.position.set(0, rail, z)
    this.cart.position.set(x, rail - .006, z)
    this.hub.position.set(x, floor + y, z)
    this.hub.rotation.set(-lean.z, 0, lean.x)
    this.pole.position.set(x, floor + y + .07, z)
    this.pole.scale.y = Math.max(.01, rail - .055 - floor - y - .07)
    for (const f of this.fingers) f.rotation.z = open * swing
  }
  draw() {
    const { crane } = this, n = {}
    this.place(crane.claw)
    for (const b of crane.balls) {
      const i = n[b.id] = (n[b.id] ?? -1) + 1
      if (i < 26) this.pile[b.id].setMatrixAt(i, m.compose(at.set(b.x, floor + b.y, b.z), q.set(...b.q), one))
    }
    for (const id of prizeIds) {
      const mesh = this.pile[id], count = (n[id] ?? -1) + 1
      mesh.count = count
      mesh.visible = count > 0
      if (count) mesh.instanceMatrix.needsUpdate = true
    }
    if (this.spot.visible) {
      const y = this.under(), { claw } = crane
      this.beam.position.set(claw.x, floor + claw.y - hub, claw.z)
      this.beam.scale.y = Math.max(.01, claw.y - hub - y)
      this.spot.position.set(claw.x, floor + y + .006, claw.z)
    }
  }
  // The prize comes out of the door, grows and turns in front of the glass. t from 0 to 1.
  show(id, t = 0) {
    this.trophy.visible = !!id
    if (!id) return
    this.trophy.geometry = richGeometry('plush-' + id)
    const a = Math.min(1, t / .25), b = Math.min(1, Math.max(0, (t - .15) / .35)), e = b * b * (3 - 2 * b)
    this.trophy.position.set(home.x * (1 - e), .42 + (1.44 - .42) * e, .30 + a * .28 + e * .34)
    this.trophy.scale.setScalar(1 + e * 1.15)
    this.trophy.rotation.set(-.10 * e, Math.sin(Math.max(0, t - .5) * 5) * .5 + (1 - e) * 5, 0)
    this.flap.rotation.x = -Math.sin(Math.min(1, t / .5) * Math.PI) * 1.25
  }
  light(time, fever = 0) {
    this.lampLook.userData.glow.value = fever ? .55 + .9 * (Math.sin(time * 16) > 0) : .85 + .35 * Math.sin(time * 2.6)
    this.buttonLook.userData.glow.value = this.busy ? .55 + .45 * Math.sin(time * 6) : .7
  }
  // Nobody plays: the claw goes for a little walk above the pile.
  tick(time) {
    if (this.busy) return
    this.light(time)
    this.place({ x: Math.sin(time * .31) * .24, y: top + Math.sin(time * .9) * .012, z: Math.sin(time * .43 + 1) * .16, open: .8 + .2 * Math.sin(time * .7) }, { x: Math.cos(time * .31) * .05, z: 0 })
  }
  dispose() {
    if (this.gone) return
    this.gone = true
    for (const id of prizeIds) this.pile[id].dispose()
    for (const o of [this.glass, this.beam, this.spot, this.pole, this.flap]) o.geometry.dispose()
  }
}
export function seeded(n) {
  return () => (n = n * 16807 % 2147483647) / 2147483647
}

/* ------- the locker */
const cell = { w: .53, h: .50, top: 1.56, front: .21 }
export const cells = prizes.map((p, i) => ({ id: p.id, x: (i % 4 - 1.5) * cell.w, y: cell.top - Math.floor(i / 4) * cell.h }))
const big = 1.42, name = { w: .34, h: .066 }
export class PrizeLocker {
  group = new T.Group()
  mine = true
  constructor() {
    this.group.name = '自分の景品ロッカー'
    const p = parts()
    this.map = canvas(1024, 768, () => {}, true)
    this.names = new T.Mesh(panes(cells.map((c, i) => [c.x, c.y - cell.h / 2, cell.front + .004, name.w, name.h, 0, 0, [(i % 2) / 2, 1 - (Math.floor(i / 2) + 1) / 6, (i % 2 + 1) / 2, 1 - Math.floor(i / 2) / 6]])), new T.MeshBasicMaterial({ map: this.map, fog: false }))
    this.glass = new T.Mesh(panes(cells.map(c => [c.x, c.y, cell.front - .012, .44, .40])), p.pane)
    this.glass.renderOrder = 4
    this.own = new T.Mesh(new T.BufferGeometry(), p.cloth)
    this.lack = new T.Mesh(new T.BufferGeometry(), p.shade)
    this.group.add(rich('locker-body'), this.names, this.own, this.lack, this.glass)
    this.show({})
  }
  connect(purse) {
    this.purse = purse
    this.tick()
  }
  // Read again when the town has sent another shelf.
  tick() {
    const now = this.purse?.()?.prizes
    if (now && now !== this.seen) { this.seen = now; this.show(now) }
  }
  show(own) {
    const text = JSON.stringify(own)
    if (text === this.shown) return
    this.shown = text
    for (const [mesh, some] of [[this.own, true], [this.lack, false]]) {
      const list = cells.filter(c => !!own[c.id] === some)
      mesh.geometry.dispose()
      mesh.visible = list.length > 0
      if (list.length) mesh.geometry = together(list.map(c => [richGeometry('plush-' + c.id), m.compose(at.set(c.x, c.y - .200 + R * big, -.03), q.setFromAxisAngle(up, c.x * -.30), one.set(big, big, big)).clone()]))
      one.set(1, 1, 1)
    }
    const c = this.map.image.getContext('2d')
    prizes.forEach((p, i) => {
      const x = i % 2 * 512, y = Math.floor(i / 2) * 128, n = own[p.id]
      c.fillStyle = n ? '#fffaf0' : '#cdb491'
      c.fillRect(x, y, 512, 128)
      if (n && p.rare) { c.fillStyle = p.rare > 1 ? '#f2b63c' : '#8f8ae6'; c.fillRect(x, y, 512, 12); c.fillRect(x, y + 116, 512, 12) }
      c.fillStyle = n ? '#3a2a22' : '#4f3a26'
      c.textBaseline = 'middle'
      c.textAlign = n ? 'left' : 'center'
      c.font = '800 66px "Yu Gothic",Meiryo,sans-serif'
      if (!n) return c.fillText('？？？', x + 256, y + 68)
      c.fillText(p.name, x + 24, y + 68, 330)
      c.textAlign = 'right'
      c.fillText('×' + Math.min(n, 999), x + 490, y + 68, 130)
    })
    this.map.needsUpdate = true
  }
  dispose() {
    if (this.gone) return
    this.gone = true
    this.map.dispose()
    this.names.material.dispose()
    for (const o of [this.names, this.glass, this.own, this.lack]) o.geometry.dispose()
  }
}
// Shiny models in several places as one mesh.
function together(list) {
  const geo = new T.BufferGeometry(), v = new T.Vector3(), n3 = new T.Matrix3(), total = list.reduce((n, [g]) => n + g.attributes.position.count, 0)
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), color = new Uint16Array(total * 3), fin = new Uint8Array(total * 3), index = []
  let a = 0
  for (const [g, mat] of list) {
    const { position, normal, color: c, finish } = g.attributes, k = position.count
    n3.getNormalMatrix(mat)
    for (let i = 0; i < k; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mat).toArray(pos, (a + i) * 3)
      v.fromBufferAttribute(normal, i).applyMatrix3(n3).normalize().toArray(nor, (a + i) * 3)
    }
    if (c.array instanceof Uint16Array) { color.set(c.array, a * 3); fin.set(finish.array, a * 3) } else color.fill(40000, a * 3, (a + k) * 3)
    for (const i of g.index.array) index.push(a + i)
    a += k
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.BufferAttribute(nor, 3))
  geo.setAttribute('color', new T.BufferAttribute(color, 3, true))
  geo.setAttribute('finish', new T.BufferAttribute(fin, 3, true))
  geo.setIndex(index)
  return geo
}
export { gripped }
