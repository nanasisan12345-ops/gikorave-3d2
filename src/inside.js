import {enclosure,exitPanel} from './furnish.js'
import { bay } from './shop-fitout.js'
import { plaque } from './shop-signs.js'
import { rack } from './sleeves.js'
import { broadcast } from './studio.js'
import { T, Kit, half, label, worldPlane, tiled, flat, canvas } from './art.js'
import { Ground } from './town.js'
import { iron, wood, cream, brass, pot, lantern } from './props.js'

export function category(name) {
  if (name === 'ラヂヲ局') return 'studio'
  if (/局|交番/.test(name)) return 'office'
  if (/宵待|夜ふかし/.test(name)) return 'bar'
  if (/カフェ|喫茶|茶房|珈琲|洋食|うどん|たこ焼き|風見|夕月|菓子|カステラ|海の家/.test(name)) return 'cafe'
  if (/レコード|音楽/.test(name)) return 'vinyl'
  return 'shop'
}
export function room(scene, style) {
  const group = new T.Group(),
    g = new Ground(),
    k = new Kit(group)
  scene.add(group)
  group.visible = false
  const pub = style === 'bar',
    office = style === 'office',
    studio = style === 'studio',
    music = style === 'vinyl' || studio,
    food = pub || style === 'cafe'
  const trim = studio
    ? '#196666'
    : pub
      ? '#663652'
      : office
        ? '#305663'
        : food
          ? '#39816f'
          : music
            ? '#5e3666'
            : '#8a4f40'
  const wall = studio ? '#14243b' : pub || music ? '#322b46' : office ? '#bdc7b6' : '#d2aa79'
  k.ground(0, -0.025, -90, 80, 80, flat('#221c2c'))
  const floor = worldPlane(group, 13, 12, tiled('wood', 3, 3), 0, 0, -90)
  // Leave the single-sided entry wall open to the initial view from behind.
  g.overhead(0, -96, 13, 0.08, 7.8, 0)
  for (const s of [-1, 1]) g.overhead(s * 6.5, -90, 0.08, 12, 7.8, 0)
  const updates=[]
  let screen
  k.group(0, 0, -90, 0, () => {
    for (let i = 0; i < 4; i++)
      k.group(0, 0, 0, i * half, () => {
        const w = i % 2 ? 12 : 13,
          f = i % 2 ? 6.5 : 6
        if(studio && i%2){
          bay({k,plane:k.plane.bind(k)},i,w/2,f,false,true,wall,updates)
          k.plane(0,6.61,-f,w,2.55,flat(wall))
          return
        }
        k.plane(0, 3.9, -f, w, 7.8, flat(wall))
        k.plane(0, 0.6, -f + 0.013, w, 1.19, flat(trim))
        for (let y of [0.12, 1.23, 3.86, 4.16]) k.plane(0, y, -f + 0.03, w, 0.125, flat(wood))
        for (let j = -1; j <= 1; j++) k.plane(j * 4.7, 2, -f + 0.02, 0.14, 4, flat(wood))
        if (i % 2 === 1)
          for (const x of [-2.4, 2.4]) {
            k.plane(x, 2.48, -f + 0.04, 3.57, 2.14, flat(wood))
            k.plane(x, 2.48, -f + 0.05, 3.36, 1.93, label(' ', '#fff', '#6c7aab'))
            for (let l = -2; l <= 2; l++) k.plane(x + l * 0.55, 2.48, -f + 0.06, 0.056, 1.97, flat(wood))
            k.plane(x, 2.4, -f + 0.07, 3.47, 0.081, flat(wood))
          }
      })
    enclosure(k,6.5,6)
    k.group(0,0,0,Math.PI,()=>exitPanel(k,-5.92,trim))
    k.ground(0, 0.017, 4.95, 2.85, 1.41, label(studio ? 'FM  •  TAKADAI' : 'WELCOME', cream, trim))
    for (const s of [-1, 1]) {
      pot(k, s * 5.3, 0, 4.93, 1.67, g)
      for (const z of [-2.3, 2.7]) {
        k.cyl(s * 2.79, 5.61, z, 0.025, 4.54, iron)
        k.cyl(s * 2.79, 3.49, z, 0.57, 0.41, trim, 20, 0.22)
        g.overhead(s * 2.79, z - 90, 1.14, 1.14, 0.48, 3.24)
        k.cyl(s * 2.79, 3.28, z, 0.525, 0.045, '!#ffe69f', 20)
        k.glow(s * 2.79, 3.22, z, 4.72, 0xffbd74, 0.57)
        k.light(s * 2.79, 0, z, 7, 7, 0xffa467, 0.48)
      }
    }
    const shades = ['#ae4036', '#276358', '#435577', '#976437', '#daaa5f', '#673946']
    for (let j of [-1, 0, 1]) {
      const x = j * 3.93
      g.block(x, -95.34, 3.61, 1.34, 3.46)
      if (studio && j === 0) continue
      k.box(x, 1.66, -5.46, 3.5, 3.34, 0.84, wood)
      k.box(x, 1.83, -5.013, 3.25, 2.91, 0.08, '#301f2a')
      if (studio) {
        rack(k, x)
        continue
      }
      for (let l = 0; l < 4; l++) {
        const y = 0.48 + l * 0.69
        k.box(x, y, -4.92, 3.48, 0.081, 0.48, '#965834')
        k.box(x, y + 0.057, -4.78, 3.26, 0.025, 0.073, '!#ffc074')
        for (let i = 0; i < 9; i++) {
          const X = x + (i - 4) * 0.349,
            m = shades[(l + i + Math.abs(j)) % 6]
          if (pub) {
            k.cyl(X, y + 0.221, -4.89, 0.105, 0.36, m, 9)
            k.cyl(X, y + 0.466, -4.89, 0.047, 0.155, brass, 8)
            k.cyl(X, y + 0.223, -4.89, 0.108, 0.11, cream, 9)
          } else if (food) {
            k.cyl(X, y + 0.182, -4.86, 0.14, 0.27, (i + l) % 3 ? cream : trim, 12, 0.139)
            k.cyl(X, y + 0.322, -4.86, 0.115, 0.01, wood)
          } else if (music) {
            k.box(X, y + 0.278, -4.89, 0.334, 0.414, 0.16, m)
            k.cyl(X, y + 0.279, -4.79, 0.154, 0.02, iron, 16, 0.154, half)
            k.cyl(X, y + 0.279, -4.77, 0.053, 0.02, cream, 10, 0.053, half)
          } else {
            const h = 0.32 + Math.random() * 0.25
            k.box(X, y + 0.05 + h / 2, -4.9, 0.318, h, 0.29, m)
            k.box(X, y + 0.18, -4.746, 0.22, 0.068, 0.024, cream)
          }
        }
      }
    }
    g.platformHeight = studio ? 0.62 : 0.47
    k.box(0, g.platformHeight / 2, -3.56, 3.31, g.platformHeight, 1.64, wood)
    g.block(0, -93.56, 3.31, 1.64, g.platformHeight)
    const tx = food ? 6.83 : 4.75
    g.block(0, -92, tx + 0.23, 1.27, 1.2)
    k.box(0, 0.526, -2, tx, 1.05, 1.16, trim)
    k.box(0, 1.052, -2, tx + 0.23, 0.159, 1.27, wood)
    k.shade(0, 0, -2, tx * 1.55, 2.8)
    for (let i = -5; i <= 5; i++) k.box((i * tx) / 11, 0.533, -1.41, 0.049, 0.94, 0.04, brass)
    k.plane(
      0,
      0.74,
      -1.37,
      1.94,
      0.454,
      label(
        {
          office: '受　付',
          cafe: 'CAFÉ',
          bar: 'BAR',
          studio: 'STUDIO  01',
          vinyl: 'RECORDS',
          shop: 'お会計',
        }[style],
        cream,
        trim,
      ),
    )
    if (studio) {
      k.group(6.11,0,-1.14,-half,()=>exitPanel(k,0,trim,'スタジオ棟'))
      screen = broadcast(k)
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          k.box(s*6.41,2.06,-4.78+j*.47,.16,3.6,.34,j%2?'#594552':'#38334f')
          k.box(s*2.77,5.31+j*.29,-1.44,3.68,.108,.27,'#623738')
        }
        k.beam([s*2.8,5.06,-3.2],[s*2.8,5.06,2.6],.069,brass)
        for(let j=-2;j<=2;j++)k.ball(s*2.8,5.06,j, .079,.079,.079,'!#ffde9a')
      }
      k.ground(0,.014,1.62,3.6,3.76,flat('#183b5c'))
      for(let j=0;j<24;j++)k.box(Math.sin(j*Math.PI/12)*1.17,.03,1.62+Math.cos(j*Math.PI/12)*1.17,.164,.016,.046,brass,j*Math.PI/12)
      k.plane(0,4.83,-5.63,3.76,.89,plaque('ラヂヲ局'))
      for(let s of [-1,1]){
        for(let j=0;j<10;j++)k.box(s*6.37,2.51,-2.91+j*.46,.21,2.87,.34,j%2?'#3a3447':'#514758')
        k.box(s*2.84,3.66,-3.95,.72,1.21,.73,iron)
        for(let h of [3.39,3.92])k.cyl(s*2.84,h,-3.56,.196,.07,'#15131b',16,.18,half)
      }
    }
    else if (office || !food) {
      k.box(-1.32, 1.56, -2.17, 1.16, 0.732, 0.139, iron)
      k.box(-1.32, 1.57, -2.091, 1.059, 0.641, 0.025, '#576e86')
      k.box(-1.32, 1.23, -2.17, 0.152, 0.291, 0.225, iron)
      for (let i = 0; i < 4; i++)
        k.box(1.58, 1.164 + i * 0.062, -2, 0.716, 0.061, 0.51, i % 2 ? cream : '#73918c', i * 0.09)
      if (office) {
        k.box(4.63, 1.81, -2.68, 2.44, 1.76, 0.16, wood)
        k.plane(4.63, 1.82, -2.59, 2.23, 1.58, label('掲 示 板', cream, '#214e47'))
        for (const x of [3.63, 5.63]) k.box(x, 0.515, -2.68, 0.077, 1.04, 0.112, wood)
        g.block(4.63, -92.68, 2.48, 0.19, 2.6)
      }
    } else {
      // Keep the staff aisle private, even for a click on the floor beyond a stool.
      g.block(0, -94.25, 13, 3.5, 0.12)
      const gate = (13 - tx) / 2
      for (const s of [-1, 1]) {
        const x = s * (tx + gate) / 2
        k.box(x, 0.51, -2.45, gate, 0.82, 0.12, trim)
        k.box(x, 0.94, -2.45, gate, 0.09, 0.18, wood)
        g.block(x, -92.45, gate, 0.18, 0.99)
      }
      for (const x of [-2.8, -1.67, 0.09, 1.37, 2.66]) {
        k.cyl(x, 1.156, -1.78, 0.245, 0.04, cream, 18)
        k.cyl(x, 1.292, -1.78, 0.136, 0.241, cream, 14, 0.147)
        k.cyl(x, 1.419, -1.78, 0.126, 0.009, wood, 14)
        const z = -0.7
        g.round(x, z - 90, 0.33, 0.83)
        k.cyl(x, 0.39, z, 0.086, 0.71, brass)
        k.cyl(x, 0.073, z, 0.304, 0.11, iron)
        k.cyl(x, 0.76, z, 0.323, 0.141, trim)
        g.seat({ x, z: z - 90, dir: Math.PI, kind: '丸椅子', height: 0.83, forward: -0.79 })
      }
    }
    for (const s of [-1, 1]) {
      const x = s * 3.64

      g.block(x, -87.67, 2.1, 0.88, 0.76)
      k.box(x, 0.723, 2.33, 2.11, 0.11, 0.91, wood)
      for (const i of [-1, 1]) k.box(x + 0.83 * i, 0.36, 2.33, 0.12, 0.72, 0.62, iron)
      if (food) pot(k, x, 0.782, 2.34, 0.47)
      else if (studio) {
        k.cyl(x, 0.808, 2.33, 0.39, 0.05, '#19202e', 28)
        k.cyl(x, 0.84, 2.33, 0.13, 0.02, '#fea964', 18)
      } else k.box(x, 0.806, 2.31, 0.7, 0.056, 0.47, cream, 0.13)
    }
  })
  for (let x of [-3.64, 3.64])
    for (const side of [-1, 1]) {
      const dir = side > 0 ? Math.PI : 0
      const z = -87.67 + side * 1.32
      if (food || studio) booth(k, g, x, z, dir, pub)
      else chair(k, g, x, z, dir, trim)
    }
  k.finish()
  const light = new T.PointLight(pub ? 0xff8a62 : 0xffd4ab, 22, 13, 1.8)
  light.position.set(0, 3.4, -90)
  group.add(light)
  // Staff stand on the platform drawn behind the counter.
  return { group, ground: g, host: { x: 0.69, z: -93.29 }, floor, kit: k, screen, animate:(...args)=>updates.forEach(f=>f(...args)) }
}

