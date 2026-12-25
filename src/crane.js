// The crane game without its looks: a pile of plush balls behind glass, a chute in the front
// corner on the left, and a claw with three fingers. x to the right, z to the player, y up from
// the floor of the field, in metres. Everything is moved in small steps of the same length.
import { prizes } from './prizes.js'

export const R = .088
export const field = { w: .47, d: .40, high: .98, chute: { x: -.155, z: .085 }, fence: .15, deep: -.46, pad: .042 }
export const home = { x: (-field.w + field.chute.x) / 2, z: (field.d + field.chute.z) / 2 }
export const reach = { x: .345, z: .275 }
export const top = .74, hub = .045, tip = .206, seconds = 20, full = 20, few = 12
const step = 1 / 180, g = 7.5, thick = .013
// Where a finger is: distance from the middle and depth below the hub, for elbow, bow and tip.
const mix = (a, b, t) => a + (b - a) * t
// The finger turns around its joint; this is its shape when it is closed.
export const joint = [.045, -.050], swing = .80
const shape = [[.040, -.045], [.036, -.095], [-.014, -.156]]
export const finger = open => shape.map(([x, y]) => { const c = Math.cos(open * swing), s = Math.sin(open * swing); return [joint[0] + x * c - y * s, joint[1] + x * s + y * c] })
export const angles = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]
export const gripped = .17
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/* ------- turning */
const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
export const turned = (x, y, z) => {
  const [a, b, c, d, e, f] = [x, y, z].flatMap(v => [Math.sin(v / 2), Math.cos(v / 2)])
  return times(times([0, c, 0, d], [a, 0, 0, b]), [0, 0, e, f])
}
const upright = q => [2 * (q[0] * q[1] - q[2] * q[3]), 1 - 2 * (q[0] * q[0] + q[2] * q[2]), 2 * (q[1] * q[2] + q[0] * q[3])]

/* ------- what is put into the machine */
export function draw(random = Math.random, own = {}, without = []) {
  // What the visitor does not have yet comes a little more often.
  const list = prizes.filter(p => !without.includes(p.id)), weight = p => p.often * (own[p.id] ? 1 : 1.6)
  let n = random() * list.reduce((s, p) => s + weight(p), 0)
  return (list.find(p => (n -= weight(p)) < 0) ?? list[0]).id
}
// How well the claw holds what it has closed around. `off`: how far beside the middle the ball
// was, `under`: how far the fingers reach below its middle, `misses`: games lost in a row.
export function hold(off, under, { slip = 0 } = {}, misses = 0) {
  const s = clamp(1 - off / .086, 0, 1) * clamp((under - .005) / .055, 0, 1)
  if (s < .06) return 0
  return clamp(.03 + 1.03 * s - slip + misses * .07, 0, .98)
}

export class Crane {
  constructor({ random = Math.random, saved, own, on = () => {} } = {}) {
    Object.assign(this, { random, on, balls: [], won: [], claw: { ...home, y: top, open: 1, vx: 0, vz: 0 }, phase: 'rest', left: 0, since: 0, want: { x: 0, z: 0 }, held: null, misses: 0, rest: 0, over: 0 })
    if (Array.isArray(saved?.balls)) for (const b of saved.balls.slice(0, full + 4)) {
      if (Array.isArray(b) && prizes.some(p => p.id === b[0]) && b.slice(1, 8).every(Number.isFinite)) this.balls.push(this.ball(b[0], ...b.slice(1, 4), b.slice(4, 8)))
    }
    this.misses = clamp(Math.floor(saved?.misses) || 0, 0, 12)
    this.fill(own, true)
  }
  ball(id, x, y, z, q) {
    const { random } = this
    return { id, x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, w: [0, 0, 0], q: q ?? turned((random() - .5) * 1.1, (random() - .5) * 1.5, (random() - .5) * 1.1) }
  }
  // New ones come in from above, away from the chute.
  fill(own, now = false) {
    if (this.balls.length >= few) return 0
    let n = 0
    const above = Math.max(.30, ...this.balls.map(b => b.y + .22))
    const rare = this.balls.filter(b => prizes.find(p => p.id === b.id).rare).map(b => b.id)
    while (this.balls.length < full) {
      const id = draw(this.random, own, rare), i = n++, col = i % 4, row = Math.floor(i / 4) % 3
      if (prizes.find(p => p.id === id).rare) rare.push(id)
      const x = -.32 + col * .213 + (this.random() - .5) * .03, z = -.28 + row * .19 + (this.random() - .5) * .03
      // None above the chute.
      this.balls.push(this.ball(id, col === 0 && row === 2 ? .34 : x, above + Math.floor(i / 12) * .20 + (col === 0 && row === 2 ? .20 : 0) + this.random() * .02, z))
    }
    this.rest = 0
    if (now) for (let i = 0; i < 180 * 5 && this.rest < .5; i++) this.tick()
    // Whatever went down the chute meanwhile was nobody's.
    if (now) this.won = []
    return n
  }
  get saved() {
    const n = v => Math.round(v * 1e4) / 1e4
    return { misses: this.misses, balls: this.balls.map(b => [b.id, n(b.x), n(b.y), n(b.z), ...b.q.map(n)]) }
  }
  get still() { return this.rest > .5 }

