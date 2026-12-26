// Bar 774, Monachat and the live house G-Squid, after the original floor plans.
// Fittings come from tools/blender/{cellar,monachat,squid}.py.
import {T,half,flat,canvas,label} from './art.js'
import {enclosure} from './furnish.js'
import {library,place,paint,beyond,wallRun,pierced,ceiling,solid} from './origin-parts.js'
import {dartsCorner} from './darts-corner.js'
import {monaLounge} from './mona-lounge.js'

// Canvas shading along a wall or floor. Stops run from left to right, or at a slant.
function shaded(stops,{lit=false,w=512,h=256,to=[1,0],draw}={}){
  const map=canvas(w,h,c=>{
    const g=c.createLinearGradient(0,0,w*to[0],h*to[1])
    for(const [at,color] of stops)g.addColorStop(at,color)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    draw?.(c,w,h)
  })
  return lit?new T.MeshLambertMaterial({map}):flat(0xffffff,{map})
}
// Seat with a free side: the approach sits beside the furniture it faces.
export function sit(p,name,x,z,dir,{kind,height,side=0,forward=side?0:-.72,size=.46,y=0},tint){
  const {k,g}=p
  k.shade(x,y,z,size*2,size*2)
  if(library)place(k,name,x,y,z,dir,tint)
  else k.cyl(x,y+height/2,z,size/2,height,'#5a6270')
  g.block(x,z-90,size,size,height)
  g.seat({x,z:z-90,dir,kind,height,side,forward})
}
// Entrance wall. Only faces towards the room, so the entry view stays clear.
export function backWall(p,wall,x,door,sign,[fg,bg]){
  const {k,X,Z}=p
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,wall,-X,X,-Z)
    const face=(u,v,d,w,h,c)=>k.plane(-x+u,v,-Z+d,w,h,typeof c==='string'?flat(c):c)
    face(0,1.24,.01,1.86,2.52,door.frame);face(0,1.2,.02,1.62,2.38,door.leaf)
    for(const s of [-1,1]){
      face(s*.41,1.62,.03,.62,1.1,door.panel);face(s*.41,.56,.03,.62,.66,door.panel)
      face(s*.13,1.12,.05,.05,.44,door.pull)
    }
    face(0,1.2,.04,.025,2.38,door.frame)
    face(0,2.78,.03,1.16,.34,door.frame);face(0,2.78,.04,1.08,.27,label(sign,fg,bg))
  })
}

