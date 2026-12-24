// Under and on top of the thatched roof, after the original plan: a board floor below
// the straw, a wide window onto the veranda, and a ladder up to the ridge.
// Fittings come from tools/blender/yane.py.
import { T, Kit, half, flat, canvas } from './art.js'
import { place, paint, beyond, solid, sheet } from './origin-parts.js'
import { planks } from './origin-inn.js'
import { plant } from './woods.js'
import { Backing } from './karaoke-songs.js'

// Main ridge along Z at x=-4.4. Its right side falls .4 per metre over the room.
export const ridge = { x: -4.4, y: 4.5, from: -7, to: 1.2, reach: 1.15 }
const slope = x => 4.35 - .4 * (x + 4.4), wing = x => 4.35 + .53 * (x + 4.4)
const wall = -2.95, eave = 5.1, dormer = { from: -3.15, to: 3.55, x: -.3, y: 2.7 }, valley = -5
const well = { x: -3.2, z: 6.1, w: 1.7, d: 1.4 }
const clayTone = '#563317', timber = '#5e3b22', dark = '#3d2616'

const looks = {
  春: { sky: ['#7fa6e6', '#b9b4d8', '#f3c3b8', '#ffd9a0'], sun: '#fff1c4', roof: '#d8a468', field: '#8fae62', hills: ['#8f9cbc', '#7f9a86', '#5f8a58'], leaf: ['#f7b8cc', '#ffd3df', '#8fbf6a', '#f2a3bd', '#a8cc78'], needle: 1 },
  夏: { sky: ['#5f8ee4', '#a9a8cc', '#e4b79a', '#ffc070'], sun: '#fff0b8', roof: '#c8894e', field: '#5f8a45', hills: ['#8b93b4', '#5f8069', '#3f6b3c'], leaf: ['#4f8a42', '#5f9a4c', '#3f7a3c', '#6fa552', '#4c8446'], needle: 1 },
  秋: { sky: ['#5a78c4', '#b592b4', '#ee9c6c', '#ffb04a'], sun: '#ffe9a0', roof: '#c47c3c', field: '#c9a04a', hills: ['#94839f', '#9a6a4c', '#8a4c2a'], leaf: ['#d9622a', '#e8a032', '#c23f28', '#f0b83c', '#b8562c'], needle: .95 },
  冬: { sky: ['#40387c', '#7c4f9c', '#c868b4', '#ef8fd0'], sun: '#ffe6f4', roof: '#f1f3ff', field: '#dfe3f4', hills: ['#8a7cb0', '#b0a8d4', '#d9d8f0'], leaf: ['#e6e8f8', '#d9dcf0', '#f2f4ff', '#cfd2ea', '#e6e8f8'], needle: 1.5 },
}
const skies = new Map()
function skyFor(season) {
  if (!skies.has(season)) skies.set(season, canvas(1024, 512, (c, w, h) => {
    const paint = (color, y) => {
      const n = season === 'night' ? ['#070b22', '#101a40', '#26305e', '#4c4270'] : looks[season].sky
      const g = c.createLinearGradient(0, 0, 0, h)
      for (const [i, at] of [0, .28, .42, .51].entries()) g.addColorStop(at, n[i])
      g.addColorStop(1, n[3])
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }
    paint()
    const x = w * .574, y = h * .478
    if (season === 'night') {
      for (let i = 0; i < 420; i++) {
        c.fillStyle = i % 5 ? '#ffffffb0' : '#ffe2a8'
        const s = i % 23 ? 1.2 : 2.2
        c.fillRect(i * 137.51 % w, i * i * 7.13 % (h * .47), s, s)
      }
      c.fillStyle = '#fff4d0'
      c.beginPath()
      c.arc(w * .66, h * .27, 9, 0, 7)
      c.fill()
      return
    }
    const { sun } = looks[season]
    c.save()
    c.translate(x, y)
    c.scale(1.5, 1)
    const g = c.createRadialGradient(0, 0, 6, 0, 0, 210)
    g.addColorStop(0, sun)
    g.addColorStop(.12, sun + 'c0')
    g.addColorStop(.45, looks[season].sky[3] + '78')
    g.addColorStop(1, looks[season].sky[3] + '00')
    c.fillStyle = g
    c.fillRect(-w, -h, 2 * w, 2 * h)
    c.restore()
    // Long thin evening clouds, lit from below.
    for (let i = 0; i < 26; i++) {
      const u = i * 97.3 % w, v = h * (.24 + .2 * (i * .618 % 1)), l = 50 + i * 37 % 90
      for (const [d, color] of [[0, '#ffffff30'], [3, looks[season].sky[3] + '66']]) {
        c.fillStyle = color
        c.beginPath()
        c.ellipse(u, v + d, l, 3 + i % 4, 0, 0, 7)
        c.fill()
      }
    }
    c.fillStyle = '#fffbe6'
    c.beginPath()
    c.arc(x, y, 11, 0, 7)
    c.fill()
  }))
  return skies.get(season)
}

