// The medal pusher sounds like the other machines of the hall, but its bonus has a tune of
// its own: steel drums and a shaker, as on the islands of its map.
import { SlotSound } from './slot-sound.js'

const midi = n => 440 * 2 ** ((n - 69) / 12)
// Eight bars in eighths. [root, chord, melody]
const island = [
  [48, [64, 67, 72], [79, 0, 0, 76, 0, 79, 84, 0]], [48, [64, 67, 72], [83, 0, 81, 0, 79, 0, 76, 0]],
  [53, [65, 69, 72], [81, 0, 0, 77, 0, 81, 84, 0]], [53, [65, 69, 72], [86, 0, 84, 0, 81, 0, 77, 0]],
  [55, [62, 67, 71], [83, 0, 0, 79, 0, 83, 86, 0]], [55, [65, 67, 71], [88, 0, 86, 0, 83, 0, 79, 0]],
  [48, [64, 67, 72], [84, 0, 79, 84, 0, 88, 0, 86]], [55, [65, 67, 71], [84, 0, 83, 0, 79, 81, 83, 0]],
]
const steps = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96]

export class PusherSound extends SlotSound {
  // Struck steel: the note, its octave a little late, and a dull knock.
  pan(note, at, gain, to = this.band) {
    const f = midi(note)
    this.tone(f, at, .34, gain, { type: 'triangle', to, wet: true })
    this.tone(f * 2.005, at + .006, .26, gain * .55, { to, wet: true })
    this.tone(f * 3.01, at, .07, gain * .22, { to })
  }
  quarter(at, long) {
    if (this.style !== 'bonus') return super.quarter(at, long)
    const [root, chord, tune] = island[Math.floor(this.beat / 4) % island.length], q = this.beat % 4, half = long / 2
    for (const k of [0, 1]) {
      const t = at + k * half, n = tune[q * 2 + k]
      if (n) this.pan(n, t, .13)
      this.hiss(t, .045, k ? .085 : .045, 'highpass', 6400, .7, this.band)
      if (k) for (const c of chord) this.tone(midi(c), t, .13, .034, { type: 'triangle', to: this.band, wet: true })
    }
    // The bass walks on one, on the half after two, and on four.
    const bass = [[0, 0], [half, 7], null, [0, 12]][q]
    if (bass) this.tone(midi(root - 12 + bass[1]), at + bass[0], long * 1.1, .30, { type: 'triangle', to: this.band, attack: .008 })
    if (q % 2 === 0) this.tone(120, at, .12, .24, { slide: 52, to: this.band })
    this.beat++
  }
  // The cabinet is pushed: a dull blow, wood and glass, and all the medals inside.
  shove() {
    const t = this.c.currentTime
    this.tone(86, t, .24, .5, { type: 'triangle', slide: 44 })
    this.hiss(t, .09, .30, 'lowpass', 520, .7)
    this.hiss(t + .02, .13, .10, 'bandpass', 1500, 1.4)
    for (let i = 0; i < 16; i++) {
      const at = t + .03 + Math.random() * .34, f = 2700 + Math.random() * 2500
      this.tone(f, at, .07 + Math.random() * .07, .016 + Math.random() * .018)
      this.tone(f * 1.51, at, .05, .010)
    }
    for (const d of [.05, .17]) this.tone(2350 + Math.random() * 240, t + d, .3, .022, { wet: true })
  }
  // Two short tones: the machine has noticed.
  grumble() {
    const t = this.c.currentTime + .30
    for (const d of [0, .13]) this.tone(415, t + d, .09, .055, { type: 'square', slide: 392 })
  }
  siren() {
    const t = this.c.currentTime + .12
    for (let i = 0; i < 7; i++) {
      const f = i % 2 ? 587 : 784
      this.tone(f, t + i * .30, .30, .085, { type: 'square', attack: .012 })
      this.tone(f * 1.004, t + i * .30, .30, .05, { type: 'sawtooth', attack: .012, wet: true })
    }
  }
  // Quick steps on the carpet.
  steps() {
    const t = this.c.currentTime
    for (let i = 0; i < 6; i++) { this.tone(120 - i % 2 * 16, t + i * .16, .07, .13, { type: 'triangle', slide: 62 }); this.hiss(t + i * .16, .04, .05, 'lowpass', 900) }
  }
  // One bell more shines.
  bell(n) {
    const t = this.c.currentTime + .02
    for (const d of [0, .09, .16, .30]) { this.tone(2350 + n * 60, t + d, .22, .06, { wet: true }); this.tone(3720 + n * 95, t + d, .15, .035, { wet: true }) }
  }
  // Medals through the ring one after the other: every one a step higher.
  chain(n) {
    const t = this.c.currentTime, i = Math.min(steps.length - 1, n - 1)
    this.pan(steps[i], t, .17, this.out)
    if (n > 1) this.pan(steps[Math.max(0, i - 2)] + 12, t + .07, .09, this.out)
  }
  open() {
    const t = this.c.currentTime + .05
    ;[60, 64, 67, 72, 76, 79, 84, 88, 91, 96].forEach((n, i) => this.pan(n, t + i * .085, .16, this.out))
    for (const n of [72, 76, 79, 84]) this.pan(n, t + 1.02, .13, this.out)
    this.hiss(t + 1.02, 1, .10, 'highpass', 5200)
    for (let i = 0; i < 16; i++) this.tone(2300 + 500 * (i % 3), t + i * .075, .16, .022, { wet: true })
  }
  over() {
    const t = this.c.currentTime + .05
    ;[[84, 0], [79, .14], [81, .28], [83, .42], [84, .60]].forEach(([n, d]) => this.pan(n, t + d, .17, this.out))
    for (const n of [60, 64, 67, 72]) this.pan(n, t + .60, .10, this.out)
  }
}
