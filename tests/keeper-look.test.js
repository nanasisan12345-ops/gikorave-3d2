import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Bank, sealOf } from '../worker/bank.js'
import { say } from '../worker/say.js'
import { account } from '../src/account.js'
import { characters } from '../src/characters.js'
import { drawKeeper, keeperLook, lookOf, robeChoice, wornAt } from '../src/keeper-look.js'
import { keel, outline } from '../src/keel.js'
import { waterfrontModels } from '../tools/model.mjs'
import { dress, outfitKey, outfits, plain, wardrobe } from '../src/outfit.js'
import { outfitArt } from '../src/outfit-art.js'

const bankWith = (rows, seal) => new Bank({ members: () => [] }, { load: id => rows[id], save() {}, note() {}, keepNote() {} }, undefined, seal)

test('only the purse that the key opened makes a keeper, whatever the name', async () => {
  const seal = await sealOf('ねこ・いぬ'), rows = {
    mine: JSON.stringify({ ...account({}).data, keeper: seal }),
    other: JSON.stringify(account({}).data),
    forged: JSON.stringify({ ...account({}).data, keeper: true }),
  }
  const bank = bankWith(rows, seal)
  assert.equal(bank.isWarden({ purse: 'mine', name: 'だれか' }), true)
  for (const state of [undefined, {}, { name: '管理人' }, { purse: 'other', name: '管理人' }, { purse: 'forged' }, { purse: 'none' }])
    assert.equal(bank.isWarden(state), false)
  // A new key ends the old one, and a town without a key has no keeper.
  assert.equal(bankWith(rows, await sealOf('とり')).isWarden({ purse: 'mine' }), false)
  assert.equal(bankWith(rows, undefined).isWarden({ purse: 'forged' }), false)
})

test('a line in the chat carries the mark of the keeper from the server, never from the page', () => {
  const heard = [], town = { bank: bankWith({ mine: JSON.stringify({ ...account({}).data, keeper: 'a'.repeat(40) }) }, 'a'.repeat(40)), broadcast: e => heard.push(e) }, ws = { serializeAttachment() {} }
  say(town, ws, { id: 'a', posts: 0, purse: 'mine', pose: { robe: true } }, { type: 'say' }, 'やあ')
  say(town, ws, { id: 'a', posts: 0, purse: 'mine', pose: {} }, { type: 'say', warden: true }, 'ふだんの姿で')
  say(town, ws, { id: 'b', posts: 0, purse: 'x', name: '管理人', pose: { robe: true } }, { type: 'say', warden: true }, 'やあ')
  assert.deepEqual(heard.map(e => e.warden), [true, undefined, undefined])
})

test('the suit is a word beside the usual character, so that older pages go on', () => {
  const worker = readFileSync('worker/town.js', 'utf8')
  assert.match(worker, /if \(msg\.robe === true && this\.bank\.isWarden\(state\)\) pose\.warden = pose\.robe = true/)
  assert(!characters.some(c => c.key === keeperLook.key || c.group === keeperLook.group), 'nobody can choose it')
  assert.equal(lookOf({ avatar: 5 }), 5)
  assert.equal(lookOf({ avatar: 5, robe: true }), 'keeper')
  // The longest pose still fits into what the town accepts.
  assert(JSON.stringify({ type: 'pose', x: -52.56, z: -95.52, dir: -3.14, action: 'dance', avatar: 23, move: 5, outfit: plain, seat: 123, swim: 2, robe: true, tipsy: 3, dish: 'takoyaki', left: 3, drink: 'peach', sips: 3 }).length < 256)
})

test('the suit can be dressed like everybody, from every side, and dives with the mask alone', () => {
  // Everything that reaches the canvas, as text.
  globalThis.Path2D = class { constructor(d = '') { this.d = String(d.d ?? d) } rect(...a) { this.d += 'r' + a } addPath(p) { this.d += p.d } }
  const drawn = (outfit, { side = false, back = false } = {}) => {
    const log = [], state = { canvas: { width: 192, height: 224 } }
    const c = new Proxy(state, {
      get: (o, k) => k in o ? o[k] : (...a) => { log.push(k + a.map(v => v?.d ?? v)); return { addColorStop() {} } },
      set: (o, k, v) => { o[k] = v; if (k !== 'canvas') log.push(k + v); return true },
    })
    const tools = {
      pen: (p, color, w) => log.push('pen' + [p.d ?? p, color, w]), fill: (p, color) => log.push('fill' + [p.d ?? p, color]),
      oval: (...a) => log.push('oval' + a),
    }, character = dress(keeperLook, outfit), clothes = outfit && outfitArt(c, character, tools, side, back, 0)
    drawKeeper(c, tools, { p: [47, 146, 44, 158, 46, 166, 145, 146, 148, 158, 146, 166, 76, 204, 116, 204], character, clothes, side, back, talk: false, frame: 0, sway: 0, rest: 0, sit: false, tilt() {} })
    return log.filter(l => /^(pen|fill|oval)/.test(l)).join('\n')
  }
  try {
    const wear = (slot, n) => plain.map((_, i) => i === slot ? n : 0)
    for (const view of [{}, { side: true }, { back: true }]) {
      const bare = drawn(undefined, view)
      assert.equal(drawn([...plain], view), bare)
      for (let slot = 0; slot < 6; slot++) for (let n = 1; n < wardrobe[slot][1].length; n++) {
        // Glasses are not seen from behind.
        if (view.back && slot === 1 && n < 3) continue
        assert.notEqual(drawn(wear(slot, n), view), bare, wardrobe[slot][1][n])
      }
    }
    const full = [1, 2, 1, 2, 0, 0, 0, 3]
    assert.deepEqual(wornAt(full, 2), [1, 0, 1, 2, 0, 0, 0, 3])
    assert.equal(wornAt(full, 1), full)
    assert.equal(wornAt(undefined, 2), undefined)
  } finally { delete globalThis.Path2D }
})

