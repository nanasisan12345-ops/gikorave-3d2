// The hackers' den: the floor plan of the original room after dark, with green and violet light,
// cables and servers. Models: tools/blender/{hacker,hackerden}.py. What one can do in here is in
// hideout.js; this file only builds the room and moves its parts.
import { T, half, flat, canvas, lampTex } from './art.js'
import { place, library, beyond, wallRun, pierced, ceiling, solid, framed, sheet } from './origin-parts.js'
import { enclosure } from './furnish.js'
import { shape } from './lively.js'
import { stationGate } from './station-steps.js'
import { wallOf } from './cctv.js'
import { idle } from './retro-game.js'

const mono = 'Consolas,"BIZ UDGothic",Meiryo,monospace', green = '#49f08a', violet = '#a765ff'
export const caseAt = 1.0 - .25, slide = 1.46
// The one book, in the coordinates of the room: where a finger has to land.
export const tomeAt = { x: caseAt + .54, y: 1.08, z: -96.8 + .34 }
const speckled = (color, dots, light, size = 256) => canvas(size, size, (c, s) => {
  c.fillStyle = color; c.fillRect(0, 0, s, s)
  for (let i = 0; i < dots; i++) { c.fillStyle = i % 2 ? light : '#00000030'; c.fillRect(i * 53.7 % s, i * i * .71 % s, 2, 2) }
})
const dusk = (base, w = 512, h = 256) => flat(0xffffff, { map: canvas(w, h, (c, a, b) => {
  c.fillStyle = base; c.fillRect(0, 0, a, b)
  // Light from the strips under the ceiling, darkness towards the floor.
  const g = c.createLinearGradient(0, 0, 0, b)
  for (const [y, k] of [[0, '#8b6ad03c'], [.5, '#7a5fc028'], [.62, '#3a2f6010'], [1, '#05040c70']]) g.addColorStop(y, k)
  c.fillStyle = g; c.fillRect(0, 0, a, b)
  for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? '#c9b8ff08' : '#0000001a'; c.fillRect(i * 37.13 % a, (i * 61.7 + i * i * .013) % b, 3, 1) }
}) })
const carpet = (w, d) => {
  const map = speckled('#3d3a52', 1500, '#8d86c01c')
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / 2.6, d / 2.6)
  return new T.MeshLambertMaterial({ map })
}
// A screen that is painted now and then.
function screen(w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.generateMipmaps = false
  map.minFilter = T.LinearFilter
  return { c, g: c.getContext('2d'), map, material: new T.MeshBasicMaterial({ map, fog: false }) }
}
const moving = (k, root, name, x, y, z, yaw = 0, tint) => {
  const parts = library?.['hacker-' + name] ?? [], m = new T.Mesh(shape('hacker-' + name, tint ? parts.map(p => typeof p.color === 'number' && p.color >> 16 > 250 && (p.color >> 8 & 255) < 6 ? { ...p, color: tint } : p) : parts), [k.solid, k.unlit])
  m.position.set(x, y, z)
  m.rotation.y = yaw
  root.add(m)
  return m
}
// These parts have two materials each, which the room itself does not know how to put away.
const clear = root => { root.removeFromParent(); root.traverse(o => { if (o.isSprite) o.material.dispose(); else o.geometry?.dispose() }) }
const strips = (k, list) => { for (const [x, y, z, w, h, d, c] of list) k.box(x, y, z, w, h, d, '!' + c) }

