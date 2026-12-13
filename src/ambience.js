// Occasional outdoor sounds, surf and fountain. Use the same shore boundary as the location label.
export function soundscape({ room, x, z }, night) {
  if (room === 'club' || room === 'inside') return [0, 0, 0]
  if (room === 'sea') return [0, 1, 0]
  const hill = room === 'hill' || room === 'stairs'
  const fountain = room === 'plaza' ? Math.max(0, 1 - Math.hypot(x, z + 9) / 10) : 0
  return [(night ? 0.58 : 1) * (hill ? 0.3 : 1), 0, fountain]
}

// Two brief impacts (heel and sole), with a softer, shorter variant for sand.
function makeStep(c, soft) {
  const sample = c.createBuffer(1, Math.ceil(c.sampleRate * 0.14), c.sampleRate)
  const data = sample.getChannelData(0)
  let texture = 0
  for (let i = 0; i < data.length; i++) {
    const t = i / c.sampleRate
    texture += (Math.random() * 2 - 1 - texture) * (soft ? 0.12 : 0.38)
    const heel = Math.sin(2 * Math.PI * (155 * t - 440 * t * t)) * Math.exp(-54 * t)
    const tap = Math.exp(-130 * t) + 0.55 * Math.exp(-110 * Math.abs(t - 0.041))
    const impact = soft ? 0.22 * heel + texture * Math.exp(-28 * t) : 0.58 * heel + texture * tap
    data[i] = impact * Math.min(1, t * 800, (0.14 - t) * 200)
  }
  return sample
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
    this.step = makeStep(c, false)
    this.sand = makeStep(c, true)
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
    this.event = c.currentTime + 4 + Math.random() * 5
  }
  setVolume(value) {
    this.out.gain.setTargetAtTime(value, this.c.currentTime, 0.045)
  }
  footstep(room, side, speed, nearby) {
    if (room === 'club' || this.out.gain.value < 0.001) return
    const source = this.c.createBufferSource()
    const pan = this.c.createStereoPanner()
    const gain = this.c.createGain()
    source.buffer = room === 'sea' ? this.sand : this.step
    source.playbackRate.value = (room === 'inside' ? 0.86 : 0.97) + Math.random() * 0.08
    pan.pan.value = nearby?.pan ?? side * 0.1
    gain.gain.value = (0.063 + Math.min(speed, 6.4) * 0.006) * (nearby?.level ?? 1)
    source.connect(gain).connect(pan).connect(this.out)
    source.start()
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
    this.buses[0].gain.setTargetAtTime(mix[0], t, mix[0] ? 0.3 : 0.04)
    this.buses[2].gain.setTargetAtTime(mix[2], t, mix[2] ? 0.45 : 0.06)
    if (t < this.event || this.out.gain.value < 0.001) return
    const road = player.room === 'street' || player.room === 'plaza'
    if (!road && (night || (!shore && !mix[0]))) return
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
          shore ? 0.019 : 0.012,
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
  call(bus, t, from, to, length, level, startPan, endPan) {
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
      g.gain.linearRampToValueAtTime(level, t + length * 0.23)
      g.gain.exponentialRampToValueAtTime(0.00001, t + length)
    }
    osc.connect(g).connect(pan).connect(this.buses[bus])
    osc.start(t)
    osc.stop(t + length)
  }
}
