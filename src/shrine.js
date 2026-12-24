// Lane, bamboo approach and shrine precinct, after the original three rooms.
// Models come from tools/blender/shrine.py.
import {T,Kit,half,flat,canvas,label,worldPlane} from './art.js'
import {tree} from './props.js'
import {stand,chance} from './woods.js'
import {lane,approach,axis,steps,yard,hall,festival} from './shrine-plan.js'
import {matsuri} from './matsuri.js'
import {shogiBoard,site} from './shogi-view.js'
import {brookside} from './brook.js'
import {siloside} from './silo.js'
import {gate as way,field} from './brook-plan.js'

const models=()=>typeof embeddedCampus==='undefined'?null:embeddedCampus
const serif='"HGP行書体","Yu Mincho","Hiragino Mincho ProN",serif',sans='"Yu Gothic",Meiryo,sans-serif'
export function put(k,name,x,y,z,yaw=0,stretch=1,colors){
  let parts=models()?.[/^(fest|brook|silo|stad)-/.test(name)?name:'shrine-'+name]
  if(!parts)return
  if(colors)parts=parts.map(p=>{const c=colors[p.color.toString(16).padStart(6,'0')];return c?{...p,color:c}:p})
  const save=k.frame
  k.frame=save.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)).multiply(new T.Matrix4().makeScale(stretch,1,1))
  k.model(parts);k.frame=save
}
function tiles(w,d,cell,draw,px=256){
  const map=canvas(px,px,draw)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/cell,d/cell)
  return new T.MeshLambertMaterial({map})
}
const inked=(w,h,px,draw)=>flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(w*px,h*px,c=>{c.scale(px,px);c.textAlign='center';c.textBaseline='middle';draw(c)})})
function column(c,text,x,y,step,font,color,max){c.font=font;c.fillStyle=color;for(const [i,s] of [...text].entries())c.fillText(s,x,y+i*step,max)}
// Speckles for stone and sand, with fixed positions so tiles repeat cleanly.
function grain(c,s,n,colors,size=2){for(let i=0;i<n;i++){c.fillStyle=colors[i%colors.length];c.fillRect(i*37.31%s,i*i*.613%s,size+i%2,size)}}

const paving=(w,d)=>tiles(w,d,2.4,(c,s)=>{
  c.fillStyle='#aeafb1';c.fillRect(0,0,s,s);grain(c,s,900,['#c6c7c84a','#8c8d9150','#dcdcda40'])
  const h=s/4
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const w=s/2,x=(i-(j%2?.5:0))*w,y=j*h
    c.fillStyle=(i*3+j*5)%4===1?'#9c9da22e':'#ffffff14';c.fillRect(x+2,y+2,w-4,h-4)
    c.strokeStyle='#2d2e36';c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke()
    c.strokeStyle='#33366b';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h);c.stroke()
    if((i+j)%3===0){c.beginPath();c.moveTo(x+w*.5,y);c.lineTo(x+w*.5,y+h);c.stroke()}
  }
})
const sandy=(w,d)=>tiles(w,d,4,(c,s)=>{
  c.fillStyle='#c8b48f';c.fillRect(0,0,s,s);grain(c,s,1100,['#e2d2b03c','#a58f6a38','#f0e4c838'])
  for(let i=0;i<16;i++){c.fillStyle=['#d9c8a6','#b49d78','#cdbda0'][i%3]+'90';c.beginPath();c.ellipse(i*71.3%s,i*i*23.7%s,3+i%3,2+i%2,i,0,7);c.fill()}
})
const pebbles=(w,d)=>tiles(w,d,1.6,(c,s)=>{
  c.fillStyle='#6f6f70';c.fillRect(0,0,s,s)
  for(let i=0;i<620;i++){c.fillStyle=['#3a3a3c','#f2f2ef','#a6a6a6','#d2d2cf','#565658'][i*7%5];c.beginPath();c.ellipse(i*61.8%s,i*i*.377%s,6+i%4,4.5+i%3,i*.7,0,7);c.fill()}
})
const litter=(w,d)=>tiles(w,d,5,(c,s)=>{
  c.fillStyle='#4c6a3e';c.fillRect(0,0,s,s)
  for(let i=0;i<1500;i++){c.save();c.translate(i*53.7%s,i*i*.371%s);c.rotate(i);c.fillStyle=['#5f7f49','#3e5a35','#76864d','#8a7a4a','#42603a'][i%5]+'b0';c.fillRect(0,0,9,2.4);c.restore()}
})

