import { observationWheel } from './wheel.js'
import { T, Kit, half, TAU, canvas, flat, label } from './art.js'
import { brass, iron, bench, lamp } from './props.js'
import { promenade, garland, railing } from './seaside.js'
import { wharf, footHeight } from './town.js'
import { sail, seats } from './cruise.js'

const white = '#fff3d9', hullBlue = '#164564', rope = '#d4ae7c', red = '#e3472d'
const water = -0.56
const lampGlass = '!#ffe6a6'

function ring(k, x, y, z, radius, yaw, paint) {
  const torus = new T.TorusGeometry(radius, radius * .28, 6, 16)
  k.add(torus, paint, x, y, z, 1, 1, 1, 0, yaw)
  torus.dispose()
}

function lifebuoy(k, x, y, z, yaw) {
  k.group(x, y, z, yaw, () => {
    ring(k, 0, 0, 0, .31, 0, red)
    for (const s of [-1, 1]) {
      k.box(.31 * s, 0, 0, .18, .148, .17, white)
      k.box(0, .31 * s, 0, .148, .18, .17, white)
    }
  })
}

function launch(scene, glass, hull) {
  const boat = new T.Group(), k = new Kit(boat)
  boat.name = '汐風丸'
  boat.position.set(44.32, water, 11)
  boat.rotation.order = 'YXZ'
  boat.scale.setScalar(1.2)
  scene.add(boat)
  const teal = '#17898d'
  k.model(hull)
  // The wheelhouse sits aft of the open passenger deck.
  k.box(0, 1.21, -2.46, 1.74, .73, 1.36, white)
  k.box(0, 1.86, -2.46, 1.69, .63, 1.33, glass)
  k.box(0, 2.2, -2.46, 2, .13, 1.63, white)
  k.box(0, 2.31, -2.46, 2.09, .11, 1.71, teal)
  k.cyl(0, 2.85, -2.56, .049, 1.21, iron, 8)
  k.cyl(0, 3.5, -2.56, .112, .22, lampGlass, 8)
  k.box(0, 3.13, -2.89, .038, .34, .66, red)
  k.box(0, 3.13, -2.97, .044, .34, .095, white)
  for (const s of [-1, 1]) {
    for (const i of [-1, 0, 1]) {
      k.box(s * .846, 1.84, -2.46 + .65 * i, .08, .64, .067, white)
      k.box(.82 * i, 1.84, -2.46 + s * .66, .068, .64, .074, white)
    }
    k.cyl(s * .86, 2.47, -2, .076, .17, s < 0 ? '!#ff4026' : '!#2af4ac', 8)
    lifebuoy(k, s * .91, 1.27, -2.44, s * half)
    k.plane(s * 1.28, .585, 0, 1.2, .31, label(boat.name, hullBlue, white), s * half)
    for (const at of [-1.49, 1.34]) ring(k, s * 1.26, .5, at, .2, half, '#253343')
    const rail = [[s * 1.19,1.29,-1.75],[s * 1.2,1.29,.9],[s * 1,1.4,2.07],[s * .12,1.69,3.58]]
    for (const [i, p] of rail.entries()) {
      k.cyl(p[0], p[1] - .22, p[2], .025, .46, white, 6)
      if (i) k.beam(rail[i - 1], p, .055, brass)
    }
  }
  for (const [x,z] of seats) {
    k.box(x, 1.04, z, .75, .33, .57, white)
    k.box(x, 1.25, z, .82, .106, .61, teal)
    k.box(x, 1.43, z - .34, .79, .56, .09, teal)
    k.box(x, 1.71, z - .34, .81, .06, .11, white)
  }
  k.light(0, 0, -2.46, 7.5, 3.2, 0xffbf75, .58)
  k.finish()
  for (const mesh of boat.children) mesh.castShadow = false
  return { ship: boat, light: strength => k.outdoorLights(strength) }
}

function yacht(scene, glass, sails, hull) {
  const group = new T.Group(), k = new Kit(group)
  group.name = '朝凪丸'
  group.position.set(34.52, water, 21.7)
  group.scale.setScalar(.86)
  group.rotation.order = 'YXZ'
  scene.add(group)
  k.model(hull)
  k.model(sails)
  k.box(0,1.08,-.38,1.66,.46,2.66,white)
  k.box(0,1.39,-.38,1.53,.26,2.38,glass)
  k.box(0,1.55,-.38,1.73,.095,2.55,white)
  k.cyl(0,3.76,.38,.043,5.9,white,8)
  k.cyl(0,6.77,.38,.088,.13,lampGlass)
  k.beam([0,2.05,.39],[0,2.26,-2.94],.067,white)
  k.beam([0,6.6,.38],[0,1.12,3.45],.025,rope)
  k.box(0,6.46,.02,.03,.25,.72,red)
  for(const s of [-1,1]) {
    k.beam([0,6.6,.38],[s,.95,-2.62],.025,rope)
    k.box(s*.77,1.39,-.46,.04,.28,.11,white)
    k.plane(s*1.271,.52,0,1.26,.32,label(group.name,hullBlue,white),s*half)
    for(const z of [-1.66,1.24]) ring(k,s*1.237,.49,z,.178,half,hullBlue)
  }
  k.finish()
  for (const mesh of group.children) mesh.castShadow = false
  return group
}

