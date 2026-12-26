import test from 'node:test'
import assert from 'node:assert/strict'
import { bowlOf, compose, isMaster, styles } from '../src/gyudon.js'
import { validOrder, visibleOrder } from '../src/orders.js'
import { secret, topics, verdict } from '../src/regular-lines.js'

test('every bowl has a name and a style that the town lets through', () => {
  assert.equal(styles.length, 24)
  for (const s of styles) assert(validOrder(s, 3) && visibleOrder('door79', false, s, 2) && !visibleOrder('plaza', false, s, 2), s)
  assert.deepEqual(compose({ size: 1, more: 1, egg: 1 }), ['大盛りねぎだくギョク', 'gyu111'])
  assert.deepEqual(compose({ size: 0, more: 0, egg: 0 }), ['牛丼 並', 'gyu000'])
  assert.equal(new Set(styles.map(s => compose(bowlOf(s))[0])).size, 24)
  for (const s of ['gyu', 'gyu311', 'gyu141', 'gyu1111', 'beef']) assert.equal(bowlOf(s), null)
  assert.deepEqual(styles.filter(isMaster), ['gyu111'])
})

test('he has a word for every order but the one, and every story leads back', () => {
  for (const s of styles) assert.equal(verdict(bowlOf(s)) === null, isMaster(s), s)
  for (const t of [...topics, secret]) for (const beats of t.days ?? [t.beats]) for (const [text, answer] of beats) assert(text.length > 3 && answer.length > 1 && text.length < 100, text)
})

test('he sits at his bowl, eats, and answers what is ordered at the counter', async () => {
  globalThis.document ??= { createElement: () => { const c = { width: 0, height: 0, style: {} }; c.getContext = () => new Proxy({ canvas: c, measureText: s => ({ width: s.length * 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true } }); return c } }
  const { T } = await import('../src/art.js'), { originRoom } = await import('../src/origin-rooms.js'), { rooms } = await import('../src/room-list.js'), { regular } = await import('../src/regular.js')
  const r = originRoom(new T.Group(), rooms[19]), link = r.links.find(l => l.regular), kept = new Map(), player = { x: r.start.x, z: r.start.z, meal: null }, guests = []
  assert(r.ground.can(link.x, link.z))
  const make = () => regular({ player, panel() {}, modal: { open: false }, toast() {}, drawFigure() {}, nearby: () => guests, storage: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) } })
  const him = make(), run = (from, to) => { const said = new Set(); for (let t = from; t < to; t += .1) { him.tick(t, .1); if (him.person.until > t) said.add(him.person.message) } return [...said] }
  him.enter(12, r.ground, 0)
  assert(him.person.hidden && !him.seated().length)
  him.enter(19, r.ground, 0)
  assert(!him.person.hidden && him.person.seat.slot.kind === 'スツール' && Math.hypot(him.person.x - link.x, him.person.z - link.z) < 1.3)
  // Somebody else orders: he answers them too. What they had when he came in is not new.
  const guest = { x: 0, z: -88, meal: { kind: 'gyu020', left: 3 } }
  guests.push(guest)
  assert(!run(0, 3).some(s => s.includes('つゆだく')))
  guest.meal = { kind: 'gyu200', left: 3 }
  assert(run(3, 8).includes('……特盛りか。残すなよ。'))
  const before = him.look().meal.left
  run(8, 45)
  assert(him.look().meal.left !== before || him.look().meal.left === 3)
  player.meal = { kind: 'gyu110', left: 3 }
  assert(run(60, 66).includes('……ほう。ねぎに目が行くか。'))
  player.meal = { kind: 'gyu101', left: 3 }
  assert(run(66, 72).includes('……ギョク。溶くのは三回までだ。'))
  // Eaten up: he remembers the face, on the next visit as well.
  const plain = globalThis.document.createElement
  globalThis.document.createElement = tag => Object.assign(plain(tag), { append() {}, remove() {}, setAttribute() {} })
  globalThis.document.body ??= { append() {} }
  globalThis.Path2D ??= class {}
  player.meal = { kind: 'gyu111', left: 3 }
  him.tick(72, .1)
  // Somebody orders in the same breath, and does not cut him short.
  guest.meal = { kind: 'gyu111', left: 3 }
  him.tick(72.1, .1)
  guest.meal = { kind: 'gyu000', left: 3 }
  assert(run(72, 82).includes('……見事だ。'))
  player.meal.left = 0
  run(82, 83)
  player.meal = null
  assert(run(83, 90).some(s => s.includes('顔は、おぼえた')) && him.look().known)
  const again = make()
  again.enter(19, r.ground, 90)
  assert(again.look().known)
  him.leave()
  assert(him.person.hidden)
  r.dispose()
})