function alley(k,g){
  const x0=lane.x0,x1=lane.x1,wall=lane.z1+.3,back=lane.z0-.12
  // Plank wall and house on the left hand side, fence and grove on the right.
  const paper=(papers)=>inked(2.5,.92,110,c=>{
    for(const [x,y,mark] of papers){
      const p=c.createRadialGradient(x+.15,y+.21,.02,x+.15,y+.21,.3);p.addColorStop(0,'#fffef6');p.addColorStop(1,'#f1f0c9')
      c.fillStyle='#8d97b48c';for(const [a,b] of [[0,0],[.3,0],[0,.42],[.3,.42]])c.fillRect(x+a-.035,y+b-.03,.07,.06)
      c.fillStyle=p;c.fillRect(x,y,.3,.42)
      if(mark){c.strokeStyle='#e8431e';c.lineWidth=.017;c.beginPath();c.ellipse(x+.15,y+.21,.085,.14,.1,0,6.6);c.stroke();c.beginPath();c.ellipse(x+.16,y+.19,.032,.055,.1,0,6.6);c.stroke()}
    }
  })
  const papers=[paper([[.1,.2],[.58,.14],[1.08,.24,1],[1.6,.16,1],[2.08,.24]]),paper([[.16,.24],[.68,.14],[1.2,.2],[1.7,.12],[2.12,.22]])]
  const bays=(a,b,n,sheets)=>{
    const u=(b-a)/n
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*u;put(k,'fence',x,0,wall,Math.PI,u/2.6)
      if(sheets>i)k.plane(x,1.36,wall-.112,2.5,.92,papers[i%2],Math.PI)
    }
    g.block((a+b)/2,wall,b-a,.5,2.5)
  }
  bays(-39.3,x1-.1,3,3);bays(approach.x1,-44.5,2,1);bays(x0,approach.x0,1,0)
  put(k,'fence',x1-.12,0,-45.14,half,.68);g.block(x1-.12,-45.14,.5,1.8,2.5)
  // Yellow tack on one sheet and the little figure on the coping.
  k.ball(-32.7,1.62,wall-.15,.05,.05,.05,'#f2dd1c');k.cyl(-32.7,1.53,wall-.13,.026,.15,'#e6cf12',8)
  k.group(-45.4,2.6,wall-.02,Math.PI,()=>{
    k.ball(0,.13,0,.13,.15,.11,'#f7f3ee',1);k.ball(0,.34,.02,.115,.1,.1,'#f7f3ee',1)
    for(const s of [-1,1]){k.cyl(s*.065,.44,.01,.04,.08,'#e79aa6',5,.004);k.ball(s*.04,.35,.11,.012,.016,.008,'#3a2a2a')}
    k.cyl(0,.25,.01,.095,.025,'#d6393b',10);k.ball(.11,.32,.05,.035,.08,.035,'#f7f3ee',1)
  })
  // House with sliding doors, set into the line of the wall.
  put(k,'house',-41.9,0,wall,Math.PI)
  g.block(-41.9,wall+2.35,5.2,3.6,3.2);g.overhead(-41.9,wall+1.8,5.5,5.6,1.7,2.74)
  k.group(-41.9,0,wall,Math.PI,()=>{
    k.box(0,2.56,.62,1.72,.46,.07,'#4e3020');k.plane(0,2.56,.66,1.6,.38,label('囲炉裏','#fff3d6','#6b4226',88))
    for(const s of [-1,1])k.box(s*.7,2.83,.62,.03,.12,.03,'#2a2420')
    k.glow(0,1.7,.5,3.6,0xffd58a,.26);k.glow(2.1,.75,.05,1.7,0xffc46a,.5);k.light(0,.03,1.2,5.4,3.4,0xffc987,.5)
  })
  const run=(a,b,z)=>{const n=Math.round((b-a)/2.4),u=(b-a)/n;for(let i=0;i<n;i++)put(k,'bamboofence',a+(i+.5)*u,0,z,0,u/2.4);g.block((a+b)/2,z,b-a,.2,1.45)}
  // The fence opens for the way to the brook.
  run(x0,way.x0-.12,back);run(way.x1+.12,x1-.06,back)
  for(let i=0;i<2;i++)put(k,'bamboofence',x0-.12,0,back+.95+i*1.85,half,.78)
  g.block(x0-.12,(lane.z0+lane.z1)/2,.2,3.8,1.45)
  put(k,'bamboofence',x1-.14,0,-50.6,half,.68);g.block(x1-.14,-50.6,.2,1.65,1.45)
  for(const [x,z] of [[-36.4,-47.2],[-39.2,-48.8],[-44.9,-47.1],[-47.3,-48.6],[-56.9,-48.9]]){k.cyl(x,.022,z,.27,.02,'#77787c',18);k.cyl(x,.028,z,.215,.022,'#7d3b43',18);for(let i=-2;i<3;i++)k.box(x+i*.075,.041,z,.018,.004,.36-.05*i*i,'#5d2a31')}
  // Tall banners at both ends say which street this is.
  const cloth=flat(0xffffff,{side:T.DoubleSide,map:canvas(128,560,(c,w,h)=>{
    const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#fff6f4');f.addColorStop(1,'#efa9ad');c.fillStyle=f;c.fillRect(0,0,w,h)
    c.textAlign='center';c.textBaseline='middle';column(c,'鰻道',w/2,h*.3,170,'bold 118px '+serif,'#7d2430');c.fillStyle='#c84a55';c.fillRect(8,14,5,h-28);c.fillRect(w-13,14,5,h-28)
  })})
  for(const [x,z,yaw] of [[-57.7,-49.03,half],[-33.3,-49.03,half]]){
    put(k,'banner',x,0,z,yaw);k.group(x,0,z,yaw,()=>k.plane(.29,2.02,0,.5,2.6,cloth));g.block(x,z-.24,.3,.76,1.3)
  }
  // Paper lamps on slim posts, just clear of the fence.
  for(const x of [-35.9,-40.8,-46.9,-54.7]){
    k.group(x,0,back+.24,0,()=>{k.box(0,1.72,0,.2,.34,.2,'!#ffe2a4');for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.box(a*.105,1.72,b*.105,.03,.4,.03,'#3b2a20');k.box(0,1.94,0,.32,.05,.32,'#3b2a20');k.box(0,1.51,0,.26,.05,.26,'#3b2a20');k.box(0,.75,0,.07,1.5,.07,'#3b2a20')})
    g.round(x,back+.24,.05,1.3);k.glow(x,1.72,back+.4,2.6,0xffc877,.5);k.light(x,.03,back+1.4,4.6,3.6,0xffcf8a,.42)
  }
}

