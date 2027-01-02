import { loadModel, originModels, waterfrontModels } from '../tools/model.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Ground, places, destinations, destinationOf, harbor, wharf, roomAt, footHeight, height, isUnder, roomOf } from '../src/town.js'
import { venues } from '../src/live-rooms.js'
import { landing, seats, crossing, duration, sail } from '../src/cruise.js'
import { npcs, actor, stride, tickNPC } from '../src/actors.js'
import { pickSeat, seatRoute } from '../src/seat-click.js'
import { createOrbit } from '../src/camera.js'
import { nearbySeat, seatAt, sitDown, stepSeat } from '../src/seating.js'
import { createLife, visitPoint, resumePatrol } from '../src/ai/life.js'
import { profiles, visits } from '../src/ai/neighbors.js'
import { streetCats, outings } from '../src/outings.js'
import { nameDistance, ranges } from '../src/visibility.js'
import { reply, introduction } from '../src/dialogue.js'
globalThis.Path2D = class {}
globalThis.document = {
  createElement: () => ({
    setAttribute() {},
    getContext: () =>
      new Proxy(
        {
          createLinearGradient: () => ({ addColorStop() {} }),
          createRadialGradient: () => ({ addColorStop() {} }),
          measureText: t => ({ width: [...String(t)].length * 10 }),
          createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
        },
        { get: (o, k) => o[k] ?? (() => {}) },
      ),
  }),
}
const { T, Kit } = await import('../src/art.js')
const { rainGrip, holdUmbrella, rainModel, attachUmbrella } = await import('../src/umbrella.js')
test('the umbrella follows the drawn wrist through turns, mirrored steps and sitting', () => {
  const model = rainModel()
  const other = rainModel()
  assert.equal(model.geometry,other.geometry)
  assert.notEqual(model.material,other.material)
  const figure = new T.Group()
  figure.add(model)
  for (const [side,back,flip] of [[false,false,1],[true,false,1],[true,false,-1],[false,true,1]]) {
    const grip = rainGrip(side,back)
    const pose = Array(16).fill(0)
    holdUmbrella(pose,grip,side)
    const [x,y] = pose.slice(grip.arm+4,grip.arm+6)
    assert.ok(y < pose[grip.arm+1])
    for (const size of [.88,.93,1,1.04]) for (const sitting of [0,.5,1]) {
      figure.position.set(3,1.04+sitting,-7)
      figure.scale.x=flip
      figure.rotation.set(-.21,1.14,.027,'YXZ')
      attachUmbrella(model,grip,size,sitting,.72)
      const wrist = new T.Vector3((x-96)*size*1.364/192,(112-211+(211-y-17*sitting)*size)*1.59/224,0)
      const actual = model.getWorldPosition(new T.Vector3())
      assert.ok(Math.abs(actual.distanceTo(figure.localToWorld(wrist))-.055)<1e-6)
      assert.equal(model.material.opacity,.72)
    }
  }
})
const { town } = await import('../src/plaza.js')
const { coast } = await import('../src/coast.js')
const { club, moves, pose } = await import('../src/dance.js')
const { room, category } = await import('../src/inside.js')
const g = new Ground(),
  scene = new T.Scene(),
  kit = new Kit(scene)
town(kit, g, scene)
const { boardView, table, lens, opening } = await import('../src/board-view.js')
const { wallModels } = await import('../src/notice-board.js')
wallModels(kit,g)
const board = boardView(kit, await loadModel('reversi'), await loadModel('reversi-stone'))
test('the Blender board fits between the existing seats and starts with four centred discs', () => {
  const { stones } = board
  assert.equal(stones.count,4)
  const matrix = new T.Matrix4()
  for (let i=0;i<4;i++) {
    stones.getMatrixAt(i,matrix)
    const { x, z } = new T.Vector3().setFromMatrixPosition(matrix)
    assert.ok(Math.abs(x-(i%2 ? .07 : -.07)) < .001)
    assert.ok(Math.abs(z-(i>1 ? .07 : -.07)) < .001)
    assert.equal(Math.sign(matrix.elements[5]), i===0 || i===3 ? -1 : 1)
  }
  assert.ok(!g.can(table.x,table.z))
  assert.equal(g.seats.filter(s=>s.kind==='対局席').length,2)
  board.show(Array(64).fill(1))
  assert.equal(stones.count,64)
  board.show(opening())
})
test('each captured stone lifts and flips in order before resting on its new side', () => {
  const cells = Array(64).fill(0)
  cells[10] = cells[11] = 1
  const read = i => {
    const m = new T.Matrix4()
    board.stones.getMatrixAt(i,m)
    return { face:m.elements[5], height:m.elements[13] }
  }
  board.show(cells,[11,10],.05)
  assert.ok(read(1).height>0)
  assert.ok(Math.abs(read(0).height)<1e-6)
  assert.equal(read(0).face,-1)
  board.show(cells,[11,10],.17)
  assert.ok(read(1).face>0 && read(0).face<0)
  board.show(cells,[11,10],.36)
  for (const i of [0,1]) assert.deepEqual(read(i),{face:1,height:0})
  board.show(opening())
})
test('every indoor broadcast id points to the named entrance and no other shop', async () => {
  const { rooms, streetExit } = await import('../src/room-list.js')
  for (const v of venues) {
    const own = rooms.find(r => r.id === v.id)
    // The karaoke house stands in a part of the town that is built elsewhere in these tests.
    if (own) assert.equal(own.name + (streetExit(own.i, g.doors)?.name ?? (own.i === 30 && 'カラオケボックス')), v.door + v.door)
    else if (v.door) assert.equal(g.doors[Number(v.id.slice(4))].name, v.door)
    else assert.equal(destinationOf({ room: v.id, x:harbor.x, z:harbor.z }).name, v.name)
  }
})
const viewer = await loadModel('lookout')
test('a blocked studio socket allows leaving, returning from the board and retrying', async t => {
  const { station } = await import('../src/station.js')
  const elements = {}
  const create = document.createElement
  const node = () => ({ ...create(), classList:{ toggle() {} }, replaceChildren() {}, append() {} })
  function stub(name,value) {
    const before = Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{ configurable:true,value })
    t.after(()=>before ? Object.defineProperty(globalThis,name,before) : delete globalThis[name])
  }
  stub('document',{
    createElement:node, getElementById:id=>elements[id] ??= node(),
    querySelectorAll:()=>[], addEventListener() {},
  })
  stub('window',{ addEventListener() {} })
  stub('MutationObserver',class { observe() {} })
  let attempts=0
  stub('WebSocket',class {
    constructor() { attempts++; throw new DOMException('blocked','SecurityError') }
  })
  const radio = station({},()=>{})
  for (let i=0;i<2;i++) {
    radio.visit(true)
    assert.match(elements.stationStatus.textContent,/接続できません/)
    assert.equal(elements.stationForm.hidden,true)
    radio.visit(false)
    assert.equal(elements.tuning.hidden,true)
  }
  assert.equal(attempts,2)
})
const harborModels = await waterfrontModels()
const { radio, tick: tide, place, floors: shoreFloors, windows: shopWindows } = coast(kit, g, scene, viewer, harborModels)
const { upperStreet, stalls } = await import('../src/harborland.js')
const { mall, link, inlet, bridge } = await import('../src/quarter.js')
shoreFloors.push(...upperStreet(kit, g, scene, harborModels, shopWindows))
test('radio picking follows the rotated dial and sign and leaves deck clicks alone', () => {
  const origin = new T.Vector3(13.3, 6.65, 4.8)
  const pick = (x, y, z) =>
    radio.hitDistance(new T.Ray(origin, new T.Vector3(x, y, z).sub(origin).normalize()))
  assert.ok(Number.isFinite(pick(18.1, 5.8, 0.78)))
  assert.ok(Number.isFinite(pick(18.1, 5.23, 0.8)))
  assert.equal(pick(18.23, 4.5, 3.32), Infinity)
  assert.equal(pick(18.18, 6.68, 0.56), Infinity)
})
test('lookout GLB fits the pedestal and keeps its enamel and brass finishes', () => {
  const vertices = viewer.flatMap((p) => p.mm)
  assert.ok(viewer.length >= 5 && new Set(viewer.map((p) => p.color)).size === viewer.length)
  assert.ok(vertices.length > 0 && viewer.reduce((n, p) => n + p.indices.length / 3, 0) < 3500)
  const y = vertices.filter((_, i) => i % 3 === 1)
  assert.equal(Math.min(...y), 0)
  assert.ok(Math.max(...y) > 1500 && Math.max(...y) <= 1680)
})
const speaker = await loadModel('speaker')
const lighting = club(kit, g, scene, speaker)

test('all five vending machines have a reachable approach within interaction range', () => {
  assert.equal(g.vendors.length,5)
  for (const v of g.vendors) {
    assert.ok(g.can(v.front.x,v.front.z))
    assert.equal(g.route(places[0],v.front).at(-1),v.front)
    assert.ok(Math.hypot(v.x-v.front.x,v.z-v.front.z)<2.1)
  }
})

function frontPoint({x,z,yaw}, offset, distance) {
  const c=Math.cos(yaw), s=Math.sin(yaw)
  return { x:x+offset*c+distance*s, z:z-offset*s+distance*c }
}

test('the clock tower stands squarely on the building below it', async () => {
  const { clockTower } = await import('../src/landmarks.js')
  const below = g.solids.find(b => b.w > 2 && Math.abs(b.x-clockTower.x) < b.w && Math.abs(b.z-clockTower.z) < b.d)
  assert.ok(below && Math.abs(below.x-clockTower.x) < .02 && Math.abs(below.z-clockTower.z) < .5, JSON.stringify(below))
})
test('shop doors, vending controls and double-sided signs have usable standing room', () => {
  for (const d of g.doors) {
    for (const x of [-.75,0,.75]) for (const depth of [0,.6,1.25]) {
      const p = frontPoint(d,x,depth)
      assert.ok(g.can(p.x,p.z),d.name)
      assert.equal(g.doorAt(p),d,d.name)
    }
  }
  for (const v of g.vendors) {
    const yaw=Math.atan2(v.front.x-v.x,v.front.z-v.z)
    for (const across of [-.7,0,.7]) for (const depth of [1,1.4,1.8,2.2,2.6,3]) {
      const p=frontPoint({...v,yaw},across,depth)
      assert.ok(g.can(p.x,p.z),JSON.stringify([v.x,v.z,p]))
    }
    assert.equal(g.doorAt(v.front),undefined)
  }
  assert.ok(g.signs.length>=10)
  for (const sign of g.signs) {
    const others = new Ground()
    others.sight = g.sight.filter(b => b.x!==sign.x || b.z!==sign.z)
    assert.ok([1,-1].some(side=>[-.45,0,.45].every(x=>{
      const p=frontPoint(sign,x,side*1.42)
      if (!g.can(p.x,p.z)) return false
      const eye=height(p.x,p.z)+1.37
      const edge=frontPoint(sign,x,0)
      return others.obstruct({...p,y:eye},{...edge,y:eye+.93},.03)===1
    })),JSON.stringify(sign))
  }
})

test('clear passage through the south shopping alley and angled approaches to all three doors',()=>{
  for (const z of [39.92,41.45,43.4]) {
    const a={x:-26,z},b={x:.2,z}
    for (const [from,to] of [[a,b],[b,a]]) {
      assert.deepEqual(g.route(from,to),[to])
      assert.ok(walk(g,from,to))
    }
  }
  for (const name of ['緑の店','たこ焼き','時計堂']) {
    const d=g.doors.find(d=>d.name===name)
    for (const x of [-2.02,2.02]) {
      const p=frontPoint(d,x,.93)
      assert.equal(g.doorAt(p),d)
      assert.ok(walk(g,p,d))
    }
  }
})

test('a glancing step follows the tangent of a post and slides along a wall without crossing it',()=>{
  const ground=new Ground()
  ground.round(0,8,.19,3)
  const p={x:-.42,z:8.3}
  ground.advance(p,.12,0)
  assert.ok(p.z>8.3 && p.x>-.42 && ground.can(p.x,p.z))
  ground.block(3,8,1,5)
  const q={x:2.17,z:8}
  ground.advance(q,.13,.1)
  assert.equal(q.x,2.17)
  assert.ok(q.z>8 && ground.can(q.x,q.z))
})

test('children head home, night visitors reach three gathering places and everyone returns at dawn', () => {
  const people = npcs.map(p => ({ ...p }))
  const run = outings(g,people,new Set(),new Set())
  let t = 0
  function advance(period,n) {
    for (let i=0;i<n;i++) run(.04,t+=.04,false,period)
  }
  advance('夕方',400)
  const kids = people.filter(p => p.outing?.plan === 'home')
  assert.equal(kids.length,2)
  assert.ok(kids.every(p=>p.hidden))
  advance('夜',800)
  const evening = people.filter(p=>p.outing?.plan === 'night')
  assert.equal(evening.length,3)
  assert.ok(evening.every(p=>p.outing.arrived && Math.hypot(p.x-p.outing.target.x,p.z-p.outing.target.z)<.08))
  advance('早朝',900)
  assert.ok(people.every(p => !p.outing))
  assert.ok(kids.every(p=>!p.hidden))
})

test('rain routes use real awnings off the entrance, then resume the old patrol without unmuting', () => {
  const people = npcs.map(p => ({ ...p }))
  const muted = new Set(['まめ'])
  const advance = outings(g,people,new Set(),muted)
  const saved = people.map(p => [p.x,p.z])
  for (let i=0;i<700;i++) advance(.04,i*.04,true)
  for (const p of people.filter(p => p.outing?.plan === 'eaves')) {
    assert.ok(p.outing.arrived && !p.hidden)
    assert.ok(g.doors.every(d => Math.hypot(p.x-d.x,p.z-d.z) > 1.31))
    assert.ok(g.sight.some(b => b.base > 2 && b.base < 3 && Math.abs(p.x-b.x)<b.w && Math.abs(p.z-b.z)<b.d))
  }
  assert.ok(people.find(p => p.name === 'あかり').outing.arrived)
  assert.ok(people.find(p => p.name === 'むぎ').umbrella)
  assert.ok(people.find(p => p.name === 'すず').hidden)
  for (let i=700;i<1400;i++) advance(.04,i*.04,false)
  people.forEach((p,i) => {
    assert.ok(!p.outing && !p.umbrella)
    assert.ok(Math.hypot(p.x-saved[i][0],p.z-saved[i][1]) < .07)
    if (p.name === 'まめ' || p.name === 'すず') assert.equal(p.hidden,muted.has(p.name))
  })
})

