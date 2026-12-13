import test from 'node:test'
import assert from 'node:assert/strict'
import { Ground } from '../src/town.js'
import { createGreetings, nearbyStep } from '../src/nearby.js'
import { createMotion, projectPose } from '../src/motion.js'

const player = { x: 0, z: 12, room: 'street', action: 'idle' }
const walker = (x) => ({ ...player, x, action: 'walk' })

test('footsteps follow screen direction, fade over distance and stop behind a wall', () => {
  const ground = new Ground()
  const step = (person, yaw = 0) => nearbyStep(player, person, yaw, ground)
  assert.ok(step(walker(-2)).pan < 0)
  assert.ok(step(walker(-2), Math.PI).pan > 0)
  assert.ok(step(walker(1)).level > step(walker(4)).level)
  assert.ok(step(walker(1)).level < 1)
  assert.equal(step(walker(5)), undefined)
  assert.equal(step({ ...walker(1), hidden: true }), undefined)
  assert.equal(step({ ...walker(1), room: 'club' }), undefined)
  ground.block(1, 12, 0.2, 2, 4)
  assert.equal(step(walker(2)), undefined)
})

test('a passerby turns and waves once, without gathering a crowd or interrupting conversation', () => {
  const ground = new Ground()
  const greet = createGreetings()
  const a = walker(-2),
    b = walker(3)
  const pair = [a, b]
  greet(0, player, pair, ground)
  assert.equal(a.action, 'idle')
  assert.equal(a.dir, Math.PI / 2)
  assert.ok(a.wait > 1)
  assert.equal(b.action, 'walk')
  const first = a.waveStart
  greet(80, player, pair, ground)
  assert.equal(a.waveStart, first)
  assert.equal(b.waveStart, undefined)
  a.x = -8
  greet(81, player, pair, ground)
  a.x = -2
  a.life = { inConversation: true }
  greet(82, player, pair, ground)
  assert.equal(a.waveStart, null)
  a.life.inConversation = false
  greet(83, player, pair, ground)
  assert.ok(a.waveStart > 83)
})

test('wave raises one hand and settles without moving feet', () => {
  const person = { ...player, waveStart: 3 }
  const step = createMotion(person)
  const neutral = [66, 126, 58, 143, 54, 157, 121, 126, 128, 144, 131, 155, 71, 199, 121, 199]
  const pose = (t) => projectPose(step(t), false, false, neutral, neutral).p
  assert.deepEqual(pose(2), neutral)
  const raised = pose(3.45)
  assert.ok(raised[5] < 105)
  assert.deepEqual(raised.slice(6), neutral.slice(6))
  assert.notEqual(pose(3.6)[4], raised[4])
  assert.deepEqual(pose(4.5), neutral)
})
