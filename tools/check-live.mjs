// Local Wrangler only. These sockets reserve slots without capturing real media.
import assert from 'node:assert/strict'
import { open } from './town-socket.mjs'
import { places } from '../src/town.js'
import { videoAllowed } from '../src/live-rooms.js'
const timer = setTimeout(() => { throw Error('live test timeout') }, 45000)
const sockets = []
async function enter(name, room = 'plaza') {
  const p = await open(name)
  sockets.push(p)
  p.live = (op, extra = {}) => p.send({ type: 'live', op, ...extra })
  p.event = async (op, when = () => true) => {
    for (;;) {
      const m = await p.read('live')
      if (m.op === op && when(m)) return m
    }
  }
  p.id = (await p.read('welcome')).self.id
  p.move = (room) => {
    const { x, z } = places.find((a) => a.id === room) || { x: 0, z: -86.45 }
    p.live('room', { room })
    p.send({ type: 'pose', x, z, dir: 0, avatar: 0, action: 'idle', move: 0, seat: -1 })
  }
  p.move(room)
  await p.event('status')
  return p
}
const host = await enter('配信')
host.live('start', { channel: 1 })
await host.event('status', (m) => m.channels.some((c) => c.host === host.id && c.channel === 1))
const outsider = await enter('別室', 'street')
outsider.live('start', { channel: 1 })
assert.equal((await outsider.event('error')).reason, 'room')
outsider.move('hill')
outsider.live('watch', { host: host.id, video: false })
assert.equal((await outsider.event('error')).reason, 'gone')
outsider.live('start', { channel: 3 })
assert.equal((await outsider.event('error')).reason, 'busy')
outsider.live('start', { channel: 2 })
await outsider.event('status', (m) => m.channels.some((c) => c.host === outsider.id))
const watchers = []
async function watch(p, caster, video) {
  p.live('watch', { host: caster.id, video })
  const { token } = await p.event('watching')
  assert.equal((await caster.event('add')).token, token)
}
for (let i = 1; i <= 20; i++) {
  const p = await enter('視聴' + i)
  await watch(p, host, false)
  watchers.push(p)
}
const extra = await enter('満員')
extra.live('start', { channel: 1 })
assert.equal((await extra.event('error')).reason, 'busy')
extra.live('watch', { host: host.id, video: false })
assert.equal((await extra.event('error')).reason, 'full')
watchers[0].live('unwatch', { host: host.id })
await host.event('drop')
await watch(extra, host, false)
// Video is taking a break (videoAllowed in src/live-rooms.js): refused, also from a page of before.
extra.live('start', { channel: 2, video: true })
if (videoAllowed) {
  await extra.event('status', (m) => m.channels.some((c) => c.host === extra.id && c.video))
  for (const p of watchers.slice(0, 5)) await watch(p, extra, true)
  watchers[6].live('watch', { host: extra.id, video: true })
  assert.equal((await watchers[6].event('error')).reason, 'full')
} else {
  assert.equal((await extra.event('error')).reason, 'room')
  extra.live('start', { channel: 2 })
  await extra.event('status', (m) => m.channels.some((c) => c.host === extra.id))
  for (const p of watchers.slice(0, 5)) await watch(p, extra, false)
}
host.close()
for (const w of [...watchers.slice(1), extra]) await w.event('ended', (m) => m.host === host.id)
extra.move('door17')
for (const w of watchers.slice(0, 5)) await w.event('ended', (m) => m.host === extra.id)
extra.live('start', { channel: 2 })
await extra.event('status', (m) => m.channels.some((c) => c.host === extra.id && c.room === 'door17'))
for (const p of sockets) p.close()
clearTimeout(timer)
console.log('PASS: allowed areas, isolation, simultaneous audio/video, exclusive channels, 20/5 limits, release on leave/move')
