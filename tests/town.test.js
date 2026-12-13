import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Ground, places, roomAt } from '../src/town.js'
import { npcs, actor, stride } from '../src/actors.js'
import { createLife, visitPoint, resumePatrol } from '../src/ai/life.js'
import { profiles, visits } from '../src/ai/neighbors.js'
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
      assert.ok(n.dj || g.can(n.x, n.z), n.name)
      assert.equal(n.room, roomAt(n.x, n.z))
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
        assert.ok(spot && g.can(spot.x, spot.z) && roomAt(spot.x, spot.z) === n.room, n.name)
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
        assert.ok(g.can(n.x, n.z))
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
