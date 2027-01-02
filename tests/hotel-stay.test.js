import test from 'node:test'
import assert from 'node:assert/strict'

const kept = new Map(), elements = {}
globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: k => kept.delete(k) }
globalThis.Path2D = class { constructor() { return new Proxy(this, { get: () => () => {} }) } }
globalThis.document = {
  getElementById: id => elements[id] ??= {},
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }) }),
}
const { T } = await import('../src/art.js')
const { originRoom } = await import('../src/origin-rooms.js')
const { boundsFor, hotelRoom, isStay, rooms, streetExit } = await import('../src/room-list.js')
const plan = await import('../src/hotel-stay-plan.js')
const { carry, sweep } = await import('../src/hotel-window.js'), town = await import('../src/hotel-plan.js')
const { desk, lift, keyOf } = await import('../src/hotel-lift.js')
const { bathing } = await import('../src/outfit.js')
const { createOrbit } = await import('../src/camera.js')
const { loadModel } = await import('../tools/model.mjs')

const { stays } = plan
const made = stays.map(s => { const room = originRoom(new T.Group(), rooms[s.room]); return { s, room, g: room.ground } })
const reach = (g, from, p) => { const r = g.route(from, p), end = r.at(-1) ?? from; return Math.hypot(end.x - p.x, end.z - p.z) < .1 && r.every(q => g.can(q.x, q.z, .2)) }

test('four guest rooms follow the ground floor in the list that the server reads too', () => {
  assert.deepEqual(stays.map(s => s.room), [42, 43, 44, 45])
  for (const s of stays) {
    assert.equal(rooms[s.room].name, s.name)
    assert.ok(isStay(s.room) && boundsFor('door' + (60 + s.room)))
    assert.equal(streetExit(s.room, [{ index: hotelRoom, name: 'door' }])?.index, hotelRoom, 'whoever leaves stands before the hotel')
  }
  assert.ok(!isStay(hotelRoom) && !isStay(hotelRoom + 5))
})

test('every bed, chair, lamp and door can be walked to, with the paper doors open and closed', () => {
  for (const { s, room, g } of made) for (const shut of s.id === '204' ? [false, true, false] : [false]) {
    if (s.id === '204' && shut !== room.stay.state.shoji) { const link = room.links.find(l => l.label.includes('障子')); link.act({ again() {} }); assert.equal(room.stay.state.shoji, shut) }
    const { start } = room
    assert.ok(g.can(start.x, start.z), s.id + ' start')
    assert.equal(g.seats.length, s.seats.length)
    for (const q of [...g.seats, ...room.links]) { const name = [s.id, shut ? 'shut' : '', q.kind ?? q.label].join(' '); assert.ok(g.can(q.x, q.z), 'stand at ' + name); assert.ok(reach(g, start, q), 'walk to ' + name) }
  }
})

test('nobody walks through the walls, the glass or a closed paper door', () => {
  for (const { s, g } of made) {
    const can = (x, y) => { const p = plan.toRoom(s, x, y); return g.can(p.x, p.z - 90) }
    for (const [x, y] of [[s.walls[0] - .2, 2], [0, s.walls[2] - .2]]) assert.ok(!can(x, y), s.id + ' ' + [x, y])
    if (s.glass) assert.ok(!can(-1.9, s.glass), s.id + ' glass')
  }
  const s = stays[1]
  let closed = 0
  for (let i = 0; i < plan.halves; i++) { const [x, y] = plan.oval(Math.PI / 2 * (i + .5) / plan.halves, plan.bow.deep); if (plan.onFloor(s, x, y, .2, false) && !plan.onFloor(s, x, y, .2, true)) closed++ }
  assert.ok(closed >= 4, 'the doors close ' + closed + ' ways')
})

test('the eye stays below the ceiling and within the walls', () => {
  const look = new T.Vector3(), eye = new T.Vector3()
  for (const { s, room, g } of made) for (const q of [...g.seats, room.start]) for (let i = 0; i < 16; i++) for (const pitch of [.05, .5]) {
    const yaw = i * Math.PI / 8, zoom = 5.4
    look.set(q.x, 1.1, q.z)
    eye.set(q.x + Math.sin(yaw) * zoom * Math.cos(pitch), 1.2 + zoom * Math.sin(pitch), q.z + Math.cos(yaw) * zoom * Math.cos(pitch))
    eye.y = Math.min(eye.y, room.above(q.x, q.z, eye))
    createOrbit()(g, look, eye, .016)
    assert.ok(eye.y < 3.2 && eye.distanceTo(look) > .8, s.id)
    const at = plan.fromRoom(s, eye.x, eye.z + 90)
    assert.ok(at.x > s.walls[0] && at.x < s.walls[1] && at.y > s.walls[2], s.id + ' ' + [at.x, at.y].map(n => n.toFixed(2)))
    if (s.areas && at.y < (s.glass ?? 5.3)) assert.ok(eye.y < s.H, s.id + ' below the ceiling')
  }
})

