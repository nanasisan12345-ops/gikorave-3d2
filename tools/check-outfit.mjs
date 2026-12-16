// Use the Wrangler emulator. No public players or room involved.
import { open } from './town-socket.mjs'
import assert from 'node:assert/strict'
const timeout = setTimeout(() => { throw Error('outfit test timeout') }, 12000)
const a = await open('着替え')
await a.read('welcome')
a.send({ type: 'live', op: 'room', room: 'street' })
const b = await open('見学')
await b.read('welcome')
const pose = { type: 'pose', x: 0, z: 13, dir: 0, avatar: 0, action: 'idle', move: 0, seat: -1 }
const outfit = [3, 2, 1, 2, 5, 2, 2, 4]
for (const invalid of [[], [...outfit, 0], outfit.with(1, -1), outfit.with(0, 20),
  outfit.with(7, '#ffffff'), Array(200).fill(0)]) a.send({ ...pose, outfit: invalid })
a.send({ ...pose, outfit, unused: 'discard' })
const equipped = await b.read('pose')
assert.deepEqual(equipped.outfit, outfit)
assert(!('unused' in equipped))
const c = await open('途中参加')
await c.read('welcome')
assert.deepEqual((await c.read('pose')).outfit, outfit)
a.send({ ...pose, action: 'sit' })
for (const peer of [b, c]) {
  const reset = await peer.read('pose')
  assert.equal(reset.action, 'sit')
  assert(!('outfit' in reset))
}
for (const peer of [a,b,c]) peer.close()
clearTimeout(timeout)
console.log('PASS: outfit synchronisation, invalid choices, late join, reset and old clients')
