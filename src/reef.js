// The sea below the surface: the floor, the coral, the shoals and the light that falls through.
// Every kind of coral and fish is one instanced mesh, so a full reef costs a handful of draw calls.
import { T, canvas, half, label } from './art.js'
import { richGeometry } from './rich.js'
import { depthAt, landings } from './swimming.js'
import { corals, schools, swim, pick } from './reef-plan.js'
import { water, wet } from './sea-light.js'
import { seabed } from './seabed.js'

const { sin, cos, min, max, hypot, abs } = Math
const light = ['clown', 'chromis', 'fusilier', 'tang', 'idol', 'snapper', 'damsel', 'anthias', 'parrot'].map(n => 'sea-' + n)
  .concat(['head-a', 'head-b', 'staghorn', 'table', 'brain', 'leather', 'fan', 'anemone', 'eel'].map(n => 'reef-' + n))
const moves = { 'head-a': 'rock', 'head-b': 'rock', table: 'rock', anemone: 'sway', fan: 'sway', eel: 'sway' }
const alias = { butterfly: 'fish-butterfly' }
const model = kind => alias[kind] ?? (kind.startsWith('fish-') ? kind : 'sea-' + kind)

class Crowd {
  constructor(root, name, material, room, painted) {
    const g = new T.BufferGeometry(), from = richGeometry(name)
    for (const [n, a] of Object.entries(from.attributes)) g.setAttribute(n, a)
    g.setIndex(from.index)
    this.beat = new T.InstancedBufferAttribute(new Float32Array(room), 1).setUsage(T.DynamicDrawUsage)
    g.setAttribute('beat', this.beat)
    const m = this.mesh = new T.InstancedMesh(g, material, room)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if (painted) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(room * 3), 3).setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.name = name
    this.room = room
    this.n = 0
    root.add(m)
  }
  put(matrix, beat, paint) {
    if (this.n >= this.room) return
    matrix.toArray(this.mesh.instanceMatrix.array, this.n * 16)
    this.beat.array[this.n] = beat
    if (paint) paint.toArray(this.mesh.instanceColor.array, this.n * 3)
    this.n++
  }
  done() {
    const m = this.mesh
    m.count = this.n
    m.visible = this.n > 0
    if (this.n) for (const a of [m.instanceMatrix, this.beat, m.instanceColor]) if (a) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, this.n * a.itemSize)
      a.needsUpdate = true
    }
    this.n = 0
  }
}

// Under the surface nothing of the town above it can be seen, so it is not drawn. Layers are used,
// not `visible`, which belongs to whoever moves the thing.
function town(root, garden) {
  let away = null
  return under => {
    if (under === !!away) return false
    if (away) {
      for (const o of away) o.layers.enable(0)
      away = null
      return true
    }
    away = []
    const box = new T.Box3(), at = new T.Vector3()
    const look = o => {
      if (o === garden) return
      const high = o.layers.isEnabled(0) && (o.isSprite ? o.getWorldPosition(at).y > .3 : o.isMesh && !o.isInstancedMesh && box.setFromObject(o).min.y > -.5)
      if (high) { o.layers.disable(0); away.push(o) }
      o.children.forEach(look)
    }
    look(root)
    return true
  }
}

