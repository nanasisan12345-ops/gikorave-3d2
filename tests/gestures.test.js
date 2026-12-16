import test from 'node:test'
import assert from 'node:assert/strict'
import { gestures, perform, reaction, gestureArms, validGesture } from '../src/gestures.js'
import { audience, sidelines } from '../src/audience.js'
import { Ground, roomAt } from '../src/town.js'
import { npcs } from '../src/actors.js'

test('the same gestures work in all orientations, respect cooldown and cancel on movement', () => {
  for (const id of ['wave','bow','clap','cheer','hop','laugh','surprise','nod','shake','sleepy','heart','good']) {
    const p = { action: 'idle' }
    assert.ok(gestures[id])
    assert.ok(perform(p, id, 1))
    assert.equal(perform(p, 'wave', 1.25), false)
    const motion = reaction(p, 1.45, 4)
    assert.equal(motion.id, id)
    for (const [side, back] of [[false,false],[true,false],[false,true]]) {
      const joints = Array(16).fill(95)
      gestureArms(joints, motion, side, back)
      assert.deepEqual(joints.slice(12), [95,95,95,95])
      assert.ok(joints.every(n => Number.isFinite(n) && n >= 10 && n <= 182))
    }
    p.action = 'walk'
    assert.equal(reaction(p, 1.5, 5), undefined)
    p.action = 'idle'
    assert.equal(reaction(p, 1.6, 6), undefined)
    assert.ok(perform(p, id, 3))
    assert.equal(reaction(p, 5, 9), undefined)
  }
  for (const bad of ['__proto__', 'constructor', 'dance', {}, null, 2]) assert.equal(validGesture(bad), false)
})

test('spectators stay on the sides through the set and only return after the last dancer stops', () => {
  for (const pair of [false,true]) {
    const people = structuredClone(npcs)
    const ground = new Ground()
    const watching = audience(ground, people)
    const player = { room: 'club', x: -14.48, z: -14, action: 'dance' }
    const original = structuredClone(people)
    const partner = { ...player, x:-16.4 }
    const players = pair ? [player,partner] : [player]
    const tick = (begin, end) => {
      for (let t = begin; t < end; t += .04) watching.step(.04, t, players)
    }
    tick(0, 12)
    const fans = people.filter(p => p.applause)
    assert.ok(fans.length >= 2 && fans.length <= 5)
    for (const p of fans) {
      assert.equal(roomAt(p.x,p.z),'club')
      assert.ok(Math.abs(p.z + 14) > 1.5)
      assert.equal(p.action, 'idle')
      assert.equal(p.dir,Math.atan2(player.x - p.x,player.z - p.z))
      assert.ok(fans.every(q => q === p || Math.hypot(p.x-q.x,p.z-q.z) > .9))
    }
    const positions = fans.map(p => [p.x,p.z])
    if (pair) player.action = 'idle'
    tick(12, 18)
    assert.ok(fans.every(p => p.applause && watching.has(p)))
    assert.deepEqual(fans.map(p => [p.x,p.z]), positions)
    assert.ok(fans.every(p => p.dir === Math.atan2(players.at(-1).x-p.x,players.at(-1).z-p.z)))
    players.at(-1).action = 'idle'
    tick(18, 19)
    assert.ok(fans.every(p => p.applause === 'clap'))
    tick(19, 36)
    assert.equal(watching.size, 0)
    for (const p of fans) {
      const home = original[people.indexOf(p)]
      assert.ok(Math.hypot(home.x - p.x,home.z - p.z) < .1)
      assert.equal(p.action, home.action)
    }
  }
})

test('unavailable audience positions and busy residents are never commandeered', () => {
  const crowd = structuredClone(npcs)
  const watchers = audience(new Ground(), crowd)
  const players = sidelines.map(pos => ({ ...pos, action:'dance', room:'club' }))
  watchers.step(.04, 1, players)
  assert.equal(watchers.size,0)
})

test('only one music lover joins a long performance and returns to cheering', () => {
  const people = structuredClone(npcs), crowd = audience(new Ground(),people)
  const dancers = [{room:'club',x:-14.48,z:-14,action:'dance'}]
  const solo = () => people.filter(p => crowd.has(p) && p.action === 'dance').length
  for (let i=0;i<560;i++) crowd.step(.04,i*.04,dancers)
  assert.equal(solo(),1)
  for (let i=560;i<760;i++) crowd.step(.04,i*.04,dancers)
  assert.equal(solo(),0)
})
