// Chips and cloth for the card and roulette tables. A stack shows its worth on its top chip.
import { T, canvas } from './art.js'

export const chipColors = { 1: ['#f1ebdf', '#7a5a3a'], 5: ['#b3131f', '#fff2dc'], 10: ['#2456b8', '#eaf2ff'], 50: ['#1c7a48', '#eafff0'], 100: ['#1a181d', '#f3cf7a'], 500: ['#6d2c91', '#ffe39a'] }
export const chipSize = { r: .036, h: .0085 }

export function felt(w, d, px, draw, color) {
  const m = px, map = canvas(Math.round(w * m), Math.round(d * m), (c, a, b) => {
    c.fillStyle = color
    c.fillRect(0, 0, a, b)
    // The nap of the cloth, lit from the middle.
    const g = c.createRadialGradient(a / 2, b / 2, b * .1, a / 2, b / 2, a * .62)
    g.addColorStop(0, '#ffffff1c')
    g.addColorStop(1, '#00000038')
    c.fillStyle = g
    c.fillRect(0, 0, a, b)
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = i % 2 ? '#ffffff0b' : '#0000000d'
      c.fillRect(i * 53.713 % a, i * i * .3171 % b, 2, 1)
    }
    draw(c, m)
  })
  map.anisotropy = 8
  return map
}

export function drawChip(c, x, y, r, value, text) {
  const [body, mark] = chipColors[value]
  const disc = (q, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill() }
  disc(r, body)
  c.strokeStyle = mark
  c.lineWidth = r * .2
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x, y, r * .89, i * Math.PI / 3 - .16, i * Math.PI / 3 + .16); c.stroke() }
  c.lineWidth = r * .035
  c.beginPath(); c.arc(x, y, r * .74, 0, 7); c.stroke()
  disc(r * .70, mark)
  c.fillStyle = body
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `800 ${r * (String(text).length > 3 ? .52 : String(text).length > 2 ? .64 : .82)}px "Yu Gothic",Meiryo,sans-serif`
  c.fillText(text, x, y + r * .05, r * 1.3)
}
const faces = new Map()
function face(value, amount) {
  const key = value + ':' + amount
  if (!faces.has(key)) {
    if (faces.size > 90) { for (const m of faces.values()) { m.map.dispose(); m.dispose() } faces.clear() }
    faces.set(key, new T.MeshBasicMaterial({ map: canvas(128, 128, c => drawChip(c, 64, 64, 63, value, amount)), transparent: true, fog: false }))
  }
  return faces.get(key)
}
let edges
const edge = () => edges ??= canvas(192, 16, c => {
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, 192, 16)
  c.fillStyle = '#9a9a9a'
  for (let i = 0; i < 6; i++) c.fillRect(i * 32 + 10, 0, 12, 16)
  c.fillStyle = '#00000055'
  c.fillRect(0, 0, 192, 2)
})
const values = [500, 100, 50, 10, 5, 1]
// Which chips make up an amount: the great ones lie at the bottom.
export function chipsFor(amount, most = 9) {
  const list = []
  for (const v of values) while (amount >= v && list.length < most) { list.push(v); amount -= v }
  return list
}
const body = new T.CylinderGeometry(chipSize.r, chipSize.r, chipSize.h, 26, 1, true), lid = new T.CircleGeometry(chipSize.r, 26).rotateX(-Math.PI / 2)

export class ChipPile {
  group = new T.Group()
  constructor(y, limit = 420) {
    this.group.position.y = y
    this.sides = new T.InstancedMesh(body, new T.MeshBasicMaterial({ map: edge(), fog: false }), limit)
    this.sides.count = 0
    this.sides.frustumCulled = false
    this.limit = limit
    this.tops = []
    this.group.add(this.sides)
  }
  // stacks: [{x, z, amount, y?}]
  show(stacks) {
    const m = new T.Matrix4(), color = new T.Color()
    let n = 0
    this.tops.forEach(t => { t.visible = false })
    stacks.forEach(({ x, z, amount, y = 0, scale = 1 }, i) => {
      const list = chipsFor(amount)
      list.forEach((v, j) => {
        if (n >= this.limit) return
        this.sides.setMatrixAt(n, m.makeScale(scale, 1, scale).setPosition(x + Math.sin(j * 9 + i) * .0013, y + (j + .5) * chipSize.h, z + Math.cos(j * 7 + i) * .0013))
        this.sides.setColorAt(n++, color.set(chipColors[v][0]))
      })
      let cap = this.tops[i]
      if (!cap) this.group.add(cap = this.tops[i] = new T.Mesh(lid))
      cap.material = face(list.at(-1) ?? 1, amount)
      cap.position.set(x, y + list.length * chipSize.h + .0006, z)
      cap.rotation.y = this.facing ?? 0
      cap.scale.setScalar(scale)
      cap.visible = amount > 0
    })
    this.sides.count = n
    this.sides.instanceMatrix.needsUpdate = true
    if (this.sides.instanceColor) this.sides.instanceColor.needsUpdate = true
  }
  dispose() {
    this.sides.dispose()
  }
}
