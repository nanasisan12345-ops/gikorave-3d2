// The jukebox of the small bar: the six songs made for it, chosen one at a time. It plays
// for the guest who chose, softer up on the roof, and falls silent when the bar is left.
import list from '../assets/jukebox/playlist.json' with { type: 'json' }
import { HillRadio } from './radio.js'

export const songs = list.map(({ label, file, cover, durationMs }) => ({ label, durationMs, src: 'jukebox/' + file, cover: 'jukebox/' + cover }))
// The front of the machine holds six title cards; more songs take turns on it.
export const cards = 6
export const cardPages = n => Math.max(1, Math.ceil(n / cards))
export const minutes = (ms, s = Math.round(ms / 1000)) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')

export class Jukebox extends HillRadio {
  at = 0
  // The seconds for which the mechanism fetches a record before the needle comes down.
  fetch = 1.7
  constructor(music, render) {
    super(music, render)
    this.volume = .8
    this.proximity = 0
  }
  get index() { return this.at }
  get track() { return songs[this.at] }
  get wanted() { return !!this.audio || !!this.waiting }
  choose(i) {
    this.stop()
    this.at = (i + songs.length) % songs.length
    this.chosen = (this.chosen ?? 0) + 1
    // Unlock the sound while the visitor's own press is still being handled.
    if (this.volume && this.music.volume) this.music.unlock()
    this.waiting = setTimeout(() => {
      this.waiting = null
      this.play()
    }, this.fetch * 1000)
    this.render()
    return this.track
  }
  next() { return this.choose(this.at + 1) }
  back() { return this.choose(this.at - 1) }
  stop() {
    const waited = this.waiting
    clearTimeout(this.waiting)
    this.waiting = null
    if (this.audio) super.stop()
    else if (waited) this.render()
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
export function jukeboxMenu({ jukebox, panel, modal, toast, quiet, watch }) {
  function open() {
    panel('ジュークボックス', '<div id="jukeSongs"></div><div id="jukeKeys" class="streetActions"></div><small id="jukeNote"></small>')
    draw()
  }
  function draw() {
    const box = document.getElementById('jukeSongs')
    if (!box || !modal.open) return
    box.replaceChildren(...songs.map((song, i) => {
      const b = document.createElement('button'), art = new Image(), name = document.createElement('b'), time = document.createElement('small'), on = jukebox.wanted && jukebox.at === i
      b.className = 'jukeSong' + (on ? ' on' : '')
      b.setAttribute('aria-pressed', on)
      art.src = song.cover
      art.alt = ''
      art.width = art.height = 52
      name.textContent = song.label
      time.textContent = on ? (jukebox.playing ? '再生中' : '準備中…') : minutes(song.durationMs)
      b.append(art, name, time)
      b.onclick = () => {
        jukebox.choose(i)
        modal.close()
        watch?.()
        toast('♪ ' + song.label, true)
      }
      return b
    }))
    const keys = document.getElementById('jukeKeys')
    keys.replaceChildren(...[['前の曲', () => jukebox.back()], ['とめる', () => jukebox.stop()], ['次の曲', () => jukebox.next()]].map(([text, use]) => {
      const b = document.createElement('button')
      b.className = 'streetChoice'
      b.textContent = text
      b.disabled = !jukebox.wanted
      b.onclick = use
      return b
    }))
    document.getElementById('jukeNote').textContent = jukebox.failure || (quiet() ? '街の音量が0になっています。設定で上げると聞こえます。' : 'お店を出ると止まります。屋上では小さく聞こえます。')
  }
  return { open, draw }
}
