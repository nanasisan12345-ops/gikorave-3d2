import test from 'node:test'
import assert from 'node:assert/strict'
import { Bank, newFromOne, rowsAPurse } from '../worker/bank.js'
import { bankLine } from '../src/bank.js'
import { purse } from '../src/wallet.js'
import { account, dayMost, firstPoi, handMost, movedMost, opened } from '../src/account.js'
import { act, ball, machines } from '../src/ledger.js'
import { finds, slices } from '../src/finds.js'
import { pause } from '../src/errands.js'
import { Field } from '../src/pachinko-board.js'
import { valid } from '../src/pachinko.js'
import { letters } from '../src/ledger.js'

const box = () => { const db = new Map(); return { get length() { return db.size }, key: i => [...db.keys()][i], getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v), db } }
// The town server without its network: sockets hand their messages over at once.
function town(random) {
  const sockets = [], rows = new Map(), notes = {}
  const store = { fail: false, writes: 0, load: id => rows.get(id), save(list) { if (this.fail) throw Error('full'); for (const [id, d] of list) { rows.set(id, d); this.writes++ } }, note: () => notes.v, keepNote: v => { notes.v = structuredClone(v) } }
  const members = () => sockets.filter(s => s.open)
  let bank = new Bank({ members }, store, random), serial = 0
  return {
    store, rows, members,
    get bank() { return bank },
    // Forgets everything that was not written down, as after a break of the server.
    restart() { bank = new Bank({ members }, store, random) },
    join(at = {}) {
      const ws = { open: true, inbox: [], to: null, state: { id: 'v' + ++serial, room: 'street', from: at.from ?? '1.2.3.' + serial, pose: { room: 'street', x: at.x ?? 0, z: at.z ?? 13 } },
        deserializeAttachment() { return structuredClone(this.state) }, serializeAttachment(v) { this.state = structuredClone(v) },
        send(data) { const m = JSON.parse(data); this.inbox.push(m); this.to?.(m) } }
      ws.say = (m, now = Date.now()) => bank.handle(ws, ws.deserializeAttachment(), m, now, JSON.stringify(m).length)
      ws.leave = () => { const s = ws.deserializeAttachment(); ws.open = false; bank.leave(ws, s, Date.now()) }
      sockets.push(ws)
      return ws
    },
  }
}
// A visitor with a page of their own.
async function visitor(t, name = 'a', { storage = box(), fresh = true, ...at } = {}) {
  const heard = [], notes = [], line = bankLine({ toast: x => notes.push(x), hand: m => heard.push(m), opened: made => notes.push(made) }), w = purse(storage, name)
  line.start(w, storage, name, fresh)
  const v = { w, line, heard, notes, storage, ws: null, lose: false }
  v.connect = async () => {
    const ws = v.ws = t.join(at)
    ws.to = m => v.deaf || line.receive(m)
    let heard
    const answer = new Promise(done => { heard = done }), pass = ws.to
    ws.to = m => { pass(m); if (['open', 'full'].includes(m.act)) heard() }
    line.connect(m => { if (!v.lose) ws.say(JSON.parse(JSON.stringify(m))) })
    await answer
  }
  v.cut = () => { v.ws.leave(); line.disconnect() }
  v.kept = () => account(JSON.parse(t.rows.get(v.ws.state.purse)))
  await v.connect()
  return v
}
const rich = (t, v, poi) => { const p = t.bank.purse(v.ws.state.purse); p.money.earn(poi); t.bank.write([v.ws.state.purse], Date.now()); v.line.receive({ act: 'ok', ...t.bank.state(p, Date.now()) }) }

