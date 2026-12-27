// 上映前のおねがい: the little animated film before every film. Half a minute, worked out from the clock
// alone, so everybody in the room sees the same moment of it. The parts come from tools/blender/manners.py.
import { T, canvas, flat, shadowMat } from './art.js'
import { litMaterial, lit } from './lit.js'
import { inked, toonLight, toonMaterial } from './toon.js'
import { colors } from './cinema-print.js'

export const mannersLong = 30
export const studio = { renderer: null, small: false }

const { sin, cos, abs, min, max, PI, floor, sqrt, asin, atan2 } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
const ease = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x) }
// Quickly there, a little too far, and back.
const pop = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x === 0 ? 0 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 }
const bell = (t, a, b) => sin(PI * clamp((t - a) / (b - a)))
const mix = (a, b, x) => a + (b - a) * x
const chance = i => { const x = sin(i * 127.1 + 311.7) * 43758.5453; return x - floor(x) }

// The bun of the head, as in manners.py: where a thing lies on the face and how it is turned.
const HX = .365, HU = .305, HD = .262, HZ = .315
export function onFace(x, y, out = 0) {
  const h = y > 0 ? HU : HD, v = y / h, w = 1 + .055 * Math.exp(-(((v + .36) / .4) ** 2)), u = x / (HX * w), q = sqrt(max(0, 1 - u * u - v * v)), z = HZ * q * (1 + .03 * Math.exp(-(((v + .4) / .3) ** 2)))
  const n = new T.Vector3(u / HX, v / h, q / HZ).normalize()
  return { at: [x + n.x * out, y + n.y * out, z + n.z * out], turn: [-asin(n.y), atan2(n.x, n.z), 0] }
}
const eyesAt = [.128, -.03], mouthAt = [0, -.118], earsAt = [.205, .205, -.01, .34]
const eyeKinds = ['eye', 'arc', 'wide'], mouths = ['smile', 'shout', 'grit']

// Tints of the fur: the talker, the neighbour, the third one, the usher, the one with the cloth; then the audience.
const casts = [
  [['#ffffff', '#c9ccd8', '#ffd9a0', '#ffffff', '#f3e2cc'], ['#ffffff', '#e8b98a', '#c9ccd8', '#fff0c8', '#d9c0b0']],
  [['#c9ccd8', '#ffffff', '#cfe0f4', '#ffffff', '#f3e2cc'], ['#dfe6f2', '#ffffff', '#b9c4dc', '#e8d6f0', '#fff0c8']],
  [['#ffd9a0', '#ffffff', '#e8b98a', '#ffffff', '#f3e2cc'], ['#fff0c8', '#ffd9a0', '#ffffff', '#f2c6b6', '#d8e6c0']],
  [['#ffffff', '#e8b98a', '#c9ccd8', '#fff4dc', '#f3e2cc'], ['#ffffff', '#fff0c8', '#e8b98a', '#ffffff', '#c9ccd8']],
  [['#c9ccd8', '#ffffff', '#d9c0b0', '#ffffff', '#e8dcd8'], ['#b9b4c8', '#ffffff', '#c9ccd8', '#d9c0b0', '#e6dff0']],
]
const houseLight = [
  { set: '#ffd9c8', day: [1, .97, .92], dusk: [.70, .66, .84], room: .5 },
  { set: '#9fc4ff', day: [.92, .97, 1.04], dusk: [.55, .62, .95], room: .32 },
  { set: '#ffe9c0', day: [1.02, .98, .90], dusk: [.80, .70, .74], room: .85 },
  { set: '#ffe0b0', day: [1.02, .96, .86], dusk: [.74, .64, .66], room: .6 },
  { set: '#b8a8ff', day: [.86, .84, 1.0], dusk: [.48, .42, .74], room: .26 },
]

// When each scene begins, and what is written under it.
export const scenes = [
  { at: 0, name: 'hello', say: '上映の前に おねがい' },
  { at: 3.2, name: 'talk', say: 'おしゃべりは がまん' },
  { at: 7.2, name: 'phone', say: 'スマホは しまってね' },
  { at: 11, name: 'kick', say: '前の席を けらないで' },
  { at: 14.4, name: 'crunch', say: 'ポップコーンは しずかに' },
  { at: 17.8, name: 'sneak', say: '' },
  { at: 20.2, name: 'lens', say: '盗撮・録音は ダメです！' },
  { at: 22.4, name: 'found', say: '盗撮・録音は ダメです！' },
  { at: 24, name: 'chase', say: '' },
  { at: 26.5, name: 'caught', say: '' },
  { at: 28.3, name: 'start', say: 'まもなく 上映です' },
  { at: mannersLong },
]
export const sceneAt = t => scenes.findLastIndex(s => t >= s.at)
// What can be heard, and when (src/cinema-sound.js).
export const cues = [
  [.15, 'chime'], [3.5, 'chatter'], [4.3, 'chatter'], [5.0, 'chatter'], [5.75, 'hush'], [7.5, 'buzz'], [8.3, 'tap'], [8.6, 'tap'], [8.9, 'tap'], [10.0, 'click'],
  [11.6, 'bump'], [12.15, 'bump'], [12.7, 'bump'], [13.2, 'huh'], [14.7, 'crunch'], [15.05, 'crunch'], [15.4, 'crunch'], [15.75, 'crunch'], [16.8, 'nibble'],
  [17.8, 'tiptoe'], [20.5, 'motor'], [21.4, 'motor'], [22.4, 'bang'], [22.9, 'whistle'], [24.0, 'run'], [26.55, 'caught'], [28.35, 'chime'],
]

const rows = [[.7, 0], [-.6, .2], [-1.9, .4]], columns = [-2.65, -1.8, -.95, .95, 1.8, 2.65]
const places = rows.flatMap(([z, y], r) => columns.map((x, c) => ({ x, y, z, r, c })))
const seatHigh = .44, floorAt = z => z < -2.55 ? .6 : z < -1.25 ? .4 : z < .05 ? .2 : 0

