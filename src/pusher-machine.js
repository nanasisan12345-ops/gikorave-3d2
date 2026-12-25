// The medal pusher in the middle of the game corner: one cabinet for four players. Every
// side has its own sliding table, paw, screen and medals. Motion is in pusher.js.
import { T, canvas, lampTex } from './art.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { Board } from './treasure-board.js'
import { islands } from './islands.js'
import { bells, bonus } from './pusher-bonus.js'
import { Pusher, field, gate, giant, medal, most, nozzle, prizes, stroke } from './pusher.js'

const up = new T.Vector3(0, 1, 0)
// A plain medal for the three sides nobody plays at. The side in use shows the struck ones
// of tools/blender/corner.py: milled edge, paw above, cat below.
function disc(r, t, n) {
  const ring = [[0, t], [r * .70, t], [r * .74, t * .82], [r * .90, t * .82], [r * .94, t], [r, t * .72], [r, t * .2], [r * .96, 0]]
  const geo = new T.LatheGeometry(ring.map(([a, b]) => new T.Vector2(a, b)).reverse(), n), k = geo.attributes.position.count
  const color = new T.Color('#e6bd62'), c = new Float32Array(k * 3), f = new Float32Array(k * 3)
  for (let i = 0; i < k; i++) { c.set([color.r, color.g, color.b], i * 3); f.set([1, .26, 0], i * 3) }
  geo.setAttribute('color', new T.BufferAttribute(c, 3))
  geo.setAttribute('finish', new T.BufferAttribute(f, 3))
  return geo
}
let shapes, struck, gold, blot, bellLook
const railY = 1.178, bellX = i => (i - (bells - 1) / 2) * .15
// What the brass sees from inside the cabinet: dark blue walls, the white light under the
// canopy, the tubes on both sides and the player's bright front.
const cabinet = () => {
  const map = canvas(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    for (const [y, s] of [[0, '#f3e6d2'], [.2, '#cdb798'], [.36, '#96806f'], [.47, '#4a3f5c'], [.56, '#2c2234'], [1, '#17121c']]) g.addColorStop(y, s)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const glow = (x, y, a, b, s) => {
      for (const at of [x - w, x, x + w]) {
        const r = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        r.addColorStop(0, s); r.addColorStop(.5, s); r.addColorStop(1, 'rgba(255,240,220,0)')
        c.save(); c.translate(at, y); c.scale(a, b); c.fillStyle = r; c.fillRect(-1, -1, 2, 2); c.restore()
      }
    }
    // Narrow lights with dark between them: that contrast is what makes metal look like metal.
    // The player looks down at the table: what a flat medal shows is the lit wall behind it.
    glow(128, 74, 74, 13, '#fffaf0'); glow(128, 50, 60, 6, '#fff1d6'); glow(384, 40, 70, 12, '#ffe9c8'); glow(256, 12, 200, 7, '#fff4e0')
    glow(20, 88, 7, 44, '#ff8fb0'); glow(236, 88, 7, 44, '#ff8fb0'); glow(300, 92, 8, 40, '#9fdcff'); glow(470, 92, 8, 40, '#9fdcff')
    glow(128, 104, 60, 7, '#ffcf8a')
  }, true)
  map.mapping = T.EquirectangularReflectionMapping
  return map
}
const part = v => v - Math.floor(v)
const icons = { seven: '7', giant: '●', crown: '♛', fish: '魚', paw: '肉', bell: '鈴', none: '−' }
const inks = { seven: '#ffcf3d', giant: '#ffb23d', crown: '#ff8fb0', fish: '#ff9a4a', paw: '#8fe8c4', bell: '#ffd65c', none: '#8a93b8' }
const font = size => '800 ' + size + 'px "Yu Gothic",Meiryo,sans-serif'
// The strip above the map: where the cat is, three drums, and what waits at the end. Drawn
// only when something changes.
export const strip = { w: 1080, h: 138 }
export function drawScreen(c, w, h, look) {
  c.fillStyle = '#0c1030'
  c.fillRect(0, 0, w, h)
  const { drums, text, lit } = look
  if (look.alarm) {
    c.fillStyle = '#7d0a12'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffd23f'
    for (let x = -h; x < w; x += 76) for (const [a, b] of [[0, 20], [h - 20, h]]) { c.beginPath(); c.moveTo(x, b); c.lineTo(x + 38, b); c.lineTo(x + 58, a); c.lineTo(x + 20, a); c.fill() }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(66); c.fillStyle = '#ffffff'; c.fillText('揺れを感知しました', w / 2, h / 2 + 3, w * .9)
    return
  }
  if (look.bonus) return drawBonus(c, w, h, look.bonus)
  if (look.left) {
    const side = (x, [title, line], ink) => {
      c.textAlign = 'center'; c.textBaseline = 'middle'
      c.fillStyle = '#b9c4f2'; c.font = font(33); c.fillText(title, x, h * .29, 325)
      c.fillStyle = ink; c.font = font(55); c.fillText(line, x, h * .69, 325)
    }
    side(174, look.left, '#8ff0b4')
    side(w - 174, look.right, '#ffd65c')
    c.save()
    c.translate(w / 2 - 192, 0)
    drawDrums(c, 384, h, drums, text, lit)
    c.restore()
    return
  }
  drawDrums(c, w, h, drums, text, lit)
}
// While the bonus runs the strip belongs to it: the time that is left, how many in a row, what
// has come so far, and a bar that grows shorter.
function drawBonus(c, w, h, { left, whole, chain, medals }) {
  const hurry = left <= 5
  c.fillStyle = hurry ? '#6b0f22' : '#5a1244'
  c.fillRect(0, 0, w, h)
  c.textBaseline = 'middle'; c.textAlign = 'center'
  const word = (text, x, y, size, ink, wide) => { c.font = font(size); c.lineJoin = 'round'; c.lineWidth = size * .16; c.strokeStyle = '#2a0620'; c.strokeText(text, x, y, wide); c.fillStyle = ink; c.fillText(text, x, y, wide) }
  word('のこり', 82, 58, 34, '#ffd9ec', 120)
  word(Math.ceil(left) + '秒', 226, 56, 76, hurry ? '#ff8d7a' : '#ffffff', 170)
  if (chain > 1) word(chain + '連続！', w / 2 + 10, 57, 74, '#8dff9a', 360)
  else word('ボーナスタイム', w / 2 + 10, 57, 50, '#ffe27a', 370)
  word('出た', w - 236, 58, 34, '#ffd9ec', 90)
  word(medals + '枚', w - 98, 56, 60, '#ffe27a', 180)
  c.fillStyle = '#2a0620'; c.beginPath(); c.roundRect(18, 108, w - 36, 20, 10); c.fill()
  c.fillStyle = hurry ? '#ff6a55' : '#ffd23f'; c.beginPath(); c.roundRect(20, 110, Math.max(16, (w - 40) * Math.min(1, left / Math.max(bonus.time, Math.min(whole, left)))), 16, 8); c.fill()
}
function drawDrums(c, w, h, drums, text, lit) {
  if (text) {
    c.fillStyle = lit ? '#ffd65c' : '#8ff0b4'
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 52px "Yu Gothic",Meiryo,sans-serif'
    c.fillText(text, w / 2, h / 2 + 3, w * .92)
    return
  }
  drums.forEach((d, i) => {
    const x = w * (.18 + i * .32)
    c.fillStyle = lit ? '#fff3c4' : '#f4f1ff'
    c.beginPath(); c.roundRect(x - 50, 9, 100, h - 18, 14); c.fill()
    const y = h / 2
    if (d === 'paw') {
      c.fillStyle = '#e2708c'
      for (const [a, b, p, q] of [[0, 14, 22, 17], [-27, -7, 8, 11], [-10, -23, 9, 12], [10, -23, 9, 12], [27, -7, 8, 11]]) { c.beginPath(); c.ellipse(x + a, y + b, p, q, 0, 0, 7); c.fill() }
    } else if (d === 'fish') {
      c.fillStyle = '#ee7a2c'
      c.beginPath(); c.ellipse(x - 5, y, 26, 15, 0, 0, 7); c.fill()
      c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x + 36, y - 15); c.lineTo(x + 36, y + 15); c.fill()
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 18, y - 3, 4, 0, 7); c.fill()
    } else if (d === 'crown') {
      c.fillStyle = '#d9a021'
      c.beginPath(); c.moveTo(x - 29, y + 20); c.lineTo(x - 34, y - 17); c.lineTo(x - 13, y - 1); c.lineTo(x, y - 25); c.lineTo(x + 13, y - 1); c.lineTo(x + 34, y - 17); c.lineTo(x + 29, y + 20); c.fill()
    } else if (d === 'bell') {
      c.fillStyle = '#e8a91c'; c.beginPath(); c.arc(x, y + 5, 28, 0, 7); c.fill()
      c.strokeStyle = '#e8a91c'; c.lineWidth = 6; c.beginPath(); c.arc(x, y - 28, 8, 0, 7); c.stroke()
      c.strokeStyle = '#fff0b8'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 27, y + 2); c.lineTo(x + 27, y + 2); c.stroke()
      c.strokeStyle = '#4a1d10'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x, y + 29); c.stroke(); c.lineCap = 'butt'
      c.fillStyle = '#4a1d10'; c.beginPath(); c.arc(x, y + 13, 6, 0, 7); c.fill()
    } else if (d === 'giant') {
      c.fillStyle = '#e0a126'; c.beginPath(); c.arc(x, y, 31, 0, 7); c.fill()
      c.strokeStyle = '#fff0b8'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 23, 0, 7); c.stroke()
      c.fillStyle = '#fff0b8'; c.font = '800 24px "Yu Gothic",Meiryo,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('大', x, y + 2)
    } else {
      c.fillStyle = d === 'seven' ? '#d11f33' : '#9aa2c4'
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 66px Georgia,serif'
      c.fillText(d === 'seven' ? '7' : '−', x, y + 4)
    }
  })
}
export { icons, inks }

