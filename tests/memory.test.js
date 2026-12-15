import test from 'node:test'
import assert from 'node:assert/strict'
import { createMemory } from '../src/ai/memory.js'
import { legacyEntries } from '../src/ai/legacy.js'
import { webcrypto } from 'node:crypto'
import { reunion } from '../src/ai/memory.js'
function environment() {
  const map = new Map()
  return {
    map,
    crypto: webcrypto,
    localStorage: {
      get length() {
        return map.size
      },
      key: (i) => [...map.keys()][i],
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, v),
      removeItem: (k) => map.delete(k),
    },
  }
}
test('only game terms survive returning, with separate browser, nickname and NPC scopes', async (t) => {
  const env = environment()
  const data = createMemory(env)
  await data.identify('テスト太郎')
  data.save('あかり', '私はパラパラが好き', { place: 'Neon Club', dance: 'パラパラ', track: 'TRANCE 01' })
  data.save('あかり', '個人情報のテストを集めている')
  data.save('あかり', '犬が好き？')
  assert.doesNotMatch(JSON.stringify([...env.map]), /個人情報|犬|集めている|テスト太郎|私は/)
  assert.deepEqual(data.read('ハル'), {})
  assert.deepEqual(data.returning('あかり'), {})
  const guest = async (name, browser = env) => {
    const model = createMemory(browser)
    await model.identify(name)
    return model
  }
  assert.deepEqual((await guest('テスト次郎')).read('あかり'), {})
  assert.deepEqual((await guest('テスト太郎', environment())).read('あかり'), {})
  const reopened = await guest('テスト太郎')
  assert.equal(reunion(reopened.returning('あかり')).anchor, 'パラパラ')
  assert.equal(reopened.read('あかり').track, 'TRANCE 01')
  assert.equal(reopened.read('あかり').place, 'Neon Club')
  const future = Date.now() + 31 * 86400000
  t.mock.method(Date, 'now', () => future)
  assert.deepEqual((await guest('テスト太郎')).read('あかり'), {})
  assert.doesNotMatch(JSON.stringify([...env.map]), /パラパラ/)
})
test('signed-in identity may change nicknames, and disabling memory clears this player', async () => {
  const env = environment()
  const data = createMemory(env)
  await data.identify('ゲスト', 'player1')
  data.save('ユズ', '俺はダブステップが好き')
  const fresh = createMemory(env)
  await fresh.identify('別名', 'player1')
  assert.equal(fresh.read('ユズ').like, 'ダブステップ')
  fresh.set(false)
  fresh.save('ユズ', 'ゲームが好き')
  await fresh.identify('同じ人', 'player1')
  assert.equal(fresh.enabled, false)
  fresh.set(true)
  assert.deepEqual(fresh.read('ユズ'), {})
})
test('leaving drops the current identity, including a pending login, without erasing saved visits', async () => {
  const data = createMemory(environment())
  await data.identify('一人目')
  data.save('ユズ', 'ゲームが好き')
  assert.equal(data.read('ユズ').like, 'ゲーム')
  data.release()
  assert.deepEqual(data.read('ユズ'), {})
  const pending = data.identify('一人目')
  data.release()
  await pending
  assert.deepEqual(data.read('ユズ'), {})
  await data.identify('二人目')
  assert.deepEqual(data.read('ユズ'), {})
  await data.identify('一人目')
  assert.equal(data.read('ユズ').like, 'ゲーム')
})
test('legacy cleanup is opt-in and limited to the retired model', async () => {
  const deleted = []
  const storage = {
    keys: async () => ['webllm/model', 'webllm/config', 'other'],
    open: async (name) => ({
      keys: async () =>
        ['0.6', '1.7', '4'].map((n) => ({
          url: 'https://huggingface.co/mlc-ai/Qwen3-' + n + 'B-q4f16_1-MLC/resolve/main/file',
        })),
      delete: (request) => deleted.push(name + ' ' + request.url),
    }),
  }
  const entries = await legacyEntries(storage)
  assert.equal(deleted.length, 0)
  await Promise.all(entries.map((remove) => remove()))
  assert.equal(deleted.length, 2)
  assert.ok(deleted.every((url) => url.includes('0.6B')))
})
