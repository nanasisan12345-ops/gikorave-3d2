// The lobby of 星空シネマ: the popcorn, the board of the five rooms and their doors, which open when
// somebody comes near. The house is a Blender model with its light (tools/blender/cinema_lobby.py);
// the measures are in cinema-plan.js.
import { T, half, flat, canvas } from './art.js'
import { furnish, enclosure } from './furnish.js'
import { litMaterial, lit } from './lit.js'
import { lobby as plan } from './cinema-plan.js'
import { houses } from './cinema-films.js'
import { programmeSheet, sheetQuads, signSheet, signQuads, star } from './cinema-print.js'

export const { stand } = plan
const X = plan.w / 2, Z = plan.d / 2
// Where somebody stands who comes out of a room, looking away from its door.
export const gates = plan.gates.map(([x, z, dir]) => ({ x: x + Math.sin(dir) * 1.5, z: z - 90 + Math.cos(dir) * 1.5, dir }))

// Polished stone in the pattern of the twenties: rays, circles and stars.
const marble = () => {
  const map = canvas(1024, 1024, (c, s) => {
    const rough = (x, y, w, h, base, vein) => {
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
      c.fillStyle = base; c.fillRect(x, y, w, h)
      for (let i = 0; i < 26; i++) { c.strokeStyle = vein; c.lineWidth = .6 + i % 3 * .8; c.beginPath(); let a = x + (i * 97) % w, b = y - 10; c.moveTo(a, b); for (let j = 0; j < 9; j++) { a += ((i * 31 + j * 53) % 60) - 26; b += h / 7; c.lineTo(a, b) } c.stroke() }
      c.restore()
    }
    const q = s / 2
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) rough(i * q, j * q, q, q, (i + j) % 2 ? '#d8ccb4' : '#cfc2a8', (i + j) % 2 ? '#b8a88655' : '#a8967055')
    c.strokeStyle = '#23305f'; c.lineWidth = 26
    c.strokeRect(0, 0, s, s)
    c.strokeStyle = '#b98a3e'; c.lineWidth = 5
    c.strokeRect(24, 24, s - 48, s - 48)
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) { c.fillStyle = '#23305f'; c.beginPath(); c.arc(x, y, 196, 0, 7); c.fill(); c.strokeStyle = '#b98a3e'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 176, 0, 7); c.stroke(); star(c, x, y, 118, '#c99746') }
    c.fillStyle = '#7a2230'; c.beginPath(); c.moveTo(q, q - 150); c.lineTo(q + 150, q); c.lineTo(q, q + 150); c.lineTo(q - 150, q); c.fill()
    c.strokeStyle = '#b98a3e'; c.lineWidth = 6; c.stroke()
    star(c, q, q, 74, '#e0b45a')
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  return map
}