let sign, live
const drawSign = (c, w, h, text) => {
  c.clearRect(0, 0, w, h)
  c.font = '900 84px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
  c.lineWidth = 26; c.strokeStyle = '#063b1c'; c.strokeText(text, w / 2, h / 2 + 4, w - 30)
  c.lineWidth = 12; c.strokeStyle = '#ffffff'; c.strokeText(text, w / 2, h / 2 + 4, w - 30)
  c.fillStyle = '#12b83e'; c.fillText(text, w / 2, h / 2 + 4, w - 30)
}
const cheerSign = () => sign ??= canvas(384, 128, (c, w, h) => drawSign(c, w, h, '通った！'), true)
// In the bonus the sign says how many in a row. Only one side is ever played at.
const liveSign = text => { live ??= canvas(384, 128, () => {}, true); drawSign(live.image.getContext('2d'), 384, 128, text); live.needsUpdate = true; return live }

class Side {
  group = new T.Group()
  constructor(q, seed) {
    this.q = q
    this.yaw = q * Math.PI / 2
    this.group.rotation.y = this.yaw
    let s = seed
    this.play = new Pusher(() => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296)
    this.slide = rich('pusher-slide')
    this.pawLook = richMaterial()
    this.paw = rich('pusher-gate', this.pawLook)
    this.paw.position.set(0, gate.y, gate.z)
    // The large ring of the bonus takes its place.
    this.big = rich('pusher-ring', this.pawLook)
    this.big.position.copy(this.paw.position)
    this.big.visible = false
    this.rail = rich('pusher-rail')
    this.rail.position.set(0, railY, field.back + .012)
    this.bells = new T.InstancedMesh(richGeometry('pusher-bell'), bellLook ??= richMaterial(), bells)
    this.bells.frustumCulled = false
    this.bells.position.copy(this.rail.position)
    this.shine = Array(bells).fill(0)
    this.lit = 0
    this.ringing = 0
    shapes ??= [disc(medal.r, medal.t, 18), disc(giant.r, giant.t, 32)]
    struck ??= ['pusher-medal', 'pusher-giant'].map(richGeometry)
    gold ??= richMaterial({ envMap: cabinet(), envMapIntensity: 1.7 })
    this.coins = [new T.InstancedMesh(shapes[0], gold, most + 60), new T.InstancedMesh(shapes[1], gold, 24)]
    for (const c of this.coins) { c.frustumCulled = false; c.setColorAt(0, new T.Color()) }
    // The soft dark rim where a medal touches what it lies on.
    blot ??= new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: canvas(64, 64, c => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      for (const [r, a] of [[0, .55], [.68, .55], [.78, .32], [.9, .1], [1, 0]]) g.addColorStop(r, 'rgba(14,8,10,' + a + ')')
      c.fillStyle = g
      c.fillRect(0, 0, 64, 64)
    }) })
    this.shade = new T.InstancedMesh(new T.PlaneGeometry(2.7, 2.7).rotateX(-Math.PI / 2), blot, most + 84)
    this.shade.frustumCulled = false
    this.dish = this.serve(s)
    // The spout with the next medal between its lips, a light where that one will land and
    // another that goes with the medal on its way down.
    this.spout = rich('pusher-spout')
    this.spout.position.set(0, nozzle.y, nozzle.z)
    this.next = new T.Mesh(struck[0], gold)
    this.next.rotation.x = .62
    this.spout.add(this.next)
    const shine = (size, flat) => {
      const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: lampTex, color: '#ffc040', transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false }))
      if (flat) m.rotation.x = -Math.PI / 2
      m.renderOrder = 5
      m.visible = false
      return m
    }
    this.aimed = shine(.16, true)
    this.flare = shine(.42)
    this.flare.material.color.set('#4dff7a')
    this.waves = [0, 1].map(() => {
      const m = new T.Mesh(new T.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#7dff8f', transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }))
      m.visible = false
      m.renderOrder = 5
      return m
    })
    this.sparks = Array.from({ length: 12 }, (_, i) => { const m = shine(.05); m.material.color.set(i % 3 ? '#ffe27a' : '#8dff9a'); return m })
    this.cheer = new T.Mesh(new T.PlaneGeometry(.30, .10), new T.MeshBasicMaterial({ map: cheerSign(), transparent: true, depthWrite: false, depthTest: false, fog: false }))
    this.cheer.renderOrder = 7
    this.cheer.visible = false
    this.gleam = [this.flare, ...this.waves, ...this.sparks, this.cheer]
    this.trail = shine(.19)
    this.stars = Array.from({ length: bells }, (_, i) => { const m = shine(.17); m.position.set(bellX(i), railY - .042, field.back + .03); return m })
    this.spout.visible = false
    const map = this.map = canvas(strip.w, strip.h, () => {})
    this.screen = new T.Mesh(new T.PlaneGeometry(1.15, .147), new T.MeshBasicMaterial({ map, fog: false }))
    this.screen.position.set(0, 1.719, field.back + .016)
    // Every side shows another island until somebody sits down and goes on with the own journey.
    this.board = new Board(q)
    this.hang(0, 0)
    this.group.add(this.slide, this.paw, this.big, this.rail, this.bells, ...this.stars, ...this.coins, this.shade, this.dish, this.spout, this.aimed, this.trail, ...this.gleam, this.screen, this.board.group)
    this.rest()
    this.draw()
  }
  // The handful in the dish on the deck.
  serve(seed) {
    const n = 15, heap = new T.InstancedMesh(struck[0], gold, n), deck = new T.Matrix4().makeRotationX(.23).setPosition(0, .952, 1.665), m = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1), at = new T.Vector3(), tone = new T.Color()
    for (let i = 0; i < n; i++) {
      const a = part(seed * .013 + i * .618), layer = i < 9 ? 0 : i < 13 ? 1 : 2, spread = [.225, .15, .05][layer]
      const x = layer ? (part(i * .39 + a) - .5) * 2 * spread : -.225 + (i % 5) * .112 + (i > 4 ? .056 : 0)
      at.set(-.30 + x, .0165 + layer * .0098, layer ? (a - .5) * .05 : i > 4 ? .037 : -.037)
      m.compose(at, q.setFromEuler(e.set((a - .5) * .16, i * 2.4, (part(a * 7) - .5) * .16)), one)
      heap.setMatrixAt(i, m.premultiply(deck))
      heap.setColorAt(i, this.tone(a * 6.28, tone))
    }
    return heap
  }
  // No two medals are worn alike: most are clean brass, some have gone dark or reddish.
  tone(turn, color) {
    const a = part(turn * 53.71), b = part(turn * 19.37), k = .80 + .24 * Math.sqrt(a)
    return color.setRGB(k, k * (.92 + .08 * b), k * (.76 + .26 * b))
  }
  // The whole cabinet gives way a little and swings back; the bells ring with it.
  shove(dir) { this.push = { dir, t: 0 }; this.jolt = 1 }
  rock(dt) {
    const p = this.push
    this.jolt = Math.max(0, (this.jolt ?? 0) - dt * .9)
    if (!p) return
    p.t += dt
    const a = p.dir * Math.exp(-p.t * 6.5) * Math.sin(p.t * 34), { group } = this.host
    this.home ??= group.position.clone()
    group.position.set(this.home.x + Math.cos(this.yaw) * a * .040, this.home.y, this.home.z - Math.sin(this.yaw) * a * .040)
    // It tips over the far foot of the side it is pushed to.
    group.rotation.set(-Math.sin(this.yaw) * a * -.010, 0, -Math.cos(this.yaw) * a * .010)
    if (p.t > .9) this.still()
  }
  still() {
    this.push = null
    this.jolt = 0
    if (this.home) { this.host.group.position.copy(this.home); this.host.group.rotation.set(0, 0, 0) }
  }
  alarm(on) { this.host.alarm = on }
  // Seven bells on their rail: the first n shine, a new one swings, and all of them in the bonus.
  hang(time, dt) {
    const m = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1), at = new T.Vector3(), color = new T.Color(), axis = new T.Vector3(0, 0, 1)
    this.shine.forEach((v, i) => {
      const on = this.ringing || i < this.lit, was = v
      v = this.shine[i] = on ? Math.max(0, (was || 1) - dt * .55) + 1e-3 : 0
      const swing = this.ringing ? .42 * Math.sin(time * 11 + i * .9) : (on ? .55 * v * v * Math.sin(v * 34) : 0) + .5 * (this.jolt ?? 0) ** 2 * Math.sin(time * 19 + i * .7), k = on ? 1.15 + v * .9 : .16
      q.setFromAxisAngle(axis, swing)
      this.bells.setMatrixAt(i, m.compose(at.set(bellX(i), 0, 0), q, one))
      this.bells.setColorAt(i, color.setRGB(k, k, on ? k : k * 1.5))
      const s = this.stars[i]
      s.visible = !!on && this.active
      s.material.opacity = this.ringing ? .34 + .22 * Math.sin(time * 9 + i * 1.3) : .16 + .8 * v
    })
    this.bells.instanceMatrix.needsUpdate = this.bells.instanceColor.needsUpdate = true
  }
  // Into the bonus and out of it. grown: how far the large ring has opened.
  fever(on) { this.play.wide = on; this.ringing = +on; this.grown = 0 }
  rest() { this.write({ text: 'ネコの宝島　〜' + islands[this.board.isle].name + '〜' }) }
  write(look) {
    drawScreen(this.map.image.getContext('2d'), strip.w, strip.h, look)
    this.map.needsUpdate = true
  }
  begin(saved, voyage) {
    if (saved) {
      const p = new Pusher(Math.random, saved)
      this.play = p
    }
    this.play.random = Math.random
    this.lit = 0
    this.shine.fill(0)
    this.active = true
    this.coins.forEach((c, i) => { c.geometry = struck[i] })
    // The lights turn with the side that is played.
    gold.envMapRotation.y = this.yaw
    this.spout.visible = true
    this.board.begin(voyage)
  }
  end() {
    this.active = false
    this.still()
    this.coins.forEach((c, i) => { c.geometry = shapes[i] })
    this.spout.visible = this.aimed.visible = this.trail.visible = false
    this.glad = 0
    this.fever(false)
    this.ring(0)
    this.lit = 0
    this.hang(0, 0)
    this.fresh = null
    this.board.end()
    this.rest()
    this.draw()
  }
  draw() {
    const m = new T.Matrix4(), at = new T.Vector3(), q = new T.Quaternion(), tilt = new T.Vector3(), one = new T.Vector3(1, 1, 1), spin = new T.Quaternion(), n = [0, 0], color = new T.Color(), over = new T.Quaternion(1, 0, 0, 0), lift = new T.Vector3(), flat = new T.Quaternion()
    let shades = 0
    for (const c of this.play.items) {
      const i = +c.big
      if (n[i] >= this.coins[i].instanceMatrix.count) continue
      // Nothing lies perfectly level, so every medal catches the light at its own angle.
      const tx = c.tx + .035 * Math.sin(c.turn * 37), tz = c.tz + .035 * Math.cos(c.turn * 23), lean = Math.hypot(tx, tz)
      q.setFromAxisAngle(up, c.turn)
      if (lean > .004) q.premultiply(spin.setFromAxisAngle(tilt.set(tx / lean, 0, tz / lean), Math.min(1.2, lean)))
      at.set(c.x, c.y, c.z)
      if (c.on) this.shade.setMatrixAt(shades++, m.compose(lift.set(c.x, c.y + .0007, c.z), flat, tilt.set(c.r, 1, c.r)))
      // Half of them show the cat.
      if (part(c.turn * 17.3) < .5) { at.add(lift.set(0, c.t, 0).applyQuaternion(q)); q.multiply(over) }
      this.coins[i].setColorAt(n[i], this.tone(c.turn, color))
      this.coins[i].setMatrixAt(n[i]++, m.compose(at, q, one))
    }
    n.forEach((k, i) => { this.coins[i].count = k; this.coins[i].instanceMatrix.needsUpdate = this.coins[i].instanceColor.needsUpdate = true })
    this.shade.count = shades
    this.shade.instanceMatrix.needsUpdate = true
    this.slide.position.z = this.play.face
    this.paw.position.x = this.big.position.x = this.play.gateX
  }
  passed(text) { this.glad = 1.1; this.gladAt = this.play.gateX; this.cheer.material.map = text ? liveSign(text) : cheerSign() }
  ring(dt) {
    const left = this.glad = Math.max(0, (this.glad ?? 0) - dt), t = 1 - left / 1.1, x = this.gladAt ?? 0
    this.pawLook.userData.glow.value = 1 + 3.2 * left * (.65 + .35 * Math.cos(t * 40))
    const { wide } = this.play, grown = this.grown = Math.min(1, (this.grown ?? 0) + dt * 2.2), leap = Math.sin(Math.min(1, t * 2.4) * Math.PI) * (left > 0)
    this.paw.visible = !wide
    this.big.visible = wide
    this.paw.scale.setScalar(1 + .34 * leap)
    // It springs open from the size of the small one.
    this.big.scale.setScalar((.5 + .5 * grown + .22 * Math.sin(grown * Math.PI)) * (1 + .12 * leap))
    const size = wide ? 1.7 : 1
    for (const m of this.gleam) m.visible = left > 0
    if (!left) return
    this.flare.position.set(this.play.gateX, gate.y + .01, gate.z + .05)
    this.flare.material.opacity = Math.max(0, 1 - t * 1.5)
    this.waves.forEach((m, i) => {
      const k = Math.max(0, Math.min(1, t * 1.7 - i * .28))
      m.position.set(this.play.gateX, gate.y, gate.z)
      m.scale.set((.07 + .24 * k) * size, 1, .05 + .17 * k)
      m.material.opacity = k > 0 ? (1 - k) * 1.1 : 0
    })
    this.sparks.forEach((m, i) => {
      const a = i / 12 * Math.PI * 2 + .3, k = Math.min(1, t * 1.3), far = .06 + .20 * (1 - (1 - k) ** 2) * (.75 + .25 * Math.sin(i * 7))
      m.position.set(x + Math.cos(a) * far * size, gate.y + .03 + Math.sin(a) * far * .62 - .10 * k * k, gate.z + .07)
      m.material.opacity = 1 - k
    })
    this.cheer.position.set(Math.max(-.40, Math.min(.40, x)), gate.y + .075 + .05 * Math.min(1, t * 3), gate.z + .10)
    this.cheer.scale.setScalar((wide ? 1.45 : 1) * Math.min(1, t * 7) * (1 + .12 * Math.max(0, 1 - t * 5)))
    this.cheer.material.opacity = Math.min(1, left * 4)
  }
  // One medal has just left the spout.
  shot(item) { this.fresh = item; this.kick = 1 }
  mouth(time, dt, hidden) {
    const k = this.kick = Math.max(0, (this.kick ?? 0) - dt * 5), f = this.fresh, x = this.spout.position.x
    this.spout.visible = !hidden
    this.spout.scale.set(1 + .10 * k, 1 - .14 * k, 1 + .10 * k)
    this.next.position.set(0, .010, .022 + .024 * (1 - k))
    this.aimed.visible = !hidden
    this.aimed.position.set(x, field.slide + .012, nozzle.z)
    this.aimed.material.opacity = .30 + .14 * Math.sin(time * 6)
    if (f && (f.on || f.y < field.slide + .02 || !this.play.items.includes(f))) this.fresh = null
    this.trail.visible = !!this.fresh
    if (this.fresh) this.trail.position.set(f.x, f.y + .012, f.z + .02)
  }
  tick() {}
  dispose() {
    if (this.gone) return
    this.gone = true
    this.map.dispose()
    this.board.dispose()
    for (const c of [...this.coins, this.shade, this.dish, this.bells]) c.dispose()
  }
}
export class PusherMachine {
  group = new T.Group()
  constructor() {
    this.group.name = 'ネコメダル'
    this.look = richMaterial()
    this.group.add(rich('pusher-body', this.look))
    this.sides = [0, 1, 2, 3].map(q => new Side(q, 1009 + q * 7919))
    for (const s of this.sides) s.host = this
    this.group.add(...this.sides.map(s => s.group))
    // Four red lamps under the canopy that only an alarm puts on.
    this.red = new T.MeshBasicMaterial({ map: lampTex, color: '#ff2a1c', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })
    this.lamps = this.sides.flatMap(s => [-1, 1].map(i => {
      const m = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), this.red)
      m.position.set(i * .62, 1.55, .92)
      m.visible = false
      s.group.add(m)
      return m
    }))
    this.great = rich('slot-medal')
    this.great.geometry.computeBoundingBox()
    const b = this.great.geometry.boundingBox
    this.great.scale.setScalar(.88 / (b.max.x - b.min.x))
    this.great.position.y = 3.68
    this.group.add(this.great)
  }
  tick(time) {
    this.great.rotation.y = time * (this.sides.some(s => s.ringing) ? 3 : .7)
    // The tubes of the cabinet breathe with the bonus.
    this.look.userData.glow.value = this.sides.some(s => s.ringing) ? 1.45 + .55 * Math.sin(time * 6) : this.alarm ? .5 : 1
    const beat = this.alarm ? .5 - .5 * Math.cos(time * 9) : 0
    for (const m of this.lamps) m.visible = !!this.alarm
    this.red.opacity = .15 + .75 * beat
  }
}
export { prizes, stroke }
