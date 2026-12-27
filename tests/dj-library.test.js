// The memory stick of the DJ, the pages on the screens, the settings, and what they do to the mix.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Library, cats, genreName, leap } from '../src/dj-library.js'
import { Menu, factory, kept, mixerMenu, setting, settings, shortcuts, sound } from '../src/dj-utility.js'
import { ATT, LIMITER, MASTERATT, MONO, Timeline, apply, at, attGain, barOf, beatOf, ceiling, deckEvent, flip, fresh, gridOf, knob, letGo, load, lockedBeat, moveGrid, place, songs, start, sync, valid, whole } from '../src/dj-mix.js'
import { keyName, match } from '../src/dj-keys.js'
import { snap } from '../src/dj-moves.js'
import { Decks } from '../src/dj-deck.js'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { Sheet, browsePage, pages, seen } = await import('../src/dj-pages.js')
const grids = songs.map(s => gridOf(JSON.parse(readFileSync(new URL('../assets/dj/' + s.id + '.json', import.meta.url), 'utf8')).b)), t0 = 1.8e12
const close = (a, b, d, text) => assert(Math.abs(a - b) <= d, (text ?? '') + ' ' + a + ' ' + b)
const drawer = (had = {}) => ({ had, getItem: k => had[k] ?? null, setItem(k, v) { had[k] = v } })
const go = (s, list) => { for (const e of list) { assert(valid(e, e[1]), JSON.stringify(e)); apply(s, e) } }

test('every song is in every kind of list exactly once', () => {
  const lib = new Library(drawer())
  assert.equal(lib.open(['track']).rows.length, songs.length)
  for (const kind of ['genre', 'key', 'bpm', 'rating']) {
    const { folder, rows } = lib.open([kind]), all = rows.flatMap(r => { const l = lib.open(r.path).rows; assert.equal(l.length, r.count, kind + ' ' + r.name); return l.map(x => x.i) })
    assert(folder); assert.deepEqual(all.sort((a, b) => a - b), songs.map((_, i) => i), kind)
  }
  for (const [kind] of cats) assert(Array.isArray(lib.open([kind]).rows), kind)
})
test('sorting, searching with several words, the filter', () => {
  const lib = new Library(drawer()), of = (path, by) => lib.open(path, by).rows.map(r => r.i)
  const up = of(['track'], { by: 'bpm' }).map(i => songs[i].tempo), down = of(['track'], { by: 'bpm', down: true }).map(i => songs[i].tempo)
  assert.deepEqual(up, [...up].sort((a, b) => a - b)); assert.deepEqual(down, [...up].reverse())
  assert.deepEqual(of(['search', '']), [])
  const word = songs[3].label.split(' ')[0].toLowerCase()
  assert(of(['search', word]).includes(3)); assert(of(['search', word + ' ' + genreName(songs[3])]).includes(3)); assert.deepEqual(of(['search', word + ' xyzzy']), [])
  Object.assign(lib.filter, { on: 1, bpm: 1, tempo: 126, range: 1, key: 1, tone: songs[0].key })
  for (const i of of(['track'])) { assert(Math.abs(songs[i].tempo / 126 - 1) <= .03 + 1e-9); assert(match(songs[i].key, songs[0].key)) }
  lib.filter.bpm = lib.filter.key = 0; lib.filter.star = 1; assert.deepEqual(of(['track']), [])
  lib.star(5, 4); assert.deepEqual(of(['track']), [5])
})
test('tags, playlists, banks, stars, history and grids are there again the next time', () => {
  const box = drawer(), a = new Library(box)
  a.tag(4); a.tag(9); a.tag(1); assert.equal(a.tag(9), false)
  const name = a.toList(); assert.equal(name, 'TAG LIST 001'); assert.equal(a.toList(), 'TAG LIST 002')
  a.move(name, 0, 1); a.put(2, name); a.star(7, 5); a.grids[songs[2].id] = [.25, 2]; a.begin(); a.played(3); a.played(3); a.played(8)
  a.mine = { qsize: 1 }; a.save()
  const b = new Library(box)
  assert.deepEqual(b.tags, [4, 1]); assert.deepEqual(b.open(['playlist', name]).rows.map(r => r.i), [1, 4]); assert.equal(b.bank[2], name); assert.equal(b.stars[7], 5)
  assert.deepEqual(b.grids[songs[2].id], [.25, 2]); assert.deepEqual(b.open(['history', 'HISTORY 001']).rows.map(r => r.i), [3, 8]); assert.deepEqual(b.mine, { qsize: 1 })
  // A list that goes leaves its bank; the lists of the town stay.
  b.dropList(name); assert.equal(b.bank[2], null); b.dropList(); assert(b.lists.length > 1 && b.lists.every(l => l.given))
  b.begin(); assert(!b.was(3)); b.unplayed(3); b.dropHistory(); assert.equal(b.history.length, 1)
  b.out = true; assert.equal(b.open(['track']).rows.length, 0); assert.equal(b.open(['genre']).rows.length, 0)
})
test('nonsense on the device does no harm', () => {
  for (const v of ['', 'x', '[]', 'null', '7', '{"tags":7,"lists":[{}],"history":{},"stars":[1],"bank":"a","filter":3,"grids":{"' + songs[0].id + '":[9,1]},"mine":[1],"name":5}']) {
    const lib = new Library(drawer({ 'gikorave.dj.library': v }))
    assert.equal(lib.open(['track']).rows.length, songs.length, v); assert.deepEqual(lib.tags, []); assert.deepEqual(lib.grids, {}); assert.equal(lib.mine, null)
  }
  assert.deepEqual(new Library({ getItem() { throw Error() } }).tags, [])
  assert.deepEqual(sound({ qsize: 9, lcd: -1, saver: 0, time: 1, nope: 3, gate: '1' }), { saver: 0, time: 1 }); assert.deepEqual(sound(null), {})
})
test('Alphabet Jump and Page Jump', () => {
  const rows = ['Aa', 'Ab', 'Ba', 'Ca', 'Cb', 'Cc'].map(name => ({ name }))
  assert.equal(leap(rows, 0, 1, 3, true), 2); assert.equal(leap(rows, 2, 1, 3, true), 3); assert.equal(leap(rows, 5, 1, 3, true), 5)
  assert.equal(leap(rows, 5, -1, 3, true), 2); assert.equal(leap(rows, 2, -1, 3, true), 0)
  assert.equal(leap(rows, 1, 1, 3, false), 3); assert.equal(leap(rows, 4, 1, 3, false), 5); assert.equal(leap(rows, 4, -1, 3, false), 0)
})

