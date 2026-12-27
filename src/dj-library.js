// What lies on the memory stick of the DJ: the songs of the town in their lists, and what is kept about them
// on this device: stars, tags, playlists, the history, beatgrids, and the settings of players and mixer.
import { songs } from './dj-mix.js'
import { keyName, match } from './dj-keys.js'

const { round, min, max, abs } = Math
export const cats = [['track', 'TRACK'], ['genre', 'GENRE'], ['key', 'KEY'], ['bpm', 'BPM'], ['rating', 'RATING'], ['playlist', 'PLAYLIST'], ['history', 'HISTORY']]
export const genreName = song => ({ 'disco-house': 'DISCO HOUSE', trance: 'TRANCE' }[song.genre] ?? song.genre.toUpperCase())
export const spell = ms => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0')
const all = songs.map((_, i) => i), genres = [...new Set(songs.map(genreName))], keys = [...new Set(songs.map(s => s.key))].sort((a, b) => keyName(a) < keyName(b) ? -1 : 1), store = 'gikorave.dj.library'
// The lists that are on the stick from the beginning.
const given = [...genres.map(g => [g, all.filter(i => genreName(songs[i]) === g)]), ['WARM UP', all.filter(i => songs[i].tempo < 128)], ['PEAK TIME', all.filter(i => songs[i].tempo > 138)]].map(([name, list]) => ({ name, songs: list, given: true }))
export const ranges = [0, 3, 6, 10]
const number = (name, others) => { for (let n = 1; ; n++) { const full = name + ' ' + String(n).padStart(3, '0'); if (!others.some(l => l.name === full)) return full } }

export class Library {
  constructor(keep = globalThis.localStorage) {
    this.keep = keep
    let had = {}
    try { had = JSON.parse(keep.getItem(store)) ?? {} } catch {}
    const at = id => songs.findIndex(s => s.id === id), list = v => (Array.isArray(v) ? v : []).map(at).filter(i => i >= 0), lists = v => (Array.isArray(v) ? v : []).filter(l => l && typeof l.name === 'string').slice(-40).map(l => ({ name: l.name.slice(0, 40), songs: list(l.songs) }))
    this.stars = songs.map(s => { const n = had.stars?.[s.id]; return Number.isInteger(n) && n > 0 && n < 6 ? n : 0 })
    this.tags = list(had.tags)
    this.own = lists(had.lists)
    this.history = lists(had.history)
    this.bank = [0, 1, 2, 3].map(k => typeof had.bank?.[k] === 'string' ? had.bank[k] : null)
    this.name = typeof had.name === 'string' && had.name ? had.name.slice(0, 32) : 'HISTORY'
    this.color = Number.isInteger(had.color) ? had.color & 7 : 0
    this.grids = {}
    for (const { id } of songs) { const g = had.grids?.[id]; if (Array.isArray(g) && abs(g[0]) <= 2 && [.5, 1, 2].includes(g[1])) this.grids[id] = g }
    const plain = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null
    this.mine = plain(had.mine); this.mixer = plain(had.mixer); this.owner = plain(had.owner); this.fx = plain(had.fx) ?? {}
    this.filter = { on: 0, bpm: 0, tempo: 126, range: 1, key: 0, tone: 0, star: 0, stars: 3, genre: 0, kind: 0 }
    for (const k of Object.keys(this.filter)) if (Number.isFinite(had.filter?.[k])) this.filter[k] = had.filter[k]
    this.filter.on = 0
    // Pulled out (USB STOP) it shows nothing until it is put in again.
    this.out = false
  }
  save() {
    const ids = l => l.map(i => songs[i].id), lists = v => v.map(l => ({ name: l.name, songs: ids(l.songs) })), { bank, name, color, grids, mine, mixer, owner, fx, filter } = this
    try { this.keep.setItem(store, JSON.stringify({ stars: Object.fromEntries(songs.map((s, i) => [s.id, this.stars[i]]).filter(v => v[1])), tags: ids(this.tags), lists: lists(this.own), history: lists(this.history), bank, name, color, grids, mine, mixer, owner, fx, filter })) } catch {}
  }

