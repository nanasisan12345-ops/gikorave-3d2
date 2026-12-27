// The game corner behind the curtain of the hall: bright tubes, soft walls and the medal
// pusher in the middle. Fittings come from tools/blender/corner.py.
import { T, half, flat, canvas, label } from './art.js'
import { enclosure } from './furnish.js'
import { wallRun, ceiling, solid, beyond } from './origin-parts.js'
import { rich } from './rich.js'
import { PusherMachine } from './pusher-machine.js'
import { PachinkoMachine } from './pachinko-machine.js'
import { BeatCabinet } from './beat-cabinet.js'
import { DjUnit } from './dj-unit.js'
import { CraneMachine, PrizeLocker, stand } from './crane-machine.js'
import { CardStage, beside, board, chairs, footprint, places } from './card-stage.js'
import * as neko from './neko-stage.js'

const height = 4.4
// The room was made deeper at the front for more tables. Everything is written from the middle of the
// old one: the back wall at z=-6, the front wall at z=10; `mid` is where that middle lies.
const back = -2, mid = back - 90, rear = 6
export const island = { x: -.6, z: -.35, stool: 2.32 }
// Three pachinko machines in a row at the back wall, on the left.
export const bank = { x: -4.97, z: -5.42, pitch: .98, stool: -4.42 }
// GIKO BEAT at the back wall on the right.
export const beat = { x: 4.15, z: -5.48, stand: 1.38 }
// The DJ booth before the right wall; the DJ stands between the table and the wall. Seen from the room
// its table is at `x`, with a good step of room behind it, and in front of it stays free floor for dancing.
export const platform = { x: 5.25, z: -2.55, stand: .90, front: 4.35 }
// The crane stands beside them, and the locker for its prizes in the middle of the wall.
export const crane = { x: -2.3, z: -5.44 }, locker = { x: 0, z: -5.76 }
export const doorway = { z: 3.9, wide: 2.1, high: 2.65 }

