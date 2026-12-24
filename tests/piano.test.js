import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pieces, samples, duration, pieceAt, trackFor } from '../src/piano-pieces.js'
import { arrange, scores } from '../src/piano-score.js'
import { streetPiano, strike, pianoVolume } from '../src/street-piano.js'
import { active, piano, pianos, exitPoint, gate, reserve, nearFacility, cabin, wheel, lap, spot, pianistStart } from '../src/attractions.js'
import { attraction } from '../worker/attractions.js'

const start=133000
const player={room:'sea',...piano}
const bank=samples.map((name)=>({name,duration:4}))
function audio(){
  const notes=[],levels=[]
  const gain={setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(v){levels.push(v)}}
  const ctx={
    state:'running',currentTime:1,
    createGain:()=>({gain,connect:b=>b,disconnect(){}}),
    // No oscillator or other instrument is available to these tests.
    createBufferSource:()=>({
      playbackRate:{value:1},connect:b=>b,stop(){},
      start(at,offset){notes.push([this.buffer.name,this.playbackRate.value,at,offset])},
    }),
  }
  return {notes,levels,ctx,ambience:{out:{}},ambientVolume:.2}
}
test('piano pack contains all thirteen locally served MP3 samples',async()=>{
  for(const name of samples){
    const data=await readFile(new URL('../assets/piano/'+name+'.mp3',import.meta.url))
    assert.ok(data.length>20000 && (data[0]===255||data.toString('ascii',0,3)==='ID3'))
  }
})
for(const [track,piece] of Object.entries(pieces)){
  test(track+' score has full bars, bounded polyphony and only sampled piano notes',()=>{
    assert.equal(scores[track].length,piece.bars)
    for(const [,bar] of scores[track]) assert.equal(bar.split(' ').length,2*piece.beats)
    const notes=arrange(track), end=duration({track})/1000, music=audio()
    assert.ok(end>=60 && end<=120 && notes.length>150)
    for(const note of notes){
      assert.ok(note.gain>0 && note.gain<=1.1 && note.hold>0)
      assert.ok(note.time>=0 && note.time+note.hold<=end+.001)
      assert.ok(notes.filter(n=>n.time<=note.time && n.time+n.hold+.38>note.time).length<=12)
      strike(music.ctx,music.ambience.out,bank,note,note.time)
    }
    assert.equal(music.notes.length,notes.length)
    assert.ok(music.notes.every(([sample,rate])=>samples.includes(sample)&&rate>.66&&rate<1.3))
    assert.ok(notes.at(-1).time>end-4)
  })
}
test('one player determines the track and the same reservation ends for everyone',()=>{
  assert.deepEqual([0,1,2,3].map(trackFor),['night','dusk','day','day'])
  assert.equal(pieceAt(Date.UTC(2026,0,1,8),'__proto__'),'dusk')
  const poses=[], errors=[]
  const socket=()=>({serializeAttachment(v){this.value=v},deserializeAttachment(){return this.value},
    send(s){errors.push(JSON.parse(s).error)}})
  const a=socket(),b=socket()
  const town={members:()=>[a,b],broadcast:m=>poses.push(m.pose)}
  for(const w of [a,b]) w.serializeAttachment({room:'sea',pose:{...player}})
  attraction(town,a,a.value,'piano',start,'night')
  assert.deepEqual(poses[0].activity,{kind:'piano',start,track:'night'})
  attraction(town,b,b.value,'piano',start+82000,'dusk')
  assert.match(errors[0],/演奏中/)
  assert.equal(active(poses[0].activity,start+95999),true)
  assert.equal(active(poses[0].activity,start+96000),false)
  attraction(town,b,b.value,'piano',start+96000,'day')
  assert.equal(poses[1].activity.track,'day')
  attraction(town,b,b.value,'leave',start+96500)
  assert.equal(poses[2].activity,undefined)
  assert.equal(pianistStart(360500),360000)
  assert.equal(pianistStart(460000),null)
})
test('the roof piano is reserved, heard and left apart from the one at the harbour',async t=>{
  globalThis.document={hidden:false}
  t.after(()=>delete globalThis.document)
  const top={room:'jinja',x:pianos.silo.x,z:pianos.silo.z},poses=[],errors=[]
  const socket=()=>({serializeAttachment(v){this.value=v},deserializeAttachment(){return this.value},send(s){errors.push(JSON.parse(s).error)}})
  const a=socket(),b=socket(),c=socket(),town={members:()=>[a,b,c],broadcast:m=>poses.push(m.pose)}
  for(const w of [a,b]) w.serializeAttachment({room:'jinja',pose:{room:'jinja',x:top.x-.7,z:top.z}})
  c.serializeAttachment({room:'sea',pose:{...player}})
  attraction(town,a,a.value,'silo',start,'night')
  assert.deepEqual(poses[0].activity,{kind:'silo',start,track:'night'})
  assert.equal(town.pianoUntil,undefined)
  attraction(town,b,b.value,'silo',start+1000,'day')
  assert.match(errors[0],/演奏中/)
  // The harbour piano is free at the same time, and out of reach from the roof.
  attraction(town,c,c.value,'piano',start+1000,'day')
  assert.equal(poses[1].activity.kind,'piano')
  attraction(town,b,b.value,'piano',start+2000,'day')
  assert.equal(poses.length,2)
  assert.deepEqual([spot(poses[0].activity,start).x>top.x,exitPoint(poses[0].activity).x<top.x],[true,true])
  assert.equal(pianoVolume(top,'silo'),1)
  assert.equal(pianoVolume(top),0)
  assert.equal(pianoVolume(player,'silo'),0)
  const music=audio(),tick=streetPiano(music,null,async()=>bank,'silo')
  assert.equal(tick(start,top,[]),'')
  const peers=[{activity:poses[0].activity}]
  tick(start+4000,top,peers);await new Promise(resolve=>setImmediate(resolve));tick(start+4000,top,peers)
  assert.ok(music.notes.length>0)
  assert.equal(tick(start+4000,player,peers),'')
})
test('late join, range, mute and manual stop all use the current shared performance',async t=>{
  globalThis.document={hidden:false}
  t.after(()=>delete globalThis.document)
  const music=audio(), performer={}
  const tick=streetPiano(music,performer,async()=>bank)
  const activity=reserve(player,'piano',start,[],'dusk')
  const peers=[{activity}]
  const at=start+36510
  assert.match(tick(at,player,peers),/夕凪/)
  await new Promise(resolve=>setImmediate(resolve))
  assert.match(tick(at,player,peers),/0:44/)
  assert.ok(music.notes.length>0 && music.notes.length<9)
  assert.ok(music.notes.some(n=>n[3]>0))
  const count=music.notes.length
  tick(at,player,peers)
  assert.equal(music.notes.length,count)
  assert.equal(pianoVolume(player),1)
  tick(at+100,{...player,z:player.z+7},peers)
  assert.equal(music.levels.at(-1),.25)
  assert.equal(tick(at+105,{...player,z:player.z+14},peers),'')
  assert.equal(music.levels.at(-1),0)
  assert.equal(pianoVolume({...player,room:'island'}),0)
  music.ambientVolume=0
  assert.match(tick(at+3000,player,peers),/消音中/)
  music.ambientVolume=.15
  assert.equal(tick(at+3200,player,[]),'')
  assert.equal(music.notes.length,count)
  const npcTime=360500
  assert.match(tick(npcTime,player,[]),/演奏中/)
  const guest=reserve(player,'piano',npcTime+100,[],'night')
  tick(npcTime+100,player,[{activity:guest}])
  assert.equal(tick(npcTime+600,player,[]),'')
  const joining=streetPiano(music,{},async()=>bank)
  assert.equal(joining(npcTime+600,player,[],guest.start+duration(guest)),'')
})
test('wheel boarding stays on the piano side and both seats follow the hanging cabin',()=>{
  const p={...gate,room:'sea'}
  assert.ok(nearFacility(p,'wheel')&&!nearFacility(p,'piano'))
  assert.ok(!nearFacility({...wheel,room:'sea'},'wheel'))
  const a=reserve(p,'wheel',start,[]),b=reserve(p,'wheel',start,[a])
  assert.equal(a.index,b.index)
  assert.notEqual(a.seat,b.seat)
  assert.equal(reserve(p,'wheel',start,[a,b]),null)
  for(let t=a.start;t<a.start+lap;t+=500){
    const q=cabin(t,a.index)
    for(const seat of [a,b]){
      const pos=spot(seat,t)
      assert.ok(Math.abs(pos.x-q.x)<.6 && pos.z===q.z && pos.y===q.y-2.06)
    }
  }
})
