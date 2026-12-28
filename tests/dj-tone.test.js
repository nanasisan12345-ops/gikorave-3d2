// SOUND COLOR FX, MASTER TEMPO and the keys of the songs.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Decks } from '../src/dj-deck.js'
import { COLOR, Timeline, apply, at, followKey, fresh, keyAt, keyEvent, kept, knob, songs, valid, whole } from '../src/dj-mix.js'
import { colors } from '../src/dj-color.js'
import { effects, lasts, padAt, stepped } from '../src/dj-fx.js'
import { keyName, keySync, match, shifted } from '../src/dj-keys.js'
import { Booth } from '../src/dj-stage.js'

const rate = 44100, block = 128, TAU = 2 * Math.PI
const close = (a, b, d, text) => assert(Math.abs(a - b) <= d, (text ?? '') + ' ' + a + ' ' + b)
const rms = (x, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / (b - a)) }
const jumpiest = x => { let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); return m }
const crossings = x => { let n = 0; for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) n++; return n }
// How much of one pitch is in it.
const tone = (x, hz) => { let a = 0, b = 0; for (let i = 0; i < x.length; i++) { const w = .5 - .5 * Math.cos(TAU * i / x.length); a += x[i] * w * Math.cos(TAU * hz * i / rate); b += x[i] * w * Math.sin(TAU * hz * i / rate) } return Math.hypot(a, b) * 4 / x.length }
let f = 0
const now = () => f / rate * 1000
function play(d, ms) { const n = Math.round(ms / 1000 * rate / block), out = new Float32Array(n * block); for (let i = 0; i < n; i++, f += block) { const a = [0, 1, 2, 3].map(() => new Float32Array(block)); d.run(f, ...a); out.set(a[0], i * block) } return out }
// wave: seconds -> sound; the grid has 120 beats a minute.
function deck(wave, ...events) {
  f = 0
  const d = new Decks(rate), l = Int16Array.from({ length: rate * 20 }, (_, i) => wave(i / rate) * 16000)
  d.clock = 0
  d.songs.set(0, { rate, l, r: l, gain: 1, lag: 0, grid: Float64Array.from({ length: 40 }, (_, i) => i * 500) })
  d.line.add([['m', 0, at.volA, 1, 0], ['c', 0, 0, 120, 120, 0], ['d', 0, 0, 0, 2, 0, 0, 1, 0, 0], ...events])
  return d
}
const sine = hz => t => Math.sin(TAU * hz * t)