test('a friendly cat approaches a petting hand, keeps clear of others and yields on movement', () => {
  const { cats, step } = streetCats(g)
  const cat = cats[0], player = actor('guest', 0, cat.x + 1.6, cat.z)
  const bystander = actor('other', 0, cat.x + 1.05, cat.z)
  player.gesture = { id: 'pet', start: 0 }
  cat.happy = 2.2
  const gap = p => Math.hypot(p.x-cat.x,p.z-cat.z)
  step(.1,player,[player,bystander])
  assert.ok(gap(bystander) >= .85)
  for (let i=2; i<11; i++) step(.1*i,player,[player])
  assert.ok(gap(player) >= .69 && gap(player) < .78)
  player.action = 'walk'
  step(1.1,player,[player])
  assert.ok(gap(player) >= .85)
})
test('cats yield to pedestrians, follow briefly or stay by the club and sit beside a bench', () => {
  const { cats, nearby, step } = streetCats(g)
  const [friendly, shy, follower, sleeper] = cats
  const player = actor('ゲスト',0,0,13)
  const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
  assert.equal(nearby(player),friendly)
  const solids = g.solids.length
  let time = 0
  function advance(n) {
    while (n--) {
      step(time+=.1,player,[player])
      for (const c of cats) assert.ok(g.can(c.x,c.z,.24))
    }
  }
  sitDown(player,g.seats.find(s => Math.abs(s.x-3.89)<.001))
  advance(70)
  assert.ok(distance(friendly,player) > .85 && distance(friendly,player)<1.3)
  Object.assign(player,{ seat:null,action:'idle',x:shy.x,z:shy.z+1 })
  advance(12)
  assert.ok(distance(shy,player)>1.8)
  Object.assign(player,{ x:follower.x+1, z:follower.z })
  advance(3)
  player.x -= 3
  advance(32)
  assert.ok(distance(follower,player)<1.5)
  advance(120)
  assert.ok(distance(follower,follower.home)<.1)
  assert.equal(distance(sleeper,sleeper.home),0)
  assert.equal(g.solids.length,solids)
})
test('DJ stays on the console centre line, faces the floor and remains reachable behind the barrier', () => {
  const dj = { ...npcs.find(p => p.dj) }
  const desk = g.sight.find(b => b.x === -18.92 && b.base === .58)
  const guest = actor('ゲスト', 0, -14.48, -14)
  assert.equal(dj.z,desk.z)
  assert.equal(dj.z,guest.z)
  assert.ok(dj.x < desk.x-desk.w)
  assert.equal(dj.dir,Math.atan2(guest.x-dj.x,guest.z-dj.z))
  const visit = visitPoint(dj,g,npcs)
  assert.ok(visit && g.can(visit.x,visit.z) && visit.id === 'club')
  assert.equal(g.route(guest,visit).at(-1),visit)
  const crowd = [
    { x: -17.54, z: -14.84 }, { x: -16.12, z: -16.61 },
    { x: -17.41, z: -12.39 }, { x: -16.03, z: -14.88 },
  ]
  const clear = visitPoint(dj, g, crowd)
  assert.ok(clear && clear.id === 'club' && g.can(clear.x, clear.z))
  assert.ok(crowd.every(p => Math.hypot(clear.x - p.x, clear.z - p.z) >= 1.15))
  assert.ok(walk(g, guest, clear))
  for (let i=0;i<100;i++) stride(guest,.04,g,-1,0,false)
  assert.ok(guest.x > desk.x+desk.w && guest.x < -17.8)
  assert.ok(!g.can(dj.x,dj.z) && g.can(guest.x,guest.z))
  const life = createLife(dj,profiles.get(dj.name))
  guest.z -= 1.25
  for (let i=0;i<1000;i++) {
    if (i===300) dj.wait = 17
    life.tick(.04,i*.04,g,guest,npcs,'夜','晴れ')
    assert.deepEqual([dj.x,dj.z,dj.dir],[-19.71, desk.z, Math.PI / 2])
  }
  life.stop()
})

test('the wider portrait club camera keeps the DJ label within the default range only in the club', () => {
  const dj = npcs.find(p => p.dj)
  const spawn = places.find(p => p.id === 'club')
  const camera = { x:spawn.x + Math.cos(.139)*11.2, y:1.59 + Math.sin(.139)*11.2, z:spawn.z }
  const distance = Math.hypot(camera.x-dj.x,camera.y-1.1)
  assert.ok(distance > ranges.name)
  assert.ok(nameDistance(camera,dj,{room:'club'},distance) < ranges.name)
  assert.equal(nameDistance(camera,dj,{room:'plaza'},distance),distance)
  assert.equal(nameDistance(camera,{},{room:'club'},distance),distance)
})

test('club lights handle track and time changes without blocking the dance floor', () => {
  assert.ok(speaker.length >= 4 && speaker.reduce((n, p) => n + p.indices.length / 3, 0) < 3000)
  for (const beat of [0, 24.5, 64, 130.1, 256]) {
    for (const mode of [0, 1, 2]) lighting(beat, beat > 0, mode * 11, mode)
  }
  for (const z of [-17, -14, -11]) for (const x of [-17.9, -16, -14]) assert.ok(g.can(x, z))
})
function walk(g, from, to) {
  const p = actor('test', 0, from.x, from.z)
  const path = g.route(from, to)
  // From the fountain to the hotel on the point is the longest way, about 100 s on foot.
  for (let i = 0; i < 7200 && path.length; i++) {
    const dx = path[0].x - p.x,
      dz = path[0].z - p.z
    if (Math.hypot(dx, dz) <= 0.126) {
      path.shift()
      continue
    }
    stride(p, 1 / 60, g, dx, dz, false)
    if (p.action !== 'walk') break
  }
  return Math.hypot(p.x - to.x, p.z - to.z) < 0.22
}
test('the plaza ramp leaves passing room from both sides all the way to the sand', () => {
  for (const z of [-15.35, -14, -12.65]) {
    const plaza = { x: 3.8, z }, sand = { x: 19.4, z }
    for (const [from, to] of [[plaza, sand], [sand, plaza]]) {
      assert.deepEqual(g.route(from, to), [to])
      assert.ok(walk(g, from, to))
    }
  }
})

test('residents still find both sea-facing benches and leave room for a companion', () => {
  const plaza = { x: 4.2, z: -14 }
  for (const [name, side] of [['しずく', 1], ['こはく', -1]]) {
    const stop = profiles.get(name).stops.find(s => s.bench)
    const slot = seatAt(g, stop, plaza, [])
    assert.ok(slot && (slot.anchor.z + 14) * side > 3)
    assert.equal(slot.dir, Math.PI / 2)
    assert.ok(walk(g, plaza, slot))
    const visitor = { life: { seat: { slot } } }
    const { route } = seatRoute(g, slot, plaza, [visitor])
    const other = route.at(-1).sit
    assert.equal(other.anchor, slot.anchor)
    assert.notEqual(other, slot)
    assert.ok(walk(g, plaza, other))
  }
})

test('the study vending machine keeps its cabinet solid and the front accessible', () => {
  assert.equal(g.can(-4.64, 11.44), false)
  assert.equal(g.can(-3.42, 11.44), true)
  assert(walk(g, places[0], { x: -3.42, z: 11.44 }))
})
test('stage spawns and all directed pairs are reachable', () => {
  const bad = []
  for (const start of destinations) {
    assert.ok(g.can(start.x, start.z), start.name)
    assert.equal(roomAt(start.x, start.z), start.id)
    assert.equal(destinationOf({ ...start, room: start.id }), start)
    for (const dest of destinations) if (start !== dest && !walk(g, start, dest)) bad.push([start.name, dest.name])
  }
  assert.deepEqual(bad, [])
})
test('all shop entrances reachable from the guest spawn', () => {
  console.log(g.doors.length, 'doors')
  const bad = []
  for (const dest of g.doors)
    if (!g.can(dest.x, dest.z) || !walk(g, places[0], dest))
      bad.push([dest.name, dest.x, dest.z, g.can(dest.x, dest.z)])
  assert.deepEqual(bad, [])
})
test('cross street leads to the end of the pier', () => assert.ok(walk(g, places[0], { x: 39, z: 27 })))
test('GIKO SEASIDE connects to the sand, with three clear lanes and no shortcut across the water', () => {
  scene.updateMatrixWorld(true)
  const pier = { x: 39, z: 27, room: 'sea' }
  assert.equal(destinationOf(pier), harbor)
  assert.equal(harbor.id, 'sea')
  // The three lanes now cross the drawbridge between its hand rails.
  for (const z of [10.35, 11, 11.65]) {
    const sand = { x: 18, z }, berth = { x: 41, z }
    for (const [a, b] of [[sand, berth], [berth, sand]]) {
      assert.deepEqual(g.route(a, b), [b])
      assert.ok(walk(g, a, b))
    }
    for (const x of [24.3, 27, 30.1, 33, 40]) {
      assert.equal(roomAt(x, z), 'sea')
      assert.equal(footHeight(x, z), height(x, z))
      assert.equal(height(x, z) > wharf.level, x === 33)
      const ray = new T.Raycaster(new T.Vector3(x, 8, z), new T.Vector3(0, -1, 0))
      const hit = ray.intersectObjects(shoreFloors, false)[0]
      assert.ok(hit && Math.abs(hit.point.y - height(x, z)) < .02)
    }
  }
  for (const [x, z] of [[23.9, 4], [29.5, 4], [33.5, 9.2], [33.5, 14], [30, 15], [37.73, -1], [42.2, 11], [35, 17], [31, 23], [32.3, 15]]) {
    assert.equal(g.can(x, z), false)
  }
  for (const [a, b] of [[harbor, pier], [pier, harbor]]) {
    assert.ok(g.route(a, b).every(p => p.x > 28.4 && footHeight(p.x, p.z) < .24))
    assert.ok(walk(g, a, b))
  }
  assert.equal(g.seats.filter(s => s.recline).length, 12)
  assert.equal(g.seats.filter(s => destinationOf({ ...s, room: 'sea' }) === harbor).length, 13 + 11)
  for (const x of [38, 39, 40, 40.8]) {
    const a = { x, z: 11 }, b = { x, z: 27 }
    assert.deepEqual(g.route(a,b), [b])
    assert.ok(walk(g,a,b) && walk(g,b,a))
  }
  const beach = { x: 19, z: 11 }
  assert.ok(walk(g, beach, pier) && walk(g, pier, beach))
})

test('seaside promenade and the warehouse alley stay connected on both sides of the landmark', () => {
  const stops=[[19,-19],[26,-19],[27,-23.8],[33,-23.8],[34,-16],[33.02,-7.65],[34.85,-9.12],
    [33.7,-5],[34.4,-1],[33.4,3.25],[33,4.8],[36,4.8],[39.6,11],[29.2,11],[26.7,8],[26.7,-.9],[33,-1.2],[34,-16],[24.5,-18]]
  for(const [i,[x,z]] of stops.entries()){
    const [u,v]=stops.at(i-1)
    assert.ok(g.can(x,z) && walk(g,{x:u,z:v},{x,z}), 'walk to '+[x,z])
  }
  assert.equal(g.doorAt({x:34.4,z:-1,room:'sea'})?.name,undefined)
})

test('the upper street joins the quay and the lookout, with real edges and no way into the inlet', () => {
  const quay={x:34,z:-2.8}, street={x:26.1,z:-12}, terrace={x:29.6,z:-5.9}, deck={x:31.4,z:-9}, hill={x:18.5,z:3.3}
  for (const [a,b] of [[quay,street],[street,hill],[hill,deck],[deck,terrace],[terrace,quay]]) {
    assert.ok(g.route(a,b).length, JSON.stringify([a,b]))
    assert.ok(walk(g,a,b) && walk(g,b,a), JSON.stringify([a,b]))
  }
  assert.equal(height(street.x,street.z), mall.deck)
  assert.equal(roomAt(street.x,street.z), 'sea')
  // Smooth slopes for the body, separate treads for the feet.
  for (const [a,b] of [[[32,-2.8],[25,-2.8]],[[21.2,-3.8],[21.2,-.45]],[[29,11],[38,11]]]) {
    let last=height(...a)
    for (let i=1;i<=200;i++) {
      const x=a[0]+(b[0]-a[0])*i/200, z=a[1]+(b[1]-a[1])*i/200, now=height(x,z)
      assert.ok(Math.abs(now-last)<.06, [x,z,now,last].join())
      assert.ok(Math.abs(footHeight(x,z)-now)<.19, [x,z].join())
      last=now
    }
  }
  // Nobody walks off a railing, through a shopfront or into the water.
  for (const [x,z,dx,dz] of [[31,-9,1,0],[25.6,-13.2,0,-1],[29.4,-5.8,.1,1],[23.4,-2.9,0,1],[34,-9.7,-1,0],[27,-15.9,0,1],
    [21,-9.6,1,.6],[21.2,-4.6,-1,0],[21.2,-2,1,0],[31.4,13.4,1,0],[36.4,12.75,-1,0],[33.2,8.2,0,1],[33.5,11,0,1],[33.5,11,0,-1]]) {
    const p={x,z}, from=height(x,z)
    assert.ok(g.can(x,z), 'start '+[x,z])
    for (let i=0;i<60;i++) g.advance(p,dx*.05,dz*.05)
    assert.ok(Math.abs(height(p.x,p.z)-from)<.24, JSON.stringify([x,z,p]))
    assert.ok(!(p.x>inlet.x0 && p.x<inlet.x1 && p.z>inlet.z0 && Math.abs(p.z-bridge.z)>bridge.half), JSON.stringify(p))
  }
  assert.ok(link.x1<mall.x0)
  // The lookout keeps its view: nothing solid on the mall tops its handrail.
  for (const b of g.solids) if (b.x>mall.x0 && b.x<mall.x1 && b.z<mall.lane && b.z>mall.z0 && b.base>=mall.deck) assert.ok(b.h<5.45, JSON.stringify(b))
  // Room for thumbs on a phone: half widths kept clear along the way.
  for (const [r,...way] of [[.8,[31.4,-3.15],[25.5,-3.15]],[.8,[24,-3.4],[24,-4.7]],[1.1,[20.65,-.8],[20.65,-5.2]],[1.1,[20.65,-5.2],[23.5,-5.2]],[.9,[33,-.93],[27.2,-.93]],[1.1,[26.7,7],[26.7,10.6]],[1.7,[27.1,-6.2],[27.1,-11.6]],
    [1.15,[33.4,3],[33.4,-4]],[1.6,[36,6.2],[39,6.2]],[1.2,[26.7,1.6],[26.7,7]]]) {
    const [a,b]=way
    for (let i=0;i<=40;i++) assert.ok(g.can(a[0]+(b[0]-a[0])*i/40,a[1]+(b[1]-a[1])*i/40,r), 'clearance '+[r,a,b,i])
  }
  // The whole width of the stair is raised, right up to its western rail.
  for (const x of [link.x0+.4,20,link.x1-.4]) {
    assert.ok(Math.abs(height(x,link.z1+.02)-mall.deck)<.03 && Math.abs(height(x,link.end-.12)-4.5)<.09, String(x))
    assert.equal(height(x,link.z0+.5), mall.deck)
  }
  for (const stall of stalls) assert.ok(g.can(stall.x,stall.z) && walk(g,harbor,stall), stall.name)
  // A wall or a whole storey between body and door hides its button.
  assert.equal(g.doorAt({x:26.7,z:-8,room:'sea'}), undefined)
  assert.equal(g.doorAt({x:26.6,z:4.5,room:'sea'})?.name, '港の雑貨店')
  assert.equal(g.doorAt({x:32.4,z:4.5,room:'sea'})?.name, '波音カフェ')
})