class Actor {
  constructor(light, { tint, usher, thief, calico }) {
    const fur = toonMaterial(light, { tint }), wear = toonMaterial(light)
    const mesh = (name, to, m = fur, at) => { const o = new T.Mesh(inked('manner-' + name), m); if (at) o.position.set(...at); to.add(o); return o }
    const group = (to, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g }
    this.root = new T.Group()
    this.hip = group(this.root)
    this.spine = group(this.hip)
    mesh('body', this.spine)
    if (usher) mesh('coat', this.spine, wear)
    if (thief) mesh('shirt', this.spine, wear)
    this.neck = group(this.spine, 0, .22, 0)
    this.face = group(this.neck, 0, .25, 0)
    mesh('head', this.face)
    if (calico) mesh('patch', this.face, wear)
    if (usher) mesh('cap', this.face, wear)
    if (thief) mesh('hood', this.face, wear)
    this.ears = thief ? [] : [-1, 1].map(s => { const o = mesh('ear', this.face, fur, [s * earsAt[0], earsAt[1], earsAt[2]]); o.rotation.z = -s * earsAt[3]; return o })
    this.arms = [-1, 1].map(s => { const g = group(this.spine, s * .12, .185, .005); mesh('arm', g); if (usher) mesh('sleeve', g, wear); if (thief) mesh('cuffs', g, wear); g.hand = group(g, .006, -.115, .03); return g })
    this.legs = [-1, 1].map(s => { const g = group(this.hip, s * .066, .01, 0); mesh('leg', g); return g })
    this.tail = group(this.spine, 0, .05, -.12)
    mesh('tail', this.tail)
    // Eyes and mouths have no line of their own; only one kind of each is seen at a time.
    const plain = toonMaterial(light, { thick: 0 })
    const lay = (name, x, y, out = 0) => { const p = onFace(x, y, out), g = group(this.face, ...p.at); g.rotation.set(...p.turn, 'YXZ'); const o = mesh(name, g, plain); o.userData.home = { x, y }; return o }
    this.eyes = Object.fromEntries(eyeKinds.map(k => [k, [-1, 1].map(s => lay(k, s * eyesAt[0], eyesAt[1], k === 'wide' ? .004 : 0))]))
    this.mouths = Object.fromEntries(mouths.map(k => [k, lay(k, ...mouthAt, .002)]))
    this.brows = [-1, 1].map(s => lay('brow', s * eyesAt[0], .068, .002))
    this.shade = new T.Mesh(new T.PlaneGeometry(.62, .52), shadowMat)
    this.shade.rotation.x = -PI / 2
    this.root.add(this.shade)
    this.root.visible = false
  }
  pose({
    x = 0, y = 0, z = 0, dir = 0, hop = 0, sit = false, lean = 0, roll = 0, twist = 0, head = [0, 0, 0], left = [0, 0, .42], right = [0, 0, .42], legs = [0, 0], spread = 0, tail = 0,
    eye = 'eye', blink = 0, look = [0, 0], mouth = 'smile', open = 1, brow = null, squash = 0, ear = 0, scale = 1, spin = [0, 0, 0],
  }) {
    this.root.visible = true
    this.root.position.set(x, y, z)
    this.root.rotation.set(0, dir, 0)
    this.root.scale.setScalar(scale)
    this.hip.position.y = (sit ? 0 : .10) + hop
    this.hip.rotation.set(...spin)
    this.spine.rotation.set(lean, twist, roll)
    this.spine.scale.set(1 + squash * .5, 1 - squash, 1 + squash * .5)
    this.neck.rotation.set(head[0], head[1], head[2])
    this.arms[0].rotation.set(left[0], left[1], -left[2])
    this.arms[1].rotation.set(right[0], right[1], right[2])
    this.legs.forEach((g, i) => { g.rotation.set((sit ? -1.42 : 0) + legs[i], (i ? 1 : -1) * spread, 0); g.position.z = sit ? .05 : 0 })
    this.tail.rotation.set(0, tail, tail * .6)
    for (const k of eyeKinds) for (const o of this.eyes[k]) { o.visible = k === eye; o.scale.set(1, k === 'eye' ? max(.07, 1 - blink) : 1, 1); o.position.set(look[0] * .014, look[1] * .012, 0) }
    for (const k of mouths) { const o = this.mouths[k]; o.visible = k === mouth; o.scale.set(k === 'shout' ? .75 + .35 * open : 1, k === 'shout' ? max(.12, open) : 1, 1) }
    this.brows.forEach((o, i) => { o.visible = !!brow; if (brow) { o.rotation.z = (i ? 1 : -1) * brow[0]; o.position.y = brow[1] ?? 0 } })
    this.ears.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * (earsAt[3] + ear) })
    this.shade.visible = !sit && hop < .5 && !spin[0]
    this.shade.position.y = .012
    this.shade.scale.setScalar(1 - hop * .8)
  }
}
// Now and then everybody blinks, each at another time.
const blink = (t, i) => { const p = (t + chance(i) * 3) % 3.1; return p < .16 ? 1 - abs(p - .08) / .08 : 0 }
// Steps: `p` is the way behind one, in steps.
const running = (p, big = 1) => ({ legs: [sin(p * PI) * 1.05 * big, -sin(p * PI) * 1.05 * big], hop: abs(cos(p * PI)) * .075 * big, squash: .06 * (.5 - abs(cos(p * PI))), roll: sin(p * PI) * .07 })

