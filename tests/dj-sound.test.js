// The sound of the DJ booth itself, without a browser: what goes in, what comes out.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Decks } from '../src/dj-deck.js'
import { LIMITER, at, band, knob } from '../src/dj-mix.js'
import { amount, effects } from '../src/dj-fx.js'

const rate = 44100, block = 128
const close = (a, b, d, text) => assert(Math.abs(a - b) <= d, (text ?? '') + ' ' + a + ' ' + b)
function record(hz, { click = false, long = 20 } = {}) {
  const l = Int16Array.from({ length: rate * long }, (_, i) => click ? (i % (rate / 2) < 40 ? 24000 : 0) : Math.sin(i / rate * hz * 2 * Math.PI) * 16000)
  return { rate, l, r: l, gain: 1, lag: 0, grid: Float64Array.from({ length: long * 2 }, (_, i) => i * 500) }
}
let f = 0
function play(d, ms) {
  const n = Math.round(ms / 1000 * rate / block), out = new Float32Array(n * block), ears = new Float32Array(n * block)
  for (let i = 0; i < n; i++, f += block) { const a = [0, 1, 2, 3].map(() => new Float32Array(block)); d.run(f, ...a); out.set(a[0], i * block); ears.set(a[2], i * block) }
  return { out, ears }
}
const now = () => f / rate * 1000
const rms = (x, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / (b - a)) }
const jumpiest = x => { let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); return m }
const crossings = x => { let n = 0; for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) n++; return n }
function setup(hz, more) { f = 0; const d = new Decks(rate); d.clock = 0; d.songs.set(0, record(hz)); d.songs.set(1, record(more ?? hz)); return d }
const run0 = ['d', 0, 0, 0, 2, 0, 0, 1, 0, 0], full = [['m', 0, at.volA, 1, 0], ['m', 0, at.volB, 1, 0]]

