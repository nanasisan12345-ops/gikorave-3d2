import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, beatAt, beatOf, flip, fresh, gridOf, knob, letGo, level, loud, msOf, place, runs, songs, start, stop, Timeline, valid } from '../src/dj-mix.js'
import { Stick, after, behind, close, edge, enter, faderOf, hereBeat, hop, land, ranges, rateOf, reverse, ringOf, settle, slipBack, snap } from '../src/dj-moves.js'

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
    go(s, slipBack(s, 0, t + 6000, g, mark), t + 6000)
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

test('PAUSE runs down, a release gets going slowly, and neither ever jumps', () => {
  for (const m of [1, 2]) {
    const s = playing(m, bar + 8), t = t0 + 3000, e = stop(s, 0, t, g, 800), watch = (from, to) => { let was = place(s, 0, from, g), most = 0; for (let x = from + 5; x <= to; x += 5) { const p = place(s, 0, x, g); assert(p >= was - 1e-6, 'never back'); most = Math.max(most, p - was); was = p } return most }
    const before = place(s, 0, t, g)
    go(s, e, t)
    near(place(s, 0, t, g), before)
    near(place(s, 0, t + 10, g) - before, 10 * 120 / songs[song].tempo, .5)
    assert(watch(t, t + 1500) < 6)
    assert.equal(place(s, 0, t + 900, g), s.decks[0].p)
    assert(!runs(s, 0, t + 10))
  }
  // From the hand: it stands at first, and half a second later it has its speed.
  const s = playing(2, bar + 8), t = t0 + 3000
  go(s, settle(s, 0, t, g, 20000, 500), t)
  near(place(s, 0, t, g), 20000); near(place(s, 0, t + 50, g), 20002.5, .1)
  near(place(s, 0, t + 1500, g) - place(s, 0, t + 500, g), 1000)
})

test('the lever turns the song round, also in a loop, and SLIP REV gives it back where it would be', () => {
  const s = playing(1, bar + 32), t = t0 + 2000, p = place(s, 0, t, g), mark = { d: { ...s.decks[0] }, t }
  for (const e of reverse(s, 0, t, g, true)) go(s, e, t)
  near(place(s, 0, t, g), p); assert(place(s, 0, t + 1000, g) < p - 800)
  near(behind(s, 0, t + 1000, g, mark), p + 1000, 1)
  const back = after(s, [slipBack(s, 0, t + 1000, g, mark)])
  near(place(back, 0, t + 1000, g), p + 1000, 1); assert.equal(back.decks[0].m, 1)
  // Without SLIP it goes on from where it has come to, in step again.
  const on = after(s, reverse(s, 0, t + 1000, g, false, true))
  assert.equal(on.decks[0].m, 1); near(place(on, 0, t + 1000, g), place(s, 0, t + 1000, g), 1100)
  // In a loop it stays inside.
  const l = playing(1, bar + 32); go(l, enter(l, 0, t, g, bar + 32, 4), t)
  for (const e of reverse(l, 0, t, g, true)) go(l, e, t)
  for (let x = 0; x < 9000; x += 91) { const b = hereBeat(l, 0, t + x, g); assert(b >= bar + 32 - .01 && b <= bar + 36.01, b) }
  // At the beginning of the song it is over; whoever leaves the booth leaves it running forwards.
  assert(!runs(s, 0, t + 60000)); assert(runs(s, 0, t + 1000))
  for (const e of letGo(s, t + 1000)) go(s, e, t + 1000)
  assert(s.decks[0].r > 0 && runs(s, 0, t + 60000))
})

test('a hot cue in step lands on its beat, QUANTIZE knows parts of a beat', () => {
  const s = playing(1, bar), t = t0 + 7140
  go(s, land(s, 0, bar + 41, t, g), t)
  near(hereBeat(s, 0, t, g), bar + 41, .51); near((hereBeat(s, 0, t, g) - beatAt(s.clock, t)) % 1, 0)
  assert.deepEqual([snap(3.3, 1), snap(3.3, .5), snap(3.3, .25), snap(3.3, 0)], [3, 3.5, 3.25, 3.3])
})

test('knobs and switches that came later: old states get them, the assign switch leads past the crossfader', () => {
  const old = fresh(); old.mix.length = 12; delete old.sw; delete old.fx
  const s = new Timeline(old).s
  assert.deepEqual([s.mix.length, s.sw], [29, [0, 1, 1, 0, 2, 1, 0, 2, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 1]])
  const r = playing(2, bar), t = t0 + 100
  go(r, knob(t, 0, 1), t)
  near(loud(r, 0, t), 0, 1e-9)
  go(r, flip(t, 3, 1), t); near(loud(r, 0, t), .85)
  go(r, flip(t, 3, 2), t); near(loud(r, 0, t), .85)
  go(r, knob(t, 0, 0), t); near(loud(r, 0, t), 0, 1e-9)
  // The master goes up again when the DJ leaves.
  go(r, knob(t, 14, 0), t); for (const e of letGo(r, t)) go(r, e, t); near(level(r, 14, t + 700), .72)
  // Pages that are still open know neither kind of event and pass over them.
  assert.equal(knob(t, 12, .5)[0], 'n'); assert.equal(knob(t, 3, .5)[0], 'm')
  for (const e of [['m', t, 12, .5, 0], ['n', t, 3, .5, 0], ['n', t, 29, .5, 0], ['s', t, 20, 0], ['s', t, 0, 3], ['d', t, 0, song, 2, 0, 0, -3, 0, 0], ['d', t, 0, song, 0, 0, 0, 1, 0, 0, 9e4], ['d', t, 0, song, 0, 0, 0, 1, 0, 0, .5]]) assert(!valid(e, t), JSON.stringify(e))
})

test('stopped and started again the tempo stays where the fader stands', () => {
  const s = playing(1, bar + 8); go(s, ['c', t0 + 10, 0, 132, 132, 0], t0 + 10)
  go(s, stop(s, 0, t0 + 2000, g), t0 + 2000)
  for (const e of start(s, 0, t0 + 3000, g)) go(s, e, t0 + 3000)
  near(s.clock.to, 132)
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
    near(rateOf(1, i), 1 - w, 1e-9)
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
