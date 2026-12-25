// The face of the pachinko machine in millimetres, x to the right, y up, middle of the
// field at 0/0. Every ball is worked out: rail, nails, windmills, pockets. No drawing here,
// so the same board can be played by a test.
export const R = 210, ball = 5.5, pin = .95
const g = 5200, reach = ball + pin, step = 1 / 600, lead = 420
// Inner rail on the left: up to there the way of a shot, on the field side a wall.
export const rail = { inner: 192, from: 226, exit: 141, blend: 118 }
const rad = Math.PI / 180

// The middle piece with the screen. Balls run off its roof; its floor is the stage.
export const screen = { x: 0, y: 40, w: 172, h: 118, roof: 128, side: 97, foot: -38 }
const roof = Array.from({ length: 17 }, (_, i) => {
  const u = i / 8 - 1
  return [u * screen.side, 62 + (screen.roof - 62) * Math.sqrt(1 - u * u * .92) - 18 * Math.abs(u) ** 6]
})
export const outline = [...roof, [screen.side, screen.foot + 8], [screen.side - 10, screen.foot], [26, -44], [9, -46], [-9, -46], [-26, -44], [-screen.side + 10, screen.foot], [-screen.side, screen.foot + 8]]
// A hole in the left flank leads balls onto the stage above the start pocket.
export const warp = { x: -screen.side, y: 12, h: 17 }

