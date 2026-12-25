import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { flow, towers, wall, windows } = await import('../src/club-mural.js')
const { clubBounds } = await import('../src/night-light.js')

test('club mural: stays on the outside of the back wall, between the pilasters', () => {
  assert(wall.x <= -21.16 && wall.x - wall.deep > clubBounds.x0, 'outside, and within the part that keeps its own light')
  assert(wall.right <= 5.445 && wall.left >= -5.445 && wall.high < 5.405)
  for (let x = wall.left; x <= wall.right; x += .1) assert(flow(x) > 1.9 && flow(x) < 4.4)
})

test('club mural: every window lies on its house, page and model use the same shapes', async () => {
  for (const w of windows) {
    const { x, h } = towers[w.tower]
    assert(Math.abs(w.x - x) < .15 && w.y > wall.low + .1 && w.y + .05 < h, w.tower + ' ' + w.y)
    assert(w.level > 0 && w.level <= 1)
  }
  const model = await readFile(new URL('../tools/blender/mural.py', import.meta.url), 'utf8')
  assert(model.includes('3.02+.46*sin(x*.98+.55)+.14*sin(x*2.3)'))
  assert(model.includes('.72+.50*abs(sin(i*1.7+.3))+.42*abs(sin(i*.62+1))'))
})
