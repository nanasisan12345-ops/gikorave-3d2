// What is heard in the film rooms of 星空シネマ, all made on the spot: a tune of its own in every room before the
// film, the little film about good manners, the bell, the curtain, steps on the floor. Tunes run by the clock of
// the town, so everybody hears the same bar. While a film is running the rooms keep quiet.
import { SlotSound } from './slot-sound.js'
import { clock } from './cinema-films.js'
import { cues, sceneAt, scenes } from './manners.js'

const hz = n => 440 * 2 ** ((n - 69) / 12)
const luck = i => { const x = Math.sin(i * 91.7 + 13.1) * 24634.6345; return x - Math.floor(x) }
const pick = (list, i) => list[Math.floor(luck(i) * list.length)]
// Seconds of a beat, beats of a bar, and the bars: [bass, chord, notes for the tune].
const tunes = [
  { beat: .62, bar: 3, bars: [[41, [57, 60, 65], [72, 77, 76, 69]], [38, [57, 62, 65], [74, 77, 69, 72]], [43, [58, 62, 67], [74, 70, 79, 77]], [36, [58, 60, 64], [76, 72, 70, 67]], [41, [57, 60, 65], [77, 81, 79, 72]], [46, [58, 62, 65], [74, 77, 82, 81]], [43, [58, 62, 65], [79, 77, 74, 70]], [36, [58, 60, 64], [72, 76, 79, 84]]] },
  { beat: .5, bar: 8, bars: [[33, [57, 64, 71, 76], [81, 83, 88, 76]], [29, [57, 60, 67, 76], [79, 84, 88, 76]], [36, [55, 64, 71, 74], [83, 86, 79, 76]], [31, [59, 62, 69, 74], [81, 86, 90, 78]]] },
  { beat: .46, bar: 4, bars: [[48, [64, 67, 72], [76, 79, 84, 81]], [45, [64, 69, 72], [76, 81, 84, 72]], [41, [65, 69, 72], [77, 81, 84, 79]], [43, [62, 67, 71], [79, 83, 74, 77]]] },
  { beat: .58, bar: 3, bars: [[45, [57, 60, 64], [76, 72, 69, 71]], [41, [57, 60, 65], [77, 76, 72, 69]], [38, [57, 62, 65], [74, 77, 76, 72]], [40, [56, 59, 64], [71, 68, 76, 74]], [45, [57, 60, 64], [76, 81, 79, 76]], [38, [57, 62, 65], [77, 74, 69, 72]], [40, [56, 62, 64], [71, 74, 68, 71]], [45, [57, 60, 64], [69, 64, 72, 69]]] },
  { beat: .66, bar: 3, bars: [[45, [57, 60, 64], [84, 88, 81, 83]], [44, [56, 59, 64], [83, 80, 88, 86]], [43, [55, 58, 62], [82, 79, 86, 84]], [40, [56, 59, 62], [80, 83, 77, 76]]] },
]
// Under the little film: plucked strings; creeping; running.
const strings = { beat: .235, bars: [[48, [72, 76, 79, 76]], [45, [72, 76, 81, 76]], [41, [72, 77, 81, 77]], [43, [71, 74, 79, 83]]] }
const creep = { beat: .30, notes: [52, 0, 55, 0, 53, 0, 52, 51, 50, 0, 53, 0, 52, 0, 51, 0] }
const dash = { beat: .115, notes: [60, 67, 63, 67, 60, 68, 63, 68, 59, 67, 62, 67, 58, 65, 62, 65] }

