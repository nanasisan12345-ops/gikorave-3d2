// How balls move on the boards of the pachinko machines. Every ball is worked out: rail, nails,
// windmills, pockets. No drawing here, so the same board can be played by a test. Where things
// stand is in pachinko-plans.js.
import { R, ball, festival, pin, plans, rail, rubber } from './pachinko-plans.js'
export { R, ball, plans }
// inside, over: seconds for the way from the outer hole to the stage, and from its edge down.
const inside = .34, over = .12
const g = 5200, reach = ball + pin, step = 1 / 600, rad = Math.PI / 180

// What lies in every square of 24 mm.
const cell = 24, wide = 20
const at = v => Math.max(0, Math.min(wide - 1, Math.floor((v + wide * cell / 2) / cell)))
// Everything of a board that a ball runs against and no hammer moves.
const solid = new Map()
function wallsOf(plan) {
  if (solid.has(plan)) return solid.get(plan)
  const walls = [], wall = (...p) => { for (let i = 1; i < p.length; i++) walls.push([...p[i - 1], ...p[i]]) }
  wall(...plan.outline, plan.outline[0])
  for (const [n, { x, y, w }] of Object.entries(plan.pockets)) {
    if (n === 'wing') wall([x - 9, y], [x - 8, y - 12], [x + 8, y - 12], [x + 9, y])
    else if (n === 'great') wall([x - w / 2, y - 1], [x - w / 2, y - 15], [x + w / 2, y - 15], [x + w / 2, y - 1])
    else wall([x - w / 2, y], [x - w / 2 + 1.5, y - 13], [x + w / 2 - 1.5, y - 13], [x + w / 2, y])
  }
  const [c, d] = [Math.cos(rubber.angle * rad), Math.sin(rubber.angle * rad)]
  wall([c * (R - 17), d * (R - 17)], [c * R, d * R])
  solid.set(plan, walls)
  return walls
}
const middle = 7.2, loose = 2
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
const clear = (p, list, wheels, walls) => list.every(q => q === p.from || far(p, q) > 13.8 || far(p.from, q) < 13.8 && far(p, q) >= far(p.from, q)) &&
  walls.every(([x0, y0, x1, y1]) => { const ex = x1 - x0, ey = y1 - y0, t = Math.max(0, Math.min(1, ((p[0] - x0) * ex + (p[1] - y0) * ey) / (ex * ex + ey * ey))); return Math.hypot(p[0] - x0 - ex * t, p[1] - y0 - ey * t) > 12.8 }) &&
  wheels.every(w => Math.hypot(p[0] - w.x, p[1] - w.y) > w.r + 12.8) && Math.hypot(p[0], p[1]) < rail.inner - 12.8
// Nails, windmills and what they make together. Every pin carries how far it has been bent.
export function layout(random, plan = festival, set = random ? { ...plan.same, ...Object.fromEntries(Object.entries(plan.bends).map(([k, [a, b]]) => [k, a + (b - a) * random()])) } : plan.usual) {
  const wheels = plan.wheels(set), walls = wallsOf(plan)
  const pins = plan.nails(set).map(([x, y]) => [x, y, y === -78 && Math.abs(x) < 12 ? Math.sign(x) * (set.eye - middle) : 0, 0])
  const single = pins.map(p => pins.every(q => p === q || far(p, q) >= 8))
  if (random) pins.forEach((p, i) => {
    if (!single[i] || p[2] || p[1] < -40) return
    const dx = (random() * 2 - 1) * loose, dy = (random() * 2 - 1) * loose, moved = Object.assign([p[0] + dx, p[1] + dy], { from: p })
    if (clear(moved, pins, wheels, walls)) { p[0] += dx; p[1] += dy; p[2] = dx; p[3] = dy }
  })
  // Nails in a row carry a ball like a rail: without this it would settle in the dip between two.
  const links = pins.flatMap((p, i) => pins.slice(i + 1).filter(q => far(p, q) < 8).map(q => [p[0], p[1], q[0], q[1]]))
  const cells = Array.from({ length: wide * wide }, () => ({ pins: [], links: [], walls: [] }))
  const put = (x0, y0, x1, y1, what, v) => { for (let i = at(x0); i <= at(x1); i++) for (let j = at(y0); j <= at(y1); j++) cells[j * wide + i][what].push(v) }
  for (const p of pins) put(p[0] - reach, p[1] - reach, p[0] + reach, p[1] + reach, 'pins', p)
  for (const [what, list] of [['walls', walls], ['links', links]]) for (const w of list) put(Math.min(w[0], w[2]) - reach, Math.min(w[1], w[3]) - reach, Math.max(w[0], w[2]) + reach, Math.max(w[1], w[3]) + reach, what, w)
  return { plan, set, pins, wheels, walls, cells }
}
const plain = layout()
// The hammer goes round once a day, before the hall opens: until midnight in Japan the three
// machines stand as they are, the same for everybody.
export function nailsOf(day, no) {
  let s = Math.imul(day * 3 + no + 1, 2654435761) >>> 0
  return layout(() => { s = s + 0x6d2b79f5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }, plans[no])
}

