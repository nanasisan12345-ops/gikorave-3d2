import test from 'node:test'
import assert from 'node:assert/strict'
import { Desk } from '../worker/desk.js'
import { NoticeWall } from '../worker/notices.js'
import { checkReply, checkReport, reportKinds, reportLimit, reportPause, reportsADay, reportsEach, reportsMost, tidyReport } from '../src/keeper-notes.js'
import { checkNote, lifetime } from '../src/notices.js'

const day = 86400000, post = { act: 'post', kind: '不具合', text: '観覧車から降りると\n橋の下に出ます' }

function town() {
  const kept = new Map(), all = []
  const place = { bank: { isWarden: m => !!m.keeper }, members: () => all }
  const kv = { get: k => structuredClone(kept.get(k)), put: (k, v) => kept.set(k, structuredClone(v)), delete: k => kept.delete(k) }
  const desk = new Desk(place, kv)
  const come = (name, more) => {
    let state = { id: 'id-' + name, writer: 'w-' + name, name, ...more }
    const ws = { got: [], send: t => ws.got.push(JSON.parse(t)), deserializeAttachment: () => structuredClone(state), serializeAttachment: s => { state = structuredClone(s) } }
    all.push(ws)
    return ws
  }
  const act = (ws, msg, at = 0, on = desk) => {
    for (const w of all) w.got.length = 0
    on.handle(ws, ws.deserializeAttachment(), msg, at)
    return ws.got.find(m => m.act)?.error
  }
  const list = (ws, at, on) => { act(ws, { act: 'list' }, at, on); return ws.got[0].all }
  return { desk, kv, kept, place, all, come, act, list }
}

test('a report may have several lines, and says what is wrong with it otherwise', () => {
  assert.equal(tidyReport(' あ\r\nい\u200b\u0007\n\n\n\nう \n'), 'あ\nい\n\nう')
  assert.equal(tidyReport({}), '')
  assert.equal(checkReport('要望', 'あ'.repeat(reportLimit)), '')
  assert.equal(checkReport('不具合', post.text), '')
  assert.equal(checkReply('Hi! The camera is smoother now, and you can switch to English in Settings. Thanks for the ideas!'), '')
  for (const [kind, text] of [['ひとこと', 'あ'], ['要望', ''], ['要望', 'あ'.repeat(reportLimit + 1)], ['要望', 'くわしくは\nhttps://test'], ['要望', '090-1234-\n5678'], ['要望', '死\nね']])
    assert.ok(checkReport(kind, text), text.slice(0, 20))
  // The notices of a day keep their own limits.
  assert.match(checkNote('a'.repeat(81)), /80文字/)
  assert.ok(checkNote('きた\nね'))
})

test('everybody can read it, it outlives the day and a sleep of the server', () => {
  const t = town(), a = t.come('あお'), b = t.come('b'), idle = t.come('idle')
  t.list(b)
  assert.equal(t.act(a, post, 1000), undefined)
  const seen = b.got[0].put
  assert.deepEqual(Object.keys(seen).sort(), ['at', 'id', 'kind', 'name', 'text'])
  assert.deepEqual([seen.name, seen.text, seen.kind], ['あお', post.text, '不具合'])
  // Those who never opened it are not sent anything.
  assert.equal(idle.got.length, 0)
  const woken = new Desk(t.place, t.kv), later = t.list(idle, 400 * day, woken)
  assert.equal(later.length, 1)
  assert.equal(later[0].text, post.text)
})

