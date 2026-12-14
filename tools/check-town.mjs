import assert from 'node:assert/strict'
const url = 'ws://127.0.0.1:8793/town'
const headers = { Origin: 'https://nanasisan12345-ops.github.io' }
const wait = setTimeout(() => { throw Error('town test timeout') }, 30000)
export async function open(name) {
  const ws = new WebSocket(url, { headers })
  const queue = [], pending = []
  const receive = msg => {
    const i = pending.findIndex(w => w.type === msg.type)
    if (i >= 0) pending.splice(i, 1)[0].resolve(msg)
    else queue.push(msg)
  }
  ws.onclose = e => receive({ type: 'close', code: e.code })
  ws.onmessage = e => receive(JSON.parse(e.data))
  const send = data => ws.send(JSON.stringify(data))
  ws.onopen = () => { if (name) send({ type: 'join', name }) }
  const read = type => {
    const i = queue.findIndex(m => m.type === type)
    if (i >= 0) return Promise.resolve(queue.splice(i, 1)[0])
    return new Promise(resolve => pending.push({ type, resolve }))
  }
  return { ws, send, read, close: () => ws.close() }
}
const a = await open('あお')
const { self } = await a.read('welcome')
const b = await open('あお')
const second = await b.read('welcome')
assert.deepEqual(second.peers, [self])
assert.notEqual(second.self.name, self.name)
assert.deepEqual((await a.read('joined')).peer, second.self)
a.send({ type: 'say', text: '<b>hello</b>', id: second.self.id })
const post = await b.read('post')
assert.equal(post.id, self.id)
assert.deepEqual(await a.read('post'), post)
b.send({ type: 'report', id: self.id, key: post.key })
assert.match((await b.read('notice')).text, /通報しました/)
a.send({ type: 'say', text: 'a'.repeat(81) })
assert.match((await a.read('notice')).text, /80/)
b.send({ type: 'leave', id: self.id })
assert.equal((await a.read('left')).id, second.self.id)
const c = await open('c')
await c.read('welcome')
c.close()
await a.read('left')
a.send({ type: 'ping' })
await a.read('pong')
const peers = []
for (let i = 1; i < 20; i++) {
  const p = await open('p' + i)
  assert.equal((await p.read('welcome')).peers.length, i)
  peers.push(p)
}
const full = await open()
assert.equal((await full.read('close')).code, 4001)
a.send({ type: 'say', text: 'x'.repeat(520) })
assert.equal((await a.read('close')).code, 1008)
for (const p of peers) p.close()
clearTimeout(wait)
console.log('PASS: join, leave, close, identity, length, report, heartbeat, capacity')
