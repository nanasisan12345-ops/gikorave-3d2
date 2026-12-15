import test from 'node:test'
import assert from 'node:assert/strict'

// Exercise the real chat and media teardown without contacting the public town.
test('cancel keeps the session, confirmed leave and rename release both sides of a broadcast', async (t) => {
  const elements = {}
  const element = () => ({
    hidden: false,
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {},
    click() { return this.onclick() },
    append() {},
    replaceChildren(child) { this.firstChild = child },
    play: async () => {},
    pause() { this.paused = true },
    getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
  })
  let ws, pc, confirmed = false
  const track = () => ({ stop() { this.stopped = true } })
  const mic = track(), speaker = track()
  function replace(key, value) {
    const before = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (before) Object.defineProperty(globalThis, key, before)
      else delete globalThis[key]
    })
  }
  replace('document', {
    getElementById: (id) => (elements[id] ??= element()),
    createElement: element,
  })
  replace('WebSocket', class {
    readyState = 1
    sent = []
    constructor() { ws = this }
    send(data) { this.sent.push(JSON.parse(data)) }
    receive(data) { this.onmessage({ data: JSON.stringify(data) }) }
    close() { this.readyState = 3 }
  })
  replace('RTCPeerConnection', class {
    iceGatheringState = 'complete'
    localDescription = { sdp: 'answer' }
    constructor() { pc = this }
    setRemoteDescription() { this.ontrack({ streams: [{ getTracks: () => [speaker] }] }) }
    setLocalDescription() {}
    close() { this.closed = true }
  })
  replace('window', { isSecureContext: true, RTCPeerConnection, addEventListener() {} })
  replace('navigator', { mediaDevices: { getUserMedia: async () => ({
    getTracks: () => [mic], getAudioTracks: () => [mic],
  }) } })
  replace('confirm', () => confirmed)
  const { townChat } = await import('../src/town-chat.js')
  const exits = []
  const town = townChat({ name: 'テスト' }, {}, (rename) => exits.push(rename))
  const enter = () => {
    town.enter()
    ws.onopen()
    ws.receive({ type: 'welcome', self: { id: 'me', name: 'テスト' }, peers: [] })
  }
  enter()
  await elements.cast.click()
  elements.townJoin.click()
  assert.equal(ws.readyState, 1)
  assert.ok(!mic.stopped)
  assert.deepEqual(exits, [])
  confirmed = true
  elements.townJoin.click()
  assert.ok(mic.stopped)
  assert.equal(ws.sent.at(-1).type, 'leave')
  assert.equal(ws.readyState, 3)
  assert.deepEqual(exits, [false])

  enter()
  ws.receive({ type: 'live', op: 'status', host: 'host', room: 'street', viewers: 0 })
  elements.watch.click()
  ws.receive({ type: 'live', op: 'watching', token: 'example' })
  ws.receive({ type: 'live', op: 'offer', token: 'example', sdp: 'offer' })
  const media = elements.liveMedia.firstChild
  town.requestExit(true)
  assert.ok(pc.closed && speaker.stopped && media.paused)
  assert.equal(media.srcObject, null)
  assert.ok(elements.livePanel.hidden)
  assert.equal(ws.sent.at(-1).type, 'leave')
  assert.equal(ws.readyState, 3)
  assert.deepEqual(exits, [false, true])
})
