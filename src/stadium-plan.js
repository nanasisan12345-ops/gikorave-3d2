// Athletics ground in the wood south-west of the shrine, after the original room.
// Its length runs west (-X); the lanes lie north of the rail and the grass.
// Pure layout, shared by walking, scenery, the relay and tests.
export const ground = { x0: -79.4, x1: -45.7, z0: -16.3, z1: 4.7, level: .9 }
export const path = { x0: -79.3, x1: -75.7, z0: -28.6, z1: -16.2 }
export const lanes = { n: 4, w: 1.22, z0: -12.75, z1: -7.87 }
export const start = -50.6, finish = -70.2
export const rail = { x0: -69.7, x1: -46.4, z: -6.85, w: 1.35, dolly: [-56, -48.4] }
export const grass = { x1: -46.1, z0: -5.55, z1: 4.4, goal: -71.4 }
// The bend: a quarter turn to the south behind the finish.
export const bend = { x: -70.4, z: -3.87, r: 4 }
export const clock = { x: -58.2, z: -4.55 }
export const laneAt = i => lanes.z1 - (i + .5) * lanes.w
export const hurdles = Array.from({ length: 32 }, (_, i) => ({ x: -52.4 - 2.28 * (i >> 2), z: laneAt(i % 4) }))

const within = (v, a, b, r) => v >= a + r && v <= b - r
export const inStadium = (x, z, r = 0) =>
  (within(x, ground.x0, ground.x1, r) && within(z, ground.z0, ground.z1, r)) ||
  (within(x, path.x0, path.x1, r) && z >= path.z0 - 1 && z <= path.z1 + 1)
export const isStadium = (x, z) =>
  (x >= ground.x0 - .5 && x <= ground.x1 + .5 && z >= ground.z0 - .5 && z <= ground.z1 + .5) ||
  (x >= path.x0 - .5 && x <= path.x1 + .5 && z > path.z0 && z < ground.z0)
export const onTrack = (x, z) => z > lanes.z0 && z < lanes.z1 && x < ground.x1 && x > ground.x0
