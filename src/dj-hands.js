// The hands on the gear itself: what every key, knob, fader, switch and wheel does when it is touched
// on the players and on the mixer (docs/DJ_GEAR_FUNCTIONS.md has the whole list). What needs something that
// is not plugged in (microphones, effect units) moves and lights up all the same, and the line below says so.
import { ATT, COLOR, LIMITER, MASTERATT, MONO, at, attGain, band, barOf, beatOf, bpmAt, chan, deckEvent, doubles, empty as nothing, flip, followKey, grip, jump, keyAt, keyEvent, lead, level, loop, loud, masterGain, moveGrid, msOf, place, rate, rateNow, rest, runs, songs, start, switches, sync, takeLead, tempo, tie, trimGain } from './dj-mix.js'
import { amount, effects, lasts, timeAt, timed } from './dj-fx.js'
import { colors } from './dj-color.js'
import { keyName } from './dj-keys.js'
import { beatJumpSizes as sizes, chips, inputs, loopSizes, quantizeSizes, screenSize, vinylModes } from './dj-gear.js'
import { Stick, after, behind, close, edge, enter, faderOf, hereBeat, hop, land, ranges, rateOf, reverse, ringOf, settle, slipBack, snap, stand } from './dj-moves.js'
import { boxOf } from './dj-touch.js'
import { Library, leap } from './dj-library.js'
import { browsePage, pages, seen, subs } from './dj-pages.js'
import { Menu, factory, kept, mixerMenu, setting, sound } from './dj-utility.js'
import { round as turnMs } from './dj-unit.js'

const { min, max, abs, round, hypot, atan2, PI } = Math
const bare = '　（つなぐ物が無いので、動きだけ）', zooms = [10, 14, 20, 29, 42, 60, 86, 120]
// BOOTH LEVEL and its EQ: as the knobs rest, it is as loud as it always was.
export const boothGain = v => min(2.4, (v / .6) ** 2), boothDb = v => (v - .5) * (v < .5 ? 24 : 12)
const beats = n => (n < 1 ? '1/' + round(1 / n) : +n.toFixed(2)) + '拍'
/* ------- the mixer: which knob is which number of the mix, and what is written on it */
const engine = {}
for (const n of ['high', 'mid', 'low', 'color', 'vol', 'trim']) for (const i of [0, 1, 2, 3]) engine[n + (i + 1)] = chan(n === 'color' ? 'filter' : n, i)
engine.cross = 0
engine.master = at.master
engine.parameter = at.param
const places = { eqcurve: ['ISO　下げきると音が消えます', '', 'EQ　下げきっても少し残ります'], fadercurve: ['上の近くで急に上がる', 'なめらかに上がる', '下から急に上がる'], crosscurve: ['端を離れるとすぐ両方鳴る', '中間', '少しずつ入れかわる'], assign: ['A（左）', 'THRU　クロスフェーダーを通らない', 'B（右）'], centerlock: ['OFF', '', 'ON'], insertsource: ['RETURN', '', 'USB'] }
const words = { high: 'HI', mid: 'MID', low: 'LOW', color: 'COLOR', vol: 'フェーダー', trim: 'TRIM', input: '入力', cross: 'クロスフェーダー', depth: 'LEVEL/DEPTH', time: 'TIME', fxkind: 'BEAT FX', master: 'MASTER LEVEL', booth: 'BOOTH LEVEL', boothhi: 'BOOTH EQ HI', boothlow: 'BOOTH EQ LOW', parameter: 'COLOR の PARAMETER', reverb: 'MIC REVERB', micfx: 'MIC FX の PARAMETER', mic1: 'MIC 1 LEVEL', mic2: 'MIC 2 LEVEL', michi: 'MIC EQ HI', miclow: 'MIC EQ LOW', mixA: 'ヘッドホン MIX', levelA: 'ヘッドホン LEVEL', mixB: 'ヘッドホンB MIX', levelB: 'ヘッドホンB LEVEL', sendch: 'SEND CH', sendlevel: 'SEND LEVEL', jogfeel: 'JOG FEEL', vinyl: 'VINYL SPEED ADJUST', tempo: 'TEMPO',
  source: 'SOURCE', browse: 'BROWSE', taglist: 'TAG LIST', playlist: 'PLAYLIST', search: 'SEARCH', menu: 'MENU', quantize: 'QUANTIZE', slip: 'SLIP', call: 'CALL/DELETE', jumpback: 'BEAT JUMP ◀', jumpon: 'BEAT JUMP ▶', back: 'BACK', tagtrack: 'TAG TRACK/REMOVE', filter: 'TRACK FILTER', shortcut: 'SHORTCUT', jogmode: 'JOG MODE', sync: 'BEAT SYNC', keysync: 'KEY SYNC', in: 'LOOP IN', out: 'LOOP OUT', reloop: 'RELOOP/EXIT', beat4: '4 BEAT LOOP', beat8: '8 BEAT LOOP', tracksearch0: 'TRACK SEARCH ◀◀', tracksearch1: 'TRACK SEARCH ▶▶', search0: 'SEARCH ◀◀', search1: 'SEARCH ▶▶', cue: 'CUE', play: 'PLAY/PAUSE', callback: 'CUE/LOOP CALL ◀', callon: 'CUE/LOOP CALL ▶', delete: 'DELETE', memory: 'MEMORY', reset: 'TEMPO RESET', range: 'TEMPO の幅', mastertempo: 'MASTER TEMPO', direction: '向きのレバー', dial: '選曲つまみ', screen: '画面', jog: '円盤', usb1: 'USB 1 STOP', usb2: 'USB 2 STOP',
  xpad: 'X-PAD', fxon: 'BEAT FX ON/OFF', tap: 'TAP', autotap: 'AUTO/TAP', fxquantize: 'QUANTIZE', beatless: 'BEAT ◀', beatmore: 'BEAT ▶', fxlow: 'FX FREQUENCY LOW', fxmid: 'FX FREQUENCY MID', fxhigh: 'FX FREQUENCY HI', toMic: 'CH SELECT MIC', toA: 'CH SELECT CF.A', toB: 'CH SELECT CF.B', toMaster: 'CH SELECT MASTER', to: 'CH SELECT', linkA: 'LINK CUE', splitA: 'MONO SPLIT', linkB: 'LINK CUE B', splitB: 'MONO SPLIT B', cueA: 'CUE', cueB: 'CUE B', micecho: 'MIC ECHO', micpitch: 'MIC PITCH', megaphone: 'MEGAPHONE', micreverb: 'MIC REVERB', micon: 'MIC ON', talkover: 'TALKOVER', phantom: '+48V', bluetooth: 'BLUETOOTH', midi: 'MIDI', midistart: 'MIDI START/STOP', space: 'SPACE', dubecho: 'DUB ECHO', crush: 'CRUSH', sweep: 'SWEEP', noise: 'NOISE', insert: 'MULTI I/O INSERT', centerlock: 'CENTER LOCK', assign: 'CROSSFADER ASSIGN', eqcurve: 'EQ CURVE', fadercurve: 'CH FADER の曲がり方', crosscurve: 'CROSSFADER の曲がり方', insertsource: 'INSERT SOURCE' }
export function nameOf(k) {
  if (k.deck !== 'mix') return /^cue[A-H]$/.test(k.name) ? 'HOT CUE ' + k.name.at(-1) : k.name === 'master' ? 'MASTER' : k.name === 'filter' ? 'TRACK FILTER' : words[k.name] ?? k.name
  if (k.name === 'filter') return 'FILTER'
  const n = /^(high|mid|low|color|vol|trim|input|assign|cueA|cueB|to)([1-5])$/.exec(k.name)
  return n ? words[n[1]] + ' ' + (n[2] === '5' ? 'MASTER' : n[2]) : words[k.name] ?? k.name
}
// CH SELECT, as dj-mix.js counts the places.
const targets = { to1: 0, to2: 1, toMaster: 2, to3: 3, to4: 4, toA: 5, toB: 6, toMic: 7 }
const db = gain => { const v = 20 * Math.log10(gain); return v < -60 ? '−∞' : (v > .05 ? '+' : v < -.05 ? '−' : '') + abs(v).toFixed(1) + ' dB' }
function reading(n, v, sw) {
  if (/^(high|mid|low)\d/.test(n)) return db(band(v, sw?.[0]))
  if (/^trim/.test(n)) return db(trimGain(v))
  if (n === 'master') return db(masterGain(v))
  if (n === 'booth') return db(boothGain(v))
  if (/^booth/.test(n)) return (boothDb(v) > 0 ? '+' : '') + boothDb(v).toFixed(1) + ' dB'
  if (/^color|^mix|^michi|^miclow|^parameter|^micfx/.test(n)) return abs(v - .5) < .01 ? '真ん中' : (v < .5 ? '左 ' : '右 ') + round(abs(v - .5) * 200) + '%'
  if (/^input/.test(n)) { const [name] = nearest(inputs, v); return name + (name === 'LINE' || name === 'DIGITAL' ? '' : '　（つながっていないので無音）') }
  if (n === 'cross') return abs(v - .5) < .01 ? '真ん中' : round((v < .5 ? 1 - v : v) * 100) + '% ' + (v < .5 ? 'A' : 'B')
  return round(v * 100) + '%'
}
const nearest = (list, v) => list.reduce((a, b) => abs(b[1] - v) < abs(a[1] - v) ? b : a)
// Keys that only light up for now: which lamp stays on, and which of a group goes out for it.
const lit = ['micecho', 'micpitch', 'megaphone', 'micreverb', 'micon', 'talkover', 'phantom', 'bluetooth', 'midi', 'midistart', 'insert', 'linkA', 'linkB']
const micFx = ['micecho', 'micpitch', 'megaphone']

const fresh = () => ({ ...factory(), song: -1, cue: 0, hot: [], waiting: null, calling: false, memory: [], range: 1, quantize: true, slip: false, vinyl: true, keysync: false, call: false, usedCall: false, from: null, last: null, mark: null, ghost: null, ring: null, adjust: null, preview: false, page: null, synced: true, lever: 1, bend: 0,
  // the screen: the list that is open, how it looks, and what the pages need
  browse: null, path: ['track'], waves: false, big: false, about: false, sub: 'bpm', who: null, text: '', recent: [], sel: 0, group: 0, item: null, list: null, zoom: 42, mult: 1, touch: null, stale: true, used: 0, plays: 0 })

