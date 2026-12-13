// Traffic, surf and fountain. Use the same shore boundary as the location label.
export function soundscape({ room, x, z }, night) {
  if (room === 'club') return [0, 0, 0]
  if (room === 'inside') return [0.13, 0, 0]
  if (room === 'sea') return [0, 1, 0]
  const hill = room === 'hill' || room === 'stairs'
  const fountain = Math.max(0, 1 - Math.hypot(x, z + 9) / 10)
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
    const [city, sea, water] = this.buses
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
    const road = layer(city, 'lowpass', 290, -3, 0.58, 0.83)
    mod(road.hz, 0.049, 115)
    mod(road.volume, 0.18, 0.11)
    // Distant tyres and the soft midrange of the crowd.
    const tyres = layer(city, 'bandpass', 1350, 0.92, 0.061, 1.08)
    mod(tyres.volume, 0.083, 0.038)
    const crowd = layer(city, 'bandpass', 520, 3, 0.18, 1.27)
    mod(crowd.hz, 0.28, 112)
    mod(crowd.volume, 0.81, 0.052)
    const splash = layer(water, 'bandpass', 2650, 1, 0.12, 1.38)
    mod(splash.volume, 0.63, 0.01)
    // Swell, breaking crest and receding foam have different envelopes.
    const swell = layer(sea, 'lowpass', 355, -2, 0.61, 0.91)
    mod(swell.volume, 0.127, 0.33)
    mod(swell.hz, 0.096, 140)
    const foam = layer(sea, 'bandpass', 1760, 0.68, 0.14, 1.13)
    mod(foam.hz, 0.12, 580)
    mod(foam.volume, 0.127, 0.089)
    mod(foam.volume, 0.168, 0.04)
    const mist = layer(sea, 'highpass', 4100, 0, 0.021, 0.96)
    mod(mist.volume, 0.117, 0.017)
    this.next = 0
    this.event = 2
  }
  setVolume(value) {
    this.out.gain.setTargetAtTime(value, this.c.currentTime, 0.045)
  }
  update(player, night) {
    const t = this.c.currentTime
    if (t < this.next && player.room === this.room) return
    this.next = t + 0.18
    const mix = soundscape(player, night)
    const shore = player.room === 'sea'
    if (shore !== (this.room === 'sea')) {
      // Fade up on arrival. A short release avoids clicks and reaches exact silence.
      const surf = this.buses[1].gain
      const level = surf.value
      surf.cancelScheduledValues(t)
      surf.setValueAtTime(level, t)
      surf.linearRampToValueAtTime(mix[1], t + (shore ? 0.85 : 0.06))
    }
    this.room = player.room
    const fade = player.room === 'club' ? 0.14 : 0.58
    this.buses[0].gain.setTargetAtTime(mix[0], t, fade)
    this.buses[2].gain.setTargetAtTime(mix[2], t, fade)
    if (t < this.event || !mix.some(Boolean) || this.out.gain.value < 0.001 || player.room === 'inside')
      return
    this.event = t + 5 + Math.random() * 10
    if (!night && (shore || Math.random() < 0.45)) {
      const pitch = (shore ? 880 : 2400) * (1 + Math.random() * 0.25)
      for (let i = 0; i < 3; i++) {
        const f = pitch * (1 + Math.random() * 0.24)
        this.call(
          shore ? 1 : 0,
          t + i * (shore ? 0.5 : 0.21),
          f,
          f * (shore ? 0.67 : 1.36),
          shore ? 0.37 : 0.12,
          shore ? 0.019 : 0.006,
        )
      }
    } else if (!shore) {
      // A passing car, with its pitch falling as it recedes.
      const pitch = 100 + Math.random() * 68
      this.call(0, t, pitch, pitch * 0.84, 4, 0.017)
      this.call(0, t, pitch * 2, pitch * 1.68, 4, 0.009)
    }
  }
  call(bus, t, from, to, length, level) {
    const osc = this.c.createOscillator(),
      g = this.c.createGain(),
      pan = this.c.createStereoPanner()
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + length)
    pan.pan.setValueAtTime(-0.8, t)
    pan.pan.linearRampToValueAtTime(0.8, t + length)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level, t + length * 0.33)
    g.gain.exponentialRampToValueAtTime(0.00001, t + length)
    osc.connect(g).connect(pan).connect(this.buses[bus])
    osc.start(t)
    osc.stop(t + length)
  }
}
