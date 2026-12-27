import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, width: 1 }) }) }) }
globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }) } }
const { houses, films, spares, slots, minutesOf, bill, programme, stand, dayIn, dayOf, clock, clockText, minute } = await import('../src/cinema-films.js')
const { frameIn, lensFor } = await import('../src/cinema.js')
const { cinemaHall, gates, stand: shop } = await import('../src/cinema-hall.js')
const { theatre } = await import('../src/cinema-rooms.js')
const { plans, lobby, levelOf } = await import('../src/cinema-plan.js')
const { rooms, cinemaFirst, boundsFor } = await import('../src/room-list.js')
const { Manners, mannersLong, scenes, sceneAt, cues, onFace } = await import('../src/manners.js')
const { indoorLevel, hitTiers } = await import('../src/station-steps.js')
const { menus, validOrder } = await import('../src/orders.js')
const { town } = await import('../src/town.js').then(m => ({ town: m }))

const at = (h, m, s = 0) => Date.UTC(2026, 11, 26, h - 9, m, s)

const every = houses.map((_, h) => h)

test('a hundred and seven films in five rooms, each once, each short enough for its place', () => {
  assert.deepEqual(houses.map(h => h.films.length), [22, 18, 27, 20, 20])
  assert.equal(films.length, 107)
  assert(spares.length >= 6)
  const all = [...films, ...spares]
  assert.equal(new Set(all.map(f => f.id)).size, all.length)
  assert.equal(new Set(all.map(f => f.title)).size, all.length)
  for (const f of all) {
    assert.match(f.id, /^[\w-]{11}$/)
    assert(f.title && f.original && f.by && f.note, f.id)
    assert(f.long > 60 && f.long < 26 * 60, f.title)
  }
})

test('three other films every day in every room, and none comes back within six days', () => {
  const today = dayOf(at(12, 0))
  for (const h of every) {
    const seen = new Map()
    for (let d = today; d < today + 400; d++) {
      assert.equal(new Set(bill(d, h)).size, 3)
      for (const f of bill(d, h)) { assert(!seen.has(f) || d - seen.get(f) >= 6, houses[h].name + ' ' + f.title); seen.set(f, d) }
    }
    assert.equal(seen.size, houses[h].films.length, 'every film has its turn')
  }
  // The day changes at midnight in Japan, and in each room with the round it begins.
  assert.equal(dayOf(at(23, 59, 59)) + 1, dayOf(at(24, 0)))
  for (const h of every) assert.equal(dayIn(at(24, houses[h].late), h), dayIn(at(24, houses[h].late) - 1, h) + 1)
})

test('the hour is filled: multiples of five, every film of the day, half a minute between two films', () => {
  for (const h of every) {
    let shown = 0, again = 0
    for (let day = 20000; day < 20100; day++) {
      const list = slots(day, h), today = bill(day, h)
      assert.equal(list[0].m, 0)
      list.forEach(({ m, k }, i) => {
        assert.equal(m % 5, 0)
        assert(m * 60 + today[k].long + mannersLong <= (list[i + 1]?.m ?? 60) * 60, 'time for the little film')
        shown += today[k].long
      })
      for (const k of [0, 1, 2]) assert(list.some(s => s.k === k), 'all three are shown')
      if (list.at(-1).k === 0) again++
      assert(minutesOf(day, list[0].k, h).split('・').includes(String(houses[h].late).padStart(2, '0')))
    }
    assert(again < 20, houses[h].name + ': seldom the same film twice running: ' + again)
    assert(shown / 360000 > .6, houses[h].name + ': most who come in find a film running: ' + shown / 360000)
  }
})

test('everybody sees the same scene, whenever they come', () => {
  for (const h of every) for (let day = 0; day < 12; day++) for (let m = 0; m < 60; m += 1.7) {
    const now = at(21 + 24 * day, houses[h].late) + m * minute, show = programme(now, null, h), list = slots(dayIn(now, h), h), i = list.findLastIndex(s => m >= s.m)
    assert.equal(show.film, bill(dayIn(now, h), h)[list[i].k])
    assert(Math.abs(show.at - (m - list[i].m) * 60) < 1e-6)
    assert.equal(show.playing, show.at < show.film.long)
    assert(show.next.wait > 0 && show.next.wait <= 30 * 60)
    assert.equal(programme(show.next.from, null, h).film, show.next.film)
    assert.equal(programme(show.next.from, null, h).at, 0)
  }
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
})