test('both moored boats rock within their berths without adding walkable surfaces', () => {
  const count = scene.children.length
  const boats = ['汐風丸', '朝凪丸'].map(name => scene.getObjectByName(name))
  const start = boats.map(b => b.position.clone())
  const moved = [false, false]
  let drift=false
  for (let i = 0; i < 24; i++) {
    tide(i / 3, harbor, i / 24)
    for (const [j, b] of boats.entries()) {
      const { x, y, z } = b.position
      if(j===0){
        assert.equal(x,start[j].x)
        assert.equal(z,start[j].z)
      }else{
        assert.ok(Math.abs(x-34.52)<=.108 && Math.abs(z-21.7)<=.171)
        assert.ok(Math.abs(b.rotation.y)<=.046)
        if(Math.hypot(x-start[j].x,z-start[j].z)>.04)drift=true
      }
      assert.ok(Math.abs(y - start[j].y) < .05 && Math.abs(b.rotation.z) < .03)
      assert.equal(g.can(x, z), false)
      if (Math.abs(y - start[j].y) > .03) moved[j] = true
    }
  }
  assert.deepEqual(moved, [true, true])
  assert.equal(drift,true)
  assert.equal(scene.children.length, count)
})
test('gangway follows the two berths and offshore yachts stay beyond the ferry route', () => {
  const ramp=scene.getObjectByName('乗船タラップ')
  const fleet=scene.children.filter(b=>b.name==='沖のヨット')
  assert.equal(fleet.length,3)
  const dep=100000
  for(let t=0;t<=148000;t+=500){
    tide(t/1000,harbor,.9,dep+t,dep)
    const {x,z}=sail(dep,dep+t)
    for(const b of fleet) {
      assert.ok(Math.hypot(x-b.position.x,z-b.position.z)>8)
      assert.ok(Math.hypot(55-b.position.x,-26.4-b.position.z)>12)
    }
  }
  for(const [t,visible,x] of [[-1,true,41.06],[10000,false],[56000,true,55],[92000,false],[148000,true,41.06]]) {
    tide(1,harbor,1,dep+t,dep)
    assert.equal(ramp.visible,visible)
    if(visible) assert.equal(ramp.position.x,x)
  }
})

test('every passenger can walk to the keeper, lighthouse, cottage and far coast, never over water', () => {
  const keeper = npcs.find(p => p.name === '灯台守')
  assert.equal(keeper.room, 'island')
  assert.match(reply({ ...keeper }, '船で帰るには？', {}, 0), /ギコシーサイド/)
  const stops = [keeper, { x: 55, z: -26.2 }, { x: 50.86, z: -26.5 }, { x: 54.5, z: -32 }]
  for (const i of seats.keys()) {
    const pier = landing(i, true), quay = landing(i, false)
    assert.equal(roomAt(pier.x, pier.z), 'island')
    assert.equal(roomAt(quay.x, quay.z), 'sea')
    assert.ok(walk(g, harbor, quay))
    for (const p of stops) {
      assert.ok(walk(g, pier, p) && walk(g, p, pier), JSON.stringify([pier,p]))
    }
    assert.deepEqual(g.route(quay, pier), [])
    assert.deepEqual(g.route(pier, quay), [])
  }
  for (const [x,z] of [[55,-13],[52,-16],[58,-18],[55,-34],[63,-26]]) assert.equal(g.can(x,z), false)
})
test('all four seats follow the ship matrix across the complete route and remain over water', () => {
  const dep = 1000000, ship = scene.getObjectByName('汐風丸')
  const riders = seats.map(() => actor('test', 0, 0, 0))
  for (let t = -1000; t <= duration; t += 500) {
    const { x, z } = sail(dep, dep + t)
    tide(0, { x: -30, z: 0 }, 0, dep + t, dep)
    assert.ok(!g.can(x,z) && x === ship.position.x && z === ship.position.z)
    for (const [i, p] of riders.entries()) {
      place(p,i)
      const point = new T.Vector3(seats[i][0], 1.3, seats[i][1]).applyMatrix4(ship.matrix)
      assert.equal(p.action, 'sit')
      assert.equal(p.dir, ship.rotation.y)
      assert.ok(Math.hypot(p.x-point.x,p.z-point.z,p.seat.y+height(p.x,p.z)-point.y) < .00001)
      assert.equal(g.can(p.x,p.z),false)
      if (t === crossing) assert.ok(p.z < -10)
      for (const q of riders.slice(0,i)) assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1.3)
    }
  }
})
test('indoor entrances and counters', () => {
  const types = new Set(g.doors.map((d) => category(d.name)))
  assert.equal(types.size, 6)
  assert.ok(types.has('studio'))
  for (const style of types) {
    const { ground } = room(scene, style)
    assert.ok(walk(ground, { x: 0, z: -86.45 }, { x: 0, z: -90 }), style)
  }
})
test('every resident has a voice and valid spawn', () => {
  const bad = []
  for (const npc of npcs) {
    assert.ok(introduction(npc))
    if (!npc.dj && !g.can(npc.x, npc.z)) bad.push(npc.name)
    const p = { ...npc },
      a = reply(p, 'こんにちは', { name: 'test' }, 1)
    assert.notEqual(a, reply(p, 'こんにちは', { name: 'test' }, 2))
  }
  assert.deepEqual(bad, [])
})
test('eight dance patterns', () => {
  assert.equal(moves.length, 8)
  assert.equal(
    new Set(moves.map((_, i) => JSON.stringify(Array.from({ length: 8 }, (_, n) => pose(i, n / 4))))).size,
    8,
  )
})
test('opening a conversation does not bury a question or repeat the greeting', () => {
  const p = { name: '文', met: true }
  assert.match(reply(p, 'こんにちは、名前は？', { name: 'test' }, 0), /記録係/)
  const a = { name: 'つき' }
  assert.match(reply(a, '聞きたいことある？', {}, 1), /船/)
  assert.match(reply(a, 'うん', {}, 3), /ほんと/)
})

test('residents move safely, take breaks, find seats and remain visitable over five minutes', () => {
  let seed = 5
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const folks = npcs.filter((n) => !n.hidden).map((n) => ({ ...n, wait: 0 }))
  const lives = folks.map((n) => createLife(n, profiles.get(n.name), { random }))
  const player = actor('test', 0, 0, 13)
  const motions = folks.map(() => new Set())
  const goals = folks.map(() => new Set())
  const seated = new Set()
  for (let i = 0; i < 7500; i++) {
    for (const [k, n] of folks.entries()) {
      const { x, z } = n
      lives[k].tick(0.04, i * 0.04, g, player, folks, ['昼', '夕方', '夜'][Math.floor(i / 2500)])
      assert.ok(n.dj || g.can(n.x, n.z, .32, isUnder(n)), n.name)
      assert.equal(n.room, roomOf(n))
      assert.ok(Math.hypot(n.x - x, n.z - z) < 0.09, n.name)
      motions[k].add(n.action)
      goals[k].add(n.life.goal)
      if (n.action === 'sit') {
        assert.ok(n.life.seat.y > 0)
        assert.ok(g.seats.some((b) => Math.hypot(b.x - n.x, b.z - n.z) < 0.2))
        seated.add(n.name)
      }
      if (i % 100 === 0) {
        const spot = visitPoint(n, g, folks)
        assert.ok(spot && g.can(spot.x, spot.z, .32, spot.under) && roomOf(spot) === n.room, n.name)
      }
    }
  }
  assert.ok(seated.size >= 8)
  for (const [k, n] of folks.entries()) {
    assert.ok(goals[k].size >= 2, n.name)
    if (!n.dj) assert.ok(motions[k].has('walk'), n.name)
    if (n.room === 'club') assert.ok(motions[k].has('dance'), n.name)
    lives[k].stop()
    assert.equal(n.life, undefined)
    if (n.room === 'club') assert.equal(n.action, 'dance')
    else
      for (let t = 0; t < 70; t += 0.04) {
        if (!resumePatrol(n, 0.04, 301 + t, g)) break
        assert.ok(g.can(n.x, n.z, .32, isUnder(n)))
      }
  }
})

test('each indoor role has a distinct visiting friend who can reach the counter and walk away', () => {
  for (const [style, name] of [
    ['office', '巡'],
    ['office', '文'],
    ['bar', 'マスター'],
    ['cafe', 'マスター'],
    ['shop', 'ほたる'],
    ['vinyl', 'ほたる'],
    ['studio', 'ひびき'],
  ]) {
    const { ground } = room(scene, style)
    const visit = visits[name]
    const staff = actor(name, 0, 0.69, -93.29, { clerk: true })
    const guest = actor(visit[0], 1, -1, -87.2, { visitor: true, visit })
    const people = [staff, guest]
    assert.ok(profiles.get(name).friends.includes(guest.name))
    const player = actor('test', 0, 0, -86.45)
    const lives = people.map((p) => createLife(p, profiles.get(p.name), { random: () => 0.48 }))
    let arrived = false,
      departed = false
    for (let i = 0; i < 1250; i++) {
      for (const life of lives) life.tick(0.04, i * 0.04, ground, player, people, '昼')
      assert.ok(ground.can(guest.x, guest.z))
      if (guest.z < -90.3) arrived = true
      if (arrived && guest.z > -89.85) departed = true
      if (i % 250 === 0) for (const p of people) assert.ok(visitPoint(p, ground, people), p.name)
    }
    assert.ok(arrived && departed, style)
    for (const life of lives) life.stop()
  }
})

test('every place to sit is reachable, faces its furniture and has a safe exit', () => {
  function check(terrain, start, count) {
    assert.equal(terrain.seats.length, count)
    for (const slot of terrain.seats) {
      const label = slot.kind + ' ' + slot.x + ' ' + slot.z
      const { x, z } = slot
      assert.ok(terrain.can(x, z) && walk(terrain, start, slot), label)
      assert.equal(terrain.can(slot.center.x, slot.center.z), false, label)
      assert.equal(terrain.seats.filter((s) => s.anchor === slot.anchor).length, slot.capacity)
      assert.ok(!terrain.doors.some((d) => Math.hypot(d.x - slot.center.x, d.z - slot.center.z) < 0.9))
      const p = actor('guest', 0, x, z)
      assert.equal(nearbySeat(terrain, p, []).slot, slot, label)
      sitDown(p, slot)
      stepSeat(p, 0.12)
      assert.ok(p.seat.progress > 0 && p.seat.progress < 1)
      stepSeat(p, slot.recline ? 0.45 : 0.3)
      assert.equal(p.dir, slot.dir)
      assert.ok(Math.abs(p.seat.y + 0.07 - slot.height) < 0.001)
      assert.ok(Math.hypot(p.seat.x - slot.center.x, p.seat.z - slot.center.z) < 0.001)
      if (slot.kind === '対局席') assert.ok((table.z - z) * Math.cos(p.dir) > 0)
      if (slot.kind === '丸椅子') assert.ok(Math.cos(p.dir) < -0.99)
      if (['椅子', 'ソファ'].includes(slot.kind)) assert.ok((-87.67 - z) * Math.cos(p.dir) > 0)
      p.action = 'dance'
      stepSeat(p, slot.recline ? 0.4 : 0.25)
      assert.equal(p.seat, null)
      assert.ok(terrain.can(p.x, p.z))
      assert.ok(walk(terrain, p, start), label + ' exit')
    }
  }
  check(g, places[0], 86)
  for (const style of ['cafe', 'bar', 'office', 'shop', 'vinyl']) {
    check(room(scene, style).ground, { x: 0, z: -86.45 }, ['cafe', 'bar'].includes(style) ? 13 : 4)
  }
})

test('sharing a bench uses separate slots and never steals an occupied seat', () => {
  const [a, b] = g.seats.filter((s) => s.kind === 'ベンチ' && s.center.x === 4.66)
  const one = actor('A', 0, a.x, a.z),
    two = actor('B', 0, b.x, b.z),
    three = actor('C', 0, a.anchor.x, a.anchor.z)
  sitDown(one, a)
  stepSeat(one, 0.35)
  const slot = nearbySeat(g, three, [one]).slot
  assert.equal(slot, b)
  sitDown(two, slot)
  stepSeat(two, 0.35)
  assert.ok(Math.hypot(one.seat.x - two.seat.x, one.seat.z - two.seat.z) > 1)
  assert.deepEqual(nearbySeat(g, three, [one, two]), { slot: null, full: true })
  one.hidden = true
  assert.equal(nearbySeat(g, three, [one, two]).slot, a)
})

test('visitors can sit at a booth without blocking the doorway, talk and return to the counter', () => {
  const indoor = room(scene, 'cafe').ground
  const p = actor('ほたる', 1, -1, -87.2, { visitor: true, visit: visits.マスター })
  const life = createLife(p, profiles.get(p.name), { random: () => 0.12 })
  const player = actor('test', 0, 0, -86.45)
  let seated = false,
    stood = false
  for (let i = 0; i < 1400; i++) {
    life.tick(0.04, i * 0.04, indoor, player, [p], '昼')
    if (p.life.seat?.weight === 1 && !seated) {
      assert.equal(p.life.seat.slot.kind, 'ソファ')
      assert.equal(p.dir, p.life.seat.slot.dir)
      assert.ok(Math.hypot(player.x - p.x, player.z - p.z) > 1.5)
      const before = p.life.seat
      p.wait = i * 0.04 + 1
      life.tick(0.04, i * 0.04 + 0.04, indoor, player, [p], '昼')
      assert.deepEqual(p.life.seat, before)
      seated = true
    }
    if (seated && p.action === 'walk' && p.z < -90) stood = true
  }
  assert.ok(seated && stood)
})

test('feet follow the tread tops, both ramps, the stage and pier', () => {
  for (let i = 0; i < 24; i++) assert.equal(footHeight(5 + 0.375 * (i + 0.5), 3.25), 0.1875 * (i + 1))
  for (const z of [-14, 23]) assert.equal(footHeight(12, z), -0.3)
  assert.equal(footHeight(16, 3), 4.5)
  assert.equal(footHeight(41, 23), wharf.level)
  assert.equal(footHeight(-17, -14), 0.118)
})

test('normal patrol endpoints and the walks between them stay clear of scenery', () => {
  for (const p of npcs.filter((n) => Number.isFinite(n.tx))) {
    for (let i = 0; i <= 100; i++) {
      const x = p.x + ((p.tx - p.x) * i) / 100,
        z = p.z + ((p.tz - p.z) * i) / 100
      assert.ok(g.can(x, z), p.name + ' ' + x + ' ' + z)
    }
  }
})

