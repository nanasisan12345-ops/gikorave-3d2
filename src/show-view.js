// From where the fireworks are watched. Behind a building the eye goes up, on the spot,
// until the shells stand clear above the roofs.
import { burst } from './almanac.js'
import { isUnder, lighthouseDeck } from './town.js'

// The first step already clears parasols, awnings and the gate of the harbour.
export const rises = [0, 3.8, 5.8, 7.8, 9.8, 12, 14.5]
// The middle and the edges of the picture in the sky, seen from the front.
const spots = [[0, 0], [0, 4.5], [0, -4.5], [-4.5, 0], [4.5, 0], [3.2, 3.2], [-3.2, 3.2], [3.2, -3.2], [-3.2, -3.2]]

// How much of the fireworks is free of everything solid, from 0 to 1.
export function clearShare(ground, eye) {
  const dx = burst.x - eye.x, dz = burst.z - eye.z, l = Math.hypot(dx, dz) || 1
  const free = spots.filter(([side, up]) =>
    ground.obstruct(eye, { x: burst.x - dz / l * side, y: burst.y + up, z: burst.z + dx / l * side }, .1) >= 1)
  return free.length / spots.length
}
// Inside the tower no height helps: watch from its landing stage instead. From the way under
// the lookout, watch at the railing above.
const quay = { x: 55, z: -18.5 }, railing = { x: 21.15, z: 3.32 }
export const standIn = p => isUnder(p) ? railing : p.room === 'island' &&
  Math.hypot(p.x - lighthouseDeck.x, p.z - lighthouseDeck.z) < 2.6 ? quay : null
export function riseFor(ground, eye) {
  let best = 0, most = -1
  for (const up of rises) {
    const share = clearShare(ground, { x: eye.x, y: eye.y + up, z: eye.z })
    if (share >= .99) return up
    if (share > most + .01) { best = up; most = share }
  }
  return best
}
