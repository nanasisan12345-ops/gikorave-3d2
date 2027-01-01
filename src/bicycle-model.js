// The bicycle as it is seen: the parts from Blender (tools/blender/bicycle.py) that turn, one simple shape for
// far away, the racks and their boards. Out of doors the metal mirrors the sky, not the lamps of the game hall.
import { T, canvas, label, lampTex } from './art.js'
import { richGeometry, richMaterial, richUnion } from './rich.js'
import { townLit } from './night-light.js'
import { S, colors, isLong, parked, parts, second, pitch, racks, rackBlocks } from './bicycle-plan.js'
import { height } from './town.js'
import { pedalAt } from './bicycle-rider.js'

let sky
export const outdoors = () => {
  if (sky) return sky
  sky = canvas(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    for (const [y, s] of [[0, '#5f9ddd'], [.3, '#a9cdee'], [.47, '#f3f1ea'], [.5, '#cfc4bb'], [.56, '#7d7472'], [1, '#5a5355']]) g.addColorStop(y, s)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    // Roofs along the horizon and one bright cloud give the chrome something to show.
    c.fillStyle = '#6d6470'
    for (let i = 0; i < 16; i++) c.fillRect(i * 32, h * .5 - 6 - i * 7 % 17, 26, 8 + i * 7 % 17)
    const s = c.createRadialGradient(150, 62, 4, 150, 62, 62)
    s.addColorStop(0, '#ffffff')
    s.addColorStop(1, '#ffffff00')
    c.fillStyle = s
    c.fillRect(80, 0, 150, 130)
  }, true)
  sky.mapping = T.EquirectangularReflectionMapping
  return sky
}
let paint
const metal = () => paint ??= townLit(richMaterial({ fog: true, envMap: outdoors(), envMapIntensity: .8 }))

// The surface called paint is pure magenta in the model; every colour of bicycle has its own copy of the
// colours and shares all the rest.
const painted = new Map()
function inColor(name, color) {
  const key = name + color
  if (painted.has(key)) return painted.get(key)
  const from = richGeometry(name), geo = new T.BufferGeometry(), source = from.attributes.color, list = source.array.slice(), rgb = new T.Color(colors[color].paint).toArray(), full = source.normalized ? 65535 : 1
  for (let i = 0; i < list.length; i += 3) if (list[i] === full && !list[i + 1] && list[i + 2] === full) for (let j = 0; j < 3; j++) list[i + j] = rgb[j] * full
  for (const n of ['position', 'normal', 'finish']) if (from.attributes[n]) geo.setAttribute(n, from.attributes[n])
  geo.setAttribute('color', new T.BufferAttribute(list, 3, source.normalized))
  geo.setIndex(from.index)
  painted.set(key, geo)
  return geo
}

const axis = new T.Vector3(...parts.axis)
// One bicycle somebody rides. The root stands on the ground below the saddle.
// `left`: nobody is on it, and it leans on its stand.
export function bicycle(color, left) {
  const root = new T.Group(), near = new T.Group(), steer = new T.Group(), m = metal(), long = isLong(color), rear = long ? second.rear : parts.rear
  root.rotation.order = 'YXZ'
  const add = (parent, geo, at = [0, 0, 0]) => { const mesh = new T.Mesh(geo, m); mesh.position.set(...at); parent.add(mesh); return mesh }
  const minus = (a, b) => a.map((n, i) => n - b[i])
  add(near, inColor(long ? 'tandem-frame' : 'bike-frame', color))
  steer.position.set(...parts.head)
  add(steer, inColor('bike-steer', color), parts.head.map(n => -n))
  const wheels = [add(near, richGeometry('bike-wheel'), rear), add(steer, richGeometry('bike-wheel'), minus(parts.front, parts.head))]
  // The two cranks of a tandem hang on one chain and always turn together.
  const cranks = (long ? [['tandem-front', parts.crank], ['tandem-back', second.crank]] : [['bike-crank', parts.crank]]).map(([name, at]) => {
    const mesh = add(near, richGeometry(name), at), pedals = [1, -1].map(s => ({ s, mesh: add(near, richGeometry('bike-pedal')) }))
    pedals[1].mesh.rotation.y = Math.PI
    return { at, mesh, pedals }
  })
  // Folded up behind the wheel while riding.
  add(near, richGeometry('bike-stand'), rear).rotation.x = left ? 0 : 1.33
  near.add(steer)
  const far = add(root, inColor(long ? 'tandem-low' : 'bike-low', color))
  far.visible = false
  // After dark the lamp throws a soft patch on the road.
  const beam = new T.Mesh(new T.PlaneGeometry(1.5, 3.1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: lampTex, color: 0xffe2ad, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }))
  beam.position.set(0, .05, 2.35)
  root.add(near, beam)
  root.traverse(o => { o.name ||= 'bicycle' })
  return {
    root, color, steer,
    place(state) {
      root.position.set(state.x, state.y, state.z)
      root.rotation.set(-state.climb, state.dir, -state.lean)
      steer.quaternion.setFromAxisAngle(axis, state.steer)
      for (const w of wheels) w.rotation.x = state.wheel
      for (const { at, mesh, pedals } of cranks) {
        mesh.rotation.x = state.crank
        for (const o of pedals) o.mesh.position.set(0, ...pedalAt(state.crank, o.s, at).slice(1))
      }
      root.updateMatrixWorld(true)
    },
    show(state, distant, night) {
      near.visible = !distant
      far.visible = distant
      beam.material.opacity = .34 * night * Math.min(1, .55 + state.speed / 6)
      beam.visible = night > .05 && !distant
      beam.rotation.y = state.steer * .7
    },
    dispose() { root.removeFromParent(); beam.geometry.dispose(); beam.material.dispose() },
  }
}
// The night tells every lamp of a bicycle at once.
export const dusk = { night: 0 }

