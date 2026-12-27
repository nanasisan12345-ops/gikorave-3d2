// The rooms of 星空シネマ in which films are shown. The houses themselves come from Blender with their
// light (tools/blender/cinema_*.py, src/lit.js); here are the seats to sit on, the ways between
// them and everything that moves: curtains, the lamps going down, the light of the picture.
import { T, canvas, flat } from './art.js'
import { furnish, enclosure } from './furnish.js'
import { litMaterial, lit } from './lit.js'
import { richGeometry } from './rich.js'
import { plans, levelOf } from './cinema-plan.js'
import { programme, clock, houses } from './cinema-films.js'
import { drawScreen, star } from './cinema-print.js'
import { Manners, mannersLong, studio } from './manners.js'

const half = Math.PI / 2
const weave = (size, draw) => { const map = canvas(size, size, draw); map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 4; return map }
const planks = (base, tones, gap) => weave(512, (c, s) => {
  c.fillStyle = base; c.fillRect(0, 0, s, s)
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
    const x = i * s / 8, y = ((i * 5 % 8) / 8 + j / 2) * s
    c.fillStyle = tones[(i * 3 + j) % 4]
    for (const d of [-s, 0]) c.fillRect(x, y + d, s / 8, s / 2)
    for (let g = 0; g < 7; g++) { c.fillStyle = g % 2 ? '#00000014' : '#ffffff0e'; c.fillRect(x + 4 + (g * 17 + i * 11) % (s / 8 - 8), 0, 1.5, s) }
    c.fillStyle = gap
    for (const d of [-s, 0]) c.fillRect(x, y + d, s / 8, 2.5)
  }
  c.fillStyle = gap
  for (let i = 0; i < 8; i++) c.fillRect(i * s / 8 - 1.2, 0, 2.6, s)
  fleck(c, s, 1500, '#ffffff0a', '#0000001c')
})
const fleck = (c, s, n, light, dark) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? light : dark; c.fillRect((i * 37.7) % s, (i * 61.3 + i * i * .07) % s, 2, 2) } }

