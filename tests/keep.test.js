import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { callFor, guestMinutes, guestsMost, insideMost, isKeep, keepRoom, offerFor, readSpot, readView, staffMost, viewsMost } from '../src/keep.js'
import { headcount } from '../src/headcount.js'
import { appointed, hex, inRoom, keeperOf, master, pose, town } from './town-box.js'

test('whoever is in the room of the keeper has left the town, for everybody else', async () => {
  const t = town(), witness = await t.join('みはり', { key: hex(50) }), { v: before, key, name } = await keeperOf(t)
  await before.say({ type: 'leave' })
  const gone = witness.inbox.length
  assert.deepEqual(witness.inbox.at(-1), { type: 'left', id: before.id })
  const k = await t.join(name, { keep: key })
  assert.deepEqual(k.last('welcome').keep, { role: 'keeper' })
  await k.say({ type: 'bank', act: 'open', key })
  assert.equal(k.last('bank', 'open').data.keeper, true)
  // Everything a page can send from there, and some things it cannot.
  for (const m of [inRoom({ robe: true }), inRoom({ up: true, x: 3, z: -89 }), { type: 'say', text: 'ないしょ' }, { type: 'say', text: 'ないしょ', scope: 'here' }, { type: 'gesture', kind: 'wave' }, { type: 'live', op: 'room', room: 'plaza' },
    { type: 'live', op: 'start', video: false, channel: 1 }, { type: 'tongue', to: 'en' }, { type: 'ping' }, { type: 'bank', n: 1, op: { k: 'put', poi: 5 } }, { type: 'bank', n: 2, op: { k: 'skewer', s: 0 } }, { type: 'bank', act: 'offer', id: witness.id, poi: 5 },
    { type: 'notes', act: 'post', text: 'こんにちは' }, { type: 'desk', act: 'post', kind: 'wish', text: 'こんにちは' }, { type: 'match', act: 'start' }, { type: 'shogi', act: 'start' }, { type: 'cards', act: 'sit' }, { type: 'bowling', act: 'join' },
    { type: 'easel' }, { type: 'dome', op: 'x' }, { type: 'hideout', op: 'x' }, { type: 'karaoke', act: 'sit' }, { type: 'booth' }, { type: 'music', venue: 'club', op: 'next' }, { type: 'drink', act: 'offer', id: witness.id }, { type: 'tandem', act: 'ask', id: witness.id },
    { type: 'bikes' }, { type: 'attraction', op: 'x' }, { type: 'cruise', op: 'x' }, { type: 'keep', act: 'list' }, { type: 'nonsense' }]) await k.say(m)
  assert.equal(k.closed, undefined)
  assert.equal(witness.inbox.length, gone, JSON.stringify(witness.inbox.slice(gone)))
  // A newcomer is told of nobody, and even the same name is free.
  const fresh = await t.join(name), hello = fresh.last('welcome')
  assert.deepEqual([hello.self.name, hello.peers.map(p => p.name), Object.keys(hello.places), hello.keep], [name, ['みはり'], [witness.id], undefined])
  assert(!JSON.stringify([...witness.inbox, ...fresh.inbox]).includes(k.id))
  assert(!JSON.stringify([...witness.inbox, ...fresh.inbox]).match(/doorkeep|ないしょ/))
  // The other way round the town goes on for whoever is in there.
  await witness.say({ type: 'say', text: 'いい夜' })
  await witness.say(pose({ x: 1 }))
  assert.deepEqual([k.last('post').text, k.last('pose').x, k.last('joined').peer.id], ['いい夜', 1, fresh.id])
  // Out again: nothing, and then somebody arrives like anybody, under another number.
  const quiet = witness.inbox.length
  await k.say({ type: 'leave' })
  assert.equal(witness.inbox.length, quiet)
  const back = await t.join(name)
  assert.deepEqual(witness.all('joined').at(-1), { type: 'joined', peer: { id: back.id, name: name + '・2' } })
  assert.notEqual(back.id, k.id)
})

