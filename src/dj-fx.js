// BEAT FX of the mixer: the fourteen effects of the DJM-A9, as its manual describes them, with its
// steps of the beat (docs/DJ_GEAR_FUNCTIONS.md). They keep to the beat of the song, go to one side or
// to everything, and can be kept to the lows, mids or highs. What is set travels as one event
// (src/dj-mix.js, 'x').
const { PI, sin, cos, tan, abs, min, max, floor, round } = Math

const beats = [1 / 16, 1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8, 16], fine = [1 / 16, 1 / 8, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1, 2, 4, 8, 16], strip = beats.slice(0, 8)
const slow = [...beats, 32, 64], waves = [.25, .5, 1, 2, 4, 8, 16, 32], threes = [1 / 12, 1 / 6, 1 / 3, 2 / 3, 4 / 3, 8 / 3, 12 / 3], pad3 = [...threes, 12 / 3]
const sizes = [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], both = [...slow, ...slow.map(v => -v).reverse()]
// steps: what the BEAT keys go through. pad: the places of the X-PAD; for two of them it moves
// something else, and these are the words on it. first: where it begins. range: of TIME, in ms.
export const effects = [
  ['DELAY', 'ディレイ', '音が1回だけ、遅れて返ってくる', fine, strip, 1, [1, 4000]],
  ['ECHO', 'エコー', '何度もくり返して、だんだん消えていく', fine, strip, 1, [1, 4000]],
  ['PING PONG', 'ピンポン', '左右のスピーカーを行ったり来たり', fine, strip, 1, [10, 4000]],
  ['SPIRAL', 'スパイラル', '響きながら回る。拍を変えると音の高さも動く', fine, strip, 1, [10, 4000]],
  ['HELIX', 'ヘリックス', '録った音を重ねていく。拍を変えると高さも動く', beats, strip, 1, [10, 4000]],
  ['REVERB', 'リバーブ', '大きなホールのように響く。X-PAD は響きの明るさ', sizes, ['LOW', '', '', '', '', '', '', 'HI'], 50, [1, 100]],
  ['FLANGER', 'フランジャー', 'ジェット機のように、うねる', slow, waves, 4, [10, 32000]],
  ['PHASER', 'フェイザー', 'シュワシュワと回るような音', slow, waves, 4, [10, 32000]],
  ['FILTER', 'フィルター', '音がこもったり開いたり、波のように動く', slow, waves, 4, [10, 32000]],
  ['TRIPLET FILTER', '3連フィルター', 'フィルターを、3つ割りの拍で動かす', threes, pad3, 4 / 3, [10, 32000]],
  ['TRANS', 'トランス', '拍に合わせて音を切りきざむ', beats, strip, 1, [10, 16000]],
  ['ROLL', 'ロール', '押した所をくり返す。拍を短くすると盛り上がる', beats, strip, 1, [10, 4000]],
  ['TRIPLET ROLL', '3連ロール', '押した所を、3つ割りの拍でくり返す', threes, pad3, 1 / 3, [10, 4000]],
  ['MOBIUS', 'メビウス', 'どこまでも上がり続ける、下がり続ける音を足す。X-PAD は波の形', both, ['SINE', '', '', '', '', '', '', 'SAW'], 4, [10, 32000]],
].map(([name, label, says, steps, pad, first, range]) => ({ name, label, says, steps, pad, first, range, percent: steps === sizes, free: typeof pad[0] === 'string' }))
const [DELAY, ECHO, PINGPONG, SPIRAL, HELIX, REVERB, FLANGER, PHASER, FILTER, FILTER3, TRANS, ROLL, ROLL3, MOBIUS] = effects.keys()
// What rings on after the key is off.
const tail = kind => kind <= REVERB && kind !== HELIX, rolls = kind => kind === ROLL || kind === ROLL3
export function amount(kind, v) {
  if (effects[kind].percent) return v + '%'
  const a = abs(v), three = effects[kind].steps === threes, n = three ? 3 : [1, 2, 4, 8, 16, 3].find(n => abs(a * n - round(a * n)) < 1e-9), low = three && a < .3 ? round(1 / a) : n ?? 1
  return (v < 0 ? '−' : '') + (low > 1 ? round(a * low) + '/' + low : +a.toFixed(2))
}
// How long it takes, in ms, at this tempo.
export const lasts = (fx, bpm) => fx.ms || abs(fx.v) * 60000 / (fx.bpm || bpm)
// TIME: where its knob stands, 0 to 1, and what it then sets.
export function timeAt(fx, bpm) {
  const { range: [a, b], steps, percent } = effects[fx.kind], u = percent ? (fx.v - a) / (b - a) : Math.log(max(a, min(b, lasts(fx, bpm))) / a) / Math.log(b / a)
  return steps.at(-1) < 0 ? .5 + u / 2 * (fx.v < 0 ? -1 : 1) : u
}
export function timed(fx, u) {
  const { range: [a, b], steps, percent } = effects[fx.kind]
  if (percent) return { v: round(a + (b - a) * u), ms: 0 }
  const two = steps.at(-1) < 0, w = two ? abs(u - .5) * 2 : u, ms = a * (b / a) ** w
  return { ms: ms < 100 ? round(ms) : ms < 1000 ? round(ms / 5) * 5 : round(ms / 50) * 50, ...(two ? { v: abs(fx.v) * (u < .5 ? -1 : 1) } : {}) }
}
// The place on the X-PAD, 0 to 7; -1: none.
export const padAt = fx => effects[fx.kind].free ? fx.pad < 0 ? -1 : min(7, floor(fx.pad * 8)) : fx.ms ? -1 : effects[fx.kind].pad.indexOf(fx.v)
// The next step of the BEAT keys, also from a time between two.
export function stepped(fx, by, bpm) {
  const { steps, percent, first } = effects[fx.kind]
  let i = steps.indexOf(fx.v)
  if (fx.ms || i < 0) { const v = percent ? fx.v : lasts(fx, bpm) / 60000 * (fx.bpm || bpm) * (fx.v < 0 ? -1 : 1), near = steps.reduce((a, b) => abs(b - v) < abs(a - v) ? b : a, first); i = steps.indexOf(near); if ((near - v) * by > 0) return near }
  return steps[max(0, min(steps.length - 1, i + by))]
}

