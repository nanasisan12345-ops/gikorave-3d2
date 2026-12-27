// Four players at once: the sync MASTER and who takes over, INST. DOUBLES, CH SELECT, the inputs, and
// that pages and states from before there were four go on.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Timeline, apply, at, beatOf, blend, bpmAt, chan, chosen, deckEvent, doubles, empty, flip, fresh, gridOf, grip, heard, knob, lead, letGo, load, lockedBeat, loud, msOf, partner, place, reach, rest, runs, songs, start, stop, switches, sync, takeLead, tempoNow, tie, valid, whole } from '../src/dj-mix.js'
import { Booth } from '../src/dj-stage.js'
import { Decks } from '../src/dj-deck.js'
import { effects } from '../src/dj-fx.js'

const grids = songs.map(s => gridOf(JSON.parse(readFileSync(new URL('../assets/dj/' + s.id + '.json', import.meta.url), 'utf8')).b)), t0 = 1.8e12, LEAD = 12
const close = (a, b, d, text) => assert(Math.abs(a - b) <= d, (text ?? '') + ' ' + a + ' ' + b)
const go = (s, ...list) => { for (const e of list.flat(1)[0] && typeof list[0][0] !== 'string' ? list.flat(1) : list) { assert(valid(e, e[1]), JSON.stringify(e)); apply(s, e) } }
const at4 = s => j => grids[s.decks[j].song], inBar = (s, i, t) => { const b = beatOf(at4(s)(i), place(s, i, t, at4(s)(i))) - songs[s.decks[i].song].bar; return ((b % 4) + 4) % 4 }
const together = (s, a, b, t) => { const d = ((inBar(s, a, t) - inBar(s, b, t)) % 4 + 6) % 4; close(d, 2, 1e-6, 'players ' + a + ' and ' + b) }
const lay = (s, i, song, t) => go(s, load(s, i, song, t))

test('four songs run in step, for minutes', () => {
  const s = fresh()
  ;[4, 9, 13, 2].forEach((song, i) => { lay(s, i, song, t0 + i * 7000); go(s, start(s, i, t0 + i * 7000 + 333, grids[song])) })
  for (let t = t0 + 22000; t < t0 + 120000; t += 911) for (const i of [1, 2, 3]) together(s, 0, i, t)
  assert.equal(lead(s, t0 + 30000), 0, 'the first is MASTER')
  assert.deepEqual(['d', 'd', 'D', 'D'], [0, 1, 2, 3].map(i => deckEvent(t0, i, empty())[0]))
})

test('MASTER goes on by itself when it stops, gets another song or ends, and by its key', () => {
  const s = fresh()
  for (const i of [0, 1, 2]) { lay(s, i, i + 3, t0); go(s, start(s, i, t0 + 100, grids[i + 3])) }
  go(s, knob(t0 + 200, chan('vol', 2), .3))
  go(s, stop(s, 0, t0 + 5000, grids[3]))
  assert.equal(s.sw[LEAD], 1, 'to the one that is heard')
  go(s, start(s, 0, t0 + 6000, grids[3])); assert.equal(lead(s, t0 + 6001), 1, 'and it stays there')
  go(s, takeLead(s, 2, t0 + 7000, grids[5])); assert.equal(lead(s, t0 + 7001), 2)
  // At the end of the song nobody sends anything; still one that runs has it.
  const end = fresh()
  lay(end, 3, 3, t0); go(end, deckEvent(t0, 3, { ...empty(), song: 3, m: 2, p: songs[3].long - 2000 })); lay(end, 1, 6, t0); go(end, deckEvent(t0, 1, { ...empty(), song: 6, m: 2 }))
  assert.equal(lead(end, t0 + 1000), 3); assert.equal(lead(end, t0 + 3000), 1)
  assert.equal(lead(fresh(), t0), 0)
})

