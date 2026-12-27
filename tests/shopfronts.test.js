import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadModel } from '../tools/model.mjs'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) }
const { fronts } = await import('../src/shopfronts.js')

test('the eight shops of the north street have their own shape and keep the pavement clear', async () => {
  const build = readFileSync(new URL('../tools/build.mjs', import.meta.url), 'utf8')
  const outlines = new Set(), colours = new Set()
  assert.deepEqual(Object.keys(fronts).map(Number).sort((a, b) => a - b), [1, 8, 12, 13, 15, 17, 19, 20])
  for (const [index, { model, height, eaves, goods }] of Object.entries(fronts)) {
    assert(build.includes("'" + model + "'"), model)
    const area = new Map(), grid = Array(13).fill(0)
    let top = 0
    for (const { color, mm } of await loadModel('front-' + model)) {
      area.set(color, (area.get(color) ?? 0) + mm.length)
      for (let i = 0; i < mm.length; i += 3) {
        const [x, y, z] = [0, 1, 2].map(j => mm[i + j] / 1000), at = model + ' ' + [x, y, z]
        top = Math.max(top, y)
        assert(Math.abs(x) < 3.62 && z > -6.2 && z < 1.4 && y > -.05, at)
        const column = Math.round((x + 3) * 2)
        if (grid[column] != null && z > -1.5) grid[column] = Math.max(grid[column], y)
        // Walking height: only the item with its own collision stands in the street.
        if (y < 1.9 && z > .34 && !(goods && y < .12)) assert(goods ? goods.some(([u, v, w, d, h]) => Math.abs(x - u) < w / 2 + .06 && Math.abs(z - v) < d / 2 + .06 && y < h + .25) : Math.hypot(x - 2.72, z - .76) < .47, at)
        // Everything that hangs over the street leaves room for heads.
        if (z > .45 && y > 1.9) assert(y > 1.95, at)
      }
    }
    assert(top >= height - .1 && Math.max(...grid) >= height - 1.8, model)
    assert(eaves.length && eaves.every(([, v, , d]) => v + d / 2 < 1.61), 'the door stays outside the eaves')
    outlines.add(grid.map(v => v.toFixed(1)).join())
    colours.add([...area].sort((a, b) => b[1] - a[1]).slice(0, 4).map(v => v[0]).sort().join())
  }
  assert.equal(outlines.size, 8)
  assert.equal(colours.size, 8)
})