test('the keeper may go without the suit, and the device remembers', () => {
  const kept = new Map()
  globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }
  try {
    const robe = robeChoice()
    assert.equal(robe.on, true)
    assert.equal(robe.turn(), false)
    assert.equal(robeChoice().on, false)
    assert.equal(robe.turn(), true)
    assert.equal(robeChoice().on, true)
    // The entrance offers it only after the town has said once that this is the keeper's purse.
    assert.equal(robe.known, false)
    robe.know('ねこ', false)
    assert.equal(robe.known, false)
    robe.know('ゲスト', true)
    assert.equal(robeChoice().known, true)
    // In the suit any nickname opens the keeper's purse; as somebody else, that of the nickname.
    assert.equal(robeChoice().purseOf('ねこ'), 'ゲスト')
    robe.wear(false)
    assert.deepEqual([robeChoice().on, robeChoice().known], [false, true])
    assert.equal(robeChoice().purseOf('ねこ'), 'ねこ')
    robe.know('ねこ', false)
    assert.equal(robeChoice().known, true, 'the purse of another name says nothing about it')
    robe.wear(true)
    robe.know('ゲスト', false)
    assert.equal(robeChoice().known, false)
    assert.equal(robeChoice().purseOf('ねこ'), 'ねこ')
    // A device from before this was written down.
    kept.clear()
    kept.set('gikorave.wallet.v1.だれか', JSON.stringify({ poi: 5 }))
    kept.set('gikorave.wallet.v1.ゲスト', JSON.stringify({ poi: 5, keeper: true }))
    Object.assign(globalThis.localStorage, { length: 2, key: i => [...kept.keys()][i] })
    assert.deepEqual([robeChoice().known, robeChoice().purseOf('ねこ')], [true, 'ゲスト'])
    globalThis.localStorage = { getItem() { throw Error('blocked') }, setItem() { throw Error('blocked') } }
    assert.equal(robeChoice().turn(), false)
  } finally { delete globalThis.localStorage }
})

test('the suit has clothes of its own, and starts in its own colours', () => {
  const kept = new Map([[outfitKey, JSON.stringify([4, 0, 0, 0, 1, 2, 3, 1])]])
  globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }
  try {
    const worn = outfits(), usual = { robe: false }, suit = { robe: true }
    worn.put(usual)
    assert.equal(kept.size, 1, 'nothing is written for the other visitors')
    worn.put(suit)
    assert.deepEqual(usual.outfit, [4, 0, 0, 0, 1, 2, 3, 1])
    assert.deepEqual(suit.outfit, [4, 0, 0, 0, 0, 0, 0, 1], 'the hat, but neither the white fur nor the cheeks')
    worn.save(false, [0, 2, 0, 0, 4, 0, 0, 0])
    worn.save(true, [...plain])
    const later = outfits()
    later.put(usual); later.put(suit)
    assert.deepEqual([usual.outfit, suit.outfit], [[0, 2, 0, 0, 4, 0, 0, 0], undefined])
  } finally { delete globalThis.localStorage }
})

test('seen from below, the boats have a bottom without a hole', async () => {
  const { hull, sails } = await waterfrontModels()
  for (const parts of [hull, sails]) {
    const [{ mm, indices }] = keel(parts, '#123')
    const half = mm.length / 6, low = Math.min(...mm.filter((_, i) => i % 3 === 1))
    assert(low < -500 && low > -700)
    // Every edge of the skin is shared, except the rim that meets the hull and the line of the keel.
    const edges = new Map()
    for (let i = 0; i < indices.length; i += 3) for (let j = 0; j < 3; j++) {
      const key = [indices[i + j], indices[i + (j + 1) % 3]].sort((a, b) => a - b).join()
      edges.set(key, (edges.get(key) ?? 0) + 1)
    }
    for (const [key, n] of edges) {
      const [a, b] = key.split(',').map(Number)
      assert.equal(n, a < half !== b < half ? 2 : 1, key)
    }
    // And it faces down, where the divers are.
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map(j => mm.slice(indices[i + j] * 3, indices[i + j] * 3 + 3))
      const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
      assert(up <= 1, String(up))
    }
  }
  assert.equal(outline([[0, 0], [2, 0], [2, 2], [0, 2], [1, 1]]).length, 4)
})
