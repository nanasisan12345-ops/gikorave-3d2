import { CreateMLCEngine, deleteModelAllInfoInCache, prebuiltAppConfig } from '@mlc-ai/web-llm'
import { models } from './model.js'
import { failure, generateReply, observeDevice } from './health.js'
let engine,
  active,
  queued,
  context,
  deviceLost = null
const appConfig = { ...prebuiltAppConfig, cacheBackend: 'cache' }
const send = (type, details = {}) => self.postMessage({ type, ...details })
function report(error, fallback) {
  send('error', { ...failure(error, fallback), deviceLost })
}
function observe(device) {
  deviceLost = false
  device.lost.then(() => {
    deviceLost = true
    report({ name: 'DeviceLostError' }, 'device')
  })
  device.addEventListener('uncapturederror', ({ error }) => {
    if (self.GPUOutOfMemoryError && error instanceof self.GPUOutOfMemoryError)
      report({ name: 'GPUOutOfMemoryError' }, 'gpuMemory')
  })
}
self.addEventListener('unhandledrejection', (event) => {
  event.preventDefault()
  report(event.reason, 'worker')
})
self.onmessage = ({ data }) => {
  if (data.type === 'ping') return send('pong', { id: data.id, deviceLost })
  if (data.type === 'cancel') {
    if (queued?.id === data.id) queued = null
    if (active?.id === data.id) {
      active.cancelled = true
      engine?.interruptGenerate()
    }
    return
  }
  // A player can interrupt ambient chatter. Wait for the GPU to unwind before the next turn.
  if (active) queued = data
  else run(data)
}
async function run(data) {
  const { type, id } = data
  active = data
  try {
    if (type === 'init' || type === 'delete') {
      const model = models[data.index]?.id
      if (!model) throw Error('Unknown model')
      if (type === 'delete') {
        await deleteModelAllInfoInCache(model, appConfig)
        send('deleted')
        return
      }
      const adapter = await self.navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' })
      if (!adapter || !adapter.features.has('shader-f16')) {
        send('unsupported', {
          text: adapter
            ? 'GPU が shader-f16 に対応していません。'
            : 'WebGPU のアダプターを利用できません。PCのブラウザのグラフィック設定をご確認ください。',
        })
        return
      }
      send('loading', { value: 0 })
      context = models[data.index].context
      const restore = observeDevice(self.GPUAdapter?.prototype, observe)
      try {
        engine = await CreateMLCEngine(
          model,
          {
            appConfig,
            logLevel: 'ERROR',
            initProgressCallback: ({ progress, text }) =>
              send('loading', {
                value: Math.max(0, Math.min(0.99, progress || 0)),
                preparing: /shader|pipeline|finish|GPU cache/i.test(text),
              }),
          },
          { context_window_size: context },
        )
      } finally {
        restore()
      }
      // Trigger WebGPU shader compilation while the application is still in setup.
      send('loading', { value: 0.99, preparing: true })
      await engine.chat.completions.create({
        messages: [{ role: 'user', content: 'こんにちは /no_think' }],
        max_tokens: 1,
        extra_body: { enable_thinking: false },
        stream: false,
      })
      await engine.resetChat()
      send('ready', { deviceLost })
    } else if (type === 'talk') {
      const start = performance.now()
      const text = await generateReply(engine, data, context)
      send('answer', { id, text, elapsed: Math.round(performance.now() - start) })
    }
  } catch (error) {
    if (data.cancelled) return
    report(error, type === 'talk' ? 'generation' : type)
  } finally {
    active = null
    if (queued) {
      const next = queued
      queued = null
      run(next)
    }
  }
}
