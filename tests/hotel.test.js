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
const { hotel, greenery } = await import('../src/hotel.js')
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
  assert.equal(areaName(areaOf('sea', spots.pool.x, spots.pool.z)), '海のホテル')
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
  const names = richNames.filter(n => n.startsWith('hotel-') && !n.startsWith('hotel-in-'))
  assert.equal(names.length, 11)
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

test('the camera stops at the walls of the house, which stand askew', () => {
  const a = toTown(14, 9), b = toTown(14, -6), up = p => ({ ...p, y: 2 })
  assert.ok(g.obstruct(up(a), up(b), .1, true) < .75)
  const c = toTown(40, 9), d = toTown(6, 9)
  assert.equal(g.obstruct(up(c), up(d), .05, true), 1, 'along the front the view is free')
})
