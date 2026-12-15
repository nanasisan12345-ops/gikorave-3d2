import { Shuffle } from '../src/shuffle.js'
import { hillLevel, clubLevel, approach } from '../src/audibility.js'
import { radioTracks as radioFiles } from '../src/catalog.js'
import { validateMusic } from '../tools/music.mjs'
import { HillRadio } from '../src/radio.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tracks, Music } from '../src/music.js'
import { playbackHint } from '../src/playback-hint.js'
import { Ambience, soundscape } from '../src/ambience.js'
import { places, roomAt } from '../src/town.js'
import { moves } from '../src/steps.js'

test('autoplay denial, file errors and playback interruptions have separate guidance', () => {
  assert.match(playbackHint({ name: 'NotAllowedError' }), /自動再生.*ボタン/)
  assert.match(playbackHint({ name: 'NotSupportedError' }), /曲ファイル/)
  assert.match(playbackHint({ code: 4 }), /曲ファイル/)
  assert.match(playbackHint({ code: 3 }), /デコード/)
  assert.match(playbackHint({ code: 2 }), /通信/)
  assert.match(playbackHint({ name: 'TimeoutError' }), /タイムアウト/)
})

test('only local disco house and trance MP3s drive the common beat clock', async () => {
  const published = await validateMusic()
  const music = new Music()
  const expected = {
    'disco-house': [123, 121, 126, 126, 126, 125, 126, 124, 125, 126],
    trance: [138, 138, 133, 138, 140, 136, 138, 137],
  }
  for (const [genre, tempos] of Object.entries(expected)) {
    const prefix = 'music/' + genre + '/' + (genre === 'trance' ? 'forest-' : 'laser-')
    for (let i = 1; i <= (genre === 'trance' ? 3 : 5); i++)
      assert.ok(published.has(prefix + i + '.mp3'))
    for (const track of tracks.filter((t) => t.genre === genre)) {
      assert.ok(track.src.startsWith(prefix))
      const number = Number(track.src.slice(prefix.length, -4))
      assert.equal(track.bpm, tempos[number - 1])
    }
  }
  music.audio = { currentTime: 0 }
  music.playing = true
  const seen = new Set()
  for (let i = 0; i < tracks.length; i++) {
    seen.add(music.track.src)
    assert.ok(Object.hasOwn(expected, music.track.genre))
    music.audio.currentTime = 60 / music.track.bpm
    assert.ok(Math.abs(music.beat - 1) < 1e-8)
    music.order.next()
  }
  assert.equal(seen.size, tracks.length)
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
  assert.equal(m.index, tracks.length - 1)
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
  let failure
  m.onError = (error) => (failure = playbackHint(error))
  m.audio.error = { code: 2 }
  m.audio.onerror()
  assert.match(failure, /通信/)
  assert.ok(started[1].paused)
  assert.equal(m.playing, false)
  m.select(tracks.length)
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

test('surf is opt-in, starts at the beach boundary and stays silent on the hill and stairs', () => {
  for (const night of [false, true]) {
    assert.deepEqual(soundscape({ room: 'sea', x: 18, z: -12 }, night), [0, 0, 0])
    for (const { id, x, z } of places)
      assert.equal(soundscape({ room: id, x, z }, night, true)[1], id === 'sea' ? 1 : 0, id)
    for (const [x, z] of [
      [11.2, 14],
      [11.2, -10],
      [13, 3],
      [18, 3],
      [20, -90],
    ]) {
      assert.equal(soundscape({ room: roomAt(x, z), x, z }, night, true)[1], 0)
    }
    assert.equal(soundscape({ room: roomAt(11.21, 14), x: 11.21, z: 14 }, night, true)[1], 1)
  }
  const plaza = { room: 'plaza', x: 0, z: -9 }
  assert.equal(soundscape(plaza, false)[2], 0)
  assert.equal(soundscape(plaza, false, true)[2], 0)
  assert.equal(soundscape(plaza, false, false, true)[2], 0.5)
  assert.equal(soundscape({ ...plaza, z: -14 }, false, false, true)[2], 1)
  assert.equal(soundscape({ ...plaza, room: 'sea' }, false, false, true)[1], 0)
  assert.deepEqual(soundscape({ room: 'inside' }, false), [0, 0, 0])
  assert.deepEqual(soundscape({ room: 'club' }, true), [0, 0, 0])
})

test('leaving immediately cancels the arrival fade even between audio updates', () => {
  const ramps = []
  const gain = {
    value: 0,
    setTargetAtTime() {},
    cancelScheduledValues(time) {
      ramps.push(['cancel', time])
    },
    setValueAtTime() {},
    linearRampToValueAtTime(level, time) {
      ramps.push([level, time])
    },
  }
  const sound = Object.assign(Object.create(Ambience.prototype), {
    c: { currentTime: 0 },
    surfGain: gain,
    waterGain: gain,
    next: 0,
  })
  for (const [time, room] of [
    [0, 'street'],
    [0.01, 'sea'],
    [0.05, 'hill'],
  ]) {
    sound.c.currentTime = time
    sound.update({ room, x: 11, z: 0 }, true, true)
  }
  const beach = { room: 'sea', x: 18, z: -12 }
  sound.c.currentTime = 1
  sound.update(beach, false)
  assert.equal(ramps.length, 4)
  sound.update(beach, false, true)
  sound.update(beach, false, false)
  assert.deepEqual(ramps, [
    ['cancel', 0.01],
    [1, 0.86],
    ['cancel', 0.05],
    [0, 0.11],
    ['cancel', 1],
    [1, 1.85],
    ['cancel', 1],
    [0, 1.06],
  ])
})

test('quiet ambience starts at 15% without changing dance music', () => {
  const m = new Music()
  assert.equal(m.ambientVolume, 0.15)
  assert.equal(m.volume, 0.32)
  m.setAmbience(0)
  assert.equal(m.volume, 0.32)
})

test('walking and waiting never schedule engine or bird sounds, but the clock still chimes on request', () => {
  const notes = []
  const gain = { value: 0.15, setTargetAtTime() {}, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} }
  const sound = Object.assign(Object.create(Ambience.prototype), {
    c: { currentTime: 0, createGain: () => ({ gain, connect() {} }) },
    out: { gain }, surfGain: gain, waterGain: gain, next: 0,
    bellNote(...args) { notes.push(args) },
  })
  const plaza = { room: 'plaza', x: -0.63, z: -6.4 }
  for (const night of [true, false]) {
    for (const room of ['street', 'arcade', 'plaza', 'stairs', 'hill', 'sea', 'club', 'inside']) {
      const player = { ...plaza, room }
      assert.deepEqual(soundscape(player, night), [0, 0, 0])
      for (const step of [1, 5, 15, 40, 120]) {
        sound.c.currentTime += step
        sound.update(player, night, room === 'sea', room === 'plaza')
      }
    }
    assert.deepEqual(notes, [])
    sound.chime({ ...plaza, room: 'street' }, night, '冬')
    assert.deepEqual(notes, [])
    sound.chime(plaza, night, '冬')
    assert.equal(notes.length, night ? 6 : 9)
    assert.equal(notes[0][1], 493.88)
    assert.ok(notes.every(([, hz, duration, level]) => hz > 300 && duration > 0 && level > 0))
    notes.length = 0
  }
})

test('the hill playlist resolves to dedicated MP3 files, separate from the club', async () => {
  assert.ok(radioFiles.length > 0)
  for (const { label, src } of radioFiles) {
    assert.ok(label.trim())
    assert.ok(!tracks.some((track) => track.src === src))
    const audio = await readFile('assets/' + src)
    assert.ok(audio.length > 0)
  }
})

test('hill radio requests music only after starting and ignores stale playback after manual stop', async (t) => {
  const requests = []
  const oldAudio = globalThis.Audio
  globalThis.Audio = class {
    pause() {
      this.paused = true
    }
    removeAttribute() {}
    load() {}
    play() {
      requests.push(this)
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
  const music = new Music()
  music.unlock = () => {}
  music.select(1)
  music.mutedByUser = true
  const states = []
  const radio = new HillRadio(music, (failed) =>
    states.push(failed ? 'error' : radio.playing ? 'playing' : radio.audio ? 'loading' : 'off'),
  )
  assert.equal(requests.length, 0)
  const first = radio.toggle()
  assert.equal(requests.length, 1)
  const staleEnd = requests[0].onended
  radio.toggle()
  requests[0].resolve()
  await first
  staleEnd()
  assert.equal(requests.length, 1)
  assert.ok(requests[0].paused)
  assert.equal(states.at(-1), 'off')
  const playing = radio.toggle()
  requests[1].resolve()
  await playing
  assert.equal(states.at(-1), 'playing')
  assert.ok(requests[1].volume > 0 && requests[1].volume < music.volume)
  radio.setVolume(0)
  assert.equal(requests[1].volume, 0)
  requests[1].onended()
  assert.notEqual(requests[1].src, requests[2].src)
  assert.equal(requests.length, 3)
  assert.equal(requests[2].volume, 0)
  assert.equal(requests[2].src, radio.track.src)
  assert.ok(requests[1].paused)
  const next = radio.next()
  requests[2].reject(new Error('cancelled'))
  requests[3].reject(new DOMException('blocked', 'NotAllowedError'))
  await next
  assert.equal(states.at(-1), 'error')
  assert.match(radio.failure, /自動再生/)
  assert.equal(radio.audio, null)
  assert.equal(music.index, 1)
  assert.equal(music.mutedByUser, true)
})
test('the deck and stage fade continuously on the stairs and through the plaza', () => {
  for (const [level, z, xs] of [
    [hillLevel, 3.25, [2, 5, 8, 10, 12, 14]],
    [clubLevel, -14, [0, -5, -7, -10, -12, -14]],
  ]) {
    const levels = xs.map((x) => level({ x, z, room: roomAt(x, z) }))
    assert.equal(levels[0], 0)
    assert.equal(levels.at(-1), 1)
    assert.ok(levels.slice(1).every((n, i) => n > levels[i]))
    assert.equal(level({ x: xs.at(-1), z, room: 'inside' }), 0)
  }
  for (const point of places) {
    if (point.id !== 'hill' && point.id !== 'stairs') assert.equal(hillLevel(point), 0)
    if (point.id !== 'club') assert.equal(clubLevel(point), 0)
  }
})
test('warps ramp in both directions, reverse smoothly and settle at silence', () => {
  let v = 1
  for (let i = 0; i < 5; i++) v = approach(v, 0, 0.1)
  assert.ok(v > 0 && v < 0.5)
  assert.ok(approach(v, 1, 0.1) > v)
  for (let i = 0; i < 5; i++) v = approach(v, 0, 0.1)
  assert.equal(v, 0)
  for (let i = 0; i < 60; i++) v = approach(v, 1, 1 / 60)
  assert.equal(v, 1)
})

test('stage reads bass and treble independently and skips analysis away from the club', () => {
  const music = new Music()
  let samples = 0
  music.ctx = {
    sampleRate: 48000,
    createAnalyser: () => ({
      frequencyBinCount: 512,
      getByteFrequencyData(bins) {
        samples++
        bins.fill(0)
        bins[1] = 255
        bins[260] = 128
      },
    }),
  }
  music.master = {}
  const outputs = []
  music.connectTrack({
    connect(out) {
      outputs.push(out)
    },
  })
  assert.deepEqual(outputs, [music.master, music.analyser])
  music.playing = true
  music.inside = false
  assert.equal(music.spectrum(), null)
  assert.equal(samples, 0)
  music.inside = true
  const bands = music.spectrum()
  assert.equal(bands.length, 19)
  assert.equal(bands[0], 1)
  assert.equal(bands[7], 0)
  assert.ok(bands[18] > 0.49 && bands[18] < 0.51)
  music.playing = false
  assert.equal(music.spectrum(), null)
  assert.equal(samples, 1)
})
test('both playlists shuffle the first song and avoid repeats even across rounds', () => {
  for (const n of [1, radioFiles.length, tracks.length]) {
    const order = new Shuffle(n, () => 0.999)
    const alt = new Shuffle(n, () => 0)
    if (n > 1) assert.notEqual(order.current, alt.current)
    for (let round = 0; round < 8; round++) {
      const set = new Set()
      for (let i = 0; i < n; i++) {
        const last = order.current
        set.add(last)
        order.next()
        if (n > 1) assert.notEqual(order.current, last)
      }
      assert.equal(set.size, n)
    }
  }
})
test('back follows actual playback and a manual choice leaves the shuffle queue', () => {
  const order = new Shuffle(4, () => 0.999)
  order.pick(2)
  order.next()
  assert.equal(order.current, 1)
  order.previous()
  assert.equal(order.current, 2)
  order.next()
  order.next()
  assert.equal(order.current, 3)
})
