// One ball and up to ten pins. The town server and every page work out the same throw from the
// same whole numbers, so only +, -, *, / and the square root are used here: they give the same
// result on every machine, which sine and cosine do not promise.
//
// Metres and seconds, seen from the bowler: x to the right, y up, the lane runs towards -z from the
// foul line at 0. Measures of lane, pins and ball are those of the real thing (SHOP_REFERENCES.md).
export const lane = { half: .5271, gutter: .235, deep: .09, head: -18.288, arrows: -4.72, oil: -12.2, deck: -19.16, back: -20.2, wall: .765, bumper: .425 }
export const ballSize = .1085
const pitch = .3048, row = .26396
export const spots = [[0, 0], [-.5, 1], [.5, 1], [-1, 2], [0, 2], [1, 2], [-1.5, 3], [-.5, 3], [.5, 3], [1.5, 3]].map(([x, r]) => [x * pitch, lane.head - r * row])
// Pounds; what one feels in the hand is only told, what the pins feel is worked out.
export const balls = [8, 10, 12, 14, 15].map(pounds => ({ pounds, mass: pounds * .4536 }))
export const speeds = { least: 4.6, most: 9.6 }

// Half the outline of a pin, as heights and radii: spheres along the axis touch what is around.
export const outline = [[0, .0258], [.019, .0359], [.057, .0498], [.086, .0579], [.114, .0605], [.149, .0578], [.184, .0470], [.219, .0313], [.241, .0249], [.254, .0228], [.276, .0236], [.298, .0265], [.321, .0304], [.343, .0323], [.363, .0268], [.375, .0165], [.381, 0]]
const chain = [[.040, .038], [.078, .0535], [.114, .0605], [.152, .0565], [.190, .0435], [.226, .028], [.262, .0232], [.300, .027], [.3457, .0353]]
const pin = { mass: 1.55, centre: .1473, across: 1 / .0131, along: 1 / .0021, reach: .24 }
const foot = [[1, 0], [.5, .8660254], [-.5, .8660254], [-1, 0], [-.5, -.8660254], [.5, -.8660254]].map(([x, z]) => [x * .0258, z * .0258])
const g = 9.81, dt = 1 / 360, every = 6, sqrt = Math.sqrt
export const rate = 1 / (dt * every)

// The road of the ball to the pins: it slides on the oil and the further it comes the more its
// turning takes hold. `turn` is the speed of its surface: sideways and forwards.
export function release({ x, slope, speed, spin }) {
  const n = 1 / sqrt(1 + slope * slope)
  return { x, z: 0, vx: speed * slope * n, vz: -speed * n, ux: spin * 3.5, uz: -speed * (.52 - .16 * spin * spin), gutter: 0 }
}
export function rollOn(b, step, bumpers) {
  if (b.gutter) {
    // Down there it only runs on.
    b.x += (b.gutter * (lane.half + lane.gutter / 2) - b.x) * Math.min(1, step * 14)
    b.vz *= 1 - .10 * step
    b.z += b.vz * step
    return
  }
  const sx = b.vx - b.ux, sz = b.vz - b.uz, slip = sqrt(sx * sx + sz * sz)
  if (slip > .02) {
    // Less oil towards the edges of the lane, and none on its last third.
    const wide = b.x * b.x / (lane.half * lane.half), t = Math.max(0, Math.min(1, (lane.oil + .9 - b.z) / 1.8))
    const mu = (.036 + .03 * wide) * (1 - t) + .215 * t, f = Math.min(mu * g * step, slip * 2 / 7) / slip
    b.vx -= sx * f
    b.vz -= sz * f
    b.ux += sx * f * 2.5
    b.uz += sz * f * 2.5
  } else {
    b.vx *= 1 - .012 * step
    b.vz *= 1 - .012 * step
  }
  b.x += b.vx * step
  b.z += b.vz * step
  if (bumpers && (b.x > lane.bumper && b.vx > 0 || b.x < -lane.bumper && b.vx < 0)) {
    b.x = b.x > 0 ? lane.bumper : -lane.bumper
    b.vx *= -.62
    b.ux *= -.3
  } else if (!bumpers && (b.x > lane.half || b.x < -lane.half) && b.z > lane.deck) b.gutter = b.x > 0 ? 1 : -1
}