function den(p, updates) {
  const { k, g, X, Z, box } = p, h = 3.4, long = 2 * Z + beyond, post = '#3c2426', root = new T.Group()
  root.position.z = -90
  k.root.add(root)
  enclosure(k, X, Z)
  k.ground(0, -.006, Z + beyond / 2, 2 * X, beyond + .1, carpet(2 * X, beyond))
  const wall = dusk('#4a4468')
  // The way behind the case is always there; as long as the case stands before it nobody sees it.
  const way = stationGate[15]
  pierced(k, wall, -X, X, -Z, [way.x, 0, way.w * 2, 2.05])
  place(k, 'hacker-stairdown', way.x, 0, -Z)
  // The near wall only shows from within, so that the camera can stand behind it. All that hangs
  // flat on it is one-sided like the wall; the cables are put away when the camera is out there.
  k.group(0, 0, 0, Math.PI, () => {
    wallRun(k, wall, -X, X, -Z)
    k.plane(0, .07, -Z + .02, 2 * X, .14, flat('#2b2740'))
    for (const s of [-1, 1]) k.plane(s * (X - .09), h / 2, -Z + .02, .18, h, flat(post))
    for (const [i, [a, b]] of [[-X, -1.45], [-1.45, 1.45], [1.45, X]].entries()) k.plane((a + b) / 2, h - .06, -Z + .03, b - a - .06, .055, flat(i % 2 ? violet : green, { fog: false }))
    const hang = (x, y, w, v, rim, draw) => { k.plane(x, y, -Z + .02, w + .1, v + .1, flat(rim)); k.plane(x, y, -Z + .03, w, v, sheet(w, v, draw, 160)) }
    // A banner with the mark of the den between two smaller sheets.
    hang(0, 1.82, 3.0, 1.75, '#1a1626', (r, t, c) => {
      r(0, 0, 3, 1.75, '#1d1830'); for (let i = 0; i < 30; i++) r(i * .1, 0, .006, 1.75, '#2b2446'); for (let i = 0; i < 18; i++) r(0, i * .1, 3, .006, '#2b2446')
      c.strokeStyle = green; c.lineWidth = .05; c.lineJoin = 'round'; c.beginPath()
      for (const [i, [x, y]] of [[.98, 1.12], [.93, .3], [1.24, .52], [1.76, .52], [2.07, .3], [2.02, 1.12], [1.5, 1.34]].entries()) i ? c.lineTo(x, y) : c.moveTo(x, y)
      c.closePath(); c.stroke()
      t('>', 1.27, .86, .34, green, { font: mono }); t('_', 1.73, .8, .34, violet, { font: mono })
      t('GIKO HACKERS', 1.5, 1.56, .2, '#cdbcff', { font: mono })
    })
    hang(-2.75, 1.85, .95, 1.3, '#3a2f2a', (r, t) => { r(0, 0, .95, 1.3, '#d9d2bd'); r(.07, .07, .81, .5, '#3a2f6a'); r(.2, .2, .55, .24, '#49c87a'); t('月夜の集会', .475, .74, .14, '#2b2740'); t('毎晩 ひまな人', .475, .95, .1, '#6a4a3a'); t('おやつ 持参', .475, 1.12, .1, '#6a4a3a') })
    hang(2.75, 1.85, .95, 1.3, '#23202e', (r, t) => { r(0, 0, .95, 1.3, '#101a24'); for (let i = 0; i < 9; i++) r(.1, .3 + i * .1, .15 + (i * 37 % 60) / 100, .035, i % 3 ? '#3f8f6a' : '#8a6ad0'); t('本日の作業', .475, .16, .12, '#ffd24a') })
  })
  k.glow(0, 1.85, Z - .5, 3.4, 0x8a6ad0, .12); k.light(0, .012, Z - 1.1, 5, 3, 0xa765ff, .3)
  const near = [moving(k, root, 'wires', 0, h - .2, Z, Math.PI), moving(k, root, 'wires', -2.9, h - .2, Z, Math.PI), moving(k, root, 'wires', 2.9, h - .2, Z, Math.PI), moving(k, root, 'coil', 1.9, 0, Z - .55, 2)]
  for (const [x, w] of [[(-X + way.x - way.w) / 2, way.x - way.w + X], [(X + way.x + way.w) / 2, X - way.x - way.w]]) { box(x, .07, -Z + .02, w, .14, .04, '#2b2740'); g.overhead(x, -90 - Z, w, .1, 6, 0) }
  for (const s of [-1, 1]) box(s * (X - .02), .07, beyond / 2, .04, .14, long, '#2b2740')
  for (const s of [-1, 1]) box(s * (X - .05), h / 2, -Z + .05, .18, h, .18, post)
  for (const [x, z] of [[X, 1.62], [X, 6.2], [-X, 6.4], [-X, -1.9]]) box(x - Math.sign(x) * .04, h / 2, z, .14, h, .2, post)

  // End wall: curtain and radio on the left, the case in the middle, the servers on the right.
  const stool = { kind: '丸椅子', height: .58 }
  const sit = (x, z, dir) => { k.shade(x, 0, z, .9, .9); place(k, 'hacker-stool', x, 0, z, dir); g.round(x, z - 90, .24, .5); g.seat({ x, z: z - 90, dir, forward: -.72, ...stool }) }
  place(k, 'hacker-curtain', -2.95, 2.18, -Z)
  place(k, 'hacker-radio', -2.95, 0, -Z); solid(p, -2.95, -Z + .5, 2.5, 1, 1.2); k.shade(-2.95, 0, -Z + .6, 3.1, 1.7); sit(-2.95, -5.15, Math.PI); k.glow(-2.8, 1.1, -Z + .8, 1.4, 0x49e08a, .26)
  place(k, 'hacker-server', 2.4, 0, -Z); solid(p, 2.4, -Z + .42, .98, .84, 1.35); k.shade(2.4, 0, -Z + .5, 1.6, 1.6); k.glow(2.4, 1.3, -Z + 1.0, 1.7, 0x5fd0ff, .16)
  framed(k, caseAt, 2.74, -Z, 2.1, .84, '#26262f', (r, t) => {
    r(0, 0, 2.1, .84, '#07130d'); t('GIKONET  BBS', 1.05, .17, .16, '#7af09a', { font: mono })
    for (const [i, s] of ['> 新着  774件', '> ログイン中  全員', '> ヤルキ  0%'].entries()) t(s, .16, .38 + i * .16, .12, '#49c87a', { font: mono, align: 'left' })
  })
  k.glow(caseAt, 2.7, -Z + .5, 2.2, 0x49f08a, .15)
  const shelf = moving(k, root, 'case', caseAt, 0, -Z), tome = moving(k, root, 'tome', .54, .815, .52)
  shelf.add(tome)
  const block = g.block(caseAt, -90 - Z + .32, 2, .64, 1.35, 0), tall = g.overhead(caseAt, -90 - Z + .04, 2, .1, 2.1, 0)

  // Right wall: rack, long bench, the big screen on its orange drawers, the old tube set, boxes.
  place(k, 'hacker-rack', X - .02, 0, -5.45, -half); solid(p, X - .5, -5.45, 1, 1.5, 1.3); sit(2.45, -5.0, half)
  place(k, 'hacker-bench', X - .02, 0, -1.15, -half); solid(p, X - .5, -1.35, 1, 5.5, 1.2); k.shade(X - .5, 0, -1.2, 1.7, 6.2); sit(2.45, -2.75, half)
  place(k, 'hacker-tv', X - .02, 0, 2.85, -half); solid(p, X - .4, 2.85, .82, 2, 1.3); place(k, 'hacker-tube', X - .02, 0, 4.85, -half); solid(p, X - .42, 4.85, .84, 1.2, 1.3); k.shade(X - .5, 0, 3.6, 1.6, 4.4)
  place(k, 'hacker-cartons', X - .04, 0, 6.35, -half); solid(p, X - .4, 6.35, .8, 1.6, 1.1); k.shade(X - .45, 0, 6.35, 1.4, 2.1)
  for (const [z, c, o] of [[-5.45, 0x9fc4e0, .2], [-2.8, 0x7ac85a, .3], [-1.55, 0xff8ac0, .26], [2.85, 0x7dffb4, .16], [4.85, 0xffd9a0, .2]]) k.glow(X - .75, 1.45, z, 2.1, c, o)
  k.group(0, 0, 0, -half, () => {
    wallRun(k, wall, -Z, Z + beyond, -X)
    framed(k, -.55, 2.55, -X, 1.1, .85, '#3a4a50', (r, t, c) => { r(0, 0, 1.1, .85, '#4f7480'); for (let i = 1; i < 4; i++) { r(i * .275, 0, .015, .85, '#2f4650'); r(0, i * .21, 1.1, .015, '#2f4650') } r(.1, .4, .34, .36, '#e9e2cc'); r(.72, .1, .3, .2, '#e0c04a'); t('回路図', .27, .58, .09, '#26262a') }, .05)
    framed(k, 2.85, 2.72, -X, 1.5, .58, '#1b1b22', (r, t) => { r(0, 0, 1.5, .58, '#101d26'); t('夜ふかし 可', .75, .29, .25, '#ffd24a') }, .05)
    place(k, 'hacker-board', 5.0, 2.36, -X)
    k.plane(5.0, 2.36, -X + .049, 1.96, 1.2, sheet(1.96, 1.2, (r, t, c) => {
      r(0, 0, 1.96, 1.2, '#cfcfde')
      const b = (x, y, w, s) => { c.strokeStyle = '#33333f'; c.lineWidth = .012; c.strokeRect(x - w / 2, y - .06, w, .12); t(s, x, y, .075, '#33333f') }, l = (a, b, d, e, q = '#33333f') => { c.strokeStyle = q; c.lineWidth = .012; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke() }
      b(.98, .14, .42, '街ぜんぶ'); b(.42, .4, .5, 'カメラ 10台'); b(1.52, .38, .46, 'BBS'); b(.98, .62, .44, 'ここ')
      l(.8, .2, .5, .34); l(1.16, .2, 1.44, .32); l(.98, .2, .98, .56); l(.66, .45, .8, .56); l(1.32, .44, 1.18, .56)
      for (const [x, y] of [[.42, .9], [1.46, .92]]) for (let i = 0; i < 4; i++) { const a = i * 1.57 + .6, u = x + .22 * Math.cos(a), v = y + .15 * Math.sin(a); l(x, y, u, v, '#5b3fd0'); r(u - .045, v - .028, .09, .056, '#6d4fe0') }
      t('戸締まり ヨシ', .98, 1.05, .085, '#c23a3a')
    }))
    // Slips of paper over the bench.
    for (const [i, [z, y, w, v, c]] of [[-4.1, 2.35, .26, .4, '#d8d4e6'], [-3.3, 2.1, .16, .16, '#e0c24a'], [-3.05, 2.32, .18, .2, '#d8d4e6'], [-2.75, 1.98, .16, .16, '#e0c24a'], [-2.5, 2.42, .2, .26, '#cfcbe0'], [-1.95, 2.12, .16, .16, '#e0c24a'], [.35, 2.25, .17, .17, '#e0c24a'], [.6, 1.95, .2, .24, '#d8d4e6'], [1.15, 2.3, .16, .16, '#7fd8b4'], [3.95, 1.9, .24, .26, '#d8d4e6']].entries()) {
      k.box(z, y, -X + .012, w, v, .014, c, 0, 0, (i * 7 % 5 - 2) * .05)
      for (let j = 0; j < 3; j++) k.box(z, y + v * (.2 - j * .2), -X + .021, w * (.7 - j * .12), .012, .004, '#4a4658', 0, 0, (i * 7 % 5 - 2) * .05)
    }
  })

  // Low table on its rug: ten cushions, tools and loose boards.
  const tx = -.75, tz = .35, tints = ['#a7b8d2', '#c79bd0', '#cdb0a4']
  k.ground(tx, .008, tz, 4.1, 6.5, new T.MeshLambertMaterial({ map: canvas(256, 416, (c, w, d) => {
    c.fillStyle = '#40305c'; c.fillRect(0, 0, w, d)
    c.strokeStyle = '#7a5aa6'; c.lineWidth = 6; c.strokeRect(9, 9, w - 18, d - 18); c.lineWidth = 2; c.strokeRect(20, 20, w - 40, d - 40)
    for (let y = 40; y < d - 30; y += 28) for (let x = 34; x < w - 30; x += 32) { c.fillStyle = (x + y) / 4 % 3 < 1.5 ? '#6f6a3a' : '#5f4590'; c.beginPath(); c.moveTo(x + 12, y); c.lineTo(x + 22, y + 9); c.lineTo(x + 12, y + 18); c.lineTo(x + 2, y + 9); c.fill() }
    for (let x = 26; x < w - 24; x += 12) { c.fillStyle = '#8d6cc0'; c.fillRect(x, 26, 6, 5); c.fillRect(x, d - 31, 6, 5) }
  }) }))
  k.shade(tx, .01, tz, 2.4, 6.4); place(k, 'hacker-table', tx, 0, tz); place(k, 'hacker-bits', tx, .53, tz - 1.2); solid(p, tx, tz, 1.3, 5.4, .55)
  const pad = (x, z, dir, i) => { k.shade(x, .01, z, 1.35, 1.35); place(k, 'hacker-cushion', x, .02, z, dir, tints[i % 3]); g.seat({ x, z: z - 90, dir, kind: '座布団', height: .2, forward: 0 }) }
  pad(tx, tz - 3.4, 0, 0); pad(tx, tz + 3.4, Math.PI, 0)
  for (const [j, z] of [-1.95, -.65, .65, 1.95].entries()) { pad(tx - 1.32, tz + z, half, j + 2); pad(tx + 1.32, tz + z, -half, j + 1) }
  // One more before the old machine.
  pad(2.6, 4.85, half, 1)

  // Left wall: tool board, wiring plan, the lounger, the fridge and the front door.
  k.group(0, 0, 0, half, () => {
    wallRun(k, wall, -Z - beyond, Z, -X)
    framed(k, 3.95, 1.9, -X, 2.2, 1.3, '#3a3a48', (r, t, c) => {
      r(0, 0, 2.2, 1.3, '#16264a'); for (let i = 1; i < 11; i++) r(i * .2, 0, .004, 1.3, '#2c4478'); for (let i = 1; i < 7; i++) r(0, i * .2, 2.2, .004, '#2c4478')
      t('アジト配線図', 1.1, .15, .15, '#cfe4ff'); c.strokeStyle = '#9fc4ff'; c.lineWidth = .016
      const n = [[.35, .5, '無線'], [1.1, .42, '電話'], [1.85, .52, '灯台'], [.55, 1.02, '冷蔵庫'], [1.55, 1.02, 'ここ']]
      for (const [a, b] of [[0, 1], [1, 2], [1, 4], [3, 4], [0, 3], [2, 4]]) { c.beginPath(); c.moveTo(n[a][0], n[a][1]); c.lineTo(n[b][0], n[b][1]); c.stroke() }
      for (const [i, [x, y, s]] of n.entries()) { r(x - .24, y - .1, .48, .2, i === 4 ? '#ffd24a' : '#2f5aa8'); t(s, x, y + .01, .12, i === 4 ? '#26262a' : '#eef4ff') }
    })
  })
  place(k, 'hacker-tools', -X + .01, 1.95, .55, half); place(k, 'hacker-door', -X, 0, 5.35, half)
  place(k, 'hacker-lounger', -X + .52, 0, 2.55, half); solid(p, -X + .55, 2.55, 1.05, 1.24, .5); k.shade(-X + .7, 0, 2.55, 1.8, 1.7)
  place(k, 'hacker-fridge', -X + .02, 0, 4.12, half); solid(p, -X + .43, 4.12, .84, .82, 1); k.shade(-X + .5, 0, 4.12, 1.4, 1.3)
  place(k, 'hacker-bin', -X + .42, 0, -1.2); g.round(-X + .42, -91.2, .28, .6); k.shade(-X + .42, 0, -1.2, .9, .9)

  // Cables along the ceiling and down the posts, and what is left of them on the floor.
  for (const x of [-2.62, 3.56]) place(k, 'hacker-wires', x, h - .2, -Z)
  for (const z of [-5.0, -1.6, 1.8, 5.2, 8.6]) { place(k, 'hacker-wires', X, h - .2, z, -half); place(k, 'hacker-wires', -X, h - .2, z, half) }
  place(k, 'hacker-drop', X, 0, 1.4, -half); place(k, 'hacker-drop', -X, 0, -2.25, half); place(k, 'hacker-drop', X, 0, 7.6, -half)
  place(k, 'hacker-coil', 3.0, .0, -4.1); place(k, 'hacker-coil', -3.7, 0, -4.4, 1)

  // Strips of light, green and violet by turns, and four dim battens.
  ceiling(p, h, dusk('#2c2744'))
  const lit = [], y = h - .06
  for (const [i, [a, b]] of [[-X, -2.2], [-2.2, -.4], [-.4, 2.2], [2.2, X]].entries()) lit.push([(a + b) / 2, y, -Z + .05, b - a - .06, .055, .05, i % 2 ? green : violet])
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) lit.push([s * (X - .05), y, -Z + 1.3 + i * 2.5, .05, .055, 2.44, (i + (s > 0)) % 2 ? green : violet])
  strips(k, lit)
  for (const [x, z, c, w] of [[-X + .9, -5.4, 0xa765ff, 4], [X - .9, -3.4, 0x49f08a, 4], [-X + .9, -.6, 0x49f08a, 4], [X - .9, 1.7, 0xa765ff, 4], [-X + .9, 4.4, 0xa765ff, 4], [X - .9, 6.2, 0x49f08a, 4], [caseAt, -5.2, 0x7af0b0, 3.4]]) k.light(x, .01, z, w, w * 1.2, c, .3)
  for (const x of [-1.9, 1.5]) for (const z of [-3.6, 2.2]) { box(x, h - .06, z, .34, .1, 2, '#2f2a55'); box(x, h - .12, z, .2, .02, 1.8, '!#cfe9dc'); k.light(x, .012, z, 3.4, 4.2, 0xb9b4ff, .2) }

  /* ------------------------------------------------------ what moves */
  const code = screen(256, 152), tv = screen(480, 264), tube = screen(512, 384), word = '01<>{}=+*/;アジトギコネコ7'
  const put = (s, w, v, x, y, z, yaw) => { const m = new T.Mesh(new T.PlaneGeometry(w, v), s.material); m.position.set(x, y, z); m.rotation.y = yaw; root.add(m); return m }
  // The terminal of the bench, the big screen, the tube.
  put(code, 1.07, .63, X - .02 - .385, 1.34, -1.15 - 1.62, -half + .06)
  put(tv, 1.88, 1.02, X - .02 - .484, 1.59, 2.85, -half)
  put(tube, .76, .57, X - .02 - .7, 1.2, 4.85, -half)
  const beads = [], bead = (x, y, z, c, size, rate, shift) => { const s = new T.Sprite(new T.SpriteMaterial({ color: c, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false, map: lampTex })); s.position.set(x, y, z); s.scale.setScalar(size); root.add(s); beads.push({ s, rate, shift }) }
  for (let i = 0; i < 6; i++) bead(2.12 + .1 * i, .5 + i * 7 % 5 * .32, -Z + .9, [0x49f08a, 0xff6a5a, 0x58a8ff][i % 3], .16, 1.7 + i * .6, i * 1.9)
  const beacon = new T.Sprite(new T.SpriteMaterial({ color: 0xff2a1c, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, map: lampTex }))
  beacon.position.set(caseAt, h - .35, -Z + .6)
  beacon.scale.setScalar(3.4)
  root.add(beacon)
  const monitors = wallOf(tv)
  let turn = -1, rows = [], painted = -1, open = 0, want = false, pulled = -9, clock = 0, alarm = 0
  const unit = {
    tube, tv, code,
    // A picture from one of the cameras stays on the wall.
    shoot: monitors.keep,
    playing: false,
    get gap() { return open },
    get open() { return want },
    get settled() { return Math.abs(open - +want) < .01 },
    pull(now = clock) { pulled = now },
    // `at once` for somebody who arrives when it is already open.
    set(on, once) { want = on; if (once) open = +on },
    alarm(until) { alarm = until },
    dispose() { clear(root); for (const s of [code, tv, tube]) { s.map.dispose(); s.material.dispose() } },
  }
  updates.push((time, night, lamps, weather, person, season, eye) => {
    const dt = Math.min(.1, Math.max(0, time - clock))
    clock = time
    for (const m of near) m.visible = !(eye?.z > Z - 90.3)
    // The book leans out, the lock gives, and then the case rolls aside.
    const t = time - pulled, lean = t < 0 || t > 1.7 ? 0 : t < .35 ? t / .35 : t > 1.2 ? (1.7 - t) / .5 : 1
    tome.rotation.x = .62 * lean * lean * (3 - 2 * lean)
    const speed = dt / 2.1
    if (t > .75 || !want) open = want ? Math.min(1, open + speed) : Math.max(0, open - speed)
    const s = open * open * (3 - 2 * open), x = caseAt - slide * s
    shelf.position.set(x + (open > 0 && open < 1 ? .006 * Math.sin(time * 46) : 0), 0, -Z + .05 * Math.min(1, open * 9))
    block.x = tall.x = x
    g.flight = open > .97 ? way : undefined
    for (const b of beads) b.s.material.opacity = .25 + .65 * Math.max(0, Math.sin(time * b.rate + b.shift)) ** 3
    const red = Math.max(0, Math.min(1, alarm - time)) * (.5 + .5 * Math.sin(time * 9))
    beacon.material.opacity = red * .85
    monitors.paint(time)
    if (!unit.playing && time - turn > .12) { turn = time; idle(tube, time) }
    if (time - painted < .16) return
    painted = time
    const c = code.g, line = Math.floor(time * 5)
    if (rows.at(-1)?.n !== line) rows = [...rows, { n: line, s: Array.from({ length: 4 + line * 7 % 17 }, (_, i) => word[(line * 13 + i * i * 7 + i) % word.length]).join(''), a: line * 5 % 4, c: line * 3 % 5 }].slice(-12)
    c.fillStyle = '#06100a'; c.fillRect(0, 0, 256, 152)
    c.font = 'bold 11px ' + mono; c.textBaseline = 'top'
    rows.forEach((r, i) => { c.fillStyle = alarm > time ? '#ff6a5a' : ['#7af09a', '#49c87a', '#c9e86a', '#49c87a', '#8ad8ff'][r.c]; c.fillText(r.s, 8 + r.a * 14, 6 + i * 12) })
    code.map.needsUpdate = true
  })
  return [{ unit }]
}
/* ---------------------------------------------------------------- below */
export const standAt = { x: -.6, z: .55 }, chestAt = { x: -3.55, z: 1.15 }, deskAt = { x: 3.4, z: -.7 }
function cellar(p, updates) {
  const { k, g, X, Z, box } = p, h = 2.95, root = new T.Group(), way = stationGate[34]
  root.position.z = -90
  k.root.add(root)
  enclosure(k, X, Z)
  const brick = canvas(256, 256, (c, s) => {
    c.fillStyle = '#231f34'; c.fillRect(0, 0, s, s)
    for (let r = 0; r < 12; r++) for (let i = -1; i < 7; i++) { const u = (i * 5 + r * 7) % 9; c.fillStyle = ['#3f3957', '#3a3450', '#453e60', '#363049'][(u + r) % 4]; c.fillRect(i * 43 + (r % 2 ? 21 : 0) + 1.5, r * 21.33 + 1.5, 40, 18.4) }
  })
  brick.wrapS = brick.wrapT = T.RepeatWrapping
  const wall = (w, v) => { const map = brick.clone(); map.repeat.set(w / 2.2, v / 1.9); map.needsUpdate = true; return flat(0xffffff, { map }) }
  pierced(k, wall, -X, X, -Z, [way.x, 0, way.w * 2, 2.05])
  place(k, 'hacker-stairup', way.x, 0, -Z)
  for (const [x, w] of [[(-X + way.x - way.w) / 2, way.x - way.w + X], [(X + way.x + way.w) / 2, X - way.x - way.w]]) g.overhead(x, -90 - Z, w, .1, 6, 0)
  k.group(0, 0, 0, Math.PI, () => wallRun(k, wall, -X, X, -Z, 0, h))
  for (const s of [-1, 1]) k.group(0, 0, 0, s * half, () => wallRun(k, wall, s < 0 ? -Z : -Z - beyond, s < 0 ? Z + beyond : Z, -X, 0, h))
  // Room to step back for the camera: beyond the south wall, which only shows from within.
  k.ground(0, -.006, Z + beyond / 2, 2 * X, beyond + .1, carpet(2 * X, beyond))
  ceiling(p, h, dusk('#262138'))
  g.flight = way
  // The great computer opposite the stair.
  const great = moving(k, root, 'mainframe', .55, 0, Z, Math.PI); solid(p, .55, Z - .5, 4.3, 1.0, 1.35); k.shade(.55, 0, Z - .7, 5, 2.2)
  k.glow(.0, 1.72, Z - 1.2, 1.9, 0x49f08a, .3); k.glow(1.9, 1.2, Z - 1.1, 1.8, 0xa765ff, .2)
  // Chest, desk with what somebody has written down, and a cartridge on its stand.
  place(k, 'hacker-chest', chestAt.x - .3, 0, chestAt.z, half); solid(p, chestAt.x, chestAt.z, .68, 1.02, .8); k.shade(chestAt.x, 0, chestAt.z, 1.4, 1.7)
  const hinge = new T.Group(), lid = moving(k, hinge, 'lid', 0, 0, 0)
  hinge.position.set(chestAt.x - .3 + .01, .52, chestAt.z)
  hinge.rotation.y = half
  root.add(hinge)
  place(k, 'hacker-memodesk', X, 0, deskAt.z, -half); solid(p, X - .36, deskAt.z, .72, 1.5, .85); k.shade(X - .4, 0, deskAt.z, 1.5, 2.2); k.glow(X - .32, 1.28, deskAt.z - .32, 1.5, 0xffd890, .5); k.light(X - .8, .01, deskAt.z, 2.6, 2.8, 0xffd890, .4)
  place(k, 'hacker-stand', standAt.x, 0, standAt.z); g.round(standAt.x, standAt.z - 90, .32, 1); k.shade(standAt.x, 0, standAt.z, 1.2, 1.2); k.light(standAt.x, .012, standAt.z, 2.6, 2.6, 0xb79aff, .5)
  const cart = moving(k, root, 'cart', standAt.x, 1.02, standAt.z, 0, '#f0d36a'), halo = new T.Sprite(new T.SpriteMaterial({ color: 0xb79aff, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, map: lampTex }))
  halo.position.set(standAt.x, 1.18, standAt.z)
  halo.scale.setScalar(1.1)
  root.add(halo)
  cart.scale.setScalar(1.25)
  // The town, as whoever sat here has pinned it together.
  framed(k, 1.3, 1.62, -Z, 3.2, 1.7, '#4f3222', (r, t, c) => {
    r(0, 0, 3.2, 1.7, '#8a6644'); for (let i = 0; i < 260; i++) r(i * 53.7 % 3.2, i * i * .071 % 1.7, .012, .012, i % 2 ? '#a37e58' : '#6f5034')
    r(.5, .16, 2.2, 1.38, '#d9cfae')
    const f = (d, q) => { c.fillStyle = q; c.beginPath(); d.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill() }
    f([[1.95, .16], [2.7, .16], [2.7, 1.54], [1.8, 1.54], [2.05, 1.1], [1.92, .7]], '#7fb0b8'); f([[2.3, .86], [2.46, .8], [2.54, .94], [2.38, 1.0]], '#c9b98a')
    for (const [x, y, w, v] of [[.7, .3, .9, .05], [1.1, .3, .06, 1.0], [.62, .7, 1.2, .05], [.74, 1.1, 1.0, .05], [.72, .3, .05, .84]]) r(x, y, w, v, '#b7a882')
    const pins = [[.82, .36, '井戸'], [1.13, .68, '噴水'], [1.86, .92, '電波'], [2.42, .9, '灯台'], [.86, 1.12, '南'], [.68, .26, '']], line = (a, b) => { c.strokeStyle = '#c2322a'; c.lineWidth = .012; c.beginPath(); c.moveTo(pins[a][0], pins[a][1]); c.lineTo(pins[b][0], pins[b][1]); c.stroke() }
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [1, 4], [4, 0], [0, 5], [3, 1]]) line(a, b)
    for (const [x, y, s] of pins) { c.fillStyle = '#c2322a'; c.beginPath(); c.arc(x, y, .03, 0, 7); c.fill(); if (s) t(s, x + .02, y - .09, .09, '#4a2a1a') }
    for (const [x, y, w, s] of [[.08, .2, .36, 'なぜ'], [.1, .9, .34, '774'], [2.76, .3, .36, 'ネコ?'], [2.78, 1.1, .34, '満月']]) { r(x, y, w, .3, '#e8dfc4'); t(s, x + w / 2, y + .15, .13, '#7d2a20') }
  }, .06)
  k.light(1.3, .01, -Z + 1.2, 3.4, 2.2, 0x9ad0c0, .22)
  for (const s of [-1, 1]) place(k, 'hacker-pipes', s * 2.1, h - .16, -Z)
  place(k, 'hacker-pipes', -X, h - .16, -1.6, half); place(k, 'hacker-pipes', X, h - .16, 1.7, -half); place(k, 'hacker-drop', X, -.2, 2.3, -half); place(k, 'hacker-coil', 2.5, 0, 1.4, .6)
  const tints = ['#7a5aa6', '#4f7f78']
  for (const [i, [x, z, dir]] of [[1.1, .75, 0], [2.0, .4, -.5]].entries()) { k.shade(x, 0, z, 1.3, 1.3); place(k, 'hacker-cushion', x, .02, z, dir, tints[i]); g.seat({ x, z: z - 90, dir, kind: '座布団', height: .2, forward: 0 }) }
  strips(k, [[0, h - .05, Z - .04, 2 * X, .05, .05, green], [X - .04, h - .05, 0, .05, .05, 2 * Z, violet], [-X + .04, h - .05, 0, .05, .05, 2 * Z, violet]])
  k.light(way.x, .012, -Z + .9, 2.4, 2.4, 0x7af0b0, .3)
  let lifted = 0, want = 0, clock = 0
  const unit = {
    // 1: lying wide open, 0: shut.
    lid(on) { want = +on },
    get cart() { return cart.visible },
    set cart(on) { cart.visible = halo.visible = on },
    dispose() { clear(root) },
  }
  updates.push((time, night, lamps, weather, person, season, eye) => {
    const dt = Math.min(.1, Math.max(0, time - clock))
    clock = time
    great.visible = !(eye?.z > Z - 90.9)
    lifted += (want - lifted) * (1 - Math.exp(-dt * 4.5))
    lid.rotation.x = -1.9 * lifted
    cart.rotation.y = time * .7
    cart.position.y = 1.02 + .035 * Math.sin(time * 1.6)
    halo.material.opacity = .38 + .14 * Math.sin(time * 1.6)
  })
  return [{ unit }]
}

