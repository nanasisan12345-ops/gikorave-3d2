// Two square waves and some noise, as the old machine had them. Every game has a few bars of its own.
const effects = {
  jump: [330, 660, .11], coin: [988, 1319, .13], stomp: [260, 90, .11], hurt: [420, 70, .4], tick: [720, 720, .03], step: [240, 300, .05], shot: [1100, 320, .07], boom: [150, 40, .4], spring: [260, 1040, .2],
}
// Semitones over the ground note; a dot is a rest. Eight to a bar.
const tunes = {
  dash: { bpm: 152, root: 262, lead: '0.4.7.4.9.7.4.2.0.4.7.c.b.9.7...', bass: '0...7...9...4...5...0...7...7...' },
  bricks: { bpm: 126, root: 220, lead: '0..3..7.a..7..3.5..8..c.7..5..3.', bass: '0.0.0.0.a.a.a.a.8.8.8.8.7.7.7.7.' },
  space: { bpm: 168, root: 196, lead: '0.0.3.7.0.0.a.7.0.0.3.7.c.a.7.3.', bass: '0000333355557777000033338888aaaa' },
  sushi: { bpm: 108, root: 294, lead: '0.2.5.7.9...7.5.2.0.2.5.2...0...', bass: '0...5...2...7...5...0...7...0...' },
  maze: { bpm: 138, root: 247, lead: '0.7.3.7.0.8.3.8.0.7.3.7.b.7.5.3.', bass: '0...0...8...8...5...5...7...7...' },
  cross: { bpm: 144, root: 262, lead: '7.4.0.4.7.9.7...5.2.b.2.5.7.5...', bass: '0...4...7...4...7...2...5...7...' },
  moon: { bpm: 92, root: 330, lead: '0...7...4...b...9...7...4...2...', bass: '0.......9.......5.......7.......' },
}
export function chip({ audio, volume }) {
  let noise, tune = null, at = 0, next = 0
  const ready = () => { const c = audio(); return c?.state === 'running' && volume() ? c : null }
  function tone(c, from, to, long, level, t, type = 'square') {
    const o = c.createOscillator(), g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + long)
    g.gain.setValueAtTime(level * volume(), t)
    g.gain.setValueAtTime(level * volume(), t + long * .6)
    g.gain.linearRampToValueAtTime(0, t + long)
    o.connect(g).connect(c.destination)
    o.start(t)
    o.stop(t + long + .02)
  }
  return {
    play(name) {
      const c = ready()
      if (!c) return
      if (name === 'clear') { for (const [i, n] of [0, 4, 7, 12].entries()) tone(c, 523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .1, .05, c.currentTime + i * .085); return }
      const e = effects[name]
      if (!e) return
      tone(c, ...e, name === 'tick' ? .022 : .045, c.currentTime)
      if (name !== 'hurt' && name !== 'boom') return
      noise ??= (() => { const b = c.createBuffer(1, c.sampleRate * .4, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); return b })()
      const s = c.createBufferSource(), g = c.createGain()
      s.buffer = noise
      g.gain.value = .05 * volume()
      s.connect(g).connect(c.destination)
      s.start()
    },
    tune(id) { tune = tunes[id] ?? null; at = next = 0 },
    // Called every frame; keeps the notes of the next moments ready.
    tick() {
      const c = tune && ready()
      if (!c) return
      const long = 30 / tune.bpm
      if (next < c.currentTime) next = c.currentTime + .03
      while (next < c.currentTime + .14) {
        const i = at++, a = parseInt(tune.lead[i % tune.lead.length], 16), b = parseInt(tune.bass[i % tune.bass.length], 16)
        if (a >= 0) tone(c, tune.root * 2 ** (a / 12), tune.root * 2 ** (a / 12), long * .9, .014, next)
        if (b >= 0) tone(c, tune.root / 2 * 2 ** (b / 12), tune.root / 2 * 2 ** (b / 12), long * .95, .034, next, 'triangle')
        next += long
      }
    },
  }
}
