// Everything that is printed or lit with letters at 星空シネマ: the great sign, the posters of
// the day, the timetable and what the screen shows between two films. All drawn here; no
// picture of a film is used.
import { T, canvas, flat } from './art.js'
import { bill, programme, minutesOf, clockText, spell, lengthText, clock, dayIn, houses } from './cinema-films.js'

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
const skies = { heart: ['#c8485e', '#f2a07c'], music: ['#2f6f86', '#f0c36a'], paw: ['#4d8a62', '#cfe08c'], space: ['#1a2158', '#6b4c9c'], leaf: ['#d98a3c', '#f6dca0'], sea: ['#14506e', '#6cc6c6'], moon: ['#1b2350', '#8a5a8c'], robot: ['#39506e', '#d0916a'], food: ['#a83c2c', '#f5b95a'],
  bird: ['#4a8fc0', '#f4d9b0'], sun: ['#e0664a', '#ffd98a'], planet: ['#0c1336', '#2f5f9c'], bolt: ['#3a2a78', '#f08a4a'], clock: ['#7a4a3a', '#ecc88a'], letter: ['#3f6f8a', '#f0e0b8'], lantern: ['#3a1a2c', '#c8503a'], glass: ['#24405a', '#e8a860'],
  eye: ['#1c0f18', '#7a1f2a'], door: ['#141020', '#4c3a66'], ghost: ['#18203a', '#6a7aa0'], candle: ['#120c10', '#8a4a20'], stairs: ['#15131f', '#5a4a5c'], wheel: ['#1a1230', '#8a3a5a'], blackcat: ['#2a1a44', '#d08a3a'] }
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
  else if (film.art === 'bird') { path('M-34 -4Q-14 -24 0 0Q14 -24 34 -4Q16 -10 4 12Q0 20 -4 12Q-16 -10 -34 -4Z', cream); disc(28, -30, 9, '#fff2c4') }
  else if (film.art === 'sun') { for (let i = 0; i < 12; i++) path(`M${(23 * sin(i * PI / 6)).toFixed(1)} ${(23 * cos(i * PI / 6)).toFixed(1)}L${(34 * sin(i * PI / 6)).toFixed(1)} ${(34 * cos(i * PI / 6)).toFixed(1)}`, null, cream); disc(0, 0, 18, '#fff2c4') }
  else if (film.art === 'planet') { for (let i = 0; i < 16; i++) disc((i * 37) % 96 - 48, (i * 53) % 92 - 46, 1.2, '#fff'); disc(0, 0, 20, '#e8a860'); path('M-15 -13Q0 -7 17 -10M-19 4Q0 11 19 6', null, '#c47a4a'); path('M-19 7Q-42 16 -33 5Q-22 -6 0 0Q26 8 34 -7Q36 -16 18 -9', null, cream) }
  else if (film.art === 'bolt') path('M8 -36L-20 4H-2L-8 36L22 -8H4Z', '#ffe27a')
  else if (film.art === 'clock') { disc(0, 0, 27, cream); disc(0, 0, 23, '#6a3a2c'); disc(0, 0, 21, '#fff8e6'); path('M0 -14V0L10 7', null, '#3a2420') }
  else if (film.art === 'letter') { path('M-32 -20H32V22H-32Z', cream); path('M-32 -20L0 6L32 -20', null, '#b9803c'); disc(0, 8, 7, red) }
  else if (film.art === 'lantern') { path('M0 -38V-28', null, cream); path('M-14 -28H14V-23H-14ZM-14 24H14V29H-14Z', '#2a1820'); path('M-14 -23Q-30 0 -14 24H14Q30 0 14 -23Z', '#ffb35a'); path('M-20 -10H20M-23 0H23M-20 11H20', null, '#e8863a') }
  else if (film.art === 'glass') { path('M-26 -26H26L4 4V24H16V29H-16V24H-4V4Z', cream); path('M-19 -19H19L0 1Z', '#f08a4a'); disc(12, -24, 6, red) }
  else if (film.art === 'eye') { path('M-38 0Q0 -34 38 0Q0 34 -38 0Z', cream); disc(0, 0, 14, '#8a1a24'); disc(0, 0, 7, '#120a10'); disc(4, -5, 3, '#fff') }
  else if (film.art === 'door') { path('M-20 34V-32H20V34Z', '#0a0810'); path('M-20 34V-32L8 -24V40Z', '#8a5a3c'); disc(3, 6, 2.5, gold); path('M20 34L44 44H-4L8 36Z', '#ffd98a55') }
  else if (film.art === 'ghost') { path('M-22 32V-6Q-22 -34 0 -34Q22 -34 22 -6V32L14 24L7 32L0 24L-7 32L-14 24Z', '#eef2ff'); disc(-8, -10, 4, '#1c2236'); disc(8, -10, 4, '#1c2236'); disc(0, 3, 5, '#1c2236') }
  else if (film.art === 'candle') { disc(0, -22, 22, '#ff9a3a33'); path('M-9 34V-6H9V34Z', cream); path('M0 -40Q12 -22 0 -12Q-12 -22 0 -40Z', '#ffc85a'); path('M-18 34H18', null, gold) }
  else if (film.art === 'stairs') { path('M-34 34V22H-18V10H-2V-2H14V-14H30V34Z', '#8a7a8c'); path('M30 -14V-34', null, cream); disc(22, -24, 5, '#0a0810'); path('M17 -14V-20H27V-14Z', '#0a0810') }
  else if (film.art === 'wheel') { path('M0 0L-16 38M0 0L16 38', null, cream); for (let i = 0; i < 8; i++) { path(`M0 0L${(28 * sin(i * PI / 4)).toFixed(1)} ${(28 * cos(i * PI / 4)).toFixed(1)}`, null, '#d9b0c0'); disc(28 * sin(i * PI / 4), 28 * cos(i * PI / 4), 5, i % 2 ? gold : red) } }
  else if (film.art === 'blackcat') { disc(0, -4, 34, '#ffd98a'); path('M-20 32Q-24 4 -13 -4L-16 -24L-4 -14H4L16 -24L13 -4Q24 4 20 32Z', '#17101c'); disc(-6, -6, 3, '#ffe27a'); disc(6, -6, 3, '#ffe27a') }
  else { moon(c, m, at, 26 * s, '#ffe9a0'); star(c, m + 26 * s, at - 22 * s, 7 * s, '#fff') }
  c.fillStyle = '#0d1231d9'
  c.fillRect(x, y + h * .7, w, h * .3)
  const long = film.title.length > 7, cut = long ? Math.ceil(film.title.length / 2) : 0
  if (long) { fitted(c, film.title.slice(0, cut), m, y + h * .765, w * .14, w * .9, '#ffe9a8', 'center'); fitted(c, film.title.slice(cut), m, y + h * .845, w * .14, w * .9, '#ffe9a8', 'center') }
  else fitted(c, film.title, m, y + h * .8, w * .155, w * .9, '#ffe9a8', 'center')
  write(c, time, m, y + h * .935, w * .11, cream, { weight: 700, max: w * .92 })
  c.restore()
}
const each = (day, k, h) => '毎時 ' + minutesOf(day, k, h) + '分'
// The colour by which one knows a room, on the boards, on the doors and in the list.
export const colors = ['#b4243c', '#2f6fd0', '#e0912c', '#3f7d54', '#7a52a0']
// What runs in every room now and what comes next. For the lobby and, in a tall shape, for the street.
export function drawTable(c, x, y, w, h, now, broken) {
  const tall = h > w, head = tall ? h * .11 : h * .13, row = (h - head) / 5, u = tall ? w : h
  c.fillStyle = '#0b0e20'
  c.fillRect(x, y, w, h)
  write(c, tall ? '本日の上映' : '本日の上映　5つの部屋で同時に', x + w / 2, y + head * .54, tall ? u * .085 : u * .07, '#ffe27a')
  houses.forEach((house, i) => {
    const show = programme(now, broken, i), t = y + head + i * row, m = t + row / 2, b = Math.min(row * .74, w * .1)
    c.fillStyle = i % 2 ? '#141933' : '#1a2040'
    c.fillRect(x + w * .008, t + 2, w * .984, row - 4)
    c.fillStyle = colors[i]
    c.fillRect(x + w * .008, t + 2, w * .012, row - 4)
    const now_ = show.playing ? show.film.title : 'まもなく', next = show.next.film
    if (tall) {
      write(c, i + 1 + '　' + house.genre, x + w * .05, t + row * .2, u * .058, gold, { align: 'left', max: w * .9 })
      fitted(c, show.playing ? '上映中　' + now_ : 'つぎ　' + clockText(show.next.from), x + w * .05, t + row * .5, u * .066, w * .9, cream)
      if (next) fitted(c, clockText(show.next.from) + '　' + next.title, x + w * .05, t + row * .8, u * .054, w * .9, '#aeb8e6')
      return
    }
    c.fillStyle = colors[i]
    c.beginPath(); c.arc(x + w * .05, m, b * .5, 0, 7); c.fill()
    write(c, String(i + 1), x + w * .05, m + 1, b * .66, '#fff')
    fitted(c, house.name, x + w * .082, t + row * .35, row * .46, w * .2, cream)
    write(c, house.genre, x + w * .082, t + row * .77, row * .3, '#e6c06a', { align: 'left', weight: 700, max: w * .2 })
    write(c, show.playing ? '上映中' : '準備中', x + w * .3, t + row * .25, row * .28, show.playing ? '#6fe0a0' : '#8a93bd', { align: 'left' })
    fitted(c, show.playing ? now_ : '―', x + w * .3, t + row * .66, row * .5, w * .29, show.playing ? '#fff' : '#8a93bd')
    if (!next) return
    write(c, 'つぎ', x + w * .605, t + row * .25, row * .28, '#8fb4ff', { align: 'left' })
    write(c, clockText(show.next.from), x + w * .605, t + row * .66, row * .5, gold, { align: 'left', max: w * .085 })
    fitted(c, next.title, x + w * .705, t + row * .35, row * .46, w * .28, cream)
    write(c, lengthText(next) + '・' + next.note, x + w * .705, t + row * .77, row * .3, '#b8c2ec', { align: 'left', weight: 600, max: w * .28 })
  })
}
// The board of the lobby, the one in the street and the posters of all rooms on one picture.
const parts = { board: [0, 0, 2048, 640], stand: [0, 648, 760, 1000] }
for (let i = 0; i < 15; i++) parts[Math.floor(i / 3) + '-' + i % 3] = [768 + i % 5 * 256, 648 + Math.floor(i / 5) * 336, 230, 332]
const size = [2048, 1660]
let shared
export function programmeSheet() {
  if (shared) return shared
  const map = canvas(...size, () => {}), c = map.image.getContext('2d')
  let said = null, posters = null, last = 0
  shared = {
    broken: null,
    face: flat('#ffffff', { map, fog: false }),
    refresh() {
      const now = clock.now(), s = Math.floor(now / 1000)
      if (s === last) return false
      last = s
      const shows = houses.map((_, h) => programme(now, shared.broken, h)), days = houses.map((_, h) => dayIn(now, h)).join(), key = days + shows.map(p => [p.from, p.playing, p.film?.id, p.next.film?.id]).join()
      if (key === said) return false
      said = key
      drawTable(c, ...parts.board, now, shared.broken)
      drawTable(c, ...parts.stand, now, shared.broken)
      if (days !== posters) { posters = days; houses.forEach((_, h) => { const day = dayIn(now, h); bill(day, h).forEach((f, k) => drawPoster(c, ...parts[h + '-' + k], f, each(day, k, h))) }) }
      map.needsUpdate = true
      return true
    },
  }
  shared.refresh()
  return shared
}
// The names over the doors, each in the manner of its room, and the bill of the counter.
const plates = { 0: [0, 0, 512, 128], 1: [512, 0, 512, 128], 2: [0, 128, 512, 128], 3: [512, 128, 512, 128], 4: [0, 256, 512, 128], fear: [512, 256, 256, 128], menu: [0, 384, 1024, 264] }, plateSize = [1024, 648]
let names
export function signSheet() {
  if (names) return names
  const mincho = '"Yu Mincho","Hiragino Mincho ProN",serif'
  return names = flat('#ffffff', { fog: false, transparent: true, alphaTest: .35, map: canvas(...plateSize, c => {
    const board = (i, fill, rim, r = 26) => { const [x, y, w, h] = plates[i]; c.fillStyle = rim; c.beginPath(); c.roundRect(x + 4, y + 8, w - 8, h - 16, r); c.fill(); c.fillStyle = fill; c.beginPath(); c.roundRect(x + 11, y + 15, w - 22, h - 30, Math.max(2, r - 6)); c.fill() }
    const two = (i, big, small, a, b, font) => {
      const [x, y, w, h] = plates[i]
      write(c, small, x + w / 2, y + h * .29, 23, b, { max: w * .84 })
      if (font) { c.font = '800 45px ' + font; c.textAlign = 'center'; c.fillStyle = a; c.fillText(big, x + w / 2, y + h * .62, w * .86) } else write(c, big, x + w / 2, y + h * .62, 45, a, { max: w * .86 })
    }
    board(0, '#7a1522', '#d9a34a'); two(0, '星の劇場', '1番　感動・ドラマ', '#ffe9a8', '#f3c65a', mincho)
    board(1, '#0b1220', '#3fb0f0', 6); two(1, 'オービット', '2番　SF・冒険', '#9fe4ff', '#4fc8ff')
    board(2, '#2f8f88', '#fff4e0', 56); two(2, 'ソファシアター', '3番　コメディ', '#fff4e0', '#ffe08a')
    board(3, '#6e4527', '#3c2414', 4); two(3, '名画座 ゆうなぎ', '4番　日本の作品', '#f6e6c4', '#e8c88a', mincho)
    board(4, '#1a1320', '#5a4a6c', 4); two(4, '黒猫館', '5番　ホラー', '#d9b8ff', '#b070ff', mincho)
    board('fear', '#2a0e14', '#a02a34', 6)
    const [fx, fy, fw, fh] = plates.fear
    write(c, '怖い映画の', fx + fw / 2, fy + fh * .37, 30, '#ffd9cc'); write(c, '部屋です', fx + fw / 2, fy + fh * .66, 30, '#ffd9cc')
    const [x, y, w, h] = plates.menu
    c.fillStyle = '#fff3d6'; c.fillRect(x, y, w, h)
    c.fillStyle = '#a01b28'; c.fillRect(x, y, w, h * .3)
    write(c, 'ポップコーン', w / 2, y + h * .16, 50, '#fff3d2')
    ;['塩ポップコーン', 'キャラメル', 'メロンソーダ', 'コーラ'].forEach((t, i) => { write(c, t, w * (.14 + i * .24), y + h * .84, 28, '#5a2018', { max: w * .22 }) })
    const tub = (a, tone) => { for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#fff' : '#c51620'; c.beginPath(); c.moveTo(a - 26 + j * 8.7, y + h * .72); c.lineTo(a - 17.4 + j * 8.7, y + h * .72); c.lineTo(a - 24 + j * 12 + 6 - 6, y + h * .5); c.lineTo(a - 36 + j * 12, y + h * .5); c.fill() } for (let j = 0; j < 15; j++) { c.fillStyle = j % 3 ? tone : '#fff6d8'; c.beginPath(); c.arc(a - 30 + j * 4.3, y + h * (.48 - .07 * sin(j / 14 * PI)) + j % 3 * 3, 8, 0, 7); c.fill() } }
    const cup = (a, tone) => { c.fillStyle = tone; c.beginPath(); c.moveTo(a - 24, y + h * .42); c.lineTo(a + 24, y + h * .42); c.lineTo(a + 17, y + h * .73); c.lineTo(a - 17, y + h * .73); c.fill(); c.strokeStyle = '#c51620'; c.lineWidth = 5; c.beginPath(); c.moveTo(a + 2, y + h * .5); c.lineTo(a + 10, y + h * .35); c.lineTo(a + 24, y + h * .335); c.stroke(); c.fillStyle = '#ffffffaa'; c.fillRect(a - 14, y + h * .47, 12, 12); c.fillRect(a + 1, y + h * .53, 11, 11) }
    tub(w * .14, '#ffe08a'); tub(w * .38, '#c9833a'); cup(w * .62, '#4bd07a'); cup(w * .86, '#5a2014')
  }) })
}
export const signQuads = list => sheetQuads(list, plates, plateSize)
// Places cut from that picture as one mesh: {x,y,z,w,h,dir,lean,part}.
export function sheetQuads(list, from = parts, full = size) {
  const at = [], uv = [], index = [], v = new T.Vector3(), m = new T.Matrix4()
  list.forEach(({ x, y, z, w, h, dir = 0, lean = 0, part }, i) => {
    const [a, b, pw, ph] = from[part]
    m.makeRotationFromEuler(new T.Euler(lean, dir, 0, 'YXZ')).setPosition(x, y, z)
    for (const [u, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      at.push(...v.set((u - .5) * w, (t - .5) * h, 0).applyMatrix4(m))
      uv.push((a + u * pw) / full[0], 1 - (b + (1 - t) * ph) / full[1])
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  return geo
}
// Behind the words on every screen: a night with clouds, deep space, coloured paper, an old film
// with its count, a house on a hill.
const grounds = [
  (c, w, h, on) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, on ? '#0c1233' : '#2a4684')
    g.addColorStop(1, on ? '#27204e' : '#9cc3e8')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 30; i++) star(c, (i * 173.3) % w, (i * 71.9 + i * i * 3.1) % (h * .62), 2 + i % 4 * 1.6, i % 4 ? '#ffffffa0' : '#fff3c0', i)
    moon(c, w * .84, h * .2, h * .09, '#fff0b0')
    if (on) return
    c.fillStyle = '#eef6ff'
    for (const [a, b, r] of [[.06, 1, .13], [.16, .97, .15], [.27, 1.02, .12], [.74, 1.02, .13], [.85, .96, .16], [.96, 1, .14]]) { c.beginPath(); c.arc(w * a, h * b, h * r, 0, 7); c.fill() }
  },
  (c, w, h, on, s) => {
    c.fillStyle = '#040818'
    c.fillRect(0, 0, w, h)
    const g = c.createRadialGradient(w * .8, h * 1.15, 0, w * .8, h * 1.15, w * .62)
    for (const [a, b] of [[0, '#4a9cff'], [.52, '#1c4fa8'], [.6, '#0c2560'], [.62, '#7cc4ff'], [.66, '#1c4fa866'], [1, '#00000000']]) g.addColorStop(a, b)
    for (let i = 0; i < 90; i++) { c.fillStyle = i % 5 ? '#ffffffb0' : '#9fd0ff'; c.beginPath(); c.arc((i * 211.7) % w, (i * 97.3 + i * i * 1.9) % h, .8 + i % 4 * .6, 0, 7); c.fill() }
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#5fb4ff55'
    c.lineWidth = 2
    c.beginPath(); c.ellipse(w * .2, h * .24, w * .09, h * .045, -.3 + s % 60 * .004, 0, 7); c.stroke()
    c.fillStyle = '#d9a06a'
    c.beginPath(); c.arc(w * .2, h * .24, h * .055, 0, 7); c.fill()
  },
  (c, w, h) => {
    c.fillStyle = '#d9672f'
    c.fillRect(0, 0, w, h)
    const shape = ['#b94c24', '#c2572a', '#cf5f38']
    for (let i = 0; i < 26; i++) { c.fillStyle = shape[i % 3]; c.beginPath(); const x = (i * 197.3) % w, y = (i * 113.9) % h, r = h * (.05 + i % 4 * .022); if (i % 2) c.arc(x, y, r, 0, 7); else for (let j = 0; j < 3; j++) c.lineTo(x + r * 1.3 * sin(i + j * 2.09), y + r * 1.3 * cos(i + j * 2.09)); c.fill() }
  },
  (c, w, h, on, s) => {
    const g = c.createRadialGradient(w / 2, h / 2, h * .1, w / 2, h / 2, w * .62)
    g.addColorStop(0, '#6a5a44')
    g.addColorStop(1, '#2a2119')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#d9c49a2e'
    c.lineWidth = 3
    for (const r of [.3, .42]) { c.beginPath(); c.arc(w / 2, h / 2, h * r, 0, 7); c.stroke() }
    c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke()
    c.fillStyle = '#e8d6ac14'
    c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w, -PI / 2, -PI / 2 + s % 12 / 12 * 2 * PI); c.fill()
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#ffffff18' : '#00000030'; c.fillRect((i * 331 + s * 173) % w, 0, 1.5, h) }
    c.fillStyle = '#120d09'
    c.fillRect(0, 0, w, h * .045); c.fillRect(0, h * .955, w, h * .045)
  },
  (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0e0a1c')
    g.addColorStop(1, '#4a2f63')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#f0dca0'
    c.beginPath(); c.arc(w * .83, h * .24, h * .12, 0, 7); c.fill()
    c.fillStyle = '#0a0712'
    c.fill(new Path2D(`M0 ${h}V${h * .9}Q${w * .2} ${h * .8} ${w * .5} ${h * .88}T${w} ${h * .82}V${h}Z`))
    for (const [x, y, a, b] of [[.07, .56, .08, .4], [.13, .66, .07, .3], [.03, .7, .05, .26]]) { c.fillRect(w * x, h * y, w * a, h * b); c.beginPath(); c.moveTo(w * (x - .008), h * y); c.lineTo(w * (x + a / 2), h * (y - .15)); c.lineTo(w * (x + a + .008), h * y); c.fill() }
    c.fillStyle = '#ffcf6a'
    for (const [x, y] of [[.1, .63], [.155, .74], [.045, .78]]) c.fillRect(w * x, h * y, w * .012, h * .05)
    for (const [x, y] of [[.9, .79], [.62, .84]]) for (const q of [-1, 1]) { c.beginPath(); c.ellipse(w * x + q * h * .02, h * y, h * .009, h * .013, 0, 0, 7); c.fill() }
  },
]
// The screen when the film itself is not shown on it: the next one, or what is running.
export function drawScreen(c, w, h, now, broken, house = 0) {
  const show = programme(now, broken, house)
  c.save()
  grounds[house](c, w, h, show.playing, Math.floor(now / 1000))
  c.restore()
  const f = show.playing ? show.film : show.next.film
  if (!f) return write(c, '本日の上映はありません', w / 2, h / 2, h * .09, cream)
  c.shadowColor = '#0a1030'
  c.shadowBlur = h * .03
  write(c, show.playing ? '上映中' : 'つぎの上映　' + clockText(show.next.from), w / 2, h * .2, h * .075, '#ffe27a')
  fitted(c, f.title, w / 2, h * .42, h * .14, w * .88, '#ffffff', 'center')
  if (f.original !== f.title) fitted(c, f.original, w / 2, h * .565, h * .055, w * .8, '#f0eee6', 'center')
  write(c, show.playing ? '「映画を見る」で、いまの場面から' : 'あと ' + spell(show.next.wait), w / 2, h * (show.playing ? .76 : .74), h * (show.playing ? .06 : .1), show.playing ? cream : '#fff6c8')
  c.shadowBlur = 0
}