// What is different in every room: the cloth on the floor and the parts that move.
const rooms = [
  {
    key: 'star', pieces: ['room', 'stage', 'rear', 'back'], span: 1.9, tints: ['#a9bcff', '#ffd9b0', '#c8e6ff', '#ffc9c0'],
    cloth: () => weave(512, (c, s) => {
      c.fillStyle = '#5c1624'; c.fillRect(0, 0, s, s)
      const ring = (x, y, r, w, color) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke() }
      for (const x of [0, s]) for (const y of [0, s]) { ring(x, y, 150, 5, '#a86a35'); ring(x, y, 136, 2, '#c9934a'); star(c, x, y, 62, '#b9803c'); star(c, x, y, 34, '#6e1c2a', .63) }
      ring(s / 2, s / 2, 150, 5, '#a86a35'); ring(s / 2, s / 2, 136, 2, '#c9934a'); star(c, s / 2, s / 2, 62, '#b9803c'); star(c, s / 2, s / 2, 34, '#6e1c2a', .63)
      for (const [x, y] of [[s / 2, 0], [0, s / 2], [s, s / 2], [s / 2, s]]) { c.fillStyle = '#23305f'; c.beginPath(); c.moveTo(x, y - 58); c.lineTo(x + 58, y); c.lineTo(x, y + 58); c.lineTo(x - 58, y); c.fill(); star(c, x, y, 26, '#c9934a') }
      fleck(c, s, 5200, '#ffffff0b', '#00000022')
    }),
    alive(root, { plan, updates }) {
      // The sky over the court: three handfuls of stars, each breathing at its own pace.
      const Q = plan.w / 2 - .25, y0 = 4.8, up = plan.high - y0 + .12, sets = [0, 1, 2].map(() => [])
      for (let i = 0; i < 330; i++) {
        const u = .07 + .86 * ((i * .61803) % 1), z = -4.9 + 17 * ((i * .41421 + i * i * .0007) % 1)
        sets[i % 3].push(-Q * .985 * Math.cos(Math.PI * u), y0 + up * .97 * Math.sin(Math.PI * u) ** .8, z)
      }
      const skies = sets.map((at, i) => {
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
        const m = new T.PointsMaterial({ size: [.035, .055, .085][i], color: ['#fff6dc', '#dfe9ff', '#ffe9b0'][i], transparent: true, depthWrite: false, fog: false })
        root.add(new T.Points(geo, m))
        return m
      })
      updates.push((time, dark) => skies.forEach((m, i) => { m.opacity = (.72 + .28 * Math.sin(time * (.9 + i * .37) + i * 2)) * (.55 + .45 * dark) }))
      return { curtain: { at: 4.55, z: -5.95, width: .24 } }
    },
  },
  {
    key: 'orbit', pieces: ['room', 'stage', 'rear', 'back'], span: 3, bright: 1.5, fill: [.05, .065, .1], tints: ['#8fc4ff', '#b9a8ff', '#a8f0ff', '#ffd2a0'],
    cloth: () => weave(512, (c, s) => {
      c.fillStyle = '#161d3a'; c.fillRect(0, 0, s, s)
      const ring = (x, y, r, w, color, a = 0, b = 7) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke() }
      for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]]) { ring(x, y, 70, 3, '#2f5c9e'); ring(x, y, 126, 2, '#28497f'); ring(x, y, 176, 3, '#2c4a86'); c.fillStyle = '#d9a04a'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill() }
      for (const [x, y, a, r, color] of [[0, 0, .8, 70, '#58b8f0'], [s, s, 3.9, 70, '#58b8f0'], [s, 0, 2.2, 126, '#7f8fc0'], [0, s, 5.5, 126, '#7f8fc0'], [s / 2, s / 2, 1.9, 126, '#58b8f0'], [s / 2, s / 2, 4.4, 70, '#c0c8e0'], [s / 2, s / 2, 5.6, 176, '#7f8fc0']]) { c.fillStyle = color; c.beginPath(); c.arc(x + r * Math.cos(a), y + r * Math.sin(a), 7, 0, 7); c.fill() }
      fleck(c, s, 5200, '#ffffff0a', '#00000026')
    }),
    // Three worlds go their ways round the sun, and there are stars behind the beams.
    alive(root, { plan, updates }) {
      const at = [], ball = new T.SphereGeometry(1, 16, 12)
      for (let i = 0; i < 260; i++) at.push(((i * .61803) % 1 - .5) * plan.w * .96, plan.high - .03, ((i * .41421 + i * i * .0011) % 1 - .45) * plan.d * 1.1)
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
      root.add(new T.Points(geo, new T.PointsMaterial({ size: .07, color: '#cfe2ff', fog: false })))
      ;[[1.75, .10, .15, '#e88a5a', .5], [3.1, -.07, .24, '#6fc2ff', .31], [4.6, .05, .34, '#e8d29a', .19]].forEach(([r, tilt, size, color, pace], i) => {
        const orbit = new T.Group(), world = new T.Mesh(ball, flat(color, { fog: false }))
        orbit.position.set(0, 8.75, .6)
        orbit.rotation.set(tilt, 0, tilt * 1.4)
        world.scale.setScalar(size)
        orbit.add(world)
        if (i === 2) { const ring = new T.Mesh(new T.RingGeometry(1.35, 1.9, 30), flat('#c9a56a', { fog: false, side: T.DoubleSide })); ring.rotation.x = 1.25; world.add(ring) }
        root.add(orbit)
        updates.push(time => { const a = time * pace + i * 2.1; world.position.set(r * Math.sin(a), 0, r * Math.cos(a)) })
      })
    },
  },
  {
    key: 'sofa', pieces: ['room', 'stage', 'back'], span: 2, bright: 1.35, fill: [.08, .07, .055], tints: ['#ffe2b0', '#c8f0ff', '#ffd0c0', '#e0ffd0'],
    cloth: () => planks('#c08a58', ['#b98050', '#c79261', '#b47a4a', '#cc9a68'], '#7a4e2c'),
    // A mobile of paper turns under the beam.
    alive(root, { updates }) {
      const top = new T.Group(), m = c => flat(c, { side: T.DoubleSide, fog: false }), wire = flat('#6a4a34')
      top.position.set(-3.1, 3.3, .3)
      root.add(top)
      const rod = (g, x, y, w, h) => { const o = new T.Mesh(new T.BoxGeometry(w, h, .012), wire); o.position.set(x, y, 0); g.add(o) }
      rod(top, 0, .1, .012, .3); rod(top, 0, -.05, 1.1, .014)
      const arms = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .54, -.05, 0); top.add(g); rod(g, 0, -.08, .01, .16); rod(g, 0, -.16, .56, .012); return g })
      const shapes = [new T.CircleGeometry(.11, 24), new T.CircleGeometry(.12, 3), new T.PlaneGeometry(.18, .18), new T.CircleGeometry(.11, 5)]
      arms.forEach((g, i) => [-1, 1].forEach((s, j) => { rod(g, s * .27, -.26, .008, .2); const o = new T.Mesh(shapes[i * 2 + j], m(['#e2553a', '#f2bf3e', '#3f8f9f', '#d9637c'][i * 2 + j])); o.position.set(s * .27, -.45, 0); g.add(o); updates.push(time => { o.rotation.y = time * (.5 + j * .3) * s }) }))
      updates.push(time => { top.rotation.y = time * .16; arms[0].rotation.y = -time * .37; arms[1].rotation.y = time * .29 })
    },
  },
  {
    key: 'yunagi', pieces: ['room', 'stage', 'rear', 'back', 'rod', 'fan'], span: 2.4, bright: 1.35, fill: [.06, .05, .035], tints: ['#ffe6c0', '#d8e4ff', '#ffd8b0', '#f0f0e0'],
    cloth: () => planks('#7c5232', ['#74492b', '#835838', '#6d4427', '#8a5f3c'], '#38200f'),
    // The fan turns, and the light of the projector lies in the smoky air.
    alive(root, { plan, updates, made }) {
      const { screen } = plan, a = new T.Vector3(.12, 3.3, 6.45)
      made.fan.position.set(0, 3.58, -.4)
      updates.push(time => { made.fan.rotation.y = time * 2.2 })
      const at = [], ends = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [screen.x + x * screen.w / 2, screen.y + y * screen.h / 2, screen.z])
      ends.forEach((e, i) => at.push(...a, ...e, ...ends[(i + 1) % 4]))
      const geo = new T.BufferGeometry(), near = []
      for (let i = 0; i < 4; i++) near.push(1, 1, 1, 0, 0, 0, 0, 0, 0)
      geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(near, 3))
      const ray = new T.MeshBasicMaterial({ color: '#ffe9c4', vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })
      const beam = new T.Mesh(geo, ray)
      beam.frustumCulled = false
      root.add(beam)
      updates.push((time, dark) => { ray.opacity = dark * (.075 + .012 * Math.sin(time * 9) * Math.sin(time * 3.7)); beam.visible = dark > .02 && !made.film.watching })
      return { curtain: { at: 3.05, z: -5.78, width: .2 } }
    },
  },
  {
    key: 'kuroneko', pieces: ['room', 'stage', 'rear', 'back', 'chandelier', 'pendulum'], span: 2.6, bright: 1.9, fill: [.07, .06, .1], tints: ['#b8c8ff', '#d0b0ff', '#a0e0c8', '#ffb8a0'],
    cloth: () => planks('#3c2d33', ['#35272d', '#44343a', '#2f2228', '#4a393d'], '#140d11'),
    alive(root, { plan, updates, made }) {
      made.chandelier.position.set(0, plan.high - .12, .4)
      made.pendulum.position.set(plan.w / 2 - .4, .36 + 1.8, 3.6)
      updates.push(time => {
        made.chandelier.rotation.set(.035 * Math.sin(time * .9), .06 * Math.sin(time * .31), .045 * Math.sin(time * .74 + 1))
        made.pendulum.rotation.x = .11 * Math.sin(time * Math.PI)
      })
      // The two cats of the stage blink; the eyes in the portraits go after whoever walks by.
      const gold = flat('#ffd84a', { fog: false }), ink = flat('#0b0810', { fog: false }), round = new T.SphereGeometry(1, 10, 8), disc = new T.CircleGeometry(1, 14)
      const lids = [-1, 1].flatMap(s => [-1, 1].map(q => { const o = new T.Mesh(round, gold); o.position.set(s * 4.65 + q * .055, .5 + 1.385, plan.stage.front - .36 + .165); root.add(o); return { o, s } }))
      const eyes = [[-3.55, 2.95, .86, .05], [-2.25, 3.05, .7, -.09], [-1, 2.9, .96, .03], [.4, 3.1, .72, .13], [1.65, 2.95, .84, -.04]].flatMap(([u, y, w, a]) => [-1, 1].map(q => {
        const k = w * .21, g = new T.Group(), white = new T.Mesh(disc, gold), pupil = new T.Mesh(disc, ink), x = q * k * .4, h = .06
        g.position.set(plan.w / 2 - .075, y + h * Math.cos(a) + x * Math.sin(a), u + x * Math.cos(a) - h * Math.sin(a))
        g.rotation.y = -half
        white.scale.set(k * .2, k * .15, 1)
        pupil.scale.set(k * .065, k * .13, 1)
        pupil.position.z = .004
        g.add(white, pupil)
        root.add(g)
        return { g, pupil, k }
      }))
      updates.push((time, _d, _c, player) => {
        for (const { o, s } of lids) { const t = (time + (s > 0 ? 2.3 : 0)) % 5.6, shut = t < .16 ? Math.abs(t - .08) / .08 : 1; o.scale.set(.021, .021 * Math.max(.08, shut), .012) }
        for (const { pupil, g, k } of eyes) { const to = player ? Math.max(-1, Math.min(1, (player.z + 90 - g.position.z) / 2.4)) : 0; pupil.position.x += (to * k * .11 - pupil.position.x) * .08 }
      })
      return { curtain: { at: 3.25, z: -5.2, width: .24 }, lamps: time => .93 + .05 * Math.sin(time * 11) * Math.sin(time * 4.3) + .04 * Math.sin(time * 2.1) }
    },
  },
]

