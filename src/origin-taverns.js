// The izakaya in the underpass and the secret bar, after the original floor plans.
// Fittings come from tools/blender/{zashiki,hideout}.py.
import {T,half,flat,canvas,label} from './art.js'
import {enclosure} from './furnish.js'
import {place,paint,beyond,wallRun,runOn,ceiling,solid} from './origin-parts.js'
import {sit,backWall} from './origin-halls.js'
import {openings,print,drinkPrint,catPrint} from './origin-bars.js'

/* ---------------------------------------------------------------- izakaya */
const oak='#c98640',oak2='#9c5f28'
export function rushMats(k,{straw:body='#a3bf7c',lit='#b0ca8b',dark='#94b06d',hem='#56795a'}={}){
  const straw=canvas(128,128,c=>{
    c.fillStyle=body;c.fillRect(0,0,128,128)
    for(let i=0;i<128;i+=3){c.fillStyle=i%2?dark:lit;c.fillRect(0,i,128,1)}
    for(let i=0;i<220;i++){c.fillStyle=i%2?'#7d995822':'#d6e6b422';c.fillRect(i*31.7%128,i*17.3%128,11,1)}
  })
  straw.wrapS=straw.wrapT=T.RepeatWrapping;straw.repeat.set(1,2)
  const mat=new T.MeshLambertMaterial({map:straw})
  return (x,z,w,d)=>{
    // The weave runs across each mat; cloth borders follow its long edges.
    k.box(x,.012,z,w-.012,.024,d-.012,'#7f9a5c')
    if(w>=d)k.plane(x,.026,z,w-.02,d-.02,mat,0,-half)
    else k.plane(x,.026,z,d-.02,w-.02,mat,0,-half,half)
    for(const s of [-1,1])w>=d?k.box(x,.027,z+s*(d/2-.06),w-.02,.008,.11,hem):k.box(x+s*(w/2-.06),.027,z,.11,.008,d-.02,hem)
  }
}
function zashiki(p){
  const {k,g,X,Z,box}=p,h=3.5
  enclosure(k,X,Z)
  const plaster=paint('#e6e4da'),mat=rushMats(k),u=2.25
  // Eight mats: six round the edge, two under the table. No four corners meet.
  mat(-u,-1.5*u,2*u,u);mat(u,-1.5*u,2*u,u);mat(1.5*u,0,u,2*u);mat(u,1.5*u,2*u,u);mat(-u,1.5*u,2*u,u);mat(-1.5*u,0,u,2*u)
  mat(0,-u/2,2*u,u);mat(0,u/2,2*u,u)
  for(let j=0;j<4;j++)for(const s of [-1,1])mat(s*u,Z+(j+.5)*u,2*u,u)
  // Back wall: alcove on the left, screens, then the serving hatch.
  const toko=-3,hatch=3.5
  openings(k,plaster,-X,X,-Z,[[toko,0,3,2.66],[hatch,0,1.9,2.5]])
  place(k,'zashiki-alcove',toko,0,-Z);place(k,'zashiki-hatch',hatch,0,-Z)
  place(k,'zashiki-post',-1.42,0,-Z+.08)
  place(k,'zashiki-scroll',toko-.1,1.62,-Z-1.32)
  k.plane(toko-.1,1.62,-Z-1.27,.5,1.02,flat(0xffffff,{map:canvas(128,256,(c,w,ht)=>{
    c.fillStyle='#efe6bd';c.fillRect(0,0,w,ht);c.fillStyle='#1d1512';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 58px "Yu Mincho","Hiragino Mincho ProN",serif'
    for(const [i,ch] of [...'一期一会'].entries())c.fillText(ch,w/2,36+i*58)
    c.fillStyle='#b3261c';c.fillRect(w-28,ht-26,15,15)
  })}))
  place(k,'zashiki-vase',toko+.78,.2,-Z-.62);k.shade(toko+.78,.21,-Z-.62,.8,.7)
  k.glow(toko,2.2,-Z-.6,2.6,0xfff0c8,.3)
  for(const [i,x] of [-.55,.9,1.85].entries())place(k,'zashiki-shoji',x,.06,-Z+(i%2?.06:.005))
  k.glow(hatch,1.75,-Z-.2,2.2,0xffc070,.34)
  // Paper screens down the left wall, lit from the passage behind.
  k.group(0,0,0,half,()=>wallRun(k,plaster,-Z-beyond,Z,-X))
  for(let i=0;i<5;i++)place(k,'zashiki-shoji',-X+(i%2?.06:.005),.06,-Z+.85+i*1.48,half)
  k.light(-X+1,.03,-.8,2.6,7.4,0xfff4d8,.3)
  k.group(0,0,0,-half,()=>wallRun(k,plaster,-Z,Z+beyond,-X))
  // Exposed frame: posts, head rail and sill, one line round the room.
  const long=2*Z+beyond
  for(const s of [-1,1]){
    box(s*(X-.05),2.64,beyond/2,.12,.14,long,oak);box(s*(X-.03),.04,beyond/2,.08,.08,long,oak2)
    box(s*(X-.06),h/2,-Z+.06,.16,h,.16,oak2);box(s*(X-.04),h-.06,beyond/2,.09,.12,long,oak2)
  }
  box(-X+.05,h/2,3.17,.13,h,.13,oak);box(0,h-.06,-Z+.04,2*X,.12,.09,oak2)
  box(1.5,2.64,-Z+.05,6,.14,.12,oak);box(.62,.04,-Z+.04,3.9,.08,.12,oak2)
  // Low table in the middle, two cushions a side, one more by the rolled bottle.
  k.shade(0,.03,0,3.6,3.6);place(k,'zashiki-table',0,.03,0);solid(p,0,0,2.74,2.74,.55)
  const seat=(x,z,dir)=>{
    k.shade(x,.03,z,1.35,1.35);place(k,'zashiki-cushion',x,.03,z,dir)
    g.seat({x,z:z-90,dir,kind:'座布団',height:.19,forward:0})
  }
  for(const [x,z,dir] of [[0,-1,0],[1,0,-half],[0,1,Math.PI],[-1,0,half]])for(const s of [-.68,.68])
    seat(x?x*2.1:s,z?z*2.1:s,dir)
  seat(3.72,-3.55,-half/2)
  k.shade(3.65,.03,-2.2,1.5,.7);place(k,'zashiki-bottle',3.6,.03,-2.2,-.5)
  // Right wall: bottles kept for regulars, menu slips and lanterns.
  place(k,'zashiki-shelf',X,1.42,-.1,-half)
  place(k,'zashiki-lockers',X-.02,.02,3.25,-half);solid(p,X-.22,3.25,.44,1.86,1.15)
  k.group(X-.02,0,0,-half,()=>{
    for(const [i,text] of ['焼きおにぎり','枝豆','名無し','乾杯'].entries()){
      const u=2.42+i*.44
      box(u,2.05,.02,.34,1.04,.02,'#efe2bd')
      k.plane(u,2.05,.034,.32,1.02,flat(0xffffff,{map:canvas(64,204,(c,w,ht)=>{
        c.fillStyle='#f4e9c8';c.fillRect(0,0,w,ht);c.fillStyle=i>1?'#b3261c':'#241a16';c.textAlign='center';c.textBaseline='middle'
        const step=Math.min(46,(ht-20)/text.length);c.font='bold '+Math.min(42,step+4)+'px "Yu Mincho","Hiragino Mincho ProN",serif'
        for(const [j,ch] of [...text].entries())c.fillText(ch,w/2,ht/2+(j-(text.length-1)/2)*step)
      })}))
    }
  })
  for(const z of [2.1,-2.55]){place(k,'zashiki-lantern',X-.5,h-.02,z,-.6);k.glow(X-.5,h-.75,z,1.7,0xff7a4a,.42)}
  place(k,'zashiki-lamp',0,h,0);k.glow(0,h-.75,0,3.4,0xffe2a8,.34);k.light(0,.04,0,6.4,6.4,0xffe0a8,.34)
  // Boards and slim battens overhead, seen from below only.
  ceiling(p,h,paint('#b98a55'))
  const batten=flat('#8a5c30')
  for(let i=-4;i<=4;i++)k.plane(i,h-.02,beyond/2,.05,long,batten,0,half)
  // Behind the guests: lattice door under a shop curtain, plain screens beside it.
  k.group(0,0,0,Math.PI,()=>{
    const e=-Z,at=-2.6
    const face=(u,v,d,w,ht,c)=>k.plane(u,v,e+d,w,ht,typeof c==='string'?flat(c):c)
    // Painted in metres from the top left corner.
    const sheet=(w,ht,draw)=>flat(0xffffff,{map:canvas(Math.round(w*180),Math.round(ht*180),c=>{c.scale(180,180);draw((x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)},c)})})
    wallRun(k,plaster,-X,X,e)
    face(at,1.26,.02,2.1,2.52,sheet(2.1,2.52,(r,c)=>{
      r(0,0,2.1,2.52,oak2);r(.1,.1,1.9,2.36,'#f3e3b8')
      for(let i=0;i<=12;i++)r(.1+i*.155,.1,.036,2.36,oak)
      for(const y of [.12,1.1,1.8,2.4])r(.1,y,1.9,.07,oak)
      r(1.005,.1,.09,2.36,oak2);for(const x of [.82,1.22])r(x,1.28,.06,.3,'#3a2116')
      for(const [i,ch] of [...'居酒屋'].entries()){
        const x=.27+i*.53;r(x,.02,.5,.86,'#27406e');r(x+.05,.02,.04,.86,'#33507f');r(x+.4,.02,.03,.86,'#1f355d')
        c.fillStyle='#f4efe0';c.textAlign='center';c.textBaseline='middle';c.font='bold .36px "Yu Mincho","Hiragino Mincho ProN",serif';c.fillText(ch,x+.25,.46)
      }
      r(0,0,2.1,.05,'#6b3a1c')
    }))
    const screen=sheet(1.46,2.5,r=>{
      r(0,0,1.46,2.5,oak);r(.07,.08,1.32,1.78,'#fff3da');r(.07,1.93,1.32,.5,'#dcae72')
      for(let i=1;i<5;i++)r(.06+i*.264,.08,.022,1.78,'#dcae72')
      for(let i=1;i<7;i++)r(.07,.07+i*.254,1.32,.022,'#dcae72')
      for(const y of [2.05,2.17,2.29])r(.07,y,1.32,.02,oak)
    })
    for(const u of [.45,1.95,3.45])face(u,1.3,.02,1.46,2.5,screen)
    face(0,2.64,.07,2*X,.14,oak);face(0,.04,.05,2*X,.08,oak2)
  })
}

