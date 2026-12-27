import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { characters } from '../src/characters.js'
import { fittings, suitFitting } from '../src/fit.js'
import { hatted } from '../src/outfit.js'
import { hatPlace, hats, wear } from '../src/wear-art.js'

test('ears are tucked away under a hat, but not under the headband of the festival or without a hat', () => {
  assert.equal(hatted(undefined), false)
  assert.equal(hatted([0, 1, 0, 0, 0, 0, 0, 0]), false)
  for (const hat of [1, 2, 3, 4]) assert.equal(hatted([hat, 0, 0, 0, 0, 0, 0, 0]), true)
  assert.equal(hatted([5, 0, 0, 3, 0, 0, 0, 0]), false)
})

test('every hat stays inside the drawing of every figure and sits on the line of the brim', () => {
  const heads = characters.map(c => [c.key, fittings[c.key], c.size]).concat([['keeper', suitFitting, 1]])
  for (const [kind, { name, top: first, edge, below }] of Object.entries(hats)) for (const [head, [width, brim], size] of heads) {
    const at = hatPlace(kind, brim, width, size), key = name + ' on ' + head
    // The figure grows from its feet at 211, and the ink is 2.7 wide.
    const top = 211 + (at.top + first * at.high - 2.7 - 211) * size
    assert.ok(top >= 1, key + ' is cut off at ' + top)
    assert.ok(Math.abs(at.top + edge * at.high - brim - below) < .01, key)
    assert.ok(at.high > .4, key + ' is too flat')
  }
})

test('every layer of the hats, the glasses and the headphones is there, and without a browser the old drawings are used', async () => {
  const files = await readdir(new URL('../assets/wear/', import.meta.url))
  const there = name => assert.ok(files.includes(name + '.webp'), name)
  for (const view of ['front', 'side', 'back']) for (const { name, layers, dangling = [] } of Object.values(hats)) for (const [layer] of [...layers, ...dangling]) there(name + '-' + layer + '-' + view)
  for (const kind of ['glasses', 'shades']) for (const layer of ['rim', 'bridge', 'temple']) there(kind + '-' + layer)
  there('shades-lens')
  for (const view of ['front', 'side']) for (const layer of ['pads', 'shell', 'badge']) there('phones-' + layer + '-' + view)
  assert.equal(wear.ready, false)
})