// The screen while the little film runs. In ゆうなぎ it comes from an old, much used reel.
export const reel = (map, worn) => {
  const m = flat('#ffffff', { map, fog: false, side: T.DoubleSide }), run = { value: 0 }
  m.userData.run = run
  if (worn) m.onBeforeCompile = s => {
    s.uniforms.run = run
    s.fragmentShader = 'uniform float run;float luck(float x){return fract(sin(x*91.7)*43758.5);}\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{float f=floor(run*18.);vec3 c=diffuseColor.rgb;float g=dot(c,vec3(.3,.55,.15));
c=mix(c,g*vec3(1.12,.97,.74),.78)*(.93+.10*luck(f));
float a=luck(f*1.3),b=luck(floor(run*2.)+5.);
c+=.16*smoothstep(.0014,0.,abs(vMapUv.x-b-.004*a))*step(.45,luck(floor(run*3.)));
vec2 q=vMapUv-vec2(luck(f+2.),luck(f+9.));c*=1.-.7*smoothstep(.012,.007,length(q*vec2(1.7,1.)))*step(.6,a);
vec2 v=vMapUv-.5;c*=1.-1.1*dot(v,v);
diffuseColor.rgb=c;}`)
  }
  return m
}
const looks = new Map() // materials stay for the next visit
let picture
export function theatre(scene, h, plan, listed) {
  const own = rooms[h], updates = [], made = {}, { screen } = plan
  if (!looks.has(h)) {
    const levels = { house: { value: 1 }, screen: { value: 0 }, tint: { value: new T.Color(own.tints[0]) } }
    looks.set(h, { levels, face: litMaterial({ cloth: own.cloth?.(), span: own.span, bright: own.bright, fill: own.fill, ...levels, shine: own.shine }), loose: litMaterial({ bright: own.bright, fill: own.fill, ...levels, shine: .6, side: T.DoubleSide }) })
  }
  const { levels, face, loose } = looks.get(h)
  const room = furnish(scene, { w: plan.w, d: plan.d, wall: '#fff', trim: '#8c1823', surface: flat('#000', { visible: false }), shell: p => {
    const { k, g, X, Z } = p, root = new T.Group(), solid = (x, z, w, d, y = 1.3) => g.block(x, z - 90, w, d, y, 0)
    root.position.z = -90
    k.root.add(root)
    enclosure(k, X, Z, plan.high + .6)
    if (plan.edges.length) g.tiers = { edges: plan.edges.map(z => z - 90), rise: plan.rise, x: X, back: Z - 90 + 7 }
    for (const n of own.pieces) root.add(made[n] = lit(`cinema-${own.key}-${n}`, n === 'chandelier' || n === 'fan' || own.key === 'kuroneko' && n === 'stage' ? loose : face))
    if (plan.stage) solid(0, (plan.stage.front - Z) / 2, 2 * X, plan.stage.front + Z)
    for (const b of plan.blocks) solid(...b)
    // Every kind of seat is one mesh, however many there are.
    const kinds = new Map(), at = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1)
    for (const s of plan.seats) {
      g.seat({ x: s.x, z: s.z - 90, dir: s.dir, kind: s.kind, height: s.height ?? .5, forward: s.forward ?? .72 })
      if (s.model) (kinds.get(s.model) ?? kinds.set(s.model, []).get(s.model)).push(s)
      g.block(s.x, s.z - 90, ...(s.size ?? [.56, .5]), .5)
    }
    for (const s of plan.pieces ?? []) (kinds.get(s.model) ?? kinds.set(s.model, []).get(s.model)).push({ y: levelOf(plan, s.z), dir: Math.PI, ...s })
    for (const [model, list] of kinds) {
      const mesh = new T.InstancedMesh(richGeometry(model === own.key ? `cinema-${own.key}-seat` : `cinema-${own.key}-${model}`), loose, list.length)
      list.forEach((s, i) => mesh.setMatrixAt(i, at.compose(new T.Vector3(s.x, s.y, s.z), turn.setFromAxisAngle(up, s.dir - Math.PI), one)))
      if (list.some(s => s.color)) list.forEach((s, i) => mesh.setColorAt(i, new T.Color(s.color)))
      mesh.computeBoundingSphere()
      root.add(mesh)
    }
    // The picture between the films, or what is running for those who only pass by.
    if (!picture) {
      const map = canvas(960, 540, () => {})
      picture = { map, paper: map.image.getContext('2d'), shown: flat('#ffffff', { map, fog: false, side: T.DoubleSide }) }
    }
    const { shown } = picture, wide = screen.bend ? 32 : 1, geo = new T.PlaneGeometry(screen.w, screen.h, wide, 1)
    if (screen.bend) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -screen.bend * (1 - (p.getX(i) * 2 / screen.w) ** 2)) }
    const sail = new T.Mesh(geo, shown)
    sail.position.set(screen.x, screen.y, screen.z)
    root.add(sail)
    const extra = own.alive?.(root, { plan, updates, levels, made, k, g, face, loose }) ?? {}, { curtain } = extra
    const drapes = curtain ? [-1, 1].map(s => { const m = lit(`cinema-${own.key}-drape`, loose); m.position.set(s * curtain.at, 0, curtain.z); root.add(m); return { s, m } }) : []
    let little = null, odd = false, second = null, gap = 0, ended = -Infinity, was = null, dark = 0
    const seen = made.film = { house: h, watching: false, top: plan.high - .45, screen: { ...screen, z: screen.z - 90 }, broken: null, manners: null, wait: null, next: 0, look: () => ({ gap, playing: was, dark }) }
    made.leave = () => { little?.sail.dispose(); little?.dispose(); little = null }
    updates.push((time, _d, camera) => {
      const now = clock.now(), show = programme(now, seen.broken, h), s = Math.floor(now / 1000)
      // The last half minute before a film belongs to the little one about good manners.
      const t = mannersLong - show.next.wait, soon = !show.playing && show.next.film && t > -9
      seen.wait = show.next.film ? show.next.wait : null
      seen.next = show.next.from
      if (soon && !little) { little = new Manners(h); little.sail = reel(little.map, h === 3); little.draw(0, '') }
      seen.manners = soon && t >= 0 ? t : null
      if (seen.manners != null) { if (!studio.small || (odd = !odd)) little.draw(t, show.next.film.title); little.sail.userData.run.value = t }
      sail.material = seen.manners != null ? little.sail : shown
      if (little && show.playing) made.leave()
      if (s !== second) { second = s; drawScreen(picture.paper, 960, 540, now, seen.broken, h); picture.map.needsUpdate = true }
      // The curtain closes for a moment when a film has ended, if there is time for it.
      if (was && !show.playing) ended = show.next.wait > 60 ? time : -Infinity
      was = show.playing
      const close = seen.watching ? 0 : Math.max(0, Math.min(1, time - ended < 7 ? (time - ended) / 2 : 1 - (time - ended - 7) / 2.6))
      gap += (close - gap) * .06
      if (curtain) for (const { s: side, m } of drapes) m.scale.x = -side * (curtain.width + (1 - curtain.width) * gap)
      // During a film the lamps go down and the light of the picture plays about the room.
      dark += ((show.playing ? 1 : seen.manners != null ? .62 : 0) - dark) * .035
      const flicker = .82 + .1 * Math.sin(time * 7.3) * Math.sin(time * 2.1) + .08 * Math.sin(time * 1.3)
      levels.house.value = (1 - .86 * dark) * (extra.lamps?.(time, dark) ?? 1)
      levels.screen.value = seen.dim ?? (dark * flicker * 1.15 + (1 - dark) * .22 * (1 - gap))
      const n = own.tints.length, turn = time / 5, i = Math.floor(turn) % n
      levels.tint.value.set(own.tints[i]).lerp(new T.Color(own.tints[(i + 1) % n]), turn % 1)
      shown.color.setScalar(seen.covered ? .25 : seen.watching ? 1 : .9 + .1 * (1 - dark))
      if (made.back) made.back.visible = !camera || camera.z < Z - 90
    })
  } }, () => {})
  const lamp = room.group.children.find(o => o.isPointLight)
  lamp.intensity = 0
  return {
    ...room, dispose(...a) { made.leave?.(); return room.dispose?.(...a) }, plan: listed, hall: true, snug: true, zoom: plan.zoom, film: made.film, start: { x: plan.startX ?? 0, z: plan.start - 90 }, links: [],
    animate: (time, ...rest) => { const dark = made.film.look().dark, camera = rest.findLast(o => o?.isVector3), player = rest.find(o => o && typeof o === 'object' && 'action' in o); updates.forEach(f => f(time, dark, camera, player)) },
  }
}
export { plans, houses }
