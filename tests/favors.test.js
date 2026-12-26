import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { account, read } from '../src/account.js'
import { npcs } from '../src/actors.js'
import { crafts, craftMost, benchRoom, lacks, starsFor } from '../src/crafts.js'
import { atSpot, dayOf, favors, open, perDay, todays } from '../src/favors.js'
import { errands } from '../src/errands.js'
import { fishOf } from '../src/fish.js'
import { act } from '../src/ledger.js'
import { buyers, bestShop, price } from '../src/market.js'
import { duration } from '../src/piano-pieces.js'
import { driftOf } from '../src/shells.js'
import { framing, judge, ordersOf, pays, perDay as orders, views, viewOf, wishes } from '../src/studio-jobs.js'
import { Ground, onIsland } from '../src/town.js'

const noon = Date.UTC(2027, 0, 5, 3), day = dayOf(noon)
const strict = (m, op, now, pose) => act(m, op, { now, strict: true, pose })
const street = { room: 'street', x: 0, z: 13 }

/* ------- favors */
test('five favors a day from five residents, of every kind, and others tomorrow', () => {
  const seen = new Set()
  for (let d = day; d < day + 60; d++) {
    const list = todays(d)
    assert.equal(list.length, perDay)
    assert.equal(new Set(list.map(i => favors[i].who)).size, perDay)
    for (const kind of ['fetch', 'look', 'bring']) assert(list.some(i => favors[i].kind === kind))
    assert.deepEqual(list, todays(d))
    list.forEach(i => seen.add(i))
  }
  assert.equal(seen.size, favors.length, 'every favor has its day')
})

test('everybody who asks lives in the town, and what they ask for exists', () => {
  for (const f of favors) {
    assert(npcs.some(p => p.name === f.who), f.who)
    if (f.kind === 'fetch') assert.match(f.room, /^door\d+$/)
    if (f.kind === 'look') assert(f.says.length === 3 && f.quiz && f.r >= 4)
    if (f.kind === 'bring' && !f.any) assert({ fish: fishOf, drift: driftOf, craft: id => crafts.find(c => c.id === id) }[f.what](f.id), f.id)
    // Asking a resident pays better than selling.
    if (f.kind === 'bring' && !f.any) assert(f.poi > f.n * (bestShop(f.what, f.id, f.what === 'fish' ? fishOf(f.id).cm[1] : 2, 1)?.poi ?? 0) * .7, f.who + f.id)
  }
  assert(errands.length === 6)
})

test('an errand is taken, fetched where the shop is, and paid once', () => {
  const m = account({}), i = todays(day).find(i => favors[i].kind === 'fetch'), f = favors[i], shop = { room: f.room, x: 0, z: -90 }
  assert.equal(strict(m, { k: 'favor', act: 'give', i }, noon, street), null)
  assert.equal(strict(m, { k: 'favor', act: 'stop', i }, noon, shop), null, 'not before it was asked for')
  assert.equal(strict(m, { k: 'favor', act: 'take', i }, noon, street).step, 1)
  assert.equal(strict(m, { k: 'favor', act: 'stop', i }, noon + 9000, street), null, 'the shop is elsewhere')
  assert.equal(strict(m, { k: 'favor', act: 'stop', i }, noon + 900, shop), null, 'too soon')
  assert.equal(strict(m, { k: 'favor', act: 'stop', i }, noon + 9000, shop).step, 2)
  assert.equal(strict(m, { k: 'favor', act: 'give', i }, noon + 9900, street), null)
  assert.equal(strict(m, { k: 'favor', act: 'give', i }, noon + 20000, street).poi, f.poi)
  assert.equal(strict(m, { k: 'favor', act: 'give', i }, noon + 40000, street), null)
  assert.equal(strict(m, { k: 'favor', act: 'take', i }, noon + 40000, street), null)
  assert.equal(m.poi, f.poi)
})

test('what was looked at is told with an answer; a wrong one brings half', () => {
  const i = todays(day).find(i => favors[i].kind === 'look'), f = favors[i], spot = { room: 'plaza', ...f.at }
  for (const a of [0, 1]) {
    const m = account({})
    strict(m, { k: 'favor', act: 'take', i }, noon, street)
    assert.equal(strict(m, { k: 'favor', act: 'stop', i }, noon + 9000, { ...spot, x: spot.x + 30 }), null)
    assert(strict(m, { k: 'favor', act: 'stop', i }, noon + 9000, spot))
    const got = strict(m, { k: 'favor', act: 'give', i, a }, noon + 20000, street)
    assert.deepEqual([got.right, got.poi], [a === 0, a ? Math.floor(f.poi / 2) : f.poi])
  }
})

