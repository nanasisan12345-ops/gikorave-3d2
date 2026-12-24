// The school after the original floor plans: classroom, international class,
// PC room, corridor and gymnasium. Fittings come from tools/blender/school.py.
import {T,half,flat,canvas} from './art.js'
import {enclosure} from './furnish.js'
import {sans,brush,sheet,framed,panels,skirting,place,paint,beyond,wallRun,pierced,runOn,ceiling,solid,glassFront} from './origin-parts.js'
import {sit} from './origin-halls.js'

const chair={kind:'椅子',height:.49,side:.86}
// Blue plate above a door, as in the original corridor.
function plate(k,x,z,text,w=1.5,y=2.86){
  framed(k,x,y,z,w,.42,'#0a3f9e',(r,t)=>{r(0,0,w,.42,'#0060f0');t(text,w/2,.22,.27,'#fff',{max:w-.16})},.03)
}
function clock(k,x,y,z,r=.34,h=10,m=8,printed){
  k.group(x,y,z,0,()=>{
    if(!printed)k.cyl(0,0,.03,r+.05,.06,'#3a3b40',28,r+.05,half)
    k.plane(0,0,.066,r*2,r*2,flat(0xffffff,{transparent:true,map:canvas(256,256,c=>{
      c.translate(128,128);c.fillStyle='#fffef8';c.beginPath();c.arc(0,0,126,0,7);c.fill();c.fillStyle='#22242a';c.font='bold 30px Arial';c.textAlign='center';c.textBaseline='middle'
      for(let i=1;i<=12;i++)c.fillText(i,100*Math.sin(i*Math.PI/6),-100*Math.cos(i*Math.PI/6))
      const hand=(a,l,w,col)=>{c.save();c.rotate(a);c.fillStyle=col;c.fillRect(-w/2,-l,w,l+12);c.restore()}
      hand((h+m/60)*Math.PI/6,58,12,'#22242a');hand(m*Math.PI/30,88,8,'#22242a');hand(3.6,92,3,'#d30a0e');c.beginPath();c.arc(0,0,8,0,7);c.fill()
    })}))
  })
}
// Back wall of a classroom, printed: lockers, writing and notices.
function lockers(k,X,Z,x,w,lines,color){
  k.plane(x,1.3,-Z+.03,w,2.6,sheet(w,2.6,(r,t)=>{
    r(0,1.55,w,1.05,'#8a5a34');const n=Math.floor(w/.52),u=(w-.08)/n
    for(let j=0;j<2;j++)for(let i=0;i<n;i++){
      const a=.04+i*u,b=1.6+j*.49;r(a+.02,b,u-.04,.44,'#5d3a1f');r(a+.02,b,u-.04,.05,'#3e2511')
      if((i*5+j*3)%7<5){r(a+.07,b+.14,u-.16,.3,['#c4181c','#1c1c22','#c4181c','#3a2a22','#2f4f8f'][(i+j*2)%5]);r(a+.07,b+.14,u-.16,.12,'#ffffff30');r(a+u/2-.05,b+.22,.05,.07,'#d9a83a')}
    }
    r(.1,.02,w-.2,1.42,color);r(.14,.06,w-.28,1.34,'#d8b27a')
    const m=lines.length,s=(w-.5)/m
    for(const [i,s1] of lines.entries()){
      const a=.25+i*s+s/2;r(a-.27,.13,.54,1.18,'#fffefa');for(const [j,ch] of [...s1].entries())t(ch,a,.13+1.18*(j+.5)/s1.length,Math.min(.46,1.0/s1.length),'#141416',{font:brush})
      r(a-.03,.1,.06,.06,['#d30a0e','#1f6bff','#f0a91c'][i%3])
    }
  },150))
}
const shaft=(p,x,z,w,d)=>p.k.light(x,0,z,w,d,0xfff2c4,.3)