/* ---------------------------------------------------------------- bar 774 */
function plates(color,seam){
  // Riveted sheets, 1.5 m square. Brushed marks keep each sheet from looking flat.
  return (w,h,lit=false)=>{
    const map=canvas(256,256,(c,s)=>{
      c.fillStyle=color;c.fillRect(0,0,s,s)
      for(let i=0;i<150;i++){
        c.fillStyle=i%3?'#ffffff1c':'#4c505612'
        c.fillRect(i*71.3%s,i*i*.37%s,18+i*7%46,1+i%2)
      }
      const g=c.createLinearGradient(0,0,s,s);g.addColorStop(0,'#ffffff26');g.addColorStop(.5,'#ffffff00');g.addColorStop(1,'#2a2d3324')
      c.fillStyle=g;c.fillRect(0,0,s,s)
      c.fillStyle=seam;c.fillRect(0,0,s,3);c.fillRect(0,0,3,s)
      c.fillStyle='#ffffff55';c.fillRect(3,3,s,1);c.fillRect(3,3,1,s)
      for(const x of [15,s-12])for(const y of [15,s-12]){
        c.fillStyle='#7d8188';c.beginPath();c.arc(x,y,4,0,7);c.fill()
        c.fillStyle='#f2f3f5';c.beginPath();c.arc(x-1,y-1,1.7,0,7);c.fill()
      }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(w/1.5,h/1.5)
    return lit?new T.MeshLambertMaterial({map}):flat(0xffffff,{map})
  }
}
const steelFloor=plates('#c2c4c7','#9b9ea4')
// Middle of the lane, between the two tables, and where the thrower stands.
export const lane={z:-.75,x:1.79}
function cellar(p,updates){
  const {k,X,Z,box,cyl,tag}=p,h=4.1
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,steelFloor(2*X,beyond,true))
  const side=plates('#aeb0b4','#85888e'),back=plates('#bcbec1','#92959b')
  wallRun(k,back,-X,X,-Z)
  k.group(0,0,0,half,()=>pierced(k,side,-Z-beyond,Z,-X,[1.5,1.45,6,1.24]))
  k.group(0,0,0,-half,()=>wallRun(k,side,-Z,Z+beyond,-X))
  // Drinks wall: lit recess, neon and two spot lamps.
  place(k,'cellar-recess',-X-.62,1.45,-1.5,half)
  place(k,'cellar-neon',-X+.02,2.15,3.55,half)
  k.glow(-X+.3,2.15,3.55,2.6,0x8a7bff,.5)
  for(const z of [1.45,-4.45]){place(k,'cellar-lamp',-X,3.55,z,half);k.light(-X+.5,0,z,2.2,2.2,0xfff0c0,.4)}
  k.glow(-X+.4,2.1,-1.5,3.2,0xfff0c4,.22)
  // Duct and cupboard on the back wall; the crate is also a seat.
  place(k,'cellar-duct',0,3.28,-Z+.62)
  place(k,'cellar-cupboard',-2.35,1.72,-Z)
  // Counter: outer front corner at (-.18, 4.33).
  place(k,'cellar-counter',-.18,0,4.33)
  k.shade(-.75,0,-.4,1.9,10.4)
  solid(p,-.74,-.55,1.12,9.76,1.05);solid(p,-2.05,3.77,1.5,1.12,1.05)
  // Seats: four at the tables first, then the crate and the six bar stools.
  for(const z of [2.25,-3.75]){
    k.shade(3.4,0,z,1.9,1.9);place(k,'cellar-table',3.4,0,z);solid(p,3.4,z,1.1,1.1,.78)
    sit(p,'cellar-stool',3.4,z+1.32,Math.PI,{kind:'丸椅子',height:.53,side:.86})
    sit(p,'cellar-stool',3.4,z-1.32,0,{kind:'丸椅子',height:.53,side:-.86})
  }
  sit(p,'cellar-crate',-3.72,-5.2,0,{kind:'木箱',height:.67,forward:.92,size:.98})
  for(let i=0;i<6;i++)sit(p,'cellar-barstool',.72,2.6-i*1.5,-half,{kind:'スツール',height:.74})
  // The unseen fourth side: darts and a chalked menu on the right wall.
  k.group(X,0,0,-half,()=>{
    k.group(1.9,2.05,0,0,()=>{
      box(0,0,.04,1.5,1.3,.08,'#6b3d28');box(0,0,.085,1.36,1.16,.012,'#26302d')
      tag('本日の一杯',0,.38,.1,1.1,.26,'#26302d','#f5efdc')
      tag('ライムソーダ',0,.04,.1,1.14,.22,'#26302d','#bfe88a');tag('港の夕焼け',0,-.26,.1,1.14,.22,'#26302d','#ffb98a')
      box(0,-.62,.12,1.2,.05,.12,'#6b3d28');box(.3,-.58,.13,.14,.04,.04,'#fff8ea')
    })
  })
  ceiling(p,h,paint('#7d8086'))
  for(const x of [-2.4,.2,2.8])k.plane(x,h-.03,beyond/2-1,.09,2*Z+beyond-2,flat('#5f6268'),0,half)
  for(const [x,z] of [[1.9,3.4],[1.9,-1.2]]){
    k.beam([x,h,z],[x,h-.5,z],.03,'#2d2d31');cyl(x,h-.62,z,.3,.24,'#2d2d31',16,.1);cyl(x,h-.755,z,.25,.03,'!#fff0c8',16)
    k.light(x,0,z,3.4,3.4,0xffe6b8,.24)
  }
  backWall(p,side,2.2,{frame:'#6b3d28',leaf:'#8b9197',panel:'#9ea4aa',pull:'#1d1d20'},'地下街',['#dff4ff','#27406e'])
  const unit=dartsCorner(k.root,X,lane.z-90,-half)
  k.light(2.9,0,lane.z,3.6,1.9,0xffe2ae,.26)
  updates.push(time=>unit.tick(time))
  return [{unit,seat:null,stand:{x:lane.x,z:lane.z-90,dir:half}}]
}

/* --------------------------------------------------------------- monachat */
const fade=[[0,'#ffffff'],[.42,'#f1efee'],[.64,'#a79b97'],[.86,'#40393a'],[1,'#242325']]
const chatFloor=()=>shaded(fade,{lit:true,w:256,h:256,to:[.32,1]})
function monachat(p){
  const {k,X,Z,box,tag}=p,h=4
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,new T.MeshLambertMaterial({color:'#242325'}))
  // White screen wall with rounded upper corners and a pale raised name.
  wallRun(k,flat('#d6d6d8'),-X,X,-Z)
  k.plane(0,1.8,-Z+.01,2*X-.4,3.6,flat('#ffffff'))
  for(const s of [-1,1])for(let i=0;i<4;i++)k.plane(s*(X-.2-.05-i*.11),3.6-.05*(4-i)**1.4*.32,-Z+.012,.11,.1*(4-i)**1.4*.32,flat('#d6d6d8'))
  box(0,3.86,-Z+.06,2*X,.28,.12,'#161617')
  if(library?.['monachat-logo'])place(k,'monachat-logo',-.35,2.92,-Z+.01)
  else tag('もなちゃと',-.35,2.92,-Z+.03,5,1.2,'transparent','#c9c9cc')
  // Dark wall on the right, fading wall with the loft ladder on the left.
  const total=2*Z+beyond,at=v=>Math.min(1,v/total)
  k.group(0,0,0,-half,()=>wallRun(k,shaded([[0,'#67676a'],[at(4.5),'#2e2e31'],[at(8.5),'#141416'],[1,'#0e0e10']]),-Z,Z+beyond,-X))
  k.group(0,0,0,half,()=>wallRun(k,shaded([[0,'#1b1b1d'],[1-at(8.5),'#4b4747'],[1-at(4.5),'#c9c5c4'],[1,'#ffffff']]),-Z-beyond,Z,-X))
  place(k,'monachat-chalk',X-.01,2.05,-2.45,-half)
  place(k,'monachat-screen',X-.01,2.0,1.9,-half);k.glow(X-.05,1.9,1.9,2.6,0xffffff,.26)
  place(k,'monachat-cursor',4.5,0,3.1,-half);solid(p,4.55,3.1,.46,.66,.3)
  place(k,'monachat-ladder',-X,0,-1.25,half);solid(p,-X+.32,-1.25,.6,.9,1.3)
  // Speech bubbles on wires, below the curved rails.
  place(k,'monachat-rails',0,3.38,0)
  const wire=(x,y0,y1,z)=>k.beam([x,y0,z],[x,y1,z],.014,'#9a9ca0')
  for(const [x,y,z,yaw,c,below] of [
    [-3.6,1.75,-3.3,.1,'#f4a24e'],[-2.0,2.06,-3.38,-.06,'#5f8bf0'],[.55,1.8,-3.3,.08,'#efe23c'],[1.45,2.22,-3.42,-.06,'#ee4fe8'],
    [3.6,2.12,-3.3,.08,'#2fc74b'],[1.875,2.0,-3.0,-.06,'#3adbe4',.44],[-3.62,2.25,-2.75,.06,'#a154ee',.44]]){
    place(k,'monachat-bubble',x,y,z,yaw,c)
    wire(x,y+.34,3.4,z);if(below)wire(x,below,y-.5,z)
  }
  // Status names on solid blocks.
  function block(text,x,y,z,yaw=0,dim){
    place(k,'monachat-block',x,y,z,yaw)
    k.group(x,y,z,yaw,()=>tag(text,0,.215,.245,1.02,.31,dim||'#f7f7f5','#1d1d1f'))
  }
  block('マターリ',1.875,0,-3.0);block('取り込み中',-3.62,0,-2.75)
  block('殺伐',-4.25,0,-.05,.06);block('通常',-4.05,0,.56,-.05);block('離席中',-4.1,.44,.26,.5)
  block('退席中',-4.2,0,1.75,.12)
  for(const [x,z,w,d] of [[1.875,-3.0,1.2,.5],[-3.62,-2.75,1.2,.5],[-4.2,.25,1.3,1.2],[-4.2,1.75,1.24,.6]]){k.shade(x,0,z,w*1.3,d*1.7);solid(p,x,z,w,d,.6)}
  place(k,'monachat-broken',-2.0,0,3.55,.18);k.shade(-2,0,3.55,1.6,.9);solid(p,-2,3.55,1.2,.52,.4)
  place(k,'monachat-bolster',-3.95,0,3.28);solid(p,-3.95,3.28,1.0,1.4,.8);k.glow(-3.95,.7,3.28,1.8,0x8a3ad0,.22)
  // Input-box counter with its OK key.
  place(k,'monachat-counter',-.35,0,0);k.shade(-.35,0,.06,7.6,1.5);solid(p,-.35,0,6.9,.84,1)
  place(k,'monachat-ok',3.5,0,.12);place(k,'monachat-arrow',3.42,0,-.42);solid(p,3.5,-.12,.86,.76,1)
  for(let i=0;i<6;i++)sit(p,'monachat-stool',-3.125+i*1.25,1.2,Math.PI,{kind:'スツール',height:.54})
  k.group(0,0,0,0,()=>k.plane(0,h,beyond/2,2*X,2*Z+beyond,shaded([[0,'#f1f1f2'],[.35,'#b7b5b6'],[.7,'#3b393b'],[1,'#1c1c1e']],{w:64,h:256,to:[0,1]}),0,half))
  for(const x of [-2.8,2.8])k.light(x,0,-2.6,5,3.2,0xffffff,.16)
  k.light(3.6,0,1.9,2.4,2.4,0xffffff,.2)
  backWall(p,flat('#2b2a2c'),3.1,{frame:'#0f0f11',leaf:'#e9e9ea',panel:'#ffffff',pull:'#8e9095'},'退 室',['#1d1d1f','#f7f7f5'])
  k.shade(-.9,0,-3.98,2.1,.9);solid(p,-.9,-3.98,1.76,.58,1)
  return [{unit:monaLounge(k.root,X)}]
}

