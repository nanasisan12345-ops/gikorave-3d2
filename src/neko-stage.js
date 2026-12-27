// The table of ネコジャラ in the room (tools/blender/neko.py): the wall of tiles, what everybody has put
// down, the open sets, and the coins of everybody in the tray at their right hand. Tiles in the hands stand with their backs to the others; which ones they
// are is never known here.
import { T, half, flat, canvas } from './art.js'
import { rich, richGeometry } from './rich.js'
import { felt } from './chips.js'
import { across, down, notePrint, sheet } from './neko-tiles.js'
import { copies, held, kindOf, seats, startCoins, total } from './nekojara.js'

export const place = { x: -4.0, z: 7.55 }
export const top = .764, wide = 1.02
const out = .36, w = .052, thick = .0181
// What has been put down is a little larger than the tiles in the hands: it has to be read. The four
// fields for it go round the drum like the sails of a mill, so that they never meet.
const large = 1.17, rw = .061, rd = .080, field = { u: -.083, z: .083, across: 6 }
// The chairs from the front round to the right, which is also the order of the turns.
const r0 = wide / 2 + out
export const chairs = [{ x: 0, z: r0, dir: Math.PI }, { x: r0, z: 0, dir: -half }, { x: 0, z: -r0, dir: 0 }, { x: -r0, z: 0, dir: half }]
export const footprint = [[wide, wide], [2 * (wide / 2 + out + .24), .56], [.56, 2 * (wide / 2 + out + .24)]]
export const beside = c => ({ x: c.x * 1.75, z: c.z * 1.75 })

