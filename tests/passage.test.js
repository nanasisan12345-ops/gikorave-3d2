import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { Ground, floorOf, fromWire, height, inTunnel, isUnder, levelAt, roomAt, roomOf, toWire, tunnel } = await import('../src/town.js')
const { visitPoint } = await import('../src/ai/life.js')
const { nearbySeat } = await import('../src/seating.js')

const walk = (g, p, dx, dz, steps) => { for (let i = 0; i < steps; i++) g.advance(p, dx, dz) }

test('the way under the lookout is open from beach to beach, wide enough and level', () => {
  const g = new Ground()
  assert(2 * tunnel.half >= 2.8 && tunnel.crown - tunnel.level >= 3)
  for (const x of [tunnel.x - 1, tunnel.x, tunnel.x + 1]) {
    const p = { x, z: 9.6 }
    walk(g, p, 0, -.08, 160)
    assert(p.z < -2.9, 'came out in the north at ' + p.z)
    assert(!isUnder(p) && roomOf(p) === 'sea')
    walk(g, p, 0, .08, 160)
    assert(p.z > 9)
  }
  const p = { x: tunnel.x, z: 9 }
  walk(g, p, 0, -.08, 70)
  assert(isUnder(p) && roomOf(p) === 'sea' && floorOf(p) === tunnel.level)
  walk(g, p, .08, 0, 60)
  assert(p.x < tunnel.x + tunnel.half - .3, 'the wall holds')
})

test('the lookout above stays as it was', () => {
  const g = new Ground(), p = { x: 14.2, z: 3.2 }
  walk(g, p, .08, 0, 40)
  assert(inTunnel(p.x, p.z) && !isUnder(p) && roomOf(p) === 'hill' && floorOf(p) === 4.5)
  walk(g, p, 0, -.08, 90)
  assert(p.z > -.1 && !isUnder(p), 'nobody falls off the edge into the way below')
  assert.equal(height(tunnel.x, 3), 4.5)
  assert.equal(levelAt(tunnel.x, 3, 1), tunnel.level)
  assert.equal(levelAt(tunnel.x, 3, 6), 4.5)
})

test('a tap finds the floor that was meant', () => {
  const g = new Ground(), south = { x: 16, z: 11 }, length = (a, r) => r.reduce((s, q, i) => s + Math.hypot(q.x - (r[i - 1] ?? a).x, q.z - (r[i - 1] ?? a).z), 0)
  const across = g.route(south, { x: 18, z: -8 })
  assert(across.length && length(south, across) < 22, 'the short way is taken')
  const below = g.route(south, { x: 17, z: 3, under: true })
  assert(below.at(-1).under)
  const above = g.route(south, { x: 17, z: 3 })
  assert(!above.length || length(south, above) > 25, 'the deck is reached by the stairs only')
  const p = { ...south }
  for (const q of across) for (let i = 0; i < 400 && Math.hypot(q.x - p.x, q.z - p.z) > .06; i++) {
    const d = Math.hypot(q.x - p.x, q.z - p.z), s = Math.min(.05, d) / d
    assert(g.advance(p, (q.x - p.x) * s, (q.z - p.z) * s) > 0)
  }
  assert(Math.hypot(p.x - 18, p.z + 8) < .1)
})

test('others see the right floor without any change on the server', () => {
  const low = { x: 16.2, z: 3.4, under: true }, sent = toWire(low)
  assert.equal(roomAt(sent.x, sent.z), 'sea', 'the server takes it for a place in the same room')
  assert(Math.abs(sent.x) <= 80)
  const got = fromWire({ ...sent, room: 'sea' })
  assert(got.under && Math.abs(got.x - low.x) < 1e-9)
  const high = { x: 16.2, z: 3.4 }, same = { ...toWire(high), room: 'hill' }
  assert.equal(fromWire(same), same)
  const swimmer = { x: 61.5, z: 3, room: 'sea', swim: 1 }
  assert.equal(fromWire(swimmer), swimmer)
})

test('someone below is visited below, and cannot sit on a bench of the deck', () => {
  const g = new Ground(), friend = { name: 'x', x: tunnel.x, z: 3.5, under: true, room: 'sea' }
  const spot = visitPoint(friend, g, [])
  assert(spot && roomOf(spot) === 'sea')
  g.overhead(tunnel.x, 3.5, 2.9, 8.2, 1.7, 2.75)
  g.seat({ x: 16.33, z: .92, dir: 0, kind: 'ベンチ', height: .53 })
  assert.equal(nearbySeat(g, { x: 16.33, z: 1.6, under: true }, []).slot, null)
  assert(nearbySeat(g, { x: 16.33, z: 1.6 }, []).slot)
})
