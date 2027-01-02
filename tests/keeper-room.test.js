import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as plan from '../src/keeper-room-plan.js'
import { keepRoom } from '../src/keep.js'
import { rooms } from '../src/room-list.js'

const inside = ([x0, x1, y0, y1], x, y, r) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r
const free = (list, x, y, r = .32) => !list.some(b => inside(b, x, y, r))

test('one can stand where one arrives, and beside every seat of the keeper\'s room', () => {
  assert.ok(free(plan.boxes, plan.start.x, plan.start.y))
  for (const s of plan.seats) if (s.by) assert.ok(free(plan.boxes, ...s.by), s.kind)
  const { stairs, loft } = plan
  assert.ok(free(plan.boxes, stairs.x0 - .35, (stairs.y0 + stairs.y1) / 2), 'the foot of the stairs')
  assert.ok(free(plan.upBoxes, loft.x + .44, stairs.y1 - .16), 'their head')
  assert.ok(loft.z > 2.3 && plan.size.h - loft.z > 2.3, 'one can stand under the loft and on it')
  // A ship's stairs: between 50 and 70 degrees, as they are built (SHOP_REFERENCES.md).
  const slope = Math.atan2(loft.z, stairs.x1 - stairs.x0) * 180 / Math.PI
  assert.ok(slope >= 50 && slope <= 70, String(slope))
})

test('no door of the town leads to the keeper\'s room, only the town server lets somebody in', async () => {
  assert.ok(!rooms.some(r => /管理人/.test(r.name) || r.id === 'keeper' || r.id === keepRoom))
  const main = await readFile('src/main.js', 'utf8')
  // The room is built in one place, and that is called in one place: when the server has said yes.
  assert.equal(main.match(/keeperRoom\(/g).length, 1)
  assert.equal(main.match(/intoKeeperRoom\(/g).length, 2)
  assert.match(main, /keep: \{ welcome: m => intoKeeperRoom\(m\)/)
})

test('the model of the keeper\'s room is whole', async () => {
  const b = await readFile('assets/keeper/room.bin'), long = b.readUInt32LE(0), about = JSON.parse(b.subarray(4, 4 + long)), base = 4 + long
  assert.equal(about.sets.length, 6)
  assert.equal(about.reach.length, 7)
  for (const name of ['room', 'pics']) {
    const p = about[name], n = p.corners
    for (const [list, size] of [['place', 6], ['normal', 3], ['kind', 1], ['light', 8]]) assert.equal(p[list][1], n * size, name + ' ' + list)
    const from = b.byteOffset + base + p.index[0], index = new Uint32Array(b.buffer.slice(from, from + p.index[1]))
    assert.equal(index.length % 3, 0)
    assert.ok(index.every(i => i < n), name)
    assert.ok(b.subarray(base + p.kind[0], base + p.kind[0] + n).every(k => k < about.finish.length))
  }
  // Fur grows on corners that exist, and only on what has some.
  const from = b.byteOffset + base + about.fur.index[0], hairy = new Uint32Array(b.buffer.slice(from, from + about.fur.index[1]))
  const kinds = b.subarray(base + about.room.kind[0], base + about.room.kind[0] + about.room.corners)
  assert.ok(hairy.length > 0 && hairy.length % 3 === 0)
  assert.ok(hairy.every(i => i < about.room.corners && about.fur.long[about.finish[kinds[i]][0]] > 0))
  // Rich, but not without end: it is drawn together with the town in the window, and the fur sixteen times.
  assert.ok(about.room.index[1] / 12 < 1000000)
  assert.ok(hairy.length / 3 * 16 < 650000)
})