test('a newcomer begins with a little; it can be spent but not handed on', async () => {
  const t = town(), a = await visitor(t)
  assert.equal(a.w.poi, firstPoi)
  assert.equal(a.w.free, 0)
  assert.deepEqual(a.notes, [{ gift: firstPoi }])
  assert.equal(a.w.exchange(10), 100)
  assert.equal(a.w.medals, 100)
  assert.equal(a.kept().poi, 40)
  // Coming back with the same key finds the same purse, not another present.
  a.cut()
  const again = await visitor(t, 'a', { storage: a.storage })
  assert.equal(again.w.poi, 40)
  assert.equal(t.rows.size, 1)
})
test('what an old page kept comes along once, up to a limit', async () => {
  const t = town(), storage = box()
  storage.setItem('gikorave.wallet.v1.b', JSON.stringify({ poi: 420, medals: 77, balls: 5000, koban: { large: 3 }, days: { date: '2026-12-25', done: { shogi: 2 } }, pachi: { power: .6, wins: 4, hot: true, holds: [{ r: 0 }] } }))
  storage.setItem('gikorave.stamps.v1.b', JSON.stringify({ active: 2, done: [5, 0, 0, 0, 0, 0] }))
  const b = await visitor(t, 'b', { storage, fresh: false }), k = b.kept()
  assert.equal(k.poi + k.balls / 25 + k.kobans * 20, movedMost)
  assert.equal(b.w.free, 0)
  assert.equal(b.w.medals, 77, 'medals stay on the device')
  assert.equal(b.w.grip, .6)
  assert.deepEqual([valid(b.w.pachi).hot, valid(b.w.pachi).holds], [true, []])
  assert.equal(b.w.errand.active, 2)
  assert.equal(b.w.days.done.shogi, 2)
  // Turning it into balls and plates and back does not set it free.
  b.w.lend(400); b.w.trade(); b.w.sell()
  assert.equal(b.w.free, 0)
  for (const old of [null, 5, { poi: 1e12, balls: -4, koban: 'x' }, { poi: 'NaN', finds: { cats: { shy: 'x', __proto__: 1 } }, errand: { done: 'q' } }]) {
    const { money } = opened({ old }, 's')
    assert(money.poi <= movedMost && money.balls >= 0 && money.free === 0)
  }
})
test('one action counts once, however often it is sent', async () => {
  const t = town(), a = await visitor(t), n = a.kept().data.n
  const m = { type: 'bank', n: n + 1, op: { k: 'balls', poi: 5 } }
  for (let i = 0; i < 4; i++) a.ws.say(m)
  assert.deepEqual([a.kept().poi, a.kept().balls], [45, 125])
  a.ws.say({ type: 'bank', n: n + 1, op: { k: 'work', w: 'shogi', r: 2 } })
  assert.equal(a.kept().poi, 45, 'an old number does nothing, whatever it carries')
})
test('made-up actions bring nothing', async () => {
  const t = town(), a = await visitor(t)
  let n = 1
  const before = a.kept().poi
  for (const op of [{ k: 'earn', poi: 9999 }, { k: 'work', w: 'beat', r: { rank: 'S', level: 500, full: true } }, { k: 'work', w: 'constructor', r: 1 }, { k: 'work', w: 'karaoke', r: {} }, { k: 'work', w: 'scooping', r: 2.5 }, { k: 'work', w: 'hurdles', r: null }, { k: 'work', w: 'shooting', r: -5 },
    { k: 'medals', poi: -50 }, { k: 'balls', poi: 1e9 }, { k: 'balls', poi: '5' }, { k: 'sell' }, { k: 'handIn' }, { k: 'gift', c: 'shy' }, { k: 'errand', act: 'give', i: 0 }, { k: 'errand', act: 'take', i: 'x' }, { k: 'look', i: -1, where: 'cup' }, { k: 'look', i: machines, where: 'cup' }, {}, { k: '__proto__' }]) a.ws.say({ type: 'bank', n: n++, op })
  assert.equal(a.kept().poi, before)
  assert.equal(a.kept().balls, 0)
  for (const m of [{ n: 'x', op: {} }, { n: 1e300, op: {} }, { n: 99 }, { act: 'take' }, { act: 'offer', id: a.ws.state.id, poi: 5 }, { act: 'open', key: 'short' }]) await a.ws.say({ type: 'bank', ...m })
  assert.equal(a.kept().poi, before)
  // Two results within a moment: nobody plays that fast.
  a.ws.say({ type: 'bank', n: n++, op: { k: 'work', w: 'shogi', r: 0 } }, 5e12)
  a.ws.say({ type: 'bank', n: n++, op: { k: 'work', w: 'othello', r: 0 } }, 5e12 + 900)
  assert.equal(a.kept().poi, before + 5)
})
test('work, finds and deliveries: the page shows it at once and the town agrees', async () => {
  const t = town(), a = await visitor(t)
  assert.deepEqual(a.w.work('shogi', 1), { poi: 10, left: 2 })
  assert.equal(a.w.poi, 60)
  assert.equal(a.kept().poi, 60)
  assert.equal(a.w.free, 10, 'earned here, so it may be handed on')
  assert.equal(a.w.run({ k: 'errand', act: 'take', i: 2 }).poi, 0)
  assert.equal(a.w.run({ k: 'errand', act: 'take', i: 0 }), null, 'one at a time')
  // What lies in a machine is known to both by the seed of the purse.
  const now = 1.8e12, seed = a.w.seed
  assert.match(seed, /^[0-9a-f]{16}$/)
  let when = now
  const book = finds('', { finds: {}, seed, earn: n => n, save() {} })
  while (!book.vending(3, when)) when += slices.vending
  const coin = book.vending(3, when), p = t.bank.purse(a.ws.state.purse).money, had = p.poi
  assert.equal(act(p, { k: 'look', i: 3, where: coin.where }, { now: when, strict: true }), coin.poi)
  assert.equal(act(p, { k: 'look', i: 3, where: coin.where }, { now: when, strict: true }), 0)
  assert.equal(p.poi, had + coin.poi)
  // A purse in the street is only picked up by somebody who stands there.
  while (!book.purse(when)) when += slices.purse
  const at = book.purse(when)
  assert.equal(act(p, { k: 'pick' }, { now: when, strict: true, pose: { x: at.x + 30, z: at.z } }), false)
  assert.equal(act(p, { k: 'pick' }, { now: when, strict: true, pose: { x: at.x + 2, z: at.z } }), true)
  assert(act(p, { k: 'handIn' }, { now: when, strict: true }).poi >= 5)
  assert.equal(act(p, { k: 'handIn' }, { now: when, strict: true }), null)
})
test('deliveries end for the day at some point', () => {
  const m = account({}), day = Date.UTC(2026, 11, 25, 0)
  let paid = 0
  for (let i = 0; i < 300; i++) {
    const now = day + i * pause / 6
    if (now > day + 14 * 3600000) break
    if (!act(m, { k: 'errand', act: 'take', i: i % 6 }, { now, strict: true })) continue
    assert.equal(act(m, { k: 'errand', act: 'give' }, { now: now + 100, strict: true }), null, 'not in a moment')
    if (act(m, { k: 'errand', act: 'give' }, { now: now + 60000, strict: true }).poi) paid++
  }
  assert(paid > 20 && paid <= 40, paid)
})
test('without the town nothing is earned or spent, and nothing is lost', async () => {
  const t = town(), a = await visitor(t)
  a.cut()
  assert.equal(a.w.online, false)
  assert.deepEqual([a.w.work('shogi', 2).off, a.w.exchange(5), a.w.lend(5), a.w.sell(), a.w.poi], [true, 0, 0, 0, 50])
  assert.equal(await a.w.ask({ k: 'handIn' }), null)
  assert(a.notes.includes('いま、おさいふにつながっていません'))
  await a.connect()
  assert.equal(a.w.online, true)
  assert.equal(a.w.work('shogi', 2).poi, 20)
})
test('a break in the middle: what was under way counts exactly once', async () => {
  const t = town(), a = await visitor(t)
  // The action never arrived.
  a.lose = true
  a.w.work('shogi', 2)
  assert.equal(a.w.poi, 70)
  assert.equal(a.kept().poi, 50)
  a.cut(); a.lose = false
  await a.connect()
  assert.deepEqual([a.w.poi, a.kept().poi], [70, 70])
  // It arrived, but the answer did not.
  a.deaf = true
  a.w.exchange(20)
  assert.equal(a.kept().poi, 50)
  a.cut(); a.deaf = false
  await a.connect()
  assert.deepEqual([a.w.poi, a.kept().poi, a.w.medals], [50, 50, 200])
  a.w.exchange(1)
  assert.deepEqual([a.w.poi, a.kept().poi], [49, 49])
})
test('the same purse in a second window puts the first one to sleep', async () => {
  const t = town(), a = await visitor(t), b = await visitor(t, 'a', { storage: a.storage })
  assert.equal(a.w.online, false)
  assert.equal(b.w.online, true)
  assert.equal(b.w.exchange(10), 100)
  a.ws.say({ type: 'bank', n: 50, op: { k: 'medals', poi: 10 } })
  assert.equal(b.kept().poi, 40)
})
test('new purses from one place are limited', async () => {
  const t = town()
  for (let i = 0; i < newFromOne + 3; i++) await visitor(t, 'n' + i, { from: '9.9.9.9' })
  assert.equal(t.rows.size, newFromOne)
  await visitor(t, 'other', { from: '8.8.8.8' })
  assert.equal(t.rows.size, newFromOne + 1)
  assert(!JSON.stringify(t.store.note()).includes('9.9.9.9'), 'the address itself is never kept')
})