const at = (x0, y0, z0, x1, y1, z1) => new T.Box3(new T.Vector3(x0, y0, z0 - 90), new T.Vector3(x1, y1, z1 - 90))
export const hideoutRooms = {
  15: { shell: den, snug: true, passage: true, lamp: ['#a99cff', 15], floor: carpet, start: { x: .9, z: 5.7 }, zoom: [6.6, 6.6], links: [
    { index: -1, x: -3.55, z: 5.35, dir: half, label: '外に出る' },
    { x: caseAt, z: -5.75, dir: Math.PI, label: 'GIKONET BBSを見る', den: 'bbs', box: at(-.35, 2.28, -6.9, 1.85, 3.2, -6.6) },
    { x: 2.5, z: -2, dir: half, label: 'ハッキングする', den: 'hack', box: at(3.3, .8, -3.5, 4.4, 1.8, -1.1) },
    { x: 2.95, z: 2.85, dir: half, label: '監視カメラを見る', den: 'cctv', box: at(3.6, 1, 1.8, 4.3, 2.2, 3.9) },
    { x: 2.75, z: 4.85, dir: half, label: 'レトロゲームで遊ぶ', den: 'retro', box: at(3.4, .7, 4.25, 4.35, 1.65, 5.45) }] },
  34: { shell: cellar, snug: true, passage: true, lamp: ['#9d90ff', 13], floor: carpet, start: { x: stationGate[34].x, z: -2.4 }, zoom: [5.4, 5.6], links: [
    { index: 15, x: stationGate[34].x, z: -3.4, dir: 0, label: '階段を上がる' },
    { x: chestAt.x + .95, z: chestAt.z, dir: -half, label: '宝箱をあける', den: 'chest', box: at(-4.2, 0, .6, -3.2, .85, 1.7) },
    { x: deskAt.x - .45, z: deskAt.z, dir: half, label: 'メモを読む', den: 'memo', box: at(3.4, .7, -1.5, 4.2, 1.4, .1) },
    { x: standAt.x, z: standAt.z - .85, dir: 0, label: 'カセットを手に取る', den: 'cart', box: at(-1, .5, .2, -.2, 1.6, .95) }] },
}
