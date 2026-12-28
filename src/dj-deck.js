// The sound of four records and a mixer, block by block. It runs in the sound thread of the
// browser (src/dj-worklet.js), and in the tests without one.
import { ATT, COLOR, LIMITER, MASTERATT, MONO, Timeline, at, attGain, band, barOf, beatAt, ceiling, beatOf, bpmAt, chan, chosen, cut, faderGain, heard, kept, level, masterGain, open, place, tempoNow, trimGain } from './dj-mix.js'
import { BeatFx } from './dj-fx.js'
import { Color } from './dj-color.js'
import { Stretch, pitchOf } from './dj-stretch.js'

const { PI, sin, cos, abs, min, max, floor, exp, random } = Math
export const block = 128

/* ------- filters */
class Biquad {
  constructor() { this.a = this.b = this.c = this.d = 0; this.k = [1, 0, 0, 0, 0] }
  set(kind, hz, rate) {
    const w = 2 * PI * hz / rate, c = cos(w), q = sin(w) / 2 / Math.SQRT1_2, n = 1 + q, h = kind === 'low' ? (1 - c) / 2 : (1 + c) / 2
    this.k = [h / n, (kind === 'low' ? 2 : -2) * h / n, h / n, -2 * c / n, (1 - q) / n]
    return this
  }
  run(x) {
    const k = this.k, y = k[0] * x + this.a
    this.a = k[1] * x - k[3] * y + this.b
    this.b = k[2] * x - k[4] * y
    return y
  }
}
// Three bands that add up to the whole again; a band turned down is really gone.
class Bands {
  constructor(rate) {
    const f = (kind, hz) => new Biquad().set(kind, hz, rate)
    this.f = [f('low', 230), f('low', 230), f('high', 230), f('high', 230), f('low', 2600), f('low', 2600), f('high', 2600), f('high', 2600)]
  }
  run(x, l, m, h) {
    const f = this.f, low = f[1].run(f[0].run(x)), up = f[3].run(f[2].run(x))
    return low * l + f[5].run(f[4].run(up)) * m + f[7].run(f[6].run(up)) * h
  }
}

/* ------- the clapping of the hall, made once */
function clapping(rate) {
  let y = 0
  const clap = t => { const n = random() * 2 - 1; y += (n - y) * .34; let e = 0; for (const s of [0, .011, .023]) if (t >= s) e = max(e, exp(-(t - s) * 190)); if (t >= .03) e = max(e, exp(-(t - .03) * 13) * .85); return (n - y) * e * .9 }
  return Float32Array.from({ length: Math.round(.42 * rate) }, (_, i) => clap(i / rate))
}

/* ------- a hand on the record */
// Mouse and finger tell only now and then where they are, a little unevenly, and what they tell comes
// late: the sound of now is made some time before it is heard. So the record follows them at a
// distance that is learned from how late they come, and it has a weight, like a real one: its speed
// never jumps. Without this one hears nothing but the jumps.
const weight = 16
class Hand {
  // x: the place on the record (ms of the song), v: its speed (1: as it is played)
  constructor(x, v) { this.trail = []; this.t = null; this.x = x; this.v = v }
  // points: the last places of the hand, [t, ms]; now: the time of the sound; lag as learned so far
  hear(points, now, lag) {
    const last = this.trail.at(-1)?.[0] ?? -Infinity
    for (const [t, p] of points) {
      const end = this.trail.at(-1)
      if (end && t < end[0] || t < last) continue
      if (end && t === end[0]) { end[1] = p; continue }
      // While it moves: so long was the wait for this one. After a rest, or as it takes hold: how late it is itself.
      lag = max(lag, min(600, (end && t - end[0] < 60 ? now - end[0] : now - t + 18) + 5))
      this.trail.push([t, p])
    }
    if (this.trail.length > 90) this.trail.splice(0, 30)
    return lag
  }
  place(t) {
    const h = this.trail
    if (t >= h.at(-1)[0]) return h.at(-1)[1]
    let j = h.length - 1
    while (j > 0 && h[j - 1][0] > t) j--
    if (!j) return h[0][1]
    const [a, p] = h[j - 1], [b, q] = h[j]
    return p + (q - p) * (t - a) / (b - a)
  }
  // One block further: where it is then.
  go(ms, goal) {
    this.t = this.t === null || abs(goal - this.t) > 400 ? goal : this.t + ms * (1 + max(-.3, min(.3, (goal - this.t) / 80)))
    const p = this.place(this.t)
    // A finger on the wave of the song takes it somewhere else at once.
    if (abs(p - this.x) > 1200) { this.x = p; this.v = 0; return p }
    const w = 1 / weight, d = this.x - p, c = (this.v + w * d) * ms, e = exp(-w * ms)
    this.x = p + (d + c) * e
    this.v = (this.v - w * c) * e
    return this.x
  }
}

