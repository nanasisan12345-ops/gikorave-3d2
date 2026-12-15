import test from 'node:test'
import assert from 'node:assert/strict'
import { createAssistant } from '../src/ai/controller.js'
import { failure, generateReply, observeDevice, recommendation } from '../src/ai/health.js'
import { models } from '../src/ai/model.js'
import { profiles } from '../src/ai/neighbors.js'
import { localChat } from '../src/chat.js'

const player = { name: '非公開の名前', room: 'street' }
function setup(t, index = 0) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'] })
  const env = Object.assign(new EventTarget(), {
    document: new EventTarget(),
    isSecureContext: true,
    location: { protocol: 'https:' },
    navigator: { gpu: {}, userAgent: 'Chrome/140 Edg/140 非公開の端末情報' },
    Worker: true,
    caches: {},
  })
  const workers = []
  let last
  const ai = createAssistant({
    env,
    context: () => ({ place: '開発局通り', period: '夜' }),
    pause: () => 0,
    workerFactory() {
      const worker = {
        postMessage(m) {
          last = m
        },
        terminate() {
          this.stopped = true
        },
      }
      workers.push(worker)
      return worker
    },
  })
  const send = (data) => workers.at(-1).onmessage({ data })
  const visible = (show) => {
    env.document.hidden = !show
    env.document.dispatchEvent(new Event('visibilitychange'))
  }
  ai.select(index)
  ai.start()
  send({ type: 'ready', deviceLost: false })
  t.after(() => ai.disable())
  return { ai, workers, env, visible, send, last: () => last, tick: (ms) => t.mock.timers.tick(ms) }
}

test('1.7B recommendation on mobile, low CPU, memory or GPU limits, and unknown hardware', () => {
  const nav = { deviceMemory: 8, hardwareConcurrency: 12 }
  const gpu = { limits: { maxBufferSize: 2 ** 30, maxStorageBufferBindingSize: 2 ** 30 } }
  assert.deepEqual(
    models.map((model) => model.id),
    ['Qwen3-4B-q4f16_1-MLC', 'Qwen3-1.7B-q4f16_1-MLC'],
  )
  assert.match(recommendation(nav, gpu), /4Bも選べます/)
  for (const text of [
    recommendation({ ...nav, userAgent: 'Mobile' }, gpu),
    recommendation({ ...nav, hardwareConcurrency: 2 }, gpu),
    recommendation({ ...nav, deviceMemory: 2 }, gpu),
    recommendation(nav, { limits: { ...gpu.limits, maxStorageBufferBindingSize: 2 ** 27 } }),
    recommendation({}, undefined),
  ]) {
    assert.match(text, /1\.7Bを推奨/)
    assert.doesNotMatch(text, /4B/)
  }
})

test('worker observes the engine device just once and restores requestDevice even if setup fails', async () => {
  const device = {}
  const proto = {
    async requestDevice() {
      return device
    },
  }
  const original = proto.requestDevice
  let observed
  const restore = observeDevice(proto, (d) => {
    observed = d
  })
  assert.equal(await proto.requestDevice(), device)
  assert.equal(observed, device)
  assert.equal(proto.requestDevice, original)
  restore()
  observeDevice(proto, () => {})()
  assert.equal(proto.requestDevice, original)
  observeDevice(Object.freeze(proto), () => {})()
})

test('GPU loss, GPU allocation, host memory, network and storage errors are distinct and sanitised', () => {
  for (const [message, kind] of [
    ['Device was lost', 'device'],
    ['GPUOutOfMemoryError', 'gpuMemory'],
    ['Array buffer allocation failed', 'memory'],
    ['Failed to fetch', 'network'],
    ['QuotaExceededError', 'storage'],
  ]) {
    const problem = failure({ name: player.name, message: message + ' 非公開' }, 'worker')
    assert.deepEqual(problem, { kind, name: 'Error' })
  }
})