  /* ------- the player */
  start() {
    if (this.phase !== 'rest') return false
    Object.assign(this, { phase: 'move', left: seconds, since: 0, won: [], caught: null })
    this.want = { x: 0, z: 0 }
    return true
  }
  steer(x, z) { this.want = { x: clamp(x, -1, 1), z: clamp(z, -1, 1) } }
  // The first press lets the claw down, the second one closes it on the way.
  press() {
    if (this.phase === 'move') return this.go('settle')
    if (this.phase === 'down') return this.go('close')
    return false
  }
  go(phase) {
    this.phase = phase
    this.since = 0
    this.on(phase, this)
    return true
  }
  frame(dt) {
    this.over = Math.min(.12, this.over + dt)
    while (this.over >= step) {
      this.over -= step
      this.tick()
    }
  }
  tick() {
    this.move()
    if (this.rest < .5 || this.phase === 'down' || this.phase === 'close' || this.held) this.physics()
  }

  /* ------- the claw */
  drive(ax, az, speed) {
    const { claw } = this
    for (const [k, v, a] of [['x', 'vx', ax], ['z', 'vz', az]]) {
      claw[v] += clamp(a * speed - claw[v], -step * 1.7, step * 1.7)
      claw[k] += claw[v] * step
      if (Math.abs(claw[k]) > reach[k]) { claw[k] = Math.sign(claw[k]) * reach[k]; claw[v] = 0 }
    }
  }
  move() {
    const { claw } = this, t = this.since += step
    if (this.phase === 'move') {
      const l = Math.max(1, Math.hypot(this.want.x, this.want.z))
      this.drive(this.want.x / l, this.want.z / l, .27)
      this.left -= step
      if (this.left <= 0) this.go('settle')
    } else if (this.phase === 'settle') {
      this.drive(0, 0, 0)
      if (t > .35) this.go('down')
    } else if (this.phase === 'down') {
      claw.y -= step * .34
      if (this.stopped()) this.go('close')
    } else if (this.phase === 'close') {
      if (!this.aim) this.aim = this.nearest()
      claw.open = Math.max(this.held ? gripped : 0, claw.open - step / .55)
      if (t > .30 && !this.held) this.grab()
      if (t > .75) { this.aim = null; this.go('up') }
    } else if (this.phase === 'up') {
      claw.y = Math.min(top, claw.y + step * .36)
      this.lose((claw.y - this.low) / (top - this.low))
      if (claw.y === top) this.go('jolt')
    } else if (this.phase === 'jolt') {
      if (t > .12) this.lose(1.2)
      if (t > .45) this.go('back')
    } else if (this.phase === 'back') {
      const dx = home.x - claw.x, dz = home.z - claw.z, far = Math.hypot(dx, dz)
      this.way ??= Math.max(.05, far)
      this.drive(dx / Math.max(.05, far), dz / Math.max(.05, far), .30)
      this.lose(1.25 + (1 - far / this.way))
      if (far < .012) { claw.x = home.x; claw.z = home.z; claw.vx = claw.vz = 0; this.way = null; this.go('open') }
    } else if (this.phase === 'open') {
      if (t > .30) {
        claw.open = Math.min(1, claw.open + step / .35)
        if (this.held) this.free()
      }
      if (t > 1 && (this.still || t > 3.2)) {
        this.misses = this.won.length ? 0 : this.misses + 1
        this.phase = 'rest'
        this.on('end', this)
      }
    } else claw.open = Math.min(1, claw.open + step / .35)
  }
  // The claw stops on the floor, on a ball below its middle, or when a finger stands on one.
  stopped() {
    const { claw } = this
    this.low = claw.y
    if (claw.y - tip <= thick || claw.y < .1) return true
    for (const b of this.balls) {
      const d = Math.hypot(b.x - claw.x, b.z - claw.z)
      if (d < R + .02 && claw.y - hub - b.y < Math.sqrt(Math.max(0, R * R - d * d))) return true
      for (const [x, y, z] of this.fingers().filter((_, i) => i % 3 === 2)) if (y > b.y + .02 && Math.hypot(b.x - x, b.y - y, b.z - z) < R + thick - .020) return true
    }
    return false
  }
  fingers() {
    const { claw } = this, shape = finger(claw.open)
    return angles.flatMap(a => shape.map(([r, y]) => [claw.x + Math.cos(a) * r, claw.y + y, claw.z + Math.sin(a) * r]))
  }
  nearest() {
    const { claw } = this, tips = claw.y - tip
    let best = null
    for (const b of this.balls) {
      const off = Math.hypot(b.x - claw.x, b.z - claw.z), under = b.y - tips
      if (off < .125 && under > 0 && under < .2 && (!best || off < best.off)) best = { b, off, under }
    }
    return best
  }
  // Closed: the ball that is between the fingers now, held as well as the aim was good.
  grab() {
    const { claw } = this, now = this.nearest()
    if (!now || now.off > .075) return
    const was = this.aim?.b === now.b ? this.aim : now, kind = prizes.find(p => p.id === now.b.id), p = hold(was.off, now.under, kind, this.misses)
    // A poor grip still lifts it a little before it slides out.
    if (!p && now.under < .03) return
    this.held = now.b
    this.at = [now.b.x - claw.x, now.b.y - claw.y, now.b.z - claw.z]
    const r = this.random()
    this.slips = this.random() < p ? 9 : p < .3 ? .15 + r * .7 : r < .3 ? .4 + r * 2 : r < .6 ? 1.15 : 1.35 + (r - .6) * 1.6
    this.sliding = 0
    this.caught = now.b.id
    this.on('hold', this)
  }
  lose(way) {
    if (!this.held || way < this.slips) return
    if (!this.sliding) this.on('slip', this)
    this.sliding += step / .32
    if (this.sliding >= 1) this.free()
  }
  free() {
    const { held: b, claw } = this
    Object.assign(b, { px: b.x, py: b.y, pz: b.z, vx: claw.vx, vy: 0, vz: claw.vz })
    this.held = null
    this.sliding = 0
    this.rest = 0
    this.on('drop', this)
  }

