import test from 'node:test'
import assert from 'node:assert/strict'
import { finds, odds, slices, pursePlaces, seaPlaces } from '../src/finds.js'
import { purse } from '../src/wallet.js'
import { waterAt } from '../src/swimming.js'
import { errands } from '../src/errands.js'

const day = 864e5, begin = 1.8e12
const open = (name, random) => {
  const db = new Map(), storage = { getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) }, w = purse(storage, name)
  return { w, f: finds(name, w, random), again: () => finds(name, purse(storage, name)) }
}
const when = (kind, check) => {
  for (let i = 0; i < 3000; i++) if (check(begin + i * slices[kind])) return begin + i * slices[kind]
}

test('a coin lies in one of two places, once, and stays taken after a reload', () => {
  const { w, f, again } = open('a'), t = when('vending', t => f.vending(2, t)), coin = f.vending(2, t)
  assert.equal(f.lookVending(2, coin.where === 'cup' ? 'gap' : 'cup', t), 0)
  assert.equal(f.lookVending(2, coin.where, t), coin.poi)
  assert.equal(w.poi, coin.poi)
  assert.equal(f.lookVending(2, coin.where, t), 0)
  assert.equal(again().vending(2, t), null)
})
test('finds are occasional', () => {
  const { f } = open('b')
  for (const [kind, get] of [['vending', t => f.vending(0, t)], ['purse', t => f.purse(t)], ['fountain', t => f.glint(t)]]) {
    let n = 0
    for (let i = 0; i < 4000; i++) if (get(begin + i * slices[kind])) n++
    assert.ok(Math.abs(n / 4000 - odds[kind]) < .04, kind + ' ' + n / 4000)
  }
})
test('a purse goes to the police box; now and then its owner is rich', () => {
  const { w, f } = open('c', () => .5)
  let rich = 0, plain = 0
  for (let i = 0; i < 4000; i++) {
    const t = begin + i * slices.purse
    if (!f.purse(t)) continue
    assert.ok(f.pick(t))
    assert.equal(f.purse(t + slices.purse), null, 'only one is carried')
    const before = w.poi, thanks = f.handIn()
    assert.equal(w.poi, before + thanks.poi)
    if (thanks.rich) {
      rich++
      assert.ok(thanks.poi >= 200 && thanks.poi <= 500)
    } else {
      plain++
      assert.ok(thanks.poi >= 5 && thanks.poi <= 15)
    }
  }
  assert.ok(rich > 0 && rich / (rich + plain) < .12)
  assert.equal(f.handIn(), null)
})
test('a cat returns much later, once', () => {
  const { w, f } = open('d')
  f.stroke('friendly', begin)
  assert.equal(f.gift('friendly', begin + 6 * 36e5), false)
  assert.ok(f.gift('friendly', begin + 3.1 * day))
  assert.ok(f.takeGift('friendly', begin + 3.1 * day).poi >= 5)
  assert.ok(w.poi >= 5)
  assert.equal(f.takeGift('friendly', begin + 4 * day), null)
})
test('sea coins lie in open water and are found once', () => {
  assert.ok(seaPlaces.every(([x, z]) => waterAt(x, z)))
  const { f } = open('e'), t = when('sea', t => f.sea(t).length > 1), all = f.sea(t)
  assert.equal(new Set(all.map(c => c.x + ',' + c.z)).size, all.length)
  assert.ok(f.takeSea(all[0].i, t) >= 2)
  assert.equal(f.takeSea(all[0].i, t), 0)
  assert.equal(f.sea(t).length, all.length - 1)
})
test('every errand earns a little money', () => {
  assert.ok(errands.every(q => q.poi >= 10 && q.poi <= 15))
  assert.equal(new Set(errands.map(q => q.from)).size, errands.length)
  assert.equal(pursePlaces.length, 14)
})
