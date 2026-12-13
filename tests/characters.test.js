import test from 'node:test'
import assert from 'node:assert/strict'
import { characters, avatarKey, avatarIndex, restoreAvatar, rememberAvatar } from '../src/characters.js'
import { npcs, indoorAvatar } from '../src/actors.js'
import { visits } from '../src/ai/neighbors.js'

test('the AA and animal rosters have stable distinct keys and names', () => {
  assert.equal(characters.filter((c) => c.group === 'aa').length, 12)
  assert.equal(characters.filter((c) => c.group === 'animals').length, 8)
  assert.equal(characters.filter((c) => c.group === 'items').length, 4)
  for (const prop of ['key', 'name'])
    assert.equal(new Set(characters.map((c) => c[prop])).size, characters.length)
  characters.forEach(({ key }, i) => assert.equal(avatarIndex(key), i))
  assert.equal(avatarIndex('removed'), 0)
  assert.equal(avatarIndex('__proto__'), 0)
})
test('all 24 choices can be remembered, and blocked or stale storage is safe', () => {
  const values = new Map()
  try {
    globalThis.localStorage = { getItem: (k) => values.get(k), setItem: (k, v) => values.set(k, v) }
    for (let i = 0; i < characters.length; i++) {
      rememberAvatar(i)
      assert.equal(values.get(avatarKey), characters[i].key)
      assert.equal(restoreAvatar(), i)
    }
    values.set(avatarKey, 'old')
    assert.equal(restoreAvatar(), 0)
    globalThis.localStorage = {
      getItem() {
        throw Error('blocked')
      },
      setItem() {
        throw Error('blocked')
      },
    }
    rememberAvatar(1)
    assert.equal(restoreAvatar(), 0)
  } finally {
    delete globalThis.localStorage
  }
})
test('the residents have distinct looks and keep their appearance as visitors', () => {
  const chosen = new Set(npcs.filter((p) => !p.hidden).map((p) => p.avatar))
  for (const [name, [guest]] of Object.entries(visits)) {
    assert.notEqual(indoorAvatar(name), indoorAvatar(guest))
    chosen.add(indoorAvatar(name))
  }
  assert.equal(chosen.size, 23)
  for (const key of ['apple', 'snow', 'noel', 'holly']) assert.ok(chosen.has(avatarIndex(key)))
  assert.equal(npcs.find((p) => p.name === 'あかり').avatar, 1)
})
