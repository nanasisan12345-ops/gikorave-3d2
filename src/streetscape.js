import {aroundGate} from './metro.js'
import { T, TAU, half, rand, label, tiled, canvas, flat } from './art.js'
import { house } from './houses.js'
import { trial, studySoda } from './studies.js'
import { lamp, board, tree, bench, strand, rail, pot, wood, cream, iron, brass } from './props.js'

// A crossing and two parallel shopping streets make a loop. The pier is visible
// along the cross street, so east is easy to find without opening the map.
export function streetscape(k, g) {
  function row(x, z, count, yaw, names, w = 7) {
    const words = names.split(' ')
    for (let i = 0; i < count; i++) {
      const id = (i + Math.round(Math.abs(x))) % 7
      house(
        k,
        g,
        x + i * w * Math.cos(yaw),
        z - i * w * Math.sin(yaw),
        w - 0.2,
        yaw,
        words[i],
        [1, 2, 0, 1, 0, 2, 0][id],
        [2, 3, 2, 2, 1, 3, 2][id],
      )
    }
  }
  // Keep the original ordering of the six networked doors across the new lane.
  row(-31.63,-34.22,4,0,'写真館 洋食ハトヤ めがね 喫茶☆銀河',6.65)
  row(.81,-34.22,2,0,'宵待 交番',6.12)
  row(
    -38.27,
    36.93,
    10,
    half,
    '花屋 夕月堂 金魚屋 茶房 日和湯 天文堂 ミズイロ ラヂヲ局 夜ふかし うどん',
    7.12,
  )
  row(-17.65, 4.64, 2, -half, '理髪店 白波', 10.4)
  row(-8.63, 35.81, 2, half, 'カステラ 古書店', 6.08)
  row(9.16, 29.56, 2, -half, '日用品店 和菓子', 6.17)
  row(-17.65, 29.62, 2, -half, '珈琲豆 星空シネマ', 6.16)
  // Six metres from the service wall opposite, so a whole front fits in view.
  row(6.46, 48.12, 4, Math.PI, '青果店 風見亭 時計堂 たこ焼き', 7.5)
  // The fifth place is the lane to the south street. Its shop moved to the corner
  // there and keeps its door number, and the draws it always took.
  house(k, g, -16.2, 57.1, 7.3, 0, '緑の店', 1, 2, Math.PI)
  house(k, g, -31.04, 48.12, 7.3, Math.PI, '夕映え', 0, 1)
  row(-16.67, -3.54, 1, half, 'レコード', 7.03)
  // The two rows meet along a service wall. No inaccessible alleys or gaps.
  for (const [z, d] of [
    [9.77, 20.64],
    [32.7, 12.32],
  ]) {
    g.block(-13.2, z, 4.1, d, 3.84)
    k.box(-13.2, 1.92, z, 4.1, 3.84, d, '#b5aa9a')
    k.box(-13.2, 3.91, z, 4.34, 0.23, d + 0.14, iron)
    for (const side of [-1, 1])
      k.group(-13.2, 0, z + side * d * 0.5, side === 1 ? 0 : Math.PI, () => {
        k.box(0, 1.33, 0.07, 1.74, 2.63, 0.16, wood)
        k.box(0, 1.31, 0.16, 1.55, 2.44, 0.08, '#38454c')
        k.plane(0, 1.74, 0.21, 1, 0.36, label('通用口', cream, '#272e36'))
        k.box(0, 2.7, 0.41, 2.2, 0.18, 0.95, iron, 0, 0.12)
        k.box(0, 2.54, 0.32, 0.62, 0.117, 0.13, '!#ffe984')
        k.glow(0, 2.54, 0.35, 2.32)
      })
  }
  for (let i = 0; i < 7; i++) {
    const x = -31.65 + i * 6.2
    k.box(x, 0.015, 23, 3.1, 0.027, 0.086, cream)
  }
  for (const x of [-3.6, 3.6])
    for (let i = 0; i < 9; i++) k.box(x, 0.022, 20.66 + 0.606 * i, 1.74, 0.02, 0.338, '#efe1c8')
  aroundGate(-27.15,4.97,12.92,71.8,(x,z,w,d)=>k.ground(x,.015,z,w,d,tiled('brick',w*.232,d*.223)))
  for (const x of [-31.35, -23.45])
    for (const [z, d] of [
      [-6, 51],
      [33.39, 14.5],
    ]) {
      k.box(x, 0.036, z, 0.18, 0.07, d, cream)
    }
  const west = -30.42
  for (const x of [west, -22.85]) {
    for (let j = 0; j < 9; j++) {
      const z = -28 + j * 8.22
      // Align the west-side furniture to the gaps between shop entrances.
      const gap = -23.59 + j * 7.12
      const eastLamp = { 3: -5.48, 4: 6.16, 7: 31.11, 8: 39.05 }[j] ?? z
      lamp(k, g, x, 0, x === west ? gap + 1.84 : eastLamp)
      if (j % 2 === 0 && x === west) strand(k, x, 3.12, gap + 1.84, -22.85, 3.12, eastLamp, 0.47, 11)
      if (j === 6) continue
      if (j === 8 && x !== west)
        // Beside the lane, clear of the view down the street to the bank.
        tree(k, g, -20.75, 0, 52.4, 0.83, true, 0.5, 'sakura-b')
      else if (j % 2 === 0)
        tree(k, g, x === west ? -32.1 : -22.37, 0, x === west ? gap : z + 3.22, 0.83, j === 4 || j === 8, 0.6,
          (x === west ? { 0: 'shirakaba', 2: 'momiji', 4: 'sakura-a', 8: 'sakura-b' } : { 0: 'ichou', 2: 'kunugi', 4: 'sakura-b' })[j])
      else if (x === west) bench(k, g, -33.43, 0, gap, half)
      // The ticket booth of the picture house stays open to the street.
      else bench(k, g, -22.37, 0, { 5: 17.72, 7: 27.25 }[j] ?? z + 3.21, -half)
    }
  }
  for (const x of [-26.85, -16.52, 3.28]) lamp(k, g, x, 0, -27.87)
  for (const x of [-24, -13]) lamp(k, g, x, 0, 26.44)
  lamp(k, g, 3.56, 0, 27.6)
  for (let x of [-4.02, 4.38]) {
    lamp(k, g, x, 0, 31.71)
    tree(k, g, x, 0, 34.02, 0.97, x > 0, 0.56, x > 0 ? 'sakura-a' : 'keyaki')
    lamp(k, g, x, 0, 38.38)
  }
  board(k, g, 3.94, 0, 19.79, Math.PI, ['← 海岸・桟橋', '商店街 →'])
  board(k, g, -24.4, 0, 19.81, -0.42, ['↑ Neon Club', '海岸・桟橋 →'])
  board(k, g, -21.96, 0, -22.41, 2.68, ['← 噴水広場', '商店街 ↑'])
  // Beside the lane to the north, clear of the shop names on either side.
  board(k, g, -2.6, 0, -27.72, 0, ['海岸 →', '← 商店街'])
  for (const [x, z, a] of [
    [-4.64, 11.44, half],
    [-33.72, 19.13, half],
    [5.16, 25.78, -half],
    [-15.04, -30.54, 0],
    [-22, -3.5, -half],
  ]) {
    vending(k, g, x, z, a)
  }
  // Cables run down one side of the street. Curves sampled from a hanging chain.
  for (const lineX of [-4.92, -30.42]) {
    const start = lineX === -4.92 ? -0.64 : -28.37
    for (let z = start; z < 40; z += 13.15) {
      // Leave the photo studio entrance clear and stay outside the tea house eaves.
      const at = (z) => (Math.abs(z + 28.37) < 0.1 ? -29.82 : lineX === -4.92 && Math.abs(z - 12.51) < 0.1 ? -4.4 : lineX)
      const x = at(z)
      g.block(x, z, 0.23, 0.23, 7.36)
      k.cyl(x, 3.66, z, 0.126, 7.32, '#565566', 9, 0.093)
      k.box(x, 6.81, z, 1.89, 0.106, 0.13, iron)
      k.cyl(x - 0.23, 5.77, z, 0.227, 0.77, '#737382')
      k.box(x - 0.13, 5.45, z, 0.645, 0.096, 0.155, iron)
      for (const i of [-1, 0, 1]) {
        const xx = x + 0.72 * i
        k.cyl(xx, 6.98, z, 0.076, 0.29, cream, 8)
        if (z + 13.15 >= 40) continue
        const p = (t) => [xx + (at(z + 13.15) - x) * t, 7.09 - (2.7 + 0.4 * i) * t * (1 - t), z + 13.15 * t]
        for (let j = 0; j < 10; j++) k.beam(p(j * 0.1), p((j + 1) * 0.1), 0.026, iron)
      }
    }
  }
  for (const [x, z] of [
    [-11.5, -19.66],
    [-14, -24],
    [4, -26],
    [-28, -22],
  ]) {
    const r = 1.6
    g.block(x, z, r * 1.9, 1.01, 0.79)
    k.box(x, 0.25, z, r * 2, 0.5, 1.12, '#965548')
    k.box(x, 0.52, z, r * 2 + 0.1, 0.135, 1.21, cream)
    k.box(x, 0.59, z, r * 2 - 0.12, 0.05, 1, '#345142')
    k.shade(x, 0, z, r * 3.5, 2.9)
    for (let j = 0; j < 34; j++) {
      const X = x + (rand() - 0.5) * 2.9,
        Z = z + rand() - 0.5
      k.ball(X, 0.76, Z, 0.22, 0.22, 0.21, '#56773d')
      k.ball(X, 0.88 + rand() * 0.11, Z, 0.129, 0.121, 0.153, ['#ffc44d', '#e75c75', '#fff4cf'][j % 3])
    }
  }
  // Maintain depth past the playable curb, including when the camera is high.
  for (const [x, z, w, d] of [
    [-41, 5, 19, 103],
    [-16, -40, 54, 19],
    [-16, 59, 54, 36],
  ])
    k.box(x, -0.55, z, w, 1, d, '#585868')
}
function vending(k, g, x, z, a) {
  const swap = Math.abs(Math.sin(a)) > 0.7
  const body = g.block(x, z, swap ? 0.86 : 1.52, swap ? 1.52 : 0.86, 2.17)
  const bounds = new T.Box3(new T.Vector3(x-body.w,0,z-body.d),new T.Vector3(x+body.w,2.2,z+body.d))
  g.vendors.push({ x, z, bounds, front: { x:x+1.69*Math.sin(a), z:z+1.69*Math.cos(a) } })
  k.group(x, 0, z, a, () => {
    k.shade(0, 0, 0, 3)
    if (trial === 'soda' && x === -4.64) {
      // Consume the same decorative colour draws, keeping the rest of the street identical.
      for (let i = 0; i < 21; i++) rand()
      return studySoda(k, x, z, a)
    }
    k.box(0, 1.13, 0, 1.52, 2.18, 0.77, '#cc323a')
    k.box(0, 0.13, 0, 1.39, 0.26, 0.69, iron)
    k.box(0, 1.63, 0.409, 1.34, 0.93, 0.102, '!#ffe3ba')
    k.plane(-0.28, 0.85, 0.406, 0.78, 0.31, label('ソーダ', '#fff9df', '#c21d31'))
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 7; i++) {
        const X = (i - 3) * 0.178,
          Y = 1.34 + j * 0.286
        k.cyl(
          X,
          Y,
          0.502,
          0.057,
          0.171,
          ['#d54539', '#408eba', '#ffd261', '#3c9d82'][Math.floor(rand() * 4)],
          8,
        )
        k.cyl(X, Y + 0.092, 0.502, 0.055, 0.02, cream, 8)
        k.box(X, Y - 0.114, 0.494, 0.179, 0.049, 0.14, iron)
        k.box(X, Y - 0.114, 0.572, 0.101, 0.024, 0.031, '!#74ffec')
      }
    k.box(0.435, 0.88, 0.424, 0.39, 0.406, 0.123, iron)
    k.box(0.431, 0.958, 0.497, 0.27, 0.066, 0.03, '!#94ff91')
    k.box(0, 0.411, 0.423, 1.06, 0.304, 0.09, '#251e31')
    k.box(0, 0.481, 0.478, 0.98, 0.13, 0.031, '#525470')
    k.light(0, 0, 0.49, 3.8, 4.7, 0xff8062, 0.61)
    k.glow(0, 1.62, 0.54, 2.48, 0xffdfaf, 0.42)
  })
}