test('a broken line, a sleep of the server and its alarm tell nobody either', async () => {
  const t = town(), witness = await t.join('みはり'), { v, key } = await keeperOf(t)
  await v.say({ type: 'leave' })
  const k = await t.join('ひみつ', { keep: key }), n = witness.inbox.length
  await k.say(inRoom())
  t.sleep()
  await k.say(inRoom({ x: 1 }))
  await witness.say({ type: 'ping' })
  // The line breaks without a word, and the page comes in again before the server has noticed.
  const again = await t.join('ひみつ', { keep: key })
  assert.equal(k.closed, 4007)
  assert.equal(again.last('welcome').keep.role, 'keeper')
  assert.deepEqual(again.last('welcome').peers, [{ id: witness.id, name: 'みはり' }])
  const s = again.ws.other
  s.kept.expires = 1
  await t.box.alarm()
  assert.equal(again.closed, 4002)
  t.box.webSocketClose?.(s)
  assert.deepEqual(witness.inbox.slice(n).map(m => m.type), ['pong'])
})

test('no key, no door: not for a visitor, not by guessing, not by naming the room', async () => {
  const t = town(), { v, key } = await keeperOf(t), a = await t.join('あ', { key: hex(7) })
  for (const keep of [hex(7), hex(8), '', 'x', 5, null, true, { role: 'keeper' }, master]) {
    const x = await t.join('あ', { keep })
    assert.deepEqual([x.closed, x.inbox], [4005, []], String(keep))
  }
  await a.say({ type: 'live', op: 'room', room: keepRoom })
  await a.say(inRoom())
  assert.equal(JSON.stringify(v.inbox).includes(keepRoom), false)
  for (const act of ['list', 'issue', 'invite', 'end', 'revoke', 'decline']) await a.say({ type: 'keep', act, id: v.id, name: 'x', minutes: 10 })
  assert.deepEqual(a.all('keep'), [])
  // Nobody in the streets has the controls, not even the keeper.
  await v.say({ type: 'keep', act: 'issue', name: 'x' })
  assert.deepEqual([v.all('keep'), t.db.has('keepStaff')], [[], false])
  assert.equal(a.last('bank', 'open').data.way, undefined)
  assert(key)
})

test('a full town still lets the keeper in, and nobody else', async () => {
  const t = town(), { v, key } = await keeperOf(t)
  await v.say({ type: 'leave' })
  for (let i = 0; i < 32; i++) assert.equal((await t.join('人' + i, { room: null })).closed, undefined)
  const late = await t.join('おそい')
  assert.deepEqual([late.closed, late.inbox], [4001, []])
  const k = await t.join('ひみつ', { keep: key })
  assert.equal(k.closed, undefined)
  // Those who only knock take the few spare places for a moment at most.
  for (let i = 0; i < 8; i++) assert.equal((await t.line()).closed, undefined)
  assert.equal((await t.line()).closed, 4001)
  // And the keeper takes no place from the town.
  const u = town(), { v: w, key: own } = await keeperOf(u)
  await w.say({ type: 'leave' })
  await u.join('ひみつ', { keep: own })
  for (let i = 0; i < 32; i++) assert.equal((await u.join('人' + i, { room: null })).closed, undefined, String(i))
})