// The way of the shot stays open for the ball that has just left the rail.
const limit = (a, b) => {
  if (b.fresh) return R
  if (a < 0) a += 360
  if (a > 252 || a < rail.blend) return R
  return a > rail.exit ? rail.inner : R - (R - rail.inner) * (a - rail.blend) / (rail.exit - rail.blend)
}
// Speed at the end of the rail. Slower than `enough` a ball turns round before the end and rolls
// back into the tray.
const enough = 690
export const speedOf = power => {
  return 500 + power * 560 + Math.max(0, power - .6) * 1100
}
const drop = R * (Math.sin(rail.exit * rad) - Math.sin(rail.from * rad))

export class Field {
  balls = []
  spin = [0, 0]
  wing = false
  great = false
  // Which tulips stand open.
  tulips = {}
  time = 0
  constructor(random = Math.random, board = plain) { this.random = random; this.board = board }
  shoot(power) {
    // No two strokes of the hammer are alike.
    const v = speedOf(power) + (this.random() + this.random() - 1) * 48
    this.balls.push({ rail: rail.from, off: 0, v: Math.sqrt(Math.max(0, 2 * g * drop * .92 + (v < enough ? -(6e4 + (enough - v) * 1500) : v * v))), x: Math.cos(rail.from * rad) * (R - ball), y: Math.sin(rail.from * rad) * (R - ball), vx: 0, vy: 0, life: 0, still: 0, atX: 0, atY: 0 })
  }
  // Moves everything on by a sixtieth of a second and tells what happened.
  tick(events = []) {
    this.time += 1 / 60
    for (let k = 0; k < 10; k++) this.sub(events)
    for (let i = 0; i < 2; i++) this.spin[i] *= .985
    return events
  }
  sub(events) {
    const { balls } = this
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i]
      if (b.rail != null) this.climb(b, events)
      else if (b.stage) this.roll(b)
      else this.fly(b, events)
      if (b.gone) balls.splice(i, 1)
    }
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j]
      if (a.rail != null || b.rail != null || a.stage || b.stage) continue
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy
      if (d2 > 4 * ball * ball || !d2) continue
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, push = ball - d / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
      a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push
      if (v < 0) { const k = v * .85; a.vx += k * nx; a.vy += k * ny; b.vx -= k * nx; b.vy -= k * ny }
    }
  }
  climb(b, events) {
    const a = b.rail * rad
    // Along the arc the height changes with the cosine of the angle.
    b.v += g * .92 * Math.cos(a) * step
    b.rail -= b.v / (R - ball) / rad * step
    // One that comes back lies on the inner rail first, further down on the outer one.
    const lie = b.v < 0 && b.rail < 178 ? rail.inner + ball + 1.5 : R - ball, to = R - ball - lie
    b.off += Math.max(-70 * step, Math.min(70 * step, to - b.off))
    const c = b.rail * rad, r = R - ball - b.off
    b.x = Math.cos(c) * r
    b.y = Math.sin(c) * r
    b.life += step
    if (b.rail >= rail.from + 1 || (b.v < 0 && b.rail > rail.from - 1)) { b.gone = true; events.push({ type: 'foul' }) }
    else if (b.rail <= rail.exit) {
      b.vx = Math.sin(c) * b.v
      b.vy = -Math.cos(c) * b.v
      b.rail = null
      b.fresh = true
      b.life = 0
    }
  }
  // Through the way inside to the stage, a slow swing from side to side there, then down through the
  // middle or beside it.
  roll(b) {
    const s = b.stage
    s.t += step
    if (s.t < 0) {
      const u = 1 + s.t / inside, v = u * u * (3 - 2 * u)
      b.x = s.x + (-58 - s.x) * v
      b.y = s.y + (-26.33 - s.y) * u * u
      return
    }
    if (s.t >= s.long) {
      const u = Math.min(1, (s.t - s.long) / over)
      b.x = s.end
      b.y = -31 + (s.end / 60) ** 2 * 5
      b.y += (-53 - b.y) * u * u
      if (u < 1) return
      b.stage = null
      b.vx = (this.random() - .5) * 24
      b.vy = -300
      return
    }
    const u = Math.min(1, s.t / s.long), swing = (1 - u) * 58 * Math.cos(s.t * 4.4)
    b.x = -swing + s.end * u
    b.y = -31 + (b.x / 60) ** 2 * 5
    if (u >= 1) {
      b.stage = null
      b.x = s.end
      b.y = -53
      b.vx = (this.random() - .5) * 24
      b.vy = -40
    }
  }
  hit(b, nx, ny, bounce, rub, events, kind) {
    const v = b.vx * nx + b.vy * ny
    if (v >= 0) return
    const tx = -ny, ty = nx, t = (b.vx * tx + b.vy * ty) * (1 - rub), k = -v * bounce
    b.vx = nx * k + tx * t
    b.vy = ny * k + ty * t
    if (kind && v < -90) {
      // A nail gives way a little, never quite the same.
      const j = (this.random() - .5) * -v * .16
      b.vx += tx * j
      b.vy += ty * j
      events.push({ type: 'nail', x: b.x, v: -v })
    }
  }
  fly(b, events) {
    b.vy -= g * step
    const oldY = b.y
    b.x += b.vx * step
    b.y += b.vy * step
    b.life += step
    const { x, y } = b, { cells, wheels, plan: { gate, warp, pockets } } = this.board, c = cells[at(y) * wide + at(x)]
    for (const [px, py] of c.pins) {
      const dx = b.x - px, dy = b.y - py, d2 = dx * dx + dy * dy
      if (d2 >= reach * reach) continue
      const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d
      b.x = px + nx * reach
      b.y = py + ny * reach
      this.hit(b, nx, ny, .52, .02, events, true)
    }
    for (const [x0, y0, x1, y1] of c.links) {
      const ex = x1 - x0, ey = y1 - y0, t = ((b.x - x0) * ex + (b.y - y0) * ey) / (ex * ex + ey * ey)
      if (t <= 0 || t >= 1) continue
      const dx = b.x - x0 - ex * t, dy = b.y - y0 - ey * t, d2 = dx * dx + dy * dy
      if (d2 >= reach * reach) continue
      const d = Math.sqrt(d2) || 1e-6
      b.x += dx / d * (reach - d)
      b.y += dy / d * (reach - d)
      this.hit(b, dx / d, dy / d, .52, .02, events, true)
    }
    for (const [x0, y0, x1, y1] of c.walls) {
      const ex = x1 - x0, ey = y1 - y0, t = Math.max(0, Math.min(1, ((b.x - x0) * ex + (b.y - y0) * ey) / (ex * ex + ey * ey)))
      const dx = b.x - x0 - ex * t, dy = b.y - y0 - ey * t, d2 = dx * dx + dy * dy
      if (d2 >= ball * ball) continue
      const d = Math.sqrt(d2) || 1e-6
      b.x += dx / d * (ball - d)
      b.y += dy / d * (ball - d)
      this.hit(b, dx / d, dy / d, .34, .03, events)
    }
    wheels.forEach((w, i) => {
      const dx = b.x - w.x, dy = b.y - w.y, d = Math.hypot(dx, dy), far = w.r + ball
      if (d >= far) return
      const nx = dx / d, ny = dy / d, along = b.vx * -ny + b.vy * nx
      b.x = w.x + nx * far
      b.y = w.y + ny * far
      this.hit(b, nx, ny, .22, .1, events)
      // The wheel takes some of the push and gives some of its own.
      const share = (this.spin[i] * w.r - along) * .3
      b.vx += -ny * share
      b.vy += nx * share
      this.spin[i] = Math.max(-40, Math.min(40, this.spin[i] + (along / w.r - this.spin[i]) * .5))
    })
    const r = Math.hypot(b.x, b.y), a = Math.atan2(b.y, b.x) / rad
    if (b.fresh && a < rail.blend) b.fresh = false
    const most = limit(a, b) - ball
    if (r > most) {
      b.x *= most / r
      b.y *= most / r
      this.hit(b, -b.x / most, -b.y / most, .18, .002, events)
    }
    // Too weak: it falls back into the way of the shot and rolls down there, or over the end of the
    // inner rail onto the field.
    if (b.fresh && a > rail.exit + 2) {
      b.fresh = false
      if (r > rail.inner) { const c = a * rad; b.rail = a; b.off = R - ball - Math.min(r, R - ball); b.v = Math.min(0, b.vx * Math.sin(c) - b.vy * Math.cos(c)); return }
    }
    // Through the gate and into the pockets.
    const over = (p, w = p.w) => oldY > p.y && b.y <= p.y && Math.abs(b.x - p.x) < w / 2 - 1.5
    if (over(gate)) { events.push({ type: 'gate' }); b.gated = this.time }
    if (Math.abs(b.y - warp.y) < warp.h / 2 - 2 && b.x > warp.x - ball - .6 && b.x < warp.x && b.vx >= -30) {
      // Most drop a finger's breadth beside the pocket.
      b.stage = { t: -inside, x: b.x, y: b.y, long: 1.5 + this.random() * 1.5, end: (this.random() + this.random() - 1) * 13 }
      events.push({ type: 'warp' })
      return
    }
    for (const n of ['start', 'sideL', 'sideR']) if (pockets[n] && over(pockets[n], this.tulips[n] ? pockets[n].tulip : pockets[n].w)) return this.take(b, n, events)
    // Slipped in along the edge.
    for (const n of ['start', 'sideL', 'sideR']) { const p = pockets[n]; if (p && b.y < p.y && b.y > p.y - 12 && Math.abs(b.x - p.x) < p.w / 2 - 1) return this.take(b, n, events) }
    if (this.wing && over(pockets.wing, pockets.wing.open)) return this.take(b, 'wing', events)
    if (this.great && over(pockets.great)) return this.take(b, 'great', events)
    // The closed wing and the closed door are smooth: balls run off to the sides.
    if (!this.wing) this.lid(b, pockets.wing.x, pockets.wing.y, 9, events)
    if (!this.great) this.lid(b, pockets.great.x, pockets.great.y, pockets.great.w / 2, events)
    if (b.y < -R + 16 && Math.abs(b.x) < 16 || b.y < -R + 9) return this.take(b, 'out', events)
    // Nothing may hang between two nails for ever.
    if (Math.abs(b.x - b.atX) + Math.abs(b.y - b.atY) > 7) { b.atX = b.x; b.atY = b.y; b.still = 0 }
    else if ((b.still += step) > .3) { b.vx += (this.random() < .5 ? -1 : 1) * (90 + 190 * this.random()); b.vy += 190 * this.random(); b.still = .12 }
    if (b.life > 12) this.take(b, 'out', events)
  }
  lid(b, x, y, half, events) {
    if (Math.abs(b.x - x) > half + 2 || b.y > y + ball || b.y < y - 5) return
    b.y = y + ball
    // Highest in the middle, so that none comes to rest there.
    this.hit(b, (b.x < x ? -1 : 1) * (.15 + Math.abs(b.x - x) / half * .06), .98, .26, .01, events)
  }
  take(b, name, events) {
    b.gone = true
    if (this.board.plan.pockets[name]?.tulip) this.tulips[name] = !this.tulips[name]
    events.push({ type: name === 'out' ? 'out' : 'in', pocket: name, x: b.x })
  }
}
