// Keep browser messages, prompts, URLs and full user-agent strings out of diagnostics.
const reasons = {
  device: 'WebGPUが停止しました',
  gpuMemory: 'GPUメモリ不足の可能性があります',
  memory: 'ブラウザのメモリ不足の可能性があります',
  worker: 'AIワーカーが応答しません',
  timeout: '返事の生成が時間切れになりました',
  loading: '読み込みが時間切れになりました',
  storage: 'ブラウザの保存容量が足りません',
  network: 'モデル配布元と通信できません',
  init: 'モデルを準備できませんでした',
  delete: '保存データを削除できませんでした',
  generation: '返事を生成できませんでした',
}

const errorNames = new Set([
  'TypeError', 'RangeError', 'RuntimeError', 'AbortError', 'DOMException', 'QuotaExceededError',
  'NetworkError', 'OperationError', 'DataCloneError', 'DeviceLostError', 'GPUOutOfMemoryError',
  'GPUValidationError', 'ContextWindowSizeExceededError', 'WorkerTimeout', 'LoadTimeout', 'GenerationTimeout',
])
const safeName = (name) => errorNames.has(name) ? name : 'Error'

const patterns = [
  ['device', /DeviceLostError|device (?:was |is |has been )?lost|GPUDeviceLost/i],
  ['gpuMemory', /GPUOutOfMemory|GPU.{0,60}(?:memory|allocat|buffer size)|out of (?:video|GPU) memory|out of memory.{0,60}GPU|VRAM/i],
  ['storage', /quota|storage full/i],
  ['memory', /out of memory|Array buffer allocation failed|memory allocation|bad_alloc|could not allocate|cannot enlarge memory|memory\.grow/i],
  ['network', /network|fetch|download|http status/i],
]

export function failure(error, fallback) {
  const message = String(error?.name || '') + ' ' + String(error?.message ?? error ?? '')
  const kind = patterns.find(([, pattern]) => pattern.test(message))?.[0] || fallback
  return { kind, name: safeName(error?.name) }
}

export function failureInfo({ kind, name, deviceLost }, stats) {
  if (!Object.hasOwn(reasons, kind)) kind = 'generation'
  const { userAgent = '', history, generations, hiddenMs, model } = stats
  const browser = /Edg(?:A|iOS)?\//.test(userAgent)
    ? 'Edge'
    : /Firefox|FxiOS/.test(userAgent)
      ? 'Firefox'
      : /Chrome|CriOS/.test(userAgent)
        ? 'Chrome'
        : /Safari/.test(userAgent)
          ? 'Safari'
          : '不明'
  return {
    reason: reasons[kind],
    diagnostic: {
      kind,
      name: safeName(name),
      deviceLost: kind === 'device' || (typeof deviceLost === 'boolean' ? deviceLost : null),
      model,
      history,
      generations,
      hiddenMs,
      browser,
    },
  }
}

// WebLLM 0.2.89 owns its device and exposes no lost callback. Observe the actual
// request in this dedicated worker only, restoring the method after acquisition.
export function observeDevice(prototype, onDevice) {
  const original = prototype?.requestDevice
  if (!original || !Object.getOwnPropertyDescriptor(prototype, 'requestDevice')?.writable) return () => {}
  function restore() {
    if (prototype.requestDevice === request) prototype.requestDevice = original
  }
  async function request(...args) {
    restore()
    const device = await original.apply(this, args)
    onDevice(device)
    return device
  }
  prototype.requestDevice = request
  return restore
}

export function recommendation(nav, adapter) {
  const mobile =
    nav.userAgentData?.mobile ||
    /Android|iPhone|iPad|Mobile/i.test(nav.userAgent || '') ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)
  const limits = adapter?.limits
  if (
    mobile ||
    nav.deviceMemory < 8 ||
    nav.hardwareConcurrency < 8 ||
    limits?.maxBufferSize < 2 ** 30 ||
    limits?.maxStorageBufferBindingSize < 2 ** 30
  )
    return 'この端末では1.7Bを推奨します。重い場合は通常セリフのまま遊べます。'
  if (
    nav.deviceMemory >= 8 &&
    nav.hardwareConcurrency >= 8 &&
    limits?.maxBufferSize >= 2 ** 30 &&
    limits.maxStorageBufferBindingSize >= 2 ** 30
  )
    return '省メモリの1.7Bを推奨します。GPUメモリに余裕があれば高品質の4Bも選べます。'
  return '端末の性能を確認できない場合は1.7Bを推奨します。'
}

export async function generateReply(engine, request, context) {
  // Keep user/assistant pairs intact and reserve space for chat templates and the reply.
  const messages = request.messages.slice()
  while (messages.length >= 4) {
    const tokens = await engine.tokenize(messages.map((m) => m.content).join('\n'))
    if (tokens.length + 16 * messages.length + 160 <= context) break
    messages.splice(1, 2)
  }
  try {
    const output = await engine.chat.completions.create({
      messages,
      max_tokens: request.planning ? 8 : 100,
      temperature: request.planning ? 0.84 : request.social ? 0.64 : 0.52,
      top_p: 0.83,
      repetition_penalty: 1.04,
      extra_body: { enable_thinking: false },
      stream: false,
    })
    return output.choices[0]?.message?.content || ''
  } finally {
    // History is rebuilt per NPC. Never retain a KV prefix from a previous request.
    await engine.resetChat()
  }
}
