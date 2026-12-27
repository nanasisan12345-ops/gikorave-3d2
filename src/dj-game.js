// Standing at the DJ booth: two records, a mixer, the waves of both songs above one another, and
// for whoever has never done it one button that makes the next mix. A touch on a player or on the
// mixer brings it close; there every key and knob of the gear itself is in reach (src/dj-hands.js).
import { at, beatOf, blend, bpmAt, cut, deckEvent, empty, fxEvent, grip, heard, isDeck, jump, knob as knobEvent, knobs as knobNames, lead, level, load, loop, msOf, nextSong, partner, place, rate, rest, runs, songs, stop, sync, takeLead, tempo, tempoNow, tie } from './dj-mix.js'
import { amount, effects, padAt, stepped } from './dj-fx.js'
import { djHands } from './dj-hands.js'
import { after } from './dj-moves.js'
import { controls, pick as under, places } from './dj-touch.js'
import { crossAt, discs, reach, round, table } from './dj-unit.js'
import { tableFrame, tallScreen } from './table-frame.js'

const h = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text })
const loops = [.25, .5, 1, 2, 4, 8, 16], part = n => n === .25 ? '1/4' : n === .5 ? '1/2' : String(n), ink = ['#45d4ff', '#ff6cc4']
const spell = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
class Quiet { stop() {} frame() {} }

