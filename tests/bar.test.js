import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { deck, bar, onDeck, tank, hatch, box, landing, at } from '../src/bar-roof-plan.js'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { Ground, height, roomAt } = await import('../src/town.js'), { Kit } = await import('../src/art.js')

test('the roof of the bar: open to walk on, closed at its edge, apart from the street', async () => {
  const { barRoof } = await import('../src/bar-roof.js'), g = new Ground(), root = new T.Group(), k = new Kit(root)
  let down = 0
  const before = g.seats.length, roof = barRoof(k, g, root, () => down++)
  assert.equal(roof.floors[0].position.y, deck.level)
  assert.equal(height(landing.x, landing.z), deck.level)
  assert(g.can(landing.x, landing.z) && roomAt(landing.x, landing.z) !== 'inside')
  assert.equal(height(bar.x, bar.z - 1), 0, 'the pavement before the door')
  // From the hatch to the far corners, past the tank and the box.
  for (const [u, v] of [[2.4, -.9], [2.4, -5.1], [-2.4, -5.1], [0, -3], [-.6, -1.75]]) {
    const to = at(u, v), way = g.route(landing, to)
    assert(way.length && Math.hypot(way.at(-1).x - to.x, way.at(-1).z - to.z) < .4, u + ',' + v)
    assert(way.every(p => onDeck(p.x, p.z)))
  }
  // Nobody runs over the edge, and nothing is walked through.
  for (let a = 0; a < 6.3; a += .1) {
    const p = at(.6, -3)
    for (let i = 0; i < 200; i++) g.advance(p, .08 * Math.cos(a), .08 * Math.sin(a))
    assert(onDeck(p.x, p.z) && height(p.x, p.z) === deck.level, 'direction ' + a)
  }
  for (const s of [tank, hatch, box]) assert(!g.can(s.x, s.z))
  // Nor does anybody get up from the street, on foot or by a click on the house.
  for (const [x, z, dx, dz] of [[bar.x, bar.z - 1, 0, .08], [bar.x, bar.z + 7, 0, -.08]]) {
    const p = { x, z }
    for (let i = 0; i < 90; i++) g.advance(p, dx, dz)
    assert(!onDeck(p.x, p.z) && height(p.x, p.z) === 0)
  }
  const way = g.route({ x: bar.x, z: bar.z - 2 }, { x: bar.x + 1, z: bar.z + 3 })
  assert(way.every(p => !onDeck(p.x, p.z)))
  assert.equal(g.seats.length, before + 1)
  assert(g.can(g.seats.at(-1).x, g.seats.at(-1).z))
  const door = g.doorAt(landing)
  door.use()
  assert.equal(down, 1)
  assert.equal(g.doorAt({ x: bar.x + 1.4, z: bar.z - .6 }), undefined, 'the hatch is not felt from below')
})

test('the jukebox: six songs, chosen, skipped and stopped', async () => {
  const { songs, Jukebox, minutes } = await import('../src/jukebox.js'), { jukeboxFiles } = await import('../tools/music.mjs'), { records } = await import('../src/catalog.js')
  assert.equal(songs.length, 6)
  assert.equal((await jukeboxFiles()).size, 12)
  assert(songs.every(s => !records.some(r => r.src === s.src)), 'kept out of the studio list')
  // The lengths in the list are those of the files: 192 kbit/s throughout.
  for (const s of songs) assert(Math.abs((await readFile('assets/' + s.src)).length / 24 - s.durationMs) < 400, s.label)
  assert.equal(minutes(122592), '2:03')
  assert.equal(minutes(179700), '3:00')
  // More songs may come: names for them, their length, and cards for all.
  const { mp3Length, fileStem } = await import('../tools/add-jukebox.mjs'), { cardPages } = await import('../src/jukebox.js')
  assert.deepEqual([0, 6, 7, 12, 13].map(cardPages), [1, 1, 2, 2, 3])
  assert.equal(mp3Length(await readFile('assets/' + songs[3].src)), songs[3].durationMs)
  assert.equal(fileStem("Cat Master's Blues", new Set()), 'cat-masters-blues')
  assert.equal(fileStem('夜更けのカウンター', new Set(['a', 'song-2'])), 'song-3')
  // The programme decides which record lies on it; each visitor can silence it alone.
  let drawn = 0, since = .5
  const channel = { index: 5, since: () => since }, box = new Jukebox({ volume: 0 }, () => drawn++, channel)
  box.changed()
  assert(!box.wanted, 'nobody is near')
  box.approach(true)
  assert.equal(box.track.label, songs[5].label)
  assert(box.wanted && !box.audio, 'the record is fetched first')
  channel.index = 0
  box.changed()
  assert.equal(box.track.label, songs[0].label)
  box.hush(true)
  assert(!box.wanted)
  box.changed()
  assert(!box.wanted, 'stays silent for the next song')
  box.hush(false)
  assert(box.wanted)
  box.approach(false)
  assert(!box.wanted && drawn > 3)
})