const board = (w, d) => planks(['#5f3d17', '#52331a', '#6a4419', '#573816'], '#2e1b0c', w, d)
// Straw seen along its length: streaks run down the slope, broad bands across it.
function straw(light) {
  const map = canvas(256, 256, (c, s) => {
    c.fillStyle = light ? '#e9e4dc' : '#94703f'
    c.fillRect(0, 0, s, s)
    for (let i = 0; i < 8; i++) {
      const g = c.createLinearGradient(0, i * 32, 0, i * 32 + 32), a = i % 2 ? '#00000022' : '#fff0c820'
      g.addColorStop(0, a.slice(0, 7) + '00')
      g.addColorStop(.5, a)
      g.addColorStop(1, a.slice(0, 7) + '00')
      c.fillStyle = g
      c.fillRect(0, i * 32, s, 32)
    }
    for (let i = 0; i < 620; i++) {
      c.fillStyle = i % 3 ? '#4a2c0c1c' : '#fff3cf2c'
      c.fillRect(i * 53.7 % s, i * i * .71 % s, 26 + i % 40, 1.2)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return flat(0xffffff, { map })
}
// One-sided face: corners run anticlockwise as seen from the side it shows.
function quad(k, mat, a, b, c, d, u = 1, v = 1) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, a, c, d].flat(), 3))
  g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2))
  g.computeVertexNormals()
  k.add(g, mat, 0, 0, 0, 1, 1, 1)
}
function sheetOf(k, mat, points, holes = []) {
  const shape = new T.Shape(points.map(p => new T.Vector2(...p)))
  for (const h of holes) shape.holes.push(new T.Path(h.map(p => new T.Vector2(...p))))
  const g = new T.ShapeGeometry(shape), p = g.attributes.position, uv = g.attributes.uv
  g.computeBoundingBox()
  const { min, max } = g.boundingBox
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - min.x) / (max.x - min.x), (p.getY(i) - min.y) / (max.y - min.y))
  k.add(g, mat, 0, 0, 0, 1, 1, 1)
}
// Roof face between two x positions, seen from below or from above.
function pitchOf(k, mat, x0, y0, x1, y1, z0, z1, above) {
  const p = [[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]]
  quad(k, mat, ...(above ? [p[3], p[2], p[1], p[0]] : p), Math.hypot(x1 - x0, y1 - y0) / 3.2, (z1 - z0) / 5.6)
}