function landing(k, g) {
  const y = wharf.level
  const x = 26.68
  for (const s of [-1, 1]) {
    const z = wharf.z + s * 2.05
    k.cyl(x, y + 1.99, z, .12, 3.98, hullBlue, 8)
    for (const h of [.14, 3.28, 3.85]) k.cyl(x, y + h, z, .145, .15, brass, 8)
    g.round(x, z, .14, 4, y)
    k.ball(x,y+3.06,wharf.z+s*1.78,.124,.16,.124,lampGlass)
  }
  k.group(x, y, wharf.z, -half, () => {
    garland(k,-1.99,.17,1.99,.17,3.64)
    k.box(0, 3.58, 0, 4.56, .18, .18, hullBlue)
    k.box(0, 3.81, 0, 3.54, 1, .21, brass)
    for (const s of [-1, 1]) {
      k.plane(0, 3.81, s * .113, 3.44, .89, label('ギコシーサイド', white, hullBlue, 108), s > 0 ? 0 : Math.PI)
    }
    k.box(0, 4.34, 0, 3.82, .112, .49, hullBlue)
  })
  g.overhead(x, wharf.z, .49, 4.58, 1.16, y + 3.28)
}

function dockMark(k, x, y, z) {
  const map = canvas(384, 384, c => {
    c.translate(192, 192)
    c.strokeStyle = c.fillStyle = '#ffecbf'
    c.lineCap = 'round'
    for (const [radius, center, width] of [[176, 0, 6], [159, 0, 3], [23, -97, 14]]) {
      c.lineWidth = width
      c.beginPath()
      c.arc(0, center, radius, 0, TAU)
      c.stroke()
    }
    c.lineWidth = 16
    c.beginPath()
    c.moveTo(0, -74)
    c.lineTo(0, 116)
    c.moveTo(-62, -40)
    c.lineTo(62, -40)
    for (const s of [-1, 1]) {
      c.moveTo(0, 115)
      c.quadraticCurveTo(s * 86, 82, s * 98, 27)
    }
    c.stroke()
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(s * 104, -6)
      c.lineTo(s * 119, 46)
      c.lineTo(s * 67, 28)
      c.fill()
    }
  })
  k.plane(x, y + .008, z, 2.64, 2.64, flat(white, { map, transparent: true, opacity: .72, depthWrite: false }), -half, -half)
}

