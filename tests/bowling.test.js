import test from 'node:test'
import assert from 'node:assert/strict'
import { balls, lane, rack, roll, spots } from '../src/bowling-physics.js'
import { best, current, fresh, frameDone, marks, split, streak, totals } from '../src/bowling-score.js'
import { aimAt, approach, clearing, Lane, lanes, letGo, misses, residents, residentsEach, residentThrow, validHand } from '../src/bowling-table.js'
import { Bowling, bowlingRoom } from '../worker/bowling.js'
import { amount, works } from '../src/earnings.js'
import { holds, letGoAt } from '../src/bowling-swing.js'
import { readFile } from 'node:fs/promises'

const luck = (seed = 1) => () => { seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296 }
const straight = { x: 0, slope: 0, speed: 7600, spin: 0, ball: 3 }

test('score: a perfect game, all spares, open frames and what is still open', () => {
  const perfect = [...Array.from({ length: 9 }, () => [10]), [10, 10, 10]]
  assert.equal(totals(perfect).at(-1), 300)
  assert.equal(current(perfect), 300)
  assert.equal(best(10), 300)
  assert.equal(totals([...Array.from({ length: 9 }, () => [5, 5]), [5, 5, 5]]).at(-1), 150)
  assert.equal(totals(Array.from({ length: 10 }, () => [9, 0])).at(-1), 90)
  // A strike waits for two throws, a spare for one.
  assert.deepEqual(totals([[10], [3, 4]]).slice(0, 3), [17, 24, null])
  assert.deepEqual(totals([[10], [3]]).slice(0, 2), [null, null])
  assert.deepEqual(totals([[6, 4], [3]]).slice(0, 2), [13, null])
  assert.equal(current([[10], [3]]), 16)
  // The example of the rule books: 167.
  assert.equal(totals([[10], [7, 3], [9, 0], [10], [0, 8], [8, 2], [0, 6], [10], [10], [10, 8, 1]]).at(-1), 167)
  assert.equal(totals([[10], [10], [10, 10, 10]], 3).at(-1), 90)
})
test('score: the last frame, marks, splits and strikes in a row', () => {
  assert.equal(frameDone([10], false), true)
  assert.equal(frameDone([10], true), false)
  assert.equal(frameDone([10, 3], true), false)
  assert.equal(frameDone([4, 5], true), true)
  assert.equal(frameDone([4, 6], true), false)
  assert.deepEqual([[], [10], [4], [4, 6], [10, 3], [10, 10]].map(fresh), [true, true, false, true, false, true])
  assert.deepEqual(marks([10, 7, 3], [], true), ['X', '7', '/'])
  assert.deepEqual(marks([0, 10], ['G', '']), ['G', '/'])
  assert.deepEqual(marks([0, 4], ['F', '']), ['F', '4'])
  assert.deepEqual(marks([10, 10, 10], [], true), ['X', 'X', 'X'])
  assert.equal(split([6, 9]), true)
  assert.equal(split([3, 5]), true)
  assert.equal(split([0, 6, 9]), false)
  assert.equal(split([1, 3]), false)
  assert.equal(split([7, 8]), false)
  assert.equal(split([4]), false)
  assert.equal(streak([[10], [10]]), 2)
  assert.equal(streak([[10], [4, 6]]), 0)
  assert.equal(streak([[3, 7], [10], [10, 10, 10]]), 4)
  assert.equal(streak([[0, 10]]), 0)
})

