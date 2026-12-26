import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Crane, draw, few, field, full, hold, home, R, reach } from '../src/crane.js'
import { atOnce, craneFee, kinds, openGames, pieces, prizeIds, prizes, shelf } from '../src/prizes.js'
import { account } from '../src/account.js'
import { act } from '../src/ledger.js'
import { purse } from '../src/wallet.js'
import { Bank } from '../worker/bank.js'

const dice = (n = 7) => () => (n = n * 16807 % 2147483647) / 2147483647
// Drives the claw to a place, lets it down and waits for the end.
function play(c, to) {
  assert(c.start())
  for (let i = 0; c.phase !== 'rest'; i++) {
    assert(i < 9000, 'stuck in ' + c.phase)
    if (c.phase === 'move') {
      const dx = to.x - c.claw.x, dz = to.z - c.claw.z
      c.steer(dx * 25, dz * 25)
      if (Math.hypot(dx, dz) < .003) c.press()
    }
    c.tick()
  }
}
const reachable = c => c.balls.filter(b => Math.abs(b.x) <= reach.x && Math.abs(b.z) <= reach.z && !(b.x < field.chute.x + .05 && b.z > field.chute.z - .05)).sort((a, b) => b.y - a.y)

test('the pile lies still behind the glass, and every ball can be reached', () => {
  for (let n = 1; n < 6; n++) {
    const c = new Crane({ random: dice(n * 91) })
    assert(c.balls.length >= full - 1 && c.still && !c.won.length)
    for (const b of c.balls) {
      assert(Math.abs(b.x) < field.w - R + .01 && Math.abs(b.z) < field.d - R + .01 && b.y > R - .01 && b.y < .5, [b.x, b.y, b.z] + '')
      if (b.y < .15 && !(b.x < field.chute.x && b.z > field.chute.z)) assert(Math.abs(b.x) < reach.x + .02 && Math.abs(b.z) < reach.z + .02)
    }
    for (const [i, a] of c.balls.entries()) for (const b of c.balls.slice(i + 1)) assert(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > 2 * R - .02)
  }
})

test('a good aim wins most of the time, a poor one less, and nothing leaves the machine unasked', () => {
  const rate = err => {
    const random = dice(5), c = new Crane({ random })
    let won = 0
    for (let i = 0; i < 36; i++) {
      c.misses = 0
      c.fill({})
      for (let k = 0; k < 900 && !c.still; k++) c.tick()
      const [ball] = reachable(c), a = random() * 6.28, before = c.balls.length
      play(c, { x: ball.x + Math.cos(a) * err, z: ball.z + Math.sin(a) * err })
      assert.equal(c.balls.length + c.won.length, before)
      if (c.won.length) { won++; assert.equal(c.misses, 0) } else assert.equal(c.misses, 1)
    }
    return won / 36
  }
  const good = rate(0), poor = rate(.075)
  assert(good > .7, 'good ' + good)
  assert(poor < good - .15, 'poor ' + poor)
})

test('the grip: middle and depth count, a slippery prize is harder, lost games help', () => {
  assert(hold(0, .07) > .9 && hold(.04, .07) < hold(.02, .07) && hold(.085, .07) === 0 && hold(0, 0) === 0)
  assert(hold(.03, .06, { slip: .1 }) < hold(.03, .06))
  assert(hold(.05, .06, {}, 6) > hold(.05, .06) + .3)
})

test('time runs out, the claw stops on the way when it is told to, and the pile is kept', () => {
  const c = new Crane({ random: dice(3) })
  assert(!c.press())
  c.start()
  for (let i = 0; i < 180 * 21 && c.phase === 'move'; i++) c.tick()
  assert.equal(c.phase, 'settle')
  while (c.phase === 'settle') c.tick()
  assert.equal(c.phase, 'down')
  const y = c.claw.y
  for (let i = 0; i < 40; i++) c.tick()
  assert(c.press() && c.phase === 'close' && c.claw.y < y && c.claw.y > .4)
  while (c.phase !== 'rest') c.tick()
  assert(Math.abs(c.claw.x - home.x) < 1e-6 && Math.abs(c.claw.z - home.z) < 1e-6)
  const again = new Crane({ random: dice(9), saved: JSON.parse(JSON.stringify(c.saved)) })
  assert.deepEqual(again.balls.map(b => b.id), c.balls.map(b => b.id))
  assert(again.balls.every((b, i) => Math.hypot(b.x - c.balls[i].x, b.y - c.balls[i].y, b.z - c.balls[i].z) < .02))
  // What somebody has written into the browser breaks nothing.
  for (const saved of [{ balls: [['nobody', 1, 2, 3, 0, 0, 0, 1], ['white', 'x'], null, 5] }, { balls: 'x', misses: -4 }, 7]) assert(new Crane({ random: dice(), saved }).balls.length >= few)
  again.balls = again.balls.slice(0, few - 1)
  assert(again.fill({}) > 0 && again.balls.length === full)
})

