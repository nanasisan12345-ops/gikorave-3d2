// The sky over the harbour, worked out from the date alone: no service is asked. Planets from the
// approximate elements of JPL (good to a few arc minutes, 1800-2050), the Moon from the largest terms
// of its theory (some tenths of a degree). Angles in degrees; times in milliseconds.
const rad = Math.PI / 180, day = 86400000, minute = 60000
export const place = { name: '神戸', lat: 34.69, lon: 135.2 }
const mod = (a, n = 360) => ((a % n) + n) % n
const sin = a => Math.sin(a * rad), cos = a => Math.cos(a * rad), atan2 = (y, x) => Math.atan2(y, x) / rad, asin = v => Math.asin(Math.max(-1, Math.min(1, v))) / rad
const since = ms => ms / day - 10957.5 // days since J2000
const tilt = 23.43928

const table = {
  水星: [.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, .00000037, .00001906, -.00594749, 149472.67411175, .16047689, -.12534081],
  金星: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, .0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418],
  地球: [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, .00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0],
  火星: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, .00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343],
  木星: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106],
  土星: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794],
  天王星: [19.18916464, .04725744, .77263783, 313.23810451, 170.9542763, 74.01692503, -.00196176, -.00004397, -.00242939, 428.48202785, .40805281, .04240589],
  海王星: [30.06992276, .00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, .00026291, .00005105, .00035372, 218.45945325, -.32241464, -.00508664],
}
export const planets = ['水星', '金星', '火星', '木星', '土星', '天王星', '海王星']
// Around the Sun, in the ecliptic of J2000.
function around(name, ms) {
  const t = since(ms) / 36525, e = table[name], [a, ec, I, L, w, node] = [0, 1, 2, 3, 4, 5].map(i => e[i] + e[i + 6] * t)
  const M = mod(L - w + 180) - 180
  let E = M + ec / rad * sin(M)
  for (let i = 0; i < 7; i++) E += (M - E + ec / rad * sin(E)) / (1 - ec * cos(E))
  const x = a * (cos(E) - ec), y = a * Math.sqrt(1 - ec * ec) * sin(E), p = w - node
  return [
    (cos(p) * cos(node) - sin(p) * sin(node) * cos(I)) * x + (-sin(p) * cos(node) - cos(p) * sin(node) * cos(I)) * y,
    (cos(p) * sin(node) + sin(p) * cos(node) * cos(I)) * x + (-sin(p) * sin(node) + cos(p) * cos(node) * cos(I)) * y,
    sin(p) * sin(I) * x + cos(p) * sin(I) * y,
  ]
}
export function equator([x, y, z]) {
  const v = y * cos(tilt) - z * sin(tilt), w = y * sin(tilt) + z * cos(tilt)
  return { ra: mod(atan2(v, x)), dec: atan2(w, Math.hypot(x, v)), far: Math.hypot(x, y, z) }
}
export const vector = (ra, dec) => [cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec)]
export const apart = (a, b) => { const u = vector(a.ra, a.dec), v = vector(b.ra, b.dec); return atan2(Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) }