test('only the writer rewrites it, only the writer and the keeper take it down', () => {
  const t = town(), a = t.come('a', { purse: 'pa' }), b = t.come('b'), k = t.come('k', { keeper: true })
  t.act(a, post)
  const id = t.desk.load()[0].id, edit = { act: 'edit', id, kind: '要望', text: '橋の下に出ないように' }
  const rights = ws => { const n = t.list(ws)[0]; return [!!n.mine, !!n.clear] }
  assert.deepEqual([rights(a), rights(b), rights(k)], [[true, true], [false, false], [false, true]])
  assert.match(t.act(b, edit, 5), /本人だけ/)
  assert.match(t.act(k, edit, 5), /本人だけ/)
  assert.match(t.act(b, { act: 'remove', id }, 5), /本人と管理人だけ/)
  // There is no complaint that could make it disappear.
  for (let i = 0; i < 5; i++) t.act(t.come('r' + i), { act: 'report', id }, 5)
  assert.equal(t.desk.load().length, 1)
  assert.equal(t.desk.load()[0].text, post.text)
  assert.equal(t.act(a, edit, 7), undefined)
  assert.deepEqual([b.got[0].put.text, b.got[0].put.kind, b.got[0].put.edited, b.got[0].put.at], [edit.text, '要望', 7, 0])
  assert.ok(t.act(a, { ...edit, text: 'https://test' }, 8))
  assert.equal(t.desk.load()[0].text, edit.text)
  // On the next visit the device is known, on another device the purse.
  assert.deepEqual(rights(t.come('a2', { writer: 'w-a' })), [true, true])
  assert.deepEqual(rights(t.come('a3', { purse: 'pa' })), [true, true])
  assert.deepEqual(rights(t.come('a')), [true, true])
  assert.equal(t.act(k, { act: 'remove', id }, 9), undefined)
  assert.equal(b.got[0].gone, id)
  assert.ok(!t.kept.has('desk'))
  assert.match(t.act(a, edit, 10), /もう消えて/)
  t.act(a, post, reportPause)
  assert.equal(t.act(a, { act: 'remove', id: t.desk.load()[0].id }, reportPause + 1), undefined)
  assert.equal(t.desk.load().length, 0)
})

test('someone without a purse does not own what others without one have written', () => {
  const t = town(), a = t.come('a'), b = t.come('b')
  t.act(a, post)
  assert.equal(t.list(b)[0].mine, undefined)
})

test('one person, one day and the whole part have limits', () => {
  const t = town(), a = t.come('a')
  assert.equal(t.act(a, post, 1), undefined)
  assert.match(t.act(a, post, reportPause), /1分/)
  // Taking it down does not shorten the wait.
  t.act(a, { act: 'remove', id: t.desk.load()[0].id }, 2)
  assert.match(t.act(a, post, 3), /1分/)
  for (let i = 1; i <= reportsEach; i++) assert.equal(t.act(a, post, i * reportPause + 1), undefined)
  assert.match(t.act(a, post, 9 * reportPause), /5件まで/)
  for (let i = reportsEach; i < reportsADay; i++) assert.equal(t.act(t.come('n' + i), post, 10 * reportPause), undefined)
  assert.match(t.act(t.come('late'), post, 11 * reportPause), /きょう/)
  for (let i = reportsADay; i < reportsMost; i++) assert.equal(t.act(t.come('m' + i), post, Math.ceil(i / 30) * 2 * day), undefined)
  assert.match(t.act(t.come('last'), post, 99 * day), /いっぱい/)
  // A full part fits easily into one row and one message.
  assert.ok(new TextEncoder().encode(JSON.stringify(t.desk.load())).length < 100000)
})

test('what could not be written down has not happened', () => {
  const t = town(), a = t.come('a')
  t.kv.put = () => { throw Error('full') }
  assert.match(t.act(a, post), /保存できません/)
  assert.equal(t.desk.load().length, 0)
})

test('it takes no place on the notice board of a day, and that board still forgets', async () => {
  const t = town(), a = t.come('a')
  t.act(a, post, 1)
  let saved
  const wall = new NoticeWall({ get: () => structuredClone(saved), put: (_, v) => { saved = structuredClone(v) }, delete: () => { saved = undefined } })
  await wall.load()
  assert.equal(await wall.change(a.deserializeAttachment(), { act: 'post', place: 'hill', kind: 'ひとこと', text: 'こんばんは' }, 1), '')
  await wall.expire(2 * lifetime)
  assert.equal(wall.snapshot(2 * lifetime).items.length, 0)
  assert.equal(t.desk.load().length, 1)
  assert.equal(reportKinds.length, 2)
})
