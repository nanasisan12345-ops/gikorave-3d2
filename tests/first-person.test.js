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
  assert.deepEqual([eyes.on, eyes.mode], [false, 'usual'])
  eyes.choose('own')
  assert.deepEqual([createEyes().on, createEyes().mode], [true, 'own'])
  eyes.choose('fixed')
  assert.deepEqual([createEyes().on, createEyes().mode], [false, 'fixed'])
  eyes.choose('anything else')
  assert.equal(createEyes().mode, 'usual')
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
  assert.match(source('main.js'), /cutNear\.value = own \|\| fixed\.on \? 0 : 1/)
})

test('the view is chosen in the settings, in both languages, and nowhere else', () => {
  const main = source('main.js')
  assert.match(main, /display: viewHtml\(\) \+ picture\.html\(\)/)
  assert.doesNotMatch(source('index.html') + main, /['"]ownView['"]/)
  for (const s of ['見え方を変える（1人称・固定）', '設定の「画面」', '見え方', 'ふつう（後ろからついていく）', '1人称（自分の目の高さ）', '固定（画面は動かず、キャラだけ動く）', '変わるのは自分の画面だけです。自転車や泳ぎ、写真、ゲームの台などでは、その間だけ「ふつう」になります。']) {
    assert.ok(main.includes(s), s)
    assert.notEqual(english(s), s)
  }
})
