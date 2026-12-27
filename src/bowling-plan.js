// Where everything stands in しおさいボウル, in metres from the middle of the room: the pins are at -z,
// the entrance at +z. Read by the page, the tests and Blender (tools/blender/bowling.py).
import { lane } from './bowling-physics.js'

export const w = 14, d = 33, high = 4.2, X = w / 2, Z = d / 2
export const foul = 4, floorEnd = 8.6, ceilingLow = 3.15
export const pairs = [-4.4, 0, 4.4], off = 1.02
export const laneX = t => pairs[t >> 1] + (t & 1 ? off : -off)
export const deckEnd = foul + lane.deck, pitEnd = foul + lane.back, head = foul + lane.head, mask = { z: -13.5, y0: .74, y1: 2.05 }
// The ball comes back between the two lanes of a pair.
export const rack = { z: 7.5, w: .56, long: 1.7, top: .66 }
export const sofa = { x: 1.72, z: 10.35, long: 2.62, deep: .84, pitch: .63 }
// The scoring table stands at the end of the right sofa, so that the way between the sofas is free.
export const table = { x: 1.72, z: 8.72, r: .32, y: .74 }
export const desk = { x: 4.86, z: 14.75, w: .66, long: 3 }, shoes = { x: 6.72, z: 14.75, deep: .42, long: 3.2 }
export const clerk = { x: 5.75, z: 14.4 }
export const houseBalls = [{ x: -6.5, z: 13.45 }, { x: -6.5, z: 15.35 }]
export const bench = { x: -2.7, z: 14.55, long: 1.9 }
export const statue = { x: 2.35, z: 15.85 }
export const board = { z: 14.4, y: 2.75, w: 2.9, h: 1.3 }
export const screens = { z: 4.42, y: 3.68, w: 1.5, h: .84 }
export const stand = foul + 3.55, start = { x: 0, z: 15.1 }

// Four places on the sofa of every lane, the first nearest to the lanes, facing the table.
export const seats = Array.from({ length: 6 }, (_, t) => Array.from({ length: 4 }, (_, i) => {
  const s = t & 1 ? 1 : -1
  return { x: pairs[t >> 1] + s * sofa.x, z: sofa.z + (i - 1.5) * sofa.pitch, dir: -s * Math.PI / 2 }
}))
export const blocks = [
  // The lanes themselves: nobody walks beyond the foul line.
  [0, (foul - Z) / 2, w, foul + Z],
  ...pairs.map(x => [x, rack.z, rack.w, rack.long]),
  ...pairs.flatMap(x => [-1, 1].map(s => [x + s * (sofa.x + .06), sofa.z, sofa.deep, sofa.long])),
  ...[-2.2, 2.2].map(x => [x, sofa.z, .2, sofa.long]), ...[-1, 1].map(s => [s * 6.76, sofa.z, .48, sofa.long]),
  [desk.x, desk.z, desk.w, desk.long], [shoes.x, shoes.z, shoes.deep + .1, shoes.long],
  // Behind the counter belongs to the staff.
  [5.8, desk.z - desk.long / 2 + .06, 1.4, .12], [5.8, desk.z + .3, 1.3, 2.4],
  ...houseBalls.map(r => [r.x, r.z, .86, 1.7]), [bench.x, bench.z, bench.long, .5], [statue.x, statue.z, .5, .5],
]