const print = (size, cloth) => {
  const m = 700, map = felt(size, size, m, (c, k) => {
    const S = size * k
    for (let i = 0; i < S; i += 3) { c.fillStyle = i % 2 ? '#ffffff08' : '#0000000b'; c.fillRect(i, 0, 1, S); c.fillRect(0, i, S, 1) }
    c.strokeStyle = '#eccb86'; c.lineWidth = .003 * k
    c.beginPath(); c.roundRect(.018 * k, .018 * k, S - .036 * k, S - .036 * k, .05 * k); c.stroke()
    c.translate(S / 2, S / 2)
    // A place for the tiles of every side. The trays stand in the corners.
    for (let i = 0; i < 4; i++) {
      c.save(); c.rotate(i * half)
      c.globalAlpha = .34; c.lineWidth = .0016 * k; c.beginPath(); c.roundRect((field.u - .003) * k, (field.z - .003) * k, (rw * field.across + .006) * k, (rd * 2 + .006) * k, .008 * k); c.stroke()
      c.restore()
    }
  }, cloth)
  return map
}
const soft = (color, draw) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, color, blending: T.AdditiveBlending, map: canvas(256, 256, (c, s) => { c.clearRect(0, 0, s, s); c.translate(s / 2, s / 2); draw(c, s / 2) }) })
const lying = (x, z, material) => new T.Mesh(new T.PlaneGeometry(x, z).rotateX(-half), material)
function inkMaterial() {
  const m = new T.MeshBasicMaterial({ map: sheet().map, transparent: true, depthWrite: false, fog: false, color: '#f1ece6', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })
  m.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float face;\n' + shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
vMapUv=vec2((mod(face,${across}.)+uv.x)/${across}.,1.-(floor(face/${across}.)+1.-uv.y)/${down}.);`)
  }
  m.customProgramCacheKey = () => 'neko-ink'
  return m
}
const most = 80, whole = total - seats * held, tray = { u: .352, z: .352, y: .0027 }, money = [1, 5, 10]
// What a number of coins looks like: small ones to pay with, notes for the rest.
export function pieces(n) {
  const notes = Math.max(0, Math.floor((n - 5) / 10)), rest = n - notes * 10, five = rest > 7 ? 1 : 0
  return [rest - five * 5, five, notes]
}
// The fewest pieces that make it, for what goes from hand to hand.
export const change = n => [n % 5, Math.floor(n % 10 / 5), Math.floor(n / 10)]
const m4 = new T.Matrix4(), v = new T.Vector3(), s1 = new T.Vector3(1, 1, 1), q = new T.Quaternion(), e = new T.Euler()

export class NekoStage {
  group = new T.Group()
  constructor() {
    this.group.name = 'ネコジャラのテーブル'
    const metal = (this.body = rich('neko-table')).material, round = new T.Sphere(new T.Vector3(0, .7, 0), 1.3)
    this.cloth = lying(.828, .828, new T.MeshBasicMaterial({ map: print(.828, '#4c1c3c'), fog: false }))
    this.cloth.position.y = top
    this.chairs = new T.InstancedMesh(richGeometry('neko-chair'), metal, 4)
    this.tiles = new T.InstancedMesh(richGeometry('neko-tile'), metal, most)
    this.wands = new T.InstancedMesh(richGeometry('neko-wand'), metal, 4)
    const ink = new T.PlaneGeometry(.0455, .060).rotateX(-half)
    this.face = new T.InstancedBufferAttribute(new Float32Array(most), 1)
    ink.setAttribute('face', this.face)
    this.faces = new T.InstancedMesh(ink, inkMaterial(), most)
    this.faces.renderOrder = 1
    // Coins of one, of five, notes for ten and what is printed on these.
    const paper = new T.PlaneGeometry(.0745, .0385, 10, 1).rotateX(-half), at = paper.attributes.position
    for (let i = 0; i < at.count; i++) at.setY(i, .0007 + .0011 * (at.getX(i) / .038) ** 2)
    this.money = [...['neko-coin1', 'neko-coin5', 'neko-note'].map((n, i) => new T.InstancedMesh(richGeometry(n), metal, [64, 32, 60][i])), new T.InstancedMesh(paper, new T.MeshBasicMaterial({ map: notePrint(), fog: false, color: '#e9e4d8' }), 60)]
    for (const m of [this.chairs, this.tiles, this.wands, this.faces, ...this.money]) m.boundingSphere = round
    this.wands.count = 0
    this.lamp = rich('neko-lamp')
    this.lamp.position.y = 2.12
    const pool = (c, r) => { const g = c.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r) }
    this.turn = lying(.52, .22, soft('#ffcf62', pool))
    this.bar = lying(.064, .009, new T.MeshBasicMaterial({ color: '#ffe27a', fog: false }))
    this.mark = lying(.128, .147, soft('#ffc93f', (c, r) => { c.strokeStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 26; c.lineWidth = 15; for (let i = 0; i < 2; i++) { c.beginPath(); c.roundRect(-r * .60, -r * .66, r * 1.2, r * 1.32, 24); c.stroke() } }))
    this.burst = lying(2.1, 2.1, soft('#ffb84a', (c, r) => {
      for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, g = c.createRadialGradient(0, 0, 8, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a - .07, a + .07); c.fill() }
    }))
    for (const [m, y] of [[this.turn, .003], [this.bar, .0147], [this.mark, .004], [this.burst, .06]]) { m.position.y = top + y; m.visible = false }
    this.mark.renderOrder = 2
    this.burst.renderOrder = 3
    this.group.add(this.body, this.cloth, this.chairs, this.tiles, this.faces, this.wands, ...this.money, this.lamp, this.turn, this.bar, this.mark, this.burst)
    Object.assign(this, { seats: chairs, open: new Map(), state: null, yaw: 0, own: -1, playing: false, last: 0, dirty: true, shine: 0, wait: 0, purse: Array(seats).fill(startCoins), flights: [], counted: false })
    this.setChairs()
  }
  // Whoever sits between the camera and the table, for those who only watch.
  before(i) {
    const c = chairs[i]
    return this.playing && !!c && i !== this.own && c.x * Math.sin(this.yaw) + c.z * Math.cos(this.yaw) > .4
  }
  resize() {}
  clear() { this.show(null) }
  setChairs() {
    chairs.forEach((c, i) => this.chairs.setMatrixAt(i, this.playing && i === this.own || this.before(i) ? m4.makeScale(0, 0, 0) : m4.makeRotationY(c.dir).setPosition(c.x, 0, c.z)))
    this.chairs.instanceMatrix.needsUpdate = true
  }
  watch(yaw, own, playing) {
    if (this.yaw === yaw && this.own === own && this.playing === playing) return
    Object.assign(this, { yaw, own, playing, dirty: true })
    this.setChairs()
    this.lamp.visible = !playing
  }
  // Where something lies: `u` to the right of who sits there, `z` from the middle towards them.
  spot(s, u, z, y, turn = 0, stand = 0, over = false) {
    const { dir } = chairs[s]
    return { x: -Math.cos(dir) * u - Math.sin(dir) * z, y: top + y, z: Math.sin(dir) * u - Math.cos(dir) * z, yaw: dir + Math.PI + turn, stand, over }
  }
  turned(p, to) { return to.setFromEuler(e.set(p.stand, p.yaw, p.over ? Math.PI : 0, 'YXZ')) }
  // Everything with a picture on it, by its number: it finds its way by itself from where it was.
  put(c, s, p, still, size = 1) {
    const now = this.open.get(c), to = { size, at: new T.Vector3(p.x, p.y, p.z), q: this.turned(p, new T.Quaternion()) }
    this.seen.add(c)
    if (now && now.to.at.distanceToSquared(to.at) < 1e-7) return
    const h = this.spot(s, .04, .40, .05, 0, half * .8)
    this.open.set(c, { to, from: still ? to : now ? now.to : { size: 1, at: new T.Vector3(h.x, h.y, h.z), q: this.turned(h, new T.Quaternion()) }, t: still ? 1 : 0 })
  }
  sets(s, list, still) {
    const gap = .022
    let u = -(list.reduce((n, l) => n + l.length * w, 0) + gap * (list.length - 1)) / 2
    for (const l of list) { for (const c of l) { this.put(c, s, this.spot(s, u + w / 2, .378, thick), still); u += w } u += gap }
  }
  show(state, quiet) {
    const was = this.state, g = state?.game, before = was?.game, still = quiet || !before || !g || g.ply < before.ply
    this.state = state
    this.dirty = true
    this.seen = new Set()
    if (still) this.open.clear()
    this.fresh = still
    if (g) g.rivers.forEach((r, s) => {
      let side = 0
      r.forEach(({ c, reach }, i) => {
        const row = Math.min(2, Math.floor(i / field.across)), k = i - row * field.across
        if (!k) side = 0
        this.put(c, s, this.spot(s, field.u + (k + .5) * rw + side + (reach ? (rd - rw) / 2 : 0), field.z + (row + .5) * rd, thick * large, reach ? half : 0), still, large)
        if (reach) side += rd - rw
      })
    })
    g?.melds.forEach((m, s) => { if (!g.sets || g.over.s !== s) this.melds(s, g.count[s], m, still) })
    if (g?.sets) this.sets(g.over.s, g.sets, still)
    // Without a game three sets lie there to be looked at.
    if (!g) this.sets(0, [0, 8, 3].map(k => [0, 1, 2].map(i => k * copies + i)), true)
    for (const c of this.open.keys()) if (!this.seen.has(c)) this.open.delete(c)
    const last = g && !g.over && state.last?.k === 'drop' ? g.call?.c ?? state.last.c : null
    this.marked = last !== null && this.open.has(last) ? last : null
    if (g?.over && !still && g.over.k !== 'out') this.shine = 2.8
    const { coins, gain } = state ?? {}
    if (gain && !still && !before.over) this.pay(coins, gain, g.over.s)
    else if (!gain || still) { this.flights = []; this.purse = [...coins ?? Array(seats).fill(startCoins)]; this.counted = false }
    let n = 0
    g?.reach.forEach((on, s) => { if (on) { const p = this.spot(s, 0, .476, .0385); this.wands.setMatrixAt(n++, m4.compose(v.set(p.x, p.y, p.z), q.setFromEuler(e.set(0, p.yaw, 0)), s1.setScalar(1.3))) } })
    this.wands.count = n
    this.wands.instanceMatrix.needsUpdate = true
    // The drawn tile comes a moment after the last one was put down.
    if (g && !still && g.ply !== before.ply) this.wait = .3
  }
  // Coins on their way from those who pay to the winner, piece after piece, after the first big word.
  pay(coins, gain, winner) {
    this.purse = coins.map((n, i) => n - gain[i])
    this.counted = false
    let t = -2.1
    gain.forEach((n, from) => {
      if (n >= 0) return
      change(-n).forEach((many, kind) => { for (let i = 0; i < many; i++) { this.flights.push({ from, to: winner, kind, t, gone: false }); t -= .11 } })
    })
  }
  drawCoins() {
    const n = [0, 0, 0], limit = this.money.map(m => m.instanceMatrix.count)
    const lay = (kind, at, turn) => {
      if (n[kind] >= limit[kind]) return
      this.money[kind].setMatrixAt(n[kind], m4.compose(at, turn, s1.setScalar(1)))
      if (kind === 2) this.money[3].setMatrixAt(n[2], m4)
      n[kind]++
    }
    this.purse.forEach((sum, s) => pieces(sum).forEach((many, kind) => {
      for (let i = 0; i < many; i++) {
        // Nobody stacks them perfectly.
        const a = i * 2.4 + s, off = kind === 2 ? .0011 : .0007, p = this.spot(s, tray.u + [.024, -.024, 0][kind] + off * Math.cos(a), tray.z + [.024, .024, -.026][kind] + off * Math.sin(a), tray.y + i * [.0030, .0034, .0011][kind], kind === 2 ? .05 * Math.sin(a * 1.7) : a)
        lay(kind, v.set(p.x, p.y, p.z), q.setFromEuler(e.set(0, p.yaw, 0)))
      }
    }))
    for (const f of this.flights) {
      if (f.t <= 0) continue
      const a = this.spot(f.from, tray.u, tray.z, tray.y + .01), b = this.spot(f.to, tray.u, tray.z, tray.y + .02), k = f.t * f.t * (3 - 2 * f.t)
      lay(f.kind, v.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + .15 * Math.sin(Math.PI * f.t), a.z + (b.z - a.z) * k), q.setFromEuler(e.set(f.kind === 2 ? .5 * Math.sin(Math.PI * f.t) : Math.PI * 4 * k, a.yaw + k * 3, 0, 'YXZ')))
    }
    this.money.forEach((m, i) => { m.count = n[Math.min(i, 2)]; m.instanceMatrix.needsUpdate = true })
  }
  tickCoins(dt) {
    if (this.flights.length) {
      for (const f of this.flights) {
        f.t += f.t < 0 ? dt : dt * 1.7
        if (f.t > 0 && !f.gone) { f.gone = true; this.purse[f.from] -= money[f.kind] }
        if (f.t >= 1) this.purse[f.to] += money[f.kind]
      }
      this.flights = this.flights.filter(f => f.t < 1)
      this.counted = false
    }
    if (this.counted) return
    this.counted = true
    this.drawCoins()
  }
  // A hand and its open sets, side by side in the middle.
  row(count, melds) {
    const meld = 3 * w + .016, all = count * w + (melds ? .02 + melds * meld : 0)
    return { from: -all / 2, meld, start: -all / 2 + count * w + .02 }
  }
  melds(s, count, list, still) {
    const { start, meld } = this.row(count - (count % 3 === 0 ? 1 : 0), list.length)
    list.forEach((m, j) => m.cards.forEach((c, i) => this.put(c, s, this.spot(s, start + j * meld + (i + .5) * w, .378, thick), still)))
  }
  tick(time) {
    const dt = Math.min(.1, Math.max(0, time - this.last)), g = this.state?.game, on = !!g && this.state.phase === 'play' && g.turn >= 0
    this.last = time
    this.tickCoins(dt)
    const at = on ? g.call ? g.call.s : g.turn : -1
    this.turn.visible = this.bar.visible = at >= 0
    if (at >= 0) {
      const p = this.spot(at, 0, .37, 0), b = this.spot(at, 0, .0655, 0)
      this.turn.position.x = p.x; this.turn.position.z = p.z; this.turn.rotation.y = p.yaw
      this.bar.position.x = b.x; this.bar.position.z = b.z; this.bar.rotation.y = b.yaw
      this.turn.material.opacity = .5 + .24 * Math.sin(time * 5)
    }
    const lit = this.marked !== null && this.open.get(this.marked)
    this.mark.visible = !!lit && lit.t >= 1
    if (this.mark.visible) {
      this.mark.position.x = lit.to.at.x; this.mark.position.z = lit.to.at.z; this.mark.quaternion.copy(lit.to.q)
      this.mark.material.opacity = g.call ? .75 + .25 * Math.sin(time * 9) : .5
      this.mark.scale.setScalar(g.call ? 1.04 + .05 * Math.sin(time * 9) : 1)
    }
    if (this.shine > 0) {
      this.shine -= dt
      const t = 1 - this.shine / 2.8
      this.burst.visible = this.shine > 0
      this.burst.rotation.y = time * .5
      this.burst.scale.setScalar(.35 + .75 * (1 - (1 - t) ** 3))
      this.burst.material.opacity = Math.min(1, t * 8) * (1 - t) ** .6 * .8
    } else this.burst.visible = false
    if (this.wait > 0 && (this.wait -= dt) <= 0) this.dirty = true
    const moving = [...this.open.values()].some(o => o.t < 1)
    if (!moving && !this.dirty) return
    this.dirty = false
    let n = 0, k = 0
    const body = (at, turn, face, size = 1) => {
      if (n >= most) return
      m4.compose(at, turn, s1.setScalar(size))
      this.tiles.setMatrixAt(n++, m4)
      if (face === undefined) return
      v.set(0, thick + .0002, 0).applyMatrix4(m4)
      this.face.array[k] = face
      this.faces.setMatrixAt(k++, m4.setPosition(v))
    }
    const lay = p => body(v.set(p.x, p.y, p.z), this.turned(p, q)), mid = new T.Vector3()
    for (const [c, o] of this.open) {
      o.t = Math.min(1, o.t + dt * 4.2)
      const f = 1 - (1 - o.t) ** 3
      mid.lerpVectors(o.from.at, o.to.at, f).y += .07 * Math.sin(Math.PI * o.t)
      body(mid, q.copy(o.from.q).slerp(o.to.q, f), kindOf(c), o.from.size + (o.to.size - o.from.size) * f)
    }
    // Four sides of the wall, two high, the first a little longer; it is taken from there round, and goes
    // once somebody has won: the tiles laid open behind it are to be seen.
    const wall = g?.over ? 0 : g ? g.wall + (this.wait > 0 && g.drew ? 1 : 0) : whole, more = whole - 40
    for (let i = whole - wall; i < whole; i++) lay(this.spot(Math.max(0, Math.floor((i - more) / 10)), i < 10 + more ? (Math.floor(i / 2) - (8 + more) / 4) * w : (Math.floor((i - more) % 10 / 2) - 2) * w, .3225, thick + (i % 2 ? 0 : .0365), 0, 0, true))
    // Hands, the drawn tile a little apart.
    g?.count.forEach((count, s) => {
      if (this.playing && s === this.own || g.over?.s === s && g.sets) return
      const extra = count % 3 === 0, base = extra ? count - 1 : count, { from } = this.row(base, g.melds[s].length), drawn = extra && s === g.turn && g.drew
      for (let i = 0; i < base; i++) lay(this.spot(s, from + (i + .5) * w, .388, .0335, 0, half * .97))
      if (extra && !(drawn && this.wait > 0)) lay(this.spot(s, from - w * .5 - .012, .388, .0335, 0, half * .97))
    })
    this.tiles.count = n
    this.faces.count = k
    this.tiles.instanceMatrix.needsUpdate = this.faces.instanceMatrix.needsUpdate = this.face.needsUpdate = true
  }
  dispose() {
    if (this.gone) return
    this.gone = true
    for (const m of [this.chairs, this.tiles, this.wands]) m.dispose()
    for (const m of [this.cloth, this.turn, this.mark, this.burst]) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose() }
    this.bar.geometry.dispose(); this.bar.material.dispose()
    this.money.forEach(m => m.dispose()); this.money[3].geometry.dispose(); this.money[3].material.map.dispose(); this.money[3].material.dispose()
    this.faces.geometry.dispose(); this.faces.material.dispose(); this.faces.dispose()
  }
}
// The round rug below it and the board on the wall.
export const rug = () => flat(0xffffff, { transparent: true, map: canvas(1024, 1024, (c, s) => {
  c.clearRect(0, 0, s, s)
  c.translate(s / 2, s / 2)
  const disc = (r, color) => { c.fillStyle = color; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill() }
  disc(508, '#d9a441'); disc(492, '#3d1230'); disc(410, '#d9a441'); disc(402, '#6b2350')
  c.fillStyle = '#e8bd62'
  for (let i = 0; i < 20; i++) {
    c.save(); c.rotate(i * Math.PI / 10); c.translate(0, -450)
    for (const [x, y, a, b] of [[0, 9, 16, 12], [-21, -6, 6, 9], [-8, -18, 6.5, 9], [8, -18, 6.5, 9], [21, -6, 6, 9]]) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill() }
    c.restore()
  }
  c.strokeStyle = '#a4527f'; c.lineWidth = 5
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.beginPath(); c.ellipse(0, -230, 62, 150, 0, 0, 7); c.stroke(); c.restore() }
  // Pile of the rug.
  for (let i = 0; i < 9000; i++) { const a = i * 2.39996, r = Math.sqrt(i / 9000) * 500; c.fillStyle = i % 2 ? '#ffffff0c' : '#00000018'; c.fillRect(Math.cos(a) * r, Math.sin(a) * r, 2, 5) }
}) })
export const board = () => flat(0xffffff, { map: canvas(760, 260, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#6a2450'); g.addColorStop(1, '#371029')
  c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.strokeStyle = '#eccb86'; c.lineWidth = 5; c.strokeRect(14, 14, W - 28, H - 28)
  const { image } = sheet().map, a = image.width / across, b = image.height / down
  ;[0, 3, 8].forEach((k, i) => {
    c.save(); c.translate(82 + i * 76, 134 + (i % 2) * -8); c.rotate((i - 1) * .1)
    c.shadowColor = '#000a'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = '#e08a1e'; c.beginPath(); c.roundRect(-35, -44, 70, 98, 10); c.fill()
    c.shadowColor = '#0000'; c.fillStyle = '#fdf6e4'; c.beginPath(); c.roundRect(-35, -48, 70, 92, 10); c.fill()
    c.drawImage(image, k % across * a, Math.floor(k / across) * b, a, b, -32, -44, 64, 84); c.restore()
  })
  c.fillStyle = '#ffeec4'; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.font = '900 80px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'; c.fillText('ネコジャラ', 506, 108, 430)
  c.font = '700 29px "Yu Gothic",Meiryo,sans-serif'; c.fillText('おなじ絵を3枚ずつ、3組そろえよう', 506, 188, 430)
}) })
