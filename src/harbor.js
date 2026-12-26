import { observationWheel } from './wheel.js'
import { T, Kit, half, TAU, canvas, flat, label } from './art.js'
import { brass, iron, bench, lamp } from './props.js'
import { promenade, garland, railing } from './seaside.js'
import { wharf, footHeight } from './town.js'
import { inlet } from './quarter.js'
import { keen } from './night-light.js'
import { sail, seats, timetable } from './cruise.js'
import { boatLights, sailCloth } from './boat-lights.js'
import { bridgeLights } from './bridge-lights.js'
import { keel } from './keel.js'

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

function glazing(model,glass) {
  return model.map(p=>p.color==='!#305a71'?{...p,color:glass}:p)
}

function launch(scene, glass, hull, signs) {
  const boat = new T.Group(), k = new Kit(boat)
  boat.name = '汐風丸'
  boat.position.set(44.32, water, 11)
  boat.rotation.order = 'YXZ'
  boat.scale.setScalar(1.2)
  scene.add(boat)
  k.model(glazing(hull,glass))
  k.model(keel(hull, '#12344a'))
  for (const s of [-1,1]) {
    k.ball(s*1.05,1.86,-2.28,.073,.073,.073,'!#ffe494')
    k.glow(s*1.05,1.86,-2.28,1.72)
    lifebuoy(k,s*1.04,1.12,-2.38,half*s)
    k.plane(s*1.215,1.153,1.472,1.46,.372,label(boat.name,white,hullBlue,110),s*(half-.15))
  }
  k.plane(0,1.124,-1.251,1.53,.387,label(boat.name,white,hullBlue,110))
  k.plane(0,1.124,-3.232,1.53,.387,label(boat.name,white,hullBlue,110),Math.PI)
  signs.push(...k.signs)
  k.light(0, 0, -2.46, 7.5, 3.2, 0xffbf75, .58)
  k.finish()
  for (const mesh of boat.children) mesh.castShadow = false
  return { ship: boat, light: strength => k.outdoorLights(strength) }
}

function yacht(scene, glass, sails) {
  const group = new T.Group(), k = new Kit(group)
  group.name = '朝凪丸'
  group.position.set(34.52, water, 21.7)
  group.scale.setScalar(.86)
  group.rotation.order = 'YXZ'
  scene.add(group)
  k.model(sailCloth(glazing(sails,glass)))
  k.model(keel(sails, '#1d5c66'))
  for(const s of [-1,1])for(let i=0;i<8;i++)
    k.ball(s*(1.21-.053*Math.abs(i-3)),.008,(i-3)*.71,.084,.025,.39,'#a1dcdb')
  for(let s of [-1,1])k.ball(s*.85,1.19,1.34,.084,.084,.084,'!#ffdc89')
  for(const s of [-1,1]) k.plane(s*1.29,.52,0,1.26,.32,label(group.name,hullBlue,white),s*half)
  k.finish()
  for (const mesh of group.children) mesh.castShadow = false
  return group
}

// The quay end is fixed. The inboard end rises with the port gunwale.
function gangway(scene,ship) {
  const root=new T.Group(), ramp=new T.Group(), k=new Kit(ramp)
  scene.add(root)
  root.add(ramp)
  root.name='乗船タラップ'
  k.box(1,-.056,0,2,.11,1.12,'#af8156')
  for(let i=0;i<10;i++) k.box(.1+.2*i,.008,0,.042,.024,1.04,'#ead0a2')
  for(const s of [-1,1]) {
    k.box(1,0,s*.56,2,.16,.061,white)
    for(const x of [.03,1,1.97]) k.box(x,.375,s*.56,.045,.75,.045,hullBlue)
    k.box(1,.76,s*.56,2,.06,.06,brass)
  }
  k.finish()
  const end=new T.Vector3()
  return (port,island)=>{
    root.visible=port||island
    if(!root.visible) return
    root.position.set(port?41.06:55,wharf.level+.04,port?11:-14.56)
    root.rotation.y=port?0:-half
    end.set(-1.19,.9,0).applyMatrix4(ship.matrix).sub(root.position)
    ramp.rotation.z=Math.atan2(end.y,Math.hypot(end.x,end.z))
    ramp.scale.x=end.length()/2
  }
}