function bambooWay(k,g){
  const {x0,x1,z0,z1}=approach,w=x1-x0,d=z1-z0+.35,mid=(x0+x1)/2
  // Road, chequered pavement and bare earth are one drawing, as in the source.
  const map=canvas(660,Math.round(d*110),c=>{
    c.scale(110,110)
    c.fillStyle='#c5b18b';c.fillRect(0,0,w,d)
    for(let i=0;i<900;i++){c.fillStyle=['#e2d2b050','#a58f6a48','#f0e4c840'][i%3];c.fillRect(i*.731%w,i*i*.0137%d,.03,.02)}
    const far=4.75
    for(const side of [0,w-1.25])for(let i=0;i<4;i++)for(let j=0;j<16;j++){c.fillStyle=(i+j)%2?'#dcdcd0':(i*3+j)%5?'#f1f0e9':'#e7e6dc';c.fillRect(side+i*.3125,j*.3,.3125,.3)}
    c.fillStyle='#c3c3c4';c.beginPath();c.moveTo(1.25,0);c.lineTo(1.25,far)
    for(let i=0;i<=24;i++)c.lineTo(1.25+i*(w-2.5)/24,far+.5*Math.sin(i*.28)+.1*Math.sin(i*2.9))
    c.lineTo(w-1.25,0);c.fill()
    for(let i=0;i<60;i++){const x=1.35+i*.0585;c.fillStyle=['#c3c3c4','#b98d5e','#d6d4cc'][i%3];c.beginPath();c.ellipse(x,far+.17+.5*Math.sin((x-1.25)*24/(w-2.5)*.28)+(i*.37%.3),.05,.035,i,0,7);c.fill()}
  })
  k.ground(mid,.03,z0+d/2,w,d,new T.MeshLambertMaterial({map}))
  for(const x of [x0+1.33,x1-1.33])for(let i=0;i<4;i++)k.box(x,.075,z0+.6+i*1.19,.17,.1,1.16,i%2?'#cfcfc5':'#bdbdb2')
  for(const [i,[x,z]] of [[-52.9,-41.0],[-53.35,-40.5],[-53.7,-40.0],[-54.1,-39.55],[-53.95,-39.0]].entries())k.cyl(x,.045,z,.3-.02*(i%3),.05,i%2?'#4a4b50':'#56575c',9)
  for(const z of [-45.2,-42.4])for(const x of [x0+.58,x1-.58]){
    put(k,'seat',x,0,z);k.shade(x,.01,z,1.1);g.round(x,z,.3,.46)
    g.seat({x,z,dir:x<mid?half:-half,kind:'石の腰掛け',height:.46,forward:.78})
  }
  put(k,'stele',x0+.42,0,-41.1,Math.PI);g.block(x0+.42,-41.05,1.05,.6,1.3)
  k.group(x0+.42,0,-41.1,Math.PI,()=>{
    k.plane(-.28,.84,.126,.3,1.12,inked(.3,1.12,300,c=>column(c,'鎮守の森',.15,.2,.25,'bold .2px '+serif,'#26272a')))
    k.plane(.28,.72,.286,.3,.92,inked(.3,.92,300,c=>column(c,'参道',.15,.28,.36,'bold .25px '+serif,'#26272a')))
  })
  const offering=inked(.62,.8,220,c=>column(c,'奉納',.31,.22,.37,'bold .36px '+serif,'#b3171b'))
  k.group(-50.95,0,-39.05,Math.PI,()=>{put(k,'fox',0,0,0);k.plane(0,.56,.452,.62,.74,offering,0,-.09);k.shade(0,.01,0,1.9)})
  g.block(-50.95,-39.05,1.2,1.1,1.3);put(k,'stakes',-51.74,0,-39.2,half,.62);g.block(-51.74,-39.2,.16,1.1,1)
  // The gate stands before the stair.
  put(k,'torii',axis,0,-39.6);k.shade(axis,.01,-39.6,4.6,1)
  for(const s of [-1,1])g.round(axis+s*1.7,-39.6,.22,1.3)
  g.overhead(axis,-39.6,5.2,.5,1.4,2.8)
  k.plane(axis,3.2,-39.764,.34,.5,inked(.34,.5,360,c=>column(c,'神社',.17,.14,.22,'bold .2px '+serif,'#f0c75e')),Math.PI)
  // Stair with stone cheeks, and the earth bank on both sides.
  const n=steps.treads,u=(steps.z1-steps.z0)/n
  for(let i=0;i<n;i++)k.box(axis,(i+1)*yard.level/n/2,steps.z0+(i+.5)*u+.02,3,(i+1)*yard.level/n,u+.04,i%2?'#94959a':'#86878b')
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)k.box(axis+s*1.67,.17+i*.16,steps.z0+.32+i*.6,.34,.34+i*.32,.62,['#74757a','#6c6d72','#74757a'][i])
    g.block(axis+s*1.67,-37.5,.34,1.8,1.1,0)
  }
  const angle=Math.atan2(1.1,yard.level),soil=sandy(6,1.42)
  for(const [a,b] of [[-62.3,steps.x0-.34],[steps.x1+.34,-47.4]])k.plane((a+b)/2,yard.level/2,-37.15,b-a,Math.hypot(1.1,yard.level),soil,Math.PI,-angle)
}

