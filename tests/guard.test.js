import test from 'node:test'
import assert from 'node:assert/strict'
import { banSpans, kickFor, leftFor, lineFor, logMost, muteSpans, reportFor, restText, spanText } from '../src/guard.js'
import { categories, walls } from '../src/notices.js'
import { appointed, hex, keeperOf, pose, town } from './town-box.js'

const uuid = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0')
// The keeper in the room, and a way to do one thing after the other without being too quick for the town.
async function office(t) {
  const { v, key } = await keeperOf(t)
  await v.say({ type: 'leave' })
  const k = await t.join('かんり', { keep: key, writer: uuid(1) })
  await k.say({ type: 'bank', act: 'open', key })
  k.do = async m => { k.ws.other.kept.window = 0; await k.say({ type: 'keep', ...m }) }
  return { k, key }
}
const later = async (ms, f) => { const was = Date.now; Date.now = () => was() + ms; try { return await f() } finally { Date.now = was } }
const names = v => v.last('keep', 'guard').marks.map(m => m.kind + ' ' + m.name)
const note = v => v.last('notice')?.text
const seen = (v, text) => v.all('post').some(m => m.text === text)

test('banned: out at once, and neither another name nor another purse or device brings them back', async () => {
  const t = town(), { k } = await office(t), w = await t.join('みはり', { ip: '5.5.5.5' }), x = await t.join('あらし', { key: hex(40), writer: uuid(40), ip: '7.7.7.7' })
  await k.do({ act: 'ban', id: x.id, span: 1440, why: 'しつこい' })
  assert.deepEqual([x.closed, x.last('guard').act, Math.round(x.last('guard').rest / 60000)], [4008, 'ban', 1440])
  assert.deepEqual(w.inbox.at(-1), { type: 'left', id: x.id }, 'for the others somebody has left, no more')
  assert.deepEqual(names(k), ['ban あらし'])
  // Another name on the same device, and before anybody hears of it.
  const n = w.inbox.length, again = await t.join('べつじん', { writer: uuid(40), ip: '7.7.7.7' })
  assert.deepEqual([again.closed, again.all('welcome').length, w.inbox.length], [4008, 0, n])
  // A fresh device with the old purse: it is known as soon as the purse is open, and the device from then on.
  const purse = await t.join('べつじん', { key: hex(40), writer: uuid(41), ip: '8.8.8.8' })
  assert.deepEqual([purse.closed, purse.all('bank').length], [4008, 0])
  assert.equal((await t.join('さんにん', { writer: uuid(41), ip: '6.6.6.6' })).closed, 4008)
  // It outlives a sleep of the server, and ends when it was said to.
  t.sleep()
  assert.equal((await t.join('べつじん', { writer: uuid(40) })).closed, 4008)
  await later(1441 * 60000, async () => assert.equal((await t.join('あらし', { writer: uuid(40) })).closed, undefined))
  // Lifted by hand.
  await k.do({ act: 'free', id: k.last('keep', 'guard').marks[0].id })
  assert.equal((await t.join('あらし', { key: hex(40), writer: uuid(40), ip: '7.7.7.7' })).closed, undefined)
})

