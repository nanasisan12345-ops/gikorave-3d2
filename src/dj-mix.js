// What four record players and a mixer do, as plain sums. The same lines run in the sound thread, in
// the page, and in the town server; whoever has the same events hears and sees the same.
//
// Time is the time of the town in milliseconds. An event is a small list that begins with its kind
// and its time. Nothing depends on what was heard before: where a record stands follows from the
// last event about it alone, so somebody who comes in late is right from the first moment.
//
//   c, t, beat, bpm, to, ms         the common beat; from bpm to `to` within ms
//   d, t, deck, song, m, p, k, r, a, len, ms
//        m 0: stands at p (ms of the song)
//        m 1: runs with the common beat, k beats ahead of it (SYNC)
//        m 2: runs by itself from p at rate r; below nothing it runs backwards
//        a, len: a loop, in beats (m 1) or ms (m 2); len 0: none
//        ms: so long it takes to stop (it comes to rest at p) or to get going; -1: it stands, and the
//        spot under the needle goes on sounding, as a CD player does; may be missing
//   h, t, deck, p                   a hand moves the record to p; p null: it lets go
//   D, H                            the same two for the outer players, 2 and 3: pages from before there
//                                   were four pass over them
//   m, t, which, v, ms              a knob or fader goes to v within ms
//   n, t, which, v, ms              the same for those that came later: pages that are still open
//                                   know nothing of them and pass over it
//   s, t, which, v                  a switch stands at 0, 1 or 2; the inputs have seven places, 'filter'
//                                   says which SOUND COLOR FX is on (src/dj-color.js, 0: none), 'lead' which
//                                   player is the sync MASTER; then what the UTILITY pages set for the output
//   g, t, deck, o                   the beatgrid of the song on this deck lies o beats later than it was
//                                   measured (from -2 to 2); another song begins at 0 again
//   k, t, deck, mt, shift           MASTER TEMPO (0 or 1), and how many semitones the song is moved; another
//                                   song on the deck begins at 0 again
//   x, t, kind, v, to, on, depth, bands, ms, bpm, q, pad
//                                   BEAT FX (src/dj-fx.js): v in beats or per cent; to: CH SELECT, 0 and 1
//                                   channel 1 and 2, 2 MASTER, 3 and 4 channel 3 and 4, 5 CF.A, 6 CF.B, 7 MIC; bands 1 low + 2 mid + 4 high;
//                                   ms: TIME set by hand, 0: by the beat; bpm: from TAP, 0: AUTO; q: QUANTIZE;
//                                   pad: where the X-PAD was left (REVERB, MOBIUS), -1: untouched
//   f, t, 0                         the hall claps (1 to 3: pads of older pages, silent now)
//   p, t, auto, events              what the machine will do by itself; anything by hand calls it off
import table from '../assets/dj/songs.json' with { type: 'json' }
import { effects } from './dj-fx.js'
import { colors } from './dj-color.js'
import { keySync, shifted } from './dj-keys.js'

