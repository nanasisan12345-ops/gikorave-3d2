// What to look for tonight: constellations, planets, the Moon, shooting stars. Worked out from the date.
import { constellations } from './star-atlas.js'
import { apart, best, clockText, compass, evening, heightWord, horizon, moon, moonName, night, planet, planets, sun, vector } from './ephemeris.js'

const hour = 3600e3, day = 24 * hour
// The main showers as the National Astronomical Observatory of Japan lists them: from, to, the usual
// night of the most, how many an hour in Japan under a dark sky; and where they seem to come from.
export const showers = [
  { name: 'しぶんぎ座流星群', from: [12, 28], to: [1, 12], top: [1, 4], many: 30, ra: 230, dec: 49 },
  { name: '4月こと座流星群', from: [4, 14], to: [4, 30], top: [4, 22], many: 10, ra: 271, dec: 34 },
  { name: 'みずがめ座η流星群', from: [4, 19], to: [5, 28], top: [5, 6], many: 5, ra: 338, dec: -1 },
  { name: 'みずがめ座δ南流星群', from: [7, 12], to: [8, 23], top: [7, 31], many: 5, ra: 340, dec: -16 },
  { name: 'ペルセウス座流星群', from: [7, 17], to: [8, 24], top: [8, 13], many: 40, ra: 48, dec: 58 },
  { name: '10月りゅう座流星群', from: [10, 6], to: [10, 10], top: [10, 9], many: 2, ra: 263, dec: 56 },
  { name: 'オリオン座流星群', from: [10, 2], to: [11, 7], top: [10, 21], many: 10, ra: 95, dec: 16 },
  { name: 'おうし座南流星群', from: [9, 20], to: [11, 20], top: [11, 5], many: 3, ra: 52, dec: 15 },
  { name: 'おうし座北流星群', from: [10, 20], to: [12, 10], top: [11, 12], many: 2, ra: 58, dec: 22 },
  { name: 'しし座流星群', from: [11, 6], to: [11, 30], top: [11, 18], many: 4, ra: 152, dec: 22 },
  { name: 'ふたご座流星群', from: [12, 4], to: [12, 20], top: [12, 14], many: 60, ra: 112, dec: 33 },
]
const calendar = ms => { const d = new Date(ms + 9 * hour); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()] }
const midnight = (y, [m, d]) => Date.UTC(y, m - 1, d) - 9 * hour
export const dateText = ms => { const [, m, d] = calendar(ms); return m + '月' + d + '日' }

// The evening that ends in the morning of the day named has the most of them after midnight.
export function meteors(ms) {
  const tonight = evening(ms), dawn = tonight + day, [y] = calendar(dawn), list = []
  for (const s of showers) for (const year of [y - 1, y, y + 1]) {
    const top = midnight(year, s.top), from = midnight(year - (s.from[0] > s.top[0]), s.from), to = midnight(year + (s.to[0] < s.top[0]), s.to)
    if (to + day <= tonight) continue
    list.push({ ...s, top, on: from <= dawn && to >= tonight, away: Math.round((top - dawn) / day) })
    break
  }
  const on = list.filter(s => s.on), coming = list.filter(s => s.away >= 0 && s.many >= 5).sort((a, b) => a.away - b.away)
  // The one that gives most tonight.
  const lively = s => s.many * Math.exp(-Math.abs(s.away) / 2.2), main = on.sort((a, b) => lively(b) - lively(a))[0] ?? null, next = coming.find(s => s !== main)
  return { main: main && describe(main, ms), next: next ? describe(next, next.top - 6 * hour) : null }
}
function describe(s, ms) {
  const n = night(ms), up = best(() => s, n.from, n.to, 15)
  if (!up) return { ...s, when: null }
  // Good hours: the place they come from stands within a third of its best height.
  let from = null, to = null, spoil = 0, steps = 0
  for (let t = n.from; t <= n.to; t += 600e3) {
    if (horizon(s, t).alt < Math.max(15, up.alt * .66)) continue
    from ??= t; to = t; steps++
    const m = moon(t)
    if (horizon(m, t).alt > 0 && m.lit > .35) spoil++
  }
  return { ...s, from, to, best: up.at, side: compass(up.az), when: clockText(from) + '〜' + clockText(to), moonlit: spoil / steps > .5 }
}

const middle = c => { const v = Object.values(c.stars).map(s => vector(s[0], s[1])).reduce((a, b) => a.map((x, i) => x + b[i]), [0, 0, 0]); return { ra: (Math.atan2(v[1], v[0]) / Math.PI * 180 + 360) % 360, dec: Math.atan2(v[2], Math.hypot(v[0], v[1])) / Math.PI * 180 } }
export const homes = constellations.map(c => ({ ...c, ...middle(c), bright: Object.values(c.stars).reduce((n, s) => n + Math.max(0, 3.6 - s[2]) ** 1.5, 0) }))
const loved = { オリオン座: 6, さそり座: 6, はくちょう座: 5, しし座: 4, カシオペヤ座: 4, おおぐま座: 4, こと座: 3, おうし座: 3, ふたご座: 3, ペガスス座: 3, わし座: 2, いて座: 2, うしかい座: 2, おとめ座: 1, おおいぬ座: 3 }
// Three for tonight: high in the evening, and not the same three every day.
export function picks(ms) {
  const n = night(ms), to = Math.min(n.to, n.from + 5.2 * hour), date = Math.floor(evening(ms) / day), found = []
  for (const c of homes) {
    const b = best(() => c, n.from, to, 24)
    if (!b) continue
    const turn = ((date * 7 + c.name.charCodeAt(0) * 13 + c.name.charCodeAt(1)) % 11) / 11
    found.push({ ...c, ...b, side: compass(b.az), height: heightWord(b.alt), clock: clockText(b.at), worth: c.bright * .32 + (loved[c.name] ?? 0) + b.alt / 26 + turn * 8 })
  }
  return found.sort((a, b) => b.worth - a.worth).slice(0, 3)
}
export function wanderers(ms) {
  const n = night(ms, 6), list = []
  for (const name of planets.slice(0, 5)) {
    const b = best(t => planet(name, t), n.from, n.to, 8)
    if (!b) continue
    const p = planet(name, b.at), near = apart(p, sun(b.at)) < 13
    if (near) continue
    const evening_ = b.from < n.from + 20 * 60e3, morning = b.to > n.to - 20 * 60e3
    const span = evening_ && morning ? '一晩中' : evening_ ? '日が暮れてから ' + clockText(b.to) + ' ごろまで' : morning ? clockText(b.from) + ' ごろから明け方まで' : clockText(b.from) + '〜' + clockText(b.to)
    list.push({ name, ...b, mag: p.mag, span, side: compass(b.az), clock: clockText(b.at) })
  }
  return list
}
export function moonTonight(ms) {
  const n = night(ms, 1), b = best(moon, n.from, n.to, 3), m = moon(b?.at ?? evening(ms) + 21 * hour)
  return { phase: m.phase, lit: m.lit, name: moonName(m.phase), up: b, span: b ? clockText(b.from) + '〜' + clockText(b.to) : null }
}
let kept = null
export function tonight(ms) {
  const key = evening(ms)
  if (kept?.key === key) return kept
  // Asked for the whole night at once, so that it reads the same at any time of the evening.
  const noon = key + 13 * hour
  return kept = { key, date: dateText(key + 12 * hour), dark: night(noon), picks: picks(noon), wanderers: wanderers(noon), moon: moonTonight(noon), ...meteors(noon) }
}