// pins: [number, x, z] in whole millimetres. Gives the way of everything, sixty times a second,
// and the pins that are left standing, where they stand.
export function roll(shot, pins, { bumpers = false, film = true } = {}) {
  const b = release({ x: shot.x / 1000, slope: shot.slope / 10000, speed: shot.speed / 1000, spin: shot.spin / 1000 })
  const M = balls[shot.ball]?.mass ?? balls[3].mass, n = pins.length
  const P = new Float64Array(n * 3), V = new Float64Array(n * 3), W = new Float64Array(n * 3), Q = new Float64Array(n * 4), A = new Float64Array(n * 3)
  const awake = new Uint8Array(n), quiet = new Float64Array(n), hits = []
  pins.forEach(([, x, z], i) => { P[i * 3] = x / 1000; P[i * 3 + 1] = pin.centre; P[i * 3 + 2] = z / 1000; Q[i * 4 + 3] = 1; A[i * 3 + 1] = 1 })
  const way = [], frames = []
  let t = 0, tick = 0, gone = false, touched = -1
  const snap = () => { if (film && tick % every === 0) { way.push(b.x, gone ? -1 : ballSize - (b.gutter ? lane.deep * Math.min(1, Math.abs(Math.abs(b.x) - lane.half) * 9) : 0), b.z, b.ux, b.gutter ? b.vz : b.uz); frames.push(touched < 0 ? null : Float32Array.from({ length: n * 7 }, (_, j) => { const i = j / 7 | 0, k = j % 7; return k < 3 ? P[i * 3 + k] : Q[i * 4 + k - 3] })) } }

  // Inverse inertia of pin i on the vector (x, y, z), into out.
  const out = new Float64Array(3)
  const turn = (i, x, y, z) => { const a = i * 3, d = (A[a] * x + A[a + 1] * y + A[a + 2] * z) * (pin.along - pin.across); out[0] = x * pin.across + A[a] * d; out[1] = y * pin.across + A[a + 1] * d; out[2] = z * pin.across + A[a + 2] * d }
  // A push on pin i at the lever r along n, against something with the velocity v0 and the inverse
  // mass `other` (0: a wall). Returns the size of the push.
  function push(i, rx, ry, rz, nx, ny, nz, bounce, grip, v0x, v0y, v0z, other) {
    const a = i * 3, vx = V[a] + W[a + 1] * rz - W[a + 2] * ry - v0x, vy = V[a + 1] + W[a + 2] * rx - W[a] * rz - v0y, vz = V[a + 2] + W[a] * ry - W[a + 1] * rx - v0z
    const vn = vx * nx + vy * ny + vz * nz
    if (vn >= 0) return 0
    const cx = ry * nz - rz * ny, cy = rz * nx - rx * nz, cz = rx * ny - ry * nx
    turn(i, cx, cy, cz)
    const k = 1 / pin.mass + other + out[0] * cx + out[1] * cy + out[2] * cz
    const j = -(1 + (vn < -.25 ? bounce : 0)) * vn / k
    let tx = vx - vn * nx, ty = vy - vn * ny, tz = vz - vn * nz
    const s = sqrt(tx * tx + ty * ty + tz * tz)
    let f = 0
    if (s > 1e-6) {
      tx /= s; ty /= s; tz /= s
      const ex = ry * tz - rz * ty, ey = rz * tx - rx * tz, ez = rx * ty - ry * tx
      turn(i, ex, ey, ez)
      f = Math.min(grip * j, s / (1 / pin.mass + other + out[0] * ex + out[1] * ey + out[2] * ez))
    }
    const jx = nx * j - tx * f, jy = ny * j - ty * f, jz = nz * j - tz * f
    kick(i, rx, ry, rz, jx, jy, jz)
    last[0] = jx; last[1] = jy; last[2] = jz
    return j
  }
  const last = new Float64Array(3)
  function kick(i, rx, ry, rz, jx, jy, jz) {
    const a = i * 3
    V[a] += jx / pin.mass; V[a + 1] += jy / pin.mass; V[a + 2] += jz / pin.mass
    turn(i, ry * jz - rz * jy, rz * jx - rx * jz, rx * jy - ry * jx)
    W[a] += out[0]; W[a + 1] += out[1]; W[a + 2] += out[2]
  }
  const wake = i => { if (!awake[i]) { awake[i] = 1; if (touched < 0) touched = t } quiet[i] = 0 }
  const floor = (x, z) => z < lane.deck ? -.26 : x > lane.half || x < -lane.half ? -lane.deep : 0

  function ground(i) {
    const a = i * 3, q = i * 4, ax = A[a], ay = A[a + 1], az = A[a + 2]
    let deep = 0, side = 0, touch = false
    const meet = (rx, ry, rz, r) => {
      const x = P[a] + rx, y = P[a + 1] + ry, z = P[a + 2] + rz, low = y < -.1, h = low ? -.26 : floor(x, z), d = h - (y - r)
      if (d > 0 && (low || d < .13)) {
        touch = true
        if (d > deep) deep = d
        push(i, rx, ry - r, rz, 0, 1, 0, h < -.2 ? .12 : .32, h < -.2 ? .7 : .32, 0, 0, 0, 0)
      }
      // The kickbacks beside the deck, and the cushion behind the pit.
      if (x + r > lane.wall || x - r < -lane.wall) if (z < lane.head + .6 && y < .75) {
        const s = x > 0 ? 1 : -1, over = s * x + r - lane.wall
        if (s * over > s * side || !side) side = s * over
        push(i, rx + s * r, ry, rz, -s, 0, 0, .37, .25, 0, 0, 0, 0)
      }
      // What lies in the pit does not get under the deck.
      if (low && z + r > lane.deck) push(i, rx, ry, rz + r, 0, 0, -1, .1, .5, 0, 0, 0, 0)
      if (z - r < lane.back) push(i, rx, ry, rz - r, 0, 0, 1, .06, .6, 0, 0, 0, 0)
    }
    if (ay > .3) {
      // The rim of its foot, six points turned with the pin.
      const qx = Q[q], qy = Q[q + 1], qz = Q[q + 2], qw = Q[q + 3]
      const m00 = 1 - 2 * (qy * qy + qz * qz), m02 = 2 * (qx * qz + qw * qy), m10 = 2 * (qx * qy + qw * qz), m12 = 2 * (qy * qz - qw * qx), m20 = 2 * (qx * qz - qw * qy), m22 = 1 - 2 * (qx * qx + qy * qy)
      for (const [u, v] of foot) meet(-ax * pin.centre + m00 * u + m02 * v, -ay * pin.centre + m10 * u + m12 * v, -az * pin.centre + m20 * u + m22 * v, 0)
    }
    if (ay < .94) for (const [h, r] of chain) { const l = h - pin.centre; meet(ax * l, ay * l, az * l, r) }
    if (deep) P[a + 1] += Math.min(deep * .35, .004)
    if (side) P[a] -= side * .5
    return touch
  }
  function pair(i, j) {
    const a = i * 3, c = j * 3, x = P[c] - P[a], y = P[c + 1] - P[a + 1], z = P[c + 2] - P[a + 2]
    if (x * x + y * y + z * z > .21) return
    let best = 0, bu = 0, bv = 0
    for (let u = 0; u < chain.length; u++) {
      const l = chain[u][0] - pin.centre, ux = x - A[a] * l, uy = y - A[a + 1] * l, uz = z - A[a + 2] * l
      for (let v = 0; v < chain.length; v++) {
        const m = chain[v][0] - pin.centre, dx = ux + A[c] * m, dy = uy + A[c + 1] * m, dz = uz + A[c + 2] * m, r = chain[u][1] + chain[v][1], d2 = dx * dx + dy * dy + dz * dz
        if (d2 < r * r) { const over = r - sqrt(d2); if (over > best) { best = over; bu = u; bv = v } }
      }
    }
    if (!best) return
    const l = chain[bu][0] - pin.centre, m = chain[bv][0] - pin.centre
    let nx = x + A[c] * m - A[a] * l, ny = y + A[c + 1] * m - A[a + 1] * l, nz = z + A[c + 2] * m - A[a + 2] * l
    const s = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1)
    nx *= s; ny *= s; nz *= s
    const ra = chain[bu][1], rb = chain[bv][1]
    const ix = A[a] * l + nx * ra, iy = A[a + 1] * l + ny * ra, iz = A[a + 2] * l + nz * ra, jx = A[c] * m - nx * rb, jy = A[c + 1] * m - ny * rb, jz = A[c + 2] * m - nz * rb
    // The other pin gives way as well: its share goes in as an inverse mass along the push.
    const wx = V[c] + W[c + 1] * jz - W[c + 2] * jy, wy = V[c + 1] + W[c + 2] * jx - W[c] * jz, wz = V[c + 2] + W[c] * jy - W[c + 1] * jx
    const ex = jy * nz - jz * ny, ey = jz * nx - jx * nz, ez = jx * ny - jy * nx
    turn(j, ex, ey, ez)
    const give = 1 / pin.mass + out[0] * ex + out[1] * ey + out[2] * ez
    wake(i); wake(j)
    const p = push(i, ix, iy, iz, -nx, -ny, -nz, .45, .22, wx, wy, wz, give)
    if (p) {
      kick(j, jx, jy, jz, -last[0], -last[1], -last[2])
      if (p > .25 && film) hits.push([t, Math.min(1, p / 3), P[a]])
    }
    const fix = Math.min(best, .02) * .4
    P[a] -= nx * fix; P[a + 1] -= ny * fix; P[a + 2] -= nz * fix
    P[c] += nx * fix; P[c + 1] += ny * fix; P[c + 2] += nz * fix
  }
  function strike(i) {
    const a = i * 3, x = b.x - P[a], y = ballSize - P[a + 1], z = b.z - P[a + 2]
    if (x * x + y * y + z * z > .16) return
    let best = 0, bu = 0
    for (let u = 0; u < chain.length; u++) {
      const l = chain[u][0] - pin.centre, dx = x - A[a] * l, dy = y - A[a + 1] * l, dz = z - A[a + 2] * l, r = ballSize + chain[u][1], d2 = dx * dx + dy * dy + dz * dz
      if (d2 < r * r) { const over = r - sqrt(d2); if (over > best) { best = over; bu = u } }
    }
    if (!best) return
    const l = chain[bu][0] - pin.centre, r = chain[bu][1]
    let nx = A[a] * l - x, ny = A[a + 1] * l - y, nz = A[a + 2] * l - z
    const s = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1)
    nx *= s; ny *= s; nz *= s
    wake(i)
    // The ball keeps to the floor; only sideways and forwards does it give way.
    const p = push(i, A[a] * l - nx * r, A[a + 1] * l - ny * r, A[a + 2] * l - nz * r, nx, ny, nz, .53, .14, b.vx, 0, b.vz, (nx * nx + nz * nz) / M)
    if (p) { b.vx -= last[0] / M; b.vz -= last[2] / M; if (film) hits.push([t, Math.min(1, p / 6), b.x]) }
    P[a] += nx * best * .8; P[a + 1] += Math.max(0, ny) * best * .8; P[a + 2] += nz * best * .8
  }

  snap()
  for (;;) {
    t += dt
    tick++
    if (!gone) {
      rollOn(b, dt, bumpers)
      if (b.z < lane.deck - .15) { b.vz *= 1 - 5 * dt; b.vx *= 1 - 5 * dt }
      if (b.z < lane.back + ballSize || b.z < lane.deck && b.vz > -.4) gone = true
      if (!b.gutter && b.z < lane.head + .4) for (let i = 0; i < n; i++) strike(i)
    }
    let busy = false
    for (let i = 0; i < n; i++) {
      if (!awake[i]) continue
      const a = i * 3, q = i * 4
      V[a + 1] -= g * dt
      P[a] += V[a] * dt; P[a + 1] += V[a + 1] * dt; P[a + 2] += V[a + 2] * dt
      const x = W[a] * dt * .5, y = W[a + 1] * dt * .5, z = W[a + 2] * dt * .5, qx = Q[q], qy = Q[q + 1], qz = Q[q + 2], qw = Q[q + 3]
      let nx = qx + x * qw + y * qz - z * qy, ny = qy + y * qw + z * qx - x * qz, nz = qz + z * qw + x * qy - y * qx, nw = qw - x * qx - y * qy - z * qz
      const s = 1 / sqrt(nx * nx + ny * ny + nz * nz + nw * nw)
      nx *= s; ny *= s; nz *= s; nw *= s
      Q[q] = nx; Q[q + 1] = ny; Q[q + 2] = nz; Q[q + 3] = nw
      A[a] = 2 * (nx * ny - nw * nz); A[a + 1] = 1 - 2 * (nx * nx + nz * nz); A[a + 2] = 2 * (ny * nz + nw * nx)
      const touch = ground(i)
      if (touch) { const k = 1 - .9 * dt; W[a] *= k; W[a + 1] *= 1 - 2.4 * dt; W[a + 2] *= k }
      const still = V[a] * V[a] + V[a + 1] * V[a + 1] + V[a + 2] * V[a + 2] < .0036 && W[a] * W[a] + W[a + 1] * W[a + 1] + W[a + 2] * W[a + 2] < .12
      quiet[i] = still && touch ? quiet[i] + dt : 0
      // What lies or stands still sleeps until it is touched again.
      if (quiet[i] > .22) { awake[i] = 0; V[a] = V[a + 1] = V[a + 2] = W[a] = W[a + 1] = W[a + 2] = 0 } else busy = true
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (awake[i] || awake[j]) pair(i, j)
    snap()
    if (gone && !busy || t > 14 || touched >= 0 && t - touched > 5.2) break
  }
  const left = [], down = []
  pins.forEach(([k], i) => {
    const a = i * 3
    // The rake takes what leans on nothing, and what has slid off the deck.
    if (A[a + 1] > .9 && P[a + 1] > .1 && P[a + 2] > lane.deck && P[a] < lane.half && P[a] > -lane.half) left.push([k, Math.round(P[a] * 1000), Math.round(P[a + 2] * 1000)])
    else down.push(k)
  })
  return { left, down, time: t, touched, gutter: !!b.gutter, way, frames, hits }
}
export const rack = (random = () => .5) => spots.map(([x, z], i) => [i, Math.round(x * 1000 + (random() - .5) * 3), Math.round(z * 1000 + (random() - .5) * 3)])
