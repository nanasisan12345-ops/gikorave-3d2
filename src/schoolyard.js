// School street, gate, playground and the L-shaped school house around it.
// Models come from tools/blender/schoolyard.py.
import {T,Kit,half,flat,canvas,label} from './art.js'
import {bench,tree} from './props.js'
import {isMarker} from './origin-parts.js'
import {schoolLine} from './town.js'

const west=-31.48,east=4.02,front=-58.9,gate=-5.35,gymZ=-69
const sans='"Yu Gothic",Meiryo,sans-serif'
const models=()=>typeof embeddedCampus==='undefined'?null:embeddedCampus
function put(k,name,x,y,z,yaw=0,tint){
  const parts=models()?.[name]
  if(parts)k.group(x,y,z,yaw,()=>k.model(tint?parts.map(p=>isMarker(p.color)?{...p,color:tint}:p):parts))
}
// Stretch one bay along its own length to close an odd gap.
function stretched(k,name,x,z,yaw,s){
  const save=k.frame
  k.frame=save.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z)).multiply(new T.Matrix4().makeScale(s,1,1))
  const parts=models()?.[name];if(parts)k.model(parts)
  k.frame=save
}
function ground(w,d,cell,draw){
  const map=canvas(256,256,draw)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/cell,d/cell)
  return new T.MeshLambertMaterial({map})
}
const paving=(w,d)=>ground(w,d,1.6,(c,s)=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#d6d6ca':(i*3+j)%4?'#eae9e2':'#e2e1d8';c.fillRect(i*s/4,j*s/4,s/4,s/4);c.strokeStyle='#f8f8f4';c.lineWidth=2;c.strokeRect(i*s/4,j*s/4,s/4,s/4)}
})
const asphalt=(w,d)=>ground(w,d,3,(c,s)=>{c.fillStyle='#bdbbb1';c.fillRect(0,0,s,s);for(let i=0;i<1500;i++){c.fillStyle=['#ffffff1c','#5c5a5420','#8f8d8428'][i%3];c.fillRect(i*37.3%s,i*i*.61%s,2,2)}})
const sand=(w,d)=>ground(w,d,5,(c,s)=>{
  c.fillStyle='#f3e18c';c.fillRect(0,0,s,s)
  for(let i=0;i<26;i++){const x=i*83%s,y=i*i*17%s;const g=c.createRadialGradient(x,y,2,x,y,34);g.addColorStop(0,i%2?'#fff3b03a':'#d9bf6a30');g.addColorStop(1,'#f3e18c00');c.fillStyle=g;c.fillRect(0,0,s,s)}
  for(let i=0;i<900;i++){c.fillStyle=i%3?'#fff7cc40':'#b8984a38';c.fillRect(i*53.7%s,i*i*.37%s,2,2)}
})
const drawn=(w,h,px,draw)=>flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(w*px,h*px,c=>{c.scale(px,px);c.textAlign='center';c.textBaseline='middle';draw(c)})})