// How each door opens: [which half, hinge, how far it swings or slides].
const leaves = [
  [[-1.0, 1, 'swing', 1.25], [1.0, -1, 'swing', 1.25]], [[0, 1, 'slide', 1.15], [0, -1, 'slide', 1.15]], [[-.86, 1, 'swing', 1.35]],
  [[-1.32, 1, 'glide', 0], [-.02, 1, 'glide', 1.2]], [[-1.0, 1, 'swing', 1.2], [1.0, -1, 'swing', 1.2]],
]
let looks
export function cinemaHall(scene, { room, table } = {}) {
  const updates = [], made = {}, open = plan.gates.map(() => 0)
  looks ??= (levels => ({ levels, face: litMaterial({ bright: 1.4, cloth: marble(), span: 3.25, gloss: .22, ...levels }), loose: litMaterial({ bright: 1.4, ...levels, side: T.DoubleSide }) }))({ house: { value: 1 }, screen: { value: 0 }, tint: { value: new T.Color('#fff') } })
  const hall = furnish(scene, { w: plan.w, d: plan.d, wall: '#fff', trim: '#8c1823', surface: flat('#000', { visible: false }), shell: p => {
    const { k, g } = p, root = new T.Group(), solid = (x, z, w, d, y = 1.3) => g.block(x, z - 90, w, d, y, 0)
    root.position.z = -90
    k.root.add(root)
    enclosure(k, X, Z, plan.high + .9)
    g.platformHeight = stand.step
    for (const n of ['room', 'doors', 'stand', 'things', 'back']) root.add(made[n] = lit('cinema-lobby-' + n, n === 'things' || n === 'stand' ? looks.loose : looks.face))
    solid(stand.x, stand.z, .84, 2.7)
    for (const s of [-1, 1]) solid(-5.5, stand.z + s * 1.4, 1.9, .16)
    const q = plan.settee
    for (const [w, d] of [[2 * q.r, .8], [.8, 2 * q.r], [1.44, 1.44]]) g.block(q.x, q.z - 90, w * .96, d * .96, .45, 0)
    for (let i = 0; i < plan.seats; i++) { const a = Math.PI * (i + .5) / 4; g.seat({ x: q.x + .74 * Math.sin(a), z: q.z - 90 + .74 * Math.cos(a), dir: a, kind: 'ソファ', height: .46, forward: .72 }) }
    for (const z of [3.15, 4.75]) { g.block(-5.72, z - 90, .74, .7, .5, 0); g.seat({ x: -5.7, z: z - 90, dir: half, kind: 'ソファ', height: .46, forward: .8 }) }
    solid(-5.75, 3.95, .5, .5, .6)
    solid(-X + .28, -3.78, .56, 1.6, 1.6)
    for (const s of [-1, 1]) solid(s * 1.9, -3.35, .12, 1.45, .9)
    // The leaves of the doors, a little back in the wall.
    const doors = plan.gates.map(([x, z, dir], i) => {
      const frame = new T.Group()
      frame.position.set(x, 0, z)
      frame.rotation.y = dir
      root.add(frame)
      return leaves[i].map(([at, side, way, far], j) => {
        const m = lit('cinema-lobby-leaf' + (i + 1), looks.loose)
        m.position.set(at, 0, way === 'glide' && j ? -.34 : -.28)
        m.scale.x = side
        frame.add(m)
        return { m, at, side, way, far }
      })
    })
    // Boards, posters and names, each kind one mesh.
    const sheet = programmeSheet(), b = plan.board, prints = [{ x: 0, y: b.y, z: b.z, w: b.w, h: b.h, part: 'board' }]
    plan.cases.forEach(([x, z, dir], h) => { for (let i = 0; i < 3; i++) prints.push({ x: x + Math.sin(dir) * .125, z: z + Math.cos(dir) * .125, y: 2.76 - i * .905, w: .6, h: .866, dir, part: h + '-' + i }) })
    root.add(new T.Mesh(sheetQuads(prints), sheet.face))
    const names = plan.gates.map(([x, z, dir], h) => ({ x: x + Math.sin(dir) * [.42, .3, .3, .62, .3][h], z: z + Math.cos(dir) * [.42, .3, .3, .62, .3][h], y: [2.66, 2.84, 2.92, 2.66, 3.66][h], w: [1.7, 1.75, 1.75, 1.9, 1.75][h], h: [1.7, 1.75, 1.75, 1.9, 1.75][h] / 4, dir, part: h }))
    names.push({ x: 6.5 - .32, y: .98, z: 1.75 + 1.42, w: .52, h: .26, dir: -half, part: 'fear' }, { x: -X + .16, y: 2.72, z: stand.z, w: 3.1, h: .8, dir: half, part: 'menu' })
    root.add(new T.Mesh(signQuads(names), signSheet()))
    // Popcorn that never lies still.
    const corn = new T.InstancedMesh(new T.IcosahedronGeometry(.026, 0), flat('#ffe9a8'), 16), at = new T.Matrix4()
    corn.frustumCulled = false
    root.add(corn)
    updates.push((time, player, camera) => {
      sheet.refresh()
      made.back.visible = !camera || camera.z < Z - 90
      // From behind the counter one looks through the two machines.
      made.stand.visible = corn.visible = !camera || camera.x > stand.x + .85 || Math.abs(camera.z + 90 - stand.z) > 1.9
      doors.forEach((pair, i) => {
        const gate = gates[i], near = player && Math.hypot(player.x - gate.x, player.z - gate.z) < 1.25
        open[i] += ((near ? 1 : 0) - open[i]) * .09
        for (const { m, at: x, side, way, far } of pair) {
          if (way === 'swing') m.rotation.y = side * far * open[i]
          else if (way === 'slide') m.position.x = x + side * far * open[i]
          else m.position.x = x - far * open[i]
        }
      })
      looks.levels.house.value = .985 + .015 * Math.sin(time * 1.7)
      for (let i = 0; i < 16; i++) {
        const z = stand.z - (i % 2 ? 1 : .36), pace = 1.1 + i % 5 * .13, t = (time * pace + i * .37) % 1, a = i * 2.4 + Math.floor(time * pace + i * .37)
        at.makeTranslation(stand.x + .02 + .13 * Math.sin(a) * (.4 + t * .6), 1.42 + .95 * t * (1 - t), z + .15 * Math.cos(a) * (.4 + t * .6))
        corn.setMatrixAt(i, at)
      }
      corn.instanceMatrix.needsUpdate = true
    })
  } }, () => {})
  hall.group.children.find(o => o.isPointLight).intensity = 0
  const box = (x, y, z, w, h, d) => new T.Box3().setFromCenterAndSize(new T.Vector3(x, y, z - 90), new T.Vector3(w, h, d))
  return {
    ...hall, hall: true, snug: true, zoom: plan.zoom, gates, host: { x: stand.keeper, z: stand.z + .53 - 90, dir: half }, start: { x: 0, z: plan.start - 90 }, open: () => open,
    links: [
      ...plan.gates.map(([x, z, dir], i) => ({ x: x + Math.sin(dir) * .75, z: z - 90 + Math.cos(dir) * .75, dir: dir + Math.PI, label: i + 1 + '番 ' + houses[i].name + 'へ', use: () => room?.(i), box: box(x, 1.35, z, dir ? 1 : 2.4, 2.7, dir ? 2.4 : 1) })),
      { x: 0, z: -90 - 20, label: '上映表を見る', use: () => table?.(), box: box(0, plan.board.y, plan.board.z, plan.board.w, plan.board.h, .4) },
    ],
    table,
    animate: (time, ...rest) => { const player = rest.find(o => o && typeof o === 'object' && 'action' in o), camera = rest.findLast(o => o?.isVector3); updates.forEach(f => f(time, player, camera)) },
  }
}
