import { plaque } from './shop-signs.js'
import { T, half, rand, label, TAU, canvas, flat } from './art.js'
import { wood, brass, iron, cream, tile, stone, pot, lantern } from './props.js'
import { table } from './board-view.js'
const beam = '#633e38'
function roof(k, w, y, z, d, slope) {
  for (const face of [-1, 1]) {
    const angle = face * slope
    k.box(0, y, z + face * d * 0.25, w + 0.6, 0.155, d * 0.5 + 0.24, tile, 0, angle)
    k.box(0, y - 0.08, z + face * d * 0.25, w + 0.5, 0.125, d * 0.5 + 0.15, wood, 0, angle)
    for (let i = -w / 2 - 0.22; i < w / 2 + 0.26; i += 0.25)
      k.box(i, y + 0.085, z + face * d * 0.25, 0.064, 0.069, d * 0.5 + 0.25, '#59637b', 0, angle)
  }
  k.box(0, y + d * 0.25 * Math.sin(slope) + 0.13, z, w + 0.88, 0.18, 0.18, '#384560')
}
// Layered shop windows with stock, curtains and glass highlights.
const glazing = new Map()
export function windowLights(strength) {
  for (const material of glazing.values()) {
    material.color.setRGB(0.52 + strength * 0.48, 0.77 + strength * 0.23, 1)
  }
}
function shopGlass(shade, kind) {
  const id = shade + kind
  if (glazing.has(id)) return glazing.get(id)
  const tex = canvas(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#da7443')
    g.addColorStop(0.25, '#fff2b8')
    g.addColorStop(0.66, shade.slice(1))
    g.addColorStop(1, '#91404a')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#7a304334'
    c.fillRect(0, 0, w, 13)
    if(!kind)for(let i=0;i<9;i++)c.fillRect(i*30,0,15,68)
    c.fillStyle = '#fffbeb26'
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.moveTo(64 * i, 0)
      c.lineTo(64 * i + 22, 0)
      c.lineTo(64 * i - 71, h)
      c.lineTo(64 * i - 93, h)
      c.fill()
    }
  })
  const mat = flat(0xffffff, { map: tex })
  glazing.set(id, mat)
  return mat
}
function windowBay(k, x, y, z, w, h, shade, bars = 3, shop) {
  k.box(x, y, z, w + 0.13, h + 0.14, 0.075, beam)
  if (shade.startsWith('!')) k.plane(x, y, z + 0.072, w, h, shopGlass(shade, y < 2))
  else k.box(x, y, z + 0.05, w, h, 0.05, shade)
  if(shop){
    const seed=Array.from(shop).reduce((n,s)=>n+s.codePointAt(0),x>0?2:0)
    const type=/花|緑|茶/.test(shop)?0:/天文|書|レコード/.test(shop)?1:/ラムネ|ソーダ|ミズ/.test(shop)?2:seed%4
    const shelf=y-h*.24
    k.box(x,shelf,z+.135,w,.063,.133,wood)
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*w*.195,b=shelf+.035,t=.19+.056*((j+seed)%4)
      if(type===0){
        k.cyl(u,b+.077,z+.139,.077,.155,'#ad5a31',7,.11)
        k.ball(u,b+.16+t*.28,z+.138,.13,.13,.096,'#467a41')
        k.ball(u,b+.23+t*.28,z+.219,.066,.062,.042,j%2?'#ffca64':'#ee697f')
      }else if(type===1){
        k.box(u,b+t/2,z+.125,w*.16,t,.095,['#795544','#6a4662','#ac5b36','#325861'][j])
        k.box(u,b+t*.6,z+.178,w*.09,.065,.018,cream)
      }else if(type===2){
        k.cyl(u,b+t/2,z+.127,.072,t,j%2?'#2a7477':'#b76938',7)
        k.cyl(u,b+t+.044,z+.127,.036,.089,beam,7)
        k.cyl(u,b+t*.52,z+.127,.074,.071,cream,7)
      }else k.cyl(u,b+.085,z+.144,.076,.17,j%2?cream:'#385689',8,.162)
    }
    const u=x+(seed%3-1)*.17*w
    k.box(u,y+.82,z+.127,.022,.32,.026,beam)
    k.cyl(u,y+.624,z+.139,.17,.135,['#205659','#973f2b','#353f59'][seed%3],8,.056)
    k.ball(u,y+.54,z+.139,.096,.077,.085,'!#fff6cc')
    for(const s of [-1,1])k.box(x+s*w*.44,y+.35,z+.156,.11*w,.94,.042,type%2?cream:'#704a45')
    z+=.192
  }
  for (let i = 1; i < bars; i++) k.box(x - w / 2 + (w * i) / bars, y, z + 0.081, 0.046, h, 0.05, beam)
  k.box(x, y + h * 0.19, z + 0.085, w, 0.05, 0.06, beam)
  k.box(x, y - h * 0.5 - 0.035, z + 0.12, w + 0.21, 0.106, 0.25, wood)
}
export function house(k, g, x, z, w, yaw, name, color, style = 0, floors = 2) {
  const d = 5.8,
    h = 3.7 + (floors - 1) * 2.63,
    swap = Math.abs(Math.sin(yaw)) > 0.8
  const door = {
    x: x + Math.sin(yaw) * 4.05,
    z: z + Math.cos(yaw) * 4.05,
    name: name.replaceAll(' ', ''),
    yaw,
  }
  g.doors.push(door)
  g.block(x, z, swap ? d : w, swap ? w : d, h + 0.6, 0)
  k.group(x, 0, z, yaw, () => {
    const f = d * 0.5
    function overhead(u, y, v, width, height, depth) {
      const at = new T.Vector3(u, y, v).applyMatrix4(k.frame)
      g.overhead(at.x, at.z, swap ? depth : width, swap ? width : depth, height, y)
    }
    overhead(0, h - 0.28, 0, w + 0.8, 1.38, d + 1.18)
    overhead(0, style === 0 ? 2.88 : 2.49, f + 0.62, w + 0.28, 0.85, 1.32)
    if (style === 0) overhead(0, 2, f + 0.55, 1.85, 0.7, 0.1)
    k.box(0, h / 2, 0, w, h, d, style === 1 ? '#e9c891' : style === 2 ? '#9b5a49' : '#ded2b8')
    k.box(0, 0.29, 0, w + 0.1, 0.58, d + 0.09, stone)
    k.shade(0, 0.01, f + 0.16, w * 1.45, 2.65)
    k.box(0, 0.14, f + 0.18, w - 0.13, 0.26, 0.46, '#908583')
    for (let i of [-1, 1]) {
      k.box(i * (w * 0.5 - 0.09), h / 2, f + 0.063, 0.18, h, 0.22, beam)
      k.cyl(i * (w * 0.5 - 0.37), h / 2, f + 0.12, 0.063, h, '#434459', 8)
    }
    for (let n = 1; n < floors; n++) {
      const y = 2.63 * n + 2.22
      k.box(0, y - 1.31, 0, w + 0.12, 0.155, d + 0.19, beam)
      const cols = w > 7 ? 3 : 2
      for (let j = 0; j < cols; j++) {
        const at = w * ((j + 0.5) / cols - 0.5)
        windowBay(k, at, y, f + 0.041, w / cols - 0.87, 1.42, rand() > 0.28 ? '!#ffbf68' : '#46617a', 4)
      }
      if (style === 1 || n === 2) {
        k.box(0, y - 0.94, f + 0.38, w - 0.64, 0.13, 0.89, beam)
        k.box(0, y - 0.12, f + 0.76, w - 0.6, 0.095, 0.12, iron)
        for (let i = -w / 2 + 0.37; i < w / 2 - 0.24; i += 0.24)
          k.box(i, y - 0.55, f + 0.76, 0.057, 0.85, 0.056, iron)
        for (let i = -1; i <= 1; i++) pot(k, 0.28 * w * i, y - 0.88, f + 0.5, 0.71)
      }
      for (const s of [-1, 1])
        k.group((s * w) / 2, 0, 0, s * half, () => windowBay(k, 0, y, 0.05, 2.5, 1.24, '#62718a', 4))
    }
    if (style === 0) {
      roof(k, w, h + 0.35, 0, d + 0.82, 0.29)
    } else {
      k.box(0, h + 0.1, 0, w + 0.28, 0.27, d + 0.3, iron)
      k.box(0, h + 0.31, 0, w + 0.1, 0.23, d + 0.13, '#af8466')
      if (name !== '宵待' && name !== 'ラヂヲ局') {
        k.box(-1, h + 0.87, 0, 1.9, 0.94, 2, '#606775')
        k.cyl(w * 0.32, h + 1.38, 0, 0.036, 2.66, iron, 7)
        for (let j = 0; j < 4; j++) k.box(w * 0.32, h + 2.2 + j * 0.14, 0, 0.92, 0.022, 0.027, iron)
      }
    }
    k.box(0, 1.59, f + 0.031, w - 0.32, 2.82, 0.17, beam)
    for (let i of [-1, 1]) {
      const side = (w - 2.52) / 2
      windowBay(
        k,
        i * (side * 0.5 + 0.94),
        1.55,
        f + 0.134,
        side - 0.13,
        1.95,
        style === 2 ? '!#ff9c55' : '!#ffcf79',
        style === 0 ? 6 : 3,
        name,
      )
      for (let j = 0; j < 4; j++)
        k.box(i * (side * 0.5 + 0.94), 0.28 + 0.117 * j, f + 0.184, side, 0.084, 0.15, wood)
    }
    for (let s of [-1, 1]) {
      windowBay(k, 0.396 * s, 1.53, f + 0.173, 0.733, 2.36, style === 0 ? '!#f7a649' : '#384854', 2)
      k.box(0.128 * s, 1.12, f + 0.277, 0.052, 0.31, 0.07, brass)
    }
    k.plane(-0.399, 1.77, f + 0.288, 0.58, 0.243, label('OPEN', '#fff3bb', '#285155'))
    if (style === 0) {
      k.box(0, 3.14, f + 0.584, w + 0.34, 0.15, 1.31, tile, 0, 0.22)
      for (let xx = -w / 2; xx < w / 2 + 0.24; xx += 0.22)
        k.box(xx, 3.215, f + 0.584, 0.068, 0.08, 1.32, '#54657c', 0, 0.22)
      for (let i = -2; i <= 2; i++) {
        k.box(i * 0.366, 2.34, f + 0.54, 0.348, 0.59, 0.042, color)
        k.box(i * 0.366, 2.121, f + 0.57, 0.324, 0.032, 0.016, cream)
      }
    } else {
      const count = style === 1 ? 15 : 1
      for (let i = 0; i < count; i++) {
        const fill = i % 2 ? '#fff0c8' : color,
          xx = ((i + 0.5) / count - 0.5) * w
        k.box(xx, 2.98, f + 0.587, w / count + 0.008, 0.079, 1.34, fill, 0, 0.34)
        k.box(xx, 2.63, f + 1.208, w / count + 0.007, 0.26, 0.074, fill)
      }
    }
    // Put the lettering above the leading edge so the awning cannot mask it.
    const width = Math.min(w - 1.7, Math.max(3.02, Array.from(name).length * 0.81))
    const front = f + 1.08
    for (const s of [-1, 1]) k.box(s * width * 0.38, 3.66, f + 0.53, 0.1, 0.16, 1.05, iron)
    k.box(0, 3.66, front, width + 0.21, 1.02, 0.25, wood)
    overhead(0, 3.15, f + 0.61, width + 0.21, 1.02, 1.23)
    k.plane(
      0,
      3.66,
      front + 0.133,
      width,
      0.88,
      plaque(name,()=>label(name, style === 0 ? '#28202a' : '#fff9da', style === 0 ? '#ffd98b' : color, 94)),
    )
    k.glow(0,3.78,front+.18,width*1.12,0xffb669,.22)
    for (let sign of [-1, 1]) {
      // Two adjacent windows share a recessed vending machine between them.
      const besideMachine = (name === '喫茶☆銀河' && sign === 1) || (name === '宵待' && sign === -1)
      const edge = sign * (w / 2 - (besideMachine ? 1.22 : 0.68))
      if (yaw === Math.PI) {
        // Along the narrow south alley, hang just one lantern per shop.
        // The smaller planter sits on the doorstep, outside the walking lane.
        if (sign === 1) {
          lantern(k, edge, 2.26, f + .39, .82, style !== 1)
          overhead(edge, 1.98, f + .39, .41, .65, .41)
          pot(k, edge, .27, f + .26, .62, g)
        }
      } else {
        lantern(k, edge, 2.1, f + 0.66, 1, style !== 1)
        overhead(edge, 1.75, f + 0.66, 0.51, 0.75, 0.51)
        pot(k, edge, 0.012, f + 0.64, 0.86, g)
      }
    }
    k.light(0, 0, f + 0.4, w * 1.73, 6.4, 0xff9135, 0.62)
    k.glow(0, 1.55, f + 0.41, 4.12, 0xffb456, 0.31)
    if (style !== 0) {
      const p = w / 2 - 0.51
      overhead(p, 3.56, f + 0.97, 0.32, 2.77, 0.94)
      k.box(p, 4.94, f + 0.97, 0.29, 2.75, 0.91, iron)
      k.box(p, 4.94, f + 0.97, 0.311, 2.54, 0.819, color)
      const short = name.replaceAll(' ', '').slice(0, 3)
      for (let j = 0; j < 3; j++)
        for (const s of [-1, 1])
          k.plane(
            p + s * 0.165,
            5.67 - j * 0.73,
            f + 0.97,
            0.657,
            0.704,
            label(short[j] ?? '✦', '#fff6c6', color),
            s * half,
          )
      for (const y of [3.94, 5.98]) k.box(p, y, f + 0.58, 0.15, 0.114, 1, iron)
    }
  })
}
export function office(k, g) {
  house(k, g, -8.63, 5.3, 7.8, half, '開 発 局', '#315375', 0, 1)
  g.block(-4.64, 7.82, 0.57, 2.65, 1.63, 0)
  k.group(-4.73, 0, 7.82, half, () => {
    k.box(0, 0.8, 0, 2.65, 1.62, 0.4, '#cfbf9f')
    k.box(0, 1.69, 0, 2.78, 0.16, 0.59, tile)
    for (let i = 0; i < 6; i++) k.box(0, 0.14 + i * 0.265, 0, 2.72, 0.015, 0.407, '#967c60')
    k.box(0, 1.15, 0.221, 1.66, 0.62, 0.044, wood)
    k.plane(0, 1.15, 0.25, 1.58, 0.54, label('開発局', '#202433', '#f5d699'))
  })
  g.block(-3.95, 3.7, 0.44, 0.44, 1.2)
  k.box(-3.95, 0.58, 3.7, 0.39, 1.15, 0.42, '#ea5034')
  k.box(-3.95, 1.15, 3.7, 0.44, 0.17, 0.45, '#fbdda0')
  for (let i = 0; i < 8; i++)
    k.box(-3.85 + 0.27 * i, 1.04, 3.7, 0.27, 0.117, 0.13, i % 2 ? '#fff5c8' : '#dc302b')
  g.block(-2.91, 3.7, 2.32, 0.16, 1.05)
  for (let i of [-1, 1]) {
    k.cyl(-4.15, 0.325, 7.78 + i * 0.344, 0.288, 0.65, '#4a726e', 12, 0.326)
    k.cyl(-4.15, 0.69, 7.78 + i * 0.344, 0.34, 0.1, '#294a56')
  }
  // Traditional street post box.
  g.block(-4.05, 9.35, 0.72, 0.72, 1.55)
  k.group(-4.05, 0, 9.35, 0.58, () => {
    k.cyl(0, 0.23, 0, 0.18, 0.46, iron)
    k.cyl(0, 0.958, 0, 0.37, 1.17, '#d83c31', 24)
    k.cyl(0, 1.599, 0, 0.424, 0.14, '#d5422e', 24, 0.36)
    k.box(0, 1.276, 0.368, 0.42, 0.091, 0.057, iron)
    k.plane(0, 0.9, 0.382, 0.43, 0.43, label('〒', '#fff4e1', '#cd3026'))
    k.shade(0, 0, 0, 1.72)
  })
  // Leave room for the Blender board within the original collision height.
  k.group(table.x, 0, table.z, 0, () => {
    k.shade(0,.012,0,2.68,2.54)
    for(const s of [-1,1]){
      k.shade(0,.014,s*1.14,1.29,1.26)
      k.cyl(0,.051,s*1.14,.324,.084,beam,12)
      k.box(0,.18,s*.5,1.08,.08,.092,beam)
      k.box(s*.5,.439,0,.085,.111,1.074,beam)
    }
    k.box(0, table.top - .064, 0, 1.32, .128, 1.3, '#a65d39')
    for (let i of [-1, 1]) for (let j of [-1, 1]) k.box(i * 0.5, 0.28, j * 0.5, 0.117, 0.56, 0.117, wood)
    for (let i of [-1, 1]) {
      k.cyl(0, 0.24, i * 1.14, 0.27, 0.46, wood)
      k.cyl(0, 0.489, i * 1.14, 0.32, 0.082, brass)
    }
  })
  g.block(table.x, table.z, 1.36, 1.34, 0.7)
  for (const z of [table.z - 1.14, table.z + 1.14]) {
    g.block(table.x, z, 0.52, 0.52, 0.5)
    g.seat({
      x: table.x,
      z,
      dir: z < table.z ? 0 : Math.PI,
      kind: '対局席',
      height: 0.53,
      forward: 0,
      side: z < table.z ? -0.72 : 0.72,
    })
  }
}
