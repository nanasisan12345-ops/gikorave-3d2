import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

globalThis.Path2D = class {}
globalThis.document = {
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }) }),
}
const { T, Kit } = await import('../src/art.js')
const { Ground, destinationOf, destinations, height, places, roomAt } = await import('../src/town.js')
const { town } = await import('../src/plaza.js')
const { southStreet } = await import('../src/south-street.js')
const { hotel, greenery, grove } = await import('../src/hotel.js')
const plan = await import('../src/hotel-plan.js')
const { areaName, areaOf } = await import('../src/chat-area.js')
const { rideable } = await import('../src/bicycle-plan.js')
const { strandAt, waterAt } = await import('../src/swimming.js')
const { loadModel, richNames } = await import('../tools/model.mjs')
const { clearShare, riseFor } = await import('../src/show-view.js')
const { toTown, floor, deckLevel, hotelPlace, loungers, cabanas, benches, portPoint } = plan

const root = new T.Group(), g = new Ground(), k = new Kit(root)
town(k, g, root)
southStreet(k, g, root)
const before = g.seats.length, resort = hotel(k, g, root), seats = g.seats.slice(before)
const way = (from, to) => { const r = g.route(from, to), end = r.at(-1); return !!end && Math.hypot(end.x - to.x, end.z - to.z) < .45 && r.every(p => g.can(p.x, p.z, .3)) }
const spots = { door: toTown(...portPoint(0, -2.2)), terrace: toTown(20, 6), corner: toTown(31.6, 1), grass: toTown(32.6, 9), pool: toTown(18.6, 13.7), rim: toTown(33, 12.9) }

test('one walks from the street, the beach and the fountain to every part of the garden, and back', () => {
  for (const from of [places[0], { x: -20, z: 64 }, { x: 20, z: 40 }]) assert.ok(way(from, hotelPlace), JSON.stringify(from))
  for (const [name, to] of Object.entries(spots)) {
    assert.ok(g.can(to.x, to.z), name)
    assert.ok(way(hotelPlace, to), 'to ' + name)
    assert.ok(way(to, hotelPlace), 'from ' + name)
    assert.equal(roomAt(to.x, to.z), 'sea', name)
    assert.equal(destinationOf({ room: 'sea', ...to }), hotelPlace, name)
  }
  assert.ok(destinations.includes(hotelPlace))
  // Not through the house, the pools, the hedge of the gardens or over the edge.
  for (const [u, v] of [[0, 0], [12, -3], [20, -8], [18, 17.4], [16, 11.2], [40, 20]]) { const p = toTown(u, v); assert.ok(!g.can(p.x, p.z), u + ',' + v) }
})

// Somebody who is r wide to each side still gets from a to b.
const passes = (can, [u0, v0], [u1, v1], r) => {
  const s = .1, id = (i, j) => i + ',' + j, at = (i, j) => can(u0 + i * s, v0 + j * s, r), end = id(Math.round((u1 - u0) / s), Math.round((v1 - v0) / s)), todo = [[0, 0]], seen = new Set([id(0, 0)])
  if (!at(0, 0)) return false
  for (const [i, j] of todo) { if (id(i, j) === end) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = id(i + a, j + b); if (!seen.has(n) && at(i + a, j + b)) { seen.add(n); todo.push([i + a, j + b]) } } }
  return false
}
test('there is room to stroll round the pool, over the stones and past the pavilions', () => {
  const can = (u, v, r) => { const p = toTown(u, v); return g.can(p.x, p.z, r) }
  for (const [name, a, b] of [['the pool, all along', [7, 15.5], [31, 15.4]], ['its west end', [7.2, 15.5], [7.2, 18.6]], ['the first stones', [10.8, 5.4], [10.8, 15.4]], ['the second stones', [20.9, 6.4], [20.9, 15.4]]]) assert.ok(passes(can, a, b, .55), name)
  assert.ok(passes(can, [30.4, 15.4], [34.4, 2.6], .4), 'the lawn and the pavilions')
})

