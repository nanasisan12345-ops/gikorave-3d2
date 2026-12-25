import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { cash, isNote, kinds, pieces, pocketful, split, toldOf, tray } from '../src/money.js'
import { moneyNames, moneyPictures, loadRich, richNames } from '../tools/model.mjs'
import { finds } from '../src/finds.js'
import { words } from '../src/earnings.js'

test('every amount is made of the fewest pieces and nothing gets lost', () => {
  for (const n of [0, 1, 4, 5, 9, 14, 49, 50, 99, 100, 166, 288, 12345]) {
    const parts = split(n)
    assert.deepEqual(parts.map(([k]) => k), kinds)
    assert.equal(parts.reduce((sum, [k, m]) => sum + k * m, 0), n)
    for (const [i, [k, m]] of parts.entries()) if (i) assert.ok(m * k < kinds[i - 1], n + ' has too many ' + k)
  }
  assert.deepEqual(pieces(166, 9), [100, 50, 10, 5, 1])
  assert.equal(pieces(99999).length, 6)
  for (const odd of [-5, NaN, undefined, 'x']) assert.deepEqual(pieces(odd), [])
  assert.deepEqual(pieces(3.9), [1, 1, 1])
})

test('coins and notes have both sides and a model of their own', async () => {
  const pictures = await moneyPictures()
  for (const k of kinds) for (const side of ['', '-back']) assert.match(pictures[k + side], /^data:image\/webp;base64,UklG/)
  assert.equal(new Set(Object.values(pictures)).size, moneyNames.length)
  assert.deepEqual(kinds.filter(isNote), [100, 50])
  for (const n of ['poi-one', 'poi-five', 'poi-ten']) {
    assert.ok(richNames.includes(n))
    // A coin is as wide as a hand; thinning once crushed the shell to a splinter.
    const { step, place } = await loadRich(n), at = new Int16Array(Uint8Array.from(Buffer.from(place, 'base64')).buffer)
    for (const axis of [0, 1]) {
      const list = Array.from(at).filter((_, i) => i % 3 === axis)
      const size = (list.reduce((a, b) => Math.max(a, b)) - list.reduce((a, b) => Math.min(a, b))) * step
      assert.ok(size > .16 && size < .2, n + ' is ' + size)
    }
  }
  for (const n of ['poi.blend', 'poi/master-50-front.webp', 'poi/master-50-back.webp', 'poi/master-100-front.webp', 'poi/master-100-back.webp']) assert.ok((await stat(new URL('../assets/' + n, import.meta.url))).size > 1000)
})

test('money is not made to look like the gold medals', async () => {
  const gold = c => { const [r, g, b] = [c >> 16, c >> 8 & 255, c & 255]; return r > 200 && g > 140 && g < 215 && b < 110 }
  for (const n of ['poi-one', 'poi-five', 'poi-ten']) for (const [color, metal] of (await loadRich(n)).finish) assert.ok(metal < .5 && !(metal && gold(color)), n)
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8')
  assert.doesNotMatch(css.match(/#status i \{[^}]*\}/)[0], /gradient/)
})

test('only sentences about money received get the money beside them', () => {
  assert.equal(toldOf('誰かが落としたコイン　＋10ポイ'), 10)
  assert.equal(toldOf(words({ poi: 6, left: 2 })), 6)
  assert.equal(toldOf('ようこそ！ はじめての方に50ポイをプレゼント。左上の「ポイ」'), 50)
  for (const s of ['スーパーボールすくい', 'メダルが足りません。ポイがあれば両替できます', 'お礼に20ポイあげるね', words({ poi: 0, full: true })]) assert.equal(toldOf(s), 0, s)
  assert.equal(cash(166).match(/class="poi /g).length, 5)
  assert.match(tray(50, 'メダル 500枚'), /poi-50 note.*メダル 500枚/)
  assert.equal(pocketful(0).match(/ none"/g).length, 5)
})

test('what lies in the water is what it is worth', () => {
  let coins = 0, glints = 0
  for (let i = 0; i < 300; i++) {
    let sum = 0
    const f = finds('n' + i, { finds: {}, save() {}, earn: n => (sum += n, n) }), now = 1766650000000
    for (const c of f.sea(now)) { coins++; assert.equal(f.takeSea(c.i, now), c.poi) }
    const g = f.glint(now)
    if (g) { glints++; assert.equal(f.takeGlint(now).poi, g.poi); assert.equal(f.takeGlint(now), null) }
  }
  assert.ok(coins > 100 && glints > 30)
})
