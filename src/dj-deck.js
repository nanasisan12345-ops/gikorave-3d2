// The sound of two records and a mixer, block by block. It runs in the sound thread of the
// browser (src/dj-worklet.js), and in the tests without one.
import { Timeline, at, bpmAt, level, pads, place, side } from './dj-mix.js'

const { PI, sin, cos, tan, abs, min, max, floor, exp, random } = Math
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
// One knob: to the left the highs go, to the right the lows. In the middle it does nothing.
class Sweep {
  constructor(rate) { this.rate = rate; this.a = this.b = 0; this.wet = 0; this.hz = 20000; this.high = false }
  aim(v) {
    const d = v - .5, on = abs(d) > .02
    this.goal = on ? 1 : 0
    if (on) { this.high = d > 0; this.to = d > 0 ? 24 * 2 ** ((d - .02) / .48 * 8.4) : 20000 * 2 ** ((d + .02) / .48 * 7.6) }
    this.hz += ((this.to ?? this.hz) - this.hz) * .25
    const g = tan(PI * min(this.hz, this.rate * .45) / this.rate), k = 1.05
    this.g = g; this.kk = k; this.n = 1 / (1 + g * (g + k))
  }
  run(x) {
    this.wet += (this.goal - this.wet) * .002
    const v3 = x - this.b, v1 = this.n * (this.a + this.g * v3), v2 = this.b + this.g * v1
    this.a = 2 * v1 - this.a
    this.b = 2 * v2 - this.b
    if (this.wet < .0005) return x
    return x + ((this.high ? x - this.kk * v1 - v2 : v2) - x) * this.wet
  }
}

/* ------- the pads, made once */
export function padSounds(rate) {
  const make = (long, f) => Float32Array.from({ length: Math.round(long * rate) }, (_, i) => f(i / rate, i))
  let y = 0, a = 0, b = 0, c = 0
  const clap = make(.42, t => { const n = random() * 2 - 1; y += (n - y) * .34; let e = 0; for (const s of [0, .011, .023]) if (t >= s) e = max(e, exp(-(t - s) * 190)); if (t >= .03) e = max(e, exp(-(t - .03) * 13) * .85); return (n - y) * e * .9 })
  const horn = make(1.15, t => {
    const beat = t < .13 ? t / .13 : t < .26 ? (t - .13) / .13 : -1, on = beat >= 0 ? (beat < .72 ? 1 : 0) : 1, f = 466 * (1 - .045 * exp(-(t % .13) * 40)) * (t > .26 ? 1 - .02 * max(0, t - .7) : 1)
    a += f / rate; b += f * 1.26 / rate; c += f * 1.504 / rate
    const saw = p => 2 * (p % 1) - 1, e = on * min(1, t * 200) * (t > .75 ? max(0, 1 - (t - .75) / .4) : 1)
    y += ((saw(a) + saw(b) * .8 + saw(c) * .7) - y) * .32
    return Math.tanh(y * 1.5) * e * .42
  })
  a = 0
  const laser = make(.5, t => { a += (180 + 2600 * exp(-t * 11)) / rate; return (sin(2 * PI * a) + .35 * sin(4 * PI * a)) * exp(-t * 6) * min(1, t * 500) * .55 })
  a = b = 0; y = 0
  const cat = make(.72, t => {
    // にゃー: the mouth opens and closes again over a falling tone.
    const u = t / .72, f = 620 + 260 * sin(PI * min(1, u * 1.35)) - 190 * u + 9 * sin(t * 38) * u, open = sin(PI * min(1, u * 1.1)) ** 1.2
    a += f / rate
    let s = 0
    for (let k = 1; k < 9; k++) { const hz = f * k, near = (m, w) => exp(-(((hz - m) / w) ** 2)); s += sin(2 * PI * a * k) * (near(700 + 500 * open, 330) + .55 * near(1500 + 900 * open, 420) + .22 * near(3300, 500) + .05 / k) }
    return s * min(1, t * 26) * min(1, (.72 - t) * 7) * .5
  })
  return [clap, horn, laser, cat]
}