// Slow evening tune for the gramophone. Composed for this room.
const record = { bpm: 76, rhythm: [1, .5, .5, 1, 1, .5, .5, .5, .5, 1, .5, .5], chords: ['Dm', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A', 'Dm'],
  tune: [[69, 72, 74, 77, 74, 74, 72, 70, 69, 67, 69, 70], [69, 67, 64, 69, 67, 65, 64, 65, 67, 69, 65, 62], [70, 72, 74, 77, 79, 77, 74, 72, 70, 69, 70, 72], [69, 70, 69, 67, 64, 65, 67, 64, 61, 62, 64, 62]],
  words: Array(8).fill('') }
class Gramophone {
  playing = false
  clock = 0
  turn(ctx, volume) {
    if (this.playing) {
      this.dispose()
      return '蓄音機をとめました'
    }
    this.playing = true
    this.clock = 0
    this.start = () => ctx && new Backing(ctx, () => volume() * .55, record)
    this.backing = this.start()
    return 'レコードが回りはじめました'
  }
  tick(dt) {
    if (!this.playing) return
    if (!this.backing) return
    this.clock = this.backing.tick(this.clock)
    if (this.clock > this.backing.score.total * this.backing.score.beat) {
      this.backing.stop()
      this.clock = 0
      this.backing = this.start()
    }
  }
  dispose() {
    this.backing?.stop()
    this.backing = null
    this.playing = false
  }
}

// Fields, hills and the farmhouses below, shared by the window and the ridge.
function country(root, updates) {
  const far = new T.Group(), k = new Kit(far)
  root.add(far)
  const dome = (r, map, props) => {
    const m = new T.Mesh(new T.SphereGeometry(r, 40, 20), flat(0xffffff, { map, side: T.BackSide, fog: false, depthWrite: false, ...props }))
    m.position.y = 2
    far.add(m)
    return m
  }
  const day = dome(66, skyFor('夏'), {}), night = dome(65, skyFor('night'), { transparent: true, opacity: 0 })
  day.renderOrder = -3
  night.renderOrder = -2
  const field = flat(0xffffff, { map: canvas(512, 512, (c, s) => {
    c.fillStyle = '#e6e6e6'
    c.fillRect(0, 0, s, s)
    // Paddies between winding banks, and one lane through the village.
    for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) {
      const v = Math.sin(i * 12.99 + j * 78.2) * 43758.5 % 1
      c.fillStyle = ['#f6f6f6', '#dcdcdc', '#cfcfcf', '#ececec'][Math.floor(Math.abs(v) * 4)]
      c.fillRect(i * 35 + 2 + 8 * Math.sin(j), j * 35 + 2 + 6 * Math.sin(i * 1.7), 31, 31)
    }
    c.strokeStyle = '#fff3d8'
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(s, s * .36)
    c.bezierCurveTo(s * .8, s * .5, s * .74, s * .3, s * .6, s * .52)
    c.bezierCurveTo(s * .5, s * .7, s * .3, s * .5, 0, s * .66)
    c.stroke()
  }), fog: false })
  k.ground(0, valley, 0, 124, 124, field)
  // Three rings of hills.
  const rings = [[58, 5.4, 2.6], [51, 2.6, 2.1], [44, -.4, 1.7]].map(([r, h, bump], n) => {
    const pos = [], index = [], count = 72
    for (let i = 0; i <= count; i++) {
      const a = i / count * 2 * Math.PI, y = h - 3.4 + bump * (Math.sin(a * 3 + n * 2) + .6 * Math.sin(a * 7 + n) + .3 * Math.sin(a * 13 + n * 5))
      pos.push(r * Math.sin(a), valley - .4, r * Math.cos(a), r * Math.sin(a), Math.max(valley + .8, y), r * Math.cos(a))
      if (i < count) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(index)
    const m = new T.Mesh(g, flat(0xffffff, { fog: false, side: T.DoubleSide }))
    far.add(m)
    return m.material
  })
  const thatch = { summer: '#c08a50', winter: '#eef0fc' }, farms = [new T.Group(), new T.Group()]
  const homes = [[19, -7, -.5], [27, 5, .9], [33, -19, -.2], [17, -23, .6], [25, -33, -.7], [38, -5, 1.3], [-24, -10, .4], [-30, 9, -.5], [9, -36, .2], [-13, -28, 1], [29, 20, .3], [14, 26, -.8]]
  for (const [i, f] of farms.entries()) {
    const fk = new Kit(f)
    far.add(f)
    for (const [x, z, a] of homes) place(fk, 'yane-cottage', x, valley, z, a, i ? thatch.winter : thatch.summer)
    fk.finish()
  }
  for (const [x, z] of homes) k.glow(x, valley + 1.2, z, 6.5, 0xffb45a, .36)
  const kinds = ['sakura-a', 'keyaki', 'sugi-a', 'momiji', 'matsu-a', 'ichou', 'hinoki', 'kunugi']
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996, r = 15 + 25 * ((i * .618) % 1), x = r * Math.sin(a), z = r * Math.cos(a)
    if (homes.some(([u, v]) => Math.hypot(u - x, v - z) < 4.6)) continue
    plant(k, kinds[i % 8], x, valley, z, .75 + .3 * (i * .37 % 1))
  }
  k.finish()
  const tint = new T.Color(), dusk = new T.Color(), evening = new T.Color('#39405e'), grey = new T.Color('#8d97a8')
  updates.push((time, n, lamps, weather, player, season = '夏') => {
    const look = looks[season] ?? looks.夏, haze = weather === '晴れ' ? 0 : weather === '曇り' || weather === '強風' ? .22 : .5
    day.material.map = skyFor(looks[season] ? season : '夏')
    day.material.color.set('#ffffff').lerp(grey, haze)
    night.material.opacity = n
    const shaded = (m, color, amount = 1) => m.color.copy(tint.set(color).lerp(grey, haze * .7)).lerp(dusk.copy(evening).multiply(tint).multiplyScalar(1.35), n * amount)
    shaded(field, look.field)
    rings.forEach((m, i) => shaded(m, look.hills[i]))
    k.trees.forEach((m, i) => shaded(m, look.leaf[i % 5], .8))
    farms[0].visible = season !== '冬'
    farms[1].visible = season === '冬'
  })
}

