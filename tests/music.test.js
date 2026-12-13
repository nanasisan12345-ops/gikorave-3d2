import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tracks, Music } from '../src/music.js'
import { soundscape } from '../src/ambience.js'
import { moves } from '../src/steps.js'

test('club catalog matches the pinned dance tracks only', async () => {
  const { source } = JSON.parse(await readFile('tools/dance-library.json', 'utf8'))
  assert.equal(tracks.length, 28)
  assert.equal(tracks[0].label, 'TIDAL BREAK')
  assert.deepEqual(
    tracks
      .slice(1)
      .map((x) => x.src)
      .sort(),
    Object.keys(source)
      .map((id) => 'music/' + id + '.mp3')
      .sort(),
  )
  assert.ok(tracks.every((t) => t.bpm > 0 && !t.src?.includes('ambient')))
  assert.equal(new Set(tracks.map((t) => t.label)).size, 28)
  assert.ok(moves.includes('パラパラ') && moves.includes('ブレイクダンス'))
})

test('a slow track cannot restart after selecting the next song or leaving', async (t) => {
  const oldAudio = globalThis.Audio
  const started = []
  globalThis.Audio = class {
    currentTime = 12
    pause() {
      this.paused = true
    }
    removeAttribute() {}
    load() {}
    play() {
      started.push(this)
      return new Promise((resolve, reject) => {
        this.resolve = resolve
        this.reject = reject
      })
    }
  }
  t.after(() => {
    if (oldAudio) globalThis.Audio = oldAudio
    else delete globalThis.Audio
  })
  const m = new Music()
  m.ctx = {}
  m.unlock = () => {}
  m.inside = true
  m.select(-1)
  assert.equal(m.index, 27)
  const a = m.play()
  m.select(2)
  const b = m.play()
  assert.ok(started[0].paused)
  started[0].reject(new Error('Abort'))
  await a
  assert.ok(m.loading)
  started[1].resolve()
  await b
  assert.equal(m.beat, m.track.bpm / 5)
  m.setVolume(0)
  assert.equal(m.audio.volume, 0)
  m.stop()
  assert.ok(started[1].paused)
  assert.equal(m.playing, false)
  m.select(28)
  assert.equal(m.index, 0)
  m.select(3)
  const c = m.play()
  m.inside = false
  m.stop()
  started[2].resolve()
  await c
  assert.equal(m.playing, false)
  assert.equal(m.loading, false)
})

test('coastal approach crossfades smoothly, fountains are local and the club is isolated', () => {
  const street = (x) => soundscape({ room: x > 11.2 ? 'sea' : 'street', x, z: 14 }, false)
  const mix = street(12)
  assert.ok(mix[0] > 0 && mix[1] > 0)
  assert.equal(street(0)[1], 0)
  assert.equal(street(21)[0], 0)
  assert.ok(soundscape({ room: 'plaza', x: 0, z: -9 }, false)[2] > 0)
  assert.ok(soundscape({ room: 'inside' }, false)[0] < street(0)[0])
  assert.deepEqual(soundscape({ room: 'club' }, true), [0, 0, 0, 0])
})
