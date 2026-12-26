import { promenade, lookout } from './lookout.js'
import { T, half, rand, TAU, tiled, worldPlane, flat } from './art.js'
import { wood, stone, iron, brass, cream, board, tree, lamp, bench, rail, pot, strand } from './props.js'
import { ramps, tunnel } from './town.js'
import { passage } from './passage.js'
import { harborFront } from './harbor.js'
import { lighthouseIsland } from './island.js'
import { strandAt } from './swimming.js'
export function coast(k, g, scene, viewer, models) {
  const sand = worldPlane(scene, 16.12, 79, tiled('sand', 3, 14), 18.56, -0.601, 5)
  sand.geometry.dispose()
  sand.geometry=new T.PlaneGeometry(1,128,2,256)
  const {position,uv}=sand.geometry.attributes
  for(let i=0;i<position.count;i++){
    const z=17-position.getY(i)
    // From headland to headland. At the tide line the sea floor (seabed.js) takes over.
    const edge=strandAt(z),col=i%3
    const x=col===0?10.5:col===1?edge+.7:edge+.74
    position.setZ(i,col===2?-3.25:0)
    uv.setY(i,(44.5-z)/79)
    position.setX(i,x-18.56)
    position.setY(i,5-z)
    uv.setX(i,(x-10.5)/16.12)
  }
  sand.geometry.computeVertexNormals()
  const slopes = ramps.map((z) => {
    const ramp = worldPlane(scene, Math.hypot(4, 0.6), 6.6, tiled('stone', 1.3, 2), 12, -0.3, z)
    ramp.rotation.order = 'ZXY'
    ramp.rotation.z = -Math.atan(0.15)
    return ramp
  })
  const under = passage(k, g, scene, models, stone)
  const platform = promenade(scene)
  const stairs = worldPlane(
    scene,
    Math.hypot(9, 4.5),
    3.8,
    flat(0xffffff, { visible: false }),
    9.5,
    2.25,
    3.25,
  )
  stairs.rotation.order = 'ZXY'
  stairs.rotation.z = Math.atan(0.5)
  for (let i = 0; i < 24; i++) {
    const x = 5 + (i + 0.5) * 0.375,
      y = (i + 1) * 0.1875
    // End the riser below the 12 cm tread so their front faces don't flicker.
    k.box(x, y * 0.5 - 0.425, 3.25, 0.38, y + 0.61, 3.93, stone)
    k.box(x, y - 0.06, 3.25, 0.38, 0.12, 3.96, i % 3 ? '#c4b6a8' : '#dfc3a4')
    for (const z of [1.3, 5.2]) {
      if (i % 4 === 0 || i===23) k.box(x, y + 0.447, z, .112, .984, .112, iron)
      if (i % 6 === 0) {
        k.box(x, y + 0.61, z, 0.185, 0.13, 0.185, '!#ffcf6e')
        k.glow(x, y + 0.61, z, 1.7)
      }
    }
  }
  for (let z of [1.3, 5.2]) {
    k.beam([5, .98, z], [14, 5.48, z], .14, brass)
    k.beam([5, 0.49, z], [14, 4.99, z], 0.074, iron)
    for (let j = 0; j < 10; j++) {
      const x = 5.96 + j * 0.83
      k.ball(
        x,
        0.29 + j * 0.415,
        z + (z < 3 ? -1 : 1) * 0.88,
        .56,
        .52,
        .46,
        j % 2 ? '#41795a' : '#397160',
      )
    }
  }
  for (const z of [-0.5, 7.5]) {
    // The north rail opens onto the stair down to the harbour mall.
    rail(k, 14, z, z < 0 ? 19.1 : 22, z, 4.5, z < 0 ? 5 : 7)
    k.box(18, 4.39, z, 8.2, 0.216, 0.35, cream)
  }
  rail(k, 22, -0.5, 22, 7.5, 4.5, 8)
  rail(k, 14, -0.5, 14, 1.33, 4.5, 2)
  rail(k, 14, 5.19, 14, 7.5, 4.5, 2)
  k.box(22, 4.39, 3.5, 0.35, 0.216, 8.2, cream)
  for (let j = 0; j < 8; j++) k.box(22, 1.9, j, 0.32, 5, 0.16, '#71667a')
  lamp(k, g, 18.86, 4.5, -0.12, 0.98)
  lamp(k, g, 21.1, 4.5, 6.7, 0.98)
  bench(k, g, 17.85, 4.5, 6.47, Math.PI)
  bench(k, g, 16.33, 4.5, 0.92)
  board(k, g, 14.51, 4.5, 5.96, half + 0.28, ['← 開発局通り', '高 台'])
  const radio = lookout(k, g, viewer)
  tree(k, g, 14.94, 4.5, -0.08, 0.49, true, 0.69, 'sakura-b')
  tree(k, g, 16.22, 4.5, 7.12, 0.49, false, 0.52, 'matsu-b')
  for (const [x, z] of [
    [18.5, -22.4],
    [19, -9.7],
    // Keep the two loungers clear of the line from the beach to the port.
    [19.62, 15.46],
    [23.42, 18.36],
    [21.12, 38.45],
    [27.2, 36.94],
  ]) {
    const angle = 0.31
    const point = (u, v) => ({
      x: x + u * Math.cos(angle) + v * Math.sin(angle),
      z: z - u * Math.sin(angle) + v * Math.cos(angle),
    })
    k.group(x, -0.6, z, angle, () => {
      k.cyl(0, 1.206, 0, 0.046, 2.56, wood)
      // A lantern on a little table, in the gap between the two loungers.
      k.cyl(-.62, .19, 0, .05, .38, wood)
      k.cyl(-.62, .395, 0, .2, .04, cream, 16)
      k.cyl(-.62, .43, 0, .085, .04, brass, 10)
      k.ball(-.62, .56, 0, .09, .125, .09, '!#ffdf97')
      k.cyl(-.62, .70, 0, .095, .05, brass, 10, .03)
      k.glow(-.62, .56, 0, 1.56)
      k.light(-.62, .01, 0, 3.16, 3.18)
      k.shade(0, 0, 0, 4.67, 4.67)
      for (let j = 0; j < 12; j++) {
        const geo = new T.CylinderGeometry(0.08, 1.686, 0.669, 1, 1, true, (j * TAU) / 12, TAU / 12)
        const mat = flat(j % 2 ? '#ffdfa3' : z > 0 ? '#319fa9' : '#eb624f', { side: T.DoubleSide })
        k.add(geo, mat, 0, 2.21, 0, 1, 1, 1)
        let a = (j * TAU) / 12
        k.beam([0, 2.52, 0], [Math.sin(a) * 1.685, 1.86, Math.cos(a) * 1.685], 0.035, cream)
      }
      k.ball(0, 2.56, 0, 0.108, 0.11, 0.108, brass)
      for (let s of [-1, 1]) {
        const center = point(0, s * 0.83)
        const base = point(-0.1, s * 0.83)
        g.block(base.x, base.z, 2.32, 1.4, 0.87)
        g.seat({
          ...center,
          dir: angle + half,
          kind: 'ビーチチェア',
          height: 0.377,
          forward: 1.91,
          recline: true,
          flank: point(0.3, s * 2.11),
          viewSide: -s,
        })
        k.box(0.08, 0.31, s * 0.83, 1.69, 0.133, 0.79, cream)
        k.box(-0.88, 0.545, s * 0.83, 0.643, 0.13, 0.78, '#69b6bb', 0, 0, -0.84)
        for (let i of [-1, 1]) k.box(0.55 * i, 0.13, s * 0.83, 0.074, 0.293, 0.594, wood)
        k.shade(0.08, 0, s * 0.83, 2.98, 1.33)
      }
    })
    // A view beneath the sunshade should hit its pole, not a solid wall.
    g.round(x, z, 0.05, 2.54)
    g.overhead(x, z, 3.36, 3.36, 0.32, 1.26)
    g.overhead(x, z, 1.95, 1.95, 0.4, 1.58)
  }
  for (let i = 0; i < 26; i++) {
    const x = 23 + rand() * 2.36,
      z = -30 + rand() * 70
    k.ball(x, -0.586, z, 0.04 + rand() * 0.1, 0.045, 0.061, i % 2 ? '#fff3d6' : '#bc8a6c')
  }
  board(k, g, 14.61, -0.6, -10.26, -half, ['噴水広場 →', '高台は通り側'])
  for (const z of [-29.19, -25.66, -18.6, -4.6, 16, 38]) bench(k, g, z === -4.6 ? 14.55 : 16.7, -0.6, z, half)
  for (const [x, z] of [
    [14.55, -17.7],
    [14.6, -8.3],
    // Beside the mouth of the way under the lookout, not in it.
    [18.95, 9.75],
    [23, -26.8],
    [15.7, 19.25],
    [14.5, 28.6],
    [14.5, 34.81],
  ]) {
    k.group(x, -0.6, z, 0, () => {
      k.cyl(0, 1.87, 0, 0.16, 3.77, '#936342', 9, 0.094)
      for (let i = 0; i < 10; i++)
        k.group(0, 3.7, 0, (TAU * i) / 10, () => {
          k.frame.scale(new T.Vector3(0.72, 0.8, 0.72))
          k.beam([0, 0, 0], [0.96, 0.52, 0], 0.151, k.needles[0])
          k.box(1.22, 0.453, 0, 1.04, 0.096, 0.56, k.needles[1 + i % 2], 0, 0, -0.25)
          k.box(1.903, 0.137, 0, 0.646, 0.069, 0.29, k.needles[2], 0, 0, -0.688)
        })
    })
    g.round(x, z, 0.17, 4)
    g.overhead(x, z, 3.16, 3.16, 0.68, 2.96)
  }
  for (const center of ramps)
    for (let z of [center - 3.3, center + 3.3])
      for (let j = 0; j < 5; j++) {
        let y = -0.15 * j
        k.box(10 + j, y + 0.35, z, 0.138, 0.74, 0.138, wood)
        if (j % 2 === 0) {
          k.box(10 + j, y + 0.79, z, 0.18, 0.147, 0.18, '!#ffe3a0')
          k.glow(10 + j, y + 0.79, z, 1.6)
        }
      }
  board(k, g, 15.7, -0.6, 26.96, -half, ['海の家 →', '← ギコシーサイド'])
  // Seat indices travel on the wire. Add the new pair after the existing pier and island.
  const extra=g.seats.filter(s=>s.recline&&s.center.x>26)
  for(const s of extra)g.seats.splice(g.seats.indexOf(s),1)
  const port = harborFront(k, g, scene, models)
  const island=lighthouseIsland(k,g,scene)
  g.seats.push(...extra)
  return { floors: [sand, ...slopes, platform, stairs, under, ...port.floors, ...island],
    radio, tick: port.tick, place: port.place, windows: port.windows }
}
