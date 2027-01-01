import { Shuffle } from './shuffle.js'
import { radioTracks as playlist } from './catalog.js'
import { playbackHint } from './playback-hint.js'
import { AudioRecovery, retryHint } from './audio-recovery.js'

// A separate transport so tuning the radio never changes the club's song,
// mute flag or beat clock. No audio element is created before entry.
export class HillRadio {
  get index() {
    return this.channel?.index ?? this.order.current
  }
  audio = null
  get wanted() {
    return !!this.audio
  }
  playing = false
  proximity = 1
  volume = 0.55
  constructor(music, render, channel) {
    this.channel = channel
    if (!channel) this.order = new Shuffle(playlist.length)
    this.music = music
    this.render = render
  }
  get track() {
    return playlist[this.index]
  }
  levels() {
    if (!this.source || !this.playing) return null
    if (!this.analyser) {
      this.analyser = this.music.ctx.createAnalyser()
      this.analyser.fftSize = 512
      this.bins = new Uint8Array(this.analyser.frequencyBinCount)
      this.source.connect(this.analyser)
    }
    this.analyser.getByteFrequencyData(this.bins)
    return this.bins
  }
  setVolume(value) {
    this.volume = value
    const level = this.music.volume * 0.72 * value * this.proximity
    if (this.gain) this.gain.gain.setTargetAtTime(level, this.music.ctx.currentTime, 0.018)
    else if (this.audio) this.audio.volume = level
    this.recovery?.volumeChanged()
  }
  toggle() {
    if (this.wanted) this.stop()
    else return this.play()
  }
  next() {
    this.order.next()
    return this.play()
  }
  async play() {
    this.release()
    this.failure = ''
    const audio = (this.audio = new Audio())
    const fail = (error) => {
      if (this.audio !== audio) return
      this.failure = playbackHint(audio.error || error)
      this.release()
      this.render(this.failure)
    }
    try {
      if (this.volume && this.music.volume) this.music.unlock()
      const ctx = this.music.ctx
      // Web Audio also provides a working volume dial on phones with fixed media volume.
      if (ctx?.createMediaElementSource && location.protocol !== 'file:') {
        this.source = ctx.createMediaElementSource(audio)
        this.gain = ctx.createGain()
        this.gain.gain.value = 0
        this.source.connect(this.gain).connect(ctx.destination)
      }
      this.setVolume(this.volume)
      audio.onended = () => {
        if (this.audio !== audio) return
        if (this.channel) this.onEnd()
        else this.next()
      }
      audio.onerror = fail
      if (!this.channel) audio.src = this.track.src
      this.render()
      const started = () => {
        if (this.audio !== audio || this.playing) return
        this.playing = true
        this.render()
      }
      if (this.channel) {
        this.recovery = new AudioRecovery(audio, this.channel, ctx,
          () => !this.music.volume || !this.volume, started, this.track.src)
        this.recovery.onBlocked = blocked => {
          this.failure = blocked ? retryHint : ''
          this.render()
        }
        await this.recovery.play()
      } else {
        await audio.play()
        started()
      }
    } catch (error) {
      fail(error)
    }
  }
  release() {
    const audio = this.audio
    if (!audio) return
    this.recovery?.dispose()
    if (this.failure === retryHint) this.failure = ''
    this.recovery = null
    this.audio = null
    this.playing = false
    audio.onended = audio.onerror = null
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    this.analyser = null
    this.source?.disconnect()
    this.gain?.disconnect()
    this.gain = this.source = null
  }
  stop() {
    if (!this.audio) return
    this.release()
    this.render()
  }
}
