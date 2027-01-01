import { driftLimit } from './audio-limits.js'
import { trackSource } from './track-source.js'
export { driftLimit }
export const retryHint = '自動再生が制限されています。画面をタップするか、キーを押してください。'
const delays = [200, 800, 2000]
// How often an element that is still loading is looked at before it is started again.
const loadingEvery = 500, loadingMost = 16

export function interrupted(ctx) {
  return ctx?.state === 'suspended' || ctx?.state === 'interrupted'
}

// One session per requested track. A browser pause keeps the request alive.
// A stop or track change disposes it *before* pausing the element.
export class AudioRecovery {
  events = new AbortController()
  attempts = 0
  pending = false
  sequence = 0

  constructor(audio, channel, ctx, muted, started, src) {
    this.audio = audio
    this.src = src
    this.channel = channel
    this.ctx = ctx
    this.muted = () => audio.muted || muted()
    this.started = started
    this.wasMuted = this.muted()
    const listen = (target, type, fn) =>
      target?.addEventListener?.(type, fn, { signal: this.events.signal })
    const interrupt = () => {
      if (audio.ended || audio.error) return
      this.soft = false
      this.pending = true
      this.schedule()
    }
    // A browser that waits for data goes on by itself. To start it again or to seek would throw away
    // what it has loaded, and the same bar would be heard over and over.
    const wait = () => {
      if (this.starting || audio.ended || audio.error) return
      if (!this.pending) {
        this.soft = true
        this.heldAt = audio.currentTime
        this.looks = 0
      }
      this.pending = true
      this.schedule()
    }
    listen(audio, 'pause', interrupt)
    for (const name of ['waiting', 'stalled']) listen(audio, name, wait)
    listen(ctx, 'statechange', () => {
      if (interrupted(ctx)) interrupt()
    })
    listen(ctx, 'sinkchange', interrupt)
    listen(globalThis.navigator?.mediaDevices, 'devicechange', interrupt)
    listen(audio, 'volumechange', () => this.volumeChanged())
    // Only real progress replenishes the budget. A seek or a resolved play()
    // can be followed immediately by another stall.
    listen(audio, 'timeupdate', () => {
      if (audio.paused || audio.seeking || audio.readyState < 3 || interrupted(ctx)) return
      if (audio.currentTime > this.anchor && !this.pending) this.attempts = 0
      this.anchor = audio.currentTime
    })
    const retry = e => {
      if (!e.repeat && this.pending && !this.muted() && !this.timer) this.play(true)
    }
    listen(globalThis.window, 'click', retry)
    listen(globalThis.window, 'keydown', retry)
    listen(globalThis.window, 'pageshow', retry)
    listen(globalThis.document, 'visibilitychange', e => {
      if (!document.hidden) retry(e)
    })
  }

  volumeChanged() {
    const muted = this.muted()
    if (muted === this.wasMuted) return
    this.wasMuted = muted
    if (muted) this.cancelTimer()
    else if (this.pending) this.play(true)
  }

  get syncTarget() {
    if (!this.pending && !this.muted() && !this.audio.paused && !interrupted(this.ctx)) return this.audio
  }

  cancelTimer() {
    clearTimeout(this.timer)
    this.timer = null
  }

  schedule() {
    if (this.timer || this.muted() || this.attempts >= delays.length) return
    this.timer = setTimeout(() => this.play(true), delays[this.attempts])
  }

  async play(retry = false) {
    this.cancelTimer()
    const { audio, ctx, channel } = this
    if (audio.ended || audio.error || this.events.signal.aborted) return
    if (this.muted()) {
      this.pending = true
      return
    }
    if (this.src) {
      if (this.loading) return
      this.loading = true
      const found = trackSource(this.src, channel.position(), this.events.signal), source = found.then ? await found : found
      this.loading = false
      if (this.events.signal.aborted) return source.done?.()
      this.done = source.done
      audio.fixed = source.fixed
      audio.src = source.url
      this.src = null
      if (this.muted()) {
        this.pending = true
        return
      }
    }
    if (retry && this.soft && !audio.paused && !interrupted(ctx)) {
      if ((audio.seeking || audio.readyState < 3) && this.looks++ < loadingMost) {
        this.timer = setTimeout(() => this.play(true), loadingEvery)
        return
      }
      if (audio.readyState >= 3 && audio.currentTime > this.heldAt) {
        this.pending = false
        if (Math.abs(audio.currentTime - channel.position()) > driftLimit && channel.cue(audio) === false) channel.change?.()
        return
      }
    }
    this.soft = false
    const sequence = ++this.sequence
    if (retry) {
      this.attempts++
      // A suspended browser may leave either promise unsettled.
      this.schedule()
    }
    this.starting = true
    try {
      if (channel.cue(audio) === false) return channel.change?.()
      // Keep both requests inside the user gesture, even if resume() hangs.
      const resume = retry ? ctx?.resume?.() : undefined
      await Promise.all([resume, audio.play()])
      if (sequence !== this.sequence) return
      if (interrupted(ctx) || audio.paused) {
        this.pending = true
        this.schedule()
        return
      }
      this.cancelTimer()
      this.pending = false
      this.starting = false
      // Only seek again if loading outlasted the normal drift tolerance.
      if (Math.abs(audio.currentTime - channel.position()) > driftLimit && channel.cue(audio) === false) return channel.change?.()
      this.anchor = audio.currentTime
      if (this.blocked) this.onBlocked?.(false)
      this.blocked = false
      this.started()
    } catch (error) {
      if (sequence !== this.sequence) return
      if (!retry && !['NotAllowedError', 'AbortError'].includes(error.name)) throw error
      this.pending = true
      if (error.name === 'NotAllowedError') {
        this.cancelTimer()
        this.attempts = delays.length
        this.blocked = true
        this.onBlocked?.(true)
      } else this.schedule()
    } finally {
      if (sequence === this.sequence) this.starting = false
    }
  }

  dispose() {
    this.sequence++
    this.cancelTimer()
    this.events.abort()
    this.done?.()
  }
}
