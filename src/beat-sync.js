// Time for GIKO BEAT. Two things have to be right: where in the decoded sound the chart
// begins, and what the player hears at this very moment.

// Browsers leave out a different bit at the start of an MP3. The chart therefore carries a
// fingerprint of its song: how the loudness rises, every two milliseconds for four seconds.
export const print = { step: .002, from: .8, count: 2000, reach: .15 }
export function rises(data, rate, from, count) {
  const out = new Float32Array(count)
  let last = 0
  for (let i = -1; i < count; i++) {
    const a = Math.max(0, Math.round((from + i * print.step) * rate)), b = Math.min(data.length, Math.round((from + (i + 1) * print.step) * rate))
    let s = 0
    for (let k = a; k < b; k++) s += Math.abs(data[k])
    s = b > a ? s / (b - a) : 0
    if (i >= 0) out[i] = Math.max(0, s - last)
    last = s
  }
  return out
}
export const pack = r => { const top = Math.max(...r) || 1; return Uint8Array.from(r, v => Math.round(Math.sqrt(v / top) * 255)) }
// How much later (in seconds) the song lies in this data than in the data of the print.
export function lagOf(marks, data, rate) {
  const n = Math.round(print.reach / print.step), long = pack(rises(data, rate, print.from - print.reach, print.count + 2 * n)), score = []
  for (let d = 0; d <= 2 * n; d++) {
    let s = 0, q = 0
    for (let i = 0; i < print.count; i++) { s += marks[i] * long[i + d]; q += long[i + d] ** 2 }
    score.push(s / Math.sqrt(q || 1))
  }
  const best = score.indexOf(Math.max(...score)), a = score[best - 1] ?? 0, b = score[best], c = score[best + 1] ?? 0, bend = a - 2 * b + c
  const mean = score.reduce((s, v) => s + v, 0) / score.length
  // Without a clear peak it is better to trust the decoder.
  return b > mean * 1.12 ? (best - n + (bend < 0 ? .5 * (a - c) / bend : 0)) * print.step : 0
}

// The clock of the sound card moves in steps, the one of the page runs smoothly but on its
// own. This follows the first with the second and also knows the time of a key press.
export class SongClock {
  constructor(ctx, now = () => performance.now()) {
    this.ctx = ctx
    this.now = now
    this.gap = null
  }
  // Seconds between sending a sound and hearing it, as far as the browser knows.
  get delay() {
    const { outputLatency: a, baseLatency: b } = this.ctx
    return Math.min(.5, a > 0 ? a : b > 0 ? b : 0)
  }
  tick() {
    const p = this.now() / 1000, gap = this.ctx.currentTime - p
    // currentTime is only ever late, never early: a newer step ahead counts at once, a
    // later one pulls gently. After a pause it starts anew.
    if (this.gap === null || Math.abs(gap - this.gap) > .08) this.gap = gap
    else this.gap += (gap - this.gap) * (gap > this.gap ? .25 : .01)
    return this.gap
  }
  // Time of the sound card at a moment of the page (milliseconds, as in event.timeStamp).
  at(ms = this.now()) { return (this.gap ?? this.tick()) + ms / 1000 }
}
