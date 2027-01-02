import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { calm, createFingers, hurry, pair, reach, slop } from '../src/touch.js'
import { createSteering } from '../src/steering.js'
import { english } from '../src/english.js'

const W = 400
function hand({ walks = true, closer = true } = {}) {
  const did = { looks: [], zoom: 1, taps: [] }, may = { walks, closer }
  const f = createFingers({ walks: () => may.walks, closer: () => may.closer, look: (x, y) => did.looks.push([x, y]), zoom: r => did.zoom *= r, tap: (x, y) => did.taps.push([x, y]) })
  return { f, did, may, down: (id, x, y, t = 0) => f.down(id, x, y, t, W) }
}

test('the left half walks with a stick where the finger lies, the right half looks around', () => {
  const { f, did, down } = hand()
  down(1, 90, 500)
  f.move(1, 90, 495)
  assert.equal(f.stick.on, false)
  f.move(1, 90, 460)
  assert.deepEqual([f.stick.on, f.stick.x, f.stick.y, f.stick.at], [true, 0, -1, [90, 500]])
  f.move(1, 130, 500)
  assert.deepEqual([f.stick.x, f.stick.y], [1, 0])
  f.up(1)
  assert.deepEqual([f.stick.on, f.stick.x, f.stick.y, f.busy], [false, 0, 0, false])
  down(2, 300, 500)
  f.move(2, 320, 500)
  f.move(2, 350, 510)
  assert.deepEqual(did.looks, [[30, 10]])
  assert.equal(f.stick.on, false)
  f.up(2)
  assert.deepEqual(did.taps, [])
})

test('both thumbs work at once, and neither of them zooms', () => {
  const { f, did, down } = hand()
  down(1, 90, 500); f.move(1, 90, 450)
  down(2, 300, 500, 20); f.move(2, 330, 500); f.move(2, 340, 500)
  assert.equal(did.looks.length, 1)
  assert.equal(f.stick.y, -1)
  f.up(2)
  assert.equal(f.stick.y, -1)
  // The other way round: first looking, then walking.
  f.up(1)
  down(3, 300, 500); f.move(3, 330, 500); down(4, 90, 500, 900); f.move(4, 90, 450)
  assert.equal(f.stick.y, -1)
  assert.equal(did.zoom, 1)
  // A thumb that rests on the left does not turn the other one into a zoom.
  f.up(3); f.up(4)
  down(5, 90, 500, 0); down(6, 300, 500, pair + 1); f.move(6, 340, 500); f.move(5, 90, 450)
  assert.deepEqual([did.zoom, f.stick.y], [1, -1])
})

test('two fingers zoom, and the one that stays does nothing more', () => {
  const { f, did, down } = hand()
  down(1, 150, 500); down(2, 250, 500, 30)
  f.move(1, 100, 500); f.move(2, 300, 500)
  assert.ok(Math.abs(did.zoom - .5) < 1e-9)
  f.up(1)
  f.move(2, 100, 300)
  f.up(2)
  assert.deepEqual([did.looks, did.taps, f.stick.on], [[], [], false])
  // Two fingers on the same side are two fingers as well, also later.
  down(3, 300, 500); f.move(3, 330, 500); down(4, 300, 300, 2000); f.move(4, 300, 200)
  assert.ok(did.zoom < .5)
})

test('a tap is a tap, even with a finger that shakes; not while the stick walks', () => {
  const { f, did, down } = hand()
  down(1, 90, 500); f.move(1, 90 + slop - 1, 500); f.up(1)
  assert.deepEqual(did.taps, [[90 + slop - 1, 500]])
  down(1, 90, 500); f.move(1, 90, 450); down(2, 300, 500, 400); f.up(2); f.up(1)
  assert.equal(did.taps.length, 1)
  down(3, 300, 500); f.cancel(3)
  assert.equal(did.taps.length, 1)
})

test('where one cannot walk by oneself the left looks around too', () => {
  const { f, did, down } = hand({ walks: false, closer: false })
  down(1, 90, 500); f.move(1, 110, 500); f.move(1, 130, 500)
  assert.deepEqual([did.looks, f.stick.on, f.shown(999)], [[[20, 0]], false, null])
  down(2, 300, 500, 30); f.move(2, 380, 500)
  assert.equal(did.zoom, 1)
})

test('the foot follows a finger that goes far, so that turning back is felt at once', () => {
  const { f, down } = hand()
  down(1, 90, 600); f.move(1, 90, 300)
  assert.ok(Math.abs(f.stick.at[1] - 300 - reach * 1.5) < 1e-9)
  f.move(1, 90, 300 + reach * 1.5 + 20)
  assert.equal(f.stick.y, 1)
})

test('pushed all the way one hurries, until the finger is clearly back', () => {
  const { f, down } = hand(), at = d => { f.move(1, 90, 500 - d); return f.stick.run }
  down(1, 90, 500)
  assert.deepEqual([at(30), at(reach), at(hurry - 1), at(hurry + 1), at(calm + 1), at(calm - 1), at(hurry - 1)], [false, false, false, true, true, false, false])
  at(hurry + 5)
  assert.equal(f.shown(0).run, true)
  f.up(1)
  assert.equal(f.stick.run, false)
  down(2, 300, 500); f.move(2, 300, 300)
  assert.equal(f.stick.run, false)
})

test('two fingers never enlarge the page itself, and no field is so small that an iPhone does it', () => {
  const read = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')
  assert.match(read('style.css'), /html \{ touch-action: pan-x pan-y; \}/)
  assert.match(read('style.css'), /@media \(pointer: coarse\) \{ :is\(input:not\([^{]+textarea, select\) \{ font-size: 16px !important; \} \}/)
  assert.match(read('main.js'), /if \(phone\) document\.addEventListener\('gesturestart', e => e\.preventDefault\(\), \{ passive: false \}\)/)
})

test('something else begins: the walk is over until the finger is put down again; a passage keeps it', () => {
  const { f, down } = hand()
  down(1, 90, 500); f.move(1, 90, 450)
  const id = f.keep()
  f.still()
  assert.equal(f.stick.on, false)
  f.resume(id)
  assert.equal(f.stick.y, -1)
  f.still()
  f.move(1, 90, 400)
  assert.equal(f.stick.on, false)
  f.up(1)
  f.resume(1)
  assert.equal(f.stick.on, false)
})

test('a stick keeps its heading while the camera steps aside, and looks at the picture again when it is turned', () => {
  const { f, down } = hand(), steer = createSteering(), go = shown => steer(f.stick.x, f.stick.y, 0, shown, f.stick.turn), near = (a, x, z) => assert.ok(Math.hypot(a.x - x, a.z - z) < 1e-9, JSON.stringify(a))
  down(1, 90, 500); f.move(1, 90, 450)
  near(go(0), 0, -1)
  near(go(1.5), 0, -1)
  f.move(1, 100, 450)
  const a = go(1.5)
  assert.ok(a.z < -.9)
  f.move(1, 140, 500)
  near(go(1.5), Math.cos(1.5), -Math.sin(1.5))
})

test('only a phone has the stick, and what is written about it is in English too', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  assert.match(main, /const phone = matchMedia\('\(pointer: coarse\)'\)\.matches/)
  assert.match(main, /const byFinger = e => fingers && e\.pointerType === 'touch'/)
  for (const s of ['左をなぞると歩く', '右をなぞると見回す', 'スティックで歩く', 'スティックを大きく倒す', '画面の左半分をなぞると歩き、大きく倒すと早歩き。右半分をなぞると見回します。オフにすると、歩くのは地面のタップだけになります。']) assert.notEqual(english(s), s)
})
