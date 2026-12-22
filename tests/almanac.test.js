import {test} from 'node:test'
import assert from 'node:assert/strict'
import {festival,moonAt,patterns} from '../src/almanac.js'
import {embark,lagoon,landings,wetPose,swimPoint} from '../src/swimming.js'
import {roomAt} from '../src/town.js'

test('Moon follows the four principal phases without moving the sky disc',()=>{
  // USNO phases of the Moon, December 2026, UT. Compare circular distance.
  for(const [i,date] of ['09T00:52','17T05:42','24T01:28','30T18:59'].entries()){
    const delta=moonAt(Date.parse('2026-12-'+date+'Z'))-i*Math.PI/2
    assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.02)
  }
  assert.equal(moonAt(NaN),Math.PI)
  assert.equal(moonAt(Infinity,.39),.39)
})

test('Tokyo fireworks use a shared launch time, with one pattern per show and no midnight encore',()=>{
  const first=Date.parse('2026-12-22T19:00:00+09:00')
  assert.equal(festival(first-600000),null)
  assert.equal(festival(first-25000).t,-25)
  assert.equal(festival(first+14000),null)
  const seen=new Set()
  for(let i=0;i<30;i++){
    const time=first+600000*i
    const {n,pattern}=festival(time)
    const late=festival(time+2730)
    assert.equal(late.n,n)
    assert.equal(late.t,2.73)
    assert.equal(late.pattern,pattern)
    assert.notEqual(pattern,festival(time-600000)?.pattern)
    seen.add(pattern)
  }
  assert.equal(seen.size,patterns.length)
  assert.equal(festival(first+18000000),null)
  assert.equal(festival(NaN),null)
})

test('Sea access is restricted to the two landings and the sandy shore',()=>{
  for(const a of landings){
    const p={x:a.x,z:a.z,room:roomAt(a.x,a.z)}
    assert.equal(embark(p),a)
    for(const key of ['ticket','activity','seat','swim'])assert.equal(embark({...p,[key]:1}),undefined)
    assert.deepEqual(swimPoint(a.waterX,a.waterZ),{x:a.waterX,z:a.waterZ})
  }
  assert.equal(embark({room:'sea',x:24,z:39}),landings[0])
  assert.equal(embark({room:'sea',x:30,z:18}),undefined)
})

test('Water movement slides along the lagoon perimeter and rejects out of bounds network poses',()=>{
  const p={x:28,z:33,room:'sea',swim:2,seat:-1}
  for(const x of [-100,100])for(const z of [-100,100]){
    lagoon.advance(p,x,z)
    assert.equal(roomAt(p.x,p.z),'sea')
    assert.equal(wetPose(p),true)
    assert.equal(lagoon.advance(p,x,z),0)
  }
  assert.equal(wetPose({...p,swim:1}),true)
  for(const bad of [{room:'street'},{gallery:true},{seat:1},{x:25},{z:45},{swim:3},{swim:'1'},{x:NaN}])
    assert.equal(wetPose({...p,...bad}),false)
})