test('a MASTER that runs by itself gives its beat to the others without moving', () => {
  for (const r of [.94, 1, 1.07]) {
    const s = fresh(), t = t0 + 21000, g = at4(s)
    lay(s, 2, 7, t0); go(s, deckEvent(t0, 2, { ...empty(), song: 7, m: 2, p: 30000, r }))
    lay(s, 0, 11, t0 + 10)
    const was = place(s, 2, t, grids[7]), bpm = tempoNow(grids[7], beatOf(grids[7], was)) * r, list = tie(s, 0, t, g)
    assert.equal(list.length, 3)
    go(s, list); close(place(s, 2, t, grids[7]), was, .5); close(bpmAt(s.clock, t), bpm, 1e-6)
    go(s, start(s, 0, t, grids[11])); assert.equal(lead(s, t), 2)
    for (let k = 0; k < 40000; k += 4100) together(s, 0, 2, t + k)
    assert.deepEqual(tie(s, 0, t + 5, g), [], 'once is enough')
  }
  // Two are in step, a third at another tempo becomes MASTER: those two go over to it.
  const s = fresh(), t = t0 + 30000
  for (const i of [0, 1]) { lay(s, i, i + 1, t0); go(s, start(s, i, t0 + 50, grids[i + 1])) }
  lay(s, 3, 14, t0); go(s, deckEvent(t0, 3, { ...empty(), song: 14, m: 2, p: 20000, r: 1.05 }))
  const was = place(s, 3, t, grids[14]), first = lockedBeat(s, 0, t)
  go(s, takeLead(s, 3, t, grids[14]))
  close(place(s, 3, t, grids[14]), was, .5); close(lockedBeat(s, 0, t), first, 2.01)
  for (const i of [0, 1]) together(s, 3, i, t + 9000)
})

test('INST. DOUBLES: the same song at the same place, and it goes on there', () => {
  for (const [i, l] of [[2, 0], [1, 3], [0, 2]]) for (const m of [1, 2, 0]) {
    const s = fresh(), t = t0 + 15000
    lay(s, l, 8, t0)
    if (m === 1) go(s, start(s, l, t0, grids[8])); else go(s, deckEvent(t0, l, { ...empty(), song: 8, m, p: 41000, r: m ? 1.03 : 1 }))
    go(s, flip(t0, LEAD, l))
    const e = doubles(s, i, t, grids[8])
    go(s, e)
    for (const k of [0, 3000, 60000]) close(place(s, i, t + k, grids[8]), place(s, l, t + k, grids[8]), .6, 'player ' + i + ' m ' + m)
    assert.equal(lead(s, t + 1), l); assert.equal(doubles(s, l, t, grids[8]), null)
  }
  assert.equal(doubles(fresh(), 1, t0, null), null, 'nothing lies on the MASTER')
})

test('the inputs: only what the players hang on is heard, and the machine puts it right', () => {
  const s = fresh()
  lay(s, 0, 2, t0); go(s, start(s, 0, t0, grids[2]))
  for (let v = 0; v < 7; v++) { go(s, flip(t0 + 1, 8, v)); assert.equal(loud(s, 0, t0 + 10) > 0, v === 2 || v === 3, 'place ' + v) }
  const t = t0 + 9000, plan = blend(s, t, { now: true })
  assert(valid(['p', t, 0, plan], t)); go(s, ['p', t, 0, plan]); reach(s, t + 40000)
  assert(loud(s, 1, t + 40000) > .8 && s.sw[8] === 3)
})

test('つなぐ and おまかせ with all four: from any player to an inner one, and the rest fades away', () => {
  for (const a of [0, 1, 2, 3]) for (const extra of [[], [3 - a]]) {
    const s = fresh(), t = t0 + 40000, songOf = i => i * 4 + 1
    for (const i of [a, ...extra]) { lay(s, i, songOf(i), t0); go(s, start(s, i, t0 + 10 + i, grids[songOf(i)])) }
    go(s, knob(t0 + 20, chan('vol', a), .9)); for (const i of extra) go(s, knob(t0 + 20, chan('vol', i), .4))
    go(s, knob(t0 + 21, 0, .5))
    assert.equal(heard(s, t), a)
    const b = partner(s, a, t), plan = blend(s, t, { now: true })
    assert(b < 2 && b !== a && plan.length && valid(['p', t, 1, plan], t), 'plan ' + plan.length)
    go(s, ['p', t, 1, plan])
    let quiet = 0
    for (let k = t; k < t + 24000; k += 100) { reach(s, k); if (!s.decks.some((_, i) => loud(s, i, k) > .3)) quiet++ }
    assert.equal(quiet, 0, 'never silent, from ' + a)
    assert.deepEqual(s.decks.map((_, i) => runs(s, i, t + 24000)), [0, 1, 2, 3].map(i => i === b), 'only the new one is left')
    assert.equal(lead(s, t + 24000), b)
    rest.forEach((v, j) => { if (j) close(s.mix[j][1], v, 1e-9, 'knob ' + j) })
    assert.deepEqual([s.sw[3], s.sw[4], s.sw[6], s.sw[7]], [0, 2, 0, 2])
  }
})

