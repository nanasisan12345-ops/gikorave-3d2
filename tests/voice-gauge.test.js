import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { measure, needle, loud, words } from '../src/voice-gauge.js'
import { english } from '../src/english.js'

const tone = a => Float32Array.from({ length: 2048 }, (_, i) => a * Math.sin(i * .06))
const run = (hand, sound, seconds, how) => { let state; for (let t = 0; t < seconds; t += 1 / 60) state = hand.step(sound, 1 / 60, how); return state }

test('the bar follows how loud the microphone is, from nothing to the top', () => {
  assert.deepEqual(measure(new Float32Array(2048)), { level: 0, cut: false })
  const levels = [.005, .03, .12, .4, .9].map(a => measure(tone(a)).level)
  for (const [i, v] of levels.entries()) assert(v > (levels[i - 1] ?? 0) && v <= 1, levels.join())
  // Talking as usual stays below the red part, and is well to be seen.
  assert(levels[2] > .5 && levels[2] < loud)
  assert(levels[4] > loud)
  assert.equal(measure(tone(1)).cut, true)
})
test('it rises at once, falls slowly, and the mark stays at the loudest for a moment', () => {
  const hand = needle()
  run(hand, { level: .7 }, .2); assert(hand.bar > .69)
  run(hand, { level: 0 }, .1); assert(hand.bar > .5 && hand.bar < .7); assert(hand.mark > .69)
  run(hand, { level: 0 }, 2.5); assert.equal(hand.bar, 0); assert(hand.mark < .05)
})
test('the word below says what is wrong, and a pause in talking is no fault', () => {
  const silent = { level: 0 }, voice = { level: .6 }
  assert.equal(run(needle(), silent, 4), 'fine')
  assert.equal(run(needle(), silent, 6), 'nothing')
  const hand = needle()
  assert.equal(run(hand, voice, 1), 'fine')
  assert.equal(run(hand, silent, 6), 'quiet')
  assert.equal(run(hand, voice, .1), 'fine')
  assert.equal(run(hand, { level: .95 }, .1), 'loud')
  assert.equal(run(hand, voice, .5), 'loud')
  assert.equal(run(hand, voice, 1), 'fine')
  assert.equal(run(hand, voice, 1, { muted: true }), 'muted')
  assert.equal(hand.bar, 0)
  // While the sound of the page has not begun nothing can be said about the microphone.
  assert.equal(run(needle(), silent, 9, { running: false }), 'fine')
})
test('the gauge is above the part that can be folded away, and speaks both languages', () => {
  const page = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8')
  assert(page.indexOf('id="voice"') > page.indexOf('id="liveToggle"') && page.indexOf('id="voice"') < page.indexOf('id="liveBody"'))
  for (const w of [...Object.values(words), '自分の声の大きさ']) assert.notEqual(english(w), w, w)
  // The voice is never sent to the loudspeakers of whoever talks.
  assert.doesNotMatch(readFileSync(new URL('../src/voice-gauge.js', import.meta.url), 'utf8'), /destination/)
})
