// The sound of GIKO BEAT: a song that starts at an exact moment, and the short answer to every
// press. Nothing here goes through the compressor of the other machines: it would delay it.
import { SlotSound } from './slot-sound.js'
import { SongClock, lagOf } from './beat-sync.js'

const files = new Map()
export const fetchSong = id => {
  if (!files.has(id)) files.set(id, fetch('beat/' + id + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer() }).catch(e => { files.delete(id); throw e }))
  return files.get(id)
}
export class BeatSound extends SlotSound {
  constructor(ctx, level) {
    super(ctx, level)
    this.style = 'off'
    this.clock = new SongClock(ctx)
    this.dry = ctx.createGain()
    this.dry.gain.value = 0
    this.dry.connect(ctx.destination)
    this.offset = 0
    this.claps = true
    this.base = null
    this.taps = { perfect: this.stroke([1760, 2640, 5280], .9), great: this.stroke([1320, 1980, 3960], .75), good: this.stroke([880, 1320], .6), empty: this.stroke([520], .35), node: this.stroke([2093, 3136], .55) }
  }
  // A clap with a bright edge; written once, so that it starts without any work.
  stroke(partials, noise) {
    const { sampleRate: r } = this.c, b = this.c.createBuffer(1, Math.round(r * .11), r), d = b.getChannelData(0)
    let last = 0
    for (let i = 0; i < d.length; i++) {
      const t = i / r, n = Math.random() * 2 - 1, high = n - last
      last = n
      d[i] = high * .34 * noise * Math.exp(-t * 95) + partials.reduce((s, f, k) => s + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * (58 + k * 22)) / (k + 2.4), 0) * .55
      if (i < r * .0006) d[i] *= i / (r * .0006)
    }
    return b
  }
  hit(kind) {
    if (!this.claps) return
    const s = this.c.createBufferSource(), g = this.c.createGain()
    s.buffer = this.taps[kind]
    g.gain.value = { perfect: .50, great: .42, good: .34, empty: .16, node: .30 }[kind]
    s.connect(g).connect(this.dry)
    s.start()
  }
  frame() {
    const v = this.level()
    this.out.gain.setTargetAtTime(Math.min(1, v * 1.2), this.c.currentTime, .03)
    this.dry.gain.setTargetAtTime(Math.min(1, v * 1.5), this.c.currentTime, .03)
    this.clock.tick()
  }
  async load(id, chart) {
    const data = await this.c.decodeAudioData((await fetchSong(id)).slice(0)), marks = Uint8Array.from(atob(chart.marks), c => c.charCodeAt(0))
    const all = data.getChannelData(0), n = Math.min(all.length, Math.round(data.sampleRate * 5.5)), mono = new Float32Array(n), other = data.numberOfChannels > 1 ? data.getChannelData(1) : all
    for (let i = 0; i < n; i++) mono[i] = (all[i] + other[i]) / 2
    return { id, data, lag: lagOf(marks, mono, data.sampleRate) }
  }
  // from: seconds of the chart; negative to begin with silence.
  begin(song, from, fade = 0, gain = 1) {
    this.halt()
    const { c } = this, s = c.createBufferSource(), g = c.createGain(), now = c.currentTime + .09
    s.buffer = song.data
    s.connect(g).connect(this.dry)
    g.gain.value = 0
    this.base = now - from
    const at = Math.max(from, -song.lag)
    if (fade) { g.gain.setValueAtTime(0, this.base + at); g.gain.linearRampToValueAtTime(gain, this.base + at + fade) } else g.gain.setValueAtTime(gain, now)
    s.start(this.base + at, at + song.lag)
    this.source = s
    this.gain = g
  }
  // Seconds of the chart that are heard at a moment of the page.
  at(ms) { return this.clock.at(ms) - this.base - this.clock.delay - this.offset / 1000 }
  halt(fade = .04) {
    if (!this.source) return
    const { source: s, gain: g, c } = this, t = c.currentTime
    g.gain.cancelScheduledValues(t)
    g.gain.setTargetAtTime(0, t, fade)
    s.stop(t + fade * 6)
    this.source = null
  }
  // The end of a song that was cut out of a longer one.
  fadeAt(from, to) {
    const g = this.gain?.gain
    if (!g) return
    g.setValueAtTime(1, Math.max(this.c.currentTime, this.base + from))
    g.linearRampToValueAtTime(0, this.base + to)
  }
  tock(at, high) { this.tone(high ? 1760 : 1175, at, .06, high ? .34 : .24, { to: this.dry }); this.hiss(at, .02, .12, 'highpass', 5000, .8, this.dry) }
  rise() { [72, 76, 79, 84].forEach((n, i) => this.tone(440 * 2 ** ((n - 69) / 12), this.c.currentTime + i * .055, .28, .10, { type: 'triangle', to: this.dry })) }
  cheer(size = 1) {
    // A small crowd: noise that swells, and hands.
    const t = this.c.currentTime
    for (let i = 0; i < 26 * size; i++) this.hiss(t + .05 + Math.random() * 1.6 * size, .03, .05 + Math.random() * .05, 'bandpass', 1100 + Math.random() * 900, 1.1, this.dry)
  }
  stop() {
    this.halt()
    super.stop?.()
    this.dry.gain.setTargetAtTime(0, this.c.currentTime, .05)
    setTimeout(() => this.dry.disconnect(), 700)
  }
}