function thatched(p, updates) {
  const { k, g, X, Z } = p, root = new T.Group(), inner = new T.Group(), outer = new T.Group(), ladder = new T.Group()
  root.position.z = -90
  root.add(inner, outer, ladder)
  k.root.add(root)
  country(root, updates)
  const i = new Kit(inner), o = new Kit(outer), l = new Kit(ladder), near = Z + beyond
  const under = straw(false), clay = paint(clayTone, '#ffc98a'), ochre = paint('#8a6a2c', '#ffe6a8'), sooty = flat(dark)

  /* -------- below the straw */
  i.ground(-1, -.006, Z + beyond / 2 - .1, 12.1, beyond + .2, board(12.1, beyond))
  pitchOf(i, under, wall - .1, slope(wall - .1), eave + .1, slope(eave + .1), -Z, dormer.from)
  pitchOf(i, under, wall - .1, slope(wall - .1), dormer.x, dormer.y, dormer.from, 1.45)
  pitchOf(i, under, -4.4, 4.35, dormer.x, dormer.y, 1.45, dormer.to)
  pitchOf(i, under, -4.4, 4.35, eave + .1, slope(eave + .1), dormer.to, near)
  pitchOf(i, under, -7.1, wing(-7.1), -4.4, 4.35, 1.45, near)
  pitchOf(i, straw(false), dormer.x, dormer.y, eave + .3, 2.6, dormer.from, dormer.to)
  // End wall with its glazed corner: the evening shows through.
  const pane = [[-2.75, .75], [-.75, .75], [-.75, 2.65], [-2.75, 2.65]]
  i.group(0, 0, -Z, 0, () => sheetOf(i, ochre, [[wall, 0], [eave, 0], [eave, slope(eave)], [wall, slope(wall)]], [pane]))
  for (const x of [-2.75, -1.75, -.75]) i.box(x, 1.7, -Z + .03, x === -1.75 ? .06 : .13, 2, .12, timber)
  for (const y of [.75, 1.7, 2.65]) i.box(-1.75, y, -Z + .03, 2.13, y === 1.7 ? .06 : .13, .12, timber)
  i.box(-.42, 1.5, -Z + .05, .2, 3, .2, timber)
  // Clay partition under the ridge, the landing beside it, low knee walls at the eaves.
  i.group(0, 0, 0, half, () => {
    i.plane(2.775, 1.92, wall, 8.45, 3.84, clay)
    i.plane((-near - 1.45) / 2, 1.5, -X, near - 1.45, 3, clay)
  })
  i.group(0, 0, 1.45, 0, () => sheetOf(i, clay, [[-X, 0], [wall, 0], [wall, slope(wall)], [-4.4, 4.35], [-X, wing(-X)]]))
  for (const [a, b] of [[-Z, dormer.from], [dormer.to, near]]) i.plane(eave, .32, (a + b) / 2, b - a, .64, sooty, -half)
  i.group(0, 0, dormer.from, 0, () => sheetOf(i, ochre, [[dormer.x, dormer.y], [eave, slope(eave)], [eave, 2.62]]))
  i.group(0, 0, dormer.to, Math.PI, () => sheetOf(i, ochre, [[-eave, 2.62], [-eave, slope(eave)], [-dormer.x, dormer.y]]))
  for (const z of [3.95, 6.5]) place(i, 'yane-rafterpair', 0, 0, z)
  for (const z of [-3.4, -5.1, -6.75]) place(i, 'yane-rafterhalf', 0, 0, z)
  for (const z of [-2.0, -.4, 1.2, 2.8]) {
    if (z < 1.45) place(i, 'yane-raftershort', 0, 0, z)
    i.beam([dormer.x - .1, dormer.y - .1, z], [eave, 2.53, z], .12, timber)
  }
  i.box(dormer.x, 2.52, .2, .2, .22, 6.7, dark)
  i.box(wall + .06, 1.5, 1.4, .2, 3.4, .2, timber)
  for (const [x, z, w, d] of [[wall + .03, -2.8, .07, 8.4], [-X + .03, near / 2 + .7, .07, near - 1.45]]) i.box(x, .09, z, w, .18, d, dark)
  i.box((-X + wall) / 2, .09, 1.48, 4, .18, .07, dark)
  i.box(1, .09, -Z + .03, 8, .18, .07, dark)

  // Chest with the blue jar and the painted dish.
  place(i, 'yane-drawers', -X + .04, 0, 4.55, half)
  i.shade(-X + .5, 0, 4.55, 1.7, 2.9)
  solid(p, -X + .4, 4.55, .8, 2, 1.05)
  place(i, 'yane-jar', -X + .42, 1.04, 5.02)
  place(i, 'yane-dish', -X + .34, 1.04, 4.12, half)
  // Stair down to the hearth.
  place(i, 'yane-stair', well.x, 0, well.z)
  solid(p, well.x, well.z, well.w + .2, well.d + .2, 1)
  i.glow(well.x - .2, -.3, well.z, 1.9, 0xff8a3a, .42)
  i.light(well.x - 1.4, .01, well.z, 2.2, 1.8, 0xff9a4a, .3)
  // Board door to the attic at the landing.
  i.group(-X, 0, 2.5, half, () => {
    i.plane(0, 1.16, .05, 1.3, 2.26, sheet(1.3, 2.26, (r, t) => {
      r(0, 0, 1.3, 2.26, '#3a2415')
      for (let n = 0; n < 5; n++) r(.05 + n * .243, .05, .228, 2.16, n % 2 ? '#7a5330' : '#6d4827')
      for (const y of [.3, 1.8]) r(.03, y, 1.24, .12, '#4a2f1a')
      r(1.08, 1.05, .07, .28, '#1c110a')
    }, 160))
    for (const s of [-1, 1]) i.box(s * .72, 1.2, .05, .14, 2.4, .14, timber)
    i.box(0, 2.36, .05, 1.6, .14, .16, timber)
    i.box(0, 2.62, .06, 1.04, .34, .05, '#8a6238')
    i.plane(0, 2.62, .09, .94, .26, sheet(.94, .26, (r, t) => {
      r(0, 0, .94, .26, '#efe0b4')
      t('屋根裏', .47, .135, .17, '#3a2116')
    }))
  })
  i.light(-X + .9, .01, 2.5, 2.4, 2, 0xffc88a, .22)
  // Gramophone at the far end, its record on a separate pivot.
  const gx = 1.25, gz = -5.55, ga = -.45, unit = new Gramophone(), disc = new T.Group(), dk = new Kit(disc)
  place(i, 'yane-gramophone', gx, 0, gz, ga)
  i.shade(gx, 0, gz, 1.7, 1.6)
  solid(p, gx, gz, .95, .9, 1)
  disc.position.set(gx - .04 * Math.cos(ga) + .04 * Math.sin(ga), .537, gz + .04 * Math.cos(ga) + .04 * Math.sin(ga))
  inner.add(disc)
  place(dk, 'yane-record', 0, 0, 0)
  dk.finish()
  // Straw, rope and tools where the roof is too low to stand.
  place(i, 'yane-straw', 3.15, 0, -5.2, -half)
  place(i, 'yane-tools', 2.35, 0, 5.0, -half)
  i.shade(3.2, 0, -5.2, 2.6, 3.4)
  i.shade(2.7, 0, 5, 1.6, 2)
  solid(p, 3.6, -5.12, 2.9, 3.76)
  solid(p, 3.6, 5.3, 2.9, 3.4)
  // Wide window: shutters drawn to the near side, a chime under the lintel.
  place(i, 'yane-window', eave - .05, 0, .2, -half)
  for (const z of [-3.12, 3.5]) i.box(eave, 1.55, z, .16, 2.2, .2, timber)
  solid(p, eave - .05, 2.55, .34, 1.9)
  solid(p, eave, -5.05, .3, 3.9)
  solid(p, eave, 5.25, .3, 3.5)
  i.light(3.1, .01, -.9, 4.6, 5, 0xffb060, .5)
  i.light(5.9, .02, -1, 2.4, 6, 0xffc070, .36)
  i.light(-1.7, .01, -5.8, 2.6, 2.4, 0xffb870, .3)
  const chime = new T.Group(), ck = new Kit(chime)
  chime.position.set(eave - .3, 2.06, -1.7)
  root.add(chime)
  place(ck, 'yane-chime', 0, 0, 0, -half)
  ck.finish()

  /* -------- veranda, always in view */
  const deck = planks(['#8a6238', '#7c5630', '#946c40', '#835c34'], '#4a2f1a', 1.95, 10.2, { board: .32, length: 3.4 })
  l.ground(6.05, .012, -1.4, 1.9, 10, deck)
  l.box(7.02, -.06, -1.4, .1, .2, 10.1, timber)
  for (let z = -6.2; z < 3.7; z += 2.4) l.box(6.9, -2.6, z, .16, 5, .16, dark)
  solid(p, 6, -6.55, 2, .3)
  solid(p, 6, 3.75, 2, .3)
  for (const z of [-6.45, 3.6]) {
    for (const x of [5.5, 6.2, 6.9]) l.box(x, .42, z, .07, .84, .07, '#a08c50')
    for (const y of [.42, .8]) l.box(6.2, y, z, 1.6, .06, .06, '#a9a052')
  }
  for (const z of [-3.2, -1.2, .8]) {
    l.shade(6.35, .01, z, 1.05)
    place(l, 'yane-cushion', 6.35, .02, z)
    g.seat({ x: 6.35, z: z - 90, dir: half, kind: '縁側', height: .11, forward: 0 })
  }
  place(l, 'yane-ladder', 5.75, .02, -5.2, half)

  /* -------- outside of the roof, seen from the ridge and the veranda */
  const skin = straw(true), cheek = flat('#8a5a30'), rim = flat('#6e4522'), t = .2, end = Z + .15
  const top = x => slope(x) + t
  pitchOf(o, skin, -3.6, top(-3.6), eave + .35, top(eave + .35), -end, dormer.from - .1, true)
  pitchOf(o, skin, -3.6, top(-3.6), eave + .35, top(eave + .35), dormer.to + .1, end, true)
  pitchOf(o, skin, -3.6, top(-3.6), -.7, top(-.7), dormer.from - .1, dormer.to + .1, true)
  pitchOf(o, skin, -.7, top(-.7), eave + .75, 2.8, dormer.from - .3, dormer.to + .3, true)
  pitchOf(o, skin, -9.6, wing(-9.6) + t, -5.2, wing(-5.2) + t, -end, end, true)
  const lip = (x, y0, y1, z0, z1) => o.plane(x, (y0 + y1) / 2, (z0 + z1) / 2, z1 - z0, y1 - y0, rim, half)
  lip(eave + .75, 2.58, 2.8, dormer.from - .3, dormer.to + .3)
  lip(eave + .35, top(eave + .35) - .3, top(eave + .35), -end, dormer.from - .1)
  lip(eave + .35, top(eave + .35) - .3, top(eave + .35), dormer.to + .1, end)
  const side = [[-.7, top(-.7)], [eave + .3, top(eave + .3)], [eave + .75, 2.8]]
  o.group(0, 0, dormer.to + .1, 0, () => sheetOf(o, cheek, side))
  o.group(0, 0, dormer.from - .1, Math.PI, () => sheetOf(o, cheek, side.map(([x, y]) => [-x, y]).reverse()))
  const gable = [[-X, -5], [eave, -5], [eave, slope(eave)], [-4.4, 4.5], [-X, wing(-X)]]
  o.group(0, 0, end - .1, 0, () => sheetOf(o, cheek, gable))
  o.group(0, 0, -end + .1, Math.PI, () => sheetOf(o, cheek, gable.map(([x, y]) => [-x, y]).reverse()))
  o.plane(eave, -2.4, 0, 2 * end, 5.2, cheek, half)
  // Ridge boards and what waits there: four straw cushions, tea and dumplings.
  o.group(ridge.x, ridge.y, 0, half, () => {
    o.frame.scale(new T.Vector3(1.1, 1, 1))
    place(o, 'yane-ridge', 0, 0, 0)
  })
  const drift = new T.Group(), sk = new Kit(drift)
  outer.add(drift)
  place(sk, 'yane-snow', ridge.x, ridge.y, 0, half)
  sk.finish()
  const mid = (ridge.from + ridge.to) / 2, len = ridge.to - ridge.from
  g.dais = { x: ridge.x, z: mid - 90, w: 2 * ridge.reach + .1, d: len, h: ridge.y, steps: { x: 99, w: 0, d: 1, n: 1 } }
  for (const s of [-1, 1]) solid(p, ridge.x + s * (ridge.reach + .15), mid, .3, len + .2)
  solid(p, ridge.x, ridge.to + .12, 2.6, .24)
  for (const s of [-1, 1]) {
    o.beam([ridge.x + s * .8, ridge.y - .1, ridge.to + .12], [ridge.x - s * .8, ridge.y + .95, ridge.to + .12], .07, '#a9a052')
    o.box(ridge.x + s * .82, ridge.y + .45, ridge.to + .12, .08, 1.1, .08, '#a08c50')
  }
  o.box(ridge.x, ridge.y + .86, ridge.to + .12, 1.9, .07, .07, '#a9a052')
  for (const z of [-3.7, -2.5, -1.3, -.1]) {
    o.shade(ridge.x + .22, ridge.y - .01, z, 1.05)
    place(o, 'yane-cushion', ridge.x + .22, ridge.y, z)
    g.seat({ x: ridge.x + .22, z: z - 90, dir: half, kind: '屋根の上', height: .1, forward: 0 })
  }
  place(o, 'yane-tea', ridge.x - .45, ridge.y, -.72, half)

  // Behind the stair: the end wall with a calendar of the sky.
  i.group(0, 0, Z, Math.PI, () => {
    sheetOf(i, clay, [[-eave, 0], [X, 0], [X, wing(-X)], [4.4, 4.35], [-eave, slope(eave)]])
    i.plane(.2, .09, .03, 13.4, .18, sooty)
    i.plane(1, 1.65, .03, 1.5, 1.1, sheet(1.5, 1.1, (r, t, c) => {
      r(0, 0, 1.5, 1.1, '#4a2f1a')
      r(.05, .05, 1.4, 1, '#eadcb4')
      t('夕日ごよみ', .75, .2, .17, '#8f2a22')
      for (const [n, s] of ['春　かすみ', '夏　入道雲', '秋　いわし雲', '冬　むらさき'].entries()) t(s, .75, .42 + n * .175, .125, '#2a1a12')
    }))
  })
  i.finish()
  o.finish()
  l.finish()

  let last
  updates.push((time, n, lamps, weather, player, season = '夏', eye) => {
    const local = player.z + 90, high = Math.abs(player.x - ridge.x) < 1.4 && local < ridge.to + .2, out = player.x > eave
    outer.visible = high || out && (!eye || eye.x > eave + .2)
    inner.visible = !high
    ladder.visible = high || out || !eye || eye.y < 2.9
    drift.visible = season === '冬'
    skin.color.set((looks[season] ?? looks.夏).roof).multiplyScalar(1 - .55 * n)
    cheek.color.set('#8a5a30').multiplyScalar(1 - .5 * n)
    const wind = weather === '強風' ? .34 : .1
    chime.rotation.set(wind * Math.sin(time * 1.7), 0, wind * .8 * Math.sin(time * 2.3 + 1))
    const dt = Math.min(.1, time - (last ?? time))
    last = time
    if (unit.playing) disc.rotation.y -= dt * 4
    unit.tick(dt)
  })
  return [{ unit, seat: null }]
}