async function pair(t, poi = 100, place = {}) {
  const a = await visitor(t, 'a'), b = await visitor(t, 'b', { x: 1.5, ...place })
  rich(t, a, poi)
  return [a, b]
}
const last = v => v.heard.at(-1)
test('hand over: asked, looked at, taken; both change in one step', async () => {
  const t = town(), [a, b] = await pair(t)
  a.line.say({ act: 'offer', id: b.ws.state.id, poi: 30 })
  assert.deepEqual([a.kept().poi, b.kept().poi], [150, 50], 'an offer moves nothing')
  const { key, id, poi } = last(b)
  assert.deepEqual([last(b).act, poi, last(a).act], ['offer', 30, 'asked'])
  const writes = t.store.writes
  b.line.say({ act: 'take', id, key, poi })
  assert.deepEqual([a.kept().poi, b.kept().poi, a.w.poi, b.w.poi], [120, 80, 120, 80])
  assert.equal(t.store.writes, writes + 2)
  assert.deepEqual([last(a).act, last(b).act, b.w.free], ['gave', 'got', 30])
  // Again, and again.
  for (let i = 0; i < 3; i++) b.line.say({ act: 'take', id, key, poi })
  assert.deepEqual([a.kept().poi, b.kept().poi], [120, 80])
  assert.equal(last(b).act, 'no')
})
test('hand over: not with other figures, by others, from afar, too late or after a refusal', async () => {
  const t = town(), [a, b] = await pair(t), c = await visitor(t, 'c', { x: 1 }), sum = () => [a, b, c].reduce((n, v) => n + v.kept().poi, 0), all = sum()
  const offer = poi => { a.ws.state.nextHand = 0; a.line.say({ act: 'offer', id: b.ws.state.id, poi }); return last(b) }
  let o = offer(10)
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 60 })
  b.line.say({ act: 'take', id: o.id, key: o.key + 1, poi: 10 })
  c.line.say({ act: 'take', id: o.id, key: o.key, poi: 10 })
  assert.equal(b.kept().poi, 50)
  b.ws.state.pose.x = 30
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 10 })
  assert.match(last(b).text, /近づいて/)
  b.ws.state.pose.x = 1.5
  b.ws.state.room = b.ws.state.pose.room = 'plaza'
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 10 })
  b.ws.state.room = b.ws.state.pose.room = 'street'
  assert.equal(b.kept().poi, 50)
  b.ws.say({ type: 'bank', act: 'take', id: o.id, key: o.key, poi: 10 }, Date.now() + 31000)
  assert.match(last(b).text, /時間/)
  b.line.say({ act: 'decline', id: o.id, key: o.key })
  assert.equal(last(a).act, 'declined')
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 10 })
  assert.equal(b.kept().poi, 50)
  // A new offer replaces the one before; so does taking it back.
  o = offer(10)
  const newer = offer(20)
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 10 })
  a.line.say({ act: 'cancel' })
  assert.deepEqual([last(b).act, last(b).key], ['gone', newer.key])
  b.line.say({ act: 'take', id: o.id, key: newer.key, poi: 20 })
  // The giver leaves.
  o = offer(10)
  a.cut()
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 10 })
  assert.equal(b.kept().poi, 50)
  assert.equal(sum(), all)
})
test('hand over: never more than there is, and what was spent meanwhile is gone', async () => {
  const t = town(), [a, b] = await pair(t, 100), offer = poi => { a.ws.state.nextHand = 0; a.line.say({ act: 'offer', id: b.ws.state.id, poi }) }
  for (const poi of [101, 150, 0, -5, 2.5, '10', NaN, handMost + 1]) { offer(poi); assert.equal(last(a).act, 'no', String(poi)) }
  offer(100)
  const o = last(b)
  a.w.exchange(100)
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 100 })
  assert.deepEqual([a.kept().poi, b.kept().poi], [50, 50])
  assert.match(last(b).text, /足りません/)
  // The money tied to a purse was spent first, so what is left may be given.
  assert.equal(a.w.free, 50)
  // A day has its limit, for the one who gives and the one who gets.
  rich(t, a, 3000)
  let given = 0
  for (let i = 0; i < 5; i++) { offer(handMost); const x = last(b); if (x.act !== 'offer') continue; b.line.say({ act: 'take', id: x.id, key: x.key, poi: x.poi }); given = b.kept().poi - 50 }
  assert.equal(given, dayMost)
})
test('hand over: if it cannot be written, neither purse changes', async () => {
  const t = town(), [a, b] = await pair(t)
  a.line.say({ act: 'offer', id: b.ws.state.id, poi: 30 })
  const o = last(b)
  t.store.fail = true
  b.line.say({ act: 'take', id: o.id, key: o.key, poi: 30 })
  t.store.fail = false
  assert.match(last(b).text, /できません/)
  a.w.exchange(1); b.w.exchange(1)
  assert.deepEqual([a.kept().poi, b.kept().poi, a.w.poi, b.w.poi], [149, 49, 149, 49])
})
test('a full store closes the purse and takes nothing', async () => {
  const t = town(), a = await visitor(t)
  t.store.fail = true
  a.w.exchange(10)
  t.store.fail = false
  assert.equal(a.w.online, false)
  assert.deepEqual([a.w.poi, a.w.medals, a.kept().poi], [50, 0, 50])
  // One purse has its own share of the day.
  const b = await visitor(t, 'b'), p = t.bank.purse(b.ws.state.purse)
  p.money.data.guard.rows = { day: Math.floor(Date.now() / 864e5), n: rowsAPurse }
  assert.equal(b.w.exchange(10), 100, 'shown at once')
  assert.deepEqual([b.w.poi, b.w.medals], [50, 0], 'and taken back')
})