const { min, max, floor, round, abs, cos, PI } = Math
export const songs = table
// (The last one was an echo until BEAT FX came. It keeps its place for pages that are still open.)
export const knobs = ['cross', 'volA', 'volB', 'highA', 'highB', 'midA', 'midB', 'lowA', 'lowB', 'filterA', 'filterB', 'spare', 'trimA', 'trimB', 'master', ...['vol', 'high', 'mid', 'low', 'filter', 'trim'].flatMap(n => [n + 'C', n + 'D']), 'param', 'balance']
export const at = Object.fromEntries(knobs.map((n, i) => [n, i]))
// Channels 3 and 4 wait with their faders down.
export const rest = knobs.map(n => /^vol[AB]/.test(n) ? .85 : /^vol|spare/.test(n) ? 0 : /^trim/.test(n) ? .6 : n === 'master' ? .72 : .5)
// The knob of a channel, 0 to 3.
export const chan = (name, i) => at[name + 'ABCD'[i]]
// The event for a knob.
export const knob = (t, which, v, ms = 0) => [which < 12 ? 'm' : 'n', round(t), which, v, round(ms)]
// EQ CURVE (isolator or equalizer), the curves of the faders, where the two channels lie on the
// crossfader (A, THRU, B), and what the colour knobs do.
export const switches = ['eqcurve', 'fadercurve', 'crosscurve', 'assign1', 'assign2', 'filter', 'assign3', 'assign4', 'input1', 'input2', 'input3', 'input4', 'lead', 'att1', 'att2', 'att3', 'att4', 'mono', 'masteratt', 'limiter'], usual = [0, 1, 1, 0, 2, 1, 0, 2, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 1]
export const COLOR = 5
const assign = [3, 4, 6, 7], input = 8, LEAD = 12
// How far down a player or the mixer sends its sound (0, -3 to -12 dB), one ear for both, and where the
// PEAK LIMITER holds the output (0: off).
export const ATT = 13, MONO = 17, MASTERATT = 18, LIMITER = 19, attGain = v => 10 ** (-3 * v / 20), ceiling = v => v ? 10 ** (-3 * (v - 1) / 20) : Infinity
const most = switches.map(n => n === 'lead' ? 3 : /^input/.test(n) ? 6 : n === 'filter' ? colors.length - 1 : /att|limiter/.test(n) ? 4 : n === 'mono' ? 1 : 2)
// Where a channel lies on the crossfader, and whether anything comes in: the players hang on DIGITAL and LINE.
export const side3 = (s, i) => s.sw?.[assign[i]] ?? usual[assign[i]]
export const open = (s, i) => { const v = s.sw?.[input + i] ?? 3; return v === 2 || v === 3 }
// The channels CH SELECT means.
export const chosen = (s, to) => to < 2 ? [to] : to === 2 ? [0, 1, 2, 3] : to < 5 ? [to - 1] : to < 7 ? [0, 1, 2, 3].filter(i => side3(s, i) === (to === 5 ? 0 : 2)) : []
export const slowest = 60, fastest = 200
const clamp = (v, a, b) => max(a, min(b, v))

/* ------- the common beat */
export function beatAt(c, t) {
  const u = (t - c.t) / 60000, T = c.ms / 60000
  if (u <= 0 || !T) return c.beat + (u > 0 ? c.to : c.bpm) * u
  return u < T ? c.beat + c.bpm * u + (c.to - c.bpm) * u * u / 2 / T : c.beat + (c.bpm + c.to) / 2 * T + c.to * (u - T)
}
export const bpmAt = (c, t) => c.ms && t < c.t + c.ms ? c.bpm + (c.to - c.bpm) * max(0, t - c.t) / c.ms : c.to
export function timeOf(c, beat) {
  let t = c.t
  for (let i = 0; i < 8; i++) t += (beat - beatAt(c, t)) / bpmAt(c, t) * 60000
  return t
}

/* ------- the beats of a song: one number each, straight on before the first and after the last */
export function gridOf(steps) {
  const g = new Float64Array(steps.length)
  let s = 0
  steps.forEach((v, i) => { g[i] = s += v })
  return g
}
export function msOf(g, b) {
  const i = clamp(floor(b), 0, g.length - 2)
  return g[i] + (g[i + 1] - g[i]) * (b - i)
}
export function beatOf(g, ms) {
  let a = 0, b = g.length - 1
  while (b - a > 1) { const m = a + b >> 1; g[m] <= ms ? a = m : b = m }
  return a + (ms - g[a]) / (g[a + 1] - g[a])
}
// back: it runs backwards and comes in again at the end.
export const turn = (v, a, len, back) => !len ? v : v >= a + len ? a + (v - a) % len : back && v < a ? a + len - (a - v) % len : v

