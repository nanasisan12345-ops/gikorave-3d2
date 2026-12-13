import test from 'node:test'
import assert from 'node:assert/strict'
import { createMotion, projectPose } from '../src/motion.js'

function track(speed) {
  const person = { x: 0, z: 0, action: 'walk' }
  const step = createMotion(person)
  step(0)
  let pose
  for (let i = 1; i <= 60; i++) {
    person.x += speed / 60
    pose = step(i / 60)
  }
  return { step, person, pose }
}
test('arms swing opposite to the same-side leg with little lateral motion', () => {
  const neutral = [66, 126, 58, 143, 54, 157, 121, 126, 128, 144, 131, 155, 71, 199, 121, 199]
  const { pose } = track(3.68)
  const sample = (stride, side) => projectPose({ ...pose, stride }, side, false, neutral, neutral).p
  const a = sample(0.8, true),
    b = sample(-0.8, true)
  assert.ok(a[4] > b[4] && a[12] < b[12])
  assert.ok(a[10] < b[10] && a[14] > b[14])
  for (const s of [-1, -0.5, 0, 0.5, 1]) {
    const p = sample(s, false)
    assert.ok(Math.abs(p[4] - neutral[4]) < 7)
    assert.ok(Math.abs(p[10] - neutral[10]) < 7)
  }
})
test('faster steps swing more, stopped feet settle and pose changes ease in', () => {
  const slow = track(0.68),
    normal = track(3.68),
    fast = track(6.4)
  assert.ok(slow.pose.amplitude < normal.pose.amplitude && normal.pose.amplitude < fast.pose.amplitude)
  const { person, step, pose } = normal
  const stopping = step(1.04)
  assert.equal(stopping.phase, pose.phase)
  assert.ok(stopping.walking > 0 && stopping.walking < pose.walking)
  for (let i = 2; i < 18; i++) step(1 + 0.04 * i)
  assert.ok(step(1.76).amplitude < 0.001)
  person.action = 'dance'
  assert.ok(step(1.8).dancing < 1)
  assert.equal(step(1.92).dancing > 0, true)
  person.action = 'sit'
  const sitting = step(1.96)
  assert.ok(sitting.dancing > 0 && sitting.sitting > 0 && sitting.sitting < 1)
  person.action = 'idle'
  person.z = 50
  assert.equal(step(2).sitting, 0)
})

test('footfalls alternate with the actual stride and ignore blocked motion, dancing and warps', () => {
  const person = { x: 0, z: 0, action: 'walk' }
  const feet = []
  const update = createMotion(person, (side, speed) => feet.push([side, speed]))
  update(0)
  for (let i = 1; i <= 60; i++) {
    person.x += 3.68 / 60
    update(i / 60)
  }
  assert.deepEqual(
    feet.map(([side]) => side),
    [1, -1, 1, -1],
  )
  assert.ok(feet.every(([, v]) => Math.abs(v - 3.68) < 0.01))
  for (let i = 61; i <= 120; i++) update(i / 60)
  person.x += 15
  update(2.02)
  person.action = 'dance'
  for (let i = 122; i <= 180; i++) {
    person.x += 0.064
    update(i / 60)
  }
  assert.equal(feet.length, 4)
})