test('a blocked patrol turns back promptly and the fountain excludes the entire stone rim', () => {
  const player = actor('guest', 0, 0, 13)
  const p = actor('test', 0, 0, -10, { homeX: 0, homeZ: -9, tx: 0, tz: -14, wait: 0 })
  tickNPC(p, 0.04, 1, g, player)
  assert.equal(p.tz, -9)
  tickNPC(p, 0.04, 3, g, player)
  assert.ok(p.z > -10)
  for (let i = 0; i < 64; i++) {
    const angle = i * Math.PI / 32
    assert.equal(g.can(2.95 * Math.sin(angle), -14 + 2.95 * Math.cos(angle)), false)
  }
  const pots = g.solids.filter((b) => Math.abs(b.radius - 0.33 * 0.86) < 0.001)
  assert.ok(pots.length >= 20)
  for (const pot of pots) assert.equal(g.can(pot.x, pot.z), false)
})

test('the camera stays clear on both sides of every doorway and under nearby trees', () => {
  const doors = g.doors.map((d) => ({ x: d.x, z: d.z }))
  const points = [...doors, ...destinations, { x: -4.21, z: -22.4 }, { x: 7.4, z: -6.7 }]
  for (const { x, z } of points) {
    const orbit = createOrbit()
    const center = new T.Vector3(x, height(x, z) + 1.1, z)
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12
      const eye = center.clone().add(new T.Vector3(8 * Math.sin(a), i % 2 ? 2 : 5, 8 * Math.cos(a)))
      orbit(g, center, eye, 1 / 30)
      const label = JSON.stringify({ x, z, i, eye })
      assert.ok(eye.distanceTo(center) > 2.3, label)
      assert.equal(g.obstruct(center, eye, 0.1, true), 1, label)
    }
  }
})

test('a tap on a stool, couch, bench or beach chair picks its own approach and checks occupancy', () => {
  const bar = room(scene, 'bar').ground
  const start = actor('guest', 0, 0, -86.45)
  const bench = g.seats.find((s) => s.kind === 'ベンチ' && s.center.x === 4.66)
  const lounge = g.seats.find((s) => s.recline)
  for (const [ground, player, slot] of [
    ...bar.seats.map((s) => [bar, start, s]),
    [g, places[0], bench],
    [g, { x: lounge.x, z: lounge.z }, lounge],
  ]) {
    const { center: { x, z }, dir } = slot
    const goal = new T.Vector3(x, height(x, z) + slot.height, z)
    const eye = goal.clone().add(new T.Vector3(Math.sin(dir) * 0.3, 0.85, Math.cos(dir) * 0.3))
    const ray = new T.Ray(eye, goal.clone().sub(eye).normalize())
    assert.equal(pickSeat(ground, ray)?.slot, slot)
    const { route } = seatRoute(ground, slot, player, [])
    assert.equal(route.at(-1).sit, slot)
    assert.ok(route.every((p) => ground.can(p.x, p.z)))
    if (slot.kind === '丸椅子') assert.ok(route.every((p) => p.z > slot.center.z))
    const full = ground.seats.filter((s) => s.anchor === slot.anchor).map((s) => ({ seat: { slot: s } }))
    assert.match(seatRoute(ground, slot, player, full).error, /使用中/)
  }
  assert.match(seatRoute(g, bench, places[6], []).error, /遠い/)
  assert.equal(bar.can(4.6, -93.5), false)
})

test('all twelve loungers can be used from the foot or the outer edge and return to the approach', () => {
  const chairs = g.seats.filter((s) => s.recline)
  assert.equal(chairs.length, 12)
  for (const slot of chairs) {
    for (const entry of [slot, slot.flank]) {
      const id = JSON.stringify({ center: slot.center, entry: [entry.x, entry.z] })
      assert.ok(g.can(entry.x, entry.z) && walk(g, places[4], entry), id)
      const player = actor('guest', 0, entry.x, entry.z)
      assert.equal(nearbySeat(g, player, []).slot, slot, id)
      sitDown(player, slot)
      stepSeat(player, 0.2)
      assert.ok(player.seat.weight > 0 && player.seat.weight < 1)
      stepSeat(player, 0.35)
      assert.equal(player.seat.weight, 1)
      assert.equal(player.dir, slot.dir)
      assert.notEqual(nearbySeat(g, actor('other', 0, entry.x, entry.z), [player]).slot, slot, id)
      player.action = 'idle'
      stepSeat(player, 0.4)
      assert.equal(player.seat, null)
      assert.equal(player.x, entry.x)
      assert.equal(player.z, entry.z)
    }
  }
})
// Raised staff need something solid of exactly that height under their feet.
const footing=({ground,host})=>ground.platformHeight
  ? ground.solids.some(b=>Math.abs(b.x-host.x)<b.w && Math.abs(b.z-host.z)<b.d && Math.abs(b.h-ground.platformHeight)<.001)
  : ground.can(host.x,host.z)
test('the harbour arrival starts on the quay with the camera in front of the entrance sign', () => {
  const sign = g.camera.find((b) => Math.abs(b.x - 24.75) < .01 && Math.abs(b.z - harbor.z) < .3 && b.d > 2)
  assert.ok(sign)
  assert.ok(g.can(harbor.x, harbor.z))
  assert.ok(harbor.x + harbor.zoom * Math.sin(harbor.yaw) > sign.x + sign.w + .05)
  assert.ok(Math.abs(footHeight(harbor.x, harbor.z) - wharf.level) < .05)
})
test('arcade warp is within reach of the station and the studio has listening seats', () => {
  const point = places.find((p) => p.id === 'arcade')
  const door = g.doors.find((d) => d.name === 'ラヂヲ局')
  assert.ok(Math.hypot(point.x - door.x, point.z - door.z) < 2.08)
  const studio = room(scene, category(door.name))
  assert.ok(studio.screen)
  assert.ok(studio.ground.seats.length >= 4)
  assert.ok(footing(studio))
})
test('the studio listener follows the current track, even with AI disabled', () => {
  const npc = { name: 'ひびき', room: 'inside' }
  const guest = { name: 'ゲスト' }
  assert.ok(introduction(npc))
  assert.match(reply(npc, '今の曲の名前は？', guest, 0, '十七時の水平線'), /十七時の水平線/)
  assert.match(reply(npc, 'この曲名は？', guest, 2, 'ソーダ色の休日'), /ソーダ色の休日/)
  assert.match(reply(npc, '今の曲なに？', guest, 4, null), /止まって/)
})
test('record picking uses the visible side, row and column in the studio', async () => {
  const { pickSleeve } = await import('../src/sleeves.js')
  const { records } = await import('../src/catalog.js')
  const origin = new T.Vector3(0, 3, -80)
  const pick = (x, y) =>
    pickSleeve(new T.Ray(origin, new T.Vector3(x, y, -94.79).sub(origin).normalize()))
  assert.equal(pick(-5.2, 2.9), records[0])
  assert.equal(pick(2.7, 2.9), records[Math.ceil(Math.min(30, records.length) / 2)])
  assert.equal(pick(-5.2, 1.4), records[records.length <= 12 ? 3 : records.length <= 20 ? 5 : 10])
  assert.equal(pick(0, 2.9), undefined)
  assert.equal(pick(-5.2, 0.5), undefined)
})
test('38 distinct shop signs and playable interiors keep the service aisle clear',async()=>{
  const {shops,plaque,shopKey}=await import('../src/shop-signs.js')
  const {merchant}=await import('../src/merchant.js')
  assert.equal(Object.keys(shops).length,38+stalls.length)
  assert.equal(plaque('Neon Club'),undefined)
  for (const name of Object.keys(shops)) {
    assert.ok(plaque(name).map,name)
    assert.ok(g.doors.some(d=>shopKey(d.name)===name)||name==='レモンソーダ'||stalls.some(s=>s.name===name),name)
    if(stalls.some(s=>s.name===name))continue
    if(name==='ラヂヲ局')continue
    const shop=merchant(scene,name),ground=shop.ground
    assert.ok(walk(ground,{x:0,z:-86.45},{x:0,z:-90}),name)
    assert.ok(footing(shop),name)
    const staff=actor('ほたる',0,shop.host.x,shop.host.z,{clerk:true})
    assert.ok(visitPoint(staff,ground,[staff]),name+' talk')
    for(const s of ground.seats){
      assert.ok(ground.can(s.x,s.z),name)
      assert.ok(walk(ground,{x:0,z:-86.45},s),name+' '+s.x+' '+s.z)
    }
    for(const child of shop.group.children){
      if (!child.isMesh) continue
      child.geometry.computeBoundingBox()
      const {max,min}=child.geometry.boundingBox
      // Only the dome of 天文堂 rises over the flat ceilings.
      assert.ok([min.x,min.z,max.x,max.z].every(Number.isFinite)&&max.y<(name==='天文堂'?9.4:7),name+' '+max.y)
    }
    shop.dispose()
  }
})
test('all rooms and subway: routed seating, exits, stable indoor IDs and surface gate',async()=>{
  const {rooms:all,subway,boundsFor,cinemaFirst}=await import('../src/room-list.js'),rooms=all.slice(0,cinemaFirst) // the film rooms: cinema.test.js
  const {memoryRoom,metroGate}=await import('../src/memory-rooms.js')
  const {daisLevel}=await import('../src/station-steps.js')
  const {crews,shopStaff}=await import('../src/shop-staff.js'),keepers=shopStaff(new Ground())
  const gate=new Ground()
  metroGate(new Kit(new T.Group()),gate)
  assert.ok(gate.can(subway.x,subway.z)&&g.can(subway.x,subway.z))
  assert.equal(rooms.length,35)
  for(const plan of rooms){
    const r=memoryRoom(scene,plan),floor=r.ground
    assert.equal(boundsFor(plan.id),plan)
    assert.equal(floor.seats.length,plan.count,plan.name)
    // Shopkeepers stand on free floor, off the seats, and leave every way open.
    for(const s of crews[plan.i]??[]){
      // The round counter of the lower bar is closed on every side, with Ren in the middle.
      assert.ok(plan.i===14||floor.can(s.x,s.z-90,.2),s.name)
      assert.ok(floor.seats.every(a=>Math.hypot(a.x-s.x,a.z+90-s.z)>.6),s.name)
    }
    keepers.enter(plan.i,floor,r.group)
    assert.ok(floor.can(r.start.x,r.start.z))
    for(const a of [...r.links,...floor.seats]){
      // The ridge of the thatched roof is reached by its ladder only.
      const from=daisLevel(floor.dais,a.x,a.z)>2?r.links.find(l=>l.to).to:r.start,end=floor.route(from,a).at(-1)??from
      assert.ok(floor.can(a.x,a.z)&&Math.hypot(end.x-a.x,end.z-a.z)<.37,[plan.name,a.label??'seat',a.x,a.z,end.x,end.z].join(' '))
      assert.equal(roomAt(a.x,a.z),'inside')
      assert.equal(height(a.x,a.z),0)
    }
    r.dispose()
    assert.equal(r.group.parent,null)
  }
})

test('nothing hangs between the overhead camera and the reversi board',()=>{
  const root=new T.Group(),layout=new Ground(),models=new Kit(root);town(models,layout,root);models.finish?.();root.updateMatrixWorld(true)
  const over=[],p=new T.Vector3()
  root.traverse(o=>{
    const at=o.geometry?.attributes.position;if(!o.isMesh||!at||o.isInstancedMesh)return
    const index=o.geometry.index,n=index?index.count:at.count
    for(let i=0;i<n;i+=3){
      const box=new T.Box3();for(let j=0;j<3;j++)box.expandByPoint(p.fromBufferAttribute(at,index?index.getX(i+j):i+j).applyMatrix4(o.matrixWorld))
      // The board with a chair at each end, as framed on screen.
      if(box.min.x<table.x+.9&&box.max.x>table.x-.9&&box.min.z<table.z+1.3&&box.max.z>table.z-1.3&&box.max.y>1.4)over.push([box.min.y,box.max.y])
    }
  })
  // The strings are still up in the street, wholly above what the game sees.
  assert(over.some(([,top])=>top<lens.y),'street lights over the table')
  assert.deepEqual(over.filter(([low])=>low<lens.ceiling+.2),[])
  assert(lens.ceiling>table.top+1.5&&lens.ceiling<lens.y)
})

test('the silo is climbed by its winding stair to a fenced roof with a second piano',async()=>{
  const {shrineQuarter}=await import('../src/shrine.js'),{placeName}=await import('../src/shrine-plan.js')
  const {silo,roof,around,turbine,roofPiano}=await import('../src/silo-plan.js'),{mill}=await import('../src/town.js'),{pianoNear,exitPoint}=await import('../src/attractions.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root);shrineQuarter(models,layout,root)
  const mid=(silo.r+silo.out)/2,foot=around(silo.from-8,mid),climb=[]
  for(let a=silo.from-8;a<=silo.end-15;a+=3)climb.push(around(a,mid))
  climb.push(around(silo.end-15,silo.r-.8))
  // One lap with room for two abreast, rising evenly all the way.
  assert(walk(layout,mill,foot))
  for(const [i,p] of climb.entries()){assert(layout.can(p.x,p.z,.6),'climb '+i);if(i)assert(walk(layout,climb[i-1],p),'step '+i),assert(walk(layout,p,climb[i-1]),'down '+i)}
  assert(Math.abs(height(climb.at(-1).x,climb.at(-1).z)-roof)<1e-9)
  for(let a=silo.from;a<silo.to-1;a+=.5){const p=around(a,mid),n=around(a+.5,mid),up=height(n.x,n.z)-height(p.x,p.z);assert(up>=0&&up<.05);assert(Math.abs(footHeight(p.x,p.z)-height(p.x,p.z))<=silo.rise/silo.treads+1e-9)}
  // Tapping the roof from the bridge gives a way up, and back down.
  const top={x:silo.x+1.2,z:silo.z+2.6},far={x:-53,z:-62.2}
  for(const [a,b] of [[far,top],[top,far]]){const way=layout.route(a,b);assert(way.length>3);let p=a;for(const n of way){assert(walk(layout,p,n));p=n}assert(Math.hypot(p.x-b.x,p.z-b.z)<.4)}
  // Nobody falls: push outwards from the roof and from the stair at every angle.
  for(let a=0;a<360;a+=3)for(const d of [3.9,mid]){
    const p={...around(a+silo.from,d)};if(!layout.can(p.x,p.z))continue
    const out=around(a+silo.from,1),dx=(out.x-silo.x)*.08,dz=(out.z-silo.z)*.08;let before=height(p.x,p.z)
    for(let i=0;i<70;i++){layout.advance(p,dx,dz);const now=height(p.x,p.z);assert(Math.abs(now-before)<.23,'fall '+a+' '+d);before=now}
  }
  // Railings and wall keep both sides apart, and the bottom step is open.
  for(let a=silo.from+3;a<silo.open[0]-4;a+=4)for(const d of [silo.r,silo.out]){const p=around(a,d);assert(!layout.can(p.x,p.z,.1))}
  const seats=layout.seats.slice(-4);assert(seats.every(s=>s.kind==='屋上の長椅子'&&layout.can(s.x,s.z)&&walk(layout,top,s)&&height(s.x,s.z)===roof))
  const by={x:roofPiano.x-.7,z:roofPiano.z,room:'jinja'};assert.equal(pianoNear(by),'silo');assert.equal(pianoNear({...by,room:'sea'}),undefined);assert(walk(layout,top,by))
  const off=exitPoint({kind:'silo'});assert(layout.can(off.x,off.z)&&walk(layout,off,top))
  assert(!layout.can(turbine.x,turbine.z)&&walk(layout,mill,{x:turbine.x+1.6,z:turbine.z}))
  assert.equal(placeName(silo.x,silo.z),'サイロ');assert.equal(destinationOf({...mill,room:'jinja'}),mill)
  for(let a=0;a<360;a+=5){const p=around(a,silo.out+.4);assert(p.x>-80&&roomAt(p.x,p.z)==='jinja')}
})

test('both underground shop fronts are solid and their doors are reached from either side',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const room=memoryRoom(new T.Scene(),rooms[28]),floor=room.ground
  for(const [index,side,z] of [[9,-1,-90.21],[10,1,-88.92]]){
    const link=room.links.find(l=>l.index===index)
    assert.ok(Math.abs(link.x-side*4.58)<1e-9 && Math.abs(link.z-z)<1e-9)
    assert(!floor.can(side*5.6,z) && floor.can(side*5.2,z))
    for(const dz of [-3.4,3])assert(walk(floor,{x:side*4.2,z:z+dz},link),index+' '+dz)
  }
  // Paper lantern, casks and the cask table.
  for(const [x,z] of [[-4.98,-91.93],[-5.24,-88.15],[5.14,-90.97]])assert(!floor.can(x,z),x+','+z)
  room.dispose()
})

