// The near side of the Moon, painted from the places of its seas and larger craters; the small
// craters between them are made up. Seen from straight ahead, north up. Each point: how bright the
// ground is, and which way it slopes, so that the shadows follow the Sun.
const rad = Math.PI / 180, { sin, cos, sqrt, min, max, exp, hypot, floor } = Math
// Longitude (east to the right), latitude, half width, half height in degrees, how dark.
const seas = [[-17, 34, 18, 15, 1], [17.5, 28, 10, 9, 1], [29, 8, 12, 10, 1], [36, 2, 8, 6, .9], [59, 17, 7.5, 5.6, 1], [51, -7, 9, 11, .85], [34.5, -15, 5.2, 5.2, .9], [-52, 24, 13, 20, .95], [-58, 6, 13, 13, .95], [-45, 40, 13, 9, .85], [-39, -24, 6.4, 6.4, 1], [-15, -20, 10, 9, .8], [-23, -9, 7, 6, .8], [-31, 7, 10, 8, .75], [4, 13.5, 4.5, 4, .75], [-22, 57, 22, 3.6, .7], [18, 57, 20, 3.2, .6], [-5, 1, 5, 4, .5], [38, 27, 4, 4, .45], [88, -2, 5, 8, .6], [86, 13, 4, 6, .6]]
// Longitude, latitude, radius in degrees, how bright (+) or dark (-) inside, rays.
const craters = [[-11.2, -43.3, 1.5, .5, 62], [-20, 9.6, 1.7, .3, 16], [-38, 8.1, .75, .5, 10], [-47.5, 23.7, .8, .9, 9], [46.8, 16.1, .6, .6, 9], [61, -8.9, 2.2, .3, 12], [60.5, -25.3, 3], [-9.3, 51.6, 1.8, -.75], [-14.4, -58.4, 3.8], [-1.8, -9.2, 2.6, -.05], [-2.8, -13.4, 2], [-1.9, -18.2, 1.7], [-68, -5.4, 3.4, -.7], [26.4, -11.4, 1.8], [24, -13.2, 1.7], [23.6, -18, 1.7], [-4, 29.7, 1.5, -.3], [-40, -17.6, 1.9], [-6.3, -50.5, 2.8], [-21.8, -49.6, 2.5], [-55, -44.4, 3.9, -.2], [29.9, 31.8, 1.7], [17.4, 50.2, 1.6], [16.3, 44.3, 1.2], [39, 46.7, 1.5], [44, 46.7, .8, -.3], [-3.2, -30, 1.2], [5.1, -11.3, 2.3], [14, -41, 2.4], [-60, -51, 1.9], [55.5, -16.5, 1.7], [-21.5, -20.7, .9], [40, -20.6, 1.2], [34, -29.7, 1.6, -.1], [80.9, -20.2, 2.3], [-27.9, -29.9, 1.6]]