for (const [index, model] of models.entries()) {
  test(model.label + ' bounds 600 turns across three residents over 150 simulated minutes', async (t) => {
    const { ai, send, last, tick } = setup(t, index)
    const names = ['ハル', 'ユズ', 'あかり']
    for (let n = 0; n < 600; n++) {
      tick(15000)
      if (last().type === 'ping') send({ type: 'pong', id: last().id })
      const name = names[n % 3]
      const response = ai.ask(name + 'へ、風が気持ちいいね' + n, player, { profile: profiles.get(name) })
      await Promise.resolve()
      const { messages, id } = last()
      assert.equal(messages.length, 2 + 2 * Math.min(model.turns, Math.floor(n / 3)))
      for (const msg of messages.filter((m) => m.role === 'user')) assert.ok(msg.content.startsWith(name))
      if (n >= (model.turns + 1) * 3) {
        assert.match(messages[0].content, /以前話した話題：天気/)
        assert.doesNotMatch(messages[0].content, /風が気持ちいいね/)
      }
      send({ type: 'answer', id, text: '波の音がするよ' + n })
      assert.ok((await response).ai)
    }
    send({ type: 'error', ...failure(new RangeError('Array buffer allocation failed'), 'worker') })
    assert.match(ai.snapshot().detail, /ブラウザのメモリ不足/)
    const [report] = ai.snapshot().diagnostics
    assert.equal(report.generations, 600)
    assert.equal(report.history, model.turns * 2 * 3)
    assert.equal(report.browser, 'Edge')
    assert.equal(report.model, model.id)
    assert.doesNotMatch(JSON.stringify(report), /非公開|風|波|ハル|Edg\//)
  })
}

test('tight token budgets drop complete pairs and reset KV state on both success and memory errors', async () => {
  let resets = 0
  const request = {
    messages: ['指示', '古い発言'.repeat(200), '古い答え', '直前', '前の答え', '最後'].map((content) => ({
      content,
    })),
  }
  const engine = {
    tokenize: async (text) => ({ length: text.length }),
    resetChat: async () => {
      resets++
    },
    chat: {
      completions: {
        create: async ({ messages }) => {
          assert.deepEqual(
            messages.map((m) => m.content),
            ['指示', '直前', '前の答え', '最後'],
          )
          if (resets) throw new RangeError('out of memory')
          return { choices: [{ message: { content: '大丈夫' } }] }
        },
      },
    },
  }
  assert.equal(await generateReply(engine, request, 256), '大丈夫')
  await assert.rejects(generateReply(engine, request, 256), /out of memory/)
  assert.equal(resets, 2)
  assert.equal(request.messages.length, 6)
})

test('hidden tabs do not trigger false worker failures, resume confirms liveness and checks for lost workers', (t) => {
  const { ai, workers, visible, env, send, last, tick } = setup(t)
  visible(false)
  tick(600000)
  assert.equal(workers.length, 1)
  assert.ok(ai.enabled)
  visible(true)
  assert.equal(last().type, 'ping')
  send({ type: 'pong', id: last().id })
  tick(13000)
  assert.ok(ai.enabled)
  env.document.dispatchEvent(new Event('resume'))
  const stale = last().id
  env.dispatchEvent(new Event('pageshow'))
  send({ type: 'pong', id: stale })
  tick(12000)
  assert.equal(ai.enabled, false)
  assert.equal(ai.snapshot().diagnostics[0].hiddenMs, 600000)
  assert.match(ai.snapshot().reason, /ワーカー/)
  assert.ok(workers[0].stopped)
  tick(1500)
  assert.equal(workers.length, 2)
  send({ type: 'ready', deviceLost: false })
  assert.ok(ai.enabled)
  assert.equal(ai.snapshot().reason, '')
  workers[0].onerror()
  assert.ok(ai.enabled)
  workers[1].onmessageerror()
  tick(60000)
  assert.equal(workers.length, 2)
  assert.equal(ai.enabled, false)
})

test('a frozen generation falls back, retries once, preserves both diagnostics and allows an explicit switch', async (t) => {
  const { ai, workers, send, tick, last } = setup(t)
  const pending = ai.ask('内緒だよ', player)
  await Promise.resolve()
  tick(10000)
  send({ type: 'pong', id: last().id })
  tick(20000)
  send({ type: 'pong', id: last().id })
  tick(5000)
  assert.equal(await pending, null)
  assert.equal(ai.busy, false)
  assert.match(ai.snapshot().detail, /生成が時間切れ.*通常セリフ/)
  tick(1500)
  assert.deepEqual(last(), { type: 'init', index: 0 })
  send({ type: 'error', kind: 'gpuMemory', name: 'GPUOutOfMemoryError' })
  tick(60000)
  assert.equal(workers.length, 2)
  assert.match(ai.snapshot().detail, /GPUメモリ不足.*1\.7B/)
  assert.equal(await ai.ask('元気？', player), null)
  assert.deepEqual(
    ai.snapshot().diagnostics.map((d) => d.kind),
    ['timeout', 'gpuMemory'],
  )
  ai.select(1)
  assert.equal(workers.length, 2)
  ai.start()
  assert.deepEqual(last(), { type: 'init', index: 1 })
})

test('an unresponsive 1.7B worker is distinct from a generation timeout and falls back after one restart', async (t) => {
  const { ai, workers, send, tick, last } = setup(t, 1)
  const pending = ai.ask('夕方はいいね', player)
  await Promise.resolve()
  tick(10000)
  assert.equal(last().type, 'ping')
  tick(12000)
  assert.equal(await pending, null)
  assert.equal(ai.snapshot().diagnostics[0].kind, 'worker')
  tick(1500)
  send({ type: 'error', kind: 'memory', name: 'RangeError' })
  tick(60000)
  assert.equal(workers.length, 2)
  assert.match(ai.snapshot().detail, /通常セリフ.*他のタブ/)
  assert.doesNotMatch(ai.snapshot().detail, /1\.7Bへの切り替え/)
})

test('device loss while hidden delays recovery until return and disabling cancels a pending restart', (t) => {
  const { ai, visible, send, workers, tick } = setup(t)
  visible(false)
  send({ type: 'error', kind: 'device', name: 'DeviceLostError' })
  assert.equal(ai.snapshot().diagnostics[0].deviceLost, true)
  assert.match(ai.snapshot().detail, /WebGPUが停止/)
  tick(40000)
  assert.equal(workers.length, 1)
  visible(true)
  assert.equal(workers.length, 2)
  ai.disable()
  ai.start()
  workers.at(-1).onerror({ error: new Error('out of memory') })
  ai.disable()
  tick(40000)
  assert.equal(workers.length, 3)
  assert.equal(ai.snapshot().state, 'off')
})

test('an interrupted direct conversation falls back on the same turn and accepts the next message', async (t) => {
  const { ai, send, last, tick } = setup(t)
  const rows = []
  const form = {}
  const input = { focus() {}, blur() {} }
  const original = globalThis.document
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  const nodes = {
    '#log': { children: rows, append: (row) => rows.push(row) },
    '#msg': input,
    '#say': form,
    '#address': {},
  }
  globalThis.document = {
    querySelector: (s) => nodes[s],
    createElement: () => ({ dataset: {}, append() {} }),
    createTextNode: (text) => text,
  }
  const user = { ...player, x: 0, z: 0 }
  const npc = { ...user, name: 'あかり', npc: true }
  let time = 0
  const chat = localChat(
    user,
    [npc],
    () => time,
    ai,
    () => time * 1000,
  )
  chat.select(npc)
  input.value = '風が強いね'
  form.onsubmit({ preventDefault() {} })
  await Promise.resolve()
  assert.equal(last().type, 'talk')
  send({ type: 'error', kind: 'device', name: 'DeviceLostError' })
  await Promise.resolve()
  assert.equal(rows.length, 2)
  assert.equal(rows.at(-1).dataset.name, npc.name)
  assert.ok(npc.message)
  tick(1500)
  send({ type: 'error', kind: 'memory', name: 'RangeError' })
  time = 2
  input.value = 'ありがとう'
  form.onsubmit({ preventDefault() {} })
  chat.tick((time = 4))
  assert.equal(rows.length, 4)
  assert.equal(rows.at(-1).dataset.name, npc.name)
  assert.ok(npc.message)
})

test('unsupported devices stay unsupported after leaving the town', () => {
  const ai = createAssistant({ env: { isSecureContext: false } })
  ai.disable()
  assert.equal(ai.snapshot().state, 'unsupported')
  assert.match(ai.snapshot().detail, /HTTPS/)
})
