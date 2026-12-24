// The silo west of the brook, after the original room. A stair winds once
// around the wall to the flat roof. Pure layout, shared by walking, scenery,
// the relay and tests. Angles are in degrees from south (+Z), rising eastwards.
const rad = Math.PI / 180
export const silo = { x: -71.4, z: -60.6, r: 4.8, out: 6.7, base: .42, rise: 8.2, treads: 41, from: 85, to: 340, end: 372, open: [343, 370] }
export const roof = silo.base + silo.rise
export const turbine = { x: -75.2, z: -73.3, r: .62, hub: 16.6, blade: 6, yaw: Math.PI / 4 }
// The pianist sits on the west side of the instrument and faces the town.
export const roofPiano = { x: silo.x - 1.5, z: silo.z - .9 }
export const benches = [{ x: silo.x + 3.1, z: silo.z - .3 }, { x: silo.x - 3.2, z: silo.z + 1.6 }]
export const around = (deg, d) => ({ x: silo.x + d * Math.sin(deg * rad), z: silo.z + d * Math.cos(deg * rad) })

export const fromSilo = (x, z) => Math.hypot(x - silo.x, z - silo.z)
export const atSilo = (x, z) => fromSilo(x, z) < silo.out + 2
export function bearing(x, z) {
  const a = Math.atan2(x - silo.x, z - silo.z) / rad
  return a < silo.from ? a + 360 : a
}
// Height of the roof, the stair or its landing, or undefined on the grass.
export function siloLevel(x, z, tread = false) {
  const d = fromSilo(x, z)
  if (d > silo.out) return
  if (d <= silo.r) return roof
  const a = bearing(x, z)
  if (a >= silo.end) return
  const f = Math.min(1, (a - silo.from) / (silo.to - silo.from))
  return silo.base + silo.rise * (tread ? Math.min(silo.treads, Math.floor(f * silo.treads) + 1) / silo.treads : f)
}
// Walls and railings. Undefined where the silo has no say.
export function siloCan(x, z, r = 0) {
  const d = fromSilo(x, z)
  if (d >= silo.out + r) return
  const a = bearing(x, z), through = (a - silo.open[0]) * rad * silo.r >= r && (silo.open[1] - a) * rad * silo.r >= r
  if (d <= silo.r - r) return true
  if (d < silo.r + r) return through
  if (a < silo.end) return d <= silo.out - r && (silo.end - a) * rad * d >= r
  // Grass beside the wall, between the landing and the lowest step.
  if ((a - silo.end) * rad * d < r) return false
  const post = around(silo.from, silo.out)
  return Math.hypot(x - post.x, z - post.z) < r + .06 ? false : undefined
}