export class Decks {
  // told(kind, value): what the page wants to know.
  constructor(rate) {
    this.rate = rate
    this.line = new Timeline()
    this.songs = new Map()
    this.gap = this.goal = null
    // A hand is followed this much later (ms), so that there is always a next place to go to.
    this.lag = 30
    this.cue = [0, 0]
    this.d = [0, 1].map(() => ({ at: null, step: 0, old: 0, oldStep: 0, fade: 1, bands: [new Bands(rate), new Bands(rate)], sweep: [new Sweep(rate), new Sweep(rate)], g: { vol: 0, low: 1, mid: 1, high: 1 }, peak: 0 }))
    this.echo = { l: new Float32Array(rate * 2), r: new Float32Array(rate * 2), i: 0, send: 0, len: rate / 2, tl: 0, tr: 0 }
    this.pads = padSounds(rate)
    this.shots = []
    this.power = 0
  }
  // Time of the town of a sample, in ms. It never jumps for a small difference: the clock is only
  // led there, a thousandth faster or slower, which nobody hears.
  set clock(gap) { if (this.gap === null || abs(gap - this.gap) > 80) this.gap = gap; this.goal = gap }
  time(frame) { return frame / this.rate * 1000 + this.gap }
  read(song, ms, out) {
    const x = (ms + song.lag) / 1000 * song.rate, i = floor(x), f = x - i, { l, r } = song
    if (i < 1 || i + 2 >= l.length) { out[0] = out[1] = 0; return }
    const h = d => { const a = d[i - 1], b = d[i], c = d[i + 1], e = d[i + 2], p = (c - a) / 2, q = a - 2.5 * b + 2 * c - e / 2, s = (e - a) / 2 + 1.5 * (b - c); return ((s * f + q) * f + p) * f + b }
    const g = song.gain / 32768
    out[0] = h(l) * g
    out[1] = h(r) * g
  }
  // Writes one block to l, r and the headphones hl, hr.
  run(frame, l, r, hl, hr) {
    const n = l.length
    if (this.gap === null) return
    this.gap += max(-1e-3, min(1e-3, (this.goal - this.gap) / 1000)) * n / this.rate * 1000
    const t0 = this.time(frame), t1 = t0 + n / this.rate * 1000
    const s = this.line.to(t0, e => { if (e[0] === 'f') this.shots.push({ d: this.pads[e[2]] ?? this.pads[pads.length - 1], i: 0 }) })
    const x = level(s, at.cross, t1), out = this.one ??= [0, 0], old = this.two ??= [0, 0]
    let sum = 0
    const bpm = bpmAt(s.clock, t0), E = this.echo, send = level(s, at.echo, t1), want = 45000 / bpm / 1000 * this.rate
    this.sl ??= new Float32Array(n); this.sr ??= new Float32Array(n)
    const sl = this.sl.fill(0), sr = this.sr.fill(0)
    for (let i = 0; i < 2; i++) {
      const q = this.d[i], D = s.decks[i], song = this.songs.get(D.song), G = q.g
      const lv = level(s, 1 + i, t1), goal = { vol: lv * lv * side(x, i) * 1.15, low: band(level(s, at.lowA + i, t1)), mid: band(level(s, at.midA + i, t1)), high: band(level(s, at.highA + i, t1)) }
      if (!song) { q.at = null; q.peak *= .9; Object.assign(G, goal); continue }
      const back = D.hand ? this.lag : 0, normal = 1000 / this.rate
      let p0 = place(s, i, t0 - back, song.grid), p1 = place(s, i, t1 - back, song.grid), step = (p1 - p0) / n
      // Over the seam of a loop: straight on for this block, the next one begins inside again.
      if (!D.hand && abs(step) > normal * 3) step = D.m ? normal : 0
      if (q.at === null || q.song !== D.song || abs(p0 - q.at) > .5 && !(D.hand && abs(p0 - q.at) < 30)) {
        q.old = q.at ?? p0; q.oldStep = q.at === null ? 0 : q.step; q.oldSong = this.songs.get(q.song); q.fade = 0
        q.at = p0
      } else step = (p0 + step * n - q.at) / n
      q.song = D.song
      const speed = min(1, abs(step) / normal * 7), was = q.speed ?? 0, fast = 1 / 330
      for (const w of q.sweep) w.aim(level(s, at.filterA + i, t1))
      const kn = 1 / n, dv = (goal.vol - G.vol) * kn, dl = (goal.low - G.low) * kn, dm = (goal.mid - G.mid) * kn, dh = (goal.high - G.high) * kn, cue = this.cue[i]
      let peak = 0
      for (let j = 0; j < n; j++) {
        this.read(song, q.at, out)
        q.at += step
        if (q.fade < 1) {
          q.fade = min(1, q.fade + fast)
          if (q.oldSong && q.oldStep) this.read(q.oldSong, q.old, old)
          else old[0] = old[1] = 0
          q.old += q.oldStep
          out[0] = out[0] * q.fade + old[0] * (1 - q.fade)
          out[1] = out[1] * q.fade + old[1] * (1 - q.fade)
        }
        const still = was + (speed - was) * j * kn
        G.vol += dv; G.low += dl; G.mid += dm; G.high += dh
        const a = q.sweep[0].run(q.bands[0].run(out[0] * still, G.low, G.mid, G.high)), b = q.sweep[1].run(q.bands[1].run(out[1] * still, G.low, G.mid, G.high))
        if (cue) { hl[j] += a; hr[j] += b }
        sl[j] += a * G.vol
        sr[j] += b * G.vol
        peak = max(peak, abs(a) * lv)
      }
      q.speed = speed
      q.step = step
      q.peak = max(peak, q.peak * .93)
    }
    for (let j = 0; j < n; j++) {
      E.send += (send - E.send) * .002
      E.len += (want - E.len) * .0004
      const size = E.l.length, at = (E.i - E.len + size) % size, i = floor(at), f = at - i, k = (i + 1) % size
      const a = E.l[i] + (E.l[k] - E.l[i]) * f, b = E.r[i] + (E.r[k] - E.r[i]) * f
      // Each time round a little darker; left and right change places.
      E.tl += (b - E.tl) * .42; E.tr += (a - E.tr) * .42
      E.l[E.i] = sl[j] * E.send * .8 + E.tl * .56
      E.r[E.i] = sr[j] * E.send * .8 + E.tr * .56
      E.i = (E.i + 1) % size
      l[j] = sl[j] + a * .7
      r[j] = sr[j] + b * .7
    }
    for (const shot of this.shots) for (let j = 0; j < n && shot.i < shot.d.length; j++) { const v = shot.d[shot.i++] * .6; l[j] += v; r[j] += v }
    this.shots = this.shots.filter(q => q.i < q.d.length)
    for (let j = 0; j < n; j++) { l[j] = soft(l[j]); r[j] = soft(r[j]); sum += l[j] * l[j] }
    this.power = max(Math.sqrt(sum / n), this.power * .97)
  }
}
// Full to the left: nothing. Middle: as it is. Right: half as loud again.
export const band = v => v <= .5 ? (v * 2) ** 1.6 : 1 + (v - .5) * 1.1
const soft = v => abs(v) < .7 ? v : Math.sign(v) * (.7 + .3 * Math.tanh((abs(v) - .7) / .3))
