// The six lanes as they are seen: pins, balls, the machine that clears and sets them, the screens above and
// what the polished boards give back. A throw is worked out here again from its few numbers (bowling-physics.js).
import { T, canvas } from './art.js'
import { richGeometry, surroundings } from './rich.js'
import { litMaterial, lit } from './lit.js'
import { ballSize, lane, rack as fullRack, rate, roll } from './bowling-physics.js'
import { cheers, current, marks, split, totals } from './bowling-score.js'
import { clearing, lanes, residents } from './bowling-table.js'
import { bowlingOf, inHand, letGoAt } from './bowling-swing.js'
import * as plan from './bowling-plan.js'
import { moonWait } from './bowling-show.js'

const { foul, mask, X, Z, high, ceilingLow } = plan
export const place = 'しおさいボウル'
const face = '"Yu Gothic",Meiryo,sans-serif'
const colors = ['#e0457a', '#f08a2c', '#2aa869', '#2f63c9', '#4a2a86']
export const ballColor = i => colors[i]
const put = new T.Matrix4(), at = new T.Vector3(), turn = new T.Quaternion(), one = new T.Vector3(1, 1, 1), none = new T.Vector3(0, 0, 0), up = new T.Vector3(0, -.1473, 0), m2 = new T.Matrix4()
const still = new T.Quaternion()
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }

