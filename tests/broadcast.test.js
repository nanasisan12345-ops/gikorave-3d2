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
    { duration: 7201 },
    { offset: -1 },
    { offset: 99.5 },
    { offset: '0' },
  ])
    assert.equal(program({ id, duration: 100, offset: 0, ...bad }, 0), null)
})