test('with every player at work the one that has to make room goes down first', () => {
  for (const [a, b] of [[0, 1], [3, 1], [2, 1]]) {
    const s = fresh(), t = t0 + 30000
    for (const i of [0, 1, 2, 3]) { lay(s, i, i + 2, t0); go(s, start(s, i, t0 + 10 + i, grids[i + 2])); go(s, knob(t0 + 20, chan('vol', i), i === a ? .95 : i === b ? .3 : .5)) }
    const plan = blend(s, t, { now: true, keep: true, song: 9 })
    assert(heard(s, t) === a && partner(s, a, t) === b && valid(['p', t, 0, plan], t))
    go(s, ['p', t, 0, plan])
    let last = loud(s, b, t)
    for (let k = t; k < t + 3000; k += 20) { reach(s, k); const v = loud(s, b, k); assert(last - v < .02, 'no sudden end ' + last + ' ' + v); last = v }
    reach(s, t + 25000)
    assert(s.decks[b].song === 9 && loud(s, b, t + 25000) > .8 && s.decks.filter((_, i) => runs(s, i, t + 25000)).length === 1)
  }
})

test('the one that is heard may change sides, wherever the crossfader stands', () => {
  for (const [a, off] of [[3, 0], [2, 1]]) {
    const s = fresh(), t = t0 + 30000
    for (const i of [a, off]) { lay(s, i, i + 2, t0); go(s, start(s, i, t0 + 10 + i, grids[i + 2])) }
    go(s, knob(t0 + 20, chan('vol', a), .9), knob(t0 + 20, 0, 1 - off))
    const b = partner(s, a, t), plan = blend(s, t, { now: true })
    assert(heard(s, t) === a && b === 1 - off && valid(['p', t, 0, plan], t))
    go(s, ['p', t, 0, plan])
    for (let k = t; k < t + 24000; k += 20) { reach(s, k); assert(s.decks.some((_, i) => loud(s, i, k) > .3), 'silent after ' + (k - t)) }
  }
})

test('when the DJ goes: no hand stays on the outer players either', () => {
  const b = new Booth(), p = { id: 'a', name: 'ミア' }
  b.take(p, t0)
  assert(b.play(p, [load(b.s.mix, 3, 5, t0), deckEvent(t0, 3, { ...empty(), song: 5, m: 2, p: 5000, r: -1 }), grip(t0 + 5, 3, 4000)], t0 + 10))
  assert(b.s.mix.decks[3].hand)
  b.step(t0 + 100)
  assert(!b.s.mix.decks[3].hand && b.s.mix.decks[3].r === 1 && runs(b.s.mix, 3, t0 + 500))
  assert.deepEqual(letGo(b.s.mix, t0 + 600), [])
})

test('what was kept from before there were four is made whole; those who listen late see the same', () => {
  const old = { clock: { t: t0, beat: 0, bpm: 126, to: 126, ms: 0 }, decks: [empty(), empty()], mix: rest.slice(0, 12).map(v => [v, v, 0, 0]), plan: [], auto: 0, past: [] }
  const s = whole(structuredClone(old))
  assert(s.decks.length === 4 && s.mix.length === rest.length && s.sw.length === switches.length && s.fx)
  assert.equal(whole({ ...structuredClone(old), sw: [0, 1, 1, 0, 2, 1] }).sw[8], 3)
  const now = new Timeline(old), late = new Timeline(old), list = [load(now.s, 2, 7, t0), deckEvent(t0 + 50, 2, { ...empty(), song: 7, m: 2 }), knob(t0 + 60, chan('vol', 2), 1, 200), grip(t0 + 400, 2, 900), grip(t0 + 500, 2, null), flip(t0 + 600, LEAD, 2)]
  now.add(list); now.to(t0 + 3000); late.add(list)
  for (let t = t0; t <= t0 + 3000; t += 40) late.to(t)
  assert.deepEqual(late.s, now.s)
})

