// The bank at the end of the shopping street. Building and moving parts are Blender models
// (tools/blender/bank.py); names, light and collisions are here, what moves is in lively.js.
import { half, label } from './art.js'
import { bankSite } from './south-plan.js'

export const bankName = 'しおかぜ銀行'
export const teal = '#1b6a72'
export function bankHouse(k, g) {
  const { x, z, wide, deep } = bankSite
  g.block(x, z + deep / 2, wide, deep, 7.6, 0)
  g.overhead(x + 2.95, z + 1.3, 2, 2.6, 1.7, 7.6)
  g.overhead(x, z - .16, wide + .1, .4, 1.3, 3.2)
  g.overhead(x, z - .73, 3.2, 1.02, .2, 2.69)
  g.overhead(x - 3.71, z - .62, .3, .95, 3.7, 4.5)
  k.group(x, 0, z, Math.PI, () => {
    if (typeof embeddedCampus !== 'undefined') k.model(embeddedCampus['front-bank'])
    k.plane(.55, 3.87, .275, 4.5, .76, label(bankName, '#fffaf0', 'transparent', 91))
    k.plane(-2.86, 3.87, .275, 1.7, .5, label('南通り支店', '#d6ecea', 'transparent', 72))
    k.plane(-2.55, 2.86, .02, 1.5, .5, label('ATM', '#fffaf0', teal, 91))
    k.plane(1.4, 1.62, .02, .36, .2, label('営業中', '#fffaf0', '#c8663a', 60))
    // Both sides of the upright board, read from either end of the street.
    for (const s of [-1, 1]) for (const [i, c] of [...bankName].entries())
      k.plane(3.71 + s * .125, 6.82 - i * .39, .63, .38, .38, label(c, '#fffaf0', 'transparent', 91), s * half)
    k.shade(0, .012, .3, 11, 3)
    k.light(0, .03, 1.7, 8.4, 5.6, 0xffd9a0, .62)
    k.light(-2.5, .03, 1, 3.4, 3.4, 0xd8fff4, .3)
    k.glow(0, 1.6, .5, 4.4, 0xffd9a0, .34)
    k.glow(-2.55, 1.6, .4, 3, 0xd0fff2, .3)
    k.glow(-2.95, 6.3, .5, 3.4, 0xffe6b0, .34)
    k.glow(.6, 3.86, .6, 4.6, 0x8fe8e0, .16)
    // The skylight shines up to the hill and to anybody above the town.
    k.glow(-.3, 8.1, -2.5, 3.6, 0xffe4a4, .34)
  })
  // Last of the numbered doors: the numbers before it are already on the wire.
  g.doors.push({ index: 33, name: '銀行', x, z: z - 1.61, yaw: Math.PI, radius: 1.95, reach: 1.35 })
}
