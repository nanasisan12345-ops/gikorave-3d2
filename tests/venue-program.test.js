import test from 'node:test'
import assert from 'node:assert/strict'
import { canChoose, endsAt, programAt, snapshot, validProgram, venues } from '../src/venue-program.js'
import { alignAudio, VenueSync } from '../src/venue-sync.js'

const noon = Date.UTC(2026, 11, 16, 3)
for (const [venue, tracks] of Object.entries(venues)) {
  test(venue + ' has one measured duration for each released track and a shared shuffled round', () => {
    for (const t of tracks) assert.ok(Number.isSafeInteger(t.durationMs) && t.durationMs > 0)
    const cycle = tracks.reduce((sum, t) => sum + t.durationMs, 0)
    let last
    for (let round = 0; round < 20; round++) {
      const start = round * cycle
      const song = snapshot(venue, start)
      assert.equal(song.start, start)
      assert.deepEqual(new Set([song.id, ...song.queue]), new Set(tracks.map(t => t.src)))
      assert.notEqual(song.id, last)
      assert.equal(song.next, song.queue[0])
      last = song.queue.at(-1)
      assert.equal(snapshot(venue, start + cycle - 1).id, last)
    }
  })
  test(venue + ' follows the exact server boundary, including after reload and long sleeps', () => {
    const first = snapshot(venue, noon)
    const end = endsAt(first)
    assert.equal(snapshot(venue, end - 1, first).id, first.id)
    assert.equal(snapshot(venue, end, first).id, first.next)
    assert.equal(snapshot(venue, end, first).start, end)
    for (const delta of [1, 30000, 300000, 8 * 3600000, 365 * 86400000]) {
      const time = noon + delta
      assert.deepEqual(snapshot(venue, time), snapshot(venue, time, first))
    }
  })
  test(venue + ' ignores foreign IDs and cannot be controlled from another venue', () => {
    assert(canChoose({ bar: 'door72' }[venue] ?? venue, venue))
    assert(!canChoose('door12', venue))
    assert(!canChoose('street', venue))
    assert(!canChoose(venue === 'club' ? 'hill' : 'club', venue))
    assert.equal(programAt(venue, noon, null, { op: 'select', id: 'https://invalid.test/song' }), null)
    const song = snapshot(venue, noon)
    assert(!validProgram(venue, { ...song, id: '../bad' }))
    assert(!validProgram(venue, { ...song, queue: ['../bad'] }))
    assert.deepEqual(snapshot(venue, noon, { ...song, start: NaN }), song)
    assert.equal(programAt(venue, noon, song, { op: 'next', start: 0 }).start, noon)
  })
}
test('the jukebox: chosen in its bar for everybody there, after the record is fetched', () => {
  const now = noon + 5000, first = programAt('bar', now), id = venues.bar.find(t => ![first.id, first.next].includes(t.src)).src
  const choice = programAt('bar', now, first, { op: 'select', id })
  assert.equal(choice.id, id)
  assert.equal(choice.start, now)
  assert.equal(programAt('bar', now + 1, choice, { op: 'previous' }).id, first.id)
  assert.equal(programAt('hill', now, null, { op: 'previous' }), null)
  const sync = new VenueSync(), channel = sync.channels.bar
  channel.song = { ...choice, start: sync.now() - 700 }
  assert.equal(channel.position(), 0)
  channel.song = { ...choice, start: sync.now() - 11700 }
  assert(Math.abs(channel.position() - 10) < .1)
})
test('the studio hears the hill feed and the club keeps real back/forward history', () => {
  assert(canChoose('door17', 'hill'))
  assert(!canChoose('door17', 'club'))
  assert(!canChoose('club', '__proto__'))
  const initial = programAt('club', noon)
  const id = venues.club.find(t => ![initial.id, initial.next].includes(t.src)).src
  const choice = programAt('club', noon + 1, initial, { op: 'select', id })
  assert.equal(choice.id, id)
  assert(!choice.queue.includes(id))
  const back = programAt('club', noon + 2, choice, { op: 'previous' })
  assert.equal(back.id, initial.id)
  assert.equal(back.next, id)
  assert.equal(programAt('club', noon + 3, back, { op: 'next' }).id, id)
  assert.equal(snapshot('club', endsAt(back), back).id, id)
  assert(!('history' in snapshot('club', noon + 3, back)))
})
test('adjust large drift only, without disturbing a seek or end of track', () => {
  const a = { currentTime: 12 }
  alignAudio(a, 13)
  assert.equal(a.currentTime, 12)
  alignAudio(a, 15)
  assert.equal(a.currentTime, 15)
  a.seeking = true
  alignAudio(a, 3)
  assert.equal(a.currentTime, 15)
  a.seeking = false
  a.ended = true
  alignAudio(a, 8)
  assert.equal(a.currentTime, 15)
})
test('late unlock, sleep, server clock skew, user requests and offline fallback', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: noon - 180000 })
  const sync = new VenueSync()
  const changes = [], requests = []
  for (const [venue, channel] of Object.entries(sync.channels)) {
    channel.audio = () => null
    channel.change = () => changes.push(venue)
  }
  sync.send = command => !!requests.push(command)
  sync.start()
  const sent = Date.now()
  t.mock.timers.tick(100)
  const club = snapshot('club', noon)
  sync.receive({ sent, now: noon + 50, programs: { club, hill: snapshot('hill', noon) } })
  assert.equal(sync.now(), noon + 100)
  const ch = sync.channels.club
  const delayed = { currentTime: 0 }
  t.mock.timers.tick(9000)
  ch.cue(delayed)
  assert.equal(delayed.currentTime, (noon + 9100 - club.start) / 1000)
  sync.choose('club', 'next')
  assert.equal(ch.song.id, club.id)
  assert.equal(requests.length, 1)
  const next = programAt('club', sync.now(), club, requests[0])
  sync.receive({ programs: { club: next } })
  assert.equal(ch.song.id, club.next)
  changes.length = 0
  sync.receive({ programs: { club: next } })
  assert.deepEqual(changes, [])
  t.mock.timers.tick(endsAt(next) - sync.now() + 10)
  assert.equal(ch.song.id, next.next)
  assert.equal(requests.length, 1)
  sync.shared = false
  const offlineNext = ch.song.next
  sync.choose('club', 'next')
  assert.equal(ch.song.id, offlineNext)
  assert.equal(requests.length, 1)
  sync.stop()
})
