// What two record players and a mixer do, as plain sums. The same lines run in the sound thread, in
// the page, and in the town server; whoever has the same events hears and sees the same.
//
// Time is the time of the town in milliseconds. An event is a small list that begins with its kind
// and its time. Nothing depends on what was heard before: where a record stands follows from the
// last event about it alone, so somebody who comes in late is right from the first moment.
//
//   c, t, beat, bpm, to, ms         the common beat; from bpm to `to` within ms
//   d, t, deck, song, m, p, k, r, a, len
//        m 0: stands at p (ms of the song)
//        m 1: runs with the common beat, k beats ahead of it (SYNC)
//        m 2: runs by itself from p at rate r
//        a, len: a loop, in beats (m 1) or ms (m 2); len 0: none
//   h, t, deck, p                   a hand moves the record to p; p null: it lets go
//   m, t, which, v, ms              a knob or fader goes to v within ms
//   x, t, kind, v, to, on, depth, bands
//                                   BEAT FX (src/dj-fx.js): v in beats or per cent; to 0 left, 1 right,
//                                   2 everything; bands 1 low + 2 mid + 4 high
//   f, t, 0                         the hall claps (1 to 3: pads of older pages, silent now)
//   p, t, auto, events              what the machine will do by itself; anything by hand calls it off
import table from '../assets/dj/songs.json' with { type: 'json' }
import { effects } from './dj-fx.js'

export const songs = table
// (The last one was an echo until BEAT FX came. It keeps its place for pages that are still open.)
export const knobs = ['cross', 'volA', 'volB', 'highA', 'highB', 'midA', 'midB', 'lowA', 'lowB', 'filterA', 'filterB', 'spare']
export const at = Object.fromEntries(knobs.map((n, i) => [n, i]))
export const rest = knobs.map((_, i) => i === 1 || i === 2 ? .85 : i === 11 ? 0 : .5)
export const slowest = 60, fastest = 200, pitch = .12
const { min, max, floor, round, abs, cos, PI } = Math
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
export const turn = (v, a, len) => len && v >= a + len ? a + (v - a) % len : v

/* ------- the state */
export const empty = () => ({ song: -1, m: 0, t: 0, p: 0, k: 0, r: 1, a: 0, len: 0, hand: null })
export const noFx = () => ({ kind: 1, v: effects[1].first, to: 2, on: 0, depth: .6, bands: 7, from: 0 })
export const fresh = () => ({ clock: { t: 0, beat: 0, bpm: 126, to: 126, ms: 0 }, decks: [empty(), empty()], mix: rest.map(v => [v, v, 0, 0]), plan: [], auto: 0, past: [], fx: noFx() })
export const level = (s, i, t) => { const [a, b, from, ms] = s.mix[i]; return ms && t < from + ms ? a + (b - a) * max(0, t - from) / ms : b }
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
  if (d.m === 1) return msOf(grid, lockedBeat(s, i, t))
  return d.m ? turn(d.p + d.r * (t - d.t), d.a, d.len) : d.p
}
export const runs = (s, i, t) => {
  const d = s.decks[i]
  return !!d.m && d.song >= 0 && (d.m === 1 ? lockedBeat(s, i, t) < songs[d.song].n - 1 : turn(d.p + d.r * (t - d.t), d.a, d.len) < songs[d.song].long)
}
// The crossfader of a DJ mixer: in the middle both are whole.
export const side = (x, i) => { const v = i ? 1 - x : x; return v <= .5 ? 1 : max(0, cos((v - .5) * PI)) }
export const loud = (s, i, t) => runs(s, i, t) ? level(s, 1 + i, t) * side(level(s, 0, t), i) : 0

