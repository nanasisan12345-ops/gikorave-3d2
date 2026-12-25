// node tools/beat/chart.mjs <folder with <id>.pcm> [id]
// Writes the charts of GIKO BEAT: assets/beat/<id>.json. The PCM files (16 bit, mono, 22050 Hz)
// come from tools/beat/decode.mjs, which sends the cut songs through a browser.
//
// The beat is followed through the song (beats.mjs), never assumed to be steady. On its grid
// every sixteenth is weighed by what is heard there; patterns that come back in the music come
// back in the chart. Lanes follow the height of the melody and the two hands of the player.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pcm, fps, frameOf, spectrum, rate, at } from './dsp.mjs'
import { form } from './form.mjs'
import { pack, print, rises } from '../../src/beat-sync.js'

const [folder, only] = process.argv.slice(2), songs = JSON.parse(await readFile('assets/beat/songs.json', 'utf8'))
const seeded = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
// notes per second, smallest step in sixteenths, share of chords, holds and slides per 8 bars
export const plan = {
  easy: { rate: 1.35, grid: 4, off: .30, chord: 0, holds: 2, slides: 1, leap: 1 },
  normal: { rate: 2.45, grid: 2, off: .0, chord: .05, holds: 2.5, slides: 1.5, leap: 1 },
  hard: { rate: 4.3, grid: 1, off: .0, chord: .15, holds: 3, slides: 2, leap: 2 },
}
for (const song of songs) {
  if (only && song.id !== only) continue
  const x = pcm(join(folder, song.id + '.pcm')), { e, beats, bar, vote } = form(x, song.bpm), end = x.length / rate, random = seeded([...song.id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7))
  const first = beats.findIndex((t, i) => i % 4 === bar && t > .45), last = beats.findLastIndex(t => t < end - 1.9), bars = Math.floor((last - first) / 4), slots = bars * 16
  const time = s => { const b = first + (s >> 2), w = (s & 3) / 4; return beats[b] * (1 - w) + (beats[b + 1] ?? beats[b] + .45) * w }
  // What is heard at a sixteenth, in each band, and how high the melody is there.
  const heard = [], mag = new Float64Array(513)
  for (let s = 0; s < slots; s++) {
    const c = frameOf(time(s)), v = e.even.map(b => { let m = 0; for (let k = -4; k <= 4; k++) m = Math.max(m, at(b, c + k) * (1 - (k / 6) ** 2)); return Math.min(6, m) })
    spectrum(x, Math.round((time(s) + .035) * rate), mag)
    let p = 0, q = 0, top = 0, hold = 0
    for (let j = 14; j < 120; j++) { const w = Math.max(0, mag[j] - (mag[j - 2] + mag[j + 2]) / 2) ** 2; p += w * Math.log2(j); q += w; if (mag[j] > mag[top]) top = j }
    hold = mag[top]
    heard.push({ v, height: q ? p / q : 5, top, hold })
  }
  const loud = Array.from({ length: bars }, (_, b) => { let s = 0, n = 0; for (let i = Math.round(frameOf(time(b * 16))); i < frameOf(time(b * 16 + 15)); i++) { s += e.level[i] ?? 0; n++ } return s / n }), calm = loud.reduce((s, v) => s + v, 0) / bars
  const weigh = h => h.v[0] * .9 + h.v[1] * .7 + h.v[2] * 1.15 + h.v[3] * .3
  // A bar sounds like its neighbours two and four bars away: that is where patterns come from.
  const weight = Array.from({ length: slots }, (_, s) => { let a = weigh(heard[s]) * 1, n = 1; for (const [d, w] of [[-64, .22], [-32, .3], [32, .3], [64, .22]]) if (heard[s + d]) { a += weigh(heard[s + d]) * w; n += w } return a / n })
  const charts = {}
  for (const [level, o] of Object.entries(plan)) {
    const metre = s => s % 16 === 0 ? 1.5 : s % 4 === 0 ? 1.3 : s % 2 === 0 ? (level === 'easy' ? .55 : 1.02) : .62
    const chosen = new Map(), busy = new Set()
    // Long and sliding notes first: one of them opens or closes a phrase.
    const long = []
    for (let phrase = 0; phrase < bars; phrase += 4) {
      const want = [['slide', o.slides / 2], ['hold', o.holds / 2]].flatMap(([k, n]) => Array.from({ length: Math.floor(n) + (random() < n % 1) }, () => k))
      for (const kind of want) {
        const list = []
        for (let s = phrase * 16; s < Math.min(slots, phrase * 16 + 64) - 8; s += 4) {
          const beatsLong = kind === 'slide' ? (level === 'hard' ? [4, 6, 8] : [4, 8]) : level === 'easy' ? [4, 8] : [4, 6, 8, 12], n = beatsLong[Math.floor(random() * beatsLong.length)]
          if (s + n + 2 > slots) continue
          let free = true; for (let k = s - (level === 'easy' ? 4 : 2); k < s + n + (level === 'easy' ? 4 : 2); k++) if (busy.has(k)) free = false
          if (!free) continue
          // A held note wants a tone that stays; a slide wants a melody that moves.
          let stay = 0, move = 0; for (let k = 1; k <= n; k++) { stay += heard[s + k].hold / (heard[s].hold + .1); move += Math.abs(heard[s + k].height - heard[s + k - 1].height) }
          list.push({ s, n, up: heard[s + n].height > heard[s].height, v: weight[s] * .5 + (kind === 'hold' ? stay / n * 2 : move / n * 6 + (s % 64 >= 48 ? 1 : 0)) + random() * .8 })
        }
        const best = list.sort((a, b) => b.v - a.v)[0]
        if (!best) continue
        long.push({ ...best, kind })
        for (let k = best.s; k < best.s + best.n; k++) busy.add(k)
      }
    }
    // Then the strongest places, as many as the level and the mood of the bar allow.
    const other = level === 'easy' ? .0 : level === 'normal' ? .35 : .7
    for (let b = 0; b < bars; b += 2) {
      const from = b * 16, to = Math.min(slots, from + 32), sec = time(to - 1) - time(from), mood = Math.max(.72, Math.min(1.28, ((loud[b] + (loud[b + 1] ?? loud[b])) / 2 / calm) ** .9)), begin = b === 0 ? .7 : 1
      const count = Math.round(o.rate * sec * mood * begin), list = []
      for (let s = from; s < to; s++) {
        if (s % o.grid && !(o.off && s % 2 === 0)) continue
        const inside = long.find(l => s >= l.s && s < l.s + l.n)
        if (inside && (inside.s === s || inside.kind === 'slide' || level === 'easy' || s === inside.s + 1)) continue
        const near = long.some(l => (s < l.s && l.s - s < (level === 'easy' ? 4 : 2)) || (s >= l.s + l.n && s - l.s - l.n < (level === 'easy' ? 3 : level === 'normal' ? 2 : 1)))
        if (near) continue
        // Sixteenths only where something is really struck.
        if (s % 2 && Math.max(...heard[s].v) < 1.6) continue
        list.push({ s, v: weight[s] * metre(s) * (inside ? other : 1), inside })
      }
      list.sort((a, c) => c.v - a.v)
      let n = long.filter(l => l.s >= from && l.s < to).length
      for (const c of list) {
        if (n >= count) break
        const gap = level === 'easy' ? 3 : level === 'normal' ? 2 : 1
        let ok = true; for (let k = 1; k < gap; k++) if (chosen.has(c.s - k) || chosen.has(c.s + k)) ok = false
        // No more than four sixteenths in a row.
        if (level === 'hard') { let run = 1; for (let k = 1; chosen.has(c.s - k); k++) run++; for (let k = 1; chosen.has(c.s + k); k++) run++; if (run > 4) ok = false }
        if (ok) { chosen.set(c.s, { inside: c.inside }); n++ }
      }
    }
    // Lanes.
    const events = [...[...chosen].map(([s, v]) => ({ s, kind: 'tap', inside: v.inside })), ...long].sort((a, b) => a.s - b.s), notes = [], used = [-99, -99, -99, -99], bank = new Map(), taken = [-99, -99, -99, -99]
    let hand = -1, streak = 0
    for (const v of events) {
      const t = time(v.s), local = []; for (let k = -24; k <= 24; k += 2) if (heard[v.s + k]) local.push(heard[v.s + k].height)
      local.sort((a, b) => a - b)
      const rank = local.findIndex(h => h >= heard[v.s].height) / local.length, aim = Math.min(3, rank * 4 - .5 + (random() - .5) * .8), before = bank.get(v.s - 32) ?? bank.get(v.s - 64)
      const cost = l => {
        if (taken[l] > t - .06) return 1e6
        // While one hand holds, the other plays.
        if (v.inside && (l >> 1) === (v.inside.lane >> 1)) return 1e5
        const since = t - used[l], h = l >> 1
        return Math.abs(l - aim) * .8 + (since < .14 ? 60 : since < .26 ? 7 : since < .5 ? 1.6 : 0) + (h === hand ? streak * .55 : 0) + (before === l ? -1.5 : 0) + random() * .25
      }
      const lane = [0, 1, 2, 3].sort((a, b) => cost(a) - cost(b))[0]
      if (cost(lane) >= 1e5) continue
      const h = lane >> 1
      streak = h === hand ? streak + 1 : 1; hand = h; used[lane] = t; bank.set(v.s, lane); v.lane = lane
      const ms = Math.round(t * 1000)
      if (v.kind === 'tap') {
        notes.push([ms, lane])
        // A second note for the other hand where everything sounds at once.
        const strong = heard[v.s].v, full = strong[0] > 1.2 && strong[2] > 1.2 && v.s % 4 === 0
        if (!v.inside && full && random() < o.chord * (v.s % 16 === 0 ? 3.2 : 1.5)) { const l = 3 - lane; if (taken[l] < t - .06 && t - used[l] > .24) { notes.push([ms, l]); used[l] = t } }
      } else if (v.kind === 'hold') {
        const until = time(v.s + v.n) - (level === 'easy' ? .06 : .04)
        taken[lane] = used[lane] = until
        notes.push([ms, lane, Math.round(until * 1000) - ms])
      } else {
        // The way of a slide: one lane per step, turning back at the edge.
        const steps = Math.max(1, Math.min(level === 'hard' ? 3 : 2, Math.round(v.n / 4) + (o.leap > 1 && v.n > 4 ? 1 : 0))), way = []
        let l = lane, d = v.up ? 1 : -1; if (l + d < 0 || l + d > 3) d = -d
        for (let k = 1; k <= steps; k++) { if (l + d < 0 || l + d > 3) d = -d; l += d; way.push([Math.round(time(v.s + Math.round(v.n * k / steps)) * 1000) - ms, l]) }
        for (const q of [lane, ...way.map(w => w[1])]) used[q] = taken[q] = t + way.at(-1)[0] / 1000
        notes.push([ms, lane, way])
      }
    }
    charts[level] = notes.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  }
  const whole = Float32Array.from(x, v => v / 32768), marks = Buffer.from(pack(rises(whole, rate, print.from, print.count))).toString('base64')
  // Difficulty as a number: how many notes come in the thickest ten seconds.
  const rank = n => { let m = 0; for (const [t] of n) m = Math.max(m, n.filter(k => k[0] >= t && k[0] < t + 10000).length); return Math.max(1, Math.round(m / 5.2)) }
  const grid = beats.slice(first, last + 2).map(t => Math.round(t * 1000)), tempo = Math.round(60000 * (grid.length - 1) / (grid.at(-1) - grid[0]))
  const peak = Math.max(...loud), mood = loud.map(v => Math.round(v / peak * 100) / 100)
  await writeFile('assets/beat/' + song.id + '.json', JSON.stringify({ id: song.id, tempo, end: Math.round(end * 1000), beats: grid, mood, rank: Object.fromEntries(Object.entries(charts).map(([k, n]) => [k, rank(n)])), charts, marks }) + '\n')
  console.log(song.id.padEnd(18), 'bar', vote.map(v => v.toFixed(2)).join('/'), 'bars', bars, 'tempo', tempo, Object.entries(charts).map(([k, n]) => `${k} ${n.length} notes ${(n.length / (end - 2)).toFixed(1)}/s holds ${n.filter(v => typeof v[2] === 'number').length} slides ${n.filter(v => Array.isArray(v[2])).length} Lv${rank(n)} lanes ${[0, 1, 2, 3].map(l => n.filter(v => v[1] === l).length).join('/')}`).join(' | '))
}