function carpet(w, d, cell = 3) {
  const map = canvas(768, 768, (c, s) => {
    c.fillStyle = '#1b1f45'
    c.fillRect(0, 0, s, s)
    const colors = ['#f2695c', '#ffd25e', '#3fc7c0', '#7a6ff0'], spot = (i, k) => Math.abs(Math.sin(i * 127.1 + k * 311.7) * 43758.5) % 1
    // Drawn nine times so that shapes run on over the edge of the pattern.
    for (let i = 0; i < 34; i++) for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
      const x = spot(i, 1) * s + ox, y = spot(i, 2) * s + oy, r = 18 + spot(i, 3) * 26, a = spot(i, 4) * 6.28, color = colors[i % 4]
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.strokeStyle = c.fillStyle = color
      c.lineWidth = 7
      c.lineCap = 'round'
      if (i % 5 === 0) { c.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * .45 : r; c.lineTo(Math.sin(k * Math.PI / 5) * q, Math.cos(k * Math.PI / 5) * q) } c.closePath(); c.fill() }
      else if (i % 5 === 1) { c.beginPath(); c.arc(0, 0, r * .7, 0, 4.2); c.stroke() }
      else if (i % 5 === 2) { c.beginPath(); c.moveTo(-r * 1.2, 0); c.lineTo(-r * .4, -r * .6); c.lineTo(r * .4, r * .6); c.lineTo(r * 1.2, 0); c.stroke() }
      else if (i % 5 === 3) { c.beginPath(); c.arc(0, 0, r * .32, 0, 7); c.fill() }
      else for (const [u, v, p] of [[0, .22, .40], [-.44, -.14, .15], [-.16, -.42, .16], [.16, -.42, .16], [.44, -.14, .15]]) { c.beginPath(); c.arc(u * r, v * r, p * r, 0, 7); c.fill() }
      c.restore()
    }
    for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? '#ffffff0a' : '#00000020'; c.fillRect(i * 53.7 % s, i * i * .71 % s, 2, 3) }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / cell, d / cell)
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, color: '#b4b4cc' })
}
// Deep blue above the padding, with rows of small dots that grow towards the ceiling.
const dots = (w, h) => flat(0xffffff, { map: canvas(Math.min(2048, Math.round(w * 100)), Math.round(h * 100), (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#191d4c')
  g.addColorStop(.55, '#3b3f94')
  g.addColorStop(1, '#262a62')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  for (let j = 0; j < H / 34; j++) for (let i = 0; i < W / 34 + 1; i++) {
    c.fillStyle = ['#6f74d8', '#5aa9d6', '#8a67cf'][(i + j * 2) % 3] + '66'
    c.beginPath()
    c.arc(i * 34 + (j % 2 ? 17 : 0), j * 34 + 12, Math.max(1.5, 8 - j * .28), 0, 7)
    c.fill()
  }
}) })
const top = (w, d) => flat(0xffffff, { map: canvas(1024, 1024, (c, s) => {
  c.fillStyle = '#14163a'
  c.fillRect(0, 0, s, s)
  for (let i = 0; i < 90; i++) { c.fillStyle = ['#ffffff', '#ffe9a8', '#a8d8ff'][i % 3] + 'aa'; c.beginPath(); c.arc(i * 337.7 % s, i * i * 61.3 % s, 1.2 + i % 3, 0, 7); c.fill() }
  // Rounded light panels between the stars.
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    const x = (i + .5) * s / 4, y = (j + .5) * s / 5, g = c.createRadialGradient(x, y, 10, x, y, 74)
    g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#c4d8ff')
    c.fillStyle = '#4a4fae'; c.beginPath(); c.roundRect(x - 78, y - 40, 156, 80, 40); c.fill()
    c.fillStyle = g; c.beginPath(); c.roundRect(x - 68, y - 30, 136, 60, 30); c.fill()
  }
}) })
// The short way through the wall between the two rooms, seen from either side.
export function passage(k, tone, text, ink, long = 2.2) {
  const w = doorway.wide / 2, h = doorway.high, wall = flat(tone[0]), dark = flat(tone[1])
  k.plane(0, .012, -long / 2, 2 * w, long, dark, 0, -half)
  k.plane(0, h, -long / 2, 2 * w, long, dark, 0, half)
  for (const s of [-1, 1]) {
    k.plane(s * w, h / 2, -long / 2, long, h, wall, -s * half)
    k.box(s * (w - .03), .14, -long / 2, .03, .03, long, '!' + ink)
    k.box(s * (w - .03), h - .14, -long / 2, .03, .03, long, '!' + ink)
  }
  k.plane(0, h / 2, -long, 2 * w, h, wall)
  k.box(0, 1.72, -long + .04, 1.66, .50, .05, tone[1])
  k.plane(0, 1.72, -long + .072, 1.6, .44, label(text, ink, tone[1]))
  k.light(0, .02, -long / 2, 2.6, long * 1.3, ink, .4)
  k.glow(0, 1.72, -long + .3, 2.4, ink, .3)
}

