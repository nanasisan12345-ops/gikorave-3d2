// What the keeper says to the whole town and does with it, as everybody gets to see it (worker/herald.js): the
// board at the top with a notice on it, the weather and the hour for those who have not chosen their own,
// the fireworks, and that the town closes for a while. The words of a notice are text, never markup.
import { restText } from './guard.js'
import { either, volley } from './herald.js'
import { festival } from './almanac.js'

let fire = null
// What is over the sea now: the fireworks of every evening, or those the keeper lets off.
export const overSea = now => fire ? either(festival(now), volley(now, fire)) : festival(now)

const labels = { plain: 'お知らせ', urgent: '緊急のお知らせ', shut: 'メンテナンス' }
// One notice as it looks on the board. The sheet that lets the keeper check it uses the same.
export function noticeCard(kind, text, own) {
  const card = document.createElement('div'), head = document.createElement('small'), words = document.createElement('b')
  card.className = 'townNote ' + kind
  head.textContent = labels[kind]
  words.textContent = text
  // Written by the keeper in both languages: nothing here to translate.
  if (own) words.dataset.own = ''
  card.append(head, words)
  return card
}

export function bulletin({ climate, clock, language, turned, log, rejoin, changed = () => {}, modal, now = Date.now }) {
  const box = document.createElement('div')
  box.id = 'townNote'
  box.hidden = true
  document.getElementById('game').append(box)
  let state = {}, offset = 0, out = 0, shown = '', seconds = 0
  // What one has closed, or looked at long enough, and what stands in the chat already.
  const closed = new Set(), logged = new Set()
  const time = () => now() + offset
  const runs = v => !!v && (v.until === null || v.until > time())
  const words = n => language() === 'en' && n.en ? n.en : n.ja

  function item() {
    if (out) return { id: 'out', kind: 'shut', stay: true, back: true, text: out > time() ? '街はメンテナンス中です。あと' + restText(out - time()) + 'で終わる予定です。いまは一人で歩けます。' : 'メンテナンスが終わりました。街に入れます。' }
    const { shut } = state, list = []
    // Said once more when it is about to begin.
    if (shut && shut.at > time()) list.push({ id: 'shut' + shut.at + (shut.at - time() < 61000 ? 'soon' : ''), kind: 'shut', stay: true, text: 'あと' + restText(shut.at - time()) + 'でメンテナンスに入ります。始まると、いったん街の外に出ます。' })
    const notes = (state.notes ?? []).filter(runs).reverse()
    for (const n of [...notes.filter(n => n.kind === 'urgent'), ...notes.filter(n => n.kind !== 'urgent')]) list.push({ id: n.id, kind: n.kind, stay: n.kind === 'urgent', own: true, text: words(n) })
    return list.find(n => !closed.has(n.id))
  }
  function button(text, click) {
    const b = document.createElement('button')
    b.textContent = text
    b.onclick = click
    return b
  }
  function draw() {
    const one = item(), key = one ? one.id + one.text + !!(out && out <= time()) : ''
    if (key === shown) return one
    shown = key
    box.hidden = !one
    box.replaceChildren()
    if (!one) return
    const card = noticeCard(one.kind, one.text, one.own), keys = document.createElement('span')
    card.setAttribute('role', one.stay ? 'alert' : 'status')
    if (one.back) keys.append(button('入り直す', () => rejoin()))
    keys.append(button('閉じる', () => { if (one.back) out = 0; else closed.add(one.id); seconds = 0; draw() }))
    card.append(keys)
    box.append(card)
    return one
  }
  function sky() {
    const s = runs(state.sky) ? state.sky : {}, before = [climate.forced, clock.forced]
    climate.force(s.weather ?? null)
    clock.forced = s.period ?? null
    if (climate.forced !== before[0] || clock.forced !== before[1]) turned()
  }
  function apply() {
    fire = state.fire ?? null
    sky()
    draw()
    changed()
  }
  return {
    get state() { return state },
    time,
    // From the town: everything at once, whatever has changed. One from before there was this says nothing.
    receive(m) {
      out = 0
      state = m ?? {}
      if (m) offset = m.now - now()
      apply()
      for (const n of state.notes ?? []) if (!logged.has(n.id)) { logged.add(n.id); log(words(n)) }
    },
    // No longer in the town: one's own sky again. The chat is empty now, so what is still up is said there anew.
    clear() { state = {}; seconds = 0; logged.clear(); apply() },
    // Not let in because the town is closed, for so long.
    shutOut(rest) { out = now() + offset + Math.max(0, rest ?? 0); draw() },
    redraw() { shown = ''; draw() },
    // Once a second. A short notice goes by itself when it could be read: not behind a sheet.
    tick() {
      if (state.sky && !runs(state.sky)) { state = { ...state, sky: undefined }; sky(); changed() }
      const one = draw()
      if (!one || one.stay || document.hidden || modal.open) return
      if (++seconds >= Math.max(10, one.text.length * .2)) { closed.add(one.id); seconds = 0; draw() }
    },
  }
}