test('the player lies exactly on the screen of every room and is never smaller than YouTube asks', () => {
  for (const { screen } of plans) for (const [w, h] of [[1280, 720], [1280, 800], [1920, 1080], [1024, 600], [390, 844], [375, 667], [360, 740], [844, 390]]) {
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

test('five rooms, none like another: every seat can be walked to and stands on its step', () => {
  assert.equal(rooms.length, cinemaFirst + 5)
  assert.equal(new Set(plans.map(p => [p.w, p.d, p.high, p.seats.length].join())).size, 5)
  for (const h of every) {
    const plan = plans[h], listed = rooms[cinemaFirst + h], show = programme(at(20, 1), null, h)
    clock.now = () => show.next.from + 60000
    const room = theatre(new T.Scene(), h, plan, listed), g = room.ground, { start } = room, name = houses[h].name
    assert.equal(g.seats.length, listed.count, name)
    assert.deepEqual([listed.w, listed.d], [plan.w, plan.d], 'the server lets people walk in the whole room')
    assert.equal(boundsFor('door' + (95 + h)), listed)
    assert(g.can(start.x, start.z, .29), name)
    g.seats.forEach((s, i) => {
      const end = g.route(start, s).at(-1)
      assert(end && Math.hypot(end.x - s.x, end.z - s.z) < .37, name + ' seat ' + i)
      assert(Math.abs(s.x) < plan.w / 2 && Math.abs(s.z + 90) < plan.d / 2, name)
      const y = indoorLevel(g, s.center.x, s.center.z) ?? 0
      assert(Math.abs(y - levelOf(plan, s.center.z + 90)) < 1e-6, name + ' level of seat ' + i)
    })
    assert(!g.can(0, plan.screen.z - 90 + .3, .29), 'nobody walks through the screen')
    assert(plan.screen.y - plan.screen.h / 2 > .45, 'the picture hangs over the heads')
    const me = { x: start.x, z: start.z, action: 'idle' }
    for (const night of [0, 1]) for (let i = 0; i < 90; i++) room.animate(3 + i / 30, night, 1, {}, me, '', new T.Vector3(0, 2, -86))
    assert.equal(room.film.look().playing, true)
    assert(room.film.look().gap < .2, 'the curtain is open')
    assert.equal(room.film.manners, null, 'the film has the screen for itself')
    room.dispose()
  }
})

test('the lobby: every door, the counter and every seat can be reached', () => {
  const room = cinemaHall(new T.Scene()), g = room.ground, { start } = room
  assert(g.can(start.x, start.z, .29))
  for (const s of g.seats) { const end = g.route(start, s).at(-1); assert(end && Math.hypot(end.x - s.x, end.z - s.z) < .37, 'seat ' + [s.x, s.z]) }
  assert.equal(room.links.filter(l => /番/.test(l.label)).length, 5)
  for (const to of [...gates, ...room.links.slice(0, 5), { x: shop.x + .95, z: shop.z - 90 }]) {
    const end = g.route(start, to).at(-1)
    assert(end && Math.hypot(end.x - to.x, end.z - to.z) < .37, [to.x, to.z].join())
  }
  assert.equal(lobby.gates.length, 5)
  // Nobody gets behind the counter.
  assert(!g.can(shop.x, shop.z - 90, .29))
  room.dispose()
})

test('the little film about manners: half a minute, from the clock alone, over before the film', () => {
  assert.equal(scenes.at(-1).at, mannersLong)
  for (let i = 1; i < scenes.length; i++) assert(scenes[i].at - scenes[i - 1].at >= 1.4, scenes[i - 1].name)
  assert.equal(scenes[sceneAt(0)].name, 'hello')
  assert.equal(scenes[sceneAt(29.9)].name, 'start')
  assert(scenes.some(s => /盗撮・録音/.test(s.say)))
  for (const [t] of cues) assert(t >= 0 && t < mannersLong)
  for (const [x, y] of [[0, 0], [.13, -.03], [0, -.12], [-.2, .1]]) { const { at: p } = onFace(x, y); assert(p.every(Number.isFinite) && p[2] > .2) }
  const pose = m => { const out = []; m.scene.traverseVisible(o => out.push(...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray())); return out }
  for (const h of every) {
    const a = new Manners(h), b = new Manners(h)
    // Somebody who comes in late sees what the others see.
    for (let t = 0; t < mannersLong; t += .25) { a.play(t, 'つぎの作品'); assert(pose(a).every(Number.isFinite), houses[h].name + ' ' + t) }
    for (const t of [4, 12.3, 19, 25.1, 27.4, 29.5]) {
      a.play(t, ''); b.play(t, '')
      // The last bit of a power may differ between code that has just begun and code that has run for a while.
      const x = pose(a), y = pose(b)
      assert.equal(x.length, y.length, houses[h].name + ' ' + t)
      x.forEach((v, i) => assert(Math.abs(v - y[i]) < 1e-9, houses[h].name + ' ' + t + ': ' + v + ' ' + y[i]))
    }
    a.dispose(); b.dispose()
  }
})

test('the little film begins half a minute before a film, and never while one is running', () => {
  for (const h of every) {
    const { next } = programme(at(20, 1), null, h), draw = Manners.prototype.draw, drawn = []
    Manners.prototype.draw = function (t) { drawn.push(t) }
    try {
      const room = theatre(new T.Scene(), h, plans[h], rooms[cinemaFirst + h]), step = before => { clock.now = () => next.from - before * 1000; room.animate(5, 0, 1, {}, { x: 0, z: -86, action: 'idle' }, '', new T.Vector3(0, 2, -86)) }
      step(29.5)
      assert(Math.abs(room.film.manners - .5) < 1e-6)
      step(1)
      assert(Math.abs(room.film.manners - 29) < 1e-6)
      step(-1)
      assert.equal(room.film.manners, null)
      assert.equal(room.film.look().playing, true)
      room.dispose()
    } finally { Manners.prototype.draw = draw }
  }
})

test('popcorn is a dish that the town lets others see', () => {
  assert.equal(menus.星空シネマ.length, 4)
  for (const [, kind] of menus.星空シネマ) assert(validOrder(kind, 3), kind)
  assert(town.Ground)
})
