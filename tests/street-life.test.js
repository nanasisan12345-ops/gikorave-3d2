import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { hand, sip, isDrink } from '../src/drinks.js'
import { share } from '../worker/share.js'
import { stampBook, pause } from '../src/errands.js'
import { photoFriends } from '../src/gestures.js'
import { seasonalWalk, trailType } from '../src/season-walk.js'
import { Ambience } from '../src/ambience.js'
import { Ground } from '../src/town.js'

test('sip walking and seated, defer during a dance, and open the prize only once', () => {
  const p = { action:'walk' }
  assert.equal(isDrink('constructor'),false)
  assert.ok(hand(p,'tea',0,true))
  sip(p,1)
  assert.equal(p.sips,1)
  p.action = 'dance'
  sip(p,16)
  assert.equal(p.sips,1)
  p.action = 'sit'
  sip(p,17)
  assert.equal(p.sips,2)
  sip(p,32)
  assert.match(sip(p,34),/もう1本/)
  assert.equal(p.extra,false)
  for (const t of [40,60,80,82]) sip(p,t)
  assert.equal(p.drink,null)
})

test('gift requires consent, same room, proximity and an unexpired, single-use offer', () => {
  const socket = (id,x,drink) => ({
    state:{ id, room:'street', pose:{ room:'street', x,z:13,drink } }, inbox:[],
    deserializeAttachment() { return structuredClone(this.state) },
    serializeAttachment(v) { this.state = structuredClone(v) },
    send(data) { this.inbox.push(JSON.parse(data)) },
  })
  const a = socket('a',0,'peach'), b = socket('b',1,null)
  const send = (ws,act,id,t) => share(ws,ws.deserializeAttachment(),{act,id},t,[a,b],()=>{})
  send(a,'offer','b',1000)
  assert.equal(b.inbox[0].act,'offer')
  assert.equal(a.state.pose.drink,'peach')
  b.state.pose.x = 7
  send(b,'take','a',2000)
  b.state.pose.x = 2
  b.state.room = b.state.pose.room = 'plaza'
  send(b,'take','a',3000)
  b.state.room = b.state.pose.room = 'street'
  send(b,'take','a',22000)
  assert.equal(b.state.pose.drink,null)
  send(a,'offer','b',24000)
  send(b,'take','a',25000)
  assert.equal(b.state.pose.drink,'peach')
  assert.equal(a.state.pose.drink,null)
  send(b,'take','a',27000)
  assert.equal(a.inbox.length,1)
  assert.equal(a.state.offer,undefined)
})

test('one delivery per walk, saved stamps per name and no immediate repeat', () => {
  const db = new Map()
  const storage = { getItem:key => db.get(key), setItem:(key,v) => db.set(key,v) }
  const first = stampBook(storage,'a')
  const q = first.visit('あかり',1)
  assert.equal(q.to,'しずく')
  assert.equal(first.visit('なぎ',2),undefined)
  const book = stampBook(storage,'a')
  assert.equal(book.active,q)
  assert.equal(book.visit('しずく',3),q)
  assert.equal(book.visit('あかり',5000),undefined)
  assert.deepEqual(stampBook(storage,'a').stamps,[q.stamp])
  assert.equal(stampBook(storage,'b').stamps.length,0)
  assert.equal(book.next('あかり',3+pause),q)
})

test('only available NPCs pose, with at most one local walk-in and no patrol change', () => {
  const player = {x:0,z:13}
  const friends = [-3,4,5].map(x=>({ x,z:12, npc:true, action:'idle', photo:{} }))
  const remote = {x:1,z:13,action:'idle',photo:{}}
  const dj = {x:0,z:10,npc:true,dj:true,action:'idle',photo:{}}
  photoFriends([player,...friends,remote,dj],player,new Ground(),0,()=>0)
  assert.equal(friends[0].photo.pose,'peace')
  assert.equal(friends[1].photo.pose,'wave')
  assert.equal(friends.filter(p=>p.photo.visitor).length,1)
  assert.equal(friends[0].x,-3)
  assert.deepEqual(remote.photo,{})
  assert.deepEqual(dj.photo,{})
  assert.deepEqual(friends[2].photo,{})
})

test('dusk chime respects suspended audio and a silent environment bus', () => {
  const notes = []
  const gain = { value:0, setTargetAtTime() {} }
  const sound = Object.assign(Object.create(Ambience.prototype),{
    c:{ state:'running', currentTime:0, createGain:()=>({gain,connect(){}}) },
    out:{gain}, bellNote(...args){notes.push(args)},
  })
  sound.evening()
  gain.value = .16
  sound.c.state = 'suspended'
  sound.evening()
  assert.equal(notes.length,0)
  sound.c.state = 'running'
  sound.evening()
  assert.equal(notes.length,12)
  sound.silenceBell()
  assert.equal(sound.bell,null)
})

test('seasonal footprints and leaves have a fixed draw budget and expire', () => {
  assert.equal(trailType('夏','晴れ'),null)
  assert.equal(trailType('秋','雨'),null)
  assert.equal(trailType('冬','晴れ'),null)
  for (const [season,weather,type] of [['春','晴れ','petal'],['秋','晴れ','leaf'],['冬','雪','snow']]) {
    assert.equal(trailType(season,weather),type)
    const root = new Group(), tick = seasonalWalk(root)
    const p = { room:'street', action:'walk',x:0,z:13,dir:1 }
    const climate = { season,weather,settings:{density:1} }
    for (let i=0;i<90;i++) {
      p.z += .5
      tick(i*.08,p,climate)
    }
    assert.equal(root.children.length,1)
    assert.ok(root.children[0].visible && root.children[0].count <= 12)
    p.action='idle'
    tick(17,p,climate)
    assert.equal(root.children[0].visible,false)
  }
})
