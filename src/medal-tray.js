// Medals that fall into a bin, bounce, slide off the heap and come to rest. The heap is
// a small height map, so hundreds can lie there while only the moving ones cost time.
import { T } from './art.js'

export const medal = { radius: .0425, thick: .0105 }
const cell = .02, up = new T.Vector3(0, 1, 0), face = new T.Vector3(0, 0, 1)
const flat = new T.Quaternion().setFromUnitVectors(face, up), scratch = new T.Quaternion(), normal = new T.Vector3(), matrix = new T.Matrix4(), one = new T.Vector3(1, 1, 1)

export class MedalTray {
  constructor({ x0, x1, z0, z1, floor, rim }, limit, random = Math.random) {
    Object.assign(this, { x0, x1, z0, z1, floor, limit, random, top: rim + .085 })
    this.nx = Math.ceil((x1 - x0) / cell)
    this.nz = Math.ceil((z1 - z0) / cell)
    this.heap = new Float32Array(this.nx * this.nz)
    this.items = []
    this.clear()
  }
  clear() {
    this.items.length = 0
    this.heap.fill(this.floor)
    this.dirty = true
  }
  at(x, z) {
    const i = Math.min(this.nx - 1, Math.max(0, Math.floor((x - this.x0) / cell))), j = Math.min(this.nz - 1, Math.max(0, Math.floor((z - this.z0) / cell)))
    return this.heap[i * this.nz + j]
  }
  // Where a flat medal would rest: the middle counts fully, the rim only in part.
  rest(x, z) {
    const r = medal.radius * .72, c = this.at(x, z), sides = [this.at(x + r, z), this.at(x - r, z), this.at(x, z + r), this.at(x, z - r)]
    return Math.max(c, ...sides.map(v => c + (v - c) * .5))
  }
  slope(x, z) {
    const r = medal.radius
    return [(this.at(x + r, z) - this.at(x - r, z)) / (2 * r), (this.at(x, z + r) - this.at(x, z - r)) / (2 * r)]
  }
  hold(p) {
    const r = medal.radius + .004
    p.x = Math.min(this.x1 - r, Math.max(this.x0 + r, p.x))
    p.z = Math.min(this.z1 - r, Math.max(this.z0 + r, p.z))
  }
  // The heap stays a mound: high in the middle, just over the rim at the edges.
  most(x, z) {
    const u = (x - (this.x0 + this.x1) / 2) / (this.x1 - this.x0) * 2, v = (z - (this.z0 + this.z1) / 2) / (this.z1 - this.z0) * 2
    return this.top - .075 * Math.min(1, u * u * .8 + v * v * .7)
  }
  stamp(p, sx = 0, sz = 0) {
    const r = medal.radius * .92, y = p.y + medal.thick * .42
    for (let i = Math.max(0, Math.floor((p.x - r - this.x0) / cell)); i <= Math.min(this.nx - 1, Math.floor((p.x + r - this.x0) / cell)); i++)
      for (let j = Math.max(0, Math.floor((p.z - r - this.z0) / cell)); j <= Math.min(this.nz - 1, Math.floor((p.z + r - this.z0) / cell)); j++) {
        const dx = this.x0 + (i + .5) * cell - p.x, dz = this.z0 + (j + .5) * cell - p.z
        if (dx * dx + dz * dz > r * r) continue
        const at = i * this.nz + j
        this.heap[at] = Math.max(this.heap[at], Math.min(this.most(p.x + dx, p.z + dz), y + dx * sx + dz * sz))
      }
  }
  settle(m) {
    const { p } = m
    // Roll down to a lower place before lying still.
    for (let n = 0; n < 7; n++) {
      const [a, b] = this.slope(p.x, p.z), s = Math.hypot(a, b)
      if (s < .38) break
      p.x -= a / s * .016
      p.z -= b / s * .016
      this.hold(p)
    }
    let [a, b] = this.slope(p.x, p.z)
    const s = Math.hypot(a, b), steep = .5
    if (s > steep) { a *= steep / s; b *= steep / s }
    const lies = this.rest(p.x, p.z) + medal.thick * .5, most = this.most(p.x, p.z)
    if (lies > most - .004 && this.random() < .55) {
      // The bin is full here: over the front edge it goes.
      m.spill = true
      m.v.set((this.random() - .5) * .5, .7 + this.random() * .5, .62 + this.random() * .4)
      return
    }
    p.y = Math.min(most - this.random() * .012, lies)
    normal.set(-a, 1, -b).normalize()
    const turn = this.random() * Math.PI * 2, back = this.random() < .3
    m.goal = new T.Quaternion().setFromUnitVectors(up, normal).multiply(flat).multiply(scratch.setFromAxisAngle(face, turn))
    if (back) m.goal.multiply(scratch.setFromAxisAngle(up, Math.PI))
    m.moving = false
    m.easing = .16
    m.a = a
    m.b = b
    this.stamp(p, a, b)
  }
  add(p, v, spin) {
    // Too many to draw: the deepest one is buried anyway.
    if (this.items.length >= this.limit) {
      let low = 0
      this.items.forEach((m, i) => { if (!m.moving && (this.items[low].moving || m.p.y < this.items[low].p.y)) low = i })
      this.items.splice(low, 1)
    }
    const m = { p: new T.Vector3(...p), v: new T.Vector3(...v), q: new T.Quaternion().setFromEuler(new T.Euler(this.random() * 6, this.random() * 6, this.random() * 6)), w: new T.Vector3(...spin), moving: true, easing: 0, hits: 0 }
    this.items.push(m)
    this.dirty = true
    return m
  }
  // The heap that is already there when somebody sits down.
  fill(count) {
    this.clear()
    const gauss = () => (this.random() + this.random() + this.random() - 1.5) / 1.5
    for (let i = 0; i < Math.min(count, this.limit); i++) {
      const wide = Math.min(1, .45 + i / 120)
      const m = this.add([(this.x0 + this.x1) / 2 + gauss() * wide * (this.x1 - this.x0) / 2, 0, (this.z0 + this.z1) / 2 + gauss() * wide * (this.z1 - this.z0) / 2], [0, 0, 0], [0, 0, 0])
      this.hold(m.p)
      this.settle(m)
      if (m.spill) {
        this.items.pop()
        continue
      }
      m.q.copy(m.goal)
      m.easing = 0
    }
  }
  // Take from the top, as a hand would. Returns where they lay.
  take(count) {
    const still = this.items.filter(m => !m.moving).sort((a, b) => b.p.y - a.p.y).slice(0, count)
    if (!still.length) return []
    const gone = new Set(still)
    this.items = this.items.filter(m => !gone.has(m))
    this.heap.fill(this.floor)
    for (const m of this.items) if (!m.moving) this.stamp(m.p, m.a, m.b)
    this.dirty = true
    return still.map(m => m.p)
  }
  step(dt, hit) {
    const n = Math.min(5, Math.ceil(dt / .011)), h = Math.min(.055, dt) / n
    for (const m of this.items) {
      if (!m.moving) {
        if (m.easing > 0) {
          m.q.slerp(m.goal, Math.min(1, dt / m.easing))
          m.easing -= dt
          this.dirty = true
        }
        continue
      }
      this.dirty = true
      const { p, v, w } = m
      for (let i = 0; i < n && m.moving; i++) {
        v.y -= 7.4 * h
        p.addScaledVector(v, h)
        const spin = w.length()
        if (spin > .01) m.q.premultiply(scratch.setFromAxisAngle(normal.copy(w).divideScalar(spin), spin * h))
        if (m.spill) {
          if (p.y < .1) m.gone = true
          continue
        }
        const x = p.x, z = p.z
        this.hold(p)
        if (p.x !== x) v.x *= -.35
        if (p.z !== z) v.z *= -.35
        const ground = this.rest(p.x, p.z) + medal.thick * .5
        if (p.y > ground || v.y > 0) continue
        p.y = ground
        const speed = -v.y
        if (speed > .3) hit?.(speed)
        if (speed > .42 && m.hits++ < 4) {
          v.y = speed * (.24 + this.random() * .14)
          v.x = v.x * .6 + (this.random() - .5) * .3
          v.z = v.z * .6 + (this.random() - .5) * .3
          w.multiplyScalar(.55)
        } else this.settle(m)
      }
    }
    if (this.items.some(m => m.gone)) this.items = this.items.filter(m => !m.gone)
  }
  get busy() { return this.items.some(m => m.moving) }
  draw(mesh) {
    if (!this.dirty) return
    this.dirty = false
    this.items.forEach((m, i) => mesh.setMatrixAt(i, matrix.compose(m.p, m.q, one)))
    mesh.count = this.items.length
    mesh.instanceMatrix.needsUpdate = true
  }
}
