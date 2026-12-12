// "TIDAL BREAK" — original half-time dubstep score. No samples or MIDI dependencies.
// The render runs at build time, keeping the in-game audio thread free of synth work.
import { Mp3Encoder } from '@breezystack/lamejs'
import { writeFile, mkdir } from 'node:fs/promises'
const rate = 44100,
  step = 4725,
  count = 64 * 16 * step,
  tau = Math.PI * 2,
  sin = Math.sin,
  exp = Math.exp
const hz = (n) => 440 * 2 ** ((n - 69) / 12)
const left = new Float32Array(count),
  right = new Float32Array(count)
const fxL = new Float32Array(count),
  fxR = new Float32Array(count),
  duck = new Float32Array(count).fill(1)
let seed = 281
const noise = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1
const clip = (x) => x / (1 + Math.abs(x))
const ramp = (x) => Math.min(1, Math.max(0, x))
function render(start, seconds, fn, wet = 0, pan = 0) {
  const n = Math.round(rate * seconds),
    off = Math.round(start * step)
  for (let i = 0; i < n; i++) {
    const j = (off + i) % count,
      s = fn(i / rate, i / n, i) * ramp((n - i) / 88),
      l = s * (1 - pan),
      r = s * (1 + pan)
    left[j] += l
    right[j] += r
    fxL[j] += l * wet
    fxR[j] += r * wet
  }
}
function kick(at, gain = 1) {
  render(at, 0.45, (t, u, i) => {
    const j = (at * step + i) % count
    duck[j] = Math.min(duck[j], 0.11 + 0.89 * ramp((t - 0.034) * 6.8))
    const p = tau * (47 * t + 1.36 * (1 - exp(-94 * t)) + 1.64 * (1 - exp(-17 * t)))
    return gain * (0.99 * clip(sin(p) * 3.8 * exp(-11 * t)) + 0.19 * noise() * exp(-320 * t)) * exp(-3 * t)
  })
}
function snare(at, gain = 1) {
  let z = 0,
    lo = 0
  render(
    at,
    0.58,
    (t, u) => {
      const p = tau * (184 * t + 1.45 * (1 - exp(-67 * t)))
      const r = noise()
      lo += 0.32 * (r - lo)
      z += 0.92 * (r - z)
      const snaps = t < 0.032 ? 0.5 + 0.5 * Math.cos(t * 580) : 0.8
      return (
        gain *
        (sin(p) * 0.71 * exp(-17 * t) +
          sin(p * 1.54) * 0.28 * exp(-29 * t) +
          (z - lo) * (0.67 * exp(-8.9 * t) + 0.39 * exp(-36 * t)) * snaps)
      )
    },
    0.34,
  )
}
function hat(at, gain, len = 0.055, pan = 0.17) {
  let z = 0
  render(
    at,
    len,
    (t, u) => {
      const r = noise(),
        s = r - z
      z = r
      return s * gain * exp(-5 * u)
    },
    0.14,
    pan,
  )
}
function splash(at, len, reverse = false) {
  let z = 0,
    low = 0
  render(
    at,
    len,
    (t, u) => {
      const q = reverse ? u : 1 - u,
        r = noise()
      low += 0.16 * (r - low)
      z += (0.32 + 0.65 * q) * (r - z)
      return 0.27 * (z - low) * q ** 2.4
    },
    0.53,
    -0.12,
  )
}
// Band-limited unison lead and stabs, spread symmetrically across the field.
function tone(at, n, steps, gain, pad = false) {
  const len = (steps * step) / rate
  for (const s of [-1, 1]) {
    const f = hz(n) * (1 + s * 0.004)
    render(
      at,
      len,
      (t, u) => {
        const p = tau * (f * t + 0.022 * sin(32 * t) + s * 0.02),
          b = exp(-(pad ? 2 : 4) * u)
        return (
          gain *
          (sin(p) + b * (0.43 * sin(2 * p) + 0.31 * sin(3 * p) + 0.17 * sin(4 * p) + 0.1 * sin(p * 5))) *
          ramp(t / (pad ? 0.055 : 0.008)) *
          ramp((1 - u) * 4) *
          (0.45 + 0.55 * b)
        )
      },
      pad ? 0.29 : 0.45,
      s * 0.64,
    )
  }
}
// Sub oscillator, distorted FM pair, and a resonant sweep. The rhythmic gate is per voice.
function bass(at, n, steps, kind) {
  let phase = 0,
    lp = 0,
    bp = 0
  const len = (steps * step) / rate
  render(at, len, (t, u, i) => {
    const mod = 0.5 - 0.5 * Math.cos(tau * (kind === 0 ? 1 : kind === 1 ? 3 : kind === 2 ? 2 : 5) * u)
    phase += ((tau * hz(n)) / rate) * (1 + 0.72 * exp(-90 * t) - (kind === 3 ? 0.39 * u ** 3 : 0))
    const sweep = kind === 0 ? 1 - u : kind === 1 ? mod : kind === 2 ? u : mod
    const growl = sin(
      phase * 2 + (2 + 6 * sweep) * sin(phase * (kind === 1 ? 3 : 2) + 2.5 * sin(phase * 4.014)),
    )
    const metal = sin(phase * 4.01 + (1 + sweep * 4.5) * sin(phase * (kind === 2 ? 9 : 5.001)))
    const high = clip(3.7 * (growl + 0.52 * metal + 0.47 * sin(phase * 2)))
    const f = 0.041 + 0.26 * sweep * sweep
    lp += f * bp
    bp += f * (high - lp - 0.49 * bp)
    const v =
      0.5 * sin(phase) +
      0.12 * sin(phase * 2) +
      (0.29 * lp + 0.24 * bp + 0.09 * high) * (kind === 3 ? 0.3 + 0.7 * mod : 1)
    return v * ramp(t * 260) * ramp((1 - u) * 15) * duck[at * step + i]
  })
}
const chords = [
  [53, 60, 65, 68, 72],
  [49, 56, 60, 65, 68],
  [56, 60, 63, 68, 72],
  [51, 58, 63, 67, 70],
]
const roots = [29, 25, 32, 27]
const riff = [
  [0, 5, 0, 0],
  [5, 1, 12, 2],
  [6, 2, 7, 3],
  [9, 3, 0, 1],
  [12, 2, 12, 0],
  [14, 2, 3, 2],
]
const reply = [
  [0, 2, 0, 0],
  [3, 3, 7, 2],
  [6, 2, 0, 3],
  [9, 2, 12, 2],
  [11, 1, 7, 1],
  [12, 4, 0, 3],
]
const shift = [
  [0, 3, 0, 2],
  [3, 1, 12, 0],
  [4, 4, 0, 1],
  [10, 1, 12, 3],
  [11, 2, 0, 0],
  [13, 3, 7, 2],
]
const hooks = [
  [
    [0, 77, 2],
    [3, 80, 2],
    [6, 84, 3],
    [11, 82, 1],
    [12, 80, 3],
  ],
  [
    [2, 77, 3],
    [6, 72, 2],
    [10, 75, 2],
    [13, 77, 3],
  ],
  [
    [0, 80, 3],
    [4, 84, 2],
    [7, 87, 2],
    [10, 84, 2],
    [13, 80, 2],
  ],
  [
    [0, 79, 2],
    [3, 75, 3],
    [8, 77, 2],
    [11, 79, 2],
    [14, 75, 2],
  ],
]
for (let bar = 0; bar < 64; bar++) {
  const at = bar * 16,
    b = bar % 4,
    root = roots[b],
    chord = chords[b]
  const drop = (bar >= 8 && bar < 24) || (bar >= 36 && bar < 60)
  const rise = (bar >= 4 && bar < 8) || (bar >= 32 && bar < 36)
  const end = bar === 7 || bar === 35
  if ([0, 8, 16, 24, 36, 44, 52, 60].includes(bar)) splash(at, 2.67)
  if ([4, 32].includes(bar)) {
    splash(at, 6.51, true)
    render(
      at,
      6.51,
      (t, u) => 0.09 * u * sin(tau * 184 * (t + 0.185 * t * t) + 2 * sin(59 * t)) * (0.6 + 0.4 * sin(t * 29)),
      0.37,
    )
  }
  if (drop || bar < 7 || (bar >= 28 && !end)) {
    kick(at)
    if (drop) {
      kick(at + (bar % 2 ? 6 : 5), 0.85)
      if (b !== 3) kick(at + (bar % 2 ? 13 : 11), 0.92)
    } else if (bar < 4 || bar >= 60) kick(at + 11, 0.7)
    snare(at + 8)
    if (bar % 8 === 7) {
      snare(at + 13, 0.42)
      snare(at + 14, 0.54)
      snare(at + 15, 0.8)
    }
    for (let n = 0; n < 16; n += 2)
      hat(at + n + (n % 4 ? 0.09 : 0), n % 4 ? 0.163 : 0.082, n % 4 ? 0.129 : 0.061, n % 4 ? 0.28 : -0.25)
    if (b % 2) for (let i = 0; i < 4; i++) hat(at + 14 + i * 0.5, 0.079 + i * 0.012, 0.044, i * 0.3 - 0.45)
  }
  if (rise) {
    for (let i = 0; i < (end ? 12 : 16); i += [4, 2, 1, 0.5][b])
      snare(at + i, 0.21 + (0.42 * (b + i / 16)) / 4)
  }
  if (drop) {
    let seq = (bar >= 36 ? [shift, riff, reply, shift] : [riff, reply, riff, shift])[b]
    for (const [start, len, offset, k] of seq) {
      if (bar % 8 === 7 && start > 10) continue
      bass(at + start, root + offset, len - 0.065, (k + (bar >= 36 ? 1 : 0)) % 4)
    }
    if (b % 2 === 1 || bar >= 52)
      for (const [off, n, l] of hooks[b]) if (off >= 8 || bar >= 52) tone(at + off, n, l, 0.058)
    for (const o of [2, 10]) for (const n of chord.slice(1)) tone(at + o, n, 1.35, 0.022)
  } else {
    for (const n of chord) tone(at, n, end ? 10 : 16, 0.034, true)
    for (const [off, n, l] of hooks[b]) if (!end || off < 8) tone(at + off, n, l, 0.068)
    render(at, end ? 1.13 : 1.71, (t, u) => 0.32 * sin(tau * hz(root) * t) * ramp(t * 15) * ramp(8 * (1 - u)))
    if (bar >= 24 && bar < 36)
      for (let j = 0; j < 8; j++) tone(at + j * 2, chord[1 + (j % 4)] + 12, 1.65, 0.026)
  }
}
// Dark ping-pong eighth echoes, short stereo room and bounded output peaks.
const l = new Int16Array(count),
  r = new Int16Array(count)
