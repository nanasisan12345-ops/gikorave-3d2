// The karaoke house between the banquet hall and the gymnasium. The front is a Blender
// model (tools/blender/karaoke_front.py); names, light, paving and collisions are here.
import { T, half, label, canvas } from './art.js'

export const karaokeSite = { x: -31.48, z: -60.2, wide: 4.6, deep: 5.8 }

export function karaokeHouse(k, g) {
  const { x, z, wide, deep } = karaokeSite
  // Closed up to the neighbours on both sides.
  g.block(x - deep / 2, z, deep, wide + .3, 8.3, 0)
  g.overhead(x + .5, z + .3, 1, 2.5, .3, 2.58)
  g.overhead(x + .62, z + 2.17, .92, .3, 4.8, 3.2)
  g.overhead(x + .45, z - 1.4, 1, 1.2, 4.1, 3.2)
  const tiles = canvas(256, 256, (c, s) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = (i + (i >> 2)) % 2 ? '#4d4a6a' : '#8fc4c0'
      c.fillRect(i % 4 * s / 4, (i >> 2) * s / 4, s / 4 - 2, s / 4 - 2)
    }
  })
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping
  tiles.repeat.set(7.05 / 2.4, 3.6 / 2.4)
  k.ground(-27.95, .029, -60.7, 7.05, 3.6, new T.MeshLambertMaterial({ map: tiles }))
  k.group(x, 0, z, half, () => {
    if (typeof embeddedCampus !== 'undefined') k.model(embeddedCampus['front-karaoke'])
    k.plane(-.3, 5.58, .02, 2.5, .62, label('カラオケ', '#fff6e0', '#d83a7c', 91))
    // The blade can be read from both directions of the street.
    for (const s of [-1, 1]) for (const [i, c] of [...'カラオケ'].entries())
      k.plane(-2.17 + s * .125, 7.2 - i * 1.02, .62, .72, .92, label(c, '#d8286c', '#fff6e0', 91), s * half)
    k.plane(1.5, 1.92, -.04, .84, .26, label('うたい放題', '#fff6e0', '#d83a7c', 91))
    k.shade(0, .012, .2, 6.2, 2.4)
    k.light(-.3, .03, 1.5, 5.6, 4.6, 0xff9ad0, .5)
    k.glow(-.3, 1.5, .4, 3.4, 0xffb0d8, .32)
    k.glow(-.8, 4.3, .4, 3.2, 0xb07aff, .3)
    k.glow(-.8, 6.9, .4, 3.2, 0x6fd8e8, .28)
    k.glow(1.6, 6.7, .9, 2.2, 0xffe0b0, .18)
    k.glow(-2.17, 5.6, .9, 3.8, 0xff8ac0, .22)
  })
  // Last of the numbered doors: the numbers before it are already on the wire.
  g.doors.push({ index: 30, name: 'カラオケボックス', x: x + 1.63, z: z + .3, yaw: half, radius: 1.95, reach: 1.35 })
}