export function apply(s, e) {
  const [kind, t] = e
  if (kind === 'c') s.clock = { t, beat: e[2], bpm: e[3], to: e[4], ms: e[5] }
  else if (kind === 'd') {
    const [, , i, song, m, p, k, r, a, len] = e
    if (song >= 0 && song !== s.decks[i].song) s.past = [...s.past.filter(n => n !== song), song].slice(-9)
    s.decks[i] = { song, m, t, p, k, r, a, len, hand: null }
  } else if (kind === 'h') {
    const d = s.decks[e[2]]
    d.hand = e[3] === null ? null : [...(d.hand ?? []).slice(-5), [t, e[3]]]
  } else if (kind === 'm') s.mix[e[2]] = [e[4] ? level(s, e[2], t) : e[3], e[3], t, e[4]]
  else if (kind === 'x') {
    const [, , k, v, to, on, depth, bands] = e, o = s.fx ?? noFx()
    // A slip roll takes a new piece whenever its length changes, a roll keeps the one it has.
    const from = on && !(o.on && o.kind === k && o.to === to && (o.v === v || effects[k].name !== 'SLIP ROLL')) ? t : o.from
    s.fx = { kind: k, v, to, on, depth, bands, from }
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
  constructor(state = fresh()) { this.s = JSON.parse(JSON.stringify(state)); this.s.fx ??= noFx(); this.next = [] }
  add(list) { for (const e of list) { let i = this.next.length; while (i && this.next[i - 1][1] > e[1]) i--; this.next.splice(i, 0, e) } }
  to(t, told) {
    while (this.next.length && this.next[0][1] <= t) { const e = this.next.shift(); reach(this.s, e[1], told); apply(this.s, e); told?.(e) }
    return reach(this.s, t, told)
  }
}

/* ------- moves of the hands, as events */
const deckEvent = (t, i, d) => ['d', round(t), i, d.song, d.m, d.p, d.k, d.r, d.a, d.len]
// A song in step has its first beat of a bar where the common beat has one: at multiples of four.
export const near = (s, i, b, t) => { const { bar } = songs[s.decks[i].song]; return bar + 4 * round((b - beatAt(s.clock, t) - bar) / 4) }
const other = (s, i, t) => s.decks[1 - i].m === 1 && runs(s, 1 - i, t)
export const load = (s, i, song, t) => deckEvent(t, i, { ...empty(), song, p: 0, k: songs[song].cue[0] })
// Sets the needle on a beat. A standing record waits there; a running one jumps in step.
export function jump(s, i, b, t, grid) {
  const d = s.decks[i]
  if (d.m === 1) return deckEvent(t, i, { ...d, k: near(s, i, b, t), len: 0 })
  return deckEvent(t, i, { ...d, p: msOf(grid, b), len: 0 })
}
export function start(s, i, t, grid, sync = true) {
  const d = s.decks[i], b = beatOf(grid, d.p)
  if (!sync) return [deckEvent(t, i, { ...d, m: 2, len: 0 })]
  if (other(s, i, t)) return [deckEvent(t, i, { ...d, m: 1, k: near(s, i, b, t), len: 0 })]
  // The first record gives the beat.
  const { tempo, bar } = songs[d.song]
  return [['c', round(t), b - bar, tempo, tempo, 0], deckEvent(t, i, { ...d, m: 1, k: bar, len: 0 })]
}
export const stop = (s, i, t, grid) => deckEvent(t, i, { ...s.decks[i], m: 0, p: place({ ...s, decks: s.decks.map(d => ({ ...d, hand: null })) }, i, t, grid), len: 0 })
// The songs breathe: here and there one runs a few BPM beside its own mean. What counts for the
// hands is the tempo at the needle.
export const tempoNow = (g, b) => { const a = clamp(floor(b) - 4, 0, g.length - 10); return 8 / (g[a + 8] - g[a]) * 60000 }
export function sync(s, i, t, grid, on) {
  const d = s.decks[i]
  if (!d.m || (d.m === 1) === on) return []
  const p = place(s, i, t, grid), b = beatOf(grid, p), { bar } = songs[d.song]
  if (!on) return [deckEvent(t, i, { ...d, m: 2, p, r: bpmAt(s.clock, t) / tempoNow(grid, b), len: 0 })]
  if (other(s, i, t)) return [deckEvent(t, i, { ...d, m: 1, k: near(s, i, b, t), len: 0 })]
  const bpm = clamp(tempoNow(grid, b) * d.r, slowest, fastest)
  return [['c', round(t), b - bar, bpm, bpm, 0], deckEvent(t, i, { ...d, m: 1, k: bar, len: 0 })]
}
// The tempo fader: for songs in step it moves the common beat, else only this record.
export function tempo(s, i, t, v, grid) {
  const d = s.decks[i]
  if (d.m === 1) return ['c', round(t), beatAt(s.clock, t), clamp(v, slowest, fastest), clamp(v, slowest, fastest), 0]
  return rate(s, i, t, v / tempoNow(grid, beatOf(grid, place(s, i, t, grid))), grid)
}
export const rate = (s, i, t, r, grid) => deckEvent(t, i, { ...s.decks[i], p: place(s, i, t, grid), r: clamp(r, 1 - pitch, 1 + pitch) })
export function loop(s, i, t, beats, grid) {
  const d = s.decks[i]
  if (!d.m) return null
  if (d.m === 1) {
    const b = lockedBeat(s, i, t), k = b - beatAt(s.clock, t)
    if (!beats) return deckEvent(t, i, { ...d, k: near(s, i, b, t), len: 0 })
    // A longer or shorter one keeps its beginning; a new one begins with this beat.
    return deckEvent(t, i, d.len ? { ...d, k: d.k, len: beats } : { ...d, k: round(k), a: floor(b + .15), len: beats })
  }
  const p = place(s, i, t, grid), b = floor(beatOf(grid, p) + .15), a = d.len ? d.a : msOf(grid, b)
  return deckEvent(t, i, beats ? { ...d, p, a, len: msOf(grid, beatOf(grid, a) + beats) - a } : { ...d, p, len: 0 })
}
export const fxEvent = (s, t, more) => { const f = { ...s.fx, ...more }; return ['x', round(t), f.kind, f.v, f.to, f.on, f.depth, f.bands] }
// When the DJ has gone nothing may hang: hands off the records, loops run on, no effect.
export function letGo(s, t) {
  const out = []
  s.decks.forEach((d, i) => {
    if (d.hand) out.push(['h', round(t), i, null])
    if (d.m === 1 && d.len) { const b = lockedBeat(s, i, t); out.push(deckEvent(t, i, { ...d, k: near(s, i, b, t), len: 0 })) }
    if (d.m === 2 && d.len) out.push(deckEvent(t, i, { ...d, p: turn(d.p + d.r * (t - d.t), d.a, d.len), len: 0 }))
  })
  if (s.fx?.on) out.push(fxEvent(s, t, { on: 0 }))
  return out
}

/* ------- おまかせ: the next mix, from beginning to end */
export const heard = (s, t) => { const a = loud(s, 0, t), b = loud(s, 1, t); return a || b ? +(b > a) : runs(s, 0, t) ? 0 : runs(s, 1, t) ? 1 : -1 }
export function nextSong(s, t, tempo, not = []) {
  const free = songs.map((_, i) => i).filter(i => !not.includes(i) && !s.past.includes(i)), pick = (free.length ? free : songs.map((_, i) => i).filter(i => !not.includes(i)))
    .sort((a, b) => abs(songs[a].tempo - tempo) - abs(songs[b].tempo - tempo)).slice(0, 4)
  return pick[floor(t / 977) % pick.length]
}
// now: begin with the next bar. keep: the record that already lies there is used, from beat `from`.
export function blend(s, t, { now = false, keep = false, from: begin = null } = {}) {
  t = round(t)
  const a = heard(s, t), out = []
  const set = (time, i, v, ms = 0) => out.push(['m', round(time), i, v, round(ms)])
  if (a < 0) {
    // Nothing is heard: put a record on and go.
    const lies = keep ? s.decks.findIndex(d => d.song >= 0 && !d.m) : -1, i = max(0, lies), song = lies < 0 ? nextSong(s, t, bpmAt(s.clock, t)) : s.decks[i].song, { tempo, bar, cue } = songs[song], go = t + 1800
    knobs.forEach((_, j) => { if (j && level(s, j, t) !== rest[j]) set(t, j, rest[j], 200) })
    set(t, 0, i, 200)
    out.push(load(s, i, song, t), ['c', go, cue[0] - bar, tempo, tempo, 0], deckEvent(go, i, { ...empty(), song, m: 1, k: bar }))
    return out.sort((x, y) => x[1] - y[1])
  }
  const b = 1 - a, d = s.decks[a], from = songs[d.song], beat = lockedBeat(s, a, t), here = beatAt(s.clock, t)
  if (d.m !== 1) return []
  const lies = keep && s.decks[b].song >= 0 && s.decks[b].song !== d.song, song = lies ? s.decks[b].song : nextSong(s, t, bpmAt(s.clock, t), [d.song]), to = songs[song]
  // From where to where, in common beats. A song past its place for leaving goes at once.
  const k = d.len ? near(s, a, beat, t) : d.k, soon = 4 * Math.ceil((here + (lies ? 1 : 5)) / 4)
  const S = now ? soon : max(soon, from.out - k), room = from.n - 2 - k - S, L = room >= 40 ? 32 : room >= 20 ? 16 : room >= 12 ? 8 : 4
  const when = beats => timeOf(s.clock, beats), low = x => at.lowA + x, len = when(S + L) - when(S)
  if (d.len) out.push(deckEvent(t, a, { ...d, k, len: 0 }))
  if (d.hand) out.push(['h', t, a, null])
  if (!lies) out.push(load(s, b, song, t))
  // The one that comes: whole, but without bass, and still on the closed side of the fader.
  for (const j of [at.volA, at.highA, at.midA, at.filterA]) set(t, j + b, rest[j], 150)
  for (const j of [at.volA, at.highA, at.midA, at.filterA, at.lowA]) if (level(s, j + a, t) !== rest[j]) set(t, j + a, rest[j], 900)
  if (level(s, at.spare, t)) set(t, at.spare, 0, 400)
  set(t, low(b), 0, 100)
  set(t, 0, a, 200)
  const first = lies && begin !== null && begin < to.n - 80 ? to.bar + 4 * max(0, round((begin - to.bar) / 4)) : to.cue[0]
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
  out.push(['c', round(end) + 90, beatAt(s.clock, round(end) + 90), now2, T, round(ramp)])
  return out.sort((x, y) => x[1] - y[1])
}

/* ------- what the server lets through */
const num = (v, a, b) => typeof v === 'number' && v >= a && v <= b
export function valid(e, now, planned = false) {
  if (!Array.isArray(e) || !Number.isInteger(e[1]) || e[1] < now - 5000 || e[1] > now + (planned ? 900000 : 3000)) return false
  const [kind, , a, b, c, d, f, g, h, l] = e, n = e.length, deck = a === 0 || a === 1
  if (kind === 'c') return n === 6 && num(a, -1e5, 1e6) && num(b, slowest, fastest) && num(c, slowest, fastest) && Number.isInteger(d) && num(d, 0, 60000)
  if (kind === 'd') return n === 10 && deck && Number.isInteger(b) && num(b, -1, songs.length - 1) && [0, 1, 2].includes(c) && (b >= 0 || c === 0) && num(d, -2e4, 1e6) && Number.isFinite(f) && num(f, -1e6, 1e6) && num(g, .5, 2) && num(h, -2e4, 1e6) && (l === 0 || num(l, .05, 1e5))
  if (kind === 'h') return n === 4 && deck && (b === null || num(b, -2e4, 1e6))
  if (kind === 'm') return n === 5 && Number.isInteger(a) && num(a, 0, knobs.length - 1) && num(b, 0, 1) && Number.isInteger(c) && num(c, 0, 60000)
  if (kind === 'x') return n === 8 && Number.isInteger(a) && num(a, 0, effects.length - 1) && num(b, effects[a].name === 'PITCH' ? -50 : 1 / 16, 100) && [0, 1, 2].includes(c) && (d === 0 || d === 1) && num(f, 0, 1) && Number.isInteger(g) && num(g, 0, 7)
  if (kind === 'f') return n === 3 && Number.isInteger(a) && num(a, 0, 3)
  if (kind === 'p') return !planned && n === 4 && (a === 0 || a === 1) && Array.isArray(b) && b.length <= 48 && b.every((x, i) => valid(x, now, true) && x[0] !== 'p' && (!i || x[1] >= b[i - 1][1]))
  return false
}
