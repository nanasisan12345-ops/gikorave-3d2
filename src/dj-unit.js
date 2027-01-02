// The DJ booth as it stands in the game corner (tools/blender/dj.py): four club players and a mixer
// with wheels, knobs and faders where the DJ has them, and what happens in front of it: lamps, and
// cats that come to dance when it is warm.
import { T, canvas } from './art.js'
import { drawFigure } from './avatar.js'
import { halo, lacquer } from './beat-cabinet.js'
import { rich, richGeometry } from './rich.js'
import { Lamps, cover, custom, drawScreen, gear, hotInks, inputs, mixerAt, mm, point, prints, screenSize, spots, table } from './dj-gear.js'
import { COLOR, at, chan, msOf, songs, switches } from './dj-mix.js'
import { amount, effects, lasts, padAt, timeAt } from './dj-fx.js'
import { colors } from './dj-color.js'
import { faderOf } from './dj-moves.js'
import neon from '../assets/dj/neon.json' with { type: 'json' }

const { sin, cos, abs, exp, PI, min, max } = Math
const { player, mixer } = gear, onMixer = (x, z) => ({ x: mixerAt[0] + x * mm, z: mixerAt[1] + z * mm }), high = y => table + y * mm
export { table }
// What the hands reach while all of it is in the picture: the wheels of the players and the crossfader.
export const reach = player.jog[2] * mm
export const discs = spots.map(([x, z]) => ({ x, y: high(player.jog[3]), z: z + player.jog[1] * mm }))
export const crossAt = { ...onMixer(...mixer.faders.cross), y: high(mixer.face + 10), half: mixer.faders.cross[2] * mm }
// One turn of the wheel, in ms of the song: 33 1/3 rounds a minute.
export const round = 1800
const orange = 0xff9a2e, green = 0x3dff7a, blue = 0x3f9dff, white = 0xeaf2ff, red = 0xff3b30, hot = hotInks.map(c => new T.Color(c).getHex()), letters = [...'ABCDEFGH']
const knobTurn = 5.2
const kinds = [1, 8, 4, 5, 11, 16, 9, 12]
// The middle stays free: the DJ is to be seen from the floor.
const places = [[-.72, -1.84], [.74, -1.90], [-1.34, -1.62], [1.38, -1.68], [-1.12, -2.46], [1.16, -2.52], [-.70, -2.88], [.74, -2.94]]
const poses = [[9, 8], [14, 16], [23, 21], [9, 14], [23, 8], [16, 14], [9, 23], [14, 9]]
const bright = [.45, .7, 1, 1.18, 1.35], demo = n => /^(in|out|reloop|beat|cue$)/.test(n) ? orange : /^(play|reset|usb)/.test(n) ? green : /^(slip|quantize|memory|delete|mastertempo)$/.test(n) ? red : /^cue[A-H]$/.test(n) ? hot[n.charCodeAt(3) - 65] : white
const lamps = [[.10, .62, 1], [1, .20, .66], [1, .74, .22], [.42, .36, 1]]