export function harborFront(k,g,scene,models) {
  const {joint,end,z,throat,span,level,turn,tip} = wharf
  const north=z-span,south=z+span
  landing(k,g)
  railing(k,25,z+throat,joint,z+throat,3)
  g.block(25.5,z+throat,1.1,.13,1.12,level)
  railing(k,joint,z+throat,joint,south,2)
  railing(k,joint,south,turn,south,4)
  railing(k,turn,south,turn,tip,7,true)
  railing(k,end,south,end,tip,7)
  railing(k,end,north,end,9.6,3,true)
  railing(k,end,12.45,end,south,3,true)

  railing(k,turn,tip,end,tip,4)
  lamp(k,g,30.46,level,14.82,.42)
  lifebuoy(k,30.61,level+1.21,14.82,half)
  for(const at of [3.47,17.35]) lamp(k,g,41.55,level,at,.49)
  for(const x of [turn+.4,end-.4]) lamp(k,g,x,level,tip-.4,.42)
  garland(k,41.55,17.35,41.6,27.6,3.55)
  garland(k,36.4,27.6,41.6,27.6)
  k.group(end-.15,level,8.35,-half,()=>{
    for (const a of [-.84,.84]) k.box(a,.92,0,.08,1.84,.1,hullBlue)
    k.box(0,1.42,0,2.22,1.32,.1,brass)
    k.plane(0,1.73,.06,2.14,.595,label('灯台行き',white,hullBlue,98))
    k.plane(0,1.285,.06,2.14,.286,label('乗船から14秒後に出航',hullBlue,white,76))
    k.plane(0,.96,.06,2.14,.286,label('片道56秒・島で36秒停泊',hullBlue,white,76))
  })
  g.block(end-.15,8.35,.13,2.22,2.08,level)
  for (const at of [6.4,17.35,27.6]) k.light(42.6,water,at,5.3,2.3,0xffc275,.4)
  // Keep the original seat order before adding promenade seats.
  for(const at of [20,25]) bench(k,g,turn+.7,level,at,half)
  bench(k,g,41.34,level,5.73,-half)
  bench(k,g,34.93,level,15.15,Math.PI)
  const windows=flat(0x879b9c)
  const wheel=observationWheel(k,scene,g)
  const floors=promenade(k,g,scene,models,windows)
  dockMark(k,36.46,level,z)
  for(const [x,at] of [[41.8,7.78],[41.8,14.22],[36.15,18.95],[36.15,24.45]]) {
    k.cyl(x,level+.16,at,.149,.32,iron,8)
    k.cyl(x,level+.36,at,.211,.092,brass,8)
    g.round(x,at,.16,.42,level)
  }
  const clearWindow=new T.Color(0x87a6ac), litWindow=new T.Color(0xffce8b)
  const dayGlass = new T.Color('#1e4359'), litGlass = new T.Color('#ffc26a')
  const glass = flat(dayGlass)
  const { ship, light } = launch(scene, glass, models.hull)
  const boats = [ship,yacht(scene,glass,models.sails,models.hull)]
  g.overhead(34.52,21.7,1.8,2.06,5.92,water)
  const foam = new T.Group(), spray = new Kit(foam)
  for (const s of [-1,1]) {
    for (let i = 0; i < 10; i++) {
      const x = s * (1.21 + i * .184)
      spray.ball(x, 0, -3.76 - .55 * i, .28 - i * .017, .038, .4, '#d1f3f9')
    }
  }
  spray.finish()
  scene.add(foam)
  // Each line is fixed to the quay at one end. The other follows the hull.
  const ends = new Float32Array(4 * 6)
  const lines = new T.BufferGeometry()
  const vertices = new T.BufferAttribute(ends, 3).setUsage(T.DynamicDrawUsage)
  lines.setAttribute('position', vertices)
  const ropes = new T.LineSegments(lines, new T.LineBasicMaterial({ color: rope }))
  ropes.frustumCulled = false
  scene.add(ropes)
  const cleat = new T.Vector3()
  function tick(t, camera, lamps, now = t * 1000, departure = 0, riding) {
    wheel(now,riding)
    const { x, z: at, yaw, speed } = sail(departure, now)
    ship.position.set(x, water, at)
    ship.rotation.y = yaw
    foam.visible = speed > .05
    if (foam.visible) {
      foam.position.set(x, water + .018, at)
      foam.rotation.y = yaw
      foam.scale.z = .68 + speed * .32 + .048 * Math.sin(t * 4)
    }
    const tied = x === 44.32 && at === 11 && speed === 0
    lines.setDrawRange(tied ? 0 : 4, tied ? 8 : 4)
    const strength = T.MathUtils.smoothstep(lamps, .4, .9)
    glass.color.lerpColors(dayGlass, litGlass, strength)
    windows.color.lerpColors(clearWindow,litWindow,strength)
    light(strength)
    const near = Math.hypot(camera.x - 39, camera.z - 10) < 55
    ropes.visible = near

    for (const [i, boat] of boats.entries()) {
      const phase = 1.46 * (i ? t : now / 1000) + 2.7 * i
      boat.position.y = water + .048 * Math.sin(phase)
      boat.rotation.z = .027 * Math.sin(phase + .6)
      boat.rotation.x = .012 * Math.cos(phase * .74)
      boat.updateMatrix()
      if (!near || (!i && !tied)) continue
      for (const s of [-1, 1]) {
        const first = i * 4 + s + 1
        const anchor = i ? [36.15, 21.7 + 2.75 * s] : [41.8, z + 3.22 * s]
        vertices.setXYZ(first, anchor[0], level + .26, anchor[1])
        cleat.set((i ? 1 : -1) * 1.12, .89, 2.04 * s).applyMatrix4(boat.matrix)
        vertices.setXYZ(first + 1, cleat.x, cleat.y, cleat.z)
      }
    }
    vertices.needsUpdate = true
  }
  const point = new T.Vector3()
  function place(p, index) {
    const [x,z] = seats[index]
    point.set(x, 1.3, z).applyMatrix4(ship.matrix)
    p.x = point.x
    p.z = point.z
    p.dir = ship.rotation.y
    p.action = 'sit'
    if (!p.seat?.slot.deck) p.seat = { slot: { deck: true, center: {} }, progress: 1, weight: 1 }
    Object.assign(p.seat, { x: p.x, z: p.z, y: point.y - footHeight(p.x, p.z) })
    Object.assign(p.seat.slot.center, { x: p.x, z: p.z })
    p.seat.slot.dir = p.dir
  }
  return { floors, tick, place }
}
