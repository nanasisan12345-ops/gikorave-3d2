import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera, Vector3 } from 'three'
import { english } from '../src/english.js'

const kept = new Map()
globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }
const { createEyes, eyeHeight, lensOf, most, throughEyes } = await import('../src/first-person.js')
const source = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')

test('the usual view comes first; the choice is kept for the next visit', () => {
  const eyes = createEyes()
  assert.equal(eyes.on, false)
  assert.equal(eyes.toggle(), true)
  assert.equal(createEyes().on, true)
  eyes.toggle()
  assert.equal(createEyes().on, false)
})

test('walking and sitting are seen with one\'s own eyes; whatever shows the figure keeps the usual view', () => {
  const at = more => throughEyes({ action: 'idle', ...more })
  for (const more of [{}, { action: 'walk' }, { action: 'sit' }, { action: 'sit', seat: { slot: { kind: 'ベンチ' } } }]) assert.equal(at(more), true, JSON.stringify(more))
  for (const more of [{ action: 'dance' }, { swim: 1 }, { swim: 2 }, { bike: 3 }, { behind: {} }, { front: {} }, { ticket: {} }, { activity: { kind: 'wheel' } }, { gallery: true }, { dj: true }, { photo: {} },
    { seat: { slot: { kind: '湯船' } } }, { seat: { slot: { kind: '専用の湯' } } }, { seat: { slot: { kind: 'ベッド', recline: true } } }, { seat: { slot: { kind: 'ゴンドラ', ride: true } } }]) assert.equal(at(more), false, JSON.stringify(more))
})

test('the eye stands over the feet, looks where the usual view looked, and never leans', () => {
  const eyes = createEyes(), camera = new PerspectiveCamera(), to = new Vector3()
  eyes.place(camera, { x: 3, y: 1, z: -4, yaw: .7 }, 0, true)
  assert.deepEqual(camera.position.toArray(), [3, 1 + eyeHeight.stand, -4])
  camera.getWorldDirection(to)
  assert.ok(Math.abs(Math.atan2(-to.x, -to.z) - .7) < 1e-6)
  assert.equal(camera.rotation.z, 0)
  // Up to the sky and down to the feet, but never over the head.
  eyes.tilt(-9); assert.equal(eyes.pitch, -most)
  eyes.place(camera, { x: 3, y: 1, z: -4, yaw: .7 }, 0, true)
  assert.ok(camera.getWorldDirection(to).y > .9)
  eyes.tilt(9); assert.equal(eyes.pitch, most)
  // Sitting down takes its time.
  eyes.place(camera, { x: 3, y: 1, z: -4, yaw: .7, sitting: true }, .016, false)
  assert.ok(camera.position.y < 1 + eyeHeight.stand && camera.position.y > 1 + eyeHeight.sit)
  assert.ok(lensOf(.46) > lensOf(1.6))
})

test('walls and furniture right before one\'s own eyes stay whole', () => {
  assert.match(source('art.js'), /if\(cutNear>\.5 && !isOrthographic && gl_FragCoord\.w>\.63\)/)
  const finish = source('hotel-finish.js')
  for (const line of finish.split('\n')) if (/length\(vViewPosition\)<[^;]*discard/.test(line) || /fin\.w>\.5/.test(line)) assert.match(line, /nearGoes>\.5&&/, line.trim().slice(0, 80))
  assert.match(source('main.js'), /cutNear\.value = own \? 0 : 1/)
})

test('a button and a key, in both languages', () => {
  assert.match(source('index.html'), /<button id="ownView" data-icon="eye"/)
  assert.match(source('main.js'), /KeyT: 'ownView'/)
  for (const s of ['1人称に切り替え', '目のボタン', '目のボタン / T', '1人称で見る', '1人称で見る（T）', 'いつもの見え方に戻す', 'いつもの見え方に戻す（T）', 'いつもの見え方に戻しました', '1人称にしました。同じボタンで戻せます', '歩くときと座っているときに、1人称になります']) assert.notEqual(english(s), s)
})
