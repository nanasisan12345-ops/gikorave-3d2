// Onset strengths of a song in bands, one value every 128 samples (5.8 ms at 22050 Hz).
import { readFileSync } from 'node:fs'
export const rate = 22050, hop = 128, size = 1024, fps = rate / hop
export const pcm = f => { const b = readFileSync(f); return new Int16Array(b.buffer, b.byteOffset, b.length >> 1) }
const win = Float64Array.from({ length: size }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / size))
const cs = Float64Array.from({ length: size / 2 }, (_, i) => Math.cos(2 * Math.PI * i / size)), sn = Float64Array.from({ length: size / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / size))
const rev = Uint16Array.from({ length: size }, (_, i) => { let r = 0; for (let b = 0; b < 10; b++) r |= (i >> b & 1) << (9 - b); return r })
export function spectrum(x, at, mag) {
  const re = new Float64Array(size), im = new Float64Array(size)
  for (let i = 0; i < size; i++) re[rev[i]] = (x[at + i] ?? 0) / 32768 * win[i]
  for (let n = 2; n <= size; n *= 2) for (let i = 0, h = n / 2, s = size / n; i < size; i += n) for (let k = 0; k < h; k++) {
    const a = i + k, b = a + h, c = cs[k * s], d = sn[k * s], u = re[b] * c - im[b] * d, v = re[b] * d + im[b] * c
    re[b] = re[a] - u; im[b] = im[a] - v; re[a] += u; im[a] += v
  }
  for (let i = 0; i <= size / 2; i++) mag[i] = Math.log1p(1000 * Math.hypot(re[i], im[i]) / size)
}
// Flux in: kick (<150), bass-mid (150-800), voice and lead (800-4000), hats (>5000)
export const edges = [[1, 7], [7, 38], [38, 186], [232, 512]]
export function flux(x) {
  const n = Math.floor((x.length - size) / hop), out = edges.map(() => new Float32Array(n)), all = new Float32Array(n), level = new Float32Array(n)
  let a = new Float64Array(size / 2 + 1), b = new Float64Array(size / 2 + 1)
  for (let i = 0; i < n; i++) {
    spectrum(x, i * hop, a)
    edges.forEach(([l, h], k) => { let s = 0; for (let j = l; j < h; j++) { const d = a[j] - b[j]; if (d > 0) s += d } out[k][i] = s / (h - l) })
    all[i] = out[0][i] + out[1][i] + out[2][i] + out[3][i]
    let s = 0; for (let j = 0; j < size; j += 4) s += (x[i * hop + j] / 32768) ** 2; level[i] = Math.sqrt(s / 256)
    ;[a, b] = [b, a]
  }
  return { bands: out, all, level, n }
}
// The rise is seen when it enters the window; on average this much after the start of the frame.
export const timeOf = i => (i * hop + size * .66) / rate
export const frameOf = t => (t * rate - size * .66) / hop
export const at = (f, i) => { const k = Math.floor(i), w = i - k; return (f[k] ?? 0) * (1 - w) + (f[k + 1] ?? 0) * w }
