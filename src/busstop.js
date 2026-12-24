// The bus stop between the school gate and the eastern shops, after the original plan:
// benches at the back, tactile paving in the middle, sign and bollards at the kerb.
// Models come from tools/blender/busstop.py.
import { T, canvas, flat, label } from './art.js'

export const stop = { x: .1, back: -58.36, kerb: -56.1, sign: { x: -1.72, z: -56.62 } }
const sans = '"Yu Gothic",Meiryo,sans-serif'

// Tactile tiles, 30 cm square: bars lead along the way, dots ask to stop.
function tactile(w, d, dots, across) {
  const map = canvas(128, 128, (c, s) => {
    c.fillStyle = '#f2bd2c'
    c.fillRect(0, 0, s, s)
    c.strokeStyle = '#d99f1a'
    c.lineWidth = 3
    c.strokeRect(0, 0, s, s)
    for (const [color, o] of [['#c98f14', 3], ['#ffdc62', 0]]) {
      c.fillStyle = color
      if (dots) for (let i = 0; i < 25; i++) {
        c.beginPath()
        c.arc(14 + i % 5 * 25 + o, 14 + (i / 5 | 0) * 25 + o, 7.5, 0, 7)
        c.fill()
      }
      else for (let i = 0; i < 4; i++) across ? c.fillRect(18 + i * 26 + o, 10 + o, 13, 108) : c.fillRect(10 + o, 18 + i * 26 + o, 108, 13)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(Math.round(w / .3), Math.round(d / .3))
  return new T.MeshLambertMaterial({ map })
}
const face = () => flat(0xffffff, { map: canvas(256, 768, c => {
  c.fillStyle = '#eaf5fb'
  c.fillRect(0, 0, 256, 768)
  c.fillStyle = '#2f63c8'
  c.beginPath()
  c.arc(128, 136, 112, 0, 7)
  c.fill()
  // Front of a bus.
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.roundRect?.(68, 74, 120, 112, 16)
  c.fill()
  c.fillRect(80, 180, 22, 24)
  c.fillRect(154, 180, 22, 24)
  c.fillStyle = '#2f63c8'
  c.fillRect(80, 100, 96, 44)
  c.fillRect(98, 84, 60, 8)
  for (const x of [88, 168]) {
    c.beginPath()
    c.arc(x, 164, 8, 0, 7)
    c.fill()
  }
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 47px ' + sans
  c.fillText('ギコ学校前', 128, 292, 236)
  c.fillStyle = '#ffffff'
  c.fillRect(20, 336, 216, 400)
  c.fillStyle = '#2f63c8'
  c.fillRect(20, 336, 216, 56)
  c.fillStyle = '#ffffff'
  c.font = 'bold 34px ' + sans
  c.fillText('時刻表', 128, 365)
  for (let i = 0; i < 10; i++) {
    c.fillStyle = i % 2 ? '#e8effa' : '#ffffff'
    c.fillRect(20, 396 + i * 34, 216, 34)
    c.fillStyle = '#c8433a'
    c.font = 'bold 24px ' + sans
    c.fillText(String(i + 7), 48, 414 + i * 34)
    c.fillStyle = '#2b3550'
    c.fillText(['05　25　45', '10　30　50'][i % 2], 152, 414 + i * 34)
  }
}), fog: false })

export function busStop(k, g) {
  const { x, back, kerb, sign } = stop
  const put = (name, u, y, v, yaw = 0) => {
    const parts = typeof embeddedCampus === 'undefined' ? null : embeddedCampus['stop-' + name]
    if (parts) k.group(u, y, v, yaw, () => k.model(parts))
  }
  // Grey slabs, the guiding line, its branch to the boarding place, and the kerb line.
  const slabs = canvas(256, 256, (c, s) => {
    c.fillStyle = '#c9cac8'
    c.fillRect(0, 0, s, s)
    for (let i = 0; i < 700; i++) {
      c.fillStyle = i % 2 ? '#ffffff20' : '#6c6f7020'
      c.fillRect(i * 53.7 % s, i * i * .71 % s, 2, 2)
    }
    c.strokeStyle = '#e4e5e2'
    c.lineWidth = 3
    for (const a of [0, s / 2]) for (const b of [0, s / 2]) c.strokeRect(a, b, s / 2, s / 2)
  })
  slabs.wrapS = slabs.wrapT = T.RepeatWrapping
  slabs.repeat.set(3.6, 1.55)
  k.ground(.55, .024, (kerb - .16 + back - .2) / 2, 6.4, kerb - .16 - back + .2, new T.MeshLambertMaterial({ map: slabs }))
  const tile = (u, v, w, d, dots, across) => k.ground(u, .034, v, w, d, tactile(w, d, dots, across))
  tile(-1.55, -57.35, 2.1, .3)
  tile(-.2, -57.35, .6, .6, true)
  tile(1.55, -57.35, 2.7, .3)
  tile(3.2, -57.35, .6, .6, true)
  tile(-.2, -56.93, .3, .3, false, true)
  tile(-.2, -56.55, 2.4, .6, true)
  k.ground(.2, .032, kerb + .42, 6.4, .14, flat('#fbfbf6'))
  k.ground(-1.35, .031, -54.55, 3.2, 1.7, flat(0xffffff, { transparent: true, depthWrite: false, map: canvas(512, 272, c => {
    c.strokeStyle = '#ffd23a'
    c.lineWidth = 16
    c.setLineDash?.([44, 24])
    c.strokeRect(14, 14, 484, 244)
    c.fillStyle = '#ffd23a'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 130px ' + sans
    c.fillText('バス', 256, 138)
  }) }))
  put('shelter', x, .02, back)
  for (const s of [-2.3, 0, 2.3]) g.round(x + s, back, .1, 2.4, 0)
  g.block(x, back - .02, 4.6, .1, 2.1)
  g.overhead(x, back + .58, 5.3, 1.8, .3, 2.4)
  k.shade(x, .015, back + .5, 5.6, 2.3)
  k.plane(x, 1.93, back + .1, 1.7, .26, label('ギコ学校前', '#ffffff', '#2f63c8', 91))
  k.box(x, 1.93, back + .06, 1.78, .33, .06, '#f2f3f1')
  k.box(x, 2.38, back + .42, 3.6, .05, .1, '!#fff7dc')
  k.glow(x, 2.25, back + .8, 3.2, 0xfff0c4, .34)
  k.light(x, .03, back + .9, 6, 3.2, 0xffe6b0, .5)
  for (const s of [-1, 1]) {
    const u = x + s * 1.13, v = back + .36
    put('bench', u, .02, v)
    g.block(u, v, 1.86, .4, .42)
    for (const t of [-.48, .48]) g.seat({ x: u + t, z: v, dir: 0, kind: 'ベンチ', height: .46, forward: .72 })
  }
  put('sign', sign.x, .02, sign.z, .32)
  k.shade(sign.x, .015, sign.z, 1)
  g.round(sign.x, sign.z, .27, 1.3)
  k.group(sign.x, .02, sign.z, .32, () => {
    for (const s of [0, Math.PI]) k.plane(0, 1.31, s ? -.068 : .068, .45, 1.32, face(), s)
    k.glow(0, 1.5, .1, 1.7, 0xcfe8ff, .24)
  })
  put('bin', 3.0, .02, back + .16)
  k.shade(3.0, .015, back + .16, .95)
  g.round(3.0, back + .16, .29, .75)
  for (const u of [-2.75, 1.5, 3.45]) {
    put('bollard', u, .02, kerb - .2)
    k.shade(u, .015, kerb - .2, .5)
    g.round(u, kerb - .2, .14, .68)
  }
}

// Lines leaving from here, as the arrows of the original room.
export function busLines({ panel, close, toast, go, places }) {
  const lines = [['1', 'ギコシーサイド', '海沿いのみち経由'], ['2', '競技場', '神社の森経由'], ['3', '噴水広場', '電車のりかえ']]
  const { x, z } = stop.sign
  return { x: x + .15, z: z - .72, yaw: Math.PI, radius: 1.35, name: 'バス停', label: 'バスの時刻表を見る', use() {
    const now = new Date(), wait = i => { const m = [20, 30, 20][i], at = [5, 10, 15][i]; return ((at - now.getMinutes()) % m + m) % m || m }
    panel('ギコ学校前　バスのりば', '<p>のりたいバスをえらんでください。</p>')
    const box = document.getElementById('contents')
    for (const [i, [number, name, via]] of lines.entries()) {
      const place = places.find(p => p.name === name)
      if (!place) continue
      const b = document.createElement('button'), s = document.createElement('small')
      b.className = 'streetChoice'
      b.textContent = number + '番　' + name + ' 行き'
      s.textContent = via + '・あと' + wait(i) + '分'
      b.append(s)
      b.onclick = () => {
        close()
        go(place)
        toast('バスで ' + name + ' に着きました')
      }
      box.append(b)
    }
  } }
}
