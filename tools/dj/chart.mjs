// node tools/dj/chart.mjs <folder with pcm> [part/parts]
// Writes what the DJ booth has to know of a song: assets/dj/<file>.json. The PCM files (16 bit,
// mono, 22050 Hz) come from tools/beat/decode.mjs, as for GIKO BEAT.
//
// b: every beat, the first in milliseconds and then the steps between them. The songs were never
//    played to a click, so two of them only stay together when both follow their own beats.
// bar: which beat (0-3) opens a bar. cue: four beats where something new begins. out: the beat
// where the next song should come in. gain: evens out the loudness. w: the wave, a byte for each
// 25 ms, bass in the upper and the rest in the lower half. marks: see src/beat-sync.js.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pcm, rate, frameOf } from '../beat/dsp.mjs'
import { form } from '../beat/form.mjs'
import { pack, print, rises } from '../../src/beat-sync.js'

const [folder, part = '0/1'] = process.argv.slice(2), [k, n] = part.split('/').map(Number)
const sets = JSON.parse(await readFile('assets/music/playlist.json', 'utf8'))
const songs = Object.values(sets).flat().filter((_, i) => i % n === k)
const step = .025
await mkdir('assets/dj', { recursive: true })
for (const { file, bpm } of songs) {
  const id = file.replace('.mp3', ''), x = pcm(join(folder, id + '.pcm')), { e, beats, bar, bpm: found } = form(x, bpm)
  const mean = (f, a, b) => { let s = 0; for (let i = a; i < b; i++) s += f[i] ?? 0; return s / Math.max(1, b - a) }
  /* where something new begins */
  const parts = []
  for (let i = bar; i + 16 <= beats.length; i += 16) {
    const a = Math.round(frameOf(beats[i])), b = Math.round(frameOf(beats[i + 15]))
    parts.push({ i, v: [mean(e.level, a, b) * 100, mean(e.bands[0], a, b) * 60, mean(e.bands[2], a, b) * 100, mean(e.bands[3], a, b) * 100] })
  }
  const news = parts.slice(1).map((p, j) => ({ i: p.i, d: Math.hypot(...p.v.map((v, q) => (v - parts[j].v[q]) / (v + parts[j].v[q] + 1))) })).filter(p => p.i < beats.length - 48).sort((a, b) => b.d - a.d)
  const cue = [bar]
  for (const p of news) if (cue.length < 4 && cue.every(c => Math.abs(c - p.i) >= 48)) cue.push(p.i)
  cue.sort((a, b) => a - b)
  const out = parts.filter(p => p.i <= beats.length - 40).at(-1).i
  /* the wave */
  const a = Math.exp(-2 * Math.PI * 160 / rate), count = Math.ceil(x.length / rate / step), low = new Float32Array(count), high = new Float32Array(count)
  let y = 0, all = 0
  for (let i = 0; i < x.length; i++) {
    const v = x[i] / 32768, j = Math.floor(i / rate / step)
    y = v * (1 - a) + y * a
    low[j] = Math.max(low[j], Math.abs(y))
    high[j] = Math.max(high[j], Math.abs(v - y))
    all += v * v
  }
  const top = f => [...f].sort((p, q) => p - q)[Math.floor(f.length * .985)] || 1, tl = top(low), th = top(high)
  const w = Uint8Array.from(low, (v, i) => Math.min(15, Math.round(v / tl * 15)) << 4 | Math.min(15, Math.round(high[i] / th * 15)))
  const ms = beats.map(t => Math.round(t * 1000)), steps = ms.slice(1).map((t, i) => t - ms[i]), tempo = Math.round((beats.length - 1) / (beats.at(-1) - beats[0]) * 600) / 10
  const text = u => Buffer.from(u).toString('base64')
  await writeFile('assets/dj/' + id + '.json', JSON.stringify({ tempo, bar, cue, out, gain: +Math.min(1.5, Math.max(.6, .2 / Math.sqrt(all / x.length))).toFixed(2), long: Math.round(x.length / rate * 1000), b: [ms[0], ...steps], marks: text(pack(rises(Float32Array.from(x.subarray(0, rate * 6), v => v / 32768), rate, print.from, print.count))), w: text(w) }) + '\n')
  const local = Array.from({ length: Math.floor(steps.length / 32) }, (_, i) => 60000 / mean(steps, i * 32, i * 32 + 32))
  console.log(id, 'tempo', tempo, '(' + bpm + ' written, ' + found + ' found)', Math.min(...local).toFixed(1) + '-' + Math.max(...local).toFixed(1), 'step', Math.min(...steps), Math.max(...steps), 'cue', cue.join(), 'out', out, 'of', beats.length)
}
