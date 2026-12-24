// The jukebox of the small bar: the six songs made for it. Like the hill radio and the club it
// follows a programme that the server keeps, so that everybody in the bar hears the same bar
// of the same song. It is softer up on the roof and falls silent when the bar is left.
import { songs, fetching } from './jukebox-songs.js'
import { HillRadio } from './radio.js'

export { songs }
// The front of the machine holds six title cards; more songs take turns on it.
export const cards = 6
export const cardPages = n => Math.max(1, Math.ceil(n / cards))
export const minutes = (ms, s = Math.round(ms / 1000)) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')

export class Jukebox extends HillRadio {
  // Within earshot, and not silenced by this visitor.
  near = false
  quiet = false
  constructor(music, render, channel) {
    super(music, render, channel)
    this.volume = .8
    this.proximity = 0
  }
  get track() { return songs[this.index] }
  get wanted() { return !!this.audio || !!this.waiting }
  // The programme moved on, or somebody chose a record.
  changed() {
    this.stop()
    if (this.near && !this.quiet) this.play()
    else this.render()
  }
  approach(near) {
    if (this.near === near) return
    this.near = near
    this.changed()
  }
  hush(quiet) {
    this.quiet = quiet
    this.changed()
  }
  play() {
    clearTimeout(this.waiting)
    this.waiting = null
    const left = fetching - this.channel.since() * 1000
    if (left <= 0) return super.play()
    // Unlock the sound while the visitor's own press is still being handled.
    if (this.volume && this.music.volume) this.music.unlock()
    this.waiting = setTimeout(() => {
      this.waiting = null
      super.play()
    }, left)
    this.render()
  }
  stop() {
    clearTimeout(this.waiting)
    this.waiting = null
    super.stop()
  }
  // Loudness of the low and the middle notes, 0..1, for the lamps of the cabinet.
  beat() {
    const bins = this.levels()
    if (!bins) return null
    const mean = (a, b) => {
      let sum = 0
      for (let i = a; i < b; i++) sum += bins[i]
      return sum / (b - a) / 255
    }
    return { low: mean(1, 6), mid: mean(8, 40) }
  }
}

// The list of titles in the town's own window.
export function jukeboxMenu({ jukebox, panel, modal, toast, quiet, watch, choose, shared }) {
  function open() {
    panel('ジュークボックス', '<div id="jukeSongs"></div><div id="jukeKeys" class="streetActions"></div><small id="jukeNote"></small>')
    draw()
  }
  function draw() {
    const box = document.getElementById('jukeSongs')
    if (!box || !modal.open) return
    box.replaceChildren(...songs.map((song, i) => {
      const b = document.createElement('button'), art = new Image(), name = document.createElement('b'), time = document.createElement('small'), on = jukebox.index === i
      b.className = 'jukeSong' + (on ? ' on' : '')
      b.setAttribute('aria-pressed', on)
      art.src = song.cover
      art.alt = ''
      art.width = art.height = 52
      name.textContent = song.label
      time.textContent = on ? (jukebox.quiet ? '音を止めています' : jukebox.playing ? '再生中' : '準備中…') : minutes(song.durationMs)
      b.append(art, name, time)
      b.onclick = () => {
        if (jukebox.quiet) jukebox.hush(false)
        choose('select', song.src)
        modal.close()
        watch?.()
        toast('♪ ' + song.label, true)
      }
      return b
    }))
    const keys = document.getElementById('jukeKeys')
    keys.replaceChildren(...[['前の曲', () => choose('previous')], [jukebox.quiet ? '音を出す' : '音を止める', () => jukebox.hush(!jukebox.quiet)], ['次の曲', () => choose('next')]].map(([text, use]) => {
      const b = document.createElement('button')
      b.className = 'streetChoice'
      b.textContent = text
      b.onclick = use
      return b
    }))
    document.getElementById('jukeNote').textContent = jukebox.failure || (quiet() ? '街の音量が0になっています。設定で上げると聞こえます。' : (shared() ? 'お店にいるみんなに、同じ曲が流れます。' : '') + '音を止めるのは自分だけです。屋上では小さく聞こえます。')
  }
  return { open, draw }
}
