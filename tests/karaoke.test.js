import test from 'node:test'
import assert from 'node:assert/strict'
import { filmId, library, plain, search, seek } from '../src/karaoke-list.js'
import { score, songs } from '../src/karaoke-songs.js'
import { breath, patience, position, songOf, Stage, standIn } from '../src/karaoke-stage.js'
import { Karaoke } from '../worker/karaoke.js'

const mia = { id: 'a1', w: 'wa', name: 'ミア' }, leo = { id: 'b1', w: 'wb', name: 'レオ' }, kai = { id: 'c1', w: 'wc', name: 'カイ' }
const lemon = songOf({ film: 'MM-H6JlXDvw' }), tune = songOf({ own: 0 })

test('the song book: every line is whole, and songs are found by title, singer or reading', () => {
  assert(library.length > 180)
  assert.equal(new Set(library.map(s => s.film)).size, library.length)
  for (const s of library) assert(songOf(s)?.film === s.film && filmId(s.film) && s.title && s.singer && s.reading && s.by && s.long > 45 && s.long < 480, s.film + s.title)
  for (const lang of ['ja', 'en', 'ko']) assert(library.filter(s => s.lang === lang).length >= 15, lang)
  const first = text => search(text)[0]?.title
  assert.equal(first('レモン'), 'Lemon')
  assert.equal(first('ｌｅｍｏｎ'), 'Lemon')
  assert.equal(first('ヒゲダン'), 'Pretender')
  assert.equal(first('米津 きっく'), 'KICK BACK')
  assert.equal(first('아이유 밤'), '밤편지 (夜の手紙)')
  assert.equal(first('let it go'), 'Let It Go')
  assert.equal(search('ぜったいに無い曲').length, 0)
  assert.equal(search('').length, library.length)
  assert.equal(plain('Ｂ’ｚ　ウルトラ！'), 'bzうるとら')
})

test('a pasted address gives the film, anything else does not', () => {
  for (const s of ['https://www.youtube.com/watch?v=MM-H6JlXDvw', 'youtu.be/MM-H6JlXDvw?t=3', 'https://m.youtube.com/watch?list=x&v=MM-H6JlXDvw', 'https://www.youtube.com/shorts/MM-H6JlXDvw', 'MM-H6JlXDvw']) assert.equal(filmId(s), 'MM-H6JlXDvw', s)
  for (const s of ['', 'さくら', 'https://example.com/watch?v=MM-H6JlXDvw', 'https://www.youtube.com/watch?v=abc', 'https://youtube.com.example.org/watch?v=MM-H6JlXDvw', 'javascript:alert(1)']) assert.equal(filmId(s), null, s)
  assert(seek('夏 & 海').endsWith(encodeURIComponent('夏 & 海 カラオケ')))
})

test('the old songs: syllables and notes fit, every line of words is filled to its end', () => {
  for (const song of songs.filter(s => s.lines)) {
    const s = score(song)
    assert.equal(s.lines.length, 8)
    for (const [i, l] of s.lines.entries()) {
      const notes = s.notes.filter(n => n.line === i)
      assert(Math.abs(l.to - l.from - 12) < .01, song.title + i)
      assert(Math.abs(notes[0].letters[0]) < 1e-9 && Math.abs(notes.at(-1).letters[1] - l.text.length) < 1e-9, l.text)
      for (let j = 1; j < notes.length; j++) assert(Math.abs(notes[j].letters[0] - notes[j - 1].letters[1]) < 1e-9, l.text)
      assert(notes.every(n => n.midi >= 57 && n.midi <= 76))
    }
    assert(s.harmony.every(h => h.chord))
  }
})

test('reservations are sung in turn, and only the singer leads the song', () => {
  const s = new Stage(), all = [mia, leo, kai]
  let t = 1e12
  assert.equal(s.add(mia, lemon, t, all), undefined)
  assert.equal(s.s.now.title, 'Lemon')
  assert.equal(s.add(leo, tune, t, all), undefined)
  assert.equal(s.add(leo, tune, t, all), 'twice')
  for (const i of [1, 2, 3]) assert.equal(s.add(leo, songOf({ own: i }), t, all), undefined)
  assert.equal(s.add(leo, songOf({ own: 4 }), t, all), 'many')
  const { key, open } = s.s.now
  t = open + 20000
  assert(!s.report(leo, { key, at: 0, t }, t, all), 'another one does not lead')
  assert(s.report(mia, { key, at: .4, t: t - 100 }, t, all))
  assert(Math.abs(position(s.s.now, t + 10000) - 10.5) < 1e-6)
  assert(!s.tune(leo, { key, rate: 1.25 }, t, all))
  assert(s.tune(mia, { key, rate: 1.25 }, t + 10000, all))
  assert(Math.abs(position(s.s.now, t + 18000) - 20.5) < .01)
  assert(!s.tune(mia, { key, shift: 2 }, t, all), 'the key of a film stays')
  assert(s.report(mia, { key, at: 30, hold: true }, t + 20000, all))
  assert.equal(position(s.s.now, t + 90000), 30)
  // Those who listen ask for the next; it takes more than half of them, and never one alone.
  assert.deepEqual([2, 3, 4, 5, 8].map(n => s.need(Array(n).fill(mia))), [2, 2, 2, 3, 4])
  assert(s.skip(leo, key, t + 91000, all) && s.skip(leo, key, t + 91000, all))
  assert.equal(s.s.now.name, 'ミア')
  assert(s.skip(kai, key, t + 91000, all))
  assert.equal(s.s.now.name, 'レオ')
  assert(!s.skip(kai, key, t + 91000, all), 'the old number no longer counts')
  // A song of the town starts by itself.
  assert.equal(s.s.now.t, t + 91000 + breath)
  assert(s.tune(leo, { key: s.s.now.key, shift: -3 }, t, all) && s.s.now.shift === -3)
  assert(!s.tune(leo, { key: s.s.now.key, shift: 12 }, t, all))
  assert(!s.drop(kai, s.s.queue[0].key, all) && s.drop(leo, s.s.queue[0].key, all))
})

