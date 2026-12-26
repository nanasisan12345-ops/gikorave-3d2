// Inside 星空シネマ. One comes in at the back, on the highest floor, beside the popcorn; the
// rows go down to the screen, a step for each. The seats, the stage with its curtain, the
// lamps and the counter are Blender models (tools/blender/cinema.py), one draw call each.
import { T, half, flat, canvas, label } from './art.js'
import { furnish, enclosure, exitPanel } from './furnish.js'
import { beyond, ceiling, solid } from './origin-parts.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { programme, clock } from './cinema-films.js'
import { drawScreen, programmeSheet, sheetQuads, star } from './cinema-print.js'

export const size = { w: 13, d: 14, high: 5.7 }
// Floor levels, from the front to the lobby. Room coordinates, as everything here.
export const steps = { edges: [-.45, .9, 2.25, 3.6], rise: .2 }
export const rows = [-.95, .4, 1.75, 3.1], places = [1.37, 2.36, 3.35, 4.34]
export const lobby = steps.edges.length * steps.rise
export const screen = { x: 0, y: 2.98, z: -6.5, w: 6.6, h: 6.6 * 9 / 16 }
export const stand = { x: -4.5, z: 5.15, keeper: -5.5, till: 5.68, step: .3 }
const X = size.w / 2, Z = size.d / 2, stage = { front: -4.55, high: .5 }
const levelAt = z => steps.edges.filter(e => z > e).length * steps.rise