/* ------- the pages: whatever is on them can be reached and stays inside the screen */
const view = (lib, more) => ({ n: 0, song: 2, runs: true, pos: 9000, wave: () => null, on: [2, -1, 5, -1], main: { key: 3, tempo: 128 }, hear: null, att: 0, ...more })
const panel = more => ({ ...factory(), browse: null, waves: false, big: false, about: false, sub: 'bpm', who: null, text: '', recent: [1, 2], sel: 0, group: 0, item: null, ...more })
const place2 = path => ({ path, sel: 0, top: 0, by: null, down: false, typing: false, edit: false, unbank: false, menu: null, jump: false, letters: false })
test('every place that can be touched lies on the screen and answers for itself', () => {
  const lib = new Library(drawer()), all = []
  lib.tag(1); lib.tag(2); lib.toList(); lib.begin(); lib.played(3)
  for (const path of [['track'], ['genre'], ['key', songs[0].key], ['rating'], ['playlist'], ['playlist', 'TAG LIST 001'], ['history'], ['tag'], ['search', 'disco']]) for (const more of [{}, { waves: true, about: true }, { big: true }]) for (const b2 of [{}, { edit: true, jump: true }, { menu: [['A', 'a'], ['B', 'b']] }, { typing: path[0] === 'search', unbank: true }]) {
    const p = panel({ ...more, browse: { ...place2(path), ...b2 } })
    all.push(browsePage(p, lib, view(lib), lib.open(path, p.browse)))
  }
  for (const k of Object.keys(pages)) for (const more of [{}, { item: 'qsize' }, { group: 4, item: 'att' }]) all.push(pages[k](panel(more), lib, view(lib)))
  let n = 0
  for (const s of all) {
    assert(s instanceof Sheet)
    for (const a of s.areas) { n++; assert(a.x >= 0 && a.y >= 0 && a.x + a.w <= 513 && a.y + a.h <= 321, JSON.stringify(a)); assert(a.w >= 17 && a.h >= 17, JSON.stringify(a)); assert(typeof a.act[0] === 'string') }
    // The middle of the one that was put down last is always its own.
    const top = s.areas.at(-1); if (top) assert.equal(s.at(top.x + top.w / 2, top.y + top.h / 2), top)
  }
  assert(n > 1500, n)
  assert.equal(seen(panel()), 7)
})
test('the settings: as they are at first, in SHORTCUT, and with values for each', () => {
  const f = factory()
  for (const k of kept) assert(setting[k].values[f[k]] !== undefined, k)
  for (const k of shortcuts) assert(kept.includes(k), k)
  assert.equal(new Set(settings.map(s => s.key)).size, settings.length)
  assert.deepEqual([f.qsize, f.size, f.lock, f.playmode, f.autocue, f.gate, f.smart], [3, 5, 1, 1, 1, 0, 0])
})
test('UTILITY of the mixer: down, a value, back, out', () => {
  const got = { balance: 0, limiter: 1 }, m = new Menu(mixerMenu({ get: k => got[k] ?? 0, set: (k, v) => { got[k] = v }, run: k => { got.ran = k } }))
  assert.equal(m.here.name, 'UTILITY'); m.enter(); m.enter(); assert.equal(m.here.name, 'MASTER OUT')
  m.enter(); m.turn(3); assert.equal(got.balance, 0); m.go(1); assert.equal(m.edit, 127); m.go(0); m.enter(); assert.equal(got.balance, -128)
  m.turn(1); m.enter(); m.turn(9); assert.equal(m.lines().rows.find(r => r[2])[1], '12dB'); assert(m.back()); assert.equal(got.limiter, 1)
  m.enter(); m.turn(1); m.enter(); assert.equal(got.limiter, 2)
  assert(m.back()); assert(m.back()); m.turn(1); m.enter(); m.enter(); assert.equal(got.ran, 'load')
  assert(m.back()); assert.equal(m.back(), false)
  // Every line can be drawn.
  const walk = kids => kids.forEach(k => { m.way = [{ name: 'x', kids }]; m.at = [kids.indexOf(k)]; const l = m.lines(); assert(l.rows.length && l.rows.every(r => typeof r[0] === 'string' && typeof r[1] === 'string'), k.name); if (k.kids) walk(k.kids) })
  walk(m.root.kids)
})

