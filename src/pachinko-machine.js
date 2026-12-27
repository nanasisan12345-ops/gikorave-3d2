// What the pachinko machines look like: cabinet, painted board, nails, balls and lamps, and the
// parts that move. Models come from tools/blender/pachinko.py, places from pachinko-plans.js.
import { T, canvas } from './art.js'
import { rich, richMaterial } from './rich.js'
import { R, ball, nailsOf, plans } from './pachinko-board.js'
import { models, valid } from './pachinko.js'
import { dayOf } from './den-plan.js'
import { paintCounter, paintScreen, size } from './pachinko-screen.js'
import { looks } from './pachinko-scenes.js'

export const S = .00165, height = 1.36
const place = (o, x, y, z = 0) => { o.position.set(x * S, height + y * S, z * S); return o }
// Bare geometry gets the colour and the finish that the shiny models carry.
function metal(geo, tint, rough, gloss = 1) {
  const n = geo.attributes.position.count, k = new T.Color(tint), c = new Float32Array(n * 3), f = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { c.set([k.r, k.g, k.b], i * 3); f.set([gloss, rough, 0], i * 3) }
  geo.setAttribute('color', new T.BufferAttribute(c, 3))
  geo.setAttribute('finish', new T.BufferAttribute(f, 3))
  return geo
}
// The painted board is a round sheet with a hole for the picture, which lies a little deeper.
function sheet({ screen: { x, y, w, h } }) {
  const r = R * S + .006, s = new T.Shape(), hole = new T.Path()
  s.absarc(0, 0, r, 0, Math.PI * 2)
  hole.setFromPoints([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => new T.Vector2((x + u * w / 2) * S, (y + v * h / 2) * S)))
  s.holes.push(hole)
  const geo = new T.ShapeGeometry(s, 72), { position: p, uv } = geo.attributes
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / r / 2 + .5, p.getY(i) / r / 2 + .5)
  return geo
}
let shared
const parts = () => shared ??= {
  faces: plans.map((plan, i) => ({ geo: sheet(plan), look: (map => new T.MeshStandardMaterial({ map, emissiveMap: map, roughness: .42, metalness: 0, fog: false, envMap: richMaterial().envMap, envMapIntensity: .28, emissive: '#ffffff', emissiveIntensity: .24 }))(looks[i].board()) })),
  nail: metal(new T.CylinderGeometry(1.1 * S, 1.1 * S, 19 * S, 8).rotateX(Math.PI / 2).translate(0, 0, 9.5 * S), '#ffdc86', .22),
  head: metal(new T.SphereGeometry(2.2 * S, 10, 6).scale(1, 1, .6).translate(0, 0, 19 * S), '#fff3cf', .16, .55),
  ball: metal(new T.SphereGeometry(ball * S, 20, 14), '#eef4ff', .12, .82),
  small: metal(new T.SphereGeometry(ball * S, 10, 7), '#eef4ff', .14, .82),
  steel: richMaterial({ envMapIntensity: 1.7 }),
  shine: new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, map: canvas(256, 256, (c, s) => {
    c.beginPath(); c.arc(s / 2, s / 2, s / 2 - 2, 0, 7); c.clip()
    const g = c.createLinearGradient(0, 0, s, s * .8)
    for (const [t, a] of [[.12, 0], [.2, .13], [.27, .10], [.28, 0], [.33, 0], [.34, .07], [.38, 0], [.8, 0], [.92, .05], [1, 0]]) g.addColorStop(t, 'rgba(255,250,235,' + a + ')')
    c.fillStyle = g; c.fillRect(0, 0, s, s)
  }) }),
}
const many = 40, trayful = 210, nailsMost = 260
export const trays = { upper: { x0: -.368, x1: .063, z0: .110, z1: .180, y: .905 }, lower: { x0: -.328, x1: .078, z0: .105, z1: .210, y: .735 } }

