import assert from 'node:assert/strict'
import { open } from './town-socket.mjs'
const timer = setTimeout(() => {
  throw Error('live test timeout')
}, 50000)
async function enter(name, room = 'street') {
  const p = await open(name)
  p.live = (op, extra = {}) => p.send({ type: 'live', op, ...extra })
  p.event = async (op) => {
    for (;;) {
      const m = await p.read('live')
      if (m.op === op) return m
    }
  }
  p.id = (await p.read('welcome')).self.id
  p.live('room', { room })
  await p.event('status')
  return p
}
const host = await enter('配信')
host.live('start')
assert.equal((await host.event('status')).host, host.id)
const outsider = await enter('別室', 'hill')
outsider.live('watch', { host: host.id })
assert.equal((await outsider.event('error')).reason, 'gone')
outsider.live('start')
assert.equal((await outsider.event('status')).host, outsider.id)
const watchers = []
for (let i = 1; i <= 20; i++) {
  const p = await enter('視聴' + i)
  p.live('watch', { host: host.id })
  const { token } = await p.event('watching')
  assert.equal((await host.event('add')).token, token)
  watchers.push(p)
}
const extra = await enter('満員')
extra.live('start')
assert.equal((await extra.event('error')).reason, 'busy')
extra.live('watch', { host: host.id })
assert.equal((await extra.event('error')).reason, 'full')
watchers[0].live('stop')
await host.event('drop')
extra.live('watch', { host: host.id })
await extra.event('watching')
host.close()
await extra.event('ended')
for (const w of watchers.slice(1)) await w.event('ended')
for (const w of [...watchers, extra, outsider]) w.close()
clearTimeout(timer)
console.log(
  'PASS room isolation, concurrent hosts in separate rooms, slot protection, 20 reservations, 21st blocked, refill, host dropped',
)
