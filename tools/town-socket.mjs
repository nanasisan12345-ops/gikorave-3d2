const url = 'ws://127.0.0.1:8793/town'
const headers = { Origin: 'https://nanasisan12345-ops.github.io' }
export async function open(name) {
  const ws = new WebSocket(url, { headers })
  const queue = [],
    pending = []
  const receive = (msg) => {
    const i = pending.findIndex((w) => w.type === msg.type)
    if (i >= 0) pending.splice(i, 1)[0].resolve(msg)
    else queue.push(msg)
  }
  ws.onclose = (e) => receive({ type: 'close', code: e.code })
  ws.onmessage = (e) => receive(JSON.parse(e.data))
  const send = (data) => ws.send(JSON.stringify(data))
  ws.onopen = () => {
    if (name) send({ type: 'join', name })
  }
  const read = (type) => {
    const i = queue.findIndex((m) => m.type === type)
    if (i >= 0) return Promise.resolve(queue.splice(i, 1)[0])
    return new Promise((resolve) => pending.push({ type, resolve }))
  }
  return { ws, send, read, close: () => ws.close() }
}