/* -------------------------------------------------------------- classroom */
function classroom(p){
  const {k,X,Z}=p,h=3.9
  enclosure(k,X,Z)
  runOn(p,2*X,'#c0c0c0','#adadb0',1.5,'#ffffff2c')
  const cream=paint('#e8e6cc'),pale=paint('#eeecdc')
  wallRun(k,cream,-X,X,-Z);skirting(p,'#8a5a34')
  place(k,'school-blackboard',0,1.98,-Z)
  k.plane(0,1.98,-Z+.102,8.5,2.25,flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(1360,360,c=>{
    c.scale(160,160);c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#ffffff0c';for(let i=0;i<16;i++)c.fillRect(.2+i*.5,.2+i%4*.42,.9,.2)
    c.fillStyle='#f4f4ea';c.font='.3px '+sans;c.fillText('十二月二十四日（木）',1.6,.36,2.4)
    c.font='bold .42px '+brush;c.fillText('きょうのめあて',4.1,.42);c.fillStyle='#ffe27a';c.font='.36px '+sans;c.fillText('まったり なかよく すごそう',4.1,1.02,4.4)
    c.strokeStyle='#f4f4ea';c.lineWidth=.03;c.beginPath();c.moveTo(7.7,.12);c.lineTo(7.7,2.12);c.stroke()
    c.fillStyle='#f4f4ea';c.font='.27px '+sans;for(const [i,s] of [...'日直'].entries())c.fillText(s,8.08,.34+i*.32);for(const [i,s] of [...'ギコ・しぃ'].entries())c.fillText(s,8.08,1.06+i*.22)
    // A chalk cat waving from the corner.
    c.beginPath();c.moveTo(.6,1.95);c.lineTo(.6,1.3);c.lineTo(.72,1.02);c.lineTo(.95,1.24);c.lineTo(1.2,1.24);c.lineTo(1.43,1.02);c.lineTo(1.55,1.3);c.lineTo(1.55,1.95);c.closePath();c.stroke()
    for(const x of [.88,1.27]){c.beginPath();c.arc(x,1.52,.035,0,7);c.fill()}c.beginPath();c.moveTo(1.07,1.6);c.lineTo(.99,1.74);c.lineTo(1.16,1.74);c.closePath();c.stroke()
  })}))
  clock(k,0,3.52,-Z,.27)
  framed(k,-5.4,2.15,-Z,1.2,1.7,'#8a5a34',(r,t)=>{
    r(0,0,1.2,1.7,'#fffdf4');r(0,0,1.2,.3,'#2f7d4f');t('時間割',.6,.15,.2,'#fff')
    for(let i=0;i<5;i++){t('月火水木金'[i],.22+i*.2,.42,.13,'#26221f');for(let j=0;j<5;j++){r(.13+i*.2,.54+j*.22,.18,.19,['#ffe3e3','#e3f0ff','#e6f7e0','#fff4cf'][(i*2+j*3)%4]);t('国算理社体音図'[(i*3+j*2)%7],.22+i*.2,.635+j*.22,.13,'#26221f')}}
  })
  framed(k,5.4,2.3,-Z,.95,1.35,'#8a5a34',(r,t)=>{r(0,0,.95,1.35,'#fffdf4');for(const [i,s] of ['なかよく','まったり'].entries())for(const [j,ch] of [...s].entries())t(ch,.68-i*.42,.2+j*.31,.29,i?'#0b6410':'#c90d12',{font:brush})})
  // Windows down the left, two sliding doors on the right.
  k.group(0,0,0,half,()=>wallRun(k,cream,-Z-beyond,Z,-X))
  for(const z of [-3.7,-.4,2.9]){place(k,'school-window',-X,2.05,z,half);shaft(p,-X+2.1,z+.5,3.4,2.5)}
  for(const z of [-2.05,1.25])k.box(-X+.05,2.05,z,.06,3.2,.1,'#8a5a34')
  k.box(-X+.2,.42,-.4,.36,.8,8.4,'#cfccbd');k.box(-X+.2,.84,-.4,.42,.05,8.5,'#8a5a34');solid(p,-X+.2,-.4,.42,8.5,.86)
  for(let i=0;i<28;i++)k.box(-X+.386,.42,-4.45+i*.3,.012,.62,.05,'#a9a697')
  place(k,'school-flower',-X+.2,.86,-2.05,half);place(k,'school-globe',-X+.2,.86,1.25,half)
  k.group(0,0,0,-half,()=>{
    wallRun(k,pale,-Z,Z+beyond,-X)
    for(const z of [-4.1,3.4]){place(k,'school-door',z,0,-X);plate(k,z,-X,'廊 下',1.1)}
    framed(k,-.35,1.95,-X,3.6,1.5,'#8a5a34',(r,t,c)=>{
      r(0,0,3.6,1.5,'#cfe0b8');t('たのしい遠足',1.8,.18,.22,'#0b6410')
      for(let i=0;i<8;i++){const x=.12+(i%4)*.87,y=.36+Math.floor(i/4)*.56;r(x,y,.76,.48,'#fffefa');r(x+.04,y+.04,.68,.22,['#9fd8f5','#ffd9a0','#bfe6ff'][i%3]);r(x+.04,y+.26,.68,.18,['#8fcf6a','#f2d24a','#5aa9e0'][i%3]);c.fillStyle=['#fff','#f5b8c8','#f6d24a','#c9ccd2'][i%4];c.beginPath();c.arc(x+.26+i%3*.1,y+.24,.09,0,7);c.fill()}
    })
  })
  place(k,'school-lectern',-4.4,0,-4.3,.25);solid(p,-4.4,-4.3,1.7,1,.9);k.shade(-4.4,0,-4.3,2.4,1.6)
  for(const z of [-2.7,0,2.7])for(const x of [-3,0,3]){
    k.shade(x,0,z+.4,1.7,2.2);place(k,'school-desk',x,0,z,0,'#c98150');solid(p,x,z,1.02,.72,.78)
    sit(p,'school-chair',x,z+.92,Math.PI,chair)
  }
  place(k,'squid-plate',3,.78,-2.7,.4)
  ceiling(p,h,paint('#f4f2e6'));panels(p,h,[-3.2,3.2],[-3,1.2,5.2])
  k.group(0,0,0,Math.PI,()=>{wallRun(k,cream,-X,X,-Z);lockers(k,X,Z,0,9.4,['希望','初日の出','友だち','海','まったり','冬休み'],'#8a5a34');clock(k,0,3.2,-Z,.3,10,8,true)})
}

