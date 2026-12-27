import test from 'node:test'
import assert from 'node:assert/strict'
import * as n from '../src/nekojara.js'
import { NekoTable, makeTable } from '../src/neko-table.js'
import { cardGames, regularsEach } from '../src/card-table.js'
import { regulars } from '../src/card-cast.js'
import { Cards, cardRoom } from '../worker/cards.js'
import { amount, medalWorks, medals, pay, payMedals, works } from '../src/earnings.js'
import { account } from '../src/account.js'
import { act } from '../src/ledger.js'

const seeded = seed => () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296
// Pictures by number: '0 0 0 1 1' gives three tiles of the first and two of the second.
const tiles = text => { const used = {}; return text.split(' ').map(k => +k * n.copies + (used[k] = (used[k] ?? -1) + 1)) }
const game = (hands, more = {}) => ({ ply: 0, first: 0, turn: 0, hands: hands.map(tiles), melds: [[], [], [], []], rivers: [[], [], [], []], reach: [false, false, false, false], wall: [71, 70, 69, 68, 65, 64], drew: null, call: null, over: null, tags: [], ...more })
const dull = '1 2 3 4 5 6 7 8'

test('three sets of three equal pictures win, and nothing else', () => {
  assert.ok(n.complete(tiles('0 0 0 1 1 1 2 2 2')))
  assert.ok(n.complete(tiles('0 0 0 0 0 0 2 2 2')), 'one picture may make two sets')
  assert.ok(!n.complete(tiles('0 0 0 1 1 1 2 2 3')))
  assert.ok(!n.complete(tiles('0 0 0 0 1 1 1 2 2')))
  assert.deepEqual(n.waits(tiles('0 0 0 1 1 1 2 2')), [2])
  assert.deepEqual(n.waits(tiles('0 0 0 0 0 1 1 1')), [0])
  assert.deepEqual(n.waits(tiles('0 0 0 1 1 2 2 3')), [])
  assert.deepEqual(n.waits(tiles('0 0 0 1 1'), 1), [1])
  assert.equal(n.missing(tiles(dull)), 6)
})
test('にじねこ stands for any picture, is never put down, and helps no ポン', () => {
  const j = n.wild * n.copies
  assert.equal(n.total, n.motifs.length * n.copies + n.wilds)
  assert.equal(n.nameOf(j), 'にじねこ')
  assert.ok(n.complete([...tiles('0 0 0 1 1 1 2 2'), j]))
  assert.ok(n.complete([...tiles('0 0 0 1 1 2 2 2'), j]))
  assert.ok(!n.complete([...tiles('0 0 0 1 1 1 2 3'), j]))
  assert.deepEqual(n.waits([...tiles('0 0 0 1 1 2 2'), j]), [1, 2])
  assert.equal(n.waits([...tiles('0 0 0 1 1 1'), j, j + 1]).length, 12, 'with two of them anything will do')
  const g = game(['0 0 0 1 1 1 2 5', dull, dull, dull], { drew: j })
  g.hands[0].push(j)
  assert.equal(n.drop(g, 0, j), null)
  assert.ok(!n.reachable(g, 0).includes(j))
  assert.notEqual(n.forced(g, 0).c, j)
  assert.ok(n.drop(g, 0, 5 * n.copies, true))
  const pair = game(['9 1 2 3 4 5 6 7 8', '9 1 2 3 4 5 6', dull, dull], { drew: 1 })
  pair.hands[1].push(j)
  assert.equal(n.drop(pair, 0, 9 * n.copies).call, null, 'one and にじねこ are not two')
})
test('every hand of three sets has a name, and the best one counts', () => {
  assert.deepEqual(n.colors.flatMap(c => c.of).sort((a, b) => a - b), n.motifs.map((_, k) => k), 'every picture has one colour')
  const role = (text, melds) => n.roles[n.reading(tiles(text), melds).role].name
  for (const [text, name] of [['2 2 2 4 4 4 10 10 10', '一色'], ['8 8 8 8 8 8 6 6 6', '一色'], ['8 8 8 9 9 9 10 10 10', 'なかよし三人'], ['5 5 5 6 6 6 7 7 7', '夜のお花見'], ['0 0 0 3 3 3 4 4 4', 'まねき猫'],
    ['8 8 8 10 10 10 3 3 3', 'だいすき'], ['0 0 0 1 1 1 5 5 5', 'ごちそう'], ['9 9 9 11 11 11 1 1 1', 'お弁当'], ['2 2 2 4 4 4 1 1 1', 'いたずら'], ['0 0 0 3 3 3 1 1 1'.replaceAll('1', '6'), '二色'], ['0 0 0 6 6 6 9 9 9', '三色']]) assert.equal(role(text), name, text)
  let all = 0
  for (let a = 0; a < 12; a++) for (let b = a; b < 12; b++) for (let c = b; c < 12; c++) if (a !== c) { const r = n.reading(tiles([a, a, a, b, b, b, c, c, c].join(' '))); assert.ok(r.role >= 0 && r.sets.flat().length === 9); all++ }
  assert.equal(all, 352)
  assert.ok(n.roles.every((r, i) => r.coins % 3 === 0 && (!i || r.coins <= n.roles[i - 1].coins)), 'the strongest first, and three can share it')
  // にじねこ is read as whatever is worth most, and tiles laid open count.
  const j = n.wild * n.copies, two = n.reading([...tiles('8 8 8 10 10 10 9'), j, j + 1])
  assert.equal(n.roles[two.role].name, 'なかよし三人')
  assert.deepEqual(two.sets.map(s => s.length), [3, 3, 3])
  const open = n.reading(tiles('6 6 6 7 7 7'), [{ cards: tiles('5 5 5'), from: 1 }])
  assert.equal(n.roles[open.role].name, '夜のお花見')
  assert.deepEqual(open.sets[0], tiles('5 5 5'))
  const far = n.toward(tiles('8 8 8 10 10 1 2 3'))
  assert.equal(far[n.roles.findIndex(r => r.name === 'だいすき')], 3)
  assert.equal(Math.min(...far), n.missing(tiles('8 8 8 10 10 1 2 3')))
})
test('coins only change hands, and nobody pays more than they have', () => {
  assert.deepEqual(n.settleCoins({ k: 'ron', s: 2, from: 0, coins: 12 }, [30, 30, 30, 30]), { gain: [-12, 0, 12, 0], coins: [18, 30, 42, 30] })
  assert.deepEqual(n.settleCoins({ k: 'tsumo', s: 1, coins: 27 }, [30, 30, 5, 30]), { gain: [-9, 23, -5, -9], coins: [21, 53, 0, 21] })
  assert.deepEqual(n.settleCoins({ k: 'out' }, [30, 31, 29, 30]).coins, [30, 31, 29, 30])
  assert.deepEqual([0, 1, 2, 3].map(i => n.placeOf([28, 36, 28, 20], i)), [1, 0, 1, 3], 'as many coins, the same place')
})
test('a win from the wall, and the リーチ before it', () => {
  const g = game(['0 0 0 1 1 1 2 2 5', dull, dull, dull], { drew: 5 * n.copies })
  assert.equal(n.win(g, 0), null)
  assert.deepEqual(n.reachable(g, 0), [5 * n.copies])
  assert.equal(n.drop(g, 0, 0, true), null, 'only with one tile missing')
  assert.equal(n.drop(g, 1, 8), null, 'not out of turn')
  const after = n.drop(g, 0, 5 * n.copies, true)
  assert.deepEqual(after.reach, [true, false, false, false])
  assert.equal(after.rivers[0][0].reach, true)
  // From now on only the drawn tile can go.
  const again = { ...after, turn: 0, call: null, hands: after.hands.map((h, i) => i ? h : [...h, 33]), drew: 33 }
  assert.equal(n.drop(again, 0, 0), null)
  assert.ok(n.drop(again, 0, 33))
  const won = n.win({ ...again, hands: again.hands.map((h, i) => i ? h : [...h.slice(0, 8), 2 * n.copies + 2]), drew: 2 * n.copies + 2 }, 0)
  assert.deepEqual([won.over.k, won.over.s, won.over.reach], ['tsumo', 0, true])
  assert.deepEqual(n.shown(won).map(l => l.length), [3, 3, 3])
})
test('ポン takes two of the hand and the tile, and ロン goes before it', () => {
  const g = game(['9 1 2 3 4 5 6 7 8', '9 9 1 2 3 4 5 6', '0 0 0 1 1 1 9 9', dull], { drew: 1 }), asked = n.drop(g, 0, 9 * n.copies)
  assert.deepEqual(asked.call.can, { 1: ['pon'], 2: ['ron', 'pon'] })
  assert.equal(n.answer(asked, 3, 'pon'), null)
  assert.equal(n.answer(asked, 1, 'ron'), null)
  const first = n.answer(asked, 1, 'pon')
  assert.ok(first.call, 'the other one may still win')
  assert.equal(n.answer(first, 1, 'pass'), null, 'said once')
  const ron = n.answer(first, 2, 'ron')
  assert.deepEqual([ron.over.k, ron.over.s, ron.over.from], ['ron', 2, 0])
  assert.equal(ron.rivers[0].length, 0)
  const pon = n.answer(first, 2, 'pass')
  assert.equal(pon.turn, 1)
  assert.equal(pon.hands[1].length, 6)
  assert.equal(pon.melds[1][0].cards.length, 3)
  assert.equal(pon.drew, null)
  assert.equal(n.win(pon, 1), null)
  const next = n.drop(pon, 1, pon.hands[1][0])
  assert.ok(next.hands[1].length === 5)
  const nobody = n.answer(n.answer(asked, 1, 'pass'), 2, 'pass')
  assert.equal(nobody.turn, 1)
  assert.equal(nobody.hands[1].length, 9)
})
test('a リーチ shuts the hand for ポン; an empty wall ends the game without a winner', () => {
  const g = game(['9 1 2 3 4 5 6 7 8', '9 9 1 1 1 2 2 2', dull, dull], { drew: 1, reach: [false, true, false, false] })
  assert.deepEqual(n.drop(g, 0, 9 * n.copies).call.can, { 1: ['ron'] })
  const last = n.drop(game(['9 1 2 3 4 5 6 7 8', '0 0 0 1 1 1 2 2', dull, dull], { drew: 1, wall: [] }), 0, 9 * n.copies)
  assert.deepEqual(last.over, { k: 'out', waiting: [false, true, false, false] })
})
test('residents play whole games, no tile is lost, and all chairs can win', () => {
  const wins = [0, 0, 0, 0]
  let out = 0
  for (let i = 0; i < 240; i++) {
    const random = seeded(i + 5)
    let g = n.deal(random, i % 4), steps = 0
    while (!g.over) {
      assert.ok(++steps < 500, 'it ends')
      if (g.call) { const s = +Object.keys(g.call.can).find(o => !g.call.said[o]); g = n.answer(g, s, n.reply(g, s, random)) }
      else { const m = n.think(g, g.turn, random); g = m.act === 'win' ? n.win(g, g.turn) : n.drop(g, g.turn, m.c, m.reach) }
      assert.ok(g, 'the move is allowed')
      if (g.over?.role !== undefined) assert.ok(g.over.coins === n.roles[g.over.role].coins + (g.over.reach ? n.reachCoins : 0) && n.shown(g).every(l => l.length === 3 && new Set(l.filter(c => !n.isWild(c)).map(n.kindOf)).size < 2))
      const all = [...g.wall, ...g.hands.flat(), ...g.melds.flat().flatMap(m => m.cards), ...g.rivers.flat().map(r => r.c)]
      assert.equal(new Set(all).size, n.total)
      assert.equal(all.length, n.total)
      g.hands.forEach((h, s) => assert.equal(h.length + g.melds[s].length * 3, 8 + (g.over ? g.over.s === s : g.turn === s && !g.call)))
    }
    if (g.over.k === 'out') out++
    else wins[g.over.s]++
  }
  assert.ok(Math.min(...wins) > 30, wins.join())
  assert.ok(out < 30)
})