test('physics: the same throw always ends the same way, with or without its film', () => {
  const pins = rack(luck(4)), shot = { x: 143, slope: 61, speed: 7750, spin: -610, ball: 4 }
  const a = roll(shot, pins), b = roll(shot, pins, { film: false }), c = roll(JSON.parse(JSON.stringify(shot)), JSON.parse(JSON.stringify(pins)))
  assert.deepEqual([a.left, a.down, a.time], [b.left, b.down, b.time])
  assert.deepEqual(a.frames.at(-1), c.frames.at(-1))
  assert.equal(b.frames.length, 0)
})
test('physics: only arithmetic that is the same on every machine', async () => {
  const text = (await readFile(new URL('../src/bowling-physics.js', import.meta.url), 'utf8')).replace(/\/\/.*$/gm, '')
  assert.deepEqual([...new Set([...text.matchAll(/Math\.(\w+)/g)].map(m => m[1]))].filter(n => !['sqrt', 'min', 'max', 'abs', 'round'].includes(n)), [])
  assert.doesNotMatch(text, /\*\*|Date|performance/)
})
test('physics: the lane has the measures of a real one', () => {
  assert.ok(Math.abs(-lane.head - 60 * .3048) < .001)
  assert.ok(Math.abs(lane.half * 2 - 41.5 * .0254) < .001)
  assert.ok(Math.abs(Math.hypot(spots[1][0] - spots[2][0], spots[1][1] - spots[2][1]) - .3048) < .001)
  assert.ok(Math.abs(Math.hypot(spots[0][0] - spots[1][0], spots[0][1] - spots[1][1]) - .3048) < .001)
})
test('physics: the pocket is good, the middle leaves something, the gutter takes everything', () => {
  const random = luck(9), run = (goal, spin, n = 24) => {
    let strikes = 0, pins = 0
    for (let i = 0; i < n; i++) {
      const x = spin ? 150 : 0, slope = aimAt(goal, { x, speed: 7800, spin }), r = roll({ x, slope: slope + Math.round(random() * 8 - 4), speed: 7750 + Math.round(random() * 100), spin, ball: 4 }, rack(random), { film: false })
      pins += r.down.length
      if (r.down.length === 10) strikes++
    }
    return { strikes: strikes / n, pins: pins / n }
  }
  const pocket = run(.07, -700), nose = run(.0, -700), thin = run(.16, 0)
  assert.ok(pocket.strikes > .8, JSON.stringify(pocket))
  assert.ok(nose.strikes < .5 && nose.pins < pocket.pins, JSON.stringify(nose))
  assert.ok(thin.strikes < .2 && thin.pins > 3, JSON.stringify(thin))
  const gutter = roll({ ...straight, slope: 500 }, rack())
  assert.equal(gutter.down.length, 0)
  assert.equal(gutter.gutter, true)
  assert.equal(gutter.left.length, 10)
  const closed = roll({ ...straight, slope: 500 }, rack(), { bumpers: true })
  assert.equal(closed.gutter, false)
})
test('physics: pins that are left stay where they are, nothing sinks or flies away', () => {
  const random = luck(33)
  for (let k = 0; k < 40; k++) {
    const pins = rack(random), r = roll({ x: Math.round(random() * 600 - 300), slope: Math.round(random() * 400 - 200), speed: 4600 + Math.round(random() * 5000), spin: Math.round(random() * 2000 - 1000), ball: k % 5 }, pins)
    assert.equal(r.left.length + r.down.length, 10)
    assert.ok(r.time < 14, 'time ' + r.time)
    for (const [i, x, z] of r.left) { const [, px, pz] = pins.find(p => p[0] === i); assert.ok(Math.hypot(x - px, z - pz) < 450, 'a pin that stands has only slid a little') }
    for (const f of r.frames.filter(Boolean)) for (let i = 0; i < 10; i++) assert.ok(f.slice(i * 7, i * 7 + 7).every(Number.isFinite) && f[i * 7 + 1] > -.5 && f[i * 7 + 1] < 3 && Math.abs(f[i * 7]) < 1.4, k + ' pin ' + i + ' ' + f.slice(i * 7, i * 7 + 3))
    // A second ball at what is left never brings a pin back.
    if (r.left.length) { const again = roll(straight, r.left, { film: false }); assert.ok(again.left.every(p => r.left.some(q => q[0] === p[0]))) }
  }
})