/* ----------------------------------------------- shared grey classrooms */
function greyroom(p){
  const {k,X,Z}=p
  enclosure(k,X,Z)
  runOn(p,2*X,'#e1ded6','#cbc7bd',1.5,'#ffffff30')
  wallRun(k,paint('#d6d6d6'),-X,X,-Z);skirting(p,'#8f9196')
  k.group(0,0,0,half,()=>wallRun(k,paint('#adadae'),-Z-beyond,Z,-X))
  k.group(0,0,0,-half,()=>wallRun(k,paint('#cfcfd0'),-Z,Z+beyond,-X))
}
function world(r,t,c,w,h){
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b56c8');g.addColorStop(.5,'#2f8fe6');g.addColorStop(1,'#1b56c8');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='#ffffff38';c.lineWidth=.006;for(let i=1;i<12;i++){c.beginPath();c.moveTo(i*w/12,0);c.lineTo(i*w/12,h);c.stroke()}for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,i*h/6);c.lineTo(w,i*h/6);c.stroke()}
  // Pacific-centred outlines on a 360 x 180 grid.
  const land=(color,pts)=>{c.fillStyle=color;c.beginPath();for(const [i,[x,y]] of pts.entries())c[i?'lineTo':'moveTo'](x/360*w,y/180*h);c.closePath();c.fill()}
  land('#6cbf4a',[[24,52],[30,34],[52,24],[90,18],[130,16],[165,24],[178,32],[158,40],[146,46],[140,56],[126,62],[118,74],[108,82],[100,70],[90,64],[82,82],[74,70],[62,66],[50,60],[40,62],[36,54]])
  land('#e8c95a',[[10,62],[30,56],[52,62],[66,82],[54,96],[46,116],[36,126],[26,112],[22,96],[6,86],[2,72]])
  land('#e8a04a',[[126,112],[140,102],[156,106],[166,122],[154,132],[140,126],[128,126]])
  land('#7fce62',[[206,26],[240,20],[276,26],[300,34],[312,46],[294,56],[284,66],[270,70],[262,78],[246,60],[236,44],[214,36]])
  land('#58b06a',[[282,86],[300,82],[322,98],[310,118],[298,146],[288,130],[280,104]])
  land('#f4f8fb',[[314,14],[340,12],[338,28],[322,34]]);land('#f4f8fb',[[0,170],[120,164],[260,168],[360,164],[360,180],[0,180]])
  land('#e23a3a',[[144,48],[148,52],[143,58],[137,60],[141,54]]);land('#6cbf4a',[[112,88],[130,90],[136,98],[118,97]])
}
function international(p){
  const {k,X,Z}=p,h=3.9
  greyroom(p)
  place(k,'school-whiteboard',1.2,1.85,-Z)
  k.plane(1.2,1.85,-Z+.102,6.9,1.65,flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(1380,330,c=>{
    c.scale(200,200);c.textBaseline='middle';c.fillStyle='#1414e0';c.font='italic .32px "Comic Sans MS","Segoe Print",cursive';c.fillText("Today's Lesson",.16,.26)
    c.fillStyle='#1b1b1e';c.font='.21px '+sans;for(const [i,[a,b]] of [['Hello!','こんにちは'],['Thank you.','ありがとう'],['See you tomorrow.','また明日']].entries()){c.fillText(a,.36,.66+i*.36);c.fillText('…  '+b,2.5,.66+i*.36)}
    c.strokeStyle='#9a9a9a';c.lineWidth=.012;c.beginPath();c.moveTo(5.15,.04);c.lineTo(5.15,1.62);c.stroke();c.font='.13px '+sans;c.fillText('a person on day duty',5.3,.2,1.5);c.fillStyle='#d30a0e';c.font='.22px '+sans;c.fillText('Mona',5.7,.75)
  })}))
  framed(k,-1.2,3.22,-Z,1.05,.72,'#e8e6dc',(r,t,c)=>{r(0,0,1.05,.72,'#fff');c.fillStyle='#f00f0f';c.beginPath();c.arc(.525,.36,.21,0,7);c.fill()},.02)
  framed(k,5.95,2.35,-Z,2.3,1.35,'#6d4a2c',(r,t,c)=>world(r,t,c,2.3,1.35))
  // Four town clocks over the board.
  for(const [i,[name,a,b]] of [['東京',9,10],['ロンドン',0,10],['ニューヨーク',7,10],['シドニー',11,10]].entries()){
    const x=.4+i*1.25;clock(k,x,3.42,-Z,.24,a,b);framed(k,x,3.0,-Z,.86,.17,'#3a3b40',(r,t)=>{r(0,0,.86,.17,'#26272c');t(name,.43,.09,.12,'#fff',{max:.8})},.012)
  }
  k.group(-X,0,0,half,()=>{for(const z of [2.3,-1.7])place(k,'school-window',z,2.1,0)
    framed(k,.3,1.95,0,1.0,1.4,'#6d4a2c',(r,t)=>{r(0,0,1,1.4,'#fffdf4');for(const [i,[s,c]] of [['Hello','#d30a0e'],['Bonjour','#1f4fd0'],['안녕','#2f7d4f'],['Hola','#f0901c'],['你好','#8a2ab0']].entries())t(s,.5,.2+i*.25,.2,c,{max:.9})})
  })
  for(const z of [-2.3,1.7])shaft(p,-X+2.2,z+.4,3.4,2.5)
  k.group(0,0,0,-half,()=>{
    place(k,'school-door',3.7,0,-X);plate(k,3.7,-X,'廊 下',1.1)
    // Bookcase with foreign readers.
    framed(k,-1.3,1.2,-X,4.2,2.2,'#6d4a2c',(r,t)=>{r(0,0,4.2,2.2,'#4a2f1a');for(let j=0;j<4;j++){let x=.06,i=0;while(x<4.02){const w=.07+((i*7+j*5)%5)*.018,hh=.36+((i*3+j)%4)*.025;r(x,.5+j*.55-hh,w,hh,['#c4381c','#2f62b8','#e0b030','#2f8a5a','#f0ead8','#7a3f8a','#1c2a44'][(i*3+j*2)%7]);r(x,.5+j*.55-hh+.06,w,.03,'#ffffff90');x+=w+.008;i++}r(0,.5+j*.55,4.2,.05,'#8a5a34')}})
  })
  k.box(X-.2,.4,-1.3,.4,.8,4.3,'#8a5a34');k.box(X-.2,.82,-1.3,.46,.05,4.4,'#a8764a');solid(p,X-.2,-1.3,.46,4.4,.86);place(k,'school-globe',X-.24,.85,-2.6,-half)
  place(k,'school-desk',-6.2,0,-4.9,0,'#f0efec');solid(p,-6.2,-4.9,1.02,.72,.78);k.shade(-6.2,0,-4.9,1.8,1.6)
  place(k,'school-flower',-6.42,.78,-4.95);place(k,'squid-plate',-5.98,.78,-4.8,.6)
  for(const z of [-3.1,-.3,2.5])for(const x of [-4.5,-1.5,1.5,4.5]){
    k.shade(x,0,z+.4,1.7,2.2);place(k,'school-desk',x,0,z,0,'#f2f2f0');solid(p,x,z,1.02,.72,.78);sit(p,'school-chair',x,z+.92,Math.PI,chair)
  }
  ceiling(p,h,paint('#eeeeec'));panels(p,h,[-4.2,0,4.2],[-2.6,1.6,5.4],0xffffff)
  k.group(0,0,0,Math.PI,()=>{wallRun(k,paint('#c4c4c5'),-X,X,-Z)
    k.plane(0,1.9,-Z+.03,8.4,2,sheet(8.4,2,(r,t)=>{r(0,0,8.4,2,'#6d4a2c');r(.07,.07,8.26,1.86,'#e9dcc0');t('世界のあいさつ',4.2,.3,.27,'#26221f')
      for(const [i,[flag,word]] of [[['#1f4fd0','#fff','#e02020'],'Bonjour'],[['#1c1c1c','#e02020','#f2c21e'],'Guten Tag'],[['#1f8a4a','#fff','#e02020'],'Ciao'],[['#e02020','#f2c21e','#e02020'],'Hola'],[['#fff','#1f4fd0','#e02020'],'Привет']].entries()){const x=.36+i*1.58;r(x,.62,1.38,.72,'#fff');for(let j=0;j<3;j++)i===0||i===2?r(x+j*.46,.62,.46,.72,flag[j]):r(x,.62+j*.24,1.38,.24,flag[j]);t(word,x+.69,1.62,.24,'#26221f',{max:1.4})}
    },120))})
}
function computers(p){
  const {k,X,Z}=p,h=3.9
  greyroom(p)
  place(k,'school-whiteboard',0,1.85,-Z)
  k.plane(0,1.85,-Z+.102,6.9,1.65,flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(1380,330,c=>{
    c.scale(200,200);c.textBaseline='middle';c.fillStyle='#17171a';c.font='bold .34px '+sans;c.fillText('ネチケットを守って正しいインターネット',.16,.32,6.5)
    c.font='.22px '+sans;for(const [i,s] of ['半年ROMってから書き込む','個人情報は書かない','荒らしはスルー'].entries()){c.fillStyle='#1414e0';c.fillText(`${i+1}.`,.4,.76+i*.33);c.fillStyle='#17171a';c.fillText(s,.72,.76+i*.33)}
  })}))
  for(const s of [-1,1]){place(k,'school-speaker',s*5.2,2.95,-Z);place(k,'squid-plate',s*5.2,3.36,-Z+.34,s*.3)}
  k.group(-X,0,0,half,()=>{
    place(k,'school-door',-3.9,0,0);plate(k,-3.9,0,'廊 下',1.1)
    place(k,'school-window',3,2.1,0)
    // Banner taped at its corners.
    k.plane(-.35,1.95,.03,3.6,1.65,sheet(3.6,1.65,(r,t,c)=>{
      r(0,0,3.6,1.65,'#e6e6e6');const g=c.createRadialGradient(2.95,.62,.05,2.95,.62,.62);g.addColorStop(0,'#8a8cf0');g.addColorStop(1,'#8a8cf000');c.fillStyle=g;c.fillRect(2.2,0,1.4,1.3)
      t('あなたのパソコンで',.18,.32,.29,'#17171a',{align:'left'});t('人の命が救えます',.18,.72,.29,'#17171a',{align:'left'});t('くわしくは先生まで',.18,1.3,.22,'#17171a',{align:'left'})
      c.strokeStyle='#30303a';c.lineWidth=.025;for(const x of [2.78,3.14]){c.beginPath();c.arc(x,.5,.07,0,7);c.stroke()}c.beginPath();c.moveTo(2.88,.62);c.lineTo(3.04,.62);c.lineTo(3.1,.86);c.lineTo(2.82,.86);c.closePath();c.stroke()
    }))
    for(const x of [-2.1,1.4])for(const y of [1.17,2.73])k.box(x,y,.036,.24,.1,.006,'#d9d2a8',0,0,x*y>0?.7:-.7)
  })
  shaft(p,-X+2.2,-2.6,3.4,2.5)
  k.group(0,0,0,-half,()=>{
    framed(k,-1.2,2.35,-X,3,1.3,'#3a3b40',(r,t)=>{r(0,0,3,1.3,'#f4f6fa');t('ホームポジション',1.5,.18,.2,'#17171a')
      const rows=['QWERTYUIOP','ASDFGHJKL;','ZXCVBNM,./'];for(const [j,s] of rows.entries())for(const [i,ch] of [...s].entries()){const hue=['#f5b8c8','#ffe08a','#b8e6b0','#b0d4f5'][i<4?i:i<5?3:i<7?3:9-i]??'#b0d4f5';r(.2+i*.25+j*.07,.4+j*.27,.22,.23,hue);t(ch,.31+i*.25+j*.07,.52+j*.27,.14,'#17171a')}
    })
  })
  // Printer bench and the lab server along the right wall.
  k.box(X-.42,.38,-1.6,.76,.76,2.6,'#d8d6cc');k.box(X-.42,.79,-1.6,.84,.05,2.7,'#8f9196');solid(p,X-.42,-1.6,.84,2.7,.86)
  k.box(X-.42,1.0,-2.3,.6,.38,.72,'#eceae0');k.box(X-.42,1.2,-2.3,.5,.03,.6,'#c9c7bc');k.box(X-.76,.96,-2.3,.2,.02,.5,'#ffffff');k.box(X-.725,1.1,-2.05,.012,.05,.14,'!#5fe08a')
  k.box(X-.42,1.24,-.9,.62,.86,.6,'#26282d');for(let i=0;i<6;i++){k.box(X-.735,.94+i*.13,-.9,.012,.09,.52,'#3a3d44');k.box(X-.745,.94+i*.13,-.72+i%2*.05,.01,.025,.04,i%3?'!#5fe08a':'!#ffb84a')}
  for(const z of [-3.1,-.3,2.5]){
    k.box(0,.012,z-.44,11,.02,.14,'#b9b5aa')
    for(const x of [-4.5,-1.5,1.5,4.5]){k.shade(x,0,z+.4,1.9,2.2);place(k,'school-computer',x,0,z);solid(p,x,z,1.26,.78,1.2);sit(p,'school-stool',x,z+.95,Math.PI,{kind:'丸椅子',height:.545,side:.86});k.glow(x,1.16,z,.9,0x9ab8ff,.2)}
  }
  ceiling(p,h,paint('#eeeeec'));panels(p,h,[-4.2,0,4.2],[-2.6,1.6,5.4],0xf0f6ff)
  k.group(0,0,0,Math.PI,()=>{wallRun(k,paint('#c4c4c5'),-X,X,-Z)
    k.plane(0,1.9,-Z+.03,7.6,1.9,sheet(7.6,1.9,(r,t)=>{r(0,0,7.6,1.9,'#3a3b40');r(.07,.07,7.46,1.76,'#eef3fb');t('パソコンルームの約束',3.8,.32,.3,'#1f4fd0');for(const [i,s] of ['飲み物は持ち込まない','使い終わったら電源を切る','困ったときは となりの人に聞く'].entries()){r(.6,.68+i*.36,.22,.22,'#1f6bff');t('✓',.71,.79+i*.36,.2,'#fff');t(s,1.05,.79+i*.36,.24,'#26221f',{align:'left'})}},120))})
}

