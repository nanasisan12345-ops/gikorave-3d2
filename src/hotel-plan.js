// The hotel on the southern headland, in metres. Numbers only: the page, the way finding, the server and
// the Blender models (tools/blender/hotel.py) share them.
// The house has a frame of its own: u runs along the row of rooms (south-east), v looks out to sea
// (north-east). The middle of the lobby tower is u = v = 0.
const { sin, cos, PI, hypot, min, max, abs } = Math
export const site = { x: 3.5, z: 90, turn: 32 * PI / 180 }
const C = cos(site.turn), S = sin(site.turn)
export const toTown = (u, v) => ({ x: site.x + u * C + v * S, z: site.z + u * S - v * C })
export const toHouse = (x, z) => ({ u: (x - site.x) * C + (z - site.z) * S, v: (x - site.x) * S - (z - site.z) * C })
// A way of facing in the house (0 looks out to sea, a quarter turn along the row) as a way of facing in the town.
export const facing = a => PI - site.turn - a
const fromTown = list => list.map(([x, z]) => { const p = toHouse(x, z); return [p.u, p.v] })

export const smoothLine = (points, n = 8, closed = false) => {
  const out = [], k = points.length, at = i => closed ? points[(i + k) % k] : points[max(0, min(k - 1, i))]
  for (let i = 0; i < (closed ? k : k - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let j = 0; j < n; j++) { const t = j / n; out.push([0, 1].map(e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))) }
  }
  return closed ? out : [...out, points.at(-1)]
}

// ---- The house
export const floor = .45, deckLevel = .05
export const row = { u0: 5, wide: 4.6, rooms: 4, step: .45, back: -12.2, cv: -9 }
row.end = row.u0 + row.wide * row.rooms
// How far each floor comes out, on the straight and at the round end.
export const front = [null, 6.2, 4, 1.8, -.4, -2.6, -4.3], round = [null, 12.6, 10.9, 9.2, 7.5, 5.8, 4.2]
export const over = .95
// Where the plants in the trough of each terrace begin: clear of the lobby tower, its columns and its cornices.
export const planted = [null, null, 5.5, 7, 5.35, 6.1]
export function edge(f, a, rooms = row.rooms, arc = 24) {
  const out = []
  for (let i = 0; i < rooms; i++) out.push([row.u0 + row.wide * i - (i ? 0 : 1.2), f + row.step * i], [row.u0 + row.wide * (i + 1), f + row.step * i])
  if (arc) {
    const b = f + row.step * (rooms - 1) - row.cv
    for (let k = 1; k <= arc; k++) { const t = PI / 2 * k / arc; out.push([row.end + a * sin(t), row.cv + b * cos(t)]) }
    out.push([row.end + a * .98, -10.6], [row.end + a * .93, row.back])
  }
  return out
}
const closed = line => [...line, [row.u0 - 1.2, row.back]]
export const tower = { radius: 5.6, base: 8 }
const terrace = closed(edge(front[1], round[1])), glass = closed(edge(front[2] - over, round[2] - over))

// ---- Arriving: a wide roof over the drive, north of the lobby. p runs along the drive (to the west), q away from the door.
const A = 118 * PI / 180
export const port = { out: 9.2, wide: 12.2, deep: 7.4, court: [22, 8.4], turn: A }
export const portPoint = (p, q) => [port.out * cos(A) - p * sin(A) + q * cos(A), port.out * sin(A) + p * cos(A) + q * sin(A)]
export const pill = (w, d, r, n = 6) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([a, b, k]) => Array.from({ length: n + 1 }, (_, i) => { const t = PI / 2 * (k + i / n); return [a * (w / 2 - r) + r * cos(t), b * (d / 2 - r) + r * sin(t)] }))
const court = pill(...port.court, 3).map(p => portPoint(...p))

