import test from 'node:test'
import assert from 'node:assert/strict'
import { NoticeWall } from '../worker/notices.js'
import { checkNote, lifetime, capacity, cooldownMs, perWriter } from '../src/notices.js'

const post = { act:'post', kind:'配信予定', place:'hill', text:'今夜20時から高台で配信' }
const user = i => ({ id:'session'+i, name:'旅人'+i, writer:'device'+i })
async function setup() {
  let saved
  const storage = { get:()=>structuredClone(saved), put:(_,v)=>{saved=structuredClone(v)}, delete:()=>{saved=null} }
  const wall = new NoticeWall(storage)
  await wall.load()
  return {wall,storage}
}

test('wall validates text, reader data and the location whitelist on the server', async () => {
  for (const s of ['０９０－１２３４－５６７８','e x a m p l e . c o m','test＠mail','死　ね','a'.repeat(81),
    '住所を書いて','○○市桜町2丁目','LINE 交換','https://test','12.34.56.78',{},'きた\nね']) assert.ok(checkNote(s))
  assert.equal(checkNote(post.text),'')
  // English has a space after a full stop, and words with "line" in them.
  for (const s of ['Hi! It is in Settings. Thanks!','See you. Bye','I am online now. I like it','Plan B. Good night','Wait for the finish line','e.g. the pier'])
    assert.equal(checkNote(s),'',s)
  for (const s of ['example. com','go to example. com now','e x a m p l e. c o m','my LINE ID is abc','L I N E 交換','LINEで話そう','line: abc','see test.example','example.com. Thanks'])
    assert.ok(checkNote(s),s)
  const {wall} = await setup()
  for (const invalid of [{text:'http://test'},{place:'constructor'},{kind:'photo'}])
    assert.ok(await wall.change(user(0),{...post,...invalid},10))
  assert.equal(await wall.change(user(0),post,10),'')
  const note = wall.snapshot(15).items[0]
  assert.ok(!('writer' in note) && !('flags' in note))
  assert.equal(note.name,user(0).name)
})

test('concurrent posts are limited across reconnects, persisted and expire after 24h', async () => {
  const {wall,storage} = await setup()
  const results = await Promise.all([wall.change(user(1),post,1),wall.change(user(1),post,1)])
  assert.equal(results.filter(r=>!r).length,1)
  assert.ok(await wall.change({...user(2),writer:user(1).writer},post,1000))
  for (let i=1;i<perWriter;i++) assert.equal(await wall.change(user(1),post,1+cooldownMs*i),'')
  assert.ok(await wall.change(user(1),post,1+cooldownMs*perWriter))
  const restored = new NoticeWall(storage)
  await restored.load()
  assert.equal(restored.snapshot(lifetime).items.length,perWriter)
  assert.equal(restored.snapshot(lifetime+1).items.length,perWriter-1)
  await restored.expire(2*lifetime)
  assert.equal(storage.get(),null)
})

test('board capacity, independent reports, removal rights and storage failure are isolated', async () => {
  const {wall,storage} = await setup()
  for (let i=0;i<capacity;i++) assert.equal(await wall.change(user(i),post,1),'')
  assert.ok(await wall.change(user(99),post,2))
  const {id} = wall.snapshot(4).items.at(-1)
  assert.ok(await wall.change(user(100),{act:'remove',id},6))
  assert.equal(await wall.change(user(100),{act:'report',id},6),'')
  assert.ok(await wall.change(user(100),{act:'report',id},7))
  for (const i of [101,102]) assert.equal(await wall.change(user(i),{act:'report',id},7),'')
  assert.equal(wall.snapshot(9).items.length,capacity-1)
  storage.put = async()=>{throw Error('limit')}
  assert.match(await wall.change(user(110),post,10),/休止/)
  assert.equal(wall.snapshot(11).items.length,capacity-1)
})
