import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Path2D = class { constructor() { return new Proxy(this, { get: () => () => {} }) } }
globalThis.document = {
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }) }),
}
const { T, Kit } = await import('../src/art.js')
const { Ground, height, places } = await import('../src/town.js')
const { town } = await import('../src/plaza.js')
const { southStreet } = await import('../src/south-street.js')
const { hotel } = await import('../src/hotel.js')
const { originRoom } = await import('../src/origin-rooms.js')
const { rooms, hotelRoom, streetExit } = await import('../src/room-list.js')
const { shopStaff, crews } = await import('../src/shop-staff.js')
const { menus, cellar } = await import('../src/orders.js')
const { placeFor } = await import('../src/bar-plan.js')
const plan = await import('../src/hotel-ground-plan.js')
const outside = await import('../src/hotel-plan.js')
const { loadModel } = await import('../tools/model.mjs')
const { createOrbit } = await import('../src/camera.js')
const { walksUp } = await import('../src/seat-click.js')

const group = new T.Group(), room = originRoom(group, rooms[hotelRoom]), { ground: g, start } = room
const reach = (from, p) => { const r = g.route(from, p), end = r.at(-1) ?? from; return Math.hypot(end.x - p.x, end.z - p.z) < .1 && r.every(q => g.can(q.x, q.z, .24)) }
const spot = (u, v) => { const p = plan.toRoom(u, v); return { x: p.x, z: p.z - 90 } }

test('the ground floor is room 41, and its doors, lifts and seats can be walked to', () => {
  assert.equal(hotelRoom, 41)
  assert.equal(rooms[41].name, 'ギコシーサイドホテル 1階')
  assert.ok(g.can(start.x, start.z))
  assert.deepEqual(room.links.map(l => l.label), ['外に出る', 'テラスに出る', '庭とプールに出る', '部屋の鍵を受け取る', 'エレベーターを呼ぶ', 'エレベーターを呼ぶ'])
  for (const l of room.links) { assert.ok(g.can(l.x, l.z), 'stand at ' + l.label); assert.ok(reach(start, l), 'walk to ' + l.label); assert.ok(reach(l, start), 'and back from ' + l.label) }
  assert.equal(g.seats.length, plan.seats.length)
  for (const s of g.seats) { assert.ok(g.can(s.x, s.z), s.kind + ' ' + [s.x, s.z]); assert.ok(reach(start, s), s.kind + ' ' + [s.x, s.z]) }
  assert.equal(new Set(g.seats.map(s => s.kind)).size, 7)
})

test('nobody walks through the glass, the drum, the desk, the kitchen, the fire or the bar', () => {
  for (const [u, v] of [[0, -2.2], [0, .5], [14, -3.4], [14, -4.8], [18.6, -5.1], [27.42, -3.35], [29.7, -10.1], [14, 6], [24, -8], [-5.6, 0], [34, -4]]) { const p = spot(u, v); assert.ok(!g.can(p.x, p.z), u + ',' + v) }
  // The way from the lobby to the bar is wide enough for two.
  for (const [u, v] of [[5.3, .1], [9, -1.75], [14, -1.75], [20, -1.75], [23.4, -2]]) { const p = spot(u, v); assert.ok(g.can(p.x, p.z, .45), u + ',' + v) }
})

// Somebody who is r wide to each side still gets from a to b.
const passes = (can, [u0, v0], [u1, v1], r) => {
  const s = .1, id = (i, j) => i + ',' + j, at = (i, j) => can(u0 + i * s, v0 + j * s, r), end = id(Math.round((u1 - u0) / s), Math.round((v1 - v0) / s)), todo = [[0, 0]], seen = new Set([id(0, 0)])
  if (!at(0, 0)) return false
  for (const [i, j] of todo) { if (id(i, j) === end) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = id(i + a, j + b); if (!seen.has(n) && at(i + a, j + b)) { seen.add(n); todo.push([i + a, j + b]) } } }
  return false
}
test('the ways between the chairs are broad, and a tap on a chair from afar only leads up to it', () => {
  const can = (u, v, r) => { const p = spot(u, v); return g.can(p.x, p.z, r) }
  for (const [name, a, b] of [['along the counter', [4.6, -.9], [24, -1.5]], ['round the fire to the bar', [24, -1.2], [29.7, -8.6]], ['along the glass to the bar', [26, 1.4], [30.6, -5]]]) assert.ok(passes(can, a, b, .5), name)
  const chair = g.seats[0], beside = { x: chair.x + .3, z: chair.z }, afar = { x: chair.x + 3, z: chair.z }
  assert.ok(g.seats.every(s => s.calm))
  assert.ok(walksUp(chair, afar, false) && walksUp(chair, beside, true), 'only walks')
  assert.ok(!walksUp(chair, beside, false), 'sits down')
  assert.ok(!walksUp({ ...chair, calm: false }, afar, true), 'elsewhere one tap is enough')
})

