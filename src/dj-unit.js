// The DJ booth as it stands in the game corner (tools/blender/dj.py): four club players and a mixer
// with wheels, knobs and faders where the DJ has them, and what happens in front of it: lamps, and
// cats that come to dance when it is warm.
import { T, canvas } from './art.js'
import { drawFigure } from './avatar.js'
import { halo, lacquer } from './beat-cabinet.js'
import { rich, richGeometry } from './rich.js'
import { Lamps, cover, drawScreen, gear, mixerAt, mm, point, prints, screenSize, spots, table } from './dj-gear.js'
import { at } from './dj-mix.js'
import { amount, effects } from './dj-fx.js'
import neon from '../assets/dj/neon.json' with { type: 'json' }

const { sin, cos, abs, exp, PI, min, max } = Math
const { player, mixer } = gear, onMixer = (x, z) => ({ x: mixerAt[0] + x * mm, z: mixerAt[1] + z * mm }), high = y => table + y * mm
export { table }
// What the hands reach in the picture: the wheels of the first two players, crossfader, X-PAD and the key of BEAT FX.
export const reach = player.jog[2] * mm
export const discs = spots.slice(0, 2).map(([x, z]) => ({ x, y: high(player.jog[3]), z: z + player.jog[1] * mm }))
export const crossAt = { ...onMixer(...mixer.faders.cross), y: high(mixer.face + 10), half: mixer.faders.cross[2] * mm }
export const fxKey = { ...onMixer(...mixer.rounds.fxon), y: high(mixer.rounds.fxon[3]), r: mixer.rounds.fxon[5] * mm }, fxPad = { ...onMixer(...mixer.xpad), y: high(mixer.xpad[4]), half: mixer.xpad[2] / 2 * mm }
// One turn of the wheel, in ms of the song: 33 1/3 rounds a minute.
export const round = 1800
const orange = 0xff9a2e, green = 0x3dff7a, blue = 0x3f9dff, white = 0xeaf2ff, red = 0xff3b30, amber = 0xffc04a, 
  // The letters on the keys stay readable: deep colours, not bright ones.
  hot = [0xd98a00, 0x0cb24e, 0x2a62ff, 0xf04a12]