test('over the terrace the eye stays under the floor above, and rises only out in the open', () => {
  for (const { s, room } of made) {
    const round = !s.areas, edge = round ? plan.brim.b : Math.max(...s.areas.map(a => a[3])), high = y => { const p = plan.toRoom(s, 1, y); return room.above(0, 0, { x: p.x, z: p.z - 90 }) }
    let last = high(1)
    for (let y = 1; y < edge + 5; y += .1) {
      const h = high(y)
      if (y < edge - .5) assert.ok(h < s.H, s.id + ' ' + y.toFixed(1) + ' ' + h)
      assert.ok(h <= 3.1001 && Math.abs(h - last) < .2, s.id + ' no jump at ' + y.toFixed(1))
      last = h
    }
    assert.ok(Math.abs(last - 3.1) < .01, s.id + ' ' + last)
  }
})

const place = (u, v) => ({ ...town.toTown(u, v), floor: town.floor })
test('the windows show the town before anybody has been in a guest room', async () => {
  const { material } = await import('../src/hotel-window.js')
  assert.equal(new T.ShaderMaterial(material).uniforms.frame.value.w, 0)
})

test('each room looks out at the real town from its own place in the house', () => {
  const seen = new Set()
  for (const s of stays) {
    const shift = new T.Vector3(-s.mid[0], 0, s.mid[1] - 90), way = carry(place, shift, s.house), p = plan.toRoom(s, ...s.eye)
    const at = new T.Vector3(p.x, 1.5, p.z - 90).applyMatrix4(way), right = town.toTown(s.eye[0] + s.house.u, s.eye[1] + s.house.v)
    assert.ok(Math.hypot(at.x - right.x, at.z - right.z) < 1e-6 && Math.abs(at.y - (1.5 + town.floor + s.house.up)) < 1e-6, s.id)
    assert.ok(Math.abs(way.determinant() - 1) < 1e-6, 'neither larger nor mirrored')
    // A step towards the glass is a step towards the sea in the town as well.
    const q = new T.Vector3(p.x, 1.5, p.z - 91).applyMatrix4(way), on = town.toHouse(q.x, q.z)
    assert.ok(Math.abs(on.v - s.eye[1] - s.house.v - 1) < 1e-6)
    seen.add(at.toArray().map(n => n.toFixed(1)).join())
  }
  assert.equal(seen.size, 4)
})

test('there is no end to the view, however far one bends over the wall', () => {
  for (const s of stays) {
    const mesh = new T.Mesh(sweep(s.eye), new T.MeshBasicMaterial({ side: T.DoubleSide })), ray = new T.Raycaster()
    for (let a = 10; a <= 170; a += 20) for (const down of [-.6, 0, .5, 1, 1.3]) {
      const t = a * Math.PI / 180
      ray.set(new T.Vector3(s.eye[0], 1.5, -s.eye[1]), new T.Vector3(Math.cos(t) * Math.cos(down), -Math.sin(down), -Math.sin(t) * Math.cos(down)))
      assert.ok(ray.intersectObject(mesh).length, s.id + ' ' + a + ' ' + down)
    }
  }
})

test('a key is kept, shown first in the lift, and can be given back', () => {
  let html = '', went, down = 0, said
  const io = { panel: (_, h) => { html = h }, modal: { close() {} }, toast: t => { said = t }, visit: r => { went = r }, lobby: () => down++ }
  const press = dataset => elements.stayList.onclick({ target: { closest: () => ({ dataset }) } })
  desk(io)
  for (const s of stays) assert.ok(html.includes(s.name))
  press({ stay: '301' })
  assert.equal(keyOf()?.id, '301')
  assert.match(said, /301/)
  lift(io)
  assert.ok(html.indexOf('data-stay="301"') < html.indexOf('data-stay="501"'), 'its own room comes first')
  assert.ok(!html.includes('ロビー'), 'one is in the lobby already')
  press({ stay: '204' })
  assert.equal(went, 43)
  lift(io, stays[0])
  assert.ok(!html.includes('data-stay="202"') && html.includes('ロビー'))
  press({ act: 'ground' })
  assert.equal(down, 1)
  desk(io)
  press({ act: 'back' })
  assert.equal(keyOf(), undefined)
  kept.set('gikorave-3d2.hotel.key.v1', 'nonsense')
  assert.equal(keyOf(), undefined)
})

test('the lamp goes out and on again, and a new visit finds the room as it should be', () => {
  for (const { s, room } of made) {
    const link = room.links.find(l => l.label.includes('灯り'))
    link.act({ again() {} })
    assert.equal(room.stay.state.lamp, false)
    assert.equal(link.label, '灯りをつける')
    originRoom(new T.Group(), rooms[s.room])
    assert.equal(room.stay.state.lamp, true)
  }
})

