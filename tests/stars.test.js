import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, width: 1 }) }) }) }
const { apart, best, compass, horizon, moon, night, planet, planets, sidereal, sun, turnTo, vector } = await import('../src/ephemeris.js')
const { constellations } = await import('../src/star-atlas.js')
const { homes, meteors, picks, showers, tonight } = await import('../src/tonight.js')
const { domeRoom, rest, running, showTime, skyAt } = await import('../src/dome-show.js')
const { chartPage } = await import('../src/star-chart.js')
const { jupiterMoons } = await import('../src/star-sky.js')
const { Dome } = await import('../worker/dome.js')
const { richNames } = await import('../tools/model.mjs')

const utc = (...a) => Date.UTC(a[0], a[1] - 1, ...a.slice(2)), near = (a, b, by, what) => assert(Math.abs(a - b) <= by, `${what}: ${a}, should be ${b}`)
const place = (n, t) => n === '月' ? moon(t) : n === '太陽' ? sun(t) : planet(n, t)
const between = (a, b, t) => { const p = place(a, t), q = place(b, t); return apart(p, q) }

test('the planets, the Sun and the Moon stand where they stood on days everybody knows', () => {
  assert(between('木星', '土星', utc(2020, 12, 21, 18)) < .16, 'the great conjunction')
  assert(between('太陽', '月', utc(2024, 4, 8, 18, 18)) < 1.1, 'a total eclipse')
  assert(between('太陽', '月', utc(2026, 8, 12, 17, 46)) < 1.2, 'another one')
  assert(moon(utc(2025, 3, 14, 6, 55)).phase > 178, 'full')
  assert(between('太陽', '火星', utc(2025, 1, 16, 2)) > 174, 'Mars at its opposition')
  near(planet('火星', utc(2025, 1, 12, 14)).size * 3600, 14.6, .3, 'and how large it was')
  assert(Math.abs(planet('土星', utc(2025, 3, 23, 16)).open) < .3, 'the rings of Saturn from the side')
  near(Math.abs(planet('土星', utc(2017, 10, 16)).open), 27, .4, 'and wide open')
})

test('the sky of the town: stars rise in the east, and the night begins when it is dark', () => {
  const t = utc(2026, 12, 27, 12), pole = horizon({ ra: 37.95, dec: 89.26 }, t)
  near(pole.alt, 34.7, 1, 'the Pole star is as high as the town is north')
  const sirius = { ra: 101.29, dec: -16.72 }, a = horizon(sirius, t), b = horizon(sirius, t + 3600e3)
  assert(a.az > 90 && a.az < 180 && b.az > a.az && b.alt > a.alt, 'rising in the south-east')
  assert.match(compass(a.az), /東/)
  const n = night(t)
  assert(n.from > utc(2026, 12, 27, 8) && n.from < utc(2026, 12, 27, 10) && n.to > utc(2026, 12, 27, 20) && n.to < utc(2026, 12, 27, 22))
  // The matrix for the dome and the height of a star say the same.
  const m = turnTo(t), v = vector(sirius.ra, sirius.dec)
  near(Math.asin(m[3] * v[0] + m[4] * v[1] + m[5] * v[2]) * 180 / Math.PI, a.alt, .01, 'height')
  assert(Number.isFinite(sidereal(t)))
  const top = best(() => sirius, n.from, n.to, 10)
  near(horizon(sirius, top.at).az, 180, 6, 'highest in the south')
})

test('the moons of Jupiter', () => {
  // The worked example of Meeus for 16 December 1992, 0h.
  const m = jupiterMoons(utc(1992, 12, 16)), x = m.map(s => Array.isArray(s) ? s[0] : s.x)
  assert.equal(m.length, 4)
  ;[-3.44, 7.44, 1.24, 7.08].forEach((v, i) => near(x[i], v, .25, 'moon ' + i))
})

test('the figures are whole: every line has its two stars', () => {
  assert.equal(constellations.length, 38)
  assert.equal(new Set(constellations.map(c => c.name)).size, 38)
  assert.equal(constellations.filter(c => c.zodiac).length, 12)
  for (const c of constellations) {
    assert(c.about.length > 6 && (c.lines.length || c.name === 'みなみのうお座'), c.name)
    for (const line of c.lines) for (const s of [...line]) assert(c.stars[s], c.name + ' ' + s)
    for (const s of Object.values(c.stars)) assert(s[0] >= 0 && s[0] < 360 && Math.abs(s[1]) <= 90 && s[2] > -1.6 && s[2] < 6.5, c.name)
  }
  assert.equal(homes.length, 38)
})

