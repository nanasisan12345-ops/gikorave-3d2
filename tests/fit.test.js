import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/characters.js'
import { fittings } from '../src/fit.js'
import { dress, plain } from '../src/outfit.js'
import { loadModel } from '../tools/model.mjs'

test('every wardrobe has anchors and keeps the line art when the colour is unset', () => {
  assert.equal(Object.keys(fittings).length, characters.length)
  for(const c of characters) {
    const [width,brim,,eyes] = fittings[c.key]
    assert.equal(dress(c,plain).ink, c.ink)
    assert.ok(width <= 1 && (c.key === 'frog' ? brim < eyes : brim + 15 < eyes))
  }
})
test('Reversi uses unlit pure black and white faces and a single green',async()=>{
  const colors = async key => (await loadModel(key)).map(p=>p.color)
  const pieces = await colors('reversi-stone')
  for(const c of ['!#000000','!#ffffff']) assert.ok(pieces.includes(c))
  const board = await colors('reversi')
  for(const c of ['!#188850','!#031d12']) assert.ok(board.includes(c))
})
