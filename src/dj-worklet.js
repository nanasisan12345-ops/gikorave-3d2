// The sound thread of the DJ booth. It is packed into the page as text (tools/build.mjs).
import { Decks } from './dj-deck.js'
import { Timeline } from './dj-mix.js'

registerProcessor('giko-decks', class extends AudioWorkletProcessor {
  constructor() {
    super()
    this.decks = new Decks(sampleRate)
    this.on = true
    this.n = 0
    this.port.onmessage = ({ data: m }) => {
      const d = this.decks
      if (m.end) this.on = false
      if (m.gap !== undefined) d.clock = m.gap
      if (m.lag !== undefined) d.lag = m.lag
      if (m.cue) d.cue = m.cue
      if (m.touch !== undefined) d.touch = m.touch
      if (m.state) { const next = d.line.next; d.line = new Timeline(m.state); if (m.keep) d.line.next = next }
      if (m.events) d.line.add(m.events)
      if (m.song) d.songs.set(m.song.i, m.song)
      if (m.drop !== undefined) d.songs.delete(m.drop)
    }
  }
  process(_, [main, ears]) {
    if (main[0]) this.decks.run(currentFrame, main[0], main[1] ?? main[0], ears[0], ears[1] ?? ears[0])
    if (++this.n % 12 === 0) this.port.postMessage([...this.decks.d.map(d => d.peak), this.decks.power, this.decks.over])
    return this.on
  }
})
