import test from 'node:test'
import assert from 'node:assert/strict'
import { createSocial } from '../src/ai/social.js'
const a = {
  name: 'あかり',
  action: 'sit',
  life: { goal: '手紙を書く' },
  memory: { private: 'プレイヤーとの内緒話' },
}
const b = { name: 'むぎ', action: 'walk' }
const context = { place: '噴水広場', period: '夜', player: 'テスト太郎' }

test('two friends react to actual utterances, take a pause and can go quiet', () => {
  const chat = createSocial({ random: () => 0 })
  const first = chat.start(a, b, context)
  assert.equal(first.speaker, b)
  const next = chat.next('あのアバターかわいいね')
  assert.equal(next.speaker, a)
  assert.match(next.messages.at(-1).content, /あのアバター/)
  assert.ok(next.delay > first.delay)
  assert.equal(chat.next('私も気になる'), null)
  const fresh = chat.start(a, b, context)
  assert.equal(fresh.speaker, a)
  assert.doesNotMatch(JSON.stringify(fresh.messages), /あのアバター/)
})
test('the third turn can react to both earlier messages but never private visitor data', () => {
  const chat = createSocial({ random: () => 0.94 })
  const turns = [chat.start(a, b, context), chat.next('いまの見た？'), chat.next('ごめんよそ見してたｗ')]
  assert.deepEqual(
    turns.map((x) => x.speaker),
    [a, b, a],
  )
  const last = turns[2]
  assert.deepEqual(
    last.social.history.map((m) => m.content),
    ['いまの見た？', 'ごめんよそ見してたｗ'],
  )
  assert.ok(last.delay > turns[1].delay)
  for (const t of turns) {
    assert.match(t.messages.at(-1).content, /\/no_think$/)
    assert.doesNotMatch(JSON.stringify(t.messages), /手紙|内緒話|テスト太郎|切手/)
  }
  assert.equal(chat.next('えー'), null)
})
test('reset, empty replies and unknown players stop chatter', () => {
  const chat = createSocial()
  chat.start(a, b, context)
  chat.reset()
  assert.equal(chat.next('遅い返事'), null)
  assert.equal(chat.start(a, { name: '別人' }, context), null)
  chat.start(a, b, context)
  assert.equal(chat.next(' '), null)
  assert.equal(chat.next('続き'), null)
})
test('dance partners can discuss the actual track and their current steps', () => {
  const chat = createSocial({ random: () => 0.4 })
  const one = { name: 'ハル', action: 'dance', move: 5 },
    two = { name: 'ユズ', action: 'dance', move: 4 }
  const turn = chat.start(one, two, { place: 'Neon Club', track: 'TRANCE 02' })
  const input = turn.messages[0].content
  assert.match(input, /ブレイクダンス/)
  assert.match(input, /パラパラ/)
  assert.match(input, /TRANCE 02/)
  assert.equal(chat.start(one, two, context).speaker, two)
})
