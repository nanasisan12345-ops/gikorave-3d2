// The dome of 天文堂 and what stands under it: the star projector, the telescope by the window, the
// table with the chart of tonight, the globe and the reclining chairs. The pieces are Blender models
// (tools/blender/starroom.py), one draw call each; the rest of the shop is src/merchant.js.
import { T, canvas, flat, half } from './art.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { paintMoon, starSky } from './star-sky.js'
import { drawChart } from './star-chart.js'

export const dome = { r: 5.5, h: 4.0, y: 4.74 }
export const spots = { projector: { x: 0, z: -2.35 }, scope: { x: -3.35, z: -.75 }, table: { x: 4.05, z: 1.35 }, globe: { x: 3.55, z: -2.35 } }
const chairs = [[-1.55, .75], [1.55, .75], [-1.55, 2.35], [1.55, 2.35]], pivot = 1.55
let finish, plate

// The flat part of the ceiling: everything outside the round opening.
export function opening({ k, X, Z }, mat) {
  const s = new T.Shape(), o = new T.Path()
  s.moveTo(-X, -Z); s.lineTo(X, -Z); s.lineTo(X, Z + 9); s.lineTo(-X, Z + 9); s.closePath()
  o.absarc(0, 0, dome.r, 0, Math.PI * 2, true)
  s.holes.push(o)
  k.root.add(new T.Mesh(new T.ShapeGeometry(s, 48).rotateX(half).translate(0, dome.y, -90), mat))
}

