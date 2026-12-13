import test from 'node:test'
import assert from 'node:assert/strict'
import { localChat } from '../src/chat.js'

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