export class PachinkoMachine {
  group = new T.Group()
  glow = 1
  constructor(no) {
    const p = parts(), { group } = this, tail = ['', '2', '3'][no], plan = this.plan = plans[no], { wing, great } = plan.pockets, { screen } = plan
    this.model = models[no]
    this.style = looks[no]
    group.name = this.model.name
    this.no = no
    this.lampLook = richMaterial()
    const face = new T.Mesh(p.faces[no].geo, p.faces[no].look)
    face.position.set(0, height, .0015)
    group.add(rich('pachi-body' + tail), rich('pachi-field' + tail), this.lamps = rich('pachi-lamps' + tail, this.lampLook), face)
    this.nails = [p.nail, p.head].map(geo => new T.InstancedMesh(geo, p.steel, nailsMost))
    group.add(...this.nails)
    this.buttonLook = richMaterial()
    this.button = rich('pachi-button', this.buttonLook)
    this.buttonY = .959
    this.party = 0
    this.button.position.set(.190, .959, .1595)
    this.button.rotation.x = .30
    this.handle = rich('pachi-handle')
    this.handle.position.set(.285, .757, .176)
    this.wheels = [0, 1].map(() => rich('pachi-wheel' + tail))
    this.hammer(dayOf(Date.now()))
    this.wings = [-1, 1].map(s => place(rich('pachi-wing'), wing.x + s * 9.6, wing.y - 7))
    this.door = place(rich('pachi-door' + tail), great.x, great.y - 13.6, 11.2)
    group.add(this.button, this.handle, ...this.wheels, ...this.wings, this.door)
    // The petals of the tulips, two for each.
    this.petals = Object.entries(plan.pockets).filter(([, q]) => q.tulip).flatMap(([name, q]) => [-1, 1].map(s => { const o = place(rich('pachi-petal'), q.x + s * 7.6, q.y - 1); o.scale.x = s; group.add(o); return { o, s, name, at: 0 } }))
    // The great ornament waits behind the board over the picture.
    this.fallLook = richMaterial()
    this.fall = rich('pachi-fall' + tail, this.fallLook)
    group.add(this.fall)
    this.drop(0)
    // Picture in the middle and counter above.
    this.map = canvas(size.w, size.h, () => {}, true)
    const picture = new T.Mesh(new T.PlaneGeometry(screen.w * S, screen.h * S), new T.MeshBasicMaterial({ map: this.map, fog: false }))
    place(picture, screen.x, screen.y, -10.4)
    this.count = canvas(560, 168, () => {}, true)
    const counter = new T.Mesh(new T.PlaneGeometry(.585, .1755), new T.MeshBasicMaterial({ map: this.count, fog: false }))
    counter.position.set(0, 2.010, .0862)
    this.balls = new T.InstancedMesh(p.ball, p.steel, many)
    this.balls.frustumCulled = false
    this.balls.count = 0
    this.heap = new T.InstancedMesh(p.small, p.steel, trayful * 2)
    this.heap.frustumCulled = false
    const glass = new T.Mesh(new T.CircleGeometry(.360, 64), p.shine)
    glass.position.set(0, height, .052)
    glass.renderOrder = 4
    group.add(picture, counter, this.balls, this.heap, glass)
    this.fill(150 + no * 25, [40, 0, 90][no])
    this.show({ numbers: [{ at: 7 }, { at: 7 }, { at: [3, 5, 4][no % 3] }], holds: [] }, no)
    this.tally({ turns: [128, 41, 307][no % 3], wins: [6, 11, 3][no % 3] })
    this.wing(0)
    this.great(0)
  }
  // The nails of that day. A bent nail stands where it always stood and leans.
  hammer(day) {
    if (day === this.day) return
    this.day = day
    this.board = nailsOf(day, this.no)
    const { pins, wheels } = this.board, m = new T.Matrix4(), deep = (ball + 1.4) * S
    for (const nails of this.nails) {
      nails.count = Math.min(nailsMost, pins.length)
      pins.forEach(([x, y, bx, by], i) => i < nailsMost && nails.setMatrixAt(i, m.set(1, 0, bx * S / deep, (x - bx) * S, 0, 1, by * S / deep, height + (y - by) * S, 0, 0, 1, 0, 0, 0, 0, 1)))
      nails.instanceMatrix.needsUpdate = true
      nails.computeBoundingSphere()
    }
    wheels.forEach((w, i) => place(this.wheels[i], w.x, w.y))
  }
  show(look, time = 0) {
    paintScreen(this.map.image.getContext('2d'), look, time, this.style)
    this.map.needsUpdate = true
  }
  tally(v) {
    paintCounter(this.count.image.getContext('2d'), 560, 168, { ...v, no: this.no + 1 })
    this.count.needsUpdate = true
  }
  // Balls in the two trays, lying in rows and then on top of each other.
  fill(upper, lower) {
    const m = new T.Matrix4(), d = ball * S * 2.02
    let n = 0
    for (const [t, k] of [[trays.upper, upper], [trays.lower, lower]]) {
      const wide = Math.floor((t.x1 - t.x0) / d), deep = Math.floor((t.z1 - t.z0) / d)
      for (let i = 0; i < Math.min(k, trayful); i++) {
        const level = Math.floor(i / (wide * deep)), q = i % (wide * deep), a = Math.floor(q / deep), b = q % deep, off = level % 2 * d / 2
        const jig = Math.sin(i * 12.9) * d * .06
        m.makeTranslation(t.x0 + d * (a + .5) + off * .8 + jig, t.y + ball * S + level * d * .74, t.z1 - d * (b + .5) - off * .6 + jig)
        this.heap.setMatrixAt(n++, m)
      }
    }
    this.heap.count = n
    this.heap.instanceMatrix.needsUpdate = true
  }
  // Everything the visitor owns: two trays, then boxes on the floor beside the chair.
  stock(n) {
    this.fill(Math.min(trayful, n), Math.max(0, Math.min(trayful, n - trayful)))
    this.boxes(Math.min(4, Math.floor((n - trayful * 2) / 900)))
  }
  boxes(n) {
    this.pile ??= []
    while (this.pile.length < n) {
      const box = rich('pachi-box'), top = new T.InstancedMesh(parts().small, parts().steel, 24 * 14), m = new T.Matrix4(), i = this.pile.length
      for (let k = 0; k < 24 * 14; k++) top.setMatrixAt(k, m.makeTranslation(-.21 + (k % 24) * .0182 + (Math.floor(k / 24) % 2) * .008, .098 + .006 * Math.sin(k * 7.7), -.120 + Math.floor(k / 24) * .0183))
      top.frustumCulled = false
      box.position.set(-.49, i * .118, 1.0)
      box.add(top)
      this.group.add(box)
      this.pile.push(box)
    }
    this.pile.forEach((b, i) => { b.visible = i < n })
  }
  // Nobody sits here any more.
  rest(state) {
    this.balls.count = 0
    this.wing(0)
    this.great(0)
    this.drop(0)
    this.tulips({}, 1)
    this.handle.rotation.z = 0
    this.light(1)
    this.buttonLook.userData.glow.value = 1
    this.button.position.y = this.buttonY
    this.boxes(0)
    this.fill(150 + this.no * 25, 40)
    this.show({ numbers: valid(state, this.model).shown.map(at => ({ at })), holds: state.holds.map(h => h.tone) }, 0)
  }
  wing(open) { this.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * open * .95 }) }
  great(open) { this.door.rotation.x = open * 1.35 }
  // Petals that a ball has opened, or the next one shut.
  tulips(open, k) { for (const p of this.petals) { p.at += (+!!open[p.name] - p.at) * k; p.o.rotation.z = -p.s * p.at * .62 } }
  // The ornament: 0 out of sight, 1 in front of the picture. `turn` is what it does there.
  drop(v, turn = 0, glow = 1) {
    const { screen } = this.plan, up = screen.y + screen.h / 2 + [57, 52, 58][this.no]
    this.fall.visible = v > .004
    place(this.fall, screen.x, up + (screen.y - up) * v, -9.6 + 9 * Math.max(0, v - .75) * 4)
    this.fall.rotation.z = turn
    this.fallLook.userData.glow.value = glow
  }
  draw(field) {
    const m = new T.Matrix4()
    let n = 0
    for (const b of field.balls) if (n < many) this.balls.setMatrixAt(n++, m.makeTranslation(b.x * S, height + b.y * S, (ball + 1.4) * S))
    this.balls.count = n
    this.balls.instanceMatrix.needsUpdate = true
  }
  light(level) { this.lampLook.userData.glow.value = level }
  dispose() {
    if (this.gone) return
    this.gone = true
    for (const t of [this.map, this.count]) t.dispose()
    this.balls.dispose()
    for (const n of this.nails) n.dispose()
    for (const b of this.pile ?? []) b.children[0].dispose()
    this.heap.dispose()
  }
}