function precinct(k,g,root){
  const y=yard.level,{x0,x1,z0,z1}=yard,face=Math.PI
  // Stone path in broad slabs.
  const end=hall.z-hall.porch-.6
  for(let i=0;i<8;i++){const d=(end-z0)/8;k.box(axis,y+.012,z0+(i+.5)*d,2.9,.05,d-.03,['#a0a1a4','#94959a','#a9aaac','#9a9b9f'][i*3%4])}
  for(const s of [-1,1])k.box(axis+s*1.53,y+.03,(z0+end)/2,.14,.1,end-z0,'#707176')
  k.ground((x0+x1)/2,y+.012,-19.6,x1-x0,2.8,pebbles(x1-x0,2.8))
  k.box((x0+x1)/2,y+.03,-21,x1-x0,.08,.12,'#707176')
  // Hall, porch and swinging bell.
  put(k,'hall',hall.x,y,hall.z,face);k.shade(hall.x,y+.01,hall.z-.6,10,8.4)
  g.block(hall.x,hall.z,6.9,4.9,3.1,y);g.overhead(hall.x,hall.z,8.3,6.2,3.4,y+3.05)
  g.overhead(hall.x,hall.z-3.7,5.3,3,2.3,y+3)
  for(const s of [-1,1])g.round(hall.x+s*1.55,hall.z-4.45,.24,1.3,y)
  // Nobody passes the offertory box, so the terrace behind it is closed as well.
  g.block(hall.x,hall.z-3.1,4.9,2.1,.8,y+.3)
  k.group(hall.x,y,hall.z,face,()=>k.plane(0,.67,4.092,.92,.42,inked(.92,.42,240,c=>{c.font='bold .38px '+serif;c.fillStyle='#b3171b';c.fillText('奉納',.46,.21)})))
  k.glow(hall.x,y+2.6,hall.z-3.4,4.6,0xffd28a,.36);k.light(hall.x,y+.32,hall.z-3.7,6.4,5,0xffcf8a,.5)
  const pivot=new T.Group(),kit=new Kit(pivot);pivot.position.set(hall.x,y+3.32,hall.z-4.24)
  const parts=models()?.['shrine-bell'];if(parts)kit.model(parts)
  kit.finish();root.add(pivot)
  // Guardians either side, heads turned a little to the path.
  const offering=inked(.6,.86,220,c=>column(c,'奉納',.3,.24,.38,'bold .38px '+serif,'#b3171b'))
  for(const s of [-1,1]){
    const x=hall.x+s*2.95,z=hall.z-6.5
    k.group(x,y,z,face+s*.24,()=>{put(k,'komainu',0,0,0);k.plane(0,.61,.436,.6,.84,offering,0,-.08);k.shade(0,.01,0,1.9)});g.block(x,z,1.15,1.15,1.3,y)
  }
  // Sacred tree at the left of the hall.
  put(k,'tree',-49.7,y,-26.1);g.round(-49.7,-26.1,1.1,1,y);g.overhead(-49.7,-26.1,3.1,3.1,6,y+2.6);k.shade(-49.7,y+.01,-26.1,3.8)
  // Shogi board with a stool at either end and one for whoever looks on. Set and
  // pieces are drawn by shogi-view.js; each stand is at the right hand of its player.
  const board=shogiBoard(root,y,models());g.block(site.x,site.z,.82,.88,.55,y);k.shade(site.x,y+.01,site.z,1.7)
  for(const s of [-1,1]){g.block(site.x+s*.578,site.z+s*.232,.29,.37,.5,y);k.shade(site.x+s*.578,y+.01,site.z+s*.232,.6)}
  for(const [x,z,dir] of [[site.x,-28.7,face],[site.x-1.1,-29.8,half],[site.x,-30.9,0]]){
    put(k,'stool',x,y,z);g.round(x,z,.27,.45,y);g.seat({x,z,dir,kind:'腰掛け',height:.45,forward:-.76})
  }
  // The odd sheet on the ground, also a place to sit.
  k.ground(-49.75,y+.02,-34.5,1.34,1.34,inked(1.34,1.34,260,c=>{
    c.fillStyle='#0c0c0d';c.beginPath();for(const [i,[a,b]] of [[.08,.1],[.5,.04],[.62,.13],[1.06,.02],[1.12,.12],[1.3,.1],[1.2,.24],[1.32,.36],[1.22,.42],[1.28,1.3],[.06,1.28]].entries())c[i?'lineTo':'moveTo'](a,b);c.fill()
    column(c,'内藤は',1.04,.34,.33,'900 .27px '+sans,'#ffee22');column(c,'墓から',.68,.34,.33,'900 .27px '+sans,'#ffffff');column(c,'蘇った',.32,.34,.33,'900 .27px '+sans,'#ffee22')
  }))
  g.seat({x:-49.75,z:-34.5,dir:-half,kind:'敷物',height:.06,forward:.9})
  // Right hand side: basin, white post, wishing bamboo, office, tablets.
  put(k,'tearai',-60.55,y,-31.6,half);g.block(-60.55,-31.6,1.3,2.15,.8,y);g.overhead(-60.6,-31.6,2,2.7,.5,y+1.98);k.shade(-60.5,y+.01,-31.6,2.6,3)
  k.box(-61.25,y+1.2,-29.95,.26,2.4,.26,'#f8f8f5',half/2);k.cyl(-61.25,y+2.47,-29.95,.185,.14,'#f8f8f5',4,.01);g.round(-61.25,-29.95,.18,1.3,y)
  const vow=inked(.24,2.1,240,c=>column(c,'ぎこぽいが平和でありますように',.12,.13,.131,'bold .125px '+serif,'#1d1d1f'))
  for(const yaw of [half/2,3*half/2])k.plane(-61.25+Math.sin(yaw)*.133,y+1.24,-29.95+Math.cos(yaw)*.133,.24,2.1,vow,yaw)
  put(k,'sasa',-60.8,y,-28.8,half,.6);g.round(-60.8,-28.8,.36,1.3,y);k.shade(-60.8,y+.01,-28.8,1.6)
  put(k,'rocks',-57.9,y+.005,-31.1,.4)
  const ox=-60.75,oz=-25.7
  put(k,'office',ox,y,oz,half);g.block(ox,oz,1.75,3.6,1,y);g.block(ox-.6,oz,.5,3.6,2.4,y);g.overhead(ox,oz,2.7,4.4,1.1,y+2.3);k.shade(ox+.4,y+.01,oz,3,4.6)
  k.group(ox,y,oz,half,()=>{
    k.plane(0,2.38,.886,3.2,.4,label('おみくじ　お守り','#c22026','#fbf9f2',80));k.glow(0,1.8,.7,3,0xffe2a0,.32);k.light(0,.03,1.6,4.6,3,0xffd9a0,.5)
  })
  put(k,'omikuji',-58.75,y,-23.7,face);g.round(-58.75,-23.7,.36,1.3,y);k.shade(-58.75,y+.01,-23.7,1.1)
  k.group(-58.75,y,-23.7,face,()=>k.plane(0,1.32,.318,.5,.42,inked(.5,.42,300,c=>{c.fillStyle='#fff';c.font='bold .17px '+sans;c.fillText('おみ',.18,.13);c.fillText('くじ',.32,.31)})))
  put(k,'ema',-61.2,y,-22.3,half);g.block(-61.2,-22.3,.4,2.4,2.2,y)
  for(const x of [-58.35,-60.35])put(k,'stakes',x,y,-20.75)
  g.block(-59.5,-20.75,4.4,.16,1,y)
  // White wall behind the hall with votive cloths in the corner.
  const n=4,u=(x1-x0+.5)/n
  for(let i=0;i<n;i++)put(k,'whitewall',x0-.25+(i+.5)*u,y,-17.95,face,u/3)
  g.block((x0+x1)/2,-17.95,x1-x0+.5,.5,2,y)
  const cloth=(s,c0)=>flat(0xffffff,{map:canvas(96,128,(c,w,h)=>{c.fillStyle=c0;c.fillRect(0,0,w,h);c.strokeStyle='#0000002e';c.lineWidth=5;c.strokeRect(5,5,w-10,h-10);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='bold 74px '+serif;c.fillText(s,w/2,h/2)})})
  for(const [i,s] of [...'猫アイボ東北復興'].entries()){
    const x=-49.1-(i%4)*.56-(i>3?.22:0),v=y+(i>3?.8:1.27),z=-18.13-(i>3?.03:0)
    k.plane(x,v,z,.4,.52,cloth(s,i>3?'#cf1512':'#7a4fa0'),face);k.box(x,v+.28,z,.46,.05,.05,'#8d7448')
  }
  // Bamboo fences close both sides, with a way through to the festival ground.
  const {gate}=festival
  for(const [x,a,b,m] of [[x1+.14,z0+.03,z1-.03,8],[x0-.14,z0+.03,gate.z0-.2,1],[x0-.14,gate.z1+.2,z1-.03,6]]){const w=(b-a)/m;for(let i=0;i<m;i++)put(k,'bamboofence',x,y,a+(i+.5)*w,half,w/2.4);g.block(x,(a+b)/2,.2,b-a+.1,1.45,y)}
  // Low stone benches along the edge, under the bamboo.
  for(const [a,b,list] of [[-52.2,-48.75,[-51.6,-50.5,-49.4]],[-61.65,-55.8,[-56.4,-57.38,-58.36,-59.34,-60.32,-61.2]]]){
    k.box((a+b)/2,y+.19,z0+.34,b-a,.38,.42,'#7f8085');k.box((a+b)/2,y+.4,z0+.34,b-a+.06,.06,.5,'#a4a5a8')
    g.block((a+b)/2,z0+.34,b-a,.44,.43,y)
    for(const x of list)g.seat({x,z:z0+.36,dir:0,kind:'竹陰の石縁',height:.43,forward:.8})
  }
  for(const s of [-1,1])for(const z of [-34.6,-31.4]){
    const x=axis+s*2.1;put(k,'lantern',x,y,z);g.round(x,z,.34,1.3,y);k.shade(x,y+.01,z,1.3);k.glow(x,y+1.32,z,2.4,0xffcf80,.5);k.light(x,y+.03,z,4.6,4.6,0xffd08a,.42)
  }
  return {pivot,board}
}

