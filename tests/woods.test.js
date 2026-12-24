import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadModel } from '../tools/model.mjs'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { T, Kit } = await import('../src/art.js')
const { sizes, plant, pick } = await import('../src/woods.js')
const kinds = Object.keys(sizes), leaves = [0x3f8f4a, 0x5aa851, 0x2f7a43]
const models = Object.fromEntries(await Promise.all(kinds.map(async n => ['tree-' + n, await loadModel('tree-' + n)])))

test('every kind of tree is in the build, has its stated size and a shape of its own', () => {
  const build = readFileSync(new URL('../tools/build.mjs', import.meta.url), 'utf8'), outlines = new Set()
  for (const name of kinds) {
    assert(build.includes(`'${name}'`), name)
    let reach = 0, top = 0, low = 99
    for (const { color, mm } of models['tree-' + name]) for (let i = 0; i < mm.length; i += 3) {
      top = Math.max(top, mm[i + 1] / 1000)
      if (leaves.includes(color)) { reach = Math.max(reach, Math.hypot(mm[i], mm[i + 2]) / 1000); low = Math.min(low, mm[i + 1] / 1000) }
    }
    assert(Math.abs(reach - sizes[name][0]) < .06 && Math.abs(top - sizes[name][1]) < .25, name + ' ' + reach.toFixed(2) + ' ' + top.toFixed(2))
    // Kinds planted beside shops keep the headroom of the awnings and signs.
    if (/sakura|keyaki|momiji|kunugi|shirakaba|matsu/.test(name)) assert(low > 2.3, name + ' ' + low)
    outlines.add([reach, top, low].map(v => v.toFixed(1)).join())
  }
  assert.equal(outlines.size, kinds.length)
})

test('trees use the shared seasonal materials, and each body of leaves folds into itself', () => {
  globalThis.embeddedCampus = models
  const k = new Kit(new T.Group())
  assert(plant(k, 'keyaki', 5, 1, -3, 1.2, 1))
  const worn = k.trees.filter(m => k.batches.has(m)), centres = new Set()
  assert(worn.length >= 2 && !k.needles.some(m => k.batches.has(m)))
  for (const m of worn) for (const g of k.batches.get(m)) {
    const p = g.attributes.pivot, box = new T.Box3().setFromBufferAttribute(g.attributes.position), c = new T.Vector3(p.getX(0), p.getY(0), p.getZ(0))
    assert(box.expandByScalar(.02).containsPoint(c)); centres.add(c.toArray().map(v => v.toFixed(2)).join())
  }
  assert(centres.size > 10)
  // Evergreens never touch the leaves that fall.
  const e = new Kit(new T.Group())
  for (const name of ['kusu', 'matsu-a', 'matsu-b', 'sugi-a', 'sugi-b', 'hinoki', 'momi']) assert(plant(e, name, 0, 0, 0))
  assert(!e.trees.some(m => e.batches.has(m)) && e.needles.every(m => e.batches.has(m)))
  assert.equal(pick(kinds, 3, 4), pick(kinds, 3, 4))
  delete globalThis.embeddedCampus
})
