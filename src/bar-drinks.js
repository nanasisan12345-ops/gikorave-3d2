// A drink made before the guest's eyes: glass, ice, what is poured and what goes on top. The
// glass stays on the counter in front of the guest and empties sip by sip. The models come from
// tools/blender/drinks.py, the inside of each glass from bar-glasses.json.
import { T } from './art.js'
import { rich } from './rich.js'
import { SlotSound } from './slot-sound.js'
import { atHand, bottomOf, clearSpot, radiusAt, recipes, shapes, size, timeline } from './bar-plan.js'

const { PI, sin, cos, min, max } = Math
const clamp = t => min(1, max(0, t)), ease = t => (t = clamp(t)) * t * (3 - 2 * t)

/* ------- glass and liquid */
// In two halves: the far side lies behind the drink, the near side before it.
const [glassNear, glassFar] = [1, -1].map(half => new T.ShaderMaterial({
  uniforms: { half_: { value: half } },
  transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec3 n,e;varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=p.z-(modelViewMatrix*vec4(0.,position.y,0.,1.)).z;n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
  // Clear in the middle, denser towards the edge, with the lamp and a window on it.
  fragmentShader: `varying vec3 n,e;varying float d;uniform float half_;void main(){if(d*half_<0.)discard;vec3 N=normalize(n),E=normalize(e);float f=1.-abs(dot(N,E));vec3 r=reflect(-E,N);
    float s=smoothstep(.10,.03,abs(r.x+.52))*smoothstep(-.55,-.2,r.y)*smoothstep(.75,.4,r.y)+.55*smoothstep(.05,.015,abs(r.x-.60))+.8*smoothstep(.93,.99,dot(r,normalize(vec3(.25,.85,.45))));
    float rim=pow(f,2.4);gl_FragColor=vec4(mix(vec3(.70,.83,.90),vec3(1.),clamp(s+rim*.45,0.,1.)),clamp(.07+.60*rim+.72*s,0.,.94));
    #include <colorspace_fragment>
    }`,
}))
const liquidLook = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, vertexColors: true, uniforms: { alpha: { value: .88 } },
  vertexShader: 'varying vec3 n,e,k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;k=color;gl_Position=projectionMatrix*p;}',
  fragmentShader: `varying vec3 n,e,k;uniform float alpha;void main(){vec3 N=normalize(n),E=normalize(e);float f=1.-abs(dot(N,E));
    vec3 c=k*(1.04-.34*f*f)+.10*pow(max(0.,dot(reflect(-E,N),normalize(vec3(.3,.8,.5)))),20.);gl_FragColor=vec4(c,clamp(alpha+.16*f,0.,1.));
    #include <colorspace_fragment>
    }`,
})
const round = 30, rows = 14
class Liquid {
  constructor(kind) {
    this.kind = kind
    const n = (rows + 3) * (round + 1), geo = this.geo = new T.BufferGeometry(), index = []
    for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3]]) geo.setAttribute(name, new T.BufferAttribute(new Float32Array(n * size), size))
    for (let j = 0; j < rows + 2; j++) {
      if (j === rows) continue // the wall ends here; the surface has rows of its own
      for (let i = 0; i < round; i++) { const a = j * (round + 1) + i, b = a + round + 1; index.push(a, a + 1, b + 1, a, b + 1, b) }
    }
    geo.setIndex(index)
    this.mesh = new T.Mesh(geo, liquidLook())
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 2
    this.key = ''
  }
  // level: height of the surface. colors: from the bottom of the full glass to its surface.
  fill(level, colors) {
    const key = level.toFixed(4) + colors.map(c => c.getHex()).join()
    this.mesh.visible = level > bottomOf(this.kind) + .0015
    if (key === this.key || !this.mesh.visible) return
    this.key = key
    const { position: P, normal: N, color: C } = this.geo.attributes, low = bottomOf(this.kind), full = shapes[this.kind].full, c = new T.Color()
    const at = h => max(.0005, radiusAt(this.kind, h) - .0011)
    const put = (row, r, h, nr, nh) => {
      const t = clamp((h - low) / (full - low)) * (colors.length - 1), a = min(colors.length - 2, Math.floor(t))
      c.copy(colors[a]).lerp(colors[a + 1], t - a)
      for (let i = 0; i <= round; i++) {
        const s = sin(i / round * 2 * PI), k = cos(i / round * 2 * PI), q = row * (round + 1) + i
        P.setXYZ(q, r * s, h, r * k)
        N.setXYZ(q, nr * s, nh, nr * k)
        C.setXYZ(q, c.r, c.g, c.b)
      }
    }
    for (let j = 0; j <= rows; j++) {
      const h = low + .0008 + (level - low - .0008) * (j / rows) ** 1.4, slope = (at(h + .002) - at(h - .002)) / .004, l = Math.hypot(1, slope)
      put(j, j ? at(h) : 0, h, 1 / l, -slope / l)
    }
    put(rows + 1, at(level), level, 0, 1)
    put(rows + 2, 0, level, 0, 1)
    P.needsUpdate = N.needsUpdate = C.needsUpdate = true
  }
  dispose() { this.geo.dispose(); this.mesh.material.dispose() }
}

