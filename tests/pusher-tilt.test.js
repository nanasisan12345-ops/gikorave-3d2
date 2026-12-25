import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Pusher } from '../src/pusher.js'
import { Tilt, tilt } from '../src/pusher-tilt.js'
import { purse } from '../src/wallet.js'

const seeded = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) } }
const t0 = 1766600000000

test('tilt: a few shoves pass, then a warning, then the machine is closed for a while', () => {
  for (let seed = 1; seed < 40; seed++) {
    const t = new Tilt(null, t0, seeded(seed))
    let now = t0, n = 0, e
    const until = word => { n = 0; do { e = t.shove(now += 600); n++ } while (e !== word && n < 20); return n }
    const first = until('alarm')
    assert(first >= 4 && first <= 5, 'alarm after ' + first)
    assert.equal(t.left(now), 0, 'a warning closes nothing')
    const more = until('out')
    assert(more >= 2 && more <= 3, 'closed after ' + more + ' more')
    assert.equal(t.left(now), tilt.rest)
    assert.equal(t.left(now + tilt.rest * 1000), 0)
    // The second time begins from the start.
    now += tilt.rest * 1000
    assert(until('alarm') >= 4)
  }
})

test('tilt: patience comes back, the warning is forgotten in the end', () => {
  const t = new Tilt(null, t0, seeded(3))
  let now = t0
  for (let i = 0; i < 40; i++) assert.notEqual(t.shove(now += tilt.calm * 1000), 'alarm', 'one shove now and then is overlooked')
  while (t.shove(now += 500) !== 'alarm');
  assert.equal(t.shove(now += tilt.memory * 1000), '', 'long after the warning')
  while (t.shove(now += 500) !== 'alarm');
  assert.equal(t.left(now), 0)
})

test('tilt: leaving and coming back changes nothing, damaged notes never close the machine for long', () => {
  const db = store(), t = new Tilt(null, t0, seeded(5))
  let now = t0, e
  do e = t.shove(now += 500); while (e !== 'out')
  purse(db, 'a').keep('tilt', t.save())
  const again = new Tilt(purse(db, 'a').tilt, now)
  assert.deepEqual(again.save(), t.save())
  assert.equal(again.left(now + 1000), tilt.rest - 1)
  for (const bad of [{ shut: 9e15 }, { shut: 'x', heat: NaN }, { heat: 1e9, limit: -4 }, { warned: Infinity }, 7]) {
    const b = new Tilt(bad, t0)
    assert(b.left(t0) <= tilt.rest)
    assert(b.limit > 0 && b.heat <= 9)
  }
})

test('a shove loosens a few small medals at the edge, never the great one', () => {
  let won = 0, shoves = 0, most = 0
  for (let seed = 1; seed <= 3; seed++) {
    // The first field is one of the machine itself: its great medal lies close to the edge.
    const p = new Pusher(seeded(seed === 1 ? 1009 : seed * 977))
    for (let k = 0; k < 4; k++) {
      p.shove(k % 2 ? 1 : -1)
      assert(p.items.every(m => !m.big || !m.sz && !m.sx), 'the great medal stays')
      let got = 0
      for (let i = 0; i < 190; i++) { const e = p.step(1 / 60); got += e.won; assert.equal(e.giants, 0, 'the great medal stays up') }
      won += got; shoves++; most = Math.max(most, got)
    }
    for (const m of p.items) assert(Number.isFinite(m.x + m.y + m.z))
  }
  assert(won / shoves > .3 && won / shoves < 4.5, 'medals per shove ' + won / shoves)
  assert(most <= 12, 'at once ' + most)
})

test('the trick is told nowhere on the screen before the alarm', () => {
  const rules = readFileSync(new URL('../src/pusher-game.js', import.meta.url), 'utf8').match(/function rules\(\) \{[\s\S]*?\n  \}/)[0]
  assert(!/揺|Shift/.test(rules))
  assert(!/揺ら/.test(readFileSync(new URL('../README.md', import.meta.url), 'utf8')))
})