/* ------- the sound */
const rate = 44100, block = 128
function record(hz) { const l = Int16Array.from({ length: rate * 20 }, (_, i) => Math.sin(i / rate * hz * 2 * Math.PI) * 7000); return { rate, l, r: l, gain: 1, lag: 0, grid: Float64Array.from({ length: 40 }, (_, i) => i * 500) } }
let f = 0
function play(d, ms) { const n = Math.round(ms / 1000 * rate / block), out = new Float32Array(n * block), ears = new Float32Array(n * block); for (let i = 0; i < n; i++, f += block) { const a = [0, 1, 2, 3].map(() => new Float32Array(block)); d.run(f, ...a); out.set(a[0], i * block); ears.set(a[2], i * block) } return { out, ears } }
// How much of one tone is in it.
const tone = (x, hz) => { let a = 0, b = 0; x.forEach((v, i) => { const w = i / rate * hz * 2 * Math.PI; a += v * Math.sin(w); b += v * Math.cos(w) }); return Math.hypot(a, b) / x.length * 2 }
const hz = [300, 500, 700, 1100], tones = x => hz.map(h => tone(x, h))
function four(...more) { f = 0; const d = new Decks(rate); d.clock = 0; hz.forEach((h, i) => d.songs.set(i, record(h))); d.line.add([...hz.map((_, i) => deckEvent(0, i, { ...empty(), song: i, m: 2 })), ...hz.map((_, i) => knob(0, chan('vol', i), .7)), ...more]); return d }

test('four songs are heard at once, each by its own fader, knobs, input and side', () => {
  const all = tones(play(four(), 1000).out)
  assert(all.every(v => v > .06), all.join())
  const only = (...more) => { const d = four(...more); play(d, 400); return tones(play(d, 800).out).map((v, i) => v / all[i] > .5) }
  assert.deepEqual(only(knob(0, chan('vol', 2), 0)), [true, true, false, true])
  assert.deepEqual(only(knob(0, chan('mid', 3), 0)), [true, true, true, false])
  assert.deepEqual(only(knob(0, chan('trim', 3), 0)), [true, true, true, false])
  assert.deepEqual(only(flip(0, 10, 4)), [true, true, false, true], 'PHONO')
  assert.deepEqual(only(knob(0, 0, 0)), [true, false, true, false], 'crossfader to A')
  assert.deepEqual(only(knob(0, 0, 1), flip(0, 6, 1)), [false, true, true, true], '3 on THRU')
})

test('CH SELECT: the effect takes hold of the chosen channels only', () => {
  // Trans over sixteen beats is shut in its second part.
  const shut = (to, ...more) => { const d = four(['c', 0, 0, 120, 120, 0], ['x', 500, effects.findIndex(e => e.name === 'TRANS'), 16, to, 1, 1, 7, 0, 0, 1, -1], ...more); play(d, 6000); return tones(play(d, 300).out).map(v => v < .02) }
  const T = true, F = false
  assert.deepEqual(shut(0), [T, F, F, F]); assert.deepEqual(shut(1), [F, T, F, F]); assert.deepEqual(shut(3), [F, F, T, F]); assert.deepEqual(shut(4), [F, F, F, T])
  assert.deepEqual(shut(5), [T, F, T, F], 'CF.A'); assert.deepEqual(shut(6), [F, T, F, T], 'CF.B'); assert.deepEqual(shut(6, flip(0, 3, 2)), [T, T, F, T], 'CF.B with channel 1')
  assert.deepEqual(shut(2), [T, T, T, T], 'MASTER'); assert.deepEqual(shut(7), [F, F, F, F], 'MIC')
  assert.deepEqual(chosen(fresh(), 5), [0, 2])
})

test('the headphones hear any channel, or the MASTER', () => {
  const ears = cue => { const d = four(knob(0, chan('vol', 2), 0), knob(0, 0, 0)); d.cue = cue; play(d, 400); return tones(play(d, 600).ears).map(v => v > .02) }
  assert.deepEqual(ears([0, 0, 1, 0, 0]), [false, false, true, false], 'also with its fader down')
  assert.deepEqual(ears([0, 1, 0, 1, 0]), [false, true, false, true])
  assert.deepEqual(ears([0, 0, 0, 0, 1]), [true, false, false, false])
})

test('four at once are still quick enough', () => {
  const d = four(['c', 0, 0, 120, 120, 0], ['x', 0, effects.findIndex(e => e.name === 'REVERB'), effects.find(e => e.name === 'REVERB').first, 2, 1, .6, 3, 0, 0, 1, -1]), t = performance.now()
  play(d, 10000)
  const share = (performance.now() - t) / 10000
  console.log('share of one processor: ' + (share * 100).toFixed(1) + '%')
  assert(share < .35, 'share ' + share)
})
void at; void sync; void msOf
