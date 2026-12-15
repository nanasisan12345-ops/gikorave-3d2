import test from 'node:test'
import assert from 'node:assert/strict'
import { localChat } from '../src/chat.js'
import { introduction, recentLines, smallTalk } from '../src/dialogue.js'

test('outdoor remarks vary with place, time and weather and expire separately per speaker', () => {
  let now = 5
  const memory = recentLines(() => now)
  const npc = { name: 'しずく', room: 'plaza', phase: 0 }
  const speak = () =>
    smallTalk(npc, { timeOfDay: '早朝', weather: '雨' }, (line) => memory.has(npc.name, line))
  const lines = []
  for (let i = 0; i < 6; i++) {
    const line = speak()
    assert.ok(line && !lines.includes(line))
    memory.add(npc.name, line)
    lines.push(line)
  }
  assert.match(lines.join(''), /時計塔/)
  assert.match(lines.join(''), /朝の町/)
  assert.match(lines.join(''), /雨/)
  assert.equal(speak(), null)
  assert.equal(memory.has('すず', lines[0]), false)
  now += 90
  assert.ok(speak())
  assert.match(introduction({ name: 'すず' }, '昼'), /こんにちは/)
  assert.match(introduction({ name: 'すず' }, '夜'), /こんばんは/)
})

test('chat cooldown uses elapsed time even when rendering stalls and preserves a blocked draft', (t) => {
  const rows = []
  const form = {}
  const input = {
    value: 'こんにちは',
    blur() {},
    reportValidity() {
      this.hint = this.validationMessage
    },
    setCustomValidity(text) {
      this.validationMessage = text
    },
  }
  const elements = {
    '#say': form,
    '#address': {},
    '#log': {
      children: rows,
      append(row) {
        rows.push(row)
      },
    },
    '#msg': input,
  }
  const original = globalThis.document
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  globalThis.document = {
    querySelector: (selector) => elements[selector],
    createElement: () => ({ dataset: {}, append() {} }),
    createTextNode: (text) => text,
  }
  let ms = 5000
  localChat(
    { name: 'ゲスト', room: 'street' },
    [{ name: 'あかり', room: 'plaza' }],
    () => 0,
    {},
    () => ms,
  )
  const submit = () => form.onsubmit({ preventDefault() {} })
  submit()
  assert.equal(rows.length, 1)
  input.value = '星の切手、覚えてる？'
  ms += 1799
  submit()
  assert.match(input.hint, /待って/)
  assert.equal(input.validationMessage, '')
  assert.equal(rows.length, 1)
  assert.equal(input.value, '星の切手、覚えてる？')
  ms += 1
  submit()
  assert.equal(rows.length, 2)
  assert.equal(input.value, '')
})

test('disabling AI while addressing an indoor visitor dismisses the absent speaker', (t) => {
  const original = globalThis.document
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  const address = {}
  const input = { value: '', focus() {}, blur() {} }
  const elements = { '#say': {}, '#address': address, '#log': {}, '#msg': input }
  globalThis.document = { querySelector: (s) => elements[s] }
  const player = { x: 0, z: -87, room: 'inside' }
  const visitor = { ...player, name: '文', visitor: true }
  const ai = { enabled: true, cancel() {} }
  const chat = localChat(player, [visitor], () => 1, ai)
  chat.select(visitor)
  assert.equal(address.hidden, false)
  ai.enabled = false
  visitor.hidden = true
  chat.tick(1)
  assert.equal(address.hidden, true)
})