export class CinemaSound extends SlotSound {
  constructor(ctx, level) {
    super(ctx, level)
    this.style = 'off'
    const horn = this.horn = ctx.createBiquadFilter()
    horn.type = 'bandpass'
    horn.frequency.value = 1250
    horn.Q.value = .8
    horn.connect(this.out)
    this.room.connect(this.out)
    this.done = 0
    this.last = null
    this.way = 0
    this.tail = null
  }
  // One long breath of noise, for cloth and wind.
  sweep(at, length, gain, f0, f1, q = .7, to = this.out) {
    const { c } = this, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
    s.buffer = this.noise
    s.loop = true
    f.type = 'bandpass'
    f.Q.value = q
    f.frequency.setValueAtTime(f0, at)
    f.frequency.linearRampToValueAtTime(f1, at + length)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + length * .35)
    g.gain.linearRampToValueAtTime(0, at + length)
    s.connect(f).connect(g).connect(to)
    s.start(at)
    s.stop(at + length + .05)
  }
  creak(at, gain = .03, low = 190) {
    for (let i = 0; i < 9; i++) this.tone(low * (1 + i * .05 + .05 * Math.random()), at + i * .045 + Math.random() * .02, .05, gain * (1 - i / 14), { type: 'sawtooth', to: this.horn, wet: true })
  }
  organ(n, at, long, gain) { for (const [h, v] of [[1, 1], [2, .5], [3, .28], [4, .16]]) this.tone(hz(n) * h, at, long, gain * v, { attack: .05, wet: true }) }
  pluck(n, at, gain, long = .34, to = this.out) { this.tone(hz(n), at, long, gain, { type: 'triangle', to, wet: true }); this.tone(hz(n) * 3, at, long * .3, gain * .25, { to }) }
  bell(n, at, gain, long = 1.6) { for (const [h, v] of [[1, 1], [2.76, .4], [5.4, .16]]) this.tone(hz(n) * h, at, long / Math.sqrt(h), gain * v, { wet: true }) }

  /* ---- before the film: a quiet tune for each room */
  before(house, k, at) {
    const { beat, bar, bars } = tunes[house], q = k % bar, m = Math.floor(k / bar), [root, chord, song] = bars[m % bars.length]
    if (house === 0) {
      if (!q) this.organ(root, at, beat * 2.6, .045)
      else for (const n of chord) this.organ(n, at, beat * .8, .011)
      if (luck(k) < .62) this.organ(pick(song, k * 7), at, beat * (luck(k + 3) < .4 ? 1.9 : .95), .019)
    } else if (house === 1) {
      if (!q) for (const n of [root + 12, ...chord]) this.tone(hz(n), at, beat * 8.6, .020, { attack: 1.4, wet: true })
      const n = song[k % 4]
      if (luck(k * 3) < .6) for (const [d, v] of [[0, 1], [.375, .45], [.75, .2]]) this.tone(hz(n), at + d, .7, .015 * v, { wet: true })
      if (k % 24 === 11) this.tone(hz(93), at, 1.6, .008, { slide: hz(69), wet: true })
    } else if (house === 2) {
      if (q % 2 === 0) this.pluck(root - (q === 2 ? 5 : 0), at, .05, .3)
      for (const [i, n] of chord.entries()) { if (q % 2) this.pluck(n, at + i * .012, .018, .16); if (q === 2) this.pluck(n, at + beat * .62 + i * .010, .013, .13) }
      if (luck(k) < .56) this.tone(hz(pick(song, k * 5)), at + (luck(k + 1) < .3 ? beat * .62 : 0), .26, .022, { attack: .015, wet: true })
      this.hiss(at + (q % 2 ? 0 : beat * .62), .04, .012, 'highpass', 6500)
    } else if (house === 3) {
      // From an old record: thin, with a crackle.
      if (!q) this.pluck(root + 12, at, .11, .5, this.horn)
      else for (const n of chord) this.pluck(n, at, .034, .22, this.horn)
      if (luck(k) < .7) for (const cents of [-5, 5]) this.tone(hz(pick(song, k * 11) + cents / 100), at, beat * (luck(k + 9) < .35 ? 1.8 : .9), .042, { type: 'sawtooth', attack: .05, to: this.horn })
      for (let i = 0; i < 4; i++) if (luck(k * 4 + i) < .6) this.hiss(at + luck(k + i * 7) * beat, .006, .05 * luck(k * 9 + i), 'highpass', 3200)
    } else {
      // A musical box in another room, and the wind round the house.
      if (luck(k) < .66) this.bell(pick(song, k * 13), at + .02 * luck(k + 2), .015, 1.8)
      if (!q) this.bell(chord[0] + 12, at, .012, 2)
      if (k % 9 === 0) this.sweep(at, 5.5, .035, 240, 520, 2.4, this.room)
      if (k % 23 === 7) this.creak(at, .02, 130)
    }
  }
  /* ---- under the little film */
  under(house, t, from) {
    const s = scenes[sceneAt(t)]?.name, mode = s === 'sneak' || s === 'lens' ? creep : s === 'chase' ? dash : s === 'found' || s === 'caught' ? null : strings
    if (!mode) return
    const { beat } = mode, k = Math.ceil((t - from) / beat), first = Math.floor(t / beat)
    if (this.under_ === first || k < 0) return
    this.under_ = first
    const at = this.c.currentTime + .03, i = first
    if (mode === strings) { const [root, notes] = strings.bars[Math.floor(i / 8) % 4]; if (i % 4 === 0) this.pluck(root - 12, at, .10, .3); if (i % 2 || luck(i) < .4) this.pluck(notes[i % 4], at, .038, .15) }
    else if (mode === creep) { const n = creep.notes[i % 16]; if (n) { this.pluck(n - 12, at, .12, .2); this.pluck(n, at, .03, .12) } }
    else { const n = dash.notes[i % 16]; this.pluck(n + 5, at, .055, .1); if (i % 2 === 0) this.pluck(n - 19, at, .085, .12); this.hiss(at, .03, .025, 'highpass', 6000) }
  }
  cue(name, house) {
    const t = this.c.currentTime + .02, r = Math.random
    const say = (n, at, long = .07, up = 1) => { this.tone(hz(n), at, long, .035, { type: 'sawtooth', to: this.horn, attack: .012, slide: hz(n) * up }) }
    if (name === 'chime') [79, 76, 72, 84].forEach((n, i) => this.bell(n, t + i * .16, .05, 1.2))
    else if (name === 'chatter') for (let i = 0; i < 7; i++) say(70 + (i % 2) * 5 + r() * 6, t + i * .10 + r() * .02, .08, 1 + (r() - .4) * .3)
    else if (name === 'hush') this.hiss(t, .55, .10, 'highpass', 4200)
    else if (name === 'buzz') for (const d of [0, .16]) this.tone(165, t + d, .11, .035, { type: 'square', to: this.horn })
    else if (name === 'tap') this.hiss(t, .02, .05, 'highpass', 3000)
    else if (name === 'click') { this.tone(900, t, .05, .05, { slide: 500 }); this.bell(88, t + .08, .02, .5) }
    else if (name === 'bump') { this.tone(130, t, .16, .22, { type: 'triangle', slide: 60 }); this.hiss(t, .06, .06, 'lowpass', 500); say(76, t + .04, .10, 1.3) }
    else if (name === 'huh') { say(62, t, .18, .8); say(72, t + .35, .14, 1.35) }
    else if (name === 'crunch') for (let i = 0; i < 6; i++) this.hiss(t + i * .025 + r() * .012, .045, .13, 'bandpass', 1500 + r() * 2600, 1.4)
    else if (name === 'nibble') for (const d of [0, .7]) this.hiss(t + d, .03, .025, 'bandpass', 2400, 1.4)
    else if (name === 'tiptoe') for (let i = 0; i < 8; i++) this.tone(hz(i % 2 ? 91 : 88), t + i * .3, .07, .022, { wet: true })
    else if (name === 'motor') { this.tone(420, t, .42, .020, { type: 'sawtooth', to: this.horn, slide: 640 }); this.tone(2100, t + .5, .05, .02) }
    else if (name === 'bang') { this.brass([59, 62, 65, 68, 71], t, .5, .03); this.hiss(t, .4, .08, 'highpass', 4500) }
    else if (name === 'whistle') for (const [d, l] of [[0, .16], [.22, .55]]) { this.tone(2350, t + d, l, .05, { type: 'triangle', attack: .01, wet: true }); this.tone(2420, t + d, l, .035, { attack: .01 }) }
    else if (name === 'run') for (let i = 0; i < 21; i++) this.tone(180 + (i % 2) * 40, t + i * .115, .05, .06, { type: 'triangle', slide: 90 })
    else if (name === 'caught') this['end' + house](t)
  }
  end0(t) { this.sweep(t, .7, .12, 500, 2200); [84, 79, 76, 72].forEach((n, i) => this.bell(n, t + .1 + i * .11, .03, .6)); this.brass([60, 64, 67, 72], t + .75, .5, .03) }
  end1(t) { this.tone(240, t, 1.6, .05, { slide: 980, attack: .1, wet: true }); this.tone(244, t, 1.6, .04, { slide: 1010, attack: .1, wet: true }); [88, 91, 95].forEach((n, i) => this.bell(n, t + .5 + i * .25, .02, 1)) }
  end2(t) { this.tone(700, t, .42, .05, { slide: 210 }); this.tone(95, t + .42, .35, .26, { type: 'triangle', slide: 48 }); this.sweep(t + .42, .5, .12, 700, 200); [67, 72, 76].forEach((n, i) => this.pluck(n, t + .95 + i * .1, .05)) }
  end3(t) { this.sweep(t, .3, .14, 400, 1800); this.tone(320, t + .3, .10, .12, { type: 'triangle', slide: 160 }); [76, 81, 84, 81].forEach((n, i) => this.pluck(n, t + .75 + i * .12, .08, .3, this.horn)) }
  end4(t) { for (const n of [44, 50, 56]) this.tone(hz(n), t + .1, 1.1, .03, { type: 'sawtooth', attack: .5, to: this.horn, wet: true }); this.tone(880, t + .62, .5, .05, { type: 'triangle', slide: 1500, attack: .03, wet: true }); this.tone(120, t + 1.12, .2, .16, { type: 'triangle', slide: 70 }) }
  // The sign that a film begins.
  ring(house) {
    const t = this.c.currentTime + .02
    if (house === 0) [72, 76, 79, 84].forEach((n, i) => this.bell(n, t + i * .22, .07, 1.6))
    else if (house === 1) { this.tone(110, t, 1.2, .10, { type: 'sawtooth', slide: 440, attack: .3, to: this.horn, wet: true }); this.bell(88, t + 1.0, .05, 1.4) }
    else if (house === 2) [76, 72].forEach((n, i) => this.bell(n, t + i * .42, .08, 1.3))
    else if (house === 3) for (const f of [118, 120.5, 237]) this.tone(f, t, 1.25, .055, { type: 'square', attack: .01, to: this.horn })
    else [45, 45, 45].forEach((n, i) => this.bell(n + 12, t + i * .5, .075, 2.4))
  }
  step(house, loud) {
    const t = this.c.currentTime, v = loud * (.85 + Math.random() * .3)
    if (house < 2) { this.hiss(t, .06, .030 * v, 'lowpass', 420); if (house) this.tone(310, t, .04, .008 * v, { wet: true }) }
    else {
      this.tone(house === 4 ? 118 : 165, t, .07, .055 * v, { type: 'triangle', slide: 80, wet: true })
      this.hiss(t, .025, .030 * v, 'bandpass', house === 4 ? 700 : 1100)
      if (Math.random() < [0, 0, 0, .10, .30][house]) this.creak(t + .02, (house === 4 ? .022 : .010) * v, 150 + Math.random() * 90)
    }
  }
  // film: the room; `watching`: the visitor sits before the picture, which has a sound of its own.
  tick(film, player, watching) {
    const { c } = this, now = clock.now(), look = film.look(), { house } = film, t = film.manners
    this.out.gain.setTargetAtTime(Math.min(1, this.level() * 1.6), c.currentTime, .06)
    const quiet = look.playing || t != null
    // The tune, planned a little ahead.
    const long = tunes[house].beat * 1000, to = Math.floor((now + 260) / long)
    if (quiet) this.done = to
    else {
      if (to - this.done > 3) this.done = to - 1
      while (this.done < to) { this.done++; this.before(house, this.done, c.currentTime + Math.max(0, this.done * long - now) / 1000) }
    }
    if (t != null) {
      if (this.tail != null && t >= this.tail && t - this.tail < 1) for (const [at, name] of cues) if (at > this.tail && at <= t) this.cue(name, house)
      this.under(house, t, 0)
    }
    this.tail = t
    if (film.wait != null && film.wait < 1.35 && film.wait > .3 && this.rung !== film.next) { this.rung = film.next; this.ring(house) }
    // The curtain, whichever way it goes.
    if (this.gap != null) { const way = Math.sign(Math.round((look.gap - this.gap) * 400)); if (way && way !== this.gapWay) this.sweep(c.currentTime, 1.7, .05, 700, way > 0 ? 350 : 1300, .8); this.gapWay = way }
    this.gap = look.gap
    // The old projector of ゆうなぎ, for those who are only passing.
    if (house === 3 && look.playing && !watching) { const k = Math.floor(now / 84); if (k !== this.tick_) { this.tick_ = k; this.hiss(c.currentTime, .012, k % 2 ? .010 : .015, 'bandpass', 2600, 2) } }
    const { last } = this
    if (last && player.action === 'walk') { const d = Math.hypot(player.x - last.x, player.z - last.z); if (d < 1) this.way += d; if (this.way > .44) { this.way = 0; this.step(house, look.playing ? .45 : 1) } } else this.way = .3
    this.last = { x: player.x, z: player.z }
  }
}
// One for as long as somebody is in a film room.
export function roomSound({ audio, volume }) {
  let own = null
  return (film, player, watching) => {
    if (!film) { own?.stop(); own = null; return }
    const c = audio()
    if (!c) return
    if (!own || own.c !== c || own.house !== film.house) { own?.stop(); own = new CinemaSound(c, volume); own.house = film.house }
    own.tick(film, player, watching)
  }
}
