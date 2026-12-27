// The DJ booth for everybody in the game corner: who plays, what is heard, and the small card with
// the song on it. The one at the booth hears every move at once, the others half a second later.
import { Booth, boothRoom } from './dj-stage.js'
import { Timeline, barOf, beatAt, beatOf, blend, bpmAt, chan, heard, isDeck, keyAt, lead as leader, level, lockedBeat, loud, place, rateNow, runs, songs } from './dj-mix.js'
import { ringOf } from './dj-moves.js'
import { DjSound, chartOf } from './dj-sound.js'
import { discs } from './dj-unit.js'

export const behind = 600
const words = { taken: 'いま、ほかの人がブースに立っています', full: '順番待ちがいっぱいです。少し後でどうぞ', here: 'ゲームコーナーで使えます', mix: '操作を送れませんでした' }
const make = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e }

export function djRoom({ player, where, machine, online, games, now, sound, volume: town, raise = () => {}, toast, game, near = () => [], gesture = () => {} }) {
  // How loud the booth is for oneself alone; the others hear what they always hear.
  const steps = [[0, 'なし'], [.35, '小'], [.65, '中'], [1, '大']], store = 'gikorave.dj.loud'
  let loudAt = 3
  try { const kept = +(localStorage.getItem(store) ?? 3); if (steps[kept]) loudAt = kept } catch {}
  const volume = () => town() * steps[loudAt][0]
  function louder() {
    // Silent because of the town's own volume: the first press brings the sound back.
    if (!town()) { raise(); loudAt ||= 3 } else loudAt = (loudAt + 3) % 4
    try { localStorage.setItem(store, String(loudAt)) } catch {}
    drawn = ''
    toast('DJブースの音：' + steps[loudAt][1] + '（自分だけ）')
  }
  // A speaker with as many waves as it is loud.
  function speaker(b) {
    const n = town() ? loudAt : 0
    if (b.n === n) return
    b.n = n
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path fill="currentColor" stroke="none" d="M3 9v6h4l5 5V4L7 9z"/>' + (n ? ['M15 10q1.6 2 0 4', 'M17.4 7.6q3.4 4.4 0 8.8', 'M19.8 5.2q5 6.8 0 13.6'].slice(0, n).map(d => '<path d="' + d + '"/>').join('') : '<path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>') + '</svg>'
    b.ariaLabel = b.title = 'DJブースの音量（自分だけ）：' + steps[n][1]
  }
  const local = new Booth()
  let self = 'me', shared = false, here = false, info = { dj: null, queue: [], call: null }, warm = [0, 0], line = new Timeline(), engine = null, out = [], sent = 0, gap = null, asked = 0, last = 0, broken = false, drawn = ''
  const good = { since: 0, both: false }, silent = [0, 0, 0, 0, 0]

  /* ------- time: the clock of the town, without its small corrections */
  function clock() {
    const want = now() - performance.now()
    if (gap === null || Math.abs(want - gap) > 120) gap = want
    return performance.now() + gap
  }
  function lead(dt) { if (gap !== null) gap += Math.max(-dt, Math.min(dt, now() - performance.now() - gap)) }
  const mine = () => info.dj?.id === self, view = () => clock() - (mine() ? 0 : behind)
  const me = () => ({ id: self, name: player.name || 'あなた' }), grid = i => { const c = i >= 0 ? chartOf(i) : null; return c?.ready ? c.grid : null }

  /* ------- one booth for all, or one's own */
  function tell(m) {
    if (shared) return online().booth(m)
    const t = clock(), p = me()
    if (m.op === 'mix') return local.play(p, m.e, t)
    if (m.op === 'cheer') { local.warm(mine() ? 0 : .06, t); return receive({ cheer: 1, id: self, warm: [local.heat(t), t] }) }
    if (m.op === 'mixed') { local.warm(.22, t); return receive({ mixed: 1, id: self, warm: [local.heat(t), t] }) }
    let events = [], no
    if (m.op === 'take' || m.op === 'wait') no = local[m.op](p, t)
    else if (m.op === 'quit') events = local.gone(p, t).events
    else if (m.op === 'wake') events = local.wake(t, [p]).events
    if (no) return receive({ no })
    const { mix, ...rest } = local.view(t)
    void mix
    receive({ ...(events.length ? { e: events } : {}), ...rest })
  }
  function receive(m) {
    if (!here) return
    if (m.no) return toast(words[m.no] ?? 'いまは使えません')
    if (m.warm) warm = m.warm
    if (m.cheer) return applaud(m.id)
    if (m.mixed) { if (!mine()) { const who = info.dj?.name; if (who) toast(who + ' さんが、きれいにつなぎました') } return }
    if (m.mix) { line = new Timeline(m.mix); engine?.reset(m.mix) }
    if (m.e) { line.add(m.e); engine?.events(m.e) }
    if (m.queue === undefined) return
    const was = mine(), before = info.dj, calledNow = m.call?.id === self && info.call?.id !== self
    info = { dj: m.dj, queue: m.queue, call: m.call }
    if (mine() && !was) step(true)
    else if (was && !mine()) step(false)
    else if (m.dj && m.dj.id !== before?.id) toast(m.dj.name + ' さんがDJブースに立ちました')
    if (calledNow) toast('DJブースの順番が来ました。「ブースに立つ」を押してください')
    drawn = ''
  }
  // On or off the platform.
  function step(on) {
    if (engine) { engine.late = on ? 0 : behind; if (!on) { engine.touch(null); engine.monitor(null) } }
    engine?.tick(true)
    if (on) {
      // From now on the page itself leads.
      line.to(clock())
      const unit = machine()
      if (unit) games().open('dj', unit)
    } else {
      out = []
      engine?.listen(silent)
      if (games().playing === 'dj') { games().close(); if (asked + 1500 < performance.now()) toast('次の人の番です。おつかれさまでした！') }
    }
  }
  function applaud(id) {
    engine?.events([['f', Math.round(view()) + 20, 0]])
    const who = id === self ? null : online().person?.(id)?.name
    if (mine() && who) toast(who + ' さんから拍手！', true)
  }

  /* ------- the hands of the DJ */
  function act(events) {
    if (!mine() || !events?.length) return
    line.add(events)
    line.to(clock())
    engine?.events(events)
    out.push(...events)
    if (out.length > 36) flush()
  }
  function flush() {
    if (!out.length) return
    const e = out.splice(0, 48)
    sent = performance.now()
    tell({ op: 'mix', e })
  }
  // Both heard and beating together for a while, then one gone: that was a mix.
  function judge(t) {
    const { s } = line, on = s.decks.map((_, i) => loud(s, i, t)), many = on.filter(v => v > .2).length
    if (many > 1) {
      const d = drift(t)
      if (d === null || Math.abs(d) > 45) good.since = 0
      else good.since ||= t
      good.both = !!good.since && t - good.since > 5000 || good.both && !!good.since
    } else if (on.filter(v => v > .03).length < 2) {
      if (good.both && many) { tell({ op: 'mixed' }); api.onmixed?.() }
      good.both = false
      good.since = 0
    }
  }
  // The MASTER and the one that runs worst beside it, in the order of their numbers.
  function pair(t = clock()) {
    const { s } = line, l = leader(s, t), all = s.decks.map((_, i) => i).filter(i => runs(s, i, t))
    if (!all.includes(l) || all.length < 2) return null
    const others = all.filter(i => i !== l).map(i => [i, apart(t, l, i)])
    if (others.some(o => o[1] === null)) return null
    return [l, others.reduce((a, b) => Math.abs(b[1]) > Math.abs(a[1]) + .5 ? b : a)[0]].sort()
  }
  // How far the beats of two are apart, in ms; null when not both run by themselves.
  function apart(t, i, j) {
    const { s } = line, both = [i, j].map(k => { const d = s.decks[k], g = grid(d.song); return !g || !runs(s, k, t) || d.hand || d.r < 0 ? null : beatOf(g, place(s, k, t, g)) - s.grid[k] })
    if (both.includes(null)) return null
    return (((both[1] - both[0]) % 1 + 1.5) % 1 - .5) * 60000 / bpmAt(s.clock, t)
  }
  function drift(t = clock()) { const p = pair(t); return p && apart(t, ...p) }

  /* ------- the card */
  const cover = make('i'), name = make('b'), who = make('small'), clap = make('button', { type: 'button', textContent: '拍手', onclick: () => { if (performance.now() - last < 800) return; last = performance.now(); tell({ op: 'cheer' }); gesture('clap') } })
  const turn = make('button', { type: 'button', onclick: () => use() }), ear = make('button', { type: 'button', className: 'djLoud', onclick: louder }), card = make('section', { id: 'djCard', className: 'glass', hidden: true, ariaLabel: 'DJブース' }, cover, make('div', {}, name, who), ear, clap, turn)
  game.append(card)
  function use() {
    const waiting = info.queue.findIndex(q => q.id === self)
    asked = performance.now()
    if (mine()) return games().open('dj', machine())
    if (info.call?.id === self || !info.dj && !info.call) return tell({ op: 'take' })
    if (waiting >= 0) { tell({ op: 'quit' }); return toast('順番待ちをやめました') }
    tell({ op: 'wait' })
    toast('DJの順番に並びました。番が来たらお知らせします')
  }
  function show(t) {
    const { s } = line, i = heard(s, t), song = i < 0 ? null : songs[s.decks[i].song], busy = !!games().playing
    const waiting = info.queue.findIndex(q => q.id === self), called = info.call?.id === self, left = called ? Math.max(0, Math.ceil((info.call.until - clock()) / 1000)) : 0
    card.hidden = !here || mine() || busy && !called || !(song || info.dj || called)
    const key = [card.hidden, song?.id, info.dj?.name, info.queue.length, waiting, left, called, s.auto, loudAt, !town()].join()
    if (key === drawn) return
    drawn = key
    name.textContent = song ? song.label : info.dj ? 'DJが準備しています' : 'DJブース'
    who.textContent = (info.dj ? 'DJ ' + info.dj.name : s.auto ? 'おまかせ演奏中' : 'DJブース') + (info.queue.length ? '　順番待ち ' + info.queue.length + '人' : '')
    cover.style.backgroundImage = song?.cover ? 'url(' + song.cover + ')' : ''
    cover.classList.toggle('plain', !song?.cover)
    cover.classList.toggle('on', !!song)
    speaker(ear)
    clap.hidden = !song || called
    turn.textContent = called ? 'ブースに立つ（' + left + '）' : waiting >= 0 ? waiting + 1 + '番目・やめる' : info.dj || info.call ? '順番に並ぶ' : 'DJをする'
    turn.classList.toggle('call', called)
  }

  /* ------- every frame */
  const loudness = () => { const g = games().playing; return g === 'beat' ? 0 : ['pusher', 'pachinko', 'crane'].includes(g) ? .32 : g === 'cards' ? .75 : 1 }
  function wake(t) {
    if (performance.now() < (wake.next ?? 0)) return
    // Not all pages at the same moment.
    wake.next = performance.now() + 1500 + Math.random() * 1200
    const { s } = line, due = info.dj?.until && t > info.dj.until && info.queue.length || info.call && t > info.call.until || !info.dj && s.auto && !s.plan.length && !line.next.length
    if (due) tell({ op: 'wake' })
  }
  function lying() {
    const { s } = line, list = [...s.decks.map(d => d.song), ...(mine() ? [api.soon, api.peek] : [])]
    for (const e of [...line.next, ...s.plan]) { if (isDeck(e)) list.push(e[3]); if (e[0] === 'p') for (const x of e[3]) if (isDeck(x)) list.push(x[3]) }
    return [...new Set(list.filter(i => i >= 0))]
  }
  let before = 0
  function enter() {
    here = true
    info = { dj: null, queue: [], call: null }
    line = new Timeline()
    if (!shared) { local.clear(); receive({ ...local.view(clock()) }) }
  }
  function leave() {
    if (mine()) tell({ op: 'quit' })
    here = false
    engine?.close()
    engine = null
    card.hidden = true
    info = { dj: null, queue: [], call: null }
  }
  function tick(time, camera) {
    const inside = where() === boothRoom, dt = performance.now() - before
    before = performance.now()
    if (inside !== here) inside ? enter() : leave()
    if (!here) return
    lead(Math.min(100, dt) * .001)
    const t = view()
    line.to(t)
    const { s } = line, songsHere = lying(), wanted = volume()
    if ((songsHere.length || mine()) && !engine && !broken && wanted > 0) {
      const ctx = sound()
      if (ctx?.audioWorklet) {
        engine = new DjSound(ctx, clock)
        engine.late = mine() ? 0 : behind
        engine.failed = i => { if (i < 0) toast('DJブースの音が止まりました。部屋に入り直すと戻ります'); else if (mine()) toast('「' + songs[i].label + '」を読み込めませんでした。通信を確かめてください') }
        engine.start.catch(() => { broken = true; engine = null })
        if (api.phone) engine.phones(api.phone)
        engine.reset(s)
        engine.events(line.next)
        if (mine()) { engine.listen(api.cue); if (api.feet) engine.monitor(api.feet) }
      } else if (ctx) broken = true
    }
    for (const i of songsHere) chartOf(i)
    if (engine) {
      engine.want(songsHere)
      engine.volume(wanted * .8 * loudness())
      engine.tick()
    }
    if (mine()) {
      if (s.auto && !s.plan.length) { const plan = blend(s, t); act([['p', Math.round(t), plan.length ? 1 : 0, plan]]) }
      judge(t)
      if (out.length && performance.now() - sent > 160) flush()
      // (Between stepping down and the word of the server one is not at the booth any more.)
      if (games().playing === 'dj') player.action = heard(s, t) >= 0 ? 'dance' : 'idle'
    }
    wake(clock())
    if (performance.now() > (show.next ?? 0)) { show.next = performance.now() + 200; show(t) }
    const unit = machine()?.unit
    if (!unit) return
    unit.view = picture(t)
    unit.tick(time, camera)
  }
  // A record alone brings the first dancers; claps and good mixes bring the others.
  const warmth = i => i < 0 ? 0 : Math.min(1, .22 + warm[0] * .5 ** (Math.max(0, clock() - warm[1]) / 75000))
  function picture(t) {
    const { s } = line, i = heard(s, t)
    return {
      lead: leader(s, t), master: mine() && !!api.cue[4],
      decks: s.decks.map((d, k) => { const g = grid(d.song), on = runs(s, k, t); const chart = d.song >= 0 ? chartOf(d.song) : null; return { song: d.song, pos: g || d.m !== 1 ? place(s, k, t, g) : 0, runs: on, near: d.p > 0, sync: d.m === 1, loop: !!d.len, ring: ringOf(s, k, g), held: !!d.hand, grid: g, bar: g ? ((beatOf(g, place(s, k, t, g)) - barOf(s, k)) % 4 + 4) % 4 : null, shift0: s.grid[k], air: loud(s, k, t) > .02, wave: chart?.ready ? chart.wave : null, cue: mine() && !!api.cue[k], level: engine?.levels[k], back: d.r < 0, key: keyAt(s, k, t), mt: !!s.key[k][0], shift: s.key[k][1], rate: d.song >= 0 ? Math.abs(rateNow(s, k, t)) : 1 } }),
      mix: s.mix.map((_, k) => level(s, k, t)), sw: s.sw, power: engine?.levels[4], over: engine?.levels[5], beat: beat(t) ?? 0, bpm: bpmAt(s.clock, t), heat: warmth(i), bass: i < 0 ? 0 : .35 + .65 * Math.min(1, level(s, chan('low', i), t) * 2),
      fx: s.fx, on: i,
      people: near().filter(p => p.room === undefined || p.room === where()).map(local3),
    }
  }
  // A place of the room as the booth sees it (corner.js turns it by a quarter).
  function local3(p) { const o = machine()?.at; return o ? { x: -(p.z - o.z), z: p.x - o.x } : { x: 99, z: 99 } }
  // The beat everybody dances to; undefined while the booth is silent.
  function beat(t = view()) {
    const { s } = line, i = here ? heard(s, t) : -1
    if (i < 0) return
    if (s.decks[i].m === 1 || s.decks[i].r < .3) return beatAt(s.clock, t)
    const g = grid(s.decks[i].song)
    return g ? beatOf(g, place(s, i, t, g)) - barOf(s, i) : undefined
  }
  const api = {
    tick, use, act, drift, pair, flush, cue: silent, soon: -1, peek: -1,
    get beat() { return loudness() ? beat() : undefined },
    get s() { return line.s }, get info() { return info }, get engine() { return engine }, get mine() { return mine() }, get heat() { return warmth(heard(line.s, clock())) },
    now: clock, grid, chart: chartOf, lockedBeat: i => lockedBeat(line.s, i, clock()),
    get silent() { return !volume() }, louder, speaker,
    ready: i => broken || !volume() || !!engine?.ready(i),
    listen(cue) { api.cue = cue; engine?.listen(cue) },
    phones(p) { api.phone = p; engine?.phones(p) },
    // Only for whoever stands at the booth: what a finger on a wave lets one hear, and the speakers there.
    touch(v) { if (v) api.peek = v.song; engine?.touch(v) },
    monitor(v) { api.feet = v; if (mine()) engine?.monitor(v) },
    cheer: () => tell({ op: 'cheer' }),
    quit() { asked = performance.now(); flush(); if (mine()) tell({ op: 'quit' }) },
    connect(id, ok) {
      if (!ok) return
      const on = mine()
      self = id
      shared = true
      if (on) { info.dj = null; games().close(); toast('街につながりました。ブースに立ち直してください') }
    },
    disconnect() {
      if (!shared) return
      const on = mine()
      shared = false
      self = 'me'
      local.clear()
      local.s.mix = structuredClone(line.s)
      info = { dj: null, queue: [], call: null }
      if (!here) return
      // Whoever was playing goes on alone.
      if (on) { local.take(me(), clock()); info.dj = local.s.dj }
      drawn = ''
    },
    receive,
    look: () => ({ info, line, engine, warm, shared, here, broken, self, t: view() }),
  }
  return api
}
export { discs }