const row = (x0, y0, x1, y1, n, skip = []) => Array.from({ length: n }, (_, i) => skip.includes(i) ? null : [x0 + (x1 - x0) * i / (n - 1), y0 + (y1 - y0) * i / (n - 1)]).filter(Boolean)
const both = list => list.flatMap(([x, y]) => [[-x, y], [x, y]])
const line = (y, ...xs) => xs.map(x => [x, y])
// Nails so close that a ball rolls over them; a gap lets the slow ones through.
const lane = (x0, y0, x1, y1, ...gaps) => {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7)
  return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]).filter(([x]) => !gaps.some(([p, q]) => x > p && x < q))
}
// Where the nails are bent to: found by shooting many thousand balls at the board.
const set = { wheelX: -127.8, wheelY: -48.9, gapX: -84.46, gap: 14.28, eye: 6.9, road: -20.47, side: 12.93, wall: -59.59, tip: 34.69 }
const span = (a, b, x) => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])
const cut = (a, b, x, w) => [...lane(...a, x - w / 2, span(a, b, x - w / 2)), ...lane(x + w / 2, span(a, b, x + w / 2), ...b)]
const roadA = [-112, -52], roadB = [set.road, -74], low = [-176, set.wall], foot = [-47, -121]
const flip = list => list.map(([x, y]) => [-x, y])
const nails = [
  // Above the roof on the left: the nails everybody aims at, then a loose field beside the
  // middle piece. No nail stands closer to a wall than a ball is wide.
  [-84, 153], [-98, 146], [-110, 136], [-70, 160], [-121, 122], [-92, 124],
  ...line(107, -104, -131), ...line(90, -113, -138), ...line(73, -138, -157), ...line(56, -112, -131, -150, -167),
  ...line(40, -122, -141, -160), ...line(25, -112, -131, -151), [-129.5, 11], [-152.5, 11], ...line(-1, -113), ...line(-14, -123, -142), [-112, -28],
  // Short rows that turn the balls off the middle piece and off the wall again.
  ...lane(-90, 86, -112, 74), ...lane(-187, 34, -176, 26),
  // A few along the top, so that a long shot dances before it drops.
  ...line(172, -56, -30, 0, 30, 56), ...line(152, -44, -15, 15, 44), ...line(160, 80, 100), [92, 142], [112, 136],
  // The right side: a shot that is too strong ends in the gutter there.
  ...line(118, 104, 126, 148), ...line(100, 98, 115, 137), ...line(82, 108, 127, 146), ...line(64, 118, 137, 156), ...line(46, 112, 131, 150, 168), ...line(28, 122, 141, 160), ...line(10, 112, 131, 150, 170),
  ...line(-8, 122, 141, 160), [112, -20], [148, -30], [172, -26],
  // Off the left wall and over the windmill.
  ...lane(-183, -16, -147, -36, [-172, -158]),
  // The road to the start pocket, with gaps where slow balls fall through.
  ...cut(roadA, roadB, set.gapX, set.gap), ...flip(lane(-112, -52, -20, -74, [-82, -66], [-50, -36])),
  // The two nails over the pocket.
  [-set.eye, -78], [set.eye, -78],
  // Past the small pocket and down to the great one.
  ...cut(low, foot, -117.8, set.side), ...flip(lane(-104, -98, -47, -121)), ...both([[set.tip, -98]]),
  // The right hand side leads outwards.
  ...lane(107, -78, 128, -80), ...lane(140, -84, 164, -98),
  // Down to the way out.
  ...lane(-150, -112, -98, -138), ...lane(150, -120, 98, -140), ...both(lane(88, -146, 62, -160)),
]
export const pins = nails
export const wheels = [{ x: set.wheelX, y: set.wheelY, r: 10 }, { x: 128, y: -48, r: 9 }]
// Mouths: a ball that comes down through one is taken.
export const pockets = {
  start: { x: 0, y: -84, w: 15, pay: 3 },
  wing: { x: 0, y: -109, w: 15, open: 64, pay: 1 },
  great: { x: 0, y: -140, w: 78, pay: 9 },
  sideL: { x: -117.8, y: -97, w: 15, pay: 5 },
  sideR: { x: 117.5, y: -93, w: 15, pay: 5 },
}
export const gate = { x: -141, y: 9, w: 20 }
const walls = []
const wall = (...p) => { for (let i = 1; i < p.length; i++) walls.push([...p[i - 1], ...p[i]]) }
wall(...outline, outline[0])
for (const n of ['start', 'sideL', 'sideR']) { const { x, y, w } = pockets[n]; wall([x - w / 2, y], [x - w / 2 + 1.5, y - 13], [x + w / 2 - 1.5, y - 13], [x + w / 2, y]) }
{ const { x, y } = pockets.wing; wall([x - 9, y], [x - 8, y - 12], [x + 8, y - 12], [x + 9, y]) }
{ const { x, y, w } = pockets.great; wall([x - w / 2, y - 1], [x - w / 2, y - 15], [x + w / 2, y - 15], [x + w / 2, y - 1]) }
// The rubber at the end of the outer rail.
export const rubber = { angle: 33 }
wall([Math.cos(rubber.angle * rad) * (R - 17), Math.sin(rubber.angle * rad) * (R - 17)], [Math.cos(rubber.angle * rad) * R, Math.sin(rubber.angle * rad) * R])
export { walls }

// What lies in every square of 24 mm.
const cell = 24, wide = 20, cells = Array.from({ length: wide * wide }, () => ({ pins: [], walls: [] }))
const at = v => Math.max(0, Math.min(wide - 1, Math.floor((v + wide * cell / 2) / cell)))
const put = (x0, y0, x1, y1, what, v) => { for (let i = at(x0); i <= at(x1); i++) for (let j = at(y0); j <= at(y1); j++) cells[j * wide + i][what].push(v) }
for (const p of pins) put(p[0] - reach, p[1] - reach, p[0] + reach, p[1] + reach, 'pins', p)
for (const w of walls) put(Math.min(w[0], w[2]) - reach, Math.min(w[1], w[3]) - reach, Math.max(w[0], w[2]) + reach, Math.max(w[1], w[3]) + reach, 'walls', w)

// The way of the shot stays open for the ball that has just left the rail.
const limit = (a, b) => {
  if (b.fresh) return R
  if (a < 0) a += 360
  if (a > 252 || a < rail.blend) return R
  return a > rail.exit ? rail.inner : R - (R - rail.inner) * (a - rail.blend) / (rail.exit - rail.blend)
}
// Speed at the end of the rail; below nothing the ball rolls back into the tray.
export const speedOf = power => {
  return 500 + power * 560 + Math.max(0, power - .6) * 1100
}
const drop = R * (Math.sin(rail.exit * rad) - Math.sin(rail.from * rad))

