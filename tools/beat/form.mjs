// node form.mjs <bpm|pcm...>: the form of a song by bars: loudness, low end, voice band, novelty; and where the bar begins
import { basename } from 'node:path'
import { pcm, fps, frameOf, spectrum, rate, hop } from './dsp.mjs'
import { follow } from './beats.mjs'
export function chroma(x, t) { const m = new Float64Array(513), c = new Float64Array(12); for (const d of [.03, .12, .21]) { spectrum(x, Math.round((t + d) * rate), m); for (let j = 6; j < 93; j++) { const p = Math.round(69 + 12 * Math.log2(j * rate / 1024 / 440)); c[((p % 12) + 12) % 12] += m[j] ** 2 } } const s = Math.hypot(...c) || 1; return c.map(v => v / s) }
export const far = (a, b) => 1 - a.reduce((s, v, i) => s + v * b[i], 0)
export function form(x, bpm) {
  const { e, beats, bpm: b } = follow(x, bpm), ch = beats.map(t => chroma(x, t)), low = beats.map(t => { let s = 0; const i = Math.round(frameOf(t)); for (let k = -4; k < 8; k++) s = Math.max(s, e.bands[0][i + k] ?? 0); return s }), all = beats.map(t => { let s = 0; const i = Math.round(frameOf(t)); for (let k = -5; k < 6; k++) s = Math.max(s, e.all[i + k] ?? 0); return s })
  const phase = [0, 1, 2, 3].map(p => { let s = 0, l = 0, n = 0; for (let i = p + 4; i < beats.length; i += 4) { s += far(ch[i], ch[i - 1]); l += all[i]; n++ } return { chords: s / n, hit: l / n } })
  const mean = k => phase.reduce((s, v) => s + v[k], 0) / 4, vote = phase.map(v => v.chords / mean('chords') + .5 * v.hit / mean('hit')), bar = vote.indexOf(Math.max(...vote))
  return { e, beats, bar, vote, low, ch, bpm: b }
}
if (process.argv[1].endsWith('form.mjs')) for (const arg of process.argv.slice(2)) {
  const k = arg.indexOf('|'), x = pcm(arg.slice(k + 1)), { e, beats, bar, vote, low } = form(x, +arg.slice(0, k)), rows = []
  let last
  for (let i = bar; i + 16 < beats.length; i += 16) {
    const a = Math.round(frameOf(beats[i])), b = Math.round(frameOf(beats[i + 16])), mean = f => { let s = 0; for (let j = a; j < b; j++) s += f[j]; return s / (b - a) }, v = [mean(e.level) * 100, low.slice(i, i + 16).reduce((s, v) => s + v, 0) / 16 * 10, mean(e.bands[2]) * 100, mean(e.bands[3]) * 100]
    rows.push(`${beats[i].toFixed(0)}s ${v.map(n => n.toFixed(0)).join('/')}${last ? ' Δ' + Math.round(100 * Math.hypot(...v.map((n, j) => (n - last[j]) / (n + last[j] + 1)))) : ''}`); last = v
  }
  console.log(basename(arg.slice(k + 1), '.pcm'), 'bar at', bar, vote.map(v => v.toFixed(2)).join(' '), '\n  ' + rows.join(' | '))
}