test('the entrance is wide open to the south street', () => {
  const can = (x, z, r) => g.can(x, z, r)
  // Straight from the roadway to the steps, ten metres of free paving side by side.
  for (let x = -.9; x <= 8.7; x += .4) for (let z = 66; z < 76.8; z += .2) assert.ok(can(x, z, .3) || Math.hypot(x - 9.2, z - 67.65) < .8, x.toFixed(1) + ',' + z.toFixed(1))
  const door = toTown(...portPoint(0, -2.2)), street = { x: 4.8, z: 65 }, line = g.route(street, door)
  assert.ok(way(street, door) && way(door, street))
  assert.ok(line.every(p => Math.abs(p.x - 4.4) < 1.6), 'straight ahead')
  assert.ok(passes(can, [4.8, 65.2], [4.2, 79], .7))
  // It is the street until the drive begins, for the server too.
  assert.equal(roomAt(4, 72), 'street'); assert.equal(roomAt(4.2, 79), 'sea'); assert.equal(height(4, 72), 0)
  assert.ok(rideable({ x: 4, z: 72, room: 'street' }))
})

test('nobody gets stuck at the edge of the stepping stones or of the pool', () => {
  const walk = (u, v, a, seconds = 4) => { const p = { ...toTown(u, v), room: 'sea' }, d = toTown(Math.sin(a), Math.cos(a)), o = toTown(0, 0); for (let i = 0; i < seconds * 50; i++) g.advance(p, (d.x - o.x) * .0736, (d.z - o.z) * .0736); return plan.toHouse(p.x, p.z) }
  for (const u of [10.2, 10.8, 11.4, 20.3, 20.9, 21.5]) for (const a of [-.45, -.25, 0, .25, .45]) { const at = walk(u, 6.9, a); assert.ok(at.v > 13, [u, a, at.u.toFixed(1), at.v.toFixed(1)].join()) }
  for (const a of [1.2, 1.4, 1.57]) assert.ok(walk(8.2, 15.2, a, 7).u > 24, 'along the pool ' + a)
})

test('the steps lead up to the door without a seam', () => {
  const a = 118 * Math.PI / 180
  for (let q = 7; q < 9; q += .02) for (const b of [-1.5, -.6, 0, .6, 1.5]) { const p = toTown(q * Math.cos(a) - b * Math.sin(a), q * Math.sin(a) + b * Math.cos(a)); assert.ok(g.can(p.x, p.z), q.toFixed(2) + ' ' + b) }
})

test('nobody steps from one height to another without stairs', () => {
  assert.equal(height(spots.terrace.x, spots.terrace.z), floor)
  assert.equal(height(spots.pool.x, spots.pool.z), deckLevel)
  let last
  const line = g.route(hotelPlace, spots.terrace)
  for (let i = 1; i < line.length; i++) for (let t = 0; t <= 1; t += .1) {
    const y = height(line[i - 1].x + (line[i].x - line[i - 1].x) * t, line[i - 1].z + (line[i].z - line[i - 1].z) * t)
    if (last !== undefined) assert.ok(Math.abs(y - last) < .25, i + ' ' + y)
    last = y
  }
  for (let x = -20; x < 46; x += .25) for (let z = 66; z < 118; z += .25) if (plan.onHotel(x, z, .3) && g.can(x, z))
    for (const [a, b] of [[.25, 0], [0, .25]]) if (g.can(x + a, z + b)) assert.ok(Math.abs(height(x, z) - height(x + a, z + b)) < .2, x + ',' + z)
})

test('loungers, pavilions and benches can be reached and used, and come after all other seats', () => {
  assert.equal(seats.length, (loungers.length + cabanas.length + benches.length) * 2)
  assert.ok(g.seats.length < 1000)
  for (const s of seats) {
    const at = s.flank ?? s
    assert.ok(g.can(at.x, at.z), s.kind + ' ' + [at.x, at.z])
    assert.ok(way(hotelPlace, at), s.kind)
  }
})

