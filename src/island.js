import { T, TAU, half, flat, label, worldPlane } from './art.js'
import { wood, brass, lamp } from './props.js'
import { height } from './town.js'
import { floodlit } from './landmarks.js'

const ivory = '#fff1cf', blue = '#21425a', roof = '#a54137', light = '!#ffda91'

// Open south doors. Low walls use matching collision footprints, while
// the gallery overhead leaves the rooms walkable.
function towerBase(k, g) {
  const y = .18, z = -26.4
  k.cyl(55, y + .018, z, 1.69, .036, '#b6916b', 24)
  const wall = floodlit(ivory), trim = floodlit(blue)
  k.cyl(55, y + 2.46, z, 1.79, .21, wall, 24)
  k.cyl(55, y + 2.57, z, 1.81, .08, trim, 24)
  g.overhead(55, z, 3.45, 3.45, 10.2, y + 2.34)
  for (let i = 3; i <= 21; i++) {
    const a = i * TAU / 24, x = 55 + 1.64 * Math.sin(a), at = z + 1.64 * Math.cos(a)
    k.group(x, y, at, a, () => {
      k.box(0, 1.19, 0, .45, 2.38, .17, wall)
      k.box(0, .13, 0, .48, .26, .25, trim)
      if (i % 6 === 0) {
        k.box(0, 1.4, 0, .45, .85, .24, blue)
        k.box(0, 1.4, 0, .33, .69, .26, light)
      }
    })
    g.round(x, at, .238, 2.38, y)
  }
  for (const s of [-1, 1]) {
    k.box(55 + s, y + 1.14, z + 1.22, .18, 2.28, .22, blue)
    k.cyl(55 + s, y + 1.81, z + 1.39, .088, .26, light, 8)
  }
  k.box(55, y + 2.23, z + 1.31, 2.28, .18, .48, blue)
  // In front of the round cornice, which would hide the upper half of the name.
  k.box(55, y + 2.29, z + 1.685, 1.66, .47, .27, trim)
  k.plane(55, y + 2.29, z + 1.826, 1.58, .43, label('潮見灯台', ivory, blue, 108))
  k.box(55,y+2.84,z+1.61,2.42,.49,.1,blue)
  k.plane(55,y+2.84,z+1.67,2.35,.45,label('↑ 展望台入口',ivory,blue,98))
  for (const side of [-1,1]) k.beam([55,.223,-23.88],[55+side*.34,.223,-23.48],.062,blue)
  k.box(55, y + .45, z - 1.16, 1.25, .9, .41, wood)
  k.box(55, y + .92, z - 1.16, 1.36, .075, .48, brass)
  g.block(55, z - 1.16, 1.25, .41, 1)
  for (let i = 0; i < 5; i++) k.box(54.64 + i * .14, 1.27, z - 1.12, .11, .31, .22, i % 2 ? roof : blue)
}

function cottage(k, g) {
  const x = 50.86, z = -26.72
  k.group(x, .18, z, 0, () => {
    k.box(0, 1.15, -1, 2.86, 2.3, .18, '#e8ae79')
    k.box(0, 1.32, -.88, 1.6, 1, .11, blue)
    k.box(0, 1.32, -.81, 1.42, .82, .06, light)
    k.box(0, 1.32, -.77, .06, .84, .06, blue)
    k.box(0, 1.32, -.77, 1.45, .06, .06, blue)
    for (const s of [-1, 1]) {
      k.box(s * 1.36, 1.15, 0, .16, 2.3, 2, '#ffd2a7')
      k.box(s * 1.36, 1.15, 1, .21, 2.3, .18, wood)
      k.box(s * .82, 2.58, 0, 1.93, .2, 2.83, roof, 0, 0, -s * .35)
      g.block(x + s * 1.36, z, .18, 2, 2.3)
    }
    k.box(0, 2.31, 0, 3.03, .19, 2.47, wood)
    k.box(0, 2.51, 0, 1.74, .42, 2.25, ivory)
    k.box(.93, 2.95, -.41, .33, 1.01, .42, blue)
    k.glow(0, 1.42, -.58, 2.2)
  })
  g.block(x, z - 1, 2.86, .23, 2.3)
  g.overhead(x, z, 3.36, 2.76, 1.1, 2.39)
}

export function lighthouseIsland(k, g, scene) {
  const grass = '#84a866'
  k.cyl(55, -.32, -26.4, 7.57, .94, '#8a7772', 48, 7.25)
  const turf = new T.Mesh(new T.CircleGeometry(7.25, 64), new T.MeshLambertMaterial({ color: grass }))
  turf.position.set(55, .18, -26.4)
  turf.rotation.x = -half
  turf.receiveShadow = true
  scene.add(turf)
  for (let i = 2; i < 39; i++) {
    const a = TAU * i / 40, r = 7.37 + .2 * Math.sin(i * 4)
    k.ball(55 + r * Math.sin(a), -.42, -26.4 + r * Math.cos(a),
      .95, .61 + .21 * Math.sin(i * 5), 1.05, i % 2 ? '#697380' : '#646373')
  }
  for (const [x, z, h] of [[59.9,-23.8,2.1],[60.3,-28,3.2],[51.7,-31,2.8],[57,-31.9,2.36],[49.98,-23.82,1.8]]) {
    k.cyl(x, .86, z, .146, 1.55, wood, 8)
    for (let i = 0; i < 3; i++) k.cyl(x, .72 + h * (.25 + i * .24), z, 1.03 - i * .18, h * .66,
      ['#275351','#306659','#488060'][i], 9, .03)
    g.round(x, z, .34, h + .8)
  }
  for (let i = 0; i < 6; i++)
    k.box(55, .181, -19.63 - i * .9, 2.64, .027, .82, i % 2 ? '#caaf8e' : '#dbc19a')
  k.box(56.97,1.11,-21.89,.09,1.89,.09,blue)
  k.plane(56.97,1.79,-21.82,2.58,.59,label('灯台展望台 ↑',ivory,blue,88))
  g.round(56.97,-21.89,.12,1.98)
  towerBase(k, g)
  cottage(k, g)
  const floors = [turf]
  for (const [a, b, n] of [[-20.1,-19.15,3],[-19.15,-16.6,9],[-16.6,-13.6,10]]) {
    const slope = Math.atan2(height(55,a) - height(55,b), b - a)
    const length = (b - a) / Math.cos(slope)
    const plane = worldPlane(scene, 4, length, flat(wood), 55, height(55,(a+b)/2) - .01, (a+b)/2)
    plane.rotation.x += slope
    floors.push(plane)
    for (let i = 0; i < n; i++) {
      const z = a + (b - a) * (i + .5) / n
      k.box(55, height(55,z) - .091, z, 4, .17, length / n - .009, i % 2 ? '#cb9060' : '#b47c53', 0, slope)
    }
    for (const x of [53.05, 56.95]) {
      k.beam([x, height(55,a)+.59, a], [x, height(55,b)+.59, b], .074, ivory)
      for (const z of [a, (a+b)/2, b]) k.cyl(x, -.27, z, .083, 2 * (height(55,z)+.92), wood, 8)
    }
  }
  for (const x of [52.79,57.21]) {
    lamp(k, g, x, .18, -20.39, .38)
    k.light(x, -.56, -18.5, 2.3, 5.5, 0xffc275, .4)
  }
  return floors
}
