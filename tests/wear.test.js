import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { characters } from '../src/characters.js'
import { fittings, suitFitting } from '../src/fit.js'
import { hatted } from '../src/outfit.js'
import { hatEdge, hatPlace, hatTop, wear } from '../src/wear-art.js'

test('ears are tucked away under a hat, but not under the headband of the festival or without a hat', () => {
  assert.equal(hatted(undefined), false)
  assert.equal(hatted([0, 1, 0, 0, 0, 0, 0, 0]), false)
  for (const hat of [1, 2, 3, 4]) assert.equal(hatted([hat, 0, 0, 0, 0, 0, 0, 0]), true)
  assert.equal(hatted([5, 0, 0, 3, 0, 0, 0, 0]), false)
})

test('the straw hat stays inside the drawing of every figure and sits on the line of the brim', () => {
  const heads = characters.map(c => [c.key, fittings[c.key], c.size]).concat([['keeper', suitFitting, 1]])
  for (const [key, [width, brim], size] of heads) {
    const at = hatPlace(brim, width * .89, size)
    // The figure grows from its feet at 211, and the ink is 2.7 wide.
    const top = 211 + (at.top + hatTop * at.high - 2.7 - 211) * size
    assert.ok(top >= 1, key + ' is cut off at ' + top)
    assert.ok(Math.abs(at.top + hatEdge * at.high - brim - 3.5) < .01, key)
    assert.ok(at.high > .4, key + ' is too flat')
  }
})

test('every layer of the hat and the glasses is there, and without a browser the old drawings are used', async () => {
  const files = await readdir(new URL('../assets/wear/', import.meta.url))
  for (const view of ['front', 'side', 'back']) for (const layer of ['brim', 'crown', 'ribbon']) assert.ok(files.includes('hat-' + layer + '-' + view + '.webp'))
  for (const layer of ['rim', 'bridge', 'temple']) assert.ok(files.includes('glasses-' + layer + '.webp'))
  assert.equal(wear.ready, false)
})
