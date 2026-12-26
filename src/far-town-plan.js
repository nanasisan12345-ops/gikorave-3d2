// Where the town across the sea stands, and the shape of its bridge.
import { lighthouseDeck } from './town.js'

// A long way off: it comes along with whoever looks, so that a walk hardly changes the view.
export const away = 225, bearing = 57 * Math.PI / 180, follow = .6
export function townAt(x, z, to = { x: 0, z: 0 }) {
  to.x = lighthouseDeck.x + Math.cos(bearing) * away + (x - lighthouseDeck.x) * follow
  to.z = lighthouseDeck.z - Math.sin(bearing) * away + (z - lighthouseDeck.z) * follow
  // From high up at the back of our own town it would lie beyond what the camera draws.
  const dx = to.x - x, dz = to.z - z, far = Math.hypot(dx, dz)
  if (far > 235) { to.x = x + dx / far * 235; to.z = z + dz / far * 235 }
  return to
}
// The bridge as tools/blender/fartown.py builds it.
export const bridge = { x0: 47, x1: 128, t0: 65, t1: 110, deck: 5.6, high: 19, z: 2.6 }
export function cable(x) {
  const { x0, x1, t0, t1, deck, high } = bridge
  if (x < t0) return deck + .5 + (high - deck - .5) * ((x - x0) / (t0 - x0)) ** 1.35
  if (x > t1) return deck + .5 + (high - deck - .5) * ((x1 - x) / (x1 - t1)) ** 1.35
  const u = (x - (t0 + t1) / 2) / ((t1 - t0) / 2)
  return deck + 1.5 + (high - deck - 1.5) * u * u
}
// Like the great bridge at Akashi, the lamps on the cables have a colour for each season and one for the weekend.
const dress = { 春: '#8dffb0', 夏: '#6fb6ff', 秋: '#ff9ec4', 冬: '#ffe28a', 休: '#5ff0d8' }
export function cableColor(season, ms) {
  const day = new Date(ms + 9 * 3600e3).getUTCDay()
  return dress[day % 6 ? season : '休'] ?? dress.春
}
// Street lamps on the slope, as fartown.py prints them for its hill.
export const slopeLamps = [[-62.1,4.6,-20.8], [-59.3,6.5,-23.7], [-57.1,7.8,-26.6], [-53.0,3.7,-17.9], [-49.9,5.4,-20.8], [-46.1,6.9,-23.7], [-41.8,7.7,-26.6], [-34.2,3.7,-17.9], [-31.6,5.6,-20.8], [-29.5,7.6,-23.7], [-27.6,8.8,-26.6], [-21.9,4.1,-17.9], [-17.9,6.0,-20.8], [-13.6,7.4,-23.7], [-9.6,7.8,-26.6], [-3.9,3.2,-17.9], [-1.9,4.5,-20.8], [0.1,5.8,-23.7], [2.7,6.7,-26.6], [10.2,3.6,-17.9], [14.5,5.9,-20.8], [18.4,8.7,-23.7], [21.5,10.6,-26.6], [25.7,5.0,-17.9], [27.8,7.7,-20.8], [30.6,10.6,-23.7], [34.2,12.5,-26.6]]