function landing(k, g) {
  const y = wharf.level
  // West of the alley between the warehouses, so its posts leave that way open.
  const x = 24.75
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
  railing(k,joint,south,inlet.x0,south,2)
  railing(k,inlet.x1,south,turn,south,1)
  railing(k,turn,south,turn,tip,7,true)
  railing(k,end,south,end,tip,7)
  railing(k,end,north,end,9.6,3,true)
  railing(k,end,12.45,end,south,3,true)

  railing(k,turn,tip,end,tip,4)
  lamp(k,g,31.62,level,15.74,.42)
  lifebuoy(k,31.77,level+1.21,15.74,half)
  for(const at of [6.98,17.35]) lamp(k,g,41.55,level,at,.49)
  for(const x of [turn+.4,end-.4]) lamp(k,g,x,level,tip-.4,.42)
  garland(k,41.55,17.35,41.6,27.6,3.55)
  garland(k,36.4,27.6,41.6,27.6)
  k.group(end-.15,level,8.35,-half,()=>{
    for (const a of [-.84,.84]) k.box(a,.92,0,.08,1.84,.08,hullBlue)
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
  bench(k,g,35.75,level,14.35,half)
  const windows=flat(0x879b9c)
  const wheel=observationWheel(k,scene,g)
  const floors=promenade(k,g,scene,models,windows)
  dockMark(k,39.1,level,z)
  for(const [x,at] of [[41.8,7.78],[41.8,14.22],[36.15,18.95],[36.15,24.45]]) {
    k.cyl(x,level+.16,at,.149,.32,iron,8)
    k.cyl(x,level+.36,at,.211,.092,brass,8)
    g.round(x,at,.16,.42,level)
  }
  const clearWindow=new T.Color(0x87a6ac), litWindow=new T.Color(0xffce8b)
  const dayGlass = new T.Color('#1e4359'), litGlass = new T.Color('#ffc26a')
  const glass = keen(flat(dayGlass), .9)
  const { ship, light } = launch(scene,glass,models.hull,k.signs)
  const bridge=gangway(scene,ship)
  const moored=yacht(scene,glass,models.sails)
  const boats=[ship,moored]
  // Shared hull/rig geometry beyond the island and the excursion route.
  for(const [x,z,yaw,size] of [[67,48,1.03,.67],[79,-27,-1.27,.83],[85,10,.76,.61]]) {
    const boat=moored.clone()
    boat.name='沖のヨット'
    boat.position.set(x,water,z)
    boat.rotation.y=yaw
    boat.scale.setScalar(size)
    scene.add(boat)
    boats.push(boat)
  }
  const berths=boats.map(b=>({x:b.position.x,z:b.position.z,yaw:b.rotation.y}))
  const passage=moored.clone()
  passage.scale.setScalar(.63)
  scene.add(passage)
  const colours=bridgeLights(scene)
  const festoon=boatLights(scene,[...boats.slice(1),passage])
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
  function tick(t, camera, lamps, now = t * 1000, departure = 0) {
    wheel(now,lamps)
    const { x, z: at, yaw, speed } = sail(departure, now)
    ship.position.set(x, water, at)
    ship.rotation.y = yaw
    foam.visible = speed > .05
    if (foam.visible) {
      foam.position.set(x, water + .018, at)
      foam.rotation.y = yaw
      foam.scale.z = .68 + speed * .32 + .048 * Math.sin(t * 4)
    }
    const {phase:stop}=timetable(departure,now)
    const tied=stop==='port'||stop==='boarding'
    lines.setDrawRange(tied ? 0 : 4, tied ? 8 : 4)
    const strength = T.MathUtils.smoothstep(lamps, .4, .9)
    glass.color.lerpColors(dayGlass, litGlass, strength)
    windows.color.lerpColors(clearWindow,litWindow,strength)
    light(strength)
    festoon(t,strength,camera)
    colours(t,strength)
    const near = Math.hypot(camera.x - 39, camera.z - 10) < 55
    ropes.visible = near

    const sec=now/1000
    passage.position.set(99+.97*Math.sin(sec*.087),water+.083*Math.sin(sec),sec%180-90)
    passage.rotation.y=.06*Math.sin(sec*.14)
    for (const [i, boat] of boats.entries()) {
      if(i){
        const anchor=berths[i], a=.083*sec+i*2
        boat.position.x=anchor.x+(i===1?.107:1.49)*Math.sin(a)
        boat.position.z=anchor.z+(i===1?.17:1.95)*Math.cos(a*.74)
        boat.rotation.y=anchor.yaw+(i===1?.045:.32)*Math.sin(a*.71)
      }
      const phase = 1.46 * sec + 2.7 * i
      boat.position.y = water + .048 * Math.sin(phase)
      boat.rotation.z = .027 * Math.sin(phase + .6)
      boat.rotation.x = .012 * Math.cos(phase * .74)
      boat.updateMatrix()
      if (i>1 || !near || (!i && !tied)) continue
      for (const s of [-1, 1]) {
        const first = i * 4 + s + 1
        const anchor = i ? [36.15, 21.7 + 2.75 * s] : [41.8, z + 3.22 * s]
        vertices.setXYZ(first, anchor[0], level + .26, anchor[1])
        cleat.set((i ? 1 : -1) * 1.12, .89, 2.04 * s).applyMatrix4(boat.matrix)
        vertices.setXYZ(first + 1, cleat.x, cleat.y, cleat.z)
      }
    }
    bridge(tied,stop==='island')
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
  return { floors, tick, place, windows }
}