test('subway flights meet on the landing and each individual tread can be targeted',async()=>{
  const {stepY,stairTarget,upper,lower,landing,length,metroGate}=await import('../src/metro.js')
  const {rooms}=await import('../src/room-list.js')
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const gate=new Ground(),room=memoryRoom(new T.Scene(),rooms[28])
  metroGate(new Kit(new T.Group()),gate)
  for(const [o,ground,first,last] of [[upper,gate,-1,landing+.4],[lower,room.ground,landing-.4,length+1]]){
    const point=d=>({x:o.x,z:o.z-d})
    for(const [a,b] of [[first,last],[last,first]])assert.deepEqual(ground.route(point(a),point(b)),[point(b)])
    const steps=new Set()
    for(let i=0;i<9;i++){
      const p=point((i+.5)*.38+(o===upper?0:5.22))
      const ray=new T.Ray(new T.Vector3(p.x,8,p.z),new T.Vector3(0,-1,0))
      const to=stairTarget(ray,o)
      assert.ok(Math.abs(p.z-to.z)<1e-5 && ground.can(to.x,to.z))
      assert.ok(!ground.can(p.x+1.22,p.z))
      const y=stepY(o,p.x,p.z)
      assert.equal(y,stepY(o,p.x,Math.round(p.z*100)/100))
      steps.add(y)
    }
    assert.equal(steps.size,9)
    assert.equal(stepY(o,o.x,o.z-landing+.42),stepY(o,o.x,o.z-landing-.42))
  }
  assert.equal(stepY(upper,upper.x,upper.z-7),undefined)
  assert.equal(stepY(lower,lower.x,lower.z-length),0)
  room.dispose()
})

test('the street opens onto the beach and the former rock piles are walkable',async()=>{
  const {beach}=await import('../src/beach.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root)
  town(models,layout,root)
  beach(root,models,layout)
  assert(!layout.can(18.1,32.3))
  for(const [x,z] of [[28,23],[21,32.45],[24.9,35.61],[23.55,36.83],[24.9,38.05],[31.47,33.21]])
    assert(walk(layout,{x:10.5,z:23},{x,z}),x+' '+z)
})

test('three platform openings, car aisle, 24 seats and closed track side',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const room=memoryRoom(scene,rooms[11]),floor=room.ground
  for(const z of [-95,-90,-85]){
    assert(walk(floor,{x:1.2,z},{x:-2.39,z}))
    assert(walk(floor,{x:-2.39,z},{x:1.2,z}))
    assert(!floor.can(-4.61,z))
  }
  assert(walk(floor,{x:-2.39,z:-97},{x:-2.39,z:-83}))
  assert.equal(floor.seats.filter(s=>s.kind==='ロングシート').length,24)
  room.dispose()
})

test('the cash machine of the konbini stands free and can be reached',async()=>{
  const { originRoom } = await import('../src/origin-rooms.js'), { rooms } = await import('../src/room-list.js'), T = await import('three')
  const shop=originRoom(new T.Group(),rooms[8]),atm=shop.links.find(l=>l.act),{ground,start}=shop
  assert(ground.can(atm.x,atm.z)&&!ground.can(6.15,-91.45))
  const seen=new Set(['0,0']),queue=[[0,0]],step=.25
  let near=false
  while(queue.length&&!near){
    const [i,j]=queue.pop(),x=start.x+i*step,z=start.z+j*step
    near=Math.hypot(x-atm.x,z-atm.z)<.3
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+','+(j+b);if(!seen.has(k)&&ground.can(start.x+(i+a)*step,start.z+(j+b)*step)){seen.add(k);queue.push([i+a,j+b])}}
  }
  assert(near)
  let used=0;atm.act({bank:{machine:()=>used++}});assert.equal(used,1)
  shop.dispose()
})
test('rebuilt konbini, gyudon counter and tatami room: aisles are walkable and fittings are solid',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const cases={
    // Register, coffee, entrance, washroom, chilled case, magazines, freezer.
    8:{open:[[1.9,-2.2],[-3.2,-4.4],[-5.5,-3.3],[-5.6,1.6],[-3,4.3],[5.3,2.3],[3.6,1.4]],
      solid:[[-.78,2.2],[3.62,3.02],[1.96,-3.5],[2.35,-5.6],[-4.47,4.42],[6.2,2.35]]},
    19:{open:[[.6,-2.3],[-7,-2.2],[7.8,-2.2],[-3,6.6],[4.25,6.6]],
      solid:[[-3.04,4.4],[-1.6,0],[-4.4,0],[4.25,4.4],[2.9,0],[5.6,0],[-1.25,-7],[-8,-3.4]]},
    20:{open:[[-1.8,-2.2],[3.12,-2.95],[-2.3,0],[-1.8,3.4]],
      solid:[[1.33,1.33],[-3.4,0],[-3.42,3.36],[-1.4,-3.4]]},
  }
  for(const [i,{open,solid}] of Object.entries(cases)){
    const room=memoryRoom(scene,rooms[i]),floor=room.ground,at=([x,z])=>({x,z:z-90})
    for(const p of open)assert(walk(floor,room.start,at(p)),rooms[i].name+' '+p)
    for(const p of solid)assert(!floor.can(at(p).x,at(p).z),rooms[i].name+' '+p)
    room.dispose()
  }
})

test('rebuilt bar, chat lounge and live house: aisles, seats and doors are reachable',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const {daisLevel,hitDais}=await import('../src/station-steps.js')
  const cases={
    // Behind the counter, both tables, the way out.
    10:{open:[[-2.2,0],[-3.7,3.6],[2.1,-5],[2.2,5.35]],solid:[[-.74,0],[-2,3.77],[3.4,2.25],[3.4,-3.75],[-3.72,-5.2]],links:[28,undefined]},
    // White side of the input counter, the ladder, the wall screen.
    17:{open:[[0,-2],[3.6,-2.4],[-4.02,-1.25],[4,1.4],[3.1,3.6]],solid:[[-.35,0],[3.5,0],[1.875,-3],[-3.95,3.28],[-2,3.55],[-.9,-3.98]],links:[18,undefined]},
    // Steps, stage, backstage, sound door.
    25:{open:[[5.2,-1.5],[2.6,-4.6],[-1.4,-2.2],[-4.75,-6.85],[-4.72,5.85],[0,6]],solid:[[0,-1.35],[-3,-1.35],[-5.15,-2.05],[3.85,-2.05],[4.75,-4.8],[0,-5.4],[5.15,3.2]],links:[21,26]},
  }
  for(const [i,{open,solid,links}] of Object.entries(cases)){
    const room=memoryRoom(scene,rooms[i]),floor=room.ground,at=([x,z])=>({x,z:z-90})
    for(const p of open)assert(walk(floor,room.start,at(p)),rooms[i].name+' '+p)
    for(const p of solid)assert(!floor.can(at(p).x,at(p).z),rooms[i].name+' '+p)
    assert.deepEqual(room.links.map(l=>l.index),links)
    if(i==25){
      const o=floor.dais
      // Floor, first tread, second tread, stage. Each rise is a comfortable step.
      const rise=[-1.2,-1.4,-1.75,-2].map(z=>daisLevel(o,5.2,z-90)??0)
      assert.deepEqual(rise.map(y=>+y.toFixed(2)),[0,.15,.3,.45])
      assert.equal(daisLevel(o,0,-93),.45)
      const point=hitDais({origin:{x:0,y:3,z:-88},direction:{x:0,y:-.5,z:-1}},o)
      assert(point && point.y===.45 && point.z< -91.3)
      assert(!hitDais({origin:{x:0,y:3,z:-88},direction:{x:0,y:-1,z:0}},o))
      // Nobody hops onto the front edge: the way up is the steps.
      const way=floor.route({x:0,z:-90.6},{x:0,z:-91.9})
      assert(way.some(p=>p.x>4.5),'stage is climbed by the steps')
    }
    room.dispose()
  }
})

test('rebuilt bars: counters are solid, seats and doors are reachable',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const cases={
    // Behind the counter, beside the ladder, street door, jukebox.
    12:{open:[[0,-3],[-5.6,4],[5.8,0],[0,1.4],[5.2,3.4]],solid:[[0,-1.3],[-3.2,-3],[3.2,-3],[-3,3.7],[0,-6.4],[6.5,3.4]],links:[-1,undefined,undefined,28]},
    // Nook, stairs, way down. The nook's staff side is closed to guests.
    13:{open:[[-7.5,-6.5],[2.4,.6],[9,.7],[8.6,4.4],[0,6.8]],solid:[[-5.2,-1],[-.5,1.7],[5,1.7],[2,-4],[-9,-4],[7.1,6.7]],links:[-1,14]},
    // Hidden door, stairs, all round the column.
    14:{open:[[-4.5,-8.2],[9.7,-8.2],[0,-2.5],[-2,.5],[2.5,0],[5,.5],[0,7.8]],solid:[[0,0],[-5.2,4.5],[-5.2,2.7],[5,-7.3],[-9.8,0],[9.8,0],[-7.1,-6.2]],links:[13,16]},
  }
  for(const [i,{open,solid,links}] of Object.entries(cases)){
    const room=memoryRoom(scene,rooms[i]),floor=room.ground,at=([x,z])=>({x,z:z-90})
    for(const p of open)assert(walk(floor,room.start,at(p)),rooms[i].name+' '+p)
    for(const p of solid)assert(!floor.can(at(p).x,at(p).z),rooms[i].name+' '+p)
    assert.deepEqual(room.links.map(l=>l.index),links)
    room.dispose()
  }
})

test('rebuilt izakaya and secret bar: table, counter, seats and doors',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const cases={
    // All round the low table, alcove front, hatch, way out.
    9:{open:[[-3.5,-3.5],[0,-3.5],[3.4,-3],[3.5,.5],[-3.5,3.5],[2.6,3.95]],solid:[[0,0],[1.2,1.2],[4.3,3.2]],links:[28]},
    // Staff side is reached round the right end; bookcase; between the tables.
    16:{open:[[5.5,-3.5],[2,-5],[-6,-5],[-6.5,.55],[-.65,2.5],[6.5,3]],solid:[[-1,-2.9],[4,-3.8],[-2,-6.6],[-4.4,3.3],[3.1,3.3],[-7.2,.5],[7.2,-4.6]],links:[14]},
  }
  for(const [i,{open,solid,links}] of Object.entries(cases)){
    const room=memoryRoom(scene,rooms[i]),floor=room.ground,at=([x,z])=>({x,z:z-90})
    for(const p of open)assert(walk(floor,room.start,at(p)),rooms[i].name+' '+p)
    for(const p of solid)assert(!floor.can(at(p).x,at(p).z),rooms[i].name+' '+p)
    assert.deepEqual(room.links.map(l=>l.index),links)
    room.dispose()
  }
})

test('rebuilt radio station: studio doors, mirrors, listeners, bar and stage',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const {daisLevel}=await import('../src/station-steps.js')
  const cases={
    21:{open:[[-3.35,-3.9],[2.35,-3.9],[0,0],[5.4,0],[-5.4,-2.8]],solid:[[-3.9,2.55],[3.9,2.55],[-3.9,1.2]],links:[23,24,25,22,-1]},
    // Round the platform and between the mirrors and the mats.
    22:{open:[[-5.4,3],[0,-1.5],[5.6,-2.25],[-5.6,-2.25],[0,1.3],[5,5.6]],solid:[[6.3,3.7],[0,3],[3,3],[0,-5.8],[-3,-4.6]],links:[26,21]},
    23:{open:[[-5.8,2.4],[5.9,-3.2],[0,-5.5],[4,5.2]],solid:[[-.8,4.15],[-5.6,-4.5],[.8,.7]],links:[21]},
    // Up the steps to the decks and both light floors; staff side of the bar.
    24:{open:[[-.7,-2.2],[-.7,-5.4],[-4.2,-4.5],[2.8,-4.5],[-4.85,-6],[5.5,3],[1.3,6]],solid:[[-.7,-3.75],[4.2,3],[-4.5,2.4],[-3.5,-.75],[3,-.75],[4.6,.8]],links:[21,26]},
    26:{open:[[0,-5.6],[1.9,0],[1.9,-4.5],[1.9,4.5],[0,5.8]],solid:[[-2.2,4.95],[-2.2,-4.05],[-2.5,.3],[-2.7,-2.15]],links:[24,25,22]},
  }
  for(const [i,{open,solid,links}] of Object.entries(cases)){
    const room=memoryRoom(scene,rooms[i]),floor=room.ground,at=([x,z])=>({x,z:z-90})
    for(const p of open)assert(walk(floor,room.start,at(p)),rooms[i].name+' '+p)
    for(const p of solid)assert(!floor.can(at(p).x,at(p).z),rooms[i].name+' '+p)
    assert.deepEqual(room.links.map(l=>l.index),links)
    if(i==='24'){assert.equal(daisLevel(floor.dais,-.7,-95),.45);assert.equal(daisLevel(floor.dais,0,-89),undefined)}
    room.dispose()
  }
})

