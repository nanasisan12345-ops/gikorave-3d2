import { akari } from './profile.js'
import { models, supported, cleanReply, messages, inappropriate } from './model.js'
import { lookup } from './lookup.js'
import { removeEcho } from './response.js'
import { planConversation } from './conversation.js'

const names = {
  off: '無効',
  init: '準備中',
  loading: 'ダウンロード中',
  ready: '有効',
  error: 'エラー',
  unsupported: '未対応',
  deleting: '削除中',
}
// Keep the response readable even on a fast GPU. Inference counts toward the pause.
export function reactionTime(text, random = Math.random) {
  return Math.round(440 + Math.min(1250, text.length * 27) + random() * 840)
}
export function createAssistant({
  env = window,
  context,
  workerFactory = () => new Worker('./npc-worker.js', { type: 'module' }),
  update = () => {},
  pause = reactionTime,
}) {
  const unavailable = supported(env)
  let state = unavailable ? 'unsupported' : 'off',
    detail = unavailable,
    progress = 0,
    index = 0
  const threads = new Map()
  let worker,
    task,
    watchdog,
    serial = 0,
    elapsed = 0
  const snapshot = () => ({
    state,
    label: names[state],
    progress,
    detail,
    index,
    elapsed,
    speaker: task?.profile.name,
    busy: !!task && !task.background,
  })
  const notify = () => update(snapshot())
  function status(next, text = '') {
    state = next
    detail = text
    notify()
  }
  function finish(result) {
    if (!task) return
    const prev = task
    task = null
    clearTimeout(prev.timer)
    clearTimeout(prev.pause)
    prev.controller.abort()
    prev.resolve(result)
    notify()
  }
  function deliver(result) {
    const current = task
    const show = () => {
      if (current !== task) return
      if (result?.ai && !task.background) {
        task.thread.history = [
          ...task.thread.history.slice(-2),
          { role: 'user', content: task.line },
          { role: 'assistant', content: result.text },
        ]
      }
      finish(result)
    }
    const delay =
      current.background || !result?.text ? 0 : pause(result.text) - (Date.now() - current.started)
    if (delay > 0) current.pause = setTimeout(show, delay)
    else show()
  }
  function close(next = 'off', text = '') {
    clearTimeout(watchdog)
    worker?.terminate()
    worker = null
    threads.clear()
    elapsed = progress = 0
    finish(null)
    status(next, text)
  }
  function error(text) {
    close('error', text)
  }
  function watch() {
    clearTimeout(watchdog)
    watchdog = setTimeout(() => error('読み込みが長時間止まりました。再試行してください。'), 180000)
  }
  function start(type = 'init') {
    if (worker || unavailable) return
    status(type === 'delete' ? 'deleting' : 'init')
    try {
      const instance = (worker = workerFactory())
      watch()
      instance.onerror = () => {
        if (worker === instance) error('AIの読み込みに失敗しました。通信環境をご確認ください。')
      }
      instance.onmessage = ({ data: d }) => {
        if (worker !== instance) return
        if (d.type === 'unsupported') return close('unsupported', d.text)
        if (d.type === 'error') return error(d.text)
        if (d.type === 'deleted') return close('off', '選択中のモデルのキャッシュを削除しました。')
        if (d.type === 'loading') {
          watch()
          progress = Math.max(progress, d.value)
          status(d.preparing || progress >= 0.99 ? 'init' : 'loading')
          return
        }
        if (d.type === 'ready') {
          clearTimeout(watchdog)
          progress = 1
          status('ready', '近くの住人に話しかけたり、住人同士の雑談を聞いたりできます。')
          return
        }
        if (d.type === 'answer' && task?.id === d.id) {
          task.sent = false
          const output = String(d.text ?? '')
          const choice = Number(
            output
              .replace(/<think>[\s\S]*?<\/think>/gi, '')
              .trim()
              .match(/^([123])(?:\D|$)/)?.[1],
          )
          const spoken = task.render ? (choice ? task.render(choice) : '') : output
          const candidate = cleanReply(spoken, task.profile, task.thread.history)
          const text = removeEcho(task.prompt, candidate)
          elapsed = (task.spent || 0) + (d.elapsed || 0)
          if (!text) {
            if (!task.retried) {
              task.retried = task.sent = true
              task.spent = elapsed
              task.id = ++serial
              const note = '相手の言葉は引用しない。自分の気持ちか体験を一つだけ、友達に話す言葉で返す。'
              const retry = task.render
                ? task.input
                : [{ role: 'system', content: task.input[0].content + '\n' + note }, task.input.at(-1)]
              worker.postMessage({ type: 'talk', id: task.id, messages: retry, planning: !!task.render })
              return
            }
            return deliver(null)
          }
          deliver({ text, elapsed, ai: true, planned: !!task.render })
        }
      }
      instance.postMessage({ type, index })
    } catch {
      error('AIを起動できませんでした。通常会話を使えます。')
    }
  }
  function cancel() {
    if (!task) return
    if (task.sent) worker?.postMessage({ type: 'cancel', id: task.id })
    finish({ cancelled: true })
  }
  function ask(line, player, extra = {}) {
    const background = !!(extra.initiate || extra.dialogue)
    if (!background && task?.background) cancel()
    if (task || state !== 'ready') return Promise.resolve(null)
    if (!background && inappropriate(line)) return Promise.resolve({ text: 'んー、その話はちょっとパス。' })
    const id = ++serial,
      controller = new AbortController()
    const profile = extra.profile || akari
    // Private turns and unfinished weather questions belong to the addressee.
    // Overheard exchanges get a disposable thread with no private turns.
    let thread = !background && threads.get(profile.name)
    if (!thread || Date.now() - thread.lastUse > 180000) thread = { history: [], question: null }
    if (!background) {
      thread.lastUse = Date.now()
      threads.set(profile.name, thread)
    }
    return new Promise((resolve) => {
      task = {
        id,
        controller,
        line,
        resolve,
        background,
        started: Date.now(),
        profile,
        thread,
        timer: setTimeout(() => error('応答に時間がかかっています。通常会話に戻しました。'), 35000),
      }
      notify()
      const { place, period } = context()
      // NPCs never run lookups, and never reuse the player's private exchanges in a public chat.
      const pending = background
        ? Promise.resolve(null)
        : lookup(line, player.name, thread.question, controller.signal)
      pending
        .then((result) => {
          if (task?.id !== id) return
          if (!background) thread.question = result?.question || null
          if (result) return deliver(result)
          const memory = thread.history
          const plan = planConversation(line, player, place, period, memory, extra)
          const input =
            extra.dialogue ?? plan?.messages ?? messages(line, player, place, period, memory, extra)
          task.render = extra.render ?? plan?.render
          task.prompt = extra.dialogue && !task.render ? input.at(-1).content.replace(' /no_think', '') : line
          task.input = input
          task.sent = true
          worker.postMessage({ type: 'talk', id, messages: input, planning: !!task.render })
        })
        .catch(() => {
          if (task?.id === id) finish(null)
        })
    })
  }
  return {
    context,
    snapshot,
    start,
    cancel,
    ask,
    disable: () => close(),
    select(i) {
      if (!worker && models[i]) {
        index = i
        notify()
      }
    },
    clear(name) {
      if (!name || task?.profile.name === name) cancel()
      if (name) threads.delete(name)
      else threads.clear()
    },
    get enabled() {
      return state === 'ready'
    },
    get background() {
      return !!task?.background
    },
    get busy() {
      return !!task
    },
  }
}
