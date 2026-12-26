import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { bedAt, corals, level, reefHeads, riseAt, schools, swim } from '../src/reef-plan.js'
import { depthAt, landings, strandAt, swimY, waterAt } from '../src/swimming.js'
import { richNames } from '../tools/model.mjs'

test('The sea deepens from the beach over a pale lagoon into the blue', () => {
  for (const z of [-42, 38, 52, 64]) {
    let last = 0
    for (let e = .7; e < 45; e += .5) {
      const d = depthAt(strandAt(z) + e, z)
      assert(d >= last - .35, z + ' ' + e)
      assert(d > 0 && d < 12.5)
      last = d
    }
    assert(depthAt(strandAt(z) + .94, z) > .7, 'room for a swimmer at the edge')
    assert(Math.abs(depthAt(strandAt(z) + 10, z) - 4.3) < .3)
    assert(depthAt(strandAt(z) + 38, z) > 10)
  }
})

test('Coral stands in the water, clear of the ways in, and never through the surface', () => {
  assert(reefHeads().length > 50)
  for (const o of reefHeads()) {
    assert(waterAt(o.x, o.z))
    assert(o.y + o.h < level - 1.5, 'a head too tall')
    for (const l of landings) assert(Math.hypot(l.waterX - o.x, l.waterZ - o.z) > 5)
  }
  for (const o of corals()) {
    assert(waterAt(o.x, o.z), o.kind)
    assert(o.y >= bedAt(o.x, o.z) - .2 && o.y < level - 1, o.kind)
  }
  for (const kind of ['staghorn', 'table', 'brain', 'leather', 'fan', 'anemone', 'clam', 'star', 'urchin', 'eel', 'moray']) assert(corals().some(o => o.kind === kind), kind)
})

test('A diver glides over sand and coral everywhere, and stays below the surface', () => {
  for (let x = 28; x < 76; x += .7) for (let z = -43; z < 72; z += .9) {
    if (!waterAt(x, z)) continue
    const y = swimY(2, x, z)
    assert(y <= -1.2, x + ' ' + z)
    // The feet are the lowest; the body floats most of a metre above this mark.
    assert(y + .62 > Math.min(level - 1.4, bedAt(x, z) + riseAt(x, z)) - .05, 'through the coral at ' + x + ' ' + z)
  }
})

test('Every visitor sees the same shoals, and no fish leaves the water or enters the sand', () => {
  const names = new Set(richNames), seen = new Set()
  for (const o of schools()) {
    seen.add(o.kind)
    const name = o.kind === 'butterfly' ? 'fish-butterfly' : o.kind.startsWith('fish-') ? o.kind : 'sea-' + o.kind
    assert(names.has(name), name)
    assert(existsSync(new URL('../assets/' + name + '.glb', import.meta.url)))
    for (const t of [0, 37.5, 1234, 86000]) for (let i = 0; i < o.n; i++) {
      const a = { ...swim(o, i, t, 99) }, b = { ...swim(o, i, t, 99) }
      assert.deepEqual(a, b)
      assert(a.y < level - .1, o.kind + ' above the water')
      assert(a.y > bedAt(a.x, a.z) - .05, o.kind + ' in the sand')
      assert([a.x, a.z, a.yaw, a.pitch].every(Number.isFinite))
      // From one picture to the next nobody jumps.
      const c = swim(o, i, t + .05, 99)
      assert(Math.hypot(a.x - c.x, a.z - c.z) < .25, o.kind)
    }
  }
  for (const kind of ['clown', 'chromis', 'fusilier', 'tang', 'idol', 'snapper', 'damsel', 'anthias', 'parrot', 'butterfly', 'turtle', 'manta']) assert(seen.has(kind), kind)
})