// Thirty-nine boards of maple to the width of a lane.
function boards() {
  const map = canvas(1024, 1024, (c, s) => {
    const n = 39, w = s / n
    for (let i = 0; i < n; i++) {
      const v = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, l = 58 + v * 13
      c.fillStyle = `hsl(${31 + v * 5},${54 + v * 12}%,${l}%)`
      c.fillRect(i * w, 0, w + 1, s)
      for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(110,60,20,${.05 + .06 * (k % 3)})`; c.fillRect(i * w + (k * 7.3 + v * 9) % w, 0, .8, s) }
      const y = (v * 7919) % s
      c.fillStyle = '#6b3a1a88'
      c.fillRect(i * w, y, w, 1.6)
      c.fillRect(i * w, 0, 1, s)
    }
  }, true)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 16
  return map
}
function carpet() {
  const map = canvas(768, 768, (c, s) => {
    c.fillStyle = '#25305c'
    c.fillRect(0, 0, s, s)
    // Overlapping half circles like small waves, some of them in the colours of the walls.
    const r = s / 8
    for (let j = 0; j < 17; j++) for (let i = -1; i < 9; i++) {
      const x = (i + (j % 2) / 2 + .5) * r, y = j * r / 2, k = (i * 5 + j * 3 + 40) % 11
      for (const [q, color] of [[.5, k === 3 ? '#c4543f' : k === 7 ? '#d9a04a' : k === 9 ? '#2f7f86' : '#2f3c70'], [.37, '#25305c'], [.24, k === 3 || k === 7 ? '#f0e2c0' : '#3b4a84'], [.11, '#25305c']]) { c.fillStyle = color; c.beginPath(); c.arc(x, y + r / 2, r * q, Math.PI, 0); c.fill() }
    }
    for (let i = 0; i < 3000; i++) { c.fillStyle = i % 2 ? '#ffffff0c' : '#00000022'; c.fillRect(i * 53.7 % s, i * i * .71 % s, 2, 3) }
  }, true)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
// The picture over the pins: evening over the bay, with the number of every lane.
function mural() {
  return canvas(2048, 192, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    for (const [k, s] of [[0, '#2b2f7a'], [.35, '#9a4f93'], [.6, '#f2836b'], [.72, '#ffd08a']]) g.addColorStop(k, s)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff0bf'
    c.beginPath(); c.arc(w * .5, h * .70, 34, 0, 7); c.fill()
    for (let i = 0; i < 60; i++) { c.fillStyle = '#ffffffaa'; c.fillRect(i * 337 % w, i * 53 % 60, 2, 2) }
    c.fillStyle = '#5b3f86'
    for (const [x, r, k] of [[250, 210, .26], [520, 130, .2], [1560, 240, .26], [1850, 150, .3]]) { c.beginPath(); c.ellipse(x, h * .72, r, h * k, 0, Math.PI, 0); c.fill() }
    // The lighthouse is a pin, of course.
    c.fillStyle = '#fff8ec'
    c.beginPath(); c.moveTo(1392, 140); c.bezierCurveTo(1372, 108, 1398, 84, 1396, 66); c.bezierCurveTo(1392, 44, 1424, 44, 1420, 66); c.bezierCurveTo(1418, 84, 1444, 108, 1424, 140); c.fill()
    c.fillStyle = '#d8332f'
    c.fillRect(1395, 72, 26, 5); c.fillRect(1395, 81, 26, 5)
    c.fillStyle = '#fff3a855'
    c.beginPath(); c.moveTo(1408, 56); c.lineTo(1080, 20); c.lineTo(1080, 62); c.fill()
    for (let j = 0; j < 4; j++) {
      c.fillStyle = ['#e2627a', '#b34a8c', '#5a4aa6', '#2c3f94'][j]
      c.beginPath(); c.moveTo(0, h)
      for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (.74 + j * .065) + 5 * Math.sin(x / (34 - j * 4) + j * 2) * (1 + .4 * Math.sin(x / 190 + j)))
      c.lineTo(w, h); c.fill()
    }
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '900 62px ' + face
    c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = '#2b2358'
    for (const x of [w * .255, w * .745]) { c.strokeText(place, x, 58); c.fillStyle = '#fff6dc'; c.fillText(place, x, 58) }
    for (let t = 0; t < lanes; t++) {
      const x = (plan.laneX(t) + X) / (2 * X) * w
      c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(x, h - 27, 24, 0, 7); c.fill()
      c.fillStyle = '#c62f2b'; c.font = '900 36px ' + face; c.fillText(String(t + 1), x, h - 25)
    }
  }, true)
}

export class Alley {
  constructor(now = () => Date.now()) {
    this.now = now
    this.group = new T.Group()
    this.house = { value: 1 }; this.screen = { value: 0 }; this.tint = { value: new T.Color('#8a5cff') }
    this.pinHouse = { value: 1.25 }; this.pinScreen = { value: 0 }
    this.dark = 0
    this.focus = -1
    this.hasLibrary = typeof embeddedRich !== 'undefined'
    const wood = boards(), rug = carpet(), light = { house: this.house, screen: this.screen, tint: this.tint }
    this.own = [wood, rug]
    const face_ = litMaterial({ ...light, cloth: rug, span: 2.4, gloss: .95 })
    this.floor = litMaterial({ ...light, cloth: wood, span: 2 * lane.half, gloss: .13, shine: .9 })
    this.glossy(this.floor)
    this.room = lit('bowl-room', face_); this.fit = lit('bowl-fit', face_); this.back = lit('bowl-back', face_); this.wood = lit('bowl-lanes', this.floor)
    this.wood.renderOrder = -3
    this.group.add(this.room, this.fit, this.back, this.wood)
    this.mirror = new T.Group()
    this.mirror.scale.y = -1
    this.group.add(this.mirror)
    this.reflection()
    const picture = mural()
    this.own.push(picture)
    this.sign = new T.MeshBasicMaterial({ map: picture, fog: false })
    for (const to of [this.group, this.mirror]) {
      const p = new T.Mesh(new T.PlaneGeometry(2 * X, mask.y1 - mask.y0), this.sign)
      p.position.set(0, (mask.y0 + mask.y1) / 2, mask.z + .012)
      to.add(p)
    }
    this.neon()
    // Pins: those of the lane one looks at are finer than the rest.
    const pinPaint = litMaterial({ house: this.pinHouse, screen: this.pinScreen, tint: this.tint, shine: .8, round: true })
    this.steel = litMaterial(light)
    const many = (name, count, paint, to = this.group) => { const m = new T.InstancedMesh(lit(name, paint).geometry, paint, count); m.frustumCulled = false; to.add(m); return m }
    this.pins = many('bowl-pinlow', 60, pinPaint); this.fine = many('bowl-pin', 10, pinPaint)
    const back = many('bowl-pinlow', 60, pinPaint, this.mirror)
    this.shown = new T.InstancedBufferAttribute(new Float32Array(60 * 16), 16)
    back.instanceMatrix = this.shown
    this.rakes = many('bowl-rake', lanes, this.steel); this.setters = many('bowl-setter', lanes, this.steel)
    // Six balls that run, and what they look like from below.
    const sphere = new T.SphereGeometry(ballSize, 28, 18), n = sphere.attributes.position.count, fill = (v, k) => new T.BufferAttribute(Float32Array.from({ length: n * k }, (_, i) => v[i % k]), k)
    sphere.setAttribute('color', fill([1, 1, 1], 3)); sphere.setAttribute('finish', fill([0, .07, 0], 3)); sphere.setAttribute('light', fill([.62, .6, .57, .6], 4))
    this.skins = colors.map((color, i) => {
      const map = canvas(256, 128, (c, w, h) => {
        c.fillStyle = color; c.fillRect(0, 0, w, h)
        // Clouds of a second colour, as in poured resin.
        for (let k = 0; k < 46; k++) { const x = k * 83.7 % w, y = k * k * 7.1 % h, r = 6 + k % 5 * 5; c.strokeStyle = ['#ffffff30', '#00000038', ['#ffd0e0', '#ffe39a', '#b4ffd0', '#9fd0ff', '#d49cff'][i] + '66'][k % 3]; c.lineWidth = 3 + k % 4 * 2; for (const o of [-w, 0, w]) { c.beginPath(); c.moveTo(x + o - r, y); c.bezierCurveTo(x + o, y - r, x + o + r * .5, y + r, x + o + r * 1.8, y - r * .3); c.stroke() } }
        c.fillStyle = '#0b0b10'
        for (const [x, y] of [[122, 58], [134, 58], [128, 71]]) { c.beginPath(); c.ellipse(x, y, 4.6, 4, 0, 0, 7); c.fill() }
        c.fillStyle = '#fff8ea'; c.font = '900 15px ' + face; c.textAlign = 'center'; c.fillText([8, 10, 12, 14, 15][i], 128, 94)
      }, true)
      this.own.push(map)
      return Object.assign(litMaterial({ ...light, house: this.pinHouse, shine: 1.1, round: true }), { map })
    })
    this.lanes = Array.from({ length: lanes }, (_, t) => {
      const ball = new T.Mesh(sphere, this.skins[t % 5]), below = new T.Mesh(sphere, this.skins[t % 5]), rest = new T.Mesh(sphere, this.skins[t % 5])
      ball.visible = below.visible = false
      this.group.add(ball, rest); this.mirror.add(below)
      rest.position.set(plan.pairs[t >> 1] + (t & 1 ? .055 : -.055), plan.rack.top + .035, plan.rack.z - (t & 1 ? .20 : .22))
      rest.visible = !(t & 1)
      return new LaneView(this, t, { ball, below, rest })
    })
    this.boards()
    this.places = []
    this.wide = plan.seats
  }
  // The more flatly one looks at the boards, the more they mirror.
  glossy(m) {
    const before = m.onBeforeCompile
    m.transparent = true
    m.onBeforeCompile = s => {
      before(s)
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a=mix(.93,.60,pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.));\n#include <opaque_fragment>')
    }
    const key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => key + 'lane'
  }
  // What the boards reflect besides pins and balls: ceiling, lamps and walls in a few plain sheets.
  reflection() {
    const at_ = [], color = [], c = new T.Color(), sheet = (a, b, d, e, s, k = 1) => { c.set(s).multiplyScalar(k); for (const v of [a, b, d, a, d, e]) { at_.push(...v); color.push(c.r, c.g, c.b) } }
    const across = (z0, z1, y0, y1, s, k, x = X) => sheet([-x, y0, z0], [x, y0, z0], [x, y1, z1], [-x, y1, z1], s, k)
    const step = (foul + .3 - mask.z) / 5
    for (let i = 0; i < 5; i++) { const z = foul + .3 - i * step; across(z, z - step, ceilingLow, ceilingLow + .34, '#d9b98c', .62); across(z - .05, z - .22, ceilingLow - .005, ceilingLow - .005, '#fff0cf', 1.6, X - .3) }
    across(Z, foul + .3, high, high, '#b99468', .5)
    across(mask.z, mask.z, mask.y1, ceilingLow + .4, '#22305c', .5)
    for (const s of [-1, 1]) sheet([s * X, 0, mask.z], [s * X, 0, Z], [s * X, high, Z], [s * X, high, mask.z], '#cdb68c', .5)
    for (let t = 0; t < lanes; t++) { const x = plan.laneX(t); sheet([x - .76, 0, plan.pitEnd], [x + .76, 0, plan.pitEnd], [x + .76, mask.y0, plan.pitEnd], [x - .76, mask.y0, plan.pitEnd], '#0c0c12'); sheet([x - .65, mask.y0, mask.z - .1], [x + .65, mask.y0, mask.z - .1], [x + .65, mask.y0, mask.z - .2], [x - .65, mask.y0, mask.z - .2], '#ffffff', 1.8) }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(at_, 3)); g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    this.pale = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })
    this.mirror.add(new T.Mesh(g, this.pale))
  }
  // Tubes along the lanes and around the picture, lit only by moonlight.
  neon() {
    const parts = [], paint = [], c = new T.Color(), tube = (x, y, z, w, h, d, s) => { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); parts.push(g.attributes.position.array); c.set(s); for (let i = 0; i < 36; i++) paint.push(c.r, c.g, c.b) }
    const long = foul - mask.z, mid = (foul + mask.z) / 2
    for (let t = 0; t < lanes; t++) for (const s of [-1, 1]) tube(plan.laneX(t) + s * (lane.half + lane.gutter + .03), .045, mid, .022, .02, long, t % 2 ? '#2fe6ff' : '#ff4fd0')
    tube(0, mask.y0 - .01, mask.z + .08, 2 * X, .03, .02, '#ff4fd0'); tube(0, mask.y1 + .08, mask.z + .1, 2 * X, .03, .02, '#2fe6ff')
    for (const s of [-1, 1]) for (const [y, k] of [[1.14, '#ffb43f'], [2.96, '#8f6bff']]) tube(s * (X - .03), y, (mask.z + Z) / 2, .02, .025, Z - mask.z, k)
    const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0))
    let n = 0
    for (const p of parts) { all.set(p, n); n += p.length }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(all, 3)); g.setAttribute('color', new T.Float32BufferAttribute(paint, 3))
    this.tubes = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
    this.neons = [this.group, this.mirror].map(to => { const m = new T.Mesh(g, this.tubes); to.add(m); return m })
  }
  // The screens over the lanes and the board of the day.
  boards() {
    const { screens: s, board: b } = plan, sheet = (w, h, W, H, x, y, z, yaw) => {
      const map = canvas(W, H, () => {}), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, fog: false }))
      m.position.set(x, y, z); m.rotation.y = yaw
      this.group.add(m)
      return { map, c: map.image.getContext('2d'), key: '' }
    }
    for (const l of this.lanes) l.paper = sheet(s.w, s.h, 480, 269, l.x, s.y, s.z + .012, 0)
    this.list = sheet(b.w, b.h, 640, 287, -X + .10, b.y, b.z, Math.PI / 2)
    const labels = [['受付・貸し靴', plan.desk.x - .02, 2.16, plan.desk.z, -Math.PI / 2, 1.7, .32, '#fff6dc', '#c62f2b']]
    for (const r of plan.houseBalls) ['14・15ポンド', '11・12ポンド', '8・10ポンド'].forEach((t, j) => labels.push([t, r.x + .16 - j * .16 + .112, .20 + j * .31 - .055, r.z, Math.PI / 2, .30, .055, '#2c1c14', '#fff8e8']))
    for (const [t, x] of [['投げる前に、となりを見よう', 5.2], ['専用の靴に、はきかえよう', -5.2]]) labels.push([t, x, 1.88, Z - .085, Math.PI, 1.2, .34, '#2c1c14', '#fff8e8'])
    for (const [text, x, y, z, yaw, w, h, ink, paper] of labels) {
      const map = canvas(Math.round(320 * w), Math.round(320 * h), (c, W, H) => { c.fillStyle = paper; c.fillRect(0, 0, W, H); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; let size = H * .72; do c.font = `800 ${size}px ` + face; while (c.measureText(text).width > W * .94 && (size -= 1) > 6); c.fillText(text, W / 2, H * .54) })
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, fog: false, side: yaw === -Math.PI / 2 ? T.DoubleSide : T.FrontSide }))
      m.position.set(x, y, z); m.rotation.y = yaw
      this.group.add(m)
      ;(this.papers ??= []).push(m.material)
      if (yaw === -Math.PI / 2) for (const q of [-1, 1]) { const wire = new T.Mesh(new T.BoxGeometry(.012, high - y - h / 2, .012), this.steelWire ??= new T.MeshBasicMaterial({ color: '#4a3a30', fog: false })); wire.position.set(x, (high + y + h / 2) / 2, z + q * .7); this.group.add(wire) }
    }
  }
  drawList(top) {
    const wait = moonWait(this.now()), key = JSON.stringify(top) + wait + (this.dark > .5)
    if (key === this.list.key) return
    this.list.key = key
    const { c, map } = this.list, w = 640, h = 287
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#14264f'); g.addColorStop(1, '#0b1330')
    c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.textBaseline = 'middle'; c.textAlign = 'left'
    c.fillStyle = '#ffd76a'; c.font = '900 31px ' + face; c.fillText('きょうのハイスコア', 26, 33)
    c.textAlign = 'right'; c.fillStyle = '#b9c9f5'; c.font = '700 17px ' + face; c.fillText('10フレーム・ガターよけなし', w - 24, 35)
    for (let i = 0; i < 5; i++) {
      const y = 76 + i * 35, e = top[i]
      c.fillStyle = i % 2 ? '#ffffff0a' : '#ffffff14'; c.fillRect(20, y - 16, w - 40, 32)
      c.textAlign = 'left'; c.fillStyle = ['#ffd76a', '#dfe6f2', '#e9a66a', '#9fb0dd', '#9fb0dd'][i]; c.font = '900 23px ' + face; c.fillText(String(i + 1), 34, y + 1)
      c.fillStyle = e ? '#fff8ea' : '#7f8fbd'; c.font = '700 22px ' + face; c.fillText(e ? e.name : 'まだいません', 72, y + 1, 400)
      if (e) { c.textAlign = 'right'; c.font = '900 26px ' + face; c.fillText(String(e.score), w - 36, y + 1) }
    }
    c.textAlign = 'center'; c.fillStyle = '#c6a4ff'; c.font = '700 19px ' + face
    c.fillText(this.dark > .5 ? '☾ ただいま、ムーンライトタイム' : '☾ ムーンライトタイムまで、あと' + wait + '分', w / 2, h - 22)
    map.needsUpdate = true
  }
  hide(i) { put.compose(at.set(0, -9, 0), still, none); this.pins.setMatrixAt(i, put) }
  setPin(t, i, m) {
    const k = t * 10 + i
    m.toArray(this.shown.array, k * 16)
    if (t === this.focus) { this.fine.setMatrixAt(i, m); this.hide(k) } else this.pins.setMatrixAt(k, m)
    this.moved = true
  }
  look(t) {
    if (this.focus === t) return
    this.focus = t
    for (const l of this.lanes) l.fresh = true
    if (t < 0) for (let i = 0; i < 10; i++) this.fine.setMatrixAt(i, put.compose(at.set(0, -9, 0), still, none))
    this.moved = true
  }
  tick(clock, dt, dark, camera) {
    this.clock = clock
    this.dark = dark
    this.house.value = 1 - .93 * dark
    this.screen.value = dark * 2.6
    this.pinHouse.value = 1.25 - .55 * dark
    this.pinScreen.value = dark * 1.5
    this.tint.value.setHSL(.70 + .10 * Math.sin(clock * .17), .86, .60)
    this.pale.color.setScalar(.16 + .84 * (1 - dark))
    this.sign.color.setScalar(1 - .25 * dark)
    this.tubes.color.setScalar(dark)
    for (const m of this.papers) m.color.setScalar(.35 + .55 * (1 - dark))
    for (const n of this.neons) n.visible = dark > .01
    if (camera) this.back.visible = camera.z < Z - 90
    for (const l of this.lanes) l.tick(clock, dt)
    if (this.moved) { this.moved = false; this.pins.instanceMatrix.needsUpdate = this.fine.instanceMatrix.needsUpdate = this.shown.needsUpdate = true }
    this.rakes.instanceMatrix.needsUpdate = this.setters.instanceMatrix.needsUpdate = true
  }
  dispose() {
    for (const m of this.own) m.dispose()
    for (const l of this.lanes) l.paper.map.dispose()
    this.list.map.dispose()
  }
}

export class LaneView {
  constructor(alley, t, parts) {
    Object.assign(this, { alley, t, x: plan.laneX(t), ...parts, view: null, act: null, fresh: true, pins: fullRack(), seen: null })
  }
  // `late`: seconds since the throw, when it is already under way. `from`: when the step was taken here.
  show(view, quiet, clock, { late = 0, from } = {}) {
    const last = view.last, was = this.view
    this.view = view
    if (last && last.n !== this.seen && !quiet) {
      const film = roll(last.shot, last.pins, { bumpers: last.bumpers })
      this.act = { ...film, last, start: (from ?? clock) - late, told: false, rang: false, rolled: false, next: view.game.pins }
    } else if (!last || quiet) this.act = null
    if (!this.act) this.pins = view.game?.pins ?? fullRack()
    this.seen = last?.n ?? null
    if (was?.phase !== view.phase || quiet) this.fresh = true
    this.paper.key = ''
  }
  // Where the throw is: seconds since its first step, and since the last pin fell.
  get since() { return this.act ? this.alley.clock - this.act.start : Infinity }
  get after() { return this.act ? this.since - letGoAt - this.act.time : Infinity }
  get busy() { return this.after < clearing / 1000 }
  // Whose turn it looks like: whoever has just thrown stays until the pins are down.
  get bowler() {
    const { view } = this
    if (!view?.game || view.phase === 'over' && !this.busy || view.phase === 'wait') return -1
    return this.act && this.after < .9 ? this.act.last.s : view.phase === 'over' ? -1 : view.game.turn
  }
  stage() { return !this.act ? 'ready' : this.since < letGoAt ? 'walk' : this.after < 0 ? 'roll' : this.busy ? 'clear' : 'ready' }
  // Position of the ball in the room, while it is on its way.
  where() {
    const { act } = this
    if (!act || this.since < letGoAt) return null
    const f = (this.since - letGoAt) * rate, i = Math.min(Math.floor(f), act.way.length / 5 - 1), j = Math.min(i + 1, act.way.length / 5 - 1), k = Math.min(1, f - i), w = act.way
    return { x: this.x + w[i * 5] + (w[j * 5] - w[i * 5]) * k, y: w[i * 5 + 1], z: foul + w[i * 5 + 2] + (w[j * 5 + 2] - w[i * 5 + 2]) * k, ux: w[i * 5 + 3], uz: w[i * 5 + 4], gone: w[i * 5 + 1] < -.5 }
  }
  tick(clock, dt) {
    const { act, alley, t } = this, after = this.after, c = Math.max(0, after)
    // The ball: rolling, in a hand, or waiting in the rack.
    const w = this.where()
    if (w && !w.gone && after < 0) {
      const { ball, below } = this, drop = Math.max(0, 1 - (this.since - letGoAt) * 7)
      ball.visible = true
      if (ball.material !== alley.skins[act.last.shot.ball]) ball.material = below.material = this.rest.material = alley.skins[act.last.shot.ball]
      ball.position.set(w.x, w.y + .10 * drop * drop, w.z)
      const s = Math.hypot(w.ux, w.uz)
      if (s > .01) ball.quaternion.premultiply(turn.setFromAxisAngle(at.set(w.uz / s, 0, -w.ux / s), s / ballSize * dt))
      below.visible = true
      below.position.copy(ball.position); below.quaternion.copy(ball.quaternion)
      this.rest.visible = false
    } else if (!this.held) this.ball.visible = this.below.visible = false
    if (act && c > 1.5 && !this.rest.visible && !this.held) { this.rest.visible = true; this.rolling = clock }
    if (this.rolling) { const k = ease((clock - this.rolling) / 1.1); this.rest.position.z = plan.rack.z - .62 + .40 * k + (t & 1 ? .02 : 0); this.rest.rotation.x = k * 4; if (k >= 1) this.rolling = 0 }

    // The machine: rake down, what stands is lifted, what lies is swept away, then the next pins.
    const rake = ease((c - .1) / .35) * (1 - ease((c - 2.75) / .35)), sweep = ease((c - .95) / .55) * (1 - ease((c - 1.65) / .5)), rz = foul + lane.head + .55 - sweep * 1.75
    alley.rakes.setMatrixAt(t, put.compose(at.set(this.x, act ? .95 - .95 * rake : .95, rz), still, one))
    const kept = act && !(act.last.foul || act.next.length === 10 && act.left.length !== 10) ? act.left : [], grip = kept.length ? ease((c - .35) / .3) * (1 - ease((c - .75) / .3)) : 0, set = ease((c - 1.95) / .4) * (1 - ease((c - 2.55) / .35))
    const down = act ? Math.max(grip, set) : 0
    alley.setters.setMatrixAt(t, put.compose(at.set(this.x, 1.06 - .60 * down, foul + lane.head - .42), still, one))
    if (!act) { if (this.fresh) { this.fresh = false; this.stand(this.pins, 0) } return this.draw(clock) }
    if (after < 0) {
      const i = Math.min(Math.max(0, Math.round((this.since - letGoAt) * rate)), act.frames.length - 1), f = this.since < letGoAt ? null : act.frames[i]
      if (f) this.pose(f)
      else if (this.fresh || act.drawn !== -1) { act.drawn = -1; this.fresh = false; this.stand(act.last.pins, 0) }
    } else if (after < clearing / 1000 + .1) {
      if (c < 1.95) {
        // Fallen pins ride before the rake into the pit.
        const f = act.frames.at(-1), lifted = kept.length ? ease((c - .62) / .35) * .52 : 0
        this.pose(f ?? null, (i, p, v) => {
          if (kept.some(k => k[0] === p[0])) v.y += lifted
          else if (c > .9) { const push = rz - .10; if (v.z > push) v.z = push; if (v.z < plan.deckEnd - .03) v.y = Math.min(v.y, -.20); if (sweep > .97 || c > 1.4) v.y = -9 }
          else if (!f && !kept.length) return
        })
      } else {
        const lowered = 1 - ease((c - 1.95) / .5)
        this.stand(kept.length ? kept : act.next, lowered * .60)
      }
    } else {
      this.stand(act.next, 0)
      this.pins = act.next
      this.act = null
    }
    this.draw(clock)
  }
  stand(pins, lift) {
    for (let i = 0; i < 10; i++) {
      const p = pins.find(q => q[0] === i)
      if (p) put.compose(at.set(this.x + p[1] / 1000, lift, foul + p[2] / 1000), still, one)
      else put.compose(at.set(0, -9, 0), still, none)
      this.alley.setPin(this.t, i, put)
    }
  }
  pose(f, change) {
    const { last } = this.act, seen = new Set()
    last.pins.forEach((p, k) => {
      const j = k * 7
      if (f) { at.set(this.x + f[j], f[j + 1], foul + f[j + 2]); turn.set(f[j + 3], f[j + 4], f[j + 5], f[j + 6]) } else { at.set(this.x + p[1] / 1000, .1473, foul + p[2] / 1000); turn.identity() }
      change?.(k, p, at)
      put.compose(at, turn, one).multiply(m2.makeTranslation(up))
      this.alley.setPin(this.t, p[0], put)
      seen.add(p[0])
    })
    if (seen.size < 10) for (let i = 0; i < 10; i++) if (!seen.has(i)) this.alley.setPin(this.t, i, put.compose(at.set(0, -9, 0), still, none))
  }
  // The ball in the hand of `p`; called every frame for whoever stands on the lane.
  carry(p, time, ball) {
    const s = p && bowlingOf(p, time)
    this.held = !!s && (p.bowl.at === null || time - p.bowl.at < letGoAt)
    if (!this.held) return
    const h = inHand(p, s)
    this.ball.visible = this.below.visible = true
    if (ball !== undefined && this.ball.material !== this.alley.skins[ball]) this.ball.material = this.below.material = this.rest.material = this.alley.skins[ball]
    this.ball.position.set(h.x, h.y, h.z + 90)
    this.below.position.copy(this.ball.position)
    if (this.t % 2 === 0 || !this.rolling) this.rest.visible = false
  }
  // What has just happened, in one word.
  word() {
    const { last } = this.act ?? {}
    if (!last) return ''
    const frame = this.view.game.frames[last.s]?.[last.f] ?? [], mark = marks(frame, [], last.f === this.view.length - 1)[last.i]
    if (last.foul) return 'ファウル'
    if (mark === 'X') return cheers[Math.max(1, Math.min(12, last.row))]
    if (mark === '/') return 'スペア！'
    if (last.gutter) return 'ガター'
    return last.pins.length === 10 && split(last.left) ? 'スプリット' : last.down || !last.i ? last.down + '本' : 'ミス'
  }
  draw(clock) {
    const { view, alley, paper } = this, after = this.after, big = this.act && after > .15 && after < 2.6 ? this.word() : '', shown = this.act && after < .15
    const key = big + shown + (view?.phase ?? '') + this.bowler + (view?.rev ?? view?.game?.n ?? '') + (big && Math.floor(clock * 4) % 2) + (view?.game ? '' : moonWait(alley.now()))
    if (key === paper.key) return
    paper.key = key
    const { c, map } = paper, w = 480, h = 269
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#173a6d'); g.addColorStop(1, '#0a1733')
    c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.textBaseline = 'middle'
    c.fillStyle = '#c62f2b'; c.beginPath(); c.roundRect(10, 9, 42, 36, 8); c.fill()
    c.fillStyle = '#fff6dc'; c.textAlign = 'center'; c.font = '900 28px ' + face; c.fillText(String(this.t + 1), 31, 28)
    const seats = view?.seats?.map((p, i) => p && { p, i }).filter(Boolean) ?? []
    if (!view?.game) {
      c.textAlign = 'left'; c.font = '900 22px ' + face; c.fillText(place, 64, 28)
      c.textAlign = 'center'; c.fillStyle = '#ffd76a'; c.font = '900 40px ' + face
      c.fillText(seats.length ? 'まもなくスタート' : 'あいています', w / 2, 118)
      c.fillStyle = '#d9e6ff'; c.font = '700 21px ' + face
      c.fillText(seats.length ? seats.map(({ p }) => nameOf(p)).join('・') : 'ボールの台の前で、投げられます', w / 2, 172, w - 30)
      c.fillStyle = '#c6a4ff'; c.font = '700 17px ' + face; c.fillText('☾ 毎時30分から、ムーンライトタイム', w / 2, 234)
      map.needsUpdate = true
      return
    }
    const { frames, notes } = view.game, n = view.length, tall = Math.min(52, 208 / Math.max(2, seats.length)), name = 92, total = 54, cell = (w - name - total - 16) / n
    c.font = '700 14px ' + face
    for (let f = 0; f < n; f++) { c.fillStyle = '#9fb6e6'; c.fillText(String(f + 1), 8 + name + (f + .5) * cell, 46) }
    seats.forEach(({ p, i }, r) => {
      const y = 57 + r * (tall + 1), on = i === this.bowler
      // Until the pins are down nobody knows the result.
      const own = shown && this.act.last.s === i ? frames[i].map((v, f) => f === this.act.last.f ? v.slice(0, this.act.last.i) : v).filter((v, f) => f !== this.act.last.f || v.length) : frames[i], sums = totals(own, n)
      c.fillStyle = on ? '#ffd76a2e' : r % 2 ? '#ffffff0a' : '#ffffff14'; c.fillRect(6, y, w - 12, tall)
      if (on) { c.fillStyle = '#ffd76a'; c.fillRect(6, y, 5, tall) }
      c.textAlign = 'left'; c.fillStyle = on ? '#fff0c0' : '#dfe8ff'; c.font = '800 17px ' + face; c.fillText(nameOf(p), 16, y + tall / 2, name - 12)
      c.textAlign = 'center'
      for (let f = 0; f < n; f++) {
        const x = 8 + name + f * cell
        c.strokeStyle = '#ffffff30'; c.lineWidth = 1; c.strokeRect(x, y + 2, cell, tall - 4)
        if (own[f]) { c.fillStyle = '#fff'; c.font = `800 ${Math.min(16, cell * .46)}px ` + face; const list = marks(own[f], notes[i][f], f === n - 1); list.forEach((m, k) => c.fillText(m, x + cell * (list.length > 2 ? .2 + k * .3 : list.length > 1 ? .28 + k * .44 : m === 'X' ? .72 : .28), y + tall * .30)) }
        if (sums[f] != null) { c.fillStyle = '#a8d8ff'; c.font = `800 ${Math.min(18, cell * .5)}px ` + face; c.fillText(String(sums[f]), x + cell / 2, y + tall * .72, cell - 2) }
      }
      c.fillStyle = '#ffd76a'; c.font = '900 25px ' + face; c.fillText(String(current(own, n)), w - total / 2 - 8, y + tall / 2, total)
    })
    if (big) {
      c.fillStyle = '#0a1230cc'; c.fillRect(0, 70, w, 140)
      const good = /ストライク|ダブル|ターキー|スペア|パーフェクト/.test(big)
      let size = 86
      do c.font = `900 ${size}px ` + face; while (c.measureText(big).width > w - 40 && (size -= 2) > 20)
      c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = good ? '#c62f2b' : '#27407c'; c.strokeText(big, w / 2, 142)
      c.fillStyle = good && Math.floor(clock * 4) % 2 ? '#fff' : good ? '#ffe27a' : '#e7efff'; c.fillText(big, w / 2, 142)
    }
    map.needsUpdate = true
  }
}
export const nameOf = p => p.npc !== undefined ? residents[p.npc].name : p.name ?? 'ゲスト'
export { surroundings, richGeometry }
