import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { loadModel } from '../tools/model.mjs'

globalThis.document ??= { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, width: 1 }) }) }) }
globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }) } }
const { townFronts, townShop } = await import('../src/townshops.js')
const { Kit } = await import('../src/art.js')
const { house } = await import('../src/houses.js')

const widths = {
  写真館: 6.45, 洋食ハトヤ: 6.45, めがね: 6.45, '喫茶☆銀河': 6.45, 宵待: 5.92, 交番: 5.92, 理髪店: 10.2, 白波: 10.2,
  カステラ: 5.88, 古書店: 5.88, 日用品店: 5.97, 和菓子: 5.97, 珈琲豆: 5.96, 星空シネマ: 5.96, レコード: 6.83, 開発局: 7.8,
  月見堂: 10.67, ラムネ: 7.6, 海風荘: 5.93, 青果店: 7.3, 風見亭: 7.3, 時計堂: 7.3, たこ焼き: 7.3, 緑の店: 7.3, 夕映え: 7.3,
}
const wide = name => widths[name] ?? 6.92
const record = () => {
  const g = { doors: [], blocks: [], roofs: [], posts: [], block: (...a) => g.blocks.push(a), overhead: (...a) => g.roofs.push(a), round: (...a) => g.posts.push(a) }
  const k = new Kit(new T.Scene())
  return { g, k }
}

test('all thirty-five town shops have their own shape and colours and leave the street free', async () => {
  const build = readFileSync(new URL('../tools/build.mjs', import.meta.url), 'utf8')
  const outlines = new Set(), colours = new Set(), models = new Set()
  assert.equal(Object.keys(townFronts).length, 35)
  for (const [name, { model, height, prop, eaves, sign }] of Object.entries(townFronts)) {
    assert(build.includes("'" + model + "'"), model)
    models.add(model)
    const half = wide(name) / 2, area = new Map(), grid = Array(13).fill(0), low = []
    let top = 0
    for (const { color, mm } of await loadModel('front-' + model)) {
      area.set(color, (area.get(color) ?? 0) + mm.length)
      for (let i = 0; i < mm.length; i += 3) {
        const [x, y, z] = [0, 1, 2].map(j => mm[i + j] / 1000), at = name + ' ' + [x, y, z]
        top = Math.max(top, y)
        assert(Math.abs(x) < half + .32 && z > -6.2 && z < 1.4 && y > -.05, at)
        const column = Math.round((x / half + 1) * 6)
        if (grid[column] != null && z > -1.5) grid[column] = Math.max(grid[column], y)
        if (y < 1.9 && z > .36) {
          low.push(x)
          assert(prop && Math.hypot(x - prop * (half - .68), z - .64) < .47, at)
        }
        if (z > .45 && y > 1.9) assert(y > 1.95, at)
      }
    }
    assert.equal(low.length > 0, !!prop, name + ' has a visible object wherever one can be bumped into')
    // The octopus and the observatory dome move, so they are models of their own (lively.js).
    assert(top >= height - ({ たこ焼き: 1.4, 天文堂: 2.6 }[name] ?? .1), name + ' ' + top)
    assert(eaves.every(([, v, , d, , base]) => v + d / 2 < 1.4 && base > 1.95), name)
    assert(sign[1] - sign[4] / 2 > 2.5 && Math.abs(sign[0]) + sign[3] / 2 < half, name)
    outlines.add(grid.map(v => v.toFixed(1)).join())
    colours.add([...area].sort((a, b) => b[1] - a[1]).slice(0, 4).map(v => v[0]).sort().join())
  }
  assert.equal(models.size, 35)
  assert.equal(outlines.size, 35)
  assert.equal(colours.size, 35)
})

test('a town shop keeps its door, body and pavement object together in every direction', () => {
  for (const yaw of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) for (const [name, shop] of Object.entries(townFronts)) {
    const { g, k } = record(), w = wide(name), out = new T.Vector3(0, 0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
    house(k, g, 10, 20, w, yaw, name, 0, 2)
    const [door] = g.doors, [body] = g.blocks
    assert.equal(g.doors.length, 1)
    assert(Math.abs(door.x - 10 - out.x * 4.05) < 1e-6 && Math.abs(door.z - 20 - out.z * 4.05) < 1e-6)
    assert.deepEqual(body.slice(0, 4).map(v => +v.toFixed(3)), Math.abs(out.x) > .5 ? [10, 20, 5.8, w] : [10, 20, w, 5.8])
    assert.equal(g.posts.length, shop.prop ? 1 : 0)
    // Local z = .64 in front of the wall, clear of the way in.
    for (const [x, z, r] of g.posts) {
      assert(Math.abs((x - 10) * out.x + (z - 20) * out.z - 3.54) < 1e-6)
      assert(Math.hypot(x - door.x, z - door.z) > 1.2 + r)
    }
    for (const [x, z] of g.roofs) assert((x - 10) * out.x + (z - 20) * out.z > 2.8, name)
  }
  assert.equal(typeof townShop, 'function')
})
