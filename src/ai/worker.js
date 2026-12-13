import { CreateMLCEngine, deleteModelAllInfoInCache, prebuiltAppConfig } from '@mlc-ai/web-llm'
import { models } from './model.js'
let engine, active, queued
const appConfig = { ...prebuiltAppConfig, cacheBackend: 'cache' }
const send = (type, details = {}) => self.postMessage({ type, ...details })
self.onmessage = ({ data }) => {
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
        { context_window_size: 4096 },
      )
      // Trigger WebGPU shader compilation while the application is still in setup.
      send('loading', { value: 0.99, preparing: true })
      await engine.chat.completions.create({
        messages: [{ role: 'user', content: 'こんにちは /no_think' }],
        max_tokens: 1,
        extra_body: { enable_thinking: false },
        stream: false,
      })
      await engine.resetChat()
      send('ready')
    } else if (type === 'talk') {
      const start = performance.now()
      const output = await engine.chat.completions.create({
        messages: data.messages,
        max_tokens: data.planning ? 8 : 100,
        temperature: data.planning ? 0.84 : data.social ? 0.64 : 0.52,
        top_p: 0.83,
        repetition_penalty: 1.04,
        extra_body: { enable_thinking: false },
        stream: false,
      })
      const text = output.choices[0]?.message?.content || ''
      send('answer', { id, text, elapsed: Math.round(performance.now() - start) })
    }
  } catch (error) {
    if (data.cancelled) return
    const reason = String(error?.message ?? '')
    const detail = /network|fetch|download|http/i.test(reason)
      ? '配布元と通信できません。接続を確認して再試行してください。'
      : /storage|quota/i.test(reason)
        ? 'ブラウザの空き容量が足りません。'
        : /GPU|memory|adapter|f16/i.test(reason)
          ? 'GPU の初期化やメモリ確保に失敗しました。1.7Bや別のブラウザをお試しください。'
          : type === 'talk'
            ? '返事を作れませんでした。通常会話に戻しました。'
            : type === 'delete'
              ? '保存データを削除できませんでした。'
              : 'モデルを準備できませんでした。ブラウザを更新して再試行してください。'
    send('error', { id, text: detail })
  } finally {
    active = null
    if (queued) {
      const next = queued
      queued = null
      run(next)
    }
  }
}
