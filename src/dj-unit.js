// The DJ booth as it stands in the game corner (tools/blender/dj.py): records that turn, arms,
// knobs and faders where the DJ has them, and what happens in front of it: lamps, and cats that
// come to dance when it is warm.
import { T, canvas } from './art.js'
import { drawFigure } from './avatar.js'
import { halo, lacquer } from './beat-cabinet.js'
import { rich } from './rich.js'
import { at, songs } from './dj-mix.js'
import { amount, effects } from './dj-fx.js'
import neon from '../assets/dj/neon.json' with { type: 'json' }

const { sin, cos, abs, exp, PI, min, max } = Math
export const table = .94, deckX = .478, reach = .178
const disc = i => ({ x: (i ? 1 : -1) * deckX - .052, y: table + .092, z: .016 })
export const discs = [disc(0), disc(1)]
export const crossAt = { y: table + .1, z: .226, half: .068 }
// The large key of BEAT FX, and the X-PAD above it.
export const fxKey = { x: .036, z: .066, r: .021 }, fxPad = { y: table + .099, z: -.052, half: .064 }
// One turn of the record, in ms of the song: 33 1/3 rounds a minute.
export const round = 1800
const kinds = [1, 8, 4, 5, 11, 16, 9, 12]
// The middle stays free: the DJ is to be seen from the floor.
const places = [[-.72, -1.84], [.74, -1.90], [-1.34, -1.62], [1.38, -1.68], [-1.12, -2.46], [1.16, -2.52], [-.70, -2.88], [.74, -2.94]]
const poses = [[9, 8], [14, 16], [23, 21], [9, 14], [23, 8], [16, 14], [9, 23], [14, 9]]
const lamps = [[.10, .62, 1], [1, .20, .66], [1, .74, .22], [.42, .36, 1]]

const labels = new Map(), night = new T.Color('#0a0f1c')
// The paper in the middle of a record: its cover, or a print with its name.
function paper(i) {
  if (labels.has(i)) return labels.get(i)
  const s = songs[i], hue = i * 47 % 360
  const map = canvas(256, 256, (c, w) => {
    const draw = img => {
      c.save()
      c.clearRect(0, 0, w, w)
      c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.clip()
      if (img) c.drawImage(img, 0, 0, w, w)
      else {
        c.fillStyle = `hsl(${hue} 62% 46%)`; c.fillRect(0, 0, w, w)
        c.fillStyle = `hsl(${hue + 40} 80% 66%)`; c.fillRect(0, w * .60, w, w)
        c.fillStyle = '#14131c'; c.textAlign = 'center'; c.font = '800 30px "Yu Gothic",Meiryo,sans-serif'
        c.fillText(s.label, w / 2, w * .80, w * .72)
        c.fillStyle = '#fff8e6'; c.font = '800 34px "Yu Gothic",Meiryo,sans-serif'; c.fillText('GIKO', w / 2, w * .30)
      }
      c.lineWidth = 7; c.strokeStyle = '#0d0c12'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 3, 0, 7); c.stroke()
      // A mark at the edge shows the hand how far the record has been turned.
      c.fillStyle = '#fff'; c.fillRect(w / 2 - 5, 0, 10, 44)
      c.fillStyle = '#0d0c12'; c.beginPath(); c.arc(w / 2, w / 2, 9, 0, 7); c.fill()
      c.restore()
    }
    draw()
    if (s.cover) { const img = new Image(); img.onload = () => { draw(img); map.needsUpdate = true }; img.src = s.cover }
  })
  map.anisotropy = 4
  labels.set(i, map)
  return map
}

