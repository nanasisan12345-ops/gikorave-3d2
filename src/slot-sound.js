// A small jazz trio and the sounds of the machine, all made on the spot. The trio plays
// softly while the reels are at rest, and faster with a muted trumpet in the bonus.
const midi = n => 440 * 2 ** ((n - 69) / 12)
// [root, chord notes for the piano, scale for the melody]
const rest = [
  [38, [53, 57, 60, 64], [62, 64, 65, 69, 72]], [43, [53, 57, 59, 64], [62, 65, 67, 71, 74]], [36, [52, 55, 59, 62], [60, 64, 67, 71, 74]], [45, [52, 55, 61, 64], [61, 64, 67, 69, 73]],
  [38, [53, 57, 60, 64], [62, 65, 69, 72, 76]], [43, [53, 57, 59, 65], [62, 65, 68, 71, 74]], [40, [50, 55, 59, 62], [64, 67, 71, 74, 76]], [45, [49, 55, 58, 64], [61, 64, 67, 70, 73]],
]
const swing = [
  [41, [51, 57, 60, 63], [65, 68, 70, 72, 75]], [46, [50, 56, 60, 63], [65, 68, 70, 74, 77]], [41, [51, 57, 60, 63], [65, 68, 71, 72, 75]], [41, [51, 57, 60, 65], [65, 68, 70, 72, 77]],
  [46, [50, 56, 60, 63], [65, 68, 70, 74, 77]], [47, [50, 56, 59, 65], [65, 68, 71, 74, 77]], [43, [53, 58, 62, 65], [67, 70, 72, 74, 77]], [36, [52, 58, 61, 64], [64, 67, 70, 72, 73]],
]

