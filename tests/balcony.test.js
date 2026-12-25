import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { balcony as b, balconyLevel, glimpse, hitBalcony, onBalcony } from '../src/balcony.js'
import { indoorLevel } from '../src/station-steps.js'

globalThis.Path2D = class {}
globalThis.document = {
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}) }) }),
}
const { T } = await import('../src/art.js')

const hall = async () => {
  const { originRoom } = await import('../src/origin-rooms.js'), { rooms } = await import('../src/room-list.js')
  return originRoom(new T.Group(), rooms[b.room])
}
const walk = (g, from, to) => {
  const p = { ...from }
  let top = 0
  for (const next of g.route(from, to)) {
    for (let i = 0; i < 900 && Math.hypot(next.x - p.x, next.z - p.z) > .05; i++) {
      const d = Math.hypot(next.x - p.x, next.z - p.z), s = Math.min(.06, d), y = indoorLevel(g, p.x, p.z) ?? 0
      g.advance(p, (next.x - p.x) / d * s, (next.z - p.z) / d * s)
      top = Math.max(top, Math.abs((indoorLevel(g, p.x, p.z) ?? 0) - y))
    }
  }
  return { p, top }
}

test('the stair climbs evenly to the floor of the gallery', () => {
  const x = 10, levels = []
  for (let z = b.foot - .01; z > b.stop; z -= .05) levels.push(balconyLevel(b, x, z))
  assert.equal(new Set(levels.map(v => v.toFixed(3))).size, b.steps)
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] >= 0 && levels[i] - levels[i - 1] < .22)
  assert.ok(b.rise <= .22 && b.run >= .21)
  assert.equal(balconyLevel(b, 12, -88), b.h)
  assert.equal(balconyLevel(b, 10, -90), undefined)
  assert.equal(balconyLevel(undefined, 12, -88), undefined)
})

test('people walk from the entrance to every seat upstairs and back down', async () => {
  const r = await hall(), g = r.ground, seats = g.seats.filter(s => s.kind === '二階席')
  assert.equal(seats.length, 8)
  for (const s of seats) {
    assert.equal(indoorLevel(g, s.x, s.z), b.h)
    assert.equal(indoorLevel(g, s.center.x, s.center.z), b.h)
    const up = walk(g, r.start, s)
    assert.ok(Math.hypot(up.p.x - s.x, up.p.z - s.z) < .3, 'up to ' + s.z)
    assert.ok(up.top < .23, 'no jump between floors')
    const down = walk(g, { x: s.x, z: s.z }, r.start)
    assert.ok(Math.hypot(down.p.x - r.start.x, down.p.z - r.start.z) < .3)
  }
})

test('the aisle to the stair is open for its whole width, past the waitress too', async () => {
  const { shopStaff } = await import('../src/shop-staff.js'), { Ground } = await import('../src/town.js')
  const { ground: g } = await hall()
  shopStaff(new Ground()).enter(b.room, g, new T.Group())
  for (let x = 8.6; x < 10.05; x += .1) {
    const p = { x, z: -83.4 }
    for (let i = 0; i < 175; i++) g.advance(p, 0, -.06)
    assert.ok(p.z < -93 && Math.abs(p.x - x) < .3, 'stuck at ' + p.x + ',' + p.z)
  }
})

test('nobody falls over the rail or walks out through a wall', async () => {
  const g = (await hall()).ground
  for (const from of [{ x: 12, z: -88 }, { x: 11.2, z: -92 }, { x: 12, z: -96 }, { x: 10, z: -98.4 }])
    for (let a = 0; a < 6.3; a += .15) {
      const p = { ...from }
      for (let i = 0; i < 260; i++) {
        const y = indoorLevel(g, p.x, p.z) ?? 0
        g.advance(p, .06 * Math.cos(a), .06 * Math.sin(a))
        assert.ok(Math.abs((indoorLevel(g, p.x, p.z) ?? 0) - y) < .23, 'fell at ' + p.x + ',' + p.z)
      }
      assert.ok(p.x < b.back && p.z < 0 && (onBalcony(b, p.x, p.z) || Math.abs(p.x) < b.wall))
    }
})

test('taps meet the treads and the upper floor, and pass over the rail into the hall', () => {
  const ray = (from, to) => ({ origin: new T.Vector3(...from), direction: new T.Vector3(...to).sub(new T.Vector3(...from)).normalize() })
  const top = hitBalcony(ray([14.5, 4.6, -88], [12, b.h, -88]), b)
  assert.ok(Math.abs(top.x - 12) < 1e-6 && Math.abs(top.y - b.h) < 1e-6)
  const step = hitBalcony(ray([10, 3, -88], [10, b.rise * 4, b.foot - 3.5 * b.run]), b)
  assert.ok(balconyLevel(b, step.x, step.z) > 0 && step.z < b.foot && step.z > b.head)
  assert.equal(hitBalcony(ray([12, 4.6, -90], [5, 0, -88]), b), undefined)
  assert.equal(hitBalcony(ray([0, 4, -88], [6, 0, -88]), b), undefined)
})

test('from the hall the camera looks through an opening, never at a screen', () => {
  for (let z = -93.6; z < -83.3; z += .1) for (const turn of [-2.4, -Math.PI / 2, -.8]) {
    const p = { x: 12, z }, eye = { x: 12 + 5 * Math.sin(turn), z: z + 5 * Math.cos(turn) }
    eye.z += glimpse(b, p, eye)
    const at = p.z + (eye.z - p.z) * (b.wall - p.x) / (eye.x - p.x)
    assert.ok(b.bays.some(c => Math.abs(c - at) < .681), z + ' ' + turn)
  }
  assert.equal(glimpse(b, { x: 12, z: -88 }, { x: 15, z: -88 }), 0)
})

test('the Worker lets people upstairs be seen, but only in this hall', async () => {
  const text = await readFile(new URL('../worker/town.js', import.meta.url), 'utf8')
  assert.match(text, /plan\?\.i === balcony\.room && onBalcony\(balcony,x,z\)/)
  assert.ok(onBalcony(b, 12.4, -83.4) && !onBalcony(b, 13, -83.4) && !onBalcony(b, 12, -99.2) && !onBalcony(b, 12, -82))
})
