// What the keys of a club player do with a record, as events for dj-mix.js: loops set by hand, hot
// cues, jumps by beats, the tempo fader with its four ranges. Plain sums, and what is remembered.
import { apply, beatAt, beatOf, deckEvent as put, lockedBeat, msOf, near, place, rateNow, songs, sync } from './dj-mix.js'

const { round, max, min, abs } = Math
const mod = (a, n) => ((a % n) + n) % n
export const hereBeat = (s, i, t, g) => beatOf(g, place(s, i, t, g))
// size: QUANTIZE, in beats; nothing: it is off. o: where the beatgrid lies.
export const snap = (b, size, o = 0) => size ? round((b - o) / size) * size + o : b
// What the state would be after some events.
export const after = (s, events) => events.reduce((x, e) => apply(x, e), JSON.parse(JSON.stringify(s)))
// A song in step goes to beat b: exactly on the beat, no more than half a one beside it.
export function land(s, i, b, t, g) {
  const d = s.decks[i]
  return put(t, i, d.m === 1 ? { ...d, k: b + round(-beatAt(s.clock, t)), len: 0 } : { ...d, p: msOf(g, b), len: 0 })
}

/* ------- tempo: how far the fader reaches, and its smallest step */
export const ranges = [[.06, .0002, '±6'], [.10, .0005, '±10'], [.16, .0005, '±16'], [1, .005, 'WIDE']]
// v: the fader from 0 (below, faster) to 1 (above, slower)
export const rateOf = (v, range) => { const [w, step] = ranges[range]; return max(0, min(2, 1 + round((.5 - v) * 2 * w / step) * step)) }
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
  const d = s.decks[i], b = hereBeat(s, i, t, g), len = max(quantize ? +quantize : 1 / 8, snap(b - a, quantize))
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
// SLIP: the song goes on behind what is heard. mark: the deck as it was when that began.
export const behind = (s, i, t, g, mark) => !mark || mark.d.song !== s.decks[i].song ? null : place({ ...s, decks: s.decks.map((d, k) => k === i ? { ...mark.d, hand: null } : d) }, i, t, g)
export function slipBack(s, i, t, g, mark) {
  const p = behind(s, i, t, g, mark)
  return p === null ? null : put(t, i, { ...mark.d, p: max(0, p) })
}

/* ------- backwards */
// back: it turns round, a loop goes with it. Forwards again: in step if it was so before.
export function reverse(s, i, t, g, back, step) {
  const d = s.decks[i], r = max(.005, abs(rateNow(s, i, t))) * (back ? -1 : 1), ring = ringOf(s, i, g)
  if (!d.m) return [put(t, i, { ...d, r })]
  const free = { ...d, m: 2, p: place(s, i, t, g), r, len: 0 }
  if (ring) { free.a = msOf(g, ring[0]); free.len = msOf(g, ring[0] + ring[1]) - free.a }
  const e = put(t, i, free)
  if (back || !step) return [e]
  const s1 = after(s, [e]), list = [e, ...sync(s1, i, t, g, true)]
  if (ring) list.push(enter(after(s1, list.slice(1)), i, t, g, ...ring))
  return list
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
// A hand has left the record at ms: it goes on from there, a song in step from the nearest beat in step.
// slow: so long it takes to get going.
export function settle(s, i, t, g, ms, slow = 0) {
  const d = s.decks[i], b = beatOf(g, ms - (d.m === 1 ? rateNow(s, i, t) * slow / 2 : 0)), ring = ringOf(s, i, g), stay = ring && b >= ring[0] - .01 && b < ring[0] + ring[1]
  if (d.m !== 1) return put(t, i, { ...d, p: ms, len: stay ? d.len : 0 }, d.m ? slow : 0)
  if (stay) return enter(s, i, t, g, ...ring)
  return put(t, i, { ...d, r: rateNow(s, i, t), k: round(b - s.grid[i] - beatAt(s.clock, t)) + s.grid[i], len: 0 }, slow)
}
export const stand = (s, i, t, ms) => put(t, i, { ...s.decks[i], m: 0, r: s.decks[i].song < 0 ? 1 : rateNow(s, i, t), p: ms, len: 0 })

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
