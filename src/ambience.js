// Occasional outdoor sounds, surf and fountain. Use the same shore boundary as the location label.
export function soundscape({ room, x, z }, night, wavesEnabled = false, fountainEnabled = false) {
  if (room === 'club' || room === 'inside') return [0, 0, 0]
  if (room === 'sea') return [0, wavesEnabled ? 1 : 0, 0]
  const hill = room === 'hill' || room === 'stairs'
  const fountain = fountainEnabled && room === 'plaza' ? Math.max(0, 1 - Math.hypot(x, z + 14) / 10) : 0
  return [(night ? 0.58 : 1) * (hill ? 0.3 : 1), 0, fountain]
}

// All layers run on the same clock. No field recordings or background songs.
export class Ambience {
  constructor(c) {
    this.c = c
    this.out = c.createGain()
    this.out.gain.value = 0
    this.out.connect(c.destination)
    this.buses = Array.from({ length: 3 }, () => {
      const bus = c.createGain()
      bus.gain.value = 0
      bus.connect(this.out)
      return bus
    })
    const [, sea, water] = this.buses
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
    this.event = c.currentTime + 4 + Math.random() * 5
  }
  setVolume(value) {
    this.out.gain.setTargetAtTime(value, this.c.currentTime, 0.045)
  }
  silenceBell() {
    if (!this.bell) return
    this.bell.gain.setTargetAtTime(0, this.c.currentTime, 0.012)
    this.bell = null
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
        this.call(this.bell, this.c.currentTime + i * 0.42, f, f, 2.4 / ratio, volume * gain, 0, 0, 0.012)
      }
    }
  }
  update(player, night, wavesEnabled = false, fountainEnabled = false) {
    const t = this.c.currentTime
    if (player.room !== 'plaza') this.silenceBell()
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
      const surf = this.buses[1].gain
      const level = surf.value
      surf.cancelScheduledValues(t)
      surf.setValueAtTime(level, t)
      surf.linearRampToValueAtTime(mix[1], t + (audible ? 0.85 : 0.06))
    }
    this.surf = audible
    this.room = player.room
    this.buses[0].gain.setTargetAtTime(mix[0], t, mix[0] ? 0.3 : 0.04)
    const water = this.buses[2].gain
    if (mix[2]) water.setTargetAtTime(mix[2], t, 0.45)
    else if (this.fountain) {
      const v = water.value
      water.cancelScheduledValues(t)
      water.setValueAtTime(v, t)
      water.linearRampToValueAtTime(0, t + 0.06)
    }
    this.fountain = mix[2]
    if (t < this.event || this.out.gain.value < 0.001) return
    const road = player.room === 'arcade' || player.room === 'street' || player.room === 'plaza'
    if (!road && (night || !mix.some(Boolean))) return
    this.event = t + (night ? 24 : 12) + Math.random() * 16
    if (!night && (!road || Math.random() < 0.65)) {
      const pitch = (shore ? 880 : 2350) * (1 + Math.random() * 0.25)
      const direction = Math.random() * 1.3 - 0.65
      const count = Math.random() < 0.5 ? 2 : 3
      for (let i = 0; i < count; i++) {
        const f = pitch * (1 + Math.random() * 0.18)
        this.call(
          shore ? 1 : 0,
          t + i * (shore ? 0.5 : 0.21),
          f,
          f * (shore ? 0.67 : i % 2 ? 0.82 : 1.28),
          shore ? 0.37 : 0.12,
          shore ? 0.005 : 0.012,
          direction,
          direction,
        )
      }
    } else if (road) {
      // One quiet pass, with engine harmonics moving together across the street.
      const pitch = 90 + Math.random() * 45
      const length = 3.1 + Math.random() * 1.2
      const side = Math.random() < 0.5 ? -0.82 : 0.82
      for (const [harmonic, level] of [
        [1, 0.023],
        [2, 0.012],
        [3, 0.005],
      ]) {
        const f = pitch * harmonic
        this.call(0, t, f, f * 0.84, length, level, side, -side)
      }
    }
  }
  call(bus, t, from, to, length, level, startPan, endPan, attack = length * 0.23) {
    const osc = this.c.createOscillator(),
      g = this.c.createGain(),
      pan = this.c.createStereoPanner()
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + length)
    pan.pan.setValueAtTime(startPan, t)
    pan.pan.linearRampToValueAtTime(endPan, t + length)
    if (startPan !== endPan) {
      g.gain.setValueCurveAtTime(
        new Float32Array([0, 0.11, 0.26, 0.58, 1, 0.6, 0.28, 0.11, 0].map((v) => v * level)),
        t,
        length,
      )
    } else {
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(level, t + attack)
      g.gain.exponentialRampToValueAtTime(0.00001, t + length)
    }
    osc
      .connect(g)
      .connect(pan)
      .connect(typeof bus === 'number' ? this.buses[bus] : bus)
    osc.start(t)
    osc.stop(t + length)
  }
}