// ---- The headland, its garden and its water
// Towards the town it ends behind the gardens of the south street; the sea side is a curve.
export const land = [...fromTown([[-9.4, 76.6], [-4.85, 76.6], [10.3, 76.6], [10.3, 73.4], [15, 73.4]]), ...smoothLine([[6, 20.6], [13, 20.8], [22, 21.2], [30, 19.6], [36.4, 14.4], [39.6, 6], [40.2, -4], [37.5, -14], [30, -23], [16, -27], [-2, -26], [-16, -20], [-19, -5]], 6)]
const deck = smoothLine([[3.4, 12.9], [3.4, 20], [13, 20.25], [22, 20.6], [29.6, 19.1], [35.6, 14], [38.6, 5.8], [38.8, -3], [35.5, -3], [35.4, 4], [33.4, 8.6], [29.5, 12.7]], 6, true)
// The still black water before the restaurant, and the long pool whose far side is the edge of the sea.
export const mirror = [[6.6, 8.3], [18.6, 9.2], [23.2, 9.6], [27, 9.3], [27.6, 10.4], [26.8, 11.9], [23.4, 12.4], [6.6, 11.8]]
// Its near side leaves a broad way between the water and the feet of the loungers.
const curve = smoothLine([[26.6, 16.6], [28.4, 16.8], [29.4, 17.5], [28.5, 18.7], [26, 19.6], [22, 20.12]], 6)
export const pool = [[8.6, 16.6], ...curve, [13, 19.95], [8.6, 19.85]]
export const swell = (list, d) => { // a line round the outside of a polygon, d away from it
  const n = list.length, turn = list.reduce((s, [a, b], i) => { const [c, e] = list[(i + 1) % n]; return s + a * e - c * b }, 0) > 0 ? 1 : -1
  return list.map((p, i) => {
    const a = list[(i + n - 1) % n], b = list[(i + 1) % n], l = hypot(p[0] - a[0], p[1] - a[1]) || 1, m = hypot(b[0] - p[0], b[1] - p[1]) || 1
    const x = (p[1] - a[1]) / l + (b[1] - p[1]) / m, y = -(p[0] - a[0]) / l - (b[0] - p[0]) / m, k = 2 / max(.7, x * x + y * y)
    return [p[0] + x * k * d * turn, p[1] + y * k * d * turn]
  })
}
// The place before the entrance: open paving from the south street to the drive, between two long raised beds.
// It counts as the street (name, chat, server); the grounds of the hotel begin at the drive.
export const arrival = { x0: -4.65, x1: 10.3, z0: 68.4, walk: 2.7, beds: [{ x: -3.05, z: 72.4, w: 3.2, d: 5.6, r: 1.2 }, { x: 9.65, z: 72.4, w: 1.1, d: 5.6, r: .55 }] }
export const bedEdges = arrival.beds.map(({ x, z, w, d, r }) => fromTown(pill(w, d, r).map(([a, b]) => [x + a, z + b])))
// It reaches well into the street and the drive, so that nobody is stopped at a seam.
const fore = fromTown([[arrival.x0, 66.9], [11.6, 66.9], [11.6, 78.6], [arrival.x0, 78.6]])
// Ways that climb: from one point to another, half as wide as `half`, level y0 to y1.
// The first pair crosses the black water on stepping stones.
const brink = u => front[1] + row.step * max(0, min(row.rooms - 1, Math.floor((u - row.u0) / row.wide)))
export const crossings = [10.8, 20.9]
export const stoneLevel = .2
const rim = t => [row.end + round[1] * sin(t), row.cv + (front[1] + 3 * row.step - row.cv) * cos(t)]
const east = (() => { const [u, v] = rim(.86), a = .62; return { from: [u - .5 * sin(a), v - .5 * cos(a)], to: [u + 1.2 * sin(a), v + 1.2 * cos(a)], half: 1.2, y0: floor, y1: deckLevel, a } })()
export const slopes = [
  ...crossings.flatMap(u => [
    { from: [u, brink(u)], to: [u, brink(u) + .9], half: 1.2, y0: floor, y1: stoneLevel },
    { from: [u, brink(u) + .9], to: [u, 12.6], half: 1.1, y0: stoneLevel, y1: stoneLevel },
    { from: [u, 12.6], to: [u, 13], half: 1.1, y0: stoneLevel, y1: deckLevel },
  ]),
  { from: portPoint(0, -port.out + 8), to: portPoint(0, -port.out + 8.95), half: 3.1, y0: floor, y1: 0, door: true },
  east,
  { from: [6.9, 20.2], to: [6.9, 22.7], half: 1.5, y0: deckLevel, y1: -.6, beach: true },
]
const strip = ({ from: [a, b], to: [c, d], half }, more = 0) => {
  const l = hypot(c - a, d - b), x = (c - a) / l, y = (d - b) / l
  return [[-more, -1], [l + more, -1], [l + more, 1], [-more, 1]].map(([t, s]) => [a + x * t - y * half * s, b + y * t + x * half * s])
}