// Trees stand well outside the paths, so they are drawn without obstacles.
function grove(k,near){
  const away={round(){},overhead(){}},ground=(x,z)=>x>-42||z<(x<-62.3?-42:-36.7)?0:z>-6?-.2:.86
  // Kinds take turns, so neighbours differ. Cedar and cypress lead round the
  // precinct, broadleaf trees join them round the meadow.
  const precinctWood=['sugi-a','kusu','hinoki','sugi-b','keyaki','sugi-a','matsu-a','hinoki','momi','kunugi','sugi-b','kusu'],
    meadowWood=['keyaki','sugi-a','shirakaba','kusu','momiji','hinoki','kunugi','matsu-a','ichou','momi','sugi-b','sakura-b','matsu-b']
  const grow=(x,z,s,name)=>stand(k,name,x,ground(x,z),z,s*(/sugi|hinoki|momi$/.test(name)?7.3:6.1)*(.9+.2*chance(x,z)),s*(name==='hinoki'?1.35:1.9))
  for(let i=-4;i<9;i++)for(let j=0;j<19;j++){
    const x=-79+i*4.4+1.5*Math.sin(i*5.1+j*2.3),z=-73.5+j*4.4+1.4*Math.cos(i*3.7+j*4.1)
    if(x>-64.2&&x<-46&&z>-47&&z<-14.6)continue           // approach and precinct
    if(x>-82.6&&x<-60&&z>-41.6&&z<-20.2)continue         // festival ground
    if(x>-61.5&&z>-53&&z<-43.4)continue                  // lane
    if(x>-83&&z>-18.6||x>-83&&x<-73&&z>-29)continue      // athletics ground and its path
    if(x>field.x0-.6&&x<field.x1+.6&&z<-49)continue      // meadow
    if(x>-46.6&&z>-46&&z<-39.8)continue                  // lane house
    if(x>-39.8&&(z<-60||z>-59.5))continue                // gymnasium, shops
    if(x>-43.6&&z>-34)continue                           // backs of the western shops
    grow(x,z,(z>-15?1.35:1.05)+.38*Math.abs(Math.sin(i*2.7+j*1.9)),precinctWood[(i*5+j*7+60)%12])
  }
  for(let i=0;i<24;i++)grow(-83+i*2.05,-80.4-2.6*(i%2)-.5*Math.sin(i*2.1),1.15+.4*Math.abs(Math.sin(i*1.9)),meadowWood[i*5%13])
  for(let i=0;i<9;i++)grow(-82.6-1.4*(i%2),-77+i*3.1,1.1+.3*Math.abs(Math.sin(i*2.3)),meadowWood[(i*4+3)%13])
  for(const [x,z,kind] of [[-46,-33.2,'shidare'],[-45.6,-22.6,'momiji'],[-64.3,-22.2,'sakura-a'],[-46.4,-40.2,'ichou']])tree(k,away,x,ground(x,z),z,1.02,/sakura|shidare/.test(kind),.62,kind)
  const clump=(x,z,yaw,b,s=1)=>put(near,b?'take-b':'take',x,ground(x,z),z,yaw,s)
  for(const [i,z] of [-34.8,-31.9,-29,-26.2,-23.4,-20.6,-17.8].entries()){clump(-47.3,z,-half+.2*(i%3-1),i%2);grow(-44.6-.3*(i%2),z+1.2,.98+.1*(i%3),['sugi-a','hinoki','sugi-b'][i%3])}
  // Leaning over the approach, over the benches and behind the lane wall.
  for(const [i,[x,z]] of [[-56.7,-43.9],[-56.8,-41.7],[-58.4,-39.4],[-57.9,-37.6]].entries())clump(x,z,half-.15+.1*(i%3),i%2)
  for(const [i,z] of [-44.2,-41.4].entries())clump(-48.95,z,-half+.12*i,!(i%2))
  for(const [x,b] of [[-61.2,0],[-58.7,1],[-49.7,0]])put(near,b?'take-b':'take',x,.35,-37.3,.08*b)
  for(const [i,x] of [-33.6,-36.6,-46.2,-48.4,-57.2].entries())clump(x,x>-38?-44.72:-44.3+.2*(i%2),Math.PI+.2*(i%3-1),i%2)
  for(const [i,x] of [-58.2,-48.2,-45.4,-42.2,-39.2,-36.9].entries())clump(x,x>-38?-50.42:-50.9-.4*(i%2),.15*(i%3-1),i%2)
  clump(-60,-47.8,half,1)
  // Undergrowth softens the foot of every fence.
  for(let i=0;i<46;i++){
    const side=i%4,t=i*.618%1
    const [x,z]=side===0?[-58+26*t,-50.6]:side===1?[-63.6,-26.4+8.4*t]:side===2?[-47,-36+18*t]:[-61+13*t,-17.1]
    if(side===0&&x>way.x0-1&&x<way.x1+1)continue
    k.ball(x,ground(x,z)+.3,z,.75+.3*(i%3)*.5,.6+.12*(i%4),.7,['#4f7a42','#5f8a4a','#42693c'][i%3])
  }
}