test('what is brought leaves the basket, and only what was asked for', () => {
  const i = favors.findIndex(f => f.kind === 'bring' && f.what === 'drift'), f = favors[i]
  let d = day
  while (!todays(d).includes(i)) d++
  const now = noon + (d - day) * 86400000, m = account({ basket: { [f.id]: f.n - 1 } })
  strict(m, { k: 'favor', act: 'take', i }, now, street)
  assert.equal(strict(m, { k: 'favor', act: 'give', i }, now + 5000, street), null)
  m.gather(f.id)
  m.gather(f.id)
  assert.equal(strict(m, { k: 'favor', act: 'give', i }, now + 9000, street).poi, f.poi)
  assert.equal(m.basket[f.id], 1)
})

test('the least of the made things is given away, and drops can be taken back', () => {
  const i = favors.findIndex(f => f.any)
  let d = day
  while (!todays(d).includes(i)) d++
  const now = noon + (d - day) * 86400000, m = account({ crafts: [{ no: 1, id: 'mobile', stars: 3 }, { no: 2, id: 'bracelet', stars: 3 }, { no: 3, id: 'bracelet', stars: 1 }], craftNo: 3 })
  strict(m, { k: 'favor', act: 'take', i }, now, street)
  strict(m, { k: 'favor', act: 'drop', i }, now + 100, street)
  strict(m, { k: 'favor', act: 'take', i }, now + 200, street)
  assert(strict(m, { k: 'favor', act: 'give', i }, now + 9000, street))
  assert.deepEqual(m.crafts.map(c => c.no), [1, 2])
})

test('what was begun yesterday can still be finished, what is done is forgotten', () => {
  const [a, b] = todays(day), later = open({ day, on: { [a]: 2, [b]: 3 } }, noon + 86400000)
  assert(later.list.includes(a) && later.on[a] === 2 && later.on[b] === undefined)
})

test('every place to look at can be walked to', () => {
  const g = new Ground()
  for (const f of favors.filter(f => f.at)) {
    let free = 0
    for (let a = 0; a < 16; a++) for (const r of [.3, .6, .85]) free += g.can(f.at.x + Math.sin(a) * f.r * r, f.at.z + Math.cos(a) * f.r * r)
    assert(free > 10, f.spot + ' ' + free)
    assert(!atSpot(f, { room: 'door60', ...f.at }) && atSpot(f, { room: 'x', ...f.at }))
  }
  assert(onIsland(55, -20))
})

/* ------- the photo studio */
// A camera at some place that looks at the middle of a view, a little to its side if wanted.
const aim = (v, [x, y, z], fov = 45, aspect = 1.6, side = 0) => {
  const [dx, dy, dz] = [v.at[0] - x, v.at[1] - y, v.at[2] - z]
  return { x, y, z, yaw: Math.atan2(-dx, -dz) + side, pitch: Math.asin(-dy / Math.hypot(dx, dy, dz)), fov, aspect }
}
test('a picture is judged by what is in it', () => {
  const v = viewOf('lighthouse'), good = aim(v, [40, 2, -14])
  assert(Math.abs(framing(v, good).x) < 1e-9 && Math.abs(framing(v, good).y) < 1e-9)
  assert.equal(judge(v, good).stars, 3)
  assert.equal(judge(v, good, false).stars, 2, 'but not as ordered')
  assert.equal(judge(v, { ...good, yaw: good.yaw + Math.PI }).stars, 0)
  assert.equal(judge(v, aim(v, [51, 2, -22])).stars, 0, 'too near')
  assert(judge(v, aim(v, [18, 6, 3], 80)).stars < 3, 'small in a wide picture')
  assert(judge(v, aim(v, [18, 6, 3], 24)).stars === 3)
  const right = framing(v, { ...good, yaw: good.yaw + .1 })
  assert(right.x > 0, 'the camera turns left, the lighthouse moves right')
})

test('three orders a day, taken at the studio, photographed on the spot, sold once', () => {
  const inside = { room: 'door4', x: 0, z: -90 }, m = account({}), list = ordersOf(day)
  assert.equal(new Set(list.map(o => o.v)).size, orders)
  assert.equal(strict(m, { k: 'photo', act: 'orders' }, noon, street), null)
  assert.equal(strict(m, { k: 'photo', act: 'orders' }, noon, inside).jobs, orders)
  assert.equal(strict(m, { k: 'photo', act: 'orders' }, noon + 1000, inside), null)
  const j = m.film.jobs[0], v = viewOf(j.v), d = Math.max(v.from[0] + 1, v.h * 1.4), at = [v.at[0] + d, 2, v.at[2]], c = aim(v, at), snap = (more, pose, t = 5000) => strict(m, { k: 'photo', act: 'snap', i: 0, c: { ...c, ...more } }, noon + t, pose)
  assert.equal(strict(m, { k: 'photo', act: 'sell', i: 0 }, noon, inside), null, 'no picture yet')
  assert.equal(snap({}, { ...street, x: at[0] + 60, z: at[2] }), null, 'the camera is not where the visitor is')
  assert.equal(snap({ yaw: NaN }, { ...street, x: at[0], z: at[2] }), null)
  const got = snap({}, { ...street, x: at[0], z: at[2] })
  assert(got.stars >= 2, JSON.stringify(got))
  assert.equal(strict(m, { k: 'photo', act: 'sell', i: 0 }, noon + 9000, street), null)
  assert.equal(strict(m, { k: 'photo', act: 'sell', i: 0 }, noon + 9000, inside).poi, pays(j, got.stars))
  assert.equal(strict(m, { k: 'photo', act: 'sell', i: 0 }, noon + 10000, inside), null)
  assert.equal(m.album[j.v], got.stars)
})

