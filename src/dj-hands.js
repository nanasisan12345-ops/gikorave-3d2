// The hands on the gear itself: what every key, knob, fader, switch and wheel does when it is touched
// on the players and on the mixer (docs/DJ_GEAR_FUNCTIONS.md has the whole list). What the sound does
// not know yet moves and lights up all the same, and the line below says so.
import { COLOR, at, band, beatOf, bpmAt, chan, doubles, flip, followKey, grip, jump, keyAt, keyEvent, lead, level, loop, loud, masterGain, msOf, place, rate, rateNow, rest, runs, songs, start, switches, sync, takeLead, tempo, tie, trimGain } from './dj-mix.js'
import { amount, effects, lasts, timeAt, timed } from './dj-fx.js'
import { colors } from './dj-color.js'
import { keyName } from './dj-keys.js'
import { beatJumpSizes as sizes, chips, inputs, loopSizes, quantizeSizes, screenSize, vinylModes } from './dj-gear.js'
import { Stick, after, behind, close, edge, enter, faderOf, hereBeat, hop, land, ranges, rateOf, reverse, ringOf, settle, slipBack, snap, stand } from './dj-moves.js'
import { boxOf } from './dj-touch.js'
import { round as turnMs } from './dj-unit.js'

const { min, max, abs, round, hypot, atan2, PI } = Math
const later = '　（音はこれから）'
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
  if (/^color|^mix|^michi|^miclow|^booth(hi|low)$|^parameter|^micfx/.test(n)) return abs(v - .5) < .01 ? '真ん中' : (v < .5 ? '左 ' : '右 ') + round(abs(v - .5) * 200) + '%'
  if (/^input/.test(n)) { const [name] = nearest(inputs, v); return name + (name === 'LINE' || name === 'DIGITAL' ? '' : '　（つながっていないので無音）') }
  if (n === 'cross') return abs(v - .5) < .01 ? '真ん中' : round((v < .5 ? 1 - v : v) * 100) + '% ' + (v < .5 ? 'A' : 'B')
  return round(v * 100) + '%'
}
const nearest = (list, v) => list.reduce((a, b) => abs(b[1] - v) < abs(a[1] - v) ? b : a)
// Keys that only light up for now: which lamp stays on, and which of a group goes out for it.
const lit = ['micecho', 'micpitch', 'megaphone', 'micreverb', 'micon', 'talkover', 'phantom', 'bluetooth', 'midi', 'midistart', 'insert', 'linkA', 'linkB']
const micFx = ['micecho', 'micpitch', 'megaphone']

const fresh = () => ({ song: -1, cue: 0, hot: [], memory: [], range: 1, quantize: true, slip: false, vinyl: true, keysync: false, size: 5, call: false, usedCall: false, from: null, last: null, mark: null, ghost: null, ring: null, adjust: null, preview: false, qsize: 3, page: null, gate: false, vinylMode: 1, phase: false, synced: true, browse: null, lever: 1, bend: 0 })