export function evening(scene) {
  const data = new Float32Array(3 * 144)
  const petals = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({
      color: 0xffbbb0,
      size: 0.058,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    }),
  )
  petals.geometry.setAttribute('position', new T.BufferAttribute(data, 3))
  petals.frustumCulled = false
  scene.add(petals)
  const centers = [
    [-5, 0],
    [-11, -4],
    [-4.21, -23.68],
    [7.51, 21.44],
    [8.74, -26.36],
    [-32.1, 4.89],
  ]
  return (t, { season, settings }) => {
    petals.visible =
      !!settings.density && (season === '春' || season === '秋') && !['雨', '雪'].includes(settings.weather)
    if (!petals.visible) return
    petals.material.color.set(season === '春' ? 0xffbbb0 : 0xff962b)
    petals.geometry.setDrawRange(0, settings.density * 72)
    for (let i = 0; i < data.length; i += 3) {
      const [x, z] = centers[(i / 3) % centers.length],
        f = (t * (0.07 + (i % 5) * 0.012) + i * 0.613) % 1
      data[i] = x + f * 6 + Math.sin(i + 1.36 * t) * 1.2 - 1.1
      data[i + 1] = 0.12 + 4.7 * (1 - f)
      data[i + 2] = z + Math.cos(i * 3.9 + t * 0.7) * 1.86 + Math.sin(i + f * 2.5)
    }
    petals.geometry.attributes.position.needsUpdate = true
  }
}