/* ------- the state */
export const empty = () => ({ song: -1, m: 0, t: 0, p: 0, k: 0, r: 1, a: 0, len: 0, ms: 0, hand: null })
export const noFx = () => ({ kind: 1, v: effects[1].first, to: 2, on: 0, depth: .6, bands: 7, from: 0, ms: 0, bpm: 0, q: 1, pad: -1 })
export const fresh = () => ({ clock: { t: 0, beat: 0, bpm: 126, to: 126, ms: 0 }, decks: [empty(), empty(), empty(), empty()], mix: rest.map(v => [v, v, 0, 0]), sw: [...usual], plan: [], auto: 0, past: [], fx: noFx(), key: [[0, 0], [0, 0], [0, 0], [0, 0]], grid: [0, 0, 0, 0] })
// A state from before there were as many knobs and switches.
export function whole(s) { for (let i = s.mix.length; i < knobs.length; i++) s.mix.push([rest[i], rest[i], 0, 0]); s.sw ??= []; for (let i = s.sw.length; i < usual.length; i++) s.sw.push(usual[i]); while (s.decks.length < 4) s.decks.push(empty()); if (s.fx?.pad === undefined) s.fx = noFx(); s.key ??= []; while (s.key.length < 4) s.key.push([0, 0]); s.grid ??= [0, 0, 0, 0]; return s }
export const level = (s, i, t) => { const [a, b, from, ms] = s.mix[i]; return ms && t < from + ms ? a + (b - a) * max(0, t - from) / ms : b }
// Where the first bar of the song on a deck begins, as the DJ has its beatgrid.
export const barOf = (s, i) => songs[s.decks[i].song].bar + s.grid[i]
// Beats of the song that are under the needle when it runs with the common beat.
export const lockedBeat = (s, i, t) => turn(s.decks[i].k + beatAt(s.clock, t), s.decks[i].a, s.decks[i].len)
export function place(s, i, t, grid) {
  const d = s.decks[i], h = d.hand
  if (h) {
    if (t >= h.at(-1)[0]) return h.at(-1)[1]
    let j = h.length - 1
    while (j > 0 && h[j - 1][0] > t) j--
    if (!j) return h[0][1]
    const [a, p] = h[j - 1], [b, q] = h[j]
    return b > a ? p + (q - p) * (t - a) / (b - a) : q
  }
  // While it comes to rest or gets going it is so far from where it would be at full speed.
  const u = t - d.t, off = d.ms > 0 && u < d.ms ? d.r * (d.ms - max(0, u)) ** 2 / 2 / d.ms : 0
  if (d.m === 1) return msOf(grid, lockedBeat(s, i, t)) + off
  return d.m ? free(d, t) + off : d.p - off
}
// (Getting going costs half of its time.)
const free = (d, t) => turn(d.p + d.r * (t - d.t - max(0, d.ms ?? 0) / 2), d.a, d.len, d.r < 0)
export const runs = (s, i, t) => {
  const d = s.decks[i]
  if (!d.m || d.song < 0) return false
  if (d.m === 1) return lockedBeat(s, i, t) < songs[d.song].n - 1
  const p = free(d, t)
  return p < songs[d.song].long && (d.r >= 0 || p > 0)
}
// The crossfader of a DJ mixer: in the middle both are whole.
// curve 0: both are heard as soon as it leaves the end; 1: between; 2: one goes as the other comes.
export const side = (x, i, curve = 1) => { const v = i ? 1 - x : x; return curve === 0 ? min(1, (1 - v) / .06) : curve === 2 ? cos(v * PI / 2) : v <= .5 ? 1 : max(0, cos((v - .5) * PI)) }
export const cut = (s, i, t) => { const to = side3(s, i); return to === 1 ? 1 : side(level(s, 0, t), to / 2, s.sw?.[2]) }
// The channel fader. 0: loud only near the top; 1: evenly; 2: at once when it leaves the bottom.
export const faderGain = (v, curve = 1) => v ** [4, 2, 1][curve]
// Unity stands where the knobs rest; TRIM goes 9 dB beyond it.
export const trimGain = v => v <= .6 ? (v / .6) ** 2 : 10 ** (9 * (v - .6) / .4 / 20)
// HI, MID, LOW. Middle: as it is. Right: 6 dB more. Left: nothing at all, or with eq 26 dB less.
export const band = (v, eq) => v > .5 ? 10 ** ((v - .5) * 12 / 20) : eq ? 10 ** ((v - .5) * 52 / 20) : (v * 2) ** 1.6
export const masterGain = v => (v / .72) ** 2
export const loud = (s, i, t) => runs(s, i, t) && open(s, i) ? level(s, chan('vol', i), t) * cut(s, i, t) : 0
// The one that is heard most; if none is, the first that runs; -1: all stand.
export const heard = (s, t) => { let best = -1, most = 0; s.decks.forEach((_, i) => { const v = loud(s, i, t); if (v > most) { most = v; best = i } }); return best >= 0 ? best : s.decks.findIndex((_, i) => runs(s, i, t)) }
// The sync MASTER. When it stops or gets another song, one of the others that run takes over.
export const lead = (s, t) => { const l = s.sw[LEAD]; if (runs(s, l, t)) return l; const h = heard(s, t); return h < 0 ? l : h }