test('everybody finds a place: no seat is taken by whoever sits in the next one', () => {
  for (const { s, g } of made) for (const [i, a] of g.seats.entries()) for (const b of g.seats.slice(i + 1)) if (!/ソファー/.test(a.kind + b.kind)) assert.ok(Math.hypot(a.center.x - b.center.x, a.center.z - b.center.z) >= .81, s.id + ' ' + a.kind + ' ' + b.kind)
})

test('one bathes without the clothes of the street', () => {
  const s = stays[3]
  assert.equal(s.seats.filter(q => q.bath).length, 3)
  const own = [1, 0, 2, 1, 0, 0, 0, 0], suit = bathing(own)
  assert.notDeepEqual(suit, own)
  assert.deepEqual(own, [1, 0, 2, 1, 0, 0, 0, 0], 'what one wears is kept')
})

test('everything here has an English of its own', async () => {
  const { learn, english } = await import('../src/english.js')
  learn((await import('../src/english-town.js')).default)
  const all = ['部屋の鍵', '部屋の鍵を受け取る', 'ロビー', '鍵を返す', '鍵を返しました', '鍵を受け取りました', 'どのお部屋も無料です。鍵を受け取ると、エレベーターで先頭に出ます。', 'ほかのお部屋は、いま準備中です', '受付・レストラン・バー・庭', '1階', '5階', 'エレベーター']
  for (const { s, room } of made) all.push(s.name, s.about, s.name + 'の鍵を受け取りました', ...room.links.map(l => l.label), ...plan.things[s.id].flatMap(t => t.label), ...s.seats.flatMap(q => [q.kind, q.kind + 'に座る']))
  for (const t of new Set(all)) if (t !== '鍵を受け取りました') assert.doesNotMatch(english(t), /[ぁ-んァ-ヶ一-龠]/, t)
})

test('a guest room is lighter than the ground floor', async () => {
  for (const s of stays) {
    let n = 0
    for (const part of ['', '-soft', '-glass']) n += (await loadModel('hotel-stay-' + s.id + part)).reduce((a, p) => a + p.indices.length / 3, 0)
    assert.ok(n > 8000 && n < 60000, s.id + ' ' + n)
  }
})

test('the cut for a guest room takes its whole terrace out of the house, and no piece of the next one', async () => {
  const { edge, front, round, row, tower } = await import('../src/hotel-plan.js'), { balcony, brim, side, stays } = await import('../src/hotel-stay-plan.js')
  // 204: the house draws the round terrace larger than the room does.
  const bow = stays.find(s => s.id === '204'), rim = edge(2, round[2]).map(([u, v]) => [u, v])
  assert.ok(rim.length)
  for (let i = 0; i <= 24; i++) {
    const t = Math.PI / 2 * i / 24, b = front[2] + row.step * (row.rooms - 1) - row.cv
    assert.ok(balcony(bow, round[2] * Math.sin(t) * .999 + .001, b * Math.cos(t), 1), 'left standing at ' + t)
  }
  assert.ok(brim.a < round[1] && side < .5)
  // The straight rooms: the wall between two terraces goes with the room, what lies behind it stays.
  for (const s of stays.filter(s => s.areas)) {
    assert.ok(balcony(s, s.walls[0] - .1, 8, 1) && balcony(s, s.walls[1] + .1, 8, 1) && !balcony(s, s.walls[1] + .6, 8, 1) && !balcony(s, 0, 8, -2) && !balcony(s, 0, 8, 3), s.id)
    const bay = Math.floor((s.house.u + s.walls[1] - .1 - row.u0) / row.wide), reach = front[s.floor] + row.step * bay - s.house.v
    assert.ok(bay >= 0 && bay < row.rooms && reach > Math.max(...s.areas.map(a => a[3])), s.id + ' reaches ' + reach)
  }
  assert.ok(tower.radius < 7.2)
})

test('the door of 202 and the front of its berth look into the room: the game does not draw the back of a face', async () => {
  const parts = await loadModel('hotel-stay-202'), share = { door: [2, -60, -1], berth: [0, -780, 1] }, area = {}
  // The model stands x, up, landwards, in millimetres. Each panel: its axis, where it stands, the way its front looks.
  for (const [name, [axis, where, way]] of Object.entries(share)) {
    area[name] = [0, 0]
    for (const { mm, indices } of parts) for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map(k => mm.slice(indices[i + k] * 3, indices[i + k] * 3 + 3))
      if ([a, b, c].some(p => Math.abs(p[axis] - where) > 1 || name === 'door' && (p[0] < 815 || p[0] > 1685))) continue
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3], s = ((b[u] - a[u]) * (c[v] - a[v]) - (b[v] - a[v]) * (c[u] - a[u])) / 2e6 * way
      area[name][s > 0 ? 0 : 1] += Math.abs(s)
    }
  }
  assert.ok(area.door[0] > 1.6 && area.door[1] < .05, 'door ' + area.door)
  assert.ok(area.berth[0] > 1.5 && area.berth[1] < .05, 'berth ' + area.berth)
})