test('whoever has left is passed over, a song nobody begins makes room', () => {
  const s = new Stage(), t = 1e12
  s.add(mia, lemon, t, [mia, leo]); s.add(leo, tune, t, [mia, leo]); s.add(mia, songOf({ own: 1 }), t, [mia, leo])
  const { key, open } = s.s.now
  assert(!s.report(kai, { key, at: 1 }, open + standIn - 1000, [mia, kai, leo]), 'too early to stand in')
  assert(s.report(kai, { key, at: 1 }, open + standIn + 1000, [mia, kai, leo]), 'the singer does not begin')
  assert(!s.report(kai, { key, at: 9 }, open + standIn + 2000, [mia, kai, leo]), 'begun: now the singer leads again')
  assert(s.report(kai, { key, at: 9 }, open + standIn + 3000, [kai, leo]), 'the singer has gone')
  assert(s.skip(kai, key, open + standIn + 5000, [kai, leo]))
  assert.equal(s.s.now.name, 'レオ')
  s.next(t, [kai])
  assert.equal(s.s.now, null)
  s.add(mia, lemon, t, [mia, leo, kai])
  assert(!s.spent(s.s.now.open + patience - 1) && s.spent(s.s.now.open + patience + 1))
  assert(s.view([mia]).now.host === 'a1' && !JSON.stringify(s.view([mia])).includes('"w"'), 'nobody learns whose browser it is')
})

test('the server: one list for the room, names of unknown films, nothing for people elsewhere', async () => {
  const kept = new Map(), kv = { get: k => kept.get(k), put: (k, v) => kept.set(k, structuredClone(v)), delete: k => kept.delete(k) }, sockets = []
  const socket = (id, room) => {
    const ws = { readyState: 1, got: [], data: { id, writer: 'w' + id, name: id, room, window: 1 }, send: m => ws.got.push(JSON.parse(m)), deserializeAttachment: () => structuredClone(ws.data), serializeAttachment: d => { ws.data = structuredClone(d) } }
    sockets.push(ws)
    return ws
  }
  const town = { members: () => sockets.filter(s => s.data), broadcast: (m, except, only) => sockets.filter(s => s.data && s !== except && only(s.data)).forEach(s => s.send(JSON.stringify(m))) }
  const asked = [], hidden = String.fromCharCode(0x202e)
  const k = new Karaoke(town, kv, async url => { asked.push(url); return url.includes('goneGONEgon') ? { ok: false, status: 404 } : { ok: true, status: 200, json: async () => ({ title: '知らない曲' + hidden + 'あ'.repeat(200), author_name: 'だれか' }) } })
  const a = socket('a', 'door90'), b = socket('b', 'door90'), c = socket('c', 'street'), send = (ws, m) => k.handle(ws, ws.deserializeAttachment(), m, Date.now())
  k.moved(a, Date.now())
  assert.deepEqual([a.got[0].now, a.got[0].queue], [null, []])
  await send(a, { op: 'add', film: 'MM-H6JlXDvw' })
  assert.equal(asked.length, 0, 'what is in the book needs no question')
  await send(b, { op: 'add', film: 'abcdefghijk' })
  assert.equal(b.got.at(-1).queue[0].title.length, 90)
  assert(!b.got.at(-1).queue[0].title.includes(hidden))
  await send(b, { op: 'add', film: 'goneGONEgon' })
  assert.equal(b.got.at(-1).no, 'film')
  for (const film of [undefined, 'x', 'https://evil.example/', 'watch?v=xx/', 7]) { await send(a, { op: 'add', film }); assert.equal(a.got.at(-1).no, 'film') }
  await send(c, { op: 'add', own: 0 })
  assert.deepEqual(c.got, [{ type: 'karaoke', no: 'here' }])
  // The server slept: the row is still there.
  const woken = new Karaoke(town, kv), key = woken.stage.s.now.key, late = m => ws => woken.handle(ws, ws.deserializeAttachment(), m, Date.now())
  assert.equal(woken.stage.s.queue.length, 1)
  await late({ op: 'bad', key })(b)
  assert.equal(woken.stage.s.now.key, key, 'only the singer can say that')
  await late({ op: 'bad', key })(a)
  assert.equal(woken.stage.s.now.film, 'abcdefghijk')
  await late({ op: 'cheer', kind: 1 })(b)
  assert.deepEqual(a.got.at(-1), { type: 'karaoke', cheer: 1, id: 'b' })
  // The singer goes: those who stay are told, and may go on.
  woken.moved(b, Date.now())
  await late({ op: 'add', own: 1 })(a)
  b.data.room = 'street'
  woken.moved(b, Date.now())
  assert.deepEqual([a.got.at(-1).now.name, a.got.at(-1).now.host], ['b', null])
  const told = a.got.length
  woken.moved(b, Date.now())
  assert.equal(a.got.length, told, 'said once')
  await late({ op: 'skip', key: woken.stage.s.now.key })(a)
  assert.equal(woken.stage.s.now.own, 1)
  // Everybody gone, somebody new comes in: an empty list.
  a.data = b.data = null
  c.data.room = 'door90'
  woken.moved(c, Date.now())
  assert.equal(c.got.at(-1).now, null)
  assert(!kept.has('karaoke'))
})
