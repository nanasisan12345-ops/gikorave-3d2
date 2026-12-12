import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Ground, places, roomAt } from '../src/town.js'
import { npcs, actor, stride } from '../src/actors.js'
import { reply, introduction } from '../src/dialogue.js'
globalThis.document = {
  createElement: () => ({
    getContext: () =>
      new Proxy(
        {
          createLinearGradient: () => ({ addColorStop() {} }),
          createRadialGradient: () => ({ addColorStop() {} }),
        },
        { get: (o, k) => o[k] ?? (() => {}) },
      ),
  }),
}
const { T, Kit } = await import('../src/art.js')
const { town } = await import('../src/plaza.js')
const { coast } = await import('../src/coast.js')
const { club, moves, pose } = await import('../src/dance.js')
const { room, category } = await import('../src/inside.js')
const g = new Ground(),
  scene = new T.Scene(),
  kit = new Kit(scene)
town(kit, g, scene)
coast(kit, g, scene)
club(kit, g, scene)
function walk(g, from, to) {
  const p = actor('test', 0, from.x, from.z)
  const path = g.route(from, to)
  for (let i = 0; i < 4000 && path.length; i++) {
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
test('stage spawns and all directed pairs are reachable', () => {
  const bad = []
  for (const start of places) {
    assert.ok(g.can(start.x, start.z), start.name)
    assert.equal(roomAt(start.x, start.z), start.id)
    for (const dest of places) if (start !== dest && !walk(g, start, dest)) bad.push([start.name, dest.name])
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
test('cross street leads to the end of the pier', () => assert.ok(walk(g, places[0], { x: 42, z: 23 })))
test('indoor entrances and counters', () => {
  const types = new Set(g.doors.map((d) => category(d.name)))
  assert.equal(types.size, 5)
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
test('four dance patterns', () => {
  assert.equal(moves.length, 4)
  assert.equal(
    new Set(moves.map((_, i) => JSON.stringify(Array.from({ length: 8 }, (_, n) => pose(i, n / 4))))).size,
    4,
  )
})
test('opening a conversation does not bury a question or repeat the greeting', () => {
  const p = { name: '文', met: true }
  assert.match(reply(p, 'こんにちは、名前は？', { name: 'test' }, 0), /記録係/)
  const a = { name: 'つき' }
  assert.match(reply(a, '聞きたいことある？', {}, 1), /船/)
  assert.match(reply(a, 'うん', {}, 3), /ほんと/)
})