const knobTurn = 5.2
const kinds = [1, 8, 4, 5, 11, 16, 9, 12]
// The middle stays free: the DJ is to be seen from the floor.
const places = [[-.72, -1.84], [.74, -1.90], [-1.34, -1.62], [1.38, -1.68], [-1.12, -2.46], [1.16, -2.52], [-.70, -2.88], [.74, -2.94]]
const poses = [[9, 8], [14, 16], [23, 21], [9, 14], [23, 8], [16, 14], [9, 23], [14, 9]]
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
    this.lie = (m, i, x, y, z, turn = 0, a = 1, b = a, c = a) => { lay.position.set(x, y, z); lay.rotation.set(0, turn, 0); lay.scale.set(a, b, c); lay.updateMatrix(); m.setMatrixAt(i, lay.matrix); m.instanceMatrix.needsUpdate = true }
    const bodies = many('dj-player', 4)
    this.jogs = many('dj-jog', 4)
    spots.forEach(([x, z], i) => { this.lie(bodies, i, x, table, z); this.lie(this.jogs, i, x, high(player.jog[3]), z + player.jog[1] * mm) })
    put(rich('dj-mixer', this.mat), mixerAt[0], table, mixerAt[1])
    this.printed = [prints('player', spots), prints('mixer', [mixerAt])]
    this.group.add(...this.printed)
    /* knobs, faders and switches, by the names of assets/dj/gear.json */
    this.knobs = Object.keys(mixer.knobs).map(n => ['mixer', mixerAt, n, mixer.knobs[n]]).concat(spots.flatMap((o, i) => Object.keys(player.knobs).map(n => ['player', o, i + n, player.knobs[n]])))
    this.knobMesh = many('dj-knob', this.knobs.length)
    this.knobAt = new Map(this.knobs.map(([device, o, n, k], i) => [n, { i, k, p: point(device, o, k[0], k[1], gear[device].face), v: null }]))
    for (const [n, { k }] of this.knobAt) this.turn(n, k[3])
    const faders = Object.keys(mixer.faders).map(n => ['mixer', mixerAt, n, mixer.faders[n]]).concat(spots.map((o, i) => ['player', o, 'tempo' + i, player.faders.tempo]))
    this.faderMesh = many('dj-fader', faders.length)
    this.faderAt = new Map(faders.map(([device, o, n, k], i) => [n, { i, k, o, y: gear[device].face + (device === 'player' ? 1.4 : .2), v: null }]))
    for (const n of this.faderAt.keys()) this.push(n, .5)
    const switches = Object.values(mixer.switches), switchMesh = many('dj-switch', switches.length)
    switches.forEach(([x, z, go, on, upright], i) => { const p = onMixer(x + (upright ? 0 : (on - 1) * go), z + (upright ? (on - 1) * go : 0)); this.lie(switchMesh, i, p.x, high(mixer.face + .8), p.z, upright ? PI / 2 : 0, mm) })
    /* lamps */
    const l = this.light = new Lamps(), key = (device, o, n, name) => { const [x, z, w, d, y, lean] = gear[device].keys[n]; l.rect(name, device, o, x, z, w - .8, d - .8, y + .15, lean) }, ring = (device, o, n, name) => { const [x, z, , , a, b] = gear[device].rounds[n]; l.ring(name, device, o, x, z, a, b, gear[device].face + 1.75) }
    spots.forEach((o, i) => {
      for (const n of ['cueA', 'cueB', 'cueC', 'cueD', 'quantize', 'slip', 'sync', 'master', 'keysync']) key('player', o, n, i + n)
      for (const n of ['cue', 'play', 'in', 'out', 'reloop', 'beat4', 'beat8']) ring('player', o, n, i + n)
      l.ring(i + 'jog', 'player', o, player.jog[0], player.jog[1], 105.2, 109.6, player.face + 4.1, 96)
    })
    for (const n of Object.keys(mixer.keys)) key('mixer', mixerAt, n, n)
    for (const n of ['fxon', 'tap']) ring('mixer', mixerAt, n, n)
    for (const [n, [x, z, pitch, count, w, d, y]] of Object.entries(mixer.meters)) for (let k = 0; k < count; k++) l.rect('m' + n + k, 'mixer', mixerAt, x, z + k * pitch, w, d, y + .1)
    for (let k = 0; k < 8; k++) l.rect('pad' + k, 'mixer', mixerAt, mixer.xpad[0] + (k - 3.5) * mixer.xpad[2] / 8, mixer.xpad[1], mixer.xpad[2] / 8 - .8, mixer.xpad[3], mixer.xpad[4] + .1)
    this.group.add(l.build())
    /* the screens, and the round displays that stand still in the wheels */
    const [sx, sz, sw, sh, sy] = player.screen, disc = new T.CircleGeometry(player.jog[4] * mm, 48).rotateX(-PI / 2), hand = new T.PlaneGeometry(2.6 * mm, 13 * mm).rotateX(-PI / 2).translate(0, 0, -26.5 * mm), pane = new T.PlaneGeometry(sw * mm, sh * mm).rotateX(-PI / 2 + player.tilt[2])
    this.flat = [disc, hand, pane]
    this.decks = spots.map((o, i) => {
      const map = canvas(...screenSize, () => {}, true), screen = new T.Mesh(pane, new T.MeshBasicMaterial({ map, fog: false })), art = put(new T.Mesh(disc, new T.MeshBasicMaterial({ fog: false, color: '#10131b' })), o[0], high(player.jog[3] - .5), o[1] + player.jog[1] * mm), mark = put(new T.Mesh(hand, new T.MeshBasicMaterial({ fog: false, color: '#ffffff' })), o[0], high(player.jog[3] - .1), o[1] + player.jog[1] * mm)
      map.generateMipmaps = false; map.minFilter = T.LinearFilter
      screen.position.copy(point('player', o, sx, sz, sy, 1)); this.group.add(screen)
      mark.visible = false
      drawScreen(map.image.getContext('2d'), i + 1)
      return { map, screen, art, mark, song: -1, angle: 0, pos: 0, drawn: -9 }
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
  // The display of BEAT FX: tempo, effect, beats and the place on the X-PAD.
  text(line, e, fx) {
    const beats = amount(fx.kind, fx.v), at = e.pad.indexOf(fx.v), key = line + e.name + beats + fx.on + at
    if (this.shown === key) return
    this.shown = key
    const c = this.small.image.getContext('2d')
    c.fillStyle = '#05070d'; c.fillRect(0, 0, 270, 202)
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'
    c.fillStyle = '#8f9ab2'; c.font = '700 17px Arial,sans-serif'; c.fillText('AUTO', 14, 30); c.fillText('BPM', 14, 62)
    c.textAlign = 'right'; c.fillStyle = '#fff'; c.font = '700 46px Arial,sans-serif'; c.fillText(line, 256, 60, 180)
    c.fillStyle = fx.on ? '#2f8dff' : '#1b2436'; c.fillRect(8, 78, 254, 42)
    c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 27px Arial,sans-serif'; c.fillText(e.name, 135, 109, 240)
    c.fillStyle = '#6fd0ff'; c.font = '700 40px Arial,sans-serif'; c.fillText(beats, 135, 164, 240)
    for (let i = 0; i < 8; i++) { c.fillStyle = i === at ? '#6fd0ff' : '#233048'; c.fillRect(12 + i * 31, 180, 27, 9) }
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
  // The gear as the DJ has it. The first two players are at work; the outer two stand ready.
  show(view, time, near, live, part) {
    const L = view.mix, { fx } = view, e = effects[fx.kind], l = this.light, blink = time % 1 < .5, beat = exp(-part * 3)
    this.decks.forEach((d, i) => {
      const v = view.decks[i], song = v ? v.song : -1
      if (d.song !== song) { d.song = song; d.mark.visible = song >= 0; d.art.material.map = song >= 0 ? cover(song) : null; d.art.material.color.set(song >= 0 ? '#e4e6ee' : '#10131b'); d.art.material.needsUpdate = true; d.drawn = -9 }
      const on = song >= 0, runs = !!v?.runs
      l.set(i + 'jog', runs ? white : 0x9fc4ff, runs ? .55 + .45 * beat : on ? .5 : .22)
      l.set(i + 'play', green, runs ? 1 : on && blink ? .8 : .12)
      l.set(i + 'cue', orange, on ? runs || !blink ? 1 : .35 : .25)
      hot.forEach((c, k) => l.set(i + 'cue' + 'ABCD'[k], c, on ? .62 : 0))
      l.set(i + 'quantize', red, .5)
      l.set(i + 'sync', white, v?.sync ? .4 : 0)
      l.set(i + 'master', orange, on && view.on === i ? .5 : 0)
      for (const n of ['in', 'out']) l.set(i + n, orange, v?.loop ? blink ? 1 : .3 : .5)
      l.set(i + 'reloop', orange, v?.loop ? 1 : .25)
      for (const n of [4, 8]) l.set(i + 'beat' + n, orange, v?.loop === n ? 1 : .2)
      if (!v) return
      // The wheel turns only under a hand; what runs is the mark in its display.
      if (v.held && abs(v.pos - d.pos) < 4000) { d.angle -= (v.pos - d.pos) / round * 2 * PI; this.lie(this.jogs, i, spots[i][0], high(player.jog[3]), spots[i][1] + player.jog[1] * mm, d.angle) }
      d.mark.rotation.y = -v.pos / round * 2 * PI
      this.push('tempo' + i, .5 - max(-1, min(1, (v.rate - 1) / .12)) / 2)
      // Only the DJ can read the screens closely.
      if (time - d.drawn > (this.near ? v.runs || v.held || v.pos !== d.pos ? .03 : .4 : 1)) { d.drawn = time; drawScreen(d.map.image.getContext('2d'), i + 1, v, v.sync ? view.bpm : undefined); d.map.needsUpdate = true }
      d.pos = v.pos
      const n = i + 1
      this.turn('high' + n, L[at.highA + i]); this.turn('mid' + n, L[at.midA + i]); this.turn('low' + n, L[at.lowA + i]); this.turn('color' + n, L[at.filterA + i])
      this.push('vol' + n, L[at.volA + i])
      l.set('cueA' + n, orange, v.cue ? .6 : .14)
    })
    this.push('vol3', 0); this.push('vol4', 0); this.push('cross', L[0])
    this.levels ??= [0, 0]
    const all = view.decks.map((v, i) => {
      const loud = v.runs ? min(1, (v.level ?? L[at.volA + i] * (.34 + .3 * beat)) * 1.5) : 0
      return this.levels[i] = loud > this.levels[i] ? loud : near(this.levels[i], loud, 7)
    })
    const meter = (n, v) => { for (let k = 0; k < 15; k++) l.set('m' + n + k, k > 13 ? red : k > 9 ? orange : green, v * 15 > k + .3 ? 1 : .07) }
    meter('1', all[0]); meter('2', all[1]); meter('3', 0); meter('4', 0); meter('L', max(...all) * .96); meter('R', max(...all) * .92)
    /* effects */
    const place = gear.mixer.effects.indexOf(e.name)
    this.kind = near(this.kind ?? 0, place < 0 ? fx.kind / (effects.length - 1) : place / 13, 16)
    this.turn('fxkind', this.kind); this.turn('depth', fx.depth)
    this.text(live ? view.bpm.toFixed(1) : '---.-', e, fx)
    // The key flashes while the effect is on.
    const flash = fx.on ? .35 + .65 * beat : .3, pad = e.pad.indexOf(fx.v)
    l.set('fxon', blue, flash)
    l.set('tap', white, .2)
    ;['fxlow', 'fxmid', 'fxhigh'].forEach((n, i) => l.set(n, blue, fx.bands >> i & 1 ? .5 : .08))
    ;['to1', 'to2', 'toMaster'].forEach((n, i) => l.set(n, orange, fx.to === i ? flash * .4 + .15 : .06))
    for (const i of [0, 1]) l.set('fxlamp' + (i + 1), orange, fx.to === i ? flash + .3 : .05)
    for (let k = 0; k < 8; k++) l.set('pad' + k, blue, k === pad ? fx.on ? .6 + .4 * beat : .5 : .10)
    // Of the colour effects the filter is at work.
    for (const n of ['space', 'dubecho', 'crush', 'sweep', 'noise']) l.set(n, blue, .10)
    l.set('filter', blue, blink ? .55 : .3)
    for (const n of ['beatless', 'beatmore', 'linkA', 'linkB', 'micecho', 'micpitch', 'megaphone', 'micreverb']) l.set(n, blue, .07)
  }
  dispose() {
    for (const g of this.glow) { g.geometry.dispose(); g.material.dispose() }
    for (const { b, s } of this.beams) { b.material.dispose(); s.material.dispose() }
    this.cone.dispose(); this.pool.dispose(); this.sheet?.dispose()
    this.screen.geometry.dispose(); this.screen.material.dispose(); this.small.dispose()
    for (const g of this.flat) g.dispose()
    for (const o of [...this.printed, this.light.mesh]) { o.geometry.dispose(); o.material.dispose() }
    for (const d of this.decks) { d.map.dispose(); for (const o of [d.screen, d.art, d.mark]) o.material.dispose() }
    this.group.traverse(o => { if (o.isInstancedMesh) o.dispose() })
    for (const c of this.cats ?? []) { c.maps?.flat().forEach(t => t.dispose()); c.m.material.dispose() }
    this.mat.dispose()
  }
}