export class Field {
  balls = []
  spin = [0, 0]
  wing = false
  great = false
  time = 0
  constructor(random = Math.random) { this.random = random }
  // kind: how well the nails over the start pocket suit this strength, from -1 to 1.
  shoot(power, kind = 0) {
    // No two strokes of the hammer are alike.
    const v = speedOf(power) + (this.random() + this.random() - 1) * 48
    this.balls.push({ rail: rail.from, v: Math.sqrt(Math.max(0, 2 * g * drop * .92 + v * Math.abs(v))), x: 0, y: 0, vx: 0, vy: 0, life: 0, still: 0, turn: 0, kind })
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
    const c = b.rail * rad, r = R - ball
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
  // On the stage: a slow swing from side to side, then down through the middle or beside it.
  roll(b) {
    const s = b.stage
    s.t += step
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
    if (b.kind && b.y < -56 && b.y > pockets.start.y && Math.abs(b.x) < 36) b.vx -= b.x * b.kind * lead * step
    const oldY = b.y
    b.x += b.vx * step
    b.y += b.vy * step
    b.life += step
    const { x, y } = b, c = cells[at(y) * wide + at(x)]
    for (const [px, py] of c.pins) {
      const dx = b.x - px, dy = b.y - py, d2 = dx * dx + dy * dy
      if (d2 >= reach * reach) continue
      const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d
      b.x = px + nx * reach
      b.y = py + ny * reach
      this.hit(b, nx, ny, .52, .02, events, true)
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
      this.hit(b, nx, ny, .22, .35, events)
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
    if (b.fresh && a > rail.exit + 2) { b.gone = true; events.push({ type: 'foul' }); return }
    // Through the gate and into the pockets.
    const over = (p, w = p.w) => oldY > p.y && b.y <= p.y && Math.abs(b.x - p.x) < w / 2 - 1.5
    if (over(gate)) { events.push({ type: 'gate' }); b.gated = this.time }
    if (Math.abs(b.y - warp.y) < warp.h / 2 - 2 && b.x > warp.x - ball - .6 && b.x < warp.x && b.vx >= -30) {
      // Most drop a finger's breadth beside the pocket.
      b.stage = { t: 0, long: 1.5 + this.random() * 1.5, end: (this.random() + this.random() - 1) * 13 * (1 - .55 * b.kind) }
      events.push({ type: 'warp' })
      return
    }
    for (const n of ['start', 'sideL', 'sideR']) if (over(pockets[n])) return this.take(b, n, events)
    if (this.wing && over(pockets.wing, pockets.wing.open)) return this.take(b, 'wing', events)
    if (this.great && over(pockets.great)) return this.take(b, 'great', events)
    // The closed wing and the closed door are smooth: balls run off to the sides.
    if (!this.wing) this.lid(b, pockets.wing.x, pockets.wing.y, 9, events)
    if (!this.great) this.lid(b, pockets.great.x, pockets.great.y, pockets.great.w / 2, events)
    if (b.y < -R + 16 && Math.abs(b.x) < 16 || b.y < -R + 9) return this.take(b, 'out', events)
    // Nothing may hang between two nails for ever.
    b.still = b.vx * b.vx + b.vy * b.vy < 900 ? b.still + step : 0
    if (b.still > .2) { b.vx += (this.random() - .5) * 420; b.vy += 230 * this.random(); b.still = 0 }
    if (b.life > 12) this.take(b, 'out', events)
  }
  lid(b, x, y, half, events) {
    if (Math.abs(b.x - x) > half + 2 || b.y > y + ball || b.y < y - 5) return
    b.y = y + ball
    this.hit(b, (b.x - x) / half * .16, .987, .26, .01, events)
  }
  take(b, name, events) {
    b.gone = true
    events.push({ type: name === 'out' ? 'out' : 'in', pocket: name, x: b.x })
  }
}
