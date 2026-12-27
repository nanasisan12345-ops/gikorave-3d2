// The pages on the screen of a player beside the waveform: the lists of the memory stick, SEARCH, TRACK
// FILTER, INFO, SOURCE, SHORTCUT and UTILITY. A page is a Sheet: what is drawn, and which place of it does
// what when it is touched; src/dj-hands.js does it.
import { songs } from './dj-mix.js'
import { keyName, match } from './dj-keys.js'
import { art, back, fits, screenFace, screenSize, strip } from './dj-gear.js'
import { cats, genreName, ranges, spell } from './dj-library.js'
import { groups, setting, settings, shortcuts } from './dj-utility.js'

const { max, min, floor } = Math
const [W, H] = screenSize, dim = '#93a0ba', soft = '#cfd6e6', blue = '#1f6fe0', played = '#7dffa8'

export class Sheet {
  constructor() { this.draws = []; this.areas = [] }
  box(x, y, w, h, ink, r = 0) { this.draws.push(c => { c.fillStyle = ink; if (r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() } else c.fillRect(x, y, w, h) }) }
  text(text, x, y, size, ink = '#fff', align = 'left', most, weight = 700) { this.draws.push(c => { c.textAlign = align; c.fillStyle = ink; c.font = weight + ' ' + size + 'px ' + screenFace; c.fillText(text, x, y, most) }) }
  pic(f) { this.draws.push(f) }
  // act: [what, ...]; the last one that was put down lies on top.
  area(x, y, w, h, act) { this.areas.push({ x, y, w, h, act }) }
  key(x, y, w, h, text, act, { on, ink = '#232b3c', size = 13, color } = {}) { this.box(x, y, w, h, on ? blue : ink, 4); this.text(text, x + w / 2, y + h / 2 + 1, size, color ?? (on ? '#fff' : soft), 'center', w - 5); this.area(x, y, w, h, act) }
  paint(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.textBaseline = 'middle'; for (const f of this.draws) f(c) }
  // Under a finger; a little beside a key still counts.
  at(x, y) {
    let best = null, near = 6
    for (const a of this.areas) { const off = Math.hypot(max(0, a.x - x, x - a.x - a.w), max(0, a.y - y, y - a.y - a.h)); if (off < near || !off) { near = off || 1e-9; best = a } }
    return best
  }
}
const page = (lib, title, right) => {
  const s = new Sheet()
  s.box(0, 0, W, H, '#05070c'); s.box(0, 0, W, 32, back(lib.color))
  s.key(3, 3, 34, 26, '◀', ['back'], { size: 14 })
  s.text(title, 46, 17, 17, '#fff', 'left', 236)
  if (right) s.text(right, W - 10, 17, 13, dim, 'right')
  return s
}
const star = n => '★'.repeat(n) + '☆'.repeat(5 - n)
// What goes on in the player meanwhile, at the foot of every list. A touch leads back to the waveform.
function foot(s, v) {
  s.box(0, 284, W, 36, '#12161f'); s.area(0, 284, W, 36, ['home'])
  s.box(6, 289, 26, 26, v.song >= 0 ? blue : '#2b3242'); s.text(v.n + 1, 19, 303, 18, '#fff', 'center')
  if (v.song < 0) return s.text('Not Loaded', 42, 303, 14, '#59627a')
  const song = songs[v.song], wave = v.wave(v.song)
  s.text(song.label, 42, 296, 13, '#fff', 'left', 150); s.text((v.runs ? '▶ ' : '❙❙ ') + '-' + spell(max(0, song.long - v.pos)), 42, 311, 11, dim)
  if (wave) s.pic(c => { c.drawImage(strip(v.song, wave), 200, 290, 302, 24); c.fillStyle = '#000000a0'; c.fillRect(200, 290, v.pos / song.long * 302, 24); c.fillStyle = '#fff'; c.fillRect(199 + v.pos / song.long * 302, 288, 2, 28) })
}
const board = [[...'1234567890'], [...'QWERTYUIOP'], [...'ASDFGHJKL-'], [...'ZXCVBNM', '⌫', 'SPACE', 'OK']]
function typing(s, y, h) { board.forEach((row, j) => row.forEach((ch, i) => s.key(4 + i * 50.6, y + j * h, 48, h - 4, ch, ['type', ch], { size: ch.length > 1 ? 12 : 18 }))) }