// The low walls beside a flight of steps: nobody climbs on from the side.
const cheeks = ({ from: [a, b], to: [c, d], half }) => {
  const l = hypot(c - a, d - b), x = (c - a) / l, y = (d - b) / l
  return [-1, 1].map(s => [[0, half], [l, half], [l, half + .3], [0, half + .3]].map(([t, k]) => [a + x * t - y * k * s, b + y * t + x * k * s]))
}

// The low way from the end of the south street, which leaves the view of the sea open; and the sand below the garden.
export const walk = { x0: 10.35, x1: 14.6, z0: 65.1, z1: 79.4 }
const way = fromTown([[9.4, walk.z0], [walk.x1, walk.z0], [walk.x1, walk.z1], [walk.x0, walk.z1], [walk.x0, 68.6], [9.4, 68.4]])
const sandWay = fromTown([[18.8, 71.6], [25, 71.6], [25, 77.4], [22, 76.2], [18.8, 74.4]])
const path = [[33.2, -.2], [36, 1.6], [35.6, 6], [33.6, 5.6], [32, 3.2]]
// The lawn between the terrace and the pavilions, and a little over the paving round it.
const lawn = [[35.6, -3], [37, -3], [37, 4.7], [34.8, 9.8], [31.4, 14.7], [29.5, 14.6], [29.2, 13.2], [30.4, 9.4], [32.2, 6.4], [33.6, 3], [35, .4]]
const circle = (r, n = 40) => Array.from({ length: n }, (_, i) => [r * cos(2 * PI * i / n), r * sin(2 * PI * i / n)])
export const areas = [
  { name: 'way', edge: way, holes: [bedEdges[1]] }, { name: 'fore', edge: fore, holes: bedEdges }, { name: 'court', edge: court, holes: [circle(tower.base), ...cheeks(slopes.find(s => s.door))] },
  { name: 'door', edge: strip(slopes.find(s => s.door), 1) }, // the only way up to the round base from the drive; it reaches well into both
  { name: 'base', edge: circle(tower.base), holes: [circle(tower.radius + .72)], from: -4.5 },
  { name: 'terrace', edge: terrace, holes: [glass], from: -8 },
  { name: 'deck', edge: deck, holes: [swell(pool, .35), swell(mirror, .3)] },
  { name: 'path', edge: path, holes: cheeks(east) }, { name: 'lawn', edge: lawn, holes: cheeks(east) },
  ...crossings.map(u => ({ name: 'stones', edge: strip({ from: [u, brink(u) - 1.3], to: [u, 14.4], half: 1.1 }) })),
  { name: 'east', edge: strip(east, 1.3) },
  { name: 'steps', edge: strip({ from: [6.9, 19.4], to: [6.9, 25.4], half: 1.5 }) },
  { name: 'sand', edge: sandWay },
]
for (const a of areas) a.box = [min(...a.edge.map(p => p[0])), max(...a.edge.map(p => p[0])), min(...a.edge.map(p => p[1])), max(...a.edge.map(p => p[1]))]
export const plan = Object.fromEntries(areas.map(a => [a.name, a.edge])), hall = { terrace, glass }

