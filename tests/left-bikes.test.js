import test from 'node:test'
import assert from 'node:assert/strict'
import { Bikes } from '../worker/bikes.js'
import { gone, kept, mayTake, most, parkingSpot, readSpot, stays } from '../src/left-bikes.js'
import { Ground, destinations } from '../src/town.js'
import { loadModel } from '../tools/model.mjs'
import { rackNear, rackPoint, racks, rideable } from '../src/bicycle-plan.js'

globalThis.Path2D = class {}
globalThis.document = { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}) }) }) }
async function streets() {
  await loadModel('reversi')
  const { T, Kit } = await import('../src/art.js'), { town } = await import('../src/plaza.js')
  const g = new Ground(), scene = new T.Scene()
  town(new Kit(scene), g, scene)
  return g
}
const street = destinations.find(d => d.id === 'street')
function town() {
  const rows = new Map(), all = [], writes = []
  const kv = { get: k => structuredClone(rows.get(k)), put: (k, v) => { writes.push(k); rows.set(k, structuredClone(v)) }, delete: k => rows.delete(k) }
  const place = { members: () => all, seen: [], broadcast(m) { this.seen.push(structuredClone(m)) } }
  const bikes = new Bikes(place, kv)
  const come = (name, pose = {}) => {
    let state = { id: 'id-' + name, writer: 'w-' + name, name, room: 'street', pose: { type: 'pose', id: 'id-' + name, room: 'street', x: street.x, z: street.z, dir: 0, seat: -1, action: 'idle', ...pose } }
    const ws = { got: [], send: t => ws.got.push(JSON.parse(t)), deserializeAttachment: () => structuredClone(state), serializeAttachment: s => { state = structuredClone(s) } }
    all.push(ws)
    return ws
  }
  const act = (ws, msg, now) => { for (const w of all) w.got.length = 0; bikes.handle(ws, ws.deserializeAttachment(), msg, now); return ws.got.find(m => m.act)?.act }
  return { rows, writes, place, bikes, come, act, kv }
}
const here = { act: 'put', x: street.x + 1, z: street.z, dir: 1 }

test('a bicycle stays where its rider got off, for him first and later for everybody', () => {
  const t = town(), a = t.come('a', { bike: 2 }), b = t.come('b')
  t.act(a, here, 1000)
  const [mine] = a.got.at(-1).all, [other] = b.got.at(-1).all
  assert.deepEqual([mine.x, mine.z, mine.color, mine.own], [street.x + 1, street.z, 2, true])
  assert.equal(other.own, undefined)
  assert.ok(!JSON.stringify(b.got).includes('w-a'), 'nobody is told whose it is')
  assert.equal(a.deserializeAttachment().pose.bike, undefined, 'one cannot put down what one goes on riding')
  assert.equal(t.act(b, { act: 'take', id: mine.id }, 1000 + kept - 1), 'no')
  assert.equal(t.act(b, { act: 'take', id: mine.id }, 1000 + kept), 'took')
  assert.equal(t.act(a, { act: 'take', id: mine.id }, 1001 + kept), 'no', 'it is gone')
  // The same one again, by the one who left it.
  const c = t.come('c', { bike: 5 })
  t.act(c, here, 2000)
  const { id } = c.got.at(-1).all[0]
  assert.equal(t.act(c, { act: 'take', id }, 2500), 'took')
  assert.equal(c.got.find(m => m.act === 'took').bike.color, 5)
})

test('it goes back after its time, and the town remembers it over a sleep', () => {
  const t = town(), a = t.come('a', { bike: 1 })
  t.act(a, here, 5000)
  const awake = new Bikes(t.place, t.kv)
  assert.equal(awake.all({ writer: 'w-a' }, 5000 + stays - 1).length, 1)
  assert.equal(awake.all({ writer: 'w-a' }, 5000 + stays).length, 0)
  assert.ok(gone({ at: 0 }, stays) && !mayTake({ at: 0 }, true, stays))
})

