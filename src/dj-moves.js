// What the keys of a club player do with a record, as events for dj-mix.js: loops set by hand, hot
// cues, jumps by beats, the tempo fader with its four ranges. Plain sums, and what is remembered.
import { beatAt, beatOf, lockedBeat, msOf, near, place, songs } from './dj-mix.js'

const { round, max, min } = Math
const mod = (a, n) => ((a % n) + n) % n
const put = (t, i, d) => ['d', round(t), i, d.song, d.m, d.p, d.k, d.r, d.a, d.len]
export const hereBeat = (s, i, t, g) => beatOf(g, place(s, i, t, g))
export const snap = (b, on) => on ? round(b) : b

/* ------- tempo: how far the fader reaches, and its smallest step */
export const ranges = [[.06, .0002, '±6'], [.10, .0005, '±10'], [.16, .0005, '±16'], [1, .005, 'WIDE']]
// v: the fader from 0 (below, faster) to 1 (above, slower)
export const rateOf = (v, range) => { const [w, step] = ranges[range]; return max(.5, min(2, 1 + round((.5 - v) * 2 * w / step) * step)) }
export const faderOf = (r, range) => max(0, min(1, .5 - (r - 1) / ranges[range][0] / 2))

/* ------- loops */
// The loop a record is in, in beats; null without one.
export function ringOf(s, i, g) {
  const d = s.decks[i]
  if (!d.len || !d.m) return null
  if (d.m === 1) return [d.a, d.len]
  if (!g) return null
  const a = beatOf(g, d.a)
  return [a, beatOf(g, d.a + d.len) - a]
}
// Into a loop of len beats from beat a. A song in step keeps its place in the bar.
export function enter(s, i, t, g, a, len) {
  const d = s.decks[i]
  if (d.m === 1) { const now = beatAt(s.clock, t); return put(t, i, { ...d, k: a + mod(near(s, i, a, t) + now - a, len) - now, a, len }) }
  const from = msOf(g, a)
  return put(t, i, { ...d, p: from, a: from, len: msOf(g, a + len) - from })
}
// The end of a loop that began at beat a is here.
export function close(s, i, t, g, a, quantize) {
  const d = s.decks[i], b = hereBeat(s, i, t, g), len = max(quantize ? 1 : 1 / 8, snap(b - a, quantize))
  if (!d.m || b <= a) return null
  if (d.m === 1) return put(t, i, { ...d, k: b - beatAt(s.clock, t), a, len })
  const from = msOf(g, a)
  return put(t, i, { ...d, p: place(s, i, t, g), a: from, len: msOf(g, a + len) - from })
}
// Its beginning or its end moves by some beats.
export function edge(s, i, t, g, which, by) {
  const d = s.decks[i], ring = ringOf(s, i, g)
  if (!ring) return null
  let [a, len] = ring
  if (which === 'in') { by = min(by, len - 1 / 8); a = max(0, a + by); len = ring[0] + ring[1] - a } else len = max(1 / 8, len + by)
  if (d.m === 1) return put(t, i, { ...d, k: lockedBeat(s, i, t) - beatAt(s.clock, t), a, len })
  const from = msOf(g, a)
  return put(t, i, { ...d, p: place(s, i, t, g), a: from, len: msOf(g, a + len) - from })
}
// SLIP: where the song would be without the loop. mark: the deck and the time when it began.
export function slipBack(s, i, t, mark) {
  const d = s.decks[i]
  if (!mark || mark.d.song !== d.song || mark.d.m !== d.m) return null
  return d.m === 1 ? put(t, i, { ...d, k: mark.d.k, len: 0 }) : put(t, i, { ...d, p: mark.p + mark.d.r * (t - mark.t), len: 0 })
}

/* ------- to another place */
// n beats on or back; a loop goes with it.
export function hop(s, i, t, g, n) {
  const d = s.decks[i], b = hereBeat(s, i, t, g) + n
  if (b < 0 || b > songs[d.song].n - 2) return null
  if (d.m === 1) return put(t, i, { ...d, k: d.k + n, a: d.len ? d.a + n : d.a })
  const e = { ...d, p: msOf(g, b) }
  if (d.m && d.len) { const [a, len] = ringOf(s, i, g); e.a = msOf(g, a + n); e.len = msOf(g, a + n + len) - e.a }
  return put(t, i, e)
}
// A hand has left the record at ms: it goes on from there, a song in step from the nearest place in step.
export function settle(s, i, t, g, ms) {
  const d = s.decks[i], b = beatOf(g, ms), ring = ringOf(s, i, g), stay = ring && b >= ring[0] - .01 && b < ring[0] + ring[1]
  if (d.m !== 1) return put(t, i, { ...d, p: ms, len: stay ? d.len : 0 })
  if (stay) return enter(s, i, t, g, ...ring)
  return put(t, i, { ...d, k: near(s, i, b, t), len: 0 })
}
export const stand = (s, i, t, ms) => put(t, i, { ...s.decks[i], m: 0, p: ms, len: 0 })

/* ------- what a memory stick would hold: cues and loops of every song, kept on this device */
const store = 'gikorave.dj.usb'
export class Stick {
  constructor(keep = globalThis.localStorage) {
    this.keep = keep
    this.songs = {}
    try { this.songs = JSON.parse(keep.getItem(store)) ?? {} } catch {}
  }
  // hot: eight of [beat, length of the loop or 0] or null. memory: the same, in the order of the song.
  of(i) {
    const { id, cue } = songs[i], had = this.songs[id], good = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite)
    if (this.last?.id === id) return this.last
    return this.last = { id, hot: Array.from({ length: 8 }, (_, k) => Array.isArray(had?.hot) ? good(had.hot[k]) ? had.hot[k] : null : k < cue.length ? [cue[k], 0] : null), memory: (Array.isArray(had?.memory) ? had.memory : []).filter(good).slice(0, 10) }
  }
  save({ id, hot, memory }) {
    this.songs[id] = { hot, memory }
    try { this.keep.setItem(store, JSON.stringify(this.songs)) } catch {}
  }
}
