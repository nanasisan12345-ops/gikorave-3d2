import test from 'node:test'
import assert from 'node:assert/strict'
import { Music } from '../src/music.js'
import { HillRadio } from '../src/radio.js'
import { VenueSync, alignAudio } from '../src/venue-sync.js'

class Media extends EventTarget {
  paused = true
  readyState = 4
  time = 0
  starts = []
  seeks = []
  get currentTime() { return this.time }
  set currentTime(time) {
    this.time = time
    this.seeks.push(time)
  }
  async play() {
    this.starts.push(this.time)
    if (this.refusal) throw new DOMException('denied', this.refusal)
    this.paused = false
  }
  pause() {
    this.paused = true
    this.dispatchEvent(new Event('pause'))
  }
  load() {}
  removeAttribute() {}
}

class Context extends EventTarget {
  state = 'running'
  tries = 0
  change(state) {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
  async resume() {
    this.tries++
    if (this.blocked) throw new DOMException('denied', 'NotAllowedError')
    this.change('running')
  }
}

function setup(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: Date.UTC(2026, 11, 16, 7) })
  t.mock.method(performance, 'now', () => Date.now())
  const devices = new EventTarget()
  const globals = { window: new EventTarget(), document: new EventTarget(), navigator: { mediaDevices: devices }, Audio: Media }
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original)
      else delete globalThis[key]
    })
  }
  const { channels } = new VenueSync()
  const club = new Music(channels.club)
  const hill = new HillRadio(club, () => {}, channels.hill)
  club.inside = true
  const ctx = club.ctx = new Context()
  t.after(() => { club.stop(); hill.stop() })
  const tick = async ms => {
    t.mock.timers.tick(ms)
    await new Promise(resolve => setImmediate(resolve))
  }
  return { club, hill, ctx, devices, tick }
}

test('the stage follows advancing audio, then the programme after half a second without progress', async t => {
  const { club, ctx, tick } = setup(t)
  await club.play()
  const a = club.audio
  const beat = time => time * club.track.bpm / 60
  const shared = () => beat(club.channel.position())
  a.time -= 0.3
  assert.equal(club.beat, shared())
  a.time += 0.05
  assert.equal(club.beat, beat(a.time))
  await tick(490)
  assert.equal(club.beat, beat(a.time))
  await tick(10)
  assert.equal(club.beat, shared())
  const previous = club.beat
  await tick(100)
  assert.ok(club.beat > previous)
  assert.equal(club.beat, shared())
  for (const [key, bad] of [['paused', true], ['seeking', true], ['readyState', 2], ['time', a.time + 10]]) {
    a.time = club.channel.position() - 0.1
    void club.beat
    a.time += 0.01
    assert.equal(club.beat, beat(a.time))
    const good = a[key]
    a[key] = bad
    assert.equal(club.beat, shared(), key)
    a[key] = good
  }
  for (const state of ['suspended', 'interrupted']) {
    ctx.change(state)
    await tick(50)
    assert.equal(club.beat, shared())
  }
})

for (const signal of ['pause', 'waiting', 'stalled', 'suspended', 'interrupted', 'devicechange', 'sinkchange']) {
  test(signal + ' resumes both venues at their own live position, then normal drift tolerance applies', async t => {
    const { club, hill, ctx, devices, tick } = setup(t)
    await Promise.all([club.play(), hill.play()])
    const sources = [club, hill]
    if (signal === 'devicechange') devices.dispatchEvent(new Event(signal))
    else if (signal === 'sinkchange') ctx.dispatchEvent(new Event(signal))
    else if (['suspended', 'interrupted'].includes(signal)) ctx.change(signal)
    else for (const { audio } of sources) {
      if (signal === 'pause') audio.pause()
      else audio.dispatchEvent(new Event(signal))
    }
    for (const { audio } of sources) audio.seeks.length = 0
    await tick(2500)
    assert.ok(ctx.tries > 0)
    for (const { audio, channel, recovery } of sources) {
      assert.equal(audio.starts.length, 2)
      assert.equal(audio.starts.at(-1), channel.position())
      assert.deepEqual(audio.seeks, [channel.position()])
      assert.equal(recovery.syncTarget, audio)
      alignAudio(recovery.syncTarget, channel.position() + 0.75)
      assert.equal(audio.seeks.length, 1)
    }
    window.dispatchEvent(new Event('click'))
    await tick(5000)
    for (const { audio } of sources) assert.equal(audio.starts.length, 2)
  })
}