test('rare prizes are rare, and what is still missing comes more often', () => {
  const random = dice(11), n = {}
  for (let i = 0; i < 6000; i++) { const id = draw(random); n[id] = (n[id] ?? 0) + 1 }
  assert.deepEqual(Object.keys(n).sort(), [...prizeIds].sort())
  assert(n.gold < n.star && n.star < n.dj && n.gold > 60)
  const own = Object.fromEntries(prizeIds.filter(id => id !== 'gold').map(id => [id, 1]))
  let more = 0
  for (let i = 0; i < 6000; i++) if (draw(random, own) === 'gold') more++
  assert(more > n.gold * 1.3)
  assert(!Array.from({ length: 500 }, () => draw(random, {}, ['gold'])).includes('gold'))
})

test('a prize has to be paid for, and nothing but a prize goes on the shelf', () => {
  const m = account({ medals: 35 }), now = Date.UTC(2026, 11, 25), strict = { strict: true }
  assert.equal(act(m, { k: 'prize', ids: ['white'] }, { now, ...strict }), null)
  assert.deepEqual(act(m, { k: 'coin' }, { now, ...strict }), { plays: 1 })
  assert.equal(m.medals, 35 - craneFee)
  assert.equal(act(m, { k: 'prize', ids: ['white'] }, { now: now + 500, ...strict }), null, 'no claw is that fast')
  for (const ids of [['nobody'], ['constructor'], ['white', 'white', 'white'], 'white', undefined, [null]]) assert.equal(act(m, { k: 'prize', ids }, { now: now + 9000, ...strict }), null)
  assert.equal(m.plays, 1)
  assert.deepEqual(act(m, { k: 'prize', ids: ['white', 'white'].slice(0, atOnce) }, { now: now + 9000, ...strict }), { fresh: ['white'] })
  assert.deepEqual(m.prizes, { white: 2 })
  assert.equal(act(m, { k: 'prize', ids: ['white'] }, { now: now + 9000, ...strict }), null, 'one game, one answer')
  act(m, { k: 'coin' }, { now }); act(m, { k: 'coin' }, { now })
  assert.equal(act(m, { k: 'coin' }, { now }), null, 'too few medals')
  assert.deepEqual(act(m, { k: 'prize', ids: [] }, { now, ...strict }), { fresh: [] })
  assert.deepEqual([m.medals, m.plays], [5, 1])
  const many = account({ medals: 999 })
  for (let i = 0; i < 6; i++) act(many, { k: 'coin' }, { now })
  assert.equal(many.plays, openGames)
  assert.deepEqual(shelf({ white: 3, nobody: 4, gold: -1, star: 2.5, rice: 1e9 }), { white: 3, rice: 9999 })
  assert.deepEqual([kinds({ white: 3, rice: 1 }), pieces({ white: 3, rice: 1 })], [2, 4])
})

test('the town server keeps the shelf, and it moves with the purse', async () => {
  const rows = new Map(), notes = {}, sockets = []
  const bank = new Bank({ members: () => sockets }, { load: id => rows.get(id), save: list => list.forEach(([id, d]) => d === null ? rows.delete(id) : rows.set(id, d)), note: () => notes.v, keepNote: v => { notes.v = structuredClone(v) } })
  const join = i => { const ws = { inbox: [], state: { id: 'v' + i, room: 'street', from: '1.1.1.' + i, pose: {} }, deserializeAttachment() { return structuredClone(this.state) }, serializeAttachment(v) { this.state = structuredClone(v) }, send(d) { this.inbox.push(JSON.parse(d)) } }; sockets.push(ws); return ws }
  const say = (ws, m, now = Date.now()) => bank.handle(ws, ws.deserializeAttachment(), m, now, JSON.stringify(m).length), a = join(1), last = ws => ws.inbox.at(-1)
  await say(a, { act: 'open', key: 'a'.repeat(64), fresh: true, old: { medals: 0, prizes: { gold: 5 }, plays: 3 } })
  assert.deepEqual([last(a).data.prizes, last(a).data.plays], [{}, 0], 'a page cannot bring its own')
  const n = last(a).n, t = Date.now()
  say(a, { n: n + 1, op: { k: 'medals', poi: 2 } }, t); say(a, { n: n + 2, op: { k: 'coin' } }, t); say(a, { n: n + 3, op: { k: 'prize', ids: ['frog'] } }, t + 9000)
  assert.deepEqual([last(a).got, last(a).data.prizes, last(a).data.medals], [{ fresh: ['frog'] }, { frog: 1 }, 10])
  await say(a, { act: 'word' }, t + 9100)
  const b = join(2)
  await say(b, { act: 'open', key: 'c'.repeat(64), fresh: true }, t + 9150)
  await say(b, { act: 'link', key: 'b'.repeat(64), word: a.inbox.findLast(m => m.act === 'word').text }, t + 9200)
  await say(b, { act: 'open', key: 'b'.repeat(64) }, t + 9300)
  assert.deepEqual(last(b).data.prizes, { frog: 1 })
})

