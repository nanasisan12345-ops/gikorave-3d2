// The game hall at the west end of the south alley. The front is a Blender model
// (tools/blender/arcade.py); its name, running bulbs, light and collisions are here.
import { half, label } from './art.js'
import { marquee } from './den.js'

export const hallSite = { x: -35, z: 42.74, wide: 4.64, deep: 5.78 }

export function gameHall(k, g, root) {
  const { x, z, wide, deep } = hallSite
  g.block(x - deep / 2, z, deep, wide, 7.7, 0)
  g.overhead(x + .58, z, 1.17, wide + .1, .62, 2.83)
  k.group(x, 0, z, half, () => {
    if (typeof embeddedCampus !== 'undefined') k.model(embeddedCampus['front-arcade'])
    k.plane(0, 3.14, 1.135, 2.78, .44, label('ゲームセンター', '#ffe9b0', '#9c1c28', 78))
    k.shade(0, .012, .2, 6.4, 2.6)
    k.light(0, .03, 1.5, 6.8, 5.4, 0xffa04a, .6)
    k.glow(0, 5.6, .5, 5.2, 0xffa53a, .34)
    k.glow(0, 1.6, .4, 3.8, 0xffc070, .4)
    k.glow(0, 3.1, 1.3, 4.6, 0xffb45a, .22)
  })
  // Around the canopy and around the cat, in the coordinates of the front.
  const bulbs = [], line = (a, b, n) => {
    for (let i = 0; i < n; i++) bulbs.push(a.map((v, j) => v + (b[j] - v) * (i + .5) / n))
  }
  for (const y of [2.93, 3.35]) {
    line([-2.34, y, .77], [-1.52, y, 1.18], 5)
    line([-1.5, y, 1.19], [1.5, y, 1.19], 17)
    line([1.52, y, 1.18], [2.34, y, .77], 5)
  }
  for (let i = 0; i < 40; i++) bulbs.push([1.41 * Math.cos(i * Math.PI / 20), 5.62 + 1.41 * Math.sin(i * Math.PI / 20), .125])
  const lamps = marquee(bulbs, .1, .03)
  lamps.group.position.set(x, 0, z)
  lamps.group.rotation.y = half
  root.add(lamps.group)
  // Last of the numbered doors: the numbers before it are already on the wire.
  g.doors.push({ index: 29, name: 'ゲームセンター', x: x + 1.6, z, yaw: half, radius: 2.1, reach: 1.35 })
  return {
    tick(time, camera, night) {
      const near = Math.hypot(camera.x - x, camera.z - z) < 60
      lamps.group.visible = near
      if (near) lamps.tick(time, .3 + .7 * night)
    },
  }
}