function hall(seed = 1, people = 1, rounds = 1) {
  const told = [], seen = [], prizes = [], h = { now: 1000, told, seen, prizes, here: new Set() }
  h.table = makeTable(2, { now: () => h.now, random: seeded(seed), name: id => id.toUpperCase(), tell: (id, e) => told.push({ id, ...e }),
    room: of => { for (const id of h.here) seen.push({ to: id, ...JSON.parse(JSON.stringify(of(id))) }) }, prize: (id, work, place, size, more) => { prizes.push({ id, work, place, n: size, ...more }); return { poi: 8, left: 2 } }, keep() {} })
  for (let i = 0; i < people; i++) { h.here.add('p' + i); h.table.act('p' + i, { act: 'sit' }) }
  h.table.act('p0', { act: 'setup', rounds })
  h.play = id => {
    const { s } = h.table, seat = h.table.seatOf(id), g = s.game, random = seeded(h.now)
    if (s.phase !== 'play' || seat < 0) return
    if (g.call) return g.call.can[seat] && !g.call.said[seat] && h.table.act(id, { act: n.reply(g, seat, random), ply: g.ply })
    if (g.turn !== seat) return
    const m = n.think(g, seat, random)
    h.table.act(id, m.act === 'win' ? { act: 'win', ply: g.ply } : { act: 'drop', ply: g.ply, c: m.c, reach: m.reach })
  }
  h.run = (until, busy = [...h.here], most = 6000) => { while (!until() && most-- > 0) { h.now += 250; busy.forEach(h.play); h.table.tick(h.now) } assert.ok(most > 0, 'it goes on') }
  return h
}
test('one to four people, residents on the other chairs, the fifth waits', () => {
  assert.ok(hall().table instanceof NekoTable)
  assert.equal(regulars.length, cardGames.length * regularsEach)
  for (let people = 1; people < 6; people++) for (let seed = 0; seed < 8; seed++) {
    const h = hall(people * 10 + seed, people), { table } = h, seated = Math.min(4, people)
    table.act('p0', { act: 'setup', size: 8 })
    assert.equal(table.s.size, 4)
    table.act('p0', { act: 'start' })
    assert.equal(table.people.length, seated)
    assert.equal(table.s.queue.length, people - seated)
    assert.ok(table.s.seats.every(p => p.id || p.npc >= 14 && p.npc < 21))
    h.run(() => table.s.phase === 'over')
    const { over } = table.s.game, winner = over.k === 'out' ? null : table.s.seats[over.s].id
    assert.deepEqual(h.prizes.filter(p => p.work === 'nekojara'), winner ? [{ id: winner, work: 'nekojara', place: 0, n: 4, reach: over.reach }] : [])
    const { coins } = table.s
    assert.equal(coins.reduce((a, b) => a + b), 4 * n.startCoins)
    assert.deepEqual(h.prizes.filter(p => p.work === 'nekomatch'), table.s.seats.flatMap((p, i) => p.id ? [{ id: p.id, work: 'nekomatch', place: n.placeOf(coins, i), n: 4, rounds: 1 }] : []))
    for (let i = 0; i < seated; i++) table.act('p' + i, { act: 'again' })
    assert.ok(table.playing)
    if (over.k !== 'out') assert.equal(table.s.game.first, over.s, 'the winner begins')
  }
})
test('a match goes over the rounds that were chosen, with the coins kept, and medals only at its end', () => {
  for (const rounds of [2, 4]) for (let seed = 0; seed < 14; seed++) {
    const h = hall(seed + rounds * 100, 2, rounds), { table } = h
    assert.equal(table.view('p0').rounds, rounds)
    table.act('p1', { act: 'setup', rounds: 1 })
    table.act('p0', { act: 'setup', rounds: 3 })
    assert.equal(table.rounds, rounds, 'only the first one chooses, and only what there is')
    table.act('p0', { act: 'start' })
    for (let r = 0; ; r++) {
      const before = [...table.s.coins]
      h.run(() => table.s.phase === 'over')
      const view = table.view('p1')
      assert.equal(view.round, r)
      assert.deepEqual(view.coins, before.map((c, i) => c + view.gain[i]))
      assert.equal(view.coins.reduce((a, b) => a + b), 4 * n.startCoins)
      assert.equal(view.final, r + 1 === rounds || view.coins.includes(0))
      if (view.final) break
      assert.equal(h.prizes.filter(p => p.work === 'nekomatch').length, 0)
      table.act('p0', { act: 'setup', rounds: 1 })
      assert.equal(table.s.phase, 'over', 'the rules stay as they are')
      const { over } = table.s.game
      // Whoever does not answer stays all the same; it goes on by itself.
      if (r % 2) { table.act('p0', { act: 'again' }); table.act('p1', { act: 'again' }) } else h.run(() => table.playing, [])
      assert.ok(table.playing && table.people.length === 2)
      if (over.k !== 'out') assert.equal(table.s.game.first, over.s)
    }
    assert.ok(h.prizes.filter(p => p.work === 'nekomatch').every(p => p.rounds === rounds), 'an early end takes no medals away')
    for (const id of ['p0', 'p1']) table.act(id, { act: 'again' })
    assert.deepEqual([table.s.round, table.s.coins.join()], [0, Array(4).fill(n.startCoins).join()], 'a new match')
  }
  // Without coins it is over at once, and for full medals.
  const h = hall(3, 2, 4), { table } = h
  table.act('p0', { act: 'start' })
  table.s.coins = [1, 1, 1, 117]
  h.run(() => table.s.phase === 'over')
  assert.notEqual(table.s.game.over.k, 'out')
  assert.ok(table.s.coins.includes(0) && table.s.final && table.s.round === 0)
  assert.deepEqual(h.prizes.filter(p => p.work === 'nekomatch').map(p => p.rounds), [4, 4])
})
test('who comes in the middle takes the chair and the coins of a resident at the next round, for the medals of what is left', () => {
  const h = hall(5, 1, 4), { table } = h
  table.act('p0', { act: 'start' })
  h.here.add('late')
  table.act('late', { act: 'sit' })
  assert.equal(table.seatOf('late'), -1)
  h.run(() => table.s.phase === 'over')
  const { coins } = table.s
  h.run(() => table.playing, [])
  const seat = table.seatOf('late')
  assert.ok(seat >= 0 && table.s.round === 1)
  assert.deepEqual(table.s.coins, coins)
  h.run(() => table.s.final)
  const got = Object.fromEntries(h.prizes.filter(p => p.work === 'nekomatch').map(p => [p.id, p.rounds]))
  assert.deepEqual(got, { p0: 4, late: 3 })
})
test('medals by the place, more for more rounds, three times a day, and never from a page', () => {
  assert.deepEqual([0, 1, 2, 3].map(place => medals.nekomatch({ place, n: 4, rounds: 2 })), [80, 40, 20, 10])
  assert.equal(medals.nekomatch({ place: 0, n: 4, rounds: 40 }), 0)
  const m = account({}), poi = m.data.poi, before = m.data.medals, day = Date.UTC(2026, 11, 27, 3)
  const got = Array.from({ length: 5 }, () => payMedals(m, 'nekomatch', { place: 0, n: 4, rounds: 4 }, day))
  assert.deepEqual(got.map(g => g.medals), [160, 160, 160, 0, 0])
  assert.ok(got[4].full)
  assert.equal(m.data.medals - before, 480)
  assert.equal(m.data.poi, poi, 'coins never become ポイ')
  assert.equal(payMedals(m, 'nekomatch', { place: 3, n: 4, rounds: 1 }, day + 86400000).medals, medalWorks.nekomatch.each[3])
  assert.deepEqual(act(account({}), { k: 'work', w: 'nekomatch', r: { place: 0, n: 4, rounds: 4 } }, { now: 5000, strict: true }), { poi: 0, left: 0, off: true })
})
test('nobody learns the tiles of the others, nor who could take a tile', () => {
  const h = hall(9, 3), { table } = h
  h.here.add('guest')
  table.act('p0', { act: 'start' })
  let checked = 0, asked = 0
  for (let round = 0; round < 6; round++) {
    h.run(() => {
      for (const e of h.seen.splice(0)) {
        if (!e.game) continue
        const seat = table.s.seats.findIndex(p => p?.id === e.to), open = JSON.stringify({ ...e, own: undefined })
        assert.ok(!/"hands"|"can"|"said"/.test(open))
        assert.equal(typeof e.game.wall, 'number')
        assert.equal(!!e.own, seat >= 0)
        if (e.rev !== table.s.rev || !e.own) continue
        assert.deepEqual(e.own.hand, table.s.game.hands[seat])
        assert.equal(e.own.drew, table.s.game.turn === seat ? table.s.game.drew : null)
        if (e.own.can) asked++
        checked++
      }
      return table.s.phase === 'over'
    })
    for (const id of ['p0', 'p1', 'p2']) table.act(id, { act: 'again' })
  }
  assert.ok(checked > 60 && asked > 2, checked + ' ' + asked)
})
test('a resident takes over; who sleeps still wins, and is not in the way', () => {
  const h = hall(11, 2), { table } = h
  table.act('p0', { act: 'start' })
  const seat = table.seatOf('p1'), hand = [...table.s.game.hands[seat]]
  table.act('p1', { act: 'leave' })
  assert.deepEqual(table.s.game.hands[seat], hand)
  assert.equal(table.s.seats[seat].after, 'P1')
  h.run(() => table.seatOf('p0') < 0 || table.s.phase === 'over', [])
  h.run(() => table.s.phase === 'idle', [])
  assert.equal(table.s.due, 0, 'no clock runs at an empty table')
  // Asked for a ロン and silent: it is taken all the same.
  const one = hall(3, 1), t = one.table
  t.act('p0', { act: 'start' })
  t.s.seats = t.s.seats.map((p, i) => i === 1 ? { id: 'p0', name: 'P0' } : { npc: 14 + i })
  t.go(n.drop(game(['9 1 2 3 4 5 6 7 8', '0 0 0 1 1 1 9 9', dull, dull], { drew: 1 }), 0, 9 * n.copies), { k: 'drop', s: 0, c: 54 })
  assert.deepEqual(one.seen.at(-1).own.can, ['ron', 'pon'])
  one.run(() => t.s.phase === 'over', [])
  assert.deepEqual(one.prizes, [{ id: 'p0', work: 'nekojara', place: 0, n: 4, reach: false }, { id: 'p0', work: 'nekomatch', place: 0, n: 4, rounds: 1 }])
})
test('moves that are not allowed change nothing', () => {
  const h = hall(21, 2), { table } = h
  table.act('p0', { act: 'start' })
  const g = table.s.game, before = JSON.stringify(g), other = table.s.seats.findIndex((p, i) => i !== g.turn && p.id), id = table.s.seats[other].id
  for (const m of [{ act: 'drop', ply: g.ply, c: g.hands[other][0] }, { act: 'drop', ply: g.ply, c: 'x' }, { act: 'win', ply: g.ply }, { act: 'ron', ply: g.ply }, { act: 'pon', ply: g.ply }, { act: 'pass', ply: g.ply }, { act: 'drop' }, { act: '__proto__', ply: g.ply }]) table.act(id, m)
  table.act('stranger', { act: 'drop', ply: g.ply, c: g.hands[g.turn][0] })
  assert.equal(JSON.stringify(table.s.game), before)
})
test('the town keeps this table too, one chair for everybody, and pays only what it has seen', () => {
  const sockets = [], room = { members: () => sockets, bank: { reward: () => ({ poi: 1 }) } }, make = () => new Cards(room, { random: seeded(4), now: () => 5000, later: () => 1, stop() {} })
  const ws = { inbox: [], state: { id: 'a', name: 'a', room: cardRoom }, deserializeAttachment() { return structuredClone(this.state) }, serializeAttachment(v) { this.state = structuredClone(v) }, send(v) { this.inbox.push(JSON.parse(v)) } }
  sockets.push(ws)
  let cards = make()
  const say = m => cards.handle(ws, ws.deserializeAttachment(), m)
  say({ t: 0, act: 'sit' })
  say({ t: 2, act: 'sit' })
  assert.equal(cards.tables[0].s.phase, 'idle')
  say({ t: 2, act: 'start' })
  assert.ok(JSON.stringify(ws.state.cards).length < 6000)
  const hands = JSON.stringify(cards.tables[2].s.game.hands)
  cards = make()
  assert.equal(JSON.stringify(cards.load()[2].s.game.hands), hands, 'after the server has slept')
  assert.deepEqual(cards.load()[2].s.coins, Array(4).fill(n.startCoins))
  // A game that was saved before there were coins goes on as a single round.
  const { coins, rounds, round, ...old } = structuredClone(cards.load()[2].s), revived = makeTable(2, { now: () => 5000, random: seeded(4), name: () => 'a', tell() {}, room() {}, prize: () => null, keep() {} }, old)
  assert.deepEqual([revived.rounds, revived.s.coins.length], [1, 4])
  assert.equal(act(account({}), { k: 'work', w: 'nekojara', r: { place: 0, n: 4, reach: true } }, { now: 5000, strict: true }).poi, 0)
  const m = account({}), before = m.data.poi
  for (let i = 0; i < 5; i++) pay(m, 'nekojara', { place: 0, n: 4, reach: i === 0 }, Date.UTC(2026, 11, 26, 3))
  assert.equal(m.data.poi - before, 10 + 8 + 8)
  assert.equal(amount.nekojara({ place: 1, n: 4 }), 0)
  assert.equal(works.nekojara.most, 10)
})

