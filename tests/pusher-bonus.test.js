import test from 'node:test'
import assert from 'node:assert/strict'
import { Bonus, bells, bonus } from '../src/pusher-bonus.js'
import { Pusher, draw, field, gate, most, prizes } from '../src/pusher.js'
import { Voyage } from '../src/treasure.js'
import { purse } from '../src/wallet.js'

const seeded = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) } }

test('bonus: seven bells begin it, medals through the ring make it longer, but never endless', () => {
  const b = new Bonus()
  assert.equal(b.hit(), null, 'nothing outside the bonus')
  for (let i = 1; i <= bells + 2; i++) assert.equal(b.ring(), Math.min(bells, i))
  assert(b.full && !b.on)
  b.start()
  assert(b.on && !b.full && b.left === bonus.time)
  assert.equal(b.ring(), 0, 'no bell while it runs')
  assert.deepEqual(b.hit(), { medals: 1, more: 0, chain: 1 })
  assert.deepEqual(b.hit(), { medals: 2, more: bonus.more, chain: 2 })
  assert.equal(b.hit().medals, 3)
  b.miss()
  assert.deepEqual(b.hit(), { medals: 1, more: 0, chain: 1 })
  assert.equal(b.top, 3)
  let time = 0, rain = 0
  while (b.on) { b.hit(); const e = b.tick(.1); time += .1; rain += e.rain; assert.equal(e.over, !b.on) }
  assert(Math.abs(time - bonus.longest) < .2, 'the longest bonus takes ' + time)
  assert(Math.abs(rain - bonus.longest / bonus.rain) <= 1)
  assert.equal(b.squares, bonus.squares)
})

test('bonus: it goes on after leaving the seat, damaged notes start anew', () => {
  const db = store(), b = new Bonus()
  for (let i = 0; i < 4; i++) b.ring()
  purse(db, 'a').keep('bonus', b.save())
  assert.equal(new Bonus(purse(db, 'a').bonus).bells, 4)
  b.start(); b.hit(); b.hit(); b.tick(7.5)
  purse(db, 'a').keep('bonus', b.save())
  const again = new Bonus(purse(db, 'a').bonus)
  assert.deepEqual(again.save(), b.save())
  assert(again.on && again.chain === 0)
  const good = b.save()
  for (const bad of [null, 5, [], { ...good, bells: 9 }, { ...good, left: 1e9 }, { ...good, left: NaN }, { ...good, whole: 900 }, { ...good, hits: -1 }, { ...good, medals: 'x' }]) assert.deepEqual(new Bonus(bad).save(), new Bonus().save())
  assert.equal(purse(store(), 'b').bonus, null)
})

test('bonus: the large ring catches more, only medals of the player count, rain falls in front of it', () => {
  const run = wide => {
    const p = new Pusher(seeded(4)); let own = 0, miss = 0, all = 0
    p.wide = wide
    for (let i = 0; i < 60; i++) { p.drop(0); for (let k = 0; k < 20; k++) { const e = p.step(1 / 60); own += e.own; miss += e.miss; all += e.gate } }
    for (let k = 0; k < 40; k++) { const e = p.step(1 / 60); own += e.own; miss += e.miss }
    assert.equal(own + miss, 60, 'every medal either passes or misses')
    return own
  }
  assert(run(true) > run(false) * 1.6)
  const p = new Pusher(seeded(8)); p.wide = true
  let gates = 0
  for (let i = 0; i < 80; i++) { p.rain(); for (let k = 0; k < 6; k++) gates += p.step(1 / 60).gate }
  for (let k = 0; k < 90; k++) p.step(1 / 60)
  assert.equal(gates, 0)
  for (const m of p.items) assert(Math.abs(m.x) < .7 && m.z > field.back && m.y < field.slide + .2)
  assert(gate.reach + gate.wide < field.half, 'the large ring keeps clear of the side walls')
})

test('bonus: a bell comes often enough, and a whole bonus is a treat, not a flood', () => {
  const chance = prizes.find(p => p.bell).chance
  assert(chance > .07 && chance < .14 && prizes.reduce((s, p) => s + p.chance, 0) < .55)
  const v = new Voyage(null); v.win('bell'); assert.equal(v.steps, 0); v.walk(3); assert.equal(v.steps, 3)
  const random = seeded(6); let n = 0
  for (let i = 0; i < 6000; i++) n += !!draw(random)?.bell
  assert(Math.abs(n / 6000 - chance) < .015)
  // Somebody who holds the button down all the time.
  const p = new Pusher(seeded(2)), b = new Bonus()
  let used = 0, won = 0, pours = 0, t = 0
  b.start(); p.wide = true
  while (b.on || pours) {
    if (b.on && t % 13 === 0 && p.items.length <= most) { p.drop(0); used++ }
    const e = p.step(1 / 60); won += e.won
    for (let i = 0; i < e.own; i++) pours += b.hit()?.medals ?? 0
    if (e.miss) b.miss()
    pours += b.tick(1 / 60).rain
    if (pours && t % 5 === 0 && p.items.length < most) { pours--; p.rain() }
    t++
  }
  assert(p.items.length < most + 5)
  assert(won / used > 1 && won / used < 2.4, won + ' for ' + used)
})