export function shrineQuarter(town,g,scene){
  // Small things live in their own batches, drawn only from nearby. Materials
  // are shared, so lamps, snow and close-up cutaways follow the town.
  const root=new T.Group(),k=new Kit(root)
  scene.add(root)
  const share=kit=>{for(const key of ['solid','unlit','hot','signs','trees','needles','bark','flowers','flag','lanterns'])kit[key]=town[key];return kit}
  share(k)
  // The wood stands on the same level as the precinct, a step above the lane.
  town.ground(-56,.008,-56.3,49,39.4,litter(49,39.4));town.box(-52.15,.33,-21.3,20.3,1.06,30.6,'#4c6a3e');town.ground(-52.15,yard.level-.035,-21.3,20.3,30.6,litter(20.3,30.6))
  town.box(-79.15,.33,-24,33.7,1.06,36,'#4c6a3e');town.ground(-79.15,yard.level-.035,-24,33.7,36,litter(33.7,36))
  const w=lane.x1-lane.x0,d=lane.z1-lane.z0
  const floors=[worldPlane(root,w,d,paving(w,d),lane.x0+w/2,.026,(lane.z0+lane.z1)/2),
    worldPlane(root,yard.x1-yard.x0,yard.z1-yard.z0,sandy(yard.x1-yard.x0,yard.z1-yard.z0),(yard.x0+yard.x1)/2,yard.level,(yard.z0+yard.z1)/2)]
  // Tap targets over the drawn approach and the stair.
  const tap=flat(0xffffff,{side:T.DoubleSide})
  const way=worldPlane(root,approach.x1-approach.x0,approach.z1-approach.z0,tap,(approach.x0+approach.x1)/2,.03,(approach.z0+approach.z1)/2)
  const stair=worldPlane(root,3,Math.hypot(yard.level,steps.z1-steps.z0),tap,axis,yard.level/2+.02,(steps.z0+steps.z1)/2)
  stair.rotation.x=-half-Math.atan2(yard.level,steps.z1-steps.z0)
  for(const o of [way,stair]){o.visible=false;floors.push(o)}
  alley(k,g);bambooWay(k,g)
  const {pivot:bell,board}=precinct(k,g,root);grove(town,k)
  const fair=matsuri(town,g,root,{put,tiles,share}),brook=brookside(town,g,root,{put,share})
  // After the meadow, so its seats come last.
  const mill=siloside(g,scene,{put,share})
  floors.push(...fair.floors,...brook.floors,...mill.floors)
  k.finish()
  let rung=-1,now=0
  return {floors,fair,brook,mill,board,ring(){rung=now},tick(time,eye,night=0,season='春'){
    now=time
    fair.tick(night)
    mill.tick(time)
    // The lane can be seen all along the north street, the rest only up close.
    root.visible=eye.z< -29||eye.x< -41||eye.y>9
    if(!root.visible)return
    brook.tick(time,season,night)
    const age=time-rung
    bell.rotation.x=rung>=0&&age<5?.3*Math.exp(-age*.95)*Math.sin(age*5.4):0
  }}
}
// Places to act, in the order they are met. They carry no network number.
export const spots={
  basin:{x:-59.25,z:-31.6,yaw:half,radius:1.25},
  offering:{x:hall.x,z:hall.z-4.75,yaw:Math.PI,radius:1.3},
  fortune:{x:-58.75,z:-24.75,yaw:Math.PI,radius:1.2},
}