export class Decks {
  // told(kind, value): what the page wants to know.
  constructor(rate) {
    this.rate = rate
    this.line = new Timeline()
    this.songs = new Map()
    this.gap = this.goal = null
    // A hand is followed this much later (ms), so that there is always a next place to go to; see Hand.
    this.lag = 30
    // The last one is MASTER.
    this.cue = [0, 0, 0, 0, 0]
    this.d = [0, 1, 2, 3].map(() => ({ at: null, step: 0, old: 0, oldStep: 0, fade: 1, bands: [new Bands(rate), new Bands(rate)], color: new Color(rate), keep: new Stretch(rate), kept: false, spare: new Stretch(rate), oldKept: false, g: { vol: 0, trim: 1, low: 1, mid: 1, high: 1 }, peak: 0 }))
    this.fx = new BeatFx(rate, Bands)
    this.clap = clapping(rate)
    this.shots = []
    this.power = 0
    this.main = 1
    // How far above the full level it was a moment ago: the CLIP lamp.
    this.over = 0
    // The song under a finger (Touch Cue, Touch Preview), {song, ms, rate}: only the headphones have it.
    this.touch = null; this.tip = { at: 0, g: 0, rate: 1, song: null }
    this.hold = 1
  }
  // Time of the town of a sample, in ms. It never jumps for a small difference: the clock is only
  // led there, a thousandth faster or slower, which nobody hears.
  set clock(gap) { if (this.gap === null || abs(gap - this.gap) > 80) this.gap = gap; this.goal = gap }
  time(frame) { return frame / this.rate * 1000 + this.gap }
  read = (song, ms, out) => {
    const x = (ms + song.lag) / 1000 * song.rate, i = floor(x), f = x - i, { l, r } = song
    if (i < 1 || i + 2 >= l.length) { out[0] = out[1] = 0; return }
    const h = d => { const a = d[i - 1], b = d[i], c = d[i + 1], e = d[i + 2], p = (c - a) / 2, q = a - 2.5 * b + 2 * c - e / 2, s = (e - a) / 2 + 1.5 * (b - c); return ((s * f + q) * f + p) * f + b }
    const g = song.gain / 32768
    out[0] = h(l) * g
    out[1] = h(r) * g
  }
  // Much faster than it was recorded: all that passes under the needle counts, else it hisses.
  sweep(song, ms, step, run, out) {
    const k = min(12, Math.ceil(abs(run) - .25))
    if (k < 2) return this.read(song, ms, out)
    let a = 0, b = 0
    for (let j = 0; j < k; j++) { this.read(song, ms + step * j / k, out); a += out[0]; b += out[1] }
    out[0] = a / k; out[1] = b / k
  }
  // The beat the effect goes by: that of the record it lies on, else of the one that is heard.
  beat(s, to, t) {
    const one = to === 2 ? [] : chosen(s, to), i = one.length === 1 ? one[0] : heard(s, t), d = s.decks[i], song = d && this.songs.get(d.song)
    if (!song || d.m !== 2 || d.r < .3) return { t, beat: beatAt(s.clock, t), bpm: bpmAt(s.clock, t) }
    const b = beatOf(song.grid, place(s, i, t, song.grid))
    return { t, beat: b - barOf(s, i), bpm: tempoNow(song.grid, b) * d.r }
  }
  // Writes one block to l, r and the headphones hl, hr.
  run(frame, l, r, hl, hr) {
    const n = l.length
    if (this.gap === null) return
    this.gap += max(-1e-3, min(1e-3, (this.goal - this.gap) / 1000)) * n / this.rate * 1000
    const t0 = this.time(frame), t1 = t0 + n / this.rate * 1000
    const s = this.line.to(t0, e => { if (e[0] === 'f' && !e[2]) this.shots.push({ d: this.clap, i: 0 }) })
    const { sw } = s, out = this.one ??= [0, 0], old = this.two ??= [0, 0]
    let sum = 0
    const sides = this.sides ??= Array.from({ length: 10 }, () => new Float32Array(n))
    for (const b of sides) b.fill(0)
    for (let i = 0; i < 4; i++) {
      const sl = sides[i * 2], sr = sides[i * 2 + 1], q = this.d[i], D = s.decks[i], song = this.songs.get(D.song), G = q.g
      const L = n => level(s, chan(n, i), t1), goal = { vol: faderGain(L('vol'), sw[1]) * cut(s, i, t1) * 1.15, trim: open(s, i) ? trimGain(L('trim')) * attGain(sw[ATT + i]) : 0, low: band(L('low'), sw[0]), mid: band(L('mid'), sw[0]), high: band(L('high'), sw[0]) }
      const normal = 1000 / this.rate, bpm = D.m === 2 && song && D.r > .3 ? tempoNow(song.grid, beatOf(song.grid, place(s, i, t0, song.grid))) * D.r : bpmAt(s.clock, t0)
      q.color.aim(sw[COLOR], L('filter'), level(s, at.param, t1), 60000 / bpm)
      // The colour of an empty channel: noise, or an echo that is still ringing.
      if (!song) {
        q.at = q.hand = null; q.speed = 0; Object.assign(G, goal)
        let peak = 0
        if (q.color.busy) for (let j = 0; j < n; j++) { const [a, b] = q.color.run(q.bands[0].run(q.color.hiss(0), G.low, G.mid, G.high), q.bands[1].run(q.color.hiss(1), G.low, G.mid, G.high)); if (this.cue[i]) { hl[j] += a; hr[j] += b } sl[j] += a * G.vol; sr[j] += b * G.vol; peak = max(peak, abs(a)) }
        q.peak = max(peak, q.peak * .93)
        continue
      }
      let p0, p1
      if (D.hand) {
        const normal = 1000 / this.rate, h = q.hand ??= new Hand(D.hand[0][1], q.at === null || q.song !== D.song ? 0 : q.step / normal)
        this.lag = h.hear(D.hand, t0, max(24, this.lag - (t1 - t0) * .004))
        p0 = h.x; p1 = h.go(t1 - t0, t1 - this.lag)
        if (abs(p1 - p0) > 1200) p0 = p1
      } else { q.hand = null; p0 = place(s, i, t0, song.grid); p1 = place(s, i, t1, song.grid) }
      let step = (p1 - p0) / n
      // A CD player that is paused sounds on, the same few hundredths again and again.
      if (!D.m && D.ms < 0 && !D.hand) { p0 = D.p + (t0 - D.t) % 38; step = normal }
      // Over the seam of a loop: straight on for this block, the next one begins inside again.
      if (!D.hand && abs(step) > normal * 3) step = D.m ? normal : 0
      // MASTER TEMPO: at its own pitch, once it runs forwards by itself.
      const keep = kept(s, i) && !!D.m && !D.hand && !(D.ms > 0 && t0 < D.t + D.ms) && step > normal * .3 && step < normal * 2.5, pitch = pitchOf(s.key[i][1])
      if (q.at === null || q.song !== D.song || keep !== q.kept || abs(p0 - q.at) > .5) {
        q.old = q.at ?? p0; q.oldStep = q.at === null ? 0 : q.step; q.oldSong = this.songs.get(q.song); q.fade = 0
        ;[q.keep, q.spare] = [q.spare, q.keep]; q.oldKept = q.kept; q.oldPitch = q.pitch
        q.at = p0
        if (keep) q.keep.reset(p0)
      } else step = (p0 + step * n - q.at) / n
      q.song = D.song; q.kept = keep; q.pitch = pitch
      const run = step / normal, oldRun = q.oldStep / normal
      const speed = min(1, abs(step) / normal * 7), was = q.speed ?? 0, fast = 1 / 330
      const kn = 1 / n, dv = (goal.vol - G.vol) * kn, dt = (goal.trim - G.trim) * kn, dl = (goal.low - G.low) * kn, dm = (goal.mid - G.mid) * kn, dh = (goal.high - G.high) * kn, cue = this.cue[i]
      let peak = 0
      for (let j = 0; j < n; j++) {
        if (keep) q.keep.run(this.read, song, q.at, run, pitch, normal, out)
        else this.sweep(song, q.at, step, run, out)
        q.at += step
        if (q.fade < 1) {
          q.fade = min(1, q.fade + fast)
          if (q.oldSong && q.oldKept) q.spare.run(this.read, q.oldSong, q.old, oldRun, q.oldPitch, normal, old)
          else if (q.oldSong && q.oldStep) this.read(q.oldSong, q.old, old)
          else old[0] = old[1] = 0
          q.old += q.oldStep
          out[0] = out[0] * q.fade + old[0] * (1 - q.fade)
          out[1] = out[1] * q.fade + old[1] * (1 - q.fade)
        }
        G.trim += dt
        const still = (was + (speed - was) * j * kn) * G.trim
        G.vol += dv; G.low += dl; G.mid += dm; G.high += dh
        const [a, b] = q.color.run(q.bands[0].run(out[0] * still + q.color.hiss(0), G.low, G.mid, G.high), q.bands[1].run(out[1] * still + q.color.hiss(1), G.low, G.mid, G.high))
        if (cue) { hl[j] += a; hr[j] += b }
        sl[j] += a * G.vol
        sr[j] += b * G.vol
        peak = max(peak, abs(a))
      }
      q.speed = speed
      q.step = step
      q.peak = max(peak, q.peak * .93)
    }
    // To one channel or one side alone the effect comes behind the faders: with those closed it still rings on.
    const { to } = s.fx, beat = this.beat(s, to, t0), mine = to === 2 ? [] : chosen(s, to), [ml, mr] = [sides[8], sides[9]]
    for (const i of mine) for (let j = 0; j < n; j++) { ml[j] += sides[i * 2][j]; mr[j] += sides[i * 2 + 1][j] }
    if (to !== 2) this.fx.run(ml, mr, s.fx, beat)
    for (let j = 0; j < n; j++) { l[j] = ml[j]; r[j] = mr[j] }
    for (let i = 0; i < 4; i++) if (!mine.includes(i)) for (let j = 0; j < n; j++) { l[j] += sides[i * 2][j]; r[j] += sides[i * 2 + 1][j] }
    if (to === 2) this.fx.run(l, r, s.fx, beat)
    for (const shot of this.shots) for (let j = 0; j < n && shot.i < shot.d.length; j++) { const v = shot.d[shot.i++] * .6; l[j] += v; r[j] += v }
    this.shots = this.shots.filter(q => q.i < q.d.length)
    const main = masterGain(level(s, at.master, t1)) * attGain(sw[MASTERATT]), dm = (main - this.main) / n
    // BALANCE and MONO, then the PEAK LIMITER: it goes down at once and comes back slowly.
    const lean = level(s, at.balance, t1) * 2 - 1, gl = 1 - max(0, lean), gr = 1 + min(0, lean), most = ceiling(sw[LIMITER]), back = 1 - exp(-1 / (.12 * this.rate))
    let top = 0
    for (let j = 0; j < n; j++) {
      this.main += dm
      if (sw[MONO]) l[j] = r[j] = (l[j] + r[j]) / 2
      l[j] *= this.main * gl; r[j] *= this.main * gr
      const v = max(abs(l[j]), abs(r[j]))
      top = max(top, v)
      this.hold = min(v > most ? most / v : 1, this.hold + (1 - this.hold) * back)
      l[j] *= this.hold; r[j] *= this.hold
    }
    this.over = max(top - 1, this.over * .99, 0)
    for (let j = 0; j < n; j++) { l[j] = soft(l[j]); r[j] = soft(r[j]); sum += l[j] * l[j] }
    if (this.cue[4]) for (let j = 0; j < n; j++) { hl[j] += l[j]; hr[j] += r[j] }
    this.power = max(Math.sqrt(sum / n), this.power * .97)
    const { touch, tip } = this, under = touch && this.songs.get(touch.song)
    if (touch && touch !== tip.from && tip.g <= 0) { tip.from = touch; tip.at = touch.ms; tip.rate = touch.rate; tip.song = under }
    if (!tip.song) { if (touch && under) tip.from = null; return }
    const on = touch === tip.from
    for (let j = 0; j < n; j++) { tip.g = max(0, min(1, tip.g + (on ? 1 : -1) / 260)); this.read(tip.song, tip.at, out); tip.at += tip.rate * 1000 / this.rate; hl[j] += out[0] * tip.g; hr[j] += out[1] * tip.g }
    if (!on && tip.g <= 0 && !touch) tip.song = tip.from = null
  }
}
const soft = v => abs(v) < .7 ? v : Math.sign(v) * (.7 + .3 * Math.tanh((abs(v) - .7) / .3))