test('MASTER TEMPO: another speed, the same pitch; KEY SHIFT: another pitch, the same speed', () => {
  for (const [r, mt, shift, hz] of [[1.08, 0, 0, 432], [1.08, 1, 0, 400], [.92, 1, 0, 400], [1.3, 1, 0, 400], [1, 1, 3, 400 * 2 ** .25], [1.06, 1, -5, 400 * 2 ** (-5 / 12)], [1, 1, 12, 800]]) {
    const d = deck(sine(400), ['d', 1, 0, 0, 2, 0, 0, r, 0, 0], keyEvent(2, 0, mt, shift))
    play(d, 500)
    const x = play(d, 2000), loud = rms(x)
    close(crossings(x) / 2, hz, 3, r + ' ' + mt + ' ' + shift)
    close(loud, .398, .02, 'as loud as before')
    // It keeps its place in the song.
    close(d.d[0].at, 2500 * r, 4)
    if (mt) assert(Math.abs(d.d[0].keep.b - d.d[0].at) < 16, 'near its beat: ' + (d.d[0].keep.b - d.d[0].at))
  }
})
test('with MASTER TEMPO the strokes stay on the beat, each of them once', () => {
  // A drum every half second over a tone.
  const stroke = t => { const b = t % .5; return Math.sin(TAU * 60 * b) * Math.exp(-b * 25) * .6 + (b < .004 ? .35 * Math.sin(TAU * 3000 * b) : 0) + .08 * Math.sin(TAU * 220 * t) }
  for (const r of [1.05, .95]) {
    const d = deck(stroke, ['d', 1, 0, 0, 2, 0, 0, r, 0, 0], keyEvent(2, 0, 1)), x = play(d, 9000), hits = []
    let e = 0
    for (let i = 1; i < x.length; i++) { const v = Math.abs(x[i] - x[i - 1]); e = Math.max(v, e * .995); if (v > .07 && i - (hits.at(-1) ?? -1e5) > rate * .08) hits.push(i) }
    assert.equal(hits.length, Math.ceil(9 * r / .5), 'strokes at ' + r)
    hits.forEach((h, k) => close(h / rate * 1000, k * 500 / r, 15, 'stroke ' + k + ' at ' + r))
  }
})
test('MASTER TEMPO on and off, jumps, loops and hands make no click', () => {
  const calm = jumpiest(play(deck(sine(300)), 500))
  const d = deck(sine(300), ['d', 100, 0, 0, 2, 100, 0, 1.06, 0, 0], keyEvent(300, 0, 1), keyEvent(700, 0, 0), keyEvent(1000, 0, 1, 2), ['d', 1300, 0, 0, 2, 7013, 0, 1.06, 0, 0], ['d', 1700, 0, 0, 2, 7200, 0, 1.06, 7200, 125.3], keyEvent(2300, 0, 1, -4), ['d', 2600, 0, 0, 0, 7300, 0, 1.06, 0, 0, 400])
  const x = play(d, 3400), most = jumpiest(x)
  assert(most < calm * 1.9, most / calm + ' at ' + x.findIndex((v, i) => i && Math.abs(v - x[i - 1]) === most) / 44.1)
  for (let t = 3500; t < 4000; t += 16) d.line.add([['h', t, 0, 9000 + 70 * Math.sin((t - 3500) / 60)]])
  d.line.add([['h', 4000, 0, null]])
  assert(jumpiest(play(d, 1200)) < calm * 3.2)
})
test('the six SOUND COLOR FX: nothing in the middle, two ways to the sides, PARAMETER', () => {
  assert.deepEqual(colors.slice(1).sort(), ['CRUSH', 'DUB ECHO', 'FILTER', 'NOISE', 'SPACE', 'SWEEP'])
  const chord = t => .4 * (Math.sin(TAU * 70 * t) + .7 * Math.sin(TAU * 700 * t) + .5 * Math.sin(TAU * 7000 * t))
  const with0 = (name, v, p = .5) => { const d = deck(chord, ['s', 1, COLOR, colors.indexOf(name)], knob(1, at.filterA, v), knob(1, at.param, p)); play(d, 1200); return play(d, 500) }, dry = with0('', .9), tones = x => [70, 700, 7000].map((hz, i) => tone(x, hz) / tone(dry, [70, 700, 7000][i]))
  const same = (a, b) => rms(a.map((v, i) => v - b[i])) / rms(b)
  for (const name of colors.slice(1)) {
    assert(same(with0(name, .5), dry) < 1e-3, name + ' in the middle')
    for (const v of [.1, .9]) { const x = with0(name, v); assert(same(x, dry) > .06, name + ' ' + v + ' ' + same(x, dry)); assert(x.every(v => Number.isFinite(v) && Math.abs(v) <= 1)) }
    assert(same(with0(name, .1), with0(name, .9)) > .06, name + ': both ways differ')
    assert(same(with0(name, .15, .1), with0(name, .15, .9)) > .01, name + ': PARAMETER')
  }
  let [l, m, h] = tones(with0('FILTER', .2)); assert(l > .8 && h < .05, 'low-pass')
  ;[l, m, h] = tones(with0('FILTER', .85)); assert(l < .05 && h > .8, 'high-pass')
  ;[l, m, h] = tones(with0('SWEEP', 0, .34)); assert(m < .3 && l > .5 && h > .5, 'a notch ' + [l, m, h])
  ;[l, m, h] = tones(with0('SWEEP', 1, .34)); assert(m > .7 && l < .3 && h < .3, 'a band ' + [l, m, h])
  assert(same(with0('NOISE', .3, 1), dry) > same(with0('NOISE', .3, .4), dry) * 3, 'PARAMETER is how loud the noise is')
})
test('echo and room ring on, noise sounds on an empty channel and goes through its EQ and fader', () => {
  const tail = (name, v, p) => { const d = deck(t => t < 1 ? .5 * Math.sin(TAU * 900 * t) : 0, ['s', 1, COLOR, colors.indexOf(name)], knob(1, at.filterA, v), knob(1, at.param, p)); play(d, 1400); return rms(play(d, 500)) }
  for (const name of ['SPACE', 'DUB ECHO']) { assert(tail(name, .9, .5) > .003, name + ' ' + tail(name, .9, .5)); assert(tail(name, .9, .9) > tail(name, .9, .1) * 1.5, name + ': feedback') }
  assert(tail('FILTER', .6, .5) < 1e-4)
  const empty = (...more) => { const d = deck(sine(100), ['s', 1, COLOR, colors.indexOf('NOISE')], knob(1, at.filterC, .3), knob(1, at.volC, 1), ['d', 1, 0, 0, 0, 0, 0, 1, 0, 0], ...more); play(d, 800); return rms(play(d, 400)) }
  assert(empty() > .01 && empty(knob(1, at.volC, 0)) < 1e-4 && empty(knob(1, at.lowC, 0), knob(1, at.midC, 0), knob(1, at.highC, 0)) < 1e-3)
})
test('turning from one colour to the next makes no click', () => {
  const d = deck(sine(200)), calm = jumpiest(play(d, 500))
  d.line.add([knob(510, at.filterA, .8, 50)])
  let t = 600
  for (const i of [2, 3, 4, 1, 0, 4, 2, 0]) { d.line.add([['s', t, COLOR, i]]); t += 260 }
  const most = jumpiest(play(d, 2400))
  assert(most < calm * 3.5, most / calm + '')
})
test('every song has a key, and KEY SYNC finds the nearest that goes with the MASTER', () => {
  for (const s of songs) assert(Number.isInteger(s.key) && s.key >= 0 && s.key < 24, s.id)
  assert.deepEqual([0, 21, 6, 18, 10].map(keyName), ['C', 'Am', 'F#', 'F#m', 'Bb'])
  // Of C major: itself, G, F, and Am, Em, Dm.
  assert.deepEqual(Array.from({ length: 24 }, (_, k) => k).filter(k => match(k, 0)).map(keyName), ['C', 'F', 'G', 'Dm', 'Em', 'Am'])
  for (let a = 0; a < 24; a++) for (let b = 0; b < 24; b++) { const by = keySync(a, b); assert(match(shifted(a, by), b) && Math.abs(by) <= 2, a + ' ' + b); assert.equal(match(a, b), match(b, a)); if (match(a, b)) assert.equal(by, 0) }
  assert.equal(keySync(1, 0), -1)
  const s = fresh(), t = 1000, a = songs.findIndex(x => x.key === 23), b = songs.findIndex(x => x.key === 10)
  for (const e of [['d', t, 0, a, 2, 0, 0, 1, 0, 0], ['d', t, 1, b, 0, 0, 0, 1, 0, 0]]) apply(s, e)
  assert.equal(followKey(s, 0, t), null, 'the MASTER follows nobody')
  const e = followKey(s, 1, t)
  assert(valid(e, t)); apply(s, e)
  assert(match(keyAt(s, 1, t), keyAt(s, 0, t)) && kept(s, 1))
  // Without MASTER TEMPO the key goes with the speed: 6 per cent are a semitone.
  apply(s, ['d', t, 0, a, 2, 0, 0, 1.0595, 0, 0]); assert.equal(keyAt(s, 0, t), shifted(23, 1))
  apply(s, keyEvent(t, 0, 1)); assert.equal(keyAt(s, 0, t), 23)
  // Another song begins in its own key; MASTER TEMPO stays on.
  apply(s, ['d', t, 1, a, 0, 0, 0, 1, 0, 0]); assert.deepEqual(s.key[1], [1, 0])
})
test('what comes in: rules for the new events, and states from before', () => {
  const t = 5000, x = more => { const m = { v: 1, ms: 0, bpm: 0, q: 1, pad: -1, k: 0, ...more }; return ['x', t, m.k, m.v, 2, 1, .5, 7, m.ms, m.bpm, m.q, m.pad] }
  for (const e of [x(), x({ ms: 32000 }), x({ bpm: 125.3, q: 0 }), x({ pad: .5 }), x({ k: 13, v: -64 }), ['k', t, 3, 1, -12], ['s', t, COLOR, 6], ['n', t, at.param, 1, 0]]) assert(valid(e, t), JSON.stringify(e))
  for (const e of [x().slice(0, 8), x({ ms: -1 }), x({ ms: 1e6 }), x({ bpm: 5 }), x({ q: 2 }), x({ pad: 2 }), x({ v: -4 }), x({ v: 0 }), ['k', t, 4, 1, 0], ['k', t, 0, 2, 0], ['k', t, 0, 1, 13], ['k', t, 0, 1, .5], ['s', t, COLOR, 7], ['n', t, at.balance + 1, 1, 0]]) assert(!valid(e, t), JSON.stringify(e))
  const old = fresh(); delete old.key; old.mix.length = 27; old.fx = { kind: 12, v: 2, to: 2, on: 1, depth: 1, bands: 7, from: 0 }
  whole(old); assert.equal(old.key.length, 4); assert.equal(old.fx.on, 0); assert.equal(old.mix.length, at.balance + 1)
  const b = new Booth(); b.take({ id: 'a', name: 'A' }, t)
  assert(b.play({ id: 'a' }, [['k', t, 2, 1, 3], x({ pad: 1 })], t)); assert.deepEqual(new Timeline(b.view(t).mix).s.key[2], [1, 3])
})
test('the X-PAD of REVERB darkens or brightens the room, that of MOBIUS makes its tones sharper', () => {
  const noise = Float32Array.from({ length: 65536 }, () => Math.random() - .5), k = n => effects.findIndex(e => e.name === n)
  const bright = (name, pad, begin) => { const d = deck(t => name === 'REVERB' ? noise[Math.floor(t * rate) & 65535] : 0, ['x', 100, k(name), effects[k(name)].first, 2, 1, 1, 7, 0, 0, 1, begin]); play(d, 400); d.line.add([['x', 500, k(name), effects[k(name)].first, 2, 1, 1, 7, 0, 0, 1, pad]]); play(d, 900); if (name === 'REVERB') d.line.add([['d', now(), 0, 0, 0, 0, 0, 1, 0, 0]]); play(d, 60); const x = play(d, 500); return rms(x.map((v, i) => i ? v - x[i - 1] : 0)) / rms(x) }
  const as = bright('REVERB', -1, -1)
  assert(bright('REVERB', .05, -1) < as * .5 && bright('REVERB', .95, -1) > as * 1.3)
  assert(bright('MOBIUS', 1, -1) > bright('MOBIUS', 0, -1) * 1.2)
})
test('BEAT keys and X-PAD', () => {
  const k = n => effects.findIndex(e => e.name === n), s = { ms: 0, bpm: 0, pad: -1 }
  assert.equal(stepped({ ...s, kind: k('ECHO'), v: 1 }, 1, 120), 2)
  assert.equal(stepped({ ...s, kind: k('ECHO'), v: 16 }, 1, 120), 16)
  // From a time between two steps to the next one: 600 ms at 120 are 1.2 beats.
  assert.equal(stepped({ ...s, kind: k('ECHO'), v: 1, ms: 600 }, 1, 120), 2); assert.equal(stepped({ ...s, kind: k('ECHO'), v: 1, ms: 600 }, -1, 120), 1)
  assert.equal(stepped({ ...s, kind: k('REVERB'), v: 37 }, 1, 120), 40)
  assert.equal(stepped({ ...s, kind: k('MOBIUS'), v: 64 }, 1, 120), -64)
  assert.equal(lasts({ ...s, v: .5 }, 120), 250); assert.equal(lasts({ ...s, v: -1, bpm: 100 }, 120), 600)
  assert.equal(padAt({ ...s, kind: k('REVERB'), v: 50, pad: 1 }), 7); assert.equal(padAt({ ...s, kind: k('ROLL'), v: 1 / 16 }), 0); assert.equal(padAt({ ...s, kind: k('ROLL'), v: 1, ms: 300 }), -1)
})
test('whatever is turned and pressed, the sound goes on: no error, no broken number', () => {
  // Always the same dice, so that a fault can be found again.
  let seed = 7
  const dice = () => (seed = seed * 48271 % 2147483647) / 2147483647, any = n => Math.floor(dice() * n)
  const d = deck(t => .3 * Math.sin(TAU * 200 * t) + .2 * Math.sin(TAU * 1300 * t)), alive = []
  for (let n = 0; n < 420; n++) {
    const t = Math.round(now()), i = any(4), kind = any(14), e = effects[kind], o = i < 2 ? ['d', 'h'] : ['D', 'H'], list = [
      ['x', t, kind, e.steps[any(e.steps.length)], any(8), +(dice() < .8), dice(), any(8), dice() < .3 ? 1 + any(2000) : 0, dice() < .3 ? 40 + any(200) : 0, any(2), dice() < .5 ? -1 : dice()],
      ['s', t, COLOR, any(7)], knob(t, at['filter' + 'ABCD'[i]], dice()), knob(t, at.param, dice()), knob(t, at['vol' + 'ABCD'[i]], dice()), keyEvent(t, i, any(2), any(25) - 12),
      [o[0], t, i, 0, any(3), dice() * 9000, any(16), dice() * 3 - 1, any(9), dice() < .3 ? .25 * (1 + any(8)) : 0], [o[1], t, i, dice() < .5 ? null : dice() * 9000],
    ]
    d.line.add([list[any(list.length)]])
    const x = play(d, 28)
    assert(x.every(v => Number.isFinite(v) && Math.abs(v) <= 1), JSON.stringify(d.line.s.fx) + d.line.s.sw)
    alive.push(rms(x) > .002)
  }
  assert(alive.filter(Boolean).length > 200, alive.filter(Boolean).length + '')
})
test('four songs with MASTER TEMPO, colour and an effect: quick enough by far', () => {
  const four = () => deck(t => .3 * Math.sin(TAU * 200 * t) + .2 * Math.sin(TAU * 1300 * t), ['s', 1, COLOR, 2], ...[0, 1, 2, 3].flatMap(i => [[i < 2 ? 'd' : 'D', 2, i, 0, 2, i * 1000, 0, 1.03 + i / 100, 0, 0], keyEvent(3, i, 1), knob(3, at['filter' + 'ABCD'[i]], .8)]), ['x', 3, 13, 4, 2, 1, .5, 7, 0, 0, 1, 1])
  // A busy machine slows one try or another; slow code is slow in all of them. Each try is the same eight seconds.
  let share = Infinity
  for (let k = 0; k < 3 && share >= .3; k++) { const d = four(), t = performance.now(); play(d, 8000); share = Math.min(share, (performance.now() - t) / 8000) }
  console.log('share of one processor: ' + (share * 100).toFixed(1) + '%')
  assert(share < .3)
})
