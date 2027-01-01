// What the large screen of the karaoke box shows when no film lies on it: the songs of the town
// with their words, who is next, and an invitation. Drawn in units of 640 x 360.
import { canvas, flat } from './art.js'
import { hold } from './lean.js'
import { sans } from './origin-parts.js'
import { songs, score, Backing } from './karaoke-songs.js'
import { Claps } from './karaoke-beat.js'
import { position } from './karaoke-stage.js'

export const W = 640, H = 360
const TAU = Math.PI * 2
function sky(c, ...stops) {
  const g = c.createLinearGradient(0, 0, 0, H)
  stops.forEach((s, i) => g?.addColorStop?.(i / (stops.length - 1), s))
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
}
function dot(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}
function ridge(c, color, step, f) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(0, H)
  for (let x = 0; x <= W; x += step) c.lineTo(x, f(x))
  c.lineTo(W, H)
  c.fill()
}
const scenes = {
  // The bay in the evening, with the ferry and its light on the water.
  sea(c, t) {
    sky(c, '#2c3a78', '#8a6aa8', '#f3a07c', '#ffd79a')
    dot(c, 470, 176, 34, '#fff0c0')
    dot(c, 470, 176, 52, '#fff0c030')
    ridge(c, '#5a4a86', 20, x => 178 - 26 * Math.max(0, Math.sin(x * .011 + .6)) - 8 * Math.sin(x * .05))
    for (let i = 0; i < 6; i++) ridge(c, ['#6a6aa4', '#54609e', '#434f90', '#354280', '#2a356e', '#202a5c'][i], 16, x => 190 + i * 28 + (2 + i) * Math.sin(x * (.03 - i * .003) + i * 2 + t * (.7 + i * .16)))
    c.fillStyle = '#ffe6b050'
    for (let i = 0; i < 14; i++) { const w = 60 - i * 2 + 14 * Math.sin(t * 2 + i * 1.7); c.fillRect(470 - w / 2, 196 + i * 11, w, 2.4) }
    const x = (t * 9) % (W + 160) - 80
    c.fillStyle = '#fbf6e8'
    c.beginPath(); c.moveTo(x - 46, 210); c.lineTo(x + 50, 210); c.lineTo(x + 38, 226); c.lineTo(x - 38, 226); c.fill()
    c.fillRect(x - 24, 196, 50, 14)
    c.fillStyle = '#d9483a'
    c.fillRect(x + 2, 182, 11, 14)
    c.fillStyle = '#ffd46a'
    for (let i = 0; i < 6; i++) c.fillRect(x - 20 + i * 8, 200, 4, 4)
  },
  // Over the hills on a clear morning; a cat walks along.
  hill(c, t) {
    sky(c, '#4aa8e0', '#9ad8f0', '#e8f8f0')
    for (let i = 0; i < 5; i++) {
      const x = (i * 170 + t * 8) % (W + 180) - 90, y = 46 + i % 3 * 30
      for (const [a, b, r] of [[0, 0, 24], [27, 7, 18], [-27, 8, 17], [10, -10, 16]]) dot(c, x + a, y + b, r, '#ffffffd0')
    }
    ridge(c, '#a8d8a0', 16, x => 214 + 22 * Math.sin((x + t * 10) * .009))
    ridge(c, '#7cc07c', 16, x => 252 + 18 * Math.sin((x + t * 26) * .012 + 1))
    ridge(c, '#58a664', 16, x => 302 + 7 * Math.sin((x + t * 60) * .012))
    for (let i = 0; i < 16; i++) { const x = W - ((i * 97 + t * 60) % (W + 40)) + 20; dot(c, x, 322 + i * 7 % 30, 2.6, ['#ffd84a', '#ff9ac0', '#ffffff'][i % 3]) }
    cat(c, 560, 296 - Math.abs(Math.sin(t * 5)) * 9, 24)
  },
  // The fair at night: lanterns, stalls and fireworks.
  fair(c, t) {
    sky(c, '#0e1030', '#2a2458', '#5a3560')
    for (let i = 0; i < 40; i++) dot(c, i * 137 % W, i * i * 13 % 150, .7 + i % 3 * .4, '#ffffffa0')
    for (let i = 0; i < 3; i++) {
      const age = (t * .4 + i / 3) % 1, x = 120 + i * 200
      c.fillStyle = ['#ffd46a', '#ff8a6a', '#ffb0d0'][i]
      c.globalAlpha = 1 - age
      for (let ring = 1; ring < 3; ring++) for (let j = 0; j < 18; j++) { const a = j * TAU / 18 + ring * .2, d = age * 44 * ring; c.fillRect(x + Math.cos(a) * d, 96 + i % 2 * 24 + Math.sin(a) * d + age * age * 24, 3.4, 3.4) }
      c.globalAlpha = 1
    }
    c.strokeStyle = '#00000060'
    c.lineWidth = 2
    c.beginPath(); for (let x = 0; x <= W; x += 20) c[x ? 'lineTo' : 'moveTo'](x, 20 + 12 * Math.sin(x * .016)); c.stroke()
    for (let i = 0; i < 10; i++) {
      const x = 30 + i * 65, y = 40 + 12 * Math.sin(x * .016) + 2 * Math.sin(t * 2 + i)
      dot(c, x, y, 26, '#ff9a4a26')
      c.fillStyle = i % 2 ? '#e8503c' : '#ffb45a'
      c.beginPath(); c.ellipse(x, y, 13, 17, 0, 0, TAU); c.fill()
    }
    for (let i = 0; i < 5; i++) {
      const x = i * 132 - 8
      c.fillStyle = '#ffd98a'
      c.fillRect(x + 8, 306, 108, 54)
      for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#fff4e0' : ['#c8433a', '#3a6fb0', '#3a8a5a'][i % 3]; c.fillRect(x + j * 20.6, 286, 20.6, 22) }
    }
  },
  // First light through a valley.
  dawn(c, t) {
    sky(c, '#26356e', '#6f6aa8', '#f0b088', '#ffe6b8')
    const x = 320, y = 206
    c.fillStyle = '#fff2c018'
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14 + t * .03
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 520, y + Math.sin(a) * 520); c.lineTo(x + Math.cos(a + .2) * 520, y + Math.sin(a + .2) * 520); c.fill()
    }
    dot(c, x, y, 40, '#fff6d8')
    ridge(c, '#8c84ae', 16, q => 236 - 60 * Math.abs(Math.sin(q * .009 + .2)) ** 1.6)
    ridge(c, '#615c8e', 16, q => 272 - 54 * Math.abs(Math.sin(q * .0066 + 1.4)) ** 1.4)
    ridge(c, '#38386a', 16, q => 318 - 34 * Math.abs(Math.sin(q * .012 + .7)))
    for (let i = 0; i < 6; i++) {
      const bx = (i * 60 + t * 16) % (W + 80) - 40, by = 96 + i * 13 + 8 * Math.sin(t + i), w = 6 + 3 * Math.sin(t * 6 + i)
      c.strokeStyle = '#2a2a50'; c.lineWidth = 2
      c.beginPath(); c.moveTo(bx - 9, by - w); c.lineTo(bx, by); c.lineTo(bx + 9, by - w); c.stroke()
    }
  },
  // A pass over pine-covered mountains under the moon.
  pines(c, t) {
    sky(c, '#1c2c50', '#46648c', '#b9c8c4', '#efe2c4')
    dot(c, 500, 84, 36, '#fff8dc')
    dot(c, 500, 84, 56, '#fff8dc28')
    for (const [i, color] of ['#8aa2ac', '#64828e', '#446470'].entries()) ridge(c, color, 16, x => 214 + i * 38 - (54 - i * 8) * Math.abs(Math.sin(x * (.008 + i * .002) + i * 1.9)))
    c.fillStyle = '#ffffff26'
    for (let i = 0; i < 4; i++) { const x = (i * 210 + t * (5 + i)) % (W + 320) - 160; c.beginPath(); c.ellipse(x, 224 + i * 26, 150, 9, 0, 0, TAU); c.fill() }
    ridge(c, '#233c40', 16, x => 330 - 12 * Math.sin(x * .01 + 1))
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * 78, y = 332 - 10 * Math.sin(x * .01 + 1), h = 58 + i * 29 % 34, sway = 2 * Math.sin(t * .9 + i)
      c.fillStyle = '#1a2e30'
      c.fillRect(x - 2.5, y - h * .7, 5, h * .7)
      for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(x + sway * (j + 1) / 3 + (j % 2 ? 7 : -7), y - h * (.45 + j * .24), 23 - j * 5, 7, 0, 0, TAU); c.fill() }
    }
  },
}
function cat(c, x, y, s) {
  c.fillStyle = '#fffdf6'
  c.strokeStyle = '#1d1512'
  c.lineWidth = 2.6
  c.beginPath()
  for (const [i, [a, b]] of [[-.8, .1], [-.75, -.95], [-.3, -.6], [.3, -.6], [.75, -.95], [.8, .1], [.5, .6], [-.5, .6]].entries()) c[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle = '#1d1512'
  for (const q of [-1, 1]) c.fillRect(x + q * s * .32 - 2, y - s * .22, 4, s * .24)
  c.fillStyle = '#d9402a'
  c.beginPath()
  c.moveTo(x - s * .16, y + s * .2)
  c.lineTo(x + s * .16, y + s * .2)
  c.lineTo(x, y + s * .42)
  c.fill()
}

// The words keep one size through a whole song: the largest of five in which its longest line
// fits. A line too long even for the smallest is set in two rows.
export const sizes = [54, 47, 41, 35, 30], room = W - 52
export function setting(lines, wide) {
  const size = sizes.find(s => lines.every(l => wide(l.text, s) <= room)) ?? sizes.at(-1)
  return { size, rows: lines.map(l => {
    if (wide(l.text, size) <= room) return [l.text]
    // The break nearest to the middle, between words where there are any.
    const cut = [...l.text].map((_, i) => i).filter(i => i && /[\s　]/.test(l.text[i - 1]))
    const at = (cut.length ? cut : [Math.ceil(l.text.length / 2)]).sort((a, b) => Math.abs(a - l.text.length / 2) - Math.abs(b - l.text.length / 2))[0]
    return [l.text.slice(0, at), l.text.slice(at)]
  }) }
}

export class KaraokeUnit {
  constructor() {
    this.fine = typeof innerWidth === 'number' && innerWidth > 900 ? 2 : 1
    this.map = hold(canvas(W * this.fine, H * this.fine, c => { this.c = c; c.scale?.(this.fine, this.fine) }))
    this.material = flat(0xffffff, { map: this.map, fog: false })
    this.last = -1
    this.state = { now: null, queue: [] }
    this.clockNow = () => 0
    this.lag = 0
  }
  // `time`: the clock everybody shares; `sound`: the audio context, `volume`: how loud.
  connect({ time, sound, volume, lag }) { Object.assign(this, { clockNow: time, sound, volume, slack: lag }) }
  show(state) {
    const old = this.state.now, song = state.now
    this.state = state
    this.last = -1
    if (song?.own == null) return this.hush()
    if (old?.key === song.key && this.score) {
      if (old.shift !== song.shift || old.rate !== song.rate) { this.backing?.stop(); this.backing = null }
      return
    }
    this.hush()
    this.score = score(songs[song.own])
    this.claps = new Claps(this.score)
    this.set = null
  }
  hush() {
    this.backing?.stop()
    this.backing = this.score = this.claps = null
  }
  get song() { return this.state.now }
  // The title of a song of the town that is being played.
  get playing() { return this.score && this.clockNow() > this.song.t ? this.song.title : '' }
  tick(time) {
    const now = this.clockNow(), { song } = this
    if (this.score) {
      this.clock = Math.max(0, position(song, now) - (this.slack?.() ?? 0))
      if (now > song.t && this.clock < this.score.total * this.score.beat) {
        const c = this.sound?.()
        if (c && !this.backing) this.backing = new Backing(c, this.volume, songs[song.own], song)
        if (this.backing) this.clock = this.backing.tick(this.clock)
      }
    }
    if (this.covered || time - this.last < (this.score ? .05 : .16) && time >= this.last) return
    this.last = time
    this.draw(time, now)
    this.map.needsUpdate = true
  }
  wide(s, size) {
    const { c } = this
    c.font = `bold ${size}px ${sans}`
    return c.measureText(s)?.width ?? [...s].length * size
  }
  text(s, x, y, size, color, edge, most = W - 40) {
    const { c } = this
    c.font = `bold ${size}px ${sans}`
    c.textBaseline = 'middle'
    if (edge) {
      c.lineJoin = 'round'
      c.lineWidth = size * .2
      c.strokeStyle = edge
      c.strokeText(s, x, y, most)
    }
    c.fillStyle = color
    c.fillText(s, x, y, most)
  }
  plate(y, h, color = '#0b0d24b0') {
    this.c.fillStyle = color
    this.c.fillRect(0, y, W, h)
  }
  // The tune of a line on a small staff at the top, as in the films.
  tune(line, beat) {
    const { c } = this, notes = this.score.notes.filter(n => n.line === line), { from, to } = this.score.lines[line], low = Math.min(...notes.map(n => n.midi)), x = b => 40 + (b - from) / (to - from) * (W - 80)
    this.plate(12, 78, '#0b0d2480')
    for (const n of notes) {
      const y = 76 - (n.midi - low) * 3.6, w = n.length / (to - from) * (W - 80) - 2.5
      c.fillStyle = '#ffffff70'
      c.fillRect(x(n.at) + 1, y, w, 6)
      if (n.at < beat) {
        c.fillStyle = '#ffd24a'
        c.fillRect(x(n.at) + 1, y, w * Math.min(1, (beat - n.at) / n.length), 6)
      }
    }
    c.fillStyle = '#ffffff'
    c.fillRect(x(Math.max(from, Math.min(to, beat))) - 1, 14, 2, 74)
  }
  // How far into the letters of a line the singing is.
  letters(line, beat) {
    const notes = this.score.notes.filter(n => n.line === line), n = notes.findLast(m => m.at <= beat), { text } = this.score.lines[line]
    if (!n) return 0
    const part = Math.min(1, (beat - n.at) / n.length)
    return n.letters ? n.letters[0] + (n.letters[1] - n.letters[0]) * part : text.length * (n.i + part) / notes.length
  }
  words(rows, y, size, sung, bright) {
    const { c } = this
    let before = 0
    rows.forEach((s, i) => {
      const at = y + i * size * 1.2, wide = Math.min(W - 40, this.wide(s, size)), part = Math.max(0, Math.min(s.length, sung - before))
      this.text(s, W / 2, at, size, bright ? '#ffffff' : '#e8ecffc8', '#17163c')
      if (part > 0) {
        // The width of the letters already sung, as they stand in the row.
        const whole = Math.floor(part), a = this.wide(s.slice(0, whole), size), b = this.wide(s.slice(0, whole + 1), size)
        c.save()
        c.beginPath()
        c.rect(W / 2 - wide / 2 - size * .1, at - size * .8, a + (b - a) * (part - whole) + size * .1, size * 1.6)
        c.clip()
        this.text(s, W / 2, at, size, '#ff2f8a', '#ffffff')
        c.restore()
      }
      before += s.length
    })
  }
  draw(time, now) {
    const { c, song } = this
    c.textAlign = 'center'
    if (!song) return this.idle(time)
    if (now < song.open || song.film && !song.t && !this.watched) return this.call(time, now)
    if (this.score) return this.sing(now)
    this.film(time)
  }
  idle(time) {
    const show = songs[Math.floor(time / 12) % songs.length]
    scenes[show.scene](this.c, time)
    this.text('カラオケ', W / 2, 118, 62, '#ffffff', '#23204a')
    this.plate(196, 104)
    this.text('歌いたい曲を予約してください', W / 2, 228, 29, '#ffe6a0')
    this.text('J-POP・アニメ・演歌・洋楽・韓国の歌、街の歌も', W / 2, 270, 19, '#ffffff')
  }
  // Who comes next, with the seconds until it starts.
  call(time, now) {
    const { song } = this, left = Math.ceil((song.open - now) / 1000)
    scenes[['fair', 'sea', 'dawn'][song.key % 3]](this.c, time)
    this.plate(64, 236)
    this.text(left > 0 ? 'つぎの曲' : 'まもなく始まります', W / 2, 96, 22, '#ffe6a0')
    this.text(song.title, W / 2, 150, 42, '#ffffff', '#23204a')
    this.text(song.singer, W / 2, 198, 22, '#d8deff')
    this.text('歌う人　' + song.name, W / 2, 246, 27, '#ffb0d8')
    if (left > 0) for (let i = 0; i < 5; i++) dot(this.c, W / 2 + (i - 2) * 26, 282, 7, i < left ? '#ffd24a' : '#ffffff30')
  }
  film(time) {
    const { song, state } = this
    scenes.sea(this.c, time)
    this.plate(58, 246)
    this.text('♪ いま歌っています', W / 2, 90, 22, '#ffe6a0')
    this.text(song.title, W / 2, 140, 40, '#ffffff', '#23204a')
    this.text(song.singer, W / 2, 184, 21, '#d8deff')
    this.text(song.name, W / 2, 226, 27, '#ffb0d8')
    this.text(state.queue[0] ? 'つぎは　' + state.queue[0].title + '（' + state.queue[0].name + '）' : '「歌う・画面を見る」で、いっしょにどうぞ', W / 2, 276, 19, '#ffffff')
  }
  sing(now) {
    const { c, score: s, song } = this, own = songs[song.own], beat = this.clock / s.beat
    this.set ??= setting(s.lines, (t, size) => this.wide(t, size))
    scenes[own.scene](c, this.clock)
    if (beat > s.end + .3) {
      this.text('おつかれさまでした！', W / 2, 160, 46, '#ffffff', '#23204a')
      return this.text(song.name + ' さんに拍手！', W / 2, 220, 26, '#ffe6a0', '#23204a')
    }
    // The next line moves up a moment before it is sung.
    let line = s.lines.findIndex(l => beat < l.to - .15)
    if (line < 0) line = s.lines.length - 1
    const { size, rows } = this.set, { from, to } = s.lines[line], first = s.lines[0].from
    this.tune(line, beat)
    if (beat < first - 3.6 && line === 0 && now - song.t < 2600) {
      this.text(song.title, W / 2, 150, 50, '#ffffff', '#23204a')
      return this.text(own.note + (song.shift ? '　キー ' + (song.shift > 0 ? '+' : '') + song.shift : ''), W / 2, 206, 22, '#ffe6a0', '#23204a')
    }
    this.plate(136, 184, '#12103060')
    // Four marks before the first note and after a rest.
    const rest = from - (s.lines[line - 1]?.to ?? 0)
    if (beat < from && rest > 2.5) for (let i = 0; i < 4; i++) dot(c, 60 + i * 24, 128, 8, from - beat > 3 - i ? '#ff5fa8' : '#ffffff40')
    const rise = line ? Math.max(0, 1 - (beat - from + .5) / .5) * 22 : 0
    this.words(rows[line], 178 + rise - (rows[line].length - 1) * size * .4, size, beat < from ? 0 : beat > to ? 999 : this.letters(line, beat), true)
    if (rows[line + 1]) this.words(rows[line + 1], 282 + rise - (rows[line + 1].length - 1) * size * .3, Math.max(24, size * .72), 0, false)
  }
  dispose() {
    this.hush()
    this.map.dispose()
    this.material.dispose()
  }
}