test('one for each visitor, a dozen for the town, and few writes', () => {
  const t = town(), a = t.come('a', { bike: 1 })
  t.act(a, here, 10000)
  a.serializeAttachment({ ...a.deserializeAttachment(), pose: { ...a.deserializeAttachment().pose, bike: 3 } })
  t.act(a, { ...here, x: street.x - 1 }, 10100)
  assert.deepEqual(a.got.at(-1).all.map(b => [b.x, b.color]), [[street.x - 1, 3]])
  assert.equal(t.writes.length, 1)
  t.bikes.flush(13000)
  assert.equal(t.writes.length, 2)
  assert.equal(t.rows.get('bikes')[0].color, 3)
  for (let i = 0; i < most + 4; i++) t.act(t.come('n' + i, { bike: 1 }), here, 20000 + i)
  assert.equal(t.bikes.load(21000).length, most)
})

test('nobody can put one down who has not ridden, or far from where he was', () => {
  const t = town(), a = t.come('a'), b = t.come('b', { bike: 2 })
  t.act(a, here, 1000)
  for (const bad of [{ x: street.x + 30 }, { x: 'x' }, { z: NaN }, { dir: 1e9 }, { dir: null }]) t.act(b, { ...here, ...bad }, 1000)
  assert.equal(t.bikes.load(1000).length, 0)
  assert.equal(readSpot(undefined, street), undefined)
  // Out of reach, in the water, on another one, on the second saddle of a tandem.
  t.act(b, here, 1000)
  const { id } = t.bikes.load(1000)[0]
  for (const pose of [{ x: street.x + 9 }, { swim: 1 }, { bike: 1 }, { seat: 3 }]) assert.equal(t.act(t.come('x', pose), { act: 'take', id }, 2000 + kept), 'no')
})

test('a page from before this leaves its bicycle as well, except by the racks', () => {
  const t = town(), a = t.come('a', { bike: 2 }), pose = a.deserializeAttachment().pose
  t.bikes.ended(a.deserializeAttachment(), pose, 1000)
  assert.deepEqual(t.bikes.load(1000).map(b => [b.x, b.z, b.color]), [[pose.x, pose.z, 2]])
  // A new page tells the place more exactly a moment later, also when it is in a shop by then.
  a.serializeAttachment({ ...a.deserializeAttachment(), room: 'door3', pose: undefined })
  t.act(a, here, 1500)
  assert.deepEqual(t.bikes.load(1500).map(b => b.x), [here.x])
  t.act(a, { ...here, x: here.x + 1 }, 9000)
  assert.deepEqual(t.bikes.load(9000).map(b => b.x), [here.x], 'only once')
  const rack = rackPoint(racks[0], 0, 2), b = t.come('b')
  t.bikes.ended(b.deserializeAttachment(), { ...pose, ...rack, room: 'plaza' }, 9000)
  assert.equal(t.bikes.load(9000).length, 1)
})

test('it is parked beside doors and seats, never in a wall', async () => {
  const g = await streets()
  const spots = [...g.doors, ...g.seats.filter(s => !s.recline), ...destinations]
  let asked = 0
  for (const p of spots) for (const dir of [0, 1.6, 3.1]) {
    if (!rideable(p) || rackNear(p) || !g.can(p.x, p.z)) continue
    asked++
    const s = parkingSpot({ x: p.x, z: p.z, dir, bike: 1 }, g)
    assert.ok(g.can(s.x, s.z, .3) && rideable(s) && Math.hypot(s.x - p.x, s.z - p.z) < 3, JSON.stringify([p.name, s]))
  }
  assert.ok(asked > 40)
  const d = g.doors.find(d => rideable(d) && g.can(d.x, d.z + 1)), s = parkingSpot({ x: d.x, z: d.z, dir: 0, bike: 1 }, g)
  assert.ok(Math.hypot(s.x - d.x, s.z - d.z) > .4)
})