test('whoever lies by the pool can look all round without a jump, and is not hidden by a roof', async () => {
  const { createLie, createOrbit, createSight } = await import('../src/camera.js'), { sitDown, stepSeat } = await import('../src/seating.js')
  // The roofs as they are drawn.
  const tops = [...cabanas.map(c => ({ ...c, h: 1.65, y: 2.52 })), ...loungers.filter(l => l.shade).map(l => ({ u: l.u, v: l.v - .35, a: 0, h: 1.35, y: 2.24 }))]
  const hidden = (a, b) => Array.from({ length: 41 }, (_, i) => new T.Vector3().lerpVectors(a, b, i / 40)).some(q => { const p = plan.toHouse(q.x, q.z); return tops.some(r => { const x = p.u - r.u, z = p.v - r.v, c = Math.cos(r.a), s = Math.sin(r.a); return q.y > r.y && q.y < r.y + .3 && Math.abs(x * c - z * s) < r.h && Math.abs(x * s + z * c) < r.h }) })
  const beds = seats.filter(s => s.recline), dt = 1 / 60
  assert.equal(beds.length, (loungers.length + cabanas.length) * 2)
  for (const slot of beds) for (const pitch of [.1, .36, .9]) {
    const orbit = createOrbit(), sight = createSight(), lie = createLie(), look = new T.Vector3(), eye = new T.Vector3(), p = { ...slot.flank, room: 'sea' }, name = [slot.kind, seats.indexOf(slot), pitch].join(' ')
    let yaw = slot.dir + 2, bed = null, last = null
    const wide = slot.dir + slot.viewSide * (slot.viewTurn ?? .84) - yaw, turn = Math.atan2(Math.sin(wide), Math.cos(wide))
    // One picture, as main.js makes it; returns how far the eye went.
    const frame = () => {
      const s = sight.turn({ yaw, pitch, zoom: 6.1 }, dt, !last), q = p.seat || p, a = sight.aim(q.x, height(q.x, q.z) + (p.seat?.y || 0), q.z, dt, (x, z) => g.can(x, z, .2))
      if (p.seat) bed = slot.roofs; else if (lie.at < .004) bed = null
      const rest = lie.to(p.seat?.weight ?? 0, dt, !bed), zoom = s.zoom + (3.6 - s.zoom) * rest, up = s.pitch + (.31 - .3 * s.pitch) * rest, angle = s.yaw + turn * rest
      look.set(a.x, a.y + 1.59 - 1.05 * rest, a.z)
      eye.set(look.x + Math.sin(angle) * zoom * Math.cos(up), look.y + zoom * Math.sin(up), look.z + Math.cos(angle) * zoom * Math.cos(up))
      look.y = Math.min(look.y, a.y + 1.1)
      orbit(g, look, eye, dt, false, bed)
      const far = last ? last.distanceTo(eye) : 0
      last = eye.clone()
      return far
    }
    for (let i = 0; i < 40; i++) frame()
    sitDown(p, slot)
    for (let i = 0; i < 150; i++) { stepSeat(p, dt); assert.ok(frame() < .6, name + ' lying down') }
    assert.ok(!hidden(look, eye), name + ' at first')
    for (let i = 0; i < 400; i++) { yaw += dt; const d = frame(); assert.ok(d < .14, name + ' turning ' + d.toFixed(2)); assert.ok(eye.distanceTo(look) > 3, name + ' near') }
    for (let k = 0; k < 6; k++) { yaw += Math.PI / 3; for (let i = 0; i < 110; i++) frame(); assert.ok(!hidden(look, eye), name + ' hidden ' + k) }
    p.action = 'idle'
    for (let i = 0; i < 90; i++) { stepSeat(p, dt); assert.ok(frame() < .6, name + ' getting up') }
  }
  // On the covered beds one looks in between the posts.
  for (const slot of beds.filter(s => s.kind === '東屋のソファ')) for (const { u, v, a } of cabanas) for (const i of [-1.35, 1.35]) for (const j of [-1.35, 1.35]) {
    const q = toTown(u + Math.cos(a) * i + Math.sin(a) * j, v - Math.sin(a) * i + Math.cos(a) * j), x = q.x - slot.center.x, z = q.z - slot.center.z, off = Math.atan2(x, z) - slot.dir - slot.viewSide * slot.viewTurn
    if (Math.hypot(x, z) < 2.6) assert.ok(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) > .35)
  }
})

