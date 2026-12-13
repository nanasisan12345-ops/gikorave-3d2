import test from 'node:test'
import assert from 'node:assert/strict'
import { createSocial } from '../src/ai/social.js'

const akari = { name: 'あかり', life: { mood: 'うきうき' }, memory: { last: 'プレイヤーとの内緒話' } }
const mugi = { name: 'むぎ' }
const shizuku = { name: 'しずく' }
const context = { place: '噴水広場', period: '夕方', player: 'テスト太郎' }

test('neighbors initiate, answer each other and let a conversation lapse', () => {
  const social = createSocial({ random: () => 0 })
  const first = social.start(akari, mugi, context)
  assert.equal(first.speaker, mugi)
  assert.match(first.render(3), /石段.*段数.*私だけ/)
  const reply = social.next(first.render(3))
  assert.equal(reply.speaker, akari)
  assert.match(reply.messages[0].content, /あかり.*うきうき/)
  assert.ok(reply.messages.at(-1).content.includes(first.render(3)))
  assert.match(reply.render(1), /^私も。.*猫/)
  assert.match(reply.render(2), /一段増えた/)
  assert.match(reply.render(3), /交代で数え/)
  assert.ok(reply.delay > first.delay)
  assert.equal(social.next(reply.render(1)), null)
  const later = social.start(akari, mugi, context)
  assert.doesNotMatch(later.render(1), /石段/)
})

test('the third speaker can pick up the reply, digress or acknowledge it without leaking other chats', () => {
  const social = createSocial({ random: () => 0.94 })
  const a = social.start(akari, shizuku, context)
  const b = social.next(a.render(2))
  const c = social.next(b.render(3))
  assert.deepEqual([a.speaker, b.speaker, c.speaker], [akari, shizuku, akari])
  assert.match(a.render(2), /盆踊り.*左右/)
  assert.match(b.render(3), /手だけ/)
  assert.match(c.render(1), /いいね/)
  assert.match(c.render(2), /窓/)
  assert.ok(c.messages[1].content.includes(a.render(2)))
  assert.ok(c.messages[1].content.includes(b.render(3)))
  assert.ok(c.delay > b.delay)
  for (const turn of [a, b, c]) {
    assert.match(turn.messages.at(-1).content, /\/no_think$/)
    assert.equal(new Set([1, 2, 3].map(turn.render)).size, 3)
    assert.doesNotMatch(JSON.stringify(turn.messages), /内緒話|テスト太郎/)
  }
  assert.equal(social.next(c.render(1)), null)
})

test('reset and new encounters forget prior lines, unknown pairs stay quiet', () => {
  const social = createSocial()
  social.start(akari, mugi, context)
  social.next('さっき何段って言った？')
  const fresh = social.start(akari, shizuku, context)
  assert.doesNotMatch(JSON.stringify(fresh.messages), /何段/)
  social.reset()
  assert.equal(social.next('遅い返事。'), null)
  assert.equal(social.start(akari, { name: '別の人' }, context), null)
  social.start(akari, mugi, context)
  assert.equal(social.next(' '), null)
  assert.equal(social.next('再開しない'), null)
})

test('returning friends alternate speakers and can change from an anecdote to a question', () => {
  const a = { name: 'ハル', life: { goal: '跳ぶ' } },
    b = { name: 'ユズ', life: { goal: '盆踊りを練習する' } }
  const chat = createSocial({ random: () => 0.5 })
  const first = chat.start(a, b, context)
  assert.equal(first.speaker, a)
  assert.match(first.render(1), /ジャンプ/)
  const two = chat.next(first.render(1))
  assert.equal(two.speaker, b)
  assert.ok(two.messages[1].content.includes(first.render(1)))
  assert.equal(chat.start(a, b, context).speaker, b)
  const third = chat.start(b, a, context)
  assert.equal(third.speaker, a)
  assert.match(third.render(1), /ジャンプ合わせる？/)
  const response = chat.next(third.render(1))
  const ending = chat.next(response.render(2))
  assert.match(ending.render(1), /勝手に跳ぶ/)
  assert.equal(chat.next(ending.render(1)), null)
})
