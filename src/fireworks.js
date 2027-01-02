import { T } from './art.js'
import { glare } from './night-light.js'
import { LAST, RISE, colorOf, companions, sparkMaterial, sparks } from './fireworks-show.js'
import { burst } from './almanac.js'
import { overSea } from './bulletin.js'
import { isHotel } from './hotel-plan.js'
import { actor } from './actors.js'
import { occupied, sitDown,stepSeat } from './seating.js'

// All launches are functions of the server epoch. No per-player timers,
// random draws or continuous network traffic, even after a tab was asleep.
function points(shape,count) {
  const c=document.createElement('canvas');c.width=210;c.height=150
  const ctx=c.getContext('2d')
  ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=3
  ctx.translate(105,75)
  const paths=[
    '', 'M0 61 C-142 -32 -42 -91 0 -34 C42 -91 142 -32 0 61Z',
    'M0 -63 L16 -19 L65 -19 L25 9 L40 57 L0 29 L-40 57 L-25 9 L-65 -19 L-16 -19Z',
    'M-66 9L-55 -57L-18 -31H18L55 -57L66 9Q68 53 0 53Q-68 53 -66 9ZM-38 -1h14 M24 -1h14 M-16 30L0 6L16 30Z',
    'M-63 9L-56 -58L-19 -31H19L56 -58L63 9Q65 55 0 55Q-65 55 -63 9ZM-37 2q9 -16 18 0M19 2q9 -16 18 0M-16 19Q-8 37 0 19Q8 37 16 19M44 20L88 8M44 26L88 34M-44 20L-88 8M-44 26L-88 34',
    'M-48 0Q24 -79 83 0Q24 79 -48 0L-87 34V-34ZM39 -8a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M19 -30Q-2 0 19 30',
    'M-24 41V-40L49 -55V31 M-24 -23L49 -38 M-24 41a18 13 0 1 1 -36 0a18 13 0 1 1 36 0 M49 31a18 13 0 1 1 -36 0a18 13 0 1 1 36 0',
  ]
  if(shape===7){ctx.font='900 63px sans-serif';ctx.textAlign='center';ctx.strokeText('GIKO',0,23,195)}
  else ctx.stroke(new Path2D(paths[shape]))
  const data=ctx.getImageData(0,0,210,150).data,outline=[]
  for(let i=0;i<data.length;i+=4)if(data[i+3]>127)outline.push([(i/4%210-105)/78,(75-Math.floor(i/840))/78])
  return Array.from({length:count},(_,i)=>outline[Math.floor(outline.length*i/count)])
}
function boom(ambience,distance,level=1) {
  if(!ambience || distance>68)return
  const {c,out}=ambience
  if(c.state!=='running'||out.gain.value<.001)return
  const buffer=c.createBuffer(1,c.sampleRate*1.72,c.sampleRate)
  const a=buffer.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/c.sampleRate*3.28)
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
  s.buffer=buffer;f.frequency.value=610;g.gain.value=.83*level*(1-distance/68)**2
  s.connect(f).connect(g).connect(out)
  s.start(c.currentTime+distance/340)
}
// How brightly the open shells light the sea and the town at this moment.
export function blaze(age,births) {
  let sum=0
  for(const [i,b] of [0,...births].entries()){
    const h=age-b
    if(h>=0)sum+=(i?.3:.85)*(.55*Math.exp(-h*3)+.45*Math.max(0,1-h/(i?2.4:4.6)))
  }
  return Math.min(1,sum)
}
export function display(root,sky){
  const small=innerWidth<560, count=small?230:340
  const material=sparkMaterial(), size=new T.Vector2(), light=new T.Color()
  const cloud=new T.Points(new T.BufferGeometry(),material)
  cloud.frustumCulled=false;cloud.visible=false
  // After the sea, which would otherwise cut the lower sparks off along the horizon.
  cloud.renderOrder=3
  cloud.onBeforeRender=renderer=>{material.uniforms.px.value=renderer.getDrawingBufferSize(size).y/2;material.uniformsNeedUpdate=true}
  root.add(cloud)
  let stamp,births=[],heard
  return (ms,p,camera,ambience)=>{
    const event=overSea(ms)
    const distance=Math.hypot(p.x-burst.x,p.z-burst.z)
    cloud.visible=false;sky.fire.w=0;glare(0,0,0)
    if(!event||distance>(isHotel(p.x,p.z)?125:91)||p.room==='inside'||p.swim===2)return null
    const {shape,t,n}=event
    if(t<0||t>LAST)return event
    if(stamp!==n){
      stamp=n;heard=0
      cloud.geometry.dispose()
      cloud.geometry=sparks(shape,n,shape?points(shape,count):null,small)
      births=companions(n).map(s=>s.birth)
      light.set(colorOf(shape,n)).convertLinearToSRGB()
    }
    const age=t-RISE
    for(const [i,b] of [0,...births].entries())if(heard===i&&age>=b){
      heard=i+1
      if(!document.hidden&&age<b+.69)boom(ambience,distance,i?.4:1)
    }
    cloud.visible=true
    cloud.position.set(burst.x,burst.y,burst.z)
    cloud.rotation.y=Math.atan2(camera.position.x-burst.x,camera.position.z-burst.z)
    material.uniforms.age.value=age
    const w=blaze(age,births)
    sky.fire.set(light.r,light.g,light.b,w)
    glare(light.r*w,light.g*w,light.b*w)
    return event
  }
}