function streetlight(k,g,x,z,yaw){
  const u=Math.sin(yaw),v=Math.cos(yaw)
  put(k,'yard-lamp',x,.015,z,yaw);g.round(x,z,.2,4.6,0);k.shade(x,0,z,1.1)
  k.glow(x+u,4.3,z+v,2.6,0xfff0c4,.5);k.light(x+u*1.2,.03,z+v*1.2,6,6,0xffe6b0,.5)
}
function street(k,g){
  // Pavement on both sides, a short school-zone road between the kerbs.
  const x0=-28.2,x1=.8,z0=-51.1,z1=-56.1,w=east-west,mid=(east+west)/2
  k.ground(mid,.015,(-48.72+front)/2,w,front*-1-48.72,paving(w,front*-1-48.72))
  k.ground((x0+x1)/2,.022,(z0+z1)/2,x1-x0,z0-z1,asphalt(x1-x0,z0-z1))
  const kerb=(x,z,len,i,turn)=>k.box(x,.045,z,turn?.26:len-.02,.09,turn?len-.02:.26,i%2?'#ffcc00':'#c4c2b8')
  const n=20,u=(x1-x0)/n
  for(let i=0;i<n;i++){
    const x=x0+(i+.5)*u
    if(Math.abs(x-gate)>2.4)for(const z of [z0,z1])kerb(x,z,u,i)
  }
  for(const x of [x0,x1])for(let i=0;i<4;i++)kerb(x,z1+(i+.5)*1.25,1.25,i,true)
  const white=new T.MeshLambertMaterial({color:'#fbfbf6'})
  for(let i=0;i<5;i++)k.ground(gate,.03,-51.9-i*.86,4.1,.44,white)
  // T mark, manhole and painted school zone, as on the original street.
  k.ground(-10.4,.03,-53.6,.4,3.4,white);k.ground(-11.7,.03,-53.6,2.3,.4,white)
  k.ground(-14.6,.031,-54.5,1.5,1.5,drawn(2,2,128,c=>{
    c.translate(1,1);c.fillStyle='#5a4546';c.beginPath();c.arc(0,0,.98,0,7);c.fill();c.fillStyle='#85696a';c.beginPath();c.arc(0,0,.88,0,7);c.fill()
    c.save();c.clip();for(let i=-5;i<6;i++)for(let j=-5;j<6;j++){c.fillStyle='#6d5456';c.beginPath();for(let a=0;a<6;a++){const x=i*.23+(j%2)*.115+.09*Math.sin(a*Math.PI/3),y=j*.2+.09*Math.cos(a*Math.PI/3);c[a?'lineTo':'moveTo'](x,y)}c.fill()}c.restore()
    for(const r of [.2,.12]){c.strokeStyle='#4a383a';c.lineWidth=.035;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
  }))
  k.ground(-21.2,.031,-53.6,6.4,2.1,drawn(6.4,2.1,90,c=>{c.fillStyle='#2f9a6a';c.fillRect(0,0,6.4,2.1);c.strokeStyle='#fbfbf6';c.lineWidth=.08;c.strokeRect(.12,.12,6.16,1.86);c.fillStyle='#fbfbf6';c.font='bold .82px '+sans;c.fillText('スクールゾーン',3.2,1.05,5.8)}))
  // Grey street lamps leaning over the road.
  for(const [x,z,yaw] of [[-11.4,-57.55,0],[3.72,-58.3,0],[-25.6,-57.55,0],[-1.2,-50.2,Math.PI],[-18.4,-50.2,Math.PI]])streetlight(k,g,x,z,yaw)
}

function boundary(k,g){
  const run=(a,b,z,h=1.75)=>{const n=Math.max(1,Math.round((b-a)/3)),u=(b-a)/n;for(let i=0;i<n;i++)stretched(k,'yard-fence',a+(i+.5)*u,z,0,u/3);g.block((a+b)/2,z,b-a,.26,h)}
  const side=(x,a,b,h=1.75)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/3)),u=(b-a)/n;for(let i=0;i<n;i++)stretched(k,'yard-fence',x,a+(i+.5)*u,half,Math.abs(u)/3);g.block(x,(a+b)/2,.26,Math.abs(b-a),h)}
  run(-20.8,-13.17,front);run(-.13,east,front);run(west,-24,schoolLine-.14)
  // Forecourt of the karaoke house, cut out of the corner of the yard.
  run(west+.1,-24.4,-62.5,1.3);side(-24.4,front-.25,-62.5,1.3);side(west-.1,-75.3,schoolLine);side(east+.1,-57.4,-59.4)
  // Hedge behind the open end of the yard.
  for(let i=0;i<7;i++)k.ball(west+.4+i*1.15,.6,schoolLine-1.3-.2*(i%2),.95,1.05+.18*(i%3),.8,['#3f7a4f','#4c8a58','#38704a'][i%3])
  // Stone walls either side of the main gate, with one return on the left.
  for(const x of [-11.87,-9.27,-1.43]){put(k,'yard-wall',x,0,front);g.block(x,front,2.6,.6,2.36)}
  put(k,'yard-wall',-12.9,0,front-1.57,half);g.block(-12.9,front-1.57,.6,2.6,2.36)
  k.box(-8.62,1.2,front+.31,.74,1.86,.09,'#2c5148');k.box(-8.62,1.2,front+.36,.66,1.78,.03,'#477a6c')
  k.plane(-8.62,1.2,front+.38,.6,1.7,flat(0xffffff,{map:canvas(180,510,c=>{c.fillStyle='#47796a';c.fillRect(0,0,180,510);c.strokeStyle='#2c5148';c.lineWidth=6;c.strokeRect(12,12,156,486);c.fillStyle='#10201b';c.textAlign='center';c.textBaseline='middle';c.font='bold 100px "HGP行書体","Yu Mincho",serif';for(const [i,s] of [...'ギコ学園'].entries())c.fillText(s,90,76+i*119)})}))
  // The leaf is rolled back, its end still showing in the opening.
  put(k,'yard-gate',-1.32,0,front-.62);g.block(-1.32,front-.62,4.3,.2,1.86);k.box(-4.5,.03,front-.62,7,.025,.1,'#6f7077')
  // Smaller gate towards the western shops.
  for(const x of [-24.2,-21]){k.box(x,1,front,.46,2,.46,'#cfcac3');k.box(x,2.05,front,.58,.12,.58,'#b3ada5');for(let j=1;j<4;j++)k.box(x,j*.5,front,.47,.022,.47,'#8d877e');g.block(x,front,.5,.5,2.1)}
  k.box(-24.2,1.35,front+.25,.32,.95,.04,'#2c5148')
  k.plane(-24.2,1.35,front+.275,.26,.87,flat(0xffffff,{map:canvas(78,261,c=>{c.fillStyle='#47796a';c.fillRect(0,0,78,261);c.fillStyle='#f4f1e4';c.textAlign='center';c.textBaseline='middle';c.font='bold 58px '+sans;for(const [i,s] of [...'通用門'].entries())c.fillText(s,39,50+i*80)})}))
}