const size = 2 ** 19, mask = size - 1
const soft = v => abs(v) < .8 ? v : Math.sign(v) * (.8 + .4 * Math.tanh((abs(v) - .8) / .4))
const read = (b, at) => { const i = floor(at), f = at - i; return b[i & mask] * (1 - f) + b[i + 1 & mask] * f }
class Pass {
  constructor(n) { this.b = new Float32Array(n); this.i = 0 }
  run(x) { const { b } = this, d = b[this.i], y = d - .6 * x; b[this.i] = x + .6 * y; if (++this.i >= b.length) this.i = 0; return y }
}

export class BeatFx {
  // Bands: how the mixer splits its lows, mids and highs.
  constructor(rate, Bands) {
    Object.assign(this, { rate, i: 0, wet: 0, live: 1, now: null, quiet: true, still: 0, all: 1, g: [1, 1, 1], depth: 0 })
    this.in = [new Float32Array(size), new Float32Array(size)]
    this.bands = [0, 1, 2, 3].map(() => new Bands(rate))
    this.d = [0, 0]
  }
  // Everything the effect remembers is forgotten, but not what came in.
  clear(fx) {
    const r = this.rate, len = ms => floor(ms / 1000 * r)
    this.line ??= [new Float32Array(size), new Float32Array(size)]
    if (!this.blank) for (const l of this.line) l.fill(0)
    this.blank = true
    this.len = this.old = 0
    this.fade = 1
    this.gate = 1
    this.wave = null
    this.layer = fx.depth > .95 ? 1 : .5
    this.phase = new Float64Array(9); this.round = null; this.room = [0, 0, 0, 0]; this.tone = null; this.shade = .5; this.shape = 0
    this.low = [0, 0, 0, 0]
    this.ap = new Float32Array(12)
    this.back = [0, 0]
    this.passes = [23.1, 37.7, 26.3, 33.9].map(ms => new Pass(len(ms)))
    if (fx.kind === REVERB) { this.lines = [43.1, 53.9, 61.3, 73.7].map(ms => ({ b: new Float32Array(len(ms)), i: 0, low: 0 })); this.passes = [5.3, 9.7, 4.7, 8.9].map(ms => new Pass(len(ms))) }
    // The flanger reads what was a moment ago, from its first sample on.
    if (fx.kind === FLANGER) for (let j = 1; j < this.rate * .008; j++) for (const c of [0, 1]) this.line[c][this.i - j & mask] = this.in[c][this.i - j & mask]
    this.start = this.first = null
    this.taken = this.still = 0
  }
  key(fx) { return fx.kind + ',' + fx.to + (rolls(fx.kind) && fx.on ? ',' + fx.from + ',' + fx.v + ',' + fx.ms : '') }
  // l, r: the sound it is given, changed where it stands. at: {t, beat, bpm} at the first sample.
  run(l, r, fx, at) {
    const n = l.length, [a, b] = this.in, { rate } = this
    for (let j = 0; j < n; j++) { a[this.i + j & mask] = l[j]; b[this.i + j & mask] = r[j] }
    const key = this.key(fx)
    let other = this.mine !== key && !(this.now && !fx.on && this.now.kind === fx.kind && this.now.to === fx.to)
    if (other && (this.quiet || this.live <= 0)) {
      if (!fx.on) { this.i += n; this.quiet = true; return }
      other = false
      this.now = fx
      this.mine = key
      this.clear(fx)
      this.wet = 0
      this.live = 1
      this.quiet = false
      this.depth = fx.depth
    } else if (!other) {
      // What rings on keeps the time it had when the key went off.
      if (fx.on || !this.now) this.now = fx
      else if (this.now.on) this.now = { ...this.now, on: 0 }
    }
    if (this.quiet) {
      if (!fx.on) { this.i += n; return }
      this.quiet = false
    }
    const f = this.now, on = f.on && !other, out = this.d
    // The time of the effect in samples, and where in it one is.
    // With TIME, TAP or without QUANTIZE it goes by itself, from the moment it was switched on.
    const beatLong = 60 / (f.bpm || at.bpm) * rate, one = f.ms ? f.ms / 1000 * rate : abs(f.v) * beatLong, T = max(32, min(size - 4096, one)), alone = !!f.ms || !!f.bpm || !f.q, way = f.v < 0 ? -1 : 1, since = max(0, at.t - f.from) / 1000 * rate
    const cycle = way * (alone ? since / one : at.beat / abs(f.v)), step = way / one
    this.blank = false
    if (!this.len) this.len = this.old = T
    if (f.kind < SPIRAL && this.fade >= 1 && abs(T - this.len) > .5) { this.old = this.len; this.len = T; this.fade = 0 }
    if (this.start === null && rolls(f.kind)) {
      // The loop begins on the last line of the beat, so that it stays in step.
      const unit = min(1, f.v), was = at.beat - since / beatLong, from = floor(was / unit + 1e-6) * unit
      this.start = floor(this.i - min(size / 2, alone ? since : (at.beat - from) * beatLong))
    }
    const g = f.bands, k = 1 / (rate * .006), kl = 1 / (rate * .008), goalAll = g === 7 || !this.wet && !on && (!tail(f.kind) || this.still > rate / 2) ? 1 : 0
    let loudest = 0
    for (let j = 0; j < n; j++) {
      this.wet = on ? min(1, this.wet + k) : max(0, this.wet - k)
      if (other) this.live = max(0, this.live - kl)
      this.depth += (f.depth - this.depth) * .003
      const x = l[j], y = r[j]
      this.each(f, x, y, this.i + j, T, cycle + j * step, j)
      const w = tail(f.kind) ? 1 : this.wet
      let u = out[0] * w * this.live, v = out[1] * w * this.live
      this.all += (goalAll - this.all) * .004
      const G = this.g
      G[0] += ((g & 1) - G[0]) * .004; G[1] += ((g >> 1 & 1) - G[1]) * .004; G[2] += ((g >> 2 & 1) - G[2]) * .004
      if (this.all < .9999) {
        // Splitting shifts the phase; the sound itself takes the same way, or nothing would cancel.
        const c = this.all, B = this.bands
        u = u * c + B[0].run(u, G[0], G[1], G[2]) * (1 - c)
        v = v * c + B[1].run(v, G[0], G[1], G[2]) * (1 - c)
        l[j] = x * c + B[2].run(x, 1, 1, 1) * (1 - c) + u
        r[j] = y * c + B[3].run(y, 1, 1, 1) * (1 - c) + v
      } else { l[j] = x + u; r[j] = y + v }
      loudest = max(loudest, abs(u), abs(v))
    }
    this.i += n
    // What rings on after the key is off is heard to its end.
    if (this.wet > 0 || loudest > 2e-5) this.still = 0
    else this.still += n
    if (!this.wet && this.all > .999 && (!tail(f.kind) || this.still > size)) {
      this.all = 1
      this.quiet = true; this.mine = tail(f.kind) ? this.mine : null }
  }
  // What the effect adds to one sample, into this.d.
  each(f, x, y, i, T, cycle, j) {
    const d = this.depth, out = this.d, [p, q] = this.line, { rate } = this
    const tap = b => { const v = read(b, i - this.len); return this.fade < 1 ? v * this.fade + read(b, i - this.old) * (1 - this.fade) : v }
    // Where the slow wave of filter, flanger and phaser is; when its length changes it goes there quickly, but not at once.
    if (f.kind >= FLANGER && f.kind <= FILTER3) { const to = .5 - .5 * cos(2 * PI * cycle); this.wave = this.wave === null ? to : this.wave + (to - this.wave) * .003 }
    switch (f.kind) {
      case DELAY: case ECHO: case PINGPONG: {
        const a = tap(p), b = tap(q), w = this.wet
        if (this.fade < 1) this.fade = min(1, this.fade + 1 / (rate * .03))
        if (f.kind === PINGPONG) { const g = .55 + .3 * d; p[i & mask] = soft((x + y) * .5 * w + b * g); q[i & mask] = a * g }
        else { const g = f.kind === ECHO ? .4 + .42 * d : 0; p[i & mask] = soft(x * w + a * g); q[i & mask] = soft(y * w + b * g) }
        // The more comes back, the quieter: many repeats on the beat add up.
        const m = d * (f.kind === DELAY ? 1.15 : 1.15 - .5 * d)
        out[0] = a * m; out[1] = b * m
        return
      }
      case SPIRAL: case HELIX: {
        // The time glides like the speed of a tape, and the pitch with it.
        const turn = f.kind === HELIX, by = max(-.75, min(.75, (T - this.len) * (turn ? .0004 : .0001)))
        this.len += by
        const a = read(p, i - this.len), b = read(q, i - this.len), full = turn && d > .95, g = turn ? (full ? 1 : min(.94, .45 + .6 * d)) : .45 + .38 * d, w = full && this.taken > T ? 0 : this.wet
        this.taken = i - (this.first ??= i)
        if (!this.wet) this.first = null
        // New layers go in more quietly the longer the old ones stay; what is held for good went in as it was.
        if (turn) { this.layer += ((full ? 1 : Math.sqrt(1 - g) * .8) - this.layer) * .003; const e = this.layer; p[i & mask] = soft(x * w * e + a * g); q[i & mask] = soft(y * w * e + b * g) }
        else { const P = this.passes; p[i & mask] = P[1].run(P[0].run(soft(x * w + b * g))); q[i & mask] = P[3].run(P[2].run(soft(y * w + a * g))) }
        const m = turn ? min(1, d * 1.6) : d * (1.15 - .4 * d)
        out[0] = a * m; out[1] = b * m
        return
      }
      case REVERB: {
        const L = this.lines, P = this.passes, long = .5 + 7.5 * (f.v / 100) ** 2, s = this.wet * .42
        const u = P[1].run(P[0].run(x * s)), v = P[3].run(P[2].run(y * s)), z = this.z ??= [0, 0, 0, 0]
        for (let m = 0; m < 4; m++) z[m] = L[m].b[L[m].i]
        const sum = (z[0] + z[1] + z[2] + z[3]) / 2
        for (let m = 0; m < 4; m++) {
          const c = L[m], g = 10 ** (-3 * c.b.length / rate / long)
          c.low += ((z[m] - sum) * g - c.low) * .62
          c.b[c.i] = c.low + (m & 1 ? v : u)
          if (++c.i >= c.b.length) c.i = 0
        }
        out[0] = (z[0] + z[2]) * d * 1.3; out[1] = (z[1] + z[3]) * d * 1.3
        // The X-PAD: from the left only the dark of the room, to the right only its light.
        const to = f.pad < 0 ? .5 : f.pad
        this.shade = this.shade + (to - this.shade) * .001
        const e = this.shade - .5
        if (abs(e) > .002) {
          if (!this.tone || !(j & 15)) { const g = tan(PI * min(rate * .4, e < 0 ? 16000 * 2 ** (e * 13) : 40 * 2 ** (e * 13.5)) / rate); this.tone = [g, 1.2, 1 / (1 + g * (g + 1.2))] }
          const [g, k, n] = this.tone, s = this.room
          for (let c = 0; c < 2; c++) { const v3 = out[c] - s[c * 2 + 1], v1 = n * (s[c * 2] + g * v3), v2 = s[c * 2 + 1] + g * v1; s[c * 2] = 2 * v1 - s[c * 2]; s[c * 2 + 1] = 2 * v2 - s[c * 2 + 1]; out[c] = e < 0 ? v2 : out[c] - k * v1 - v2 }
        }
        return
      }
      case TRANS: {
        const part = cycle - floor(cycle), open = part < (d < .5 ? .5 : .5 - (d - .5) * .6) ? 1 : 1 - min(1, d * 2)
        this.gate += (open - this.gate) * (1 - this.k2)
        out[0] = x * (this.gate - 1); out[1] = y * (this.gate - 1)
        return
      }
      case FILTER: case FILTER3: {
        if (!(j & 15)) { const hz = min(rate * .4, 11000 * 2 ** (-6.2 * this.wave)), g = tan(PI * hz / rate), q = 1.5 - 1.15 * d; this.f = [g, q, 1 / (1 + g * (g + q))] }
        const [g, q, n] = this.f, s = this.low, m = min(1, d * 2.5)
        for (let c = 0; c < 2; c++) {
          const e = c ? y : x, v3 = e - s[c * 2 + 1], v1 = n * (s[c * 2] + g * v3), v2 = s[c * 2 + 1] + g * v1
          s[c * 2] = 2 * v1 - s[c * 2]; s[c * 2 + 1] = 2 * v2 - s[c * 2 + 1]
          out[c] = (v2 - e) * m
        }
        return
      }
      case FLANGER: {
        const at = (.0060 - .0056 * this.wave) * rate, a = read(p, i - at), b = read(q, i - at), g = .3 + .5 * d
        p[i & mask] = soft(x + a * g); q[i & mask] = soft(y + b * g)
        out[0] = a * d * .9; out[1] = b * d * .9
        return
      }
      case PHASER: {
        if (!(j & 15)) { const w = tan(PI * min(.45, 180 * 2 ** (5 * this.wave) / rate)); this.f = (w - 1) / (w + 1) }
        const c = this.f, s = this.ap, g = .25 + .45 * d
        for (let h = 0; h < 2; h++) {
          let v = (h ? y : x) + this.back[h] * g
          for (let m = 0; m < 6; m++) { const e = c * v + s[h * 6 + m]; s[h * 6 + m] = v - c * e; v = e }
          this.back[h] = soft(v)
          out[h] = v * d * (1 - .3 * d)
        }
        return
      }
      case ROLL: case ROLL3: {
        const past = max(0, i - this.start), u = past % T, m = min(1, d * 2), a = this.in[0], b = this.in[1], edge = rate * .004
        let e = read(a, this.start + u), h = read(b, this.start + u)
        // The end of the piece goes over into what came before it: the first stroke keeps its edge.
        if (u > T - edge) { const z = (u - T + edge) / edge, o = this.start + u - T; e += (read(a, o) - e) * z; h += (read(b, o) - h) * z }
        out[0] = (e - x) * m; out[1] = (h - y) * m
        return
      }
      case MOBIUS: {
        // Eight tones, an octave apart, all rising together: the highest goes out as a new lowest one
        // comes in. One octave each time round.
        const turn = floor(cycle), q = this.phase, w = this.tones ??= new Float64Array(18)
        if (this.round !== null && turn !== this.round) { if (turn > this.round) q.copyWithin(1, 0, 8); else q.copyWithin(0, 1, 9) }
        this.round = turn
        if (!(j & 15)) { const part = cycle - turn; for (let m = 0; m < 9; m++) { const u = (m + part) / 9, hz = 27.5 * 2 ** (m + part); w[m] = hz < 9000 ? sin(PI * u) ** 2 : 0; w[m + 9] = hz / rate } }
        const shape = this.shape = this.shape + (max(0, f.pad) - this.shape) * .001
        let sum = 0
        for (let m = 0; m < 9; m++) {
          q[m] += w[m + 9]; if (q[m] >= 1) q[m] -= 1
          if (!w[m]) continue
          const a = 2 * PI * q[m]
          let v = sin(a)
          // More and more of the upper tones: from a sine to a saw.
          if (shape > .01) { const c = 2 * cos(a); let e = 0, g = v; for (let h = 2; h < 7 && h * w[m + 9] < .4; h++) { const n = c * g - e; e = g; g = n; v += n / h * shape } }
          sum += v * w[m]
        }
        out[0] = out[1] = sum * .11 * d
      }
    }
  }
  get k2() { return this.slow ??= Math.exp(-1 / (this.rate * .0015)) }
}
