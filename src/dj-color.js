// SOUND COLOR FX of the mixer: one of six for all channels, turned by the COLOR knob of each. In the
// middle nothing happens; to the left and to the right it works in two ways (docs/DJ_GEAR_FUNCTIONS.md).
// PARAMETER sets what the manual says for each: feedback, centre, loudness, crushing, resonance.
export const colors = ['', 'FILTER', 'SPACE', 'DUB ECHO', 'SWEEP', 'NOISE', 'CRUSH']
const [, FILTER, SPACE, DUB, SWEEP, NOISE, CRUSH] = colors.keys()
const { PI, tan, abs, min, max, floor, round, tanh, random } = Math
const soft = v => abs(v) < .8 ? v : Math.sign(v) * (.8 + .4 * tanh((abs(v) - .8) / .4))

// A filter for two channels: low, band and high at once.
class Svf {
  constructor(rate) { this.rate = rate; this.s = [0, 0, 0, 0]; this.low = this.high = this.band = 0; this.set(1000, 1.41) }
  set(hz, k) { const g = this.g = tan(PI * min(hz, this.rate * .45) / this.rate); this.k = k; this.n = 1 / (1 + g * (g + k)) }
  run(x, c) {
    const { s, g, k } = this, i = c * 2, v3 = x - s[i + 1], v1 = this.n * (s[i] + g * v3), v2 = s[i + 1] + g * v1
    s[i] = 2 * v1 - s[i]; s[i + 1] = 2 * v2 - s[i + 1]
    this.low = v2; this.band = k * v1; this.high = x - k * v1 - v2
  }
}

