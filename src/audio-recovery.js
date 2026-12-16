// Shared by the beat clock and the normal programme drift check.
export const driftLimit = 1.25
export const retryHint = '自動再生が制限されています。画面をタップするか、キーを押してください。'
const delays = [200, 800, 2000]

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

  constructor(audio, channel, ctx, muted, started) {
    this.audio = audio
    this.channel = channel
    this.ctx = ctx
    this.muted = () => audio.muted || muted()
    this.started = started
    this.wasMuted = this.muted()
    const listen = (target, type, fn) =>
      target?.addEventListener?.(type, fn, { signal: this.events.signal })
    const interrupt = () => {
      if (audio.ended || audio.error) return
      this.pending = true
      this.schedule()
    }
    for (const name of ['pause', 'waiting', 'stalled']) listen(audio, name, interrupt)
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
    const sequence = ++this.sequence
    if (retry) {
      this.attempts++
      // A suspended browser may leave either promise unsettled.
      this.schedule()
    }
    try {
      channel.cue(audio)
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
      // Only seek again if loading outlasted the normal drift tolerance.
      if (!retry || Math.abs(audio.currentTime - channel.position()) > driftLimit) channel.cue(audio)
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
    }
  }

  dispose() {
    this.sequence++
    this.cancelTimer()
    this.events.abort()
  }
}