test('appointed with a password that works once, and only as long as the keeper wishes', async () => {
  const t = town(), { v, key } = await keeperOf(t)
  await v.say({ type: 'leave' })
  const k = await t.join('ひみつ', { keep: key })
  await k.say({ type: 'keep', act: 'issue', name: '' })
  assert.equal(k.last('keep').act, 'no')
  const { v: aid, text, key: aidKey } = await appointed(t, k, 'てつだい', hex(20))
  assert.equal(aid.last('bank', 'staff').data.way, true)
  assert.deepEqual([aid.last('bank', 'staff').data.keeper, aid.last('bank', 'staff').data.poi], [undefined, 50], 'no endless purse comes with it')
  // Kept as a fingerprint until it is used, and not at all afterwards.
  const kept = JSON.stringify([...t.db.values(), ...t.rows.values()])
  for (const w of [text, ...text.split('・').filter(w => w.length > 2)]) assert(!kept.includes(w), w)
  assert(!kept.includes(hex(20)))
  const thief = await t.join('どろぼう', { key: hex(21) })
  await thief.say({ type: 'bank', act: 'link', key: hex(97), word: text })
  assert.deepEqual([thief.last('bank').act, (await t.join('どろぼう', { keep: hex(21) })).closed], ['unlinked', 4005])
  await aid.say({ type: 'leave' })
  t.sleep()
  const s = await t.join('てつだい', { keep: aidKey })
  assert.equal(s.last('welcome').keep.role, 'staff')
  await s.say({ type: 'bank', act: 'open', key: aidKey })
  // May invite, may not appoint, and does not even see who is.
  for (const act of ['issue', 'revoke']) { await s.say({ type: 'keep', act, name: 'x', id: k.last('keep', 'list').staff[0].id }); assert.equal(s.last('keep').act, 'no') }
  await s.say({ type: 'keep', act: 'list' })
  assert.equal(s.last('keep').staff, undefined)
  const list = k.last('keep', 'list').staff
  assert.deepEqual([list.length, list[0].name, list[0].used, list[0].inside, list[0].hash, list[0].purse], [1, 'てつだい', true, s.id, undefined, undefined])
  await k.say({ type: 'keep', act: 'revoke', id: list[0].id })
  assert.deepEqual([s.closed, s.last('keep', 'over').why, (await t.join('てつだい', { keep: aidKey })).closed], [4006, 'revoked', 4005])
  const after = await t.join('てつだい', { key: aidKey })
  assert.equal(after.last('bank', 'open').data.way, undefined)
  // Taken back before it was used: worth nothing. And only so many at a time.
  await k.say({ type: 'keep', act: 'issue', name: 'b' })
  const unused = k.last('keep', 'word')
  await k.say({ type: 'keep', act: 'revoke', id: unused.id })
  await after.say({ type: 'bank', act: 'link', key: hex(96), word: unused.text })
  assert.equal(after.last('bank').act, 'unlinked')
  for (let i = 0; i < staffMost + 1; i++) { k.ws.other.kept.window = 0; await k.say({ type: 'keep', act: 'issue', name: 'n' + i }) }
  assert.deepEqual([k.last('keep', 'list').staff.length, k.last('keep').act], [staffMost, 'no'])
})