export const seen = p => p.browse?.typing ? 4 : p.big ? 5 : 7
export const subs = { bpm: 'BPM', time: 'TIME', rating: 'RATING', genre: 'GENRE' }
const under = { bpm: s => s.tempo.toFixed(1), time: s => spell(s.long), genre: s => genreName(s).split(' ').at(-1) }
// The lists. p: the panel of the player; list: what lib.open gives for the place it is at.
export function browsePage(p, lib, v, list) {
  const b = p.browse, [kind, one] = b.path, { rows } = list, title = lib.out ? 'NO DEVICE' : kind === 'tag' ? 'TAG LIST' : kind === 'search' ? 'SEARCH' : one === undefined ? cats.find(c => c[0] === kind)[1] : kind === 'key' ? 'KEY　' + keyName(one) : kind === 'rating' ? 'RATING　' + star(one) : kind === 'bpm' ? 'BPM　' + one : String(one)
  const s = page(lib, title), n = seen(p), wide = b.typing, left = wide ? 4 : 90, y0 = wide ? 62 : 54, row = wide ? 25 : 228 / n, right = W - 4
  // At the head: PREVIEW, the size of the letters, INFO.
  if (!list.folder) { s.key(330, 4, 66, 24, 'PREVIEW', ['waves'], { on: p.waves, size: 12 }); s.key(400, 4, 32, 24, 'Aa', ['big'], { on: p.big }); s.key(436, 4, 28, 24, 'i', ['about'], { on: p.about, size: 15 }) }
  if (kind === 'playlist' && lib.mineIs(one)) s.key(278, 4, 48, 24, 'EDIT', ['edit'], { on: b.edit, size: 12 })
  s.text(rows.length ? b.sel + 1 + '/' + rows.length : '0', right - 2, 17, 11, dim, 'right')
  if (lib.filter.on) { s.box(210, 8, 58, 16, '#ff5a44', 3); s.text('FILTER', 239, 17, 11, '#fff', 'center') }
  if (wide) {
    s.box(4, 34, W - 8, 24, '#1b2231', 3); s.text(one ? one + '▏' : '曲の名前か、ジャンル', 12, 47, 15, one ? '#fff' : '#6d7892')
    typing(s, 168, 38)
  } else {
    // On the left the categories; beside the playlists the four Playlist Banks.
    if (kind === 'playlist') {
      s.key(3, 36, 82, 32, 'PLAYLIST', ['cat', 'playlist'], { on: one === undefined, size: 12 })
      lib.bank.forEach((name, k) => { s.key(3, 72 + k * 40, 82, 36, '', name ? b.unbank ? ['unbank', k] : ['open', ['playlist', name]] : ['bank', k], { on: name && name === one, ink: name ? '#33405c' : '#151a26' }); s.text((b.unbank && name ? '× ' : '') + 'BANK ' + (k + 1), 44, 82 + k * 40, 10, name ? '#fff' : '#59627a', 'center'); s.text(name ?? '−', 44, 97 + k * 40, 11, name ? '#fff' : '#59627a', 'center', 76) })
      s.key(3, 234, 82, 28, '× 外す', ['unbanking'], { on: b.unbank, size: 12 })
    } else cats.forEach(([k, name], i) => s.key(3, 36 + i * 35, 82, 32, name, ['cat', k], { on: k === kind, size: 12 }))
    // The heads of the columns sort; the last column can be another one.
    if (!list.folder) {
      const mark = by => b.by === by ? b.down ? ' ▼' : ' ▲' : '', head = (x, w, text, act) => { s.box(x, 34, w, 18, '#12161f'); s.text(text, x + w / 2, 44, 11, dim, 'center', w - 4); s.area(x, 34, w, 18, act) }
      head(left, 298, 'TRACK' + mark('name'), ['sort', 'name']); head(390, 48, 'KEY' + mark('key'), ['sort', 'key']); head(440, 46, subs[p.sub] + mark(p.sub), ['sort', p.sub]); head(488, 20, '⇄', ['sub'])
    }
  }
  if (!rows.length) s.text(lib.out ? 'USB 1 を押すと、また入ります' : kind === 'tag' ? 'TAG TRACK で、曲に印をつけます' : kind === 'history' ? '1分ほど流した曲が、ここに残ります' : kind === 'search' && !one ? '' : '曲がありません', (left + right) / 2, y0 + 60, 15, '#6d7892', 'center')
  rows.slice(b.top, b.top + n).forEach((r, k) => {
    const y = y0 + k * row, at = b.top + k, me = at === b.sel, mid = y + row / 2, size = p.big ? 20 : wide ? 15 : 16
    s.box(left, y, right - left, row - 1, me ? blue : k % 2 ? '#0c1019' : '#080b12')
    s.area(left, y, right - left, row - 1, ['row', at])
    if (list.folder) { s.text(r.name, left + 14, mid + 1, size, '#fff', 'left', 300); s.text(r.count, right - 30, mid + 1, size - 2, me ? '#fff' : dim, 'right'); s.text('▶', right - 10, mid + 1, 11, dim, 'right'); return }
    const { i, song } = r, good = v.main && match(song.key, v.main.key), pic = min(row - 6, 30), wave = p.waves && !wide ? v.wave(i) : null, x = left + pic + (p.waves && !wide ? 106 : 12)
    s.pic(c => art(c, i, left + 3, y + (row - 1 - pic) / 2, pic))
    if (p.waves && !wide) {
      const u = left + pic + 8
      s.box(u, y + 4, 92, row - 9, '#000')
      if (wave) s.pic(c => { c.drawImage(strip(i, wave), u, y + 5, 92, row - 11); if (v.hear?.song === i) { c.fillStyle = '#ffd62e'; c.fillRect(u + v.hear.ms / song.long * 92 - 1, y + 4, 2, row - 9) } })
      s.area(u, y, 92, row - 1, ['hear', i, u, 92])
    }
    const tagged = lib.tags.includes(i)
    if (tagged) s.text('✓', x, mid + 1, size - 2, '#ffd62e')
    s.text((v.on.includes(i) ? '▶ ' : '') + song.label, x + (tagged ? 16 : 0), mid + 1, size, lib.was(i) ? played : '#fff', 'left', 384 - x - (tagged ? 16 : 0), 600)
    if (b.edit) { s.key(392, y + 3, 34, row - 7, '▲', ['shift', at, -1]); s.key(430, y + 3, 34, row - 7, '▼', ['shift', at, 1]); s.key(468, y + 3, 38, row - 7, '×', ['cut', at], { size: 17, ink: '#5a1f1f' }); return }
    if (good) s.box(392, y + 4, 44, row - 9, me ? '#0b5c2c' : '#0d3a20', 4)
    s.text(keyName(song.key), 414, mid + 1, size - 1, good ? fits : me ? '#fff' : '#b8c2d8', 'center')
    s.text(p.sub === 'rating' ? (lib.stars[i] ? '★' + lib.stars[i] : '−') : under[p.sub](song), right - 6, mid + 1, p.sub === 'genre' ? 12 : size - 1, me ? '#fff' : '#b8c2d8', 'right', 62)
  })
  if (rows.length > n) { const h = wide ? 100 : 228; s.box(right - 1, y0 + h * b.top / rows.length, 3, h * n / rows.length, '#5a6780') }
  // A great letter while Alphabet Jump or Page Jump is on.
  if (b.jump && rows[b.sel]) { s.box(230, 120, 96, 70, '#0a0e17e8', 8); s.text(b.letters ? (rows[b.sel].name ?? rows[b.sel].song.label)[0] : 'P' + (floor(b.sel / n) + 1), 278, 157, 44, '#ffd62e', 'center') }
  if (p.about && !list.folder && !wide && rows[b.sel]) about(s, lib, rows[b.sel].i, v)
  if (b.menu) { s.areas = []; s.area(0, 0, W, H, ['menu']); const h = b.menu.length * 40 + 40, y = 160 - h / 2; s.box(120, y, 272, h, '#0a0e17f6', 8); s.text('MENU', 256, y + 18, 14, dim, 'center'); b.menu.forEach(([text, what], k) => s.key(132, y + 34 + k * 40, 248, 36, text, ['do', what], { size: 15 })) }
  if (!wide) foot(s, v)
  return s
}
// The INFO window beside a list.
function about(s, lib, i, v) {
  const song = songs[i]
  s.box(330, 34, 178, 248, '#0a0e17f6', 6); s.area(330, 34, 178, 248, ['none'])
  s.pic(c => art(c, i, 342, 44, 62)); s.text(song.label, 342, 122, 15, '#fff', 'left', 158)
  ;[['GENRE', genreName(song)], ['BPM', song.tempo.toFixed(1)], ['KEY', keyName(song.key), v.main && match(song.key, v.main.key)], ['TIME', spell(song.long)], ['RATING', star(lib.stars[i])]].forEach(([a, b, good], k) => { s.text(a, 342, 150 + k * 25, 11, dim); s.text(b, 500, 150 + k * 25, 14, good ? fits : '#fff', 'right', 110) })
}