// Visitors use the normal seat and gesture systems but never take over a
// named resident's errands, radio conversations or dance audience routine.
export function beachAudience(world) {
  const steps=world.seats.filter(s=>s.kind==='海辺の階段')
  const guests=[['ひかり',12,21,27,24,28],['ゆう',13,20,24,23.9,25.7],
    ['すな',1,34.2,-12.6,39.2,-23.74],['ひより',16,34.2,-11.4,39.2,-21.26]].map(([name,id,x,z,tx,tz])=>
      actor(name,id,x,z,{npc:true,hidden:true,home:{x,z},goal:{x:tx,z:tz}}))
  return {guests,update(now,time,people){
    const event=overSea(now)
    if(!event && guests[0].hidden)return
    let present
    for(const [i,p] of guests.entries()){
      if(!event){if(p.hidden)continue;p.hidden=true;p.seat=null;p.show=null;p.applause=null;p.action='idle';continue}
      const {n,t}=event
      const going=t>8
      if(p.show!==n||p.going!==going){
        p.going=going;p.show=n;p.hidden=false;p.seat=null
        const route=world.route(p.home,p.goal)
        let prev=p.home
        p.segments=route.map(q=>{
          const segment={prev,q,d:Math.hypot(q.x-prev.x,q.z-prev.z)}
          prev=q;return segment
        })
      }
      const length=p.segments.reduce((a,v)=>a+v.d,0)
      let left=going?Math.max(0,length-(t-8)*1.59):Math.min(length,(t+40)*.51)
      p.applause=null;p.action='walk';p.watching=false
      for(const {prev,q,d} of p.segments){
        const a=Math.min(1,left/Math.max(.001,d))
        p.x=prev.x+(q.x-prev.x)*a;p.z=prev.z+(q.z-prev.z)*a
        p.dir=Math.atan2(q.x-prev.x,q.z-prev.z)+(going?Math.PI:0)
        left-=d
        if(left<0)break
      }
      if(going||t+40<length/.51)continue
      p.action='idle';p.watching=t<5.1
      p.dir=Math.atan2(burst.x-p.x,burst.z-p.z)
      const slot=steps[(i-2)*2]
      if(slot&&!occupied(slot,p,present??=people())){
        sitDown(p,slot);stepSeat(p,1)
      }else p.seat=null
      if(t>=5.1){
        p.applause='clap'
        if(i%2===0){p.message=i?'きれい！':'海もきらきら。';p.until=time+.2}
      }
    }
  }}
}