export function djHands({ booth, unit, hand, turnTo, toggle, locked, listen, lay, fx, fxSet, fxOn, stepFx, bpm, padTouch, padLift, depth, toast, say, want }) {
  // (Whole milliseconds that have passed: what is done now also counts now.)
  const s = () => booth.s, now = () => Math.floor(booth.now()), grid = i => booth.grid(s().decks[i].song)
  const stick = new Stick(), lib = new Library(), P = { decks: [0, 1, 2, 3].map(fresh), lit: new Set(['splitA', 'splitB']), phones: { mix: .3, level: .6, split: true }, set: { boothatt: 0, boothmono: 0, locked: 0, display: 4, indicator: 2 }, menu: null, hear: null, library: lib, isPage: k => k in pages, sheet, tagged: i => { const r = list(i)?.rows[P.decks[i].browse.sel]; return !!r && lib.tags.includes(r.i) } }, active = new Map()
  const own = () => unit().own, view = () => [unit().group, booth.camera]
  const has = i => s().decks[i].song >= 0, main = () => lead(s(), now())
  // It gets going; in step with the MASTER if SYNC is on.
  function begin(state, i, t, g) { const e = want(i) ? tie(state, i, t, grid) : []; return [...e, ...start(e.length ? after(state, e) : state, i, t, g, want(i))] }
  // A record that is new on a player brings what is remembered of it.
  function look(i) {
    const p = P.decks[i], song = s().decks[i].song
    if (p.song === song) return p
    if (p.song >= 0) p.recent = [p.song, ...p.recent.filter(k => k !== p.song)].slice(0, 6)
    p.song = song
    p.from = p.last = p.mark = p.adjust = p.touch = p.waiting = null
    p.preview = p.keysync = p.calling = false
    p.plays = 0
    if (p.page === 'grid') p.page = null
    const got = song >= 0 ? stick.of(song) : { hot: [], memory: [] }
    p.hot = got.hot; p.memory = got.memory
    // Hot Cue Auto Load is off: they wait until CALL and their key are pressed.
    if (!p.autoload && got.hot.some(Boolean)) { p.waiting = got.hot; p.hot = got.hot.map(() => null) }
    p.cue = song >= 0 ? first(i, song) : 0
    // The beatgrid as this DJ has put it right.
    const [o, mult] = lib.grids[songs[song]?.id] ?? [0, 1]
    p.mult = mult
    if (o !== s().grid[i] && song >= 0 && !s().auto && !s().plan.length && !runs(s(), i, now()) && booth.mine) booth.act([['g', Math.round(now()), i, o]])
    return p
  }
  // AUTO CUE: where a song waits, in beats. Off: at its very beginning.
  function first(i, song) {
    const p = P.decks[i], g = booth.grid(song), { hot, memory } = stick.of(song), usual = songs[song].cue[0]
    if (!p.autocue) return g ? max(0, beatOf(g, 0)) : 0
    if (p.level < 2) return (p.level ? null : memory[0]?.[0]) ?? hot.find(Boolean)?.[0] ?? usual
    const wave = booth.wave(song), least = 15 * 10 ** (-(78 - (p.level - 2) * 6) / 20), n = wave ? wave.findIndex(v => max(v >> 4, v & 15) > least) : -1
    return n < 0 || !g ? usual : max(0, beatOf(g, n * 25))
  }
  // Sizes count in the beats of the grid as it is set: x2 or x1/2.
  const q = i => { const p = P.decks[i]; return p.quantize ? quantizeSizes[p.qsize] / p.mult : 0 }, fit = (i, b) => max(0, snap(b, q(i), s().grid[i]))
  // VINYL SPEED ADJUST: how long the record takes to stop and to get going, in ms. As a CD player it
  // stops at once, and the spot sounds on.
  function brake(i) { const p = P.decks[i], v = own()?.get(i + 'vinyl') ?? .35, ms = v < .04 ? 0 : round(v * v * 3000); return !p.vinyl ? { stop: -1, go: 0 } : { stop: p.vinylMode === 2 ? 0 : ms, go: p.vinylMode === 1 ? 0 : ms } }
  const keep = i => { const p = P.decks[i]; if (p.song >= 0) stick.save({ id: songs[p.song].id, hot: p.hot.map((h, k) => h ?? p.waiting?.[k] ?? null), memory: p.memory }) }
  const cueMs = i => msOf(grid(i), P.decks[i].cue)
  // Nothing on it, or not here yet: says so and takes nothing.
  function empty(i) {
    if (!has(i)) { say('曲が入っていません。BROWSE を押して選びます'); return true }
    if (!grid(i)) { say('読み込んでいます…'); return true }
    return false
  }

  /* ------- playing */
  function play(i) {
    const p = P.decks[i], on = runs(s(), i, now())
    if (p.preview) { p.preview = false; return }
    if (!on && p.slip && p.mark?.why === 'pause') return back(i)
    if (on) { p.mark = null; if (p.slip && p.vinyl) note(i, 'pause') }
    toggle(i)
  }
  // SLIP is over: the song is heard again where it has come to behind it.
  function back(i) { const p = P.decks[i], e = slipBack(s(), i, now(), grid(i), p.mark); p.mark = null; if (e) hand([e]) }
  function cue(i) {
    const p = look(i), t = now(), g = grid(i)
    p.mark = null
    if (runs(s(), i, t)) { p.preview = false; hand([stand(s(), i, t, cueMs(i))]); return null }
    const here = s().decks[i].p
    if (abs(here - cueMs(i)) > 6) { p.cue = fit(i, beatOf(g, here)); hand([stand(s(), i, t, cueMs(i))]); say('CUE　頭出し点を決めました'); return null }
    // Standing on the point: it plays as long as the key is held, and goes on if PLAY is pressed meanwhile.
    p.preview = true
    hand(begin(s(), i, t, g))
    return { up() { if (!p.preview) return; p.preview = false; hand([stand(s(), i, now(), cueMs(i))]) } }
  }
  function hotCue(i, k) {
    const p = look(i), t = now(), g = grid(i), mark = p.hot[k], letter = 'ABCDEFGH'[k]
    if (p.waiting?.[k] && !mark && (p.calling || p.call)) { p.usedCall = p.calling = true; p.hot[k] = p.waiting[k]; p.waiting[k] = null; if (!p.waiting.some(Boolean)) p.calling = false; return say('HOT CUE ' + letter + '　呼び出しました') }
    if (p.call) { p.usedCall = true; if (mark) { p.hot[k] = null; keep(i); say('HOT CUE ' + letter + '　消しました') } return }
    if (!mark) {
      const ring = ringOf(s(), i, g)
      p.hot[k] = ring ?? [fit(i, hereBeat(s(), i, t, g)), 0]
      if (p.waiting) p.waiting[k] = null
      if (p.smart) p.cue = p.hot[k][0]
      keep(i)
      return say('HOT CUE ' + letter + (ring ? '　ループを覚えました' : '　覚えました'))
    }
    const [b, len] = mark
    say('HOT CUE ' + letter)
    if (p.smart) p.cue = b
    if (!runs(s(), i, t)) {
      p.mark = null
      const e = stand(s(), i, t, msOf(g, b)), list = [e, ...begin(after(s(), [e]), i, t, g)]
      if (len) list.push(enter(after(s(), list), i, t, g, b, len))
      hand(list)
      if (!p.gate) return
      // GATE CUE: only as long as the key is held, unless PLAY is pressed meanwhile.
      p.preview = true
      return { up() { if (!p.preview) return; p.preview = false; hand([stand(s(), i, now(), msOf(g, b))]) } }
    }
    if (len) p.last = [b, len]
    if (p.slip) note(i, 'cue')
    hand([len ? enter(s(), i, t, g, b, len) : land(s(), i, b, t, g)])
    if (p.slip) return { up() { if (p.mark) back(i) } }
  }

  /* ------- loops */
  // The song as it was when SLIP began to matter, and why it did.
  const note = (i, why) => { P.decks[i].mark ??= { why, d: { ...s().decks[i], hand: null } } }
  function setLoop(i, e) { if (!e) return; if (!s().decks[i].len) { if (P.decks[i].mark?.why === 'loop') P.decks[i].mark = null; note(i, 'loop') } hand([e]); const r = ringOf(s(), i, grid(i)); if (r) { P.decks[i].last = r; say('ループ　' + beats(r[1] * P.decks[i].mult)) } }
  function leave(i) {
    const p = P.decks[i], e = p.slip && p.mark ? slipBack(s(), i, now(), grid(i), p.mark) : null
    hand([e ?? loop(s(), i, now(), 0, grid(i))]); p.mark = null; p.adjust = null
    say('ループを抜けました')
  }
  function beatLoop(i, n) {
    const ring = ringOf(s(), i, grid(i)), { mult } = P.decks[i]
    if (!runs(s(), i, now())) return say('曲が動いている時に使えます')
    if (!ring) return setLoop(i, loop(s(), i, now(), n / mult, grid(i)))
    const len = max(1 / 32, min(512, ring[1] * (n === 4 ? .5 : 2)))
    setLoop(i, loop(s(), i, now(), len, grid(i)))
  }
  function loopOf(i, len) { if (!runs(s(), i, now())) return say('曲が動いている時に使えます'); setLoop(i, loop(s(), i, now(), len / P.decks[i].mult, grid(i))) }
  function loopIn(i) {
    const p = look(i), t = now()
    if (ringOf(s(), i, grid(i))) return adjust(i, 'in')
    p.from = fit(i, hereBeat(s(), i, t, grid(i)))
    p.cue = p.from
    say('LOOP IN　始まりを決めました')
    // Held down: a loop of four beats at once.
    const id = setTimeout(() => beatLoop(i, 4), 500)
    return { up: () => clearTimeout(id) }
  }
  function loopOut(i) {
    const p = look(i)
    if (ringOf(s(), i, grid(i))) return adjust(i, 'out')
    if (p.from === null) return say('先に LOOP IN で始まりを決めます')
    setLoop(i, close(s(), i, now(), grid(i), p.from, q(i)))
  }
  function adjust(i, which) {
    const p = P.decks[i], on = p.adjust?.which === which
    p.adjust = on ? null : { which, until: now() + 10000 }
    say(on ? '直し終わりました' : (which === 'in' ? 'IN' : 'OUT') + ' ADJUST　円盤を回して端を直します')
  }
  function reloop(i) {
    const p = look(i)
    if (ringOf(s(), i, grid(i))) return leave(i)
    if (!p.last) return say('戻るループがありません')
    if (runs(s(), i, now())) setLoop(i, enter(s(), i, now(), grid(i), ...p.last))
  }

  /* ------- places in the song */
  function beatJump(i, way) {
    const p = look(i)
    if (p.call) { p.usedCall = true; p.size = max(0, min(sizes.length - 1, p.size + way)); return say('BEAT JUMP　' + beats(sizes[p.size])) }
    if (empty(i)) return
    hopBy(i, way * sizes[p.size])
  }
  function hopBy(i, n) {
    const e = hop(s(), i, now(), grid(i), n / P.decks[i].mult)
    if (e) { hand([e]); P.decks[i].mark = null }
    say('BEAT JUMP　' + (n > 0 ? '＋' : '−') + beats(abs(n)))
  }
  // The lever. REV: backwards until it is put back. SLIP REV: as long as it is held, and the song goes on behind it.
  function lever(i, go) {
    const p = look(i)
    p.lever = go
    if (!has(i) || !grid(i)) return
    const t = now(), g = grid(i), run = runs(s(), i, t), d = s().decks[i]
    if (go !== 1) {
      if (d.r < 0) return
      p.synced = d.m === 1
      if (run && (go === 0 || p.slip)) { p.mark = null; note(i, 'rev') }
      return hand(reverse(s(), i, t, g, true))
    }
    if (d.r >= 0) return
    if (p.mark?.why === 'rev') return back(i)
    hand(reverse(s(), i, t, g, false, p.synced))
  }
  function recall(i, way) {
    const p = look(i), g = grid(i), here = runs(s(), i, now()) ? hereBeat(s(), i, now(), g) : p.cue, list = way > 0 ? p.memory.find(m => m[0] > here + .05) : p.memory.findLast(m => m[0] < here - .05)
    if (!list) return say(p.memory.length ? 'この先に MEMORY はありません' : 'MEMORY はまだありません')
    p.cue = list[0]
    p.last = list[1] ? list : p.last
    hand([stand(s(), i, now(), cueMs(i))])
    say('CUE/LOOP CALL　' + (p.memory.indexOf(list) + 1) + ' / ' + p.memory.length)
  }
  function remember(i) {
    const p = look(i), ring = ringOf(s(), i, grid(i)), m = ring ?? [p.cue, 0]
    if (p.memory.some(x => abs(x[0] - m[0]) < .05)) return say('もう覚えています')
    if (p.memory.length >= 10) return say('MEMORY は10か所までです')
    p.memory = [...p.memory, m].sort((a, b) => a[0] - b[0])
    keep(i)
    say('MEMORY　覚えました（' + p.memory.length + '）')
  }
  function forget(i) {
    const p = look(i), n = p.memory.findIndex(m => abs(m[0] - p.cue) < .05)
    if (n < 0) return say('この場所に MEMORY はありません')
    p.memory = p.memory.filter((_, k) => k !== n); keep(i); say('DELETE　消しました')
  }
  // The keys for searching: the song races by under the needle as long as they are held.
  function seek(i, way) {
    let pos = place(s(), i, now(), grid(i)), last = performance.now(), begun = last
    // Turning the wheel meanwhile makes it still quicker.
    const p = P.decks[i], more = p.seeking = { fast: 1 }
    p.mark = null
    const step = () => { const t = performance.now(), dt = min(60, t - last), fast = runs(s(), i, now()) || t - begun > 700 ? 14 : 2; last = t; pos = max(0, min(songs[s().decks[i].song].long, pos + way * dt * fast * more.fast)); more.fast = 1 + (more.fast - 1) * .97; booth.act([grip(now(), i, round(pos * 10) / 10)]) }
    hand([grip(now(), i, pos)])
    const id = setInterval(step, 16)
    return { up() { clearInterval(id); p.seeking = null; hand([settle(s(), i, now(), grid(i), pos)]) } }
  }
  function track(i, way) {
    const p = look(i), t = now(), from = rows(i), n = from.indexOf(s().decks[i].song), early = has(i) && place(s(), i, t, grid(i)) < 1500
    if (way < 0 && has(i) && !early) { p.cue = 0; const run = runs(s(), i, t); say('曲の頭へ'); return hand([run ? jump(s(), i, barOf(s(), i), t, grid(i)) : stand(s(), i, t, 0)]) }
    load(i, from[(n + way + from.length) % from.length])
  }
  // The songs TRACK SEARCH goes through: the list the last one was taken from.
  const rows = i => P.decks[i].list?.length ? P.decks[i].list : songs.map((_, k) => k)
  function load(i, song, from) {
    const p = P.decks[i], go = runs(s(), i, now())
    if (lib.out) return say('USB 1 が外してあります。USB 1 STOP を押すと、また入ります')
    if (go && p.lock) return say('Load Lock　流れている曲は入れかえられません')
    if (from) p.list = from
    p.browse = p.page = null
    say('読み込んでいます　' + songs[song].label)
    lay(i, song, go)
  }
  function eject(i) {
    if (runs(s(), i, now()) && P.decks[i].lock) return say('Eject Lock　流れている曲は取り出せません')
    hand([deckEvent(now(), i, nothing())])
    say('曲を取り出しました')
  }

  /* ------- the lists on the screen */
  const list = i => { const b = P.decks[i].browse; return b && lib.open(b.path, b) }, press = f => { let held = false; const id = setTimeout(() => { held = true; f(true) }, 600); return { up() { clearTimeout(id); if (!held) f(false) } } }
  function go(i, path, more = {}) {
    const p = P.decks[i], b = p.browse = { path, sel: 0, top: 0, by: null, down: false, typing: false, edit: false, unbank: false, menu: null, jump: false, letters: false, ...more }
    p.page = null
    if (!['search', 'tag'].includes(path[0])) p.path = path
    const at = list(i).rows.findIndex(r => r.i !== undefined && r.i === s().decks[i].song)
    if (at >= 0) b.sel = at
    inView(i)
  }
  // The chosen line stays among those that are seen.
  function inView(i) { const p = P.decks[i], b = p.browse, n = seen(p), all = list(i).rows.length; b.sel = max(0, min(all - 1, b.sel)); b.top = max(0, min(all - n, max(b.sel - n + 1, min(b.sel, b.top)))); p.stale = true }
  function browse(i, on = !P.decks[i].browse) {
    const p = P.decks[i]
    if (!on) { p.browse = p.page = null; return }
    go(i, p.path)
    say('選曲つまみを回して選び、押すと入ります。画面をさわっても選べます')
  }
  const told = r => say(r.folder || !r.song ? r.name : r.song.label + '　BPM ' + r.song.tempo.toFixed(1) + '　' + keyName(r.song.key))
  function select(i, by) {
    const p = P.decks[i], b = p.browse
    if (!b || b.menu) return
    const { rows } = list(i)
    if (!rows.length) return
    b.sel = b.jump ? leap(rows, b.sel, by > 0 ? 1 : -1, seen(p), b.letters) : max(0, min(rows.length - 1, b.sel + by))
    inView(i)
    told(rows[b.sel])
  }
  // A press on the selector, or the second touch.
  function take(i) {
    const p = P.decks[i], b = p.browse, l = list(i), r = l.rows[b.sel]
    if (b.jump) { b.jump = false; return }
    if (!r) return
    if (l.folder) return go(i, r.path)
    load(i, r.i, l.rows.map(x => x.i))
  }
  function goBack(i) {
    const p = P.decks[i], b = p.browse
    p.stale = true
    if (p.page === 'name') { p.page = 'utility'; return }
    if (p.page) { p.page = null; return }
    if (!b) return
    if (b.menu) b.menu = null
    else if (b.jump) b.jump = false
    else if (b.edit) b.edit = false
    else if (b.unbank) b.unbank = false
    else if (b.path.length > 1 && b.path[0] !== 'search') { const [kind, one] = b.path; go(i, [kind]); p.browse.sel = max(0, list(i).rows.findIndex(r => r.path[1] === one)); inView(i) }
    else p.browse = null
  }
  // MENU in a list: what can be done there.
  function menuOf(i) {
    const { path: [kind, one] } = P.decks[i].browse, l = list(i), r = l.rows[P.decks[i].browse.sel], out = []
    if (kind === 'tag') out.push(['CREATE PLAYLIST', 'tolist'], ['REMOVE ALL TRACKS', 'cleartags'])
    if (kind === 'playlist' && l.folder) { if (r && lib.mineIs(r.name)) out.push(['DELETE', 'droplist']); if (lib.own.length) out.push(['ALL DELETE', 'droplists']) }
    if (kind === 'playlist' && lib.mineIs(one)) out.push(['EDIT', 'edit'])
    if (kind === 'history' && l.folder && r) out.push(['DELETE', 'drophistory'], ['ALL DELETE', 'drophistories'])
    if (!l.folder && r) out.push([lib.was(r.i) ? 'UNPLAYED にする' : 'PLAYED にする', 'played'], [lib.tags.includes(r.i) ? 'TAG LIST から外す' : 'TAG LIST に入れる', 'tag'])
    return out
  }
  const sure = { cleartags: 'REMOVE ALL TRACKS', droplists: 'ALL DELETE', drophistories: 'ALL DELETE' }
  function done(i, what) {
    const p = P.decks[i], b = p.browse, r = list(i).rows[b.sel]
    b.menu = null
    // What takes everything away asks once more.
    if (sure[what]) { b.menu = [[sure[what] + '　OK', what + '!'], ['CANCEL', 'none']]; return }
    if (what === 'tolist') { const name = lib.toList(); say(name ? 'プレイリスト「' + name + '」を作りました' : 'TAG LIST は空です') }
    if (what === 'cleartags!') lib.clearTags()
    if (what === 'droplist') { lib.dropList(r.name); say('プレイリスト「' + r.name + '」を消しました') }
    if (what === 'droplists!') { lib.dropList(); say('自分で作ったプレイリストを、全部消しました') }
    if (what === 'drophistory') lib.dropHistory(r.name)
    if (what === 'drophistories!') lib.dropHistory()
    if (what === 'edit') b.edit = !b.edit
    if (what === 'played') lib.was(r.i) ? lib.unplayed(r.i) : lib.played(r.i)
    if (what === 'tag') tag(i, r.i)
    inView(i)
  }
  function tag(i, song) { const on = lib.tag(song); say(on === null ? 'TAG LIST は100曲までです' : songs[song].label + (on ? '　TAG LIST に入れました' : '　TAG LIST から外しました')); if (P.decks[i].browse) inView(i) }
  function type(i, ch) {
    const p = P.decks[i], b = p.browse, naming = p.page === 'name', old = naming ? p.text : b.path[1] ?? '', most = naming ? 32 : 40
    p.stale = true
    if (ch === 'OK') {
      if (!naming) { b.typing = false; return inView(i) }
      lib.name = old.trim() || 'HISTORY'; lib.begin(); lib.save(); p.page = 'utility'
      return say('HISTORY の名前　' + lib.name)
    }
    const text = ch === '⌫' ? old.slice(0, -1) : (old + (ch === 'SPACE' ? ' ' : ch)).slice(0, most)
    if (naming) p.text = text; else { b.path = ['search', text]; b.sel = b.top = 0 }
  }
  // What a page of the screen has to know about its player.
  function state(i) {
    const t = now(), l = main(), g = grid(i), d = s().decks[i]
    return { n: i, song: d.song, runs: runs(s(), i, t), pos: d.song >= 0 && g ? place(s(), i, t, g) : 0, wave: booth.wave, on: s().decks.map(x => x.song), main: runs(s(), l, t) ? { key: keyAt(s(), l, t), tempo: bpmAt(s().clock, t) } : null, hear: P.hear, att: s().sw[ATT + i] }
  }
  function sheet(i) { const p = P.decks[i]; return p.page in pages ? pages[p.page](p, lib, state(i)) : p.browse ? browsePage(p, lib, state(i), list(i)) : null }
  // One place of a page was touched.
  function touched(i, start, [what, a, b2, c], area, x) {
    const p = P.decks[i], b = p.browse
    if (what === 'none') return
    if (what === 'back') return goBack(i)
    if (what === 'home') { p.browse = p.page = null; return }
    if (what === 'waves' || what === 'big' || what === 'about') { p[what] = !p[what]; if (b) inView(i); if (what === 'waves' && p.waves) say('PREVIEW　波形をさわると、ヘッドホンだけで聴けます（ミキサーの LINK CUE を入れて使います）'); return }
    if (what === 'cat') return go(i, [a])
    if (what === 'open') return go(i, a)
    if (what === 'edit') { b.edit = !b.edit; return }
    if (what === 'unbanking') { b.unbank = !b.unbank; return }
    if (what === 'unbank') { lib.put(a, null); return say('Playlist Bank ' + (a + 1) + '　外しました') }
    if (what === 'bank') { const r = list(i).rows[b.sel], name = b.path[1] ?? r?.name; if (!name) return; lib.put(a, name); return say('Playlist Bank ' + (a + 1) + '　「' + name + '」を入れました') }
    if (what === 'sort') { const down = b.by === a && !b.down, off = b.by === a && b.down, r = list(i).rows[b.sel]?.i; b.by = off ? null : a; b.down = down; b.letters = b.by === 'name'; b.sel = max(0, list(i).rows.findIndex(x => x.i === r)); return inView(i) }
    if (what === 'sub') { const all = Object.keys(subs); p.sub = all[(all.indexOf(p.sub) + 1) % all.length]; return }
    if (what === 'row') {
      // A finger that moves pulls the list along; one that stays takes the line.
      let far = 0, moved = false
      const box = boxOf(start.k, ...view())
      start.move = (dx, dy) => { far += dy / box[3] / 2 * screenSize[1]; while (abs(far) > area.h) { const by = far > 0 ? -1 : 1, n = seen(p), all = list(i).rows.length; far += by * area.h; moved = true; b.top = max(0, min(max(0, all - n), b.top + by)); b.sel = max(b.top, min(b.top + n - 1, b.sel)); p.stale = true } }
      start.up = () => { if (moved || p.browse !== b) return; const l = list(i), again = b.sel === a; b.sel = a; if (l.folder || again) { b.jump = false; return take(i) } inView(i); say('もう一度さわると入ります　' + l.rows[a].song.label) }
      return
    }
    if (what === 'hear') { const at = u => max(0, min(1, (u - b2) / c)) * songs[a].long; return listenTo(i, start, a, 1, at, x) }
    if (what === 'shift') { b.sel = lib.move(b.path[1], a, b2); return inView(i) }
    if (what === 'cut') { lib.cut(b.path[1], a); return inView(i) }
    if (what === 'menu') { b.menu = null; return }
    if (what === 'do') return done(i, a)
    if (what === 'type') return type(i, a)
    if (what === 'who') { p.who = a; return }
    if (what === 'star') { lib.star(a, b2); return }
    if (what === 'cond') { lib.filter[a] = +!lib.filter[a]; lib.save(); return }
    if (what === 'turn') return lib.turn(a, b2)
    if (what === 'filter') return filter()
    if (what === 'master') { const { main: m } = state(i); if (!m) return say('MASTER PLAYER　動いている曲がありません'); lib.filter.tempo = round(m.tempo * 10) / 10; lib.filter.tone = m.key; lib.filter.bpm = lib.filter.key = 1; lib.save(); return say('MASTER の BPM とキーを入れました') }
    if (what === 'plug') { lib.out = false; return say('USB 1 が入りました') }
    if (what === 'info') { p.page = 'info'; p.who = i; return }
    if (what === 'color') { lib.color = (lib.color + 1) % 8; lib.save(); return }
    if (what === 'next') return adopt(i, a, (p[a] + 1) % setting[a].values.length)
    if (what === 'load') return mySettings(i)
    if (what === 'save') { lib.mine = { ...Object.fromEntries(kept.map(k => [k, p[k]])), vinyl: +p.vinyl, range: p.range, quantize: +p.quantize, mt: +!!s().key[i][0], sync: +!!want(i) }; lib.save(); return say('My Settings　USB 1 に保存しました') }
    if (what === 'again') return load(i, a)
    if (what === 'group') { p.group = a; p.item = null; return }
    if (what === 'item') { p.item = a; if (a === 'name') { p.text = lib.name; p.page = 'name' } return }
    if (what === 'set') return adopt(i, a, b2)
  }
  function filter() { const f = lib.filter; if (!f.on && !f.bpm && !f.key && !f.star && !f.genre) return say('TRACK FILTER　長押しで開く画面で、先に条件へ印をつけます'); f.on = +!f.on; P.decks.forEach((p, i) => { if (p.browse) inView(i) }); say('TRACK FILTER　' + (f.on ? '入　条件に合う曲だけを出します' : '切')) }
  // A setting gets another value.
  function adopt(i, key, v) {
    const p = P.decks[i], { name, values } = setting[key]
    if (key === 'att') hand([flip(now(), ATT + i, v)], true)
    else if (key === 'copy') {
      const to = [0, 1, 2, 3].filter(j => j !== i && (!v || j === v - 1)), free = to.filter(j => !runs(s(), j, now()))
      for (const j of free) for (const k of kept) P.decks[j][k] = p[k]
      return say('Duplication　' + (free.length ? free.map(j => 'プレーヤー' + (j + 1)).join('と') + 'へ設定を写しました' : '写せるプレーヤーがありません') + (free.length < to.length ? '（動いているプレーヤーには写しません）' : ''))
    } else if (key === 'restore') { p.item = null; if (!v) return; Object.assign(p, factory()); return say('Restore Defaults　設定を最初に戻しました') }
    else { p[key] = v; if (key === 'qsize') p.quantize = true; if (key === 'autoload' && v && p.waiting) { p.hot = p.hot.map((h, k) => h ?? p.waiting[k]); p.waiting = null; p.calling = false } }
    say(name + '　' + values[v])
  }
  function mySettings(i) {
    const p = P.decks[i], m = lib.mine
    if (!m) return say('My Settings はまだ保存されていません')
    if (runs(s(), i, now())) return say('My Settings　曲が動いている間は読み込めません')
    Object.assign(p, sound(m))
    if (ranges[m.range]) p.range = m.range
    p.vinyl = m.vinyl !== 0; p.quantize = m.quantize !== 0
    if (+!!s().key[i][0] !== m.mt) hand([keyEvent(now(), i, m.mt === 1, s().key[i][1])], true)
    if (want(i) !== (m.sync !== 0) && !s().decks[i].m) locked(i)
    say('My Settings　USB 1 から読み込みました')
  }

  /* ------- Touch Cue and Touch Preview: only in the headphones, with LINK CUE */
  // at: from a place of the screen to ms of the song.
  function listenTo(i, start, song, rate, at, x) {
    const p = P.decks[i], box = boxOf(start.k, ...view())
    if (!P.lit.has('linkA') && !P.lit.has('linkB')) return say('ミキサーの LINK CUE を入れると、さわった所をヘッドホンだけで聴けます')
    const here = song === s().decks[i].song && !p.browse
    let last = 0, next = null
    const put = ms => { last = performance.now(); next = null; if (here) p.touch = ms; else P.hear = { song, ms }; booth.touch({ song, ms, rate }) }
    put(at(x))
    say((here ? 'Touch Cue　' : 'Touch Preview　') + songs[song].label + '　ヘッドホンだけ')
    start.move = (dx, dy, ev) => { next = at(((ev.clientX - box[0]) / box[2] / 2 + .5) * screenSize[0]); if (performance.now() - last > 70) put(next) }
    start.up = () => { p.touch = P.hear = null; booth.touch(null) }
  }
  /* ------- the beatgrid, and how much of the wave is seen */
  function gridBy(i, what) {
    const p = P.decks[i], t = now(), g = grid(i), d = s().decks[i], o = s().grid[i], id = songs[d.song].id
    if (what === 'close') { p.page = null; return }
    let by = 0
    if (what === 'snap') by = p.cue - barOf(s(), i)
    if (what === 'reset') { by = -o; p.mult = 1 }
    if (what === 'half-' || what === 'half+') by = what === 'half+' ? .5 : -.5
    if (what === 'ms-' || what === 'ms+') { const b = Math.floor(hereBeat(s(), i, t, g)); by = (what === 'ms+' ? 1 : -1) / (msOf(g, b + 1) - msOf(g, b)) }
    if (what === 'less' || what === 'more') p.mult = max(.5, min(2, p.mult * (what === 'more' ? 2 : .5)))
    if (what === 'shift') {
      const l = main()
      if (l === i || !runs(s(), l, t) || !grid(l)) return say('SHIFT GRID　MASTER のほかのプレーヤーで、手で拍を合わせてから使います')
      const at = j => hereBeat(s(), j, t, grid(j)) - s().grid[j]
      by = ((at(i) - at(l)) % 1 + 1.5) % 1 - .5
      if (abs(by) < .002) return say('SHIFT GRID　もう MASTER とそろっています')
    }
    if (by) hand(moveGrid(s(), i, t, by))
    const now2 = [s().grid[i], p.mult]
    if (now2[0] || now2[1] !== 1) lib.grids[id] = now2; else delete lib.grids[id]
    lib.save()
    say('GRID ADJUST　' + { snap: '頭出し点が、小節の1拍目になりました', reset: '元に戻しました', shift: 'MASTER に合わせた今の位置へ、拍の線を移しました', less: 'BPM を半分に数えます', more: 'BPM を倍に数えます' }[what] || 'GRID ADJUST')
    if (what.length < 6 && /half|ms/.test(what)) say('GRID ADJUST　拍の線を' + (what.endsWith('+') ? '後ろ' : '前') + 'へ ' + (what.startsWith('half') ? '1/2拍' : '1ミリ秒'))
  }
  function zoom(i, by) { const p = P.decks[i], n = zooms.indexOf(p.zoom) + by; if (!zooms[n]) return; p.zoom = zooms[n]; p.stale = true; say('波形　' + (by > 0 ? '大きく' : '小さく')) }

  /* ------- tempo */
  const speed = i => s().decks[i].song < 0 ? 1 : abs(rateNow(s(), i, now()))
  function goTempo(i, r) {
    if (empty(i)) return
    const d = s().decks[i], l = main()
    // In step with another one the fader does nothing: the MASTER has the tempo.
    if (d.m === 1 && l !== i) return say('BEAT SYNC 中です。テンポは MASTER（プレーヤー' + (l + 1) + '）が決めます')
    hand([d.m === 1 ? tempo(s(), i, now(), songs[d.song].tempo * r, grid(i)) : rate(s(), i, now(), r, grid(i))])
    say('TEMPO　' + (r >= 1 ? '＋' : '−') + (abs(r - 1) * 100).toFixed(2) + '%　' + (songs[d.song].tempo * r).toFixed(1) + ' BPM')
  }
  // The rim of the wheel, or all of it in CDJ mode: faster or slower as long as it is turned.
  function bend(i, by) {
    const p = P.decks[i], g = grid(i)
    if (!g || !runs(s(), i, now())) return
    // The MASTER takes along all that are in step with it.
    if (s().decks[i].m === 1 && main() === i) {
      p.beat ??= bpmAt(s().clock, now())
      if (performance.now() - (p.bent ?? 0) < 30) return
      p.bent = performance.now(); p.bend = max(-.16, min(.16, by))
      return hand([tempo(s(), i, now(), p.beat * (1 + p.bend), g)])
    }
    if (s().decks[i].m === 1) { hand(sync(s(), i, now(), g, false)); say('円盤の外側　拍の合わせが外れました') }
    p.base ??= abs(s().decks[i].r)
    // Backwards the wheel works the other way round.
    const v = max(-.16, min(.16, s().decks[i].r < 0 ? -by : by))
    if (performance.now() - (p.bent ?? 0) < 30) return
    p.bent = performance.now()
    p.bend = v
    booth.act([rate(s(), i, now(), p.base * (1 + v), g)])
  }
  function calm(i) { const p = P.decks[i]; if (p.beat) { if (s().decks[i].m === 1) hand([tempo(s(), i, now(), p.beat, grid(i))]); p.beat = 0; p.bend = 0 } if (p.base === undefined) return; if (s().decks[i].m === 2 && grid(i)) hand([rate(s(), i, now(), p.base, grid(i))]); p.base = undefined; p.bend = 0 }
  // JOG FEEL: a light wheel stops with the finger, a heavy one turns on for a while.
  function coast(i, v) {
    const p = P.decks[i], feel = own().get(i + 'jogfeel') ?? .5, long = 40 + 900 * feel * feel
    clearInterval(p.coast)
    if (abs(v) < .02) return calm(i)
    let last = performance.now()
    p.coast = setInterval(() => {
      const t = performance.now(), dt = t - last
      last = t
      v = max(-.6, min(.6, v)) * Math.exp(-dt / long)
      if (!unit() || abs(v) < .01) { clearInterval(p.coast); if (unit()) calm(i); return }
      unit().spin(i, 0, v * dt / 60)
      bend(i, v)
    }, 33)
  }

  /* ------- in step with the others */
  // A short press: BEAT SYNC. Held: INST. DOUBLES, the song of the MASTER from exactly where it is.
  function syncKey(i) {
    let held = false
    const id = setTimeout(() => { held = true; twin(i) }, 600)
    return { up() { clearTimeout(id); if (!held) inStep(i) } }
  }
  function inStep(i) {
    if (empty(i)) return
    const p = P.decks[i]
    if (s().decks[i].r < 0) { p.synced = !p.synced; return say('BEAT SYNC　' + (p.synced ? '入　前に進み始めると合います' : '切')) }
    if (locked(i) === false) return say('MASTER です。ほかの曲が、この曲に合わせています')
    const d = s().decks[i]
    say('BEAT SYNC　' + ((d.m ? d.m === 1 : want(i)) ? '入' : '切'))
  }
  function twin(i) {
    const l = main(), t = now()
    if (l === i) return say('INST. DOUBLES　このプレーヤーが MASTER です。ほかのプレーヤーで長押しします')
    if (!has(l) || !grid(l)) return say('INST. DOUBLES　MASTER に曲がありません')
    if (runs(s(), i, t) && P.decks[i].lock) return say('Load Lock　流れている曲は入れかえられません')
    P.decks[i].browse = P.decks[i].page = null
    // Also in the key the other one is in.
    hand([doubles(s(), i, t, grid(l)), keyEvent(t, i, ...s().key[l]), ['g', round(t), i, s().grid[l]]])
    say('INST. DOUBLES　プレーヤー' + (l + 1) + 'と同じ曲を、同じ位置から')
  }
  // MASTER: on another player it takes over, on the MASTER itself it hands on to one that runs.
  function masterKey(i) {
    if (empty(i)) return
    const t = now()
    if (!runs(s(), i, t)) return say('MASTER　曲が動いている時に使えます')
    if (main() !== i) { hand(takeLead(s(), i, t, grid(i))); return say('MASTER　プレーヤー' + (i + 1) + 'になりました') }
    const next = [0, 1, 2, 3].filter(j => j !== i && runs(s(), j, t) && grid(j)).sort((a, b) => loud(s(), b, t) - loud(s(), a, t))[0]
    if (next === undefined) return say('MASTER　渡せるプレーヤーがありません。ほかの曲を動かします')
    hand(takeLead(s(), next, t, grid(next)))
    say('MASTER　プレーヤー' + (next + 1) + 'へ渡しました')
  }

  /* ------- keys */
  const semitones = n => (n > 0 ? '＋' : n < 0 ? '−' : '±') + abs(n)
  function keyKey(i, n) {
    const p = P.decks[i], [mt, shift] = s().key[i], word = n === 'keysync' ? 'KEY SYNC　' : 'MASTER TEMPO　', t = now()
    // Either of them takes a song that was moved back to its own key.
    if (shift || n === 'keysync' && p.keysync) { p.keysync = false; hand([keyEvent(t, i, mt)]); return say(word + '元のキーに戻しました') }
    if (n === 'mastertempo') { p.keysync = false; hand([keyEvent(t, i, !mt)]); return say(word + (mt ? '切　速さを変えると、音の高さも変わります' : '入　速さを変えても、音の高さはそのまま')) }
    if (empty(i)) return
    const e = followKey(s(), i, t), from = songs[s().decks[i].song].key
    if (!e) return say(word + (main() === i ? 'このプレーヤーが MASTER です。ほかのプレーヤーで押します' : 'MASTER に曲がありません'))
    p.keysync = true
    hand([e])
    say(word + '入　' + keyName(from) + (e[4] ? ' → ' + keyName(keyAt(s(), i, t)) + '（' + semitones(e[4]) + '）' : ' は、そのままで合います'))
  }
  function shiftKey(i, by) {
    const t = now(), to = by ? max(-12, min(12, s().key[i][1] + by)) : 0
    hand([keyEvent(t, i, 1, to)])
    P.decks[i].keysync = false
    say('KEY SHIFT　' + keyName(keyAt(s(), i, t)) + '（' + semitones(to) + '）')
  }

  /* ------- one key of a player */
  function deckKey(i, n) {
    const p = look(i), turnOn = (what, word) => { p[what] = !p[what]; say(word + '　' + (p[what] ? '入' : '切')) }
    if (n === 'call') {
      p.call = true; p.usedCall = false
      say(p.waiting ? 'CALL/DELETE　点滅している HOT CUE を押すと呼び出せます' : 'CALL/DELETE　押しながら HOT CUE で消す、BEAT JUMP で拍の数を変える')
      return { up() { p.call = false; if (p.waiting?.some(Boolean) && !p.usedCall) p.calling = !p.calling } }
    }
    if (n === 'browse') return browse(i)
    if (n === 'playlist') return p.browse?.path[0] === 'playlist' ? browse(i, false) : go(i, ['playlist'])
    if (n === 'taglist') return p.browse?.path[0] === 'tag' ? browse(i, false) : go(i, ['tag'])
    if (n === 'search') return go(i, ['search', p.browse?.path[0] === 'search' ? p.browse.path[1] : ''], { typing: true })
    if (n === 'source') { p.browse = null; p.page = p.page === 'source' ? null : 'source'; return }
    if (n === 'back') return goBack(i)
    if (n === 'shortcut') { p.page = p.page === 'short' ? null : 'short'; p.browse = null; return say('SHORTCUT　画面をさわって決めます') }
    // A short press: what can be done here. Held: UTILITY.
    if (n === 'menu') return press(long => {
      p.stale = true
      if (long) { p.browse = null; p.page = 'utility'; p.item = null; return say('UTILITY　画面をさわって決めます') }
      if (p.page) { p.page = null; return }
      if (!p.browse) { p.page = 'recent'; p.sel = 0; return say('LOAD PREVIOUS TRACK　前に入っていた曲。長押しすると UTILITY') }
      const items = p.browse.menu ? [] : menuOf(i)
      p.browse.menu = items.length ? items : null
      if (!items.length) say('MENU　ここで使える項目はありません')
    })
    if (n === 'tagtrack') {
      const inTags = p.browse?.path[0] === 'tag', song = p.browse ? list(i).rows[p.browse.sel]?.i : p.page === 'info' ? s().decks[p.who ?? i].song : s().decks[i].song
      if (song === undefined || song < 0) return say('TAG TRACK/REMOVE　曲を選んでから押します')
      return inTags ? press(long => long ? tag(i, song) : say('TAG LIST から外すには、長押しします')) : tag(i, song)
    }
    if (n === 'filter') return press(long => { p.stale = true; if (long) { p.browse = null; p.page = 'filter' } else filter() })
    if (n === 'usb1') return lib.out ? (lib.out = false, say('USB 1 が入りました')) : press(long => { p.stale = true; if (!long) return say('USB 1 STOP　長押しすると、安全に取り外します'); lib.out = true; say('USB 1 を外しました。流れている曲は、そのまま続きます') })
    if (n === 'usb2') return say('USB 2　何も入っていません')
    if (n === 'quantize') return turnOn('quantize', 'QUANTIZE　' + beats(quantizeSizes[p.qsize]))
    if (n === 'slip') { turnOn('slip', 'SLIP'); if (!p.slip && p.mark?.why === 'pause') p.mark = null; return }
    if (n === 'jogmode') { p.vinyl = !p.vinyl; return say('JOG MODE　' + (p.vinyl ? 'VINYL　上を押さえると止まり、回すとこすれます' : 'CDJ　回すと速さだけが変わります')) }
    if (n === 'range') { p.range = (p.range + 1) % 4; return say('TEMPO の幅　' + ranges[p.range][2]) }
    if (n === 'mastertempo' || n === 'keysync') return keyKey(i, n)
    if (n === 'jumpback' || n === 'jumpon') return beatJump(i, n === 'jumpon' ? 1 : -1)
    if (n === 'tracksearch0' || n === 'tracksearch1') { return track(i, n === 'tracksearch1' ? 1 : -1) }
    if ((n === 'cue' || n === 'play') && !has(i)) return browse(i, true)
    if (n === 'sync') return syncKey(i)
    if (n === 'master') return masterKey(i)
    if (empty(i)) return
    if (n === 'play') return play(i)
    if (n === 'cue') return cue(i)
    if (/^cue[A-H]$/.test(n)) return hotCue(i, 'ABCDEFGH'.indexOf(n.at(-1)))
    if (n === 'in') return loopIn(i)
    if (n === 'out') return loopOut(i)
    if (n === 'reloop') return reloop(i)
    if (n === 'beat4' || n === 'beat8') return beatLoop(i, +n.at(-1))
    if (n === 'search0' || n === 'search1') return seek(i, n === 'search1' ? 1 : -1)
    if (n === 'callback' || n === 'callon') return recall(i, n === 'callon' ? 1 : -1)
    if (n === 'memory') return remember(i)
    if (n === 'delete') return forget(i)
    if (n === 'reset') return goTempo(i, 1)
  }
  /* ------- the tempo of BEAT FX */
  // TAP: three times or more, and their mean is the tempo; one beat is then the time of the effect. With TAP
  // held, BEAT and TIME change that tempo.
  const taps = []
  let tapHeld = false, byHand = 0
  function setBpm(v, word = 'TAP') { byHand = max(40, min(300, round(v * 10) / 10)); fxSet({ bpm: byHand }); say('BEAT FX　' + word + '　' + byHand.toFixed(1) + ' BPM') }
  function tap() {
    const t = performance.now(), { steps, percent, first } = effects[fx().kind]
    if (t - (taps.at(-1) ?? -1e5) > 1600) taps.length = 0
    taps.push(t)
    if (taps.length > 9) taps.shift()
    if (taps.length > 2) { setBpm(60000 / ((t - taps[0]) / (taps.length - 1))); fxSet({ ms: 0, ...(percent ? {} : { v: steps.includes(1) ? 1 : first }) }) } else say('TAP　曲に合わせて、3回以上たたきます')
    tapHeld = true
    return { up() { tapHeld = false } }
  }

  /* ------- one key of the mixer */
  function mixKey(n) {
    const f = fx(), c = /^cue([AB])([1-5])$/.exec(n), { menu } = P
    if (menu) {
      if (n === 'tap') return menu.enter()
      if (n === 'autotap') { if (!menu.back()) P.menu = null; return }
      if (n === 'beatless' || n === 'beatmore') return menu.turn(n === 'beatmore' ? 1 : -1)
      if (n === 'fxquantize') { P.menu = null; return say('UTILITY を閉じました') }
    }
    if (c) { listen(c[2] - 1); return }
    if (n === 'fxon') return fxOn()
    if (n === 'tap') return tap()
    if (n === 'autotap') { if (!f.bpm) return setBpm(byHand || bpm()); fxSet({ bpm: 0 }); return say('BEAT FX　AUTO　曲のテンポで動きます') }
    if (n === 'fxquantize') return press(long => {
      if (long) { P.menu = new Menu(mixerMenu(desk)); return say('ミキサーの UTILITY　TIME か BEAT ◀ ▶ で選び、TAP で決める。AUTO/TAP で戻る、QUANTIZE で閉じる') }
      fxSet({ q: +!f.q }); say('BEAT FX の QUANTIZE　' + (f.q ? '切　押した瞬間から始まります' : '入　曲の拍にそろいます') + '。長押しで UTILITY')
    })
    if (n === 'beatless' || n === 'beatmore') return tapHeld ? setBpm((f.bpm || bpm()) + (n === 'beatmore' ? .1 : -.1)) : stepFx(n === 'beatmore' ? 1 : -1)
    if (n === 'fxlow' || n === 'fxmid' || n === 'fxhigh') return fxSet({ bands: f.bands ^ 1 << ['fxlow', 'fxmid', 'fxhigh'].indexOf(n) })
    if (n in targets) { fxSet({ to: targets[n] }); return say(nameOf({ deck: 'mix', name: n }) + ({ toA: '　クロスフェーダーの A 側', toB: '　クロスフェーダーの B 側', toMic: '　マイクはつながっていないので、何も変わりません' }[n] ?? '')) }
    const color = colors.findIndex(c => c && c.toLowerCase().replace(' ', '') === n)
    if (color > 0) { const on = s().sw[COLOR] === color ? 0 : color; hand([flip(now(), COLOR, on)], true); return say('SOUND COLOR FX　' + colors[color] + '　' + (on ? '入　COLOR のつまみで効きます' : '切')) }
    if (n === 'splitA' || n === 'splitB') { const on = !P.phones.split; phones({ split: on }); return say('MONO SPLIT　' + (on ? '入　左の耳で CUE、右の耳で会場' : '切　両方の耳で、MIX の割合')) }
    if (lit.includes(n)) {
      const on = !P.lit.has(n), only = /^mic|mega|talk|phantom|blue|midi|insert/.test(n)
      if (micFx.includes(n)) micFx.forEach(x => P.lit.delete(x))
      on ? P.lit.add(n) : P.lit.delete(n)
      return say(nameOf({ deck: 'mix', name: n }) + '　' + (on ? '入' : '切') + (only ? '　（つなぐ物が無いので、灯りだけ）' : on ? '　プレーヤーの全体の波形や、PREVIEW の波形をさわると、ヘッドホンだけで聴けます' : ''))
    }
    say(nameOf({ deck: 'mix', name: n }) + bare)
  }
  function phones(more) { Object.assign(P.phones, more); for (const n of ['splitA', 'splitB']) P.phones.split ? P.lit.add(n) : P.lit.delete(n); booth.phones(P.phones) }
  // UTILITY of the mixer: what its lines read and set.
  const shared = { limiter: LIMITER, masteratt: MASTERATT, mono: MONO }, owned = ['balance', 'limiter', 'masteratt', 'mono', 'boothatt', 'boothmono'], mine = ['split', 'fxq', 'display', 'indicator']
  const desk = {
    get: k => k === 'balance' ? round((level(s(), at.balance, now()) - .5) * 256) : k in shared ? s().sw[shared[k]] : k === 'split' ? +P.phones.split : k === 'fxq' ? fx().q : P.set[k],
    set(k, v) {
      if (owned.includes(k) && P.set.locked) return say('LOCK 中です。MIXER SETTINGS の LOCK を UNLOCKED にすると変えられます')
      if (k === 'balance') turnTo(at.balance, max(0, min(1, .5 + v / 256)))
      else if (k in shared) hand([flip(now(), shared[k], v)], true)
      else if (k === 'split') phones({ split: !!v })
      else if (k === 'fxq') fxSet({ q: v })
      else P.set[k] = v
      if (k.startsWith('booth')) feet()
    },
    run(what) {
      const pack = l => Object.fromEntries(l.map(k => [k, desk.get(k)])), unpack = (l, had) => l.forEach(k => { if (Number.isInteger(had?.[k])) desk.set(k, had[k]) })
      if (what === 'ownersave') { lib.owner = pack(owned); say('OWNER SETTING　保存しました') }
      if (what === 'ownerload') { if (!lib.owner) return say('OWNER SETTING はまだ保存されていません'); unpack(owned, lib.owner); say('OWNER SETTING　読み込みました') }
      if (what === 'save') { lib.mixer = pack(mine); say('MY SETTINGS　USB に保存しました') }
      if (what === 'load') { if (!lib.mixer) return say('MY SETTINGS はまだ保存されていません'); unpack(mine, lib.mixer); say('MY SETTINGS　読み込みました') }
      if (what === 'fxstore') { const { kind, v, to, bands, depth } = fx(); lib.fx = { kind, v, to, bands, depth }; say('BEAT FX の設定を保存しました') }
      if (what === 'fxload') { if (!effects[lib.fx.kind]) return say('BEAT FX の設定はまだ保存されていません'); fxSet({ ...lib.fx, ms: 0, pad: -1 }); say('BEAT FX の設定を読み込みました') }
      lib.save()
    },
  }
  // The speakers at the feet of the DJ.
  function feet() { const at = (n, rest) => own()?.get(n) ?? rest; booth.monitor({ level: boothGain(at('booth', .6)) * attGain(P.set.boothatt), low: boothDb(at('boothlow', .5)), high: boothDb(at('boothhi', .5)), mono: !!P.set.boothmono }) }

  /* ------- knobs and faders */
  const fxPlaces = effects.map((_, k) => [k, k / (effects.length - 1)])
  function read(k) {
    const { name: n, deck } = k
    if (deck !== 'mix') return n === 'tempo' ? faderOf(speed(deck), P.decks[deck].range) : own().get(deck + n) ?? k.rest
    if (n in engine) return level(s(), engine[n], now())
    if (n.startsWith('input')) return own().get(n) ?? inputs[s().sw[7 + +n.at(-1)]][1]
    if (n === 'depth') return depth.get()
    if (n === 'fxkind') return own().get(n) ?? fxPlaces[fx().kind][1]
    if (n === 'time') return own().get(n) ?? timeAt(fx(), bpm())
    return own().get(n) ?? k.rest ?? (k.kind === 'fader' ? 0 : .5)
  }
  function write(k, v, done) {
    const { name: n, deck } = k
    v = max(0, min(1, v))
    if (deck !== 'mix') {
      if (n !== 'tempo') { own().set(deck + n, v); return say(nameOf(k) + '　' + reading(n, v)) }
      if (abs(v - .5) < .012) v = .5
      return goTempo(deck, rateOf(v, P.decks[deck].range))
    }
    if (n in engine) {
      if (/^(high|mid|low)|cross/.test(n) && abs(v - .5) < .03 || n.startsWith('trim') && abs(v - .6) < .02 || n === 'master' && abs(v - .72) < .02 || n === 'parameter' && abs(v - .5) < .03 || n.startsWith('color') && (own().get('centerlock') ?? 2) > 0 && abs(v - .5) < .05) v = rest[engine[n]]
      turnTo(engine[n], v)
      return say(nameOf(k) + '　' + reading(n, v, s().sw) + (/^color|^param/.test(n) ? s().sw[COLOR] ? '　' + colors[s().sw[COLOR]] : '（SOUND COLOR FX が切れています）' : ''))
    }
    if (n === 'depth') { depth.set(v); return say(nameOf(k) + '　' + round(v * 100) + '%') }
    if (n === 'fxkind') {
      own().set(n, done ? nearest(fxPlaces, v)[1] : v)
      const [kind] = nearest(fxPlaces, v)
      if (kind !== fx().kind) fxSet({ kind, v: effects[kind].first, ms: 0, pad: -1 })
      if (done) own().delete(n)
      return say('BEAT FX　' + effects[kind].name + '　' + effects[kind].says)
    }
    if (n === 'time' && P.menu) { const by = round((v - (P.dialed ?? v)) * 14); P.dialed ??= v; if (by) { P.dialed += by / 14; P.menu.turn(by) } if (done) { P.dialed = undefined; own().delete(n) } else own().set(n, v); return }
    if (n === 'time') {
      const at = performance.now(), ready = done || at - (P.timed ?? 0) > 60
      done ? own().delete(n) : own().set(n, v)
      if (!ready) return
      P.timed = at
      if (tapHeld) return setBpm(60 * 4 ** v)
      const set = timed(fx(), v)
      fxSet(set)
      return say('TIME　' + (set.ms ? round(lasts({ ...fx(), ...set }, bpm())) + ' ms　（BEAT ◀ ▶ で拍に戻ります）' : amount(fx().kind, set.v)))
    }
    if (n.startsWith('input')) { const which = 7 + +n.at(-1), to = inputs.indexOf(nearest(inputs, v)); done ? own().delete(n) : own().set(n, v); if (s().sw[which] !== to) hand([flip(now(), which, to)]); return say(nameOf(k) + '　' + reading(n, v)) }
    if (/^(high|mid|low|color)|^booth(hi|low)|^mich|^miclow/.test(n) && abs(v - .5) < .03) v = .5
    own().set(n, v)
    if (n === 'mixA' || n === 'levelA' || n === 'mixB' || n === 'levelB') {
      const what = n.startsWith('mix') ? 'mix' : 'level'
      own().set(what + 'A', v); own().set(what + 'B', v)
      phones({ [what]: v })
      return say(nameOf(k) + '　' + (what === 'mix' ? 'CUE ' + round((1 - v) * 100) + '・MASTER ' + round(v * 100) + (P.phones.split ? '（MONO SPLIT を切ると効きます）' : '') : round(v * 100) + '%'))
    }
    if (n.startsWith('booth')) { feet(); return say(nameOf(k) + '　' + reading(n, v) + '　（自分の足もとの音だけ）') }
    say(nameOf(k) + '　' + reading(n, v) + bare)
  }
  const usual = k => /^vol/.test(k.name) ? .85 : k.name in engine ? rest[engine[k.name]] : k.name === 'depth' ? .6 : k.name === 'tempo' ? .5 : k.rest ?? 0

  /* ------- a finger comes, moves and goes */
  let tapped = { k: null, t: 0 }
  function down(k, e) {
    const start = { k, x: e.clientX, y: e.clientY, last: [e.clientX, e.clientY], at: performance.now() }, twice = tapped.k === k && start.at - tapped.t < 320
    tapped = { k, t: start.at }
    active.set(e.pointerId, start)
    unit().hold((k.deck === 'mix' ? '' : k.deck) + k.name, true)
    const box = boxOf(k, ...view()), i = k.deck
    if (i !== 'mix') { const p = P.decks[i]; p.used = start.at; p.stale = true; if (p.page === 'saver') { p.page = null; if (k.kind === 'screen') return } }
    if (k.kind === 'key') Object.assign(start, (i === 'mix' ? mixKey(k.name) : deckKey(i, k.name)) ?? {})
    else if (k.kind === 'knob' || k.kind === 'fader') {
      if (twice && k.name === 'time') { own().delete('time'); fxSet({ ms: 0, v: effects[fx().kind].first }); say('TIME　' + amount(fx().kind, fx().v) + (effects[fx().kind].percent ? '' : '拍')); tapped.k = null; start.move = () => {}; return }
      if (twice && k.name !== 'fxkind') { write(k, usual(k), true); tapped.k = null; start.move = () => {}; return }
      let v = read(k)
      const long = k.kind === 'fader' ? 2 * (k.upright ? box[3] : box[2]) * k.share : 150
      if (!P.menu || k.name !== 'time') say(nameOf(k) + '　' + (k.name === 'tempo' ? ranges[P.decks[i].range]?.[2] : k.name === 'time' ? effects[fx().kind].percent ? amount(fx().kind, fx().v) : round(lasts(fx(), bpm())) + ' ms' : k.name === 'fxkind' ? effects[fx().kind].name : reading(k.name, v, s().sw)))
      start.move = (dx, dy) => { v = max(-.05, min(1.05, v + (k.kind === 'knob' ? dx - dy : k.upright ? -dy : dx) / long)); write(k, v) }
      start.up = () => { if (hypot(start.last[0] - start.x, start.last[1] - start.y) > 2) write(k, v, true) }
    } else if (k.kind === 'switch') {
      const which = switches.indexOf(k.name), old = which >= 0 ? s().sw[which] : own().get(k.name) ?? (k.name === 'centerlock' ? 2 : k.on)
      const go = v => {
        which >= 0 ? hand([flip(now(), which, v)], !k.name.startsWith('assign')) : own().set(k.name, v)
        say(nameOf(k) + '　' + places[k.name.replace(/\d/, '')][v] + (which >= 0 || k.name === 'centerlock' ? '' : bare))
      }
      go(k.two ? 2 - old : (old + 1) % 3)
    } else if (k.kind === 'lever') {
      const y = (e.clientY - box[1]) / box[3], go = y < -.33 ? 0 : y > .33 ? 2 : 1
      say('向きのレバー　' + ['SLIP REV　押している間だけ逆再生', 'FWD　前へ', 'REV　逆再生'][go])
      lever(i, go)
      if (!go) start.up = () => lever(i, 1)
    } else if (k.kind === 'pad') {
      const { menu } = P, go = x => { const u = max(0, min(1, (x - box[0]) / box[2] / 2 + .5)); menu ? menu.go(u) : padTouch(u) }
      go(e.clientX)
      start.move = (dx, dy, ev) => go(ev.clientX)
      start.up = menu ? null : padLift
    } else if (k.kind === 'dial') dial(i, start)
    else if (k.kind === 'screen') screen(i, start, box)
    else if (k.kind === 'jog') jog(i, start, box, e)
  }
  // One click of the selector: through a list, or how large the wave is drawn; in GRID ADJUST the grid.
  function click(i, by) { const p = P.decks[i]; if (p.page === 'recent') { p.sel = max(0, min(p.recent.length - 1, p.sel + by)); p.stale = true } else if (p.browse) select(i, by); else if (p.page === 'grid' && grid(i)) gridBy(i, by > 0 ? 'ms+' : 'ms-'); else zoom(i, by) }
  function dial(i, start) {
    const p = look(i)
    let sum = 0, far = 0, held = false
    // Held down: Alphabet Jump or Page Jump in a list, GRID ADJUST on the wave.
    const id = setTimeout(() => {
      if (far > 8) return
      held = p.stale = true
      if (p.browse) { p.browse.jump = !p.browse.jump; return say(p.browse.jump ? p.browse.letters ? 'Alphabet Jump　回すと、次の頭文字へ' : 'Page Jump　回すと、1画面ずつ動きます' : '1曲ずつに戻しました') }
      if (!has(i) || !grid(i)) return
      p.page = p.page === 'grid' ? null : 'grid'
      say(p.page ? 'GRID ADJUST　選曲つまみで1ミリ秒ずつ。長押しで閉じます' : '波形')
    }, 600)
    start.move = (dx, dy) => { sum += dx - dy; far += abs(dx) + abs(dy); unit().spin(i, (dx - dy) / 40); while (abs(sum) > 20) { const by = sum > 0 ? 1 : -1; sum -= by * 20; click(i, by) } }
    start.up = () => { clearTimeout(id); if (held || far > 8) return; if (p.page === 'recent') { if (p.recent[p.sel] !== undefined) load(i, p.recent[p.sel]); return } p.browse ? take(i) : browse(i, true) }
  }
  // The screen: a page or a list, or the song that lies on the player.
  function screen(i, start, box) {
    const p = look(i), u = (start.x - box[0]) / box[2] / 2 + .5, v = (start.y - box[1]) / box[3] / 2 + .5, x = u * screenSize[0], y = v * screenSize[1], leaf = sheet(i)
    if (leaf) { const a = leaf.at(x, y); if (a) touched(i, start, a.act, a, x); return }
    const hit = has(i) ? chips(p).find(c => x > c.x - 3 && x < c.x + c.w + 3 && y > c.y - 4 && y < c.y + c.h + 4) : null
    if (hit) return chosen(i, start, ...hit.act)
    if (!has(i)) return browse(i, true)
    if (x < 50 && y < 50) return eject(i)
    if (y > 232 && y < 280 && x > 70 && x < 206) return adopt(i, 'time', 1 - p.time)
    // The large picture: the wave, or the bars beside those of the MASTER.
    if (y > 52 && y < 200 && !p.page) { p.phase = 1 - p.phase; return say(p.phase ? 'PHASE METER　MASTER との小節と拍のずれ' : '波形') }
    if (v < .85 || empty(i)) return
    // While it runs: Touch Cue, for the headphones alone. Under a hand, or standing, the song itself goes there.
    const ms = u => max(0, min(1, (u - 20) / 472)) * songs[s().decks[i].song].long, stopped = [...active.values()].some(a => a.k.deck === i && a.k.kind === 'jog' && a.seek)
    if (runs(s(), i, now()) && !stopped) return listenTo(i, start, s().decks[i].song, speed(i), ms, x)
    const go = u => { const held = [...active.values()].find(a => a.k.deck === i && a.k.kind === 'jog' && a.seek); if (!held && runs(s(), i, now())) return; const ms = max(0, min(1, (u - 20 / 512) / (472 / 512))) * songs[s().decks[i].song].long; held ? held.seek(ms) : hand([stand(s(), i, now(), ms)]) }
    go(u)
    start.move = (dx, dy, ev) => go((ev.clientX - box[0]) / box[2] / 2 + .5)
  }
  // One of the small fields on the screen.
  function chosen(i, start, what, v) {
    const p = P.decks[i]
    if (what === 'page') { p.page = v; if (v === 'info') p.who = i; return }
    if (what === 'gate') { p.gate = v; return say('GATE CUE　' + (v ? '入　止めている時の HOT CUE は、押している間だけ鳴ります' : '切')) }
    if (empty(i)) return
    if (what === 'jump') return hopBy(i, v)
    if (what === 'shift') return shiftKey(i, v)
    if (what === 'grid') return gridBy(i, v)
    loopOf(i, v)
    if (p.slip) start.up = () => { if (ringOf(s(), i, grid(i))) leave(i) }
  }
  function jog(i, start, box, e) {
    if (empty(i)) return
    clearInterval(P.decks[i].coast)
    const p = look(i), angle = ev => atan2((ev.clientY - box[1]) / box[3], (ev.clientX - box[0]) / box[2]), top = hypot((e.clientX - box[0]) / box[2], (e.clientY - box[1]) / box[3]) < start.k.inner, on = () => runs(s(), i, now())
    let last = angle(e), when = performance.now()
    const turned = ev => { const a = angle(ev); let by = a - last; by -= round(by / 2 / PI) * 2 * PI; last = a; return by }
    if (p.adjust && ringOf(s(), i, grid(i))) { start.move = (dx, dy, ev) => { const by = turned(ev); unit().spin(i, 0, by); if (p.adjust) { p.adjust.until = now() + 10000; hand([edge(s(), i, now(), grid(i), p.adjust.which, by / 2 / PI)]) } }; return }
    if (p.seeking) { start.move = (dx, dy, ev) => { const by = turned(ev); unit().spin(i, 0, by); if (p.seeking) p.seeking.fast = min(8, p.seeking.fast + abs(by) * 3) }; return }
    if (on() && !(p.vinyl && top)) {
      let v = 0
      say(p.vinyl ? '円盤の外側　回すと速さが少し変わります' : '円盤（CDJ）　回すと速さが少し変わります')
      start.move = (dx, dy, ev) => { const by = turned(ev), t = performance.now(), dt = max(8, t - when); when = t; unit().spin(i, 0, by); v = by / dt * 60; bend(i, v) }
      start.up = () => coast(i, performance.now() - when < 70 ? v : 0)
      return
    }
    // The hand is on the top: the song stands still under it, and moves with it.
    let pos = place(s(), i, now(), grid(i)), told = 0, stamp = 0
    // When the hand was there, not when the page came to look: else the record is heard to tremble.
    const put = (late = 0) => { stamp = max(stamp, now() - max(0, min(60, late))); booth.act([grip(stamp, i, round(pos * 10) / 10)]) }
    // It does not stop at once: VINYL SPEED ADJUST. As soon as the wheel is turned the hand has it.
    const ran = on(), slow = ran ? max(0, brake(i).stop) : 0, r0 = ran ? rateNow(s(), i, now()) : 0, begun = performance.now()
    let far = 0, was = begun
    stamp = now()
    hand([grip(stamp, i, pos)])
    const down = slow > 30 ? setInterval(() => { const t = performance.now(), u = (t - begun) / slow; if (u >= 1 || far > .06) return clearInterval(down); pos = max(0, pos + r0 * (1 - u) * (t - was)); was = t; put() }, 14) : 0
    const turning = ev => { const by = turned(ev); far += abs(by); return by }
    start.seek = ms => { pos = ms; put() }
    start.move = (dx, dy, ev) => {
      pos = max(0, min(songs[s().decks[i].song].long, pos + turning(ev) / 2 / PI * turnMs))
      if (ev.timeStamp - told < 13) return
      told = ev.timeStamp
      put(performance.now() - ev.timeStamp)
    }
    start.up = () => { clearInterval(down); booth.act([ran && p.slip ? grip(now(), i, null) : settle(s(), i, now(), grid(i), pos, ran && s().decks[i].r > 0 ? brake(i).go : 0)]) }
  }
  function move(e) {
    const a = active.get(e.pointerId)
    if (!a) return false
    const dx = e.clientX - a.last[0], dy = e.clientY - a.last[1]
    a.last = [e.clientX, e.clientY]
    a.move?.(dx, dy, e)
    return true
  }
  function up(e) {
    const a = active.get(e.pointerId)
    if (!a) return false
    active.delete(e.pointerId)
    if (a.k.deck !== 'mix') P.decks[a.k.deck].stale = true
    unit()?.hold((a.k.deck === 'mix' ? '' : a.k.deck) + a.k.name, false)
    a.up?.()
    return true
  }
  function tick() {
    const t = now(), machine = s().auto || s().plan.length, clock = performance.now(), dt = min(200, clock - (tick.last ?? clock))
    tick.last = clock
    for (const i of [0, 1, 2, 3]) {
      const p = look(i), d = s().decks[i], g = grid(i)
      // Screen Saver: five minutes with nothing on the player, a hundred with a song that stands.
      p.used ||= clock
      if (d.song >= 0 && runs(s(), i, t)) p.used = clock
      if (p.saver && p.page !== 'saver' && clock - p.used > (d.song < 0 ? 5 : 100) * 60000) { p.browse = null; p.page = 'saver' }
      if (!d || d.song < 0 || !g) { p.ghost = p.ring = null; continue }
      const run = runs(s(), i, t), ring = ringOf(s(), i, g)
      // After a minute of playing it stands in the HISTORY.
      if (run && !d.hand && p.plays < 60000 && (p.plays += dt) >= 60000) lib.played(d.song)
      if (p.adjust && (t > p.adjust.until || !d.len)) p.adjust = null
      // What SLIP remembers is over when the thing itself is.
      const why = p.mark?.why
      if (why && (machine || why === 'loop' && !d.len || why === 'pause' && run || why === 'rev' && d.r > 0)) p.mark = null
      p.ghost = p.mark && (p.slip || why === 'rev') ? behind(s(), i, t, g, p.mark) : p.slip && d.hand && d.m && !p.seeking ? behind(s(), i, t, g, { d }) : null
      p.ring = ring && (loopSizes.find(n => abs(n - ring[1] * p.mult) < .02) ?? ring[1] * p.mult)
      // A record that is put on lies as the lever says; the machine only knows forwards.
      if (d.m && d.r > 0 && p.lever !== 1 && !d.hand) p.lever = 1
      if (machine || d.hand) continue
      if (p.lever === 2 && !d.m && d.r > 0 && t > d.t + max(0, d.ms)) booth.act(reverse(s(), i, t, g, true))
      if (d.m && d.r < 0 && !run) { booth.act([stand(s(), i, t, 0)]); say('曲の頭まで戻りました') }
      // Play Mode CONTINUE: the next one of the list follows by itself.
      if (!p.playmode && d.m && d.r > 0 && !d.len) {
        const from = rows(i), next = from[(from.indexOf(d.song) + 1) % from.length]
        if (run) { if (songs[d.song].long - place(s(), i, t, g) < 30000) booth.peek(next) } else if (p.went !== d.t) { p.went = d.t; lay(i, next, true); say('CONTINUE　次の曲へ　' + songs[next].label) }
        continue
      }
      // Emergency Loop: the song is at its end and no other one is heard.
      const end = songs[d.song].n - 2
      if (run && d.r > 0 && !d.len && hereBeat(s(), i, t, g) > end - .3 && loud(s(), i, t) > .03 && s().decks.every((_, j) => j === i || loud(s(), j, t) < .03)) { booth.act([enter(s(), i, t, g, end - 4, 4)]); p.mark = null; say('Emergency Loop　曲の終わりなので、最後の4拍をくり返します') }
    }
  }
  return {
    panel: P, library: lib, brake, begin, first, down, move, up, tick, rows, select, active,
    // Somebody has stepped up to the booth.
    open() { P.menu = P.hear = null; P.dialed = undefined; tick.last = undefined; P.decks.forEach(p => { p.used = 0; p.touch = null; p.stale = true }); lib.begin(); feet() },
    // Letters of a real keyboard, while something is being typed on this player.
    key(i, e) {
      const p = P.decks[i]
      if (!p || !(p.page === 'name' || p.browse?.typing)) return false
      const ch = e.key === 'Backspace' ? '⌫' : e.key === 'Enter' ? 'OK' : e.key === ' ' ? 'SPACE' : /^[a-z0-9-]$/i.test(e.key) ? e.key.toUpperCase() : ''
      if (e.key === 'Escape') goBack(i); else if (ch) type(i, ch); else return false
      return true
    },
    // The wheel of the mouse over something: a small turn.
    wheel(k, by) { if (P.menu && k.name === 'time') P.menu.turn(by); else if (k.kind === 'knob' || k.kind === 'fader') write(k, read(k) + by * .03, true); else if (k.kind === 'dial') { unit().spin(k.deck, by * .3); click(k.deck, -by) } else if (k.kind === 'screen' && P.decks[k.deck].browse) select(k.deck, -by); else return false; return true },
    drop() { P.decks.forEach(p => clearInterval(p.coast)); for (const i of [0, 1, 2, 3]) if (unit()) calm(i); for (const id of [...active.keys()]) up({ pointerId: id }) },
  }
}