test('the room has a way from the door to every seat of the three tables, and nobody hides the tiles from a watcher', async () => {
  globalThis.document ??= { createElement: () => { const c = { width: 0, height: 0, style: {} }; c.getContext = () => new Proxy({ canvas: c, measureText: s => ({ width: s.length * 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true } }); return c } }
  const { T } = await import('../src/art.js'), { originRoom } = await import('../src/origin-rooms.js'), { rooms } = await import('../src/room-list.js')
  const r = originRoom(new T.Group(), rooms[32]), seats = r.links.filter(l => l.game === 'cards' && l.at === 12)
  assert.equal(seats.length, 4)
  const step = .2, key = (x, z) => Math.round((x - r.start.x) / step) + ',' + Math.round((z - r.start.z) / step), open = [[r.start.x, r.start.z]], done = new Set([key(...open[0])])
  while (open.length) {
    const [x, z] = open.pop()
    for (const n of [[x + step, z], [x - step, z], [x, z + step], [x, z - step]]) if (!done.has(key(...n)) && r.ground.can(...n)) { done.add(key(...n)); open.push(n) }
  }
  for (const l of r.links) assert(r.ground.can(l.x, l.z) && [-1, 0, 1].some(a => [-1, 0, 1].some(b => done.has(key(l.x + a * step, l.z + b * step)))), l.label)
  assert.equal(r.ground.seats.length, 32)
  const { unit } = r.machines.find(m => m.table === 2)
  assert.equal(unit.slots.length, 4)
  for (const s of unit.slots) assert(r.ground.can(s.x, s.z), 'standing up')
  unit.watch(Math.PI / 2, -1, true)
  assert.deepEqual([0, 1, 2, 3].filter(i => unit.before(i)), [1])
  unit.watch(0, 0, true)
  assert.deepEqual([0, 1, 2, 3].filter(i => unit.before(i)), [])
  r.dispose()
})