export class Manners {
  constructor(house, light = toonLight()) {
    this.house = house
    this.light = light
    const s = this.scene = new T.Scene(), [leads, crowd] = casts[house], look = houseLight[house]
    s.background = new T.Color('#120a10')
    this.camera = new T.PerspectiveCamera(36, 16 / 9, .05, 40)
    s.add(this.camera)
    this.levels = { house: { value: look.room }, screen: { value: .5 }, tint: { value: new T.Color(look.set) } }
    s.add(this.set = lit('manner-set', litMaterial({ ...this.levels, shine: .35, bright: 1.4, fill: [.07, .055, .06] })))
    const wear = this.wear = toonMaterial(light), thing = (name, m = wear) => { const o = new T.Mesh(inked('manner-' + name), m); o.visible = false; s.add(o); return o }
    this.doors = [-1, 1].map(q => { const o = thing('door'); o.position.set(q * .76, .6, -3.47); o.visible = true; return o })
    const tones = ['#ffffff', '#5a8cff', '#ffb35a', '#d8a070', '#8a62c8']
    this.seats = new T.InstancedMesh(inked('manner-seat'), toonMaterial(light), places.length)
    this.at = new T.Matrix4()
    places.forEach((p, i) => this.seats.setMatrixAt(i, this.at.makeTranslation(p.x, p.y, p.z)))
    // The cloth of the seats belongs to the house, too: the colour is laid over the red of the model.
    if (house) { const own = this.seats.material; own.uniforms.dye = { value: new T.Color(tones[house]) }; own.vertexShader = own.vertexShader.replace('void main(){', 'uniform vec3 dye;void main(){').replace('vColor=color;', 'vColor=color;if(color.r>color.g*3.5)vColor=dye*color.r*1.15;') }
    this.seats.frustumCulled = false
    s.add(this.seats)
    this.crowd = new T.InstancedMesh(inked('manner-sitter'), toonMaterial(light), places.length)
    this.crowd.frustumCulled = false
    places.forEach((_, i) => this.crowd.setColorAt(i, new T.Color(crowd[floor(chance(i + house * 20) * 5)])))
    s.add(this.crowd)
    this.cast = {
      a: new Actor(light, { tint: leads[0], calico: house % 2 === 0 }), b: new Actor(light, { tint: leads[1], calico: house === 1 }), c: new Actor(light, { tint: leads[2] }),
      usher: new Actor(light, { tint: leads[3], usher: true }), thief: new Actor(light, { tint: leads[4], thief: true }),
    }
    for (const a of Object.values(this.cast)) s.add(a.root)
    this.box = thing('box')
    this.phone = thing('phone')
    this.lens = thing('lens')
    this.torch = thing('torch')
    this.bangs = [thing('bang'), thing('bang')]
    this.drops = [0, 1, 2].map(() => thing('drop'))
    this.talk = [thing('bubble'), thing('bubble')]
    this.corn = new T.InstancedMesh(inked('manner-kernel'), wear, 40)
    this.corn.frustumCulled = false
    s.add(this.corn)
    this.dot = new T.Mesh(new T.SphereGeometry(.013, 10, 8), flat('#ff2a22', { fog: false }))
    this.dot.visible = false
    s.add(this.dot)
    // The light of the torch in the dusty air.
    const cone = new T.ConeGeometry(.55, 3, 28, 1, true)
    cone.translate(0, -1.5, 0)
    cone.rotateX(-PI / 2)
    const fade = new Float32Array(cone.attributes.position.count * 3), z = cone.attributes.position
    for (let i = 0; i < z.count; i++) fade.fill(max(0, 1 - z.getZ(i) / 3) * .24, i * 3, i * 3 + 3)
    cone.setAttribute('color', new T.BufferAttribute(fade, 3))
    this.beam = new T.Mesh(cone, flat('#fff0b8', { vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }))
    this.beam.visible = false
    s.add(this.beam)
    this.ending(thing)
    // The words lie before the camera, as on the film itself.
    this.text = canvas(1024, 232, () => {})
    this.paper = this.text.image.getContext('2d')
    this.card = new T.Mesh(new T.PlaneGeometry(1, 232 / 1024), flat('#ffffff', { map: this.text, transparent: true, depthTest: false, depthWrite: false, fog: false }))
    this.card.renderOrder = 9
    this.camera.add(this.card)
    this.shown = null
    const w = studio.small ? 720 : 1120
    this.target = new T.WebGLRenderTarget(w, w * 9 / 16, { type: T.HalfFloatType, samples: 4 })
    this.map = this.target.texture
  }
  ending(thing) {
    const { house, scene } = this
    if (house === 0) this.roll = thing('roll')
    if (house === 1) { this.bowl = [0, 1].map(() => { const o = new T.Mesh(new T.SphereGeometry(.44, 26, 18), new T.MeshBasicMaterial({ color: '#bfe2ff', transparent: true, opacity: .2, depthWrite: false, fog: false })); o.visible = false; scene.add(o); return o }) }
    if (house === 2) this.bag = thing('bean')
    if (house === 3) this.net = thing('net')
    if (house === 4) {
      this.stare = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), flat('#ffd84a', { fog: false }), 28)
      this.stare.frustumCulled = false
      this.stare.visible = false
      scene.add(this.stare)
    }
  }
  write(say, next) {
    if (this.shown === say + next) return
    this.shown = say + next
    const c = this.paper, w = 1024, h = 232
    c.clearRect(0, 0, w, h)
    if (say) {
      c.save()
      c.font = '900 86px "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif'
      const wide = min(980, c.measureText(say).width + 120), y = next ? 82 : 116
      c.fillStyle = '#2a1a2cdd'
      c.beginPath(); c.roundRect((w - wide) / 2, y - 66, wide, 132, 66); c.fill()
      c.lineWidth = 7; c.strokeStyle = colors[this.house]; c.stroke()
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fffaf0'
      c.fillText(say, w / 2, y + 6, wide - 70)
      if (next) { c.font = '800 46px "Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif'; c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = '#2a1a2c'; c.strokeText(next, w / 2, 196, 960); c.fillStyle = '#ffe9a0'; c.fillText(next, w / 2, 196, 960) }
      c.restore()
    }
    this.text.needsUpdate = true
  }
  shoot(eye, to, fov = 36, tilt = 0) {
    const { camera } = this
    camera.position.set(...eye)
    camera.up.set(sin(tilt), cos(tilt), 0)
    camera.lookAt(...to)
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  // Everybody who has no part in this scene. `busy`: places that somebody else sits on.
  audience(t, busy = [], turn = () => 0, hop = () => 0) {
    const q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), none = new T.Vector3(0, 0, 0)
    places.forEach((p, i) => {
      const empty = busy.includes(i) || chance(i * 3 + this.house) < .16
      const b = sin(t * 2.4 + i * 1.7)
      this.crowd.setMatrixAt(i, this.at.compose(new T.Vector3(p.x, p.y + seatHigh + hop(p, i), p.z + .02), q.setFromEuler(e.set(0, turn(p, i), b * .018)), empty ? none : one.set(1 + b * .006, 1 - b * .009, 1)))
    })
    this.crowd.instanceMatrix.needsUpdate = true
  }
  // Popcorn in the air: number i left `from(i)` = [time, x, y, z, vx, vy, vz] and falls to the floor.
  throwCorn(t, from, count = 40) {
    const q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3()
    for (let i = 0; i < 40; i++) {
      const f = i < count && from(i), age = f ? t - f[0] : -1
      if (age < 0) { this.corn.setMatrixAt(i, this.at.makeScale(0, 0, 0)); continue }
      const y = f[2] + f[5] * age - 3.6 * age * age, low = f[7] ?? .03
      this.corn.setMatrixAt(i, this.at.compose(v.set(f[1] + f[4] * age, max(low, y), f[3] + f[6] * age), q.setFromEuler(e.set(age * 7 + i, age * 5, i)), one.setScalar(1.15)))
    }
    this.corn.instanceMatrix.needsUpdate = true
  }
  show(o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) { o.visible = s > .001; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(max(.001, s)); return o }
  // A thing in the hand of an actor, or before the chest.
  hold(o, actor, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) {
    actor.root.updateMatrixWorld(true)
    this.show(o, 0, 0, 0, rx, ry, rz, s)
    o.position.set(x, y, z).applyMatrix4(actor.spine.matrixWorld)
    o.quaternion.premultiply(actor.spine.getWorldQuaternion(new T.Quaternion()))
    return o
  }
  lightUp(at, color, power, reach) { this.light.spot.value.set(...at); this.light.spotColor.value.set(color).multiplyScalar(power); this.light.spotReach.value = reach }
  // Everything as it is `t` seconds into the film. The same t is always the same picture.
  play(t, next = '') {
    const { cast, levels, house, light } = this, own = houseLight[house], i = clamp(sceneAt(t), 0, scenes.length - 2), scene = scenes[i], u = t - scene.at
    for (const a of Object.values(cast)) a.root.visible = false
    for (const o of [this.box, this.phone, this.lens, this.torch, ...this.bangs, ...this.drops, ...this.talk, this.dot, this.beam, this.roll, this.bag, this.net, this.stare, ...(this.bowl ?? [])]) if (o) o.visible = false
    this.throwCorn(0, () => null, 0)
    levels.house.value = own.room
    levels.screen.value = .5
    light.day.value.setRGB(...own.day)
    light.dusk.value.setRGB(...own.dusk)
    light.key.value.set(.45, .85, .7)
    light.spotColor.value.set(0, 0, 0)
    this.doors.forEach((o, k) => { o.rotation.y = k ? PI : 0; o.scale.z = k ? -1 : 1 })
    this.seats.setMatrixAt(3, this.at.makeTranslation(places[3].x, places[3].y, places[3].z))
    this.seats.instanceMatrix.needsUpdate = true
    ;(acts[scene.name] ?? this[scene.name]).call(this, u, t)
    this.write(scene.say, scene.name === 'start' ? next : '')
    const { card, camera } = this, d = .5, high = 2 * d * Math.tan(camera.fov * PI / 360), size = high * 16 / 9 * (scene.name === 'hello' || scene.name === 'start' ? .72 : .62) * (scene.say ? pop(u, .1, .5) : 0)
    card.visible = size > .001
    card.scale.setScalar(max(.001, size))
    card.position.set(0, -high * (scene.name === 'start' ? .335 : .385), -d)
  }
  // The room in half light: how much of the day is left.
  dim(v) { const { light, levels, house } = this, own = houseLight[house]; levels.house.value = own.room * v; levels.screen.value = .5 * v; light.day.value.setRGB(...own.day.map(c => c * mix(.22, 1, v))); light.dusk.value.setRGB(...own.dusk.map(c => c * mix(.25, 1, v))) }

  /* ---- the scenes; u: seconds since the scene began */
  hello(u, t) {
    const { usher } = this.cast, w = min(1, u / .9), p = u / .15, stop = ease(u, .8, 1.0)
    this.shoot([mix(-1.5, .25, ease(u, 0, 2.6)), mix(1.75, .95, ease(u, 0, 2.4)), mix(6.6, 5.0, ease(u, 0, 2.6))], [0, .50, 1.4], 36)
    this.audience(t)
    const bow = bell(u, 1.15, 2.05), wave = ease(u, 2.1, 2.35), go = running(p, .7 * (1 - stop))
    usher.pose({
      x: mix(-3.4, 0, 1 - (1 - w) ** 1.6), z: 2.5, dir: mix(PI / 2, 0, stop), ...go, legs: go.legs.map(v => v * (1 - stop)), lean: .12 * (1 - stop) + bow * .42, head: [bow * .22 - wave * .05, 0, wave * .14 * sin(u * 9)],
      left: [0, 0, .42 + bow * .1], right: [wave * -.3, 0, .42 + wave * (2.05 + .28 * sin(u * 13))], eye: bow > .25 || u > 2.4 ? 'arc' : 'eye', mouth: u > .95 ? 'shout' : 'smile', open: u > 1 && u < 1.2 ? .4 : wave ? .85 : .5, blink: blink(t, 3), tail: sin(u * 5) * .5,
    })
  }
  kick(u, t) {
    // Seen from the side: row two swings its legs, row one jumps.
    const { a, c } = this.cast, front = places[3], rear = places[9], beats = [.6, 1.15, 1.7], hit = beats.map(b => u - b).filter(v => v >= 0).at(-1) ?? 9, jolt = hit < .5 ? Math.exp(-hit * 8) * cos(hit * 34) : 0, bump = hit < .4 ? sin(PI * hit / .4) : 0
    const after = ease(u, 2.1, 2.35), swing = u < 2.0 ? beats.reduce((m, b) => max(m, bell(u, b - .22, b + .14)), 0) : 0
    this.shoot([-1.35 + .04 * jolt, 1.12, 1.9], [.95, .74 + .02 * jolt, -.02], 36)
    this.audience(t, [1, 2, 3, 8, 9])
    this.seats.setMatrixAt(3, this.at.makeRotationFromEuler(new T.Euler(jolt * .07 + bump * .05, 0, 0)).setPosition(front.x, front.y, front.z + bump * .05))
    this.seats.instanceMatrix.needsUpdate = true
    a.pose({ x: front.x, y: front.y + seatHigh, z: front.z + .03, sit: true, hop: bump * .10, dir: after * -.25, twist: after * -.7, lean: bump * .22, head: [bump * .3, after * -1.0, 0], left: [-.8 - bump * 1.2, 0, .3 + bump], right: [-.8 - bump * 1.2, 0, .3 + bump], eye: hit < .3 ? 'wide' : 'eye', brow: after ? [.45, -.010] : null, mouth: hit < .3 ? 'shout' : 'smile', open: .7, tail: sin(u * 6) * .5 })
    c.pose({ x: rear.x, y: rear.y + seatHigh, z: rear.z + .08, sit: true, lean: -.12 + after * .22, legs: [-.35 * swing + .5 * (1 - swing) * (1 - after), .5 * (1 - after) * (.6 + .4 * sin(u * 8))], head: [after * .28, (1 - after) * .35 * sin(u * 5.2), .08 * sin(u * 5)], left: [-.6 - after * 1.9, 0, .35 - after * .5], right: [-.6 - after * 1.9, 0, .35 - after * .5], eye: after ? 'wide' : 'arc', mouth: after ? 'grit' : 'smile', tail: sin(u * 9) * .6 })
    if (after) this.show(this.drops[0], rear.x - .30, rear.y + 1.28 - .12 * (u - 2.2), rear.z + .28, 0, -PI / 3, -.4, pop(u, 2.2, 2.45) * 1.3)
    if (hit < .25) this.show(this.bangs[0], front.x - .05, front.y + 1.36, front.z + .1, 0, -PI / 4, .2, pop(hit, 0, .12))
  }
  crunch(u, t) {
    const { b } = this.cast, p = places[3], loud = u < 1.75, gulps = [.3, .65, 1, 1.35], near = gulps.map(g => u - g).filter(v => v > -.17).at(-1) ?? 9, bite = loud && near < .22 ? bell(near, -.17, .22) : 0, calm = ease(u, 1.8, 2.1), nib = u > 2.2 ? bell((u - 2.2) % .7, .05, .5) : 0
    const shake = loud ? Math.exp(-max(0, near) * 12) * .02 : 0
    this.shoot([p.x + .28 + shake * sin(t * 90), .98 + shake * cos(t * 77), 2.75 - calm * .1], [p.x, .74, .72], 36)
    this.audience(t, [3], q => loud && q.r < 2 ? clamp((p.x - q.x) * .5, -.5, .5) : 0, q => loud ? Math.exp(-abs(q.x - p.x)) * shake * 1.2 : 0)
    const act = b
    act.pose({
      x: p.x, y: p.y + seatHigh, z: p.z + .06, sit: true, spread: .3, lean: .05 + bite * .08, squash: bite * .07, head: [bite * .10 - calm * .03, calm * .10 * sin(u * 3), 0],
      left: [-1.05, .15, -.12], right: [mix(-1.15, -2.35, max(bite, nib)), 0, mix(-.15, -.42, max(bite, nib))], eye: loud ? (bite > .4 ? 'arc' : 'eye') : nib > .3 || u > 3 ? 'arc' : 'eye', mouth: loud ? 'shout' : 'smile', open: loud ? (near < .05 ? 1 : .45 + .4 * abs(sin(u * 22))) : .3, brow: loud ? [.3, .02] : null, tail: sin(u * 7) * .5,
    })
    this.hold(this.box, act, -.02, .10, .235, .12, 0, 0, .95)
    if (loud || u < 2.6) this.throwCorn(u, k => { const g = gulps[k % 4], r = chance(k), q = chance(k + 50); return [g + .02 * (k % 5), p.x, p.y + 1.0, p.z + .36, (r - .5) * 2.1, .5 + q * 1.4, .1 + chance(k + 9) * .8] }, 36)
    if (calm) for (let k = 0; k < 2; k++) this.show(this.drops[k], 0, -5, 0)
  }
  sneak(u, t) {
    // Down the aisle on the tips of his toes.
    const { thief } = this.cast, step = u / .3, way = floor(step) + ease(step % 1, .15, .85), z = -3.7 + way * .42, a = step % 1, open = ease(u, 0, .35) * (1 - ease(u, 1.5, 2))
    this.dim(.62)
    this.shoot([mix(.75, .5, u / 2.4), mix(.62, .8, u / 2.4), mix(1.9, 2.6, u / 2.4)], [mix(-.02, 0, u), mix(1.0, .62, u / 2.4), z], 38)
    this.audience(t)
    this.doors.forEach((o, k) => { o.rotation.y = k ? PI - open * 1.1 : open * 1.1 })
    const peek = sin(u * 3.4)
    thief.pose({ z, y: floorAt(z), dir: 0, hop: .05 * sin(PI * a), lean: .20, squash: .05 * cos(PI * 2 * a), legs: floor(step) % 2 ? [-.9 * sin(PI * a), .35 * sin(PI * a)] : [.35 * sin(PI * a), -.9 * sin(PI * a)], head: [-.12, peek * .75, peek * .08], left: [-1.25, .3, -.15], right: [-1.25, -.3, -.15], look: [peek, 0], mouth: 'smile', brow: [.42, -.010], tail: peek * .4 })
    this.hold(this.box, thief, 0, .115, .24, .05, 0, 0, .95)
  }
  found(u, t) {
    const { thief, usher } = this.cast, p = places[3], cut = .85
    if (u < cut) {
      const jump = bell(u, .02, .36), snap = pop(u, 0, .14)
      this.dim(.34)
      this.shoot([p.x + .5, 1.05, 3.0], [p.x + .04, .86, .72], mix(42, 36, snap))
      this.audience(t, [3], q => clamp((p.x - q.x) * .6, -.8, .8))
      thief.pose({ x: p.x, y: p.y + seatHigh, z: p.z + .05, sit: true, hop: jump * .2, left: [-.3, 0, 1.5 + .3 * sin(u * 40)], right: [-.3, 0, 1.5 - .3 * sin(u * 40)], legs: [-.4 * jump, -.4 * jump], spread: .4, eye: 'wide', mouth: 'grit', head: [0, .03 * sin(u * 60), 0] })
      this.show(this.box, p.x, p.y + 1.35 + 1.6 * u - 3 * u * u, p.z + .35, u * 5, 0, u * 3, .95)
      this.show(this.bangs[0], p.x + .42, p.y + 1.22, p.z + .15, 0, .2, -.25, snap * 1.25)
      this.lightUp([p.x + .3, 1.1, p.z + 1.3], '#fff0b0', 1.0, 2.1)
      this.throwCorn(u, k => [.02 * (k % 6), p.x + (chance(k + 2) - .5) * .5, p.y + 1.2, p.z + .3, (chance(k) - .5) * 2, .8 + chance(k + 5) * 1.6, chance(k + 9) * .9], 30)
      this.show(this.drops[0], p.x - .46, p.y + 1.1, p.z + .2, 0, 0, .7, snap * 1.2)
      return
    }
    // The other side: the usher with the torch.
    const v = u - cut, snap = pop(v, 0, .2)
    this.dim(.5)
    this.shoot([.55, .62, 3.4], [-.30, .46, 0], 34, .06)
    this.audience(t, [3, 8, 2])
    usher.pose({ x: -.42, z: 1.25, dir: .5, lean: .12, left: [0, 0, .75], right: [-1.5, 0, -.1], head: [-.02, .1, 0], eye: 'eye', brow: [.5, -.012], mouth: 'shout', open: .6 + .35 * abs(sin(v * 16)), squash: (1 - snap) * .12, tail: sin(v * 14) * .5 })
    this.torchFrom(usher, 1)
    this.lightUp([-.1, .9, 2.2], '#fff0b0', .22, 1.6)
  }
  torchFrom(actor, side, aim = [0, 0, 0]) {
    actor.root.updateMatrixWorld(true)
    const at = actor.arms[side].hand.getWorldPosition(new T.Vector3()), dir = actor.root.rotation.y
    this.show(this.torch, at.x, at.y + .01, at.z, aim[0], dir + aim[1], 0)
    this.show(this.beam, at.x + sin(dir) * .1, at.y + .01, at.z + cos(dir) * .1, aim[0], dir + aim[1], 0)
  }
  chase(u, t) {
    const { thief, usher } = this.cast, first = u < 1.35
    this.dim(.8)
    const beg = [-2.3, 0, 1.2]
    if (first) {
      const x = mix(-3.6, 3.9, u / 1.35), y = x - 1.25, p = u / .115
      this.shoot([x * .72 - .3, .92, 5.7], [x * .8 - .45, .55, 2], 34, .03 * sin(u * 9))
      this.audience(t, [], q => clamp(atan2(x - q.x, 2.4 - q.z), -1.2, 1.2), q => .03 * abs(sin(t * 7 + q.x * 3)))
      thief.pose({ x, z: 2.35, dir: PI / 2, ...running(p, 1.1), lean: .30, left: [-1.9 + .4 * sin(p * PI), 0, .5], right: [-1.9 - .4 * sin(p * PI), 0, .5], eye: 'wide', mouth: 'grit', head: [-.2, 0, 0], tail: sin(u * 22) * .8 })
      usher.pose({ x: y, z: 2.35, dir: PI / 2, ...running(p + .5, 1), lean: .24, left: [-1 + sin(p * PI), 0, .5], right: [-1.55, 0, 0], brow: [.5, -.012], mouth: 'shout', open: .8, head: [-.15, 0, 0], tail: sin(u * 20) * .6 })
      this.torchFrom(usher, 1)
      this.throwCorn(u, k => { const s = k * .04, q = mix(-3.6, 3.9, s / 1.35); return [s, q - .1, .75, 2.35, .6 * (chance(k) - .8), 1 + chance(k + 4), (chance(k + 8) - .5) * .9] }, 34)
      for (const k of [0, 1]) { const f = (u * 3 + k * .5) % 1; this.show(this.drops[k], x - .30 - f * .45, 1.0 + k * .12 + .25 * f - .5 * f * f, 2.55, 0, 0, 1.2, 1.1 * (1 - f * .6)) }
      return beg
    }
    // Up the aisle, straight at us.
    const v = u - 1.35, p = v / .115, z = mix(-2.6, 3.5, v / 1.15), back = z - 1.15
    this.shoot([.12, .55 + .02 * sin(v * 50), 5.0], [0, .72, 1], 40, .05 * sin(v * 8))
    this.audience(t, [], q => clamp(atan2(-q.x, 3 - q.z), -.9, .9), q => .03 * abs(sin(t * 7 + q.x * 3)))
    thief.pose({ z, x: .12 * sin(v * 7), y: floorAt(z), ...running(p, 1.1), lean: .26, left: [-2.2 + .5 * sin(p * PI), 0, .7], right: [-2.2 - .5 * sin(p * PI), 0, .7], eye: 'wide', mouth: 'shout', open: 1, head: [-.24, 0, .06 * sin(v * 20)] })
    usher.pose({ z: back, x: -.42, y: floorAt(back), ...running(p + .5, 1), lean: .22, left: [-1 + sin(p * PI), 0, .5], right: [-1.5, 0, 0], brow: [.5, -.012], mouth: 'shout', open: .8, head: [-.18, 0, 0] })
    this.torchFrom(usher, 1, [-.02, .06, 0])
    this.throwCorn(v, k => { const s = k * .036, q = mix(-2.6, 3.5, s / 1.15); return [s, .1 * sin(k), .7 + floorAt(q), q, (chance(k) - .5) * 1.6, 1 + chance(k + 4), -.4, floorAt(q) + .03] }, 32)
  }
  // How it ends is different in every room.
  caught(u, t) { this.audience(t, [], q => clamp(-q.x * .22, -.6, .6)); this['end' + this.house](u, t) }
  end0(u) { // wound up in the curtain
    const { thief, usher } = this.cast, w = 1 - (1 - min(1, u / .7)) ** 2, dizzy = u * 7
    this.shoot([.35, .95, 5.1], [-.05, .60, 2.4], 34)
    thief.pose({ x: .38, z: 2.5, dir: (1 - w) * 14 + .1 * sin(dizzy), y: .02, left: [0, 0, .1], right: [0, 0, .1], eye: u < .7 ? 'wide' : 'arc', mouth: 'grit', head: [.06 * sin(dizzy), 0, .14 * cos(dizzy)] })
    this.show(this.roll, .38, 0, 2.5, 0, (1 - w) * 14, .03 * sin(dizzy), 1).scale.set(.80, .60 * ease(u, 0, .3), .80)
    const nod = ease(u, .7, .95)
    usher.pose({ x: -.55, z: 2.5, dir: .5 * (1 - nod), left: [0, 0, .42], right: [-.5 * nod, 0, .4 + nod * 1.9 + .2 * sin(u * 14) * nod], eye: nod > .5 ? 'arc' : 'eye', mouth: 'shout', open: .7, hop: nod * .06 * abs(sin(u * 9)), tail: sin(u * 8) * .6 })
  }
  end1(u, t) { // no weight in here
    const { thief, usher } = this.cast, up = ease(u, 0, 1.6)
    this.shoot([.2, .95, 5.4], [0, .55 + .45 * up, 2.2], 36, .10 * sin(u * 1.4))
    this.audience(t, [], q => clamp(-q.x * .22, -.6, .6), q => up * .12 * (1 + sin(t * 1.6 + q.x * 4)))
    thief.pose({ x: .45 + .06 * sin(u * 2), y: .15 + up * .72, z: 2.4, spin: [u * 1.5 - .3, 0, -.3 - u * .7], left: [-1 + .6 * sin(u * 9), 0, 1.2], right: [-1 - .6 * sin(u * 9), 0, 1.2], legs: [.7 * sin(u * 8), -.7 * sin(u * 8)], eye: 'wide', mouth: 'grit' })
    usher.pose({ x: -.55, y: .08 + up * .5, z: 2.4, spin: [-.1, .3, .25 * sin(u * 2)], left: [0, 0, 1.0], right: [-1.3, 0, .5], legs: [.3, -.2], eye: 'arc', mouth: 'shout', open: .7 })
    for (const [k, a] of [thief, usher].entries()) { a.root.updateMatrixWorld(true); const p = a.face.getWorldPosition(new T.Vector3()); this.show(this.bowl[k], p.x, p.y + .03, p.z) }
    this.throwCorn(0, () => null, 0)
    const m = this.at, q = new T.Quaternion(), e = new T.Euler()
    for (let k = 0; k < 26; k++) this.corn.setMatrixAt(k, m.compose(new T.Vector3((chance(k) - .5) * 3.4, .25 + chance(k + 7) * 1.2 + up * .25, 2 + chance(k + 3) * 1.4), q.setFromEuler(e.set(u + k, u * .7 + k, k)), new T.Vector3(1.1, 1.1, 1.1)))
    this.corn.instanceMatrix.needsUpdate = true
  }
  end2(u) { // head first into the great cushion
    const { thief, usher } = this.cast, fly = min(1, u / .42), sunk = pop(u, .42, .75), wob = u > .42 ? Math.exp(-(u - .42) * 3) * sin((u - .42) * 24) : 0
    this.shoot([.3, .92, 5.2], [.05, .52, 2.4], 34)
    this.show(this.bag, .5, 0, 2.3, 0, -.4, 0).scale.set(1.35 + .10 * wob, 1.25 - .16 * wob - .1 * sunk, 1.35 + .10 * wob)
    thief.pose({ x: mix(-.9, .52, fly), y: fly < 1 ? .1 + .9 * bell(u, 0, .6) : .80 - .04 * sunk + .02 * wob, z: 2.35, dir: PI / 2, spin: [mix(.6, 2.85, fly), 0, 0], left: [-2.8, 0, .5], right: [-2.8, 0, .5], legs: [.75 * sin(u * 15), -.75 * sin(u * 15)], eye: 'wide', mouth: 'shout', tail: sin(u * 16) * .7 })
    const n = ease(u, .7, .95)
    usher.pose({ x: -.62, z: 2.6, dir: .55 * (1 - n), left: [-.9 * n, 0, .42 + .2 * n], right: [0, 0, .42 + n * 2 + .2 * n * sin(u * 14)], eye: n > .5 ? 'arc' : 'eye', mouth: 'shout', open: .7, hop: n * .06 * abs(sin(u * 9)), tail: sin(u * 8) * .6 })
  }
  end3(u) { // a net, as in the old films
    const { thief, usher } = this.cast, down = min(1, u / .3) ** 2, wob = u > .3 ? Math.exp(-(u - .3) * 4) * sin((u - .3) * 26) : 0, n = ease(u, .75, 1)
    this.shoot([.1, .95, 5.1], [0, .58, 2.4], 34)
    thief.pose({ x: .42, z: 2.4, dir: -.15, hop: .03 * abs(sin(u * 18)) * (1 - n), squash: .10 * wob + .05 * n, left: [-.6, 0, .9 + .3 * sin(u * 26) * (1 - n)], right: [-.6, 0, .9 - .3 * sin(u * 26) * (1 - n)], eye: n > .5 ? 'arc' : 'wide', mouth: n > .5 ? 'smile' : 'grit', head: [n * .3, 0, 0] })
    this.show(this.net, .42, mix(1.5, .28, down) + .02 * wob, 2.4, 0, PI, mix(-.9, .06, down) + .05 * wob, 1.35)
    usher.pose({ x: -.85, z: 2.5, dir: mix(.7, .15, n), left: [-1.2, 0, .3], right: [-1.35, 0, .2], lean: .18 * (1 - n), eye: n > .5 ? 'arc' : 'eye', brow: n > .5 ? null : [.5, -.012], mouth: 'shout', open: .7, tail: sin(u * 8) * .6 })
  }
  end4(u, t) { // the lights go out, and somebody is there already
    const { thief, usher } = this.cast, dark = ease(u, 0, .25), leap = min(1, max(0, u - .85) / .28), held = leap >= 1
    this.dim(1 - .85 * dark)
    this.shoot([.1, .9, 5.0], [0, .66, 2.3], 34, .02 * sin(u * 30) * (u > .8 && u < 1.2))
    this.audience(t, places.map((_, k) => k))
    this.stare.visible = true
    const q = new T.Quaternion(), one = new T.Vector3()
    for (let k = 0; k < 14; k++) {
      const x = (chance(k) - .5) * 5.4, y = .85 + chance(k + 20) * 1.0, z = .9 - chance(k + 40) * 1.6, on = pop(u, .3 + k * .035, .45 + k * .035), shut = blink(t * 1.4, k)
      for (const s of [0, 1]) this.stare.setMatrixAt(k * 2 + s, this.at.compose(new T.Vector3(x + (s - .5) * .21, y, z), q, one.set(.062 * on, .076 * on * (1 - .92 * shut), .02).max(new T.Vector3(1e-4, 1e-4, 1e-4))))
    }
    this.stare.instanceMatrix.needsUpdate = true
    const shiver = .012 * sin(u * 70)
    this.lightUp([-.1, 1.1, 3.3], '#ffb060', .85 + .08 * sin(u * 17), 2.0)
    usher.pose({ x: -.28 + (held ? shiver : 0), z: 2.35, dir: .1, left: [-1.4 * leap, .2, .1], right: [-1.4 * leap, -.2, .1], eye: held ? 'wide' : 'eye', mouth: held ? 'grit' : 'smile', head: [0, held ? 0 : .3, 0] })
    thief.pose(held
      ? { x: .04 + shiver, y: .24, z: 2.62, sit: true, dir: .1, spin: [0, 0, -.5], left: [-2.2, 0, .3], right: [-2.2, 0, .3], legs: [-.4, -.4], eye: 'wide', mouth: 'grit', head: [0, -.25, .25] }
      : { x: mix(.62, .04, leap), y: .5 * bell(u, .85, 1.3), z: mix(2.35, 2.62, leap), dir: mix(-.2, .9, leap), hop: u > .5 && u < .85 ? .03 : 0, twist: -.5 * ease(u, .1, .3) * (1 - leap), head: [0, -.9 * ease(u, .1, .3) * (1 - leap), 0], left: [-2.4 * leap, 0, .4 + ease(u, .55, .7)], right: [-2.4 * leap, 0, .4 + ease(u, .55, .7)], eye: u > .55 ? 'wide' : 'eye', mouth: u > .6 ? 'shout' : 'smile', open: 1 })
    if (u > .55 && u < 1.1) this.show(this.bangs[0], .95, 1.25, 2.4, 0, 0, -.2, pop(u, .55, .7))
  }
  start(u, t) {
    const { usher } = this.cast
    this.dim(1 - .45 * ease(u, .5, 1.6))
    this.shoot([0, mix(1.05, 1.25, u / 1.7), mix(5.3, 6.1, ease(u, 0, 1.7))], [0, .40, 1.2], 36)
    this.audience(t, [], () => 0, q => .05 * abs(sin(u * 8 + q.x)) * (1 - ease(u, .6, 1)))
    usher.pose({ x: 0, z: 2.5, left: [0, 0, .42], right: [-.35, 0, 2.2], eye: 'arc', mouth: 'shout', open: .8, hop: .05 * abs(sin(u * 8)) * (1 - ease(u, .6, 1)), tail: sin(u * 5) * .5 })
  }
  draw(t, next) {
    const r = studio.renderer
    this.play(t, next)
    if (!r) return
    const before = r.getRenderTarget()
    r.setRenderTarget(this.target)
    r.render(this.scene, this.camera)
    r.setRenderTarget(before)
  }
  dispose() { this.target.dispose(); this.text.dispose(); this.scene.traverse(o => { if (o.isMesh && o.material !== shadowMat) o.material.dispose() }) }
}