export function starRoom(p, updates) {
  const { k, box, cyl, block } = p, root = new T.Group(), gold = '#edb356'
  root.position.z = -90
  k.root.add(root)
  const { glossy, soft, brass } = finish ??= { glossy: richMaterial({ envMapIntensity: .72 }), soft: richMaterial({ envMapIntensity: .3 }), brass: richMaterial({ envMapIntensity: .72 }) }
  const stand = (name, x, y, z, turn = 0, mat = glossy) => { const m = rich(name, mat); m.position.set(x, y, z); m.rotation.y = turn; root.add(m); return m }

  // The projector, on its step.
  const { projector: a, scope: b, table: c, globe: d } = spots
  stand('star-stand', a.x, 0, a.z)
  const balls = stand('star-balls', a.x, pivot, a.z, 0, brass)
  balls.rotation.order = 'YXZ'
  block(a.x, a.z, 1.5, 1.5, 1.25)
  k.shade(a.x, .01, a.z, 2.9, 2.9)
  // The telescope: the tube turns on the head of the tripod.
  stand('star-tripod', b.x, 0, b.z, .3)
  const tube = stand('star-tube', b.x, pivot, b.z)
  tube.rotation.order = 'YXZ'
  tube.rotation.set(-.62, Math.PI - .35, 0)
  block(b.x, b.z, .95, .95, 1.25)
  k.shade(b.x, .01, b.z, 1.9, 1.9)
  // The table, its chart turned to whoever comes from the middle of the room.
  const face = -.62
  stand('star-table', c.x, 0, c.z, face)
  plate ??= canvas(640, 640, () => {})
  const chart = new T.Mesh(new T.CircleGeometry(.612, 40), flat('#ffffff', { map: plate, fog: false }))
  const lay = new T.Group()
  lay.position.set(c.x, .80, c.z)
  lay.rotation.y = face
  chart.rotation.x = -half + .34
  chart.position.set(0, .0145 * Math.cos(.34), .0145 * Math.sin(.34))
  lay.add(chart)
  root.add(lay)
  block(c.x, c.z, 1.35, 1.35, 1.2)
  k.shade(c.x, .01, c.z, 2.3, 2.3)
  stand('star-globe', d.x, 0, d.z, -.5)
  block(d.x, d.z, 1.05, 1.05, 1.2)
  k.shade(d.x, .01, d.z, 1.9, 1.9)
  // Chairs that lean back under the middle of the dome.
  const rows = new T.InstancedMesh(richGeometry('star-chair'), soft, chairs.length), at = new T.Matrix4(), turn = new T.Quaternion(), one = new T.Vector3(1, 1, 1)
  chairs.forEach(([x, z], i) => {
    const dir = Math.PI + Math.atan2(x, z + 4) * .8
    rows.setMatrixAt(i, at.compose(new T.Vector3(x, 0, z), turn.setFromAxisAngle(new T.Vector3(0, 1, 0), dir - Math.PI), one))
    block(x, z, .55, .55, .5)
    p.g.seat({ x, z: z - 90, dir, kind: '星見の椅子', height: .45, forward: .72 })
    k.shade(x, .01, z, 1.2, 1.2)
  })
  rows.computeBoundingSphere()
  root.add(rows)

  // The dome. It is drawn after the darkness that is laid over the room, and so are its stars.
  const sky = starSky({ dome, faint: globalThis.matchMedia?.('(pointer:coarse)').matches ? 1500 : 2200, moonWide: 3.4 })
  sky.group.position.y = dome.y
  root.add(sky.group)
  const night = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, uniforms: { k: { value: 0 } },
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform float k;void main(){gl_FragColor=vec4(mix(vec3(1.),vec3(.195,.215,.370),k),1.);}',
  }))
  night.frustumCulled = false
  night.renderOrder = 50
  root.add(night)
  // The ring that carries the dome, with the light that runs round in it.
  const ring = new T.Mesh(new T.TorusGeometry(dome.r + .03, .10, 8, 72), flat('#6a3a26')), lamp = new T.Mesh(new T.TorusGeometry(dome.r - .06, .035, 6, 72), flat('#ffd890', { transparent: true }))
  ring.rotation.x = lamp.rotation.x = half
  ring.position.y = dome.y - .03
  lamp.position.y = dome.y + .05
  lamp.renderOrder = 58
  root.add(ring, lamp)
  // Light in the lenses of the projector, and small lamps along the floor so that nobody stumbles.
  const beads = [], n = 34
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - z * z), w = i * 2.39996; if (z > -.62 && z < .93 && Math.abs(z) > .1) beads.push(s * r * Math.cos(w) * .375, r * Math.sin(w) * .375, s * (.76 + z * .375)) }
  const dots = (list, size, color) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(list), 3)); const m = new T.Points(g, new T.PointsMaterial({ size, color, map: spark(), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.renderOrder = 57; return m }
  const lit = dots(beads, .17, '#bcd4ff'), feet = dots([-1, 1].flatMap(s => [0, 1, 2, 3, 4].flatMap(i => [s * .98, .05, -.6 + i * 1.12])), .30, '#ffb45c')
  balls.add(lit)
  root.add(feet)
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { cyl(s * .98, .022, -.6 + i * 1.12, .045, .036, gold, 8); cyl(s * .98, .042, -.6 + i * 1.12, .026, .008, '!#ffd28a', 8) }

  const state = {
    sky, tube, chart: null, lit: 1, dark: false, date: null, seconds: 0, since: 0, radiant: null, aim: null, moon: false,
    // Where a visitor looks from when the chairs lean back.
    eye: { x: 0, y: 2.55, z: -89.1 },
  }
  updates.push((time, _night, _lamps, _weather, _player, _season, camera) => {
    const dt = Math.min(.1, Math.max(0, time - (state.was ?? time)))
    state.was = time
    state.moon = paintMoon()
    // Down slowly as a dusk, up again more quickly.
    state.lit += ((state.dark ? 0 : 1) - state.lit) * (1 - Math.exp(-dt * (state.dark ? .95 : 1.9)))
    if (Math.abs(state.lit - (state.dark ? 0 : 1)) < .004) state.lit = state.dark ? 0 : 1
    const k = 1 - state.lit, stars = Math.max(0, (k - .45) / .55)
    sky.cover.uniforms.lit.value = state.lit
    sky.cover.uniforms.strength.value = stars
    sky.shared.show.value = stars
    for (const m of sky.group.children[0].children[1].children) if (m !== sky.streak) m.visible = stars > .01
    sky.disc.visible = stars > .01 && sky.high('月') > .03
    sky.disc.material.uniforms.show.value = stars
    night.visible = k > .003
    night.material.uniforms.k.value = k * k * (3 - 2 * k)
    lamp.material.color.setRGB(1, .80, .48).lerp(new T.Color(.012, .022, .11), k)
    lit.material.opacity = k * .85
    feet.material.opacity = k * .55
    lit.visible = feet.visible = k > .02
    if (stars > 0) sky.meteor(state.seconds, state.radiant, 7)
    else sky.streak.visible = false
    // The projector follows the sky; when the lights are up it rests.
    const goal = state.dark ? -.62 + .16 * Math.sin(time * .05) : -.12
    balls.rotation.x += (goal - balls.rotation.x) * (1 - Math.exp(-dt * .8))
    balls.rotation.z += dt * (.012 + .10 * k)
    if (state.aim) {
      const { az, alt } = state.aim, y = Math.PI - az * Math.PI / 180, x = -alt * Math.PI / 180, e = 1 - Math.exp(-dt * 1.6)
      tube.rotation.y += Math.atan2(Math.sin(y - tube.rotation.y), Math.cos(y - tube.rotation.y)) * e
      tube.rotation.x += (x - tube.rotation.x) * e
    }
    if (state.date !== state.chart && state.date) {
      state.chart = state.date
      drawChart(plate.image.getContext('2d'), 640, state.date)
      plate.needsUpdate = true
    }
  })
  state.links = [
    { x: a.x, z: a.z - 90 + 1.0, reach: 1.5, gadget: 'dome', box: new T.Box3(new T.Vector3(a.x - .9, .3, a.z - 91.1), new T.Vector3(a.x + .9, 2.5, a.z - 88.9)) },
    { x: b.x + .35, z: b.z - 90 + .5, gadget: 'scope', box: new T.Box3(new T.Vector3(b.x - .6, .4, b.z - 91), new T.Vector3(b.x + .6, 2.5, b.z - 89.2)) },
    { x: c.x - .55, z: c.z - 90 + .35, gadget: 'chart', box: new T.Box3(new T.Vector3(c.x - .75, .5, c.z - 90.75), new T.Vector3(c.x + .75, 1.3, c.z - 89.25)) },
  ]
  return state
}
let dot
const spark = () => dot ??= canvas(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); for (const [t, a] of [[0, 1], [.25, .7], [.55, .18], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 32, 32) })
