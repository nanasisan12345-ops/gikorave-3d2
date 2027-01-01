import { venues, lead, endsAt, programAt, validProgram } from './venue-program.js'
import { driftLimit } from './audio-limits.js'
import { canReach } from './track-source.js'

export { driftLimit }

// Keep the initial seek inside the play gesture. Recheck after loading because
// fetching a distant byte range can take seconds on a phone. The answer is `false` when the song
// would jump back to its beginning instead: then it has to be loaded anew.
export function alignAudio(audio, target, tolerance = driftLimit) {
  if (!audio || audio.seeking || audio.ended || !Number.isFinite(target)) return
  if (Math.abs(audio.currentTime - target) <= tolerance) return
  if (!canReach(audio, target)) return audio.fixed ? undefined : false
  try {
    audio.currentTime = Math.max(0, target)
  } catch {
    // Some browsers require metadata first. The playing event retries.
  }
}

export class VenueSync {
  skew = 0
  get shared() {
    return !!this.online
  }
  set shared(value) {
    if (this.online === value) return
    this.online = value
    this.onMode?.(value)
  }
  channels = {}
  constructor() {
    for (const venue of Object.keys(venues)) {
      let saved
      try {
        saved = JSON.parse(localStorage.getItem('gikorave.music.' + venue))
      } catch {}
      const channel = {
        song: programAt(venue, Date.now(), saved),
        // Seconds since the choice; the sound starts after the lead.
        since: () => (this.now() - channel.song.start) / 1000,
        position: () => Math.max(0, channel.since() - (lead[venue] ?? 0) / 1000),
        cue: audio => alignAudio(audio, channel.position(), 0.15),
        get index() {
          return venues[venue].findIndex(t => t.src === this.song.id)
        },
      }
      this.channels[venue] = channel
    }
  }
  now() {
    return Date.now() + this.skew
  }
  receive(message) {
    if (!message.programs) return
    const received = Date.now()
    const elapsed = received - message.sent
    if (Number.isSafeInteger(message.now) && elapsed >= 0 && elapsed < 5000)
      this.skew = message.now + Math.round(elapsed / 2) - received
    this.shared = true
    this.refresh(message.programs)
  }
  choose(venue, op, id) {
    const command = { type: 'music', venue, op, id }
    if (this.shared && this.send(command)) return
    const song = programAt(venue, this.now(), this.channels[venue].song, command)
    if (song) this.refresh({ [venue]: song })
  }
  start() {
    this.active = true
    this.refresh()
  }
  stop() {
    this.active = false
    clearTimeout(this.timer)
  }
  refresh(programs = {}) {
    if (!this.active) return
    clearTimeout(this.timer)
    const now = this.now()
    let wait = 8000
    for (const [venue, channel] of Object.entries(this.channels)) {
      const old = channel.song
      const fresh = programs[venue]
      const received = validProgram(venue, fresh)
      // The server's start can be a few milliseconds ahead after a short trip.
      const source = received ? fresh : old
      const song = now < source.start && source.start - now < 5000 ? source : programAt(venue, now, source)
      channel.song = song
      if (received && (song.id !== old.id || song.start !== old.start)) {
        try {
          localStorage.setItem('gikorave.music.' + venue, JSON.stringify(song))
        } catch {}
      }
      if (song.id !== old.id || song.start !== old.start) channel.change()
      else if (alignAudio(channel.audio(), channel.position()) === false) channel.change()
      wait = Math.min(wait, endsAt(song) - now)
    }
    this.timer = setTimeout(() => this.refresh(), Math.max(10, wait))
  }
}