test('at both counters the body of whoever sits there is clear of the stone', () => {
  const people = plan.seats.filter(s => s.kind === 'カウンター席' || s.kind === 'バーの席')
  assert.equal(people.length, 16)
  for (const s of people) {
    const gap = s.kind === 'バーの席' ? Math.hypot(s.u - plan.bar.u, s.v - plan.bar.v) - plan.bar.r1 : s.v - (plan.kitchen.front + .05)
    assert.ok(gap > .45 && gap < .75, s.kind + ' ' + gap)
  }
})

test('the eye stays below the ceilings', () => {
  const high = (u, v) => { const p = spot(u, v); return room.above(p.x, p.z) }
  assert.ok(high(-1, 2) > 6 && high(-1, 2) < plan.lobby.top)
  assert.ok(high(14, 0) < plan.H && high(28, -4) < plan.H)
})

test('the camera never leaves through a ceiling or into the gallery, however it is turned', () => {
  let views = 0, shortest = 9
  const look = new T.Vector3(), eye = new T.Vector3(), from = []
  for (let u = -5; u < 33; u += .7) for (let v = -12; v < 5; v += .7) { const p = spot(u, v); if (g.can(p.x, p.z, .24)) from.push([u, v, p]) }
  for (const [u, v] of [[4.02, -1.6], [4.65, -1.6], [5.28, -1.6], [5.7, -1.9]]) from.push([u, v, spot(u, v)])
  for (const [u, v, p] of from) for (const pitch of [.05, .6]) for (const zoom of [4, 6.3]) for (let i = 0; i < 12; i++) {
    const yaw = i * Math.PI / 6, run = zoom * Math.cos(pitch)
    look.set(p.x, 1.1, p.z)
    eye.set(p.x + Math.sin(yaw) * run, Math.min(1.2 + zoom * Math.sin(pitch), room.above(p.x, p.z)), p.z + Math.cos(yaw) * run)
    createOrbit()(g, look, eye, .016)
    const at = plan.fromRoom(eye.x, eye.z + 90), told = [u, v, pitch, zoom, i].map(n => +n.toFixed(2)) + ' -> ' + [at.u, at.v, eye.y].map(n => n.toFixed(2))
    // Beyond the glass there is only the picture of the town: from there the room would hang in the dark.
    assert.ok(Math.hypot(at.u, at.v) < plan.lobby.r || plan.indoors(at.u, at.v) || plan.onFloor(at.u, at.v, -.1), 'outside: ' + told)
    for (const [u0, u1, v0, v1, y0] of plan.slabs) assert.ok(!(at.u > u0 && at.u < u1 && at.v > v0 && at.v < v1 && eye.y > y0), told)
    views++
    shortest = Math.min(shortest, eye.distanceTo(look))
  }
  assert.ok(views > 10000 && shortest > .9, views + ' views, the nearest ' + shortest.toFixed(2))
})

test('the eye never hops while the view is turned', () => {
  const look = new T.Vector3(), eye = new T.Vector3(), was = new T.Vector3()
  for (const [u, v] of [[4.4, -1.7], [-3.6, 2.2], [12, 2.4], [29, 0], [2.2, 4]]) for (const tall of [false, true]) {
    const p = spot(u, v), orbit = createOrbit()
    let most = 0
    for (let i = 0; i <= 420; i++) {
      const yaw = i * .016, run = 6.1 * Math.cos(.3)
      look.set(p.x, 1.1, p.z)
      eye.set(p.x + Math.sin(yaw) * run, Math.min(1.2 + 6.1 * Math.sin(.3), room.above(p.x, p.z)), p.z + Math.cos(yaw) * run)
      orbit(g, look, eye, 1 / 60, tall)
      if (i) most = Math.max(most, eye.distanceTo(was))
      was.copy(eye)
    }
    assert.ok(most < .75, [u, v, tall] + ': ' + most.toFixed(2) + ' m in one picture')
  }
})

