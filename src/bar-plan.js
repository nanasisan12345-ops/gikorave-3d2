// The bars on paper: where a glass can stand, how wide it is inside and how each drink is made.
// Nothing here draws. The inside of each glass is shared with tools/blender/drinks.py.
import shapes from './bar-glasses.json' with { type: 'json' }
import { bar, toRoom } from './hotel-ground-plan.js'

const { PI, min, max } = Math
const clamp = t => min(1, max(0, t))

/* ------- where a glass can stand */
// By room index: height of the top and [x, z, width, depth] of the counters, as in the plans.
const deep = .27
export const counters = {
  9: { top: .543, inset: .27, rects: [[0, 0, 2.74, 2.74]] },
  10: { top: 1.083, rects: [[-.74, -.55, 1.12, 9.76]] },
  12: { top: 1.083, rects: [[0, -1.325, 7.4, 1.05], [-3.175, -2.875, 1.05, 4.15], [3.175, -2.875, 1.05, 4.15]] },
  13: { top: 1.084, rects: [[-5.225, -1.69, .86, 7.6], [-4.7, 1.687, 1.8, .86], [-4.7, -5.06, 1.8, .86], [-.475, 1.687, 4.75, .86], [5.72, 1.687, 5.57, .86]] },
  14: { top: 1.084, rects: [[-5.2, 4.5, 5.1, 4.36], [5.74, -7.31, 6.28, .86]] },
  16: { top: 1.083, rects: [[-1.5, -2.875, 12, 1.05], [3.975, -3.9, 1.05, 1.4]] },
  // The bar of the hotel bends round its keeper: five pieces of the arc.
  41: { top: 1.063, rects: [-.5, -.25, 0, .25, .5].map(a => { const p = toRoom(bar.u + 3.785 * Math.sin(a), bar.v + 3.785 * Math.cos(a)); return [p.x, p.z, .95, .5] }) },
}
// The place on the counters nearest to somebody, and which way they look at it.
export function placeFor(index, x, z) {
  const c = counters[index]
  if (!c) return null
  let best = null
  for (const [cx, cz, w, d] of c.rects) {
    const m = min(c.inset ?? deep, w / 2, d / 2), px = max(cx - w / 2 + m, min(cx + w / 2 - m, x)), pz = max(cz - d / 2 + m, min(cz + d / 2 - m, z)), away = Math.hypot(x - px, z - pz)
    if (best && away >= best.away) continue
    const wide = Math.abs(x - px) > Math.abs(z - pz)
    best = { x: px, y: c.top, z: pz, away, yaw: wide ? (x > px ? PI / 2 : -PI / 2) : z > pz ? 0 : PI }
  }
  return best
}
export const atHand = 1.95 // so near, the glass is left standing
export const size = 1.35 // the glasses are a little larger than life, like everything in the town
// Made in front of the guest, then pushed to the right, where the guest does not hide it.
// Dishes and bottles already stand on some counters: along the edge until there is room.
const middle = [0, .13, -.13, .26, -.26, .39, -.39, .52, -.52]
const asides = [.86, .78, .70, -.86, -.78, -.70, .60, -.60, .50, -.50, .42, -.42, .30, -.30, .15, -.15, 0]
export function clearSpot(index, x, z, free, aside) {
  const first = placeFor(index, x, z)
  if (!first) return null
  const c = Math.cos(first.yaw), s = Math.sin(first.yaw)
  for (const [along, back] of (aside ? asides : middle).flatMap(n => [[n, 0], [n, .12]])) {
    const at = { ...first, x: first.x + along * c - back * s, z: first.z - along * s - back * c }, p = placeFor(index, at.x, at.z)
    at.away = Math.hypot(x - at.x, z - at.z)
    // Still over the counter: placeFor would not move it.
    if (Math.hypot(p.x - at.x, p.z - at.z) < .02 && at.away < Math.max(atHand - .15, first.away + .1) && free(at)) return at
  }
  return first
}

