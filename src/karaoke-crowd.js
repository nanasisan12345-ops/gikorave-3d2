// Applause, a tambourine, glow sticks and calls for one more, made on the spot from noise.
export function crowd({ sound, volume }) {
  let noise, busy = 0
  const grain = c => {
    if (noise?.sampleRate === c.sampleRate) return noise
    noise = c.createBuffer(1, c.sampleRate * .25, c.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    return noise
  }
  // One clap of two hands: a very short burst with a hollow in the middle.
  function clap(c, at, level, tone = 1100 + Math.random() * 900) {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), pan = c.createStereoPanner()
    s.buffer = grain(c)
    f.type = 'bandpass'
    f.frequency.value = tone
    f.Q.value = 1.1
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(level, at + .002)
    g.gain.exponentialRampToValueAtTime(.0008, at + .05 + Math.random() * .05)
    pan.pan.value = Math.random() * 1.6 - .8
    s.connect(f).connect(g).connect(pan).connect(c.destination)
    s.start(at, Math.random() * .1, .13)
  }
  function bell(c, at, level) {
    for (const f of [5200, 6900, 8300]) {
      const o = c.createOscillator(), g = c.createGain()
      o.type = 'square'
      o.frequency.value = f * (1 + Math.random() * .02)
      g.gain.setValueAtTime(level * .14, at)
      g.gain.exponentialRampToValueAtTime(.0004, at + .16)
      o.connect(g).connect(c.destination)
      o.start(at)
      o.stop(at + .18)
    }
    clap(c, at, level * .5, 3200)
  }
  return {
    // `long`: seconds of applause of the whole room after a song.
    cheer(kind, long = 0) {
      const c = sound(), v = volume()
      if (!c || c.state !== 'running' || !v || c.currentTime < busy - 1.4) return
      const t = c.currentTime + .02
      busy = Math.max(busy, t)
      if (long) {
        for (let i = 0; i < long * 34; i++) { const at = Math.random() * long; clap(c, t + at, v * .26 * Math.min(1, at * 3 + .2) * Math.min(1, (long - at) * .9)) }
        busy = t + long
      } else if (kind === 0) for (let i = 0; i < 7; i++) clap(c, t + i * .125 + Math.random() * .03, v * .42)
      else if (kind === 1) for (const [i, a] of [[0, 1], [.12, .5], [.24, 1], [.36, .5], [.48, 1.1]]) bell(c, t + i, v * a * .5)
      else if (kind === 2) for (let i = 0; i < 4; i++) {
        const o = c.createOscillator(), g = c.createGain()
        o.frequency.value = [784, 988, 1175, 1568][i]
        g.gain.setValueAtTime(0, t + i * .07)
        g.gain.linearRampToValueAtTime(v * .1, t + i * .07 + .01)
        g.gain.exponentialRampToValueAtTime(.0005, t + i * .07 + .3)
        o.connect(g).connect(c.destination)
        o.start(t + i * .07)
        o.stop(t + i * .07 + .32)
      }
      // "En-co-re": three claps together, twice.
      else for (const b of [0, .3, .6, 1.2, 1.5, 1.8]) for (let i = 0; i < 6; i++) clap(c, t + b + Math.random() * .02, v * .3)
    },
  }
}
