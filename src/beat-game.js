// Playing GIKO BEAT: choosing a song, the song itself, the result, and setting the delay.
import { dress } from './money.js'
import { Play, along, better, heatOf } from './beat.js'
import { charts } from './beat-charts.js'
import { levels, songs } from './beat-songs.js'
import { BeatSound } from './beat-sound.js'
import { tableFrame, tallScreen } from './table-frame.js'

const keys = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'], store = 'gikorave.beat.v1'
const speeds = [.7, .8, .9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.7, 2, 2.4], ahead = 1.75
const h = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text })
const jp = { perfect: 'PERFECT', great: 'GREAT', good: 'GOOD', miss: 'MISS' }, ink = { perfect: 2, great: 0, good: 5, miss: 6 }
const comma = n => n.toLocaleString('ja-JP')

export function beatGame({ toast, wallet, sound: audio, volume, leave, paid, panel }) {
  const ui = tableFrame({ id: 'beat', Sound: BeatSound, leave, audio: () => audio() ?? (spare ??= new AudioContext()), volume }), camera = ui.camera
  const $ = q => ui.root.querySelector(q)
  $('.gtTop').replaceChildren($('[data-medals]').parentNode, $('[data-stake]'), $('[data-win]'), $('[data-exit]'))
  const pause = h('button', 'bePause', '一時停止')
  $('.gtTop').insertBefore(pause, $('[data-exit]'))
  pause.onclick = () => stop()
  const menu = h('div', 'beMenu'), pads = h('div', 'bePads')
  for (let i = 0; i < 4; i++) pads.append(h('i'))
  ui.root.append(menu, pads)
  let spare, unit, phase = 'off', clock = 0, song = 0, level = 1, loaded = null, play = null, chart = null, loading = 0, wait = 0, resume = null, last = null, heat = 0, auto = false, taps = null
  const hit = [0, 0, 0, 0], pressed = new Map(), fingers = new Map()
  let set = { offset: 0, speed: 1, claps: true }
  try { const s = JSON.parse(localStorage.getItem(store)); if (s) set = { offset: Math.max(-200, Math.min(500, +s.offset || 0)), speed: speeds.includes(s.speed) ? s.speed : 1, claps: s.claps !== false } } catch {}
  const save = () => { try { localStorage.setItem(store, JSON.stringify(set)) } catch {} ; tuneSound() }
  const tuneSound = () => { if (ui.sound) Object.assign(ui.sound, { offset: set.offset, claps: set.claps }) }
  const records = () => wallet().beat ?? {}
  const record = (s = song, l = level) => records()[songs[s].id]?.[levels[l].id]
  const now = (ms = performance.now()) => loaded && ui.sound?.base != null ? ui.sound.at(ms) : -9
  const lead = () => ahead / set.speed

  /* ------- beats: the grid follows the song, whose tempo is never quite steady */
  function pulseAt(t) {
    const b = chart?.beats
    if (!b || t < -5) return { pulse: .5 + .5 * Math.sin(clock * 4), beat: clock * 2, since: 0, long: .5, mood: .5 }
    const ms = t * 1000, first = b[0], one = b[1] - b[0]
    let i = pulseAt.i ?? 0
    if (b[i] > ms) i = 0
    while (i < b.length - 2 && b[i + 1] <= ms) i++
    pulseAt.i = i
    const long = b[i + 1] - b[i], beat = ms < first ? (ms - first) / one : i + (ms - b[i]) / long, part = beat - Math.floor(beat)
    const step = ms < first ? one : long, bar = Math.floor(beat / 4)
    return { pulse: Math.exp(-part * 4.2) * (.62 + .38 * (chart.mood[Math.max(0, bar)] ?? .8)), beat, since: (beat - bar * 4) * step / 1000, long: step / 1000 }
  }

  /* ------- choosing */
  function button(text, click, cls = '', note = '') {
    const b = h('button', cls, text)
    if (note) b.append(h('small', '', note))
    b.onclick = click
    return b
  }
  function choose() {
    phase = 'select'
    play = null
    unit.screen.rest()
    ui.quiet()
    pause.hidden = true
    pads.hidden = true
    show()
    preview()
  }
  function preview() {
    const turn = ++loading, s = songs[song]
    ui.sound?.halt(.12)
    loaded = null
    chart = charts[s.id]
    pulseAt.i = 0
    // Whoever only leafs through loads nothing.
    setTimeout(async () => {
      if (turn !== loading || phase !== 'select') return
      try {
        const got = await ui.sound.load(s.id, chart)
        if (turn !== loading || !ui.sound) return
        loaded = got
        if (phase === 'select') { ui.sound.begin(got, chart.beats[16] / 1000, .5, .75) }
      } catch { if (turn === loading && phase === 'select') toast('曲を読み込めませんでした。通信を確かめてください') }
    }, 380)
  }
  function turnTo(d) { song = (song + d + songs.length) % songs.length; show(); preview() }
  function levelTo(l) { level = (l + levels.length) % levels.length; show() }
  const badge = r => r ? h('em', 'beRank r' + r.rank, r.rank) : h('em', 'beRank', '―')
  function show() {
    const s = songs[song], c = charts[s.id], cover = Object.assign(new Image(), { src: s.cover, alt: '', className: 'beCover' }), r = record()
    menu.className = 'beMenu beSelect'
    const top = h('div', 'beSong'), text = h('div', 'beText')
    const best = h('p', 'beBest')
    best.append(...(r ? [badge(r), h('span', '', comma(r.score)), h('small', '', r.all ? 'ALL PERFECT' : r.full ? 'FULL COMBO' : '自己ベスト')] : [h('small', '', 'まだ記録がありません')]))
    text.append(h('small', 'beGenre', s.genre + ' ・ BPM ' + c.tempo), h('b', '', s.label), best)
    top.append(cover, text)
    const row = h('div', 'beRow')
    row.append(Object.assign(button('◀', () => turnTo(-1), 'beArrow'), { ariaLabel: '前の曲' }), top, Object.assign(button('▶', () => turnTo(1), 'beArrow'), { ariaLabel: '次の曲' }))
    const dots = h('div', 'beDots')
    songs.forEach((_, i) => dots.append(h('i', i === song ? 'on' : '')))
    const pick = h('div', 'beLevels')
    levels.forEach((l, i) => { const b = button(l.name, () => levelTo(i), 'l' + i, l.jp + '　Lv.' + c.rank[l.id]), got = record(song, i); b.ariaPressed = String(i === level); if (got) b.append(badge(got)); pick.append(b) })
    const go = h('div', 'beGo')
    go.append(button('遊び方', rules), button('START', () => start(), 'beMain'), button('設定・音合わせ', tune))
    menu.replaceChildren(row, dots, pick, go)
    menu.hidden = false
  }

  /* ------- a song from beginning to end */
  async function start(demo = false) {
    if (!['select', 'result'].includes(phase)) return
    auto = demo === true
    phase = 'load'
    wake()
    ui.sound?.halt(.08)
    menu.hidden = true
    const turn = ++loading, id = songs[song].id
    chart = charts[id]
    pulseAt.i = 0
    unit.screen.rest()
    unit.screen.title([['LOADING', 0, 0, .05, 3]])
    try { if (loaded?.id !== id) loaded = await ui.sound.load(id, chart) } catch { toast('曲を読み込めませんでした。通信を確かめてください'); return unit && choose() }
    if (turn !== loading || phase !== 'load' || !ui.sound) return
    if (!volume()) toast('音が消えています。音量を上げると、曲に合わせて遊べます')
    unit.invite()
    play = new Play(chart.charts[levels[level].id], told)
    unit.screen.start(play.notes)
    heat = 0
    pressed.clear()
    fingers.clear()
    hit.fill(0)
    begin(-2.4)
    unit.screen.title([['READY', 0, 0, .085, 0], [songs[song].id.replaceAll('-', ' ').toUpperCase(), 0, -.06, .026, 3]], 1.5)
    wait = 0
  }
  function begin(from, fade = 0) {
    phase = 'play'
    pause.hidden = false
    pads.hidden = !touchy()
    tuneSound()
    ui.sound.begin(loaded, from, fade)
    if (songs[song].fade) ui.sound.fadeAt(chart.end / 1000 - 2.4, chart.end / 1000 - .05)
  }
  const touchy = () => matchMedia('(hover:none)').matches
  // The game tells what became of a note.
  function told(e) {
    const s = unit.screen, { note: n, kind } = e
    if (kind === 'hold') return s.mark(n.id, 1, 'band')
    const lane = e.part === 'tail' ? n.lane : e.lane
    if (kind === 'miss') {
      if (e.part === 'node') s.mark(n.id, 2, 'node', n.way.findIndex(w => w.done === 'miss' && w.lane === e.lane))
      else { s.mark(n.id, 2, 'band'); if (e.part === 'head') s.mark(n.id, 2) }
      if (e.lost >= 10 || e.part === 'head') s.say('MISS', 6)
      heat = Math.max(0, heat - 2)
      return
    }
    const level2 = heatOf(e.combo)
    s.burst(lane, kind, level2)
    hit[lane] = 1
    if (e.part === 'head') {
      s.mark(n.id, 3)
      if (n.kind !== 'tap') s.mark(n.id, 1, 'band')
      const late = Math.abs(e.off) > .028 && kind !== 'perfect' ? e.off > 0 ? 'LATE' : 'FAST' : ''
      s.say(jp[kind], ink[kind], late)
    } else if (e.part === 'node') { s.mark(n.id, 3, 'node', n.way.findIndex(w => w.done === 'perfect' && w.lane === e.lane && Math.abs(w.t - now()) < .2)); s.say(jp.perfect, 2); ui.sound?.hit('node') } else { s.mark(n.id, 3, 'node', 0); s.mark(n.id, 3, 'band'); s.say(jp.perfect, 2); ui.sound?.hit('node') }
    if (level2 > heat) {
      heat = level2
      ui.sound?.rise()
      if (level2 > 1) ui.sound?.cheer(level2 / 3)
      for (let i = 0; i < 26; i++) s.spark((Math.random() - .5) * 1.1, -.42, (Math.random() - .5) * .8, 1.1 + Math.random() * 1.1, .8 + Math.random() * .5, .014, i % 3)
    }
    if (e.combo % 50 === 0) shout = { text: e.combo + ' COMBO!', until: clock + 1 }
  }
  let shout = null
  function down(lane, ms, slid = false) {
    if (phase !== 'play' || auto) return
    const kind = play.press(lane, now(ms), slid)
    if (kind) ui.sound?.hit(kind)
    else if (!slid) ui.sound?.hit('empty')
  }
  const up = (lane, ms) => { if (play && phase === 'play' && !auto) play.release(lane, now(ms)) }
  function stop(text = '一時停止中') {
    if (phase !== 'play' && phase !== 'count') return
    // Whoever stops while it counts in goes on from the same place.
    resume = phase === 'count' ? resume : now()
    phase = 'pause'
    ui.sound?.halt(.02)
    lift()
    menu.className = 'beMenu beSmall'
    const go = h('div', 'beGo')
    go.append(button('曲を選ぶ', choose), button('つづける', count, 'beMain'), button('はじめから', () => { phase = 'select'; start() }))
    menu.replaceChildren(h('b', 'beHead', text), go)
    menu.hidden = false
    pause.hidden = true
  }
  function count() {
    if (phase !== 'pause') return
    menu.hidden = true
    pause.hidden = false
    wake()
    phase = 'count'
    wait = clock + 1.5
  }
  // Every finger and key counts as let go.
  function lift() {
    if (play && phase !== 'off') { const t = phase === 'pause' ? resume : now(); play.down.forEach((n, i) => { while (play.down[i]) play.release(i, t) }) }
    pressed.clear()
    fingers.clear()
  }
  function finish() {
    phase = 'result'
    pause.hidden = true
    pads.hidden = true
    lift()
    ui.sound?.halt(.3)
    const r = play.result, id = songs[song].id, l = levels[level].id, old = record(), fresh = !auto && r.score > 0 && (!old || r.score > old.score)
    if (fresh) { const { score, rank, full, all, accuracy, best } = r; wallet().keep('beat', { ...records(), [id]: { ...records()[id], [l]: { ...better(old, { score, rank, accuracy: +accuracy.toFixed(2), best }), full: full || !!old?.full, all: all || !!old?.all } } }) }
    const thanks = auto ? '' : paid?.({ rank: r.rank, level, full: r.full }) || ''
    last = { ...r, fresh }
    unit.screen.rest()
    if (r.score >= 780000) { ui.sound?.rise(); ui.sound?.cheer(1.6) }
    const lean = Math.round(r.lean * 1000), far = Math.abs(lean) >= 12 && r.count.miss < r.total * .5
    menu.className = 'beMenu beResult'
    const head = h('div', 'beScore'), text = h('div')
    text.append(h('small', '', songs[song].label + '　' + levels[level].name), h('b', '', comma(r.score)), h('span', fresh ? 'beNew' : '', fresh ? '自己ベスト更新！' : old ? '自己ベスト ' + comma(old.score) : ''))
    head.append(h('em', 'beRank big r' + r.rank, r.rank), text)
    if (r.full) head.append(h('strong', '', r.all ? 'ALL PERFECT' : 'FULL COMBO'))
    const table = h('div', 'beCount')
    for (const k of ['perfect', 'great', 'good', 'miss']) { const d = h('span', k, jp[k]); d.append(h('b', '', r.count[k])); table.append(d) }
    for (const [k, v] of [['MAX COMBO', r.best], ['ACCURACY', r.accuracy.toFixed(1) + '%']]) { const d = h('span', 'wide', k); d.append(h('b', '', v)); table.append(d) }
    const note = h('p', 'beLean', !play.offs.length ? '' : Math.abs(lean) < 12 ? 'タイミング：ぴったり' : 'タイミング：平均 ' + Math.abs(lean) + 'ミリ秒 ' + (lean > 0 ? 'おそめ' : 'はやめ'))
    if (far) note.append(button('このずれを直す', e => { set.offset = Math.max(-200, Math.min(500, Math.round((set.offset + lean) / 5) * 5)); save(); e.target.disabled = true; e.target.textContent = '直しました' }))
    const go = h('div', 'beGo')
    go.append(button('曲を選ぶ', choose), button('もう一度', () => start(), 'beMain'))
    menu.replaceChildren(head, table, note, ...(thanks ? [dress(h('p', 'beThanks', thanks))] : []), go)
    menu.hidden = false
  }

  /* ------- the delay between ear and eye */
  function tune() {
    if (!['select', 'tune', 'measure'].includes(phase)) return
    phase = 'tune'
    ++loading
    ui.sound?.halt(.1)
    taps = null
    menu.className = 'beMenu beTune'
    const line = (name, value, less, more) => { const d = h('div', 'beLine'); d.append(h('span', '', name), Object.assign(button('－', less), { ariaLabel: name + 'を下げる' }), h('b', '', value), Object.assign(button('＋', more), { ariaLabel: name + 'を上げる' })); return d }
    const speed = d => { set.speed = speeds[Math.max(0, Math.min(speeds.length - 1, speeds.indexOf(set.speed) + d))]; save(); tune() }, shift = d => { set.offset = Math.max(-200, Math.min(500, set.offset + d)); save(); tune() }
    const go = h('div', 'beGo')
    go.append(button('手拍子の音 ' + (set.claps ? 'ON' : 'OFF'), () => { set.claps = !set.claps; save(); tune() }), button('もどる', choose, 'beMain'))
    menu.replaceChildren(h('b', 'beHead', '設定・音合わせ'), line('ノーツの速さ', '×' + set.speed.toFixed(1), () => speed(-1), () => speed(1)), line('音のずれ', (set.offset > 0 ? '+' : '') + set.offset + 'ミリ秒', () => shift(-5), () => shift(5)),
      button('音に合わせてたたいて測る', measure, 'beMeasure', '音楽とノーツがずれて見えるとき（ワイヤレスのイヤホンなど）'), go)
    menu.hidden = false
  }
  // A phone puts the sound to sleep after a call or a look at another page.
  function wake() { const c = ui.sound?.c; if (c && c.state !== 'running') c.resume().catch(() => {}) }
  const beats = 16, gap = .6
  function measure() {
    phase = 'measure'
    wake()
    const c = ui.sound.c, first = c.currentTime + .8
    taps = { first, list: [], end: first + beats * gap }
    for (let i = 0; i < beats; i++) ui.sound.tock(first + i * gap, i % 4 === 0)
    menu.className = 'beMenu beSmall'
    const b = h('button', 'beTap', 'ここをたたく')
    b.append(h('small', '', 'カチッという音に合わせて'))
    b.onpointerdown = e => { e.preventDefault(); tapped(e.timeStamp) }
    menu.replaceChildren(h('b', 'beHead', '音を聞いて、同じ調子で'), b, h('p', 'beLean', 'キーボードは D・F・J・K かスペース'))
    menu.hidden = false
  }
  function tapped(ms) {
    if (!taps) return
    const t = ui.sound.clock.at(ms) - ui.sound.clock.delay - taps.first, i = Math.round(t / gap)
    // The first strokes only give the pace.
    if (i >= 3 && i < beats + 1) taps.list.push(t - i * gap)
    unit.screen.burst(taps.list.length % 4, 'great')
  }
  function measured() {
    const l = taps.list.sort((a, b) => a - b)
    taps = null
    if (l.length < 6) { toast('もう少し多くたたいてください'); return tune() }
    const mid = l[l.length >> 1], calm = l.filter(v => Math.abs(v - mid) < .09)
    set.offset = Math.max(-200, Math.min(500, Math.round(calm.reduce((s, v) => s + v, 0) / calm.length * 200) * 5))
    save()
    toast('音のずれを ' + (set.offset > 0 ? '+' : '') + set.offset + 'ミリ秒 に合わせました')
    tune()
  }
  function rules() {
    panel('GIKO BEAT', `<p>光が手前の枠に<b>重なった瞬間</b>に、そのレーンのボタンをたたきます。</p>
      <table class="gtTable"><tr><th>キーボード</th><td><b>D・F・J・K</b>（左から）</td></tr><tr><th>スマホ</th><td>画面を縦に4つに分けた、そのレーンの場所をタップ</td></tr>
      <tr><th>ふつうの光</th><td>1回たたく</td></tr><tr><th>長い光</th><td>たたいたまま、終わりまで押し続ける</td></tr><tr><th>曲がる光</th><td>光が進む先のレーンを順に押す。指なら、離さずに横へなぞる</td></tr></table>
      <p>続けて成功するとコンボがのびて、照明がにぎやかになり、お客さんも集まってきます。途中で終わることはないので、気軽にどうぞ。</p>
      <p><small>光と音がずれて感じるときは「設定・音合わせ」で直せます。Escキーで一時停止します。無料で遊べて、よい結果を出すと1日3回までポイのお礼があります。</small></p>`)
  }

  /* ------- hands */
  // A tall screen is divided into four; elsewhere a mouse can also strike the buttons themselves.
  function laneAt(e) {
    if (e.pointerType === 'mouse') { const p = unit.pick(e.clientX, e.clientY, camera); if (typeof p === 'number') return p; const c = unit.corners(camera), k = (e.clientX - c[2][0]) / (c[3][0] - c[2][0]); return k < 0 || k > 1 ? null : Math.min(3, Math.max(0, Math.floor(((k - .5) * 1.404 / 1.28 + .5) * 4))) }
    return Math.min(3, Math.max(0, Math.floor(e.clientX / innerWidth * 4)))
  }
  function pointerDown(e) {
    if (e.target.tagName !== 'CANVAS' || e.button) return
    if (phase !== 'play') { if (e.pointerType === 'mouse' || phase === 'select') { const p = unit.pick(e.clientX, e.clientY, camera); if (phase === 'select') p === 'start' ? start() : p === 'option' ? tune() : p === 'select' ? turnTo(1) : 0; if (phase === 'result' && p === 'start') start() } return }
    const lane = laneAt(e)
    if (lane === null) return
    fingers.set(e.pointerId, lane)
    down(lane, e.timeStamp)
  }
  function pointerMove(e) {
    if (!fingers.has(e.pointerId) || phase !== 'play') return
    const was = fingers.get(e.pointerId), lane = laneAt(e)
    if (lane === null || lane === was) return
    // A finger that only trembles on the border stays where it was.
    if (e.pointerType !== 'mouse' && Math.abs(e.clientX / innerWidth * 4 - (was + .5)) < .58) return
    fingers.set(e.pointerId, lane)
    up(was, e.timeStamp)
    down(lane, e.timeStamp, true)
  }
  function pointerUp(e) {
    if (!fingers.has(e.pointerId)) return
    up(fingers.get(e.pointerId), e.timeStamp)
    fingers.delete(e.pointerId)
  }
  function keyUp(e) {
    const lane = pressed.get(e.code)
    if (lane === undefined) return
    pressed.delete(e.code)
    up(lane, e.timeStamp)
  }
  const away = () => { if (document.hidden || !document.hasFocus()) stop() }
  const hear = [['pointerdown', pointerDown], ['pointermove', pointerMove], ['pointerup', pointerUp], ['pointercancel', pointerUp], ['keyup', keyUp], ['blur', away]]

  /* ------- every frame */
  function frame(time, dt) {
    clock = time
    if (!unit) return
    let t = now()
    if (phase === 'measure' && ui.sound.c.currentTime > taps.end + .5) measured()
    if (phase === 'select' && loaded && t > chart.end / 1000 - .4) ui.sound.begin(loaded, chart.beats[16] / 1000, .5, .75)
    if (phase === 'count') {
      t = resume
      const left = wait - clock
      if (left <= 0) {
        // A little earlier than it was left, so that nothing comes as a surprise.
        begin(Math.max(-2, resume - 1.1), .5)
        t = now()
      } else unit.screen.title([[String(Math.ceil(left * 2)), 0, 0, .13, 3]], .5)
    }
    if (phase === 'pause') t = resume
    if (phase === 'play') {
      if (auto) robot(t)
      play.step(t)
      for (const n of play.near(t)) {
        if (n.kind === 'hold' && n.held && n.lifted === null && Math.random() < dt * 34) unit.screen.trickle(n.lane, n.lane % 2)
        if (n.kind === 'slide' && n.head && n.head !== 'miss' && t > n.t && t < n.end && Math.random() < dt * 46) unit.screen.trickle(along(n, t), n.lane % 2)
      }
      if (shout && clock > unit.screen.wordAt + .30) { unit.screen.say(shout.text, 2, '', .07); shout = null }
      if (t > chart.end / 1000 + .35) finish()
    }
    const p = pulseAt(t), playing = play && ['play', 'pause', 'count'].includes(phase), press = playing ? play.down : [0, 0, 0, 0]
    for (let i = 0; i < 4; i++) hit[i] = Math.max(0, hit[i] - dt * 5)
    if (playing) unit.screen.hud({ score: play.score, combo: play.combo, level: chart.rank[levels[level].id], tempo: chart.tempo, accuracy: play.accuracy, keys: !touchy() })
    unit.play = { menu: !playing, press, hit, pulse: phase === 'pause' ? 0 : p.pulse, beat: p.beat, since: p.since, long: p.long, heat: playing ? heat / 4 : 0, guests: playing ? heat : 0, stay: phase === 'result', now: playing ? t : 0, lead: lead() }
    ;[...pads.children].forEach((e, i) => e.classList.toggle('on', !!press[i]))
    look(dt, playing)
  }
  function robot(t) {
    for (const n of play.near(t)) {
      if (!n.head && t >= n.t) { play.press(n.lane, n.t); if (n.kind !== 'hold') play.release(n.lane, n.t) }
      if (n.kind === 'slide') for (const w of n.way) if (!w.done && t >= w.t) { play.press(w.lane, w.t, true); play.release(w.lane, w.t) }
      if (n.kind === 'hold' && n.tail && !n.freed) { n.freed = true; play.release(n.lane, t) }
    }
  }
  function look(dt, playing) {
    const tall = tallScreen(), low = innerHeight <= 500 && !tall
    ui.frame(clock, dt, tall ? { x: 0, y: playing ? 1.50 : 1.62, z: .16, w: playing ? 1.54 : 1.74, d: 0, h: 1, rise: .13, air: 1, clear: 3.1, pace: 5 }
      : low ? { x: 0, y: playing ? 1.52 : 1.60, z: .16, w: 1.5, d: 0, h: playing ? 1.46 : 1.42, rise: .13, air: 1, clear: 3.1, pace: 5 }
        : { x: 0, y: playing ? 1.79 : 1.80, z: .2, w: 2.2, d: 0, h: playing ? 1.86 : 2.08, rise: .13, air: 1, clear: 3.1, pace: 4 })
    if (menu.hidden) return
    // The menu sits on the picture tube, and is never narrower than it can be read.
    const c = unit.corners(camera), left = Math.min(c[0][0], c[2][0]), right = Math.max(c[1][0], c[3][0]), top = (c[0][1] + c[1][1]) / 2, bottom = (c[2][1] + c[3][1]) / 2
    const w = Math.max(right - left - 12, Math.min(innerWidth - 16, low ? 364 : 372)), hh = bottom - top - 10
    Object.assign(menu.style, { width: w + 'px', minHeight: hh + 'px', left: (left + right) / 2 + 'px', top: Math.min((top + bottom) / 2, innerHeight - menu.offsetHeight / 2 - 6) + 'px' })
    menu.style.setProperty('--k', Math.max(.82, Math.min(1.8, w / 395)))
  }

  return {
    camera, frame, click() {},
    open(machine) {
      unit = machine.unit
      unit.group.updateWorldMatrix(true, true)
      ui.open(unit.group, 0)
      for (const [n, f] of hear) addEventListener(n, f)
      document.addEventListener('visibilitychange', away)
      tuneSound()
      choose()
    },
    close() {
      for (const [n, f] of hear) removeEventListener(n, f)
      document.removeEventListener('visibilitychange', away)
      ++loading
      phase = 'off'
      play = loaded = taps = null
      fingers.clear()
      pressed.clear()
      menu.hidden = true
      unit.play = null
      unit.screen.idle()
      ui.close()
      unit = null
    },
    key(e) {
      const lane = keys.indexOf(e.code)
      if (e.code === 'Escape') return phase === 'play' || phase === 'count' ? stop() : phase === 'tune' || phase === 'result' || phase === 'pause' ? choose() : phase === 'measure' ? (taps = null, tune()) : leave()
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (lane >= 0) e.preventDefault()
      if (e.repeat) return
      if (phase === 'play' && lane >= 0 && !pressed.has(e.code)) { pressed.set(e.code, lane); return down(lane, e.timeStamp) }
      if (phase === 'measure' && (lane >= 0 || e.code === 'Space')) { e.preventDefault(); return tapped(e.timeStamp) }
      const ok = e.code === 'Space' || e.code === 'Enter'
      if (ok && e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible')) return
      if (ok) e.preventDefault()
      if (phase === 'select') {
        if (e.code === 'ArrowLeft') turnTo(-1)
        else if (e.code === 'ArrowRight') turnTo(1)
        else if (e.code === 'ArrowUp') levelTo(level + 1)
        else if (e.code === 'ArrowDown') levelTo(level - 1)
        else if (ok) start()
      } else if (phase === 'pause' && ok) count()
      else if (phase === 'result' && ok) start()
    },
    look: () => ({ phase, song, level, set, play, taps, now: now(), at: now, last, heat, clock: ui.sound?.clock, sound: ui.sound, loaded, resume, unit, lanes: e => laneAt(e) }),
    set(v) { if ('song' in v) { song = v.song; level = v.level ?? level; if (phase === 'select') show() } if (v.start) start(v.demo); if (v.offset !== undefined) { set.offset = v.offset; save() } if (v.heat !== undefined) heat = v.heat },
  }
}