export class DjUnit {
  // behind: how far the wall is from the table
  constructor(behind = 1.75) {
    const u = this.u = { uNeon: { value: new T.Vector3(1, 1, 1) }, uTime: { value: 0 }, uBass: { value: .5 }, uChase: { value: 1 } }
    this.group = new T.Group()
    this.group.name = 'dj-booth'
    this.mat = lacquer(u)
    const put = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); this.group.add(o); return o }
    put(rich('dj-desk', this.mat))
    const glow = this.glow = [put(halo(neon['dj-desk'], u))]
    /* on the wall behind the DJ, who looks away from it */
    const wall = this.wall = put(new T.Group(), 0, 0, behind)
    wall.rotation.y = PI
    glow.push(halo(neon['dj-wall'], u))
    wall.add(rich('dj-wall', this.mat), glow[1])
    for (const g of glow) g.frustumCulled = false
    /* four players and the mixer */
    const many = (name, n) => { const m = new T.InstancedMesh(richGeometry(name), this.mat, n); m.frustumCulled = false; this.group.add(m); return m }, lay = this.lay = new T.Object3D()
    this.lie = (m, i, x, y, z, turn = 0, a = 1, b = a, c = a, lean = 0) => { lay.position.set(x, y, z); lay.rotation.set(lean, turn, 0); lay.scale.set(a, b, c); lay.updateMatrix(); m.setMatrixAt(i, lay.matrix); m.instanceMatrix.needsUpdate = true }
    const bodies = many('dj-player', 4)
    this.jogs = many('dj-jog', 4)
    spots.forEach(([x, z], i) => { this.lie(bodies, i, x, table, z); this.lie(this.jogs, i, x, high(player.jog[3]), z + player.jog[1] * mm) })
    put(rich('dj-mixer', this.mat), mixerAt[0], table, mixerAt[1])
    this.printed = [prints('player', spots), prints('mixer', [mixerAt])]
    this.group.add(...this.printed)
    /* knobs, faders and switches, by the names of assets/dj/gear.json */
    // Where knobs and switches stand that the sound does not know yet; only the DJ sees them.
    this.own = new Map()
    this.knobs = Object.keys(mixer.knobs).map(n => ['mixer', mixerAt, n, mixer.knobs[n]]).concat(spots.flatMap((o, i) => Object.keys(player.knobs).map(n => ['player', o, i + n, player.knobs[n]])))
    this.knobMesh = many('dj-knob', this.knobs.length)
    this.knobAt = new Map(this.knobs.map(([device, o, n, k], i) => [n, { i, k, p: point(device, o, k[0], k[1], gear[device].face), v: null }]))
    for (const [n, { k }] of this.knobAt) this.turn(n, k[3])
    const faders = Object.keys(mixer.faders).map(n => ['mixer', mixerAt, n, mixer.faders[n]]).concat(spots.map((o, i) => ['player', o, 'tempo' + i, player.faders.tempo]))
    this.faderMesh = many('dj-fader', faders.length)
    this.faderAt = new Map(faders.map(([device, o, n, k], i) => [n, { i, k, o, y: gear[device].face + (device === 'player' ? 1.4 : .2), v: null }]))
    for (const n of this.faderAt.keys()) this.push(n, .5)
    const switches = Object.entries(mixer.switches)
    // The levers for the direction are switches as well, only larger.
    this.switchMesh = many('dj-switch', switches.length + 4)
    this.switchAt = new Map(switches.map(([n, [x, z, go, , upright]], i) => [n, { i, x: mixerAt[0] + x * mm, z: mixerAt[1] + z * mm, y: high(mixer.face + .8), go: go * mm, upright, size: [mm], v: null }]))
    spots.forEach((o, i) => { const [x, z, go] = player.levers.direction; this.switchAt.set('direction' + i, { i: switches.length + i, x: o[0] + x * mm, z: o[1] + z * mm, y: high(player.face + 1), go: go * mm, upright: 1, size: [1.7 * mm, 2 * mm, 2.4 * mm], v: null }) })
    for (const [n, [, , , on]] of switches) this.slide(n, n === 'centerlock' ? 2 : on)
    spots.forEach((_, i) => this.slide('direction' + i, 1)) // the monitors of the keeper show a booth that nobody has set going
    this.dials = many('dj-dial', 4)
    this.dialAt = spots.map(() => 0)
    spots.forEach((_, i) => this.spin(i, 0))
    /* lamps */
    const l = this.light = new Lamps(), key = (device, o, n, name) => { const [x, z, w, d, y, lean] = gear[device].keys[n]; l.rect(name, device, o, x, z, w - .8, d - .8, y + .15, lean) }, ring = (device, o, n, name) => { const [x, z, , , a, b] = gear[device].rounds[n]; l.ring(name, device, o, x, z, a, b, gear[device].face + 1.75) }
    spots.forEach((o, i) => {
      for (const n of Object.keys(player.keys)) key('player', o, n, i + n)
      for (const [n, [x, z, r, y, a, b]] of Object.entries(player.rounds)) a || b ? ring('player', o, n, i + n) : l.ring(i + n, 'player', o, x, z, .2, r - .8, y + .2, 20)
      for (const [n, z] of [['vinyl', -17.4], ['cdj', -11.8]]) l.rect(i + n, 'player', o, 135.4, z, 16, 5, player.face + 1.7)
      l.ring(i + 'selector', 'player', o, player.dial[0], player.dial[1], player.dial[2] + .8, player.dial[2] + 2.4, player.dial[4] + .25, 40, 1)
      l.ring(i + 'jog', 'player', o, player.jog[0], player.jog[1], 105.2, 109.6, player.face + 4.1, 96)
    })
    for (const n of Object.keys(mixer.keys)) key('mixer', mixerAt, n, n)
    for (const n of Object.keys(mixer.rounds)) ring('mixer', mixerAt, n, n)
    for (const [n, a] of Object.entries(mixer.lamps)) l.rect(n, 'mixer', mixerAt, ...a)
    for (const [n, [x, z, pitch, count, w, d, y]] of Object.entries(mixer.meters)) for (let k = 0; k < count; k++) l.rect('m' + n + k, 'mixer', mixerAt, x, z + k * pitch, w, d, y + .1)
    for (let k = 0; k < 8; k++) l.rect('pad' + k, 'mixer', mixerAt, mixer.xpad[0] + (k - 3.5) * mixer.xpad[2] / 8, mixer.xpad[1], mixer.xpad[2] / 8 - .8, mixer.xpad[3], mixer.xpad[4] + .1)
    this.group.add(l.build())
    // What only the DJ sees: keys under a finger, and what is set.
    this.held = new Map(); this.panel = null
    /* the screens, and the round displays that stand still in the wheels */
    const [sx, sz, sw, sh, sy] = player.screen, disc = new T.CircleGeometry(player.jog[4] * mm, 48).rotateX(-PI / 2), hand = new T.PlaneGeometry(2.6 * mm, 13 * mm).rotateX(-PI / 2).translate(0, 0, -26.5 * mm), pane = new T.PlaneGeometry(sw * mm, sh * mm).rotateX(-PI / 2 + player.tilt[2]), sheet = disc.clone()
    this.flat = [disc, hand, pane, sheet]
    this.decks = spots.map((o, i) => {
      const map = canvas(...screenSize, () => {}, true), screen = new T.Mesh(pane, new T.MeshBasicMaterial({ map, fog: false })), art = put(new T.Mesh(disc, new T.MeshBasicMaterial({ fog: false, color: '#10131b' })), o[0], high(player.jog[3] - .5), o[1] + player.jog[1] * mm), mark = put(new T.Mesh(hand, new T.MeshBasicMaterial({ fog: false, color: '#ffffff' })), o[0], high(player.jog[3] - .1), o[1] + player.jog[1] * mm)
      map.generateMipmaps = false; map.minFilter = T.LinearFilter
      screen.position.copy(point('player', o, sx, sz, sy, 1)); this.group.add(screen)
      mark.visible = false
      // What is written over the picture in the wheel: only the DJ is close enough to read it.
      const signs = canvas(192, 192, () => {}, true), tags = put(new T.Mesh(sheet, new T.MeshBasicMaterial({ map: signs, transparent: true, depthWrite: false, fog: false })), o[0], high(player.jog[3] - .3), o[1] + player.jog[1] * mm)
      tags.visible = false; tags.renderOrder = 1
      drawScreen(map.image.getContext('2d'), i + 1)
      return { map, screen, art, mark, signs, tags, told: '', song: -1, angle: 0, pos: 0, drawn: -9 }
    })
    this.shown = ''
    this.small = canvas(270, 202, () => {}, true)
    const [dx, dz, dw, dh, dy] = mixer.display, spot = onMixer(dx, dz)
    this.screen = put(new T.Mesh(new T.PlaneGeometry(dw * mm, dh * mm).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: this.small, fog: false })), spot.x, high(dy), spot.z)
    /* in front of it */
    this.floor = put(new T.Group())
    this.floor.visible = false
    const cone = this.cone = new T.CylinderGeometry(.05, .70, 4.2, 22, 1, true).translate(0, -2.1, 0), pool = this.pool = new T.PlaneGeometry(2.1, 2.1).rotateX(-PI / 2)
    this.beams = [[-1.0, -1.6], [1.0, -1.6], [-.55, -2.4], [.55, -2.4]].map(([x, z], i) => {
      const color = new T.Vector3(...lamps[i]), of = (vertexShader, fragmentShader) => new T.ShaderMaterial({ uniforms: { uOn: { value: 0 }, uColor: { value: color } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader, fragmentShader })
      const b = new T.Mesh(cone, of('varying float vY;varying vec3 vN,vV;void main(){vY=-position.y/4.2;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
        'uniform float uOn;uniform vec3 uColor;varying float vY;varying vec3 vN,vV;void main(){float f=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(uColor*f*f*(1.-vY)*uOn,1.);}'))
      const s = new T.Mesh(pool, of('varying vec2 vAt;void main(){vAt=position.xz/1.05;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        'uniform float uOn;uniform vec3 uColor;varying vec2 vAt;void main(){float a=max(0.,1.-length(vAt));gl_FragColor=vec4(uColor*a*a*(1.6-a)*uOn,1.);}'))
      b.position.set(x, 4.2, z)
      b.renderOrder = 6
      s.renderOrder = 1
      this.floor.add(b, s)
      return { b, s, x, z }
    })
    this.cats = null
    this.view = null
    this.mood = { on: 0, pulse: 0 }
    this.eye = new T.Vector3()
  }
  // The dancers are drawn when the first record turns, one a frame.
  invite() {
    this.cats ??= kinds.map((kind, i) => {
      const m = new T.Mesh(this.sheet ??= new T.PlaneGeometry(1.364, 1.59).translate(0, .795, 0), new T.MeshBasicMaterial({ transparent: true, alphaTest: .1, side: T.DoubleSide, opacity: 0, fog: false }))
      m.visible = false
      m.renderOrder = 3
      this.floor.add(m)
      const [x, z] = places[i]
      return { m, kind, maps: null, x, z, here: 0, seed: i * .37, i }
    })
    const c = this.cats.find(c => !c.maps)
    if (!c) return
    c.maps = [false, true].map(back => poses[c.i].map((frame, k) => { const t = canvas(156, 182, () => {}); drawFigure(t.image.getContext('2d'), c.kind, frame, false, !back && k === 0, back); t.needsUpdate = true; return t }))
  }
  turn(name, v) {
    const a = this.knobAt.get(name)
    if (!a || a.v !== null && abs(a.v - v) < .002) return
    a.v = v
    this.lie(this.knobMesh, a.i, a.p.x, a.p.y, a.p.z, -(v - .5) * knobTurn, a.k[2] * 1.1 * mm, 7.6 * mm, a.k[2] * 1.1 * mm)
  }
  // v from 0 to 1: up, or to the right
  push(name, v) {
    const a = this.faderAt.get(name)
    if (!a || a.v !== null && abs(a.v - v) < .001) return
    a.v = v
    const [x, z, go, upright, w, d] = a.k, by = (v * 2 - 1) * go
    this.lie(this.faderMesh, a.i, a.o[0] + (x + (upright ? 0 : by)) * mm, high(a.y), a.o[1] + (z - (upright ? by : 0)) * mm, upright ? 0 : PI / 2, w * mm, 15 * mm, d * mm)
  }
  // Places of a switch: 0, 1, 2 from the left or from above.
  slide(name, v) {
    const a = this.switchAt.get(name)
    if (!a || a.v === v) return
    a.v = v
    const by = (v - 1) * a.go
    this.lie(this.switchMesh, a.i, a.x + (a.upright ? 0 : by), a.y, a.z + (a.upright ? by : 0), a.upright ? PI / 2 : 0, ...a.size)
  }
  // The selector and the wheel of a player turn by some angle.
  spin(i, dial, jog = 0) {
    if (jog) { const d = this.decks[i]; d.angle -= jog; this.wheel(i) }
    if (jog && !dial) return
    const [x, z, , foot] = player.dial, p = point('player', spots[i], x, z, foot, 1)
    this.dialAt[i] -= dial
    this.lie(this.dials, i, p.x, p.y, p.z, this.dialAt[i], 1, 1, 1, player.tilt[2])
  }
  wheel(i) { this.lie(this.jogs, i, spots[i][0], high(player.jog[3]), spots[i][1] + player.jog[1] * mm, this.decks[i].angle) }
  // SLIP, VINYL, SYNC and MASTER round the picture in the wheel, and where the cue point lies.
  sign(d, v, p, leads) {
    d.tags.visible = !!(this.near && p && v?.song >= 0)
    if (!d.tags.visible) return
    const turn = v.grid ? Math.round(msOf(v.grid, p.cue) / round * 360) % 360 : -1, key = [p.slip, p.vinyl, v.sync, leads, turn].join()
    if (d.told === key) return
    d.told = key
    const c = d.signs.image.getContext('2d')
    c.clearRect(0, 0, 192, 192)
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 15px Arial,sans-serif'
    for (const [text, x, y, on, ink] of [['SLIP', 62, 34, p.slip, '#ff5a44'], ['VINYL', 128, 34, p.vinyl, '#6cd6ff'], ['SYNC', 59, 160, v.sync, '#ffffff'], ['MASTER', 127, 160, leads, '#ff9a2e']]) if (on) { const w = c.measureText(text).width + 8; c.fillStyle = '#05070cd8'; c.fillRect(x - w / 2, y - 11, w, 22); c.fillStyle = ink; c.fillText(text, x, y + 1) }
    if (turn >= 0) { c.save(); c.translate(96, 96); c.rotate(turn / 180 * PI); c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(-8, -95); c.lineTo(8, -95); c.lineTo(0, -80); c.fill(); c.restore() }
    d.signs.needsUpdate = true
  }
  // A key is under a finger, or no longer. It stays lit for a moment, however short the touch was.
  hold(name, on) { this.held.set(name, on ? Infinity : this.time + .12) }
  // The display of BEAT FX: tempo, effect, beats and the place on the X-PAD.
  text(bpm, e, fx, menu) {
    if (menu) return this.menu(menu.lines())
    const line = bpm ? bpm.toFixed(1) : '---.-', beats = fx.ms ? '−' : amount(fx.kind, fx.v), at = padAt(fx), time = !e.percent && (bpm || fx.ms) ? Math.round(lasts(fx, bpm)) + ' ms' : '', key = [line, e.name, beats, fx.on, at, time, fx.bpm, fx.q].join()
    if (this.shown === key) return
    this.shown = key
    const c = this.small.image.getContext('2d')
    c.fillStyle = '#05070d'; c.fillRect(0, 0, 270, 202)
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'
    c.fillStyle = '#8f9ab2'; c.font = '700 17px Arial,sans-serif'; c.fillText(fx.bpm ? 'TAP' : 'AUTO', 14, 30); c.fillText('BPM', 14, 62)
    if (fx.q) { c.fillStyle = '#ff4b3c'; c.beginPath(); c.arc(80, 24, 10, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 14px Arial,sans-serif'; c.fillText('Q', 80, 29) }
    c.textAlign = 'right'; c.fillStyle = '#fff'; c.font = '700 46px Arial,sans-serif'; c.fillText(line, 256, 60, 180)
    c.fillStyle = fx.on ? '#2f8dff' : '#1b2436'; c.fillRect(8, 78, 254, 42)
    c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 27px Arial,sans-serif'; c.fillText(e.name, 135, 109, 240)
    c.fillStyle = '#6fd0ff'; c.font = '700 40px Arial,sans-serif'; c.fillText(beats, time ? 70 : 135, 164, time ? 116 : 240)
    if (time) { c.fillStyle = fx.ms ? '#6fd0ff' : '#9fb0cc'; c.font = '700 29px Arial,sans-serif'; c.fillText(time, 194, 160, 128) }
    for (let i = 0; i < 8; i++) { c.fillStyle = i === at ? '#6fd0ff' : '#233048'; c.fillRect(12 + i * 31, 180, 27, 9) }
    this.small.needsUpdate = true
  }
  // UTILITY on the small display: five lines, the chosen one lit; a value under way is yellow.
  menu({ title, page, rows }) {
    const key = JSON.stringify([title, page, rows])
    if (this.shown === key) return
    this.shown = key
    const c = this.small.image.getContext('2d'), font = n => { c.font = '700 ' + n + 'px Arial,sans-serif' }
    c.fillStyle = '#05070d'; c.fillRect(0, 0, 270, 202); c.fillStyle = '#1b2436'; c.fillRect(0, 0, 270, 32)
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; font(19); c.fillText(title, 10, 17, 200); c.textAlign = 'right'; c.fillStyle = '#8f9ab2'; font(14); c.fillText(page, 262, 17)
    rows.forEach(([name, value, on, live], k) => { const y = 37 + k * 33; c.fillStyle = on ? '#2f6fe0' : '#0c111c'; c.fillRect(4, y, 262, 30); c.textAlign = 'left'; c.fillStyle = '#fff'; font(17); c.fillText(name, 12, y + 16, value ? 158 : 246); c.textAlign = 'right'; c.fillStyle = live ? '#ffd62e' : on ? '#fff' : '#6fd0ff'; c.fillText(value, 260, y + 16, 88) })
    this.small.needsUpdate = true
  }
  // view: {decks:[{song, pos, runs, rate}], mix:[level of every knob], beat, bpm, heat, peak, people:[{x,z}]}
  tick(time, camera, view = this.view) {
    const u = this.u, dt = min(.1, max(0, time - (this.time ?? time))), near = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), m = this.mood
    this.time = time
    // From behind the DJ nothing on the wall may hang before the eye.
    this.wall.visible = !this.near
    u.uTime.value = time
    const live = !!view?.decks.some(d => d.runs), beat = view?.beat ?? time * 2, part = beat - Math.floor(beat), pulse = live ? exp(-part * 4) * (view.bass ?? 1) : 0, heat = live ? view.heat : 0
    m.on = near(m.on, live ? 1 : 0, 2.2)
    m.heat = near(m.heat ?? 0, heat, 1.4)
    u.uChase.value = near(u.uChase.value, live ? .2 : 1, 3)
    const odd = Math.floor(beat) % 2, base = 1 - .18 * m.on
    u.uNeon.value.set(base + pulse * (odd ? .25 : .55), base + pulse * (odd ? .55 : .25), base + pulse * .5)
    u.uBass.value = near(u.uBass.value, live ? .3 + pulse : .45 + .15 * sin(time * 1.7), 18)
    if (view) this.show(view, time, near, live, part)
    /* the floor */
    this.floor.visible = m.on > .01
    if (!this.floor.visible) return
    this.beams.forEach(({ b, s, x, z }, i) => {
      const on = m.on * (.10 + .20 * m.heat) * (.55 + .6 * pulse * (i % 2 === odd ? 1 : .4)), a = beat * PI / 8 + i * 1.7, dx = .75 * sin(a), dz = .4 * cos(a * .7)
      b.material.uniforms.uOn.value = on
      s.material.uniforms.uOn.value = on * 1.5
      b.rotation.set(-Math.atan2(dz, 4.2), 0, Math.atan2(dx, 4.2))
      s.position.set(x + dx, .021 + i * .001, z + dz)
    })
    if (live) this.invite()
    if (!this.cats) return
    this.eye.copy(camera.position)
    this.group.worldToLocal(this.eye)
    const guests = live ? min(8, Math.floor(1.6 + m.heat * 7.5)) : 0
    this.cats.forEach((c, i) => {
      const free = !view?.people?.some(p => (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < .3)
      c.here = max(0, min(1, c.here + (c.maps && i < guests && free ? dt * 1.2 : -dt * 1.4)))
      c.m.visible = c.here > 0
      if (!c.here) return
      const e = 1 - (1 - c.here) ** 3, b = beat + c.seed * .12, jump = abs(sin(PI * b)) * (.05 + .17 * m.heat), dx = this.eye.x - c.x, dz = this.eye.z - c.z
      c.m.position.set(c.x, jump, c.z - (1 - e) * .8)
      c.m.rotation.set(0, Math.atan2(dx, dz), sin(PI * b / 2 + c.seed * 4) * .05 * (1 + m.heat))
      const land = 1 - .06 * (1 - min(1, jump * 12))
      c.m.scale.set(.9 / land, .9 * land, 1)
      c.m.material.opacity = e
      const l = lamps[i % 4], lamp = .74 + .16 * pulse
      c.m.material.color.setRGB(lamp * (.86 + .14 * l[0]), lamp * (.84 + .12 * l[1]), lamp * (.90 + .14 * l[2]))
      // They look at the DJ: whoever stands behind them sees their backs.
      const map = c.maps[dz > 0 ? 0 : 1][Math.floor(b / 2 + c.seed * 3) % 2 ? 1 : 0]
      if (c.m.material.map !== map) { c.m.material.map = map; c.m.material.needsUpdate = true }
    })
  }
  // The gear as the DJ has it.
  show(view, time, near, live, part) {
    const L = view.mix, { fx } = view, e = effects[fx.kind], l = this.light, blink = time % 1 < .5, beat = exp(-part * 3)
    const first = view.decks[view.lead], main = first?.runs ? { number: view.lead + 1, bar: first.bar, key: first.key } : null
    this.decks.forEach((d, i) => {
      const v = view.decks[i], song = v ? v.song : -1
      const p = this.panel?.decks[i], away = .02, image = p?.image && song >= 0
      if (d.song !== song || d.image !== image) { d.song = song; d.image = image; d.mark.visible = song >= 0; d.art.material.map = song >= 0 ? image ? custom() : cover(song) : null; d.art.material.color.set(song >= 0 ? '#e4e6ee' : '#10131b'); d.art.material.needsUpdate = true; d.drawn = -9 }
      const on = song >= 0, runs = !!v?.runs
      // How bright the DJ has set the two displays.
      const lit = p ? bright[p.lcd] : 1, lit2 = p ? bright[p.joglcd] : 1
      if (d.lit !== lit || d.lit2 !== lit2 || d.dark !== on) { d.lit = lit; d.lit2 = lit2; d.dark = on; d.screen.material.color.setScalar(lit); d.art.material.color.set(on ? '#e4e6ee' : '#10131b').multiplyScalar(lit2) }
      const ring = p ? p.glow / 2 : 1, soon = p?.slip && p.flash && on && !blink ? .25 : 1
      // Half a minute before the end the ring flashes.
      const last = (!p || p.warn) && runs && !v.loop && !v.back && songs[song].long - v.pos < 30000
      l.set(i + 'jog', last ? red : runs ? white : 0x9fc4ff, ring * (last ? blink ? 1 : .12 : runs ? .55 + .45 * beat : on ? .5 : .22))
      l.set(i + 'play', green, runs ? 1 : on && blink ? .8 : .12)
      l.set(i + 'cue', orange, on ? runs || !blink ? 1 : .35 : .25)
      // Those that wait to be called blink; with SLIP on, all that work with it do.
      letters.forEach((c, k) => { const wait = p?.calling && p.waiting?.[k], m = p ? p.hot[k] ?? wait : k < 4 && on; l.set(i + 'cue' + c, m?.[1] ? orange : p && !p.hotcolor ? green : hot[k], m ? .56 * (wait && !p.hot[k] ? blink ? 1 : .1 : soon) : 0) })
      l.set(i + 'quantize', red, p && !p.quantize ? away : .5)
      // It blinks while the song goes on behind what is heard.
      l.set(i + 'slip', red, p?.slip ? p.ghost === null || blink ? .6 : .15 : away)
      l.set(i + 'call', white, p?.call || p?.calling && blink ? .35 : 0); l.set(i + 'selector', blue, p ? p.selector * .45 : .5)
      l.set(i + 'vinyl', 0x3fb4ff, !p || p.vinyl ? .8 : 0); l.set(i + 'cdj', 0x3fb4ff, p && !p.vinyl ? .8 : 0)
      l.set(i + 'mastertempo', red, v?.mt ? .8 : .1); l.set(i + 'keysync', white, p?.keysync && v?.mt ? .4 : 0)
      l.set(i + 'reset', green, !v || abs(v.rate - 1) < .0001 ? .8 : .1)
      for (const n of ['delete', 'memory']) l.set(i + n, red, p?.memory.length ? .6 : .12)
      l.set(i + 'sync', white, v?.sync || v?.back && p?.synced ? .4 : 0)
      this.slide('direction' + i, p?.lever ?? 1)
      if (p) this.push('tempo' + i, v ? faderOf(v.rate, p.range) : .5)
      l.set(i + 'master', orange, on && view.lead === i ? .5 : 0); this.sign(d, v, p, view.lead === i)
      for (const n of ['in', 'out']) l.set(i + n, orange, v?.loop ? blink === (!p?.adjust || p.adjust.which === n) ? 1 : p?.adjust ? .1 : .3 : .5 * soon)
      l.set(i + 'reloop', orange, v?.loop ? 1 : .25 * soon)
      for (const n of [4, 8]) l.set(i + 'beat' + n, orange, v?.ring && abs(v.ring[1] * (p?.mult ?? 1) - n) < .1 ? 1 : .2 * soon)
      l.set(i + 'usb1', green, p && !this.panel.library.out ? .5 : .05); l.set(i + 'tagtrack', white, p?.browse && this.panel.tagged(i) ? .3 : 0); l.set(i + 'filter', white, p && this.panel.library.filter.on ? .4 : 0)
      // Demo Mode: with nothing on it the player shows its lamps, one after the other.
      const all = p?.demo && !on
      if (all || d.demo) [...Object.keys(player.keys), ...Object.keys(player.rounds)].forEach((n, k) => l.set(i + n, demo(n), all ? .12 + .6 * max(0, sin(time * 3 - k * .35)) : 0))
      d.demo = all
      if (!v) return
      // The wheel turns only under a hand; what runs is the mark in its display.
      if (v.held && abs(v.pos - d.pos) < 4000) { d.angle -= (v.pos - d.pos) / round * 2 * PI; this.wheel(i) }
      d.mark.rotation.y = -v.pos / round * 2 * PI
      if (!p) this.push('tempo' + i, faderOf(v.rate, 1))
      // Only the DJ can read the screens closely.
      const list = p && (p.browse || this.panel.isPage(p.page))
      if (p?.stale || time - d.drawn > (this.near ? list ? .15 : v.runs || v.held || v.pos !== d.pos ? .03 : p ? .12 : .4 : 1)) {
        d.drawn = time
        if (p) { p.stale = false; p.color = this.panel.library.color }
        const c = d.map.image.getContext('2d'), sheet = list && this.panel.sheet(i)
        sheet ? sheet.paint(c) : drawScreen(c, i + 1, v, v.sync ? view.bpm : undefined, p?.song === song ? p : null, main)
        d.map.needsUpdate = true
      }
      d.pos = v.pos
      const n = i + 1
      for (const [k, name] of [['high'], ['mid'], ['low'], ['color', 'filter'], ['trim']]) this.turn(k + n, L[chan(name ?? k, i)])
      this.push('vol' + n, L[chan('vol', i)])
      this.turn('input' + n, inputs[view.sw[8 + i]][1])
      for (const c of 'AB') l.set('cue' + c + n, orange, v.cue ? .6 : .14)
    })
    this.push('cross', L[0]); this.turn('master', L[at.master]); this.turn('parameter', L[at.param])
    switches.forEach((n, i) => this.slide(n, view.sw[i]))
    for (const c of 'AB') l.set('cue' + c + 5, orange, view.master ? .6 : .14)
    this.levels ??= [0, 0, 0, 0]
    const all = view.decks.map((v, i) => {
      const loud = v.runs ? min(1, (v.level ?? .34 + .3 * beat) * 1.35) : 0
      return this.levels[i] = loud > this.levels[i] ? loud : near(this.levels[i], loud, 7)
    })
    const meter = (n, v) => { for (let k = 0; k < 15; k++) l.set('m' + n + k, k > 13 ? red : k > 9 ? orange : green, v * 15 > k + .3 ? 1 : .07) }
    all.forEach((v, i) => meter(String(i + 1), v))
    // The master as it goes out, after everything.
    const out = this.out = view.power === undefined ? max(...all) * L[at.master] / .72 : max(min(1, view.power * 2.3), near(this.out ?? 0, 0, 7))
    meter('L', out * .98); meter('R', out * .94)
    /* effects */
    this.kind = near(this.kind ?? 0, fx.kind / (effects.length - 1), 16)
    this.turn('fxkind', this.kind); this.turn('depth', fx.depth)
    const bpm = fx.bpm || (live ? view.bpm : 0)
    this.turn('time', timeAt(fx, bpm || 120))
    this.text(bpm, e, fx, this.panel?.menu)
    const shine = this.panel ? [.35, .5, .68, .84, 1][this.panel.set.display] : 1
    if (this.shine !== shine) { this.shine = shine; this.screen.material.color.setScalar(shine) }
    l.mixer = this.panel ? [.35, .65, 1][this.panel.set.indicator] : 1
    // The key flashes while the effect is on.
    const flash = fx.on ? .35 + .65 * beat : .3, pad = padAt(fx)
    l.set('fxon', blue, flash)
    l.set('tap', white, .2)
    ;['fxlow', 'fxmid', 'fxhigh'].forEach((n, i) => l.set(n, blue, fx.bands >> i & 1 ? .5 : .08))
    ;['to1', 'to2', 'toMaster', 'to3', 'to4', 'toA', 'toB', 'toMic'].forEach((n, i) => l.set(n, orange, fx.to === i ? flash * .4 + .15 : .06))
    ;['1', '2', 'Master', '3', '4', '', '', 'Mic'].forEach((n, i) => { if (n) l.set('fxlamp' + n, orange, fx.to === i ? flash + .3 : .05) })
    l.set('lock', orange, (this.own.get('centerlock') ?? 2) === 2 ? .8 : .05); l.set('clip', red, view.over > .02 ? 1 : 0)
    for (let k = 0; k < 8; k++) l.set('pad' + k, blue, k === pad ? fx.on ? .6 + .4 * beat : .5 : .10)
    // The colour effect that is chosen blinks.
    colors.forEach((n, i) => { if (i) l.set(n.toLowerCase().replace(' ', ''), blue, view.sw[COLOR] !== i ? .10 : blink ? .55 : .3) })
    l.set('autotap', blue, fx.bpm ? .55 : .07); l.set('fxquantize', red, fx.q ? .7 : .07)
    for (const n of ['beatless', 'beatmore']) l.set(n, blue, .07)
    for (const n of ['linkA', 'linkB', 'splitA', 'splitB', 'micecho', 'micpitch', 'megaphone', 'micreverb', 'midi', 'midistart', 'bluetooth', 'insert']) l.set(n, blue, this.lit(n) ? .55 : .07)
    for (const n of ['micon', 'talkover', 'phantom']) l.set(n, red, this.lit(n) ? .7 : .07)
    /* what only the hands of the DJ know */
    for (const [n, v] of this.own) { this.knobAt.has(n) ? this.turn(n, v) : this.faderAt.has(n) ? this.push(n, v) : this.slide(n, v) }
    for (const [n, until] of this.held) { if (time < until) l.set(n, white, .5); else { this.held.delete(n); l.set(n, white, 0) } }
  }
  lit(n) { return !!this.panel?.lit.has(n) }
  dispose() {
    for (const g of this.glow) { g.geometry.dispose(); g.material.dispose() }
    for (const { b, s } of this.beams) { b.material.dispose(); s.material.dispose() }
    this.cone.dispose(); this.pool.dispose(); this.sheet?.dispose()
    this.screen.geometry.dispose(); this.screen.material.dispose(); this.small.dispose()
    for (const g of this.flat) g.dispose()
    for (const o of [...this.printed, this.light.mesh]) { o.geometry.dispose(); o.material.dispose() }
    for (const d of this.decks) { d.map.dispose(); d.signs.dispose(); for (const o of [d.screen, d.art, d.mark, d.tags]) o.material.dispose() }
    this.group.traverse(o => { if (o.isInstancedMesh) o.dispose() })
    for (const c of this.cats ?? []) { c.maps?.flat().forEach(t => t.dispose()); c.m.material.dispose() }
    this.mat.dispose()
  }
}
