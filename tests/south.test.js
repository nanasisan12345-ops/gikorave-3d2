import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Path2D = class {}
globalThis.document = {
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }) }),
}
const { T, Kit } = await import('../src/art.js')
const { Ground, places } = await import('../src/town.js')
const { town } = await import('../src/plaza.js')
const { southStreet } = await import('../src/south-street.js')
const { lane, south, plots, plotSize, bankSite, isSouth, seesEast } = await import('../src/south-plan.js')
const { queue, machines, ticketStand } = await import('../src/bank-hall.js')
const { originRoom } = await import('../src/origin-rooms.js')
const { rooms, streetExit } = await import('../src/room-list.js')
const { loadModel } = await import('../tools/model.mjs')

const root = new T.Group(), g = new Ground(), k = new Kit(root)
town(k, g, root)
const before = g.doors.length, seats = g.seats.length, { floors, tick } = southStreet(k, g, root)
const way = (from, to) => { const r = g.route(from, to), end = r.at(-1); return !!end && Math.hypot(end.x - to.x, end.z - to.z) < .4 && r.every(p => g.can(p.x, p.z, .3)) }

test('the green shop keeps its number, and the newest doors are the bank and the bowling hall', () => {
  const names = g.doors.map(d => d.name)
  assert.equal(names.indexOf('緑の店') - names.indexOf('たこ焼き'), 1)
  assert.equal(names.indexOf('夕映え') - names.indexOf('緑の店'), 1)
  assert.equal(names.indexOf('緑の店'), 32)
  assert.equal(g.doors.length, before + 2)
  assert.deepEqual(g.doors.slice(-2).map(d => d.index), [33, 40])
  assert.equal(streetExit(33, g.doors), g.doors.at(-2))
  assert.equal(streetExit(40, g.doors), g.doors.at(-1))
  assert.equal(rooms[40].name, 'しおさいボウル')
  assert.equal(rooms[33].name, '銀行')
  assert.ok(g.seats.length > seats)
  assert.equal(floors.length, 2)
})

test('the lane and the whole south street can be walked, the plots and yards cannot', () => {
  const start = places[0], [bank, bowl] = g.doors.slice(-2), green = g.doors.find(d => d.name === '緑の店')
  for (const to of [bank, bowl, green, { x: 9.7, z: 62.4 }, { x: -38, z: 62 }, { x: -23.5, z: 52 }]) {
    assert.ok(way(start, to), JSON.stringify(to))
    assert.ok(way(to, start), JSON.stringify(to))
  }
  for (let x = lane.x0 + 1.2; x < lane.x1 - 1; x += .4) for (let z = 46.6; z < 60; z += .4) assert.ok(isSouth(x, z) || z < 46.7)
  // Nothing stands in the middle of the lane or of the roadway.
  for (let z = 44.5; z < 66; z += .25) for (const x of [-24.6, -23.54, -22.5]) assert.ok(g.can(x, z), x + ',' + z)
  for (let x = -41.5; x < 7; x += .25) for (const z of [63.4, 64.2, 65]) assert.ok(g.can(x, z), x + ',' + z)
  for (const p of plots) assert.ok(!g.can(p.x, p.side === 'north' ? south.z0 - 3 : south.z1 + 3), p.use)
  for (const x of [-28.5, -18.4, -10, 3]) assert.ok(!g.can(x, 52.6))
  assert.ok(!g.can(11, 64.2) && !g.can(-43.2, 62))
  for (const d of [bank, bowl, green]) {
    assert.equal(g.doorAt(d), d)
    const near = { x: d.x - .5 * Math.sin(d.yaw), z: d.z - .5 * Math.cos(d.yaw) }
    assert.equal(g.doorAt(near), d)
  }
})

test('the bank can be seen from the shopping street through the arch', () => {
  for (const z of [30, 36, 42]) assert.equal(g.obstruct({ x: -25.2, z, y: 2 }, { x: bankSite.x, z: bankSite.z - .4, y: 2 }, 0, true), 1, 'from z ' + z)
})

test('thirteen plots of one size lie side by side without touching', () => {
  assert.equal(plots.length, 13)
  assert.equal(new Set(plots.map(p => p.use)).size, 13)
  for (const side of ['north', 'south']) {
    const row = plots.filter(p => p.side === side).sort((a, b) => a.x - b.x)
    assert.ok(row[0].x - plotSize.wide / 2 >= south.x0 - .2)
    assert.ok(row.at(-1).x + plotSize.wide / 2 <= south.x1 + .2)
    for (let i = 1; i < row.length; i++) assert.ok(row[i].x - row[i - 1].x >= plotSize.wide - .01)
  }
  for (const p of plots.filter(p => p.side === 'north')) assert.ok(p.x + plotSize.wide / 2 < lane.x0 || p.x - plotSize.wide / 2 > lane.x1 - .3)
})

test('the east half is drawn from the street, the hill, the shore and the air, not from behind the row', () => {
  const east = root.getObjectByName('south-east')
  for (const [x, y, z, seen] of [[0, 3, -12, false], [-26, 3, 10, false], [-23, 3, 40, true], [0, 3, 64, true], [18.4, 6.5, 3.4, true], [24, 2, 20, true], [0, 30, 0, true]]) {
    assert.equal(seesEast({ x, y, z }), seen)
    tick({ x, y, z })
    assert.equal(east.visible, seen, [x, y, z].join())
  }
})

test('the banking hall: tickets are called in order, machines and stand can be reached', () => {
  const q = queue()
  assert.equal(q.tick(0).called, 24)
  assert.equal(q.take(), 25)
  assert.equal(q.take(), 25, 'one ticket until it has been called')
  assert.equal(q.tick(3).called, 24)
  assert.equal(q.tick(5).called, 25)
  assert.equal(q.take(), 26)
  const hall = originRoom(new T.Group(), rooms[33]), acts = hall.links.filter(l => l.act)
  assert.equal(acts.length, machines.length + 1 + 4)
  assert.equal(hall.ground.seats.length, rooms[33].count)
  for (const l of acts) assert.ok(hall.ground.can(l.x, l.z), l.label)
  let said = '', used = []
  for (const l of acts) l.act({ toast: t => { said = t }, bank: { machine: () => used.push('atm'), window: n => used.push(n) } })
  assert.match(said, /番号札は \d+番/)
  assert.deepEqual(used, ['atm', 'atm', 'atm', 1, 2, 3, 4])
  hall.dispose()
})

test('the moving parts of the bank are solid models of a few triangles', async () => {
  for (const [name, wide, high] of [['bankleaf', .31, 2.4], ['bankhour', .06, .4], ['bankminute', .05, .6], ['bankcoin', .45, .5]]) {
    const parts = await loadModel('move-' + name)
    let x = 0, y = 0, n = 0
    for (const { mm, indices } of parts) { n += indices.length / 3; for (let i = 0; i < mm.length; i += 3) { x = Math.max(x, Math.abs(mm[i])); y = Math.max(y, mm[i + 1]) } }
    assert.ok(x / 1000 <= wide && y / 1000 <= high && n > 10 && n < 900, name + ' ' + [x, y, n])
  }
})
