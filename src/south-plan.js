// The south street behind the south alley, in metres. Numbers only: the layout, the way
// finding and the server share them. A lane leads through the row of shops, straight to
// the bank, and the street runs on to a railing above the shore.
export const lane = { x0: -27.39, x1: -19.69, z0: 45, z1: 60 }
export const south = { x0: -43.1, x1: 10, z0: 60, z1: 68.4 }
export const bankSite = { x: -23.54, z: 68.4, wide: 7.9, deep: 7.4 }
// The bowling hall closes the west end; its front looks along the street.
export const bowlSite = { x: -43.2, z: 64.2, wide: 15.6, deep: 16 }
// Plots 7.3 m wide and 7.6 m deep, from the wall line back. `use` is what stands there:
// a shop, or the garden that keeps the place until its shop is built.
export const plots = [
  { side: 'north', x: -38.5, use: 'bamboo' }, { side: 'north', x: -31.2, use: 'roses' },
  { side: 'north', x: -16.2, use: '緑の店' }, { side: 'north', x: -8.9, use: 'kitchen' },
  { side: 'north', x: -1.6, use: 'blossom' }, { side: 'north', x: 5.7, use: 'meadow' },
  { side: 'south', x: -38.5, use: 'camphor' }, { side: 'south', x: -31.2, use: 'lavender' },
  { side: 'south', x: bankSite.x, use: '銀行' },
  { side: 'south', x: -15.8, use: 'orchard' }, { side: 'south', x: -8.5, use: 'timber' },
]
// East of them the south side is open: the place before the hotel (arrival in hotel-plan.js).
export const plotSize = { wide: 7.3, deep: 7.6 }
// The sand runs on past the harbour beach, below the end of the street, to the southern headland.
// People walk seaward of the rope at x.
export const strand = { x: 18.45, z0: 40, z1: 72.6 }
export const inLane = (x, z, r = 0) => x > lane.x0 + r && x < lane.x1 - r && z > lane.z0 - 1 && z < lane.z1 + 1
export const inSouth = (x, z, r = 0) => x > south.x0 + r && x <= south.x1 && z > south.z0 + r && z < south.z1 - r
// The east half stands behind the closed row of shops. It cannot be seen from the ground
// north of the row, which is where most of the town is.
export const eastHalf = -13
export const seesEast = eye => eye.y > 5.4 || eye.z > 22 || eye.x > 10
export const isSouth = (x, z) => z > 46 && z < 78 && x < 11.2
