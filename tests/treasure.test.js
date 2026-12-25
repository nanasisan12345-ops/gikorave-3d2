import test from 'node:test'
import assert from 'node:assert/strict'
import { Voyage, bronze, first, islands, share, silver, strides } from '../src/treasure.js'
import { Pusher, prizes } from '../src/pusher.js'
import { purse } from '../src/wallet.js'

const seeded = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) } }

test('treasure islands: every way leads to the goal, squares lie apart and on the board', () => {
  assert.equal(islands.length, 4)
  for (const { name, nodes } of islands) {
    const goal = nodes.findIndex(n => n.kind === 'g'), seen = new Set([0]), list = [0]
    while (list.length) for (const k of nodes[list.pop()].next) if (!seen.has(k)) { seen.add(k); list.push(k) }
    assert.equal(seen.size, nodes.length, name + ': every square can be reached')
    nodes.forEach((n, i) => {
      assert(Math.abs(n.x) < .48 && n.y > 0 && n.y < .34)
      assert(i === goal ? !n.next.length : n.next.length === (n.kind === 'f' ? 2 : 1), name + ' ' + i)
      if (n.kind === 'f') n.ways.forEach((w, k) => {
        let at = n.next[k], squares = 0, chests = 0, crabs = 0
        while (nodes[at].kind !== 'j') { squares++; chests += nodes[at].kind === 'c'; crabs += nodes[at].kind === 'k'; at = nodes[at].next[0] }
        assert.deepEqual([w.chests, w.crabs], [chests, crabs], 'the buttons tell the truth')
        assert(Math.abs(w.squares - squares) <= 1)
      })
      for (const m of nodes.slice(i + 1)) assert(Math.hypot(n.x - m.x, n.y - m.y) > .036, name)
    })
  }
})

test('treasure islands: the journey goes on after any stop, and always gets on', () => {
  const random = seeded(5)
  let v = new Voyage(null, random), laps = 0, moves = 0
  for (let i = 0; i < 4000 && laps < 2; i++) {
    if (v.asks === 'way') { assert.equal(v.step(), null); assert(!v.choose(2)); assert(v.choose(i % 2)) }
    else if (v.asks === 'chest') {
      const pot = v.pot, last = v.isle === 3, r = v.open(i % 3)
      assert.deepEqual([...r.inside].sort(), last ? ['double', 'great', 'great'] : ['bronze', 'great', 'silver'])
      assert.equal(r.medals, { double: pot * 2, great: pot, silver, bronze }[r.got])
      assert.equal(v.at, 0)
      if (r.last) { laps++; assert.equal(v.lap, laps); assert.equal(v.pot, first(laps)) }
    } else if (!v.step()) { assert.equal(v.steps, 0); v.win(Object.keys(strides)[i % 5]) } else moves++
    // Leaving the seat at any moment loses nothing.
    const saved = JSON.parse(JSON.stringify(v.save()))
    v = new Voyage(saved, random)
    assert.deepEqual(v.save(), saved)
  }
  assert.equal(laps, 2)
  assert(moves > 200)
})

test('treasure islands: medals make the treasure larger, damaged journeys start anew', () => {
  const v = new Voyage(null)
  for (let i = 0; i < share * 7; i++) v.feed()
  assert.equal(v.pot, first(0) + 7)
  const good = v.save()
  for (const bad of [null, 3, [], { ...good, isle: 9 }, { ...good, at: 400 }, { ...good, pot: -1 }, { ...good, pot: 1e12 }, { ...good, way: 5 }, { ...good, opened: ['x'] }, { ...good, steps: 1.5 }]) assert.equal(new Voyage(bad).pot, first(0))
  const db = store()
  purse(db, 'a').keep('voyage', good)
  assert.deepEqual(new Voyage(purse(db, 'a').voyage).save(), good)
})

test('treasure islands: a treat on top of the pusher, not a flood', () => {
  const random = seeded(9), v = new Voyage(null, random)
  let paid = 0, medals = 0, goals = 0
  // One win out of the lottery for about every nine medals that go in.
  while (goals < 400) {
    for (let i = 0; i < 9; i++) { v.feed(); medals++ }
    let r = random() * prizes.reduce((s, p) => s + p.chance, 0)
    v.win(prizes.find(p => (r -= p.chance) < 0).id)
    for (;;) {
      if (v.asks === 'way') v.choose(1)
      if (v.asks === 'chest') { paid += v.open(0).medals; goals++ }
      const e = v.step()
      if (!e) { if (v.asks) continue; break }
      for (const g of [e, e.chest ?? {}]) paid += (g.medals ?? 0) + (g.giant ? 30 : 0)
    }
  }
  assert(paid / medals > .3 && paid / medals < 1.9, paid / medals)
})

test('medal pusher: standing up and sitting down again does not shake medals loose', () => {
  for (const seed of [3, 42]) {
    const random = seeded(seed)
    let p = new Pusher(random), won = 0
    for (let i = 0; i < 90; i++) { p.drop((random() - .5) * .9); for (let k = 0; k < 24; k++) p.step(1 / 60) }
    for (let k = 0; k < 600; k++) p.step(1 / 60)
    const n = p.items.length
    for (let i = 0; i < 8; i++) {
      p = new Pusher(random, JSON.parse(JSON.stringify(p.save())))
      for (let k = 0; k < 90; k++) won += p.step(1 / 60).won
    }
    assert(won <= 4, won + ' medals for nothing')
    assert(Math.abs(p.items.length - n) <= 5)
  }
  // Fields kept before the place of the table was stored can still be read.
  const p = new Pusher(seeded(1)), old = p.items.map(m => [Math.round(m.x * 1000), Math.round(m.y * 10000), Math.round(m.z * 1000), +m.big])
  assert(Math.abs(new Pusher(seeded(2), old).items.length - old.length) < 12)
})