function alley(t = 0, seed = 5) {
  let now = 1e6
  const told = [], views = [], random = luck(seed)
  const l = new Lane(t, { now: () => now, random, name: id => id.toUpperCase(), tell: (id, e) => told.push([id, e]), room: v => views.push(structuredClone(v)), prize: (id, r) => ({ id, ...r }), keep() {} })
  return { l, told, views, wait: ms => { now += ms; l.tick() }, get now() { return now }, view: () => views.at(-1), run(n = 1) { for (let i = 0; i < n; i++) if (l.s.due) { now = l.s.due; l.tick() } } }
}
const hand = n => ({ act: 'throw', n, x: 0, slope: 20, power: 600, spin: 0, ball: 2 })

test('a lane: one person plays ten frames and is paid once', () => {
  const a = alley()
  a.l.act('a', { act: 'sit' })
  assert.equal(a.view().phase, 'wait')
  a.l.act('a', { act: 'start' })
  assert.equal(a.view().phase, 'play')
  let guard = 0
  while (a.l.playing && guard++ < 30) { a.wait(Math.max(0, a.l.s.game.free - a.now)); a.l.act('a', hand(a.l.s.game.n)) }
  assert.equal(a.view().phase, 'over')
  const g = a.view().game
  assert.equal(g.frames[0].length, 10)
  assert.ok(g.frames[0].every((f, i) => frameDone(f, i === 9)))
  const paid = a.told.filter(([, e]) => e.prize)
  assert.equal(paid.length, 1)
  assert.equal(paid[0][1].prize.score, totals(g.frames[0]).at(-1))
})
test('a lane: throws out of turn, twice or with wrong numbers change nothing', () => {
  const a = alley()
  a.l.act('a', { act: 'sit' }); a.l.act('b', { act: 'sit' }); a.l.act('a', { act: 'start' })
  a.wait(1000)
  a.l.act('b', hand(0))
  assert.equal(a.l.s.game.n, 0)
  for (const bad of [{ x: 9999 }, { slope: 1.5 }, { power: 1001 }, { spin: 'x' }, { ball: 9 }, { x: NaN }]) a.l.act('a', { ...hand(0), ...bad })
  assert.equal(a.l.s.game.n, 0)
  a.l.act('a', hand(0))
  assert.equal(a.l.s.game.n, 1)
  // The next one has to wait until the pins are set.
  const turn = a.l.s.seats[a.l.s.game.turn].id
  a.l.act(turn, hand(1))
  assert.equal(a.l.s.game.n, 1)
  assert.ok(a.l.s.game.free - a.now >= approach + clearing)
  assert.equal(validHand({ x: 0, slope: 0, power: 0, spin: 0, ball: 0 }), true)
})
test('a lane: a foul counts nothing and the pins are set again', () => {
  const a = alley()
  a.l.act('a', { act: 'sit' }); a.l.act('a', { act: 'start' }); a.wait(1000)
  a.l.act('a', { ...hand(0), foul: true })
  assert.deepEqual(a.l.s.game.frames[0][0], [0])
  assert.deepEqual(a.l.s.game.notes[0][0], ['F'])
  assert.equal(a.l.s.game.pins.length, 10)
})
test('a lane: residents play along, take turns and are never asked twice', () => {
  const a = alley(3)
  a.l.act('a', { act: 'sit' }); a.l.act('a', { act: 'setup', length: 3 }); for (let i = 0; i < 4; i++) a.l.act('a', { act: 'setup', npc: 1 })
  assert.equal(a.view().seats.filter(p => p?.npc !== undefined).length, 3)
  assert.equal(new Set(a.view().seats.map(p => p.npc)).size, 4)
  assert.ok(a.view().seats.every(p => p.npc === undefined || Math.floor(p.npc / residentsEach) === 3))
  a.l.act('a', { act: 'start' })
  const turns = []
  for (let k = 0; k < 60 && a.l.playing; k++) {
    const g = a.l.s.game, p = a.l.s.seats[g.turn]
    if (turns.at(-1) !== g.turn) turns.push(g.turn)
    if (p.id) { a.wait(Math.max(0, g.free - a.now)); a.l.act('a', hand(g.n)) } else a.run()
  }
  assert.deepEqual(turns, [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3])
  assert.equal(a.view().phase, 'over')
  assert.equal(a.view().order.length, 4)
  a.l.act('a', { act: 'again' })
  assert.equal(a.view().phase, 'play')
})
test('a lane: who goes in the middle of a game is left out, who does nothing makes room', () => {
  const a = alley()
  for (const id of ['a', 'b', 'c']) a.l.act(id, { act: 'sit' })
  a.l.act('a', { act: 'start' })
  a.l.act('d', { act: 'sit' }); a.l.act('e', { act: 'sit' })
  assert.equal(a.view().queue.length, 2)
  a.l.act('a', { act: 'leave' })
  assert.equal(a.view().host, 'b')
  assert.equal(a.l.s.seats[a.l.s.game.turn].id, 'b')
  a.l.act('b', { act: 'leave' })
  assert.equal(a.l.s.seats[a.l.s.game.turn].id, 'c')
  for (let i = 0; i < 3 * misses && a.l.knows('c'); i++) a.run()
  assert.equal(a.l.knows('c'), false)
  // Those who waited begin anew.
  assert.equal(a.view().phase, 'wait')
  assert.deepEqual(a.l.people.map(p => p.id), ['d', 'e'])
})
test('residents: the good ones are good, nobody is hopeless', () => {
  const random = luck(12), mean = r => { let sum = 0; for (let i = 0; i < 24; i++) sum += roll(letGo(residentThrow(rack(random), r, random), random, r.skill), rack(random), { film: false }).down.length; return sum / 24 }
  const best_ = mean(residents[15]), weak = mean(residents[13])
  assert.ok(best_ > 7.6, 'best ' + best_)
  assert.ok(weak > 3.5 && weak < best_, 'weak ' + weak)
  assert.equal(residents.length, lanes * residentsEach)
  assert.equal(new Set(residents.map(r => r.name)).size, residents.length)
})

