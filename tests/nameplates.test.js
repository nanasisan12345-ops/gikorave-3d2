import test from 'node:test'
import assert from 'node:assert/strict'
import { headRow, showNames } from '../src/nameplates.js'

test('the first opaque head pixel scales with the source and is measured once', () => {
  const data = new Uint8ClampedArray(8 * 20 * 4)
  data[3] = 5
  data[8 * 12 * 4 + 3] = 255
  const drawing = { width: 8, height: 448, getContext: () => ({ getImageData: () => ({ data }) }) }
  assert.equal(headRow('example', drawing), 6)
  assert.equal(headRow('example', null), 6)
})

test('names stay on their anchors, with priority for the player and active speakers', () => {
  const make = (x, distance, me = false, talking = false) => ({
    x, y: 200, me, talking, distance,
    nam: { textContent: 'すず', style: {} },
    tag: { style: {}, hidden: true, classList: { contains: () => !me } },
    bubble: { style: {}, hidden: true },
  })
  const me = make(90, 6, true)
  const close = make(100, 3, false, true)
  const speaker = make(240, 10, false, true)
  const crowd = make(228, 4)
  const distant = make(360, 14)
  showNames([crowd, close, distant, speaker, me], 400)
  assert.equal(me.tag.hidden, false)
  assert.equal(close.tag.hidden, true)
  assert.equal(crowd.tag.hidden, true)
  assert.equal(speaker.bubble.hidden, false)
  assert.match(speaker.tag.style.transform, /^translate\(240px,200px\)/)
  assert.ok(Number(distant.tag.style.opacity) < 1)
  speaker.talking = false
  const anchor = speaker.tag.style.transform.split(' scale')[0]
  showNames([speaker], 400)
  assert.equal(speaker.tag.style.transform.split(' scale')[0], anchor)
  assert.equal(speaker.bubble.hidden, true)
})
