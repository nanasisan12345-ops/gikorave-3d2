import test from 'node:test'
import assert from 'node:assert/strict'
import * as d from '../src/daihinmin.js'
import * as u from '../src/uno.js'
import { CardTable, cardGames, gatherTime, regularsEach } from '../src/card-table.js'
import { Cards, cardRoom } from '../worker/cards.js'
import { account } from '../src/account.js'
import { act } from '../src/ledger.js'
import { amount, pay, works } from '../src/earnings.js'

const seeded = seed => () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296
const usual = d.sets[1].rules, every = d.readRules(Object.fromEntries(d.options.map(o => [o.id, true])))
// ♠3 is 0: rank by its name, suit by its mark.
const card = text => text === 'J*' ? 52 : text === 'J+' ? 53 : d.ranks.indexOf(text.slice(1)) * 4 + d.suits.indexOf(text[0])
const cards = text => text.split(' ').map(card)
const table = (hands, rules = usual, more = {}) => ({ n: hands.length, rules, hands: hands.map(cards), turn: 0, last: -1, field: null, passed: hands.map(() => false), rev: false, back: false, bind: null, done: [], fouls: [], fallen: -1, prev: null, trade: null, over: false, ply: 0, ...more })

test('the usual rules are the ones that were asked for', () => {
  assert.deepEqual(d.options.filter(o => d.sets[0].rules[o.id]).map(o => o.id), ['revolution', 'eight'])
  assert.deepEqual(d.options.filter(o => usual[o.id]).map(o => o.id), ['revolution', 'eight', 'stairs', 'joker', 'spade3'])
  assert.equal(d.setOf(usual), 1)
  assert.equal(d.setOf(every), -1)
})
test('everybody gets nearly as many cards, from two packs when there are many', () => {
  for (let n = 4; n < 9; n++) {
    const g = d.deal(n, usual, seeded(n)), all = g.hands.flat(), sizes = g.hands.map(h => h.length)
    assert.equal(all.length, n > 6 ? 108 : 54)
    assert.equal(new Set(all).size, all.length)
    assert.ok(Math.max(...sizes) - Math.min(...sizes) < 2 && Math.min(...sizes) > 8)
    assert.ok(g.hands[g.turn].includes(2), 'the three of diamonds begins')
  }
  assert.equal(d.deal(4, d.sets[0].rules, seeded(1)).hands.flat().length, 52)
})
test('stronger cards of the same kind only', () => {
  let g = table(['♠5 ♥5 ♠9', '♠4 ♥4 ♣6 ♦6', '♠K ♠A ♠2', '♣3 ♣4 ♣5'])
  assert.equal(d.play(g, 1, cards('♠4')), null, 'not the turn')
  assert.equal(d.play(g, 0, cards('♠5 ♠9')), null)
  g = d.play(g, 0, cards('♠5 ♥5'))
  assert.equal(g.turn, 1)
  assert.equal(d.play(g, 1, cards('♠4 ♥4')), null)
  assert.equal(d.play(g, 1, cards('♣6')), null)
  g = d.play(g, 1, cards('♣6 ♦6'))
  g = d.pass(g, 2)
  g = d.pass(g, 3)
  g = d.pass(g, 0)
  assert.equal(g.field, null)
  assert.equal(g.turn, 1, 'whoever was last begins again')
})
test('an eight clears the table, a run needs one suit', () => {
  let g = table(['♠8 ♠9', '♠4 ♠5 ♠6 J*', '♥K ♥2', '♣3 ♣7'])
  g = d.play(g, 0, cards('♠8'))
  assert.equal(g.turn, 0)
  assert.equal(g.field, null)
  assert.ok(g.tags.includes('8切り'))
  g = { ...g, turn: 1 }
  assert.equal(d.play({ ...g, rules: d.sets[0].rules }, 1, cards('♠4 ♠5 ♠6')), null)
  const run = d.play(g, 1, cards('♠6 ♠4 J*'))
  assert.equal(run.field.kind, 'run')
  assert.deepEqual(run.field.cards, cards('♠4 J* ♠6'))
})
test('four of a kind turn the order round, and back again', () => {
  let g = table(['♠5 ♥5 ♦5 ♣5 ♠4', '♠3 ♠2 ♠K', '♥6 ♥7', '♣3 ♣7'])
  g = d.play(g, 0, cards('♠5 ♥5 ♦5 ♣5'))
  assert.equal(g.rev, true)
  g = d.pass(d.pass(d.pass(g, 1), 2), 3)
  g = d.play(g, 0, cards('♠4'))
  assert.equal(g.done[0], 0)
  assert.equal(d.play(g, 1, cards('♠2')), null)
  assert.ok(d.play(g, 1, cards('♠3')))
})
test('a joker beats everything, the three of spades beats the joker', () => {
  let g = table(['J* ♥4', '♠3 ♥3 ♥2', '♥6 ♥7', '♣3 ♣7'])
  g = d.play(g, 0, cards('J*'))
  assert.equal(d.play(g, 1, cards('♥2')), null)
  assert.equal(d.play(g, 1, cards('♥3')), null)
  const won = d.play(g, 1, cards('♠3'))
  assert.equal(won.turn, 1)
  assert.equal(won.field, null)
  assert.equal(d.play({ ...g, rules: { ...usual, spade3: false } }, 1, cards('♠3')), null)
})
test('suits are bound, a jack turns the order until the table is cleared', () => {
  let g = table(['♠5 ♥4 ♥3', '♠7 ♥9 ♦3', '♠9 ♥K ♦4', '♣10 ♠J ♣4'], every)
  g = d.play(g, 0, cards('♠5'))
  g = d.play(g, 1, cards('♠7'))
  assert.deepEqual(g.bind, [0])
  assert.equal(d.play(g, 2, cards('♥K')), null)
  g = d.play(g, 2, cards('♠9'))
  g = d.play(g, 3, cards('♠J'))
  assert.ok(g.back && d.turned(g))
  g = d.pass(d.pass(d.pass(g, 0), 1), 2)
  assert.ok(!g.back && !g.bind && g.turn === 3)
})
test('finishing with a special card is a foul, the richest falls', () => {
  let g = table(['♠2', '♠4 ♥4', '♥6 ♥7', '♣3 ♣7'], every)
  g = d.play(g, 0, cards('♠2'))
  assert.deepEqual(g.fouls, [0])
  g = table(['♠9 ♠K', '♠4', '♥6 ♥7', '♣3 ♣7'], every, { turn: 1, prev: [0, 1, 2, 3] })
  g = d.play(g, 1, cards('♠4'))
  assert.equal(g.fallen, 0)
  g = d.play(g, 2, cards('♥6'))
  g = d.play(g, 3, cards('♣7'))
  g = d.pass(g, 2)
  g = d.play(g, 3, cards('♣3'))
  assert.ok(g.over)
  assert.deepEqual(g.order, [1, 3, 2, 0])
})
test('from the second game on the poor give their best and get back what is chosen', () => {
  let g = d.deal(4, every, seeded(3), [2, 0, 3, 1])
  assert.equal(g.turn, 1)
  assert.deepEqual(g.trade.map(t => [t.from, t.to, t.many]), [[1, 2, 2], [3, 0, 1]])
  assert.equal(d.play(g, 1, [g.hands[1][0]]), null)
  for (const s of [2, 0]) g = d.giveBack(g, s, d.spare(g, s))
  assert.equal(g.trade, null)
  assert.equal(g.hands.flat().length, 54)
  assert.equal(new Set(g.hands.flat()).size, 54)
})
test('residents play whole games of 大貧民 with every number of seats and rules', () => {
  for (let i = 0; i < 160; i++) {
    const random = seeded(i + 1), n = 4 + i % 5, rules = i % 4 === 0 ? d.sets[0].rules : i % 4 === 1 ? usual : i % 4 === 2 ? every : d.readRules(Object.fromEntries(d.options.map(o => [o.id, random() < .5])))
    let g = d.deal(n, rules, random, i % 3 ? null : Array.from({ length: n }, (_, k) => k)), steps = 0
    const all = g.hands.flat().length
    while (g.trade) { const { to } = g.trade.find(t => !t.back); g = d.giveBack(g, to, d.spare(g, to)) }
    while (!g.over) {
      assert.ok(++steps < 1500, 'it ends')
      assert.ok(d.inPlay(g, g.turn), 'somebody with cards has the turn')
      const chosen = d.think(g, g.turn, random) ?? d.forced(g, g.turn), next = chosen ? d.play(g, g.turn, chosen) : d.pass(g, g.turn)
      assert.ok(next, 'the move is allowed')
      g = next
    }
    assert.deepEqual([...g.order].sort(), Array.from({ length: n }, (_, k) => k))
    assert.ok(g.hands.flat().length < all)
  }
})
// A table on its own with a clock that is turned by hand.
function hall(t, seed = 1, people = 1) {
  const told = [], seen = [], prizes = [], h = { now: 1000, told, seen, prizes, here: new Set() }
  h.table = new CardTable(t, { now: () => h.now, random: seeded(seed), name: id => id.toUpperCase(), tell: (id, e) => told.push({ id, ...e }),
    room: of => { for (const id of h.here) { const e = JSON.parse(JSON.stringify(of(id))); seen.push({ to: id, ...e }) } }, prize: (id, work, place, n) => { prizes.push({ id, work, place, n }); return { poi: 4, left: 2 } }, keep() {} })
  for (let i = 0; i < people; i++) { h.here.add('p' + i); h.table.act('p' + i, { act: 'sit' }) }
  h.latest = id => seen.filter(e => e.to === id && e.phase).at(-1)
  // What a person does who always plays something that is allowed.
  h.play = id => {
    const { s } = h.table, seat = h.table.seatOf(id), g = s.game
    if (s.phase === 'trade') { const o = g.trade.find(x => x.to === seat && !x.back); if (o) h.table.act(id, { act: 'give', cards: d.spare(g, seat) }); return }
    if (s.phase !== 'play') return
    if (g.call) return g.call.s === seat && h.table.act(id, { act: 'uno' })
    if (g.turn !== seat) return
    if (t) { const m = u.think(g, seat, seeded(h.now)); return h.table.act(id, m ? { act: 'play', ply: g.ply, cards: [m.card], color: m.color } : { act: g.drew === null ? 'draw' : 'keep', ply: g.ply }) }
    const c = d.think(g, seat, seeded(h.now)) ?? d.forced(g, seat)
    h.table.act(id, c ? { act: 'play', ply: g.ply, cards: c } : { act: 'pass', ply: g.ply })
  }
  h.run = (until, busy = [...h.here], most = 9000) => { while (!until() && most-- > 0) { h.now += 250; busy.forEach(h.play); h.table.tick(h.now) } assert.ok(most > 0, 'it goes on') }
  return h
}
for (const t of [0, 1]) test(cardGames[t].name + ': any number of people, residents on the other chairs', () => {
  for (const [n, size] of [[1, 4], [2, 4], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [2, 8]]) {
    const h = hall(t, n * 7 + size, n), { table } = h
    assert.equal(table.s.phase, 'wait')
    if (table.s.size !== size) table.act('p0', { act: 'setup', size })
    if (n > 1) table.act('p1', { act: 'setup', size: 4 })
    assert.equal(table.s.size, size, 'only the first one decides')
    table.act('p0', { act: 'start' })
    assert.equal(table.people.length, n)
    assert.equal(table.s.seats.filter(p => p.npc !== undefined).length, size - n)
    assert.equal(new Set(table.s.seats.map(p => p.npc ?? p.id)).size, size, 'nobody sits twice')
    h.run(() => table.s.phase === 'over')
    assert.equal(h.prizes.length, n)
    assert.ok(h.prizes.every(p => p.n === size && p.work === cardGames[t].id))
    // Again, with the same people.
    for (let i = 0; i < n; i++) table.act('p' + i, { act: 'again' })
    assert.ok(table.playing)
    assert.equal(table.people.length, n)
  }
})
for (const t of [0, 1]) test(cardGames[t].name + ': nobody is ever sent the cards of somebody else', () => {
  const h = hall(t, 5 + t, 3), { table } = h
  h.here.add('guest')
  table.act('p0', { act: 'setup', size: 5, rules: 1023 })
  table.act('p0', { act: 'start' })
  let checked = 0
  const check = () => {
    for (const e of h.seen.splice(0)) {
      if (!e.game) continue
      const seat = table.s.seats.findIndex(p => p?.id === e.to), text = JSON.stringify({ ...e, own: undefined })
      assert.ok(!/"hands"|"draw":|"pile"/.test(text))
      assert.equal(!!e.own, seat >= 0)
      if (e.rev !== table.s.rev || !e.own) continue
      assert.deepEqual(e.own.hand, table.s.game.hands[seat])
      checked++
    }
    for (const e of h.told.splice(0)) assert.ok(!e.hand && !e.own)
  }
  for (let round = 0; round < 2; round++) {
    h.run(() => { check(); return table.s.phase === 'over' })
    for (const id of ['p0', 'p1', 'p2']) table.act(id, { act: 'again' })
  }
  assert.ok(checked > 60)
})
for (const t of [0, 1]) test(cardGames[t].name + ': a resident takes over from whoever goes or falls asleep', () => {
  const h = hall(t, 11, 2), { table } = h
  table.act('p0', { act: 'start' })
  const seat = table.seatOf('p1'), hand = table.s.game.hands[seat]
  table.act('p1', { act: 'leave' })
  assert.deepEqual(table.s.game.hands[seat], hand)
  assert.equal(table.s.seats[seat].after, 'P1')
  assert.ok(table.s.seats[seat].npc >= t * regularsEach)
  // Somebody new waits for the next game.
  h.here.add('late')
  table.act('late', { act: 'sit' })
  assert.equal(table.seatOf('late'), -1)
  assert.equal(h.latest('late').own, undefined)
  h.run(() => table.s.phase === 'over', ['p0'])
  assert.deepEqual(h.prizes.map(p => p.id), ['p0'])
  table.act('p0', { act: 'again' })
  assert.ok(table.seatOf('late') >= 0)
  // p0 does nothing any more.
  h.run(() => table.seatOf('p0') < 0 || table.s.phase === 'over', ['late'])
  if (table.s.phase !== 'over') assert.ok(h.told.some(e => e.id === 'p0' && e.out))
  h.run(() => table.s.phase === 'idle', [])
  assert.deepEqual(table.s.seats, [null, null, null, null])
  assert.equal(table.s.due, 0, 'no clock runs at an empty table')
})
test('the ninth waits, a table grows by itself and starts when people have gathered', () => {
  const h = hall(1, 3, 9), { table } = h
  assert.equal(table.s.size, 8)
  assert.deepEqual(table.s.queue.map(q => q.id), ['p8'])
  h.run(() => table.playing, [])
  assert.ok(h.now < 1000 + gatherTime + 3000)
  const alone = hall(0, 3, 1)
  alone.now += 9e6
  alone.table.tick(alone.now)
  assert.equal(alone.table.s.phase, 'wait')
})
test('moves that are not allowed change nothing', () => {
  for (const t of [0, 1]) {
    const h = hall(t, 21, 2), { table } = h
    table.act('p0', { act: 'start' })
    const other = table.s.seats.findIndex((p, i) => i !== table.s.game.turn && p.id), id = table.s.seats[other].id, before = JSON.stringify(table.s.game)
    for (const msg of [{ act: 'play', ply: table.s.game.ply, cards: table.s.game.hands[other].slice(0, 1), color: 1 }, { act: 'play', cards: 'x' }, { act: 'pass', ply: 0 }, { act: 'draw', ply: 0 }, { act: 'uno' }, { act: 'give', cards: [1] }, { act: 'keep', ply: 0 }, { act: '__proto__' }]) table.act(id, msg)
    table.act('stranger', { act: 'play', ply: table.s.game.ply, cards: [1] })
    assert.equal(JSON.stringify(table.s.game), before)
  }
})
// The server around it, without its network.
test('the town keeps the tables with a player, and only pays what it has seen', () => {
  const sockets = [], timers = []
  const now = 5000, members = () => sockets.filter(s => s.open), room = { members, bank: { reward: () => ({ poi: 1 }) } }
  const make = () => new Cards(room, { random: seeded(4), now: () => now, later: f => { timers[0] = f; return 1 }, stop: () => { timers.length = 0 } })
  let cards = make()
  const join = (id, at = cardRoom) => { const ws = { open: true, inbox: [], state: { id, name: id, room: at }, deserializeAttachment() { return structuredClone(this.state) }, serializeAttachment(v) { this.state = structuredClone(v) }, send(v) { this.inbox.push(JSON.parse(v)) } }; sockets.push(ws); return ws }
  const a = join('a'), b = join('b'), c = join('c', 'street'), say = (ws, m) => cards.handle(ws, ws.deserializeAttachment(), m)
  cards.moved(b)
  assert.equal(b.inbox.length, 3)
  say(c, { t: 0, act: 'sit' })
  assert.ok(c.inbox[0].out)
  say(a, { t: 1, act: 'sit' })
  say(a, { t: 0, act: 'sit' })
  assert.equal(cards.tables[1].s.phase, 'idle', 'one chair for everybody')
  say(a, { t: 0, act: 'start' })
  assert.equal(c.inbox.length, 1, 'nothing outside the room')
  assert.ok(a.state.cards[0] && JSON.stringify(a.state.cards).length < 6000)
  // The server was asleep, or began anew.
  const hands = JSON.stringify(cards.tables[0].s.game.hands)
  cards = make()
  cards.load()
  assert.equal(JSON.stringify(cards.tables[0].s.game.hands), hands)
  cards.arm()
  assert.ok(timers.length)
  a.state.room = 'street'
  cards.moved(a)
  assert.equal(cards.tables[0].s.phase, 'idle')
  assert.ok(!a.state.cards?.[0])
  assert.equal(timers.length, 0)
  const r = act(account({}), { k: 'work', w: 'uno', r: { place: 0, n: 8 } }, { now, strict: true })
  assert.equal(r.poi, 0, 'a page cannot say that it has won')
})
test('winning pays a little, three times a day for each game', () => {
  const m = account({}), day = Date.UTC(2026, 11, 26, 3), before = m.data.poi
  assert.deepEqual([0, 1, 2, 3].map(place => amount.uno({ place, n: 4 })), [8, 4, 0, 0])
  assert.equal(amount.daihinmin({ place: 0, n: 8 }), works.daihinmin.most)
  for (let i = 0; i < 5; i++) pay(m, 'uno', { place: 0, n: 4 }, day)
  assert.equal(m.data.poi - before, 24)
})
const uno = (hands, more) => ({ n: hands.length, hands, draw: [30, 31, 32, 33, 34, 35, 36, 37], pile: [5], color: 0, dir: 1, turn: 0, drew: null, call: null, over: false, ply: 0, tags: [], ...more })
test('UNO: colour or sign, more packs for more people', () => {
  assert.equal(u.deal(4, seeded(1)).draw.length, 108 - 28 - 1)
  assert.equal(u.deal(8, seeded(1)).draw.length, 216 - 56 - 1)
  const all = Array.from({ length: 108 }, (_, i) => i), of = v => all.filter(c => u.valueOf(c) === v).length
  assert.deepEqual([of(0), of(7), of(u.skip), of(u.reverse), of(u.draw2), of(u.wild), of(u.wild4)], [4, 8, 8, 8, 8, 4, 4])
  // Red 5 lies on the table: red 7, green 5 and a wild card fit, blue 1 does not.
  const g = uno([[7, 55, 76, 100], [1, 2], [3, 4], [6, 8]])
  assert.deepEqual(u.playable(g, 0), [7, 55, 100])
  assert.equal(u.play(g, 0, 76, 0, seeded(1)), null)
  assert.equal(u.play(g, 0, 100, undefined, seeded(1)), null)
  assert.equal(u.play(g, 0, 100, 3, seeded(1)).color, 3)
})
test('UNO: skip, reverse and the drawing cards', () => {
  const start = card => uno([[card, 7, 8, 9], [1, 2], [3, 4], [6, 60]])
  assert.equal(u.play(start(19), 0, 19, 0, seeded(1)).turn, 2)
  const back = u.play(start(21), 0, 21, 0, seeded(1))
  assert.equal(back.turn, 3)
  assert.equal(back.dir, -1)
  const two = u.play(start(23), 0, 23, 0, seeded(1))
  assert.equal(two.hands[1].length, 4)
  assert.equal(two.turn, 2)
  assert.equal(u.play(start(104), 0, 104, 1, seeded(1)), null, 'there is red in the hand')
  const four = u.play(uno([[104, 60, 61], [1, 2], [3, 4], [6, 60]]), 0, 104, 1, seeded(1))
  assert.equal(four.hands[1].length, 6)
  assert.equal(four.color, 1)
})
test('UNO: one card left has to be said, or it costs two', () => {
  const g = u.play(uno([[7, 80], [1, 2], [3, 4], [6, 60]]), 0, 7, 0, seeded(1))
  assert.deepEqual(g.call, { s: 0 })
  assert.deepEqual(u.playable(g, 1), [], 'the others wait')
  assert.equal(u.call(g, 1), null)
  assert.equal(u.call(g, 0).hands[0].length, 1)
  assert.equal(u.call(g, 0, seeded(1)).hands[0].length, 3)
})
test('UNO: a drawn card may be played at once', () => {
  const g = u.draw(uno([[80, 81], [1, 2], [3, 4], [6, 60]], { draw: [33, 9] }), 0, seeded(1))
  assert.equal(g.drew, 9)
  assert.deepEqual(u.playable(g, 0), [9])
  assert.equal(u.keep(g, 0).turn, 1)
  assert.equal(u.draw(uno([[80, 81], [1, 2], [3, 4], [6, 60]], { draw: [33, 88] }), 0, seeded(1)).turn, 1)
})
test('residents play whole games of UNO, no card is ever lost', () => {
  for (let i = 0; i < 160; i++) {
    const random = seeded(i + 77), n = 4 + i % 5
    let g = u.deal(n, random), steps = 0
    while (!g.over) {
      assert.ok(++steps < 6000, 'it ends')
      if (g.call) { g = u.call(g, g.call.s, random() < .2 ? random : undefined); continue }
      const m = u.think(g, g.turn, random), next = m ? u.play(g, g.turn, m.card, m.color, random) : g.drew === null ? u.draw(g, g.turn, random) : u.keep(g, g.turn)
      assert.ok(next, 'the move is allowed')
      g = next
      const all = [...g.hands.flat(), ...g.draw, ...g.pile]
      assert.equal(all.length, 108 * u.packs(n))
      assert.equal(new Set(all).size, all.length)
    }
    assert.equal(g.hands[g.order[0]].length, 0)
  }
})