// Two cushions, piping, a recessed wooden plinth and a high upholstered back.
function booth(k, g, x, z, dir, pub) {
  const cover = pub ? '#9f4150' : '#27786f',
    cushion = pub ? '#cf5f64' : '#48a393'
  g.block(x, z, 2.56, 0.88, 1.12)
  g.seat({ x, z, dir, kind: 'ソファ', height: 0.54, capacity: 2, forward: 0, side: 1.73 })
  k.group(x, 0, z, dir, () => {
    k.shade(0, 0, 0, 3.72, 1.72)
    k.box(0, 0.17, 0, 2.41, 0.32, 0.75, wood)
    k.box(0, 0.34, 0, 2.56, 0.16, 0.86, cover)
    k.box(0, 0.388, 0.438, 2.53, 0.024, 0.022, brass)
    k.box(0, 0.64, -0.35, 2.56, 0.92, 0.18, cover)
    for (const i of [-1, 1]) {
      k.box(i * 0.56, 0.45, 0.075, 1.104, 0.18, 0.68, cushion)
      k.box(i * 0.56, 0.808, -0.242, 1.107, 0.59, 0.19, cushion, 0, -0.12)
      k.box(i * 0.56, 1.1, -0.28, 1.08, 0.018, 0.14, cream)
      for (const t of [-0.24, 0.24]) k.cyl(i * 0.56 + t, 0.86, -0.141, 0.027, 0.024, brass, 8, 0.027, half)
      k.box(i * 1.2, 0.54, 0, 0.16, 0.39, 0.86, cover)
      k.box(i * 1.2, 0.746, 0, 0.17, 0.042, 0.87, wood)
    }
  })
}
function chair(k, g, x, z, dir, trim) {
  g.block(x, z, 0.83, 0.8, 1.13)
  g.seat({ x, z, dir, kind: '椅子', height: 0.52, forward: 0, side: -Math.sign(x) * Math.cos(dir) * 0.9 })
  k.group(x, 0, z, dir, () => {
    k.shade(0, 0, 0, 1.6, 1.28)
    for (const i of [-1, 1]) {
      k.box(i * 0.34, 0.23, 0.29, 0.074, 0.46, 0.074, wood)
      k.box(i * 0.34, 0.55, -0.32, 0.074, 1.1, 0.074, wood)
    }
    k.box(0, 0.414, 0, 0.83, 0.092, 0.79, wood)
    k.box(0, 0.48, 0.024, 0.79, 0.08, 0.69, trim)
    k.box(0, 0.94, -0.32, 0.81, 0.36, 0.084, wood)
    k.box(0, 0.94, -0.27, 0.665, 0.26, 0.04, trim)
  })
}