/* ------- the beatgrid */
const phase = (s, i, t) => { const b = beatOf(grids[s.decks[i].song], place(s, i, t, grids[s.decks[i].song])) - barOf(s, i); return ((b % 4) + 4) % 4 }
const playing = () => { const s = fresh(); go(s, [load(s, 0, 4, t0), load(s, 1, 9, t0)]); go(s, start(s, 0, t0 + 100, grids[4])); go(s, start(s, 1, t0 + 900, grids[9])); return s }
const apart = (s, t) => ((phase(s, 1, t) - phase(s, 0, t)) % 4 + 6) % 4 - 2
test('a grid that is moved: the song in step comes along, the MASTER is not disturbed', () => {
  const s = playing(), t = t0 + 9000
  close(apart(s, t), 0, 1e-6)
  const here = place(s, 0, t, grids[4]), there = place(s, 1, t, grids[9])
  go(s, moveGrid(s, 1, t, .25)); close(s.grid[1], .25, 1e-9); close(apart(s, t + 500), 0, 1e-6); close(place(s, 0, t, grids[4]), here, 1e-6)
  assert(Math.abs(place(s, 1, t, grids[9]) - there) > 50)
  const was = place(s, 0, t + 1000, grids[4]), bpm = s.clock.to
  go(s, moveGrid(s, 0, t + 1000, -.5)); close(place(s, 0, t + 1000, grids[4]), was, 1e-3, 'the MASTER goes on'); close(apart(s, t + 1500), 0, 1e-6); assert.equal(s.clock.to, bpm)
  // Out of step and in again: on the new lines.
  go(s, sync(s, 1, t + 2000, grids[9], false)); go(s, sync(s, 1, t + 3000, grids[9], true)); close(apart(s, t + 3500), 0, 1e-6)
  // It never grows beyond half a bar, and another song has its own.
  for (let k = 0; k < 9; k++) go(s, moveGrid(s, 1, t + 4000 + k, .5)); assert(Math.abs(s.grid[1]) <= 2)
  go(s, [load(s, 1, 3, t + 5000)]); assert.equal(s.grid[1], 0)
})
test('QUANTIZE goes by the moved grid', () => { close(snap(10.3, 1, .25), 10.25, 1e-9); close(snap(10.8, 1, .25), 11.25, 1e-9); assert.equal(snap(10.3, 0, .25), 10.3); assert.equal(snap(10.3, 1), 10) })
test('what comes in, what was kept from before, and what the DJ leaves behind', () => {
  for (const e of [['g', t0, 3, -2], ['g', t0, 0, .5], flip(t0, ATT + 3, 4), flip(t0, MONO, 1), flip(t0, LIMITER, 4), knob(t0, at.balance, .2)]) assert(valid(e, t0), JSON.stringify(e))
  for (const e of [['g', t0, 4, 0], ['g', t0, 0, 2.1], ['g', t0, 0, NaN], ['g', t0, 0], flip(t0, ATT, 5), flip(t0, MONO, 2), flip(t0, LIMITER + 1, 0)]) assert(!valid(e, t0), JSON.stringify(e))
  const old = fresh(); delete old.grid; old.sw.length = 13; old.mix.length = 28
  whole(old); assert.deepEqual(old.grid, [0, 0, 0, 0]); assert.equal(old.sw[LIMITER], 1); assert.equal(old.mix[at.balance][1], .5)
  const s = playing(); go(s, [flip(t0 + 2000, MASTERATT, 4), flip(t0 + 2000, MONO, 1), flip(t0 + 2000, ATT, 2), knob(t0 + 2000, at.balance, 0)])
  for (const e of letGo(s, t0 + 3000)) { assert(valid(e, t0 + 3000), JSON.stringify(e)); apply(s, e) }
  assert.deepEqual([s.sw[MASTERATT], s.sw[MONO], s.sw[ATT]], [0, 0, 0]); assert.equal(s.mix[at.balance][1], .5)
})

