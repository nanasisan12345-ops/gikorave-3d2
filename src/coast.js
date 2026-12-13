import { T, half, rand, TAU, label, tiled, worldPlane, flat } from './art.js'
import { wood, stone, iron, brass, cream, board, tree, lamp, bench, rail, pot, strand } from './props.js'
import { ramps } from './town.js'
export function coast(k, g, scene) {
  const sand = worldPlane(scene, 17, 79, tiled('sand', 3, 14), 19, -0.601, 5)
  const slopes = ramps.map((z) => {
    const ramp = worldPlane(scene, Math.hypot(4, 0.6), 6.6, tiled('stone', 1.3, 2), 12, -0.3, z)
    ramp.rotation.order = 'ZXY'
    ramp.rotation.z = -Math.atan(0.15)
    return ramp
  })
  k.box(18, 1.875, 3.5, 8, 5.25, 8, stone)
  const platform = worldPlane(scene, 8, 8, tiled('stone', 1.6, 2.8), 18, 4.5, 3.5)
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
      if (i % 4 === 0) k.box(x, y + 0.45, z, 0.124, 1, 0.124, iron)
      if (i % 6 === 0) {
        k.box(x, y + 0.61, z, 0.185, 0.13, 0.185, '!#ffcf6e')
        k.glow(x, y + 0.61, z, 1.7)
      }
    }
  }
  for (let z of [1.3, 5.2]) {
    k.beam([5, 0.99, z], [14, 5.49, z], 0.11, wood)
    k.beam([5, 0.49, z], [14, 4.99, z], 0.074, iron)
    for (let j = 0; j < 10; j++) {
      const x = 5.4 + j * 0.88
      k.ball(
        x,
        0.29 + j * 0.441,
        z + (z < 3 ? -1 : 1) * 0.67,
        0.82,
        0.71,
        0.687,
        j % 2 ? '#41795a' : '#397160',
      )
    }
  }
  for (const z of [-0.5, 7.5]) {
    rail(k, 14, z, 22, z, 4.5, 7)
    k.box(18, 4.39, z, 8.2, 0.216, 0.35, cream)
    for (let i = 0; i < 8; i++) k.box(14.5 + i, 1.83, z, 0.2, 5.22, 0.31, '#71667a')
  }
  rail(k, 22, -0.5, 22, 7.5, 4.5, 8)
  rail(k, 14, -0.5, 14, 1.33, 4.5, 2)
  rail(k, 14, 5.19, 14, 7.5, 4.5, 2)
  k.box(22, 4.39, 3.5, 0.35, 0.216, 8.2, cream)
  for (let j = 0; j < 8; j++) k.box(22, 1.9, j, 0.32, 5, 0.16, '#71667a')
  for (let j = 0; j < 15; j++)
    for (let i = 0; i < 2; i++)
      k.ball(
        22.2 + rand() * 0.31,
        -0.42 + rand() * 0.56,
        j * 0.58 - 0.64,
        0.91,
        0.57,
        0.58,
        i ? '#4d5662' : '#7d7581',
      )
  for (const z of [0.3, 6.7]) lamp(k, g, 21.1, 4.5, z)
  bench(k, g, 17.85, 4.5, 6.47, Math.PI)
  bench(k, g, 16.33, 4.5, 0.92)
  board(k, g, 14.51, 4.5, 6.82, half, ['← 開発局通り', '高 台'])
  // Two coin-operated telescopes with fork mounts.
  for (const z of [1.69, 5.17]) {
    g.block(20.69, z, 0.65, 0.65, 1.68, 4.5)
    k.group(20.69, 4.5, z, 0, () => {
      k.shade(0, 0, 0, 1.8)
      k.cyl(0, 0.11, 0, 0.32, 0.21, iron)
      k.cyl(0, 0.75, 0, 0.083, 1.18, brass)
      k.box(0, 1.28, 0, 0.27, 0.32, 0.39, iron)
      for (let s of [-1, 1]) {
        k.cyl(0, 1.5, 0.142 * s, 0.127, 0.57, cream, 12, 0.16, 0, -half)
        k.cyl(0.286, 1.5, 0.142 * s, 0.164, 0.121, iron, 12, 0.158, 0, -half)
        k.cyl(-0.31, 1.5, 0.142 * s, 0.09, 0.12, iron, 12, 0.085, 0, -half)
      }
    })
  }
  tree(k, g, 14.94, 4.5, 0.29, 0.67, true)
  tree(k, g, 16.02, 4.5, 6.92, 0.56)
  // Access to the listening area.
  k.box(18.18, 4.99, 0.56, 0.99, 0.97, 0.54, wood)
  g.block(18.18, 0.56, 0.99, 0.54, 1.4)
  k.box(18.18, 5.67, 0.56, 0.81, 0.44, 0.37, iron)
  for (let i of [-1, 1]) k.cyl(18.18 + i * 0.238, 5.67, 0.757, 0.133, 0.043, brass, 14, 0.13, half)
  k.beam([18, 5.89, 0.6], [17.58, 6.52, 0.6], 0.022, cream)
  k.plane(18.18, 5.16, 0.841, 0.84, 0.315, label('RADIO', '#ffcc82', '#4e3633'))
  for (const [x, z] of [
    [17, -22.4],
    [18.76, -6.3],
    [19.04, 11.68],
    [17.4, 31.1],
    [21, 35.6],
  ]) {
    const angle = 0.31
    const point = (u, v) => ({
      x: x + u * Math.cos(angle) + v * Math.sin(angle),
      z: z - u * Math.sin(angle) + v * Math.cos(angle),
    })
    k.group(x, -0.6, z, angle, () => {
      k.cyl(0, 1.206, 0, 0.046, 2.56, wood)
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
        g.seat({
          ...center,
          dir: angle + half,
          kind: 'ビーチチェア',
          height: 0.377,
          forward: 1.79,
          recline: true,
          flank: point(0.3, s * 1.95),
          viewSide: -s,
        })
        k.box(0.08, 0.31, s * 0.83, 1.69, 0.133, 0.79, cream)
        k.box(-0.88, 0.545, s * 0.83, 0.643, 0.13, 0.79, '#69b6bb', 0, 0, -0.84)
        for (let i of [-1, 1]) k.box(0.55 * i, 0.13, s * 0.83, 0.074, 0.293, 0.594, wood)
        k.shade(0.08, 0, s * 0.83, 2.98, 1.33)
      }
    })
    g.block(x - 0.12, z, 2.46, 2.72, 2.5)
  }
  for (let z of [-31.3, -0.99, 8.1, 41.7]) {
    for (let j = 0; j < 9; j++) {
      const x = 14.53 + rand() * 7.02
      k.ball(
        x,
        -0.48,
        z + rand() * 0.5,
        0.5 + rand() * 0.66,
        0.48 + rand() * 0.43,
        0.84,
        j % 2 ? '#5f717a' : '#728893',
      )
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = 23 + rand() * 2.36,
      z = -30 + rand() * 70
    k.ball(x, -0.586, z, 0.04 + rand() * 0.1, 0.045, 0.061, i % 2 ? '#fff3d6' : '#bc8a6c')
  }
  board(k, g, 14.61, -0.6, -10.26, -half, ['噴水広場 →', '高台は通り側'])
  bench(k, g, 15.89, -0.6, -18.6, half)
  for (const [x, z] of [
    [14.3, -18.56],
    [14.3, -5.52],
    [15.1, 11.55],
    [23, -26.8],
    [15, 18],
    [15, 28],
    [15, 37],
  ]) {
    k.group(x, -0.6, z, 0, () => {
      k.cyl(0, 1.87, 0, 0.16, 3.77, '#936342', 9, 0.094)
      for (let i = 0; i < 10; i++)
        k.group(0, 3.7, 0, (TAU * i) / 10, () => {
          k.beam([0, 0, 0], [0.96, 0.52, 0], 0.151, '#3d7459')
          k.box(1.22, 0.453, 0, 1.04, 0.096, 0.56, i % 2 ? '#519448' : '#448851', 0, 0, -0.25)
          k.box(1.903, 0.137, 0, 0.646, 0.069, 0.29, '#609c4d', 0, 0, -0.688)
        })
    })
    g.block(x, z, 0.34, 0.34, 4)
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
  board(k, g, 15.2, -0.6, 26.62, -half, ['開発局通り →', '← 桟橋'])
  for (const z of [-28.55, -25.47, -3, 16, 38]) bench(k, g, 16, -0.6, z, half)
  const planks = worldPlane(scene, 20, 4.7, flat(wood), 34, -0.596, 23)
  const dock = worldPlane(scene, 6, 10.6, flat(wood), 41, -0.595, 23)
  for (let j = 0; j < 80; j++)
    k.box(24.125 + j * 0.25, -0.616, 23, 0.236, 0.086, j < 56 ? 4.69 : 10.6, j % 3 ? '#b47751' : '#b3805d')
  for (const s of [-1, 1]) {
    rail(k, 25, 23 + s * 2.35, 38, 23 + s * 2.35, -0.59, 7)
    rail(k, 38, 23 + s * 2.35, 38, 23 + s * 5.3, -0.59, 2)
    rail(k, 38, 23 + s * 5.3, 44, 23 + s * 5.3, -0.59, 4)
    for (let x of [26, 31, 36, 43]) lamp(k, g, x, -0.59, 23 + s * (x > 38 ? 4.93 : 2.25))
    bench(k, g, 40.43, -0.59, 23 + s * 4.36, s === 1 ? Math.PI : 0)
  }
  rail(k, 44, 17.7, 44, 28.3, -0.59, 7)
  for (let j = 0; j < 11; j++)
    for (const x of [22.6, 24.9]) k.ball(x, -0.61, j * 0.61 + (j % 2 ? 35 : -33), 1.2, 1, 1.1, '#736872')
  return [sand, ...slopes, platform, stairs, planks, dock]
}