/* ------- keys */
// Does the song keep its pitch whatever its speed?
export const kept = (s, i) => !!(s.key[i][0] || s.key[i][1])
// The key one hears. Without MASTER TEMPO it goes with the speed.
export function keyAt(s, i, t) {
  const d = s.decks[i]
  if (d.song < 0) return null
  const { key } = songs[d.song]
  return shifted(key, kept(s, i) ? s.key[i][1] : round(12 * Math.log2(clamp(d.m || d.r > .3 ? abs(rateNow(s, i, t)) : 1, .25, 4))))
}
export const keyEvent = (t, i, mt, shift = 0) => ['k', round(t), i, +mt, shift]
// KEY SYNC: the nearest key that goes with that of the MASTER; null: there is nobody to follow.
export function followKey(s, i, t) {
  const l = lead(s, t), k = l === i ? null : keyAt(s, l, t)
  return k === null || s.decks[i].song < 0 ? null : keyEvent(t, i, 1, keySync(songs[s.decks[i].song].key, k))
}

export function apply(s, e) {
  const t = e[1], kind = e[0] === 'D' ? 'd' : e[0] === 'H' ? 'h' : e[0]
  if (kind === 'c') s.clock = { t, beat: e[2], bpm: e[3], to: e[4], ms: e[5] }
  else if (kind === 'd') {
    const [, , i, song, m, p, k, r, a, len, ms = 0] = e
    if (song !== s.decks[i].song) { s.key[i] = [s.key[i][0], 0]; s.grid[i] = 0 }
    if (song >= 0 && song !== s.decks[i].song) s.past = [...s.past.filter(n => n !== song), song].slice(-9)
    s.decks[i] = { song, m, t, p, k, r, a, len, ms, hand: null }
    s.sw[LEAD] = lead(s, t)
  } else if (kind === 'h') {
    const d = s.decks[e[2]]
    d.hand = e[3] === null ? null : [...(d.hand ?? []).slice(-5), [t, e[3]]]
  } else if (kind === 'k') s.key[e[2]] = [e[3], e[4]]
  else if (kind === 'g') s.grid[e[2]] = e[3]
  else if (kind === 's') s.sw[e[2]] = e[3]
  else if (kind === 'm' || kind === 'n') s.mix[e[2]] = [e[4] ? level(s, e[2], t) : e[3], e[3], t, e[4]]
  else if (kind === 'x') {
    const [, , k, v, to, on, depth, bands, ms, bpm, q, pad] = e, o = s.fx
    // A roll keeps the piece it has when its length changes.
    const from = on && !(o.on && o.kind === k && o.to === to) ? t : o.from
    s.fx = { kind: k, v, to, on, depth, bands, from, ms, bpm, q, pad }
  } else if (kind === 'p') { s.auto = e[2]; s.plan = e[3] }
  return s
}
// Everything the machine had planned until now.
export function reach(s, t, told) {
  while (s.plan.length && s.plan[0][1] <= t) { const e = s.plan[0]; s.plan = s.plan.slice(1); apply(s, e); told?.(e) }
  return s
}

// Events that are not due yet wait here. Those who listen are half a second behind, so what
// happened at the booth has always arrived when its turn comes.
export class Timeline {
  // (The sound thread knows no structuredClone.)
  constructor(state = fresh()) { this.s = whole(JSON.parse(JSON.stringify(state))); this.next = [] }
  add(list) { for (const e of list) { let i = this.next.length; while (i && this.next[i - 1][1] > e[1]) i--; this.next.splice(i, 0, e) } }
  to(t, told) {
    while (this.next.length && this.next[0][1] <= t) { const e = this.next.shift(); reach(this.s, e[1], told); apply(this.s, e); told?.(e) }
    return reach(this.s, t, told)
  }
}

