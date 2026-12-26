import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, width: 1 }) }) }) }
globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }) } }
const { films, spares, lists, slots, minutesOf, bill, programme, stand, dayOf, clock, clockText, minute } = await import('../src/cinema-films.js')
const { frameIn, lensFor } = await import('../src/cinema.js')
const { cinemaHall, screen, steps, rows, places, lobby, stand: shop } = await import('../src/cinema-hall.js')
const { indoorLevel, hitTiers } = await import('../src/station-steps.js')
const { menus, validOrder } = await import('../src/orders.js')
const { town } = await import('../src/town.js').then(m => ({ town: m }))

const at = (h, m, s = 0) => Date.UTC(2026, 11, 26, h - 9, m, s)

test('thirty films and six spares, each once, each short enough for its place', () => {
  assert.equal(films.length, 30)
  assert(spares.length >= 6)
  const all = [...films, ...spares]
  assert.equal(new Set(all.map(f => f.id)).size, all.length)
  assert.equal(new Set(all.map(f => f.title)).size, all.length)
  for (const f of all) {
    assert.match(f.id, /^[\w-]{11}$/)
    assert(f.title && f.original && f.by && f.note, f.id)
    assert(f.long > 60 && f.long < 19.5 * 60, f.title)
  }
})

test('another programme every day, and every film within ten days', () => {
  const today = dayOf(at(12, 0))
  for (let d = today; d < today + 400; d++) {
    assert.equal(bill(d).length, 3)
    assert.notDeepEqual(bill(d).map(f => f.id), bill(d + 1).map(f => f.id))
    assert(bill(d).every(f => !bill(d + 1).includes(f)), 'no film two days in a row')
  }
  const turn = Array.from({ length: 10 }, (_, i) => bill(Math.floor(today / 10) * 10 + i)).flat()
  assert.equal(new Set(turn).size, 30)
  assert.notDeepEqual(bill(today).map(f => f.id), bill(today + 10).map(f => f.id))
  // The day changes at midnight in Japan.
  assert.equal(dayOf(at(23, 59, 59)) + 1, dayOf(at(24, 0)))
})

test('the hour is filled: fixed minutes on multiples of five, every film of the day, short pauses', () => {
  let shown = 0
  for (let day = 20000; day < 20100; day++) {
    const list = slots(day), today = bill(day)
    assert.equal(list[0].m, 0)
    list.forEach(({ m, k }, i) => {
      assert.equal(m % 5, 0)
      const end = m * 60 + today[k].long, next = (list[i + 1]?.m ?? 60) * 60
      assert(end + 30 <= next, 'ends before the next one')
      shown += today[k].long
    })
    for (const k of [0, 1, 2]) assert(list.some(s => s.k === k), 'all three are shown')
    assert.equal(minutesOf(day, list[0].k).slice(0, 2), '00')
  }
  assert(shown / 360000 > .65, 'most who come in find a film running: ' + shown / 360000)
})

test('everybody sees the same scene, whenever they come', () => {
  for (let day = 0; day < 12; day++) for (let m = 0; m < 60; m += 1.7) {
    const now = at(21 + 24 * day, 0) + m * minute, show = programme(now), list = slots(dayOf(now)), i = list.findLastIndex(s => m >= s.m)
    assert.equal(show.film, bill(dayOf(now))[list[i].k])
    assert(Math.abs(show.at - (m - list[i].m) * 60) < 1e-6)
    assert.equal(show.playing, show.at < show.film.long)
    assert(show.next.wait > 0 && show.next.wait <= 20 * 60)
    assert.equal(programme(show.next.from).film, show.next.film)
    assert.equal(programme(show.next.from).at, 0)
  }
  // Over midnight the next film is the first of tomorrow.
  const late = programme(at(23, 59, 50))
  assert.equal(late.next.film, bill(dayOf(at(24, 0)))[0])
  assert.equal(clockText(late.next.from), '00:00')
  assert.equal(late.next.wait, 10)
})

