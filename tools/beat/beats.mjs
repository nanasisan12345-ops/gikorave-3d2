// Follows the beat of a song whose tempo wanders. Two passes: the likeliest chain of beats
// through the onsets, then a smooth line through what the kick and the snare say.
import { flux, fps, at, rate, timeOf } from './dsp.mjs'
export function envelopes(x) {
  const f = flux(x), { n, bands } = f
  // Each band against its own surroundings, so that quiet parts speak too.
  const even = b => { const out = new Float32Array(n), w = Math.round(fps * 1.5); let s = 0, q = 0; for (let i = 0; i < n; i++) { s += b[i]; q += b[i] * b[i]; if (i >= w) { s -= b[i - w]; q -= b[i - w] ** 2 } const c = Math.min(i + 1, w), m = s / c, d = Math.sqrt(Math.max(1e-9, q / c - m * m)); out[i] = Math.max(0, (b[i] - m) / (d + .02)) } return out }
  return { ...f, even: bands.map(even) }
}
export function chain(env, n, bpm0, tight = 260) {
  const p = 60 / bpm0 * fps, score = new Float64Array(n), from = new Int32Array(n).fill(-1), lo = Math.round(p * .93), hi = Math.round(p * 1.07)
  for (let i = 0; i < n; i++) {
    let m = -1e9, k = -1
    for (let d = lo; d <= hi && i - d >= 0; d++) { const l = Math.log(d / p), v = score[i - d] - tight * l * l * 4; if (v > m) { m = v; k = i - d } }
    score[i] = env[i] + (k < 0 ? 0 : m); from[i] = k
  }
  let e = n - 1; for (let i = Math.max(0, n - Math.round(p)); i < n; i++) if (score[i] > score[e]) e = i
  const out = []; for (; e >= 0; e = from[e]) out.push(e)
  return out.reverse()
}
// Peak near i with a parabola through its neighbours, or null.
export function peak(env, i, r) { let m = Math.max(1, Math.round(i - r)), t = m; for (; t <= i + r && t < env.length - 1; t++) if (env[t] > env[m]) m = t; const a = env[m - 1], b = env[m], c = env[m + 1], d = a - 2 * b + c; return b > .8 ? { at: m + (d < 0 ? .5 * (a - c) / d : 0), v: b } : null }
// Local straight lines, weighted; robust against single wrong beats.
export function smooth(ys, ws, span) {
  return ys.map((_, i) => {
    let a = 0, b = 0, keep = null
    for (let pass = 0; pass < 3; pass++) {
      let s = 0, sx = 0, sy = 0, sxx = 0, sxy = 0
      for (let k = Math.max(0, i - span); k <= Math.min(ys.length - 1, i + span); k++) {
        const x = k - i, r = keep === null ? 0 : ys[k] - (a + b * x), w = ws[k] * (1 - (Math.abs(x) / (span + 1)) ** 3) ** 3 / (1 + (r / 3) ** 2)
        s += w; sx += w * x; sy += w * ys[k]; sxx += w * x * x; sxy += w * x * ys[k]
      }
      const d = s * sxx - sx * sx; b = d ? (s * sxy - sx * sy) / d : 0; a = (sy - b * sx) / s; keep = a
    }
    return a
  })
}
// The line may lie early or late as a whole: a bass that swells after the drum pulls it back.
// The stroke itself is where the sound above the bass, averaged over many beats, rises most.
export function settle(x, beats) {
  const step = .002, reach = 24, one = (f, src) => { const a = Math.exp(-2 * Math.PI * f / rate), o = new Float32Array(src.length); let y = 0; for (let i = 0; i < o.length; i++) o[i] = y = src[i] * (1 - a) + y * a; return o }
  const low = one(400, x), loud = Float32Array.from(x, (v, i) => Math.abs(v - low[i])), sum = new Float64Array(loud.length + 1)
  for (let i = 0; i < loud.length; i++) sum[i + 1] = sum[i] + loud[i]
  const mean = (a, b) => { const i = Math.max(0, Math.min(loud.length, Math.round(a * rate))), j = Math.max(i + 1, Math.min(loud.length, Math.round(b * rate))); return (sum[j] - sum[i]) / (j - i) }
  const found = []
  for (let c = 0; c < beats.length; c += 12) {
    const part = beats.slice(Math.max(0, c - 24), c + 24)
    let best = [0, 0], all = 0
    for (let d = -reach; d <= reach; d++) {
      let up = 0
      for (const t of part) { const a = mean(t + d * step - .010, t + d * step), b = mean(t + d * step, t + d * step + .010); up += b - a }
      const v = up; all += Math.abs(v) / (2 * reach + 1); if (v > best[0]) best = [v, d]
    }
    if (best[0] > all * 2.2) found.push({ at: c, by: best[1] * step })
  }
  if (!found.length) return beats
  // Lone wrong answers are outvoted by their neighbours.
  const calm = found.map((f, i) => { const near = found.slice(Math.max(0, i - 2), i + 3).map(v => v.by).sort((a, b) => a - b); return { at: f.at, by: near[near.length >> 1] } })
  return beats.map((t, i) => { const k = calm.findIndex(f => f.at >= i), b = calm[k] ?? calm.at(-1), a = k > 0 ? calm[k - 1] : b, w = b.at > a.at ? Math.min(1, (i - a.at) / (b.at - a.at)) : 1; return t + a.by * (1 - w) + b.by * w })
}
export function follow(x, bpm0) {
  const e = envelopes(x), env = Float32Array.from({ length: e.n }, (_, i) => e.even[0][i] * 1.4 + e.even[1][i] * .5 + e.even[2][i] * .5 + e.even[3][i] * .4)
  let mean = 0; for (const v of env) mean += v / e.n
  // Tempo of the whole: autocorrelation, near what is written on the record.
  const ac = l => { let s = 0; for (let i = 0; i + l + 1 < e.n; i++) s += (env[i] - mean) * (at(env, i + l) - mean); return s }
  let best = [bpm0, -1e9]; for (let b = bpm0 * .94; b < bpm0 * 1.06; b += .5) { const p = 60 / b * fps, s = ac(p) + ac(p * 2) + ac(p * 4); if (s > best[1]) best = [b, s] }
  const raw = chain(env, e.n, best[0])
  // Kick or snare next to each beat, then the smooth line.
  const kick = Float32Array.from({ length: e.n }, (_, i) => e.even[0][i] + e.even[2][i] * .6), near = raw.map(i => peak(kick, i, 7)), line = smooth(raw.map((i, k) => near[k]?.at ?? i), near.map(v => v ? Math.min(6, v.v) : .15), 10)
  const off = near.map((v, k) => v ? (v.at - line[k]) / fps * 1000 : null)
  return { e, env, bpm: best[0], beats: settle(x, line.map(timeOf)), off, line }
}