  /* ------- the balls */
  physics() {
    const { balls, claw } = this, { w, d, chute, fence, deep, pad } = field, still = 1 - step * .5
    for (const b of balls) {
      b.px = b.x; b.py = b.y; b.pz = b.z
      if (b === this.held) continue
      b.vy -= g * step
      b.x += b.vx * step * still; b.y += b.vy * step; b.z += b.vz * step * still
      b.touch = null
    }
    if (this.held) {
      const k = Math.min(1, this.since * 3), s = this.sliding ?? 0
      const [x, y, z] = this.phase === 'close' ? [mix(this.at[0], 0, k), mix(this.at[1], -.130, k), mix(this.at[2], 0, k)] : [0, -.130 - .055 * s, 0]
      if (this.phase === 'close') this.at = [x, y, z]
      Object.assign(this.held, { x: claw.x + x, y: claw.y + y, z: claw.z + z })
      if (this.sliding) claw.open = Math.max(claw.open, gripped + this.sliding * .22)
    }
    const push = (b, nx, ny, nz, deep, rub = .10) => {
      if (b === this.held) return
      b.x += nx * deep; b.y += ny * deep; b.z += nz * deep
      const mx = b.x - b.px, my = b.y - b.py, mz = b.z - b.pz, n = mx * nx + my * ny + mz * nz
      b.x -= (mx - n * nx) * rub; b.y -= (my - n * ny) * rub; b.z -= (mz - n * nz) * rub
      b.touch = [nx, ny, nz]
    }
    const from = (b, x, y, z, far, rub) => {
      const nx = b.x - x, ny = b.y - y, nz = b.z - z, l = Math.hypot(nx, ny, nz)
      if (l < far && l > 1e-6) push(b, nx / l, ny / l, nz / l, far - l, rub)
    }
    const near = claw.y < top - .1 || this.phase === 'close' ? this.fingers() : []
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j], nx = b.x - a.x, ny = b.y - a.y, nz = b.z - a.z, q = nx * nx + ny * ny + nz * nz
        if (q >= 4 * R * R || q < 1e-9) continue
        const l = Math.sqrt(q), more = 2 * R - l, one = a === this.held || b === this.held ? 1 : .5
        push(a, -nx / l, -ny / l, -nz / l, more * one, .06)
        push(b, nx / l, ny / l, nz / l, more * one, .06)
      }
      for (const b of balls) {
        if (b === this.held) continue
        for (const [x, y, z] of near) from(b, x, y, z, R + thick, .02)
        const inside = b.x < chute.x && b.z > chute.z
        // Cushions along the glass keep every ball where the claw can reach it.
        const p = R + (inside ? 0 : pad * clamp((.24 - b.y) / .06, 0, 1))
        if (b.x < p - w) push(b, 1, 0, 0, p - w - b.x)
        if (b.x > w - p) push(b, -1, 0, 0, b.x - w + p)
        if (b.z < p - d) push(b, 0, 0, 1, p - d - b.z)
        if (b.z > d - p) push(b, 0, 0, -1, b.z - d + p)
        if (!inside && b.y > 0 && b.y < R) push(b, 0, 1, 0, R - b.y)
        // The two panes around the chute; below the floor they are the walls of the shaft.
        from(b, chute.x, Math.min(b.y, fence), Math.max(b.z, chute.z), R, .01)
        from(b, Math.min(b.x, chute.x), Math.min(b.y, fence), chute.z, R, .01)
      }
    }
    let fast = 0
    for (const b of balls) {
      // Plush does not creep: what hardly moves and lies on something stays where it is.
      if (b.touch && b !== this.held && Math.hypot(b.x - b.px, b.y - b.py, b.z - b.pz) < .06 * step) for (const v of 'xyz') b[v] = b['p' + v] + (b[v] - b['p' + v]) * .35
      b.vx = (b.x - b.px) / step; b.vy = (b.y - b.py) / step; b.vz = (b.z - b.pz) / step
      if (b === this.held) continue
      const speed = Math.hypot(b.vx, b.vy, b.vz)
      if (speed > 2.6) for (const v of ['vx', 'vy', 'vz']) b[v] *= 2.6 / speed
      fast = Math.max(fast, speed)
      this.roll(b)
    }
    this.rest = fast < .035 && !near.length ? this.rest + step : 0
    for (const b of balls.filter(b => b.y < deep)) {
      balls.splice(balls.indexOf(b), 1)
      this.won.push(b.id)
      this.on('won', this, b.id)
    }
  }
  // A ball that touches something rolls along it; one that lies free comes back upright.
  roll(b) {
    if (b.touch) {
      const [nx, ny, nz] = b.touch, up = upright(b.q), k = .16
      const spin = [(ny * b.vz - nz * b.vy) / R, (nz * b.vx - nx * b.vz) / R, (nx * b.vy - ny * b.vx) / R], lift = [-up[2], 0, up[0]]
      for (let i = 0; i < 3; i++) b.w[i] = b.w[i] * (1 - k) + (spin[i] + lift[i] * .35) * k
    }
    const l = Math.hypot(...b.w)
    if (l < .02) return
    const s = Math.sin(l * step / 2) / l, q = times([b.w[0] * s, b.w[1] * s, b.w[2] * s, Math.cos(l * step / 2)], b.q), n = Math.hypot(...q)
    b.q = q.map(v => v / n)
  }
}