test('only the same line: may come in, and what they say waits until the keeper has looked', async () => {
  const t = town(), { k } = await office(t), w = await t.join('みはり', { ip: '5.5.5.5' }), kin = await t.join('かぞく', { writer: uuid(51), ip: '7.7.7.7' }), x = await t.join('あらし', { key: hex(40), writer: uuid(40), ip: '7.7.7.7' })
  await kin.say({ type: 'say', text: 'まえ' })
  await k.do({ act: 'ban', id: x.id, span: 0 })
  assert.equal(x.last('guard').rest, undefined)
  // Somebody who was there before, and somebody new who has lost every mark but the line.
  const fresh = await t.join('あたらしい', { key: hex(52), writer: uuid(52), ip: '7.7.7.7' })
  for (const v of [kin, fresh]) { assert.equal(v.closed, undefined); await v.say({ type: 'say', text: 'とめて' + v.id.slice(0, 4) }); assert.match(note(v), /確認待ち/) }
  assert(!w.all('post').some(m => m.text.startsWith('とめて')) && seen(w, 'まえ'))
  assert.deepEqual(k.all('keep').filter(m => m.act === 'alert').map(m => [m.what, m.name]), [['held', 'かぞく'], ['held', 'あたらしい']], 'said once each')
  const row = k.last('keep', 'list').people.find(p => p.id === fresh.id)
  assert.deepEqual([row.like, row.said], ['あらし', ['とめて' + fresh.id.slice(0, 4)]])
  // No other way round it.
  await fresh.say({ type: 'notes', act: 'post', place: walls[0].id, kind: categories[0], text: 'ここなら' })
  await fresh.say({ type: 'desk', act: 'post', kind: '要望', text: 'ここなら' })
  await fresh.say({ type: 'live', op: 'start', channel: 1 })
  assert(!JSON.stringify([...w.inbox, ...t.db.values()]).includes('ここなら'))
  assert.equal(fresh.last('live', undefined).op, 'error')
  await k.do({ act: 'pass', id: fresh.id })
  assert.match(note(fresh), /話せるようになりました/)
  await fresh.say({ type: 'say', text: 'こんにちは' })
  await kin.say({ type: 'say', text: 'まだ' })
  assert.deepEqual([seen(w, 'こんにちは'), seen(w, 'まだ')], [true, false], 'one of them, not the line')
  // Looked at once: also the next time.
  await fresh.say({ type: 'leave' })
  const next = await t.join('あたらしい', { writer: uuid(52), ip: '7.7.7.7' })
  await next.say({ type: 'say', text: 'ただいま' })
  assert(seen(w, 'ただいま'))
  // A line goes to others after a while, the ban itself stays.
  await later(lineFor + 1000, async () => {
    const other = await t.join('となり', { writer: uuid(53), ip: '7.7.7.7' })
    await other.say({ type: 'say', text: 'はじめまして' })
    assert.equal(note(other), undefined)
    assert.equal((await t.join('あらし', { writer: uuid(40) })).closed, 4008)
  })
  // The address is nowhere, only its fingerprint.
  assert(!JSON.stringify([...t.db.values(), ...t.rows.values()]).includes('7.7.7.7'))
})

test('nobody is looked up by their line as long as nobody is banned', async () => {
  const t = town(), { k } = await office(t), a = await t.join('あお', { writer: uuid(60), ip: '7.7.7.7' })
  await k.do({ act: 'mute', id: a.id, span: 10 })
  await k.do({ act: 'kick', id: a.id })
  const b = await t.join('べに', { ip: '7.7.7.7' })
  assert.deepEqual([t.db.has('guardSalt'), b.ws.other.kept.line], [false, undefined])
})

test('muted: everything that carries words, for the time that was said, also after coming back', async () => {
  const t = town(), { k } = await office(t), w = await t.join('みはり'), a = await t.join('あお', { key: hex(61), writer: uuid(61) })
  a.ws.other.kept.casting = 1
  a.ws.other.kept.channel = 1
  await k.do({ act: 'mute', id: a.id, span: 10 })
  assert.match(note(a), /あと10分で話せるようになります/)
  assert.equal(a.ws.other.kept.casting, undefined, 'the broadcast is over')
  await a.say({ type: 'say', text: 'きこえる？' })
  await a.say({ type: 'say', text: 'きこえる？', scope: 'here' })
  await a.say({ type: 'notes', act: 'post', place: walls[0].id, kind: categories[0], text: 'きこえる？' })
  assert.match(a.last('notes').error, /管理人が発言を止めています/)
  await a.say({ type: 'desk', act: 'post', kind: '要望', text: 'きこえる？' })
  assert.match(a.last('desk').error, /管理人が発言を止めています/)
  assert(!JSON.stringify(w.inbox).includes('きこえる'))
  // They still walk about.
  await a.say(pose({ x: 2 }))
  assert.equal(w.last('pose').x, 2)
  await a.say({ type: 'leave' })
  const back = await t.join('ちがうなまえ', { writer: uuid(61) })
  await back.say({ type: 'say', text: 'きこえる？' })
  assert.match(note(back), /管理人が発言を止めています/)
  await later(11 * 60000, async () => { back.ws.other.kept.expires = Date.now() + 90000; await back.say({ type: 'say', text: 'もういい' }) })
  assert(seen(w, 'もういい'))
  await k.do({ act: 'mute', id: back.id, span: 0 })
  assert.deepEqual(names(k), ['mute ちがうなまえ'], 'the newer one takes the place of the one before')
  await k.do({ act: 'free', id: k.last('keep', 'guard').marks[0].id })
  assert.equal(note(back), 'また話せるようになりました')
  await back.say({ type: 'say', text: 'やっと' })
  assert(seen(w, 'やっと'))
})

test('sent out: gone at once, and back after a minute, not by a page that tries again by itself', async () => {
  const t = town(), { k } = await office(t), a = await t.join('あお', { writer: uuid(62) })
  await k.do({ act: 'kick', id: a.id })
  assert.deepEqual([a.closed, a.last('guard').act, names(k)], [4008, 'kick', []])
  assert.equal((await t.join('あお', { writer: uuid(62) })).closed, 4008)
  await later(kickFor + 1000, async () => assert.equal((await t.join('あお', { writer: uuid(62) })).closed, undefined))
})