test('pachinko: page and town come to the same balls, and the town draws', async () => {
  const t = town(), a = await visitor(t)
  a.w.lend(40)
  const field = new Field(), start = Date.now()
  let out = 0, rows = t.store.writes, clock = start, seen = 0
  const real = Date.now
  Date.now = () => clock
  try {
    for (let i = 0; i < 60 * 60 * 6; i++) {
      clock += 1000 / 60
      if (i % 36 === 0 && a.w.balls && a.w.board('x')) { field.shoot(.42, 1); out++ }
      const state = () => valid(a.w.pachi)
      field.great = !!state().round
      for (const e of field.tick()) {
        if (e.type === 'out') a.w.board('o')
        else if (e.type === 'foul') a.w.board('f')
        else if (e.type === 'in' && letters[e.pocket]) a.w.board(e.pocket === 'great' && !state().round ? 'G' : letters[e.pocket])
      }
      if (i % 200 === 0 && !state().round && state().holds.length) { assert(a.w.board('b')); seen++ }
      a.line.tick()
    }
    a.w.rest()
  } finally { Date.now = real }
  assert(out > 100 && seen > 5, out + ' ' + seen)
  assert.equal(a.kept().balls, a.w.balls)
  assert.deepEqual(valid(a.kept().pachi), valid(a.w.pachi))
  assert(t.store.writes - rows < 40, 'written down now and then: ' + (t.store.writes - rows))
  const odd = a.ws.inbox.filter(m => m.got?.odd).length
  assert.equal(odd, 0, 'an honest game is never refused')
})
test('pachinko: made-up balls hardly pay, and nothing happens without a shot', () => {
  const m = account({ balls: 1000 }), g = m.data.guard, now = 1e12, say = (log, at = now) => act(m, { k: 'board', log }, { now: at, strict: true, random: () => .5 })
  say('s'.repeat(200)); say('l'.repeat(200)); say('g'.repeat(100)); say('G'.repeat(100)); say('f'.repeat(100))
  assert.equal(m.balls, 1000)
  // Everything at once: the handle does not work that fast.
  for (let i = 0; i < 20; i++) say('x'.repeat(300))
  assert(m.balls >= 940, m.balls)
  // An hour in which every single ball is said to have found the start pocket.
  const c = account({ balls: 7000 })
  let shots = 0
  for (let at = now; at < now + 3600000; at += 600) { const b = c.balls; ball(c, 'x', { guard: c.data.guard, now: at }); if (c.balls < b) shots++; ball(c, 's', { guard: c.data.guard, now: at, draw: () => .999 }) }
  assert(shots > 5900)
  assert(c.balls < 7000 - shots * .3, 'loses all the same: ' + c.balls)
  assert(g.fly <= 80)
})
