// Everything that is seen of a visitor who fishes: the rod that bends, the line, the float, the
// shape of the fish below the water and the catch on the line. Drawn the same way for the visitor
// and for everybody else, who only send one small number (rodOf in fish.js).
import { T, lampTex } from './art.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { fishOf, floatAt, readRod } from './fish.js'
import { floorOf } from './town.js'

const { sin, cos, min, max, PI } = Math
export const long = [1.75, 2.05, 2.3]
const water = -.56, points = 14, drops = 16
const mix = (a, b, t) => a + (b - a) * t
const ease = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t) }
// A small fish is shown a little larger than it is, a giant a little smaller.
export const shownSize = cm => max(.42, min(1.2, .16 + cm / 100 * 1.5))
// How each one hangs from the line: by the mouth, which is at the left end of most models.
const hang = { karei: PI / 2, seahorse: 0, tako: 0 }

function bending() {
  const m = richMaterial({ fog: true, envMapIntensity: .5 }), bend = { value: 0 }, size = { value: 2 }, before = m.onBeforeCompile
  m.onBeforeCompile = shader => {
    before(shader)
    Object.assign(shader.uniforms, { bend, rodLong: size })
    shader.vertexShader = 'uniform float bend,rodLong;\n' + shader.vertexShader.replace('vFinish=finish;', 'vFinish=finish;\nfloat along=max(0.,position.z)/rodLong;transformed.y-=bend*pow(along,2.2);transformed.z-=bend*bend*.35*along*along;')
  }
  m.customProgramCacheKey = () => 'rich-rod'
  return Object.assign(m, { bend, size })
}
let shine, silhouette
function shape() {
  const s = new T.Shape()
  s.moveTo(-.5, 0)
  s.quadraticCurveTo(-.2, .2, .24, .05)
  s.lineTo(.5, .16)
  s.lineTo(.43, 0)
  s.lineTo(.5, -.16)
  s.lineTo(.24, -.05)
  s.quadraticCurveTo(-.2, -.2, -.5, 0)
  return new T.ShapeGeometry(s, 8).rotateX(-PI / 2)
}

