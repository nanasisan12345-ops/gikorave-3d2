// How loud one's own microphone is, for whoever is on the air: a bar that moves with the voice and a word below it.
// It only listens to what is sent anyway; nothing of it is played back or leaves the page.

// From a whisper to shouting (dB), and where the bar turns red.
export const range = [-54, -6], loud = .86
const still = .02

// The samples of a moment: how full the bar is (0–1), and whether the sound is cut off at the top.
export function measure(samples) {
  let sum = 0, peak = 0
  for (const v of samples) { sum += v * v; peak = Math.max(peak, Math.abs(v)) }
  const db = 10 * Math.log10(sum / Math.max(1, samples.length) + 1e-12)
  return { level: Math.min(1, Math.max(0, (db - range[0]) / (range[1] - range[0]))), cut: peak >= .985 }
}

// What is shown: up at once, down slowly, with a mark that stays a moment at the loudest.
export function needle() {
  let bar = 0, mark = 0, held = 0, quiet = 0, harsh = 0, heard = false
  return {
    get bar() { return bar },
    get mark() { return mark },
    step({ level, cut }, dt, { muted = false, running = true } = {}) {
      if (muted || !running) { level = 0; cut = false }
      bar = level > bar ? bar + (level - bar) * Math.min(1, dt * 30) : Math.max(level, bar - dt * 1.1)
      if (bar >= mark) { mark = bar; held = .9 } else if ((held -= dt) < 0) mark = Math.max(bar, mark - dt * .8)
      if (level > still) { quiet = 0; heard = true } else if (running && !muted) quiet += dt
      harsh = cut || level > loud ? 1.2 : harsh - dt
      if (muted) { quiet = 0; harsh = 0; return 'muted' }
      // Nobody talks all the time: a silence is only a reason to look at the microphone when nothing ever came.
      return harsh > 0 ? 'loud' : quiet > 5 ? heard ? 'quiet' : 'nothing' : 'fine'
    },
  }
}

export const words = {
  fine: 'あなたの声', muted: 'マイクはミュート中です', quiet: 'いまは音が入っていません',
  nothing: '音が入っていません。マイクを確認してください', loud: '音が大きすぎます。少し離れてください',
}

export function voiceGauge(box, meter, word) {
  let stream = null, source, analyser, samples, hand, before = 0, said = ''
  function close() {
    source?.disconnect()
    stream = source = analyser = null
    box.hidden = true
  }
  return {
    // stream: the microphone on the air, or nothing.
    frame(now, next, context) {
      if (!next || !context) { if (stream) close(); return }
      if (next !== stream) {
        if (stream) close()
        stream = next; hand = needle(); before = now; said = ''
        try {
          source = context.createMediaStreamSource(stream)
          analyser = context.createAnalyser()
          analyser.fftSize = 2048
          samples = new Float32Array(analyser.fftSize)
          source.connect(analyser)
          if (context.state !== 'running') context.resume().catch(() => {})
          box.hidden = false
        } catch { analyser = null }
      }
      if (!analyser) return
      analyser.getFloatTimeDomainData(samples)
      const state = hand.step(measure(samples), Math.min(.1, Math.max(0, (now - before) / 1000)), {
        muted: stream.getAudioTracks()[0]?.enabled === false, running: context.state === 'running',
      })
      before = now
      meter.style.setProperty('--bar', hand.bar.toFixed(3))
      meter.style.setProperty('--mark', hand.mark.toFixed(3))
      meter.setAttribute('aria-valuenow', Math.round(hand.bar * 100))
      if (state !== said) { said = state; word.textContent = words[state]; box.dataset.state = state }
    },
  }
}
