import { T, half, TAU, rand, label } from './art.js'
export const wood = '#783e30',
  brass = '#cf934d',
  iron = '#26324a',
  cream = '#f4d7ad',
  tile = '#354660',
  stone = '#9c9395'
export function lamp(k, g, x, y, z, shorten = 0) {
  g.round(x, z, 0.19, 3.8 - shorten, y)
  g.overhead(x, z, 0.81, 0.81, 1.08, y + 3 - shorten)
  k.group(x, y, z, 0, () => {
    k.shade(0, 0, 0, 1.6)
    k.cyl(0, 0.18, 0, 0.23, 0.36, iron, 8, 0.17)
    k.cyl(0, 1.65 - shorten / 2, 0, 0.083, 2.95 - shorten, iron, 10, 0.064)
    for (const h of [0.39, 0.52, 2.84 - shorten, 3 - shorten]) k.cyl(0, h, 0, 0.12, 0.075, brass)
    k.cyl(0, 3.05 - shorten, 0, 0.22, 0.12, iron, 8, 0.32)
    k.cyl(0, 3.41 - shorten, 0, 0.24, 0.63, '!#fff2b6', 8, 0.32)
    for (let i = 0; i < 4; i++)
      k.group(0, 0, 0, i * half, () => k.box(0.2, 3.4 - shorten, 0.2, 0.034, 0.72, 0.034, iron))
    k.cyl(0, 3.82 - shorten, 0, 0.48, 0.23, iron, 8, 0.12)
    k.ball(0, 4 - shorten, 0, 0.09, 0.12, 0.09, brass)
    k.glow(0, 3.42 - shorten, 0, 4.4, 0xffb449, 0.68)
    k.light(0, 0, 0, 8, 8)
  })
}
export function bench(k, g, x, y, z, yaw = 0) {
  const swap = Math.abs(Math.sin(yaw)) > 0.7
  g.block(x, z, swap ? 0.69 : 2.5, swap ? 2.5 : 0.69, 1.05, y)
  g.seat({x,z,dir:yaw,spacing:1.05,kind:'ベンチ',height:.53,capacity:2})
  k.group(x, y, z, yaw, () => {
    k.shade(0, 0, 0, 4.1, 1.8)
    for (let j = -1; j <= 1; j++) k.box(0, 0.48, j * 0.19, 2.5, 0.095, 0.165, '#c37947')
    for (let j = 0; j < 2; j++) k.box(0, 0.75 + j * 0.19, -0.354, 2.5, 0.15, 0.08, '#b56c40', 0, -0.16)
    for (const i of [-1, 1]) {
      k.box(i, 0.3, 0, 0.12, 0.46, 0.53, iron)
      k.box(i, 0.08, 0, 0.2, 0.09, 0.63, iron)
      k.box(i, 0.65, -0.35, 0.09, 0.83, 0.09, iron, 0, -0.14)
      k.box(i, 0.6, 0.22, 0.07, 0.3, 0.07, iron)
      k.box(i, 0.75, 0, 0.08, 0.07, 0.53, brass)
    }
  })
}
export function tree(k, g, x, y, z, s = 1, pink = false, crown = 0.69, species = pink ? 'cherry' : 'maple') {
  const evergreen = species === 'pine' || species === 'cedar'
  const palette = evergreen ? k.needles : k.trees.slice(pink ? 5 : 0, pink ? 10 : 5)
  // Keep the branch height while thinning the crown beside signs and awnings.
  const spread = s * crown
  g.round(x, z, 0.27 * s, 4.1 * s, y)
  g.overhead(x, z, 5.55 * spread, 5.55 * spread, 1.34 * s + 2.4 * spread, y + 3.16 * s - 1.2 * spread)
  k.group(x, y, z, rand() * TAU, () => {
    k.shade(0, 0, 0, 5 * spread)
    k.cyl(0, 1.6 * s, 0, 0.23 * s, 3.2 * s, k.bark, 8, 0.111 * s)
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6,
        r = (i === 0 ? 0 : 1.18) * spread,
        h = (i === 0 ? 4.5 : 3.16 + rand() * 0.91) * s
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r
      const tip = [x, h, z]
      k.beam([0, s * 1.57, 0], tip, s * 0.157, k.bark)
      if (!evergreen) {
        for (const side of [-1, 1]) {
          const b = a + side * (0.52 + (i % 3) * 0.25)
          const fork = [x + Math.cos(b) * spread, h + spread * (0.61 + side * 0.18), z + Math.sin(b) * spread]
          k.beam(tip, fork, s * 0.086, k.bark)
          k.beam(fork, [fork[0] + spread * Math.cos(a) * 0.38, fork[1] + spread * 0.58,
            fork[2] + spread * Math.sin(a) * 0.38], s * 0.04, k.bark)
          k.beam(tip, [x + spread * Math.cos(b) * 0.32, h + spread * 1.06, z + spread * Math.sin(b) * 0.32], s * 0.053, k.bark)
        }
      }
      if (species === 'cedar') {
        k.cyl(0, (2.54 + 0.5 * i) * s, 0, (2.19 - i * 0.27) * spread, 1.65 * s, palette[i % 3], 9, 0.02)
        continue
      }
      k.ball(x, h, z, 1.52 * spread, (evergreen ? 0.67 : 1.2) * spread, 1.45 * spread, palette[i % palette.length], 1)
      if (pink)
        for (let b = 0; b < 26; b++) {
          const a = b * 2.4,
            dy = b / 13 - 1,
            r = Math.sqrt(1 - dy * dy),
            size = (0.088 + (b % 5) * 0.025) * spread
          k.ball(
            x + Math.sin(a) * r * 1.48 * spread,
            h + dy * 1.16 * spread,
            z + Math.cos(a) * r * 1.44 * spread,
            size,
            size * 0.71,
            size,
            palette[(b % 3) + 1],
          )
        }
      for (let j = 0; j < 3; j++)
        k.ball(
          x + (rand() - 0.5) * spread * 2,
          h + rand() * 0.86 * spread,
          z + (rand() - 0.5) * spread * 2,
          0.76 * spread,
          0.72 * spread,
          0.74 * spread,
          palette[(i + j) % palette.length],
        )
    }
  })
}
export function pot(k, x, y, z, s = 1, ground) {
  if (ground) {
    const pos = new T.Vector3(x, y, z).applyMatrix4(k.frame)
    ground.round(pos.x, pos.z, 0.33 * s, s, pos.y)
  }
  k.shade(x, y, z, 1.5 * s)
  k.cyl(x, y + 0.23 * s, z, 0.245 * s, 0.46 * s, '#a85439', 9, 0.34 * s)
  k.cyl(x, y + 0.435 * s, z, 0.37 * s, 0.115 * s, '#db8042', 9)
  for (let j = 0; j < 8; j++) {
    const a = j * 2.4,
      X = x + Math.cos(a) * s * 0.235,
      Z = z + Math.sin(a) * s * 0.235
    k.ball(X, y + 0.596 * s, Z, 0.22 * s, 0.28 * s, 0.22 * s, j % 2 ? '#4e894a' : '#7eab48')
    k.ball(X, y + (0.77 + rand() * 0.14) * s, Z, 0.105 * s, 0.095 * s, 0.107 * s, k.flowers[j % 3])
  }
}
export function board(k, g, x, y, z, yaw, lines) {
  g.round(x, z, 0.17, 2.98, y)
  g.signs.push({ x, z, yaw })
  const w = lines.some(s=>s.includes('高台の階段')||s.includes('西の商店街'))?2.05:2.46, d = 0.16, cos = Math.abs(Math.cos(yaw)), sin = Math.abs(Math.sin(yaw))
  g.overhead(x, z, w * cos + d * sin, w * sin + d * cos, 1.13, y + 1.97)
  k.group(x, y, z, yaw, () => {
    k.cyl(0, 1.5, 0, 0.054, 3, wood, 8)
    k.cyl(0, 0.2, 0, 0.18, 0.4, stone)
    for (let i = 0; i < lines.length; i++) {
      const level = 2.82 - 0.58 * i
      k.box(0, level, 0, w, 0.55, 0.13, wood)
      for (const s of [1, -1]) {
        const text = s === 1 ? lines[i] : lines[i].replace(/[←→]/g, (a) => (a === '←' ? '→' : '←'))
        k.plane(
          0,
          level,
          0.084 * s,
          w-.08,
          0.51,
          label(text, '#fff7e2', '#163f50', 88),
          s === 1 ? 0 : Math.PI,
        )
      }
    }
    k.cyl(0, 3.17, 0, 0.09, 0.15, '!#ffeca0')
    k.glow(0, 3.24, 0, 1.45)
  })
}
export function lantern(k, x, y, z, s = 1, red = true) {
  k.lanternHook = new T.Vector3(x, y + 0.71 * s, z).applyMatrix4(k.frame).y
  k.cyl(x, y + 0.46 * s, z, 0.015, 0.5 * s, iron)
  k.ball(x, y, z, 0.24 * s, 0.34 * s, 0.24 * s, red ? '!#ff5933' : '!#ffdf89', 1)
  for (let n of [-1, 1]) k.cyl(x, y + 0.304 * s * n, z, 0.135 * s, 0.06 * s, iron)
  for (let j = -2; j <= 2; j++)
    k.cyl(x, y + j * 0.079 * s, z, (0.241 - 0.009 * j * j) * s, 0.012 * s, red ? '!#de3327' : '!#f4ac54')
  k.lanternHook = null
  k.glow(x, y, z, s * 1.85, red ? 0xff4f1d : 0xffb346, 0.54)
}
export function strand(k, x1, y1, z1, x2, y2, z2, sag = 1.1, n = 12) {
  const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - sag * 4 * t * (1 - t), z1 + (z2 - z1) * t]
  for (let i = 1; i <= n; i++) {
    let p = at(i / n)
    k.beam(at((i - 1) / n), p, 0.025, iron)
    if (i === n) break
    let [x, y, z] = p
    k.cyl(x, y - 0.056, z, 0.035, 0.115, iron, 6)
    k.ball(x, y - 0.17, z, 0.088, 0.12, 0.088, i % 4 === 0 ? '!#ffc25f' : '!#fff2bd', 1)
    k.glow(x, y - 0.17, z, 1.6, 0xffac46, 0.6)
  }
}
export function rail(k, ax, az, bx, bz, y, steps) {
  for (let j = 0; j <= steps; j++) {
    let s = j / steps,
      x = ax + s * (bx - ax),
      z = az + s * (bz - az)
    k.box(x, y + 0.51, z, 0.12, 1.02, 0.12, iron)
    k.box(x, y + 1.04, z, 0.15, 0.08, 0.15, brass)
  }
  for (let h of [0.37, 0.96]) k.beam([ax, y + h, az], [bx, y + h, bz], 0.085, iron)
}