test('the shore goes round the point for swimmers and for the water that is drawn', () => {
  const shader = readFileSync(new URL('../src/sky.js', import.meta.url), 'utf8')
  assert.match(shader, /15\.\*smoothstep\(78\.,95\.,p\.y\)\*\(1\.-smoothstep\(102\.,126\.,p\.y\)\)/)
  assert.equal(plan.headland(70), 0)
  assert.equal(plan.headland(98), 15)
  for (const p of plan.land) { const t = toTown(...p); assert.ok(t.z < 76 || t.x < strandAt(t.z) + 5, [t.x, t.z].join()) }
  const mid = toTown(18, 17)
  assert.ok(!waterAt(mid.x, mid.z))
})

test('the garden has a chat of its own, and bicycles keep to the drive', () => {
  assert.equal(areaName(areaOf('sea', spots.pool.x, spots.pool.z)), 'ギコシーサイドホテル')
  assert.equal(areaOf('sea', 20, 40), 'sea')
  const drive = toTown(...portPoint(1, 1.5))
  assert.ok(rideable(drive))
  assert.ok(!rideable(spots.pool) && !rideable(spots.terrace))
})

test('the whole garden lies within what the server accepts, and sees the fireworks', () => {
  const limit = +/z > (\d+) \|\| \/\/ the point/.exec(readFileSync(new URL('../worker/town.js', import.meta.url), 'utf8'))[1]
  for (let x = -40; x < 46; x += .3) for (let z = limit - 4; z < 130; z += .3) assert.ok(!g.can(x, z), x + ',' + z)
  for (const p of [...Object.values(spots), ...seats]) assert.ok(p.z < limit - 5)
  const eye = { ...spots.pool, y: 1.7 }
  assert.ok(clearShare(g, { ...eye, y: eye.y + riseFor(g, eye) }) > .8)
  const far = Math.hypot(spots.rim.x - 64, spots.rim.z - 11)
  assert.ok(far < 125, far)
})

test('the house weighs little enough for a phone and stands simple in the distance', async () => {
  const size = async name => (await loadModel('hotel-' + name)).reduce((n, p) => n + p.indices.length / 3, 0)
  const names = richNames.filter(n => n.startsWith('hotel-') && !/^hotel-(in|stay)-/.test(n))
  assert.equal(names.length, 15)
  assert.ok(await size('house') < 45000)
  assert.ok(await size('low') < 8000)
  assert.ok(greenery().length > 200 && greenery().length < 420)
  const lens = new T.PerspectiveCamera(), sky = { night: 0, lamps: 0 }, seen = n => resort.root.getObjectByName('hotel-' + n).visible
  lens.position.set(12, 2, 75); resort.tick(1, lens, sky, true)
  assert.ok(seen('house') && !seen('low') && seen('land'))
  lens.position.set(18.4, 6, 3.4); assert.equal(resort.tick(1, lens, sky, true), true, 'the shadow is drawn anew')
  assert.ok(!seen('house') && seen('low') && seen('land'))
  resort.tick(1, lens, sky, false)
  assert.ok(!resort.root.visible)
})

