// MASTER TEMPO and KEY SHIFT: a song runs at one speed and sounds at another pitch. It is read at the
// speed of the pitch, in pieces that overlap; each new piece begins where the wave goes on as the last
// one would have, as near as can be to where the song should be. While one piece can simply go on, it
// does, so a drum keeps its stroke. The song never strays further than `reach` from its beat.
const { cos, floor, max, min, round, sqrt, PI } = Math
const reach = .0105, hold = .020, look = .023, coarse = 8

export class Stretch {
  constructor(rate) { this.hop = round(hold * rate); this.a = this.b = 0; this.u = 0; this.one = [0, 0]; this.two = [0, 0] }
  // Begins anew at `at` (ms of the song).
  reset(at) { this.a = this.b = at; this.u = 0 }
  // One sample to out. at: where the song should be; run: its speed; pitch: how fast it is read;
  // read(song, ms, out): the song itself; each: ms of one sample.
  run(read, song, at, run, pitch, each, out) {
    if (this.u >= this.hop) { this.u = 0; this.a = this.b; this.next(song, at, run, pitch, each) }
    const { one, two } = this, w = .5 - .5 * cos(PI * this.u / this.hop), go = pitch * each
    read(song, this.b, two)
    if (this.a === this.b) { out[0] = two[0]; out[1] = two[1] }
    else { read(song, this.a, one); out[0] = one[0] + (two[0] - one[0]) * w; out[1] = one[1] + (two[1] - one[1]) * w }
    this.a += go
    this.b += go
    this.u++
  }
  next(song, at, run, pitch, each) {
    const { rate, l, r } = song, k = rate / 1000, long = round(look * rate / coarse) * coarse, R = round(reach * rate), from = floor((this.b + song.lag) * k)
    // In the middle of its time the new piece shall be where the song is.
    const wish = (at + (run - pitch) * each * this.hop - this.b) * k, lo = Math.ceil((wish - R) / coarse), hi = floor((wish + R) / coarse), n = long / coarse, m = hi - lo + n
    if (from < 1 || from + lo * coarse < 1 || from + max(0, hi) * coarse + long >= l.length) { this.b += wish / k; return }
    const sum = (i, c) => { let v = 0; for (let j = 0; j < coarse; j++) v += l[i + j] + r[i + j]; return v * c }
    const T = this.t ??= new Float32Array(256), S = this.s ??= new Float32Array(1024)
    let et = 1
    for (let i = 0; i < n; i++) { T[i] = sum(from + i * coarse, 1e-5); et += T[i] * T[i] }
    for (let i = 0; i < m; i++) S[i] = sum(from + (lo + i) * coarse, 1e-5)
    let e = 1, best = -9, pick = 0
    for (let i = 0; i < n; i++) e += S[i] * S[i]
    for (let c = 0; c <= hi - lo; c++) {
      let dot = 0
      for (let i = 0; i < n; i++) dot += T[i] * S[c + i]
      const like = dot / sqrt(et * e) - .3 * (((c + lo) * coarse - wish) / R) ** 2
      if (like > best) { best = like; pick = c + lo }
      if (c < hi - lo) e += S[c + n] * S[c + n] - S[c] * S[c]
    }
    if (!pick) return
    // To the sample.
    let fine = pick * coarse, most = -Infinity
    for (let q = pick * coarse - coarse + 1; q < pick * coarse + coarse; q++) {
      if (from + q < 1 || from + q + long >= l.length) continue
      let dot = 0, ee = 1
      for (let i = 0; i < long; i += 3) { const x = l[from + i] + r[from + i], y = l[from + q + i] + r[from + q + i]; dot += x * y; ee += y * y }
      const v = dot / sqrt(ee)
      if (v > most) { most = v; fine = q }
    }
    this.b += fine / k
  }
}
export const pitchOf = semitones => 2 ** (min(12, max(-12, semitones)) / 12)