/* --------------------------------------------------------------- corridor */
function corridor(p,updates){
  const {k,X,Z}=p,h=3.6
  enclosure(k,X,Z)
  runOn(p,2*X,'#c0c0c0','#adadb0',1.5,'#ffffff34')
  const cream=paint('#ece9d8'),ochre=paint('#cfc79a')
  const sx=1.75
  pierced(k,cream,-X,X,-Z,[sx,0,2.9,2.15]);wallRun(k,ochre,-X,sx-1.45,-Z+.006,0,1.05);skirting(p,'#8f8a6a')
  k.group(0,0,0,half,()=>{wallRun(k,cream,-Z-beyond,Z,-X);wallRun(k,ochre,-Z-beyond,Z,-X+.006,0,1.05)})
  k.group(0,0,0,-half,()=>{wallRun(k,cream,-Z,Z+beyond,-X);wallRun(k,ochre,-Z,Z+beyond,-X+.006,0,1.05)})
  for(const x of [-X+.05,X-.05])k.box(x,h/2,-Z+.05,.12,h,.12,'#8d6a10')
  // School shop at the end, with the council's warning beside it.
  place(k,'school-shop',sx,0,-Z);solid(p,sx-.35,-Z+.12,2.3,.4,.95)
  framed(k,sx,2.72,-Z,2.4,.72,'#0a3f9e',(r,t)=>{r(0,0,2.4,.72,'#0060f0');t('購買部',1.2,.36,.55,'#fff')},.04)
  k.light(sx,0,-Z+1.2,3.6,2.6,0xfff0c8,.34);k.glow(sx,1.6,-Z+.1,2.4,0xffeec0,.24)
  framed(k,-1.85,1.95,-Z,2.2,1.6,'#2b2b30',(r,t,c)=>{
    r(0,0,2.2,1.6,'#fdfdfb');t('廊下は',.14,.3,.33,'#17171a',{align:'left'});t('走っちゃダメ！',.14,.72,.3,'#17171a',{align:'left',max:1.9});t('ギコ学校生徒会',.8,1.42,.17,'#17171a')
    c.strokeStyle='#17171a';c.lineWidth=.03;for(let i=0;i<3;i++){c.beginPath();c.moveTo(.2+i*.1,.98+i*.11);c.lineTo(1.05+i*.05,.98+i*.11);c.stroke()}
    c.lineWidth=.035;c.beginPath();c.moveTo(1.5,1.18);c.lineTo(1.42,.98);c.lineTo(1.52,.86);c.lineTo(1.66,.96);c.lineTo(1.8,.92);c.lineTo(1.84,1.08);c.lineTo(1.72,1.22);c.closePath();c.stroke()
    for(const [a,b,d,e] of [[1.6,1.2,1.44,1.34],[1.44,1.34,1.28,1.3],[1.66,1.22,1.84,1.36],[1.84,1.36,1.98,1.3],[1.52,1.26,1.36,1.16],[1.74,1.22,1.94,1.14]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
  },.05)
  // Classroom doors on the left, gymnasium and PC room on the right.
  k.group(-X,0,0,half,()=>{
    for(const [z,s,w] of [[-2.4,'国際科教室',2],[2.4,'教 室',1.2]]){place(k,'school-door',z,0,0);plate(k,z,0,s,w)}
    framed(k,0,1.85,0,2,1.35,'#8d6a10',(r,t)=>{r(0,0,2,1.35,'#4f8a5a');for(const [i,[a,b,c,d,s]] of [[.1,.12,.82,.5,'#fffefa'],[1.02,.1,.86,.62,'#ffe9a8'],[.12,.72,.78,.5,'#cfe4ff'],[1.04,.82,.84,.42,'#ffd9e2']].entries()){r(a,b,c,d,s);t(['生徒会だより','文化祭','図書室','落とし物'][i],a+c/2,b+.13,.14,'#26221f',{max:c-.08});for(let j=0;j<3&&d>.45;j++)r(a+.1,b+.25+j*.08,c-.2,.02,'#8c8a80');r(a+c/2-.03,b-.02,.06,.06,'#d30a0e')}})
    place(k,'school-hydrant',-4.85,0,0)
  })
  solid(p,-X+.16,4.7,.32,1.35,1.3)
  k.group(X,0,0,-half,()=>{
    for(const [z,s,w] of [[-2.9,'パソコンルーム',2.2],[2.7,'体育館',1.4]]){place(k,'school-door',z,0,0);plate(k,z,0,s,w)}
    place(k,'school-shoes',-.1,0,0);framed(k,-.1,2.05,0,2.3,.78,'#8d6a10',(r,t)=>{r(0,0,2.3,.78,'#fffdf4');t('あいさつ日本一',1.15,.39,.34,'#c90d12',{font:brush,max:2.2})})
  })
  solid(p,X-.24,-.1,.48,2.7,1.3)
  for(const x of [-.07,.07])k.ground(x,.012,1.2,.05,12.4,flat('#2f8a5a'))
  for(const [z] of [[4],[-1.5]])k.plane(.78,.013,z,1,.5,flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(256,128,c=>{c.fillStyle='#2f8a5a';c.font='bold 58px '+sans;c.textAlign='center';c.textBaseline='middle';c.fillText('右側通行',128,64,244)})}),0,-half)
  ceiling(p,h,paint('#f4f2e6'));panels(p,h,[0],[-4.4,-.8,2.8,6.4])
  glassFront(p,{frame:'#8c8a80',wall:'#ece9d8',band:'#cfc79a',trim:'#2f7d4f',updates,text:'昇降口'})
}