test('invited for a while: asked, taken or not, over when the time is', async () => {
  const t = town(), { v, key } = await keeperOf(t), a = await t.join('あお', { key: hex(30) }), b = await t.join('べに')
  await v.say({ type: 'leave' })
  const k = await t.join('ひみつ', { keep: key }), invite = async (who, minutes = 10) => { await k.say({ type: 'keep', act: 'invite', id: who.id, minutes }); return who.last('keep', 'invited') }
  for (const minutes of [0, 5, 61, '10', 1e9]) { await invite(a, minutes); assert.deepEqual([a.all('keep').length, k.last('keep').act], [0, 'no']) }
  const no = await invite(a)
  assert.deepEqual(Object.keys(no).sort(), ['act', 'id', 'key', 'minutes', 'type', 'wait'], 'not who asks, nor who is there')
  await invite(a)
  assert.deepEqual([a.all('keep').length, k.last('keep').act], [1, 'no'], 'asked once at a time')
  // Another visitor can neither answer it nor see it.
  await b.say({ type: 'keep', act: 'decline', id: no.id })
  assert.equal(k.last('keep', 'declined'), undefined)
  await a.say({ type: 'keep', act: 'decline', id: no.id })
  assert.equal(k.last('keep', 'declined').name, 'あお')
  assert.equal((await t.join('あお', { keep: no.key })).closed, 4005)
  // Taken back before the answer.
  const back = await invite(a)
  await k.say({ type: 'keep', act: 'end', id: back.id })
  assert.deepEqual([a.last('keep').act, (await t.join('あお', { keep: back.key })).closed], ['gone', 4005])
  // Taken: like the keeper, seen by nobody in the town.
  const yes = await invite(a, 30)
  await a.say({ type: 'leave' })
  const n = b.inbox.length, g = await t.join('あお', { keep: yes.key }), { keep } = g.last('welcome')
  assert(keep.role === 'guest' && Math.abs(keep.until - Date.now() - 30 * 60000) < 2000)
  await g.say(inRoom())
  await k.say(inRoom({ x: 1 }))
  await k.say({ type: 'say', text: 'ようこそ' })
  assert.deepEqual([k.last('pose').id, g.last('pose').id, g.last('post').text], [g.id, k.id, 'ようこそ'])
  assert.equal(b.inbox.length, n)
  // Sees the room, not the computer.
  for (const act of ['list', 'issue', 'invite', 'end', 'revoke']) await g.say({ type: 'keep', act, id: b.id, minutes: 10, name: 'x' })
  assert.deepEqual(g.all('keep'), [])
  // A broken line does not start the time anew.
  const same = await t.join('あお', { keep: yes.key })
  assert.deepEqual([g.closed, same.last('welcome').keep.until], [4007, keep.until])
  const was = Date.now
  try {
    Date.now = () => was() + 31 * 60000
    k.ws.other.kept.expires = same.ws.other.kept.expires = b.ws.other.kept.expires = Date.now() + 90000
    await t.box.alarm()
    assert.deepEqual([same.closed, same.last('keep', 'over').why, (await t.join('あお', { keep: yes.key })).closed, t.db.has('keepGuests')], [4006, 'time', 4005, false])
    assert.deepEqual([k.closed, b.closed], [undefined, undefined])
  } finally { Date.now = was }
  // Ended by the host; and whoever goes by themself has used it up.
  const third = await invite(b), h = await t.join('べに', { keep: third.key })
  await k.say({ type: 'keep', act: 'end', id: third.id })
  assert.deepEqual([h.closed, h.last('keep', 'over').why], [4006, 'ended'])
  const fourth = await invite(b), i = await t.join('べに', { keep: fourth.key })
  await i.say({ type: 'leave' })
  assert.equal((await t.join('べに', { keep: fourth.key })).closed, 4005)
})

test('limits: how many are invited and inside, and nothing happens that was not written down', async () => {
  const t = town(), { v, key } = await keeperOf(t)
  await v.say({ type: 'leave' })
  const k = await t.join('ひみつ', { keep: key }), people = []
  for (let i = 0; i <= guestsMost; i++) people.push(await t.join('人' + i))
  t.kv.full = true
  await k.say({ type: 'keep', act: 'issue', name: 'x' })
  await k.say({ type: 'keep', act: 'invite', id: people[0].id, minutes: 10 })
  assert.deepEqual([k.all('keep').filter(m => m.act === 'word').length, k.all('keep').filter(m => m.act === 'no').length, people[0].all('keep').length], [0, 2, 0])
  t.kv.full = false
  for (const p of people) await k.say({ type: 'keep', act: 'invite', id: p.id, minutes: 60 })
  assert.deepEqual(people.map(p => p.all('keep').length), [...Array(guestsMost).fill(1), 0])
  assert(guestsMost + staffMost <= insideMost)
  assert(t.box.keep.next() <= Date.now() + offerFor)
  assert(guestMinutes.every(n => n <= 60))
})

const view = more => ({ room: 'out', x: 1, y: 2, z: -12, yaw: .5, pitch: .3, far: 9, ...more })