export function reef(root, k, sand) {
  for (const j of landings.keys()) {
    const x = j ? 37.62 : 29.06, z = j ? 27.78 : 30.95
    k.box(x, .24, z, .067, 1.53, .069, '#795539')
    k.box(x, 1, z, .14, .58, 1.88, '#125469')
    for (const s of [-1, 1]) k.plane(x + s * .076, 1, z, 1.77, .49, label('海中さんぽ', '#ffffff', '#125469'), s * half)
    k.ball(x, 1.42, z, .098, .099, .098, '!#ffe69e')
    k.glow(x, 1.42, z, 1.5)
  }
  const garden = new T.Group()
  root.add(garden)
  seabed(garden, sand)
  // Beyond everything there is only the blue: paler towards the surface, darker below.
  const dome = new T.Mesh(new T.SphereGeometry(150, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { murk: water.murk, dark: water.dark },
    vertexShader: 'varying float h;void main(){h=position.y/150.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float h;uniform vec3 murk;uniform float dark;void main(){vec3 c=mix(murk,murk*1.14+vec3(.05,.10,.09)*(1.-dark),smoothstep(.02,.6,h));gl_FragColor=vec4(mix(c,murk*.78,1.-smoothstep(-.5,0.,h)),1.);}',
  }))
  dome.renderOrder = -90
  garden.add(dome)

  // ---- what stands still
  const materials = {}, look = move => materials[move] ??= wet(move), crowds = new Map()
  const crowd = (name, move, room, painted) => {
    const o = crowds.get(name)
    if (!o) crowds.set(name, new Crowd(garden, name, look(move), room, painted))
    return crowds.get(name)
  }
  const grown = corals(), count = {}, helper = new T.Object3D()
  helper.rotation.order = 'YZX'
  for (const o of grown) count[o.kind] = (count[o.kind] ?? 0) + 1
  for (const o of grown) {
    const sea = o.kind === 'moray', name = sea ? 'sea-moray' : 'reef-' + o.kind, move = moves[o.kind] ?? 'still'
    helper.position.set(o.x, o.y, o.z)
    helper.rotation.set(0, o.turn, 0)
    helper.scale.set(o.s, o.high ?? o.s, o.s)
    helper.updateMatrix()
    o.matrix = helper.matrix.clone()
    o.color = new T.Color(o.paint)
    o.near = crowd(name, move, count[o.kind], true)
    o.far = light.includes(name) ? crowd(name + '-low', move, count[o.kind], true) : o.near
    o.small = ['star', 'urchin', 'eel', 'clam', 'moray'].includes(o.kind)
    o.hide = 0
  }

  // ---- who swims
  const shoals = schools(), many = {}
  for (const o of shoals) many[o.kind] = (many[o.kind] ?? 0) + o.n
  for (const o of shoals) {
    const name = model(o.kind), move = o.kind === 'turtle' ? 'flipper' : o.kind === 'manta' ? 'wing' : o.upright ? 'still' : 'fish'
    o.near = crowd(name, move, many[o.kind])
    o.far = light.includes(name) ? crowd(name + '-low', move, many[o.kind]) : o.near
    o.stroke = o.kind === 'turtle' ? 1.7 : o.kind === 'manta' ? 1.55 : min(13, 3 + 1.5 / o.size)
    o.wide = (o.style === 'roam' ? o.path * 1.3 : 0) + o.spread * 2.7
  }

  // ---- light that falls in, the bubbles, what drifts, and spray above
  const beam = canvas(64, 128, (c, w, h) => {
    const across = c.createLinearGradient(0, 0, w, 0), down = c.createLinearGradient(0, 0, 0, h)
    for (const [x, a] of [[0, 0], [.3, .55], [.5, 1], [.62, .5], [1, 0]]) across.addColorStop(x, 'rgba(255,255,255,' + a + ')')
    for (const [y, a] of [[0, 0], [.34, 1], [.62, .45], [1, 0]]) down.addColorStop(y, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = across
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'destination-in'
    c.fillStyle = down
    c.fillRect(0, 0, w, h)
  })
  const glow = new T.MeshBasicMaterial({ map: beam, color: '#d9fff8', transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide })
  const shaft = new T.PlaneGeometry(1, 1), rays = Array.from({ length: 14 }, (_, j) => {
    const o = new T.Mesh(shaft, glow)
    o.rotation.order = 'YXZ'
    o.scale.set(.9 + 1.5 * pick(j, 60), 9, 1)
    garden.add(o)
    return o
  })
  const positions = new T.BufferAttribute(new Float32Array(75 * 3), 3)
  const bubbles = new T.Points(new T.BufferGeometry().setAttribute('position', positions), new T.PointsMaterial({
    map: canvas(32, 32, c => {
      c.strokeStyle = '#eaffff'; c.lineWidth = 2; c.beginPath(); c.arc(16, 16, 13, 0, 7); c.stroke()
      c.fillStyle = '#fff'; c.beginPath(); c.arc(11, 10, 3, 0, 7); c.fill()
    }), color: 0xd8ffff, size: .117, transparent: true, opacity: .75, depthWrite: false,
  }))
  bubbles.frustumCulled = false
  garden.add(bubbles)
  const plankton = new T.Points(new T.BufferGeometry().setAttribute('position',
    new T.Float32BufferAttribute(Array.from({ length: 360 }, (_, i) => 8 * sin(i * 7.72)), 3)),
  new T.PointsMaterial({ color: 0xe6fffb, size: .02, opacity: .42, transparent: true, depthWrite: false }))
  // The surface is drawn late, so these come after it.
  for (const o of [...rays, bubbles, plankton]) o.renderOrder = 3
  garden.add(plankton)
  const spray = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(96 * 3), 3)),
    new T.PointsMaterial({ color: 0xfaffff, size: .083, opacity: .83, transparent: true, depthWrite: false }))
  garden.add(spray)
  spray.frustumCulled = false

  let avg = .026
  const above = town(root, garden)
  const ahead = new T.Vector3(), white = new T.Color('#ffffff')
  return (p, lens, t, dt, dark) => {
    const cam = lens.position, diving = cam.y < -.58 && !!p.swim
    const changed = above(diving)
    garden.visible = cam.x > 9 || !!p.swim
    if (!garden.visible) return changed
    water.clock.value = t % 4096
    water.dark.value = dark
    dome.visible = diving
    dome.position.copy(cam)
    avg += (min(dt, .18) - avg) * .041
    const low = avg > .044 || innerWidth < 540, limit = avg > .076 ? 2 : low ? 4 : 6
    // Clear water: far under it, and well down through the surface from the beach and the pier.
    const reach = diving ? (limit === 6 ? 42 : limit === 4 ? 27 : 18) : cam.y > 11 ? 0 : limit === 6 ? 27 : 15, fine = !diving ? 0 : limit === 6 ? 7 : 4
    lens.getWorldDirection(ahead)
    const seen = (x, z, r) => {
      const dx = x - cam.x, dz = z - cam.z, d = hypot(dx, dz)
      if (d > reach + r) return -1
      // Whatever is behind the lens stays out of the list.
      return d < 4 + r || (dx * ahead.x + dz * ahead.z) > (abs(ahead.y) > .6 ? -.2 : .42) * d * hypot(ahead.x, ahead.z) - r ? d : -1
    }
    const diver = p.swim === 2
    if (reach) {
      for (const o of grown) {
        const d = seen(o.x, o.z, 2)
        if (d < 0 || o.small && d > 19) continue
        if (o.kind === 'eel') {
          // They slip into the sand when somebody comes, and look out again one by one.
          const shy = diver && hypot(p.x - o.x, p.z - o.z) < 2.9
          o.hide += ((shy ? 1.12 : 0) - o.hide) * (1 - Math.exp(-dt * (shy ? 7 : .5 + o.s)))
          o.matrix.elements[13] = o.y - o.hide * o.s
          if (o.hide > 1.04) continue
        }
        (d < fine ? o.near : o.far).put(o.matrix, t * (o.kind === 'eel' ? 1.5 : 1.1) + o.beat, o.color)
      }
      for (const o of shoals) {
        const off = seen(o.x, o.z, o.wide + 1)
        // A small fish is lost to the eye long before a coral head is.
        if (off < 0 || off - o.wide > 14 + o.size * 45) continue
        const d = diver ? hypot(p.x - o.x, p.z - o.z) : 99, n = limit === 6 ? o.n : Math.ceil(o.n * .55)
        for (let i = 0; i < n; i++) {
          const at = swim(o, i, t, d), away = seen(at.x, at.z, .6)
          if (away < 0) continue
          let { x, z } = at
          // Nobody swims through a diver.
          if (diver) {
            const dx = x - p.x, dz = z - p.z, r = hypot(dx, dz), clear = .75 + o.size * .55
            if (r < clear && r > .01) { x = p.x + dx / r * clear; z = p.z + dz / r * clear }
          }
          helper.position.set(x, at.y, z)
          helper.rotation.set(0, at.yaw, o.upright ? 0 : -max(-.7, min(.7, at.pitch)))
          helper.scale.setScalar(o.size * (.86 + .28 * pick(i, o.seed)))
          helper.updateMatrix();
          (away < fine ? o.near : o.far).put(helper.matrix, t * o.stroke + i * 1.7 + o.seed)
        }
      }
    }
    for (const o of crowds.values()) o.done()
    glow.opacity = .17 * (1 - dark * .85) * (1 - .4 * min(1, max(0, -cam.y - 4) / 6))
    rays.forEach((o, i) => {
      const a = i * 2.4, r = 5 + 13 * pick(i, 61), x = p.x + r * sin(a) + .6 * sin(t * .21 + i), z = p.z + r * cos(a)
      o.visible = diving && i < limit * 2 + 2 && depthAt(x, z) > 3.6
      if (!o.visible) return
      o.position.set(x, -5.25, z)
      o.rotation.set(0, Math.atan2(cam.x - o.position.x, cam.z - o.position.z), .3 + .05 * sin(t * .4 + i))
    })
    // After dark the small things that drift have a light of their own.
    plankton.material.opacity = .42 + .5 * dark
    plankton.material.size = .02 + .022 * dark
    plankton.visible = diving
    plankton.position.set(p.x, cam.y + .22 * cos(t * .32), p.z)
    plankton.geometry.setDrawRange(0, limit * 20)
    spray.visible = !diving && p.z > 18
    if (spray.visible) {
      const pos = spray.geometry.attributes.position
      for (let i = 0; i < limit * 16; i++) {
        const wake = p.gear === 2 && i < limit * 5
        const x = wake ? p.x + .74 + .46 * cos(i) : 32 + ((1 + i % 3) * 17 - (t * 3.4) % 17)
        const z = wake ? p.z + .57 * sin(i * 16) : 28 + (i * 1.72) % 19
        pos.setXYZ(i, x, -.56 + abs(sin(i + t * 6)) * .26, z)
      }
      pos.needsUpdate = true
      spray.geometry.setDrawRange(0, limit * 16)
    }
    bubbles.visible = diving
    if (!diving) return changed
    const n = limit * 11
    for (let i = 0; i < n; i++) {
      const a = (t * .81 + i * 3.67) % 4.25
      positions.setXYZ(i, p.x + .45 + sin(i * 22) * .29 + .14 * sin(a * 3), min(-.68, cam.y - .1 + a), p.z + .27 * cos(i * 11))
    }
    positions.needsUpdate = true
    bubbles.geometry.setDrawRange(0, n)
    return changed
  }
}