test('a record plays at its pitch, a faster one higher, a standing one is silent', () => {
  const d = setup(440)
  d.line.add([...full, run0])
  close(crossings(play(d, 1000).out), 440, 3)
  d.line.add([['d', 1000, 0, 0, 2, 1000, 0, 1.1, 0, 0]])
  close(crossings(play(d, 1000).out), 484, 3)
  d.line.add([['d', 2000, 0, 0, 0, 2100, 0, 1, 0, 0]])
  play(d, 200)
  assert(rms(play(d, 200).out) < 1e-5)
})
test('jumps, loops and scratches make no click', () => {
  const d = setup(300)
  d.line.add([...full, run0])
  const calm = jumpiest(play(d, 500).out)
  d.line.add([['d', 510, 0, 0, 2, 7013, 0, 1, 0, 0], ['d', 700, 0, 0, 2, 7200, 0, 1, 7200, 125.3]])
  const loop = jumpiest(play(d, 900).out)
  assert(loop < calm * 1.6, loop / calm + '')
  for (let t = 1400; t < 2000; t += 16) d.line.add([['h', t, 0, 9000 + 70 * Math.sin((t - 1400) / 60)]])
  d.line.add([['h', 2000, 0, null]])
  const s = play(d, 900).out
  assert(jumpiest(s) < calm * 3 && rms(s) > .02, jumpiest(s) / calm + ' ' + rms(s))
})
test('a record turned back by hand is the song backwards, not noise, however late the hand is told', () => {
  const hz = 440, rate = 48000
  for (const [turns, late] of [[.55, 6], [.55, 45], [1.6, 45], [.55, 200]]) {
    const d = setup(hz), sent = []
    d.line.add([...full, ['d', 0, 0, 0, 2, 20000, 0, 1, 0, 0]])
    // A hand on a wheel of 72 pixels, told every 16.7 ms, a little unevenly.
    for (let k = 0, t = 400; t < 1600; k++, t += 16.7) sent.push([t + late + k * 7 % 6, ['h', Math.round(t + k * 5 % 3), 0, Math.round((20400 - turns * 1.8 * (t - 400)) * 10) / 10]])
    const l = new Float32Array(block), r = new Float32Array(block), a = new Float32Array(block), b = new Float32Array(block), out = []
    let still = 0, count = 0
    for (let f = 0; f < 1.55 * rate; f += block) {
      const t = f / rate * 1000
      while (sent.length && sent[0][0] <= t) d.line.add([sent.shift()[1]])
      l.fill(0); r.fill(0); a.fill(0); b.fill(0)
      d.run(f, l, r, a, b)
      if (t > 900) { out.push(...l); count++; if (d.d[0].step >= -.2 * turns * 1.8 * 1000 / rate) still++ }
    }
    assert(still < count * .02, 'it runs back all the time: ' + still + ' of ' + count)
    // How much of the sound is the tone it should be, within 5 %.
    const want = hz * turns * 1.8, N = 4096
    let near = 0, all = 0
    for (let k = 0; k + N < out.length; k += N) for (let f = 40; f < 6000; f += rate / N) {
      let re = 0, im = 0
      for (let i = 0; i < N; i += 2) { const w = (.5 - .5 * Math.cos(2 * Math.PI * i / N)) * out[k + i], p = 2 * Math.PI * f * i / rate; re += w * Math.cos(p); im += w * Math.sin(p) }
      all += re * re + im * im
      if (Math.abs(f - want) < Math.max(24, want * .05)) near += re * re + im * im
    }
    assert(near / all > .75, turns + ' turns, told ' + late + ' ms late: ' + near / all)
  }
})
test('the bass goes when it is turned down, the rest stays; the filter does it by one knob', () => {
  for (const [hz, knob, v, least, most] of [[60, at.lowA, 0, 0, .01], [1000, at.lowA, 0, .9, 1.1], [6000, at.highA, 0, 0, .04], [900, at.midA, 0, 0, .05], [60, at.filterA, 1, 0, .02], [8000, at.filterA, 0, 0, .05], [8000, at.filterA, 1, .8, 1.4], [440, at.filterA, .5, .97, 1.03]]) {
    const d = setup(hz)
    d.line.add([...full, run0])
    play(d, 300)
    const before = rms(play(d, 400).out)
    d.line.add([['m', 700, knob, v, 0]])
    play(d, 600)
    const after = rms(play(d, 400).out) / before
    assert(after >= least && after <= most, hz + ' Hz knob ' + knob + ': ' + after)
  }
  // ISO: gone at the left end. EQ: 26 dB less. To the right 6 dB more.
  close(band(1, 0), 2, .01); assert.equal(band(0, 0), 0); close(band(0, 2), .05, .001); assert.equal(band(.5, 2), 1)
})
test('TRIM, MASTER LEVEL and the switches of the mixer', () => {
  const heardWith = (...list) => { const d = setup(400); d.line.add([...full, run0, ...list]); play(d, 500); return [rms(play(d, 400).out), d] }, [as] = heardWith(['m', 0, at.volA, .5, 0]), base = ['m', 0, at.volA, .5, 0], db = v => 20 * Math.log10(v / as)
  close(db(heardWith(base, knob(0, at.trimA, 1))[0]), 9, .6, 'TRIM 9 dB')
  assert(heardWith(base, knob(0, at.trimA, 0))[0] < 1e-4 && heardWith(base, knob(0, at.master, 0))[0] < 1e-4)
  close(db(heardWith(base, knob(0, at.master, .36))[0]), -12, .3, 'MASTER')
  // The curves of the channel fader at half: late, even, early.
  const curve = c => heardWith(base, ['s', 0, 1, c])[0]
  assert(curve(0) < curve(1) * .4 && curve(2) > curve(1) * 1.8)
  // The crossfader a little beside its end, and THRU.
  const cross = (v, ...l) => heardWith(base, ['m', 0, 0, v, 0], ...l)[0]
  assert(cross(.8, ['s', 0, 2, 0]) > as * .95 && cross(.8, ['s', 0, 2, 2]) < as * .35 && cross(.5, ['s', 0, 2, 2]) < as * .75)
  assert(cross(1) < 1e-4 && cross(1, ['s', 0, 3, 1]) > as * .95 && cross(1, ['s', 0, 3, 2]) > as * .95 && cross(0, ['s', 0, 3, 2]) < 1e-4)
  // SOUND COLOR FX off: the colour knob does nothing.
  assert(cross(0, ['m', 0, at.filterA, .1, 0], ['s', 0, 5, 0]) > as * .9)
  // Too loud: it never goes beyond full, and the CLIP lamp knows.
  const [, loud] = heardWith(['m', 0, at.volA, 1, 0], knob(0, at.trimA, 1), knob(0, at.master, 1))
  assert(loud.over > .1 && heardWith(base)[1].over < .01 && play(loud, 300).out.every(v => Math.abs(v) <= 1))
})
test('backwards, running down, and the sound of a paused CD player', () => {
  // A song that goes up in pitch: backwards it goes down.
  const d = setup(400), up = Int16Array.from({ length: rate * 20 }, (_, i) => { const t = i / rate; return Math.sin(2 * Math.PI * (200 * t + 20 * t * t)) * 16000 })
  d.songs.get(0).l = d.songs.get(0).r = up
  d.line.add([...full, ['d', 0, 0, 0, 2, 10000, 0, -1, 0, 0]])
  const calm = play(d, 500).out, a = crossings(play(d, 1000).out), b = crossings(play(d, 1000).out)
  assert(a > b + 30 && b > 300, a + ' ' + b)
  // PAUSE in VINYL mode: lower and lower, then still, without a click.
  const s = setup(400)
  s.line.add([...full, run0, ['d', 1000, 0, 0, 0, 1400, 0, 1, 0, 0, 800]])
  play(s, 1000)
  const down = play(s, 400).out, end = play(s, 420).out
  assert(crossings(down) < 135 && crossings(down) > 100 && crossings(end) < 60, crossings(down) + ' ' + crossings(end))
  assert(jumpiest(down) < jumpiest(calm) * 2.2)
  play(s, 200); assert(rms(play(s, 200).out) < 1e-5)
  // In CDJ mode the spot goes on sounding, until CUE or PLAY.
  const c = setup(400)
  c.line.add([...full, run0, ['d', 1000, 0, 0, 0, 1000, 0, 1, 0, 0, -1]])
  play(c, 1200); const on = play(c, 2000).out
  assert(rms(on) > .1 && jumpiest(on) < jumpiest(calm) * 3, rms(on) + '')
  c.line.add([['d', 3300, 0, 0, 0, 1000, 0, 1, 0, 0]]); play(c, 300); assert(rms(play(c, 200).out) < 1e-5)
})
test('the crossfader, the headphones and the clapping of the hall', () => {
  const d = setup(200, 3000)
  d.line.add([...full, run0, ['d', 0, 1, 1, 2, 0, 0, 1, 0, 0], ['m', 0, 0, 0, 0]])
  d.cue = [0, 1]
  play(d, 300)
  const one = play(d, 300)
  assert(rms(one.out) > .1 && rms(one.ears) > .1 && crossings(one.ears) > crossings(one.out) * 5, 'ahead one hears the other record')
  d.line.add([['d', 600, 0, 0, 0, 0, 0, 1, 0, 0]])
  play(d, 300)
  const after = i => { d.line.add([['f', now() + 20, i]]); const p = play(d, 500).out; play(d, 1000); assert(p.every(v => Math.abs(v) <= 1)); return rms(p) }
  assert(after(0) > .02)
  // Pages from before the horn, laser and cat were taken away may still send them.
  for (const i of [1, 2, 3]) assert(after(i) < 1e-3, 'pad ' + i)
})
test('two different songs beat together, and a wrong clock is only led, never torn', () => {
  f = 0
  const d = new Decks(rate), a = record(0, { click: true }), b = record(0, { click: true })
  // The second one is slower: a click every 0.6 seconds.
  b.l = b.r = Int16Array.from({ length: rate * 20 }, (_, i) => i % Math.round(rate * .6) < 40 ? 24000 : 0)
  b.grid = Float64Array.from({ length: 33 }, (_, i) => i * 600)
  d.songs.set(0, a); d.songs.set(1, b); d.clock = 0
  d.line.add([...full, ['c', 0, 0, 110, 110, 0], ['d', 0, 0, 0, 1, 0, 0, 1, 0, 0], ['d', 0, 1, 1, 1, 0, 3, 1, 0, 0]])
  const { out } = play(d, 6000), clicks = []
  for (let i = 1; i < out.length; i++) if (Math.abs(out[i]) > .3 && (!clicks.length || i - clicks.at(-1) > 6000)) clicks.push(i)
  for (let i = 2; i < clicks.length; i++) close((clicks[i] - clicks[i - 1]) / rate * 1000, 60000 / 110, 1.5, 'click ' + i)
  assert(clicks.length >= 10)
  const g = d.gap
  d.clock = 30
  play(d, 1000)
  assert(d.gap > g + .02 && d.gap < 1.3, d.gap + '')
  d.clock = 500
  assert.equal(d.gap, 500)
})
const kind = name => effects.findIndex(e => e.name === name), fx = (t, name, more = {}) => { const m = { v: effects[kind(name)].first, to: 2, on: 1, depth: 1, bands: 7, ms: 0, bpm: 0, q: 1, pad: -1, ...more }; return ['x', t, kind(name), m.v, m.to, m.on, m.depth, m.bands, m.ms, m.bpm, m.q, m.pad] }
const clock = ['c', 0, 0, 120, 120, 0]
test('all fourteen effects change the sound while they are on, and leave it alone afterwards', () => {
  assert.deepEqual(effects.map(e => e.name), ['DELAY', 'ECHO', 'PING PONG', 'SPIRAL', 'HELIX', 'REVERB', 'FLANGER', 'PHASER', 'FILTER', 'TRIPLET FILTER', 'TRANS', 'ROLL', 'TRIPLET ROLL', 'MOBIUS'])
  for (const e of effects) {
    const make = list => { const d = setup(330); d.songs.get(0).l = d.songs.get(0).r = Int16Array.from({ length: rate * 40 }, (_, i) => (Math.sin(i / rate * 330 * 2 * Math.PI) * (.4 + .6 * Math.exp(-(i % (rate / 2)) / 4000)) + .3 * Math.sin(i / rate * 1870 * 2 * Math.PI)) * 9000); d.line.add([...full, ['s', 0, LIMITER, 0], clock, run0, ...list]); return d }
    const dry = play(make([]), 24000).out, v = e.steps.includes(.5) && e.first === 1 ? { v: .5 } : {}, d = make([fx(2000, e.name, v), fx(4600, e.name, { ...v, on: 0 })]), wet = play(d, 24000).out, diff = wet.map((v, i) => v - dry[i]), s = ms => Math.floor(ms / 1000 * rate)
    assert(rms(diff, 0, s(1990)) < 1e-6, e.name + ' does nothing before')
    assert(rms(diff, s(2600), s(4500)) > .02, e.name + ' is heard: ' + rms(diff, s(2600), s(4500)))
    assert(rms(diff, s(22500), s(23900)) < 1e-4, e.name + ' has gone: ' + rms(diff, s(22500), s(23900)))
    assert(wet.every(v => Number.isFinite(v) && Math.abs(v) <= 1), e.name)
    const tail = rms(diff, s(4700), s(5000))
    assert(['DELAY', 'ECHO', 'PING PONG', 'SPIRAL', 'REVERB'].includes(e.name) ? tail > .003 : tail < 1e-4, e.name + ' afterwards ' + tail)
  }
})
test('delay and rolls keep to the beat, TIME and TAP go beside it, turned down nothing is heard', () => {
  const clicks = () => { const d = setup(0); d.songs.set(0, record(0, { click: true })); d.line.add([...full, clock, run0]); return d }, peaks = x => { const p = []; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > .12 && (!p.length || i - p.at(-1) > 2000)) p.push(i); return p.map(i => Math.round(i / rate * 1000)) }
  let d = clicks()
  d.line.add([fx(1900, 'DELAY', { v: .5 })])
  // Clicks lie on every beat (500 ms); the delay puts one between.
  let p = peaks(play(d, 4000).out).filter(t => t > 2200)
  for (let i = 1; i < p.length; i++) close(p[i] - p[i - 1], 250, 6, 'delay')
  d = clicks()
  d.line.add([fx(2030, 'ROLL', { v: .25 })])
  // Pressed a little late: the piece still begins on the beat, so the clicks come every quarter of it.
  p = peaks(play(d, 4000).out).filter(t => t > 2060)
  assert(p.length > 12)
  for (let i = 1; i < p.length; i++) close(p[i] - p[i - 1], 125, 6, 'roll')
  // Three in one beat; TIME set to 200 ms; a tempo tapped at 100: a quarter of its beat is 150 ms.
  for (const [name, more, gap] of [['TRIPLET ROLL', { v: 1 / 3 }, 166.7], ['ROLL', { v: 1, ms: 200 }, 200], ['ROLL', { v: .25, bpm: 100 }, 150]]) {
    d = clicks()
    d.line.add([fx(2005, name, more)])
    p = peaks(play(d, 4000).out).filter(t => t > 2200)
    assert(p.length > 7, name + ' ' + p)
    for (let i = 1; i < p.length; i++) close(p[i] - p[i - 1], gap, 8, name + ' ' + JSON.stringify(more))
  }
  // Without QUANTIZE the piece begins where the key went down: pressed just after a click there is none in it.
  d = clicks()
  d.line.add([fx(2100, 'ROLL', { v: .25, q: 0 })])
  assert.equal(peaks(play(d, 4000).out).filter(t => t > 2110).length, 0)
  d = clicks()
  d.line.add([fx(1900, 'DELAY', { ms: 130 })])
  p = peaks(play(d, 3000).out).filter(t => t > 2200)
  assert(p.some((t, i) => i && Math.abs(t - p[i - 1] - 130) < 6), 'DELAY by TIME ' + p)
  d = setup(400)
  d.line.add([...full, clock, run0])
  const dry = rms(play(d, 1000).out, 20000)
  for (const e of effects) { d.line.add([fx(now(), e.name, { depth: 0 })]); play(d, 600); close(rms(play(d, 500).out), dry, .012, e.name + ' turned down') }
})
test('an effect can be kept to one record and to the lows, mids or highs', () => {
  // Trans over sixteen beats is shut in its second part: only what it takes hold of falls silent.
  const cut = (hz, more) => { const d = setup(hz); d.line.add([...full, clock, run0, fx(500, 'TRANS', { v: 16, depth: .5, ...more })]); play(d, 6000); return rms(play(d, 300).out) }
  assert(cut(60, { bands: 1 }) < .03 && cut(60, { bands: 6 }) > .15, 'lows')
  assert(cut(8000, { bands: 4 }) < .03 && cut(8000, { bands: 3 }) > .15, 'highs')
  assert(cut(300, { to: 0 }) < .01 && cut(300, { to: 1 }) > .2, 'one side')
})
test('changing effects makes no click', () => {
  const d = setup(200)
  d.line.add([...full, clock, run0])
  const calm = jumpiest(play(d, 500).out)
  let t = 600
  for (const [i, e] of effects.entries()) if (!['TRANS'].includes(e.name)) { d.line.add([fx(t, e.name, { depth: .6, to: i % 2 ? 2 : 0 })]); t += 330 }
  d.line.add([fx(t, 'ROLL', { v: .25 }), fx(t + 300, 'ROLL', { v: .125 }), fx(t + 600, 'TRIPLET ROLL', { v: 2 / 3 }), fx(t + 900, 'ECHO', { on: 0 })])
  const s = jumpiest(play(d, t + 1500).out)
  assert(s < calm * 5, s / calm + '')
})
test('names for the display', () => {
  assert.deepEqual([['ECHO', .75], ['ECHO', .0625], ['ECHO', 8], ['ECHO', 2 / 3], ['REVERB', 60], ['TRIPLET ROLL', 1 / 12], ['TRIPLET ROLL', 4], ['MOBIUS', -.5], ['MOBIUS', -64]].map(([n, v]) => amount(kind(n), v)), ['3/4', '1/16', '8', '2/3', '60%', '1/12', '12/3', '−1/2', '−64'])
  for (const e of effects) assert(e.steps.includes(e.first) && e.pad.length === 8 && (e.free || e.pad.every(v => e.steps.includes(v))), e.name)
})
test('quick enough by far', () => {
  // A busy machine slows one try or another; slow code is slow in all of them. Each try is the same ten seconds.
  let share = Infinity
  for (let k = 0; k < 3 && share >= .25; k++) {
    const d = setup(200, 300)
    d.line.add([...full, run0, ['d', 0, 1, 1, 2, 0, 0, 1.02, 0, 0], clock, fx(0, 'REVERB', { bands: 3 })])
    const t = performance.now()
    play(d, 10000)
    share = Math.min(share, (performance.now() - t) / 10000)
  }
  assert(share < .25, 'share of the time: ' + share)
  console.log('share of one processor: ' + (share * 100).toFixed(1) + '%')
})