function shell(p, updates) {
  const { k, X, Z } = p, root = new T.Group(), machines = []
  root.position.z = mid
  k.root.add(root)
  enclosure(k, X, Z)
  k.ground(0, -.006, Z + beyond / 2, 2 * X, beyond, carpet(2 * X, beyond))
  const long = dots(2 * Z + beyond, height)
  wallRun(k, dots(2 * X, height), -X, X, -Z, 0, height)
  k.group(0, 0, 0, half, () => wallRun(k, long, -Z - beyond, Z, -X, 0, height))
  // Right wall with the way back to the hall.
  const a = doorway.z + back - doorway.wide / 2, b = doorway.z + back + doorway.wide / 2
  k.group(0, 0, 0, -half, () => {
    wallRun(k, dots(a + Z, height), -Z, a, -X, 0, height)
    wallRun(k, dots(Z + beyond - b, height), b, Z + beyond, -X, 0, height)
    wallRun(k, dots(doorway.wide, height - doorway.high), a, b, -X, doorway.high, height)
  })
  k.group(X, 0, doorway.z + back, -half, () => passage(k, ['#5a1420', '#2a0d16'], 'カジノへ', '#ffcf7a'))
  ceiling(p, height, top(2 * X, 2 * Z + beyond))
  k.group(0, 0, 0, Math.PI, () => {
    wallRun(k, dots(2 * X, height), -X, X, -Z, 0, height)
    k.plane(0, .6, -Z + .012, 2 * X, 1.1, flat('#2c2f78'))
    for (const [y, h, s] of [[1.14, .07, '#f6f1e6'], [.09, .18, '#12131f']]) k.plane(0, y, -Z + .024, 2 * X, h, flat(s))
    // Three framed rules of the house, on the wall seen after turning round.
    ;[['メダルは', '両替カウンターで', '#f2695c'], ['となりの人と', 'なかよく', '#3fc7c0'], ['ひとやすみも', 'わすれずに', '#ffd25e']].forEach(([t, u, color], i) => k.plane((i - 1) * 2.7, 2.35, -Z + .03, 2.1, 1.25, flat(0xffffff, { map: canvas(420, 250, (c, w, h) => {
      c.fillStyle = color; c.fillRect(0, 0, w, h)
      c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 20); c.fill()
      c.fillStyle = '#23264f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 44px "Yu Gothic",Meiryo,sans-serif'
      c.fillText(t, w / 2, h * .36, w - 60); c.fillText(u, w / 2, h * .66, w - 60)
    }) })))
  })
  root.add(rich('corner-room'))
  k.group(0, 0, back, 0, () => fittings(p, root, updates, machines))
  return machines
}
function fittings(p, root, updates, machines) {
  const { k, g, X } = p
  k.light(0, 0, -4.4, 11, 3.6, 0xffb87a, .30)
  k.light(island.x, 0, island.z, 7.4, 7.4, 0x7fb4ff, .34)
  k.light(-5.9, 0, 2, 3.4, 6.5, 0x6fd6ff, .26)
  k.light(5.8, 0, 3.9, 3.4, 3.6, 0xffb36a, .34)
  k.glow(0, 3.3, -rear + .5, 8, 0x4fb4ff, .3)
  k.glow(0, 3.28, -rear + .4, 4.4, 0xffab4a, .3)
  for (const s of [-1, 1]) k.glow(s * 5.2, 3.0, -rear + .3, 3.4, 0xff6f9d, .22)

  // Benches first: the attendant takes one, never a stool at a machine.
  const bench = { kind: 'ベンチ', height: .45, forward: .74 }
  for (const [x, n] of [[1.35, 3], [4.45, 2]]) {
    for (let i = 0; i < n; i++) g.seat({ x: x + (i - (n - 1) / 2) * .92, z: 9.55 + mid, dir: Math.PI, ...bench })
    solid(p, x, 9.69 + back, n * .92 + .06, .66, 1)
  }
  for (const [x, z, r] of [[5.5, .75, .38], [6.15, -.75, .38], [6.4, 1.9, .30], [-6.35, 9.35, .34]]) g.round(x, z + mid, r, 1.1, 0)

  // The island and its four stools.
  const machine = new PusherMachine()
  machine.group.position.set(island.x, 0, island.z)
  root.add(machine.group)
  k.shade(island.x, .01, island.z, 4.7, 4.7)
  g.block(island.x, island.z + mid, 3.5, 2.2, 2.3)
  g.block(island.x, island.z + mid, 2.2, 3.5, 2.3)
  g.block(island.x, island.z + mid, 2.9, 2.9, 2.3)
  machines.push(...machine.sides.map(unit => {
    const x = island.x + Math.sin(unit.yaw) * island.stool, z = island.z + Math.cos(unit.yaw) * island.stool, stool = rich('pusher-stool')
    stool.position.set(x, 0, z)
    root.add(stool)
    k.shade(x, .01, z, .95, .95)
    solid(p, x, z + back, .46, .46, .6)
    const seat = g.seats.length
    g.seat({ x, z: z + mid, dir: unit.yaw + Math.PI, kind: 'スツール', height: .624, forward: -.77 })
    return { unit, stool, seat: g.seats[seat], x }
  }))
  // The pachinko row. Its seats come after all others.
  root.add(Object.assign(rich('pachi-bank'), { name: 'pachi-bank' }))
  root.children.at(-1).position.set(bank.x, 0, bank.z)
  g.block(bank.x, bank.z + mid - .09, 3.12, .82, 2.62)
  k.shade(bank.x, .01, bank.z + .1, 3.9, 1.7)
  k.light(bank.x, 0, bank.z + .9, 3.8, 2.4, 0xffb060, .42)
  k.glow(bank.x, 2.37, bank.z + .5, 4.4, 0xff8a3a, .30)
  for (let i = 0; i < 3; i++) {
    const unit = new PachinkoMachine(i), x = bank.x + (i - 1) * bank.pitch - .04, chair = rich('pachi-chair')
    unit.group.position.set(x, 0, bank.z)
    chair.position.set(x, 0, bank.stool)
    root.add(unit.group, chair)
    k.shade(x, .01, bank.stool, .9, .9)
    solid(p, x, bank.stool + back, .46, .46, .6)
    const seat = g.seats.length
    g.seat({ x, z: bank.stool + mid, dir: Math.PI, kind: 'スツール', height: .624, forward: -.77 })
    machines.push({ unit, stool: chair, seat: g.seats[seat], x })
  }
  // GIKO BEAT is played standing, like the darts.
  const dj = new BeatCabinet()
  dj.group.position.set(beat.x, 0, beat.z)
  root.add(dj.group)
  g.block(beat.x, beat.z + mid + .14, 1.86, 1.24, 2.7)
  k.shade(beat.x, .01, beat.z + .15, 2.8, 2.2)
  k.light(beat.x - .55, 0, beat.z + 1.2, 2.6, 2.2, 0x18a8ff, .42)
  k.light(beat.x + .55, 0, beat.z + 1.2, 2.6, 2.2, 0xff3fb0, .36)
  k.glow(beat.x, 2.5, beat.z + .45, 3.4, 0x2aa8ff, .26)
  machines.push({ unit: dj, seat: null, stand: { x: beat.x, z: beat.z + mid + beat.stand, dir: Math.PI, side: 'x' } })
  const claw = new CraneMachine(), shelf = new PrizeLocker()
  claw.group.position.set(crane.x, 0, crane.z)
  shelf.group.position.set(locker.x, 0, locker.z)
  root.add(claw.group, shelf.group)
  // Whoever looks into the crane from the side stands where the locker is.
  claw.aside = on => { shelf.group.visible = !on }
  g.block(crane.x, crane.z + mid + .14, 1.12, 1.22, 2.4)
  g.block(locker.x, locker.z + mid, 2.28, .5, 2.2)
  k.shade(crane.x, .01, crane.z + .12, 1.7, 1.8)
  k.shade(locker.x, .01, locker.z + .08, 2.9, 1.1)
  k.light(crane.x, 0, crane.z + 1.15, 2.2, 1.7, 0xff9fc0, .40)
  k.light(locker.x, 0, locker.z + .8, 2.8, 1.6, 0xffdf9a, .34)
  k.glow(crane.x, 2.05, crane.z + .75, 2.4, 0xff8fb0, .22)
  machines.push({ unit: claw, seat: null, stand: { x: crane.x, z: crane.z + mid + stand, dir: Math.PI, side: 'x' } }, { unit: shelf, seat: null })
  // The card tables at the left wall. A table grows with the number of people, its chairs move along;
  // eight places are counted for each, after all the others.
  places.forEach((at, t) => {
    const stage = new CardStage(t), first = g.seats.length, blocks = footprint(4).map(([w, d]) => g.block(at.x, at.z + mid, w, d, .8))
    stage.group.position.set(at.x, 0, at.z)
    root.add(stage.group)
    for (let i = 0; i < 8; i++) g.seat({ x: at.x, z: at.z + mid, dir: 0, kind: 'カード卓の椅子', height: .475, forward: 0 })
    stage.slots = g.seats.slice(first)
    const arrange = n => {
      footprint(n).forEach(([w, d], i) => Object.assign(blocks[i], { w: w / 2, d: d / 2 }))
      ;[...chairs(n), ...chairs(8).slice(n)].forEach((c, i) => {
        const way = beside(c), center = { x: at.x + c.x, z: at.z + mid + c.z }
        Object.assign(stage.slots[i], { x: at.x + way.x, z: at.z + mid + way.z, center, anchor: center, dir: c.dir, game: true })
      })
      // Ways through the room are found anew.
      g.grid = undefined
    }
    arrange(4)
    stage.onresize = arrange
    k.shade(at.x, .01, at.z, 2.9, 3.6)
    k.light(at.x, 0, at.z, 3.0, 4.0, 0xffd9a0, .40)
    k.glow(at.x, 2.1, at.z, 1.7, 0xffdf9a, .26)
    k.group(-X, 0, at.z, half, () => { k.box(0, 2.86, .035, 2.16, .80, .05, '#4a2817'); k.plane(0, 2.86, .064, 2.04, .70, board(t)) })
    machines.push({ unit: stage, seat: null, table: t })
  })
  // ネコジャラ stands on its rug in the part of the room that was added.
  {
    const at = neko.place, stage = new neko.NekoStage(), first = g.seats.length
    stage.group.position.set(at.x, 0, at.z)
    root.add(stage.group)
    for (const [w, d] of neko.footprint) g.block(at.x, at.z + mid, w, d, .8)
    for (const c of neko.chairs) {
      g.seat({ x: at.x, z: at.z + mid, dir: c.dir, kind: 'ネコジャラの椅子', height: .479, forward: 0 })
      const way = neko.beside(c), center = { x: at.x + c.x, z: at.z + mid + c.z }
      Object.assign(g.seats.at(-1), { x: at.x + way.x, z: at.z + mid + way.z, center, anchor: center, game: true })
    }
    stage.slots = g.seats.slice(first)
    k.plane(at.x, .008, at.z, 3.7, 3.7, neko.rug(), 0, -half)
    k.shade(at.x, .014, at.z, 2.7, 2.7)
    k.light(at.x, .02, at.z, 4.4, 4.4, 0xffd08a, .40)
    k.glow(at.x, 2.2, at.z, 2.2, 0xffd48a, .34)
    k.light(3, 0, 7, 6.5, 4.6, 0xff9fd0, .20)
    const shelf = rich('neko-shelf')
    shelf.position.set(-X, 1.62, at.z)
    shelf.rotation.y = half
    root.add(shelf)
    k.group(-X, 0, at.z, half, () => { k.box(0, 2.98, .035, 2.42, .88, .05, '#43190f'); k.plane(0, 2.98, .064, 2.30, .78, neko.board()) })
    k.glow(-X + .4, 2.98, at.z, 3, 0xffb0d0, .24)
    machines.push({ unit: stage, seat: null, table: 2 })
  }
  // The DJ booth. Its table and the place behind it are closed to those who walk.
  const booth = new DjUnit(X - platform.x)
  booth.group.position.set(platform.x, 0, platform.z)
  booth.group.rotation.y = half
  root.add(booth.group)
  g.block((platform.x - .34 + X) / 2, platform.z + mid, X - platform.x + .34, 2.24, 1.1)
  k.shade(platform.x, .01, platform.z, 1.5, 2.9)
  k.light(platform.x - 1.5, 0, platform.z, 2.6, 3.4, 0x8a5cff, .30)
  k.light(X - .55, 0, platform.z, 1.5, 3, 0xff4fc0, .30)
  k.glow(X - .3, 2.46, platform.z, 3, 0xff4fc0, .24)
  machines.push({ unit: booth, seat: null, at: { x: platform.x, z: platform.z + mid }, stand: { x: platform.x + platform.stand, z: platform.z + mid, dir: -half } })
  updates.push(time => { machine.tick(time); dj.tick(time); claw.tick(time); shelf.tick() })
}

