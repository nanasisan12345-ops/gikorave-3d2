import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Bank, sealOf } from '../worker/bank.js'
import { say } from '../worker/say.js'
import { account } from '../src/account.js'
import { characters } from '../src/characters.js'
import { keeperLook, lookOf, robeChoice } from '../src/keeper-look.js'
import { keel, outline } from '../src/keel.js'
import { waterfrontModels } from '../tools/model.mjs'
import { plain } from '../src/outfit.js'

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
  const heard = [], town = { bank: { isWarden: s => s.purse === 'mine' }, broadcast: e => heard.push(e) }, ws = { serializeAttachment() {} }
  say(town, ws, { id: 'a', posts: 0, purse: 'mine' }, { type: 'say' }, 'やあ')
  say(town, ws, { id: 'b', posts: 0, purse: 'x', name: '管理人' }, { type: 'say', warden: true }, 'やあ')
  assert.deepEqual(heard.map(e => e.warden), [true, undefined])
})

test('the suit is a word beside the usual character, so that older pages go on', () => {
  const worker = readFileSync('worker/town.js', 'utf8')
  assert.match(worker, /isWarden\(state\)\) \{\s+pose\.warden = true\s+if \(msg\.robe === true\) pose\.robe = true/)
  assert(!characters.some(c => c.key === keeperLook.key || c.group === keeperLook.group), 'nobody can choose it')
  assert.equal(lookOf({ avatar: 5 }), 5)
  assert.equal(lookOf({ avatar: 5, robe: true }), 'keeper')
  // The longest pose still fits into what the town accepts.
  assert(JSON.stringify({ type: 'pose', x: -52.56, z: -95.52, dir: -3.14, action: 'dance', avatar: 23, move: 5, outfit: plain, seat: 123, swim: 2, robe: true, tipsy: 3, dish: 'takoyaki', left: 3, drink: 'peach', sips: 3 }).length < 256)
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
    globalThis.localStorage = { getItem() { throw Error('blocked') }, setItem() { throw Error('blocked') } }
    assert.equal(robeChoice().turn(), false)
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