export class SlotSound {
  constructor(ctx, level) {
    this.c = ctx
    this.level = level
    this.out = ctx.createGain()
    this.out.gain.value = 0
    const press = ctx.createDynamicsCompressor()
    press.threshold.value = -14
    press.ratio.value = 5
    this.out.connect(press).connect(ctx.destination)
    this.band = ctx.createGain()
    this.band.gain.value = .5
    this.band.connect(this.out)
    // A short room, so that the dry tones sit together.
    const room = this.room = ctx.createConvolver(), tail = ctx.createBuffer(2, ctx.sampleRate * .9, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = tail.getChannelData(ch)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / ctx.sampleRate * 6.5)
    }
    room.buffer = tail
    const wet = ctx.createGain()
    wet.gain.value = .16
    room.connect(wet).connect(this.out)
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.style = 'rest'
    this.beat = 0
    this.next = 0
    this.coins = 0
  }
  /* ------- voices */
  tone(freq, at, length, gain, { type = 'sine', to = this.out, attack = .004, slide, wet = false } = {}) {
    const { c } = this, o = c.createOscillator(), g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, at)
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + length)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + attack)
    g.gain.exponentialRampToValueAtTime(.0001, at + length)
    o.connect(g).connect(to)
    if (wet) g.connect(this.room)
    o.start(at)
    o.stop(at + length + .03)
    return o
  }
  hiss(at, length, gain, type, freq, q = .8, to = this.out) {
    const { c } = this, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
    s.buffer = this.noise
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    g.gain.setValueAtTime(gain, at)
    g.gain.exponentialRampToValueAtTime(.0001, at + length)
    s.connect(f).connect(g).connect(to)
    s.start(at, Math.random() * .8)
    s.stop(at + length + .02)
  }
  vibes(note, at, gain = .16, length = 1.1) {
    this.tone(midi(note), at, length, gain, { wet: true })
    this.tone(midi(note) * 4, at, length * .3, gain * .28, { wet: true })
  }
  brass(notes, at, length, gain = .09) {
    const { c } = this, f = c.createBiquadFilter(), g = c.createGain()
    f.type = 'lowpass'
    f.Q.value = 1.2
    f.frequency.setValueAtTime(500, at)
    f.frequency.linearRampToValueAtTime(3100, at + .06)
    f.frequency.exponentialRampToValueAtTime(1100, at + length)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + .025)
    g.gain.setValueAtTime(gain, at + length * .72)
    g.gain.exponentialRampToValueAtTime(.0001, at + length)
    f.connect(g).connect(this.out)
    g.connect(this.room)
    for (const n of notes) for (const cents of [-6, 6]) {
      const o = c.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = midi(n)
      o.detune.setValueAtTime(cents - 60, at)
      o.detune.linearRampToValueAtTime(cents, at + .05)
      o.connect(f)
      o.start(at)
      o.stop(at + length + .03)
    }
  }
  trumpet(note, at, length, gain = .075) {
    const { c } = this, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), v = c.createOscillator(), depth = c.createGain()
    o.type = 'sawtooth'
    o.frequency.value = midi(note)
    f.type = 'bandpass'
    f.frequency.value = 1500
    f.Q.value = 1.3
    v.frequency.value = 5.6
    depth.gain.setValueAtTime(0, at)
    depth.gain.linearRampToValueAtTime(length > .25 ? 16 : 4, at + length * .7)
    v.connect(depth).connect(o.detune)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + .02)
    g.gain.exponentialRampToValueAtTime(.0001, at + length)
    o.connect(f).connect(g).connect(this.band)
    g.connect(this.room)
    for (const n of [o, v]) { n.start(at); n.stop(at + length + .03) }
  }
  /* ------- the trio, planned a little ahead of the clock */
  play(style) {
    if (this.style === style) return
    this.style = style
    this.beat = 0
    this.next = Math.max(this.next, this.c.currentTime + (style === 'bonus' ? .05 : .4))
  }
  quarter(at, long) {
    const fast = this.style === 'bonus', tune = fast ? swing : rest, bar = Math.floor(this.beat / 4) % tune.length, q = this.beat % 4
    const [root, chord, scale] = tune[bar], after = tune[(bar + 1) % tune.length][0], off = at + long * .66, r = Math.random
    const walk = [root, root + (chord.includes(root + 16) || chord.includes(root + 28) ? 4 : 3), root + 7, after + (r() < .5 ? 1 : -1)][q]
    const f = midi(walk)
    this.tone(f, at, long * 1.05, .30, { type: 'triangle', to: this.band, attack: .008 })
    this.tone(f * 2, at, long * .4, .06, { to: this.band })
    this.hiss(at, .16, fast ? .055 : .035, 'highpass', 7200, .7, this.band)
    if (q % 2) {
      this.hiss(off, .09, fast ? .05 : .028, 'highpass', 7800, .7, this.band)
      this.hiss(at, .05, .05, 'highpass', 5200, .8, this.band)
    }
    if (fast && q % 2) this.hiss(at, .13, .09, 'bandpass', 1900, .8, this.band)
    // The piano answers between the beats.
    if (r() < (fast ? .55 : .34)) for (const n of chord) {
      const t = r() < .6 ? off : at
      this.tone(midi(n + (fast ? 0 : 12)), t, fast ? .22 : .75, .034, { type: 'triangle', to: this.band, wet: true })
    }
    if (fast) {
      if (r() < .78) this.trumpet(scale[Math.floor(r() * scale.length)] + (r() < .15 ? 12 : 0), at, long * (r() < .3 ? 1.4 : .6))
      if (r() < .5) this.trumpet(scale[Math.floor(r() * scale.length)], off, long * .34, .06)
    } else if (r() < .20) this.vibes(scale[Math.floor(r() * scale.length)] + 12, r() < .5 ? at : off, .035, 1.4)
    this.beat++
  }
  frame() {
    const { c } = this, now = c.currentTime
    this.out.gain.setTargetAtTime(Math.min(1, this.level() * 1.5), now, .04)
    if (this.next < now - .5) this.next = now + .08
    const long = 60 / (this.style === 'bonus' ? 188 : 122)
    while (this.style !== 'off' && this.next < now + .24) {
      this.quarter(this.next, long)
      this.next += long
    }
  }
  duck(low) {
    this.band.gain.setTargetAtTime(low ? .16 : this.style === 'bonus' ? .62 : .5, this.c.currentTime, .06)
  }
  /* ------- the machine */
  lever() {
    const t = this.c.currentTime
    this.tone(150, t, .12, .22, { type: 'triangle', slide: 70 })
    this.hiss(t, .05, .12, 'bandpass', 1300)
    this.hiss(t + .20, .06, .16, 'bandpass', 900)
    this.tone(92, t + .20, .14, .24, { type: 'triangle', slide: 60 })
  }
  click() {
    const t = this.c.currentTime
    this.hiss(t, .018, .16, 'highpass', 3200)
    this.tone(1250, t, .03, .07, { type: 'square', slide: 700 })
  }
  // Something great is waiting to be lined up.
  chance() {
    const t = this.c.currentTime + .22
    ;[76, 83, 88, 95].forEach((n, i) => this.vibes(n, t + i * .075, .15, .9))
  }
  drop() {
    const t = this.c.currentTime
    for (const [d, f] of [[0, 2900], [.07, 3500], [.13, 2600]]) this.tone(f, t + d, .10, .045, { wet: true })
  }
  thud(i) {
    const t = this.c.currentTime
    this.tone(210 - i * 18, t, .13, .34, { type: 'triangle', slide: 88 })
    this.hiss(t, .035, .22, 'bandpass', 2100)
    this.tone([523, 659, 784][i], t, .16, .05, { type: 'triangle', wet: true })
  }
  // A brush roll and rising chords while the last reel is still turning.
  reach(length, rank) {
    const t = this.c.currentTime, n = Math.floor(length / .062)
    for (let i = 0; i < n; i++) this.hiss(t + i * .062, .07, .025 + .10 * i / n, 'bandpass', 1500 + 1500 * i / n, .7)
    const steps = Math.floor(length / .26)
    for (let i = 0; i < steps; i++) for (const k of [0, 3, 6, 9]) this.tone(midi(57 + i + k + rank), t + i * .26, .24, .035 + .02 * i / steps, { type: 'triangle', wet: true })
  }
  miss() {
    const t = this.c.currentTime
    this.tone(midi(55), t, .3, .10, { type: 'triangle', slide: midi(52) })
  }
  coin(speed = 1) {
    const t = this.c.currentTime
    if (t - this.coins < .022) return
    this.coins = t
    const f = 3100 + Math.random() * 1700, g = Math.min(.05, .016 + speed * .017)
    this.tone(f, t, .13, g)
    this.tone(f * 1.51, t, .08, g * .6)
    this.tone(f * 2.27, t, .05, g * .35)
  }
  win(tier) {
    const t = this.c.currentTime + .02
    if (tier === 0) return [72, 79].forEach((n, i) => this.vibes(n, t + i * .08, .11, .5))
    if (tier === 1) return [67, 71, 74, 79].forEach((n, i) => this.vibes(n, t + i * .085, .15))
    if (tier === 2) {
      ;[60, 64, 67, 71, 74, 79, 83].forEach((n, i) => this.vibes(n, t + i * .07, .16))
      return [[0, .16], [.24, .16], [.42, .7]].forEach(([d, l]) => this.brass([60, 64, 67, 71, 74], t + .1 + d, l, .035))
    }
    const top = tier === 3 ? 0 : 2
    const hits = [[0, .15, 0], [.2, .15, 0], [.4, .15, 0], [.6, .42, 5], [1.08, .15, 3], [1.28, 1.5, 7]]
    for (const [d, l, up] of hits) {
      this.brass([53, 57, 60, 64, 67, 72].map(n => n + up + top), t + d, l, .034)
      this.hiss(t + d, .5, .10, 'highpass', 5200)
      this.tone(midi(41 + up % 7), t + d, .3, .26, { type: 'triangle' })
    }
    ;[72, 76, 79, 83, 86, 88, 91, 95].forEach((n, i) => this.vibes(n, t + 1.4 + i * .06, .12))
  }
  // The band breaks off, a run upwards, then the bonus tune sets in.
  bonus() {
    const t = this.c.currentTime + .05
    ;[53, 56, 59, 60, 63, 65, 68, 71, 72, 75, 77, 80, 83, 84].forEach((n, i) => this.trumpet(n + 5, t + i * .07, .14, .10))
    this.brass([53, 57, 63, 67, 72], t + 1.05, .2, .036)
    this.brass([53, 57, 63, 67, 74], t + 1.35, 1.3, .036)
    this.hiss(t + 1.35, 1.2, .14, 'highpass', 4600)
  }
  stop() {
    this.style = 'off'
    this.out.gain.setTargetAtTime(0, this.c.currentTime, .12)
    setTimeout(() => this.out.disconnect(), 900)
  }
}