export function within(list, u, v) {
  let odd = false
  for (let i = 0, j = list.length - 1; i < list.length; j = i++) {
    const [a, b] = list[i], [c, d] = list[j]
    if (b > v !== d > v && u < (c - a) * (v - b) / (d - b) + a) odd = !odd
  }
  return odd
}
export function away(list, u, v) { // how far from the line round a polygon
  let best = Infinity
  for (let i = 0, j = list.length - 1; i < list.length; j = i++) {
    const [a, b] = list[j], x = list[i][0] - a, y = list[i][1] - b, t = max(0, min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y || 1)))
    best = min(best, hypot(u - a - x * t, v - b - y * t))
  }
  return best
}
const near = (x, z) => x > 9.3 && z > 65 && x < 14.7 || z > 66.8 && z < 72 && x > -4.7 && x < 12 || z > 71.5 && z < 124 && x > -21 && x < 43
const standsOn = (a, u, v, r) => {
  const [u0, u1, v0, v1] = a.box
  return u > u0 && u < u1 && v > max(v0, a.from ?? -99) && v < v1 && within(a.edge, u, v) && away(a.edge, u, v) > r && !a.holes?.some(h => within(h, u, v) || away(h, u, v) < r)
}
// Where one may walk.
export function onHotel(x, z, r = 0) {
  if (!near(x, z)) return false
  const { u, v } = toHouse(x, z)
  return areas.some(a => standsOn(a, u, v, r))
}
// All of the grounds, for the name of the place: from the way at the end of the street to the point.
const grounds = [land, court, way]
export function isHotel(x, z) {
  if (!near(x, z) || x <= 10.1 && z < 75.5) return false
  const { u, v } = toHouse(x, z)
  return grounds.some(g => within(g, u, v)) || v > 19 && v < 22.7 && abs(u - 6.9) < 1.5
}
export function hotelLevel(x, z) {
  const { u, v } = toHouse(x, z)
  for (const { from: [a, b], to: [c, d], half, y0, y1, door } of slopes) {
    const l = hypot(c - a, d - b), x_ = (c - a) / l, y_ = (d - b) / l, t = (u - a) * x_ + (v - b) * y_, s = (v - b) * x_ - (u - a) * y_
    // Before the door the top step reaches back to the round base.
    if (abs(s) <= half + .05 && t >= (door ? -.8 : 0) && t <= l) return y0 + (y1 - y0) * max(0, t) / l
  }
  if (hypot(u, v) <= tower.base || within(terrace, u, v)) return floor
  if (within(way, u, v)) return deckLevel
  if (z < 76.5 && (v > 22.7 || !within(land, u, v)) && x > 14) return -.6
  return within(deck, u, v) ? deckLevel : 0
}
// Wheels stay on the way and the forecourt.
export const forWheels = (x, z) => {
  const { u, v } = toHouse(x, z)
  return hypot(u, v) > tower.base + 1 && (within(way, u, v) || within(court, u, v))
}

export const hotelPlace = {
  id: 'sea', name: 'ギコシーサイドホテル', x: 11.6, z: 75.2, yaw: .62, pitch: .06, zoom: 8.5,
  hint: '南の岬。まるいロビー、水ぎわのプールと庭',
}
// The rocky point stands out from the beach. The sea floor and the sea go by this too (sky.js has a copy).
const smooth = (a, b, x) => { const f = max(0, min(1, (x - a) / (b - a))); return f * f * (3 - 2 * f) }
export const headland = z => 15 * smooth(78, 95, z) * (1 - smooth(102, 126, z))

// ---- What stands in the garden: the page, the seats and the models go by the same places.
export const loungers = [[5.4, 1, 0, 17.2], [13, 1, -1], [15.5, 0, 1], [23.6, 0, -1], [26.4, 1, 1]].map(([u, shade, side, v = 13.72]) => ({ u, v, shade, side })) // side: where one gets on, if only one side is free
export const cabanas = [[33.6, 11.4, .85], [36.3, 7, 1.15], [37, 2.2, 1.42, -1]].map(([u, v, a, side = 0]) => ({ u, v, a, side }))
// The fire burns on a tongue of stone at the near side, so the water stays open towards the sea.
export const fire = { u: 18.5, v: 17.0 }