/* ------- the inside of a glass */
export function radiusAt(kind, h) {
  const p = shapes[kind].inner
  for (let i = 1; i < p.length; i++) if (h <= p[i][1]) {
    const [r0, h0] = p[i - 1], [r1, h1] = p[i]
    return h1 > h0 ? r0 + (r1 - r0) * clamp((h - h0) / (h1 - h0)) : r1
  }
  return p.at(-1)[0]
}
export const bottomOf = kind => shapes[kind].inner[0][1]
export { shapes }

/* ------- how each one is made */
// pours: vessel, colour of the stream, how full afterwards, seconds. look: colours from the
// bottom to the surface when it is finished.
export const recipes = {
  beer: { pours: [['beerbottle', '#f6ac2a', 1, 2.0]], look: ['#e58d10', '#f9b32c', '#ffca4e'], foam: true, fizz: 18 },
  highball: { ice: 3, pours: [['whisky', '#b8621c', .22, .7], ['soda', '#eaf6fb', 1, 1.3]], look: ['#d98a1c', '#eca93a', '#f6c45c'], fizz: 18 },
  mojito: { ice: 3, pours: [['rum', '#f3f8f0', .28, .7], ['soda', '#eaf6fb', 1, 1.2]], look: ['#bfe39b', '#d3edb8', '#e4f5d2'], fizz: 14 },
  mule: { ice: 2, pours: [['rum', '#f3f8f0', .3, .7], ['soda', '#f0dca2', 1, 1.2]], look: ['#e6cd8c', '#efdca6', '#f6e8c0'], fizz: 8 },
  sunrise: { ice: 3, pours: [['rum', '#f7ecc4', .25, .6], ['juice', '#ff9f22', .93, 1.1], ['whisky', '#d01030', 1, .9]], early: ['#ff9410', '#ff9c18', '#ffa822'], look: ['#c4001f', '#ee3412', '#ff8a14', '#ffa51f', '#ffb22c'] },
  martini: { pours: [['mixer', '#f1f5e4', 1, 1.5]], look: ['#dfe8cf', '#ebf1de', '#f6f9ec'] },
  margarita: { shake: true, pours: [['shaker', '#dcea9a', 1, 1.5]], look: ['#c3dc6e', '#d3e688', '#e4f0ac'] },
  oldfash: { block: true, pours: [['whisky', '#b5561a', 1, 1.5]], look: ['#7a2c08', '#a94612', '#cf6f20'], deep: .95 },
  umeshu: { ball: true, pours: [['rum', '#eab53e', 1, 1.5]], look: ['#dd9c26', '#eab53e', '#f3ca62'] },
  sake: { pours: [['tokkuri', '#f8f5e4', 1, 1.5]], look: ['#ece6c8', '#f4f0da', '#faf8ea'], steam: true },
  secret: { shake: true, pours: [['shaker', '#2a45d8', 1, 1.6]], early: ['#1b2fb4', '#2a45d8', '#3f62ea'], look: ['#5a2fd6', '#b23fd8', '#ff74b4'], slow: 2.2 },
  water: { ice: 2, pours: [['soda', '#e8f5fb', 1, 1.2]], look: ['#cfe8f4', '#dcf0f9', '#ecf8fd'] },
}
export function timeline(kind) {
  const r = recipes[kind], plan = { glass: 0, ice: [], pours: [] }
  let t = .42
  if (r.shake) { plan.shake = [t, t + 1.45]; t += 1.6 }
  for (let i = 0; i < (r.block || r.ball ? 1 : r.ice ?? 0); i++) { plan.ice.push(t); t += .19 }
  if (plan.ice.length) t += .18
  let from = 0
  for (const [vessel, color, to, long] of r.pours) {
    plan.pours.push({ vessel, color, from, to, t0: t + .30, t1: t + .30 + long })
    from = to
    t += long + .60
  }
  if (r.foam) { plan.foam = [plan.pours[0].t0 + .5, t + .25]; t += .3 }
  plan.trim = t
  plan.turned = [t + .22, t + .22 + (r.slow ?? .4)]
  plan.end = t + .75 + (r.slow ?? 0)
  return plan
}