test('every night of two years has three figures, a next shower, and hours that fit', () => {
  const seen = new Set()
  for (let d = 0; d < 730; d += 3) {
    const t = utc(2026, 12, 27, 12) + d * 86400e3, n = tonight(t)
    assert.equal(n.picks.length, 3)
    for (const p of n.picks) {
      seen.add(p.name)
      assert(p.at >= n.dark.from && p.at <= n.dark.to, 'in the dark')
      assert(horizon(p, p.at).alt > 15, p.name + ' stands well over the ground')
    }
    assert(n.next || n.main)
    if (n.main) assert(horizon(n.main, n.main.at ?? (n.main.from + n.main.to) / 2).alt > 0, n.main.name)
    assert.equal(tonight(t), n, 'kept for the night')
  }
  assert(seen.size >= 12, 'and they change with the season: ' + seen.size)
})

test('the Perseids are announced in August, the Geminids in December', () => {
  const main = (...a) => tonight(utc(...a)).main?.name ?? ''
  assert.match(main(2027, 8, 12, 14), /ペルセウス/)
  assert.match(main(2027, 12, 14, 12), /ふたご/)
  assert.equal(tonight(utc(2027, 3, 5, 12)).main, null)
  assert(showers.length >= 10)
  assert.equal(typeof meteors, 'function')
  assert.equal(typeof picks, 'function')
})

test('the page of the chart says it in words', () => {
  const html = chartPage(utc(2027, 8, 12, 12))
  assert.match(html, /おすすめの星座/)
  assert.match(html, /ペルセウス座流星群/)
  assert.match(html, /月/)
  assert(!/undefined|NaN|null/.test(html))
  for (let d = 0; d < 400; d += 7) assert(!/undefined|NaN|null/.test(chartPage(utc(2027, 1, 1, 3) + d * 86400e3)))
})

test('under the dome five hours pass in ten minutes, for everybody alike', () => {
  const show = { at: 1e12, until: 1e12 + showTime }
  assert(running(show, 1e12) && running(show, 1e12 + showTime - 1) && !running(show, 1e12 + showTime) && !running(null, 1e12))
  assert.equal(skyAt(show, 1e12 + showTime, 0) - skyAt(show, 1e12, 0), 5 * 3600e3)
  assert.equal(skyAt(show, 1e12 - 999, 7), skyAt(show, 1e12, 7))
})

test('the server puts the lamps out for the room only, and not twice at once', () => {
  const kept = new Map(), all = []
  const kv = { get: k => structuredClone(kept.get(k)), put: (k, v) => kept.set(k, structuredClone(v)), delete: k => kept.delete(k) }
  const town = { broadcast(m, except, only) { for (const p of all) if (only(p.state)) p.got.push(structuredClone(m)) } }
  const come = (name, room = domeRoom) => { const p = { got: [], state: { id: name, name, room }, send: t => p.got.push(JSON.parse(t)), deserializeAttachment: () => p.state }; all.push(p); return p }
  const dome = new Dome(town, kv), a = come('a'), b = come('b'), away = come('c', 'plaza'), act = (p, on, at) => { for (const q of all) q.got.length = 0; dome.handle(p, p.state, { type: 'dome', on }, at) }
  act(away, true, 1e6); assert(!kept.has('dome'))
  act(a, 'yes', 1e6); assert(!kept.has('dome'))
  act(a, true, 1e6)
  assert.deepEqual(b.got, [{ type: 'dome', now: 1e6, show: { at: 1e6, until: 1e6 + showTime }, by: 'a' }])
  assert.equal(away.got.length, 0)
  act(b, false, 1e6 + rest - 1); assert(kept.has('dome'), 'too soon')
  // Whoever comes later is told, after a sleep of the server too.
  const woken = new Dome(town, kv), late = come('d')
  woken.moved(late, 1e6 + 60e3); assert.equal(late.got.at(-1).show.at, 1e6)
  away.got.length = 0; woken.moved(away, 1e6 + 60e3); assert.equal(away.got.length, 0)
  act(b, true, 1e6 + 5000); assert.equal(dome.show.at, 1e6, 'already dark: it does not begin again'); assert.equal(a.got.length, 0)
  act(b, false, 1e6 + 9000); assert(!kept.has('dome')); assert.equal(a.got[0].show, null)
  act(a, true, 1e6 + 20000); assert.equal(dome.load(1e6 + 20000 + showTime), null, 'the lamps come on by themselves')
  const worker = readFileSync('worker/town.js', 'utf8')
  assert.match(worker, /^ {2}dome = new Dome\(/m)
  assert.match(worker, /dome: true/)
})

test('the pieces of the room are in the page', () => {
  for (const n of ['star-stand', 'star-balls', 'star-tripod', 'star-tube', 'star-chair', 'star-table', 'star-globe']) assert([...richNames].includes(n), n)
})