test('autoplay denial waits for a new gesture or visible tab and rechecks the live position', async t => {
  const { club, hill, ctx, tick } = setup(t)
  await Promise.all([club.play(), hill.play()])
  ctx.blocked = true
  ctx.change('suspended')
  await tick(300)
  assert.match(hill.failure, /自動再生/)
  ctx.blocked = false
  for (const { audio } of [club, hill]) audio.refusal = 'NotAllowedError'
  await tick(5000)
  assert.equal(club.audio.starts.length, 2)
  for (const event of ['click', 'keydown']) {
    window.dispatchEvent(new Event(event))
    await tick(2000)
  }
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  await tick(2000)
  assert.equal(club.audio.starts.length, 4)
  for (const { audio } of [club, hill]) audio.refusal = null
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  await tick(0)
  assert.equal(hill.failure, '')
  for (const { audio, channel } of [club, hill]) {
    assert.equal(audio.starts.length, 5)
    assert.equal(audio.starts.at(-1), channel.position())
    assert.equal(audio.paused, false)
  }
})

test('a rejected first play retains both requests until the next gesture unless stopped', async t => {
  const { club, hill, tick } = setup(t)
  Media.prototype.refusal = 'NotAllowedError'
  t.after(() => { delete Media.prototype.refusal })
  await Promise.all([club.play(), hill.play()])
  const old = hill.audio
  hill.toggle()
  delete Media.prototype.refusal
  await tick(6000)
  window.dispatchEvent(new Event('click'))
  await tick(0)
  assert.equal(club.playing, true)
  assert.equal(club.audio.starts.length, 2)
  assert.equal(club.audio.starts.at(-1), club.channel.position())
  assert.equal(old.starts.length, 1)
  assert.equal(hill.playing, false)
})

test('manual stop cancels queued retries and detaches old elements, including on song changes', async t => {
  const { club, hill, ctx, devices, tick } = setup(t)
  await Promise.all([club.play(), hill.play()])
  const old = [club.audio, hill.audio]
  for (const audio of old) audio.pause()
  club.mutedByUser = true
  club.stop()
  hill.toggle()
  ctx.change('interrupted')
  devices.dispatchEvent(new Event('devicechange'))
  window.dispatchEvent(new Event('click'))
  await tick(5000)
  assert.equal(ctx.tries, 0)
  assert.equal(club.wanted, false)
  assert.equal(hill.wanted, false)
  ctx.change('running')
  await hill.play()
  old[1].pause()
  await tick(5000)
  assert.equal(hill.audio.starts.length, 1)
  for (const audio of old) assert.equal(audio.starts.length, 1)
})

test('personal mute blocks pending and new attempts, independently of distance and club stop', async t => {
  const { club, hill, ctx, tick } = setup(t)
  await Promise.all([club.play(), hill.play()])
  club.audio.pause()
  hill.audio.pause()
  club.setVolume(0)
  hill.setVolume(hill.volume)
  ctx.change('suspended')
  window.dispatchEvent(new Event('click'))
  await tick(5000)
  assert.equal(ctx.tries, 0)
  assert.equal(club.audio.starts.length, 1)
  assert.equal(hill.audio.starts.length, 1)
  hill.setVolume(0)
  club.setVolume(0.4)
  await tick(0)
  await tick(5000)
  assert.equal(club.audio.starts.length, 2)
  assert.equal(hill.audio.starts.length, 1)
  await hill.play()
  assert.equal(hill.audio.starts.length, 0)
  club.mutedByUser = true
  club.stop()
  hill.proximity = 0
  hill.setVolume(0.4)
  await tick(0)
  assert.deepEqual(hill.audio.starts, [hill.channel.position()])
  assert.equal(club.audio, null)
})

test('repeated stalls cannot reset the three-attempt budget or bypass backoff', async t => {
  const { club, tick } = setup(t)
  await club.play()
  const a = club.audio
  a.refusal = 'AbortError'
  a.pause()
  for (const delay of [200, 800, 2000]) {
    const count = a.starts.length
    for (let n = 0; n < 10; n++) a.dispatchEvent(new Event('stalled'))
    await tick(delay - 1)
    assert.equal(a.starts.length, count)
    await tick(1)
    assert.equal(a.starts.length, count + 1)
  }
  for (let n = 0; n < 5; n++) {
    a.pause()
    await tick(5000)
  }
  assert.equal(a.starts.length, 4)
})