test('reports: told in the room at once, kept for a day, and enough to stop somebody who has gone', async () => {
  const t = town(), a = await t.join('あお', { key: hex(63), writer: uuid(63), ip: '7.7.7.7' }), b = await t.join('べに', { writer: uuid(64) })
  // One from before this was there has neither a number nor a device.
  t.db.set('reports', [{ at: Date.now() - 1000, author: { id: 'old', name: 'むかし' }, text: 'まえの', reporter: 'x' }])
  const { k } = await office(t)
  await a.say({ type: 'say', text: 'ひどいこと' })
  await b.say({ type: 'report', id: a.id, key: b.last('post').key })
  assert.equal(note(b), '発言を通報しました')
  assert.deepEqual([k.last('keep', 'alert').what, k.last('keep', 'alert').name], ['report', 'あお'])
  const view = () => k.last('keep', 'guard').reports
  assert.deepEqual(view().map(r => [r.name, r.text, r.by, r.here]), [['あお', 'ひどいこと', 'べに', true], ['むかし', 'まえの', undefined, undefined]])
  // The room is told what it needs, not whose device or purse it was.
  assert(!JSON.stringify(k.all('keep')).match(new RegExp(uuid(63) + '|' + uuid(64) + '|7\\.7\\.7|writer|purse|"line"')))
  assert(!JSON.stringify([...t.db.values()]).includes('7.7.7.7'), 'the address is not in the report')
  await k.do({ act: 'ban', id: view()[1].id, span: 60 })
  assert.equal(k.last('keep', 'no').text, 'その人は、もう見つかりません')
  await a.say({ type: 'leave' })
  t.sleep()
  await k.do({ act: 'ban', id: view()[0].id, span: 60 })
  assert.equal((await t.join('あお', { writer: uuid(63) })).closed, 4008)
  const like = await t.join('となり', { writer: uuid(65), ip: '7.7.7.7' })
  await like.say({ type: 'say', text: 'あの' })
  assert.match(note(like), /確認待ち/)
  await k.do({ act: 'clear', id: view()[0].id })
  assert.equal(view().length, 1)
  // A note on a board is reported the same way.
  await b.say({ type: 'notes', act: 'post', place: walls[0].id, kind: categories[0], text: 'いやな伝言' })
  const c = await t.join('きいろ')
  await c.say({ type: 'notes', act: 'report', id: c.last('welcome').notes.items[0].id })
  assert.deepEqual([view()[0].name, view()[0].text, view()[0].kind, view()[0].by], ['べに', 'いやな伝言', 'note', 'きいろ'])
  await later(reportFor + 1000, async () => { k.ws.other.kept.expires = Date.now() + 90000; await t.box.alarm() })
  assert.deepEqual([view(), t.db.has('reports')], [[], false])
})

test('who has just left can still be stopped, and is forgotten after an hour', async () => {
  const t = town(), { k } = await office(t), a = await t.join('あお', { writer: uuid(66) })
  await a.say({ type: 'leave' })
  const { left } = k.last('keep', 'list')
  assert.deepEqual(left.map(p => [Object.keys(p).sort().join(), p.name]), [['at,id,name', 'あお']])
  await k.do({ act: 'ban', id: a.id, span: 60 })
  assert.deepEqual([(await t.join('あお', { writer: uuid(66) })).closed, k.last('keep', 'list').left], [4008, []])
  const b = await t.join('べに', { writer: uuid(67) })
  await b.say({ type: 'leave' })
  assert(!JSON.stringify([...t.db.values()]).includes('べに'), 'not written down')
  await later(leftFor + 1000, async () => {
    k.ws.other.kept.expires = Date.now() + 90000
    await k.do({ act: 'list' })
    assert.deepEqual(k.last('keep', 'list').left, [])
  })
})

