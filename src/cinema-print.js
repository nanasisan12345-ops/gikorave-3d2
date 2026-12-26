// Everything that is printed or lit with letters at 星空シネマ: the great sign, the posters of
// the day, the timetable and what the screen shows between two films. All drawn here; no
// picture of a film is used.
import { T, canvas, flat } from './art.js'
import { bill, programme, minutesOf, clockText, spell, lengthText, clock, dayOf } from './cinema-films.js'

const sans = '"Yu Gothic",Meiryo,sans-serif'
const navy = '#141b45', gold = '#f3c65a', cream = '#fff3d2', red = '#9d1f2b'
const { sin, cos, PI } = Math
export function star(c, x, y, r, color, turn = 0, q = .42) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 10; i++) c.lineTo(x + (i % 2 ? r * q : r) * sin(turn + i * PI / 5), y - (i % 2 ? r * q : r) * cos(turn + i * PI / 5))
  c.fill()
}
export function moon(c, x, y, r, color) {
  c.save()
  c.translate(x, y)
  c.rotate(-.45)
  c.scale(r, r)
  c.fillStyle = color
  c.beginPath()
  c.arc(0, 0, 1, .896, -.896)
  c.arc(.45, 0, .8, -1.35, 1.35, true)
  c.fill()
  c.restore()
}
function write(c, text, x, y, size, color, { align = 'center', weight = 800, max } = {}) {
  c.font = `${weight} ${size}px ${sans}`
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(text, x, y, max)
}
// Shrinks a name until it fits, down to two thirds; beyond that it is broken in two.
function fitted(c, text, x, y, size, wide, color, align = 'left') {
  c.font = `800 ${size}px ${sans}`
  const by = Math.min(1, wide / (c.measureText(text)?.width || wide))
  write(c, text, x, y, size * Math.max(.6, by), color, { align, max: wide })
}
export function drawSign(c, w, h) {
  // The board has a round notch in each corner.
  const n = h * .3 / 1.56
  c.beginPath()
  c.moveTo(n, 0); c.lineTo(w - n, 0); c.arc(w, 0, n, PI, PI / 2, true); c.lineTo(w, h - n); c.arc(w, h, n, -PI / 2, PI, true)
  c.lineTo(n, h); c.arc(0, h, n, 0, -PI / 2, true); c.lineTo(0, n); c.arc(0, 0, n, PI / 2, 0, true)
  c.clip()
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#1c2660')
  g.addColorStop(1, '#0d1231')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 46; i++) { c.fillStyle = i % 3 ? '#ffe9a855' : '#fff6d6aa'; c.beginPath(); c.arc((i * 97.3) % w, (i * 53.9 + i * i * 1.7) % h, 1 + i % 3 * .7, 0, 7); c.fill() }
  const size = h * .5
  c.shadowColor = '#ffb83e'
  c.shadowBlur = h * .07
  write(c, '星空シネマ', w * .455, h * .52, size, '#ffe27a', { weight: 900 })
  moon(c, w * .905, h * .5, h * .2, '#ffe9a0')
  star(c, w * .953, h * .33, h * .06, '#fff0b4', .2)
  star(c, w * .957, h * .68, h * .042, '#fff0b4', -.1)
  star(c, w * .045, h * .4, h * .065, '#fff0b4', -.2)
  star(c, w * .06, h * .68, h * .042, '#fff0b4', .3)
  c.shadowBlur = 0
}
// A poster: one plain picture for the kind of film, its name and its hour.
const skies = { heart: ['#c8485e', '#f2a07c'], music: ['#2f6f86', '#f0c36a'], paw: ['#4d8a62', '#cfe08c'], space: ['#1a2158', '#6b4c9c'], leaf: ['#d98a3c', '#f6dca0'], sea: ['#14506e', '#6cc6c6'], moon: ['#1b2350', '#8a5a8c'], robot: ['#39506e', '#d0916a'], food: ['#a83c2c', '#f5b95a'] }
export function drawPoster(c, x, y, w, h, film, time) {
  const [top, low] = skies[film.art] ?? skies.moon, g = c.createLinearGradient(0, y, 0, y + h), m = x + w / 2, s = w / 100
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  g.addColorStop(0, top)
  g.addColorStop(1, low)
  c.fillStyle = g
  c.fillRect(x, y, w, h)
  const at = y + h * .4, disc = (a, b, r, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(m + a * s, at + b * s, r * s, r * s, 0, 0, 7); c.fill() }
  const path = (d, color, line) => { c.save(); c.translate(m, at); c.scale(s, s); const p = new Path2D(d); if (color) { c.fillStyle = color; c.fill(p) } if (line) { c.strokeStyle = line; c.lineWidth = 3; c.lineJoin = c.lineCap = 'round'; c.stroke(p) } c.restore() }
  if (film.art === 'heart') path('M0 26C-46 -4 -28 -36 0 -14C28 -36 46 -4 0 26Z', '#fff0dc')
  else if (film.art === 'music') { disc(-16, 18, 9, cream); disc(18, 12, 9, cream); path('M-8 18V-22L26 -28V12', null, cream) }
  else if (film.art === 'paw') { disc(0, 10, 15, cream); for (const [a, b] of [[-20, -6], [-8, -19], [8, -19], [20, -6]]) disc(a, b, 7, cream) }
  else if (film.art === 'space') { for (let i = 0; i < 18; i++) disc((i * 37) % 96 - 48, (i * 53) % 92 - 46, 1.2, '#fff'); path('M0 -32Q16 -14 12 14H-12Q-16 -14 0 -32ZM-12 4L-24 22L-10 16ZM12 4L24 22L10 16Z', cream); disc(0, -8, 6, red); path('M-6 18L0 34L6 18Z', gold) }
  else if (film.art === 'leaf') { path('M-4 34Q-2 0 6 -30Q34 -16 24 8Q16 22 -4 26Q-32 18 -26 -8Q-16 -16 2 6', '#4a7a4a'); disc(26, -30, 9, '#fff2c4') }
  else if (film.art === 'sea') { disc(16, -18, 12, '#fff0c0'); path('M-26 14L-4 -30V14ZM0 14V-22L20 14Z', cream); path('M-30 18H26L16 30H-20Z', red); path('M-50 36q8 -7 16 0t16 0t16 0t16 0t16 0t16 0', null, '#e6fbff') }
  else if (film.art === 'robot') { path('M-20 -22H20V8H-20ZM-14 12H14V32H-14Z', cream); disc(-9, -8, 5, '#2b5f86'); disc(9, -8, 5, '#2b5f86'); path('M0 -22V-34M-20 18L-30 28M20 18L30 28', null, cream); disc(0, -36, 4, gold) }
  else if (film.art === 'food') { path('M-32 0H32Q30 28 0 30Q-30 28 -32 0Z', cream); disc(0, -8, 16, '#f0b94a'); disc(-14, -3, 9, '#6fa24b'); disc(15, -3, 9, '#d9483f') }
  else { moon(c, m, at, 26 * s, '#ffe9a0'); star(c, m + 26 * s, at - 22 * s, 7 * s, '#fff') }
  c.fillStyle = '#0d1231d9'
  c.fillRect(x, y + h * .7, w, h * .3)
  const long = film.title.length > 7, cut = long ? Math.ceil(film.title.length / 2) : 0
  if (long) { fitted(c, film.title.slice(0, cut), m, y + h * .765, w * .14, w * .9, '#ffe9a8', 'center'); fitted(c, film.title.slice(cut), m, y + h * .845, w * .14, w * .9, '#ffe9a8', 'center') }
  else fitted(c, film.title, m, y + h * .8, w * .155, w * .9, '#ffe9a8', 'center')
  write(c, time, m, y + h * .935, w * .11, cream, { weight: 700, max: w * .92 })
  c.restore()
}
const each = (day, i) => '毎時 ' + minutesOf(day, i) + '分'
// The timetable, for the stand in the street and the wall of the lobby.
export function drawTable(c, x, y, w, h, day) {
  const today = bill(day), row = h * .235, u = Math.min(h, w * .72), tall = h > w
  c.fillStyle = '#10142f'
  c.fillRect(x, y, w, h)
  c.fillStyle = red
  c.fillRect(x, y, w, h * .17)
  write(c, '本日の上映', x + w / 2, y + h * .09, u * .115, cream)
  today.forEach((f, i) => {
    const t = y + h * .2 + i * row
    c.fillStyle = i % 2 ? '#1b2148' : '#222955'
    c.fillRect(x + w * .025, t, w * .95, row * .92)
    if (tall) {
      write(c, each(day, i), x + w * .06, t + row * .19, u * .085, gold, { align: 'left', max: w * .66 })
      write(c, lengthText(f), x + w * .94, t + row * .19, u * .07, '#c9d2f6', { align: 'right' })
      fitted(c, f.title, x + w * .06, t + row * .52, u * .125, w * .88, cream)
      write(c, f.note + '・' + f.by, x + w * .06, t + row * .8, u * .058, '#aeb8e6', { align: 'left', weight: 600, max: w * .88 })
      return
    }
    write(c, '毎時', x + w * .045, t + row * .3, h * .055, '#d9b35a', { align: 'left' })
    write(c, minutesOf(day, i) + '分', x + w * .045, t + row * .64, h * .085, gold, { align: 'left', max: w * .285 })
    fitted(c, f.title, x + w * .345, t + row * .34, h * .095, w * .625, cream)
    write(c, lengthText(f) + '・' + f.note + '・' + f.by, x + w * .345, t + row * .73, h * .056, '#aeb8e6', { align: 'left', weight: 600, max: w * .625 })
  })
  write(c, '途中からでも、みんなと同じ場面から', x + w / 2, y + h * .95, u * .052, '#d9def8', { weight: 600, max: w * .94 })
}
// The timetable in two shapes and three posters on one picture, for the street and the lobby.
const parts = { wall: [0, 0, 1024, 640], 0: [0, 648, 260, 374], 1: [264, 648, 260, 374], 2: [528, 648, 260, 374], stand: [1032, 0, 760, 968] }
let shared
export function programmeSheet() {
  if (shared) return shared
  const map = canvas(1800, 1024, () => {}), c = map.image.getContext('2d')
  let day = null
  shared = {
    face: flat('#ffffff', { map, fog: false }),
    refresh() {
      const now = dayOf(clock.now())
      if (now === day) return false
      day = now
      drawTable(c, ...parts.wall, day)
      drawTable(c, ...parts.stand, day)
      bill(day).forEach((f, i) => drawPoster(c, ...parts[i], f, each(day, i)))
      map.needsUpdate = true
      return true
    },
  }
  shared.refresh()
  return shared
}
// Places cut from that picture as one mesh: {x,y,z,w,h,dir,lean,part}.
export function sheetQuads(list) {
  const at = [], uv = [], index = [], v = new T.Vector3(), m = new T.Matrix4()
  list.forEach(({ x, y, z, w, h, dir = 0, lean = 0, part }, i) => {
    const [a, b, pw, ph] = parts[part]
    m.makeRotationFromEuler(new T.Euler(lean, dir, 0, 'YXZ')).setPosition(x, y, z)
    for (const [u, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      at.push(...v.set((u - .5) * w, (t - .5) * h, 0).applyMatrix4(m))
      uv.push((a + u * pw) / 1800, 1 - (b + (1 - t) * ph) / 1024)
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  return geo
}
// The screen when the film itself is not shown on it: the next one, or what is running.
export function drawScreen(c, w, h, now, broken) {
  const show = programme(now, broken), g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, show.playing ? '#0c1233' : '#2a4684')
  g.addColorStop(1, show.playing ? '#27204e' : '#9cc3e8')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 30; i++) star(c, (i * 173.3) % w, (i * 71.9 + i * i * 3.1) % (h * .62), 2 + i % 4 * 1.6, i % 4 ? '#ffffffa0' : '#fff3c0', i)
  moon(c, w * .84, h * .2, h * .09, '#fff0b0')
  if (!show.playing) {
    c.fillStyle = '#eef6ff'
    for (const [a, b, r] of [[.06, 1, .13], [.16, .97, .15], [.27, 1.02, .12], [.74, 1.02, .13], [.85, .96, .16], [.96, 1, .14]]) { c.beginPath(); c.arc(w * a, h * b, h * r, 0, 7); c.fill() }
  }
  const f = show.playing ? show.film : show.next.film
  if (!f) return write(c, '本日の上映はありません', w / 2, h / 2, h * .09, cream)
  write(c, show.playing ? '上映中' : 'つぎの上映　' + clockText(show.next.from), w / 2, h * .2, h * .075, '#ffe27a')
  c.shadowColor = '#0a1030'
  c.shadowBlur = h * .03
  fitted(c, f.title, w / 2, h * .42, h * .14, w * .88, '#ffffff', 'center')
  c.shadowBlur = 0
  if (f.original !== f.title) fitted(c, f.original, w / 2, h * .565, h * .055, w * .8, '#e3eaff', 'center')
  write(c, show.playing ? '「映画を見る」で、いまの場面から' : 'あと ' + spell(show.next.wait), w / 2, h * (show.playing ? .76 : .74), h * (show.playing ? .06 : .1), show.playing ? cream : '#fff6c8')
}
