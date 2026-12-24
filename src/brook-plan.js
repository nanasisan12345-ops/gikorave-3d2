// Meadow north of the shrine lane: a winding brook with a plank bridge, a low
// grass hill and two round wells, after the original rooms river, idoA and idoB.
// Pure layout, shared by walking, scenery, the relay and tests.
import { silo, fromSilo, siloCan, siloLevel, atSilo } from './silo-plan.js'
export const meadow = { x0: -76.5, x1: -39.8, z0: -76, z1: -51.1, level: .42 }
export const gate = { x0: -52.9, x1: -49.9, z: -49.77 }
// The drawn ground reaches a little past the walkable part, under the trees.
export const field = { x0: -80.4, x1: -38.4, z0: -78.7, z1: -49.66 }
export const hill = { x: -66, z: -68.6, r: 8.2, h: 1.5 }
export const bridge = { x: -55.5, z: -62.2, half: 2.15, w: 2.1, rise: .16 }
export const wells = [
  { name: '井戸A', x: -43.9, z: -57.2 },
  { name: '井戸B', x: -43.9, z: -69 },
]
export const wellSize = { outer: 1.25, inner: .92, height: .56, chairs: 2.08 }
export const bench = { x: -53.9, z: -58.7, length: 3.3, seats: 3 }
export const shoreStone = { x: -54.72, z: -66.6 }
export const maple = { x: -48.3, z: -63.1 }, cherry = { x: -60.6, z: -66.6 }
// The road follows the east bank. Short paths leave it for the bridge and the wells.
export const roads = [
  [[-51.4, -49.6], [-51.4, -54], [-51.5, -60], [-51.8, -65], [-52, -70.5], [-51, -76.4]],
  [[-51.6, -62.2], [-53.6, -62.2]], [[-57.4, -62.2], [-60.4, -61.2], [-64, -59.4], [-65.9, -58.7]],
  [[-51.4, -57.2], [-46.4, -57.2]], [[-51.9, -69], [-46.4, -69]],
]
const course = [[-58.4, -80.5], [-56.9, -77.5], [-55.3, -74.5], [-54.7, -71.4], [-55.8, -68.4], [-56, -65.4], [-55.5, -62.2], [-55.9, -59.6], [-58.2, -57], [-61.9, -55.4], [-65.1, -53.4], [-67.2, -50.4], [-68.2, -48]]
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }
// Even samples along a Catmull-Rom curve through the course.
export const stream = []
for (let i = 1; i < course.length - 2; i++) for (let j = 0; j < 8; j++) {
  const t = j / 8, at = k => {
    const [a, b, c, d] = [-1, 0, 1, 2].map(o => course[i + o][k])
    return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
  }
  stream.push([at(0), at(1)])
}
export const water = { half: 1.05, upper: .3, lower: .15, fall: -60.6, bed: .17 }
export const waterLevel = z => water.lower + (water.upper - water.lower) * smooth((water.fall - z) / .7)
export function fromStream(x, z) {
  if (x > -52.5 || x < -70) return 9
  let best = 81
  for (let i = 1; i < stream.length; i++) {
    const [ax, az] = stream[i - 1], [bx, bz] = stream[i], dx = bx - ax, dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    best = Math.min(best, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2)
  }
  return Math.sqrt(best)
}
export const onBridge = (x, z, r = 0) => Math.abs(x - bridge.x) < bridge.half && Math.abs(z - bridge.z) < bridge.w / 2 - r
export function inBrook(x, z, r = 0) {
  if (x > gate.x0 + r && x < gate.x1 - r && z > meadow.z1 - 2 && z < gate.z + 2) return true
  const round = siloCan(x, z, r)
  if (round !== undefined) return round
  if (x < meadow.x0 + r || x > meadow.x1 - r || z < meadow.z0 + r || z > meadow.z1 - r) return false
  return onBridge(x, z, r) || fromStream(x, z) > water.half + r * .7
}
export const isBrook = (x, z) => z < gate.z - .4 && x < field.x1 && x > field.x0
// Grass level: a gentle ramp up from the lane, then the hill.
export function lawn(x, z) {
  const d = Math.hypot(x - hill.x, z - hill.z) / hill.r
  const edge = smooth((x - field.x0) / (meadow.x0 - field.x0)) * smooth((field.x1 - x) / (field.x1 - meadow.x1)) * smooth((z - field.z0) / (meadow.z0 - field.z0))
  const grass = (meadow.level * smooth((-50.7 - z) / 3) + (d < 1 ? hill.h * Math.cos(d * Math.PI / 2) ** 2 : 0)) * edge
  // Level ground at the foot of the silo.
  const far = fromSilo(x, z) - silo.out
  return far < 2.1 ? silo.base + (grass - silo.base) * smooth(far / 2.1) : grass
}
export function brookLevel(x, z, tread = false) {
  const up = siloLevel(x, z, tread)
  if (up !== undefined) return up
  const rise = onBridge(x, z) ? bridge.rise * Math.min(1, (bridge.half - Math.abs(x - bridge.x)) / .4) : 0
  return lawn(x, z) + rise
}
export const brookName = (x, z) => atSilo(x, z) ? 'サイロ' : wells.find(w => Math.max(Math.abs(x - w.x), Math.abs(z - w.z)) < 4.1)?.name ?? '小川'
