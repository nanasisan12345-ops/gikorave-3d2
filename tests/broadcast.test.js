import { records, recordShelf } from '../src/catalog.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { youtubeId, live, position, program } from '../src/broadcast.js'
const id = 'abCD-123_XY'
test('studio accepts only single YouTube video IDs and discards unrelated URL parameters', () => {
  for (const path of [
    'www.youtube.com/watch?list=p&v=' + id + '&t=300',
    'youtu.be/' + id + '?si=private',
    'music.youtube.com/watch?v=' + id,
    'm.youtube.com/shorts/' + id,
    'youtube.com/embed/' + id,
    'www.youtube-nocookie.com/embed/' + id,
  ])
    assert.equal(youtubeId('https://' + path), id)
  for (const url of [
    '',
    'https://youtube.com.evil.test/watch?v=' + id,
    'https://www.youtube.com@other.test/' + id,
    'https://www.youtube.com/playlist?list=' + id,
    'javascript:alert(1)',
    'https://youtu.be/short',
    'https://youtu.be/' + id + 'x',
    'https://example.com/?v=' + id,
  ])
    assert.equal(youtubeId(url), null)
})
test('station clock accounts for a late arrival and ends on the video boundary', () => {
  const song = program({ id, offset: 2.25, duration: 100, url: 'private' }, 10000)
  assert.deepEqual(song, { id, start: 7750, duration: 100 })
  assert.equal(position(song, 19000), 11.25)
  assert.equal(live(song, 107749), true)
  assert.equal(live(song, 107750), false)
  for (const bad of [
    { id: 'bad' },
    { duration: Infinity },
    { duration: NaN },
    { duration: 0 },
    { duration: '7201' },
    { offset: 1e306, duration: 1e308 },
    { offset: -1 },
    { offset: 99.5 },
    { offset: '0' },
  ])
    assert.equal(program({ id, duration: 100, offset: 0, ...bad }, 0), null)
})
test('long videos remain joinable past two hours and expire at their actual end', () => {
  for (const duration of [7200, 7201, 12 * 3600, 30 * 86400]) {
    const song = program({ id, duration, offset: 0 }, 0)
    assert.equal(song.duration, duration)
    assert.equal(live(song, duration * 1000 - 1), true)
    assert.equal(live(song, duration * 1000), false)
  }
  const mix = program({ id, duration: 43200, offset: 10800 }, 5000)
  assert.equal(position(mix, 7500), 10802.5)
  assert.equal(live(mix, 7500), true)
})
test('shelf selections only accept shipped tracks and use the same late join clock', () => {
  assert.equal(new Set(records.map((r) => r.src)).size, records.length)
  for (const { src } of records) {
    const song = program({ id: src, duration: 135, offset: 0 }, 1000)
    assert.equal(song.id, src)
    assert.equal(position(song, 3000), 2)
  }
  for (const id of ['https://example.org/a.mp3', 'music/../foo.mp3', 'radio/demo.mp3', 'music/dub-1.mp3', 'music/forest-1.mp3'])
    assert.equal(program({ id, duration: 135, offset: 0 }, 0), null)
})
test('shelf adds pages automatically and never repeats a track in empty slots', () => {
  for (const count of [1, 30, 31, 60, 61, 125]) {
    const library = Array.from({ length: count }, (_, i) => i)
    const shelf = recordShelf(library)
    assert.equal(shelf.pages, Math.ceil(count / 30))
    const seen = []
    for (let i = 0; i < shelf.pages; i++) {
      seen.push(...shelf.tracks())
      shelf.turn(1)
    }
    assert.deepEqual(seen, library)
    assert.equal(shelf.page, 0)
    shelf.turn(-1)
    assert.equal(shelf.tracks().at(-1), count - 1)
  }
})