test('the town: lanes are told to the room, one person has one lane, scores are written down', () => {
  let now = Date.UTC(2026, 11, 27, 3)
  const store = new Map(), members = []
  const town = { members: () => members, bank: { reward: (ws, work, r) => ({ poi: amount[work](r) }), isWarden: m => m.id === 'k' } }
  const b = new Bowling(town, { get: k => store.get(k), put: (k, v) => store.set(k, v) }, { random: luck(3), now: () => now, later: () => 1, stop() {} })
  const join = (id, room = bowlingRoom) => { const ws = { inbox: [], state: { id, name: id, room }, deserializeAttachment() { return structuredClone(this.state) }, serializeAttachment(v) { this.state = structuredClone(v) }, send(v) { this.inbox.push(JSON.parse(v)) } }; members.push(ws); return ws }
  const a = join('a'), c = join('c', 'street'), say = (ws, m) => b.handle(ws, ws.deserializeAttachment(), m)
  b.moved(a)
  assert.equal(a.inbox.filter(m => m.phase === 'idle').length, lanes)
  say(a, { t: 0, act: 'sit' }); say(a, { t: 4, act: 'sit' })
  assert.equal(b.lanes[0].s.phase, 'idle')
  assert.equal(b.lanes[4].s.phase, 'wait')
  assert.equal(c.inbox.length, 0)
  say(c, { t: 1, act: 'sit' })
  assert.equal(c.inbox.at(-1).out, true)
  // What is kept on a connection is small enough, and brings the lane back.
  say(a, { t: 4, act: 'start' })
  assert.ok(JSON.stringify(a.state).length < 2000, String(JSON.stringify(a.state).length))
  const again = new Bowling(town, null, { random: luck(3), now: () => now, later: () => 1, stop() {} })
  assert.equal(again.load()[4].s.phase, 'play')
  b.honour(a, { score: 120, length: 10 }); b.honour(a, { score: 90, length: 10 }); b.honour(a, { score: 200, length: 10, bumpers: true }); b.honour(join('k'), { score: 280, length: 10 })
  assert.deepEqual(store.get('bowling').top, [{ name: 'a', score: 120 }])
  now += 864e5
  assert.deepEqual(b.top, [])
  a.state.room = 'street'
  b.moved(a)
  assert.equal(b.lanes[4].s.phase, 'idle')
})
test('the best full game stays on this device', async () => {
  const { purse } = await import('../src/wallet.js'), box = new Map(), store = { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }
  assert.equal(purse(store, 'a').bowl.best, 0)
  purse(store, 'a').keep('bowl', { best: 187 })
  assert.equal(purse(store, 'a').bowl.best, 187)
  purse(store, 'b').keep('bowl', { best: 'x' })
  assert.equal(purse(store, 'b').bowl.best, 0)
})
test('the hall: every lane can be walked to, every seat taken, and nobody walks on the lanes', async () => {
  globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, width: 1 }) }) }) }
  globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }) } }
  const T = await import('three'), { originRoom } = await import('../src/origin-rooms.js'), { rooms, bowlingRoom: index } = await import('../src/room-list.js'), plan = await import('../src/bowling-plan.js')
  const room = originRoom(new T.Group(), rooms[index]), g = room.ground, { start } = room, reach = p => { const end = g.route(start, p).at(-1) ?? start; return Math.hypot(end.x - p.x, end.z - p.z) < .1 }
  assert.equal(rooms[index].id, bowlingRoom)
  assert.equal(room.links.filter(l => l.game === 'bowling').length, lanes * 2)
  for (const l of room.links) { assert.ok(g.can(l.x, l.z), 'stand at ' + l.label); assert.ok(reach(l), 'walk to ' + l.label) }
  assert.equal(g.seats.length, 4 * lanes + 2)
  for (const s of g.seats) assert.ok(g.can(s.x, s.z) && reach(s), 'seat ' + s.x.toFixed(2) + ' ' + (s.z + 90).toFixed(2))
  for (let t = 0; t < lanes; t++) for (const z of [3.4, 0, -8]) assert.ok(!g.can(plan.laneX(t), z - 90))
  // From the door straight to the lanes, nothing stands in the way.
  for (let z = 14.6; z > 8.9; z -= .2) assert.ok(g.can(0, z - 90, .5), 'straight on ' + z)
  // The way between two sofas and past the counter is wide enough for two.
  for (const [x, z] of [[0, 12.6], [-4.4, 12.6], [4.0, 12.4], [2.9, 14.6], [-5.2, 12.4]]) assert.ok(g.can(x, z - 90, .55), x + ' ' + z)
  room.dispose()
})
test('bowling pays for a good game, less for a short one and never more than is allowed', () => {
  const pay = amount.bowling
  assert.ok(pay({ score: 300, length: 10 }) <= works.bowling.most)
  assert.ok(pay({ score: 90, length: 3 }) <= pay({ score: 150, length: 10 }))
  assert.ok(pay({ score: 200, length: 10, bumpers: true }) <= 3)
  assert.equal(pay({ score: 20, length: 10 }), 0)
  assert.equal(works.bowling.town, true)
  assert.ok(balls.every((b, i) => !i || b.mass > balls[i - 1].mass))
})
test('a rolling ball is never taken back into a hand', () => {
  // Somebody who stands ready for the next throw, and somebody who has just thrown.
  const ready = { bowl: { at: null } }, thrown = { bowl: { at: 10 } }
  for (const stage of ['walk', 'roll']) assert.equal(holds(ready, 12, stage), false)
  for (const stage of ['ready', 'clear']) assert.equal(holds(ready, 12, stage), true)
  assert.equal(holds(thrown, 10 + letGoAt - .1, 'walk'), true)
  assert.equal(holds(thrown, 10 + letGoAt + .1, 'ready'), false)
  for (const t of [10, 10.5, 12, 13]) assert.equal(holds(thrown, t, 'roll'), false)
  assert.equal(holds({}, 12, 'ready'), false)
})
