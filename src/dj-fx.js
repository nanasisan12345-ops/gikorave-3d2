// BEAT FX of the mixer: the fourteen effects of the DJM-900NXS2, as its manual describes them
// (SHOP_REFERENCES.md). They keep to the beat of the song, go to one side or to everything, and
// can be kept to the lows, mids or highs. What is set travels as one event (src/dj-mix.js, 'x').
const { PI, sin, cos, tan, abs, min, max, floor } = Math

const beats = [.0625, .125, .25, .5, .75, 1, 2, 4, 8, 16], strip = beats.slice(0, 8)
const slow = [...beats, 32, 64], waves = [.25, .5, 1, 2, 4, 8, 16, 32]
const sizes = [10, 20, 30, 45, 60, 75, 90, 100], pitches = [-50, -25, -12, 12, 25, 50, 75, 100]
// steps: what the BEAT keys go through. pad: the places of the X-PAD. first: where it begins.
export const effects = [
  ['DELAY', 'ディレイ', '音が1回だけ、遅れて返ってくる', beats, strip, .5],
  ['ECHO', 'エコー', '何度もくり返して、だんだん消えていく', beats, strip, .75],
  ['PING PONG', 'ピンポン', '左右のスピーカーを行ったり来たり', beats, strip, .5],
  ['SPIRAL', 'スパイラル', '響きながら回る。拍を変えると音の高さも動く', beats, strip, .75],
  ['REVERB', 'リバーブ', '大きなホールのように響く', sizes, sizes, 75],
  ['TRANS', 'トランス', '拍に合わせて音を切りきざむ', beats, strip, .5],
  ['FILTER', 'フィルター', '音がこもったり開いたり、波のように動く', slow, waves, 4],
  ['FLANGER', 'フランジャー', 'ジェット機のように、うねる', slow, waves, 4],
  ['PHASER', 'フェイザー', 'シュワシュワと回るような音', slow, waves, 4],
  ['PITCH', 'ピッチ', '速さはそのままで、音の高さだけ変わる', pitches, pitches, 50],
  ['SLIP ROLL', 'スリップロール', '押した所をくり返す。拍を変えるたびに録り直す', beats, strip, .5],
  ['ROLL', 'ロール', '押した所をくり返す。拍を短くすると盛り上がる', beats, strip, .5],
  ['VINYL BRAKE', 'ビニールブレーキ', 'レコードを止めたように、音が下がって止まる', beats, strip, 2],
  ['HELIX', 'ヘリックス', '録った音を重ねていく。拍を変えると高さも動く', beats, strip, 1],
].map(([name, label, says, steps, pad, first]) => ({ name, label, says, steps, pad, first, percent: steps === sizes || steps === pitches }))
const [DELAY, ECHO, PINGPONG, SPIRAL, REVERB, TRANS, FILTER, FLANGER, PHASER, PITCH, SLIP, ROLL, BRAKE, HELIX] = effects.keys()
const parts = { .0625: '1/16', .125: '1/8', .25: '1/4', .5: '1/2', .75: '3/4' }
export const amount = (kind, v) => effects[kind].percent ? (v > 0 && kind === PITCH ? '+' : v < 0 ? '−' : '') + abs(v) + '%' : parts[v] ?? String(v)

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
    this.gate = this.speed = 1
    this.wave = null
    this.layer = fx.depth > .95 ? 1 : .5
    this.turn = 0
    this.lag = 0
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
  key(fx) { return fx.kind + ',' + fx.to + (fx.kind >= SLIP && fx.kind <= BRAKE && fx.on ? ',' + fx.from + (fx.kind < BRAKE ? ',' + fx.v : '') : '') }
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
    const beatLong = 60 / at.bpm * rate, T = max(32, min(size - 4096, f.v * beatLong)), cycle = at.beat / f.v, step = 1 / (f.v * beatLong)
    this.blank = false
    if (!this.len) this.len = this.old = T
    if (f.kind < SPIRAL && this.fade >= 1 && abs(T - this.len) > .5) { this.old = this.len; this.len = T; this.fade = 0 }
    if (this.start === null && (f.kind === SLIP || f.kind === ROLL)) {
      // The loop begins on the last line of the beat, so that it stays in step.
      const unit = min(1, f.v), was = at.beat - max(0, at.t - f.from) / 1000 * rate / beatLong, from = floor(was / unit + 1e-6) * unit
      this.start = floor(this.i - min(size / 2, (at.beat - from) * beatLong))
    }
    const g = f.bands, k = 1 / (rate * .006), kl = 1 / (rate * .008), goalAll = g === 7 || !this.wet && !on && (f.kind > REVERB || this.still > rate / 2) ? 1 : 0
    let loudest = 0
    for (let j = 0; j < n; j++) {
      this.wet = on ? min(1, this.wet + k) : max(0, this.wet - k)
      if (other) this.live = max(0, this.live - kl)
      this.depth += (f.depth - this.depth) * .003
      const x = l[j], y = r[j]
      this.each(f, x, y, this.i + j, T, cycle + j * step, j, at.t)
      const w = f.kind <= REVERB ? 1 : this.wet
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
    if (!this.wet && this.all > .999 && (f.kind > REVERB || this.still > size)) {
      this.all = 1
      this.quiet = true; this.mine = f.kind <= REVERB ? this.mine : null }
  }
  // What the effect adds to one sample, into this.d.
  each(f, x, y, i, T, cycle, j, t) {
    const d = this.depth, out = this.d, [p, q] = this.line, { rate } = this
    const tap = b => { const v = read(b, i - this.len); return this.fade < 1 ? v * this.fade + read(b, i - this.old) * (1 - this.fade) : v }
    // Where the slow wave of filter, flanger and phaser is; when its length changes it goes there quickly, but not at once.
    if (f.kind >= FILTER && f.kind <= PHASER) { const to = .5 - .5 * cos(2 * PI * cycle); this.wave = this.wave === null ? to : this.wave + (to - this.wave) * .003 }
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
        const m = turn ? min(1, d * 1.6) : d * 1.1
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
        return
      }
      case TRANS: {
        const part = cycle - floor(cycle), open = part < (d < .5 ? .5 : .5 - (d - .5) * .6) ? 1 : 1 - min(1, d * 2)
        this.gate += (open - this.gate) * (1 - this.k2)
        out[0] = x * (this.gate - 1); out[1] = y * (this.gate - 1)
        return
      }
      case FILTER: {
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
          out[h] = v * d
        }
        return
      }
      case PITCH: {
        // Two readers that take turns, so that the jump back is never heard.
        const by = 1 + f.v / 100 * d, w = rate * .07, a = this.in[0], b = this.in[1], m = min(1, d * 12)
        this.turn += (1 - by) / w
        this.turn -= floor(this.turn)
        const u = this.turn, v = (u + .5) % 1, g = sin(PI * u) ** 2, h = 1 - g, k = i - 2
        out[0] = (read(a, k - u * w) * g + read(a, k - v * w) * h - x) * m
        out[1] = (read(b, k - u * w) * g + read(b, k - v * w) * h - y) * m
        return
      }
      case SLIP: case ROLL: {
        const past = max(0, i - this.start), u = past % T, m = min(1, d * 2), a = this.in[0], b = this.in[1], edge = rate * .004
        let e = read(a, this.start + u), h = read(b, this.start + u)
        // The end of the piece goes over into what came before it: the first stroke keeps its edge.
        if (u > T - edge) { const z = (u - T + edge) / edge, o = this.start + u - T; e += (read(a, o) - e) * z; h += (read(b, o) - h) * z }
        out[0] = (e - x) * m; out[1] = (h - y) * m
        return
      }
      case BRAKE: {
        const u = max(0, t + j / rate * 1000 - f.from) / 1000 * rate / T, speed = this.speed += (max(0, 1 - min(1, d * 2) * min(1, u)) - this.speed) * .004, g = min(1, speed * 7)
        this.lag += 1 - speed
        if (this.lag > size - 8192) this.lag = 0
        const at = i - this.lag
        out[0] = read(this.in[0], min(i - 1, at)) * g - x; out[1] = read(this.in[1], min(i - 1, at)) * g - y
      }
    }
  }
  get k2() { return this.slow ??= Math.exp(-1 / (this.rate * .0015)) }
}
