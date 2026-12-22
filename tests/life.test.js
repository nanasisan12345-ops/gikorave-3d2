import test from 'node:test'
import assert from 'node:assert/strict'
import { Ground, roomAt } from '../src/town.js'
import { actor, advanceResidents, npcs } from '../src/actors.js'
import { createLife, resumePatrol } from '../src/ai/life.js'
import { akari } from '../src/ai/profile.js'

// Use the same collision geometry and registered seats as the real scene.
globalThis.Path2D = class {}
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
const world = new Ground()
const scene = new T.Scene()
town(new Kit(scene), world, scene)

function simulate({ period = '夜', random = () => 0.5 } = {}) {
  const peers = npcs.map((p) => ({ ...p }))
  const resident = peers.find((p) => p.name === akari.name)
  const player = actor('ゲスト', 0, 0, 13)
  const life = createLife(resident, akari, { random })
  let now = 0
  const run = (seconds, check = () => {}) => {
    for (let frame = 0; frame < seconds * 25; frame++) {
      const { x, z } = resident
      now += 0.04
      life.tick(0.04, now, world, player, peers, period)
      assert.ok(Math.hypot(resident.x - x, resident.z - z) < 0.07, 'no warping')
      assert.ok(world.can(resident.x, resident.z), 'clear of street furniture')
      assert.equal(resident.room, roomAt(resident.x, resident.z))
      check(resident, now)
    }
  }
  return { resident, player, peers, run, life }
}

test('a resident walks from the postbox to the real bench, meets people and dances in the plaza', () => {
  const { run, player } = simulate()
  const partners = new Set(),
    moods = new Set(),
    goals = new Set(),
    actions = new Set()
  let sat = false
  run(85, (p) => {
    actions.add(p.action)
    const { partner, withPlayer, mood, goal, seat } = p.life
    if (partner) {
      partners.add(partner)
      assert.equal(withPlayer, partner === player.name)
      assert.equal(p.action, 'idle')
    }
    moods.add(mood)
    goals.add(goal)
    if (seat?.y === 0.46) {
      const bench = world.solids.find((b) => b.x === 4.66 && b.z === 14.54)
      assert.equal(p.action, 'sit')
      assert.ok(Math.abs(seat.x - bench.x) < bench.w)
      assert.ok(Math.abs(seat.z - bench.z) < bench.d)
      assert.equal(p.dir, -Math.PI / 2)
      sat = true
    }
    if (p.action === 'dance') {
      assert.equal(p.room, 'plaza')
      assert.equal(p.move, 3)
    }
  })
  assert.ok(sat)
  assert.deepEqual([...partners], [player.name, ...akari.friends])
  assert.deepEqual([...actions], ['walk', 'idle', 'sit', 'dance'])
  assert.ok(goals.size >= 6 && moods.size >= 4)
})

test('conversation pauses a walk, preserves sitting and disabling restores a normal actor', () => {
  const { resident, run, life } = simulate()
  run(1)
  assert.equal(resident.action, 'walk')
  const { x, z } = resident
  resident.wait = 4
  run(2)
  assert.equal(resident.action, 'idle')
  assert.deepEqual([resident.x, resident.z], [x, z])
  run(21)
  assert.equal(resident.action, 'sit')
  resident.wait = 35
  run(6)
  assert.equal(resident.life.seat.y, 0.46)
  life.stop()
  assert.equal(resident.life, undefined)
  assert.equal(resident.action, 'idle')
  const position = [resident.x, resident.z]
  run(8)
  assert.deepEqual([resident.x, resident.z], position)
})

test('the resident respects an occupied bench and skips hidden friends', () => {
  const { player, peers, run } = simulate()
  Object.assign(player, { x: 3.89, z: 14.54, action: 'sit' })
  for (const p of peers) if (akari.friends.includes(p.name)) p.hidden = true
  let reachedPlaza = false
  run(60, (p) => {
    assert.notEqual(p.action, 'sit')
    assert.ok(!akari.friends.includes(p.life.partner))
    if (p.room === 'plaza') reachedPlaza = true
  })
  assert.ok(reachedPlaza)
})

test('a quiet daytime can be spent writing and posting without going dancing', () => {
  const { run } = simulate({ period: '昼', random: () => 0.1 })
  let postedAgain = false,
    afterBench = false
  run(55, (p) => {
    if (p.action === 'sit') afterBench = true
    if (afterBench && p.life.activity === 'post') postedAgain = true
    assert.notEqual(p.action, 'dance')
  })
  assert.ok(postedAgain)
})

test('turning off in the plaza reenters the normal patrol around the barrier, without warping', () => {
  const { resident, life, run } = simulate()
  run(65)
  assert.equal(resident.action, 'dance')
  life.stop()
  assert.equal(resident.action, 'idle')
  assert.equal(resident.room, 'plaza')
  resident.wait = 67
  const { x, z } = resident
  assert.equal(resumePatrol(resident, 0.04, 66, world), true)
  assert.deepEqual([resident.x, resident.z], [x, z])
  let time = 67
  while (time < 100) {
    const before = { x: resident.x, z: resident.z }
    if (!resumePatrol(resident, 0.04, time, world)) break
    assert.ok(Math.hypot(resident.x - before.x, resident.z - before.z) < 0.06)
    assert.ok(world.can(resident.x, resident.z))
    time += 0.04
  }
  assert.ok(time < 100)
  assert.equal(resident.room, 'street')
  assert.ok(Math.hypot(resident.x - resident.tx, resident.z - resident.tz) < 0.06)
})

test('low frame rates preserve conversation timing and safe walking steps without replaying suspended time', () => {
  let time = 0
  const step = (dt) => {
    assert.ok(dt > 0 && dt <= 0.04)
    time += dt
  }
  for (const seconds of [0.016, 0.084, 0.4, 0.5, 1, 1, 1]) advanceResidents(seconds, step)
  assert.ok(Math.abs(time - 4) < 1e-9)
  advanceResidents(600, step)
  assert.ok(Math.abs(time - 5) < 1e-9)
})