/* ------------------------------------------------------------- secret bar */
// Wall sheet with framed panels, so the long walls are never blank.
function panelled(color,line,shine,cell=1.75){
  return (w,h)=>{
    const map=canvas(256,512,(c,s,t)=>{
      c.fillStyle=color;c.fillRect(0,0,s,t)
      const g=c.createLinearGradient(0,0,0,t);g.addColorStop(0,'#00000055');g.addColorStop(.35,'#00000000');g.addColorStop(1,'#00000044')
      c.fillStyle=g;c.fillRect(0,0,s,t)
      const frame=(y0,y1)=>{
        c.lineWidth=7;c.strokeStyle=line;c.strokeRect(26,y0,s-52,y1-y0);c.lineWidth=2;c.strokeStyle=shine;c.strokeRect(31,y0+5,s-62,y1-y0-10)
      }
      frame(28,330);frame(388,484)
      c.fillStyle=line;c.fillRect(0,350,s,16);c.fillStyle=shine;c.fillRect(0,350,s,3);c.fillStyle='#1d0c0c';c.fillRect(0,t-14,s,14)
    })
    map.wrapS=T.RepeatWrapping;map.repeat.set(w/cell,1)
    return flat(0xffffff,{map})
  }
}
function hideout(p){
  const {k,X,Z,box}=p,h=3.7,dark='#2a0f0f'
  enclosure(k,X,Z)
  runOn(p,2*X,'#5c4440','#4a3532',1.5,'#ffffff12')
  const back=paint('#6f524d'),wall=panelled('#5b3f3b','#3a2321','#8a6058')
  const top=flat('#5b3f3b')
  const dress=(a,b,edge)=>{wallRun(k,wall,a,b,edge,0,h);wallRun(k,top,a,b,edge,h)}
  wallRun(k,back,-X,X,-Z)
  k.group(0,0,0,half,()=>{
    // The bookcase stands in a real opening.
    const door=-.5
    dress(-Z-beyond,door-.75,-X);dress(door+.75,Z,-X);wallRun(k,flat('#3f2a27'),door-.75,door+.75,-X,2.5)
  })
  k.group(0,0,0,-half,()=>dress(-Z,Z+beyond,-X))
  box(0,h-.06,-Z+.05,2*X,.12,.1,dark);box(0,.1,-Z+.04,2*X,.2,.08,dark)
  for(const s of [-1,1])box(s*(X-.05),h-.06,beyond/2,.1,.12,2*Z+beyond,dark)
  // Shelves and the name nobody notices at first.
  place(k,'hideout-shelf',-1.5,0,-Z);solid(p,-1.5,-Z+.38,12,.78,1.3)
  place(k,'hideout-name',-.75,2.72,-Z)
  place(k,'hideout-lamp',2.3,1.967,-Z+.42);k.glow(2.3,2.2,-Z+.5,1.9,0xffe6b0,.4)
  for(const x of [-6,-2,2])k.glow(x,1.2,-Z+.7,3.6,0xffb870,.17)
  k.shade(-1.5,0,-Z+.5,12.6,1.5)
  // Counter with its return; staff walk in round the right end.
  place(k,'hideout-counter',0,0,0);k.shade(-1.5,0,-2.8,12.8,2.1);k.shade(4,0,-3.9,1.7,2.2)
  solid(p,-1.5,-2.875,12,1.05,1.05);solid(p,3.975,-3.9,1.05,1.4,1.05)
  k.light(-1.7,0,-1.9,12,1.9,0xffa050,.26)
  const stool={kind:'スツール',height:.74},low={kind:'丸椅子',height:.53}
  for(let i=0;i<8;i++)sit(p,'taproom-barstool',-6.75+i*1.5,-1.92,Math.PI,stool)
  // Two round tables, each a small island of light.
  for(const x of [-4.4,3.1]){
    const z=3.3
    k.shade(x,0,z,3.2,3.2);place(k,'hideout-table',x,0,z);solid(p,x,z,1.75,1.75,.78)
    place(k,'hideout-lamp',x,.775,z);k.glow(x,1.1,z,2.1,0xffe2a0,.5);k.light(x,0,z,5.2,5.2,0xffc880,.42)
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4
      sit(p,'taproom-stool',x+1.72*Math.sin(a),z+1.72*Math.cos(a),a+Math.PI,low)
    }
  }
  // The way back down: a bookcase standing ajar.
  place(k,'hideout-bookdoor',-X,0,.5,half);solid(p,-X+.24,.5,.5,1.7,1.35)
  k.glow(-X+.35,1.3,-.35,1.9,0x4fd890,.42);k.light(-X+.9,0,-.2,1.9,1.6,0x4fd890,.3)
  // Right wall: gramophone, wall lamps and pictures.
  place(k,'hideout-gramophone',X-.02,0,-4.6,-half);solid(p,X-.3,-4.6,.6,1.16,.9);k.shade(X-.4,0,-4.6,1.5,1.7)
  for(const z of [-2.62,.88,4.38]){place(k,'hideout-sconce',X-.02,2.05,z,-half);k.glow(X-.3,2.25,z,2,0xffc878,.46);k.light(X-.7,0,z,1.9,2.2,0xffc070,.24)}
  print(k,X,2.05,-.87,-half,.98,1.26,dark,drinkPrint('夜更けのミント','#4fae86','#bfe88a'))
  print(k,X,2.05,2.63,-half,.98,1.26,dark,drinkPrint('ピーチフィズ','#f2a38c','#ffd0b0'))
  print(k,X,2.05,-4.37,-half,.98,1.2,dark,catPrint('#3a2321','#d8b98a','ひみつ'))
  for(const z of [3.13,6.6])place(k,'hideout-sconce',-X+.02,2.05,z,half)
  k.glow(-X+.3,2.25,3.13,2,0xffc878,.4)
  print(k,-X,2.05,4.88,half,.98,1.2,dark,catPrint('#2f5a48','#e9dcc0','しずかに'))
  ceiling(p,h,paint('#33211f'))
  const beam=flat('#211312')
  for(const x of [-5.6,-1.87,1.87,5.6])k.plane(x,h-.02,beyond/2,.22,2*Z+beyond,beam,0,half)
  // Heavy curtains close off the fourth side.
  k.group(0,0,0,Math.PI,()=>{
    const cloth=canvas(256,64,(c,w,ht)=>{
      for(let x=0;x<w;x++){const v=.5+.5*Math.sin(x/w*Math.PI*16);c.fillStyle='rgb('+[58+66*v,8+10*v,12+12*v].map(Math.round).join()+')';c.fillRect(x,0,1,ht)}
      const s=c.createLinearGradient(0,0,0,ht);s.addColorStop(0,'#00000077');s.addColorStop(.3,'#00000000');s.addColorStop(1,'#00000066');c.fillStyle=s;c.fillRect(0,0,w,ht)
    })
    cloth.wrapS=T.RepeatWrapping;cloth.repeat.set(5,1)
    dress(-X,X,-Z);k.plane(0,1.7,-Z+.03,13.4,3.3,flat(0xffffff,{map:cloth}))
    k.plane(0,3.36,-Z+.05,13.8,.09,flat('#c99a3a'))
    k.plane(0,2.05,-Z+.05,2.7,.86,flat('#c99a3a'));k.plane(0,2.05,-Z+.06,2.6,.76,label('今夜のことは内緒で','#f4e2b4','#260f0f',58))
  })
}

export const taverns={
  9:{shell:zashiki,snug:true,floor:['#7f9a5c','#7f9a5c',4],start:{x:.9,z:3.55},zoom:[6.1,6.3],links:[{index:28,x:2.6,z:3.95,dir:Math.PI,label:'地下街 へ'}]},
  16:{shell:hideout,snug:true,floor:['#5c4440','#4a3532',1.5,'#ffffff12'],start:{x:-.65,z:5.4},links:[{index:14,x:-6.5,z:.55,dir:half,label:'BARギコ 下階 へ'}]},
}