const box = (x, y, z, w, h, d) => new T.Box3(new T.Vector3(x - w / 2, y - h / 2, z + mid - d / 2), new T.Vector3(x + w / 2, y + h / 2, z + mid + d / 2))
export const corner = {
  shell, floor: (w, d) => carpet(w, d), start: { x: 5.2, z: 3.9 + back }, zoom: [6.2, 6.6],
  links: [
    ...[0, 1, 2, 3].map(q => {
      const s = Math.round(Math.sin(q * half)), c = Math.round(Math.cos(q * half)), r = island.stool + .77
      return { x: island.x + s * r, z: island.z + c * r, dir: q * half, label: 'ネコメダルで遊ぶ', game: 'pusher', at: q, box: box(island.x + s * 1.35, 1.1, island.z + c * 1.35, s ? 1.1 : 1.8, 2.2, s ? 1.8 : 1.1) }
    }),
    ...[0, 1, 2].map(i => ({ x: bank.x + (i - 1) * bank.pitch - .04, z: bank.stool + .77, dir: 0, label: 'パチンコで遊ぶ', game: 'pachinko', at: 4 + i, box: box(bank.x + (i - 1) * bank.pitch - .04, 1.2, bank.z + .2, .86, 2.2, .7) })),
    { x: beat.x, z: beat.z + beat.stand, dir: 0, label: 'GIKO BEAT で遊ぶ', game: 'beat', at: 7, box: box(beat.x, 1.45, beat.z + .1, 1.7, 2.7, 1.1) },
    { x: platform.front, z: platform.z, dir: -half, label: 'DJブースへ', dj: true, box: box(platform.x + .1, .9, platform.z, 1.3, 1.8, 2.2) },
    { x: crane.x, z: crane.z + stand, dir: 0, label: 'まるぬいキャッチで遊ぶ', game: 'crane', at: 8, box: box(crane.x, 1.25, crane.z + .1, 1.14, 2.5, 1.2) },
    { x: locker.x, z: locker.z + 1.15, dir: 0, label: '自分の景品ロッカーを見る', locker: true, box: box(locker.x, 1.1, locker.z, 2.3, 2.2, .5) },
    ...places.flatMap((at, t) => [[1.62, 0], [1.62, -1.15], [1.62, 1.15], [0, -2.3], [0, t ? 2.1 : 2.3]].filter(([, z]) => !t || z < 2).map(([x, z]) => ({ x: at.x + x, z: at.z + z, dir: x ? -half : z < 0 ? 0 : Math.PI, label: (t ? 'UNO' : '大貧民') + 'の席につく', game: 'cards', at: 10 + t, box: box(at.x, .75, at.z, 2.1, 1.5, 2.5) }))),
    ...[[1.75, 0], [0, 1.75], [0, -1.75], [-1.75, 0]].map(([x, z]) => ({ x: neko.place.x + x, z: neko.place.z + z, dir: Math.atan2(-x, -z), label: 'ネコジャラの席につく', game: 'cards', at: 12, box: box(neko.place.x, .75, neko.place.z, 2.1, 1.5, 2.1) })),
    { index: 29, x: 5.95, z: doorway.z, dir: -half, label: 'カジノへ戻る', arrive: { x: 5.5, z: -94.05, dir: -half, yaw: -.4 }, box: box(7.4, 1.3, doorway.z, 1.4, 2.6, doorway.wide) },
  ].map(l => ({ ...l, z: l.z + back })),
}
