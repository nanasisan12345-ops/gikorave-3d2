import { Shuffle } from './shuffle.js'
import sets from '../assets/music/playlist.json' with { type: 'json' }
import { Ambience } from './ambience.js'

export const tracks = ['disco-house', 'trance'].flatMap((genre) =>
  sets[genre].map(({ file, label, bpm, cover, durationMs }) => ({
    genre, label, bpm, durationMs,
    src: 'music/' + genre + '/' + file,
    cover: cover && 'music/' + genre + '/' + cover,
  })),
)

// Use the MP3 clock for every dancer, light and floor tile in the world.
export class Music {
  proximity = 1
  volume = 0.32
  ambientVolume = 0.15
  constructor(channel) {
    this.channel = channel
    if (!channel) this.order = new Shuffle(tracks.length)
  }
  get index() {
    return this.channel?.index ?? this.order.current
  }
  revision = 0
  get track() {
    return tracks[this.index]
  }
  select(index) {
    this.stop()
    this.order.pick((index + tracks.length) % tracks.length)
  }
  skip(back = false) {
    this.stop()
    if (back) this.order.previous()
    else this.order.next()
  }
  setAmbience(value) {
    this.ambientVolume = value
    this.ambience?.setVolume(value)
  }
  offset = 0
  playing = false
  mutedByUser = false
  get beat() {
    const bpm = this.track.bpm
    if (this.audio && this.playing) return (this.audio.currentTime * bpm) / 60
    if (this.channel) return (this.channel.position() * bpm) / 60
    return this.offset + ((performance.now() / 1000) * bpm) / 60
  }
  setVolume(v) {
    this.volume = v
    const level = v * 0.72 * this.proximity
    if (this.audio && !this.media) this.audio.volume = level
    if (this.master) this.master.gain.setTargetAtTime(level, this.ctx.currentTime, 0.022)
  }
  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.master = this.ctx.createGain()
      this.master.connect(this.ctx.destination)
      this.master.gain.value = 0
      this.ambience = new Ambience(this.ctx)
      this.setAmbience(this.ambientVolume)
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
  }
  // Measure the stage mix before the listener's distance/volume control.
  // The analyser has no connection to the speakers or the radio.
  connectTrack(node) {
    node.connect(this.master)
    if (!this.analyser) {
      const analyser = (this.analyser = this.ctx.createAnalyser())
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.74
      analyser.minDecibels = -80
      analyser.maxDecibels = -9
      this.bins = new Uint8Array(analyser.frequencyBinCount)
      this.bands = new Float32Array(19)
      const hz = this.ctx.sampleRate / analyser.fftSize
      this.edges = Array.from({ length: 20 }, (_, i) =>
        Math.min(this.bins.length, Math.max(1 + i, Math.round((70 * 190 ** (i / 19)) / hz))),
      )
    }
    node.connect(this.analyser)
  }
  spectrum() {
    if (!this.playing || !this.analyser || (this.audio && !this.media) || !this.inside) return null
    this.analyser.getByteFrequencyData(this.bins)
    for (let i = 0; i < this.bands.length; i++) {
      let peak = 0
      for (let j = this.edges[i]; j < this.edges[i + 1]; j++) peak = Math.max(peak, this.bins[j])
      this.bands[i] = peak / 255
    }
    return this.bands
  }
  async play(continuing = false) {
    this.unlock()
    if (this.playing || this.loading || (!this.inside && !continuing) || this.mutedByUser) return
    const revision = ++this.revision
    this.loading = true
    try {
      const audio = (this.audio = new Audio())
      audio.onended = () => {
        if (revision === this.revision) this.onEnd?.()
      }
      audio.onerror = () => {
        if (revision !== this.revision) return
        const error = audio.error
        this.stop()
        this.onError?.(error)
      }
      if (this.ctx?.createMediaElementSource && location.protocol !== 'file:') {
        this.media = this.ctx.createMediaElementSource(audio)
        this.connectTrack(this.media)
      }
      this.setVolume(this.volume)
      audio.src = this.track.src
      this.channel?.cue(audio)
      await audio.play()
      if (revision === this.revision) {
        this.channel?.cue(audio)
        this.playing = true
      }
    } catch (e) {
      if (revision !== this.revision) return
      const error = this.audio?.error || e
      this.stop()
      throw error
    } finally {
      if (revision === this.revision) this.loading = false
    }
  }
  stop() {
    this.revision++
    this.loading = false
    this.offset = this.beat - ((performance.now() / 1000) * this.track.bpm) / 60
    this.playing = false
    if (this.audio) {
      this.media?.disconnect()
      this.media = null
      this.audio.onended = this.audio.onerror = null
      this.audio.pause()
      this.audio.removeAttribute('src')
      this.audio.load()
      this.audio = null
    }
  }
}
