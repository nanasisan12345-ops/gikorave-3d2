// The sound of the DJ booth itself, without a browser: what goes in, what comes out.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Decks, band } from '../src/dj-deck.js'
import { at } from '../src/dj-mix.js'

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
  assert.deepEqual([0, .5, 1].map(band), [0, 1, 1.55])
})
test('the crossfader, the headphones, echo and the clapping of the hall', () => {
  const d = setup(200, 3000)
  d.line.add([...full, run0, ['d', 0, 1, 1, 2, 0, 0, 1, 0, 0], ['m', 0, 0, 0, 0]])
  d.cue = [0, 1]
  play(d, 300)
  const one = play(d, 300)
  assert(rms(one.out) > .1 && rms(one.ears) > .1 && crossings(one.ears) > crossings(one.out) * 5, 'ahead one hears the other record')
  d.line.add([['m', 600, at.echo, 1, 0]])
  play(d, 700)
  d.line.add([['m', 1300, at.echo, 0, 0], ['d', 1300, 0, 0, 0, 0, 0, 1, 0, 0]])
  play(d, 60)
  assert(rms(play(d, 300).out) > .01, 'the echo rings on')
  play(d, 9000)
  assert(rms(play(d, 200).out) < 1e-3)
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
test('quick enough by far', () => {
  const d = setup(200, 300)
  d.line.add([...full, run0, ['d', 0, 1, 1, 2, 0, 0, 1.02, 0, 0]])
  const t = performance.now()
  play(d, 10000)
  const share = (performance.now() - t) / 10000
  assert(share < .25, 'share of the time: ' + share)
  console.log('share of one processor: ' + (share * 100).toFixed(1) + '%')
})