let power = 0
for (let i = 0; i < count; i++) {
  const a = fxR[i - step * 3] || 0,
    b = fxL[i - step * 3] || 0
  fxL[i] += 0.33 * a + 0.29 * (fxR[i - 3899] || 0) + 0.15 * (fxL[i - 6047] || 0)
  fxR[i] += 0.33 * b + 0.29 * (fxL[i - 4201] || 0) + 0.15 * (fxR[i - 5417] || 0)
  const gain = 0.94 * ramp(i / 96) * ramp((count - i) / 12000)
  l[i] = 30800 * Math.tanh((left[i] + 0.39 * a + 0.24 * (fxR[i - 3953] || 0)) * gain)
  r[i] = 30800 * Math.tanh((right[i] + 0.39 * b + 0.24 * (fxL[i - 3671] || 0)) * gain)
  power += l[i] ** 2 + r[i] ** 2
}
const enc = new Mp3Encoder(2, rate, 160),
  chunks = []
for (let i = 0; i < count; i += 1152)
  chunks.push(Buffer.from(enc.encodeBuffer(l.subarray(i, i + 1152), r.subarray(i, i + 1152))))
chunks.push(Buffer.from(enc.flush()))
await mkdir('dist', { recursive: true })
await writeFile('dist/Tidal-Break.mp3', Buffer.concat(chunks))
console.log('TIDAL BREAK', count / rate, 's', 10 * Math.log10(power / (2 * count * 32768 ** 2)), 'dBFS RMS')