export function djHands({ booth, unit, hand, turnTo, toggle, locked, listen, lay, fx, fxSet, fxOn, stepFx, bpm, padTouch, padLift, depth, toast, say, want }) {
  // (Whole milliseconds that have passed: what is done now also counts now.)
  const s = () => booth.s, now = () => Math.floor(booth.now()), grid = i => booth.grid(s().decks[i].song)
  const stick = new Stick(), P = { decks: [0, 1, 2, 3].map(fresh), lit: new Set(['splitA', 'splitB']), phones: { mix: .3, level: .6, split: true } }, active = new Map()
  const own = () => unit().own, view = () => [unit().group, booth.camera]
  const has = i => s().decks[i].song >= 0, main = () => lead(s(), now())
  // It gets going; in step with the MASTER if SYNC is on.
  function begin(state, i, t, g) { const e = want(i) ? tie(state, i, t, grid) : []; return [...e, ...start(e.length ? after(state, e) : state, i, t, g, want(i))] }
  // A record that is new on a player brings what is remembered of it.
  function look(i) {
    const p = P.decks[i], song = s().decks[i].song
    if (p.song === song) return p
    p.song = song
    p.from = p.last = p.mark = p.adjust = null
    p.preview = p.keysync = false
    const got = song >= 0 ? stick.of(song) : { hot: [], memory: [] }
    p.hot = got.hot; p.memory = got.memory
    p.cue = song >= 0 ? songs[song].cue[0] : 0
    return p
  }
  const q = i => { const p = P.decks[i]; return p.quantize ? quantizeSizes[p.qsize] : 0 }
  // VINYL SPEED ADJUST: how long the record takes to stop and to get going, in ms. As a CD player it
  // stops at once, and the spot sounds on.
  function brake(i) { const p = P.decks[i], v = own()?.get(i + 'vinyl') ?? .35, ms = v < .04 ? 0 : round(v * v * 3000); return !p.vinyl ? { stop: -1, go: 0 } : { stop: p.vinylMode === 2 ? 0 : ms, go: p.vinylMode === 1 ? 0 : ms } }
  const keep = i => { const p = P.decks[i]; if (p.song >= 0) stick.save({ id: songs[p.song].id, hot: p.hot, memory: p.memory }) }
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
    if (abs(here - cueMs(i)) > 6) { p.cue = max(0, snap(beatOf(g, here), q(i))); hand([stand(s(), i, t, cueMs(i))]); say('CUE　頭出し点を決めました'); return null }
    // Standing on the point: it plays as long as the key is held, and goes on if PLAY is pressed meanwhile.
    p.preview = true
    hand(begin(s(), i, t, g))
    return { up() { if (!p.preview) return; p.preview = false; hand([stand(s(), i, now(), cueMs(i))]) } }
  }
  function hotCue(i, k) {
    const p = look(i), t = now(), g = grid(i), mark = p.hot[k], letter = 'ABCDEFGH'[k]
    if (p.call) { p.usedCall = true; if (mark) { p.hot[k] = null; keep(i); say('HOT CUE ' + letter + '　消しました') } return }
    if (!mark) {
      const ring = ringOf(s(), i, g)
      p.hot[k] = ring ?? [max(0, snap(hereBeat(s(), i, t, g), q(i))), 0]
      keep(i)
      return say('HOT CUE ' + letter + (ring ? '　ループを覚えました' : '　覚えました'))
    }
    const [b, len] = mark
    say('HOT CUE ' + letter)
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
  function setLoop(i, e) { if (!e) return; if (!s().decks[i].len) { if (P.decks[i].mark?.why === 'loop') P.decks[i].mark = null; note(i, 'loop') } hand([e]); const r = ringOf(s(), i, grid(i)); if (r) { P.decks[i].last = r; say('ループ　' + beats(r[1])) } }
  function leave(i) {
    const p = P.decks[i], e = p.slip && p.mark ? slipBack(s(), i, now(), grid(i), p.mark) : null
    hand([e ?? loop(s(), i, now(), 0, grid(i))]); p.mark = null; p.adjust = null
    say('ループを抜けました')
  }
  function beatLoop(i, n) {
    const ring = ringOf(s(), i, grid(i))
    if (!runs(s(), i, now())) return say('曲が動いている時に使えます')
    if (!ring) return setLoop(i, loop(s(), i, now(), n, grid(i)))
    const len = max(1 / 32, min(512, ring[1] * (n === 4 ? .5 : 2)))
    setLoop(i, loop(s(), i, now(), len, grid(i)))
  }
  function loopOf(i, len) { if (!runs(s(), i, now())) return say('曲が動いている時に使えます'); setLoop(i, loop(s(), i, now(), len, grid(i))) }
  function loopIn(i) {
    const p = look(i), t = now()
    if (ringOf(s(), i, grid(i))) return adjust(i, 'in')
    p.from = max(0, snap(hereBeat(s(), i, t, grid(i)), q(i)))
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
    const e = hop(s(), i, now(), grid(i), n)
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
    const p = look(i), t = now(), list = rows(i), n = list.findIndex(r => r.i === s().decks[i].song), early = has(i) && place(s(), i, t, grid(i)) < 1500
    if (way < 0 && has(i) && !early) { p.cue = 0; const run = runs(s(), i, t); say('曲の頭へ'); return hand([run ? jump(s(), i, songs[s().decks[i].song].bar, t, grid(i)) : stand(s(), i, t, 0)]) }
    load(i, list[(n + way + list.length) % list.length].i)
  }
  function load(i, song) {
    if (runs(s(), i, now())) return say('Load Lock　流れている曲は入れかえられません')
    P.decks[i].browse = P.decks[i].page = null
    say('読み込んでいます　' + songs[song].label)
    lay(i, song)
  }
  // What a memory stick would hold: the songs of the town.
  const rows = () => songs.map((song, k) => ({ i: k, song }))
  function browse(i, on = !P.decks[i].browse) { P.decks[i].page = null; P.decks[i].browse = on ? { sel: max(0, rows(i).findIndex(r => r.i === s().decks[i].song)) } : null; if (on) say('選曲つまみを回して選び、押すと入ります。画面をさわっても選べます') }
  function select(i, by) { const b = P.decks[i].browse; if (!b) return; b.sel = max(0, min(songs.length - 1, b.sel + by)); say(songs[rows(i)[b.sel].i].label + '　BPM ' + songs[rows(i)[b.sel].i].tempo) }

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
    if (runs(s(), i, t)) return say('Load Lock　流れている曲は入れかえられません')
    P.decks[i].browse = P.decks[i].page = null
    // Also in the key the other one is in.
    hand([doubles(s(), i, t, grid(l)), keyEvent(t, i, ...s().key[l])])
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
    if (n === 'call') { p.call = true; p.usedCall = false; say('CALL/DELETE　押しながら HOT CUE で消す、BEAT JUMP で拍の数を変える'); return { up() { p.call = false } } }
    if (['browse', 'playlist', 'search', 'taglist', 'source'].includes(n)) { browse(i, n === 'browse' ? undefined : true); return }
    if (n === 'back') { p.browse = p.page = null; return }
    if (n === 'shortcut') { p.page = p.page === 'short' ? null : 'short'; p.browse = null; return say('SHORTCUT　画面をさわって決めます') }
    if (n === 'quantize') return turnOn('quantize', 'QUANTIZE　' + beats(quantizeSizes[p.qsize]))
    if (n === 'slip') { turnOn('slip', 'SLIP'); if (!p.slip && p.mark?.why === 'pause') p.mark = null; return }
    if (n === 'jogmode') { p.vinyl = !p.vinyl; return say('JOG MODE　' + (p.vinyl ? 'VINYL　上を押さえると止まり、回すとこすれます' : 'CDJ　回すと速さだけが変わります')) }
    if (n === 'range') { p.range = (p.range + 1) % 4; return say('TEMPO の幅　' + ranges[p.range][2]) }
    if (n === 'mastertempo' || n === 'keysync') return keyKey(i, n)
    if (n === 'jumpback' || n === 'jumpon') return beatJump(i, n === 'jumpon' ? 1 : -1)
    if (n === 'tracksearch0' || n === 'tracksearch1') { return track(i, n === 'tracksearch1' ? 1 : -1) }
    if (['usb1', 'usb2', 'menu', 'tagtrack', 'filter'].includes(n)) return say(nameOf({ deck: i, name: n }) + '　（これから）')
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
    const f = fx(), c = /^cue([AB])([1-5])$/.exec(n)
    if (c) { listen(c[2] - 1); return }
    if (n === 'fxon') return fxOn()
    if (n === 'tap') return tap()
    if (n === 'autotap') { if (!f.bpm) return setBpm(byHand || bpm()); fxSet({ bpm: 0 }); return say('BEAT FX　AUTO　曲のテンポで動きます') }
    if (n === 'fxquantize') { fxSet({ q: +!f.q }); return say('BEAT FX の QUANTIZE　' + (f.q ? '切　押した瞬間から始まります' : '入　曲の拍にそろいます')) }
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
      return say(nameOf({ deck: 'mix', name: n }) + '　' + (on ? '入' : '切') + (only ? '　（つなぐ物が無いので、灯りだけ）' : later))
    }
    say(nameOf({ deck: 'mix', name: n }) + later)
  }
  function phones(more) { Object.assign(P.phones, more); for (const n of ['splitA', 'splitB']) P.phones.split ? P.lit.add(n) : P.lit.delete(n); booth.phones(P.phones) }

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
    say(nameOf(k) + '　' + reading(n, v) + later)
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
    if (k.kind === 'key') Object.assign(start, (i === 'mix' ? mixKey(k.name) : deckKey(i, k.name)) ?? {})
    else if (k.kind === 'knob' || k.kind === 'fader') {
      if (twice && k.name === 'time') { own().delete('time'); fxSet({ ms: 0, v: effects[fx().kind].first }); say('TIME　' + amount(fx().kind, fx().v) + (effects[fx().kind].percent ? '' : '拍')); tapped.k = null; start.move = () => {}; return }
      if (twice && k.name !== 'fxkind') { write(k, usual(k), true); tapped.k = null; start.move = () => {}; return }
      let v = read(k)
      const long = k.kind === 'fader' ? 2 * (k.upright ? box[3] : box[2]) * k.share : 150
      say(nameOf(k) + '　' + (k.name === 'tempo' ? ranges[P.decks[i].range]?.[2] : k.name === 'time' ? effects[fx().kind].percent ? amount(fx().kind, fx().v) : round(lasts(fx(), bpm())) + ' ms' : k.name === 'fxkind' ? effects[fx().kind].name : reading(k.name, v, s().sw)))
      start.move = (dx, dy) => { v = max(-.05, min(1.05, v + (k.kind === 'knob' ? dx - dy : k.upright ? -dy : dx) / long)); write(k, v) }
      start.up = () => { if (hypot(start.last[0] - start.x, start.last[1] - start.y) > 2) write(k, v, true) }
    } else if (k.kind === 'switch') {
      const which = switches.indexOf(k.name), old = which >= 0 ? s().sw[which] : own().get(k.name) ?? (k.name === 'centerlock' ? 2 : k.on)
      const go = v => {
        which >= 0 ? hand([flip(now(), which, v)], !k.name.startsWith('assign')) : own().set(k.name, v)
        say(nameOf(k) + '　' + places[k.name.replace(/\d/, '')][v] + (which >= 0 || k.name === 'centerlock' ? '' : '　（つなぐ物が無いので、動きだけ）'))
      }
      go(k.two ? 2 - old : (old + 1) % 3)
    } else if (k.kind === 'lever') {
      const y = (e.clientY - box[1]) / box[3], go = y < -.33 ? 0 : y > .33 ? 2 : 1
      say('向きのレバー　' + ['SLIP REV　押している間だけ逆再生', 'FWD　前へ', 'REV　逆再生'][go])
      lever(i, go)
      if (!go) start.up = () => lever(i, 1)
    } else if (k.kind === 'pad') {
      const go = x => padTouch(max(0, min(1, (x - box[0]) / box[2] / 2 + .5)))
      go(e.clientX)
      start.move = (dx, dy, ev) => go(ev.clientX)
      start.up = padLift
    } else if (k.kind === 'dial') dial(i, start)
    else if (k.kind === 'screen') screen(i, start, box)
    else if (k.kind === 'jog') jog(i, start, box, e)
  }
  function dial(i, start) {
    let sum = 0, far = 0
    start.move = (dx, dy) => { sum += dx - dy; far += abs(dx) + abs(dy); unit().spin(i, (dx - dy) / 40); while (abs(sum) > 20) { const by = sum > 0 ? 1 : -1; sum -= by * 20; if (!P.decks[i].browse) browse(i, true); select(i, by) } }
    start.up = () => { if (far > 8) return; const b = P.decks[i].browse; b ? load(i, rows(i)[b.sel].i) : browse(i, true) }
  }
  // The screen: the list of songs, or the strip with the whole song.
  function screen(i, start, box) {
    const p = look(i), u = (start.x - box[0]) / box[2] / 2 + .5, v = (start.y - box[1]) / box[3] / 2 + .5
    if (p.browse) { const top = listTop(p.browse.sel), row = Math.floor((v - 48 / 320) / (34 / 320)); if (row < 0 || row > 7 || top + row >= songs.length) return; if (p.browse.sel === top + row) return load(i, rows(i)[top + row].i); p.browse.sel = top + row; return say('もう一度さわると入ります　' + songs[rows(i)[top + row].i].label) }
    const x = u * screenSize[0], y = v * screenSize[1], hit = has(i) || p.page === 'short' ? chips(p).find(c => x > c.x - 3 && x < c.x + c.w + 3 && y > c.y - 4 && y < c.y + c.h + 4) : null
    if (hit) return chosen(i, start, ...hit.act)
    if (p.page === 'short') return
    if (!has(i)) return browse(i, true)
    // The large picture: the wave, or the bars beside those of the MASTER.
    if (y > 52 && y < 200 && !p.page) { p.phase = !p.phase; return say(p.phase ? 'PHASE METER　MASTER との小節と拍のずれ' : '波形') }
    if (v < .85 || empty(i)) return
    const go = u => { const held = [...active.values()].find(a => a.k.deck === i && a.k.kind === 'jog' && a.seek); if (!held && runs(s(), i, now())) return say('全体の波形　止めているか、円盤を押さえている間に動かせます'); const ms = max(0, min(1, (u - 20 / 512) / (472 / 512))) * songs[s().decks[i].song].long; held ? held.seek(ms) : hand([stand(s(), i, now(), ms)]) }
    go(u)
    start.move = (dx, dy, ev) => go((ev.clientX - box[0]) / box[2] / 2 + .5)
  }
  // One of the small fields on the screen.
  function chosen(i, start, what, v) {
    const p = P.decks[i]
    if (what === 'page') { p.page = v; return }
    if (what === 'gate') { p.gate = !!v; return say('GATE CUE　' + (v ? '入　止めている時の HOT CUE は、押している間だけ鳴ります' : '切')) }
    if (what === 'qsize') { p.qsize = v; p.quantize = true; return say('Quantize　' + beats(quantizeSizes[v])) }
    if (what === 'size') { p.size = v; return say('BEAT JUMP　' + beats(sizes[v])) }
    if (what === 'phase') { p.phase = !!v; return say(v ? 'PHASE METER' : 'WAVEFORM') }
    if (what === 'vinylmode') { p.vinylMode = v; return say('Vinyl Speed Adjust　' + ['止まる時と動き出す時', '止まる時だけ', '動き出す時だけ'][v]) }
    if (empty(i)) return
    if (what === 'jump') return hopBy(i, v)
    if (what === 'shift') return shiftKey(i, v)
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
    let pos = place(s(), i, now(), grid(i)), told = 0
    // It does not stop at once: VINYL SPEED ADJUST. As soon as the wheel is turned the hand has it.
    const ran = on(), slow = ran ? max(0, brake(i).stop) : 0, r0 = ran ? rateNow(s(), i, now()) : 0, begun = performance.now()
    let far = 0, was = begun
    hand([grip(now(), i, pos)])
    const down = slow > 30 ? setInterval(() => { const t = performance.now(), u = (t - begun) / slow; if (u >= 1 || far > .06) return clearInterval(down); pos = max(0, pos + r0 * (1 - u) * (t - was)); was = t; booth.act([grip(now(), i, round(pos * 10) / 10)]) }, 14) : 0
    const turning = ev => { const by = turned(ev); far += abs(by); return by }
    start.seek = ms => { pos = ms; booth.act([grip(now(), i, round(pos * 10) / 10)]) }
    start.move = (dx, dy, ev) => {
      pos = max(0, min(songs[s().decks[i].song].long, pos + turning(ev) / 2 / PI * turnMs))
      if (performance.now() - told < 13) return
      told = performance.now()
      booth.act([grip(now(), i, round(pos * 10) / 10)])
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
    unit()?.hold((a.k.deck === 'mix' ? '' : a.k.deck) + a.k.name, false)
    a.up?.()
    return true
  }
  function tick() {
    const t = now(), machine = s().auto || s().plan.length
    for (const i of [0, 1, 2, 3]) {
      const p = look(i), d = s().decks[i], g = grid(i)
      if (!d || d.song < 0 || !g) { p.ghost = p.ring = null; continue }
      const run = runs(s(), i, t), ring = ringOf(s(), i, g)
      if (p.adjust && (t > p.adjust.until || !d.len)) p.adjust = null
      // What SLIP remembers is over when the thing itself is.
      const why = p.mark?.why
      if (why && (machine || why === 'loop' && !d.len || why === 'pause' && run || why === 'rev' && d.r > 0)) p.mark = null
      p.ghost = p.mark && (p.slip || why === 'rev') ? behind(s(), i, t, g, p.mark) : p.slip && d.hand && d.m && !p.seeking ? behind(s(), i, t, g, { d }) : null
      p.ring = ring && (loopSizes.find(n => abs(n - ring[1]) < .02) ?? ring[1])
      // A record that is put on lies as the lever says; the machine only knows forwards.
      if (d.m && d.r > 0 && p.lever !== 1 && !d.hand) p.lever = 1
      if (machine || d.hand) continue
      if (p.lever === 2 && !d.m && d.r > 0 && t > d.t + max(0, d.ms)) booth.act(reverse(s(), i, t, g, true))
      if (d.m && d.r < 0 && !run) { booth.act([stand(s(), i, t, 0)]); say('曲の頭まで戻りました') }
      // Emergency Loop: the song is at its end and no other one is heard.
      const end = songs[d.song].n - 2
      if (run && d.r > 0 && !d.len && hereBeat(s(), i, t, g) > end - .3 && loud(s(), i, t) > .03 && s().decks.every((_, j) => j === i || loud(s(), j, t) < .03)) { booth.act([enter(s(), i, t, g, end - 4, 4)]); p.mark = null; say('Emergency Loop　曲の終わりなので、最後の4拍をくり返します') }
    }
  }
  return {
    panel: P, brake, begin, down, move, up, tick, rows, select, active,
    // The wheel of the mouse over something: a small turn.
    wheel(k, by) { if (k.kind === 'knob' || k.kind === 'fader') write(k, read(k) + by * .03, true); else if (k.kind === 'dial') { unit().spin(k.deck, by * .3); if (!P.decks[k.deck].browse) browse(k.deck, true); select(k.deck, -by) } else return false; return true },
    drop() { P.decks.forEach(p => clearInterval(p.coast)); for (const i of [0, 1, 2, 3]) if (unit()) calm(i); for (const id of [...active.keys()]) up({ pointerId: id }) },
  }
}
// The first row of the list that is shown when row sel is chosen; eight are seen.
export const listTop = sel => max(0, min(songs.length - 8, sel - 3))
