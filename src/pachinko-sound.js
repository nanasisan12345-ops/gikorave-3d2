// What ネコ夏祭り sounds like: the balls and the hammer, the figures, the tension before the
// last one stops, the win. All made on the spot; the tunes are in pachinko-tunes.js.
import { SlotSound } from './slot-sound.js'
import { noteAt, tunes } from './pachinko-tunes.js'

const hz = n => 440 * 2 ** ((n - 69) / 12), any = list => list[Math.floor(Math.random() * list.length)], vary = (v, part = .08) => v * (1 + (Math.random() * 2 - 1) * part)
// Up the scale with every ball in the great pocket.
const steps = [72, 74, 76, 79, 81, 84, 86, 88]

export class FestivalSound extends SlotSound {
  constructor(...a) {
    super(...a)
    this.style = 'none'
    this.last = this.poured = 0
    this.lift = 0
    // Left, middle and right of the board.
    this.sides = [-.55, -.28, 0, .28, .55].map(v => { const p = this.c.createStereoPanner(); p.pan.value = v; p.connect(this.out); return p })
  }
  side(x = 0) { return this.sides[Math.max(0, Math.min(4, Math.round(x / 80) + 2))] }

  /* ------- the band */
  // Every tune has its own way out, so that it can break off at once.
  play(style, { lift = 0, wait = 0, fade = .05 } = {}) {
    if (this.style === style) return
    const { c } = this, t = c.currentTime, old = this.band
    old.gain.cancelScheduledValues(t)
    old.gain.setTargetAtTime(0, t, fade)
    setTimeout(() => old.disconnect(), 1500)
    this.style = style
    this.lift = lift
    this.at = 0
    this.next = t + .05 + wait
    this.band = c.createGain()
    this.band.gain.value = tunes[style]?.level ?? 1
    this.band.connect(this.out)
  }
  // Softer while nobody plays.
  soft(on) {
    const level = tunes[this.style]?.level
    if (level && on !== this.low) this.band.gain.setTargetAtTime(level * (on ? .3 : 1), this.c.currentTime, .5)
    this.low = on
  }
  frame() {
    const now = this.c.currentTime, t = tunes[this.style]
    this.out.gain.setTargetAtTime(Math.min(1, this.level() * 1.5), now, .04)
    if (!t) return
    if (this.next < now - .1) this.next = now + .05
    const long = 15 / t.bpm
    while (this.next < now + .2) {
      this.step(t, this.at++, this.next, long)
      this.next += long
    }
  }
  step(t, n, at, long) {
    const bar = Math.floor(n / 16), s = n % 16, eighth = s >> 1, again = Math.floor(bar / t.melody.length) % 2
    const key = this.lift + (t.climb ? bar * t.climb : 0), chord = t.chords[bar % t.chords.length]
    if (eighth % 2) at += long * 2 * t.swing
    this.drum(t.drums[t.climb ? Math.min(bar, t.drums.length - 1) : bar % t.drums.length][s], at)
    if (!(s % 2)) {
      const low = { 1: 0, 5: 7, 8: 12 }[t.bass[eighth]]
      if (low != null) this.bass(chord[0] + key + low, at, long * 1.8)
      const m = noteAt(t, bar, eighth)
      if (m && t.lead !== 'none') {
        const tone = m.n + key, time = m.long * long * 2
        // The second time round another voice leads, and a third joins it.
        const voice = again ? { flute: 'flute', mallet: 'flute', synth: 'horn', horn: 'synth' }[t.lead] : t.lead
        this[voice](tone, at, time, voice === 'flute' ? .10 : .085)
        if (again && !t.climb && t.lead !== 'flute') this.mallet(tone + 12, at, time, .035)
      }
    }
    if (t.chop[s] === 'x') {
      if (t.back === 'tremble') for (const k of [0, 3, 6]) this.tone(hz(69 + key + k + (s % 4 ? 0 : 12)), at, long * 1.7, .022, { type: 'triangle', to: this.band, wet: true })
      else if (t.back === 'stab') this.stab(chord.slice(1).map(v => v + key), at, long * 1.5)
      else this.pluck(chord[1 + (n * 5 + bar) % 3] + key + (s ? 12 : 0), at, s ? .055 : .08)
    }
  }
  drum(kind, at) {
    const to = this.band
    if (kind === 'T' || kind === 't') {
      const big = kind === 'T'
      this.tone(big ? 104 : 158, at, big ? .30 : .16, big ? .42 : .20, { type: 'triangle', to, slide: big ? 56 : 104, attack: .002 })
      this.hiss(at, .03, big ? .12 : .07, 'bandpass', big ? 520 : 880, .8, to)
    } else if (kind === 'k') { this.hiss(at, .025, .16, 'bandpass', 1750, 2.4, to); this.tone(1020, at, .03, .05, { to }) }
    else if (kind === 'c' || kind === 'C') for (const [f, g] of [[2210, .030], [3340, .022], [5230, .010]]) this.tone(vary(f, .004), at, kind === 'C' ? .5 : .07, g, { to, attack: .001 })
    else if (kind === 'K') { this.tone(148, at, .15, .50, { to, slide: 44, attack: .001 }); this.hiss(at, .012, .10, 'lowpass', 2600, .7, to) }
    else if (kind === 'S') { this.hiss(at, .13, .19, 'highpass', 1500, .7, to); this.tone(205, at, .08, .16, { type: 'triangle', to, slide: 150 }) }
    else if (kind === 'h') this.hiss(at, .035, vary(.05, .3), 'highpass', 8200, .7, to)
  }
  /* ------- voices of the band */
  bass(n, at, long) {
    const { c } = this, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain()
    o.type = 'sawtooth'
    o.frequency.value = hz(n)
    f.type = 'lowpass'
    f.frequency.setValueAtTime(900, at)
    f.frequency.exponentialRampToValueAtTime(260, at + long)
    this.shape(g, at, long, .19, .006)
    o.connect(f).connect(g).connect(this.band)
    o.start(at); o.stop(at + long + .03)
  }
  shape(g, at, long, gain, attack) {
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + attack)
    g.gain.setValueAtTime(gain * .8, at + Math.max(attack, long * .7))
    g.gain.exponentialRampToValueAtTime(.0001, at + long)
  }
  // A bamboo flute: a grace note from above, breath, and a trembling end.
  flute(n, at, long, gain = .10) {
    const { c } = this, o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), d = c.createGain(), f = hz(n)
    o.type = 'triangle'
    o.frequency.setValueAtTime(f * 1.122, at)
    o.frequency.setValueAtTime(f * 1.122, at + .035)
    o.frequency.exponentialRampToValueAtTime(f, at + .055)
    v.frequency.value = 5.4
    d.gain.setValueAtTime(0, at)
    d.gain.linearRampToValueAtTime(long > .4 ? f * .012 : 0, at + long * .8)
    v.connect(d).connect(o.frequency)
    this.shape(g, at, long * .96, gain, .03)
    o.connect(g).connect(this.band)
    g.connect(this.room)
    this.tone(f * 2, at + .04, Math.max(.1, long * .8), gain * .16, { to: this.band, attack: .03 })
    this.hiss(at, Math.min(.14, long), gain * .5, 'bandpass', f * 2, 3, this.band)
    for (const x of [o, v]) { x.start(at); x.stop(at + long + .03) }
  }
  // A plucked string.
  pluck(n, at, gain = .08) {
    const { c } = this, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(hz(n) * 1.012, at)
    o.frequency.exponentialRampToValueAtTime(hz(n), at + .05)
    f.type = 'lowpass'
    f.Q.value = 3
    f.frequency.setValueAtTime(4200, at)
    f.frequency.exponentialRampToValueAtTime(520, at + .22)
    g.gain.setValueAtTime(gain, at)
    g.gain.exponentialRampToValueAtTime(.0001, at + .34)
    o.connect(f).connect(g).connect(this.band)
    g.connect(this.room)
    o.start(at); o.stop(at + .36)
    this.hiss(at, .012, gain * .8, 'bandpass', 2600, 1.2, this.band)
  }
  mallet(n, at, _long, gain = .085) {
    this.tone(hz(n), at, .42, gain * 1.5, { to: this.band, wet: true, attack: .002 })
    this.tone(hz(n) * 3.98, at, .09, gain * .5, { to: this.band, attack: .001 })
  }
  synth(n, at, long, gain = .085) { this.saws([[n, -7], [n, 7]], at, long * .94, gain, 'square', 2400, 1700) }
  horn(n, at, long, gain = .085) { this.saws([[n, -5], [n, 5], [n - 12, 0]], at, long * .92, gain * .85, 'sawtooth', 700, 2900) }
  stab(notes, at, long) { this.saws(notes.map(n => [n, 0]), at, long, .036, 'sawtooth', 2600, 1300) }
  saws(notes, at, long, gain, type, from, to, out = this.band) {
    const { c } = this, f = c.createBiquadFilter(), g = c.createGain()
    f.type = 'lowpass'
    f.Q.value = 1.4
    f.frequency.setValueAtTime(from, at)
    f.frequency.exponentialRampToValueAtTime(to, at + Math.min(.09, long * .4))
    this.shape(g, at, long, gain, .012)
    f.connect(g).connect(out)
    g.connect(this.room)
    for (const [n, cents] of notes) {
      const o = c.createOscillator()
      o.type = type
      o.frequency.value = hz(n)
      o.detune.value = cents
      o.connect(f)
      o.start(at); o.stop(at + long + .03)
    }
  }

  /* ------- balls and hammer */
  shot() {
    const t = this.c.currentTime, to = this.side(180)
    // The magnet draws, the hammer strikes, the ball runs up the rail.
    this.hiss(t, .014, vary(.20, .25), 'bandpass', vary(2300), 1.6, to)
    this.tone(vary(176), t, .06, vary(.19, .2), { type: 'triangle', to, slide: 92, attack: .001 })
    this.tone(vary(3650, .06), t + .016, .045, .05, { to, attack: .001 })
    this.hiss(t + .02, .22, .024, 'bandpass', vary(4600), 5, this.side(-160))
  }
  nail(v, x) {
    const t = this.c.currentTime
    if (t - this.last < .022) return
    this.last = t
    const g = Math.min(.095, .016 + v * .00009) * (.7 + Math.random() * .5), f = any([4180, 4620, 5010, 5480, 6120, 6730]) * (1 + x / 3000), to = this.side(x)
    this.tone(vary(f, .03), t, .045, g, { to, attack: .001 })
    this.tone(vary(f * 1.62, .03), t, .022, g * .5, { to, attack: .001 })
  }
  lost() { this.tone(vary(420, .2), this.c.currentTime, .05, .045, { type: 'triangle', slide: 260 }) }
  // Metal balls run into the tray, one after another.
  pour(n) {
    const t = this.c.currentTime, from = Math.max(t + .10, this.poured)
    if (from > t + 1.4) return
    for (let i = 0; i < n * 2; i++) {
      const at = from + i * .034 + Math.random() * .016, f = 2700 + Math.random() * 2600, g = vary(.075, .4)
      this.tone(f, at, .05, g, { to: this.side(any([-80, 0, 80])), attack: .001 })
      this.tone(f * 2.37, at, .02, g * .4, { attack: .001 })
      if (!(i % 3)) this.hiss(at, .03, .06, 'bandpass', 1500, 1.4)
    }
    this.poured = from + n * 2 * .034
  }
  start() {
    const t = this.c.currentTime
    this.tone(690, t, .07, .10, { type: 'triangle', slide: 420, attack: .002 })
    for (const [i, n] of [79, 86, 91].entries()) this.vibes(n, t + .03 + i * .05, .085, .4)
  }
  pocket(x) {
    const t = this.c.currentTime
    this.tone(520, t, .06, .09, { type: 'triangle', to: this.side(x), slide: 330 })
    for (const [i, n] of [88, 84].entries()) this.vibes(n, t + i * .07, .06, .35)
  }
  // The colour of a ball that waits: the rarer it is, the more it says.
  hold(tone) {
    const t = this.c.currentTime + .16
    if (tone === 'blue') [81, 88].forEach((n, i) => this.vibes(n, t + i * .08, .09, .6))
    if (tone === 'red') { [76, 82, 88, 94].forEach((n, i) => this.vibes(n, t + i * .06, .13, .7)); this.tone(98, t, .4, .30, { type: 'triangle', slide: 52 }) }
    if (tone === 'gold') { this.shine(t, 2); this.tone(82, t, .7, .40, { type: 'triangle', slide: 40 }); this.hiss(t, .9, .07, 'highpass', 6500) }
  }

  /* ------- the figures */
  turn(quick) {
    const t = this.c.currentTime
    if (quick) return this.hiss(t, .10, .035, 'bandpass', 2600, 1.2)
    const [a, b] = any([[69, 76], [71, 78], [74, 81]])
    this.tone(hz(a), t, .09, .05, { type: 'square', wet: true })
    this.tone(hz(b), t + .07, .14, .05, { type: 'square', wet: true })
    this.hiss(t, .22, .035, 'bandpass', 1900, 1.5)
  }
  stopped(i, quick) {
    const t = this.c.currentTime, g = quick ? .6 : 1
    this.tone(vary([196, 208, 170][i], .02), t, .11, .30 * g, { type: 'triangle', slide: 92, attack: .001 })
    this.hiss(t, .03, .15 * g, 'bandpass', 1500, 1.1)
    this.vibes([76, 79, 72][i], t, .085 * g, .3)
  }
  // Two alike.
  alike() {
    const t = this.c.currentTime
    for (const [d, g] of [[0, .5], [.17, .62]]) { this.tone(128, t + d, .4, g, { type: 'triangle', slide: 48, attack: .001 }); this.hiss(t + d, .05, .2, 'bandpass', 700) }
    this.brass([62, 65, 68, 74, 80], t + .17, .62, .042)
    this.hiss(t + .17, .9, .12, 'highpass', 5200)
    ;[86, 89, 92, 98].forEach((n, i) => this.vibes(n, t + .20 + i * .05, .10, .7))
  }
  // The last figure creeps from place to place.
  creep(k) { this.tone(vary(900 + 700 * k, .02), this.c.currentTime, .04, .05 + .05 * k, { type: 'square', attack: .001 }) }
  scene(kind) {
    const t = this.c.currentTime
    if (kind === 'fish') {
      for (let i = 0; i < 9; i++) this.drip(t + i * .07, 420 + i * 95, .12)
      this.hiss(t, .7, .13, 'lowpass', 1100)
      return [69, 74, 77, 81, 86].forEach((n, i) => this.vibes(n, t + .55 + i * .08, .13, 1.1))
    }
    this.tone(74, t, 1.1, .55, { type: 'triangle', slide: 34 })
    this.hiss(t, 1.1, .20, 'lowpass', 1300)
    for (const [d, up, l] of [[.30, 0, .16], [.50, 0, .16], [.70, 5, .8]]) this.brass([50, 57, 62, 65, 69, 74].map(n => n + up), t + d, l, .040)
    this.whistle(t + .4, 1.3, .05)
  }
  drip(at, f, g) { this.tone(f, at, .09, g, { slide: f * 1.9, wet: true, attack: .003 }) }
  whistle(at, long, g) { this.tone(900, at, long, g, { slide: 2700, wet: true, attack: .08 }); this.hiss(at, long, g * .5, 'bandpass', 2400, 2) }
  // What moves in the picture while it is still open.
  stir(kind) {
    const t = this.c.currentTime
    if (kind === 'fish') { const f = 380 + Math.random() * 420; this.drip(t, f, .09); if (Math.random() < .6) this.drip(t + .09, f * 1.3, .06); return this.hiss(t, .24, .05, 'bandpass', 900, .8) }
    if (Math.random() < .5) return this.whistle(t, .5 + Math.random() * .4, .025)
    this.crackle(t, 6, .035)
    this.tone(88, t, .4, .18, { type: 'triangle', slide: 44 })
  }
  crackle(t, n, g) { for (let i = 0; i < n; i++) this.hiss(t + i * .045 + Math.random() * .04, .05, vary(g, .4), 'highpass', 4300) }
  // The last breath before it is decided: a roll that quickens. It hangs on the tune and
  // breaks off with it.
  roll() {
    const t = this.c.currentTime + .02
    for (let i = 0, d = 0; d < 1.35; i++) {
      const k = d / 1.35
      this.tone(118 + 50 * k, t + d, .13, .22 + .30 * k, { type: 'triangle', to: this.band, slide: 70, attack: .001 })
      this.hiss(t + d, .03, .08 + .10 * k, 'bandpass', 800 + 900 * k, .8, this.band)
      this.saws([[69 + Math.round(12 * k), 0], [75 + Math.round(12 * k), 0]], t + d, .06, .03 + .03 * k, 'square', 2600, 1800)
      d += .13 - .08 * k
    }
  }
  miss(kind) {
    const t = this.c.currentTime
    if (kind === 'fish') { this.hiss(t, .10, .16, 'highpass', 2400); this.drip(t + .10, 260, .2); this.hiss(t + .1, .4, .10, 'lowpass', 900) }
    if (kind === 'fire') { this.tone(620, t, .7, .09, { slide: 140, wet: true }); this.hiss(t + .6, .16, .10, 'lowpass', 700) }
    const slow = kind === 'normal' ? 0 : .35
    ;[67, 64, 60].forEach((n, i) => this.tone(hz(n), t + slow + i * .16, i === 2 ? .5 : .15, .10, { type: 'triangle', wet: true }))
  }

  /* ------- winning */
  // The bright cry of the machine: fast sweeps, each a little higher.
  shine(t, n) {
    for (let i = 0; i < n; i++) for (const [m, g] of [[1, .09], [1.5, .06], [2.01, .04]])
      this.tone(1100 * m * 1.12 ** i, t + i * .17, .19, g, { slide: 2900 * m * 1.06 ** i, wet: true, attack: .006 })
  }
  hit(kind) {
    const t = this.c.currentTime
    this.tone(78, t, 1.1, .62, { type: 'triangle', slide: 30, attack: .001 })
    this.hiss(t, 1.2, .24, 'lowpass', 1500)
    this.shine(t + .02, 5)
    if (kind === 'fish') for (let i = 0; i < 10; i++) this.drip(t + i * .05, 500 + i * 110, .10)
    else this.crackle(t + .2, 14, .06)
    this.hiss(t + .1, 1.4, .10, 'highpass', 6000)
  }
  // About three seconds, then the tune of the rounds sets in.
  fanfare(seven) {
    const t = this.c.currentTime + .05, up = seven ? 2 : 0, to = this.band
    for (const [d, l, r] of seven ? [[0, .13, 0], [.16, .13, 0], [.32, .13, 0], [.48, .36, 5], [.90, .36, 7], [1.32, 1.4, 12]] : [[0, .16, 0], [.20, .16, 0], [.40, .4, 5], [.86, .16, 4], [1.06, .16, 5], [1.26, 1.3, 7]]) {
      this.saws([48, 60, 64, 67, 72, 76].map(n => [n + r + up, (n % 5 - 2) * 3]), t + d, l, .085, 'sawtooth', 900, 3600, to)
      this.drum('K', t + d); this.drum('S', t + d)
    }
    this.hiss(t + 1.3, 1.3, .13, 'highpass', 5000, .7, to)
    ;[72, 76, 79, 84, 88, 91, 96].forEach((n, i) => this.vibes(n + up, t + 1.45 + i * .07, .12, 1.2))
    // A roll into the first bar.
    for (let i = 0; i < 9; i++) this.hiss(t + 2.1 + i * .075, .07, .07 + i * .014, 'highpass', 1500, .7, to)
  }
  // The door of the great pocket.
  door(open) {
    const t = this.c.currentTime
    this.hiss(t, .03, .26, 'bandpass', 1200, 1)
    this.tone(open ? 150 : 120, t + .01, .10, .34, { type: 'triangle', slide: 62, attack: .001 })
    this.hiss(t + .075, .025, .16, 'bandpass', 1900, 1.4)
  }
  round(n) {
    this.door(true)
    const t = this.c.currentTime, up = Math.min(9, n - 1)
    ;[76, 81, 88].forEach((v, i) => this.vibes(v + up, t + .1 + i * .06, .14, .7))
  }
  caught(n) {
    const t = this.c.currentTime
    this.vibes(steps[(n - 1) % steps.length] + 12, t, .13, .45)
    this.tone(330, t, .05, .14, { type: 'triangle', slide: 180 })
  }
  // The whole win is over: up into the rush, or a friendly close.
  over(hot) {
    const t = this.c.currentTime + .25
    if (!hot) { [67, 71, 74, 79, 83, 86].forEach((n, i) => this.vibes(n, t + i * .09, .14, 1.2)); return this.brass([55, 59, 62, 67, 74], t + .62, 1.1, .036) }
    ;[57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88].forEach((n, i) => this.saws([[n, -6], [n, 6]], t + i * .065, .10, .09, 'square', 3400, 2200, this.out))
    for (const [d, l, up] of [[.98, .16, 0], [1.20, .16, 0], [1.42, 1.1, 3]]) { this.brass([57, 60, 64, 69, 76].map(n => n + up), t + d, l, .044); this.tone(110, t + d, .3, .4, { type: 'triangle', slide: 46 }) }
    this.shine(t + 1.5, 4)
    this.hiss(t + 1.42, 1.3, .12, 'highpass', 5200)
  }
  // The time of help has run out.
  ended() { const t = this.c.currentTime + .05; [79, 76, 72, 67].forEach((n, i) => this.vibes(n, t + i * .14, .10, .9)) }
}