/* ------- the sound of it */
const rate = 44100, block = 128
let f = 0
const rms = x => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length)
const record = (hz, right = hz) => { const make = h => Int16Array.from({ length: rate * 20 }, (_, i) => Math.sin(i / rate * h * 2 * Math.PI) * 16000); return { rate, l: make(hz), r: make(right), gain: 1, lag: 0, grid: Float64Array.from({ length: 40 }, (_, i) => i * 500) } }
function play(d, ms) { const n = Math.round(ms / 1000 * rate / block), out = [0, 1, 2, 3].map(() => new Float32Array(n * block)); for (let i = 0; i < n; i++, f += block) { const a = out.map(() => new Float32Array(block)); d.run(f, ...a); a.forEach((x, k) => out[k].set(x, i * block)) } return out }
const set = (...more) => { f = 0; const d = new Decks(rate); d.clock = 0; d.songs.set(0, record(440, 660)); d.songs.set(1, record(900)); d.line.add([['m', 0, at.volA, 1, 0], ['d', 0, 0, 0, 2, 0, 0, 1, 0, 0], ...more]); play(d, 300); return d }
test('BALANCE, MONO, the two ATT. and the PEAK LIMITER', () => {
  const plain = play(set(), 400), [l, r] = plain.map(rms)
  const left = play(set(['n', 0, at.balance, 0, 0]), 400).map(rms); close(left[0], l, l * .02); assert(left[1] < l * .01)
  const right = play(set(['n', 0, at.balance, 1, 0]), 400).map(rms); assert(right[0] < l * .01); close(right[1], r, r * .02)
  const mono = play(set(['s', 0, MONO, 1]), 400); assert.deepEqual(mono[0], mono[1])
  for (const k of [ATT, MASTERATT]) close(rms(play(set(['s', 0, k, 2]), 400)[0]) / l, attGain(2), .02)
  close(attGain(2), .501, .001); close(ceiling(4), .355, .001)
  // Turned up, it never goes over the line, and as quiet as before it is not touched.
  for (const v of [1, 2, 3, 4]) { const [x] = play(set(['s', 0, LIMITER, v], ['n', 0, at.trimA, 1, 0]), 400); assert(Math.max(...x.map(Math.abs)) <= ceiling(v) + .001, 'limiter ' + v) }
  close(rms(play(set(['s', 0, LIMITER, 0]), 400)[0]), l, l * .01)
})
test('Touch Cue: only the ears have it, it comes and goes without a click', () => {
  const d = set(), before = play(d, 200)
  assert(rms(before[2]) < 1e-6)
  d.touch = { song: 1, ms: 3000, rate: 1 }
  const on = play(d, 400); assert(rms(on[2]) > .05); close(rms(on[0]), rms(before[0]), .01)
  const step = x => x.reduce((m, v, i) => i ? Math.max(m, Math.abs(v - x[i - 1])) : 0, 0)
  assert(step(on[2]) < .2, step(on[2]))
  d.touch = { song: 1, ms: 9000, rate: 1 }; assert(rms(play(d, 200)[2]) > .05)
  d.touch = null; play(d, 60); assert(rms(play(d, 200)[2]) < 1e-6)
  // A song that is not here yet is heard as soon as it has come.
  d.touch = { song: 2, ms: 0, rate: 1 }; assert(rms(play(d, 100)[2]) < 1e-6); d.songs.set(2, record(500)); assert(rms(play(d, 200)[2]) > .05)
})
void Timeline; void deckEvent; void lockedBeat; void keyName