/* ------- moves of the hands, as events */
// ms is written only where it is needed: a move by hand ends whatever was under way.
export const deckEvent = (t, i, d, ms = 0) => [i < 2 ? 'd' : 'D', round(t), i, d.song, d.m, d.p, d.k, d.r, d.a, d.len, ...(ms ? [ms] : [])]
export const grip = (t, i, p) => [i < 2 ? 'h' : 'H', round(t), i, p]
export const isDeck = e => e[0] === 'd' || e[0] === 'D'
// How fast a record runs beside its own mean tempo.
export const rateNow = (s, i, t) => { const d = s.decks[i]; return d.m === 1 ? bpmAt(s.clock, t) / songs[d.song].tempo : d.r }
// A song in step has its first beat of a bar where the common beat has one: at multiples of four.
export const near = (s, i, b, t) => { const bar = barOf(s, i); return bar + 4 * round((b - beatAt(s.clock, t) - bar) / 4) }
const other = (s, i, t) => s.decks.some((d, j) => j !== i && d.m === 1 && runs(s, j, t))
export const load = (s, i, song, t) => deckEvent(t, i, { ...empty(), song, p: 0, k: songs[song].cue[0] })
// Sets the needle on a beat. A standing record waits there; a running one jumps in step.
export function jump(s, i, b, t, grid) {
  const d = s.decks[i]
  if (d.m === 1) return deckEvent(t, i, { ...d, k: near(s, i, b, t), len: 0 })
  return deckEvent(t, i, { ...d, p: msOf(grid, b), len: 0 })
}
export function start(s, i, t, grid, sync = true) {
  const d = s.decks[i], b = beatOf(grid, d.p)
  if (!sync || d.r < 0) return [deckEvent(t, i, { ...d, m: 2, len: 0 })]
  if (other(s, i, t)) return [deckEvent(t, i, { ...d, m: 1, k: near(s, i, b, t), len: 0 })]
  // The first record gives the beat, at the speed its fader stands at.
  const bar = barOf(s, i), tempo = clamp(songs[d.song].tempo * d.r, slowest, fastest)
  return [['c', round(t), b - bar, tempo, tempo, 0], deckEvent(t, i, { ...d, m: 1, k: bar, len: 0 })]
}
// ms: it runs down within that time; -1: it stands and the spot goes on sounding.
export function stop(s, i, t, grid, ms = 0) {
  const r = rateNow(s, i, t), p = place({ ...s, decks: s.decks.map(d => ({ ...d, hand: null })) }, i, t, grid)
  return deckEvent(t, i, { ...s.decks[i], m: 0, r, p: p + r * max(0, ms) / 2, len: 0 }, ms)
}
// The songs breathe: here and there one runs a few BPM beside its own mean. What counts for the
// hands is the tempo at the needle.
export const tempoNow = (g, b) => { const a = clamp(floor(b) - 4, 0, g.length - 10); return 8 / (g[a + 8] - g[a]) * 60000 }
export function sync(s, i, t, grid, on) {
  const d = s.decks[i]
  if (!d.m || (d.m === 1) === on) return []
  const p = place(s, i, t, grid), b = beatOf(grid, p), bar = barOf(s, i)
  if (!on) return [deckEvent(t, i, { ...d, m: 2, p, r: bpmAt(s.clock, t) / tempoNow(grid, b), len: 0 })]
  if (other(s, i, t)) return [deckEvent(t, i, { ...d, m: 1, k: near(s, i, b, t), len: 0 })]
  const bpm = clamp(tempoNow(grid, b) * abs(d.r), slowest, fastest)
  return [['c', round(t), b - bar, bpm, bpm, 0], deckEvent(t, i, { ...d, m: 1, k: bar, len: 0 })]
}
// This one is the MASTER from now on. If it ran by itself the common beat becomes its own, and those
// in step go over to it.
export function takeLead(s, i, t, grid) {
  const d = s.decks[i], out = [flip(t, LEAD, i)]
  if (d.m !== 2 || d.r <= 0 || !runs(s, i, t)) return out
  const b = beatOf(grid, place(s, i, t, grid)), bar = barOf(s, i), bpm = clamp(tempoNow(grid, b) * d.r, slowest, fastest), c = ['c', round(t), b - bar, bpm, bpm, 0], a = d.len ? beatOf(grid, d.a) : 0
  const next = { ...s, clock: { t: c[1], beat: c[2], bpm, to: bpm, ms: 0 } }
  s.decks.forEach((x, j) => { if (j === i || x.m !== 1 || !runs(s, j, t)) return; const v = lockedBeat(s, j, t); out.push(deckEvent(t, j, { ...x, k: x.len ? round(v - c[2] - s.grid[j]) + s.grid[j] : near(next, j, v, t) })) })
  return [out[0], c, ...out.slice(1), deckEvent(t, i, { ...d, m: 1, k: bar, a, len: d.len ? beatOf(grid, d.a + d.len) - a : 0 })]
}
// Before i goes in step: a MASTER that runs by itself gives the common beat first. gridAt: the beats of a deck.
export function tie(s, i, t, gridAt) {
  const l = lead(s, t), d = s.decks[l]
  if (l === i || d.m !== 2 || d.hand || d.r < .3 || !runs(s, l, t) || !gridAt(l)) return []
  return takeLead(s, l, t, gridAt(l))
}
// INST. DOUBLES: the song of the MASTER, from exactly where it is.
export function doubles(s, i, t, grid) {
  const l = lead(s, t), d = s.decks[l]
  if (l === i || d.song < 0) return null
  return deckEvent(t, i, { ...d, p: d.m === 1 ? d.p : max(0, place(s, l, t, grid)) }, d.m ? 0 : min(0, d.ms))
}
// The tempo fader: for songs in step it moves the common beat, else only this record.
export function tempo(s, i, t, v, grid) {
  const d = s.decks[i]
  if (d.m === 1) return ['c', round(t), beatAt(s.clock, t), clamp(v, slowest, fastest), clamp(v, slowest, fastest), 0]
  return rate(s, i, t, v / tempoNow(grid, beatOf(grid, place(s, i, t, grid))), grid)
}
// r: how fast; the direction stays.
export const rate = (s, i, t, r, grid) => deckEvent(t, i, { ...s.decks[i], p: place(s, i, t, grid), r: s.decks[i].r < 0 ? -clamp(r, .005, 2) : clamp(r, 0, 2) })
export function loop(s, i, t, beats, grid) {
  const d = s.decks[i], o = s.grid[i], line = b => floor(b - o + .15) + o
  if (!d.m) return null
  if (d.m === 1) {
    const b = lockedBeat(s, i, t), k = b - beatAt(s.clock, t)
    if (!beats) return deckEvent(t, i, { ...d, k: near(s, i, b, t), len: 0 })
    // A longer or shorter one keeps its beginning; a new one begins with this beat.
    return deckEvent(t, i, d.len ? { ...d, k: d.k, len: beats } : { ...d, k: round(k - o) + o, a: line(b), len: beats })
  }
  const p = place(s, i, t, grid), b = line(beatOf(grid, p)), a = d.len ? d.a : msOf(grid, b)
  return deckEvent(t, i, beats ? { ...d, p, a, len: msOf(grid, beatOf(grid, a) + beats) - a } : { ...d, p, len: 0 })
}
export const fxEvent = (s, t, more) => { const f = { ...s.fx, ...more }; return ['x', round(t), f.kind, f.v, f.to, f.on, f.depth, f.bands, f.ms, f.bpm, f.q, f.pad] }
export const flip = (t, which, v) => ['s', round(t), which, v]
// The beatgrid moves by some beats. What runs in step is brought to its new lines; the MASTER goes on as it
// is, and the others follow it.
export function moveGrid(s, i, t, by) {
  const d = s.decks[i], o = ((s.grid[i] + by + 2) % 4 + 4) % 4 - 2, out = [['g', round(t), i, o]]
  if (d.m !== 1) return out
  if (lead(s, t) === i) { const v = bpmAt(s.clock, t); out.push(['c', round(t), beatAt(s.clock, t) - by, v, v, 0]) }
  return [...out, deckEvent(t, i, { ...d, k: d.k + by })]
}
// When the DJ has gone nothing may hang: hands off the records, loops run on, forwards, no effect,
// and it can be heard.
export function letGo(s, t) {
  const out = []
  s.decks.forEach((d, i) => {
    if (d.hand) out.push(grip(t, i, null))
    if (d.m === 1 && d.len) { const b = lockedBeat(s, i, t); out.push(deckEvent(t, i, { ...d, k: near(s, i, b, t), len: 0 })) }
    if (d.m === 2 && (d.len || d.r < .5)) out.push(deckEvent(t, i, { ...d, p: max(0, free(d, t)), r: abs(d.r) < .5 ? 1 : abs(d.r), len: 0 }))
    if (!d.m && d.ms < 0) out.push(deckEvent(t, i, d))
    if (level(s, chan('trim', i), t) < .2) out.push(knob(t, chan('trim', i), rest[at.trimA], 600))
  })
  if (level(s, at.master, t) < .4) out.push(knob(t, at.master, rest[at.master], 600))
  if (s.fx?.on) out.push(fxEvent(s, t, { on: 0 }))
  for (let i = ATT; i < LIMITER; i++) if (s.sw[i]) out.push(flip(t, i, 0))
  if (level(s, at.balance, t) !== .5) out.push(knob(t, at.balance, .5, 600))
  return out
}

