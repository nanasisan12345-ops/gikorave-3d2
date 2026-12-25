import { half, rand, label } from './art.js'
import { wood, brass, iron, tile } from './props.js'
import { table } from './board-view.js'
import { townShop } from './townshops.js'
const beam = '#633e38'
// The town is laid out from one shared sequence of random numbers. Each shop still
// takes the draws of its former windows and planters, so nothing after it moves.
// `counted` is the direction whose draws are taken, for a shop that has been moved.
export function house(k, g, x, z, w, yaw, name, style = 0, floors = 2, counted = yaw) {
  const door = { x: x + Math.sin(yaw) * 4.05, z: z + Math.cos(yaw) * 4.05, name: name.replaceAll(' ', ''), yaw }
  g.doors.push(door)
  const balconies = style === 1 ? floors - 1 : floors > 2 ? 1 : 0
  let draws = (w > 7 ? 3 : 2) * (floors - 1) + 24 * balconies + (counted === Math.PI ? 8 : 16)
  while (draws--) rand()
  townShop(k, g, x, z, w, yaw, door.name)
}
export function office(k, g) {
  house(k, g, -8.63, 5.3, 7.8, half, '開発局', 0, 1)
  g.block(-4.64, 7.82, 0.57, 2.65, 1.63, 0)
  k.group(-4.73, 0, 7.82, half, () => {
    k.box(0, 0.8, 0, 2.65, 1.62, 0.4, '#cfbf9f')
    k.box(0, 1.69, 0, 2.78, 0.16, 0.59, tile)
    for (let i = 0; i < 6; i++) k.box(0, 0.14 + i * 0.265, 0, 2.72, 0.015, 0.407, '#967c60')
    k.box(0, 1.15, 0.221, 1.66, 0.62, 0.044, wood)
    k.plane(0, 1.15, 0.25, 1.58, 0.54, label('開発局', '#202433', '#f5d699'))
  })
  g.block(-3.95, 3.7, 0.44, 0.44, 1.2)
  k.box(-3.95, 0.58, 3.7, 0.39, 1.15, 0.42, '#ea5034')
  k.box(-3.95, 1.15, 3.7, 0.44, 0.17, 0.45, '#fbdda0')
  for (let i = 0; i < 8; i++)
    k.box(-3.85 + 0.27 * i, 1.04, 3.7, 0.27, 0.117, 0.13, i % 2 ? '#fff5c8' : '#dc302b')
  g.block(-2.91, 3.7, 2.32, 0.16, 1.05)
  for (let i of [-1, 1]) {
    k.cyl(-4.15, 0.325, 7.78 + i * 0.344, 0.288, 0.65, '#4a726e', 12, 0.326)
    k.cyl(-4.15, 0.69, 7.78 + i * 0.344, 0.34, 0.1, '#294a56')
  }
  // Traditional street post box.
  g.block(-4.05, 9.35, 0.72, 0.72, 1.55)
  k.group(-4.05, 0, 9.35, 0.58, () => {
    k.cyl(0, 0.23, 0, 0.18, 0.46, iron)
    k.cyl(0, 0.958, 0, 0.37, 1.17, '#d83c31', 24)
    k.cyl(0, 1.599, 0, 0.424, 0.14, '#d5422e', 24, 0.36)
    k.box(0, 1.276, 0.368, 0.42, 0.091, 0.057, iron)
    k.plane(0, 0.9, 0.382, 0.43, 0.43, label('〒', '#fff4e1', '#cd3026'))
    k.shade(0, 0, 0, 1.72)
  })
  // Leave room for the Blender board within the original collision height.
  k.group(table.x, 0, table.z, 0, () => {
    k.shade(0,.012,0,2.68,2.54)
    for(const s of [-1,1]){
      k.shade(0,.014,s*1.14,1.29,1.26)
      k.cyl(0,.051,s*1.14,.324,.084,beam,12)
      k.box(0,.18,s*.5,1.08,.08,.092,beam)
      k.box(s*.5,.439,0,.085,.111,1.074,beam)
    }
    k.box(0, table.top - .064, 0, 1.32, .128, 1.3, '#a65d39')
    for (let i of [-1, 1]) for (let j of [-1, 1]) k.box(i * 0.5, 0.28, j * 0.5, 0.117, 0.56, 0.117, wood)
    for (let i of [-1, 1]) {
      k.cyl(0, 0.24, i * 1.14, 0.27, 0.46, wood)
      k.cyl(0, 0.489, i * 1.14, 0.32, 0.082, brass)
    }
  })
  g.block(table.x, table.z, 1.36, 1.34, 0.7)
  for (const z of [table.z - 1.14, table.z + 1.14]) {
    g.block(table.x, z, 0.52, 0.52, 0.5)
    g.seat({
      x: table.x,
      z,
      dir: z < table.z ? 0 : Math.PI,
      kind: '対局席',
      height: 0.53,
      forward: 0,
      side: z < table.z ? -0.72 : 0.72,
    })
  }
}