export class DjUnit {
  constructor() {
    const u = this.u = { uNeon: { value: new T.Vector3(1, 1, 1) }, uTime: { value: 0 }, uBass: { value: .5 }, uChase: { value: 1 } }
    this.group = new T.Group()
    this.group.name = 'dj-booth'
    this.mat = lacquer(u)
    const put = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); this.group.add(o); return o }
    put(rich('dj-desk', this.mat))
    const glow = this.glow = [put(halo(neon['dj-desk'], u))]
    /* on the wall behind the DJ, who looks away from it */
    const wall = this.wall = put(new T.Group(), 0, 0, 1.3)
    wall.rotation.y = PI
    glow.push(halo(neon['dj-wall'], u))
    wall.add(rich('dj-wall', this.mat), glow[1])
    for (const g of glow) g.frustumCulled = false
    /* what moves */
    const face = new T.CircleGeometry(.055, 40).rotateX(-PI / 2)
    this.decks = [0, 1].map(i => {
      const p = discs[i], spin = put(new T.Group(), p.x, p.y, p.z), print = new T.Mesh(face, new T.MeshBasicMaterial({ transparent: true, fog: false, color: '#d8d8e0' }))
      print.position.y = .0308
      print.visible = false
      spin.add(rich('dj-disc', this.mat), print)
      const arm = put(rich('dj-arm', this.mat), p.x + .238, table + .128, -.095), slide = put(rich('dj-fader', this.mat), p.x + .278, table + .0905, .105)
      const knobs = [0, 1, 2, 3, 4].map(k => put(rich('dj-knob', this.mat), (i ? 1 : -1) * .108, table + .096, -.170 + k * .05))
      const vol = put(rich('dj-fader', this.mat), (i ? 1 : -1) * .108, table + .096, .13)
      return { spin, print, arm, slide, knobs, vol, song: -1, angle: .32 }
    })
    this.cross = put(rich('dj-fader', this.mat), 0, table + .096, crossAt.z)
    this.cross.rotation.y = PI / 2
    this.shown = ''
    /* BEAT FX: three knobs, and the lamps of its keys */
    this.fx = [[-.036, .002], [.036, .002], [-.036, .066]].map(([x, z]) => put(rich('dj-knob', this.mat), x, table + .096, z))
    this.lamps = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ fog: false }), 11)
    const lay = new T.Matrix4()
    for (let i = 0; i < 11; i++) this.lamps.setMatrixAt(i, lay.makeScale(i < 3 ? .021 : .0145, 1, i < 3 ? .008 : .018).setPosition(i < 3 ? -.030 + i * .030 : -.056 + (i - 3) * .016, i < 3 ? table + .0998 : table + .0989, i < 3 ? -.083 : -.052))
    this.tint = new T.Color()
    for (let i = 0; i < 11; i++) this.lamps.setColorAt(i, this.tint.set('#111'))
    this.lamps.frustumCulled = false
    this.group.add(this.lamps)
    this.key = put(new T.Mesh(new T.CylinderGeometry(.0150, .0162, .006, 32), new T.MeshStandardMaterial({ color: '#3a2412', emissive: '#ff8a1e', emissiveIntensity: .1, roughness: .5, fog: false })), fxKey.x, table + .099, fxKey.z)
    this.small = canvas(236, 104, () => {})
    const screen = put(new T.Mesh(new T.PlaneGeometry(.116, .050).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: this.small, fog: false })), 0, table + .0984, -.156)
    this.screen = screen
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
  text(line, name, sub, on) {
    const key = line + name + sub + on
    if (this.shown === key) return
    this.shown = key
    const c = this.small.image.getContext('2d')
    c.fillStyle = '#071b2a'; c.fillRect(0, 0, 236, 104)
    c.textAlign = 'left'; c.fillStyle = on ? '#ffb04a' : '#ff9ddb'; c.font = '800 27px Consolas,monospace'; c.fillText(name, 10, 32, 216)
    c.fillStyle = '#7fe3ff'; c.font = '800 46px Consolas,monospace'; c.fillText(line, 10, 88, 128)
    c.textAlign = 'right'; c.font = '700 30px Consolas,monospace'; c.fillText(sub, 226, 86, 92)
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
    this.decks.forEach((d, i) => {
      const v = view?.decks[i]
      if (!v) return
      if (d.song !== v.song) { d.song = v.song; d.print.visible = v.song >= 0; if (v.song >= 0) { d.print.material.map = paper(v.song); d.print.material.needsUpdate = true } }
      d.spin.rotation.y = -v.pos / round * 2 * PI
      const on = v.song >= 0 && (v.runs || v.near), to = on ? -.05 - .36 * max(0, min(1, v.pos / songs[v.song].long)) : .32
      d.angle = near(d.angle, to, 7)
      d.arm.rotation.y = d.angle
      d.arm.position.y = table + .128 + .012 * min(1, abs(d.angle - to) * 6)
      d.slide.position.z = .105 + max(-1, min(1, (v.rate - 1) / .12)) * .058
      const L = view.mix
      ;[.5, L[at.highA + i], L[at.midA + i], L[at.lowA + i], L[at.filterA + i]].forEach((k, j) => { d.knobs[j].rotation.y = -(k - .5) * 4.7 })
      d.vol.position.z = .175 - .09 * L[at.volA + i]
    })
    if (view) { this.cross.position.x = (view.mix[0] * 2 - 1) * crossAt.half; const { fx } = view, e = effects[fx.kind], turn = (o, k) => { o.rotation.y = near(o.rotation.y, -(k - .5) * 4.7, 16) }
      this.text(live ? view.bpm.toFixed(1) : '---.-', e.name, amount(fx.kind, fx.v), fx.on)
      turn(this.fx[0], fx.kind / (effects.length - 1)); turn(this.fx[1], [0, 1, .5][fx.to]); turn(this.fx[2], fx.depth)
      // The key flashes while the effect is on.
      const flash = fx.on ? .35 + 1.5 * exp(-part * 3) : .1
      this.key.material.emissiveIntensity = flash
      this.key.position.y = table + (fx.on ? .098 : .099)
      const place = e.pad.indexOf(fx.v)
      for (let i = 0; i < 11; i++) this.lamps.setColorAt(i, i < 3 ? this.tint.set(['#ff5a3c', '#ffd23a', '#4fd8ff'][i]).multiplyScalar(fx.bands >> i & 1 ? 1 : .10) : this.tint.set('#3aa0ff').lerp(night, i - 3 === place ? 0 : .80).multiplyScalar(i - 3 === place ? fx.on ? 1.1 + .8 * exp(-part * 3) : .8 : .5))
      this.lamps.instanceColor.needsUpdate = true
    }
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
  dispose() {
    for (const g of this.glow) { g.geometry.dispose(); g.material.dispose() }
    for (const { b, s } of this.beams) { b.material.dispose(); s.material.dispose() }
    this.cone.dispose(); this.pool.dispose(); this.sheet?.dispose()
    this.screen.geometry.dispose(); this.screen.material.dispose(); this.small.dispose()
    this.decks[0].print.geometry.dispose()
    for (const o of [this.lamps, this.key]) { o.geometry.dispose(); o.material.dispose() }
    this.lamps.dispose()
    for (const d of this.decks) d.print.material.dispose()
    for (const c of this.cats ?? []) { c.maps?.flat().forEach(t => t.dispose()); c.m.material.dispose() }
    this.mat.dispose()
  }
}
