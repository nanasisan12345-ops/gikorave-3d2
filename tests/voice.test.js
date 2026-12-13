import test from 'node:test'
import assert from 'node:assert/strict'
import { akari } from '../src/ai/profile.js'
import { messages, cleanReply, resident } from '../src/ai/model.js'

const player = { name: 'うみ', action: 'dance' }

test('the resident prompt follows the current purpose, mood, activity and time of day', () => {
  assert.equal(resident, akari.name)
  for (const period of ['昼', '夕方', '夜']) {
    const input = messages('何してる？', player, '開発局通り', period, [], {
      action: 'sit',
      life: { goal: '絵はがきを書く', mood: 'そわそわ' },
    })
    const prompt = input[0].content
    for (const fact of [akari.name, 'アバターを動かして遊ぶ', 'うみさんで、踊っている', '座っている', period])
      assert.ok(prompt.includes(fact), fact)
    assert.doesNotMatch(prompt, /手紙|はがき|切手/)
    const usual = messages('いつもどんな友達といるの？', player, '通り', period, [])[0].content
    assert.ok(
      messages('気分は？', player, '通り', period, [], {
        action: 'sit',
        life: { mood: 'そわそわ' },
      })[0].content.includes('そわそわ'),
    )
    assert.ok(akari.friends.every((name) => usual.includes(name)))
    assert.ok(!prompt.includes('むぎ'))
    assert.deepEqual(input.at(-1), { role: 'user', content: '何してる？ /no_think' })
  }
})

test('details are selected as context only and a different profile does not inherit the resident identity', () => {
  const question = 'むぎとは何して遊ぶの？'
  const ask = (profile) => messages(question, player, '噴水広場', '夕方', [], { profile })[0].content
  const own = ask(akari)
  assert.match(own, /スクショ/)
  assert.doesNotMatch(own, /二枚ずつ買う|はがき/)
  const another = ask({ ...akari, name: '別人', details: [], friends: ['しずく'] })
  assert.doesNotMatch(another, /あかり|むぎ|石段を一緒に数えた/)
  assert.match(another, /あなたは別人/)
})

test('a self-initiated exchange addresses the actual person and carries no unrelated user text', () => {
  const input = messages('無関係な入力', player, '噴水広場', '夜', [], {
    initiate: 'npc',
    partner: 'しずく',
    topic: '水の音について',
    style: '短いひと言だけ',
  })
  assert.match(input[0].content, /友達のしずく/)
  assert.match(input[0].content, /短いひと言だけ/)
  assert.match(input.at(-1).content, /しずく.*話しかけて.*水の音/)
  assert.doesNotMatch(JSON.stringify(input), /無関係な入力|うみさん/)
  const greeting = messages('', player, '高台', '昼', [], { initiate: 'player' })
  assert.match(greeting.at(-1).content, /うみ.*話しかけて/)
})

test('accepts brief reactions, removes speaker labels and rejects duplicated or multi-speaker output', () => {
  const history = [{ role: 'assistant', content: 'そっか。' }]
  assert.equal(cleanReply('あかり：「うん」'), 'うん')
  assert.equal(cleanReply('しずく：うん。', { name: 'しずく' }), 'うん。')
  assert.equal(cleanReply('あかり：そっか。', akari, history), '')
  assert.equal(cleanReply('あかり：やっほ。\nしずく：またね。'), '')
  assert.equal(cleanReply('あかり：<think>見せない</think>あ、そうだ！'), 'あ、そうだ！')
  assert.equal(cleanReply('うん。うん。ちょっと待って。あれ？まだ？'), 'うん。ちょっと待って。あれ？')
})