test('rebuilt school: desks, doors, school shop, stage and side rooms',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const {daisLevel}=await import('../src/station-steps.js')
  const cases={
    3:{open:[[0,-4.8],[5.6,-4.1],[5.6,3.4],[-1.5,0],[-5.4,1]],solid:[[0,0],[3,.92],[-4.4,-4.3],[-6.3,0]],links:[7,7]},
    4:{open:[[0,-5],[6.6,3.7],[-6.5,0],[3,0]],solid:[[1.5,-.3],[-6.2,-4.9],[7.3,-1.3]],links:[7]},
    // Stage deck, both side rooms and the floor under the gallery.
    5:{open:[[-3,-4.7],[0,-7.8],[3.8,-8],[-6.8,-6.3],[6.6,-6.4],[-7.6,5.7],[7.6,5.7],[0,0]],solid:[[1,-4.95],[-4.85,-5.29],[4.6,-7],[0,-6.5],[-6.6,-8.2],[6.6,-8.6],[7.95,-3.6]],links:[7,-1]},
    6:{open:[[0,-5],[-6.6,3.9],[-6.5,-1],[3,0]],solid:[[1.5,-.3],[7.1,-1.6]],links:[7]},
    7:{open:[[0,-5.4],[-3,2.4],[-3,-2.4],[3,2.7],[3,-2.9],[0,5.6]],solid:[[3.7,-.1],[1.2,-6.3]],links:[4,3,5,6,-1]},
  }
  for(const [i,{open,solid,links}] of Object.entries(cases)){
    const room=memoryRoom(scene,rooms[i]),floor=room.ground,at=([x,z])=>({x,z:z-90})
    for(const p of open)assert(walk(floor,room.start,at(p)),rooms[i].name+' '+p)
    for(const p of solid)assert(!floor.can(at(p).x,at(p).z),rooms[i].name+' '+p)
    assert.deepEqual(room.links.map(l=>l.index),links)
    if(i==='5'){assert.equal(daisLevel(floor.dais,0,-97),.6);assert(Math.abs(daisLevel(floor.dais,-3,-95)-.2)<1e-9);assert.equal(daisLevel(floor.dais,0,-94),undefined)}
    room.dispose()
  }
})

test('Blender fittings and goods for the rebuilt rooms export valid geometry and are all placed',async()=>{
  const {readFile}=await import('node:fs/promises')
  const models=await originModels(),source=(await Promise.all(['rooms','halls','bars','taverns','radio','school','inn','offices'].map(n=>'origin-'+n).concat('karaoke','yane','jukebox-machine','bank-hall','hideout-room','hideout').map(n=>readFile(new URL('../src/'+n+'.js',import.meta.url),'utf8')))).join('\n')
  assert(Object.keys(models).length>=40)
  for(const [name,model] of Object.entries(models)){
    assert(source.includes("'"+name+"'")||name.startsWith('hacker-')&&new RegExp('moving\\(k, \\w+, .'+name.slice(7)+'\\W').test(source),name+' is unused')
    assert(model.length>0,name)
    for(const part of model){
      assert(part.mm.length%3===0&&part.mm.every(Number.isFinite),name)
      assert(part.indices.length>0&&part.indices.every(i=>i>=0&&i<part.mm.length/3),name)
    }
  }
  for(const [,name] of source.matchAll(/'((?:konbini|gyudon|yojouhan|goods|cellar|monachat|squid|taproom|gikobar|zashiki|hideout|radio|school|irori|enkai|bureau|hacker|loft|karaoke|yane)-[a-z]+)'/g))assert(models[name],name+' is missing')
})

test('Blender shop fittings and train sections export valid indexed geometry',async()=>{
  for(const asset of ['kyusu','barber','longcase','refractor','rose','bellows','horn','udon','kissacup','chochin','pendant','rail-bay','rail-portal','rail-leaves','rail-gate','rail-stair','rail-machine','rail-access','academy','gymhall','catclock','yard-animal','yard-coop','yard-fence','yard-flag','yard-gate','yard-hen','yard-jungle','yard-lamp','yard-mikan','yard-platform','yard-sandpit','yard-swing','yard-swingseat','yard-trough','yard-walkway','yard-wall','cubbies','pupildesk','copper','corner','nagaya','basket','schoolslide','schoolwindow']){
    const model=await loadModel(asset)
    assert(model.length>1,asset)
    for(const part of model){
      assert(part.mm.length%3===0&&part.mm.every(Number.isFinite))
      assert(part.indices.length>0&&part.indices.every(i=>i>=0&&i<part.mm.length/3))
    }
  }
})

test('all stores have a menu, an activity, the bath or the studio controls',async()=>{
  const {menus}=await import('../src/orders.js')
  const {shops,shopKey}=await import('../src/shop-signs.js')
  const {activities}=await import('../src/shop-play.js')
  // The bureau's door opens straight into its own room.
  for(const name of Object.keys(shops))
    assert(menus[name]||activities[name]||['日和湯','ラヂヲ局','開発局'].includes(name),name)
  assert(activities[shopKey('はなや')])
  assert(menus[shopKey('地下街 居酒屋 名無し')])
  assert(!activities['NeonClub']&&!menus['NeonClub'])
})