/* ------- INFO of what lies on a player; a line of it leads to the songs that are like it */
export function infoPage(p, lib, v) {
  const s = page(lib, 'INFO'), k = p.who ?? v.n, i = v.on[k], song = songs[i]
  ;[0, 1, 2, 3].forEach(j => s.key(6, 40 + j * 60, 84, 52, 'PLAYER ' + (j + 1), ['who', j], { on: j === k, size: 13 }))
  if (!song) { s.text('Not Loaded', 300, 150, 20, '#59627a', 'center'); foot(s, v); return s }
  s.pic(c => art(c, i, 104, 42, 84)); s.text(song.label, 202, 58, 20, '#fff', 'left', 296); s.text(lib.tags.includes(i) ? '✓ TAG LIST' : '', 202, 84, 13, '#ffd62e'); s.text('EDIT RATING', 202, 112, 11, dim)
  for (let n = 1; n < 6; n++) { s.text('★', 304 + n * 34, 111, 26, n <= lib.stars[i] ? '#ffd62e' : '#2b3242', 'center'); s.area(287 + n * 34, 94, 34, 34, ['star', i, n]) }
  ;[['GENRE', genreName(song), ['genre', genreName(song)]], ['BPM', song.tempo.toFixed(1), ['bpm', Math.round(song.tempo)]], ['KEY', keyName(song.key), ['key', song.key]], ['TIME', spell(song.long)], ['HISTORY', lib.was(i) ? 'PLAYED' : '−']].forEach(([a, b, to], j) => { const y = 136 + j * 29; s.box(104, y, 400, 26, '#12161f', 3); s.text(a, 114, y + 14, 12, dim); s.text(b + (to ? '　▶' : ''), 494, y + 14, 15, '#fff', 'right'); if (to) s.area(104, y, 400, 26, ['open', to]) })
  foot(s, v)
  return s
}
/* ------- SEARCH types into a list; the name of the HISTORY is typed as well */
export function namePage(p, lib) {
  const s = page(lib, 'History Name')
  s.box(20, 70, W - 40, 44, '#1b2231', 4); s.text(p.text + '▏', 34, 93, 22); s.text(p.text.length + ' / 32', W - 28, 130, 12, dim, 'right')
  typing(s, 160, 40)
  return s
}
/* ------- TRACK FILTER: conditions with a mark each */
export function filterPage(p, lib, v) {
  const f = lib.filter, s = page(lib, 'TRACK FILTER', f.on ? 'ON' : 'OFF'), line = (k, what, name, value, turn, more) => {
    const y = 42 + k * 46
    s.key(8, y, 40, 38, f[what] ? '✓' : '', ['cond', what], { on: f[what], size: 20 }); s.text(name, 60, y + 20, 15, f[what] ? '#fff' : dim)
    s.key(160, y, 44, 38, '◀', ['turn', turn, -1]); s.box(208, y, 132, 38, '#12161f', 4); s.text(value, 274, y + 20, 17, '#fff', 'center', 126); s.key(344, y, 44, 38, '▶', ['turn', turn, 1])
    if (more) s.key(396, y, 108, 38, more, ['turn', 'range', 1], { size: 15 })
  }
  line(0, 'bpm', 'BPM', f.tempo.toFixed(1), 'tempo', '±' + ranges[f.range] + '%'); line(1, 'key', 'KEY', keyName(f.tone), 'tone'); line(2, 'star', 'RATING', star(f.stars), 'stars'); line(3, 'genre', 'GENRE', lib.genreAt(f.kind), 'kind')
  s.key(8, 236, 200, 38, 'MASTER PLAYER', ['master'], { size: 14, color: v.main ? '#ff9a2e' : '#59627a' }); s.key(216, 236, 140, 38, 'TRACK FILTER ' + (f.on ? 'ON' : 'OFF'), ['filter'], { on: f.on, size: 13 }); s.key(364, 236, 140, 38, '一覧を見る', ['open', ['track']], { size: 14 })
  foot(s, v)
  return s
}
/* ------- SOURCE: what is plugged in */
export function sourcePage(p, lib, v) {
  const s = page(lib, 'SOURCE'), tile = (y, name, words, act, live, on) => { s.box(8, y, 330, 52, on ? blue : live ? '#1b2231' : '#0c1019', 6); s.box(18, y + 10, 32, 32, live ? '#e8ebf2' : '#2b3242', 5); s.text(name.startsWith('USB') ? 'USB' : name === 'NETWORK' ? 'NET' : 'LINK', 34, y + 27, 12, live ? '#0b0c10' : '#59627a', 'center'); s.text(name, 62, y + 18, 16, live ? '#fff' : '#59627a', 'left', 268); s.text(words, 62, y + 37, 12, live ? soft : '#59627a', 'left', 268); if (act) s.area(8, y, 330, 52, act) }
  tile(42, 'USB 1　GIKO TOWN', lib.out ? '外してあります。さわると入ります' : songs.length + '曲　プレイリスト ' + lib.lists.length, lib.out ? ['plug'] : ['open', ['track']], !lib.out, !lib.out)
  tile(100, 'USB 2', '何も入っていません', null); tile(158, 'PLAYER LINK', 'プレーヤー4台とミキサーがつながっています', ['info'], true); tile(216, 'NETWORK', 'つながっていません', null)
  s.text('Device Settings', 350, 50, 12, dim)
  s.key(350, 62, 154, 34, 'Background Color', ['color'], { size: 13 }); s.box(354, 90, 146, 4, back(lib.color))
  s.key(350, 104, 154, 34, setting.divisions.values[p.divisions], ['next', 'divisions'], { size: 13 }); s.key(350, 146, 154, 34, setting.image.values[p.image], ['next', 'image'], { size: 13 })
  s.key(350, 196, 154, 34, 'MY SETTINGS LOAD', ['load'], { size: 13, color: lib.mine ? '#fff' : '#59627a' })
  foot(s, v)
  return s
}
/* ------- MENU on the waveform: what lay on this player before */
export function recentPage(p, lib, v) {
  const s = page(lib, 'LOAD PREVIOUS TRACK'), list = p.recent
  if (!list.length) s.text('前の曲はまだありません', W / 2, 140, 16, '#6d7892', 'center')
  list.forEach((i, k) => { const y = 38 + k * 40, on = k === p.sel; s.box(8, y, W - 16, 37, on ? blue : '#0c1019', 3); s.pic(c => art(c, i, 14, y + 4, 29)); s.text(songs[i].label, 54, y + 19, 17, '#fff', 'left', 300); s.text(songs[i].tempo.toFixed(1), W - 18, y + 19, 15, soft, 'right'); s.area(8, y, W - 16, 37, ['again', i]) })
  foot(s, v)
  return s
}
/* ------- settings */
export function shortPage(p, lib, v) {
  const s = page(lib, 'SHORTCUT', 'PLAYER ' + (v.n + 1))
  shortcuts.forEach((k, i) => { const { name, values } = setting[k], x = 6 + i % 3 * 168, y = 36 + floor(i / 3) * 46; s.box(x, y, 164, 43, '#1b2231', 4); s.text(name, x + 82, y + 12, 11, dim, 'center', 158); s.text(values[p[k]], x + 82, y + 30, 15, '#fff', 'center', 156); s.area(x, y, 164, 43, ['next', k]) })
  s.text('USB 1　GIKO TOWN', 10, 292, 13, dim); s.text('My Settings', 262, 292, 13, dim)
  s.key(342, 274, 78, 36, 'LOAD', ['load'], { size: 14, color: lib.mine ? '#fff' : '#59627a' }); s.key(426, 274, 78, 36, 'SAVE', ['save'], { size: 14 })
  return s
}
export function utilityPage(p, lib, v) {
  const s = page(lib, 'UTILITY', 'PLAYER ' + (v.n + 1)), list = settings.filter(t => t.cat === p.group), item = list.find(t => t.key === p.item)
  groups.forEach((g, k) => s.key(4, 36 + k * 40, 100, 36, g, ['group', k], { on: k === p.group, size: 11 }))
  const word = t => t.key === 'att' ? t.values[v.att] : t.key === 'name' ? lib.name : t.first === undefined ? '' : t.values[p[t.key]]
  if (p.group === 3) { s.box(108, 36, 232, 26, '#0c1019', 3); s.text('Player No.', 116, 50, 13, soft); s.text(v.n + 1, 332, 50, 13, '#fff', 'right') }
  list.forEach((t, k) => { const y = 36 + (k + (p.group === 3)) * 28; s.box(108, y, 232, 26, t === item ? blue : '#12161f', 3); s.text(t.name, 116, y + 14, 13, '#fff', 'left', 138); s.text(word(t), 332, y + 14, 12, t === item ? '#fff' : '#9fd0ff', 'right', 82); s.area(108, y, 232, 27, ['item', t.key]) })
  if (item) item.values.forEach((word2, k) => { const on = item.key === 'att' ? v.att === k : p[item.key] === k; s.key(346, 36 + k * 28, 160, 26, word2, ['set', item.key, k], { on, size: 13 }) })
  else s.text('項目をさわって選びます', 426, 60, 12, '#6d7892', 'center')
  return s
}
export function saverPage(p, lib, v) { const s = new Sheet(); s.box(0, 0, W, H, '#000'); s.text('PLAYER ' + (v.n + 1), W / 2, H / 2, 26, '#1b2231', 'center'); return s }
export const pages = { info: infoPage, name: namePage, filter: filterPage, source: sourcePage, recent: recentPage, short: shortPage, utility: utilityPage, saver: saverPage }
