// The hands on the gear itself: what every key, knob, fader, switch and wheel does when it is touched
// on the players and on the mixer (docs/DJ_GEAR_FUNCTIONS.md has the whole list). What the sound does
// not know yet moves and lights up all the same, and the line below says so.
import { at, beatOf, bpmAt, jump, level, loop, msOf, place, rate, runs, songs, start, sync, tempo } from './dj-mix.js'
import { effects } from './dj-fx.js'
import { gear } from './dj-gear.js'
import { Stick, close, edge, enter, faderOf, hereBeat, hop, ranges, rateOf, ringOf, settle, slipBack, snap, stand } from './dj-moves.js'
import { boxOf } from './dj-touch.js'
import { round as turnMs } from './dj-unit.js'

const { min, max, abs, round, hypot, atan2, PI } = Math
const later = '　（音はこれから）', sizes = [.5, 1, 2, 4, 8, 16, 32, 64]
const beats = n => (n < 1 ? '1/' + round(1 / n) : +n.toFixed(2)) + '拍'
/* ------- the mixer: which knob is which number of the mix, and what is written on it */
const engine = {}
for (const [n, k] of [['high', 'highA'], ['mid', 'midA'], ['low', 'lowA'], ['color', 'filterA'], ['vol', 'volA']]) for (const i of [0, 1]) engine[n + (i + 1)] = at[k] + i
engine.cross = 0
const words = { high: 'HI', mid: 'MID', low: 'LOW', color: 'COLOR', vol: 'フェーダー', trim: 'TRIM', input: '入力', cross: 'クロスフェーダー', depth: 'LEVEL/DEPTH', time: 'TIME', fxkind: 'BEAT FX', master: 'MASTER LEVEL', booth: 'BOOTH LEVEL', boothhi: 'BOOTH EQ HI', boothlow: 'BOOTH EQ LOW', parameter: 'COLOR の PARAMETER', reverb: 'MIC REVERB', micfx: 'MIC FX の PARAMETER', mic1: 'MIC 1 LEVEL', mic2: 'MIC 2 LEVEL', michi: 'MIC EQ HI', miclow: 'MIC EQ LOW', mixA: 'ヘッドホン MIX', levelA: 'ヘッドホン LEVEL', mixB: 'ヘッドホンB MIX', levelB: 'ヘッドホンB LEVEL', sendch: 'SEND CH', sendlevel: 'SEND LEVEL', jogfeel: 'JOG FEEL', vinyl: 'VINYL SPEED ADJUST', tempo: 'TEMPO',
  source: 'SOURCE', browse: 'BROWSE', taglist: 'TAG LIST', playlist: 'PLAYLIST', search: 'SEARCH', menu: 'MENU', quantize: 'QUANTIZE', slip: 'SLIP', call: 'CALL/DELETE', jumpback: 'BEAT JUMP ◀', jumpon: 'BEAT JUMP ▶', back: 'BACK', tagtrack: 'TAG TRACK/REMOVE', filter: 'TRACK FILTER', shortcut: 'SHORTCUT', jogmode: 'JOG MODE', sync: 'BEAT SYNC', keysync: 'KEY SYNC', in: 'LOOP IN', out: 'LOOP OUT', reloop: 'RELOOP/EXIT', beat4: '4 BEAT LOOP', beat8: '8 BEAT LOOP', tracksearch0: 'TRACK SEARCH ◀◀', tracksearch1: 'TRACK SEARCH ▶▶', search0: 'SEARCH ◀◀', search1: 'SEARCH ▶▶', cue: 'CUE', play: 'PLAY/PAUSE', callback: 'CUE/LOOP CALL ◀', callon: 'CUE/LOOP CALL ▶', delete: 'DELETE', memory: 'MEMORY', reset: 'TEMPO RESET', range: 'TEMPO の幅', mastertempo: 'MASTER TEMPO', direction: '向きのレバー', dial: '選曲つまみ', screen: '画面', jog: '円盤', usb1: 'USB 1 STOP', usb2: 'USB 2 STOP',
  xpad: 'X-PAD', fxon: 'BEAT FX ON/OFF', tap: 'TAP', autotap: 'AUTO/TAP', fxquantize: 'QUANTIZE', beatless: 'BEAT ◀', beatmore: 'BEAT ▶', fxlow: 'FX FREQUENCY LOW', fxmid: 'FX FREQUENCY MID', fxhigh: 'FX FREQUENCY HI', toMic: 'CH SELECT MIC', toA: 'CH SELECT CF.A', toB: 'CH SELECT CF.B', toMaster: 'CH SELECT MASTER', to: 'CH SELECT', linkA: 'LINK CUE', splitA: 'MONO SPLIT', linkB: 'LINK CUE B', splitB: 'MONO SPLIT B', cueA: 'CUE', cueB: 'CUE B', micecho: 'MIC ECHO', micpitch: 'MIC PITCH', megaphone: 'MEGAPHONE', micreverb: 'MIC REVERB', micon: 'MIC ON', talkover: 'TALKOVER', phantom: '+48V', bluetooth: 'BLUETOOTH', midi: 'MIDI', midistart: 'MIDI START/STOP', space: 'SPACE', dubecho: 'DUB ECHO', crush: 'CRUSH', sweep: 'SWEEP', noise: 'NOISE', insert: 'MULTI I/O INSERT', centerlock: 'CENTER LOCK', assign: 'CROSSFADER ASSIGN', eqcurve: 'EQ CURVE', fadercurve: 'CH FADER の曲がり方', crosscurve: 'CROSSFADER の曲がり方', insertsource: 'INSERT SOURCE' }