export function djGame({ booth, toast, leave, panel, player }) {
  const ui = tableFrame({ id: 'dj', Sound: Quiet, leave: () => leave(), audio: () => null, volume: () => 0 }), camera = ui.camera, $ = q => ui.root.querySelector(q)
  const s = () => booth.s, now = () => booth.now()
  // Where the next song goes: the other one of the two inner players.
  const other = i => partner(s(), i, now()), called = i => i > 1 ? 'プレーヤー' + (i + 1) : i ? '右' : '左'
  let unit = null, clockNow = 0, drag = null, pending = new Map(), sentAt = 0, busy = null, used = [true, true, true, true], want = [true, true, true, true], long = [4, 4], cue = [0, 0, 0, 0, 0], hold = null, choosing = -1, hint = 0
  const grid = i => booth.grid(s().decks[i].song)

  /* ------- top */
  const top = $('.gtTop'), cell = (name, value) => { const e = h('span', '', name), b = h('b', '', value); e.append(b); return [e, b] }
  const [bpmCell, bpm] = cell('BPM', '---'), [heatCell, heat] = cell('フロアの熱'), [turnCell, turn] = cell('DJ')
  heat.className = 'djHeat'; heat.append(h('i'))
  const help = h('button', '', '遊び方'), exit = $('[data-exit]')
  const own = h('button', 'djLoud')
  own.onclick = () => booth.louder()
  help.onclick = rules
  exit.textContent = 'ブースを降りる'
  // The frame goes on counting medals; nobody has to see it here.
  const unseen = h('span')
  unseen.hidden = true
  unseen.append($('[data-medals]').parentNode, $('[data-stake]'), $('[data-win]'))
  top.replaceChildren(bpmCell, heatCell, turnCell, own, help, exit, unseen)

  /* ------- controls */
  const wave = h('canvas', 'djWave'), note = h('p', 'djNote'), desk = h('div', 'djDesk'), shelf = h('div', 'djShelf')
  shelf.hidden = true
  const levelOf = which => level(s(), which, now()), turn1 = (...a) => turnTo(...a)
  function press(b, f) { b.type = 'button'; b.onclick = f; return b }
  // which: a knob of the mixer, or something of its own that is read and set.
  function knob(which, name, reset = rest[which], own) {
    const level = own ? own.get : () => levelOf(which), turnTo = own ? (_, v) => own.set(v) : turn1
    const e = h('div', 'djKnob'), dial = h('i'), text = h('small', '', name)
    dial.tabIndex = 0
    dial.setAttribute('role', 'slider')
    dial.setAttribute('aria-label', name)
    dial.setAttribute('aria-valuemin', 0); dial.setAttribute('aria-valuemax', 100)
    e.append(dial, text)
    let from = null, tapped = 0
    dial.onpointerdown = ev => { ev.preventDefault(); dial.focus({ preventScroll: true }); dial.setPointerCapture(ev.pointerId); from = [ev.clientY - ev.clientX, level()]; if (performance.now() - tapped < 320) { turnTo(which, reset, 120); from = null } tapped = performance.now() }
    dial.onpointermove = ev => { if (from) { let v = Math.max(0, Math.min(1, from[1] + (from[0] - ev.clientY + ev.clientX) / 130)); if (reset === .5 && Math.abs(v - .5) < .035) v = .5; turnTo(which, v) } }
    dial.onpointerup = dial.onpointercancel = () => { from = null }
    dial.onkeydown = ev => { const d = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1 }[ev.key]; if (ev.key === 'Home') turnTo(which, reset); else if (d) turnTo(which, Math.round(Math.max(0, Math.min(1, level() + d)) * 10) / 10); else return; ev.preventDefault(); ev.stopPropagation() }
    return { e, set(v) { if (e.v === v) return; e.v = v; dial.style.setProperty('--a', (v - .5) * 270 + 'deg'); dial.setAttribute('aria-valuenow', Math.round(v * 100)); e.classList.toggle('off', reset === .5 && v < .04); e.classList.toggle('on', Math.abs(v - reset) > .02) }, text }
  }
  function fader(which, name, cls) {
    const e = Object.assign(h('input', cls), { type: 'range', min: 0, max: 1, step: .005, ariaLabel: name })
    e.oninput = () => { let v = +e.value; if (which === 0 && Math.abs(v - .5) < .02) v = .5; turnTo(which, v) }
    e.onkeydown = ev => ev.stopPropagation()
    e.ondblclick = () => turnTo(which, rest[which], 120)
    return { e, set(v) { if (document.activeElement === e && e.matches(':active') || Math.abs(e.value - v) < .003) return; e.value = v } }
  }
  const knobs = [], faders = []
  const decks = [0, 1].map(i => {
    const e = h('section', 'djDeck d' + i), pick = press(h('button', 'djPick'), () => choose(i)), art = h('i'), name = h('b'), info = h('small'), text = h('span'), map = h('canvas', 'djMap')
    e.setAttribute('aria-label', i ? '右のレコード' : '左のレコード')
    text.append(name, info)
    pick.append(art, text, h('em', '', '選ぶ'))
    map.onpointerdown = ev => { const g = grid(i), song = s().decks[i].song; if (!g) return; const b = beatOf(g, (ev.offsetX / map.clientWidth) * songs[song].long), bar = songs[song].bar; hand([jump(s(), i, bar + 4 * Math.round((Math.min(b, songs[song].n - 8) - bar) / 4), now(), g)]) }
    const play = press(h('button', 'djPlay', '▶'), () => toggle(i)), lock = press(h('button', 'djSync', 'SYNC'), () => locked(i)), ear = press(h('button', 'djEar', 'ヘッドホン'), () => listen(i))
    play.ariaLabel = (i ? '右' : '左') + 'を再生・停止'
    lock.title = '相手の曲にテンポと拍を合わせる'; ear.title = '自分だけ先に聴く（左の耳：この曲、右の耳：会場）'
    const cues = h('div', 'djCues'), row = h('div', 'djRow'), row2 = h('div', 'djRow')
    for (let k = 0; k < 4; k++) { const b = press(h('button', 'c' + k, 'ABCD'[k]), () => goto(i, k)); b.title = '曲の聴きどころへ飛ぶ'; cues.append(b) }
    const less = press(h('button', 'thin', '−'), () => bars(i, -1)), ring = press(h('button', 'djLoop'), () => round2(i)), more = press(h('button', 'thin', '＋'), () => bars(i, 1))
    less.ariaLabel = 'ループを短く'; more.ariaLabel = 'ループを長く'
    const size = h('b')
    ring.append(h('span', '', 'ループ '), size)
    const slow = repeat(h('button', 'thin', '−'), () => shift(i, -.2)), number = press(h('button', 'djTempo'), () => shift(i, 0)), quick = repeat(h('button', 'thin', '＋'), () => shift(i, .2)), pull = lean(h('button', 'thin', '◁'), i, -.04), push = lean(h('button', 'thin', '▷'), i, .04)
    slow.ariaLabel = 'テンポを下げる'; quick.ariaLabel = 'テンポを上げる'; number.title = '押すと、もとのテンポに戻る'; pull.title = '押している間だけ遅く'; push.title = '押している間だけ速く'
    row.append(play, lock, ear)
    const a = h('div', 'djGroup'), b = h('div', 'djGroup')
    a.append(less, ring, more); b.append(pull, slow, number, quick, push)
    row2.append(a, b)
    e.append(pick, map, row, cues, row2)
    return { e, art, name, info, map, play, lock, ear, cues: [...cues.children], ring, size, number, pull, push }
  })
  const mixer = h('section', 'djMixer'), channels = h('div', 'djChannels')
  for (const i of [0, 1]) {
    const c = h('div', 'djChannel d' + i), box = h('div', 'djKnobs')
    for (const [name, w] of [['高音', at.highA], ['中音', at.midA], ['低音', at.lowA], ['フィルター', at.filterA]]) { const k = knobs[w + i] = knob(w + i, name); box.append(k.e) }
    const v = faders[1 + i] = fader(1 + i, (i ? '右' : '左') + 'の音量', 'djVol')
    const meter = h('i', 'djMeter')
    const slot = h('div', 'djSlot')
    slot.append(v.e, meter)
    c.append(box, slot)
    c.meter = meter
    channels.append(c)
  }
  const cross = faders[0] = fader(0, 'クロスフェーダー', 'djCross'), crossRow = h('div', 'djCrossRow')
  crossRow.append(h('b', '', '左'), cross.e, h('b', '', '右'))
  const acts = h('div', 'djActs'), auto = press(h('button', 'djAuto', 'おまかせ'), machineDoes), mixNow = press(h('button', 'djMix', 'つなぐ'), () => connect()), fxOpen = press(h('button', 'djFxOpen', 'BEAT FX'), () => showFx(!mixer.classList.contains('fx')))
  auto.title = '選曲もつなぎも、ずっと機械にまかせる'; mixNow.title = 'もう片方の曲へ、1回だけ自動でつなぐ'; fxOpen.title = '効果をかける'
  acts.append(auto, mixNow, fxOpen)

  /* ------- BEAT FX: what the DJM-A9 has beside its channels */
  // What was just asked for counts until the machine has it: two keys may be pressed at one moment.
  let turned = null, held = null, ahead = null, asked = -1e4
  const fx = () => performance.now() - asked < 150 ? ahead : s().fx, box = h('div', 'djFx')
  // Beside the fader the machine may go on by itself.
  const fxSet = (more, quiet) => { if (booth.silent && more.on && !quiet) toast('音が消えています。上のスピーカーの印を押してください'); const f = fx(); ahead = { ...f, depth: turned ?? f.depth, ...more }; asked = performance.now(); turned = null; hand([fxEvent(s(), now(), ahead)], true) }
  const fxName = press(h('button', 'djFxName'), () => choosing === 'fx' ? close() : chooseFx()), fxWord = h('b'), fxBeat = h('small'), fxLess = press(h('button', 'thin', '◀'), () => stepFx(-1)), fxMore = press(h('button', 'thin', '▶'), () => stepFx(1))
  fxName.append(fxWord, fxBeat)
  fxName.ariaLabel = '効果を選ぶ'; fxLess.ariaLabel = '拍を短く'; fxMore.ariaLabel = '拍を長く'
  const fxTo = [[0, '左'], [2, '全体'], [1, '右']].map(([to, text]) => { const b = press(h('button', 'djFxTo', text), () => fxSet({ to })); b.to = to; b.title = '効果をかける相手'; return b }), fxBands = ['低音', '中音', '高音'].map((text, i) => { const b = press(h('button', 'djFxBand b' + i, text), () => fxSet({ bands: fx().bands ^ 1 << i })); b.title = '効果をかける音の高さ'; return b })
  const fxDepth = knob(-1, '深さ', .6, { get: () => turned ?? fx().depth, set(v) { turned = Math.round(v * 100) / 100 } })
  const fxOn = press(h('button', 'djFxOn', 'ON'), () => { held = null; fxSet({ on: +!fx().on }) }), strip = h('div', 'djXpad'), cells = Array.from({ length: 8 }, () => h('i'))
  fxOn.ariaLabel = '効果を入れる・切る'
  strip.append(...cells)
  strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'X-PAD：さわっている間だけ効果がかかる')
  const beatBox = h('div', 'djGroup'), toBox = h('div', 'djGroup'), bandBox = h('div', 'djGroup'), wideRow = h('div', 'djFxTop'), padRow = h('div', 'djFxPads')
  beatBox.append(fxLess, fxName, fxMore); toBox.append(...fxTo); bandBox.append(...fxBands)
  const keys = h('div', 'djFxKeys')
  keys.append(toBox, bandBox)
  wideRow.append(beatBox, keys, fxDepth.e, fxOn); padRow.append(strip)
  box.append(wideRow, padRow)
  function stepFx(by) { fxSet({ v: stepped(fx(), by, tempoHere()), ms: 0 }) }
  const tempoHere = () => speed(Math.max(0, heard(s(), now())), now()) || 126
  function showFx(on) { mixer.classList.toggle('fx', on); if (!on && choosing === 'fx') close() }
  // The X-PAD: on while it is touched, with the beat of that place; then as it was before. With REVERB and
  // MOBIUS it moves something else, without steps. u: from 0 to 1.
  const asItWas = () => { const { v, on, ms, pad } = fx(); return { v, on, ms, pad } }
  function touch(u) { const e = effects[fx().kind], i = e.free ? Math.round(u * 32) : Math.min(7, Math.floor(u * 8)); if (held && held.i === i) return; const again = !!held; held ??= { was: asItWas() }; held.i = i; fxSet(e.free ? { pad: i / 32, on: 1 } : { v: e.pad[i], ms: 0, on: 1 }, again) }
  function lift() { if (!held) return; const { was } = held; held = null; fxSet(was) }
  const cellAt = ev => { const r = strip.getBoundingClientRect(); return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) }
  strip.onpointerdown = ev => { ev.preventDefault(); strip.setPointerCapture(ev.pointerId); touch(cellAt(ev)) }
  strip.onpointermove = ev => { if (held) touch(cellAt(ev)) }
  strip.onpointerup = strip.onpointercancel = lift
  function chooseFx() {
    choosing = 'fx'
    const list = h('div', 'djList djEffects'), head = h('div', 'djHead')
    head.append(h('b', '', 'BEAT FX の効果'), press(h('button', '', '閉じる'), close))
    effects.forEach((e, kind) => {
      const b = press(h('button', 'djSong'), () => { close(); fxSet({ kind, v: e.first, ms: 0, pad: -1 }) }), text = h('span')
      text.append(h('b', '', e.label), h('small', '', e.says))
      b.append(text)
      b.classList.toggle('now', fx().kind === kind)
      list.append(b)
    })
    shelf.className = 'djShelf fx'
    shelf.replaceChildren(head, list)
    shelf.hidden = false
  }
  function fxLabels() {
    const f = fx(), e = effects[f.kind], place = padAt(f)
    fxName.classList.toggle('long', e.label.length > 4)
    put(fxWord, e.label); put(fxBeat, f.ms ? f.ms + ' ms' : amount(f.kind, f.v) + (e.percent ? '' : '拍'))
    fxTo.forEach(b => { b.classList.toggle('on', f.to === b.to); b.ariaPressed = String(f.to === b.to) })
    fxBands.forEach((b, i) => { const on = !!(f.bands >> i & 1); b.classList.toggle('on', on); b.ariaPressed = String(on) })
    fxDepth.set(turned ?? f.depth)
    fxOn.classList.toggle('on', !!f.on); fxOn.ariaPressed = String(!!f.on)
    fxOpen.classList.toggle('on', !!f.on); fxOpen.classList.toggle('open', mixer.classList.contains('fx'))
    if (cells.kind !== f.kind) { cells.kind = f.kind; cells.forEach((c, i) => { c.textContent = e.free ? e.pad[i] : amount(f.kind, e.pad[i]) }) }
    cells.forEach((c, i) => c.classList.toggle('on', i === place && !!f.on))
    strip.classList.toggle('held', !!held)
    const bpm = f.bpm || tempoHere()
    if (box.bpm !== Math.round(bpm)) { box.bpm = Math.round(bpm); mixer.style.setProperty('--beat', (60 / bpm).toFixed(3) + 's') }
  }
  mixer.append(channels, box, crossRow, acts)
  desk.append(decks[0].e, mixer, decks[1].e)
  /* ------- close to one device */
  const nearBar = h('div', 'djNear'), tabs = [[2, '3', 'プレーヤー3'], [0, '1', 'プレーヤー1'], ['mix', 'ミキサー', 'ミキサー'], [1, '2', 'プレーヤー2'], [3, '4', 'プレーヤー4']].map(([k, text, title]) => { const b = press(h('button', k === 'mix' ? 'wide' : '', text), () => near(k)); b.ariaLabel = b.title = title; b.k = k; return b })
  const far = press(h('button', 'djFar', '全体'), () => near(null)), smaller = press(h('button', '', '−'), () => scale(1 / 1.35)), larger = press(h('button', '', '＋'), () => scale(1.35))
  far.title = '機材の全体に戻る'; smaller.ariaLabel = '小さく映す'; larger.ariaLabel = '大きく映す'
  // Two keys no real gear has, for whoever is new to it: they stand beside the gear, not on it.
  const auto2 = press(h('button', 'djAuto', 'おまかせ'), machineDoes), mix2 = press(h('button', 'djMix', 'つなぐ'), () => connect()), helpers = h('div', 'djHelpers')
  auto2.title = auto.title; mix2.title = mixNow.title
  helpers.append(auto2, mix2)
  nearBar.append(far, ...tabs, smaller, larger, helpers)
  let focus = null, zoom = 1, pan = [0, 0], kept = 1
  const fingers = new Map()
  const say = text => { hint = clockNow + 3; put(note, text) }
  const hands = djHands({
    booth: { get s() { return booth.s }, now: () => booth.now(), grid: i => booth.grid(i), act: e => booth.act(e), phones: p => booth.phones(p), touch: v => booth.touch(v), monitor: v => booth.monitor(v), peek: i => { booth.peek = i }, get mine() { return booth.mine }, wave: i => { const c = i >= 0 ? booth.chart(i) : null; return c?.ready ? c.wave : null }, camera }, unit: () => unit, hand, turnTo, toggle, locked, listen, lay, fx, fxSet, stepFx, bpm: tempoHere, toast, say, want: i => want[i],
    fxOn: () => fxOn.onclick(), padTouch: touch, padLift: lift, depth: { get: () => turned ?? fx().depth, set: v => { turned = Math.round(v * 100) / 100 } },
  })
  // k: which device; at: the point of the table that was touched, [x, z].
  function near(k, at) {
    hands.drop()
    focus = k
    fingers.clear()
    ui.root.classList.toggle('near', k !== null)
    if (k === null) return
    close()
    // On a low screen a whole player would be too small for a finger.
    zoom = innerHeight <= 500 ? Math.max(1.7, kept) : kept
    pan = at ? [at.x - places[k].x, at.z - places[k].z] : [0, 0]
    within()
    tabs.forEach(b => b.classList.toggle('on', b.k === k))
  }
  function within() { const p = places[focus], room = zoom <= 1 ? 0 : 1 - 1 / zoom; pan = [Math.max(-p.w / 2 * room, Math.min(p.w / 2 * room, pan[0])), Math.max(-p.d / 2 * room, Math.min(p.d / 2 * room, pan[1]))] }
  function scale(by) { zoom = kept = Math.max(1, Math.min(4, zoom * by)); within() }
  // The device under a point of the screen, seen from far.
  function deviceAt(e) { const p = spot(e, table + .11); return p ? Object.keys(places).map(k => k === 'mix' ? k : +k).find(k => Math.abs(p.x - places[k].x) < places[k].w / 2 && Math.abs(p.z - places[k].z) < places[k].d / 2) : undefined }
  function nearDown(e) {
    const k = under(focus, e.clientX, e.clientY, unit.group, camera, e.pointerType === 'touch' ? 15 : 5)
    e.preventDefault()
    if (k) return hands.down(k, e)
    fingers.set(e.pointerId, [e.clientX, e.clientY])
  }
  // Beside the keys: one finger moves the picture, two make it larger.
  function nearMove(e) {
    if (hands.move(e)) return
    const f = fingers.get(e.pointerId)
    if (!f) { if (e.pointerType === 'mouse' && !e.buttons && e.target.tagName === 'CANVAS') { const k = under(focus, e.clientX, e.clientY, unit.group, camera, 3); document.body.style.cursor = k ? 'pointer' : zoom > 1 ? 'grab' : ''; } return }
    const two = [...fingers.values()], wide = two.length > 1 ? Math.hypot(two[0][0] - two[1][0], two[0][1] - two[1][1]) : 0, a = spot({ clientX: f[0], clientY: f[1] }, table + .11), b = spot(e, table + .11)
    f[0] = e.clientX; f[1] = e.clientY
    if (wide > 20) scale(Math.hypot(two[0][0] - two[1][0], two[0][1] - two[1][1]) / wide)
    else if (a && b) { pan = [pan[0] + a.x - b.x, pan[1] + a.z - b.z]; within() }
  }
  function wheel(e) {
    if (focus === null || !unit || e.target.tagName !== 'CANVAS') return
    e.preventDefault()
    const k = under(focus, e.clientX, e.clientY, unit.group, camera, 3), by = -Math.sign(e.deltaY)
    if (k && hands.wheel(k, by)) return
    const p = spot(e, table + .11), was = zoom
    scale(by > 0 ? 1.15 : 1 / 1.15)
    // What is under the mouse stays there.
    if (p) { const x = p.x - places[focus].x, z = p.z - places[focus].z; pan = [x - (x - pan[0]) * was / zoom, z - (z - pan[1]) * was / zoom]; within() }
  }
  ui.bar.append(note, wave, desk, nearBar)
  ui.root.append(shelf)
  wave.onpointerdown = ev => { const i = ev.offsetY < wave.clientHeight / 2 ? 0 : 1; if (grid(i)) grab(i, ev, 'wave') }

  function holdable(b, f) {
    let on = false
    const go = v => { if (on !== v) { on = v; b.classList.toggle('on', v); f(v) } }
    b.type = 'button'
    b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); go(true) }
    b.onpointerup = b.onpointercancel = b.onblur = () => go(false)
    b.onkeydown = e => { if (e.code === 'Enter' && !e.repeat) go(true) }
    b.onkeyup = e => { if (e.code === 'Enter') go(false) }
    b.go = go
    return b
  }
  function repeat(b, f) { let id; const end = () => { clearTimeout(id); clearInterval(id) }; b.type = 'button'; b.onpointerdown = e => { e.preventDefault(); f(); id = setTimeout(() => { id = setInterval(f, 70) }, 380) }; b.onpointerup = b.onpointercancel = b.onpointerleave = end; b.onclick = e => { if (!e.detail) f() }; return b }
  // Pushing the record a little: faster or slower only while it is held.
  function lean(b, i, by) { let was = 1; return holdable(b, on => { const d = s().decks[i], g = grid(i); if (d.m !== 2 || !g) return; if (on) was = d.r; hand([rate(s(), i, now(), was * (on ? 1 + by : 1), g)]) }) }

  /* ------- what the hands do */
  // Whoever takes hold of something takes over from the machine. gentle: that may go on beside it.
  function hand(events, gentle) {
    events = events.filter(Boolean)
    if (!events.length) return
    if (!gentle && (s().auto || s().plan.length)) { events.unshift(['p', Math.round(now()), 0, []]); if (s().auto) toast('おまかせを止めました') }
    booth.act(events)
  }
  function turnTo(which, v, ms = 0) { if (ms) { pending.delete(which); return hand([knobEvent(now(), which, v, ms)]) } pending.set(which, v) }
  // A key of the keyboard lights the button as a finger does.
  function light(b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 130) }
  const missing = i => { if (s().decks[i].song >= 0) return grid(i) ? false : (toast('レコードを読み込んでいます…'), true); choose(i); return true }
  function toggle(i) {
    if (missing(i)) return
    // (Whole milliseconds that have passed, so that it counts at once.)
    const t = Math.floor(now()), g = grid(i), d = s().decks[i]
    if (runs(s(), i, t)) return hand([stop(s(), i, t, g, hands.brake(i).stop)])
    if (!booth.ready(d.song)) return toast('レコードを読み込んでいます…')
    const { long, cue } = songs[d.song], events = []
    let state = s()
    if (d.m || d.p >= long - 3000 && d.r > 0) { events.push(deckEvent(t, i, { ...empty(), song: d.song, p: msOf(g, cue[0]) })); state = after(state, events) }
    hand([...events, ...hands.begin(state, i, t, g)])
    used[i] = true
    // The first record is always heard, wherever the crossfader was left.
    if (!s().decks.some((_, j) => j !== i && runs(s(), j, t)) && cut(s(), i, t) < .05) turnTo(0, .5, 150)
    if (i > 1 && level(s(), at[i > 2 ? 'volD' : 'volC'], t) < .03) say('流れています。ミキサーの ' + (i + 1) + ' のフェーダーを上げると聞こえます')
  }
  // false: it is the MASTER, and others are in step with it.
  function locked(i) {
    const t = Math.floor(now()), st = s(), d = st.decks[i], on = d.m ? d.m !== 1 : !want[i], first = lead(st, t) === i
    if (!on && first && d.m === 1 && st.decks.some((x, j) => j !== i && x.m === 1 && runs(st, j, t))) { if (focus === null) toast('この曲が基準（MASTER）です。先に、もう片方の SYNC を切れます'); return false }
    want[i] = on
    if (!d.m || !grid(i)) return
    if (!on) return hand(sync(st, i, t, grid(i), false))
    if (first) return hand(takeLead(st, i, t, grid(i)))
    const e = tie(st, i, t, grid)
    hand([...e, ...sync(e.length ? after(st, e) : st, i, t, grid(i), true)])
  }
  function listen(i) { cue[i] = +!cue[i]; booth.listen([...cue]); if (cue[i]) toast(i > 3 ? 'ヘッドホンで MASTER の音を聴きます（自分だけ）' : '左の耳でこの曲、右の耳で会場の音が聞こえます（自分だけ）') }
  function goto(i, k) { light(decks[i].cues[k]); if (!missing(i)) hand([jump(s(), i, songs[s().decks[i].song].cue[k], now(), grid(i))]) }
  function round2(i) { if (missing(i)) return; const d = s().decks[i]; if (!runs(s(), i, now())) return toast('曲が動いている時に使えます'); hand([loop(s(), i, now(), d.len ? 0 : long[i], grid(i))]) }
  function bars(i, by) { long[i] = loops[Math.max(0, Math.min(loops.length - 1, loops.indexOf(long[i]) + by))]; if (s().decks[i].len && grid(i)) hand([loop(s(), i, now(), long[i], grid(i))]) }
  const speed = (i, t = now()) => { const d = s().decks[i]; return d.song < 0 ? 0 : d.m === 1 ? bpmAt(s().clock, t) : Math.abs(d.r) * (d.m && grid(i) ? tempoNow(grid(i), beatOf(grid(i), place(s(), i, t, grid(i)))) : songs[d.song].tempo) }
  function shift(i, by) { if (missing(i)) return; const d = s().decks[i]; if (!by && d.m === 2) return hand([rate(s(), i, now(), 1, grid(i))]); const v = by ? speed(i) + by : songs[d.song].tempo; hand([tempo(s(), i, now(), Math.max(100, Math.min(165, v)), grid(i))]) }
  // go: the one that runs there is replaced and the new one plays on (Load Lock is off, or CONTINUE).
  async function lay(i, song, go) {
    // Everybody else begins to fetch it now as well.
    const c = booth.chart(song), t = now()
    if (runs(s(), i, t) && !go) return
    try { await c.wait } catch { return toast('曲を読み込めませんでした。通信を確かめてください') }
    if (!unit || !booth.mine) return
    // (A whole millisecond that has passed: a start right after it must not come before it.)
    const { auto: going } = s(), e = load(s(), i, song, Math.floor(now()))
    e[5] = Math.max(0, msOf(c.grid, hands.first(i, song)))
    hand([e], true)
    used[i] = false
    if (go) {
      for (let n = 0; n < 150 && unit && !booth.ready(song); n++) await new Promise(f => setTimeout(f, 100))
      if (unit && booth.mine && s().decks[i].song === song && !runs(s(), i, now())) toggle(i)
      return
    }
    // While the machine is at work, this is a wish for the next song.
    if (going) plan(true, { keep: true })
    else if (s().plan.length) booth.act([['p', Math.round(now()), 0, []]])
  }
  function plan(on, opts) { const t = Math.round(now()), p = blend(s(), t, opts); if (p.length) booth.act([['p', t, on ? 1 : 0, p]]) }
  // Puts a fresh record on the free side if there is none, waits until it can be heard, and goes.
  async function connect(on = false) {
    if (busy) return
    const t = now(), a = heard(s(), t), b = a < 0 ? Math.max(0, used.slice(0, 2).indexOf(false)) : other(a), key = busy = {}
    if (a >= 0 && s().decks[a].m === 2 && grid(a)) booth.act(takeLead(s(), a, Math.floor(t), grid(a)))
    if (s().decks[b].song < 0 || used[b]) {
      const next = nextSong(s(), t, a < 0 ? 126 : bpmAt(s().clock, t), s().decks.map(d => d.song))
      // Where a song still runs the new one is only fetched; the plan makes room for it.
      if (runs(s(), b, t)) booth.soon = next; else await lay(b, next)
    }
    const song = booth.soon
    for (let n = 0; n < 150 && busy === key && !booth.ready(song < 0 ? s().decks[b].song : song); n++) await new Promise(f => setTimeout(f, 100))
    booth.soon = -1
    if (busy !== key) return
    busy = null
    if (!unit || !booth.mine || s().decks[b].song < 0) return
    const g = grid(b)
    plan(on, { now: !on || a < 0, keep: true, song, from: g && song < 0 ? Math.round(beatOf(g, s().decks[b].p)) : null })
    used[b] = true
  }
  function machineDoes() {
    if (s().auto) { booth.act([['p', Math.round(now()), 0, []]]); return toast('おまかせを止めました。ここからは自分の手で') }
    toast('おまかせ：曲選びもつなぎも自動です。さわると、いつでも交代できます')
    if (heard(s(), now()) < 0 || s().decks[heard(s(), now())].m === 2) return connect(true)
    const b = other(heard(s(), now()))
    plan(true, { keep: !used[b] })
    used[b] = true
  }

  /* ------- records to choose from */
  function choose(i) {
    if (choosing === i) return close()
    if (runs(s(), i, now()) && level(s(), 0, now()) !== other(i)) toast('いま流れている曲です。先にもう片方へつなぎましょう')
    choosing = i
    const list = h('div', 'djList'), head = h('div', 'djHead'), t = now(), tempoNow = heard(s(), t) >= 0 ? bpmAt(s().clock, t) : 0
    head.append(h('b', '', called(i) + 'に置くレコード'), press(h('button', '', '閉じる'), close))
    const fit = song => tempoNow ? Math.abs(song.tempo / tempoNow - 1) : 1
    for (const [k, song] of songs.map((v, k) => [k, v]).sort((a, b) => tempoNow ? fit(a[1]) - fit(b[1]) : a[0] - b[0])) {
      const b = press(h('button', 'djSong'), () => { if (runs(s(), i, now())) return toast('まだ流れています。止めるか、つないでから置いてください'); close(); lay(i, k) }), art = h('i'), text = h('span')
      art.classList.toggle('plain', !song.cover)
      if (song.cover) art.style.backgroundImage = 'url(' + song.cover + ')'
      text.append(h('b', '', song.label), h('small', '', (song.genre === 'trance' ? 'トランス' : 'ディスコハウス') + '　BPM ' + song.tempo + '　' + spell(song.long)))
      b.append(art, text)
      const word = s().decks.some(d => d.song === k) ? '卓の上' : fit(song) < .025 ? 'つなぎやすい' : s().past.includes(k) ? 'さっきの曲' : ''
      if (word) b.append(h('em', fit(song) < .025 ? 'fit' : '', word))
      list.append(b)
    }
    shelf.className = 'djShelf d' + i
    shelf.replaceChildren(head, list)
    shelf.hidden = false
  }
  function close() { shelf.hidden = true; choosing = -1 }

  function rules() {
    panel('DJブース', `<p>2枚のレコードを順につないで、ゲームコーナーのみんなに聴いてもらう場所です。<b>その場の全員に同じ音</b>が流れます。</p>
      <table class="gtTable"><tr><th>はじめての人</th><td><b>おまかせ</b>を押すと、選曲もつなぎも自動。<b>つなぐ</b>は、もう片方の曲へ1回だけ自動でつなぎます</td></tr>
      <tr><th>自分でつなぐ</th><td>①「選ぶ」で空いている側に曲を置く　② <b>▶</b>で動かす（<b>SYNC</b>が拍をそろえます）　③ 新しい曲の<b>低音</b>を0にしておく　④ クロスフェーダーを真ん中へ　⑤ 低音を入れかえる　⑥ 反対側へ</td></tr>
      <tr><th>こする</th><td>レコードをつかんで回す。離すと、曲は元の流れに戻るので失敗しません</td></tr>
      <tr><th>拍を手で合わせる</th><td>SYNCを切ると、テンポ±と◁▷で自分で合わせられます。上の2本の波の線をそろえましょう</td></tr>
      <tr><th>ABCD・ループ</th><td>聴きどころへ飛ぶ・同じ所をくり返す。どちらも拍からずれません</td></tr>
      <tr><th>BEAT FX</th><td>曲の拍に合わせて効果をかけます。光る帯（X-PAD）は、さわっている間だけ。<b>ON</b>はかけっぱなし。名前を押すと14種類から選べます</td></tr>
      <tr><th>機材をさわる</th><td>上の機材を押すと、その1台が大きく映ります。実機と同じ場所のボタン、つまみ、画面を全部さわれます。4台を同時に鳴らせます。3と4は、ミキサーの3・4のフェーダーを上げると聞こえます。「全体」で元に戻ります。「おまかせ」「つなぐ」は、大きく映している間も下にあります</td></tr>
      <tr><th>プレーヤーの画面</th><td><b>BROWSE</b>で曲の一覧、<b>SEARCH</b>で検索。1回さわると選び、もう1回で入ります。<b>SHORTCUT</b>と、<b>MENU</b>の長押しで設定。ミキサーの<b>LINK CUE</b>を入れると、下の全体の波形をさわった所を、ヘッドホンだけで先に聴けます</td></tr>
      <tr><th>つまみ</th><td>上下になぞる。2回続けてたたくと元に戻ります</td></tr></table>
      <p><small>キーボード：Z・M 左右の再生 ／ X・N SYNC ／ C・B ループ ／ 1〜4・7〜0 聴きどころ ／ ← → クロスフェーダー ／ スペース つなぐ ／ F BEAT FX（押している間） ／ G BEAT FXの入・切</small></p>
      <p><small>ほかの人が並ぶと、10分ほどで交代です。降りても曲は最後まで流れます。おまかせのまま降りると、そのまま演奏が続きます。</small></p>`)
  }

  /* ------- hands on the record */
  function grab(i, ev, how, p) {
    const g = grid(i)
    if (!g) return
    const pos = place(s(), i, now(), g)
    drag = { i, how, id: ev.pointerId, pos, x: ev.clientX, angle: p ? Math.atan2(p.z, p.x) : 0, last: 0, was: { ...s().decks[i] } }
    if (how === 'wave') wave.setPointerCapture(ev.pointerId)
    hand([grip(now(), i, pos)])
  }
  const spot = (e, level) => ui.onTable(e.clientX, e.clientY, level, unit.group.rotation.y)
  function down(e) {
    if (e.target.tagName !== 'CANVAS' || e.target === wave || e.target.closest('.gameTable') || e.button || !unit) return
    if (focus !== null) return nearDown(e)
    if (drag) return
    const c = spot(e, crossAt.y)
    if (c && Math.abs(c.z - crossAt.z) < .022 && Math.abs(c.x - crossAt.x) < crossAt.half + .02) { drag = { how: 'cross', id: e.pointerId, x: e.clientX, y: e.clientY, still: true }; return }
    const p = spot(e, discs[0].y)
    drag = { how: 'tap', id: e.pointerId, x: e.clientX, y: e.clientY, still: true }
    if (!p) return
    const i = discs.findIndex(d => Math.hypot(p.x - d.x, p.z - d.z) < reach + (e.pointerType === 'touch' ? .035 : .010))
    // The song goes on until the finger really turns the wheel: a tap only brings the player close.
    if (i >= 0 && s().decks[i].song >= 0) drag.disc = i
  }
  function move(e) {
    if (focus !== null && unit) return nearMove(e)
    if (!drag || e.pointerId !== drag.id) return
    if (drag.still && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
      drag.still = false
      if (drag.disc !== undefined) { const i = drag.disc, p = spot(e, discs[0].y); drag = null; return p && grab(i, e, 'disc', { x: p.x - discs[i].x, z: p.z - discs[i].z }) }
    }
    if (drag.still || drag.how === 'tap') return
    if (drag.how === 'cross') { const c = spot(e, crossAt.y); if (c) { const v = Math.max(0, Math.min(1, (c.x - crossAt.x) / crossAt.half / 2 + .5)); turnTo(0, Math.abs(v - .5) < .04 ? .5 : v) } return }
    if (drag.how === 'wave') { drag.pos += (drag.x - e.clientX) / perBeat() * 60000 / (speed(drag.i) || 126); drag.x = e.clientX }
    else {
      const p = spot(e, discs[0].y), d = discs[drag.i]
      if (!p) return
      const a = Math.atan2(p.z - d.z, p.x - d.x)
      let by = a - drag.angle
      by -= Math.round(by / 2 / Math.PI) * 2 * Math.PI
      drag.angle = a
      drag.pos += by / 2 / Math.PI * round
    }
    drag.pos = Math.max(0, Math.min(songs[s().decks[drag.i].song].long, drag.pos))
    if (performance.now() - drag.last < 13) return
    drag.last = performance.now()
    booth.act([grip(now(), drag.i, Math.round(drag.pos * 10) / 10)])
  }
  function up(e) {
    if (focus !== null && unit) { hands.up(e); fingers.delete(e.pointerId); return }
    if (!drag || e.pointerId !== drag.id) return
    const { i, how, pos, still } = drag
    drag = null
    if (still && how !== 'wave' && how !== 'disc') { const k = e.type === 'pointerup' ? deviceAt(e) : undefined; if (k !== undefined) near(k, spot(e, table + .11)); return }
    if (how === 'cross' || how === 'tap') return
    const d = s().decks[i], t = Math.round(now())
    // A running song is where it would have been; a standing record stays where the hand left it.
    booth.act([d.m ? grip(t, i, null) : deckEvent(t, i, { ...d, m: 0, p: pos, a: 0, len: 0 })])
  }
  const hear = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['wheel', wheel]]

  /* ------- drawing */
  const perBeat = () => Math.max(34, Math.min(74, wave.clientWidth / 12))
  function waves(t) {
    const w = wave.clientWidth, hh = wave.clientHeight, k = Math.min(1.5, devicePixelRatio || 1), c = wave.getContext('2d')
    if (!w) return
    if (wave.width !== Math.round(w * k) || wave.height !== Math.round(hh * k)) { wave.width = Math.round(w * k); wave.height = Math.round(hh * k) }
    c.setTransform(k, 0, 0, k, 0, 0)
    c.fillStyle = '#0a0a14'; c.fillRect(0, 0, w, hh)
    const each = hh / 2, ppb = perBeat()
    for (const i of [0, 1]) {
      const d = s().decks[i], g = grid(i), y = each * i + each / 2, data = d.song >= 0 ? booth.chart(d.song).wave : null
      if (!g || !data) { c.fillStyle = '#6d7196'; c.font = '700 12px "Yu Gothic UI",Meiryo,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.song >= 0 ? '読み込んでいます…' : (i ? '右' : '左') + 'のレコードを選んでください', w / 2, y); continue }
      const b = beatOf(g, place(s(), i, t, g)), { bar, n, cue } = songs[d.song], from = b - w / 2 / ppb, live = Math.max(.32, Math.min(1, level(s(), 1 + i, t) * (i ? Math.min(1, level(s(), 0, t) * 2) : Math.min(1, 2 - level(s(), 0, t) * 2)) + .32))
      if (d.len) { const a = d.m === 1 ? d.a : beatOf(g, d.a), l = d.m === 1 ? d.len : beatOf(g, d.a + d.len) - a; c.fillStyle = '#ffd25e38'; c.fillRect(w / 2 + (a - b) * ppb, each * i, l * ppb, each) }
      c.globalAlpha = live
      const low = i ? '#ff4fae' : '#1fb4ff', high = i ? '#ffc4e6' : '#c4efff'
      for (const [color, bass] of [[low, true], [high, false]]) {
        c.fillStyle = color
        for (let x = 0; x < w; x += 2) {
          const v = data[Math.floor(msOf(g, from + x / ppb) / 25)]
          if (v === undefined) continue
          const q = (bass ? v >> 4 : (v & 15) * .62) / 15 * each * .92
          c.fillRect(x, y - q / 2, 1.5, q)
        }
      }
      c.globalAlpha = 1
      for (let m = Math.ceil(from); m < from + w / ppb && m < n; m++) { if (m < 0) continue; const one = ((m - bar) % 4 + 4) % 4 === 0, x = w / 2 + (m - b) * ppb; c.fillStyle = one ? '#fff' : '#ffffff70'; c.fillRect(x - .5, each * i + (i ? 0 : each - (one ? 11 : 6)), one ? 2 : 1, one ? 11 : 6) }
      cue.forEach((q, j) => { const x = w / 2 + (q - b) * ppb; if (x > -20 && x < w + 20) { c.fillStyle = ['#ffd25e', '#7dffa8', '#8fb4ff', '#ff9d6a'][j]; c.fillRect(x, each * i, 2, each); c.font = '800 11px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('ABCD'[j], x + 4, each * i + (i ? each - 13 : 2)) } })
    }
    c.fillStyle = '#ffffff30'; c.fillRect(0, each - .5, w, 1)
    c.fillStyle = '#ffef9a'; c.fillRect(w / 2 - 1, 0, 2, hh)
  }
  const maps = new Map()
  function overview(i, t) {
    const e = decks[i].map, d = s().decks[i], c = e.getContext('2d'), w = e.clientWidth, hh = e.clientHeight
    if (!w) return
    if (e.width !== w || e.height !== hh) { e.width = w; e.height = hh; maps.clear() }
    c.clearRect(0, 0, w, hh)
    const chart = d.song >= 0 ? booth.chart(d.song) : null
    if (!chart?.ready) return
    const key = d.song + ':' + i
    if (!maps.has(key)) {
      const o = h('canvas'), q = o.getContext('2d')
      o.width = w; o.height = hh
      for (let x = 0; x < w; x++) { let m = 0, z = 0; const a = Math.floor(x / w * chart.wave.length), b = Math.floor((x + 1) / w * chart.wave.length); for (let j = a; j < b; j += 2) { m = Math.max(m, chart.wave[j] >> 4); z = Math.max(z, chart.wave[j] & 15) } q.fillStyle = ink[i] + '88'; q.fillRect(x, hh - m / 15 * hh, 1, hh); q.fillStyle = ink[i]; q.fillRect(x, hh - z / 15 * hh * .6, 1, hh) }
      const { cue, n } = songs[d.song]
      cue.forEach((b, j) => { q.fillStyle = ['#ffd25e', '#7dffa8', '#8fb4ff', '#ff9d6a'][j]; q.fillRect(b / n * w, 0, 2, hh) })
      maps.set(key, o)
      if (maps.size > 12) maps.delete(maps.keys().next().value)
    }
    c.drawImage(maps.get(key), 0, 0)
    const x = place(s(), i, t, chart.grid) / songs[d.song].long * w
    c.fillStyle = '#00000088'; c.fillRect(0, 0, x, hh)
    c.fillStyle = '#fff'; c.fillRect(x - 1, 0, 2, hh)
  }
  const put = (e, text) => { if (e.textContent !== text) e.textContent = text }
  function labels(t) {
    booth.speaker(own)
    const st = s(), some = heard(st, t)
    put(bpm, some < 0 ? '---' : speed(some, t).toFixed(1))
    heat.style.setProperty('--h', Math.round(Math.min(1, booth.heat) * 100) + '%')
    const { dj, queue } = booth.info
    put(turn, queue.length && dj?.until ? '交代まで ' + spell(dj.until - t) : queue.length ? '待ち ' + queue.length + '人' : player.name || 'あなた')
    decks.forEach((e, i) => {
      const d = st.decks[i], song = songs[d.song], on = runs(st, i, t), g = grid(i), wait = song && !booth.ready(d.song)
      put(e.name, song ? song.label : 'レコードを選ぶ')
      put(e.info, !song ? '曲は18曲あります' : wait ? '読み込んでいます…' : 'BPM ' + song.tempo + '　のこり ' + (g ? spell(song.long - place(st, i, t, g)) : ''))
      const art = song?.cover ? 'url(' + song.cover + ')' : ''
      if (e.shown !== d.song) { e.shown = d.song; e.art.style.backgroundImage = art; e.art.classList.toggle('plain', !!song && !song.cover) }
      put(e.play, on ? '■' : '▶')
      e.play.classList.toggle('on', on)
      e.play.classList.toggle('ready', !!song && !on && !wait)
      e.play.disabled = !!song && wait && !on
      const lock = d.m ? d.m === 1 : want[i]
      e.lock.classList.toggle('on', lock)
      e.lock.ariaPressed = String(lock)
      e.ear.classList.toggle('on', !!cue[i])
      e.ear.ariaPressed = String(!!cue[i])
      put(e.size, part(long[i]))
      e.ring.classList.toggle('on', !!d.len)
      put(e.number, song ? speed(i, t).toFixed(1) : '---')
      e.pull.hidden = e.push.hidden = d.m !== 2
      e.e.classList.toggle('free', d.m === 2)
      e.cues.forEach(b => { b.disabled = !song })
      channels.children[i].meter.style.setProperty('--h', Math.round(Math.min(1, (booth.engine?.levels[i] ?? 0) * 1.5) * 100) + '%')
    })
    knobs.forEach((k, i) => k?.set(level(st, i, t)))
    faders.forEach((k, i) => k?.set(level(st, i, t)))
    auto.classList.toggle('on', !!st.auto); auto.ariaPressed = String(!!st.auto)
    auto2.classList.toggle('on', !!st.auto); auto2.ariaPressed = String(!!st.auto)
    const going = !!st.plan.length && !st.auto
    for (const b of [mixNow, mix2]) { b.classList.toggle('on', going || !!busy); put(b, busy ? '準備中…' : going ? 'つないでいます' : 'つなぐ') }
    const off = booth.drift(t), both = off !== null
    let word = ''
    if (booth.silent) word = '音が消えています。上のスピーカーの印を押すと聞こえます'
    else if (busy) word = 'レコードを用意しています…'
    else if (st.auto && st.plan.length) { const go = st.plan.find(e => isDeck(e) && e[4] === 1); word = go ? 'おまかせ　次は「' + songs[go[3]].label + '」　あと ' + spell(go[1] - t) : 'おまかせ　つないでいます…' }
    else if (both) word = Math.abs(off) < 12 ? '拍がぴったり合っています' : '拍のずれ ' + Math.abs(Math.round(off)) + 'ミリ秒　' + called(booth.pair(t)?.[off > 0 ? 1 : 0] ?? 0) + 'が先'
    else if (some < 0) word = st.decks.some(d => d.song >= 0) ? '▶ で、レコードを回しましょう' : 'はじめてなら「おまかせ」。自分でやるなら「レコードを選ぶ」から'
    else if (!used[other(some)]) word = '次の曲の用意ができました。「つなぐ」か ▶ で'
    else word = called(other(some)) + 'に、次のレコードを置きましょう'
    if (hint < clockNow) put(note, word)
    note.classList.toggle('good', both && Math.abs(off) < 12)
  }

  function frame(time, dt) {
    clockNow = time
    if (!unit) return
    const t = now()
    if (pending.size && performance.now() - sentAt > 33) { sentAt = performance.now(); const list = [...pending].map(([i, v]) => knobEvent(t, i, Math.round(v * 1000) / 1000, 35)); pending.clear(); hand(list, list.every(e => /^(vol|trim|master)/.test(knobNames[e[2]]))) }
    // What has been heard counts as used, whoever put it on.
    for (const i of [0, 1, 2, 3]) if (runs(s(), i, t)) used[i] = true
    if (turned !== null && performance.now() - (fxDepth.sent ?? 0) > 45) { fxDepth.sent = performance.now(); fxSet({}) }
    hands.tick()
    labels(t)
    fxLabels()
    if (focus === null) { waves(t); overview(0, t); overview(1, t) }
    const tall = tallScreen(), low = innerHeight <= 500 && !tall
    if (focus !== null) { const p = places[focus]; return ui.frame(time, dt, { x: p.x + pan[0], y: table + .11, z: p.z + pan[1], w: p.w / zoom, d: p.d / zoom, h: .02, rise: 1.24, below: true, air: 1.02, yaw: unit.group.rotation.y, clear: 1.2, pace: 9 }) }
    ui.frame(time, dt, tall ? { x: 0, y: table, z: .02, w: 2.1, d: .5, h: .2, rise: .72, over: innerHeight * .17, air: 1.0, yaw: unit.group.rotation.y, clear: 1.35, pace: 5 }
      : { x: 0, y: table + .05, z: -.02, w: low ? 2.6 : 2.1, d: .52, h: .2, rise: low ? .55 : .64, over: innerHeight * (low ? .02 : .12), below: true, air: 1.0, yaw: unit.group.rotation.y, clear: 1.6, pace: 5 })
  }
  return {
    camera, frame, click() {},
    open(machine) {
      unit = machine.unit
      unit.near = true
      unit.group.updateWorldMatrix(true, true)
      ui.open(unit.group, 0)
      used = [0, 1, 2, 3].map(i => !(s().decks[i].song >= 0 && !s().decks[i].m && s().decks[i].p > 0))
      want = [true, true, true, true]
      cue = [0, 0, 0, 0, 0]
      booth.listen([...cue])
      booth.onmixed = () => { hint = clockNow + 4; note.textContent = 'きれいにつながりました！'; note.classList.add('good'); ui.banner('NICE MIX!', '', 1.5, 'low won') }
      for (const [n, f] of hear) addEventListener(n, f, { passive: false })
      unit.panel = hands.panel
      hands.open()
      near(null)
    },
    close() {
      for (const [n, f] of hear) removeEventListener(n, f)
      near(null)
      document.body.style.cursor = ''
      busy = null
      drag = null
      pending.clear()
      lift()
      turned = null
      showFx(false)
      close()
      booth.onmixed = null
      const at = unit?.group.getWorldPosition(camera.position.clone())
      ui.close()
      if (unit) { unit.near = false; unit.panel = null; unit.own.clear() }
      unit = null
      booth.quit()
      // Down from the platform, in front of the booth.
      if (at) Object.assign(player, { x: at.x - .95, z: at.z, dir: Math.PI / 2, action: 'idle' })
    },
    key(e) {
      if (focus !== null && !e.ctrlKey && !e.metaKey && !e.altKey && hands.key(focus, e)) { e.preventDefault(); return }
      if (e.code === 'Escape') return choosing >= 0 ? close() : focus !== null ? near(null) : leave()
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return
      if ((e.code === 'Space' || e.code === 'Enter') && e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible')) return
      const k = { KeyZ: () => toggle(0), KeyM: () => toggle(1), KeyX: () => locked(0), KeyN: () => locked(1), KeyC: () => round2(0), KeyB: () => round2(1), Space: () => connect(), Digit1: () => goto(0, 0), Digit2: () => goto(0, 1), Digit3: () => goto(0, 2), Digit4: () => goto(0, 3), Digit7: () => goto(1, 0), Digit8: () => goto(1, 1), Digit9: () => goto(1, 2), Digit0: () => goto(1, 3), KeyG: () => fxOn.onclick() }[e.code]
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); return turnTo(0, Math.max(0, Math.min(1, Math.round((level(s(), 0, now()) + (e.code === 'ArrowLeft' ? -.1 : .1)) * 10) / 10))) }
      if (e.code === 'KeyF') { if (!e.repeat && !held) { held = { was: asItWas() }; fxSet({ on: 1 }); addEventListener('keyup', function off(u) { if (u.code === 'KeyF') { lift(); removeEventListener('keyup', off) } }) } return }
      if (!k) return
      e.preventDefault()
      if (!e.repeat) k()
    },
    look: () => ({ used, want, busy, drag, unit, focus, zoom, pan, hands, controls, near, under }),
    set(v) { if (v.lay) lay(...v.lay); if (v.play !== undefined) toggle(v.play); if (v.auto) machineDoes(); if (v.connect) connect(); if (v.knob) turnTo(...v.knob); if (v.fx) fxSet(v.fx); if (v.show !== undefined) showFx(v.show) },
  }
}
