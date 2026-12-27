import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, beatAt, beatOf, fresh, gridOf, msOf, place, songs, valid } from '../src/dj-mix.js'
import { Stick, close, edge, enter, faderOf, hereBeat, hop, ranges, rateOf, ringOf, settle, slipBack } from '../src/dj-moves.js'

// A song of even beats, half a second each.
const song = 0, g = gridOf([0, ...Array(songs[song].n).fill(500)]), { bar } = songs[song], t0 = 1e6
const playing = (m, beat) => {
  const s = fresh()
  apply(s, ['c', t0, 0, 120, 120, 0])
  return apply(s, ['d', t0, 0, song, m, msOf(g, beat), beat, 1, 0, 0])
}
const go = (s, e, t) => { assert(valid(e, t), JSON.stringify(e)); return apply(s, e) }, near = (a, b, d = .02) => assert(Math.abs(a - b) < d, a + ' ' + b)

test('a loop is set by hand, halved at its end, moved by beats and left again', () => {
  for (const m of [1, 2]) {
    let s = playing(m, bar + 8), t = t0 + 2020
    const a = bar + 8
    s = go(s, close(s, 0, t, g, a, true), t)
    near(ringOf(s, 0, g)[0], a); near(ringOf(s, 0, g)[1], 4)
    near(hereBeat(s, 0, t, g), a + .04)
    s = go(s, hop(s, 0, t, g, 16), t)
    near(ringOf(s, 0, g)[0], a + 16); near(hereBeat(s, 0, t + 1000, g), a + 18.04)
    s = go(s, edge(s, 0, t, g, 'out', -2), t)
    near(ringOf(s, 0, g)[1], 2)
    // It never leaves the loop.
    for (let i = 0; i < 40; i++) { const b = hereBeat(s, 0, t + i * 137, g); assert(b >= a + 16 - .01 && b < a + 18.01, b) }
  }
})

test('a song in step enters a loop with its beats on the common beat', () => {
  const s = playing(1, bar), t = t0 + 730
  go(s, enter(s, 0, t, g, bar + 32, 4), t)
  const b = hereBeat(s, 0, t, g)
  assert(b >= bar + 32 && b < bar + 36)
  near((b - beatAt(s.clock, t)) % 1, 0)
})

test('with SLIP the song is where it would be without the loop', () => {
  for (const m of [1, 2]) {
    const s = playing(m, bar + 4), t = t0 + 500, mark = { d: { ...s.decks[0] }, t, p: place(s, 0, t, g) }
    go(s, enter(s, 0, t, g, bar + 4, 1), t)
    go(s, slipBack(s, 0, t + 6000, mark), t + 6000)
    near(hereBeat(s, 0, t + 6000, g), bar + 4 + 13)
    assert.equal(s.decks[0].len, 0)
  }
})

test('after a scratch the song goes on from where the hand left it, in step', () => {
  const s = playing(1, bar), t = t0 + 4000
  go(s, settle(s, 0, t, g, msOf(g, bar + 41.2)), t)
  const b = hereBeat(s, 0, t, g)
  assert(Math.abs(b - bar - 41.2) <= 2)
  near((b - beatAt(s.clock, t)) % 1, 0)
  const free = playing(2, bar)
  go(free, settle(free, 0, t, g, 12345), t)
  near(place(free, 0, t, g), 12345, 1)
})

test('nothing jumps out of the song', () => {
  const s = playing(1, 3)
  assert.equal(hop(s, 0, t0, g, -16), null)
  assert.equal(hop(s, 0, t0, g, songs[song].n), null)
})

test('the tempo fader has the four ranges of the real one', () => {
  assert.deepEqual(ranges.map(r => r[2]), ['±6', '±10', '±16', 'WIDE'])
  ranges.forEach(([w, step], i) => {
    assert.equal(rateOf(.5, i), 1)
    near(rateOf(0, i), Math.min(2, 1 + w), 1e-9)
    const r = rateOf(.4321, i)
    near((r - 1) / step, Math.round((r - 1) / step), 1e-6)
    near(faderOf(r, i), .4321, .01)
  })
})

test('hot cues and memory points stay with their song', () => {
  const box = new Map(), keep = { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }, a = new Stick(keep), first = a.of(2)
  assert.deepEqual(first.hot, [...songs[2].cue.map(b => [b, 0]), null, null, null, null])
  first.hot[1] = null; first.hot[5] = [64, 8]; first.memory = [[16, 0]]
  a.save(first)
  const again = new Stick(keep)
  assert.deepEqual([again.of(2).hot[1], again.of(2).hot[5], again.of(2).memory], [null, [64, 8], [[16, 0]]])
  assert.equal(again.of(3).memory.length, 0)
  // What somebody else has written there does no harm.
  box.set('gikorave.dj.usb', JSON.stringify({ [songs[2].id]: { hot: 'x', memory: [['a', 1], 4] } }))
  assert.equal(new Stick(keep).of(2).hot.length, 8)
  assert.deepEqual(new Stick(keep).of(2).memory, [])
  assert(beatOf(g, 1000) > 0)
})