  /* ------- lists */
  get lists() { return [...given, ...this.own] }
  // What is found under a path: folders [{name, path, count}] or songs [{i, song}].
  open(path, { by = null, down = false } = {}) {
    const [kind, one] = path, folders = l => ({ folder: true, rows: this.out ? [] : l.map(([name, v, count]) => ({ name, path: [kind, v], count })) })
    const many = f => all.filter(f), group = (values, name, f) => folders(values.map(v => [name(v), v, many(i => f(i, v)).length]))
    let list = all
    if (kind === 'genre') { if (one === undefined) return group(genres, v => v, (i, v) => genreName(songs[i]) === v); list = many(i => genreName(songs[i]) === one) }
    if (kind === 'key') { if (one === undefined) return group(keys, keyName, (i, v) => songs[i].key === v); list = many(i => songs[i].key === one) }
    if (kind === 'bpm') { if (one === undefined) return group([...new Set(songs.map(s => round(s.tempo)))].sort((a, b) => a - b), String, (i, v) => round(songs[i].tempo) === v); list = many(i => round(songs[i].tempo) === one) }
    if (kind === 'rating') { if (one === undefined) return group([5, 4, 3, 2, 1, 0], v => '★'.repeat(v) + '☆'.repeat(5 - v), (i, v) => this.stars[i] === v); list = many(i => this.stars[i] === one) }
    if (kind === 'playlist') { if (one === undefined) return folders(this.lists.map(l => [l.name, l.name, l.songs.length])); list = this.lists.find(l => l.name === one)?.songs ?? [] }
    if (kind === 'history') { if (one === undefined) return folders(this.history.map(l => [l.name, l.name, l.songs.length]).reverse()); list = this.history.find(l => l.name === one)?.songs ?? [] }
    if (kind === 'tag') list = this.tags
    if (kind === 'search') { const words = String(one ?? '').toUpperCase().split(' ').filter(Boolean); list = words.length ? many(i => { const text = (songs[i].label + ' ' + genreName(songs[i])).toUpperCase(); return words.every(w => text.includes(w)) }) : [] }
    if (this.filter.on) list = list.filter(i => this.fits(i))
    if (this.out) list = []
    if (by) { const v = this.value(by); list = [...list].sort((a, b) => { const x = v(a), y = v(b); return (x < y ? -1 : x > y ? 1 : 0) * (down ? -1 : 1) }) }
    return { folder: false, rows: list.map(i => ({ i, song: songs[i] })) }
  }
  value(by) { return { name: i => songs[i].label.toUpperCase(), key: i => keyName(songs[i].key), bpm: i => songs[i].tempo, time: i => songs[i].long, genre: i => genreName(songs[i]), rating: i => this.stars[i] }[by] }
  // The TRACK FILTER: every condition that has its mark.
  fits(i) {
    const f = this.filter, s = songs[i]
    return (!f.bpm || abs(s.tempo / f.tempo - 1) * 100 <= max(.4, ranges[f.range])) && (!f.key || match(s.key, f.tone)) && (!f.star || this.stars[i] >= f.stars) && (!f.genre || genreName(s) === genres[f.kind])
  }
  genreAt(k) { return genres[k] }
  turn(what, by) {
    const f = this.filter, wrap = (v, n) => ((v + by) % n + n) % n
    if (what === 'tempo') f.tempo = max(100, min(200, round((f.tempo + by) * 10) / 10))
    if (what === 'range') f.range = wrap(f.range, ranges.length)
    if (what === 'tone') f.tone = wrap(f.tone, 24)
    if (what === 'stars') f.stars = max(1, min(5, f.stars + by))
    if (what === 'kind') f.kind = wrap(f.kind, genres.length)
    this.save()
  }

  /* ------- tags and lists of one's own */
  // Says whether the song is on the TAG LIST now; null: it is full.
  tag(i) { const on = !this.tags.includes(i); if (on && this.tags.length >= 100) return null; this.tags = on ? [...this.tags, i] : this.tags.filter(k => k !== i); this.save(); return on }
  clearTags() { this.tags = []; this.save() }
  toList() { if (!this.tags.length) return null; const name = number('TAG LIST', this.own); this.own.push({ name, songs: [...this.tags] }); this.save(); return name }
  mineIs(name) { return this.own.find(l => l.name === name) }
  dropList(name) { this.own = name === undefined ? [] : this.own.filter(l => l.name !== name); this.bank = this.bank.map(b => this.lists.some(l => l.name === b) ? b : null); this.save() }
  // In a list of one's own a song goes up or down, or out of it.
  move(name, k, by) { const l = this.mineIs(name)?.songs, to = k + by; if (!l || to < 0 || to >= l.length) return k; [l[k], l[to]] = [l[to], l[k]]; this.save(); return to }
  cut(name, k) { this.mineIs(name)?.songs.splice(k, 1); this.save() }
  put(k, name) { this.bank[k] = name; this.save() }
  star(i, n) { this.stars[i] = this.stars[i] === n ? 0 : n; this.save() }

  /* ------- what was played */
  // A new list for everybody who steps up; an empty one is used again.
  begin() { if (this.history.at(-1)?.songs.length === 0 && this.history.at(-1).name.startsWith(this.name + ' ')) return; this.history = this.history.filter(l => l.songs.length).slice(-30); this.history.push({ name: number(this.name, this.history), songs: [] }) }
  played(i) { if (!this.history.length) this.begin(); const l = this.history.at(-1).songs; if (l.at(-1) === i) return; l.push(i); this.save() }
  unplayed(i) { const l = this.history.at(-1); if (l) { l.songs = l.songs.filter(k => k !== i); this.save() } }
  was(i) { return !!this.history.at(-1)?.songs.includes(i) }
  dropHistory(name) { const now = this.history.at(-1); this.history = name === undefined ? [] : this.history.filter(l => l.name !== name); if (!this.history.includes(now)) this.begin(); this.save() }
}

// Alphabet Jump and Page Jump: to the next first letter, or to the next page.
export function leap(rows, sel, way, page, letters) {
  if (!letters) return max(0, min(rows.length - 1, (Math.floor(sel / page) + way) * page))
  const of = r => (r.name ?? r.song.label)[0].toUpperCase(), here = of(rows[sel])
  let k = sel
  while (k + way >= 0 && k + way < rows.length && of(rows[k]) === here) k += way
  if (of(rows[k]) === here) return sel
  // Backwards to the first one with that letter.
  while (way < 0 && k > 0 && of(rows[k - 1]) === of(rows[k])) k--
  return k
}