// Scenes whose names are also the names of things in them.
const acts = {
  talk(u, t) {
    const { a, b, c } = this.cast, p = places[3], q = places[4], r = places[9], hush = ease(u, 2.45, 2.65), chat = 1 - hush
    this.shoot([1.30 + .06 * sin(u * .8), 1.0, 3.15], [1.36, .80, .3], 36)
    this.audience(t, [3, 4, 9])
    const say = s => max(0, sin(u * 21 + s)) * (.6 + .4 * sin(u * 5 + s)), turns = u < 1.2 ? 1 : 0
    a.pose({ x: p.x, y: p.y + seatHigh, z: p.z + .05, sit: true, twist: .4 * chat, head: [.02, .62 * chat, .07 * sin(u * 9) * chat + hush * .06], left: [mix(-.7, -2.1, hush), 0, mix(.3, -.45, hush)], right: [mix(-1.1 + .4 * sin(u * 12), -2.1, hush), 0, mix(.5, -.45, hush)], mouth: chat > .5 ? 'shout' : 'smile', open: .25 + .75 * say(0), eye: chat > .5 ? (turns ? 'eye' : 'arc') : 'wide', blink: blink(t, 1), hop: .012 * abs(sin(u * 11)) * chat, tail: sin(u * 6) * .5 })
    b.pose({ x: q.x, y: q.y + seatHigh, z: q.z + .05, sit: true, twist: -.4 * chat, head: [.02, -.62 * chat, -.07 * sin(u * 8 + 1) * chat - hush * .06], left: [mix(-1.1 + .4 * sin(u * 11), -2.1, hush), 0, mix(.5, -.45, hush)], right: [mix(-.7, -2.1, hush), 0, mix(.3, -.45, hush)], mouth: chat > .5 ? 'shout' : 'smile', open: .25 + .75 * say(2.4), eye: chat > .5 ? (turns ? 'arc' : 'eye') : 'wide', blink: blink(t, 2), hop: .012 * abs(sin(u * 10 + 1)) * chat, tail: sin(u * 5) * .5 })
    // The one behind leans over: しーっ.
    const up = ease(u, 1.9, 2.4)
    c.pose({ x: mix(r.x, 1.375, up), y: r.y + seatHigh + up * .10, z: r.z + .05 + up * .28, sit: true, lean: up * .22, head: [0, .05 * sin(u * 30) * (up < 1), .05], left: [-.8, 0, .3], right: [mix(-.6, -2.35, up), 0, mix(.3, -.55, up)], mouth: 'smile', eye: 'eye', brow: [.42, -.010], blink: blink(t, 6), ear: .2 * sin(u * 24) * (u < 1.9) })
    const bob = .015 * sin(u * 7)
    if (u < 2.45) { this.show(this.talk[0], .62, 1.28 + bob, .85, 0, 0, .08, pop(u, .2, .45) * .95); this.show(this.talk[1], 2.18, 1.26 - bob, .85, 0, 0, -.08, pop(u, .75, 1.0) * .95) }
  },
  phone(u, t) {
    const { a, b } = this.cast, p = places[2], q = places[1], off = ease(u, 2.7, 2.85), glare = 1 - off, sorry = ease(u, 2.1, 2.4)
    this.dim(.34)
    this.shoot([-1.35, .98, 2.95 - u * .06], [-1.33, .76, .5], 35)
    this.audience(t, [1, 2], s => glare > .5 && s.r < 2 && s.c < 3 ? clamp((p.x - s.x) * .6, -.6, .6) : 0)
    a.pose({ x: p.x, y: p.y + seatHigh, z: p.z + .05, sit: true, head: [mix(.20, 0, sorry), mix(0, -.45 * (1 - off), sorry), 0], left: [mix(-1.35, -1.1, off), .3, -.12], right: [-1.35 - .10 * max(0, sin(u * 16)) * (1 - sorry), -.3, -.12], look: [0, -.8 * (1 - sorry)], eye: off > .5 ? 'arc' : sorry > .5 ? 'wide' : 'eye', mouth: 'smile', blink: blink(t, 1), tail: sin(u * 4) * .4 })
    // Whoever sits beside is dazzled.
    b.pose({ x: q.x, y: q.y + seatHigh, z: q.z + .05, sit: true, lean: -.05 * glare, roll: .10 * glare, head: [-.04, .25 * glare, .12 * glare], left: [-.7, 0, .3], right: [mix(-.7, -2.3, glare), 0, mix(.3, -.2, glare)], eye: off > .5 ? 'eye' : 'arc', mouth: off > .5 ? 'smile' : 'grit', brow: glare > .5 ? [-.4, -.01] : null, blink: blink(t, 5), tail: sin(u * 4 + 1) * .4 })
    this.hold(this.phone, a, 0, mix(.135, .06, off), mix(.27, .20, off), -.5, PI, 0, 1.15 * (1 - ease(u, 2.95, 3.15)))
    this.lightUp([p.x, p.y + seatHigh + .30, p.z + .5], '#8fc8ff', 1.35 * glare * (.92 + .08 * sin(u * 23)), 1.15)
  },
  lens(u, t) {
    const { thief } = this.cast, p = places[3], up = pop(u, .3, .75), scan = sin(u * 3.2)
    this.dim(.55)
    this.shoot([p.x - .36 + u * .05, .95, 2.75], [p.x + .04, .74, .72], 34)
    this.audience(t, [3])
    thief.pose({ x: p.x, y: p.y + seatHigh, z: p.z + .05, sit: true, lean: .08, head: [.06, scan * .12, .05 * scan], left: [-1.25, .3, -.12], right: [-1.25, -.3, -.12], look: [scan * .6, 0], eye: u > 1.2 ? 'arc' : 'eye', brow: [.42, -.010], mouth: u > 1.2 ? 'shout' : 'smile', open: .45, tail: scan * .5 })
    this.hold(this.box, thief, 0, .09, .25, .05, 0, 0, 1)
    this.hold(this.lens, thief, 0, .105 + .165 * up, .29, 0, scan * .22, 0, .95)
    if (up > .6 && (u * 2.4) % 1 < .55) { this.hold(this.dot, thief, .062, .165 + .165 * up, .29) }
    this.throwCorn(u, k => [.34 + .015 * k, p.x, p.y + .82, p.z + .32, (k % 2 ? 1 : -1) * (.5 + chance(k) * .7), .5 + chance(k + 3) * .8, .3 + chance(k + 6) * .5], 10)
  },
}
