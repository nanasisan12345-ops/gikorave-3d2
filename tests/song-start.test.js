import test from 'node:test'
import assert from 'node:assert/strict'
import { AudioRecovery } from '../src/audio-recovery.js'
import { VenueSync, alignAudio } from '../src/venue-sync.js'
import { forget } from '../src/track-source.js'

// A player as Chrome has it: while it loads it says `waiting`, and in a file from a host without
// range requests every jump ends at the beginning.
class Player extends EventTarget {
  paused = true; readyState = 0; seeking = false; time = 0; landings = []; ranged = false
  get seekable() { return this.readyState ? { length: 1, end: () => this.ranged || this.src.startsWith('blob:') ? 300 : 0 } : { length: 0 } }
  get currentTime() { return this.time }
  set currentTime(t) { this.time = !this.readyState || this.seekable.end() >= t ? t : 0; this.landings.push(this.time) }
  pause() { this.paused = true }
  play() {
    this.paused = false
    this.dispatchEvent(new Event('waiting'))
    return new Promise(done => { this.load = () => { this.readyState = 4; if (this.seekable.end() < this.time) { this.time = 0; this.landings.push(0) } done() } })
  }
}
const settle = () => new Promise(r => setImmediate(r)), zero = Date.UTC(2027, 0, 1)
function setup(t, status) {
  forget()
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: zero })
  const calls = [], freed = [], old = Object.getOwnPropertyDescriptor(globalThis, 'location')
  Object.defineProperty(globalThis, 'location', { value: { protocol: 'https:' }, configurable: true })
  t.mock.method(globalThis, 'fetch', async (src, o) => { calls.push([src, o.headers.Range]); if (!status) throw Error('offline'); return { status, ok: true, body: { cancel: async () => {} }, blob: async () => new Blob(['x']) } })
  t.mock.method(URL, 'createObjectURL', () => 'blob:song')
  t.mock.method(URL, 'revokeObjectURL', u => freed.push(u))
  t.after(() => old ? Object.defineProperty(globalThis, 'location', old) : delete globalThis.location)
  let at = 90, changed = 0
  const channel = { position: () => at + (Date.now() - zero) / 1000, cue: a => alignAudio(a, channel.position(), .15), change: () => changed++ }
  const audio = new Player(), recovery = new AudioRecovery(audio, channel, null, () => false, () => {}, 'bar/song.mp3')
  const pass = async ms => { for (let n = 0; n < ms; n += 50) { t.mock.timers.tick(50); if (!audio.paused && audio.readyState > 2) audio.time += .05; await settle() } }
  return { audio, recovery, channel, calls, freed, pass, join: n => { at = n }, changed: () => changed }
}

test('a song joined in the middle starts once at the shared place, also from a host that cannot range', async t => {
  const { audio, recovery, channel, calls, freed, pass } = setup(t, 200)
  const started = recovery.play()
  await settle(); await settle()
  assert.deepEqual(calls, [['bar/song.mp3', 'bytes=0-0']])
  assert.equal(audio.src, 'blob:song')
  audio.load()
  await started
  await pass(6000)
  assert.equal(audio.landings.length, 1, 'one jump and no second: ' + audio.landings)
  assert.ok(Math.abs(audio.time - channel.position()) < .1)
  recovery.dispose()
  assert.deepEqual(freed, ['blob:song'])
})
test('a slow start is no interruption: nothing jumps back while the browser is loading', async t => {
  const { audio, recovery, pass } = setup(t, 206)
  audio.ranged = true
  const started = recovery.play()
  await settle(); await settle()
  assert.equal(audio.src, 'bar/song.mp3')
  await pass(500)
  audio.load()
  await started
  await pass(5000)
  assert.equal(audio.landings.length, 1)
  // Later the line falters for a moment. The browser goes on by itself.
  audio.readyState = 2
  audio.dispatchEvent(new Event('waiting'))
  await pass(300)
  audio.readyState = 4
  await pass(3000)
  assert.equal(audio.landings.length, 1)
  assert.equal(recovery.syncTarget, audio)
})
test('from its beginning a song is streamed; once it has fallen behind it is loaded anew, not rewound', async t => {
  const { audio, recovery, channel, calls, pass, join, changed } = setup(t, 200)
  join(.1)
  const started = recovery.play()
  assert.equal(audio.src, 'bar/song.mp3')
  audio.load()
  await started
  await pass(4000)
  assert.equal(calls.length, 0)
  assert.equal(changed(), 0)
  join(9)
  const before = audio.landings.length
  assert.equal(alignAudio(recovery.syncTarget, channel.position()), false)
  assert.equal(audio.landings.length, before)
})
test('without the file in hand it plays on where it is, and nobody asks for it again and again', async t => {
  const { audio, recovery, channel, pass, changed } = setup(t, 0)
  const started = recovery.play()
  await settle(); await settle()
  audio.load()
  await started
  await pass(5000)
  assert.equal(alignAudio(audio, channel.position()), undefined)
  assert.equal(changed(), 0)
  assert.ok(audio.time > 4)
})
test('the programme loads the song anew when a jump is out of reach', () => {
  const sync = new VenueSync()
  let n = 0
  for (const c of Object.values(sync.channels)) { c.audio = () => undefined; c.change = () => {} }
  const bar = sync.channels.bar, audio = { currentTime: 0, seekable: { length: 1, end: () => 0 } }
  bar.song = { ...bar.song, start: Date.now() - 30000 }
  bar.audio = () => audio
  bar.change = () => n++
  sync.start()
  sync.stop()
  assert.equal(n, 1)
  assert.equal(audio.currentTime, 0)
})
