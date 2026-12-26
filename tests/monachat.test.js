import test from 'node:test'
import assert from 'node:assert/strict'
import { board, cost, decode, easelRoom, encode, eraser, life, most, pause, places, seen, showing, turn } from '../src/easel.js'
import { Easel } from '../worker/easel.js'
import { monaCakes, monaDrinks, monaMenu } from '../src/mona-menu.js'
import { menus, serve, validOrder, visibleOrder } from '../src/orders.js'
import { richNames } from '../tools/model.mjs'

const line = (ink = 1, pen = 1, n = 6) => ({ ink, pen, at: Array.from({ length: n }, (_, i) => [i * 40, i * 30]) })

test('a drawing comes back as it was sent, and nothing else passes for one', () => {
  const strokes = [line(), line(eraser, 2, 1), { ink: 0, pen: 0, at: [[0, 0], [board.w - 1, board.h - 1]] }]
  assert.deepEqual(decode(encode(strokes)), strokes)
  assert.equal(encode(strokes).length + 1, cost(strokes))
  assert(seen(strokes) && !seen([line(eraser)]))
  for (const bad of [null, 5, '', '.', 'BB', 'BBAA', 'ZBAAA', 'BZAAA', 'BBAA<', 'BBAAA.', 'BB' + 'A'.repeat(most), encode([{ ink: 1, pen: 1, at: [[3, 400]] }])]) assert.equal(decode(bad), null, String(bad).slice(0, 20))
})

function room(now = 0) {
  const kept = new Map(), all = []
  const town = { bank: { isWarden: s => !!s.keeper }, broadcast(m, except, only) { for (const p of all) if (only(p.state)) p.got.push(structuredClone(m)) } }
  const kv = { get: k => structuredClone(kept.get(k)), put: (k, v) => kept.set(k, structuredClone(v)), delete: k => kept.delete(k) }
  const come = (name, more) => { const p = { got: [], state: { id: name, writer: 'w-' + name, name, room: easelRoom, ...more } }; p.send = t => p.got.push(JSON.parse(t)); p.deserializeAttachment = () => p.state; all.push(p); return p }
  const easel = new Easel(town, kv), act = (p, m, at = now) => { p.got.length = 0; easel.handle(p, p.state, m, at); return p.got }
  return { easel, kept, come, act, town, kv }
}

test('one drawing a person, seen by those in the room only, gone after a while', () => {
  const r = room(), a = r.come('a'), b = r.come('b'), away = r.come('c', { room: 'plaza' }), art = encode([line()])
  assert.match(r.act(away, { act: 'show', art })[0].text, /画面の前/)
  r.act(a, { act: 'show', art }, 1000)
  assert(a.got.some(m => m.act === 'show') && b.got[0].add.art === art && !away.got.some(m => m.add))
  assert(!('writer' in b.got[0].add) && !('flags' in b.got[0].add))
  assert.match(r.act(a, { act: 'show', art }, 5000)[0].text, /あと\d+秒/)
  const again = r.act(a, { act: 'show', art }, 1000 + pause)
  assert.equal(again[0].gone.length, 1)
  assert.equal(r.easel.load(1000 + pause).length, 1)
  assert.match(r.act(b, { act: 'show', art: encode([line(eraser)]) })[0].text, /出せませんでした/)
  // The oldest makes room.
  for (let i = 0; i < places; i++) r.act(r.come('n' + i), { act: 'show', art }, 60000 + i)
  assert.equal(r.easel.load(60010).length, places)
  assert(!r.easel.load(60010).some(p => p.author === 'a'))
  // After a sleep of the server they are read again; later they are gone for good.
  const woken = new Easel(r.town, r.kv)
  assert.equal(woken.load(60010).length, places)
  assert.equal(woken.expire(60010), 60000 + life)
  assert.equal(woken.expire(60010 + life), undefined)
  assert(!r.kept.has('easel'))
})

test('one can take down only what is one’s own, and two complaints are enough', () => {
  const r = room(), a = r.come('a'), b = r.come('b'), c = r.come('c'), k = r.come('k', { keeper: true }), art = encode([line()])
  const put = (p, at) => { r.act(p, { act: 'show', art }, at); return r.easel.load(at).at(-1).id }
  let id = put(a, 1000)
  assert.match(r.act(b, { act: 'wipe', id }, 1001)[0].text, /できません/)
  assert.equal(r.act(b, { act: 'report', id }, 1002)[0].act, 'report')
  assert.match(r.act(b, { act: 'report', id }, 1003)[0].text, /できません/)
  assert.match(r.act(a, { act: 'report', id }, 1003)[0].text, /できません/)
  assert.equal(r.easel.load(1004).length, 1)
  r.act(c, { act: 'report', id }, 1005)
  assert.equal(r.easel.load(1006).length, 0)
  // Taking it down does not make the pause any shorter.
  assert.match(r.act(a, { act: 'show', art }, 2000)[0].text, /あと/)
  id = put(b, 3000)
  r.act(b, { act: 'wipe', id }, 3001)
  assert.equal(r.easel.load(3002).length, 0)
  id = put(c, 4000)
  r.act(k, { act: 'wipe', id }, 4001)
  assert.equal(r.easel.load(4002).length, 0)
  assert.equal(r.act(k, { act: 'wipe', id }, 4003)[0].act, 'gone')
})