test('a picture that was not handed in is good the next day, an order without one is not', () => {
  const m = account({ film: { day, jobs: [{ v: 'wheel', w: 0, stars: 2 }, { v: 'silo', w: 1, stars: 0 }, { v: 'clock', w: 0, stars: 3, sold: true }] } })
  strict(m, { k: 'photo', act: 'orders' }, noon + 86400000, { room: 'door4' })
  assert.deepEqual(m.film.jobs.map(j => j.stars), [2, 0, 0, 0])
})

test('every view and every wish has its day', () => {
  const v = new Set(), w = new Set()
  for (let d = day; d < day + 60; d++) for (const o of ordersOf(d)) { v.add(o.v); w.add(o.w) }
  assert.equal(v.size, views.length)
  assert.equal(w.size, wishes.length)
})

/* ------- made of shells */
test('every made thing can be sold, for more than what it is made of', () => {
  for (const c of crafts) {
    const raw = Object.entries(c.parts).reduce((n, [id, k]) => n + k * bestShop('drift', id, 0, 1).poi, 0)
    const shops = buyers.map((b, i) => b.kind === 'craft' && b.takes[c.id] ? price(i, c.id, 2, 1) : 0)
    assert(Math.max(...shops) > raw * 1.15, c.name + raw + ' ' + shops)
    assert(c.board.every(([id, x, y, s]) => driftOf(id) && x - s / 2 > -5 && x + s / 2 < 205 && y > 5 && y < 145), c.name)
  }
  assert(starsFor(1) === 3 && starsFor(5) === 2 && starsFor(40) === 1)
})

test('something is made at the bench out of what was found', () => {
  const bench = { room: benchRoom }, m = account({ basket: { spiral: 2, white: 3, scallop: 1 } })
  assert.equal(strict(m, { k: 'craft', id: 'bracelet', stars: 3 }, noon, street), null)
  assert.equal(strict(m, { k: 'craft', id: 'lamp', stars: 3 }, noon, bench), null)
  assert.equal(strict(m, { k: 'craft', id: 'bracelet', stars: 9 }, noon, bench), null)
  assert.deepEqual(strict(m, { k: 'craft', id: 'bracelet', stars: 3 }, noon, bench), { no: 1, id: 'bracelet', stars: 3 })
  assert.deepEqual(m.basket, { white: 1 })
  assert(lacks(crafts[0], m.basket).length)
  const s = buyers.findIndex(b => b.shop === 'ミズイロ')
  assert.equal(strict(m, { k: 'vend', s, no: 1 }, noon, street), null)
  assert.equal(strict(m, { k: 'vend', s, no: 1 }, noon, { room: 'door16' }).poi, price(s, 'bracelet', 3, day))
  assert.equal(m.crafts.length, 0)
  assert.equal(read({ crafts: Array.from({ length: 40 }, (_, i) => ({ no: i + 1, id: 'lamp', stars: 2 })) }).crafts.length, craftMost)
})

/* ------- the street piano */
test('tips follow the clock of the piece, once a piece and three times a day', () => {
  const m = account({}), a = { kind: 'piano', start: noon, track: 'day' }, pose = { room: 'sea', activity: a }, long = duration(a), play = (r, now, p = pose) => strict(m, { k: 'work', w: 'piano', r }, now, p)
  assert.equal(play({ heard: 8, nice: 8 }, noon + long, { room: 'sea' }).poi, 0, 'nobody sits there')
  assert.equal(play({ heard: 8, nice: 8 }, noon + long - 300).poi, 15)
  assert.equal(play({ heard: 8, nice: 8 }, noon + long + 4500).poi, 0, 'not twice')
  const half = { ...a, start: noon + 200000 }
  assert.equal(play({ heard: 8, nice: 8 }, half.start + long / 2, { ...pose, activity: half }).poi, 6, 'half a piece')
  const roof = { ...a, kind: 'silo', start: noon + 400000 }
  assert.equal(play({ heard: 8, nice: 8 }, roof.start + long, { ...pose, activity: roof }).poi, 0, 'nobody listens on the roof')
})
