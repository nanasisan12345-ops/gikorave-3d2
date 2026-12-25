import { floorOf } from './town.js'

// Measure from the edge of each venue. The whole deck and dance floor get
// the selected volume, with smooth falloff across the stairs and the square.
function falloff(distance, range) {
  const t = Math.max(0, 1 - distance / range)
  return t * t * (3 - 2 * t)
}

export function hillLevel(p) {
  const { x, z, room } = p
  if (room === 'inside') return 0
  const dx = Math.max(14 - x, 0, x - 22),
    dz = Math.max(-0.6 - z, 0, z - 7.6)
  const below = 4.5 - floorOf(p)
  return falloff(Math.hypot(dx, dz, below), 11) * falloff(below, 8)
}

export function clubLevel({ x, z, room }) {
  if (room === 'inside') return 0
  const dx = Math.max((-21.3 - x) * 2.5, 0, x + 13.65),
    dz = Math.max(Math.abs(z + 14) - 5.55, 0)
  // The covered stage opens east onto the plaza. Less sound leaks out back.
  return falloff(Math.hypot(dx, dz), 10)
}

// Walking follows the spatial curve. Bound the rate of change for warps
// and doorways, including interrupted fades. Reach exact zero at rest.
export function approach(level, target, elapsed) {
  const step = Math.min(elapsed, 0.1) * 1.15
  return level + Math.max(-step, Math.min(step, target - level))
}