test('everybody sees the same drawing at the same time', () => {
  const items = ['x', 'y', 'z']
  assert.equal(showing([], 5), null)
  assert.deepEqual([0, 1, 2, 3].map(i => showing(items, i * turn + 9)), ['x', 'y', 'z', 'x'])
})

test('the drinks are drunk, the cakes eaten, and the town lets them through', () => {
  assert.equal(menus.もなちゃと, monaMenu)
  for (const [list, verb] of [[monaDrinks, '飲む'], [monaCakes, '食べる']]) for (const item of list) {
    const p = {}
    serve(p, item)
    assert.equal(p.meal.verb, verb)
    assert(validOrder(item[1], 3) && visibleOrder(easelRoom, false, item[1], 1), item[1])
  }
  assert.equal(new Set(monaMenu.map(i => i[1])).size, 8)
  for (const n of ['mona-talk', 'mona-wagon']) assert(richNames.includes(n))
})

test('the bubbles keep to the room, and one can walk to every stool and to the screen', async () => {
  const blank = () => { const c = { width: 0, height: 0, style: {} }; c.getContext = () => new Proxy({ canvas: c, measureText: s => ({ width: String(s).length * 30 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true } }); return c }
  globalThis.document ??= { createElement: blank }
  const { T } = await import('../src/art.js'), { originRoom } = await import('../src/origin-rooms.js'), { rooms } = await import('../src/room-list.js'), { berths, room: most, stay, wrap } = await import('../src/mona-lounge.js')
  const plan = rooms[17], r = originRoom(new T.Group(), plan), { unit } = r.machines[0], link = r.links.find(l => l.easel)
  for (const list of Object.values(berths)) {
    assert.equal(list.length, most)
    for (const [x, y, z, s] of list) assert(Math.abs(x) < plan.w / 2 && Math.abs(z) < plan.d / 2 && y + .6 * s < 4.05 && y - .9 * s > 1, [x, y, z].join())
  }
  // Flood fill over the floor from the entrance.
  const step = .15, seen = new Set(), key = (x, z) => Math.round(x / step) + ',' + Math.round(z / step), queue = [[r.start.x, r.start.z]]
  while (queue.length) { const [x, z] = queue.pop(), k = key(x, z); if (seen.has(k) || !r.ground.can(x, z)) continue; seen.add(k); for (const [a, b] of [[step, 0], [-step, 0], [0, step], [0, -step]]) queue.push([x + a, z + b]) }
  const near = (x, z, d) => [...seen].some(k => { const [a, b] = k.split(',').map(v => v * step); return Math.hypot(a - x, b - z) < d })
  assert(near(link.x, link.z, .25), 'screen')
  for (const l of r.links) assert(near(l.x, l.z, .3), 'ladder')
  for (const s of r.ground.seats) assert(near(s.x, s.z, 1.1), 'stool ' + s.x)
  const camera = { aspect: 1.6, position: new T.Vector3(0, 3, -80) }
  for (let i = 0; i < 9; i++) { unit.say({ id: 'p' + i, name: 'なまえ', text: 'こんにちは' + i }, i); for (let j = 0; j < 9; j++) unit.tick(i + j / 10, .1, camera, null) }
  assert.deepEqual(unit.look().talk.map(b => b.text.at(-1)), ['8', '7', '6', '5', '4'])
  unit.hush(b => b.id === 'p7')
  assert.equal(unit.look().talk.length, 4)
  unit.tick(9 + stay, .1, camera, null)
  assert.equal(unit.look().talk.length, 0)
  const item = { id: 'e', name: 'え', art: encode([line(1, 1, 12)]) }
  for (let t = 200; t < 206; t += .1) unit.tick(t, .1, camera, item)
  assert.equal(unit.look().shown, 'e')
  assert.equal(unit.look().drawn, 12)
  for (let t = 206; t < 208; t += .1) unit.tick(t, .1, camera, null)
  assert.equal(unit.look().down, 0)
  assert.deepEqual(wrap('あいう。えお', 3, s => s.length), ['あいう。', 'えお'])
  r.dispose()
})