// Done a little at a time: call `next` until it is done.
export function* moonFace(size = 640) {
  let seed = 7
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const spot = (lon, lat) => [cos(lat * rad) * sin(lon * rad), sin(lat * rad), cos(lat * rad) * cos(lon * rad)]
  const grid = new Float32Array(65 * 65).map(luck), wave = (x, y) => {
    x = ((x % 64) + 64) % 64; y = ((y % 64) + 64) % 64
    const i = floor(x), j = floor(y), a = (x - i) ** 2 * (3 - 2 * (x - i)), b = (y - j) ** 2 * (3 - 2 * (y - j)), g = (u, v) => grid[(v % 64) * 65 + u % 64]
    return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b
  }
  const cloud = (x, y) => wave(x, y) * .5 + wave(x * 2.1 + 9, y * 2.1) * .27 + wave(x * 4.3, y * 4.3 + 5) * .15 + wave(x * 9, y * 9) * .08
  const n = size * size, high = new Float32Array(n), light = new Float32Array(n), sea = new Float32Array(n), half = size / 2
  for (let j = 0; j < size; j++) {
    if (j % 6 === 0) yield
    for (let i = 0; i < size; i++) {
    const x = (i + .5) / half - 1, y = 1 - (j + .5) / half, r = x * x + y * y, k = j * size + i
    if (r >= 1) continue
    const z = sqrt(1 - r), lat = Math.asin(y) / rad, lon = Math.atan2(x, z) / rad, rough = cloud(lon * .16 + 20, lat * .16 + 20), torn = (rough - .5) * 1.15
    let dark = 0
    for (const [a, b, u, v, much] of seas) {
      const q = hypot((lon - a) * cos(lat * rad) / cos(b * rad) / u, (lat - b) / v) + torn
      if (q < 1.15) dark = max(dark, much * min(1, (1.15 - q) / .28))
    }
    sea[k] = dark
    light[k] = .80 + (cloud(lon * .5, lat * .5) - .5) * .30 - dark * (.44 + (rough - .5) * .22)
    high[k] = (cloud(lon * .9 + 3, lat * .9) - .5) * .010 * (1 - dark * .8)
    }
  }
  const dig = (lon, lat, deg, tone = 0, rays = 0) => {
    const [cx, cy, cz] = spot(lon, lat), r = deg * rad, reach = max(r * 1.9, rays * rad), turn = luck() * 6
    const i0 = max(0, floor((cx - reach + 1) * half)), i1 = min(size - 1, (cx + reach + 1) * half), j0 = max(0, floor((1 - cy - reach) * half)), j1 = min(size - 1, (1 - cy + reach) * half)
    // Across the slope of the ball: two directions on the ground at the crater.
    const el = hypot(cz, cx), ex = cz / el, ez = -cx / el
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + .5) / half - 1, y = 1 - (j + .5) / half, f = 1 - x * x - y * y
      if (f <= 0) continue
      const z = sqrt(f), d = hypot(x - cx, y - cy, z - cz), t = d / r, k = j * size + i
      if (d > reach) continue
      if (t < 1.9) {
        const wall = t < 1 ? -(1 - t ** 4) * .30 : 0, rim = .17 * exp(-(((t - 1) / .22) ** 2)), peak = deg > 1.2 && t < .3 && tone > -.4 ? .12 * (1 - t / .3) : 0
        high[k] += r * (wall + rim + peak) * (1 - sea[k] * .15)
        if (tone && t < 1.05) light[k] += (tone > 0 ? tone * .24 : tone * .5) * min(1, (1.05 - t) * 6)
      }
      if (rays) {
        const a = Math.atan2(y - cy, (x - cx) * ex + (z - cz) * ez) + turn, s = .5 + .5 * sin(a * 7 + 2 * sin(a * 3)), streak = max(0, s * s * .8 + .35 * sin(a * 17 + 1) - .22)
        const far = 1 - d / reach
        light[k] += far * far * (.16 * exp(-t * .30) + .40 * streak) * (t > 1 ? 1 : .2)
      }
    }
  }
  for (let i = 0; i < 1300; i++) {
    if (i % 24 === 0) yield
    const y = luck() * 2 - 1, a = (luck() - .5) * Math.PI, lat = Math.asin(y) / rad, lon = a / rad, p = spot(lon, lat), k = floor((1 - p[1]) * half) * size + floor((p[0] + 1) * half), size_ = .28 + .34 / sqrt(luck() + .02)
    if (sea[k] > .3 && luck() > .16) continue
    // The south is the most battered.
    if (lat > 0 && luck() > .72) continue
    dig(lon, lat, min(size_, sea[k] > .3 ? .5 : 2.4), sea[k] > .3 ? .35 : 0)
  }
  for (const c of craters) { dig(...c); yield }
  const out = new Uint8ClampedArray(n * 4)
  yield
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const k = j * size + i, a = high[k - (i > 0)], b = high[k + (i < size - 1)], c = high[max(0, k - size)], d = high[min(n - 1, k + size)]
    out[k * 4] = light[k] * 255
    out[k * 4 + 1] = 127.5 + (b - a) * half * 85
    out[k * 4 + 2] = 127.5 + (c - d) * half * 85
    out[k * 4 + 3] = 255
  }
  return out
}
