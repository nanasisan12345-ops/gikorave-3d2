import test from 'node:test'
import assert from 'node:assert/strict'
import { dress, outfitKey, plain, restoreOutfit, validOutfit, wardrobe } from '../src/outfit.js'
import { characters } from '../src/characters.js'
import { outputSize, photoFilename } from '../src/photo-layout.js'
import { loadModel } from '../tools/model.mjs'

test('only fixed-sized item IDs and palette indices can be used in outfits', () => {
  for (const invalid of [null, 'hat', {}, [], [0, 0, 0], plain.concat(0), Array(9999).fill(0)])
    assert(!validOutfit(invalid))
  for (const [i, [, list]] of wardrobe.entries()) {
    for (const bad of [-1, 0.5, list.length, null, {}, '0', '#fff'])
      assert(!validOutfit(plain.with(i, bad)))
    for (let id = 0; id < list.length; id++) assert(validOutfit(plain.with(i, id)))
  }
  assert(JSON.stringify({ type: 'pose', action: 'dance', avatar: 23, x: -52.56, z: -95.52, dir: -3.14,
    move: 5, seat: 123, outfit: plain }).length < 256)
})
test('guest outfit survives reload, resets and cannot change a shared character', t => {
  const base = characters[0]
  const value = [1,2,3,0,5,1,3,4]
  const before = structuredClone(base)
  assert.equal(dress(base, plain).fur, base.fur)
  assert.notEqual(dress(base, value).fur, base.fur)
  assert.deepEqual(base, before)
  const original = globalThis.localStorage
  t.after(() => { if (original) globalThis.localStorage = original; else delete globalThis.localStorage })
  let stored
  globalThis.localStorage = { getItem(key) { assert.equal(key, outfitKey); return stored } }
  for (stored of ['null','[0,2]','{',JSON.stringify(value.with(0, 5000))])
    assert.equal(restoreOutfit(), plain)
  stored = JSON.stringify(value)
  assert.deepEqual(restoreOutfit(), value)
})
test('photo preserves the viewport aspect and caps pixels on portrait, desktop and ultrawide displays', () => {
  for (const [w, h] of [[390,844],[844,390],[8000,8000],[4096,1080],[1500,1000]]) {
    for (const mobile of [true,false]) for (const high of [true,false]) {
      const [x,y] = outputSize(w, h, high, mobile)
      assert(Math.max(x,y) <= (high ? mobile ? 2048 : 3840 : 1600))
      assert(x*y <= (mobile ? 3200000 : 8300000))
      assert(Math.abs(x / y * h / w - 1) < .005)
    }
  }
  assert.equal(photoFilename(new Date('2026-12-15T16:23:19Z'), '噴水/広場'), 'gikorave_2026-12-16_012319_噴水広場.png')
})
test('both Blender studies fit their original footprints and have simple, lit geometry', async () => {
  for (const [name, budget] of [['fountain', 7500], ['soda', 3000]]) {
    const parts = await loadModel('studies/' + name)
    assert(parts.some(p => String(p.color).startsWith('!#')))
    assert(parts.reduce((n, p) => n + p.indices.length / 3, 0) < budget)
    for (const { mm } of parts) {
      for (let i = 0; i < mm.length; i += 3) {
        const x = mm[i], y = mm[i+1], z = mm[i+2]
        if (name === 'soda') assert(Math.abs(x) <= 760 && Math.abs(z) <= 635 && y <= 2220)
        else if (y > 65) assert(Math.hypot(x,z) < 2600)
      }
    }
  }
})