/* ---------------------------------------------------------------- g-squid */
const clubFloor=()=>shaded([[0,'#b90608'],[1,'#b90608']],{lit:true,w:256,h:256,draw(c,w,h){
  const g=c.createRadialGradient(w*.5,h*.62,8,w*.5,h*.62,w*.38)
  g.addColorStop(0,'#7e0205');g.addColorStop(1,'#7e020500');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<260;i++){c.fillStyle=i%2?'#ff5a4a10':'#2a000014';c.fillRect(i*53.7%w,i*i*.71%h,3,1)}
}})
function squid(p){
  const {k,g,X,Z,box,cyl,tag}=p,h=5,H=.45
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,new T.MeshLambertMaterial({color:'#b90608'}))
  const long=2*Z+beyond
  wallRun(k,shaded([[0,'#a00408'],[.5,'#c80609'],[1,'#ee0a0a']]),-X,X,-Z)
  k.group(0,0,0,-half,()=>wallRun(k,shaded([[0,'#ee0a0a'],[5/long,'#d90709'],[13/long,'#a30508'],[1,'#6d0306']]),-Z,Z+beyond,-X))
  k.group(0,0,0,half,()=>wallRun(k,shaded([[0,'#6d0306'],[1-13/long,'#8d0407'],[1-5/long,'#a90508'],[1,'#a00408']]),-Z-beyond,Z,-X))
  // Black skirting and rail tie the audience side together.
  for(const s of [-1,1]){box(s*(X-.03),.09,Z/2-.65,.06,.18,Z+1.3,'#1c0507');box(s*(X-.04),1.25,Z/2-.65,.08,.1,Z+1.3,'#2b0a0c')}
  // Stage and its two recessed steps.
  const sd=6.5,sz=-Z+sd/2,front=-Z+sd,nx=X-.65
  place(k,'squid-stage',0,0,sz)
  g.dais={x:0,z:sz-90,w:2*X,d:sd,h:H,steps:{x:nx,w:1.3,d:.64,n:2}}
  solid(p,-.65,front-.05,2*X-1.3,.1,H);solid(p,X-1.33,front-.32,.06,.64,H)
  place(k,'squid-sign',-.1,3.02,-Z)
  for(const x of [-4.1,4.1])place(k,'squid-vent',x,4.68,-Z)
  place(k,'squid-backdoor',-4.75,H,-Z+.03)
  // Audience crates first: resident guests use them before the band's seats.
  const crate=(x,z,dir,side)=>sit(p,'squid-crate',x,z,dir,{kind:'木箱',height:.54,size:.72,side,forward:side?0:-.78})
  for(const z of [1.95,4.55])for(let i=-2;i<=2;i++)crate(i*1.3,z,Math.PI)
  const table=(x,z)=>{k.shade(x,0,z,1.8,1.8);place(k,'squid-table',x,0,z);solid(p,x,z,1.04,1.04,.76)}
  table(-5.15,1.9);crate(-5.15,.62,0,.98);crate(-5.15,3.18,Math.PI,-.98)
  for(const x of [-2.6,2.6]){table(x,7.1);crate(x-1.3,7.1,half,.98);crate(x+1.3,7.1,-half,-.98)}
  for(const [i,z] of [1.95,3.2,4.45].entries()){table(5.15,z);place(k,i?'squid-beer':'squid-plate',5.15,.765,z,i*.7)}
  // Backline.
  place(k,'squid-drums',0,H,-5.55);k.shade(0,H,-5.5,2.9,2.2);solid(p,0,-5.45,2,1.0,1.2)
  sit(p,'squid-throne',0,-6.55,0,{kind:'ドラム椅子',height:.54,size:.5,side:1.2,y:H})
  place(k,'squid-piano',4.75,H,-5.05);k.shade(4.75,H,-4.8,2.3,2.7);solid(p,4.75,-4.78,1.48,1.84,1)
  sit(p,'squid-bench',4.75,-6.05,0,{kind:'ピアノ椅子',height:.54,size:.6,side:-1.12,y:H})
  for(const [x,z] of [[-2.6,-3.2],[0,-2.5],[2.5,-3.2]]){place(k,'squid-mic',x,H,z);k.shade(x,H,z,.9,.9);solid(p,x,z,.34,.34,1.2)}
  for(const x of [-5.15,3.85]){place(k,'squid-speaker',x,H,-2.05);k.shade(x,H,-2.05,1.9,1.7);solid(p,x,-2.05,1.16,1.02,1.35)}
  // Lighting bar over the edge of the stage.
  k.beam([-4.6,h-.16,-1.5],[4.6,h-.16,-1.5],.09,'#26262a')
  for(const x of [-3.9,0,3.9])k.beam([x,h-.16,-1.5],[x,h,-1.5],.05,'#26262a')
  for(const x of [-3,0,3]){place(k,'squid-lantern',x,h-.16,-1.5,Math.PI);k.light(x,H+.005,-3.4,3.2,2.8,0xffe2d4,.3)}
  place(k,'squid-door',-X+.02,0,5.85,half)
  // Gig bills on the free stretch of the right wall, built as shallow boards.
  k.group(X,0,0,-half,()=>{
    for(const [u,a,b,bg] of [[.1,'今夜の出演','ギコ猫カルテット','#1f2024'],[6.6,'次の公演','イカした夜','#e9dfc8']]){
      box(u,2.25,.04,1.36,1.76,.08,'#1c0507');box(u,2.25,.085,1.24,1.64,.012,bg)
      const ink=bg==='#1f2024'?'#fff3dc':'#8d0407'
      tag(a,u,2.82,.1,1.02,.28,bg,ink);tag(b,u,1.68,.1,1.12,.24,bg,ink)
      place(k,'squid-emblem',u,2.24,.09)
    }
  })
  ceiling(p,h,flat('#2a0709'))
  for(const z of [2.4,5.6])for(const x of [-3.2,0,3.2]){
    cyl(x,h-.09,z,.2,.18,'#1b1b1e',14);cyl(x,h-.19,z,.14,.02,'!#ffb08a',14);k.light(x,0,z,2.6,2.6,0xff8a6a,.16)
  }
  backWall(p,shaded([[0,'#7d0407'],[1,'#7d0407']]),0,{frame:'#1c0507',leaf:'#3d3d42',panel:'#4b4b51',pull:'#c3c6ca'},'出 口',['#fff3dc','#1c0507'])
}

export const halls={
  10:{shell:cellar,snug:true,floor:(w,d)=>steelFloor(w,d,true),start:{x:1.7,z:3.7},links:[{index:28,x:2.2,z:5.35,dir:Math.PI},
    {x:2.3,z:lane.z,dir:half,label:'ダーツで遊ぶ',game:'darts',at:0,box:new T.Box3(new T.Vector3(4.2,1.2,-91.45),new T.Vector3(4.6,2.3,-90.05))}]},
  17:{shell:monachat,snug:true,floor:chatFloor,start:{x:.2,z:3.05},links:[{index:18,x:-4.02,z:-1.25,dir:half,label:'屋根裏 へ'},
    {x:4,z:1.45,dir:half,label:'画面にお絵描き',easel:true}]},
  25:{shell:squid,snug:true,floor:clubFloor,start:{x:0,z:5.95},links:[
    {index:21,x:-4.72,z:5.85,dir:half,label:'ラヂヲ局 へ'},{index:26,x:-4.75,z:-6.85,dir:0,label:'舞台裏 へ'}]},
}
