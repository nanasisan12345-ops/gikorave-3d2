import { akari } from './profile.js'
import { models, supported, cleanReply, messages, inappropriate, appendTurn } from './model.js'
import { failure, failureInfo } from './health.js'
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
  error: '通常セリフ',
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
    heartbeat,
    pongTimer,
    retryTimer,
    retried = false,
    recovering = false,
    diagnostics = [],
    reason = '',
    generations = 0,
    deviceLost = null,
    hiddenAt = null,
    hiddenMs = 0,
    probe = 0,
    serial = 0,
    elapsed = 0
  const snapshot = () => ({
    state,
    label: names[state],
    progress,
    detail,
    reason,
    recovering,
    diagnostics,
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
    clearTimeout(prev.check)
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
        appendTurn(task.thread, models[index], task.line, result.text)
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
    clearInterval(heartbeat)
    clearTimeout(pongTimer)
    clearTimeout(retryTimer)
    env.document?.removeEventListener('visibilitychange', visibility)
    env.document?.removeEventListener('resume', ping)
    env.removeEventListener?.('pageshow', ping)
    worker?.terminate()
    worker = null
    recovering = false
    if (next !== 'error') reason = ''
    threads.clear()
    elapsed = progress = 0
    finish(null)
    status(next, text)
  }
  function error(problem) {
    const currentHidden = hiddenAt == null ? 0 : Math.max(0, Date.now() - hiddenAt)
    const info = failureInfo(
      { deviceLost, ...problem },
      {
        model: models[index].id,
        history:
          task?.history?.length ??
          task?.thread.history.length ??
          [...threads.values()].reduce((n, t) => n + t.history.length, 0),
        generations,
        hiddenMs: hiddenMs + currentHidden,
        userAgent: env.navigator.userAgent,
      },
    )
    diagnostics = [...diagnostics.slice(-1), info.diagnostic]
    reason = info.reason
    const retry =
      !retried &&
      state !== 'deleting' &&
      !['network', 'storage', 'delete'].includes(problem.kind) &&
      (state === 'ready' || ['worker', 'loading', 'device', 'gpuMemory', 'memory'].includes(problem.kind))
    const action =
      problem.kind === 'network'
        ? '通信を確認してください。'
        : problem.kind === 'storage'
          ? '通常のウィンドウで開くか、ブラウザの空き容量をご確認ください。'
          : index === 0
            ? '1.7Bへの切り替えをお試しください。'
            : '他のタブを閉じてから再起動できます。'
    close('error', reason + '。通常セリフに戻しました。' + (retry ? '一度だけAIを再起動します。' : action))
    if (retry) {
      retried = recovering = true
      // Give the terminated worker time to release GPU resources.
      retryTimer = setTimeout(() => {
        if (env.document?.hidden) env.document.addEventListener('visibilitychange', visibility)
        else start('init', true)
      }, 1500)
      notify()
    }
  }
  function watch() {
    clearTimeout(watchdog)
    watchdog = setTimeout(() => error({ kind: 'loading', name: 'LoadTimeout' }), 180000)
  }
  function post(message) {
    try {
      worker.postMessage(message)
      if (message.type === 'talk') generations++
      return true
    } catch (err) {
      error(failure(err, 'worker'))
      return false
    }
  }
  function ping(afterSleep = false) {
    if (!worker || env.document?.hidden || state !== 'ready') return
    clearTimeout(pongTimer)
    if (post({ type: 'ping', id: ++probe })) {
      const sent = Date.now()
      pongTimer = setTimeout(() => {
        // A timeout may run before the resume event after a long system sleep.
        if (afterSleep !== true && Date.now() - sent > 20000) return ping(true)
        error({ kind: 'worker', name: 'WorkerTimeout' })
      }, 12000)
    }
  }
  function visibility() {
    clearTimeout(pongTimer)
    if (env.document.hidden) {
      hiddenAt ??= Date.now()
      return
    }
    if (hiddenAt !== null) hiddenMs += Math.max(0, Date.now() - hiddenAt)
    hiddenAt = null
    if (!worker && recovering) start('init', true)
    else ping()
  }
  function start(type = 'init', automatic = false) {
    if (worker || unavailable || !models[index] || (recovering && !automatic)) return
    if (!automatic) {
      reason = ''
      retried = false
      generations = hiddenMs = 0
    }
    hiddenAt = env.document?.hidden ? Date.now() : null
    deviceLost = null
    status(type === 'delete' ? 'deleting' : 'init')
    try {
      const instance = (worker = workerFactory())
      watch()
      env.document?.addEventListener('visibilitychange', visibility)
      env.document?.addEventListener('resume', ping)
      env.addEventListener?.('pageshow', ping)
      instance.onerror = instance.onmessageerror = (event) => {
        if (worker === instance) error(failure(event?.error || event, 'worker'))
      }
      instance.onmessage = ({ data: d }) => {
        if (worker !== instance) return
        if (d.deviceLost != null) deviceLost = d.deviceLost
        if (d.type === 'pong') {
          if (d.id === probe) clearTimeout(pongTimer)
          return
        }
        if (d.type === 'unsupported') return close('unsupported', d.text)
        if (d.type === 'error')
          return error(d.kind ? d : failure(d.text, state === 'ready' ? 'generation' : type))
        if (d.type === 'deleted') return close('off', '選択中のモデルのキャッシュを削除しました。')
        if (d.type === 'loading') {
          watch()
          progress = Math.max(progress, d.value)
          status(d.preparing || progress >= 0.99 ? 'init' : 'loading')
          return
        }
        if (d.type === 'ready') {
          clearTimeout(watchdog)
          recovering = false
          reason = ''
          if (env.document) heartbeat = setInterval(ping, 30000)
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
              post({ type: 'talk', id: task.id, messages: retry, social: task.social })
              return
            }
            if (task.fallback) return deliver({ text: task.fallback, elapsed, ai: true, planned: true })
            return deliver(null)
          }
          deliver({ text, elapsed, ai: true, planned: !!task.render })
        }
      }
      post({ type, index })
    } catch (err) {
      error(failure(err, 'worker'))
    }
  }
  function cancel() {
    if (!task) return
    if (task.sent) post({ type: 'cancel', id: task.id })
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
        timer: setTimeout(() => error({ kind: 'timeout', name: 'GenerationTimeout' }), 35000),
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
            messages(line, player, place, period, memory, {
              ...extra,
              memory: cue.guide,
              topics: thread.topics,
              track,
            })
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
            // A stuck worker cannot answer a probe. A responsive worker with a
            // stalled GPU can, and will instead reach the generation deadline.
            check: setTimeout(ping, 10000),
            scene,
            fallback: cue.fallback,
            place,
            action: extra.action,
            history: social?.history ?? memory,
            social: !!social,
          })
          post({ type: 'talk', id, messages: input, planning: !!choice, social: !!social })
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
    disable: () => (state === 'unsupported' ? close(state, detail) : close()),
    select(i) {
      if (!worker && !recovering && models[i]) {
        if (i !== index && state === 'error') close()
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
