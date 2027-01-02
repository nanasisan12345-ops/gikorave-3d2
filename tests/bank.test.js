import test from 'node:test'
import assert from 'node:assert/strict'
import { Bank, devices, newFromOne, rowsAPurse, sealOf, triesFromOne, wordsADay } from '../worker/bank.js'
import { phrase, plain, spoken, words } from '../worker/words.js'
import { bankLine } from '../src/bank.js'
import { purse } from '../src/wallet.js'
import { account, bookLines, dayMost, endless, firstPoi, giftLines, giftMost, poiText, handMost, movedMedals, movedMost, opened, welcome } from '../src/account.js'
import { act, ball, luckADay, machines } from '../src/ledger.js'
import { finds, slices } from '../src/finds.js'
import { pause } from '../src/errands.js'
import { Field, nailsOf } from '../src/pachinko-board.js'
import { helping, models, valid } from '../src/pachinko.js'
import { letters } from '../src/ledger.js'
import { forgotten, sideTime } from '../src/roast.js'

const box = () => { const db = new Map(); return { get length() { return db.size }, key: i => [...db.keys()][i], getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v), db } }
// The town server without its network: sockets hand their messages over at once.
function town(random, seal) {
  const sockets = [], rows = new Map(), notes = {}
  const store = { fail: false, writes: 0, load: id => rows.get(id), save(list) { if (this.fail) throw Error('full'); for (const [id, d] of list) { d === null ? rows.delete(id) : rows.set(id, d); this.writes++ } }, note: () => notes.v, keepNote: v => { notes.v = structuredClone(v) } }
  const members = () => sockets.filter(s => s.open)
  const broadcast = (pose, except) => { for (const s of members()) if (s !== except && s.state.room === pose.room) s.inbox.push({ type: 'pose', id: except.state.id, ...pose }) }
  let bank = new Bank({ members, broadcast }, store, random, seal), serial = 0
  return {
    store, rows, members,
    get bank() { return bank },
    // Forgets everything that was not written down, as after a break of the server.
    restart(s = seal) { bank = new Bank({ members, broadcast }, store, random, seal = s) },
    join(at = {}) {
      const ws = { open: true, inbox: [], to: null, state: { id: 'v' + ++serial, name: 'なまえ' + serial, room: 'street', from: at.from ?? '1.2.3.' + serial, pose: { room: 'street', x: at.x ?? 0, z: at.z ?? 13 } },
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
  assert.deepEqual([b.w.medals, k.medals], [77, 77], 'medals come along')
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

for (const [no, power] of [[0, .46], [1, .46], [1, .9], [2, .46], [2, .96]]) test('pachinko: page and town come to the same balls, and the town draws: ' + models[no].id + ' ' + power, async () => {
  const t = town(), a = await visitor(t), m = models[no]
  a.w.lend(40)
  a.w.board(String(no + 1))
  // Far to the right only a rush brings anything: the town and the page both know of one.
  const rush = power > .9 && { hot: true, st: m.st, first: false }
  a.w.rest()
  if (rush) for (const money of [t.bank.purse(a.ws.state.purse).money, a.w]) money.keep('pachi', { ...valid(null, m), ...rush })
  const field = new Field(Math.random, nailsOf(20814, no)), start = Date.now()
  let out = 0, rows = t.store.writes, clock = start, seen = 0
  const real = Date.now
  Date.now = () => clock
  try {
    for (let i = 0; i < 60 * 60 * 6; i++) {
      clock += 1000 / 60
      if (i % 36 === 0 && a.w.balls && a.w.board('x')) { field.shoot(m.right && valid(a.w.pachi, m).round ? .96 : power); out++ }
      const state = () => valid(a.w.pachi, m)
      field.great = !!state().round
      field.wing = helping(state()) && !state().round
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
  assert(out > 100 && seen > (rush ? 8 : 1), out + ' ' + seen)
  assert.deepEqual([a.w.hall, a.kept().hall], [no, no])
  assert.equal(a.kept().balls, a.w.balls)
  assert.deepEqual(valid(a.kept().pachi, m), valid(a.w.pachi, m))
  assert(t.store.writes - rows < 40, 'written down now and then: ' + (t.store.writes - rows))
  const odd = a.ws.inbox.filter(m => m.got?.odd).length
  assert.equal(odd, 0, 'an honest game is never refused')
})
test('pachinko: made-up balls hardly pay, and nothing happens without a shot', () => {
  const m = account({ balls: 1000 }), g = m.data.guard, now = 1e12, say = (log, at = now) => act(m, { k: 'board', log }, { now: at, strict: true, random: () => .5 })
  say('s'.repeat(200)); say('l'.repeat(200)); say('g'.repeat(100)); say('G'.repeat(100)); say('f'.repeat(100))
  assert.equal(m.balls, 1000)
  // With an empty tray there is no shot, and so no ball that could find a pocket.
  const poor = account({ balls: 0 })
  for (let i = 0; i < 50; i++) act(poor, { k: 'board', log: 'xsxlxr' }, { now: now + i * 6000, strict: true, random: () => .5 })
  assert.equal(poor.balls, 0)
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

const wait = () => new Promise(done => setTimeout(done, 5))
test('medals belong to the town: what a page writes down by itself is worth nothing', async () => {
  const t = town(), a = await visitor(t)
  a.w.exchange(10)
  assert.equal(a.kept().medals, 100)
  assert(a.w.play(30, 0) && a.w.play(20, 90) && !a.w.play(500, 0))
  assert.deepEqual([a.w.medals, a.kept().medals], [140, 100], 'shown at once, told a moment later')
  a.w.rest()
  assert.deepEqual([a.w.medals, a.kept().medals], [140, 140])
  a.cut()
  // The store of the browser is changed by hand.
  const key = 'gikorave.wallet.v1.a', saved = JSON.parse(a.storage.getItem(key))
  a.storage.setItem(key, JSON.stringify({ ...saved, medals: 999999, cased: false, safe: { poi: 1e6, medals: 1e6 } }))
  const b = await visitor(t, 'a', { storage: a.storage })
  assert.deepEqual([b.w.medals, b.w.safe.medals, b.kept().medals], [140, 0, 140])
  assert.equal(await b.w.ask({ k: 'put', medals: 141 }), null)
})
test('medals of an old page come along once', async () => {
  const t = town(), storage = box(), key = 'gikorave.wallet.v1.a'
  storage.setItem(key, JSON.stringify({ poi: 5, medals: 5e8, gift: true }))
  const a = await visitor(t, 'a', { storage, fresh: false })
  assert.equal(a.w.medals, movedMedals)
  assert.equal(a.w.greet(), 0)
  // A purse from before medals were kept here gets them at the next visit, and only then.
  const id = a.ws.state.purse, d = JSON.parse(t.rows.get(id))
  a.cut()
  for (const k of ['medals', 'cased', 'gift', 'safe', 'book', 'keys', 'word']) delete d[k]
  t.rows.set(id, JSON.stringify(d))
  t.restart()
  storage.setItem(key, JSON.stringify({ ...JSON.parse(storage.getItem(key)), medals: 320 }))
  const b = await visitor(t, 'a', { storage })
  assert.deepEqual([b.w.medals, b.kept().medals], [320, 320])
  b.cut()
  storage.setItem(key, JSON.stringify({ ...JSON.parse(storage.getItem(key)), medals: 5000 }))
  assert.equal((await visitor(t, 'a', { storage })).w.medals, 320)
})
test('medals: a break loses no round, nobody wins without end, the first few come once', async () => {
  const t = town(), a = await visitor(t, 'n', { fresh: false })
  assert.deepEqual([a.w.greet(), a.w.greet(), a.w.medals, a.kept().medals], [welcome, 0, welcome, welcome])
  a.cut()
  assert(a.w.play(10, 0) && a.w.play(0, 25), 'the games go on without the town')
  await a.connect()
  a.w.rest()
  assert.deepEqual([a.w.medals, a.kept().medals], [65, 65])
  // The page is closed before the town has heard of it.
  a.cut(); a.w.play(5, 0)
  const b = await visitor(t, 'n', { storage: a.storage })
  b.w.rest()
  assert.equal(b.kept().medals, 60)
  // It had just been sent: counted once, whether it arrived or not.
  for (const arrived of [true, false]) {
    const v = await visitor(t, 'late' + arrived, { fresh: false })
    v.w.greet()
    v.w.play(5, 0)
    if (arrived) v.deaf = true
    else v.lose = true
    v.line.flush()
    v.ws.leave()
    const next = await visitor(t, 'late' + arrived, { storage: v.storage })
    next.w.rest()
    assert.deepEqual([next.w.medals, next.kept().medals], [45, 45], String(arrived))
  }
  const m = account({ medals: 100 }), now = 1e12, win = (out, at = now, stake = 0) => act(m, { k: 'play', in: stake, out }, { now: at, strict: true })
  assert.equal(win(18000, now, 100).cut, 0, 'a great win is paid')
  for (let i = 0; i < 50; i++) win(1e6)
  assert.equal(m.medals, 100 + luckADay)
  for (const op of [{ in: -5, out: 5 }, { in: 1e9, out: 0 }, { in: '1', out: 2.5 }, {}]) assert.equal(act(m, { k: 'play', ...op }, { now, strict: true }), null)
  win(1e6, now + 43200000)
  assert.equal(m.medals, 100 + luckADay * 1.5)
})
test('medals: a second window plays no further', async () => {
  const t = town(), a = await visitor(t)
  a.w.exchange(10)
  const b = await visitor(t, 'a', { storage: a.storage })
  assert.equal(a.w.play(10, 0), false)
  assert(b.w.play(10, 0))
})
test('the bank: in and out, all of it or nothing, written into the passbook', async () => {
  const t = town(), a = await visitor(t), put = (poi, medals) => a.w.ask({ k: 'put', poi, medals }), draw = (poi, medals) => a.w.ask({ k: 'draw', poi, medals })
  a.w.exchange(20)
  assert.deepEqual((await put(10, 150)).left, { poi: 10, medals: 150 })
  assert.deepEqual([a.kept().poi, a.kept().medals, a.kept().safe], [20, 50, { poi: 10, medals: 150 }])
  for (const [p, m] of [[21, 0], [1, 51], [0, 0], [-5, 0], [2.5, 0], ['5', 0], [NaN, 1], [1e12, 0]]) assert.equal(await put(p, m), null, p + ' ' + m)
  for (const [p, m] of [[11, 0], [0, 151], [-1, 5]]) assert.equal(await draw(p, m), null)
  assert.deepEqual([a.kept().poi, a.kept().medals, a.kept().safe], [20, 50, { poi: 10, medals: 150 }])
  assert.equal((await draw(10, 0)).way, -1)
  assert.deepEqual(a.w.book.map(l => [l.way, l.poi, l.medals]), [[1, 10, 150], [-1, 10, 0]])
  // What cannot be handed on does not become free on its way through the bank.
  assert.equal(a.w.free, 0)
  await put(30); await draw(30)
  assert.equal(a.w.free, 0)
  for (let i = 0; i < bookLines; i++) await put(1)
  assert.equal(a.w.book.length, bookLines)
  // Money that was sent twice arrives once.
  const n = a.kept().data.n + 1
  for (let i = 0; i < 3; i++) a.ws.say({ type: 'bank', n, op: { k: 'draw', poi: 5 } })
  assert.equal(a.kept().safe.poi, bookLines - 5)
})
test('the password: words that can be written down', () => {
  assert.equal(words.length, 256)
  assert.equal(new Set(words).size, 256)
  assert(words.every(w => plain(w) === w))
  const p = phrase()
  assert.equal(p.split('・').length, spoken)
  assert.equal(plain('ネコ だるま、びーだま'), plain('ねこ・だるま・びーだま'))
})
test('the password opens the same purse on another device', async () => {
  const t = town(), a = await visitor(t), b = await visitor(t, 'phone')
  a.w.exchange(10); a.w.work('shogi', 2)
  await a.w.ask({ k: 'put', poi: 20, medals: 40 })
  b.w.work('othello', 0)
  assert.deepEqual(a.line.password, { made: false, text: null, many: 1, before: false })
  const { text } = await a.line.renew()
  assert.deepEqual(a.line.password, { made: true, text, many: 1, before: false })
  assert(![...t.rows.values()].join().includes(text), 'only its fingerprint is kept')
  assert(!JSON.stringify(a.ws.inbox.map(m => m.data)).includes('word:'), 'and never sent')
  assert.equal((await b.line.link(text.split('・').join(' '))).act, 'linked')
  assert.deepEqual([b.w.poi, b.w.medals, b.w.safe], [40, 60, { poi: 20, medals: 40 }])
  assert.equal(b.w.seed, a.w.seed)
  assert.deepEqual([a.w.online, b.w.online, b.line.password.many, b.line.password.before], [false, true, 2, true])
  // From now on it is simply the purse of that device, also after a break of the server.
  await b.w.ask({ k: 'draw', poi: 20 })
  b.cut(); t.restart()
  const later = await visitor(t, 'phone', { storage: b.storage })
  assert.equal(later.w.poi, 60)
  later.cut()
  const back = await visitor(t, 'a', { storage: a.storage }), shared = back.ws.state.purse
  assert.deepEqual([back.w.poi, back.w.medals], [60, 60])
  // The purse the phone had before was not lost.
  const phone = await visitor(t, 'phone', { storage: b.storage })
  await phone.line.back()
  assert.deepEqual([phone.w.poi, phone.line.password.before], [55, false])
  assert.equal(JSON.parse(t.rows.get(shared)).poi, 60)
})
test('the password cannot be tried out, and an old one is worth nothing', async () => {
  const t = town(), a = await visitor(t), thief = await visitor(t, 'x', { from: '6.6.6.6' })
  const first = (await a.line.renew()).text, second = (await a.line.renew()).text, rows = t.rows.size
  assert.equal((await thief.line.link(first)).act, 'unlinked')
  for (const w of ['', 'ねこ', 'word:', 'x'.repeat(100)]) assert.equal((await thief.line.link(w)).act, 'unlinked')
  // All at once does not help either.
  const answers = () => thief.ws.inbox.filter(m => m.act === 'unlinked').length, before = answers()
  for (let i = 0; i < triesFromOne * 2; i++) thief.ws.say({ type: 'bank', act: 'link', key: 'a'.repeat(64), word: 'ねこ' + i })
  for (let i = 0; i < 400 && answers() < before + triesFromOne * 2; i++) await wait()
  assert.equal(answers(), before + triesFromOne * 2)
  t.restart()
  const late = await thief.line.link(second)
  assert.match(late.text, /きょうは/)
  assert.equal(t.rows.size, rows)
  assert.equal(thief.w.poi, firstPoi)
  for (let i = 2; i < wordsADay; i++) assert.equal((await a.line.renew()).act, 'word')
  assert.equal((await a.line.renew()).act, 'unlinked')
  assert.equal(t.rows.size, rows, 'old passwords are cleared away')
})
test('other devices can be shut out, the one the purse was made on as well', async () => {
  const t = town(), a = await visitor(t), b = await visitor(t, 'b')
  a.w.work('shogi', 2)
  await b.line.link((await a.line.renew()).text)
  assert.equal((await b.line.renew(true)).act, 'word')
  assert.equal(b.line.password.many, 1)
  const again = await visitor(t, 'a', { storage: a.storage })
  await wait()
  assert(again.notes.some(n => /切り離/.test(n)))
  assert.deepEqual([again.w.online, again.w.poi, again.w.safe.poi], [true, 0, 0], 'an empty purse, no copy')
  assert.equal(b.kept().poi, 70)
  // It stays with that new purse.
  again.cut()
  assert.equal((await visitor(t, 'a', { storage: a.storage })).ws.state.purse, again.ws.state.purse)
})
test('a purse has room for a few devices only', async () => {
  const t = town(), a = await visitor(t)
  const { text } = await a.line.renew()
  const answers = []
  for (let i = 0; i < devices; i++) answers.push((await (await visitor(t, 'd' + i)).line.link(text)).act)
  assert.deepEqual([answers.filter(x => x === 'linked').length, answers.at(-1)], [devices - 1, 'unlinked'])
})

const master = 'ねこ・だるま・びーだま・とうだい・かもめ・りんご・よぞら・こけし'
test('the keeper: only the right key makes a purse endless, and a page cannot say so itself', async () => {
  const t = town(undefined, await sealOf(master)), a = await visitor(t)
  assert.equal(a.w.endless, false)
  // Neither an old page nor a changed copy.
  for (const old of [{ keeper: true, poi: 5 }, { keeper: await sealOf(master) }]) assert.equal(opened({ old }, 's').money.endless, false)
  a.w.money.data.keeper = true
  assert.equal(a.w.exchange(5000), 50000, 'the page may dream')
  await wait()
  assert.deepEqual([a.kept().data.poi, a.kept().medals, a.w.endless, a.w.medals], [50, 0, false, 0])
  assert.equal((await a.line.link('ねこ・だるま・びーだま・とうだい・かもめ・りんご・よぞら・こま')).act, 'unlinked')
  const bare = town(undefined, await sealOf('')), nobody = await visitor(bare)
  for (const nothing of ['', ' ', '・・', 'abc']) assert.equal((await nobody.line.link(nothing)).act, 'unlinked', 'nothing said opens nothing')
  assert.equal((await a.line.link(master.replaceAll('・', ' '))).act, 'keeper')
  assert.deepEqual([a.w.endless, a.w.poi, poiText(a.w.poi), a.kept().data.poi], [true, endless, '∞', 50])
  assert(![...t.rows.values(), JSON.stringify(a.ws.inbox)].join().includes('びーだま'), 'the key is kept nowhere')
  assert(!JSON.stringify(a.ws.inbox).includes(await sealOf(master)), 'nor is its fingerprint sent')
  // A town without a key has no keeper.
  const none = town(), b = await visitor(none)
  assert.equal((await b.line.link(master)).act, 'unlinked')
})
test('the keeper: spending takes nothing, and a new key ends it', async () => {
  const seal = await sealOf(master), t = town(undefined, seal), a = await visitor(t)
  await a.line.link(master)
  assert.equal(a.w.exchange(5000), 50000)
  assert(a.w.lend(400) > 0)
  assert(await a.w.ask({ k: 'put', poi: 3000 }))
  assert(await a.w.ask({ k: 'draw', poi: 1000 }))
  assert.deepEqual([a.w.poi, a.w.medals, a.w.balls, a.w.safe.poi, a.kept().data.poi], [endless, 50000, 10000, 2000, 1050])
  a.cut(); t.restart()
  const same = await visitor(t, 'a', { storage: a.storage })
  assert.equal(same.w.endless, true)
  same.cut(); t.restart(await sealOf('べつの・かぎ'))
  const later = await visitor(t, 'a', { storage: a.storage })
  assert.deepEqual([later.w.endless, later.w.poi, later.w.gave], [false, 1050, []])
})
test('the keeper: gifts of any size up to one limit, only when taken, written down for the keeper', async () => {
  const t = town(undefined, await sealOf(master)), a = await visitor(t, 'a'), b = await visitor(t, 'b', { x: 1.5 }), c = await visitor(t, 'c', { x: 1 })
  await a.line.link(master)
  const offer = (from, to, poi) => { from.ws.state.nextHand = 0; from.line.say({ act: 'offer', id: to.ws.state.id, poi }); return last(to) }
  for (const poi of [0, -5, 2.5, '10', giftMost + 1]) { offer(a, b, poi); assert.equal(last(a).act, 'no', String(poi)) }
  for (let i = 0; i < 2; i++) {
    // Only in the suit is it known to be from the keeper; it is written down either way.
    a.ws.state.pose.robe = i === 0 || undefined
    const o = offer(a, b, giftMost), told = i === 0 || undefined
    assert.deepEqual([o.gift, b.w.poi], [told, firstPoi + i * giftMost])
    b.line.say({ act: 'take', id: o.id, key: o.key, poi: giftMost })
    assert.equal(last(b).gift, told)
    assert.equal(last(a).gift, true)
  }
  assert.deepEqual([b.w.poi, b.kept().poi, b.kept().data.gifted, a.w.poi, a.kept().data.poi], [200050, 200050, 200000, endless, 50])
  assert.deepEqual(a.w.gave.map(g => [g.to, g.poi]), Array(2).fill([b.ws.state.name, giftMost]))
  assert.deepEqual([b.w.gave, b.w.endless], [[], false])
  // Whoever was given it stays within the limits of everybody.
  offer(b, c, handMost + 1)
  assert.equal(last(b).act, 'no')
  const o = offer(b, c, handMost)
  assert.equal(o.gift, undefined)
  c.line.say({ act: 'take', id: o.id, key: o.key, poi: handMost })
  assert.deepEqual([c.w.poi, c.kept().data.gifted], [firstPoi + handMost, 0])
  for (let i = 0; i < giftLines + 3; i++) { const o = offer(a, c, 1 + i); c.line.say({ act: 'take', id: o.id, key: o.key, poi: 1 + i }) }
  assert.deepEqual([a.w.gave.length, a.w.gave.at(-1).poi], [giftLines, giftLines + 3])
})

// Two cushions by the fire of the hearth.
async function round(t, ...names) {
  const list = []
  for (const n of names) {
    const v = await visitor(t, n)
    Object.assign(v.ws.state, { room: 'door60', pose: { room: 'door60', x: .4 * list.length, z: -87.8 } })
    v.purse = t.bank.purse(v.ws.state.purse).money
    v.say = (op, now) => { v.ws.inbox.length = 0; v.ws.say({ type: 'bank', n: v.purse.data.n + 1, op }, now); return v.ws.inbox.find(m => m.act === 'ok')?.got }
    list.push(v)
  }
  return list
}
// Grills it until both sides are brown and takes it from the fire.
function meal(v, now, op) {
  const { roast } = v.say({ k: 'skewer', no: v.purse.creel[0].no, s: 1 }, now), one = sideTime(roast) * 1000
  v.say({ k: 'turn' }, now + one)
  return { got: v.say({ k: 'pull', ...op }, now + 1.97 * one), at: now + 1.97 * one }
}
test('the hearth: the others see the skewer, and no two stand in one place', async () => {
  const t = town(), [a, b] = await round(t, 'a', 'b'), now = Date.now()
  a.purse.land('aji', 18); b.purse.land('kasago', 20)
  assert(a.say({ k: 'skewer', no: a.purse.creel[0].no, s: 4 }, now).roast)
  assert.equal(b.ws.inbox.find(m => m.type === 'pose')?.roast?.s, 4)
  assert.equal(b.say({ k: 'skewer', no: b.purse.creel[0].no, s: 4 }, now), null)
  assert(b.say({ k: 'skewer', no: b.purse.creel[0].no, s: 5 }, now).roast)
  // Whoever walks out takes nothing along but the fish itself; nor does anybody see a forgotten one.
  assert(t.bank.roasting(a.ws.state, a.ws.state.pose, now))
  assert.equal(t.bank.roasting(a.ws.state, { room: 'street', x: 0, z: 0 }, now), undefined)
  assert.equal(t.bank.roasting(a.ws.state, a.ws.state.pose, now + forgotten + 1), undefined)
  assert(a.say({ k: 'unskewer' }, now + 1000))
  assert.equal(a.ws.state.pose.roast, undefined)
  assert.equal(a.purse.creel.length, 1)
})
test('the hearth: a helping for everybody by the fire, once each and only as many as there are', async () => {
  const t = town(), [a, b, c, d, e] = await round(t, 'a', 'b', 'c', 'd', 'e'), now = Date.now()
  e.ws.state.pose.z = -80
  a.purse.land('aji', 18)
  for (const v of [b, e]) v.ws.inbox.length = 0
  const { got, at } = meal(a, now, { share: true }), id = a.ws.state.id
  assert.equal(got.grade, 2)
  const plate = b.ws.inbox.find(m => m.act === 'plate')
  assert.deepEqual([plate.id, plate.fish, plate.grade, plate.left], [id, 'aji', 2, 2])
  assert.equal(e.ws.inbox.find(m => m.act === 'plate'), undefined, 'too far from the fire')
  assert.equal(e.say({ k: 'taste', from: id }, at), null)
  assert.equal(a.say({ k: 'taste', from: id }, at), null, 'not the own one')
  assert.equal(b.say({ k: 'taste', from: 'v99' }, at), null)
  assert.equal(b.say({ k: 'taste', from: id }, at).id, 'aji')
  assert(b.purse.fed > at)
  assert.deepEqual([a.ws.inbox.at(-1).act, a.ws.inbox.at(-1).left], ['tasted', 1])
  assert.equal(b.say({ k: 'taste', from: id }, at), null, 'one each')
  assert(c.say({ k: 'taste', from: id }, at))
  assert.equal(d.say({ k: 'taste', from: id }, at), null, 'nothing left')
  assert.deepEqual([b, c].map(v => v.purse.poi), [firstPoi, firstPoi], 'a meal is no money')
})
test('the hearth: burnt, unshared or old helpings are none', async () => {
  const t = town(), [a, b] = await round(t, 'a', 'b'), now = Date.now(), from = a.ws.state.id
  a.purse.land('aji', 18)
  let { at } = meal(a, now)
  assert.equal(b.say({ k: 'taste', from }, at), null)
  a.purse.land('aji', 18)
  a.say({ k: 'skewer', no: a.purse.creel[0].no, s: 1 }, at)
  assert.equal(a.say({ k: 'pull', share: true }, at + 60000).grade, 0)
  assert.equal(b.say({ k: 'taste', from }, at + 60000), null)
  a.purse.land('aji', 18);
  ({ at } = meal(a, at + 70000, { share: true }))
  assert.equal(b.say({ k: 'taste', from }, at + 41000), null)
})