let woven
function carpet(w, d) {
  const map = (woven ??= canvas(256, 256, (c, s) => {
    c.fillStyle = '#3a1024'
    c.fillRect(0, 0, s, s)
    for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? '#ffffff08' : '#00000018'; c.fillRect((i * 37.7) % s, (i * 61.3 + i * i * .07) % s, 2, 2) }
    for (const [x, y, r] of [[64, 64, 13], [192, 192, 13]]) star(c, x, y, r, '#8d5a34')
    for (const [x, y] of [[192, 64], [64, 192]]) { c.fillStyle = '#5b2036'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill() }
  })).clone()
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / 1.6, d / 1.6)
  return flat('#ffffff', { map })
}
const night = (w, h, dots) => {
  const map = canvas(512, 256, (c, a, b) => {
    const g = c.createLinearGradient(0, 0, 0, b)
    g.addColorStop(0, '#0f1538')
    g.addColorStop(1, '#1a2152')
    c.fillStyle = g
    c.fillRect(0, 0, a, b)
    for (let i = 0; i < dots; i++) star(c, (i * 151.7) % a, (i * 67.3 + i * i * 2.3) % b, 1.6 + i % 4, i % 3 ? '#c9a45aaa' : '#ffe9a8', i)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / 5.2, h / 2.6)
  return flat('#ffffff', { map })
}

let finishes, film
function hall(p, updates, made) {
  const { k, g } = p, gold = '#c99746', wood = '#4b2520', cherry = '#6b2f28'
  enclosure(k, X, Z)
  g.tiers = { edges: steps.edges.map(z => z - 90), rise: steps.rise, x: X, back: Z - 90 + beyond }
  g.platformHeight = stand.step
  k.box(stand.keeper, lobby + stand.step / 2, stand.z, .86, stand.step, 2.5, '#5b2c22')
  const wall = night(size.d + beyond, size.high, 44)
  ceiling(p, size.high, night(size.w, size.d, 90))
  // Floors of the rows and the lobby, each with a lit edge along the way.
  const edges = [...steps.edges, Z + beyond]
  const riser = flat('#23101f')
  steps.edges.forEach((z, i) => {
    const y = (i + 1) * steps.rise, long = edges[i + 1] - z
    k.ground(0, y, z + long / 2, 2 * X, long, carpet(2 * X, long))
    k.plane(0, y - steps.rise / 2, z, 2 * X, steps.rise, riser, Math.PI)
    k.box(0, y + .004, z + .03, 2 * X, .012, .06, '#8a6432')
    for (const s of [-1, 1]) {
      k.box(s * .8, y + .012, z + .36, .07, .016, .3, '!#ffd98c')
      k.box(s * .8, y + .012, z + .98, .07, .016, .3, '!#ffd98c')
      k.glow(s * .8, y + .06, z + .66, .75, 0xffc46a, .3)
    }
  })
  for (const s of [-1, 1]) for (const z of [-1.55, -.9]) { k.box(s * .8, .012, z, .07, .016, .3, '!#ffd98c'); k.glow(s * .8, .06, z, .75, 0xffc46a, .3) }
  // Side walls: panelling that follows the floor, a gold rail, the night above it.
  for (const s of [-1, 1]) {
    const face = -s * half
    k.plane(s * X, size.high / 2, beyond / 2, size.d + beyond, size.high, wall, face)
    const cuts = [-Z, ...steps.edges, Z + beyond]
    cuts.slice(1).forEach((z, i) => {
      const from = cuts[i], y = i * steps.rise, long = z - from
      k.box(s * (X - .03), y + .55, from + long / 2, .06, 1.1, long, wood)
      k.box(s * (X - .06), y + 1.12, from + long / 2, .1, .07, long, gold)
      k.box(s * (X - .06), y + .07, from + long / 2, .09, .14, long, '#2b1518')
      const n = Math.max(1, Math.round(long / .72))
      for (let j = 0; j < n; j++) k.box(s * (X - .066), y + .6, from + (j + .5) * long / n, .02, .72, long / n - .16, cherry)
    })
    for (const z of [-4.3, -.45, 3.6]) { k.box(s * (X - .1), size.high / 2, z, .2, size.high, .26, wood); k.box(s * (X - .13), 4.9, z, .28, .12, .36, gold) }
    k.box(s * (X - .12), size.high - .14, 0, .24, .28, size.d, wood)
    for (const z of [-2.4, 1.6]) {
      k.box(s * (X - .1), 2.72, z, .12, .42, .12, gold); k.box(s * (X - .2), 2.95, z, .2, .34, .2, '!#ffe2a4'); k.glow(s * (X - .4), 2.95, z, 2.3, 0xffb765, .5)
    }
  }
  // The end wall round the screen.
  k.plane(0, size.high / 2, -Z, 2 * X, size.high, flat('#12142f'))
  solid(p, 0, (stage.front - Z) / 2, 2 * X, stage.front + Z, 1.3)
  // The way out, on the level of the lobby.
  k.group(0, 0, 0, Math.PI, () => {
    k.plane(0, size.high / 2, -Z, 2 * X, size.high, night(size.w, size.high, 44))
    k.group(0, lobby, 0, 0, () => {
      exitPanel(k, -Z + .06, '#8c1823')
      const dado = flat(wood), line = flat(gold)
      for (const s of [-1, 1]) { k.plane(s * 3.86, .55, -Z + .03, 5.24, 1.1, dado); k.plane(s * 3.86, 1.12, -Z + .04, 5.24, .07, line) }
    })
  })
  const root = new T.Group()
  root.position.z = -90
  k.root.add(root)
  const { glossy, lit, cloth } = finishes ??= { glossy: richMaterial({ envMapIntensity: .55, side: T.DoubleSide }), lit: richMaterial({ envMapIntensity: .8 }), cloth: richMaterial({ envMapIntensity: .3, side: T.DoubleSide }) }
  root.add(rich('cinema-stage', glossy))
  // Seats, all one mesh.
  const seats = new T.InstancedMesh(richGeometry('cinema-seat'), cloth, rows.length * places.length * 2), at = new T.Matrix4()
  let n = 0
  rows.forEach((z, r) => {
    const y = r * steps.rise
    for (const s of [-1, 1]) for (const x of places) {
      seats.setMatrixAt(n++, at.makeTranslation(s * x, y, z))
      g.block(s * x, z - 90, .62, .5, .5)
      g.seat({ x: s * x, z: z - 90, dir: Math.PI, kind: '映画館の椅子', height: .5, forward: .7 })
      k.shade(s * x, y + .01, z, 1.2, 1.1)
    }
  })
  seats.computeBoundingSphere()
  root.add(seats)
  // The two halves of the curtain hang from their outer edge.
  const drapes = [-1, 1].map(s => { const m = rich('cinema-drape', cloth); m.position.set(s * 3.8, 0, -6.28); root.add(m); return { s, m } })
  const lamps = new T.InstancedMesh(richGeometry('cinema-lamp'), lit, 6)
  ;[[-3.4, -3.3], [3.4, -3.3], [-4.6, .7], [4.6, .7], [-2.3, 5.2], [3.4, 5.2]].forEach(([x, z], i) => {
    lamps.setMatrixAt(i, at.makeTranslation(x, size.high, z))
    k.glow(x, size.high - 1.32, z, 1.9, 0xffc070, .5)
    k.light(x, levelAt(z), z, 4, 4, 0xffb060, .16)
  })
  root.add(lamps)
  // The popcorn stand along the left wall, its front to the aisle.
  const counter = rich('cinema-stand', glossy)
  counter.position.set(stand.x, lobby, stand.z)
  counter.rotation.y = half
  root.add(counter)
  solid(p, stand.x, stand.z, .84, 2.7, 1.3)
  solid(p, -5.45, stand.z - 1.5, 1.9, .3, 1.3)
  k.shade(stand.x, lobby + .01, stand.z, 2, 3.9)
  k.glow(stand.x, lobby + 1.62, stand.z + .62, 1.6, 0xffcf80, .5)
  k.group(-X + .13, lobby + 2.62, stand.z, half, () => {
    k.box(0, 0, 0, 2.7, .56, .1, gold); k.plane(0, 0, .056, 2.6, .46, label('ポップコーン', '#fff3d2', '#8c1823', 84))
  })
  const corn = new T.InstancedMesh(new T.IcosahedronGeometry(.026, 0), flat('#ffe9a8'), 16)
  corn.frustumCulled = false
  root.add(corn)
  // The timetable and the posters of the day along the right wall and by the door.
  const sheet = programmeSheet(), prints = [
    { x: X - .1, y: lobby + 1.98, z: 5.05, w: 2.6, h: 1.625, dir: -half, part: 'wall' }, { x: X - .1, y: lobby + 1.95, z: 2.86, w: .8, h: 1.15, dir: -half, part: 0 },
    { x: -2.4, y: lobby + 1.95, z: Z - .1, w: .8, h: 1.15, dir: Math.PI, part: 1 }, { x: 2.4, y: lobby + 1.95, z: Z - .1, w: .8, h: 1.15, dir: Math.PI, part: 2 },
  ]
  const rim = flat(gold)
  for (const q of prints) k.group(q.x, q.y, q.z, q.dir, () => k.plane(0, 0, -.02, q.w + .14, q.h + .14, rim))
  root.add(new T.Mesh(sheetQuads(prints), sheet.face))
  if (!film) {
    const map = canvas(768, 432, () => {})
    film = { map, paper: map.image.getContext('2d'), shown: flat('#ffffff', { map, fog: false }) }
  }
  const { shown } = film, sail = new T.Mesh(new T.PlaneGeometry(screen.w, screen.h), shown)
  sail.position.set(screen.x, screen.y, screen.z)
  root.add(sail)
  let second = null, gap = 0, ended = -Infinity, was = null
  const seen = made.film = {
    screen: { ...screen, z: screen.z - 90 }, broken: null, watching: false,
    look: () => ({ gap, playing: was, glow: lit.userData.glow.value }),
  }
  updates.push(time => {
    const now = clock.now(), show = programme(now, seen.broken), s = Math.floor(now / 1000)
    sheet.refresh()
    if (s !== second) { second = s; drawScreen(film.paper, 768, 432, now, seen.broken); film.map.needsUpdate = true }
    // The curtain closes for a moment when a film has ended.
    if (was && !show.playing) ended = time
    was = show.playing
    const close = seen.watching ? 0 : Math.max(0, Math.min(1, time - ended < 7 ? (time - ended) / 2 : 1 - (time - ended - 7) / 2.6))
    gap += (close - gap) * .06
    for (const { s: side, m } of drapes) m.scale.x = -side * (.13 + .87 * gap)
    // During a film the lamps go down and the light of the picture plays on the front rows.
    const want = show.playing ? .22 : 1, flicker = show.playing ? .82 + .1 * Math.sin(time * 7.3) * Math.sin(time * 2.1) + .08 * Math.sin(time * 1.3) : 1
    lit.userData.glow.value += (want - lit.userData.glow.value) * .04
    shown.color.setScalar(seen.covered ? .25 : seen.watching ? 1 : flicker)
    if (made.lamp) { made.lamp.intensity += ((show.playing ? 7 : 20) - made.lamp.intensity) * .04; made.lamp.position.z += ((show.playing ? -94.5 : -89) - made.lamp.position.z) * .04; made.lamp.color.set(show.playing ? '#a9bcff' : '#ffc894') }
    for (let i = 0; i < 16; i++) {
      const z = stand.z - (i % 2 ? 1 : .36), t = (time * (1.1 + i % 5 * .13) + i * .37) % 1, a = i * 2.4 + Math.floor(time * (1.1 + i % 5 * .13) + i * .37)
      at.makeTranslation(stand.x + .02 + .13 * Math.sin(a) * (.4 + t * .6), lobby + 1.42 + .95 * t * (1 - t), z + .15 * Math.cos(a) * (.4 + t * .6))
      corn.setMatrixAt(i, at)
    }
    corn.instanceMatrix.needsUpdate = true
  })
}

export function cinemaHall(scene) {
  const updates = [], made = {}
  const room = furnish(scene, { w: size.w, d: size.d, wall: '#fff', trim: '#8c1823', surface: carpet(size.w, size.d), shell: p => hall(p, updates, made) }, () => {})
  made.lamp = room.group.children.find(o => o.isPointLight)
  return {
    ...room, hall: true, snug: true, zoom: [6.5, 7.4], film: made.film, host: { x: stand.keeper, z: stand.till - 90, dir: half }, start: { x: 0, z: 5.35 - 90 },
    animate: (...args) => updates.forEach(update => update(...args)),
  }
}