test('who may do it, and to whom: never to the keeper, nor to somebody appointed, nor by anybody else', async () => {
  const t = town(), { k, key } = await office(t), a = await t.join('あお', { key: hex(70), writer: uuid(70) })
  const { v: aid, key: aidKey } = await appointed(t, k, 'てつだい', hex(71))
  await k.do({ act: 'ban', id: aid.id, span: 60 })
  assert.match(k.last('keep', 'no').text, /先に任命を取り消してください/)
  await aid.say({ type: 'leave' })
  assert.deepEqual(k.last('keep', 'list').left, [], 'who went to the room, or may, is not among those who left')
  const s = await t.join('てつだい', { keep: aidKey, writer: uuid(71) })
  await s.say({ type: 'bank', act: 'open', key: aidKey })
  await k.say({ type: 'leave' })
  const boss = await t.join('ふつう', { key, writer: uuid(1) })
  await s.say({ type: 'keep', act: 'ban', id: boss.id, span: 60 })
  assert.deepEqual([s.last('keep', 'no').text, boss.closed], ['管理人には使えません', undefined])
  // Somebody appointed does the same as the keeper, and the record says who it was.
  await s.say({ type: 'keep', act: 'mute', id: a.id, span: 60, why: '  あとで話す ' })
  await s.say({ type: 'keep', act: 'log' })
  const [line] = s.last('keep', 'log').log
  assert.deepEqual([line.act, line.by, line.name, line.span, line.why], ['mute', 'てつだい', 'あお', 60, 'あとで話す'])
  // Not from the streets, not as a guest, not with other spans.
  for (const act of ['watch', 'log', 'mute', 'kick', 'ban', 'free', 'pass', 'clear']) { a.ws.other.kept.window = 0; await a.say({ type: 'keep', act, id: boss.id, span: 60 }); await boss.say({ type: 'keep', act, id: a.id, span: 60 }) }
  assert.deepEqual([a.all('keep'), boss.all('keep'), a.closed], [[], [], undefined])
  await s.say({ type: 'keep', act: 'invite', id: a.id, minutes: 10 })
  const g = await t.join('あお', { keep: a.last('keep', 'invited').key, writer: uuid(70) }), n = s.last('keep', 'guard').marks.length
  for (const act of ['watch', 'log', 'ban', 'free']) await g.say({ type: 'keep', act, id: boss.id, span: 60 })
  assert.deepEqual([g.all('keep'), boss.closed], [[], undefined])
  for (const span of [5, -1, '60', null, 1e9, undefined]) { s.ws.other.kept.window = 0; await s.say({ type: 'keep', act: 'ban', id: a.id, span }) }
  assert.equal(s.last('keep', 'guard').marks.length, n)
  // A guest who is banned leaves the room, and is not let into the town either.
  await s.say({ type: 'keep', act: 'ban', id: a.id, span: 60 })
  assert.deepEqual([g.closed, (await t.join('あお', { writer: uuid(70) })).closed], [4006, 4008])
})

test('the record: every deed is in it or has not happened, nobody can take a line out, and it does not grow for ever', async () => {
  const t = town(), { k } = await office(t), a = await t.join('あお', { key: hex(72), writer: uuid(72) }), b = await t.join('べに', { writer: uuid(73) })
  t.kv.full = true
  await k.do({ act: 'ban', id: a.id, span: 60 })
  assert.deepEqual([a.closed, /保存できません/.test(k.last('keep', 'no').text)], [undefined, true])
  t.kv.full = false
  await b.say({ type: 'desk', act: 'post', kind: '要望', text: 'ねこをふやして' })
  assert.deepEqual([k.last('keep', 'alert').what, k.last('keep', 'alert').name], ['desk', 'べに'])
  // Those who were appointed answer and clear away too, and it is written down.
  const { v: aid } = await appointed(t, k, 'てつだい', hex(74)), { id } = t.db.get('desk')[0]
  await aid.say({ type: 'desk', act: 'reply', id, text: 'ふやします' })
  await aid.say({ type: 'desk', act: 'remove', id })
  await a.say({ type: 'desk', act: 'remove', id })
  await k.do({ act: 'kick', id: b.id })
  await k.do({ act: 'log' })
  const acts = k.last('keep', 'log').log.map(l => l.act + ' ' + l.by)
  assert.deepEqual(acts, ['kick かんり', 'remove てつだい', 'reply てつだい', 'redeem てつだい', 'issue かんり'])
  const old = t.db.get('keepLog')
  t.db.set('keepLog', Array.from({ length: logMost }, () => old[0]))
  t.sleep()
  await k.do({ act: 'mute', id: a.id, span: 10 })
  assert.deepEqual([t.db.get('keepLog').length, t.db.get('keepLog').at(-1).act], [logMost, 'mute'])
})

test('times in words', () => {
  assert.deepEqual([...muteSpans, ...banSpans].map(spanText), ['10分', '1時間', '1日', '解除するまで', '1時間', '1日', '7日', '30日', '解除するまで'])
  assert.deepEqual([1, 59 * 60000, 60 * 60000, 47.5 * 3600000, 48 * 3600000, 6.1 * 86400000].map(restText), ['1分', '59分', '1時間', '48時間', '2日', '7日'])
})