/* ------- sounds, only for the guest */
export class BarSound extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off' }
  set() { const t = this.c.currentTime; this.tone(190, t, .09, .22, { type: 'triangle', slide: 110 }); this.tone(2900, t, .10, .035, { wet: true }) }
  ice() { const t = this.c.currentTime, f = 2300 + Math.random() * 1500; this.tone(f, t, .13, .10, { wet: true }); this.tone(f * 1.62, t, .07, .06); this.hiss(t, .025, .10, 'highpass', 3500) }
  // The note climbs while the glass fills.
  pour(long) {
    const t = this.c.currentTime, n = Math.ceil(long / .045)
    this.hiss(t, long, .05, 'bandpass', 900, .5)
    for (let i = 0; i < n; i++) this.tone((360 + 520 * i / n) * (.8 + Math.random() * .4), t + i * .045, .06, .035 + Math.random() * .03, { slide: 700 + 500 * i / n })
  }
  fizz(long) { const t = this.c.currentTime; for (let i = 0; i < long * 22; i++) this.hiss(t + Math.random() * long, .02, .030, 'highpass', 5200) }
  shake(long) { const t = this.c.currentTime; for (let i = 0; i < long / .135; i++) { this.hiss(t + i * .135, .07, i % 2 ? .15 : .20, 'bandpass', i % 2 ? 2600 : 1900, 1.1); this.tone(3300 + Math.random() * 900, t + i * .135, .04, .028) } }
  ready() { const t = this.c.currentTime; [76, 83, 88].forEach((n, i) => this.vibes(n, t + i * .08, .10, .9)) }
  gulp() { const t = this.c.currentTime; for (const d of [.30, .47]) this.tone(210, t + d, .09, .16, { slide: 330 }) ; this.ice() }
  hic() { const t = this.c.currentTime; this.tone(380, t, .07, .13, { type: 'triangle', slide: 760 }); this.tone(720, t + .07, .05, .05, { type: 'triangle', slide: 480 }) }
}

const steamMap = () => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, '#ffffffa0')
  r.addColorStop(1, '#ffffff00')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}
let steam

