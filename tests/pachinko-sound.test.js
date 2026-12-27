import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { books, noteAt, tunes } from '../src/pachinko-tunes.js'
import { models } from '../src/pachinko.js'
import { FestivalSound } from '../src/pachinko-sound.js'

// Counts what would be heard instead of making it.
function deaf() {
  const c = { currentTime: 0, sampleRate: 8000, destination: {}, voices: 0 }
  const param = () => ({ value: 0, setValueAtTime(v, t) { assert(Number.isFinite(v) && Number.isFinite(t), 'a number: ' + v + ' at ' + t) }, linearRampToValueAtTime(v, t) { this.setValueAtTime(v, t) }, exponentialRampToValueAtTime(v, t) { this.setValueAtTime(v, t); assert(v > 0) }, setTargetAtTime(v, t) { this.setValueAtTime(v, t) }, cancelScheduledValues() {} })
  const node = more => ({ connect: to => { assert(to, 'connected to something'); return to }, disconnect() {}, gain: param(), frequency: param(), detune: param(), Q: param(), pan: param(), threshold: param(), ratio: param(), start(t) { assert(Number.isFinite(t)); c.voices++ }, stop() {}, ...more })
  for (const n of ['Gain', 'DynamicsCompressor', 'Convolver', 'Oscillator', 'BiquadFilter', 'BufferSource', 'StereoPanner']) c['create' + n] = () => node()
  c.createBuffer = (_n, length) => ({ getChannelData: () => new Float32Array(length) })
  return c
}

test('pachinko sound: every tune is complete and long enough not to tire', () => {
  for (const book of books) for (const [name, t] of Object.entries(book)) {
    assert(t.chords.length <= t.melody.length + 4, name)
    assert(t.melody.every(l => l.length === 8 && l.every(v => v === '.' || v === '-' || +v > 50 && +v < 100)), name)
    assert(t.drums.every(d => d.length === 16), name)
    assert(t.bass.length === 8 && t.chop.length === 16 && t.chords.every(c => c?.length === 4), name)
  }
  const seconds = t => t.melody.length * 240 / t.bpm
  for (const tunes of books) {
    assert(seconds(tunes.calm) > 45, 'the tune heard longest')
    for (const n of ['help', 'rush', 'win', 'seven']) assert(seconds(tunes[n]) > 20, n)
    assert(tunes.calm.level < tunes.rush.level && tunes.calm.level < tunes.win.level, 'a win stands out')
  }
  // Every machine has music of its own for everything, also for its three long pictures.
  models.forEach((m, i) => { for (const n of ['calm', 'help', 'rush', 'win', 'seven', 'reach', ...m.scenes]) assert(books[i][n], m.id + ' ' + n) })
  assert.equal(new Set(books.map(b => JSON.stringify(b.calm.melody))).size, 3)
  assert.deepEqual(noteAt(tunes.calm, 0, 0), { n: 81, long: 2 })
  assert.equal(noteAt(tunes.calm, 0, 1), null)
})

test('pachinko sound: all tunes and calls can be played, and silence is silent', () => {
  const c = deaf(), s = new FestivalSound(c, () => .3)
  for (const no of [0, 1, 2]) for (const name of Object.keys(books[no])) {
    const tunes = books[no]
    s.play('none')
    s.no = no
    s.play(name, { lift: 3 })
    const before = c.voices
    // Twice through, so that the second voices are heard too.
    const end = c.currentTime + tunes[name].melody.length * 480 / tunes[name].bpm
    while (c.currentTime < end) { s.frame(); c.currentTime += .1 }
    assert(c.voices - before > 20, name)
  }
  s.play('none')
  const before = c.voices
  for (let i = 0; i < 20; i++) { s.frame(); c.currentTime += .1 }
  assert.equal(c.voices, before)
  const calls = { shot: [], nail: [300, -120], lost: [], pour: [6], start: [], pocket: [120], hold: ['gold'], turn: [false], stopped: [2], alike: [], creep: [.5], scene: ['fish'], stir: ['fire'], roll: [], miss: ['fire'], hit: ['fish'], again: [2], card: [5], fall: [], herd: [], fanfare: [true], door: [false], round: [2], caught: [8], over: [true], ended: [] }
  for (const [n, a] of Object.entries(calls)) { const v = c.voices; c.currentTime += 3; s[n](...a); assert(c.voices > v, n) }
  for (const no of [0, 1, 2]) for (const n of models[no].scenes) for (const what of ['scene', 'stir', 'miss', 'hit']) { s.no = no; const v = c.voices; c.currentTime += 3; s[what](n); assert(c.voices > v, n + ' ' + what) }
  s.stop()
})

test('pachinko sound: the game asks only for sounds and tunes that exist', async () => {
  const game = await readFile(new URL('../src/pachinko-game.js', import.meta.url), 'utf8'), s = new FestivalSound(deaf(), () => .3)
  const asked = [...game.matchAll(/(?:ui\.sound\?|\bsound)\.(\w+)\(/g)].map(m => m[1])
  assert(asked.length > 20)
  for (const n of asked) assert.equal(typeof s[n], 'function', n)
  for (const [, n] of game.matchAll(/sound\??\.play\('(\w+)'/g)) assert(n === 'none' || tunes[n], n)
})
