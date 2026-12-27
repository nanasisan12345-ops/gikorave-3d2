// node tools/dj/key.mjs <folder with pcm> [part/parts]
// Finds the musical key of every song for KEY SYNC and writes it into assets/dj/<file>.json as `key`
// (0-11: C major upwards, 12-23: C minor upwards; src/dj-keys.js). Then run tools/dj/table.mjs.
// The PCM files come from tools/beat/decode.mjs, as for chart.mjs.
//
// Which notes ring, by the peaks of the spectrum at their true height, is held against three known
// profiles of what a key sounds like (Krumhansl, Temperley, and a plain scale).
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pcm, rate } from '../beat/dsp.mjs'
import { keyName } from '../../src/dj-keys.js'

const { cos, sin, PI, hypot, log, log2, sqrt, max, round, abs, atan2 } = Math, N = 16384, hop = 8192
const win = Float64Array.from({ length: N }, (_, i) => .5 - .5 * cos(2 * PI * i / N)), C = Float64Array.from({ length: N / 2 }, (_, i) => cos(2 * PI * i / N)), S = Float64Array.from({ length: N / 2 }, (_, i) => -sin(2 * PI * i / N))
const re = new Float64Array(N), im = new Float64Array(N)
function fft() {
  for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t } }
  for (let n = 2; n <= N; n *= 2) for (let i = 0, h = n / 2, s = N / n; i < N; i += n) for (let k = 0; k < h; k++) { const u = i + k, v = u + h, c = C[k * s], d = S[k * s], r = re[v] * c - im[v] * d, m = re[v] * d + im[v] * c; re[v] = re[u] - r; im[v] = im[u] - m; re[u] += r; im[u] += m }
}
const profiles = [
  [[6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]],
  [[5, 2, 3.5, 2, 4.5, 4, 2, 4.5, 2, 3.5, 1.5, 4], [5, 2, 3.5, 4.5, 2, 4, 2, 4.5, 3.5, 2, 1.5, 4]],
  [[6, .5, 3, .5, 4.5, 3.5, .8, 5, .5, 3, .5, 2.5], [6, .5, 3, 4.5, .5, 3.5, .8, 5, 3, .5, 3.5, .8]],
]
function like(notes, profile, root) {
  const m = notes.reduce((a, v) => a + v) / 12, n = profile.reduce((a, v) => a + v) / 12
  let t = 0, u = 0, v = 0
  for (let i = 0; i < 12; i++) { const y = notes[(i + root) % 12] - m, z = profile[i] - n; t += y * z; u += y * y; v += z * z }
  return t / sqrt(u * v + 1e-12)
}
export function keyOf(x) {
  const peaks = [], mag = new Float64Array(1600)
  for (let s = 0; s + N < x.length; s += hop) {
    for (let i = 0; i < N; i++) { re[i] = x[s + i] / 32768 * win[i]; im[i] = 0 }
    fft()
    let top = 0
    for (let k = 30; k < 1600; k++) top = max(top, mag[k] = hypot(re[k], im[k]))
    if (top < 2) continue
    for (let k = 36; k < 1598; k++) if (mag[k] > mag[k - 1] && mag[k] >= mag[k + 1] && mag[k] > top * .02) {
      const a = log(mag[k - 1] + 1e-9), b = log(mag[k]), c = log(mag[k + 1] + 1e-9)
      peaks.push([69 + 12 * log2((k + (a - c) / 2 / (a - 2 * b + c)) * rate / N / 440), sqrt(mag[k] / top)])
    }
  }
  // How the song is tuned, then the twelve notes.
  let p = 0, q = 0
  for (const [m, w] of peaks) if (m > 50) { p += w * cos(2 * PI * m); q += w * sin(2 * PI * m) }
  const tune = atan2(q, p) / 2 / PI, notes = Array(12).fill(0)
  for (const [m, w] of peaks) { const v = m - tune, near = round(v), off = abs(v - near); if (off < .3) notes[(near % 12 + 12) % 12] += w * (1 - off / .3) }
  return Array.from({ length: 24 }, (_, k) => [k, profiles.reduce((a, set) => a + like(notes, set[+(k > 11)], k % 12), 0) / 3]).sort((a, b) => b[1] - a[1])
}
const [folder, part = '0/1'] = process.argv.slice(2), [which, parts] = part.split('/').map(Number)
for (const [i, f] of (await readdir(folder)).filter(f => f.endsWith('.pcm')).sort().entries()) {
  if (i % parts !== which) continue
  const file = join('assets/dj', f.replace('.pcm', '.json')), best = keyOf(pcm(join(folder, f))), text = await readFile(file, 'utf8')
  await writeFile(file, text.replace(/"key":\d+,/, '').replace(/"cue":/, '"key":' + best[0][0] + ',"cue":'))
  console.log(f.replace('.pcm', '').padEnd(10), best.slice(0, 3).map(([k, v]) => keyName(k) + ' ' + v.toFixed(3)).join('  '))
}