export class Color {
  constructor(rate) { Object.assign(this, { rate, kind: 0, wet: 0, goal: 0, amt: 0, hz: 20000, up: false, a: new Svf(rate), b: new Svf(rate), out: [0, 0], held: [0, 0], n: 0, loud: 0 }) }
  // Once for each block. v: the COLOR knob; p: PARAMETER; beat: ms of one.
  aim(kind, v, p, beat) {
    const d = v - .5, on = kind > 0 && abs(d) > .02
    // Another one comes in when the last one has gone.
    if (kind !== this.kind) { this.goal = 0; if (this.wet > .001) return; this.kind = kind; this.clear() }
    this.goal = on ? 1 : 0
    if (!on) return
    const up = this.up = d > 0, amt = this.amt += ((abs(d) - .02) / .48 - this.amt) * .25, go = to => this.hz += (to - this.hz) * .25
    this.p = p
    if (kind === FILTER) this.a.set(go(up ? 24 * 2 ** (amt * 8.4) : 20000 * 2 ** (-amt * 7.6)), p < .5 ? 1.05 + (.5 - p) * 1.1 : 1.05 - (p - .5) * 1.7)
    else if (kind === SWEEP) this.a.set(go(200 * 2 ** (p * 5.3)), up ? 3 - 2.75 * amt ** .5 : .15 + 2.6 * amt ** 1.3)
    else if (kind === NOISE) { this.a.set(go(up ? 30 * 2 ** (amt * 8.2) : 16000 * 2 ** (-amt * 6.4)), .8); this.loud = p ** 1.6 * min(1, amt * 4) * .55 }
    else if (kind === CRUSH) { this.a.set(go(up ? 30 * 2 ** (amt * 5.6) : 20), 1.2); this.step = 2 ** -(11 - amt * (4 + 5 * p)); this.each = 1 + amt * (4 + 26 * p) }
    else {
      // What is let into the room or the echo.
      if (kind === SPACE) up ? this.a.set(500, 1.41) : this.a.set(2600, 1.41)
      else { this.a.set(up ? 2600 : 250, 1.41); this.b.set(2600, 1.41) }
      this.long = max(.06, min(.6, beat / 2000)) * this.rate
      this.back = .25 + .66 * p
      this.fade ??= this.long
    }
  }
  clear() {
    for (const f of [this.a, this.b]) f.s.fill(0)
    this.hz = this.kind === FILTER && !this.up ? 20000 : this.kind === NOISE ? 16000 : 1000
    this.amt = 0; this.fade = undefined
    if (this.kind === SPACE) { this.room = [43.1, 53.9, 61.3, 73.7].map(ms => ({ b: new Float32Array(floor(ms / 1000 * this.rate)), i: 0, low: 0 })) } else this.room = null
    if (this.kind === DUB) { this.line = [0, 1].map(() => new Float32Array(2 ** 16)); this.at = 0 } else this.line = null
  }
  // Something to be heard of it? (Else the sound is left alone.)
  get busy() { return this.goal > 0 || this.wet > .0005 }
  // White noise comes in before HI, MID and LOW: they shape it too. Into out.
  hiss(c) { if (this.kind !== NOISE || !this.busy) return 0; this.a.run(random() * 2 - 1, c); return (this.up ? this.a.high : this.a.low) * this.loud * this.wet }
  // One sample of both sides, into out.
  run(x, y) {
    const { out, a } = this
    this.wet += (this.goal - this.wet) * .002
    out[0] = x; out[1] = y
    if (!this.busy || this.kind === NOISE) return out
    const w = this.wet, { up, amt } = this
    switch (this.kind) {
      case FILTER: for (let c = 0; c < 2; c++) { a.run(out[c], c); out[c] += ((up ? a.high : a.low) - out[c]) * w } break
      case SWEEP: { const m = w * min(1, amt * (up ? 3 : 6)), g = 1 + amt * .7; for (let c = 0; c < 2; c++) { a.run(out[c], c); out[c] += ((up ? a.band * g : out[c] - a.band) - out[c]) * m } break }
      case CRUSH: {
        // Held for a while, and in few steps.
        if (++this.n >= this.each) { this.n -= this.each; for (let c = 0; c < 2; c++) this.held[c] = round(out[c] / this.step) * this.step }
        const m = w * min(1, amt * 5)
        for (let c = 0; c < 2; c++) { let v = this.held[c]; if (up) { a.run(v, c); v = a.high } out[c] += (v - out[c]) * m }
        break
      }
      case SPACE: {
        const L = this.room, z = this.z ??= [0, 0, 0, 0], long = .5 + 7 * this.p ** 2
        for (let m = 0; m < 4; m++) z[m] = L[m].b[L[m].i]
        const sum = (z[0] + z[1] + z[2] + z[3]) / 2
        a.run(x, 0); const u = (up ? a.high : a.low) * .4 * w
        a.run(y, 1); const v = (up ? a.high : a.low) * .4 * w
        for (let m = 0; m < 4; m++) { const c = L[m], g = 10 ** (-3 * c.b.length / this.rate / long); c.low += ((z[m] - sum) * g - c.low) * .7; c.b[c.i] = c.low + (m & 1 ? v : u); if (++c.i >= c.b.length) c.i = 0 }
        const m = amt * w, g = up ? 2.2 : 1.2
        out[0] = x * (1 - m * .3) + (z[0] + z[2]) * m * g; out[1] = y * (1 - m * .3) + (z[1] + z[3]) * m * g
        break
      }
      case DUB: {
        const [p, q] = this.line, mask = p.length - 1, i = this.at++
        this.fade += max(-.5, min(.5, (this.long - this.fade) * .0005))
        const at = i - this.fade, j = floor(at), f = at - j, l = p[j & mask] * (1 - f) + p[j + 1 & mask] * f, r = q[j & mask] * (1 - f) + q[j + 1 & mask] * f
        for (let c = 0; c < 2; c++) {
          a.run(c ? y : x, c)
          let e = a.high
          if (!up) { this.b.run(e, c); e = this.b.low }
          ;(c ? q : p)[i & mask] = soft(e * w + (c ? r : l) * this.back)
        }
        const m = min(1, amt * 1.2) * w * (up ? 2.2 : 1.5)
        out[0] = x + l * m; out[1] = y + r * m
      }
    }
    return out
  }
}