export function nameOf(k) {
  if (k.deck !== 'mix') return /^cue[A-H]$/.test(k.name) ? 'HOT CUE ' + k.name.at(-1) : k.name === 'master' ? 'MASTER' : k.name === 'filter' ? 'TRACK FILTER' : words[k.name] ?? k.name
  if (k.name === 'filter') return 'FILTER'
  const n = /^(high|mid|low|color|vol|trim|input|assign|cueA|cueB|to)([1-5])$/.exec(k.name)
  return n ? words[n[1]] + ' ' + (n[2] === '5' ? 'MASTER' : n[2]) : words[k.name] ?? k.name
}
const inputs = [['USB A', -1.45], ['USB B', -.98], ['DIGITAL', -.55], ['LINE', 0], ['PHONO', .58], ['RETURN', 1.02], ['BLUETOOTH', 1.45]].map(([n, a]) => [n, .5 + a / 5.2])
const db = (v, low, high) => v < .005 ? '−∞' : v <= .5 ? (low * (1 - v * 2)).toFixed(0).replace('-', '−') + ' dB' : '+' + ((v - .5) * 2 * high).toFixed(1) + ' dB'
function reading(n, v) {
  if (/^(high|mid|low)\d/.test(n)) return db(v, -26, 6)
  if (/^color|^mix|^michi|^miclow|^booth(hi|low)$|^parameter|^micfx/.test(n)) return abs(v - .5) < .01 ? '真ん中' : (v < .5 ? '左 ' : '右 ') + round(abs(v - .5) * 200) + '%'
  if (/^input/.test(n)) return nearest(inputs, v)[0]
  if (n === 'cross') return abs(v - .5) < .01 ? '真ん中' : round((v < .5 ? 1 - v : v) * 100) + '% ' + (v < .5 ? 'A' : 'B')
  if (n === 'time') return round(1000 * 2 ** (v * 8 - 4)) + ' ms'
  return round(v * 100) + '%'
}
const nearest = (list, v) => list.reduce((a, b) => abs(b[1] - v) < abs(a[1] - v) ? b : a)
// Keys that only light up for now: which lamp stays on, and which of a group goes out for it.
const lit = ['micecho', 'micpitch', 'megaphone', 'micreverb', 'micon', 'talkover', 'phantom', 'bluetooth', 'midi', 'midistart', 'insert', 'linkA', 'linkB', 'cueA3', 'cueA4', 'cueA5', 'cueB3', 'cueB4', 'cueB5', 'autotap', 'fxquantize']
const micFx = ['micecho', 'micpitch', 'megaphone']

