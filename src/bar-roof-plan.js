// The flat roof of the small bar on the north street, laid out like the original's: the
// water tank half way down the left side, the hatch in the near left corner and a low box
// beside it. at(u, v) turns a place on the front, which looks north, into the town.
export const bar = { x: -18.2, z: -42.98 }
export const at = (u, v) => ({ x: bar.x - u, z: bar.z - v })
export const deck = { level: 4.4, x0: bar.x - 2.9, x1: bar.x + 2.9, z0: bar.z + .32, z1: bar.z + 5.6 }
export const onDeck = (x, z) => x > deck.x0 && x < deck.x1 && z > deck.z0 && z < deck.z1
export const tank = { ...at(-2, -2.95), r: .84 }
export const hatch = { ...at(-2.32, -.9), w: .94 }
export const box = { ...at(-.6, -.95), w: .84, d: .5, h: .4 }
// Where somebody stands after climbing out, with the open roof ahead.
export const landing = { ...at(-1.42, -1.05), dir: 0 }