test('no plant grows through a wall, a pane of glass or a column', async () => {
  // The models for the troughs: x along the wall, y up from the floor of the terrace, -z out of the house. The front wall
  // is .10 thick and .46 high, the one behind it begins at -.62, and the glass of the rail stands at -.74.
  const grown = ['vine', 'vineflower', 'hedge', 'reed'], out = new Map()
  for (const name of grown) {
    const points = (await loadModel('hotel-' + name)).flatMap(p => Array.from({ length: p.mm.length / 3 }, (_, i) => [p.mm[i * 3] / 1000, p.mm[i * 3 + 1] / 1000, -p.mm[i * 3 + 2] / 1000]))
    for (const [x, y, d] of points) assert.ok(Math.abs(x) < .43 && (d > 0 ? d > .03 : d > -.62 && (y > .48 || d < -.115)), name + ' ' + [x, y, d])
    out.set('hotel-' + name, points)
  }
  for (const name of ['vine', 'vineflower']) assert.ok(out.get('hotel-' + name).some(([, y, d]) => d > .03 && y < .05), name + ' hangs before the wall')
  const all = greenery(), troughs = all.filter(([name]) => out.has(name)), v = new T.Vector3(), lines = [2, 3, 4, 5].map(f => plan.edge(plan.front[f], plan.round[f], plan.row.rooms, 14))
  assert.ok(troughs.length > 200)
  for (const [name, m] of troughs) {
    const x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3(), at = new T.Vector3(0, 0, .35).applyMatrix4(m), ground = m.elements[13]
    m.extractBasis(x, y, z)
    assert.ok(Math.abs(z.length() - 1) < 1e-6, 'as deep as it was made')
    const f = Math.round((v.set(0, .46, 0).applyMatrix4(m).y - .46 - floor - 3.9) / 3.15), line = lines[f]
    assert.ok(plan.away([...line, ...line.slice(1, -1).reverse()], m.elements[12], -m.elements[14]) < 1e-6, 'on the face of the wall')
    // The tower: glass and columns below, its cornice beside the third floor, its wall, the gallery beside the fifth.
    assert.ok(Math.hypot(at.x, at.z) > [6.3, 7.1, 5.3, 6][f] + .1, name + ' ' + [f, at.x, -at.z, ground])
  }
  // In the garden nothing stands in the terrace, in a lamp or over the rim of the black water.
  for (const [name, m] of all) if (!out.has(name) && m.elements[13] < .5) {
    const u = m.elements[12], w = -m.elements[14]
    assert.ok(!plan.within(plan.plan.terrace, u, w) && plan.away(plan.plan.terrace, u, w) > .4, name + ' ' + [u, w])
    assert.ok(plan.lampPosts.every(l => Math.hypot(l.u - u, l.v - w) > .5) && !plan.within(plan.mirror, u, w) && plan.away(plan.mirror, u, w) > .6, name + ' ' + [u, w])
  }
  assert.equal(grove().length, plan.palms.length)
})

test('after dark the house shines from afar, and its light lies on the water', async () => {
  const { lamps } = await import('../src/hotel-night.js'), list = lamps()
  assert.ok(list.length > 90 && list.length < 260, list.length + ' lamps')
  for (const [u, v, y, , bright, wide] of list) {
    assert.ok(u > -20 && u < 41 && v > -19 && v < 33 && y > 0 && y < 25, [u, v, y].join())
    assert.ok(bright > 0 && bright <= 1 && wide > 0)
  }
  const lens = new T.PerspectiveCamera(), part = n => resort.root.getObjectByName('hotel-' + n).visible
  for (const [name, x, y, z, far] of [['hill', 18.4, 6, 3.4, true], ['lighthouse', 55, 12, -25, true], ['garden', 12, 2, 75, false]]) {
    lens.position.set(x, y, z)
    resort.tick(1, lens, { night: 1, lamps: 1 }, true)
    assert.equal(part('lamps'), far, name)
    assert.ok(part('streaks'), name)
    resort.tick(1, lens, { night: 0, lamps: 0 }, true)
    assert.ok(!part('streaks'), name + ' by day')
  }
  // Whoever looks out of a window of the hotel is inside it: no light of the house on the water before them.
  resort.within(true); resort.tick(1, lens, { night: 1, lamps: 1 }, true)
  assert.ok(!part('streaks'))
  resort.within(false); resort.tick(1, lens, { night: 1, lamps: 1 }, true)
  assert.ok(part('streaks'))
})

test('the camera stops at the walls of the house, which stand askew', () => {
  const a = toTown(14, 9), b = toTown(14, -6), up = p => ({ ...p, y: 2 })
  assert.ok(g.obstruct(up(a), up(b), .1, true) < .75)
  const c = toTown(40, 9), d = toTown(6, 9)
  assert.equal(g.obstruct(up(c), up(d), .05, true), 1, 'along the front the view is free')
})