// ---- The pool as a swimmer knows it. Water stands at `level`, the tiles lie at `bed`; broad steps lead down from the west.
export const bath = { level: .10, bed: -1.05, steps: [[8.6, -.18], [8.98, -.47], [9.36, -.76]], foot: 9.74, tongue: [fire.u - 1.3, fire.u + 1.3, 18.3], lane: 19.05 }
const body = .36 // as far as a swimmer keeps from the walls
const wet = (u, v, r = body) => u > bath.foot + r - .2 && within(pool, u, v) && away(pool, u, v) > r && !(u > bath.tongue[0] - r && u < bath.tongue[1] + r && v < bath.tongue[2] + r)
const pools_ = [min(...pool.map(p => p[0])), max(...pool.map(p => p[0])), min(...pool.map(p => p[1])), max(...pool.map(p => p[1]))]
export function inPool(x, z, r = body - .03) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || !near(x, z)) return false
  const { u, v } = toHouse(x, z)
  return u > pools_[0] && u < pools_[1] && v > pools_[2] && v < pools_[3] && wet(u, v, r)
}
// The place in the water that is nearest to (x, z), on a fine net.
const net = []
for (let u = 9.9; u < pools_[1]; u += .2) for (let v = pools_[2] + body + .01; v < pools_[3]; v += .12) if (wet(u, v)) net.push([u, v])
export function poolPoint(x, z) {
  const { u, v } = toHouse(x, z)
  if (wet(u, v)) return { x, z }
  let best, far = Infinity
  for (const q of net) { const d = hypot(q[0] - u, q[1] - v); if (d < far) { far = d; best = q } }
  return toTown(...best)
}
// From one place in the water to another: round the tongue of stone, if it lies between them.
export function poolRoute(from, to) {
  const a = toHouse(from.x, from.z), b = toHouse(to.x, to.z), [l, r, v] = bath.tongue, way = []
  const at = u => a.v + (b.v - a.v) * (u - a.u) / (b.u - a.u || 1e-6)
  const ends = a.u < b.u ? [l, r] : [r, l]
  if (min(a.u, b.u) < l && max(a.u, b.u) > r ? min(at(l), at(r)) < v + body + .1 : (a.u > l - body && a.u < r + body) !== (b.u > l - body && b.u < r + body) && min(a.v, b.v) < v + body)
    for (const u of ends) if ((u - a.u) * (b.u - u) > 0) way.push(toTown(u + (u === l ? -1 : 1) * (body + .06), bath.lane))
  return [...way, { x: to.x, z: to.z }]
}
export const basin = { advance(p, dx, dz) {
  const { x, z } = p
  if (inPool(x + dx, z + dz)) { p.x += dx; p.z += dz } else {
    // Along the wall, in the directions of the house.
    const s = dx * C + dz * S, t = dx * S - dz * C
    for (const [du, dv] of abs(s) > abs(t) ? [[s, 0], [0, t]] : [[0, t], [s, 0]]) {
      const nx = p.x + du * C + dv * S, nz = p.z + du * S - dv * C
      if (inPool(nx, nz)) { p.x = nx; p.z = nz; break }
    }
    // Where the wall bends: a little aside.
    if (p.x === x && p.z === z) for (const turn of [.5, -.5, 1, -1]) {
      const nx = x + dx * cos(turn) - dz * sin(turn), nz = z + dx * sin(turn) + dz * cos(turn)
      if (inPool(nx, nz)) { p.x = nx; p.z = nz; break }
    }
  }
  return hypot(x - p.x, z - p.z)
} }
// How far from the edge of the water somebody on the deck stands.
export function poolside(x, z) {
  if (!near(x, z)) return Infinity
  const { u, v } = toHouse(x, z)
  return within(pool, u, v) ? 0 : away(pool, u, v)
}
// Where one climbs out: by the steps in the west, else over the near side.
export function poolExits(x, z) {
  const { u } = toHouse(x, z), side = [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6].map(d => toTown(min(28, max(9, u + d)), 15.72)), west = toTown(7.72, 18.2)
  return u < 11.4 ? [west, ...side] : [...side, west]
}
export const palms = [[5.2, 13.4, 1, 1.15], [4.4, 18.9, 0, .95], [28.5, 11.7, 2, 1.1], [32.6, 14.9, 0, 1], [38.4, -1.6, 1, .95], [36.4, -8.6, 2, 1.1], [35.4, 9.5, 1, .9], [12.6, -16.4, 1, 1.2], [24, -17, 0, 1.15]].map(([u, v, kind, s]) => ({ u, v, kind, s }))
// Two pairs stand in the beds before the entrance.
for (const [x, z, kind, s] of [[-2.7, 71.5, 1, 1.05], [-3.3, 74.2, 0, .95], [9.65, 71.5, 0, 1], [9.65, 74.2, 1, .92]]) palms.push({ ...toHouse(x, z), kind, s, raised: true })
export const lampPosts = [[4.4, 13.1], [8, 13.1], [14.15, 13.1], [22.35, 13.1], [29.2, 12.9], [33.6, 9.2], [35.2, 4.5], [35, -1.4], [6.9 - 1.8, 20], [6.9 + 1.8, 20.1]].map(([u, v]) => ({ u, v }))
export const wayLamps = [66.5, 69.7, 72.9, 76].map((z, i) => ({ x: i % 2 ? walk.x0 + .1 : walk.x1 - .1, z }))
export const benches = [[13.35, 68.4], [13.35, 72.2]].map(([x, z]) => ({ x, z }))