function buildings(k,g,face){
  const line=schoolLine
  put(k,'academy',gate,0,line)
  // Both wings, with the eaves overhead.
  g.block(-7.25,line-1.7,33.4,3.4,3.9);g.block(east+2.7,(line-59.4)/2,5.4,-59.4-line,3.9)
  g.overhead(-7.25,line-1.4,33.4,4.2,3.4,3.7);g.overhead(east+2.4,(line-59.4)/2,6.2,-59.4-line,3.4,3.7)
  for(const s of [-1,1])g.block(gate+s*2.5,line+1.95,.38,.38,3.1)
  g.overhead(gate,line+1.1,6.6,2.4,1.8,3.1)
  k.box(gate,3.29,line+2.24,3.5,.62,.08,'#603e30');k.plane(gate,3.29,line+2.285,3.36,.52,label('ギコ学校','#fff7db','#145459',84))
  k.glow(gate,2.95,line+1.3,3.4,0xffda85,.3);k.light(gate,.08,line+1.6,5.4,3.6,0xffd9a0,.5)
  k.group(gate+12.135,7.1,line-2.8,-.7,()=>{put(k,'catclock',0,0,0);k.plane(0,1.98,1.29,1.92,1.92,face)})
  put(k,'gymhall',west,0,gymZ,half)
  g.block(west-3,gymZ,6,12.6,5.3);g.overhead(west-2.6,gymZ,6.8,13.2,3.2,5.2)
  for(const s of [-1,1])g.block(west+1.85,gymZ+s*2.5,.3,.3,3);g.overhead(west+1,gymZ,2.2,5.8,.4,2.95)
  k.group(west,0,gymZ,half,()=>{
    k.box(0,3.1,2.1,2.9,.56,.08,'#603e30');k.plane(0,3.1,2.145,2.76,.46,label('体育館','#fff7db','#215976',84))
    k.glow(0,2.8,1.3,3.2,0xffda85,.28);k.light(0,.08,1.6,5,3.4,0xffd9a0,.46)
  })
  // Covered way from the school house to the gymnasium.
  for(let i=0;i<3;i++){const x=west+1.25+i*2.5;put(k,'yard-walkway',x,0,-77.35);for(const z of [-76.6,-78.1])g.block(x-1.25,z,.18,.18,2.7)}
  g.overhead(-27.73,-77.35,7.5,2.3,.6,2.65)
}