test('a film that is gone is replaced by the same spare for everybody, down to none', () => {
  const now = at(20, 1), first = programme(now).film, broken = new Set([first.id]), other = programme(now, broken).film
  assert(spares.includes(other))
  assert.equal(programme(now + 1000, new Set([first.id])).film, other)
  broken.add(other.id)
  assert.notEqual(programme(now, broken).film, other)
  for (const f of spares) broken.add(f.id)
  assert.equal(stand(first, broken), null)
  assert.equal(programme(now, broken).playing, false)
  assert.equal(lists.flat().length, 30)
})

test('the player lies exactly on the screen of the hall and is never smaller than YouTube asks', () => {
  for (const [w, h] of [[1280, 720], [1280, 800], [1920, 1080], [1024, 600], [390, 844], [375, 667], [360, 740], [844, 390]]) {
    const r = frameIn(w, h), c = new T.PerspectiveCamera(54, w / h, .06, 310), at = lensFor(r, { ...screen, z: screen.z - 90 }, h, w, 54)
    assert(r.w >= 200 && r.h >= 200, w + 'x' + h)
    assert(r.x >= 0 && r.y >= 60 && r.x + r.w <= w + .01 && r.y + r.h <= h - 60, w + 'x' + h + ' ' + JSON.stringify(r))
    c.position.set(at.x, at.y, at.z)
    c.setViewOffset(w, h, at.ox, at.oy, w, h)
    c.updateMatrixWorld()
    // On the narrowest phones the player keeps its 200 pixels and is a hair taller than the screen.
    const slack = r.h === 200 ? 4 : .6
    for (const [sx, sy] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      const v = new T.Vector3(screen.x + sx * screen.w / 2, screen.y + sy * screen.h / 2, screen.z - 90).project(c)
      assert(Math.abs((v.x + 1) / 2 * w - (r.x + (sx + 1) / 2 * r.w)) < .6 && Math.abs((1 - v.y) / 2 * h - (r.y + (1 - sy) / 2 * r.h)) < slack, w + 'x' + h)
    }
  }
})

test('the rows go down to the screen; all seats, the counter and the way out can be walked to', () => {
  clock.now = () => at(20, 1)
  const room = cinemaHall(new T.Scene()), g = room.ground
  assert.equal(g.seats.length, 32)
  assert(g.seats.length >= rows.length * places.length * 2)
  const start = room.start
  assert(g.can(start.x, start.z, .29))
  for (const s of g.seats) {
    const way = g.route(start, s), end = way.at(-1)
    assert(end && Math.hypot(end.x - s.x, end.z - s.z) < .3, 'seat ' + [s.center.x, s.center.z])
    // Each seat stands on its own step, in front of the edge behind it.
    const y = indoorLevel(g, s.center.x, s.center.z) ?? 0
    assert(Math.abs(y - rows.indexOf(+(s.center.z + 90).toFixed(2)) * steps.rise) < 1e-9)
  }
  for (const [x, z] of [[shop.x + .95, shop.z - 90], [0, -90 + 6.2], [5.6, -84.6], [0, -94], [5.4, -90], [-5.4, -89]]) {
    const end = g.route(start, { x, z }).at(-1)
    assert(end && Math.hypot(end.x - x, end.z - z) < .35, [x, z].join())
  }
  // Nobody gets behind the counter or on to the stage.
  assert(!g.can(0, -95.4, .29))
  assert.equal(+indoorLevel(g, 0, -85).toFixed(3), +lobby.toFixed(3))
  assert.equal(indoorLevel(g, 0, -93), undefined)
  // A tap on a higher step is not taken for the floor hidden below it.
  const eye = new T.Vector3(0, 3.4, -80), ray = new T.Ray(eye, new T.Vector3(0, lobby, -85).sub(eye).normalize()), hit = hitTiers(ray, g.tiers)
  assert(Math.abs(hit.z + 85) < .01 && Math.abs(hit.y - lobby) < .001)
  // The picture hangs over the heads of the last row.
  assert(screen.y - screen.h / 2 > .5)
  for (const night of [0, 1]) room.animate(3, night, 1, {}, {}, '', new T.Vector3())
  assert.equal(room.film.look().playing, true)
  assert(room.film.look().gap < .2, 'the curtain is open')
  room.dispose()
})

test('popcorn is a dish that the town lets others see', () => {
  assert.equal(menus.星空シネマ.length, 4)
  for (const [, kind] of menus.星空シネマ) assert(validOrder(kind, 3), kind)
  assert(town.Ground)
})
