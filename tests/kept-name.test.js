import test from 'node:test'
import assert from 'node:assert/strict'
import { keptName } from '../src/kept-name.js'
import { newcomer } from '../src/wallet.js'
import { english } from '../src/english.js'

function box(start = {}) {
  const m = new Map(Object.entries(start))
  return { m, get length() { return m.size }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }
}
test('the name is there again at the next visit, as it was entered', () => {
  const s = box()
  assert.deepEqual([keptName(s).on, keptName(s).name, s.m.size], [true, '', 0])
  keptName(s).entered('  ぽい太郎 ')
  assert.equal(keptName(s).name, 'ぽい太郎')
  keptName(s).entered('😺'.repeat(20)); assert.equal(keptName(s).name, '😺'.repeat(12))
  // A guest this time: nothing of the earlier name stays.
  keptName(s).entered('  '); assert.deepEqual([keptName(s).name, s.m.size], ['', 0])
})
test('turned off, the name is gone at once and none is written until it is turned on again', () => {
  const s = box(), kept = keptName(s)
  kept.entered('だれか'); kept.choose(false)
  assert(![...s.m.values()].some(v => v.includes('だれか')))
  kept.entered('べつの人')
  assert.deepEqual([keptName(s).on, keptName(s).name], [false, ''])
  const again = keptName(s); again.choose(true); again.entered('べつの人')
  assert.deepEqual([keptName(s).on, keptName(s).name], [true, 'べつの人'])
})
test('a broken note, or a browser that keeps nothing, is no obstacle; and it makes nobody a regular', () => {
  for (const v of ['{', 'null', '7', '{"name":5}', '[]']) assert.deepEqual([keptName(box({ 'gikorave.name.v1': v })).on, keptName(box({ 'gikorave.name.v1': v })).name], [true, ''])
  const none = keptName(undefined); none.entered('ぽい'); assert.equal(none.name, 'ぽい')
  const s = box(); keptName(s).choose(false); assert.equal(newcomer(s), true)
  assert.notEqual(english('名前をこの端末に覚えておく'), '名前をこの端末に覚えておく')
})