// One drink, from the empty glass to the empty glass.
class Serving {
  constructor(kind) {
    const r = this.recipe = recipes[kind], shape = this.shape = shapes[kind], root = this.root = new T.Group()
    this.kind = kind
    this.plan = timeline(kind)
    this.low = bottomOf(kind)
    this.at = 1
    this.colors = (r.early ?? r.look).map(c => new T.Color(c))
    this.look = r.look.map(c => new T.Color(c))
    // Both lists get the same length, so one can turn into the other.
    while (this.colors.length < this.look.length) this.colors.push(this.colors.at(-1).clone())
    this.early = this.colors.map(c => c.clone())
    const cup = this.cup = shape.solid ? rich('drink-' + kind) : new T.Mesh(rich('drink-' + kind).geometry, glassNear)
    if (!shape.solid) {
      const far = new T.Mesh(cup.geometry, glassFar)
      far.renderOrder = 1
      cup.renderOrder = 4
      cup.add(far)
    }
    this.coaster = rich('drink-coaster')
    this.liquid = new Liquid(kind)
    if (r.pours.length && shape.solid) this.liquid.mesh.material.uniforms.alpha.value = .97
    else if (r.deep) this.liquid.mesh.material.uniforms.alpha.value = r.deep
    this.ice = this.plan.ice.map(() => rich(r.block ? 'drink-bigice' : r.ball ? 'drink-iceball' : 'drink-ice'))
    root.add(this.coaster, cup, this.liquid.mesh, ...this.ice)
    if (!['beer', 'sake', 'water'].includes(kind)) root.add(this.trim = rich('drink-' + kind + '-trim'))
    this.vessels = {}
    for (const { vessel } of this.plan.pours) root.add(this.vessels[vessel] ??= rich('drink-' + vessel))
    if (r.shake) this.vessels.shaker.add(this.cap = rich('drink-shakercap'))
    this.stream = new T.Mesh(new T.CylinderGeometry(1, .8, 1, 10, 1, true), new T.MeshBasicMaterial({ transparent: true, opacity: .85, fog: false }))
    this.stream.renderOrder = 3
    root.add(this.stream)
    if (r.foam) root.add(this.foam = new T.Mesh(new T.CylinderGeometry(shape.inner.at(-1)[0] - .0015, shape.inner.at(-1)[0] - .0015, 1, 32), new T.MeshLambertMaterial({ color: '#fffaf0', emissive: '#a39c8e' })))
    if (r.fizz) {
      this.fizz = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: '#fffdf2', transparent: true, opacity: .75, depthWrite: false }), r.fizz)
      this.fizz.frustumCulled = false
      this.fizz.renderOrder = 3
      root.add(this.fizz)
    }
    if (r.steam) {
      steam ??= steamMap()
      this.steam = [0, 1, 2].map(() => new T.Sprite(new T.SpriteMaterial({ map: steam, transparent: true, depthWrite: false })))
      this.steam.forEach(s => { s.renderOrder = 5; root.add(s) })
    }
    this.heard = -1
  }
  // t: seconds since the order. left: how much of the glass is wanted, 0 to 1.
  frame(t, dt, left, sound) {
    const { plan, recipe: r, shape, low, kind } = this, rim = shape.inner.at(-1)[1], full = shape.full - low
    const heard = this.heard, now = at => heard < at && t >= at
    this.heard = t
    // The glass is slid across to the guest.
    const come = ease(t / .36)
    for (const o of [this.cup, this.coaster]) { o.position.z = -.30 * (1 - come); o.visible = t >= 0 }
    this.coaster.visible = kind !== 'sake' && kind !== 'beer' || kind === 'beer'
    if (now(.05)) sound?.set()
    // Filling, then emptying.
    let fill = 0
    for (const p of plan.pours) {
      if (t >= p.t0) fill = p.from + (p.to - p.from) * clamp((t - p.t0) / (p.t1 - p.t0))
      if (now(p.t0)) { sound?.pour(p.t1 - p.t0); if (r.fizz && p === plan.pours.at(-1)) sound?.fizz(p.t1 - p.t0 + 1.2) }
    }
    this.at += (left - this.at) * (1 - Math.exp(-dt * 7))
    if (t >= plan.end) fill *= this.at
    // A cone keeps most of its drink near the rim.
    const surface = low + full * (shape.stem && kind !== 'sunrise' ? Math.sqrt(fill) : fill)
    const turned = r.early ? ease((t - (kind === 'sunrise' ? plan.pours.at(-1).t0 : plan.turned[0])) / (kind === 'sunrise' ? 1.4 : r.slow ?? .4)) : 0
    if (r.early) this.colors.forEach((c, i) => c.copy(this.early[i]).lerp(this.look[i], turned))
    this.liquid.fill(surface, this.colors)
    // Ice falls in, piles up and rises with the drink.
    this.ice.forEach((ice, i) => {
      const age = t - plan.ice[i], big = r.block || r.ball, size = r.block ? .058 : r.ball ? .070 : .029, wide = big ? 0 : .010
      ice.visible = age > 0
      if (now(plan.ice[i] + .14)) sound?.ice()
      const rest = low + size / 2 + .002 + (big ? 0 : i * size * 1.04), afloat = surface - (big ? size * .22 : .004 + (this.ice.length - 1 - i) * size * 1.04), y = max(rest, afloat)
      const fall = clamp(age / .16), roll = fall < 1 ? 0 : .06 * sin(t * 1.1 + i * 2)
      ice.position.set(wide * sin(i * 2.4 + .6), y + (rim + .10 - y) * (1 - fall * fall), wide * cos(i * 2.4 + .6))
      ice.rotation.set(big ? .05 : .3 * sin(i * 1.7) + roll, i * 1.3 + .4, big ? .04 : .28 * cos(i * 2.1) + roll)
    })
    // Vessels: in from the side, tipped over the rim, and away.
    for (const v of Object.values(this.vessels)) v.visible = false
    this.stream.visible = false
    if (plan.shake) {
      const [a, b] = plan.shake, v = this.vessels.shaker, k = ease((t - a + .15) / .25) * ease((b + .05 - t) / .2)
      if (now(a)) sound?.shake(b - a)
      if (k > 0) {
        v.visible = true
        const beat = (t - a) / .27 * 2 * PI
        v.position.set(.05 + .02 * sin(beat * .5), rim + .20 + .045 * sin(beat), -.10)
        v.rotation.set(.25 * sin(beat + .6), 0, -.55 + .18 * sin(beat))
        v.scale.setScalar(max(.001, k))
      }
      this.cap.visible = t < b + .1
    }
    for (const p of plan.pours) {
      const k = ease((t - p.t0 + .28) / .26) * ease((p.t1 + .30 - t) / .26)
      if (k <= 0) continue
      const v = this.vessels[p.vessel], full = clamp((t - p.t0) / (p.t1 - p.t0)), lip = rim + .055
      v.visible = true
      v.scale.setScalar(1)
      v.position.set(.012 + .16 * (1 - k), lip + .20 * (1 - k), -.16 * (1 - k))
      v.rotation.set(0, 0, -(.55 + (1.16 + .42 * full) * k))
      if (t < p.t0 || t > p.t1 + .06) continue
      const top = lip - .002, tail = t > p.t1 ? (t - p.t1) / .06 : 0, high = top - (top - surface) * tail, start = clamp((t - p.t0) / .07), end = top - (top - surface) * start
      this.stream.visible = true
      this.stream.material.color.set(p.color)
      this.stream.position.set(.006, (high + end) / 2, 0)
      this.stream.scale.set(.0042, max(.001, high - end), .0042)
    }
    if (r.steam && t > plan.pours[0].t1 + .2) {
      // The flask is left beside the cup.
      const v = this.vessels.tokkuri, k = ease((t - plan.pours[0].t1 - .2) / .3)
      v.visible = true
      v.rotation.set(0, 0, -2.13 * (1 - k))
      v.position.set(.012 + .118 * k, (rim + .055) * (1 - k) + .146 * k, -.055 * k)
    }
    if (this.foam) {
      const k = t < plan.end ? ease((t - plan.foam[0]) / (plan.foam[1] - plan.foam[0])) : 1, high = max(.001, (shape.foam - shape.full + .012) * k * (.25 + .75 * this.at))
      this.foam.visible = k > 0 && this.at > .04
      this.foam.scale.set(1, high, 1)
      this.foam.position.y = surface + high / 2 - .001
    }
    if (this.fizz) {
      const m = new T.Matrix4(), on = t > plan.pours[0].t0 && surface > low + .01
      for (let i = 0; i < this.fizz.count; i++) {
        const age = (t * (.32 + .05 * (i % 5)) + i * .618) % 1, h = low + .004 + (surface - low - .006) * age, w = max(.001, radiusAt(kind, h) - .004) * Math.sqrt((i * .381) % 1), a = i * 2.4, s = on ? .0011 + .0008 * age : 0
        this.fizz.setMatrixAt(i, m.makeScale(s, s, s).setPosition(w * sin(a) + .001 * sin(t * 5 + i), h, w * cos(a)))
      }
      this.fizz.instanceMatrix.needsUpdate = true
    }
    if (this.trim) {
      const age = t - plan.trim, fall = clamp(age / .2)
      this.trim.visible = age > 0 && (kind !== 'secret' || surface > low + .004)
      if (now(plan.trim + .2)) sound?.ice()
      this.trim.position.y = .12 * (1 - fall * fall) + .006 * max(0, sin(PI * clamp((age - .2) / .16))) + (kind === 'secret' ? surface - .001 : 0)
      if (kind === 'secret') { this.trim.rotation.y = t * .25; this.trim.scale.setScalar(min(1, radiusAt(kind, surface) / .066)) }
    }
    this.steam?.forEach((s, i) => {
      const age = (t * .34 + i / 3) % 1, on = t > plan.pours[0].t0 + .3 ? this.at : 0
      s.position.set(.012 * sin(t * 1.3 + i * 2), rim + .01 + .12 * age, 0)
      s.scale.setScalar(.03 + .05 * age)
      s.material.opacity = on * .5 * sin(PI * age)
    })
    if (now(plan.end - .35)) sound?.ready()
  }
  // Taken back across the counter.
  away(k) { this.root.scale.setScalar(max(.001, size * (1 - ease(k)))) }
  dispose() {
    this.root.removeFromParent()
    this.liquid.dispose()
    this.stream.geometry.dispose()
    this.stream.material.dispose()
    for (const o of [this.foam, this.fizz]) if (o) { o.geometry.dispose(); o.material.dispose(); o.dispose?.() }
    this.steam?.forEach(s => s.material.dispose())
  }
}

