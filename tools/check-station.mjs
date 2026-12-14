// Run against the local Wrangler emulator only, never a public broadcast.
import assert from 'node:assert/strict'
const url = 'ws://127.0.0.1:8793/studio'
const open = () => {
  const w = new WebSocket(url, { headers: { Origin: 'https://nanasisan12345-ops.github.io' } })
  const queue = [],
    waiters = []
  w.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (waiters.length) waiters.shift()(m)
    else queue.push(m)
  }
  w.onerror = (e) => console.log(e.message)
  return {
    send: (msg) => w.send(JSON.stringify(msg)),
    read: () => (queue.length ? Promise.resolve(queue.shift()) : new Promise((r) => waiters.push(r))),
    close: () => w.close(),
  }
}
setTimeout(() => {
  console.error('Timed out')
  process.exit(1)
}, 13000).unref()
const a = open(),
  b = open()
assert.equal((await a.read()).song, null)
assert.equal((await b.read()).song, null)
a.send({ type: 'play', id: 'bad', duration: 80, offset: 0 })
assert.equal((await a.read()).error, 'invalid')
a.send({ type: 'play', id: 'M7lc1UVf-VE', duration: 43200, offset: 10800 })
const s = await a.read()
assert(s.host)
assert.equal(s.song.duration, 43200)
assert.ok(s.now - s.song.start >= 10800000)
assert.deepEqual((await b.read()).song, s.song)
const c = open()
assert.deepEqual((await c.read()).song, s.song)
b.send({ type: 'stop' })
assert.deepEqual((await b.read()).song, s.song)
b.send({ type: 'play', id: 'MqSEv-QDkUQ', duration: 70, offset: 0 })
assert.equal((await b.read()).error, 'busy')
a.send({ type: 'stop' })
for (const ws of [a, b, c]) assert.equal((await ws.read()).song, null)
b.send({ type: 'play', id: 'radio/十七時の水平線.mp3', duration: 80, offset: 0 })
assert.ok((await b.read()).host)
assert.equal((await c.read()).song.id, 'radio/十七時の水平線.mp3')
assert.ok((await a.read()).song)
b.close()
assert.equal((await c.read()).song, null)
a.close()
c.close()
console.log('PASS: validation, 3 listeners, host control, late join, host disconnect')
process.exit(0)