function playground(k,g,root){
  const w=east-west,d=front-schoolLine
  k.ground((east+west)/2,.018,(front+schoolLine)/2,w,d,sand(w,d))
  k.ground(gate,.026,(front+schoolLine)/2,3.5,d,paving(3.5,d))
  for(const s of [-1,1])k.box(gate+s*1.8,.035,(front+schoolLine)/2-.4,.12,.08,d-.8,'#c4c2b8')
  // Running track, chalked on the sand.
  k.ground(-20.2,.03,-68.6,15.4,11.6,drawn(15.4,11.6,56,c=>{
    c.strokeStyle='#fffef4';c.lineWidth=.09
    for(let i=0;i<4;i++){const r=5.6-i*.72,l=1.95
      c.beginPath();c.arc(7.7-l,5.8,r,half,3*half);c.lineTo(7.7+l,5.8-r);c.arc(7.7+l,5.8,r,-half,half);c.closePath();c.stroke()}
    c.beginPath();c.moveTo(7.7,8.0);c.lineTo(7.7,11.4);c.stroke()
    c.fillStyle='#fffef4';c.font='bold .42px '+sans;for(let i=0;i<3;i++)c.fillText(i+1,8.1,11.05-i*.72)
    c.beginPath();c.arc(7.7,5.8,1.5,0,7);c.stroke()
  }))
  const seat=(x,z,dir,kind,height,rest={})=>g.seat({x,z,dir,kind,height,forward:.8,...rest})
  // Swings. The moving halves are separate so that they follow their riders.
  const sx=.2,sz=-73.8,top=2.62,drop=2.085,swings=[]
  put(k,'yard-swing',sx,0,sz);k.shade(sx,.01,sz,5.6,3)
  for(const a of [-1,1])for(const b of [-1,1])g.block(sx+a*2.47,sz+b*1.12,.3,.3,1.2)
  for(const s of [-1,1]){
    const x=sx+s*1.05,pivot=new T.Group(),kit=new Kit(pivot)
    pivot.position.set(x,top,sz)
    const parts=models()?.['yard-swingseat'];if(parts)kit.model(parts)
    kit.finish();root.add(pivot)
    k.ground(x,.028,sz,1.2,2.6,drawn(1.2,2.6,64,c=>{const f=c.createRadialGradient(.6,1.3,.1,.6,1.3,1.2);f.addColorStop(0,'#c9aa5488');f.addColorStop(1,'#c9aa5400');c.fillStyle=f;c.fillRect(0,0,1.2,2.6)}))
    seat(x,sz,0,'ブランコ',top-drop,{forward:1.02});swings.push({pivot,slot:g.seats.at(-1),z:sz,amount:0})
  }
  // Climbing frame. Two places on the very top.
  put(k,'yard-jungle',-10,0,-73.1);k.shade(-10,.01,-73.1,4.6,4.6);g.block(-10,-73.1,3.02,3.02,1.3)
  for(const s of [-.98,.98])seat(-10+s,-71.66,0,'ジャングルジム',2.94)
  // Mandarin carton to sit in, printed on the two visible sides.
  const bx=-1.0,bz=-68.4,by=.35
  put(k,'yard-mikan',bx,0,bz,by);k.shade(bx,.01,bz,2.3,2);g.block(bx,bz,1.4,1.2,.7)
  const print=(a,b)=>drawn(a,b,220,c=>{c.fillStyle='#4a2f1c';c.font='bold .24px '+sans;c.fillText('愛媛',a*.34,b*.32);c.fillText('みかん',a*.64,b*.72)})
  k.group(bx,0,bz,by,()=>{k.plane(0,.36,.603,1.3,.62,print(1.3,.62));k.plane(-.753,.36,0,1.1,.62,print(1.1,.62),-half)})
  seat(bx,bz,by,'段ボール箱',.17,{forward:1.05})
  // Sandpit with six places on its rim. It can be walked through.
  const px=-9.7,pz=-64.2
  put(k,'yard-sandpit',px,.005,pz,half);k.shade(px,.01,pz,4.2,5.8)
  for(const s of [-1,1])for(const t of [-1.5,0,1.5])seat(px+s*1.6,pz+t,s*half,'砂場',.29,{forward:.62})
  // Ride-on animals.
  for(const [x,z,yaw,c] of [[-10.7,-69.1,.35,'#ee2cf0'],[-8.75,-68.9,-.2,'#d5d6da']]){
    put(k,'yard-animal',x,0,z,yaw,c);k.shade(x,.01,z,1.5,2.1);g.block(x,z,.8,1.5,1.05)
    seat(x-.1*Math.sin(yaw),z-.1*Math.cos(yaw),yaw,'動物の遊具',1.12,{forward:0,side:.86})
  }
  // Hen house against the east wing, hens nodding inside.
  const hx=3.05,hz=-64.7,hens=[]
  put(k,'yard-coop',hx,0,hz,-half);g.block(hx,hz,1.6,4.3,1.35);g.overhead(hx,hz,2.2,4.9,.9,1.3);k.shade(hx-.2,.01,hz,2.6,5)
  k.group(hx,0,hz,-half,()=>k.plane(0,1.53,1.195,1.44,.26,label('にわとり','#5c2c0c','#f4e6c4',70)))
  for(const [u,v,yaw] of [[-1.62,.55,.1],[-.35,-.05,.7],[1.35,.2,-.6]]){
    const node=new T.Group(),kit=new Kit(node),parts=models()?.['yard-hen'];if(parts)kit.model(parts)
    kit.finish();node.position.set(hx-v,.12,hz+u);node.rotation.y=-half+yaw;root.add(node);hens.push(node)
  }
  // Morning assembly platform, flag and washing trough.
  put(k,'yard-platform',-20.2,0,-75.7);k.shade(-20.2,.01,-75.9,3,3);g.block(-20.2,-76,2.2,2.1,1.2)
  put(k,'yard-flag',-17.4,0,-76.4);g.block(-17.4,-76.4,.7,.7,1.3)
  put(k,'yard-trough',-14.2,0,-78.15);g.block(-14.2,-78.15,3.3,.72,1.2);k.shade(-14.2,.01,-77.9,3.8,1.4)
  // Tulip beds below the class windows.
  const bed=(x,z,len,turn)=>k.group(x,0,z,turn?-half:0,()=>{
    k.box(0,.13,0,len,.26,.56,'#a5603a');k.box(0,.265,0,len-.12,.02,.44,'#5b3a26')
    for(let i=0;i<Math.floor(len/.24);i++){const u=-len/2+.2+i*.24,v=i%2?.1:-.1;k.box(u,.4,v,.03,.28,.03,'#3f8f3a');k.box(u+.05,.34,v,.09,.14,.02,'#55a84a');k.ball(u,.58,v,.075,.1,.075,k.flowers[i%3])}
  })
  bed(-9.35,-78.2,3,false);g.block(-9.35,-78.2,3,.6,.5);bed(-.9,-78.2,2.4,false);g.block(-.9,-78.2,2.4,.6,.5);bed(3.7,-69.8,3.6,true);g.block(3.7,-69.8,.6,3.6,.5)
  for(const [x,z,kind] of [[-25.3,-63.3,'sakura-a'],[-18.9,-60.4,'ichou'],[-15.3,-60.6,'sakura-b'],[2.1,-60.5,'sakura-a']])tree(k,g,x,0,z,.894,kind!=='ichou',.69,kind)
  for(const [x,z] of [[-27.05,-63.25],[-16.9,-62.2]])bench(k,g,x,0,z,Math.PI)
  // The same grey lamps as on the street, turned to the paths.
  for(const [x,z,yaw] of [[-7.55,-60.6,half],[-3.1,-71.1,-half],[-8.7,-75.9,half],[-28.9,-64.1,half],[-23.4,-75.6,Math.PI]])streetlight(k,g,x,z,yaw)

  // People ride along because the seat itself moves.
  return (seconds,delta,actors)=>{
    for(const [i,s] of swings.entries()){
      const ridden=actors.some(a=>(a.seat??a.life?.seat)?.slot===s.slot&&a.action==='sit')
      s.amount+=((ridden?.4:0)-s.amount)*(1-Math.exp(-delta*(ridden?.8:1.7)))
      if(s.amount<.002)s.amount=0
      const angle=s.amount*Math.sin(seconds*2.17+i*.9)
      s.pivot.rotation.x=-angle
      s.slot.center.z=s.z+drop*Math.sin(angle);s.slot.height=top-drop*Math.cos(angle)
    }
    for(const [i,hen] of hens.entries()){
      const beat=(seconds*.31+i*.37)%1
      hen.rotation.x=beat<.24?.5*Math.sin(beat/.24*Math.PI)**2:0
    }
  }
}

export function schoolyard(k,g,root,face){
  street(k,g);boundary(k,g);buildings(k,g,face)
  return playground(k,g,root)
}