test('asked to come somewhere: nobody is moved, they say yes or not now, and it is in the record', async () => {
  const t = town(), { v, key } = await keeperOf(t), a = await t.join('あお'), b = await t.join('べに'), c = await t.join('しろ', { key: hex(40) })
  await v.say({ type: 'leave' })
  const k = await t.join('ひみつ', { keep: key }), to = { room: 'plaza', x: 1.239, z: -11 }, call = (by, who, where = to) => by.say({ type: 'keep', act: 'call', id: who.id, to: where })
  const quiet = b.inbox.length
  // Not from the streets, not by whoever was invited, not to a place that is none.
  await call(c, a)
  await k.say({ type: 'keep', act: 'invite', id: c.id, minutes: 10 })
  const pass = c.last('keep', 'invited').key
  await c.say({ type: 'leave' })
  const g = await t.join('しろ', { keep: pass })
  await call(g, a)
  for (const where of [null, {}, { ...to, room: keepRoom }, { ...to, x: 1e9 }, { ...to, z: '1' }]) await call(k, a, where)
  await call(k, { id: 'nobody' })
  await call(k, k)
  assert.deepEqual([a.all('keep'), g.all('keep'), k.all('keep').filter(m => m.act === 'no').length], [[], [], 7])
  await call(k, a)
  const asked = a.last('keep', 'called')
  assert.deepEqual(asked, { type: 'keep', act: 'called', id: asked.id, to: { room: 'plaza', x: 1.24, z: -11 }, wait: callFor }, 'where to, and not who asks')
  assert.equal(k.last('keep', 'calling').name, 'あお')
  assert.deepEqual(t.db.get('keepLog').at(-1).act, 'call')
  await call(k, a)
  assert.deepEqual([a.all('keep').length, k.last('keep').act], [1, 'no'], 'once at a time')
  // Nobody else can answer, and one answer is enough.
  await b.say({ type: 'keep', act: 'come', id: asked.id })
  assert.equal(k.last('keep', 'answered'), undefined)
  await a.say({ type: 'keep', act: 'come', id: asked.id })
  await a.say({ type: 'keep', act: 'busy', id: asked.id })
  assert.deepEqual(k.all('keep').filter(m => m.act === 'answered').map(m => [m.name, m.room, m.came]), [['あお', 'plaza', true]])
  await call(k, a)
  await a.say({ type: 'keep', act: 'busy', id: a.last('keep', 'called').id })
  assert.equal(k.last('keep', 'answered').came, false)
  // No answer, also when the server slept in between.
  await call(k, a)
  t.sleep()
  assert(t.box.keep.next() <= Date.now() + callFor)
  const was = Date.now
  try {
    Date.now = () => was() + callFor + 1000
    for (const p of [k, a, b, g]) p.ws.other.kept.expires = Date.now() + 90000
    await t.box.alarm()
    assert.deepEqual([k.last('keep', 'answered').late, t.db.has('keepCalls')], [true, false])
    await a.say({ type: 'keep', act: 'come', id: a.last('keep', 'called').id })
    assert.equal(k.all('keep').filter(m => m.act === 'answered').length, 3)
  } finally { Date.now = was }
  assert.deepEqual(g.all('keep'), [], 'whoever was invited hears nothing of it')
  assert(!JSON.stringify(b.inbox.slice(quiet)).match(/keep|ひみつ/))
  // What could not be written down has not happened.
  const n = a.all('keep').length
  t.kv.full = true
  await call(k, a)
  assert.deepEqual([a.all('keep').length, k.last('keep').act], [n, 'no'])
})

