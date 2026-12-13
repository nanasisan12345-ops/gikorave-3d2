import { profiles } from './neighbors.js'
import { playingAs, situation, interests } from './players.js'

// Each pair shares exactly one short exchange, with no visitor thread attached.
export function createSocial({ random = Math.random } = {}) {
  const previous = new Map()
  let pair
  function turn() {
    const { first, second, topic, lines, place, track } = pair
    const n = lines.length
    const speaker = n === 1 ? second : first,
      listener = n === 1 ? first : second
    const history = lines.map((content, i) => ({ role: i % 2 === n % 2 ? 'assistant' : 'user', content }))
    const last = lines.at(-1)
    const guide = [
      playingAs(profiles.get(speaker.name)),
      '一緒に遊んでいる相手は' +
        listener.name +
        '。マップは' +
        place +
        '。自分は' +
        situation(speaker) +
        '。相手は' +
        situation(listener) +
        '。',
      track ? '流れている曲は' + track + '。曲と踊りの名前は別。' : '',
      n === 0
        ? '話題のヒントは' + topic + '。友達に軽く話を振る。'
        : n === 1
          ? '相手の一言に反応する。感想か軽いツッコミを一つ。'
          : '相づちか冗談で会話を終える。質問しない。',
      'ひと言だけ。',
    ].join('\n')
    const messages = [{ role: 'system', content: guide }]
    if (n === 2) messages.push({ role: 'user', content: '友達と雑談を始めて。' }, history[0])
    messages.push({ role: 'user', content: (last || '友達と雑談を始めて。') + ' /no_think' })
    const delay =
      n === 0
        ? 0.55 + random()
        : 1 + Math.min(1.6, last.length * 0.045) + random() * 1.1 + (n === 2 && random() < 0.28 ? 1.8 : 0)
    return { speaker, messages, social: { messages, last, history }, delay }
  }
  return {
    start(a, b, { place, track }) {
      pair = null
      if (!profiles.has(a.name) || !profiles.has(b.name) || a === b) return null
      const key = [a.name, b.name].sort().join('/')
      const old = previous.get(key)
      const [first, second] = (old ? old.name === a.name : random() < 0.32) ? [b, a] : [a, b]
      const options = [
        interests[first.name],
        track && '今流れている' + track,
        first.action === 'dance' ? 'ダンスのタイミング' : 'アバター選び',
        'スクショを撮る瞬間',
        'ログインしてからの寄り道',
      ].filter((t) => t && t !== old?.topic)
      const topic = options[Math.floor(random() * options.length)]
      previous.set(key, { name: first.name, topic })
      pair = { first, second, place, track, topic, lines: [] }
      return turn()
    },
    next(text) {
      if (
        !pair ||
        !text?.trim() ||
        pair.lines.length >= 2 ||
        (pair.lines.length === 1 && !/[?？]$/.test(text) && random() < 0.46)
      ) {
        pair = null
        return null
      }
      pair.lines.push(text)
      return turn()
    },
    reset() {
      pair = null
    },
  }
}
