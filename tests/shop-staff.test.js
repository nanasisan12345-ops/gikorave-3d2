import test from 'node:test'
import assert from 'node:assert/strict'
import { loadModel } from '../tools/model.mjs'

globalThis.Path2D = class {}
globalThis.document = {
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}) }) }),
}
const { T } = await import('../src/art.js')
const { crews, pitches, shopStaff } = await import('../src/shop-staff.js')
const { rooms } = await import('../src/room-list.js')
const { menus } = await import('../src/orders.js')
const { stalls } = await import('../src/harborland.js')
const { Ground, footHeight } = await import('../src/town.js')
const { characters } = await import('../src/characters.js')
const { npcs } = await import('../src/actors.js')
const { cuckoo } = await import('../src/lively.js')

test('every room and stall with a menu has somebody to serve, each with a name and face of their own', () => {
  for (const room of rooms) if (menus[room.name.replaceAll(' ', '')]) assert(crews[room.i]?.length, room.name)
  for (const stall of stalls) assert(pitches.some(p => p.stall === stall.name), stall.name)
  const all = [...Object.values(crews).flat(), ...pitches]
  assert.equal(new Set(all.map(s => s.name)).size, all.length)
  for (const s of all) {
    assert(characters.some(c => c.key === s.type), s.type)
    // Only the bank asks two people of the town to its counters.
    assert.equal(npcs.some(p => p.name === s.name), crews[33].includes(s), s.name)
    assert(s.stall || s.line || s.counter, s.name)
    assert.equal(s.outfit.length, 8)
  }
})

test('outside, sellers stand in their bay at the height of the street in front', () => {
  const ground = new Ground(), { people } = shopStaff(ground)
  for (const s of pitches.filter(s => s.stall)) {
    const p = people.find(p => p.name === s.name), front = stalls.find(v => v.name === s.stall)
    const floor = footHeight(p.x, p.z) + p.stand - footHeight(front.x, front.z)
    assert(floor > .05 && floor < .3, s.name + ' ' + floor)
    assert(Math.hypot(p.x - front.x, p.z - front.z) < 2.3, s.name)
  }
  // Those in the open: two at the pier of the mall, one beside the tackle stand, the doorman of the hotel.
  assert.equal(ground.solids.length, 4)
})

test('inside, only the keepers of the open room are shown and their space is taken once', () => {
  const staff = shopStaff(new Ground()), floor = new Ground(), group = new T.Group(), shown = () => staff.people.filter(p => p.indoor && !p.hidden).map(p => p.name)
  assert.deepEqual(shown(), [])
  for (let i = 0; i < 2; i++) {
    staff.enter(19, floor, group)
    assert.deepEqual(shown(), crews[19].map(s => s.name))
    staff.leave()
    assert.deepEqual(shown(), [])
  }
  assert.equal(floor.solids.length, 2)
  staff.enter(4, new Ground(), group)
  assert.deepEqual(shown(), [])
})

test('the cuckoo opens its shutters, calls three times and is shut in again', async () => {
  let calls = 0, up = false
  for (let t = 0; t < 19; t += .02) {
    const { open, out, call } = cuckoo(t)
    assert(out < .02 || open > .8, 'never through a closed shutter ' + t)
    if (call > .5 && !up) calls++
    up = call > .5
    if (call > .1) assert(out > .9)
  }
  assert.equal(calls, 3)
  assert(cuckoo(12).open === 0 && cuckoo(12).out === 0)
  // The bird fits through its window when both shutters stand open.
  let wide = 0
  for (const { mm } of await loadModel('move-cuckoo')) for (let i = 0; i < mm.length; i += 3) wide = Math.max(wide, Math.abs(mm[i]) / 1000)
  assert(wide < .33, String(wide))
})