/* ------- おまかせ: the next mix, from beginning to end */
// It works with the two inner players. From an outer one it goes to the inner one that is free, or less loud.
export const partner = (s, a, t) => a < 2 ? 1 - a : +(runs(s, 0, t) && (!runs(s, 1, t) || loud(s, 1, t) < loud(s, 0, t)))
export function nextSong(s, t, tempo, not = []) {
  const free = songs.map((_, i) => i).filter(i => !not.includes(i) && !s.past.includes(i)), pick = (free.length ? free : songs.map((_, i) => i).filter(i => !not.includes(i)))
    .sort((a, b) => abs(songs[a].tempo - tempo) - abs(songs[b].tempo - tempo)).slice(0, 4)
  return pick[floor(t / 977) % pick.length]
}
// now: begin with the next bar. keep: the record that already lies there is used, from beat `from`.
// song: this one shall come.
export function blend(s, t, { now = false, keep = false, from: begin = null, song: wish = -1 } = {}) {
  t = round(t)
  const a = heard(s, t), out = []
  const set = (time, i, v, ms = 0) => out.push(knob(time, i, v, ms))
  // A channel has to lie on its side of the crossfader, and the player has to come in.
  const lay = (j, to, time = t) => { if (side3(s, j) !== to) out.push(flip(time, assign[j], to)); if (!open(s, j)) out.push(flip(time, input + j, usual[input])) }
  if (level(s, at.master, t) < .2) set(t, at.master, rest[at.master], 300)
  if (a < 0) {
    // Nothing is heard: put a record on and go.
    const lies = keep ? s.decks.slice(0, 2).findIndex(d => d.song >= 0 && !d.m) : -1, i = max(0, lies), song = lies < 0 ? nextSong(s, t, bpmAt(s.clock, t)) : s.decks[i].song, { tempo, bar, cue } = songs[song], o = lies < 0 ? 0 : s.grid[i], go = t + 1800
    knobs.forEach((_, j) => { if (j && j !== at.master && level(s, j, t) !== rest[j]) set(t, j, rest[j], 200) })
    set(t, 0, i, 200)
    lay(i, i * 2)
    out.push(load(s, i, song, t), ['c', go, cue[0] - bar, tempo, tempo, 0], deckEvent(go, i, { ...empty(), song, m: 1, k: bar + o }))
    return out.sort((x, y) => x[1] - y[1])
  }
  const b = partner(s, a, t), d = s.decks[a], from = songs[d.song], beat = lockedBeat(s, a, t), here = beatAt(s.clock, t)
  if (d.m !== 1) return []
  const full = runs(s, b, t), lies = keep && !full && s.decks[b].song >= 0 && s.decks[b].song !== d.song, song = lies ? s.decks[b].song : wish >= 0 ? wish : nextSong(s, t, bpmAt(s.clock, t), [d.song]), to = songs[song]
  // From where to where, in common beats. A song past its place for leaving goes at once.
  const k = d.len ? near(s, a, beat, t) : d.k, soon = 4 * Math.ceil((here + (lies ? 1 : full ? 9 : 5)) / 4)
  const S = now ? soon : max(soon, from.out - k), room = from.n - 2 - k - S, L = room >= 40 ? 32 : room >= 20 ? 16 : room >= 12 ? 8 : 4
  const when = beats => timeOf(s.clock, beats), low = x => chan('low', x), len = when(S + L) - when(S)
  if (d.len) out.push(deckEvent(t, a, { ...d, k, len: 0 }))
  if (d.hand) out.push(grip(t, a, null))
  // Another song still runs there: it goes down first, and only then makes room.
  const glide = full ? 1400 : 200, free = full ? t + 1500 : t
  lay(b, b * 2, free)
  // The one that is heard changes sides only when the crossfader is there; on THRU it is heard all the way.
  if (side3(s, a) !== 2 - b * 2) out.push(flip(t, assign[a], 1), flip(t + glide + 40, assign[a], 2 - b * 2))
  if (!open(s, a)) out.push(flip(t, input + a, usual[input]))
  if (full) set(t, chan('vol', b), 0, 1400)
  if (!lies) out.push(load(s, b, song, free))
  // The one that comes: whole, but without bass, and still on the closed side of the fader.
  for (const n of ['vol', 'high', 'mid', 'filter', 'trim']) set(free, chan(n, b), rest[chan(n, 0)], 150)
  for (const n of ['vol', 'high', 'mid', 'filter', 'low', 'trim']) if (level(s, chan(n, a), t) !== rest[chan(n, 0)]) set(t, chan(n, a), rest[chan(n, 0)], 900)
  if (level(s, at.spare, t)) set(t, at.spare, 0, 400)
  set(free, low(b), 0, 100)
  set(t, 0, 1 - b, glide)
  const o = lies ? s.grid[b] : 0, first = o + (lies && begin !== null && begin < to.n - 80 ? to.bar + 4 * max(0, round((begin - to.bar) / 4)) : to.cue[0])
  out.push(deckEvent(when(S), b, { ...empty(), song, m: 1, k: first - S }))
  set(when(S), 0, .5, len / 2)
  // The bass changes hands on one beat, never both together.
  const M = S + L / 2
  set(when(M) - 20, low(a), 0, 60)
  set(when(M) - 20, low(b), .5, 60)
  set(when(M) + len / 8, 0, b, len * 3 / 8 - 30)
  const end = when(S + L), T = to.tempo, now2 = bpmAt(s.clock, end), ramp = 32 / ((now2 + T) / 2) * 60000
  out.push(deckEvent(end + 40, a, { ...empty(), song: d.song, p: 0 }))
  set(end + 80, low(a), .5, 0)
  if (a > 1) { set(end + 80, chan('vol', a), 0); out.push(flip(end + 80, assign[a], usual[assign[a]])) }
  // Whatever else is running goes with the one that leaves.
  s.decks.forEach((x, j) => { if (j === a || j === b || !runs(s, j, t)) return; set(when(S), chan('vol', j), 0, len); out.push(deckEvent(end + 40, j, { ...empty(), song: x.song, p: 0 })); set(end + 80, chan('vol', j), rest[chan('vol', j)]) })
  out.push(['c', round(end) + 90, beatAt(s.clock, round(end) + 90), now2, T, round(ramp)])
  return out.sort((x, y) => x[1] - y[1])
}

