import test from 'node:test'
import assert from 'node:assert/strict'
import { away, townAt, bridge, cable, cableColor } from '../src/far-town-plan.js'
import { galleryViews } from '../src/gallery.js'
import { lighthouseDeck } from '../src/town.js'

const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
const from = (x, z) => { const p = townAt(x, z); return { far: Math.hypot(p.x - x, p.z - z), dir: Math.atan2(p.x - x, p.z - z) } }
const { x, z } = lighthouseDeck

test('the far town lies across the open sea, away from the fireworks, the moon and the sunrise', () => {
  const { far, dir } = from(x, z)
  assert(Math.abs(far - away) < 1e-6)
  // Half of it is some thirty degrees wide.
  assert(turn(dir, galleryViews.fire.dir) > 2)
  for (const az of [-.103, -.211, -.103]) assert(turn(dir - .56, Math.atan2(1, az)) > .2, 'clear of the disc in the sky')
  assert(turn(dir, galleryViews.across.dir) < .2, 'the button turns towards it')
  // From the look-out on the hill it stands to the left of the fireworks over the bay.
  assert(turn(from(18.2, 3.3).dir, Math.atan2(64 - 18.2, 11 - 3.3)) > 1)
})

test('it stays far away and within sight wherever one stands', () => {
  for (const [px, pz] of [[18, 3], [24, -20], [-14, -14], [-33, -13], [-60, -33], [30, 40], [70, -40], [-22, 62]]) {
    const { far } = from(px, pz)
    assert(far > 180, `${px},${pz} ${far}`)
    // The camera sees 310 metres; the ridge behind the houses reaches 96 m aside and 72 m back.
    assert(Math.hypot(far + 60, 80) < 310, `${px},${pz} ${far}`)
  }
})

test('the lamps hang on the cables of the bridge', () => {
  const { x0, x1, t0, t1, high, deck } = bridge
  for (const t of [t0, t1]) for (const s of [-1e-6, 1e-6]) assert(Math.abs(cable(t + s) - high) < 1e-3)
  for (let v = x0; v <= x1; v += .5) assert(cable(v) > deck && cable(v) <= high + 1e-6)
  const day = Date.UTC(2026, 11, 28, 3), colors = ['春', '夏', '秋', '冬'].map(s => cableColor(s, day))
  assert.equal(new Set(colors).size, 4)
  assert(!colors.includes(cableColor('冬', Date.UTC(2026, 11, 26, 16))), 'the weekend has its own')
})