class Angler {
  constructor(root) {
    shine ??= richMaterial({ fog: true, envMapIntensity: .55 })
    const g = this.group = new T.Group(), soft = (color, opacity) => new T.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false })
    this.wood = bending()
    this.rod = new T.Mesh(richGeometry('rod-0'), this.wood)
    this.rod.rotation.order = 'YXZ'
    this.rod.frustumCulled = false
    this.thread = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#f6f8f3', transparent: true, opacity: .8 }))
    this.thread.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(points * 3), 3))
    this.thread.frustumCulled = false
    this.float = rich('bobber', shine)
    this.lamp = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xff5a3c, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))
    this.shade = new T.Mesh(silhouette ??= shape(), soft('#062433', .34))
    this.shade.renderOrder = 3
    this.rings = [0, 1, 2].map(() => {
      const r = new T.Mesh(new T.RingGeometry(.86, 1, 40).rotateX(-PI / 2), soft('#f2fffd', .5))
      r.renderOrder = 4
      r.start = -9
      return r
    })
    this.spray = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#f4ffff', size: .075, transparent: true, depthWrite: false }))
    this.spray.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(drops * 3), 3))
    this.spray.frustumCulled = false
    this.spray.renderOrder = 4
    this.catch = new T.Mesh(richGeometry('fish-aji'), shine)
    this.catch.rotation.order = 'YXZ'
    g.add(this.rod, this.thread, this.float, this.lamp, this.shade, ...this.rings, this.spray, this.catch)
    root.add(g)
    this.bend = .04
    this.lift = .66
    this.tip = new T.Vector3()
    this.end = new T.Vector3()
    this.ringed = 0
    this.sprayed = -9
  }
  ring(time, size = .55) {
    const r = this.rings[this.ringed = (this.ringed + 1) % 3]
    r.start = time
    r.size = size
    r.position.set(this.end.x, water + .016, this.end.z)
  }
  splash(time, strong = 1) {
    this.ring(time, .5 + .5 * strong)
    this.sprayed = time
    this.from = [this.end.x, this.end.z]
    this.jets = Array.from({ length: drops }, (_, i) => [i * 2.4, (.35 + .65 * Math.random()) * strong])
  }
  show(p, line, time, dt, camera, night) {
    const { mode, level } = line, L = long[level], since = time - line.since, grow = 1 - Math.exp(-dt * 9)
    if (mode !== this.mode) {
      if (mode === 'fight' || mode === 'hold' && this.mode) this.splash(time, mode === 'hold' ? 1.1 : .7)
      this.plopped = false
      this.changed = time
      this.mode = mode
    }
    if (level !== this.level) {
      this.level = level
      this.rod.geometry = richGeometry('rod-' + level)
      this.wood.size.value = L
    }
    const ground = floorOf(p), cy = Math.atan2(camera.x - p.x, camera.z - p.z), facing = cos(p.dir - cy), beside = facing > -.62 && facing < .72, s = sin(p.dir - cy) < 0 ? -1 : 1
    // The hands of the paper figure, as the camera sees them.
    const hx = p.x + (beside ? cos(cy) * .284 * s : sin(p.dir) * .17), hz = p.z + (beside ? -sin(cy) * .284 * s : cos(p.dir) * .17), hy = ground + .53
    const strain = line.strain ?? .45 + .3 * sin(time * 2.1 + p.phase), near = line.near ?? .4 + .3 * sin(time * .5), fight = mode === 'fight'
    // Where the line meets the water. A fish on the hook runs from side to side and comes closer.
    const run = fight ? sin(time * 1.7) * .55 + sin(time * 3.9) * .22 : 0, far = fight ? mix(3.6, 2.2, near) : 3.6
    const at = floatAt(p, p.dir), k = far / 3.6, x = p.x + (at.x - p.x) * k + cos(p.dir) * run, z = p.z + (at.z - p.z) * k - sin(p.dir) * run
    let lift = .66, bend = .05, sag = .24, turn = p.dir, flying = 0
    if (mode === 'ready') { lift = 1.02; sag = .02 }
    if (mode === 'cast') {
      // Back over the shoulder, then forward.
      lift = since < .3 ? mix(1, 2.05, ease(since / .3)) : mix(2.05, .55, ease((since - .3) / .22))
      bend = since > .3 && since < .6 ? .3 : .05
      flying = max(0, min(1, (since - .42) / .45))
      this.lift = lift
      sag = .06
    }
    if (mode === 'wait') bend += .07 * (line.nibble ?? 0)
    if (mode === 'bite') { bend = .3 + .06 * sin(time * 31); sag = .02 }
    if (fight) { lift = 1.05; bend = .32 + .5 * strain + .03 * sin(time * 27); sag = 0; turn = Math.atan2(x - hx, z - hz) }
    const size = line.id ? shownSize(line.cm ?? fishOf(line.id).cm[1]) : 0
    if (mode === 'hold') { lift = 1.24; bend = .1 + .3 * size; sag = 0 }
    this.lift += (lift - this.lift) * grow
    this.bend += (bend - this.bend) * (1 - Math.exp(-dt * 16))
    this.wood.bend.value = this.bend
    this.rod.position.set(hx, hy, hz)
    this.rod.rotation.set(-this.lift, turn, 0)
    this.rod.updateMatrixWorld()
    this.tip.set(0, -this.bend, L - this.bend * this.bend * .35).applyMatrix4(this.rod.matrixWorld)
    const { tip, end } = this
    // The float.
    const wet = mode === 'wait' || mode === 'bite' || mode === 'cast' && flying >= 1
    this.float.visible = mode !== 'hold' && !fight
    if (mode === 'ready') end.set(tip.x, tip.y - .75, tip.z)
    else if (mode === 'cast' && flying < 1) end.set(mix(tip.x, x, flying), mix(tip.y, water, flying ** 1.7) + .8 * sin(PI * flying), mix(tip.z, z, flying))
    else if (mode === 'hold') {
      const rise = ease((time - this.changed) / .5), swing = .13 * sin(time * 2.3) * Math.exp(-(time - this.changed) * .35)
      const top = Math.min(tip.y - .22, ground + 1.02 + size * .62)
      end.set(mix(x, tip.x + swing, rise), mix(water, top, rise), mix(z, tip.z, rise))
    } else end.set(x, water + .02 * sin(time * 1.9 + p.phase) - (mode === 'bite' ? .2 + .05 * sin(time * 17) : .07 * (line.nibble ?? 0)), z)
    if (mode === 'cast' && flying >= 1 && !this.plopped) { this.plopped = true; this.splash(time, .35) }
    if (mode === 'wait' && line.nibble > .8 && time - this.rings[this.ringed].start > .3) this.ring(time, .32)
    if (mode === 'bite' && time - this.rings[this.ringed].start > .27) this.ring(time, .7)
    if (fight && time - this.rings[this.ringed].start > .34) { if (Math.random() < .35) this.splash(time, .3 + .4 * strain); else this.ring(time, .6) }
    this.float.position.copy(end)
    this.float.scale.setScalar(1.45)
    this.float.rotation.set(wet ? .1 * sin(time * 1.4) : .3 * sin(time * 2), 0, wet ? .08 * sin(time * 1.1 + 1) : 0)
    // After dark the float has a small light of its own.
    this.lamp.visible = this.float.visible && night > .35
    if (this.lamp.visible) {
      this.lamp.position.set(end.x, end.y + .27, end.z)
      this.lamp.scale.setScalar(.42)
      this.lamp.material.opacity = .9 * night
    }
    // What moves below.
    const deep = line.pull ?? 2, about = mode === 'wait' ? line.close ?? 0 : mode === 'bite' ? 1 : 0
    this.shade.visible = fight || about > 0
    if (this.shade.visible) {
      const a = time * 1.3, r = fight ? 0 : mix(1.25, .18, about)
      this.shade.position.set(end.x + cos(a) * r, water + .008, end.z + sin(a) * r)
      this.shade.rotation.y = fight ? turn + PI / 2 + run : -a + PI / 2
      this.shade.scale.setScalar(.34 + .16 * deep)
      this.shade.material.opacity = .4 * (fight ? 1 : min(1, about * 2))
    }
    // The catch, with its broad side to whoever looks.
    this.catch.visible = mode === 'hold' && !!line.id
    if (this.catch.visible) {
      const roll = hang[line.id] ?? -PI / 2, half = line.id === 'seahorse' || line.id === 'tako' ? .46 : .5
      this.catch.geometry = richGeometry('fish-' + line.id)
      this.catch.scale.setScalar(size)
      this.catch.position.set(end.x, end.y - half * size, end.z)
      const lively = Math.exp(-(time - this.changed) * .5)
      this.catch.rotation.set(0, cy + .35 * sin(time * 1.3) + lively * .3 * sin(time * 15), roll + .22 * lively * sin(time * 19))
    }
    const a = this.thread.geometry.attributes.position, low = this.float.visible ? .28 : 0
    for (let i = 0; i < points; i++) {
      const t = i / (points - 1)
      a.setXYZ(i, mix(tip.x, end.x, t), mix(tip.y, end.y + low, t) - sag * 4 * t * (1 - t), mix(tip.z, end.z, t))
    }
    a.needsUpdate = true
    for (const r of this.rings) {
      const t = (time - r.start) / 1.1
      r.visible = t >= 0 && t < 1
      if (r.visible) { r.scale.setScalar(.08 + r.size * t); r.material.opacity = .55 * (1 - t) }
    }
    const t = time - this.sprayed
    this.spray.visible = t < .75
    if (this.spray.visible) {
      const q = this.spray.geometry.attributes.position
      this.jets.forEach(([b, v], i) => q.setXYZ(i, this.from[0] + cos(b) * v * t * .85, max(water - .05, water + v * 2.7 * t - 4.6 * t * t), this.from[1] + sin(b) * v * t * .85))
      q.needsUpdate = true
    }
  }
}

export function anglers(root) {
  const all = new Map(), spare = []
  return {
    get count() { return all.size },
    // `own`: how far the visitor's own line is, in full; the others are read from their number.
    tick(time, dt, camera, night, player, own, others) {
      const here = new Map()
      if (own) here.set(player, own)
      for (const p of others) {
        const line = !p.hidden && p.rod && readRod(p.rod)
        if (line && Math.hypot(p.x - camera.x, p.z - camera.z) < 60) here.set(p, Object.assign(line, { since: -9 }))
      }
      for (const [p, a] of all) if (!here.has(p)) {
        a.group.visible = false
        a.mode = null
        spare.push(a)
        all.delete(p)
      }
      for (const [p, line] of here) {
        if (!all.has(p)) {
          const a = spare.pop() ?? new Angler(root)
          a.group.visible = true
          all.set(p, a)
        }
        all.get(p).show(p, line, time, dt, camera, night)
      }
    },
  }
}