const fresh = () => ({ song: -1, cue: 0, hot: [], memory: [], range: 1, quantize: true, slip: false, vinyl: true, keylock: false, keysync: false, size: 5, call: false, usedCall: false, from: null, last: null, mark: null, adjust: null, preview: false, browse: null, lever: 1, bend: 0 })

export function djHands({ booth, unit, hand, turnTo, toggle, locked, listen, lay, fx, fxSet, fxOn, stepFx, padTouch, padLift, depth, toast, say, want }) {
  // (Whole milliseconds that have passed: what is done now also counts now.)
  const s = () => booth.s, now = () => Math.floor(booth.now()), grid = i => i < 2 ? booth.grid(s().decks[i].song) : null
  const stick = new Stick(), P = { decks: [0, 1, 2, 3].map(fresh), lit: new Set(['splitA', 'splitB', 'fxquantize']), phones: { mix: .3, level: .6, split: true } }, active = new Map()
  const own = () => unit().own, view = () => [unit().group, booth.camera]
  const has = i => i < 2 && s().decks[i].song >= 0
  // A record that is new on a player brings what is remembered of it.
  function look(i) {
    const p = P.decks[i], song = i < 2 ? s().decks[i].song : -1
    if (p.song === song) return p
    p.song = song
    p.from = p.last = p.mark = p.adjust = null
    p.preview = false
    const got = song >= 0 ? stick.of(song) : { hot: [], memory: [] }
    p.hot = got.hot; p.memory = got.memory
    p.cue = song >= 0 ? songs[song].cue[0] : 0
    return p
  }
  const keep = i => { const p = P.decks[i]; if (p.song >= 0) stick.save({ id: songs[p.song].id, hot: p.hot, memory: p.memory }) }
  const cueMs = i => msOf(grid(i), P.decks[i].cue)
  // Nothing on it, or not here yet: says so and takes nothing.
  function empty(i) {
    if (i > 1) { say('外側の2台は、まだ曲を入れられません（3段目で動きます）'); return true }
    if (!has(i)) { say('曲が入っていません。BROWSE を押して選びます'); return true }
    if (!grid(i)) { say('読み込んでいます…'); return true }
    return false
  }

  /* ------- playing */
  function play(i) { const p = P.decks[i]; if (p.preview) { p.preview = false; return } toggle(i) }
  function cue(i) {
    const p = look(i), t = now(), g = grid(i)
    if (runs(s(), i, t)) { p.preview = false; hand([stand(s(), i, t, cueMs(i))]); return null }
    const here = s().decks[i].p
    if (abs(here - cueMs(i)) > 6) { p.cue = snap(beatOf(g, here), p.quantize); hand([stand(s(), i, t, cueMs(i))]); say('CUE　頭出し点を決めました'); return null }
    // Standing on the point: it plays as long as the key is held, and goes on if PLAY is pressed meanwhile.
    p.preview = true
    hand(start(s(), i, t, g, want(i)))
    return { up() { if (!p.preview) return; p.preview = false; hand([stand(s(), i, now(), cueMs(i))]) } }
  }
  function hotCue(i, k) {
    const p = look(i), t = now(), g = grid(i), mark = p.hot[k], letter = 'ABCDEFGH'[k]
    if (p.call) { p.usedCall = true; if (mark) { p.hot[k] = null; keep(i); say('HOT CUE ' + letter + '　消しました') } return }
    if (!mark) {
      const ring = ringOf(s(), i, g)
      p.hot[k] = ring ?? [max(0, snap(hereBeat(s(), i, t, g), p.quantize)), 0]
      keep(i)
      return say('HOT CUE ' + letter + (ring ? '　ループを覚えました' : '　覚えました'))
    }
    const [b, len] = mark
    say('HOT CUE ' + letter)
    if (!runs(s(), i, t)) {
      const e = stand(s(), i, t, msOf(g, b)), state = { ...s(), decks: s().decks.map((x, n) => n === i ? { ...x, m: 0, p: e[5], len: 0, hand: null } : x) }
      return hand([e, ...start(state, i, t, g, want(i))])
    }
    if (len) p.last = [b, len]
    hand([len ? enter(s(), i, t, g, b, len) : jump(s(), i, b, t, g)])
  }

  /* ------- loops */
  const note = i => { const t = now(); P.decks[i].mark ??= { d: { ...s().decks[i] }, t, p: place(s(), i, t, grid(i)) } }
  function setLoop(i, e) { if (!e) return; if (!s().decks[i].len) { P.decks[i].mark = null; note(i) } hand([e]); const r = ringOf(s(), i, grid(i)); if (r) { P.decks[i].last = r; say('ループ　' + beats(r[1])) } }
  function leave(i) {
    const p = P.decks[i], e = p.slip ? slipBack(s(), i, now(), p.mark) : null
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
  function loopIn(i) {
    const p = look(i), t = now()
    if (ringOf(s(), i, grid(i))) return adjust(i, 'in')
    p.from = snap(hereBeat(s(), i, t, grid(i)), p.quantize)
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
    setLoop(i, close(s(), i, now(), grid(i), p.from, p.quantize))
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
    const e = hop(s(), i, now(), grid(i), way * sizes[p.size])
    if (e) { hand([e]); if (p.mark) p.mark = null }
    say('BEAT JUMP　' + (way > 0 ? '＋' : '−') + beats(sizes[p.size]))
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
    const step = () => { const t = performance.now(), dt = min(60, t - last), fast = runs(s(), i, now()) || t - begun > 700 ? 14 : 2; last = t; pos = max(0, min(songs[s().decks[i].song].long, pos + way * dt * fast)); booth.act([['h', round(now()), i, round(pos * 10) / 10]]) }
    hand([['h', round(now()), i, pos]])
    const id = setInterval(step, 16)
    return { up() { clearInterval(id); hand([settle(s(), i, now(), grid(i), pos)]) } }
  }
  function track(i, way) {
    const p = look(i), t = now(), list = rows(i), n = list.findIndex(r => r.i === s().decks[i].song), early = has(i) && place(s(), i, t, grid(i)) < 1500
    if (way < 0 && has(i) && !early) { p.cue = 0; const run = runs(s(), i, t); say('曲の頭へ'); return hand([run ? jump(s(), i, songs[s().decks[i].song].bar, t, grid(i)) : stand(s(), i, t, 0)]) }
    load(i, list[(n + way + list.length) % list.length].i)
  }
  function load(i, song) {
    if (runs(s(), i, now())) return say('Load Lock　流れている曲は入れかえられません')
    P.decks[i].browse = null
    say('読み込んでいます　' + songs[song].label)
    lay(i, song)
  }
  // What a memory stick would hold: the songs of the town.
  const rows = () => songs.map((song, k) => ({ i: k, song }))
  function browse(i, on = !P.decks[i].browse) { if (i > 1) return empty(i); P.decks[i].browse = on ? { sel: max(0, rows(i).findIndex(r => r.i === s().decks[i].song)) } : null; if (on) say('選曲つまみを回して選び、押すと入ります。画面をさわっても選べます') }
  function select(i, by) { const b = P.decks[i].browse; if (!b) return; b.sel = max(0, min(songs.length - 1, b.sel + by)); say(songs[rows(i)[b.sel].i].label + '　BPM ' + songs[rows(i)[b.sel].i].tempo) }

  /* ------- tempo */
  const speed = i => { const d = s().decks[i]; return d.song < 0 ? 1 : d.m === 1 ? bpmAt(s().clock, now()) / songs[d.song].tempo : d.r }
  function goTempo(i, r) {
    if (empty(i)) return
    const d = s().decks[i]
    hand([d.m === 1 ? tempo(s(), i, now(), songs[d.song].tempo * r, grid(i)) : rate(s(), i, now(), r, grid(i))])
    say('TEMPO　' + (r >= 1 ? '＋' : '−') + (abs(r - 1) * 100).toFixed(2) + '%　' + (songs[d.song].tempo * r).toFixed(1) + ' BPM')
  }
  // The rim of the wheel, or all of it in CDJ mode: faster or slower as long as it is turned.
  function bend(i, by) {
    const p = P.decks[i], g = grid(i)
    if (!g || !runs(s(), i, now())) return
    if (s().decks[i].m === 1) { hand(sync(s(), i, now(), g, false)); say('円盤の外側　拍の合わせが外れました') }
    p.base ??= s().decks[i].r
    const v = max(-.16, min(.16, by))
    if (performance.now() - (p.bent ?? 0) < 30) return
    p.bent = performance.now()
    p.bend = v
    booth.act([rate(s(), i, now(), p.base * (1 + v), g)])
  }
  function calm(i) { const p = P.decks[i]; if (p.base === undefined) return; if (s().decks[i].m === 2 && grid(i)) hand([rate(s(), i, now(), p.base, grid(i))]); p.base = undefined; p.bend = 0 }

  /* ------- one key of a player */
  function deckKey(i, n) {
    const p = look(i), flip = (what, word) => { p[what] = !p[what]; say(word + '　' + (p[what] ? '入' : '切')) }
    if (n === 'call') { p.call = true; p.usedCall = false; say('CALL/DELETE　押しながら HOT CUE で消す、BEAT JUMP で拍の数を変える'); return { up() { p.call = false } } }
    if (['browse', 'playlist', 'search', 'taglist', 'source'].includes(n)) { browse(i, n === 'browse' ? undefined : true); return }
    if (n === 'back') { p.browse = null; return }
    if (n === 'quantize') return flip('quantize', 'QUANTIZE')
    if (n === 'slip') return flip('slip', 'SLIP')
    if (n === 'jogmode') { p.vinyl = !p.vinyl; return say('JOG MODE　' + (p.vinyl ? 'VINYL　上を押さえると止まり、回すとこすれます' : 'CDJ　回すと速さだけが変わります')) }
    if (n === 'range') { p.range = (p.range + 1) % 4; return say('TEMPO の幅　' + ranges[p.range][2]) }
    if (n === 'mastertempo') { p.keylock = !p.keylock; return say('MASTER TEMPO　' + (p.keylock ? '入' : '切') + later) }
    if (n === 'keysync') { p.keysync = !p.keysync; return say('KEY SYNC　' + (p.keysync ? '入' : '切') + later) }
    if (n === 'jumpback' || n === 'jumpon') return beatJump(i, n === 'jumpon' ? 1 : -1)
    if (n === 'tracksearch0' || n === 'tracksearch1') { if (i > 1) return void empty(i); return track(i, n === 'tracksearch1' ? 1 : -1) }
    if (['usb1', 'usb2', 'menu', 'tagtrack', 'filter', 'shortcut'].includes(n)) return say(nameOf({ deck: i, name: n }) + '　（これから）')
    if (n === 'cue' && !has(i) && i < 2) return browse(i, true)
    if (n === 'play' && !has(i) && i < 2) return browse(i, true)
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
    if (n === 'sync') { const on = s().decks[i].m ? s().decks[i].m !== 1 : !want(i); locked(i); return say('BEAT SYNC　' + (on ? '入' : '切')) }
    if (n === 'master') return say('MASTER' + later)
  }
  /* ------- one key of the mixer */
  function mixKey(n) {
    const f = fx(), c = /^cue([AB])([12])$/.exec(n)
    if (c) { listen(c[2] - 1); return }
    if (n === 'fxon') return fxOn()
    if (n === 'beatless' || n === 'beatmore') return stepFx(n === 'beatmore' ? 1 : -1)
    if (n === 'fxlow' || n === 'fxmid' || n === 'fxhigh') return fxSet({ bands: f.bands ^ 1 << ['fxlow', 'fxmid', 'fxhigh'].indexOf(n) })
    if (n === 'to1' || n === 'to2' || n === 'toMaster') return fxSet({ to: { to1: 0, to2: 1, toMaster: 2 }[n] })
    if (n === 'filter') return say('SOUND COLOR FX　FILTER')
    if (n === 'splitA' || n === 'splitB') { const on = !P.phones.split; phones({ split: on }); return say('MONO SPLIT　' + (on ? '入　左の耳で CUE、右の耳で会場' : '切　両方の耳で、MIX の割合')) }
    if (lit.includes(n)) {
      const on = !P.lit.has(n)
      if (micFx.includes(n)) micFx.forEach(x => P.lit.delete(x))
      on ? P.lit.add(n) : P.lit.delete(n)
      const only = /^mic|mega|talk|phantom|blue|midi|insert/.test(n)
      return say(nameOf({ deck: 'mix', name: n }) + '　' + (on ? '入' : '切') + (only ? '　（つなぐ物が無いので、灯りだけ）' : later))
    }
    say(nameOf({ deck: 'mix', name: n }) + later)
  }
  function phones(more) { Object.assign(P.phones, more); for (const n of ['splitA', 'splitB']) P.phones.split ? P.lit.add(n) : P.lit.delete(n); booth.phones(P.phones) }

  /* ------- knobs and faders */
  const fxPlaces = gear.mixer.effects.map((name, k) => [effects.findIndex(e => e.name === name), k / 13]).filter(([k]) => k >= 0)
  function read(k) {
    const { name: n, deck } = k
    if (deck !== 'mix') return n === 'tempo' ? deck < 2 ? faderOf(speed(deck), P.decks[deck].range) : own().get('tempo' + deck) ?? .5 : own().get(deck + n) ?? k.rest
    if (n in engine) return level(s(), engine[n], now())
    if (n === 'depth') return depth.get()
    if (n === 'fxkind') return own().get(n) ?? fxPlaces.find(([e]) => e === fx().kind)?.[1] ?? 0
    return own().get(n) ?? k.rest ?? (k.kind === 'fader' ? 0 : .5)
  }
  function write(k, v, done) {
    const { name: n, deck } = k
    v = max(0, min(1, v))
    if (deck !== 'mix') {
      if (n !== 'tempo') { own().set(deck + n, v); return say(nameOf(k) + '　' + reading(n, v) + later) }
      if (deck > 1) { own().set('tempo' + deck, v); return void empty(deck) }
      if (abs(v - .5) < .012) v = .5
      return goTempo(deck, rateOf(v, P.decks[deck].range))
    }
    if (n in engine) {
      if (/^(high|mid|low)|cross/.test(n) && abs(v - .5) < .03 || n.startsWith('color') && (own().get('centerlock') ?? 2) > 0 && abs(v - .5) < .05) v = .5
      turnTo(engine[n], v)
      return say(nameOf(k) + '　' + reading(n, v))
    }
    if (n === 'depth') { depth.set(v); return say(nameOf(k) + '　' + round(v * 100) + '%') }
    if (n === 'fxkind') {
      own().set(n, done ? nearest(fxPlaces, v)[1] : v)
      const [kind, at] = nearest(fxPlaces, v), wish = gear.mixer.effects[round(v * 13)]
      if (kind !== fx().kind) fxSet({ kind, v: effects[kind].first })
      if (done) own().delete(n)
      return say('BEAT FX　' + (round(v * 13) === round(at * 13) || done ? effects[kind].name : wish + later))
    }
    if (n.startsWith('input')) { own().set(n, done ? nearest(inputs, v)[1] : v); return say(nameOf(k) + '　' + reading(n, v) + later) }
    if (/^(high|mid|low|color)|^booth(hi|low)|^mich|^miclow/.test(n) && abs(v - .5) < .03) v = .5
    own().set(n, v)
    if (n === 'mixA' || n === 'levelA' || n === 'mixB' || n === 'levelB') {
      const what = n.startsWith('mix') ? 'mix' : 'level'
      own().set(what + 'A', v); own().set(what + 'B', v)
      phones({ [what]: v })
      return say(nameOf(k) + '　' + (what === 'mix' ? 'CUE ' + round((1 - v) * 100) + '・MASTER ' + round(v * 100) + (P.phones.split ? '（MONO SPLIT を切ると効きます）' : '') : round(v * 100) + '%'))
    }
    say(nameOf(k) + '　' + reading(n, v) + (/[34]$/.test(n) ? '　（3・4番は3段目から）' : later))
  }
  const usual = k => k.name in engine ? k.name.startsWith('vol') ? .85 : .5 : k.name === 'depth' ? .6 : k.name === 'tempo' ? .5 : k.rest ?? 0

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
      if (twice && k.name !== 'fxkind') { write(k, usual(k), true); tapped.k = null; start.move = () => {}; return }
      let v = read(k)
      const long = k.kind === 'fader' ? 2 * (k.upright ? box[3] : box[2]) * k.share : 150
      say(nameOf(k) + '　' + (k.name === 'tempo' ? ranges[P.decks[i].range]?.[2] : reading(k.name, v)))
      start.move = (dx, dy) => { v = max(-.05, min(1.05, v + (k.kind === 'knob' ? dx - dy : k.upright ? -dy : dx) / long)); write(k, v) }
      start.up = () => { if (hypot(start.last[0] - start.x, start.last[1] - start.y) > 2) write(k, v, true) }
    } else if (k.kind === 'switch') {
      const go = v => { const n = nameOf(k); own().set(k.name, v); say(n + '　' + ({ assign: ['A', 'THRU', 'B'], centerlock: ['OFF', '', 'ON'], eqcurve: ['ISO', '', 'EQ'], insertsource: ['RETURN', '', 'USB'] }[k.name.replace(/\d/, '')]?.[v] ?? v + 1) + (k.name === 'centerlock' ? '' : later)) }
      const old = own().get(k.name) ?? (k.name === 'centerlock' ? 2 : k.on)
      go(k.two ? 2 - old : (old + 1) % 3)
    } else if (k.kind === 'lever') {
      const p = P.decks[i], y = (e.clientY - box[1]) / box[3], go = y < -.33 ? 0 : y > .33 ? 2 : 1
      p.lever = go
      say('向きのレバー　' + ['SLIP REV', 'FWD', 'REV'][go] + (go === 1 ? '' : later))
      if (!go) start.up = () => { p.lever = 1 }
    } else if (k.kind === 'pad') {
      const go = x => padTouch(max(0, min(7, Math.floor(((x - box[0]) / box[2] / 2 + .5) * 8))))
      go(e.clientX)
      start.move = (dx, dy, ev) => go(ev.clientX)
      start.up = padLift
    } else if (k.kind === 'dial') dial(i, start)
    else if (k.kind === 'screen') screen(i, start, box)
    else if (k.kind === 'jog') jog(i, start, box, e)
  }
  function dial(i, start) {
    let sum = 0, far = 0
    start.move = (dx, dy) => { sum += dx - dy; far += abs(dx) + abs(dy); unit().spin(i, (dx - dy) / 40); while (abs(sum) > 20) { const by = sum > 0 ? 1 : -1; sum -= by * 20; if (i < 2) { if (!P.decks[i].browse) browse(i, true); select(i, by) } else empty(i) } }
    start.up = () => { if (far > 8) return; const b = i < 2 ? P.decks[i].browse : null; b ? load(i, rows(i)[b.sel].i) : browse(i, true) }
  }
  // The screen: the list of songs, or the strip with the whole song.
  function screen(i, start, box) {
    const p = look(i), u = (start.x - box[0]) / box[2] / 2 + .5, v = (start.y - box[1]) / box[3] / 2 + .5
    if (i > 1) return empty(i)
    if (p.browse) { const top = listTop(p.browse.sel), row = Math.floor((v - 48 / 320) / (34 / 320)); if (row < 0 || row > 7 || top + row >= songs.length) return; if (p.browse.sel === top + row) return load(i, rows(i)[top + row].i); p.browse.sel = top + row; return say('もう一度さわると入ります　' + songs[rows(i)[top + row].i].label) }
    if (!has(i)) return browse(i, true)
    if (v < .85 || empty(i)) return
    const go = u => { const held = [...active.values()].find(a => a.k.deck === i && a.k.kind === 'jog' && a.seek); if (!held && runs(s(), i, now())) return say('全体の波形　止めているか、円盤を押さえている間に動かせます'); const ms = max(0, min(1, (u - 20 / 512) / (472 / 512))) * songs[s().decks[i].song].long; held ? held.seek(ms) : hand([stand(s(), i, now(), ms)]) }
    go(u)
    start.move = (dx, dy, ev) => go((ev.clientX - box[0]) / box[2] / 2 + .5)
  }
  function jog(i, start, box, e) {
    if (empty(i)) return
    const p = look(i), angle = ev => atan2((ev.clientY - box[1]) / box[3], (ev.clientX - box[0]) / box[2]), top = hypot((e.clientX - box[0]) / box[2], (e.clientY - box[1]) / box[3]) < start.k.inner, on = () => runs(s(), i, now())
    let last = angle(e), when = performance.now()
    const turned = ev => { const a = angle(ev); let by = a - last; by -= round(by / 2 / PI) * 2 * PI; last = a; return by }
    if (p.adjust && ringOf(s(), i, grid(i))) { start.move = (dx, dy, ev) => { const by = turned(ev); unit().spin(i, 0, by); if (p.adjust) { p.adjust.until = now() + 10000; hand([edge(s(), i, now(), grid(i), p.adjust.which, by / 2 / PI)]) } }; return }
    if (on() && !(p.vinyl && top)) {
      say(p.vinyl ? '円盤の外側　回すと速さが少し変わります' : '円盤（CDJ）　回すと速さが少し変わります')
      start.move = (dx, dy, ev) => { const by = turned(ev), t = performance.now(), dt = max(8, t - when); when = t; unit().spin(i, 0, by); bend(i, by / dt * 60) }
      start.up = () => calm(i)
      return
    }
    // The hand is on the top: the song stands still under it, and moves with it.
    let pos = place(s(), i, now(), grid(i)), told = 0
    const ran = on()
    hand([['h', round(now()), i, pos]])
    start.seek = ms => { pos = ms; booth.act([['h', round(now()), i, round(pos * 10) / 10]]) }
    start.move = (dx, dy, ev) => {
      pos = max(0, min(songs[s().decks[i].song].long, pos + turned(ev) / 2 / PI * turnMs))
      if (performance.now() - told < 13) return
      told = performance.now()
      booth.act([['h', round(now()), i, round(pos * 10) / 10]])
    }
    start.up = () => booth.act([ran && p.slip ? ['h', round(now()), i, null] : settle(s(), i, now(), grid(i), pos)])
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
    for (const i of [0, 1, 2, 3]) { const p = look(i); if (p.adjust && (now() > p.adjust.until || !s().decks[i]?.len)) p.adjust = null; if (p.mark && !s().decks[i]?.len) p.mark = null }
  }
  return {
    panel: P, down, move, up, tick, rows, select, active,
    // The wheel of the mouse over something: a small turn.
    wheel(k, by) { if (k.kind === 'knob' || k.kind === 'fader') write(k, read(k) + by * .03, true); else if (k.kind === 'dial') { unit().spin(k.deck, by * .3); if (k.deck < 2) { if (!P.decks[k.deck].browse) browse(k.deck, true); select(k.deck, -by) } } else return false; return true },
    drop() { for (const id of [...active.keys()]) up({ pointerId: id }) },
  }
}
// The first row of the list that is shown when row sel is chosen; eight are seen.
export const listTop = sel => max(0, min(songs.length - 8, sel - 3))