// The floor stops at the walls and is open above the stair.
function carve(floor) {
  const X = 7, points = [[wall, -7], [eave, -7], [eave, -6.4], [7, -6.4], [7, 3.6], [eave, 3.6], [eave, 7], [-7, 7], [-7, 1.4], [wall, 1.4]]
  const flip = ([x, z]) => new T.Vector2(x, -z), shape = new T.Shape(points.map(flip))
  const { x, z, w, d } = well
  shape.holes.push(new T.Path([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]].map(flip)))
  const g = new T.ShapeGeometry(shape), p = g.attributes.position
  for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, (p.getX(i) + X) / 14, (p.getY(i) + X) / 14)
  floor.geometry.dispose()
  floor.geometry = g
}

export const yane = {
  shell: thatched, floor: board, open: true, carve, start: { x: -1.3, z: 4.5 }, zoom: [6.2, 6.4], snug: true, lamp: [0xffc48a, 24],
  links: [
    { index: 0, x: -4.75, z: 6.1, dir: -half, label: '囲炉裏 へ降りる' },
    { index: 18, x: -6.35, z: 2.5, dir: half, label: '屋根裏 へ' },
    { x: 6.15, z: -5.2, dir: half, label: 'はしごで屋根の上へ', to: { x: -4.7, z: -95.2, dir: half } },
    { x: -3.75, z: -5.2, dir: -half, label: 'はしごを降りる', to: { x: 6.3, z: -94.4, dir: 0 } },
    { x: 1.05, z: -4.7, dir: 0, label: '蓄音機をかける', record: true },
  ],
}