/* -------------------------------------------------------------- gymnasium */
const hall=(w,d)=>new T.MeshLambertMaterial({map:canvas(1088,1152,(c,W,H)=>{
  const u=W/w;c.fillStyle='#d98a34';c.fillRect(0,0,W,H)
  for(let i=0;i<68;i++){c.fillStyle=['#e0933c','#d58530','#dc8e38','#cf7f2c'][i*7%4];c.fillRect(i*16,0,16,H);c.fillStyle='#a8621c66';c.fillRect(i*16,0,1,H);c.fillRect(i*16,(i*173)%H,16,1.5);c.fillRect(i*16,(i*173+560)%H,16,1.5)}
  for(const [x,y,r] of [[W*.5,H*.4,300],[W*.25,H*.75,240],[W*.78,H*.72,240]]){const g=c.createRadialGradient(x,y,6,x,y,r);g.addColorStop(0,'#fff2c866');g.addColorStop(1,'#fff2c800');c.fillStyle=g;c.fillRect(0,0,W,H)}
  // Drawn in metres from the middle of the hall.
  c.translate(W/2,H/2);c.scale(u,u);const cx=.55,cz=1.7
  const rect=(x0,z0,x1,z1)=>c.strokeRect(x0,z0,x1-x0,z1-z0),arc=(x,z,r,a=0,b=7)=>{c.beginPath();c.arc(x,z,r,a,b);c.stroke()},line=(...q)=>{c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.stroke()}
  c.lineWidth=.07;c.strokeStyle='#1f7a78';rect(cx-7.1,cz-5.4,cx+7.1,cz+5.4);line(cx,cz-5.4,cx,cz+5.4);arc(cx,cz,1.5)
  for(const s of [-1,1]){rect(Math.min(cx+s*7.1,cx+s*4),cz-1.6,Math.max(cx+s*7.1,cx+s*4),cz+1.6);arc(cx+s*4,cz,1.6);arc(cx+s*6.3,cz,4.3,s>0?half+.22:-half+.22,s>0?3*half-.22:half-.22)}
  c.strokeStyle='#f2dc2e';c.lineWidth=.055;rect(cx-5.6,cz-3.9,cx+5.6,cz+3.9);for(const x of [-1.9,1.9])line(cx+x,cz-3.9,cx+x,cz+3.9)
})})
function gym(p){
  const {k,g,X,Z,box}=p,h=7,wz=-5.2
  enclosure(k,X,Z)
  runOn(p,2*X,'#d98a34','#b86f24',1.06,'#fff2c82c')
  const brown=paint('#93502a','#ffdcae'),dark=paint('#7d431f','#ffdcae')
  wallRun(k,dark,-X,X,-Z)
  k.group(0,0,0,half,()=>wallRun(k,brown,-Z-beyond,Z,-X));k.group(0,0,0,-half,()=>wallRun(k,brown,-Z,Z+beyond,-X))
  for(const s of [-1,1]){box(s*(X-.02),.1,Z/2+2,.05,.2,Z+beyond+4,'#5c2a12');box(s*(X-.02),1.25,Z/2+2,.05,.06,Z+beyond+4,'#c98242')}
  place(k,'school-gymstage',0,0,wz)
  // Stage: walkable deck reached by the cut steps, rooms on both sides.
  const front=wz+.32,nx=-3,nw=1.5
  g.dais={x:0,z:(front-Z)/2-90,w:9,d:front+Z,h:.6,steps:{x:nx,w:nw,d:.64,n:2}}
  for(const [a,b] of [[-4.5,nx-nw/2],[nx+nw/2,4.5]])solid(p,(a+b)/2,front-.05,b-a,.1,.6)
  for(const s of [-1,1])solid(p,nx+s*(nw/2+.03),front-.32,.06,.64,.6)
  for(const [a,b] of [[-X,-7.9],[-5.2,-4.5],[4.5,5.2],[7.9,X]])g.block((a+b)/2,wz-.09-90,b-a,.18,h)
  for(const s of [-1,1]){g.block(s*4.6,(wz-Z)/2-90,.2,Z+wz,h);g.overhead(s*6.55,wz-.09-90,2.7,.18,h-2.55,2.55)}
  g.overhead(0,wz-.09-90,9,.18,h-4.35,4.35)
  place(k,'school-podium',0,.6,-6.5);solid(p,0,-6.5,.8,.56,1.3);k.shade(0,.605,-6.5,1.5,1.2)
  k.light(0,.605,-6.6,6.4,3.2,0xffd890,.4);k.glow(0,2.4,-6.6,5.4,0xffc870,.24)
  framed(k,-6.55,4.55,wz,2.9,1.7,'#d9a83a',(r,t)=>{
    r(0,0,2.9,1.7,'#fffaf0');for(const [i,s] of ['校歌','海風わたる 丘のうえ','まったり集う 友の声','ギコとしぃとが 手をつなぎ','あすもあおうよ この庭で'].entries())for(const [j,ch] of [...s.replaceAll(' ','')].entries())t(ch,2.6-i*.54,(i?.17:.3)+j*(i?.128:.42),i?.13:.32,'#1c1a18',{font:brush})
  })
  framed(k,6.55,4.55,wz,2.9,1.7,'#2b2b30',(r,t)=>{r(0,0,2.9,1.7,'#17402c');t('ギコ',.78,.26,.3,'#fff');t('モナー',2.12,.26,.3,'#fff',{max:.9});for(const [x,s] of [[.78,'21'],[2.12,'18']]){r(x-.5,.52,1,.88,'#0a1a12');t(s,x,.96,.8,'#ffd23a',{font:'Arial,sans-serif'})}t('−',1.45,.96,.5,'#fff');t('第 4 ピリオド',1.45,1.56,.16,'#cfe8d8')})
  // Equipment store: mats to sit on, vaulting box. Balls stay by the court.
  place(k,'school-mats',-6.6,0,-7.95);solid(p,-6.6,-8.05,2.6,1.35,.3)
  for(const x of [-7.25,-5.95])g.seat({x,z:-7.5-90,dir:0,kind:'マット',height:.3,forward:.72})
  place(k,'school-vault',-5.12,0,-6.05,half);solid(p,-5.12,-6.05,.72,1,1.1)
  place(k,'school-mats',-X+.95,0,-2.2,half);solid(p,-X+.85,-2.2,1.35,2.6,.3);k.shade(-X+.95,0,-2.2,2.2,3.2)
  for(const z of [-2.85,-1.55])g.seat({x:-X+1.4,z:z-90,dir:half,kind:'マット',height:.3,forward:.72})
  place(k,'school-balls',X-.55,0,-3.6,-half);solid(p,X-.55,-3.6,.8,1.1,1.1);k.shade(X-.55,0,-3.6,1.5,1.8)
  // Broadcasting room.
  place(k,'school-broadcast',6.6,0,-8.6);solid(p,6.6,-8.6,2.9,.72,1.1)
  for(const x of [6.05,7.35])sit(p,'radio-stool',x,-7.75,Math.PI,{kind:'丸椅子',height:.56},'#3f6fb0')
  k.light(6.6,0,-7,3,3,0xfff4dc,.2);k.light(-6.6,0,-6.6,3,2.4,0xfff4dc,.2)
  framed(k,6.55,2.86,wz,1.5,.36,'#5c2a12',(r,t)=>{r(0,0,1.5,.36,'#fffaf0');t('放送室',.75,.18,.25,'#26221f')},.03)
  framed(k,-6.55,2.86,wz,1.5,.36,'#5c2a12',(r,t)=>{r(0,0,1.5,.36,'#fffaf0');t('器具庫',.75,.18,.25,'#26221f')},.03)
  framed(k,6.7,2.2,-8.93,2.2,1.1,'#5c2a12',(r,t)=>{r(0,0,2.2,1.1,'#fffaf0');t('放送当番',1.1,.2,.22,'#c90d12');for(const [i,[a,b]] of [['朝','しぃ'],['昼','ギコ・モナー'],['夕','モララー']].entries()){r(.2,.4+i*.22,.26,.18,'#3f6fb0');t(a,.33,.49+i*.22,.14,'#fff');t(b,.62,.49+i*.22,.15,'#26221f',{align:'left'})}})
  // Bibs, ropes and hoops hung in the store.
  framed(k,-6.6,1.95,-8.93,2.7,1.5,'#6d4a2c',(r,t,c)=>{
    r(0,0,2.7,1.5,'#c99a62');for(let i=0;i<5;i++){const x=.2+i*.3;r(x,.2,.22,.42,i%2?'#e23a3a':'#2f62d8');r(x+.05,.14,.03,.1,i%2?'#e23a3a':'#2f62d8');r(x+.14,.14,.03,.1,i%2?'#e23a3a':'#2f62d8');t(String(i+1),x+.11,.42,.2,'#fff')}
    c.lineWidth=.045;for(const [i,col] of ['#e23a3a','#f0c020','#2f9a5a'].entries()){c.strokeStyle=col;c.beginPath();c.arc(2.15,.72,.46-i*.08,0,7);c.stroke()}
    c.lineWidth=.03;for(let i=0;i<4;i++){c.strokeStyle=['#fff','#ffe27a','#f59ab0','#9ed0f5'][i];c.beginPath();c.ellipse(.36+i*.36,1.05,.11,.28,0,0,7);c.stroke()}
  })
  // Gallery and hoop on the left, high windows and hoop on the right.
  for(const z of [-2.95,1.55,6.05])place(k,'school-gallery',-X,3.15,z,half)
  g.overhead(-X+.75,1.55-90,1.5,13.5,1.2,3)
  place(k,'school-hoop',-X+1.5,3.2,1.7,half);place(k,'school-hoop',X,3.2,1.7,-half)
  for(const z of [-3,1.7,6.4])place(k,'school-window',X,5.4,z,-half)
  for(const z of [-2.4,2.2])k.light(X-2.6,0,z,4,3,0xfff2c4,.26)
  place(k,'school-door',-X,0,5.7,half);place(k,'school-door',X,0,5.7,-half)
  k.group(0,0,0,half,()=>plate(k,-5.7,-X,'校 庭',1.1,2.8));k.group(0,0,0,-half,()=>plate(k,5.7,-X,'廊 下',1.1,2.8))
  // Wall bars between the mats and the way out.
  for(const z of [1,2.05,3.1])box(-X+.12,1.35,z,.1,2.6,.09,'#c98242')
  for(let i=0;i<11;i++)k.beam([-X+.16,.3+i*.22,1],[-X+.16,.3+i*.22,3.1],.05,'#f0cf96')
  solid(p,-X+.12,2.05,.24,2.2,1.3)
  ceiling(p,h,paint('#b0714a','#ffdcae'))
  for(const z of [-2.6,1.4,5.4,9.4]){box(0,h-.2,z,2*X,.3,.16,'#5c2a12');for(const x of [-4.4,0,4.4]){k.cyl(x,h-.55,z,.42,.34,'#3a2a22',18,.2);k.cyl(x,h-.73,z,.36,.02,'!#fff6dc',18);k.light(x,0,z,4,4,0xffedc0,.14)}}
  k.group(0,0,0,Math.PI,()=>{wallRun(k,brown,-X,X,-Z);k.plane(0,4.4,-Z+.03,9,1.5,sheet(9,1.5,(r,t)=>{r(0,0,9,1.5,'#7d1730');r(.08,.08,8.84,1.34,'#fffaf0');t('一 球 入 魂',4.5,.75,1.0,'#7d1730',{font:brush})},100));k.plane(0,1.3,-Z+.03,3.4,2.6,sheet(3.4,2.6,(r,t)=>{r(0,0,3.4,2.6,'#5c2a12');for(const x of [.1,1.72]){r(x,.1,1.58,2.5,'#d29a5c');r(x+.12,.24,1.34,1,'#c08548');r(x+.12,1.42,1.34,1.04,'#c08548')}for(const x of [1.5,1.8])r(x,1.2,.1,.4,'#f0e0b0')}))})
}