// The bicycles on their stands, turned a little each in their own way, as one piece.
const stands = [.11, -.13, 0, .09, -.10]
function row(low) {
  const at = (x, y, z, turn = 0) => new T.Matrix4().makeRotationX(turn).setPosition(x, y, z), list = []
  parked.forEach((c, i) => {
    if (!c) return
    const root = new T.Matrix4().makeTranslation((i - 2) * pitch, 0, -parts.front[2]), put = (geo, m) => list.push([geo, root.clone().multiply(m)]), long = isLong(c), rear = long ? second.rear : parts.rear
    if (low) put(inColorName(long ? 'tandem-low' : 'bike-low', c), at(0, 0, 0))
    else {
      const p = new T.Vector3(...parts.head), turn = new T.Matrix4().makeTranslation(p).multiply(new T.Matrix4().makeRotationAxis(axis, stands[i])).multiply(new T.Matrix4().makeTranslation(p.negate()))
      put(inColorName(long ? 'tandem-frame' : 'bike-frame', c), at(0, 0, 0))
      put(inColorName('bike-steer', c), turn)
      put('bike-wheel', at(...rear, i))
      put('bike-wheel', turn.clone().multiply(at(...parts.front, i * 2)))
      for (const [name, on] of long ? [['tandem-front', parts.crank], ['tandem-back', second.crank]] : [['bike-crank', parts.crank]]) {
        put(name, at(...on, .5 + i))
        for (const s of [1, -1]) put('bike-pedal', new T.Matrix4().makeRotationY(s > 0 ? 0 : Math.PI).setPosition(0, ...pedalAt(.5 + i, s, on).slice(1)))
      }
    }
    put('bike-stand', at(...rear))
  })
  return richUnion('bike-row' + low, list)
}
// richUnion knows shapes by their names.
const named = new Map()
function inColorName(name, c) {
  const key = name + '-' + c
  if (named.has(key)) return key
  const from = inColor(name, c).attributes.color, list = new Float32Array(from.count * 3), v = new T.Vector3(), geo = richUnion(key, [[name, new T.Matrix4()]])
  for (let i = 0; i < from.count; i++) v.fromBufferAttribute(from, i).toArray(list, i * 3)
  geo.setAttribute('color', new T.BufferAttribute(list, 3))
  named.set(key, geo)
  return key
}

export function bikeRacks(k, world, outside) {
  const list = racks.map(r => {
    const y = height(r.x, r.z), group = new T.Group(), full = new T.Mesh(undefined, metal()), low = new T.Mesh(undefined, metal()), frame = new T.Mesh(richGeometry('bike-rack'), metal())
    // In the model the bicycles look along +z, away from the open side.
    group.position.set(r.x, y, r.z)
    group.rotation.y = r.yaw + Math.PI
    group.add(frame, full, low)
    frame.castShadow = low.castShadow = true
    full.visible = false
    outside.add(group)
    k.group(r.x, y, r.z, r.yaw, () => {
      const px = -(1.5 + .3 * S)
      k.plane(px, 1.585 * S, .0735 * S, .43 * S, .2 * S, label('駐輪場', '#1d3f6b', '#f7f2e4'))
      k.plane(px, 1.4 * S, .0735 * S, .43 * S, .086 * S, label('どこで降りてもOK', '#4d5a68', '#f7f2e4'))
      k.glow(px, 2.3 * S, .28 * S, .9, 0xffd9a0, .5)
      k.light(px + .9, .03, .75, 4.4, 3.2, 0xffd2a0, .5)
      for (let i = 0; i < parked.length; i++) if (parked[i]) k.shade((i - 2) * pitch, .004, .31 * S + (isLong(parked[i]) ? .82 : .3), .62, isLong(parked[i]) ? 2.9 : 1.85)
    })
    const icon = new T.Mesh(richGeometry('bike-icon'), metal())
    icon.position.set(1.5 + .3 * S, 1.87 * S, -.0705 * S)
    icon.rotation.y = Math.PI
    icon.scale.setScalar(1.08 * S)
    group.add(icon)
    for (const b of rackBlocks(r)) world.block(b.x, b.z, b.w, b.d, b.h, y)
    return { r, group, full, low, frame, icon }
  })
  return {
    // Only the rack one stands at shows every spoke; the ones far away are left out.
    tick(eye, night) {
      dusk.night = night
      metal().userData.glow.value = .35 + .65 * night
      for (const o of list) {
        const d = Math.hypot(eye.x - o.r.x, eye.z - o.r.z), fine = d < (o.full.visible ? 9.5 : 8.5)
        o.group.visible = d < 62
        if (!o.group.visible) continue
        if (fine && !o.full.geometry.index) o.full.geometry = row(false)
        if (!fine && !o.low.geometry.index) o.low.geometry = row(true)
        o.full.visible = fine
        o.low.visible = !fine
        o.icon.visible = d < 24
        // The shade below each bicycle is painted; the cast one is only seen from close by.
        o.frame.castShadow = o.low.castShadow = d < 20
      }
    },
  }
}
