import assert from 'node:assert/strict'
import test from 'node:test'
import { captureHint } from '../src/capture-hint.js'

const permissions = (blocked) => ({
  query: async ({ name }) => ({ state: name === blocked ? 'denied' : 'granted' }),
})

test('both microphone and camera broadcasts need microphone permission', async () => {
  for (const camera of [false, true]) {
    const hint = await captureHint({ name: 'NotAllowedError' }, camera, permissions('microphone'))
    assert.match(hint, /^マイクの使用が許可/)
    assert.match(hint, /再読み込み/)
    assert.doesNotMatch(hint, /音声だけなら/)
  }
})

test('camera refusal with a usable microphone suggests explicit audio-only start', async () => {
  const hint = await captureHint({ name: 'NotAllowedError' }, true, permissions('camera'))
  assert.match(hint, /^カメラの使用が許可/)
  assert.match(hint, /音声配信開始/)
})

test('permission query failure does not hide the original capture problem', async () => {
  const unsupported = { query: async () => { throw new TypeError() } }
  const hint = await captureHint({ name: 'NotAllowedError' }, true, unsupported)
  assert.match(hint, /マイクとカメラの使用が許可/)
})

test('missing hardware and device contention give different guidance', async () => {
  assert.match(await captureHint({ name: 'NotFoundError' }, false), /マイクが見つかりません/)
  assert.match(await captureHint({ name: 'NotFoundError' }, true), /音声配信開始/)
  assert.match(await captureHint({ name: 'NotReadableError' }, false), /使用中のアプリ/)
})