test('the north street and physical wings connect the spawn to all room exits',async()=>{
  const {rooms,streetExit,neighbors,wings,cinemaFirst,cinemaRooms,hotelRoom,isStay}=await import('../src/room-list.js')
  const {northStreet}=await import('../src/north.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root)
  const core=town(models,layout,root)
  northStreet(models,layout,root,core.clockFace)
  const {gameHall,hallSite}=await import('../src/arcade-front.js')
  gameHall(models,layout,root)
  assert.equal(layout.doors.at(-1).index,29)
  const {karaokeHouse}=await import('../src/karaoke-front.js')
  karaokeHouse(models,layout)
  assert.equal(layout.doors.at(-1).index,30)
  const {southStreet}=await import('../src/south-street.js')
  southStreet(models,layout,root)
  assert.equal(layout.doors.at(-1).index,40)
  // The hotel gives its doors back, and the page adds them behind all others.
  const {hotel}=await import('../src/hotel.js')
  layout.doors.push(...hotel(models,layout,root).doors)
  assert.equal(layout.doors.at(-3).index,41,'the newest door is the last one')
  assert(!layout.can(hallSite.x-1,hallSite.z))
  const spawn={x:0,z:13}, reachable=new Set([28])
  const entrances=layout.doors.filter(d=>d.index!=null || wings[d.name]!=null)
  assert.equal(entrances.length,18)
  for(const d of entrances){
    assert.equal(layout.doorAt(d),d,d.name)
    // Still offered when the visitor walks right up to a shop door.
    if(d.reach){
      const p={x:d.x-1.25*Math.sin(d.yaw),z:d.z-1.25*Math.cos(d.yaw)}
      assert(layout.can(p.x,p.z)&&layout.doorAt(p)===d,'at the door of '+d.name)
    }
    assert(walk(layout,spawn,d),'to '+d.name)
    assert(walk(layout,d,spawn),'from '+d.name)
    reachable.add(d.index??wings[d.name])
  }
  for(const i of reachable)for(const next of neighbors[i]??[])reachable.add(next)
  for(const [i,list] of Object.entries(neighbors))for(const n of list)assert(neighbors[n].includes(+i)||+i===28||n===28,i+' and '+n)
  // The five film rooms open from the lobby of 星空シネマ.
  for(let i=cinemaFirst;i<cinemaFirst+cinemaRooms;i++){assert.equal(streetExit(i,layout.doors).name,'星空シネマ');reachable.add(i)}
  // The guest rooms of the hotel are reached by its lifts.
  for(const {i} of rooms)if(isStay(i)){assert(reachable.has(hotelRoom));assert.equal(streetExit(i,layout.doors).index,hotelRoom);reachable.add(i)}
  for(const {name,i} of rooms){
    const exit=streetExit(i,layout.doors)
    assert(reachable.has(i) && exit && layout.can(exit.x,exit.z),name)
  }
  assert.equal(streetExit(-1,layout.doors),undefined)
  assert.equal(streetExit(3,layout.doors).index,7)
  assert.equal(streetExit(27,layout.doors).name,'開発局')
  assert.equal(streetExit(26,layout.doors).name,'ラヂヲ局')
})

test('the game hall: stools, counters and exit can be reached and nothing is boxed in',async()=>{
  const {originRoom}=await import('../src/origin-rooms.js'),{rooms}=await import('../src/room-list.js')
  const plan=rooms[29],hall=originRoom(new T.Group(),plan),g=hall.ground
  assert.equal(g.seats.length,plan.count)
  assert.equal(hall.machines.length,11)
  assert(g.can(hall.start.x,hall.start.z))
  for(const s of g.seats)assert(walk(g,hall.start,s),s.kind+' '+s.x+' '+s.z)
  for(const l of hall.links){
    assert(walk(g,hall.start,l)&&walk(g,l,hall.start),l.label)
    assert(l.box&&(l.change||l.index===32||hall.machines[l.at].seat.kind==='スツール'))
    if(l.game){const s=hall.machines[l.at].seat;assert(Math.hypot(s.x-l.x,s.z-l.z)<.8,l.label)}
  }
  // The attendant is found a place in the lounge, not at a machine.
  const guide=g.seats.find(s=>s.z<hall.start.z-2&&Math.abs(s.x)>1.5)
  assert.equal(guide.kind,'ソファー')
  hall.animate(1,0,1);hall.animate(1.2,0,1);hall.dispose()
})

test('the playground: gate, toys and seats are reachable, swings carry their riders',async()=>{
  const {northStreet}=await import('../src/north.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root)
  const core=town(models,layout,root),{tick}=northStreet(models,layout,root,core.clockFace)
  const spawn={x:0,z:13},yard=layout.seats.filter(s=>s.center.z< -58.9)
  const count=kind=>yard.filter(s=>s.kind===kind).length
  assert.deepEqual(['ブランコ','ジャングルジム','段ボール箱','砂場','動物の遊具','ベンチ'].map(count),[2,2,1,6,2,4])
  for(const s of yard)assert(layout.can(s.x,s.z)&&walk(layout,spawn,s),s.kind+' '+s.x.toFixed(1)+','+s.z.toFixed(1))
  // Through the main and side gates, under the covered way, into the sandpit.
  for(const [x,z] of [[-5.35,-58.9],[-22.6,-58.9],[-27,-77.35],[-9.7,-64.2],[-20,-68],[2.4,-76.6],[-1,-60.6]])assert(walk(layout,spawn,{x,z}),x+','+z)
  for(const [x,z] of [[-10.6,-58.9],[-17,-58.9],[-1.4,-58.9],[-5.35,-79],[4.3,-70],[-32,-69],[-10,-73.1],[3,-64.7]])assert(!layout.can(x,z),x+','+z)
  const swing=yard.find(s=>s.kind==='ブランコ'),rest=swing.center.z,rider={action:'sit',seat:{slot:swing}}
  let reach=0
  for(let i=0;i<400;i++){tick(i/30,1/30,[rider]);reach=Math.max(reach,Math.abs(swing.center.z-rest));assert(swing.height>=.53&&swing.height<.75)}
  assert(reach>.6&&reach<.9)
  for(let i=0;i<300;i++)tick(i/30,1/30,[])
  assert.equal(swing.center.z,rest)
})

test('platform and concourse have a bounded walkable flight with nine distinct treads',async()=>{
  const {memoryRoom}=await import('../src/memory-rooms.js')
  const {rooms}=await import('../src/room-list.js')
  const {stairLevel,inPassage}=await import('../src/station-steps.js')
  for(const i of [11,28]){
    const room=memoryRoom(scene,rooms[i]),g=room.ground,f=g.flight
    const end={x:f.x,z:f.z-3.79}
    assert(walk(g,room.start,end))
    assert(walk(g,end,room.start))
    assert(!g.can(f.x+1.53,f.z-1.7))
    assert(!inPassage(f,f.x,f.z-5))
    const ys=Array.from({length:9},(_,j)=>stairLevel(f,f.x,f.z-(j+.5)*.38))
    assert.equal(new Set(ys).size,9)
    assert(Math.abs(stairLevel(f,end.x,end.z)-f.sign*1.71)<1e-6)
    room.dispose()
  }
})

test('ascending the metro keeps the head visible under the landing and above every tread',async()=>{
  const {upper,lower,ascentView,stepY,landing}=await import('../src/metro.js')
  for(const zoom of [3.6,6.8,17])for(let i=0;i<=432;i++){
    const d=i/100, view=ascentView(d,zoom)
    const eyeD=d+view.behind
    assert(view.behind>2.4 && eyeD<8.64)
    const floor=stepY(upper,upper.x,upper.z-d)-upper.y
    const head=floor+1.59
    const at=t=>head+(view.ceiling-head)*(t-d)/view.behind
    if(eyeD>=5.14)assert(at(5.14)<-.178,'rear wall at '+d)
    if(eyeD>=6.25)assert(at(6.25)<-.18,'soffit at '+d)
    assert(view.ceiling>floor+.32)
  }
  const at=o=>stepY(o,o.x,o.z-landing,true)-o.y
  assert.equal(at(upper),at(lower))
})

test('the ticket hall continues below street level without blocking the stair opening',async()=>{
  const {upper,lower,landing,length,descentView,metroGate}=await import('../src/metro.js')
  const floor=new Ground(),root=new T.Group()
  const hall=metroGate(new Kit(root),floor)
  const bounds=new T.Box3().setFromObject(hall)
  assert(bounds.max.y<0)
  assert.equal(hall.visible,false)
  assert(Math.abs(hall.position.y+lower.y-upper.y)<1e-8)
  assert(Math.abs(hall.position.z-1.33-(upper.z-length-.37))<1e-8)
  assert(hall.children.every(o=>!o.castShadow))
  const ray=new T.Raycaster(new T.Vector3(upper.x,-2.1,upper.z-length+.45),new T.Vector3(0,0,-1))
  root.updateMatrixWorld(true)
  const meshes=[]
  root.traverse(o=>{if(o.isMesh)meshes.push(o)})
  const first=ray.intersectObjects(meshes,false)[0]
  assert(first && first.distance>6 && first.distance<9)
  for(const zoom of [3.6,6.8,17]){
    const a=descentView(landing-.01,zoom),b=descentView(landing+.01,zoom)
    assert(Math.abs(a.behind-b.behind)<.01 && Math.abs(a.ceiling-b.ceiling)<.01)
  }
})

test('the lane, bamboo approach and precinct join the north street and can be used', async () => {
  const {northStreet}=await import('../src/north.js')
  const {shrineQuarter,spots}=await import('../src/shrine.js')
  const {shrineLevel,steps,yard,hall,placeName}=await import('../src/shrine-plan.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root)
  const core=town(models,layout,root)
  northStreet(models,layout,root,core.clockFace)
  const before=layout.seats.length,quarter=shrineQuarter(models,layout,root)
  const spawn={x:0,z:13},arrival=places.find(p=>p.id==='jinja'),seats=layout.seats.slice(before)
  assert.equal(places.at(-1),arrival)
  assert.equal(roomAt(arrival.x,arrival.z),'jinja')
  assert(walk(layout,spawn,arrival)&&walk(layout,arrival,spawn))
  // Every seat of the source rooms: four stone stools, three stools and the
  // sheet, nine places under the bamboo.
  const count=kind=>seats.filter(s=>s.kind===kind).length
  assert.deepEqual(['石の腰掛け','腰掛け','敷物','竹陰の石縁'].map(count),[4,3,1,9])
  for(const s of seats)assert(layout.can(s.x,s.z)&&walk(layout,arrival,s),s.kind+' '+s.x.toFixed(1)+','+s.z.toFixed(1))
  for(const [name,p] of Object.entries(spots))assert(layout.can(p.x,p.z)&&walk(layout,arrival,p),name)
  // Clear width along the lane, through the gate, up the stair and to the tablets.
  for(let x=-57;x<-32;x+=.5)assert(layout.can(x,-47.85,.9),'lane '+x)
  for(let z=-45;z<-41.2;z+=.25)assert(layout.can(-53.2,z,1.2),'road '+z)
  for(let z=-40.4;z<-27.5;z+=.25)assert(layout.can(-54,z,.8),'path '+z)
  assert(walk(layout,arrival,{x:-60.2,z:-22.6}))
  // Walls, embankment, hall and wood stay closed.
  for(const [x,z] of [[-36,-45.7],[-41.9,-44],[-58.9,-47.8],[-45,-50.5],[-57.5,-42],[-48.6,-42],[-57.5,-37.4],[-50.5,-37.4],[-54,-22],[-54,-24.9],[-55.8,-24.5],[-62.3,-30],[-48,-30],[-50,-24.9],[-60.5,-25.7]])
    assert(!layout.can(x,z),x+','+z)
  assert(!walk(layout,arrival,{x:-59,z:-19.5}))
  // Heights: six treads, a two-step terrace, no cliff inside the walkable area.
  assert.equal(new Set(Array.from({length:6},(_,i)=>shrineLevel(-54,steps.z0+(i+.5)*.3,true).toFixed(3))).size,6)
  assert.equal(shrineLevel(-54,steps.z1+.1),yard.level)
  assert(Math.abs(shrineLevel(hall.x,spots.offering.z)-yard.level-.3)<1e-9)
  for(let z=-46;z<-25.6;z+=.05)assert(Math.abs(height(-54,z+.05)-height(-54,z))<.16)
  assert.deepEqual([[-40,-47.8],[-53,-42],[-54,-33]].map(p=>placeName(...p)),['鰻道','神社入り口','神社'])
  // The hearth house opens on the lane and the banquet hall keeps its place in the list.
  assert.deepEqual(layout.doors.filter(d=>d.index===0||d.index===1).map(d=>[d.index,roomAt(d.x,d.z)]),[[0,'jinja'],[1,'arcade']])
  // Streets on the other side of the shops are still the arcade.
  for(const [x,z] of [[-34.6,-28],[-31,-47.8],[-31,-60],[-33,20]])assert.equal(roomAt(x,z),'arcade')
  // The bell swings after a prayer and comes to rest.
  quarter.tick(10,{x:-54,y:3,z:-30});quarter.ring();quarter.tick(10.25,{x:-54,y:3,z:-30})
  const bell=root.children.at(-2).children.find(o=>o.isGroup)
  assert(Math.abs(bell.rotation.x)>.1);quarter.tick(16,{x:-54,y:3,z:-30});assert.equal(bell.rotation.x,0)
  quarter.tick(17,{x:0,y:3,z:0});assert(!root.children.at(-2).visible)
  quarter.tick(18,{x:0,y:3,z:-45});assert(root.children.at(-2).visible)
})

test('the festival ground opens off the precinct, with a staff aisle, benches and day and night stalls', async () => {
  const {northStreet}=await import('../src/north.js')
  const {shrineQuarter}=await import('../src/shrine.js')
  const {festival,yard,shrineLevel,placeName}=await import('../src/shrine-plan.js')
  const {festivalVisit}=await import('../src/matsuri-play.js')
  const {menus}=await import('../src/orders.js')
  const {fair}=await import('../src/town.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root),core=town(models,layout,root)
  northStreet(models,layout,root,core.clockFace)
  const quarter=shrineQuarter(models,layout,root),precinct=places.find(p=>p.id==='jinja'),{bays,counter,gate}=festival
  assert.equal(destinations.at(-5),fair);for(const p of [fair,precinct])assert.equal(destinationOf({x:p.x,z:p.z,room:p.id}),p)
  assert.equal(roomAt(fair.x,fair.z),'jinja');assert.equal(placeName(fair.x,fair.z),'祭屋台')
  assert(walk(layout,{x:0,z:13},fair)&&walk(layout,fair,precinct))
  // Wide enough for two at the gate, in front of the stalls and behind them.
  for(let x=festival.x1-1;x<yard.x0+1;x+=.2)assert(layout.can(x,(gate.z0+gate.z1)/2,1),'gate '+x)
  for(let x=festival.x0+1;x<festival.x1-1;x+=.5)assert(layout.can(x,-33.4,1),'front '+x)
  for(let x=-78;x<-64;x+=.25)assert(layout.can(x,counter-1.41,.52),'aisle '+x)
  for(const x of [-78.7,-63.4])for(let z=-37.5;z<-34.5;z+=.25)assert(layout.can(x,z,.55),'end '+x+' '+z)
  // Level floor, inside the area the relay accepts, closed at every edge.
  for(let x=festival.x0;x<yard.x0+1;x+=.3)assert.equal(shrineLevel(x,-34.1),yard.level)
  assert(festival.x0>-80);for(const [x,z] of [[-79.6,-33],[-70,-28.4],[-70,-38.7],[-62.1,-37],[-62.1,-30],[-72,-25]])assert(!layout.can(x,z),x+','+z)
  for(const x of bays)assert(!layout.can(x,counter),'counter '+x)
  const seats=layout.seats.filter(s=>s.kind==='縁台')
  assert.equal(seats.length,6);assert.deepEqual(layout.seats.slice(-26,-20),seats)
  for(const s of seats)assert(layout.can(s.x,s.z)&&walk(layout,fair,s),'bench '+s.x)
  // Each stall is used from its own front, and only while it is open.
  const opened=[],spots=festivalVisit({panel(){},toast(){},modal:{},fair:quarter.fair,menu:n=>opened.push(n)})
  assert.equal(spots.length,10)
  layout.doors.push(...spots)
  for(const night of [0,1]){
    quarter.tick(1,{x:-70,y:3,z:-28},night);assert.equal(quarter.fair.night,!!night)
    const here=bays.map(x=>layout.doorAt({x,z:counter+1.4}))
    assert.deepEqual(here,spots.slice(night*5,night*5+5))
    for(const d of here){assert(layout.can(d.x,d.z));if(!/くじ|射的|スーパー/.test(d.name)){d.use();assert(menus[opened.at(-1)].length>1)}}
  }
  // A keeper stands on the step behind every counter, day and night, and serves that stall.
  const {stallStaff}=await import('../src/matsuri-staff.js'),{validOutfit}=await import('../src/outfit.js')
  const staff=stallStaff(quarter.fair,spots),guest={x:bays[2],z:counter+1.25,room:'jinja'}
  assert.equal(staff.people.length,5)
  for(const night of [0,1]){
    quarter.tick(1,{x:-70,y:3,z:-28},night);staff.tick(night*9,guest)
    for(const [i,p] of staff.people.entries()){
      assert.equal(p.room,'jinja');assert.equal(p.dir,0);assert.equal(staff.counter(p),spots[night*5+i])
      assert(Math.abs(p.x-bays[i])<festival.step.w/2-.3&&p.z<counter-.42&&!layout.can(p.x,p.z))
      assert(!validOutfit(p.outfit),'the happi coat is for staff only')
    }
  }
  assert.equal(staff.people[2].gesture.id,'wave');assert(!staff.people[0].gesture)
  staff.tick(20,{...guest,meal:{}});assert.equal(staff.people[2].gesture.id,'bow')
  assert(walk(layout,fair,{x:bays[1],z:counter-1.41}))
  // The half light of evening does not make the goods flicker.
  quarter.tick(2,{x:-70,y:3,z:-28},.45);assert(quarter.fair.night);quarter.tick(3,{x:-70,y:3,z:-28},.4);assert(!quarter.fair.night);quarter.tick(4,{x:-70,y:3,z:-28},.45);assert(!quarter.fair.night)
})

test('the karaoke box: singable songs, a room to sit in and a front with a clear way in',async()=>{
  const {songs,score,bars,intro}=await import('../src/karaoke-songs.js'),{ownLong}=await import('../src/karaoke-stage.js'),{originRoom}=await import('../src/origin-rooms.js'),{rooms}=await import('../src/room-list.js')
  assert.equal(songs.length,5);assert.equal(new Set(songs.map(s=>s.title)).size,5)
  for(const song of songs.filter(s=>s.words)){
    // Seven and five syllables to twelve notes, two bars to a line.
    assert.equal(song.rhythm.length,12);assert(Math.abs(song.rhythm.reduce((a,b)=>a+b)-bars)<1e-9,song.title)
    assert(song.tune.every(l=>l.length===12&&l.every(n=>n>=55&&n<=81)))
    const s=score(song);assert.equal(s.notes.length,12*song.words.length);assert.equal(s.end,intro+bars*song.words.length)
    for(const [i,n] of s.notes.entries())if(i)assert(n.at>=s.notes[i-1].at+s.notes[i-1].length-1e-9)
    assert(s.harmony.every(h=>h.chord))
  }
  const plan=rooms[30],r=originRoom(new T.Group(),plan),g=r.ground,{unit}=r.machines[0]
  for(const p of [...g.seats,...r.links])assert(walk(g,r.start,p)&&walk(g,p,r.start),p.label??p.kind)
  assert.equal(r.links.filter(l=>l.songs&&l.box).length,3)
  // Every song of the town runs through with the clock of the town, in any key and tempo.
  let now=1e6;unit.connect({time:()=>now})
  for(const own of songs.keys()){
    const at=now;unit.show({now:{key:own+1,own,title:songs[own].title,name:'x',open:at,t:at,at:0,rate:1.25,shift:2},queue:[]})
    for(let i=0;i<400;i++){now=at+i*250;r.animate(now/1000)}
    assert.equal(unit.playing,songs[own].title);assert(unit.clock>ownLong[own])
  }
  unit.show({now:null,queue:[]});assert(!unit.playing);r.animate(now/1000+1);r.dispose()
})

test('the bus stop leaves the pavement open and its lines lead to real places',async()=>{
  const {northStreet}=await import('../src/north.js'),{busStop,busLines}=await import('../src/busstop.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root),core=town(models,layout,root);northStreet(models,layout,root,core.clockFace)
  const n=layout.seats.length;busStop(models,layout);const seats=layout.seats.slice(n),spawn={x:0,z:13}
  assert.equal(seats.length,4)
  const sign=busLines({places:destinations});layout.doors.push(sign)
  for(const p of [...seats,sign])assert(layout.can(p.x,p.z)&&walk(layout,spawn,p),p.kind??p.name)
  assert.equal(layout.doorAt(sign),sign)
  // From the school gate past the benches to the eastern end, clear of posts and sign.
  assert(walk(layout,{x:-3.4,z:-57.3},{x:2.4,z:-57.3})&&walk(layout,{x:2.4,z:-57.3},{x:2.4,z:-54.6}))
  for(let x=-1.1;x<2.3;x+=.1)assert(layout.can(x,-57.15,.42),'along the benches '+x)
  for(const [x,z] of [[-1.72,-56.62],[-1,-58],[1.2,-58],[-2.2,-58.36]])assert(!layout.can(x,z),x+','+z)
  for(const name of ['ギコシーサイド','競技場','噴水広場'])assert(destinations.some(d=>d.name===name),name)
})

test('the thatched roof: ladder both ways, a fenced ridge, a tune and four seasons',async()=>{
  const {originRoom}=await import('../src/origin-rooms.js'),{rooms}=await import('../src/room-list.js'),{ridge}=await import('../src/yane.js'),{daisLevel}=await import('../src/station-steps.js')
  const r=originRoom(new T.Group(),rooms[31]),g=r.ground,[up,down]=r.links.filter(l=>l.to)
  assert(walk(g,r.start,up)&&!walk(g,r.start,down))
  assert(walk(g,up.to,down)&&!walk(g,up.to,r.start)&&walk(g,down.to,r.start)&&walk(g,down.to,up))
  assert.equal(daisLevel(g.dais,up.to.x,up.to.z),ridge.y);assert.equal(daisLevel(g.dais,down.to.x,down.to.z),undefined)
  const high=g.seats.filter(s=>s.kind==='屋根の上');assert.equal(high.length,4)
  for(const s of high)assert(walk(g,up.to,s)&&daisLevel(g.dais,s.center.x,s.center.z)===ridge.y)
  // Nobody walks off the ridge, the veranda or into the stair.
  for(let a=0;a<6.3;a+=.2){const p={...up.to};for(let i=0;i<300;i++)g.advance(p,.06*Math.cos(a),.06*Math.sin(a));assert.equal(daisLevel(g.dais,p.x,p.z),ridge.y,'off the ridge '+a)}
  for(const [x,z] of [[-3.2,6.1],[3.2,-5],[3.2,5],[5,2.5],[6,-6.6],[6,3.9],[-3.1,-2]])assert(!g.can(x,z-90),x+','+z)
  for(let x=1.5;x<5.7;x+=.1)assert(g.can(x,-90.7,1.1),'to the veranda '+x)
  const [inner,outer]=r.group.children.find(o=>o.isGroup).children.filter(o=>o.isGroup).slice(0,2)
  for(const season of ['春','夏','秋','冬']){
    r.animate(1,0,0,'晴れ',{x:0,z:-88},season,{x:0,y:3,z:-82});assert(inner.visible&&!outer.visible)
    r.animate(2,.5,1,'雨',up.to,season,{x:-9,y:7,z:-95});assert(!inner.visible&&outer.visible)
  }
  const {unit}=r.machines[0];assert(unit.turn(null,()=>0)&&unit.playing);r.animate(3,0,0,'晴れ',r.start,'夏');unit.turn(null,()=>0);assert(!unit.playing);r.dispose()
})

test('the athletics ground: way in, hurdles that fall and rise, and a race against the clock',async()=>{
  const {northStreet}=await import('../src/north.js'),{shrineQuarter}=await import('../src/shrine.js'),{stadium}=await import('../src/stadium.js'),{arena,fair}=await import('../src/town.js')
  const plan=await import('../src/stadium-plan.js'),{placeName}=await import('../src/shrine-plan.js'),{start,finish,laneAt,lanes,hurdles,ground:field,path}=plan
  const root=new T.Group(),layout=new Ground(),models=new Kit(root),core=town(models,layout,root)
  northStreet(models,layout,root,core.clockFace);shrineQuarter(models,layout,root)
  const n=layout.seats.length,sport=stadium(models,layout,root),seats=layout.seats.slice(n)
  assert.equal(destinations.at(-2),arena);assert.equal(destinationOf({...arena,room:'jinja'}),arena);assert.equal(placeName(arena.x,arena.z),'競技場')
  assert.equal(seats.length,32);assert(seats.every(s=>s.kind==='ハードル'))
  assert(walk(layout,fair,arena)&&walk(layout,arena,fair))
  for(const s of seats)assert(layout.can(s.x,s.z)&&walk(layout,arena,s),s.x+','+s.z)
  // Room for two along the path, through the gate and beside the lanes; inside the relay's limits.
  for(let z=-28;z<-14;z+=.2)assert(layout.can((path.x0+path.x1)/2,z,1),'path '+z)
  for(let x=-76;x<-47;x+=.2)assert(layout.can(x,laneAt(1),.5),'lane '+x)
  assert(field.x0>-80);for(let x=field.x0;x<field.x1;x+=.7)for(const z of [field.z0+.2,-8,field.z1-.1]){assert.equal(roomAt(x,z),'jinja');assert.equal(height(x,z),field.level)}
  // Closed all round, whichever way somebody runs.
  for(let a=0;a<6.3;a+=.15){const p={x:-62,z:-13.6};for(let i=0;i<700;i++){layout.advance(p,.07*Math.cos(a),.07*Math.sin(a));assert.equal(height(p.x,p.z),field.level)}}
  for(const goal of [{x:-60,z:1},{x:-76,z:3.5},{x:-46.4,z:-14}])assert(walk(layout,arena,goal))
  // Signal, false start, run, clock and personal best.
  const said=[],me={id:'me',x:0,z:0},eye={x:-50,y:3,z:-10};let time=10
  const step=(k=1)=>{for(let i=0;i<k;i++)sport.tick(time+=.05,.05,eye,[me],me,s=>said.push(s))}
  step();Object.assign(me,sport.ready(1));step(4);me.x=start-.4;step(2);assert.match(said.at(-1),/フライング/);assert.equal(sport.race.state,'idle')
  Object.assign(me,sport.ready(2));step(70);assert.equal(said.at(-1),'ドン！');assert.equal(sport.race.state,'run')
  while(me.x>finish-.5){me.x-=.18;step()}
  assert.equal(sport.race.state,'done');assert.match(said.at(-1),/ゴール.*自己ベスト/);assert(sport.race.time>5&&sport.race.time<6.5)
  assert.equal(sport.fallen(),5,'one lane of hurdles');assert.equal(sport.race.clear,0);step(200);assert.equal(sport.fallen(),0,'they stand up again')
  // In time, every bar is cleared and carries the runner on; too early or too late, it falls.
  const {leap,hopHeight,racing,rail,grass}=plan
  const run=lead=>{
    Object.assign(me,sport.ready(1),{hop:null});step(70);assert.equal(sport.race.state,'run')
    while(me.x>finish-.5){
      const v=6.4*sport.pace(time).by*.05,next=hurdles.find((h,i)=>i<racing&&h.z===laneAt(1)&&h.x+.22<me.x)
      if(next&&me.x-next.x-.22<=lead*6.4*sport.pace(time).by&&sport.jump(me,time))assert(!sport.jump(me,time),'no second leap in the air')
      me.x-=v;step()
    }
    return {...sport.race}
  }
  const good=run(leap.time*.5);assert.deepEqual([good.clear,good.nice,good.met],[5,5,5]);assert.match(said.at(-1),/全部ナイスジャンプ/);assert.equal(sport.fallen(),0)
  const poor=run(.03);assert(poor.clear<3&&poor.time>good.time+.6,poor.clear+' '+poor.time+' '+good.time);step(200)
  assert.equal(hopHeight(undefined,3),0);assert.equal(hopHeight(3,3+leap.time*.5),leap.high)
  me.x=-51;me.z=-14;assert(!sport.jump(me,time),'only on the lanes')
  // From the track straight over the rail to the football pitch, all along but for the camera.
  for(let x=-64.9;x<-47.6;x+=.3)if(Math.abs(x+58.2)>1.5){const p={x,z:lanes.z1-.4};for(let i=0;i<60;i++)layout.advance(p,0,.07);assert(p.z>grass.z0,'over the rail at '+x)}
  // Walking beside the lanes touches nothing.
  me.x=-51;me.z=-14;step(3);while(me.x>-71){me.x-=.18;step()}assert.equal(sport.fallen(),0)
  assert.equal(hurdles.length,32);sport.tick(time,.05,{x:0,y:3,z:0},[me],me,()=>{});assert.equal(sport.race.state,'idle')
})

test('festival games can be won and lost on fair terms', async () => {
  const {drawLot,lots,sightAt,shoot,wear,ballAt}=await import('../src/matsuri-play.js')
  const {prizes}=await import('../src/matsuri.js')
  assert.equal(lots.reduce((n,l)=>n+l[1],0),100)
  assert.deepEqual([0,.05,.2,.4,.99].map(v=>drawLot(()=>v).rank),['1等','2等','3等','4等','5等'])
  // The moving sight passes over every prize, and a fallen one is not hit twice.
  const hit=new Set();for(let t=0;t<90;t+=.05){const r=shoot(sightAt(t),new Map());if(r.hit>=0)hit.add(r.hit)}
  assert.equal(hit.size,prizes.length)
  const t=Array.from({length:2000},(_,i)=>i*.05).find(v=>shoot(sightAt(v),new Map()).hit>=0),first=shoot(sightAt(t),new Map()).hit
  assert.notEqual(shoot(sightAt(t),new Map([[first,0]])).hit,first)
  // Three to seven balls to a sheet of paper; balls stay in the water.
  assert(wear(.28,()=>0)*7>1&&wear(.7,()=>1)*3<1)
  for(let i=0;i<40;i++){const p=ballAt({phase:i,lane:.09,speed:.5},i);assert(Math.abs(p.x)<.98&&Math.abs(p.y)<.68)}
})

test('a visit rings the bell, bows and claps, and fortunes stay well formed', async () => {
  const {shrineVisit,draw,ranks}=await import('../src/shrine-visit.js')
  const {spots}=await import('../src/shrine.js')
  const log=[],queue=[],player={x:spots.offering.x,z:spots.offering.z,action:'idle'}
  const [basin,box,fortune]=shrineVisit({player,panel:(n)=>log.push(n),toast(){},gesture:id=>(log.push(id),true),
    shrine:{ring:()=>log.push('ring')},chime:()=>log.push('chime'),later:f=>queue.push(f)})
  assert.deepEqual([basin.label,box.label,fortune.label],['手を清める','お参りする','おみくじを引く'])
  box.use();queue.forEach(f=>f())
  assert.deepEqual(log,['bow','ring','chime','clap','bow'])
  log.length=queue.length=0;box.use();player.z-=6;queue.forEach(f=>f())
  assert.deepEqual(log,['bow','ring','chime'])
  const seen=new Set()
  for(let i=0;i<100;i++){const s=draw(()=>i/100);seen.add(s.rank);assert.equal(s.details.length,4);assert(s.line&&s.details.every(d=>d[1]))}
  assert.equal(seen.size,ranks.length)
})

test('the meadow opens off the shrine lane, with a brook to cross and two wells to sit by', async () => {
  const {northStreet}=await import('../src/north.js'),{shrineQuarter}=await import('../src/shrine.js'),{placeName}=await import('../src/shrine-plan.js')
  const {meadow,hill,bridge,wells,wellSize,stream,roads,lawn,waterLevel}=await import('../src/brook-plan.js')
  const {brook,mill}=await import('../src/town.js')
  const root=new T.Group(),layout=new Ground(),models=new Kit(root),core=town(models,layout,root)
  northStreet(models,layout,root,core.clockFace)
  const quarter=shrineQuarter(models,layout,root),lane=places.find(p=>p.id==='jinja')
  assert.deepEqual(destinations.slice(-4,-2),[brook,mill]);assert.equal(destinationOf({x:brook.x,z:brook.z,room:'jinja'}),brook)
  assert.equal(roomAt(brook.x,brook.z),'jinja');assert(walk(layout,{x:0,z:13},brook)&&walk(layout,brook,lane))
  assert.deepEqual([[-51.4,-47.8],[-51.4,-56],[-43.9,-60],[-43.9,-66],[-66,-68]].map(p=>placeName(...p)),['鰻道','小川','井戸A','井戸B','小川'])
  // Two people pass each other at the entrance, on the road and on the bridge.
  for(let z=-48;z>-53;z-=.2)assert(layout.can(-51.4,z,1.2),'gate '+z)
  for(const [i,r] of roads.entries())for(let n=1;n<r.length;n++)for(let t=0;t<=1;t+=.05){
    const x=r[n-1][0]+(r[n][0]-r[n-1][0])*t,z=r[n-1][1]+(r[n][1]-r[n-1][1])*t
    if(z<-50&&z>meadow.z0+1.1&&wells.every(w=>Math.hypot(x-w.x,z-w.z)>3.1))assert(layout.can(x,z,i?.75:1),'road '+i+' '+x.toFixed(1)+','+z.toFixed(1))
  }
  for(let x=-59;x<-52;x+=.1){assert(layout.can(x,bridge.z,.9),'bridge '+x);assert(Math.abs(height(x+.1,bridge.z)-height(x,bridge.z))<.1)}
  // The bridge is the only way over. The hill and the far meadow are reached by it.
  for(const [x,z] of stream)if(z<-51.2&&z>-76&&Math.abs(z-bridge.z)>1.05)assert(!layout.can(x,z),'water '+x+','+z)
  for(const p of [{x:hill.x,z:hill.z},{x:-74,z:-74},{x:-75,z:-69.2},{x:-46,z:-74.5}])assert(walk(layout,brook,p),p.x+','+p.z)
  assert(height(hill.x,hill.z)>meadow.level+1.4)
  // No cliff on dry land, and the brook lies below both banks and runs downhill.
  for(let x=meadow.x0+.4;x<meadow.x1-.4;x+=.35)for(let z=meadow.z0+.4;z<meadow.z1-.4;z+=.35)if(layout.can(x,z)){
    assert(x>-80&&z>-80&&roomAt(x,z)==='jinja')
    for(const [a,b] of [[.12,0],[0,.12]])if(layout.can(x+a,z+b))assert(Math.abs(height(x+a,z+b)-height(x,z))<.17,'step '+x+','+z)
  }
  for(let i=1;i<stream.length;i++){const [x,z]=stream[i];if(z<-52&&z>-76)assert(waterLevel(z)<lawn(x,z)-.08);assert(waterLevel(z)<=waterLevel(stream[i-1][1])+1e-9)}
  // Seats of the originals: three on the timber, one by the water, twelve round well A.
  const seats=layout.seats.slice(-20,-4),count=k=>seats.filter(s=>s.kind===k).length
  assert.deepEqual(['角材の腰掛け','水辺の石','折り畳み椅子'].map(count),[3,1,12])
  for(const s of seats)assert(layout.can(s.x,s.z)&&walk(layout,brook,s),s.kind+' '+s.x.toFixed(1)+','+s.z.toFixed(1))
  for(const [i,w] of wells.entries()){const r=i?1.95:3.1;assert(!layout.can(w.x,w.z)&&!layout.can(w.x-wellSize.outer-.2,w.z));for(let a=0;a<6.28;a+=.2)assert(walk(layout,brook,{x:w.x+r*Math.sin(a),z:w.z+r*Math.cos(a)}),w.name+' '+a.toFixed(1))}
  for(const [x,z] of [[-77,-68.5],[-60,-76.4],[-39.2,-62],[-60,-50.6],[-45,-50.6]])assert(!layout.can(x,z),x+','+z)
  // The drawing follows the season of the town, and only while it is in view.
  for(const s of ['夏','秋','冬','春']){quarter.tick(1,{x:-52,y:3,z:-56},0,s);assert.equal(quarter.brook.season,s)}
})
test('the fireworks can be watched from every place where they are announced',async()=>{
  const {riseFor,clearShare,standIn,rises}=await import('../src/show-view.js')
  const eyeAt=(x,z)=>({x:roomAt(x,z)==='hill'?Math.max(x,21.15):x,y:height(x,z)+1.67,z})
  // Arriving on the beach by the list of places, the shops of the harbour stand in the way.
  const beach=places.find(p=>p.id==='sea'),eye=eyeAt(beach.x,beach.z)
  assert.ok(clearShare(g,eye)<.3)
  assert.equal(clearShare(g,{...eye,y:eye.y+riseFor(g,eye)}),1)
  // The lookout keeps its own view.
  const hill=places.find(p=>p.id==='hill')
  assert.equal(riseFor(g,eyeAt(hill.x,hill.z)),0)
  let seen=0
  for(let x=11.5;x<62;x+=1.5)for(let z=-40;z<46;z+=1.5){
    if(!['sea','hill','island'].includes(roomAt(x,z))||!g.can(x,z,.29))continue
    const stand=standIn({x,z,room:roomAt(x,z)})??{x,z},from=eyeAt(stand.x,stand.z),up=riseFor(g,from)
    assert.ok(rises.includes(up)&&clearShare(g,{...from,y:from.y+up})>.85,x+' '+z+' up '+up)
    seen++
  }
  assert.ok(seen>500)
  // Neither the vault under the lookout nor the tower can be looked out of.
  assert.equal(roomAt(standIn({x:16.5,z:3,under:true,room:'sea'}).x,3.32),'hill')
  assert.ok(standIn({x:55,z:-26.4,room:'island'}).z> -21)
  assert.equal(standIn({x:55,z:-22,room:'island'}),null)
})
test('darts at bar 774: the lane is free, the thrower stands clear and nothing else has moved',async()=>{
  const {originRoom}=await import('../src/origin-rooms.js'),{lane}=await import('../src/origin-halls.js'),{line}=await import('../src/darts-corner.js'),{rooms}=await import('../src/room-list.js')
  const plan=rooms[10],r=originRoom(new T.Group(),plan),g=r.ground,link=r.links.find(l=>l.game==='darts'),{unit,stand,seat}=r.machines[link.at]
  assert.equal(g.seats.length,plan.count)
  assert.equal(seat,null)
  // From the wall to behind the line there is room for two side by side.
  for(let x=2;x<4;x+=.1)for(const d of [-.55,0,.55])assert(g.can(x,lane.z-90+d,.29),x+' '+d)
  for(const d of [0,.62,-.62])assert(g.can(stand.x,stand.z+d,.29),'thrower '+d)
  assert(stand.x<4.5-line&&stand.x>4.5-line-.6,'just behind the line')
  assert(g.route(r.start,link).length,'the way from the stairs')
  assert(Math.hypot(link.x-stand.x,link.z-stand.z)<1.2)
  // A whole turn on the board: darts fly, stick, light their bed and are pulled out.
  unit.toss(0,0,10,103,1,{x:.1,y:1.5,z:1.2})
  assert(unit.flying(1.1));unit.tick(1.1);unit.tick(1.5);assert(!unit.flying(1.5))
  unit.flash({n:20,times:3},1.5);unit.hint([{n:16,times:2},{n:8,times:1},{n:25,times:2}]);unit.aim({x:0,y:0},20,.001,true);unit.tick(1.7)
  unit.clear();r.dispose()
})
