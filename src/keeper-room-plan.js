// The room of the keeper of the town, in metres. Numbers only; the game (keeper-room.js), the tests and the
// Blender model (tools/blender/keeper_room.py) share them.
// The frame: x to the right, y towards the round window, z up from the floor. In the game y becomes -z.
const { PI } = Math
const half = PI / 2

export const size = { w: 10, d: 8, h: 5.4 }
// The middle of the big window and how wide the glass is; the small one is up in the loft.
export const window_ = { x: 0, z: 2.78, r: 1.8 }
export const porthole = { x: 3.62, z: 3.95, r: .4 }
// The upper floor along the right wall, and the ship's stairs that lead to it.
export const loft = { x: 2.4, y0: -3.72, y1: 3.5, z: 2.6 }
export const stairs = { x0: .36, x1: 2.4, y0: -3.12, y1: -2.22, steps: 11 }
export const bed = { x0: -4.72, x1: -2.42, y0: -2.95, y1: -1.0, top: .56 }
export const desk = { x0: -2.86, x1: 2.46, y0: 2.62, y1: 3.5, top: .75, wing: { x1: -2.02, y0: 1.86 } }
export const screens = { x: -4.74, y: [1.98, 1.02, .06], z: [1.36, 2.02], w: .88, h: .55 } // six, on the left wall
export const sofa = { x0: 3.72, x1: 4.74, y0: -2.5, y1: -.5 }
export const rack = { x0: 4.06, x1: 4.78, y0: .5, y1: 2.5 }

// Where one cannot walk, downstairs: x0, x1, y0, y1, height.
export const boxes = [
  [-5, bed.x1, bed.y0, bed.y1, .72],
  [desk.x0, desk.x1, desk.y0, 4, .78], [desk.x0, desk.wing.x1, desk.wing.y0, desk.y0, .78],
  [-5, -4.5, -.3, 2.4, .9], [-5, desk.x0, 2.9, 4, 1.1],
  [sofa.x0, 5, sofa.y0, sofa.y1, .7], [rack.x0, 5, rack.y0, rack.y1, 1.1],
  [stairs.x0 + .1, stairs.x1, stairs.y0, stairs.y1, 1.2],
]
// And up in the loft: the telescope, the shelf, the place of the cats, the head of the stairs.
export const upBoxes = [[3.2, 4.05, 2.3, 3.1, 1.1], [4.2, 5, -1.8, 1.4, .95], [3.2, 3.8, -3.35, -2.85, 1.1]]
const seat = (x, y, a, kind, height, more) => ({ x, y, a, kind, height, ...more })
// a: which way one looks, from x towards y.
export const seats = [
  seat(-3.1, -2.14, 0, 'ベッド', .79, { recline: true, by: [-2.0, -1.6], side: 1 }),
  seat(.15, 1.93, half, '管理人の椅子', .50, { by: [.15, 1.2] }),
  seat(4.12, -1.02, PI, 'ソファ', .44, { forward: .55 }), seat(4.12, -1.98, PI, 'ソファ', .44, { forward: .55 }),
]
// Where one arrives, looking at the window.
export const start = { x: -.55, y: .55, a: half }