/* ------- what the server lets through */
const num = (v, a, b) => typeof v === 'number' && v >= a && v <= b
export function valid(e, now, planned = false) {
  if (!Array.isArray(e) || !Number.isInteger(e[1]) || e[1] < now - 5000 || e[1] > now + (planned ? 900000 : 3000)) return false
  const [as, , a, b, c, d, f, g, h, l, q = 0, z] = e, n = e.length, outer = as === 'D' || as === 'H', kind = outer ? as.toLowerCase() : as, deck = outer ? a === 2 || a === 3 : a === 0 || a === 1
  if (kind === 'c') return n === 6 && num(a, -1e5, 1e6) && num(b, slowest, fastest) && num(c, slowest, fastest) && Number.isInteger(d) && num(d, 0, 60000)
  if (kind === 'd') return (n === 10 || n === 11) && deck && Number.isInteger(q) && num(q, -1, 6000) && Number.isInteger(b) && num(b, -1, songs.length - 1) && [0, 1, 2].includes(c) && (b >= 0 || c === 0) && num(d, -2e4, 1e6) && Number.isFinite(f) && num(f, -1e6, 1e6) && num(g, -2, 2) && num(h, -2e4, 1e6) && (l === 0 || num(l, .05, 1e5))
  if (kind === 'h') return n === 4 && deck && (b === null || num(b, -2e4, 1e6))
  if (kind === 's') return n === 4 && Number.isInteger(a) && num(a, 0, switches.length - 1) && Number.isInteger(b) && num(b, 0, most[a])
  if (kind === 'g') return n === 4 && Number.isInteger(a) && num(a, 0, 3) && num(b, -2, 2)
  if (kind === 'k') return n === 5 && Number.isInteger(a) && num(a, 0, 3) && (b === 0 || b === 1) && Number.isInteger(c) && num(c, -12, 12)
  if (kind === 'm' || kind === 'n') return n === 5 && Number.isInteger(a) && num(a, kind === 'm' ? 0 : 12, kind === 'm' ? 11 : knobs.length - 1) && num(b, 0, 1) && Number.isInteger(c) && num(c, 0, 60000)
  if (kind === 'x') return n === 12 && Number.isInteger(a) && num(a, 0, effects.length - 1) && num(effects[a].steps.at(-1) < 0 ? abs(b) : b, 1 / 16, 100) && (h === 0 || num(h, 1, 32000)) && (l === 0 || num(l, 40, 300)) && (q === 0 || q === 1) && (z === -1 || num(z, 0, 1)) && Number.isInteger(c) && num(c, 0, 7) && (d === 0 || d === 1) && num(f, 0, 1) && Number.isInteger(g) && num(g, 0, 7)
  if (kind === 'f') return n === 3 && Number.isInteger(a) && num(a, 0, 3)
  if (kind === 'p') return !planned && n === 4 && (a === 0 || a === 1) && Array.isArray(b) && b.length <= 48 && b.every((x, i) => valid(x, now, true) && x[0] !== 'p' && (!i || x[1] >= b[i - 1][1]))
  return false
}