test('the same doors stand outside, and whoever leaves stands on the terrace', () => {
  const root = new T.Group(), yard = new Ground(), k = new Kit(root)
  town(k, yard, root)
  southStreet(k, yard, root)
  const { doors } = hotel(k, yard, root)
  assert.deepEqual(doors.map(d => d.name), ['ギコシーサイドホテル', 'ギコシーサイドホテル テラスの扉', 'ギコシーサイドホテル 庭の扉'])
  assert.equal(doors[0].index, 41)
  for (const d of doors) {
    assert.ok(yard.can(d.x, d.z), d.name)
    const end = yard.route(places[0], d).at(-1)
    assert.ok(Math.hypot(end.x - d.x, end.z - d.z) < .45, 'from the fountain to ' + d.name)
    assert.ok(Math.abs(height(d.x, d.z) - outside.floor) < .01, d.name)
    // Whoever comes out looks away from the house.
    const ahead = { x: d.x + .8 * Math.sin(d.yaw), z: d.z + .8 * Math.cos(d.yaw) }
    assert.ok(yard.can(ahead.x, ahead.z) && !yard.can(d.x - 1.6 * Math.sin(d.yaw), d.z - 1.6 * Math.cos(d.yaw)), 'the way out of ' + d.name)
    if (d.arrive) { assert.ok(g.can(d.arrive.x, d.arrive.z), d.name); assert.ok(reach(d.arrive, start), d.name) }
  }
  assert.equal(streetExit(41, doors)?.index, 41)
})

test('five people work here, each where the work is, and orders are taken beside them', () => {
  const staff = shopStaff(new Ground())
  assert.deepEqual(crews[41].map(c => c.name), ['しおり', 'ルカ', 'マルコ', 'レイ'])
  assert.ok(staff.people.some(p => p.name === 'トーマ'))
  staff.enter(41, g, group)
  g.grid = null // in the town the ways are looked for once the staff are in their places
  const indoor = staff.people.filter(p => p.indoor)
  assert.equal(indoor.filter(p => !p.hidden).length, 4)
  for (const p of indoor) assert.ok(Math.abs(p.z + 90) < 12 && Math.abs(p.x) < 20, p.name)
  staff.leave()
  assert.ok(indoor.every(p => p.hidden))
  // With the staff in their places every seat can still be reached.
  for (const s of g.seats) assert.ok(reach(start, s), s.kind + ' ' + [s.x, s.z])
  const at = (u, v) => { const p = spot(u, v); return room.counter(p.x, p.z) }
  assert.equal(at(0, 2), '')
  assert.equal(at(12, -2), 'ホテルのレストラン')
  assert.equal(at(29, -8), 'ホテルのバー')
  for (const n of ['ホテルのレストラン', 'ホテルのバー']) assert.ok(menus[n].length >= 3, n)
  assert.equal(cellar.ホテルのバー.length, 4)
  const stool = plan.barStools[2], p = plan.toRoom(stool.u, stool.v)
  assert.ok(placeFor(41, p.x, p.z - 90), 'a glass finds its place on the counter')
})

test('everything here has an English of its own', async () => {
  const { learn, english } = await import('../src/english.js')
  learn((await import('../src/english-town.js')).default)
  const all = [rooms[41].name, ...room.links.map(l => l.label), 'ホテルの中へ', 'ほかのお部屋は、いま準備中です', ...plan.seats.map(s => s.kind), ...crews[41].flatMap(c => [c.name, c.line]), 'トーマ']
  for (const n of ['ホテルのレストラン', 'ホテルのバー']) all.push(n, ...menus[n].map(m => m[0]))
  for (const [name, , what] of cellar.ホテルのバー) all.push(name, what)
  for (const t of all) assert.doesNotMatch(english(t), /[ぁ-んァ-ヶ一-龠]/, t)
})

test('the hands over the lifts go from floor to floor and rest there', () => {
  for (const k of [0, 1]) {
    let rest = 0
    for (let t = 0; t < 400000; t += 500) { const f = plan.liftFloor(t, k), n = plan.liftFloor(t + 500, k); assert.ok(f >= 1 && f <= 5); assert.ok(Math.abs(n - f) < 1); if (f === n && Number.isInteger(f)) rest++ }
    assert.ok(rest > 400, 'rests ' + rest)
  }
})

test('the ground floor weighs little enough for a phone', async () => {
  const size = {}
  for (const n of ['lobby', 'dining', 'lounge', 'soft', 'drops', 'wings', 'pan', 'glass']) size[n] = (await loadModel('hotel-in-' + n)).reduce((a, p) => a + p.indices.length / 3, 0)
  assert.ok(size.dining + size.soft + size.glass < 60000, JSON.stringify(size))
  assert.ok(Object.values(size).reduce((a, b) => a + b) < 120000, JSON.stringify(size))
})