test('places worth looking at again: for everybody who may use the monitors, and for nobody else', async () => {
  const t = town(), { v, key } = await keeperOf(t), a = await t.join('あお', { key: hex(41) })
  await v.say({ type: 'leave' })
  const k = await t.join('ひみつ', { keep: key }), { v: s, key: word } = await appointed(t, k, 'べに', hex(42))
  await s.say({ type: 'leave' })
  const staff = await t.join('べに', { keep: word }), keepIt = (by, name, v = view()) => by.say({ type: 'keep', act: 'view', name, view: v })
  await k.say({ type: 'keep', act: 'invite', id: a.id, minutes: 10 })
  const pass = a.last('keep', 'invited').key
  await keepIt(a, 'そと')
  await a.say({ type: 'leave' })
  const g = await t.join('あお', { keep: pass })
  await keepIt(g, 'きゃく')
  for (const act of ['views', 'unview']) await g.say({ type: 'keep', act, id: 'x' })
  assert.equal(t.db.has('keepViews'), false)
  await keepIt(k, 'ふんすい')
  await keepIt(staff, 'バーのなか', view({ room: 'door72', z: -88 }))
  await keepIt(k, '')
  await keepIt(k, 'だめ', view({ room: keepRoom }))
  await k.say({ type: 'keep', act: 'views' })
  const { views } = k.last('keep', 'views')
  assert.deepEqual(views.map(({ id, ...v }) => v), [{ name: 'ふんすい', by: 'ひみつ', ...view() }, { name: 'バーのなか', by: 'べに', ...view({ room: 'door72', z: -88 }) }])
  assert.deepEqual(staff.last('keep', 'views').views, views)
  t.sleep()
  await staff.say({ type: 'keep', act: 'unview', id: views[0].id })
  assert.deepEqual(k.last('keep', 'views').views, [views[1]])
  assert.deepEqual(g.all('keep'), [])
  t.db.set('keepViews', Array.from({ length: viewsMost }, (_, i) => ({ ...views[1], id: String(i) })))
  t.sleep()
  await keepIt(k, 'もうひとつ')
  assert.deepEqual([k.last('keep').act, t.db.get('keepViews').length], ['no', viewsMost])
})

test('only a place that is one: what a page sends is measured before it is believed', () => {
  assert.deepEqual(readView({ ...view({ x: 1.23456 }), more: 'x' }), view({ x: 1.23 }))
  assert.deepEqual(readSpot({ room: 'door3', x: 0, z: -88, more: 'x' }), { room: 'door3', x: 0, z: -88 })
  for (const bad of [null, undefined, 5, 'x', {}, view({ room: 'plaza' }), view({ room: keepRoom }), view({ room: 'door1234' }), view({ x: NaN }), view({ y: 99 }), view({ z: '1' }), view({ yaw: Infinity }), view({ pitch: 3 }), view({ far: 0 })]) assert.equal(readView(bad), null, JSON.stringify(bad))
  for (const bad of [null, 5, {}, { room: 'out', x: 0, z: 0 }, { room: keepRoom, x: 0, z: -90 }, { room: 'plaza', x: 200, z: 0 }, { room: 'plaza', x: 0 }]) assert.equal(readSpot(bad), null, JSON.stringify(bad))
})

test('the page: the room is in no list and no count, and keeps its visitors to itself', () => {
  const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), chat = read('src/town-chat.js'), main = read('src/main.js')
  assert(isKeep(keepRoom) && !/^door[0-9]/.test(keepRoom) && keepRoom.startsWith('door'))
  assert.deepEqual(headcount([{ id: 'a', room: 'door3' }], []).rooms, ['door3'])
  // The town refuses this name to everybody who walks in the streets.
  assert(!/^(street|plaza|stairs|hill|sea|island|jinja|club|arcade|door[0-9]{1,3})$/.test(keepRoom))
  assert.match(chat, /people: \(\) => crowd\(\)/)
  assert.match(main, /playing && !onlineChat\.veiled \? \[\{ id: 'me'/)
  assert.match(main, /playing && keep\.way \? '<button id="keepWay">/, 'the line is only there for whoever may come in')
  // However one leaves the room, the page leaves it on the line as well.
  const close = main.slice(main.indexOf('function closeInterior()'), main.indexOf('function leaveShop()'))
  assert.match(close, /if \(wasHidden\) \{ keep\.left\(\); onlineChat\.unveil\(\) \}/)
})