const grey=['#e1ded6','#cbc7bd',1.5,'#ffffff30'],plain=['#c0c0c0','#adadb0',1.5,'#ffffff2c']
export const school={
  3:{shell:classroom,snug:true,floor:plain,start:{x:1.5,z:4.9},links:[{index:7,x:5.6,z:3.4,dir:-half,label:'廊下 へ'},{index:7,x:5.6,z:-4.1,dir:-half,label:'廊下 へ'}]},
  4:{shell:international,snug:true,floor:grey,start:{x:0,z:4.8},links:[{index:7,x:6.6,z:3.7,dir:-half,label:'廊下 へ'}]},
  5:{shell:gym,snug:true,floor:hall,start:{x:0,z:6.4},zoom:[7,7],links:[{index:7,x:7.6,z:5.7,dir:-half,label:'廊下 へ'},{index:-1,x:-7.6,z:5.7,dir:half,label:'校庭に出る'}]},
  6:{shell:computers,snug:true,floor:grey,start:{x:0,z:4.8},links:[{index:7,x:-6.6,z:3.9,dir:half,label:'廊下 へ'}]},
  7:{shell:corridor,snug:true,floor:['#c0c0c0','#adadb0',1.5,'#ffffff34'],start:{x:-.9,z:4.6},links:[
    {index:4,x:-3,z:2.4,dir:half,label:'国際科教室 へ'},{index:3,x:-3,z:-2.4,dir:half,label:'教室 へ'},{index:5,x:3,z:2.7,dir:-half,label:'体育館 へ'},{index:6,x:3,z:-2.9,dir:-half,label:'パソコンルーム へ'},{index:-1,x:0,z:5.6,dir:Math.PI,label:'校庭に出る'}]},
}