export function sun(ms) { const e = around('地球', ms); return equator(e.map(v => -v)) }
// lit: how much of the disc is bright, size: its diameter in degrees.
const wide = { 水星: 6.74, 金星: 16.92, 火星: 9.36, 木星: 196.9, 土星: 165.5, 天王星: 70.5, 海王星: 68.3 } // seconds of arc at one astronomical unit
const glow = { 水星: [-.4, .038], 金星: [-4.4, .013], 火星: [-1.5, .016], 木星: [-9.4, .005], 土星: [-8.7, .044], 天王星: [-7.2, 0], 海王星: [-6.9, 0] }
export function planet(name, ms) {
  const e = around('地球', ms)
  let p = around(name, ms), g = p.map((v, i) => v - e[i])
  // The light has been on its way for a while.
  p = around(name, ms - Math.hypot(...g) * 499 * 1000)
  g = p.map((v, i) => v - e[i])
  const q = equator(g), r = Math.hypot(...p), s = Math.hypot(...e), phase = Math.acos(Math.max(-1, Math.min(1, (r * r + q.far * q.far - s * s) / (2 * r * q.far)))) / rad
  const out = { name, ...q, sun: r, lit: (1 + cos(phase)) / 2, phase, size: wide[name] / q.far / 3600, mag: glow[name][0] + 5 * Math.log10(r * q.far) + glow[name][1] * phase }
  if (name === '土星') {
    // How far the rings are open: the angle between their plane and the line of sight.
    const pole = vector(40.59, 83.54), v = vector(q.ra, q.dec)
    out.open = asin(-(pole[0] * v[0] + pole[1] * v[1] + pole[2] * v[2]))
    out.mag -= 2.6 * Math.abs(sin(out.open)) - 1.25 * sin(out.open) ** 2
  }
  return out
}
// Phase in degrees: 0 new, 90 first quarter, 180 full.
export function moon(ms) {
  const d = since(ms), L = 218.3164 + 13.17639648 * d, D = 297.8502 + 12.19074912 * d, M = 357.5291 + .98560028 * d, m = 134.9634 + 13.06499295 * d, F = 93.2721 + 13.22935024 * d
  const lon = L + 6.289 * sin(m) + 1.274 * sin(2 * D - m) + .658 * sin(2 * D) + .214 * sin(2 * m) - .186 * sin(M) - .114 * sin(2 * F) + .059 * sin(2 * D - 2 * m) + .057 * sin(2 * D - M - m) + .053 * sin(2 * D + m) + .046 * sin(2 * D - M) + .041 * sin(m - M) - .035 * sin(D) - .031 * sin(m + M)
  const lat = 5.128 * sin(F) + .281 * sin(m + F) + .278 * sin(m - F) + .173 * sin(2 * D - F) + .055 * sin(2 * D + F - m) + .046 * sin(2 * D - F - m)
  const far = 385001 - 20905 * cos(m) - 3699 * cos(2 * D - m) - 2956 * cos(2 * D) - 570 * cos(2 * m)
  // Longitudes above are of date; the stars here are of J2000.
  const old = lon - .0000382 * d, q = equator([cos(lat) * cos(old), cos(lat) * sin(old), sin(lat)])
  const s = sun(ms), gap = apart(q, s), S = 280.4665 + .98564736 * d + 1.915 * sin(M) + .02 * sin(2 * M)
  return { name: '月', ra: q.ra, dec: q.dec, far, phase: mod(lon - S), lit: (1 - cos(gap)) / 2, size: 2 * asin(1737.4 / far), mag: -12.7 + 6 * (1 - (1 - cos(gap)) / 2) }
}
export const moonNames = [[12, '新月のころ'], [80, '三日月のころ'], [100, '上弦の月'], [168, 'ふくらむ月'], [192, '満月'], [260, '欠けていく月'], [280, '下弦の月'], [348, '明け方の細い月'], [361, '新月のころ']]
export const moonName = phase => moonNames.find(m => phase < m[0])[1]

/* ------- from the place on the ground */
export const sidereal = ms => mod(280.46061837 + 360.98564736629 * since(ms) + place.lon)
// az: 0 north, 90 east.
export function horizon({ ra, dec }, ms) {
  const h = sidereal(ms) - ra, { lat } = place
  return { alt: asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(h)), az: mod(atan2(-cos(dec) * sin(h), sin(dec) * cos(lat) - cos(dec) * cos(h) * sin(lat))) }
}
// Rows of the turn from the equator's axes to east, up and south: what the dome is drawn with.
export function turnTo(ms) {
  const s = sidereal(ms), { lat } = place
  return [-sin(s), cos(s), 0, cos(lat) * cos(s), cos(lat) * sin(s), sin(lat), sin(lat) * cos(s), sin(lat) * sin(s), -cos(lat)]
}
export const compass = az => ['北', '北東', '東', '南東', '南', '南西', '西', '北西'][Math.round(mod(az) / 45) % 8]
export const heightWord = alt => alt > 72 ? '頭の真上' : alt > 48 ? '高いところ' : alt > 24 ? '中くらいの高さ' : '低いところ'

/* ------- the night of a day */
// Midnight of Japan at the start of the day on which this evening began.
export const evening = ms => Math.floor((ms + 9 * 3600e3 - 12 * 3600e3) / day) * day - 9 * 3600e3
export const clockText = ms => { const m = Math.round((ms + 9 * 3600e3) / minute); return Math.floor(mod(m, 1440) / 60) + ':' + String(mod(m, 60)).padStart(2, '0') }
function crossing(from, to, high) {
  for (let i = 0; i < 26; i++) { const mid = (from + to) / 2; if (high(mid) === high(from)) from = mid; else to = mid }
  return Math.round(from / minute) * minute
}
// Dark: the Sun more than `deep` below. Noon to noon.
export function night(ms, deep = 12) {
  const noon = evening(ms) + day / 2, down = t => horizon(sun(t), t).alt < -deep
  return { from: crossing(noon, noon + day / 2, down), to: crossing(noon + day / 2, noon + day, down) }
}
// `what(t)` gives the place in the sky. When is it best between two times, and above `low` from when to when?
export function best(what, from, to, low = 12) {
  let top = null, first = null, last = null
  for (let t = from; t <= to; t += 10 * minute) {
    const p = horizon(what(t), t)
    if (p.alt >= low) { first ??= t; last = t }
    if (!top || p.alt > top.alt) top = { ...p, at: t }
  }
  return first == null ? null : { from: first, to: last, ...top }
}
