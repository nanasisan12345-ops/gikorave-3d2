// Preserve the mix layout [street, surf, fountain]. The street channel stays silent.
export function soundscape({ room, x, z }, _night, wavesEnabled = false, fountainEnabled = false) {
  if (room === 'club' || room === 'inside') return [0, 0, 0]
  if (room === 'sea') return [0, wavesEnabled ? 1 : 0, 0]
  const fountain = fountainEnabled && room === 'plaza' ? Math.max(0, 1 - Math.hypot(x, z + 14) / 10) : 0
  return [0, 0, fountain]
}

// All layers run on the same clock. No field recordings or background songs.
export class Ambience {
  constructor(c) {
    this.c = c
    this.out = c.createGain()
    this.out.gain.value = 0
    this.out.connect(c.destination)
    const channel = () => {
      const bus = c.createGain()
      bus.gain.value = 0
      bus.connect(this.out)
      return bus
    }
    const sea = channel(), water = channel()
    this.surfGain = sea.gain
    this.waterGain = water.gain
    const noise = c.createBuffer(2, Math.floor(c.sampleRate * 4.7), c.sampleRate)
    for (let n = 0; n < 2; n++) {
      const data = noise.getChannelData(n)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const mod = (param, hz, range) => {
      const lfo = c.createOscillator(),
        gain = c.createGain()
      lfo.frequency.value = hz
      gain.gain.value = range
      lfo.connect(gain).connect(param)
      lfo.start()
    }
    const layer = (bus, type, hz, q, level, rate) => {
      const s = c.createBufferSource(),
        filter = c.createBiquadFilter(),
        g = c.createGain()
      s.buffer = noise
      s.loop = true
      s.playbackRate.value = rate
      filter.type = type
      filter.frequency.value = hz
      filter.Q.value = q
      g.gain.value = level
      s.connect(filter).connect(g).connect(bus)
      s.start(0, Math.random() * 4)
      return { volume: g.gain, hz: filter.frequency }
    }
    // Only the surf and fountain use loops. There is no continuous city source.
    const splash = layer(water, 'bandpass', 2650, 1, 0.12, 1.38)
    mod(splash.volume, 0.63, 0.01)
    // A small wash with a quiet interval between crests, no high spray.
    const swell = layer(sea, 'lowpass', 280, -3, 0.115, 0.91)
    mod(swell.volume, 0.105, 0.088)
    mod(swell.hz, 0.062, 40)
    const foam = layer(sea, 'bandpass', 960, 1.1, 0.027, 1.13)
    mod(foam.hz, 0.105, 150)
    mod(foam.volume, 0.105, 0.021)
    mod(foam.volume, 0.081, 0.005)
    this.next = 0
  }
  setVolume(value) {
    this.out.gain.setTargetAtTime(value, this.c.currentTime, 0.045)
  }
  silenceBell() {
    this.dusk = false
    if (!this.bell) return
    this.bell.gain.setTargetAtTime(0, this.c.currentTime, 0.012)
    this.bell = null
  }
  evening() {
    if (this.c.state !== 'running' || this.out.gain.value < .001) return
    this.silenceBell()
    this.dusk = true
    this.bell = this.c.createGain()
    this.bell.connect(this.out)
    for (const [i, step] of [7, 4, 2, 0, -5, 0].entries()) {
      const at = this.c.currentTime + .48*i
      const hz = 392 * 2 ** (step/12)
      this.bellNote(at, hz, 2.1, .022)
      this.bellNote(at, hz*2.01, .8, .006)
    }
  }
  chime(player, night, season) {
    this.silenceBell()
    if (player.room !== 'plaza' || this.out.gain.value < 0.001) return
    const volume = (night ? 0.019 : 0.03) * Math.max(0, 1 - Math.hypot(player.x, player.z + 18) / 22)
    if (!volume) return
    this.bell = this.c.createGain()
    this.bell.connect(this.out)
    const root = { 春: 523.25, 夏: 587.33, 秋: 440, 冬: 493.88 }[season]
    for (const [i, step] of (night ? [0, -5] : [0, 4, 7]).entries()) {
      const hz = root * 2 ** (step / 12)
      for (const [ratio, gain] of [
        [1, 1],
        [2.01, 0.4],
        [2.76, 0.18],
      ]) {
        const f = hz * ratio
        this.bellNote(this.c.currentTime + i * 0.42, f, 2.4 / ratio, volume * gain)
      }
    }
  }
  update(player, night, wavesEnabled = false, fountainEnabled = false) {
    const t = this.c.currentTime
    if (player.room !== 'plaza' && !this.dusk) this.silenceBell()
    const shore = player.room === 'sea'
    const audible = shore && wavesEnabled
    if (
      t < this.next &&
      player.room === this.room &&
      audible === this.surf &&
      fountainEnabled === this.fountainEnabled
    )
      return
    this.fountainEnabled = fountainEnabled
    this.next = t + 0.18
    const mix = soundscape(player, night, wavesEnabled, fountainEnabled)
    if (audible !== !!this.surf) {
      // Fade up on arrival. A short release avoids clicks and reaches exact silence.
      const surf = this.surfGain
      const level = surf.value
      surf.cancelScheduledValues(t)
      surf.setValueAtTime(level, t)
      surf.linearRampToValueAtTime(mix[1], t + (audible ? 0.85 : 0.06))
    }
    this.surf = audible
    this.room = player.room
    const water = this.waterGain
    if (mix[2]) water.setTargetAtTime(mix[2], t, 0.45)
    else if (this.fountain) {
      const v = water.value
      water.cancelScheduledValues(t)
      water.setValueAtTime(v, t)
      water.linearRampToValueAtTime(0, t + 0.06)
    }
    this.fountain = mix[2]
  }
  // Shrine bell: a coin, then a handful of dry rattles.
  rattle() {
    if (this.c.state !== 'running' || this.out.gain.value < .001) return
    this.silenceBell()
    this.dusk = true
    this.bell = this.c.createGain()
    this.bell.connect(this.out)
    const t = this.c.currentTime + .02
    for (const [i, hz] of [3150, 4210, 3720].entries()) this.bellNote(t + i * .07, hz, .16, .012)
    for (let i = 0; i < 11; i++) {
      const at = t + .5 + i * .115
      for (const hz of [612, 905, 1390]) this.bellNote(at, hz * (1 + .03 * Math.sin(i * 2.3)), .2, .014 * (1 - i * .07))
    }
  }
  bellNote(t, hz, length, level) {
    const osc = this.c.createOscillator(),
      g = this.c.createGain(),
      pan = this.c.createStereoPanner()
    osc.frequency.setValueAtTime(hz, t)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.00001, t + length)
    osc.connect(g).connect(pan).connect(this.bell)
    osc.start(t)
    osc.stop(t + length)
  }
}
