// The way under the lookout: a brick vault through the hill, from beach to beach. The rules
// for walking on two floors at one place are in town.js.
import { T, label, tiled, worldPlane } from './art.js'
import { keen } from './night-light.js'
import { masonry, brickwork } from './harborland.js'
import { tunnel } from './town.js'

const foot = -.6, rise = tunnel.crown - tunnel.spring, spring = tunnel.spring - foot
export const lampRows = [1, 3.5, 6]
// Lit by its own lamps, a little by day and fully after dark.
const lamplight = `
    vec3 way=vTown-vec3(${tunnel.x.toFixed(2)},1.15,3.5);
    way.x=abs(way.x)-1.2;way.z=(fract(way.z/2.5+.5)-.5)*2.5;
    float within=smoothstep(-1.1,-.3,vTown.z)*smoothstep(8.1,7.3,vTown.z)*smoothstep(3.1,2.9,vTown.y);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.38)*within*(.16+.84*keenNight.x)*(.26+.95/(1.+2.6*dot(way,way)));`
const lit = material => keen(material, .3, lamplight)

export function passage(k, g, scene, models, stone) {
  const { x, half: r } = tunnel, left = x - r, right = x + r
  const brick = brickwork(), lining = lit(brick.clone())
  // The hill, on both sides of the way and over it.
  k.box((13.9 + left) / 2, 1.86, 3.275, left - 14.1, 5.22, 7.55, stone)
  k.box((right + 22.1) / 2, 1.86, 3.275, 21.9 - right, 5.22, 7.55, stone)
  k.box(18, 4.245, 7.275, 8, .45, .45, stone)
  k.group(0, foot, 0, 0, () => {
    masonry(k, lining, 2 * r + .4, 5.05, [[0, r, .01, spring, rise]], 7.65, x, 7.05, 0)
    masonry(k, brick, 6.5, 4.62, [[17.2 - x, r, .01, spring, rise]], .1, 17.2, -.7, Math.PI)
    masonry(k, brick, 8.1, 4.62, [[x - 18, r, .01, spring, rise], [2.1, .8, .42, 1.75, .8]], .65, 18, 7.7, 0)
    k.box(20.1, 1.45, 7.075, 1.7, 2.5, .05, '#d9c2a0')
    for (const [z, s, to] of [[-.7, -1, 20.45], [7.7, 1, 22.05]]) {
      for (const [a, b] of [[13.95, left - .38], [right + .38, to]]) k.box((a + b) / 2, .16, z + s * .05, b - a, .34, .16, '#b7b2ab')
      k.box((13.95 + to) / 2, 4.6, z + s * .05, to - 13.95 + .1, .13, .18, '#8f3f30')
    }
    k.group(x, 0, 3.5, 0, () => k.model(models['lookout-passage'].map(p => ({ ...p, color: lit(new T.MeshLambertMaterial({ color: p.color, flatShading: true })) }))))
    k.group(20.1, 0, 7.65, 0, () => k.model(models['lookout-niche']))
  })
  for (const s of [-1, 1]) {
    for (const z of lampRows) k.ball(x + s * (r - .12), foot + 1.72, z, .06, .1, .06, '!#ffdc96', 1)
    const z = s < 0 ? -.98 : 7.98
    k.box(x, foot + 4.08, z - s * .06, 1.86, .36, .07, '#46322b')
    k.plane(x, foot + 4.08, z - s * .02, 1.76, .29, label('浜の抜け道', '#fff1cf', '#21425a', 100), s < 0 ? Math.PI : 0)
    k.light(x, foot, z + s * .75, 3.2, 3, 0xffb566, .55)
  }
  const paving = worldPlane(scene, 2 * r, 8.4, lit(tiled('stone', 1.4, 4.2)), x, tunnel.level, 3.5)
  // What stops the eye, the camera and a tap: the hill without the way through it.
  const wide = (a, b, low) => g.overhead((a + b) / 2, 3.5, b - a, 8.2, 4.47 - low, low)
  wide(14, left, -.75)
  wide(right, 22, -.75)
  wide(left, left + .42, 2.3)
  wide(right - .42, right, 2.3)
  wide(left + .42, right - .42, tunnel.crown - .06)
  return paving
}
