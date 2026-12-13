import { akari } from './profile.js'
import { models, supported, cleanReply, messages, inappropriate } from './model.js'
import { lookup } from './lookup.js'
import { createMemory } from './memory.js'
import { removeEcho, conflict } from './response.js'
import { moves } from '../steps.js'
import { conversationalCue, chooseReaction } from './conversation.js'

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
    index = -1
  const threads = new Map()
  const interests = createMemory(env)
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
        interests.save(task.profile.name, task.line, task.scene)
        task.thread.history = [
          ...task.thread.history.slice(-14),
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
    if (worker || unavailable || !models[index]) return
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
          status('ready', '近くのNPCに話しかけたり、NPC同士の雑談を聞いたりできます。')
          return
        }
        if (d.type === 'answer' && task?.id === d.id) {
          task.sent = false
          const output = String(d.text ?? '')
          const candidate = task.render ? task.render(output) : cleanReply(output, task.profile, task.history)
          const text = task.render ? candidate : removeEcho(task.prompt, candidate)
          elapsed = (task.spent || 0) + (d.elapsed || 0)
          if (!text || conflict(text, task)) {
            if (!task.retried) {
              task.retried = task.sent = true
              task.spent = elapsed
              task.id = ++serial
              const note = '質問文の引用や前と同じ答えは避けて、一言で返す。'
              const retry = [
                { role: 'system', content: task.input[0].content + '\n' + note },
                ...task.input.slice(1),
              ]
              worker.postMessage({ type: 'talk', id: task.id, messages: retry, social: task.social })
              return
            }
            if (task.fallback) return deliver({ text: task.fallback, elapsed, ai: true, planned: true })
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
    if (
      !background &&
      /(?:人間|AI|ＡＩ|中の人|bot|ボット)(?:なの|ですか|いる|いんの|[？?]|が操作|だよね|なのかな)/i.test(line)
    )
      return Promise.resolve({ text: 'AIだよ。このブラウザで動いてるよ' })
    const id = ++serial,
      controller = new AbortController()
    const profile = extra.profile || akari
    // Private turns and unfinished weather questions belong to the addressee.
    // Overheard exchanges get a disposable thread with no private turns.
    let thread = !background && threads.get(profile.name)
    if (!thread || Date.now() - thread.lastUse > 1800000) thread = { history: [], question: null }
    if (Date.now() - thread.lastUse > 180000) thread.question = null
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
      const { place, period, track } = context()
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
          const social = extra.social
          const cue = background
            ? {}
            : conversationalCue(
                line,
                memory,
                { ...extra, profile, track },
                interests.read(profile.name),
                interests.read(profile.name, true),
              )
          const choice = cue.options ? chooseReaction(line, profile, memory, cue.options) : null
          task.render = choice?.render
          const input =
            choice?.messages ??
            extra.dialogue ??
            messages(line, player, place, period, memory, { ...extra, memory: cue.guide, track })
          task.prompt = social
            ? social.last || ''
            : extra.dialogue
              ? input.at(-1).content.replace(' /no_think', '')
              : line
          const scene = {
            place: player.room === 'inside' ? 'お店の中' : place,
            track,
            dance: player.action === 'dance' ? moves[player.move] : null,
          }
          Object.assign(task, {
            input,
            sent: true,
            scene,
            fallback: cue.fallback,
            place,
            action: extra.action,
            history: social?.history ?? memory,
            social: !!social,
          })
          worker.postMessage({ type: 'talk', id, messages: input, planning: !!choice, social: !!social })
        })
        .catch(() => {
          if (task?.id === id) finish(null)
        })
    })
  }
  return {
    context,
    interests,
    leave() {
      cancel()
      for (const thread of threads.values()) thread.question = null
    },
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
