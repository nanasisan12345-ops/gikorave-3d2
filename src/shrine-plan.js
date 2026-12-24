// Shrine quarter west of the north street: a walled lane, the bamboo approach
// and the raised precinct. Pure layout, shared by walking, scenery, the relay
// and tests. It keeps the arrangement of the original rooms, turned so that the
// lane runs west and the shrine lies to the south.
import { inBrook, isBrook, brookLevel, brookName } from './brook-plan.js'
import { inStadium, isStadium, ground as arena } from './stadium-plan.js'
export { inBrook, isBrook, inStadium, isStadium }
export const lane = { x0: -58.4, x1: -31.48, z0: -49.65, z1: -46.05 }
export const approach = { x0: -55.8, x1: -49.8, z0: -46.05, z1: -38.4 }
export const axis = -54
export const steps = { x0: axis - 1.5, x1: axis + 1.5, z0: approach.z1, z1: -36.6, treads: 6 }
export const yard = { x0: -61.8, x1: -48.6, z0: steps.z1, z1: -18.2, level: .9 }
// Festival ground on the same terrace, through a gap in the precinct's west fence.
// Five stalls face south; the staff aisle runs behind their counters.
export const festival = {
  x0: -79.4, x1: -62.4, z0: -38.15, z1: -28.5, counter: -36.2, step: { back: .65, w: 2.3, d: .42, h: .2 }, bays: [-76.55, -73.85, -71.15, -68.45, -65.75],
  gate: { z0: -35.3, z1: -32.95 }, float: { x: -72.2, z: -25 }, bench: -29.2, benches: [-70.6, -66.2, -63.95],
}
export const inFestival = (x, z) => x < yard.x0 - .3 && z >= festival.z0 - .5 && z <= festival.z1 + .5
// The hall looks north, down the path. Its terrace has one low step in front.
export const hall = { x: axis, z: -21.2, front: 2.1, porch: 5.05 }
const terrace = { half: 2.45, z0: hall.z - hall.porch - .1, z1: hall.z - hall.front, rise: .3 }
const sill = { half: 2.15, z0: hall.z - hall.porch - .57, rise: .15 }

const within = (v, a, b, r) => v >= a + r && v <= b - r
export function inShrine(x, z, r = 0) {
  return (x <= -31 && x >= lane.x0 + r && within(z, lane.z0, lane.z1, r)) ||
    (within(x, approach.x0, approach.x1, r) && z >= approach.z0 - 1 && z <= approach.z1 - r) ||
    (within(x, steps.x0, steps.x1, r) && z >= steps.z0 - 1 && z <= steps.z1 + 1) ||
    (within(x, yard.x0, yard.x1, r) && within(z, yard.z0, yard.z1, r)) ||
    (within(x, festival.x0, festival.x1, r) && within(z, festival.z0, festival.z1, r)) ||
    (x > festival.x1 - 1 && x < yard.x0 + 1 && within(z, festival.gate.z0, festival.gate.z1, r)) || inStadium(x, z, r) || inBrook(x, z, r)
}
export const isShrine = (x, z) => (x < -31.6 && z < -44) || x < -45
// Smooth height for movement. Treads only affect how the feet are drawn.
export function shrineLevel(x, z, tread = false) {
  if (isBrook(x, z)) return brookLevel(x, z, tread)
  if (isStadium(x, z)) return arena.level
  if (x < yard.x0) return x >= festival.x0 - .5 && z >= festival.z0 - .5 && z <= festival.z1 + .5 ? yard.level : 0
  if (x > yard.x1 || z < steps.z0) return 0
  if (z < yard.z0) {
    if (x < steps.x0 || x > steps.x1) return 0
    const f = (z - steps.z0) / (steps.z1 - steps.z0)
    return yard.level * (tread ? Math.min(steps.treads, Math.floor(f * steps.treads) + 1) / steps.treads : f)
  }
  const side = Math.abs(x - hall.x)
  if (side < terrace.half && z >= terrace.z0 && z <= terrace.z1) return yard.level + terrace.rise
  if (side < sill.half && z >= sill.z0 && z < terrace.z0) return yard.level + sill.rise
  return yard.level
}
export const placeName = (x, z) => inFestival(x, z) ? '祭屋台' : isStadium(x, z) ? '競技場' : isBrook(x, z) ? brookName(x, z) : z < lane.z1 + .3 ? '鰻道' : z < steps.z1 ? '神社入り口' : '神社'