export function barDrinks({ player, sound: audio, volume, keeper }) {
  const camera = Object.assign(new T.PerspectiveCamera(20, 1, .8, 60), { close: 2 }), ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), above = new T.Vector3(), look = new T.Object3D(), spot = new T.Vector3()
  let one = null, from = 0, place = null, rest = null, done = null, sound = null, last = 0, watching = false, gone = 0, bitten = -Infinity, clapped = 0
  const hush = () => { one?.dispose(); one = null; done = null; watching = false }
  return {
    camera,
    get sound() { return sound },
    // Something is being made.
    busy: () => !!one && !!done,
    get shown() { return one },
    get place() { return rest },
    start(kind, index, group, time, ready) {
      hush()
      const c = audio()
      if (c && (!sound || sound.c !== c)) sound = new BarSound(c, volume)
      group.updateMatrixWorld(true)
      const reach = .10
      ray.camera = camera
      const free = at => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].every(([a, b]) => {
        ray.set(above.set(at.x + a * reach, at.y + .5, at.z - 90 + b * reach), down)
        ray.far = .485
        return !ray.intersectObject(group, true).some(h => h.object.isMesh && h.object.material.opacity > .5)
      })
      place = clearSpot(index, player.x, player.z + 90, free)
      rest = clearSpot(index, player.x, player.z + 90, free, true)
      one = new Serving(kind)
      one.root.position.set(place.x, place.y, place.z - 90)
      one.root.rotation.y = place.yaw
      one.root.scale.setScalar(size)
      group.add(one.root)
      from = last = time
      done = ready
      gone = clapped = 0
      bitten = -Infinity
      watching = true
    },
    clear: hush,
    lookAway() { watching = false },
    // The eye follows the hands of the barman until the glass is ready.
    watching: time => !!one && watching && time < from + one.plan.end + 1,
    tick(time) {
      sound?.frame()
      if (!one) return
      const t = time - from, dt = min(.1, time - last), meal = player.meal, near = Math.hypot(player.x - rest.x, player.z + 90 - rest.z) < atHand
      last = time
      // Once it is ready it is pushed to where the guest does not hide it.
      const push = ease((t - one.plan.end - .75) / .6)
      one.root.position.set(place.x + (rest.x - place.x) * push, place.y, place.z - 90 + (rest.z - place.z) * push)
      if (one.plan.shake && t > one.plan.shake[0] && t < one.plan.shake[1] && time > clapped) {
        clapped = time + 9
        const p = keeper?.()
        if (p) p.gesture = { id: 'clap', start: time }
      }
      if (done && t >= one.plan.end) { const f = done; done = null; f(near) }
      const mine = player.meal?.poured === one.kind
      if (!done && player.meal !== meal) return one.frame(t, dt, 1, sound)
      if (!done) {
        if (!mine) gone ||= time
        else if (!near || player.action === 'walk') { player.meal.table = false; return hush() }
        else if (player.biteAt !== bitten && player.biteAt > 0) { bitten = player.biteAt; sound?.gulp() }
      }
      if (gone && time - gone > 1.7) return hush()
      // While it is at the mouth it is not on the counter.
      one.root.visible = !(mine && time - player.biteAt < .95)
      one.frame(t, dt, mine ? player.meal.left / 3 : done ? 1 : 0, sound)
      one.away(gone ? (time - gone - 1.2) / .5 : 0)
    },
    view(time, base) {
      const k = ease((time - from) / .5) * ease((from + one.plan.end + 1 - time) / .5), aspect = base.aspect, { x, y, z, yaw } = place, high = shapes[one.kind].inner.at(-1)[1] * size, far = 2.1
      // From far enough that the counter in front is not cut away.
      const eye = [.22, high * .5 + .66, 1.98], c = cos(yaw), s = sin(yaw)
      look.position.set(x + eye[0] * c + eye[2] * s, y + eye[1], z - 90 - eye[0] * s + eye[2] * c)
      spot.set(x + .02 * c, y + high * .5 + .085, z - 90 - .02 * s)
      // An object looks along +Z, a camera along -Z.
      look.lookAt(2 * look.position.x - spot.x, 2 * look.position.y - spot.y, 2 * look.position.z - spot.z)
      camera.aspect = aspect
      const fov = 2 * Math.atan(max(.33, .25 / aspect) / far) * 180 / PI
      camera.fov = base.fov + (fov - base.fov) * k
      camera.position.lerpVectors(base.position, look.position, k)
      camera.quaternion.slerpQuaternions(base.quaternion, look.quaternion, k)
      camera.near = .06 + .74 * k
      camera.updateProjectionMatrix()
    },
  }
}
