// Harbour quarter: a two level mall, two brick warehouses, and an inlet with
// a small drawbridge. Pure layout, shared by walking, scenery and tests.
// The lookout (4.5) stays the highest place here: every mall roof ends below
// its handrail. Every point has one height, so the upper street has shops below it instead
// of a second walkable floor.
const quay = -0.47
export const mall = {
  x0: 22.4, x1: 32, z0: -14.4, z1: -2, deck: 2.7,
  // Outside stair along the south face, twenty treads up from the quay.
  top: 25.06, lane: -4.3, treads: 20,
  // One broad upper street. West houses, a single house on the sea edge, and
  // terracotta giving way to boards where people sit rather than walk.
  street: 24.6, west: [-14.4, -6.9], sea: [30.1, 32], house: [-14.4, -10.9], boards: 28.9,
}
// From the lookout, down a dozen treads and across to the upper street.
export const link = { x0: 19.1, x1: 22.2, z0: -6.7, z1: -3.75, end: -0.5, treads: 12 }
export const sheds = { z0: 0.1, z1: 8.9, land: [22.5, 25.3], sea: [28.1, 31] }
export const inlet = { x0: 32, x1: 35.1, z0: 9, z1: 16 }
export const bridge = { x: 33.5, z: 11, reach: 3.2, half: 1.2, rise: 0.7 }

const inside = (v, a, b) => v >= a && v <= b
export function onBridge(x, z, r = 0) {
  return Math.abs(x - bridge.x) < bridge.reach && Math.abs(z - bridge.z) < bridge.half - r
}
export function inInlet(x, z, r = 0) {
  return x > inlet.x0 - r && x < inlet.x1 + r && z > inlet.z0 - r && z < inlet.z1 && !onBridge(x, z, r + .02)
}
export function onLink(x, z, r = 0) {
  return (x > link.x0 + r && x < link.x1 - r && z > link.z0 + r && z < link.end + .5) ||
    (x > link.x0 + r && x < mall.x0 + .5 && z > link.z0 + r && z < link.z1 - r)
}
export const deckTop = (x, z) => quay + bridge.rise * (1 - ((x - bridge.x) / bridge.reach) ** 2)
// Smooth height for movement. Treads only affect how the feet are drawn.
export function raised(x, z, tread = false) {
  if (onBridge(x, z)) return deckTop(x, z)
  if (inside(x, mall.x0, mall.x1) && inside(z, mall.z0, mall.z1)) {
    if (z < mall.lane || x < mall.top) return mall.deck
    const f = (mall.x1 - x) / (mall.x1 - mall.top)
    return quay + (mall.deck - quay) * (tread ? Math.min(mall.treads, Math.floor(f * mall.treads) + 1) / mall.treads : f)
  }
  if (inside(x, link.x0, mall.x0) && inside(z, link.z0, link.z1)) return mall.deck
  if (inside(x, link.x0, link.x1) && z > link.z1 && z < link.end) {
    const f = (z - link.z1) / (link.end - link.z1)
    return mall.deck + (4.5 - mall.deck) * (tread ? Math.min(link.treads, Math.floor(f * link.treads) + 1) / link.treads : f)
  }
}