test('the purse of a page: a game that was left stays paid, the pile is remembered', () => {
  const db = new Map(), storage = { length: 0, key: () => null, getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) }, w = purse(storage, 'a')
  w.earn(5); w.exchange(3)
  assert(w.coin() && w.plays === 1 && w.medals === 20)
  w.keep('crane', { misses: 2, balls: [] })
  const later = purse(storage, 'a')
  assert.deepEqual([later.plays, later.medals, later.crane.misses], [1, 20, 2])
  assert.deepEqual(later.caught(['bear']), { fresh: ['bear'] })
  assert.deepEqual([later.plays, later.prizes], [0, { bear: 1 }])
})

test('crane and locker stand free in the game corner and show what belongs to the visitor', async () => {
  globalThis.document ??= { createElement: () => { const c = { width: 0, height: 0, style: {} }; c.getContext = () => new Proxy({ canvas: c, measureText: s => ({ width: s.length * 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true } }); return c } }
  const { T } = await import('../src/art.js'), { originRoom } = await import('../src/origin-rooms.js'), { rooms } = await import('../src/room-list.js'), { cells } = await import('../src/crane-machine.js')
  const r = originRoom(new T.Group(), rooms[32]), g = r.ground, play = r.links.find(l => l.game === 'crane'), see = r.links.find(l => l.locker), { unit, stand } = r.machines[play.at], shelf = r.machines.find(m => m.unit?.names).unit
  const { path } = await import('../src/town.js').then(m => ({ path: m.path }))
  for (const l of [play, see]) assert(g.can(l.x, l.z), l.label)
  assert(!g.can(unit.group.position.x, unit.group.position.z - 92) && !g.can(shelf.group.position.x, shelf.group.position.z - 92))
  assert(Math.hypot(stand.x - play.x, stand.z - play.z) < .1)
  if (path) for (const l of [play, see]) assert(path(g, r.start, l), l.label)
  assert.equal(cells.length, prizes.length)
  assert.equal(new Set(cells.map(c => c.x + ',' + c.y)).size, prizes.length)
  const own = { white: 2, gold: 1 }
  for (const m of [unit, shelf]) m.connect(() => ({ prizes: own, crane: null }))
  assert.equal(JSON.parse(shelf.shown).white, 2)
  assert(shelf.own.visible && shelf.lack.visible)
  shelf.show(Object.fromEntries(prizeIds.map(id => [id, 1])))
  assert(!shelf.lack.visible)
  r.animate(1, 0, 1); r.animate(1.2, 0, 1); r.dispose()
})

test('every prize has its model, and all of them are known to the page', async () => {
  const { richNames, loadRich } = await import('../tools/model.mjs')
  for (const p of prizes) {
    assert(richNames.includes('plush-' + p.id), p.id)
    const m = await loadRich('plush-' + p.id), corners = Buffer.from(m.index, 'base64').length / (m.wide ? 4 : 2)
    assert(corners / 3 < 2200, p.id + ' ' + corners / 3)
  }
  // Neither ポイ nor medals can be made of them.
  assert(!/prizes/.test(await readFile(new URL('../src/earnings.js', import.meta.url), 'utf8')))
})

test('another visitor at the same machine does not cover it, a neighbour stays', async () => {
  const { T } = await import('../src/art.js'), { inTheWay } = await import('../src/in-the-way.js')
  const eye = (x, y, z, to) => { const c = Object.assign(new T.PerspectiveCamera(32, 1), { playing: true }); c.position.set(x, y, z); c.lookAt(...to); c.updateMatrixWorld(true); return c }
  const me = { x: 0, z: 1.2 }, front = eye(0, 2.2, 4, [0, 1.2, 0])
  for (const x of [0, .62, -.62]) assert(inTheWay(front, { x, z: 1.2 }, me), 'covers ' + x)
  assert(inTheWay(front, { x: .3, z: 2.6 }, me))
  assert(!inTheWay(front, { x: .98, z: 1.2 }, me), 'the next stool')
  assert(!inTheWay(front, { x: 0, z: -1 }, me), 'behind the machine')
  // From the side the one in front of the machine covers nothing.
  assert(!inTheWay(eye(3, 1.5, 0, [0, 1.2, 0]), { x: 0, z: 1.2 }, me))
  assert(!inTheWay(Object.assign(front, { playing: false }), me, me), 'only while playing')
})
