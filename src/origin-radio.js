// The radio station after the original floor plans: lobby, dressing room,
// studios one and two, backstage. Fittings come from tools/blender/radio.py.
import {T,half,flat,canvas} from './art.js'
import {enclosure} from './furnish.js'
import {sans,brush,sheet,framed,panels,skirting,place,paint,beyond,wallRun,pierced,runOn,ceiling,solid,glassFront} from './origin-parts.js'
import {sit,backWall} from './origin-halls.js'
import {rushMats} from './origin-taverns.js'

function note(c,x,y,s,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,s*.3,s*.21,-.35,0,7);c.fill();c.fillRect(x+s*.2,y-s,s*.09,s)
  c.beginPath();c.moveTo(x+s*.2,y-s);c.quadraticCurveTo(x+s*.75,y-s*.7,x+s*.5,y-s*.2);c.quadraticCurveTo(x+s*.58,y-s*.58,x+s*.2,y-s*.6);c.fill()
}
const numbered=(k,n,x,y,z)=>framed(k,x,y,z,.46,.62,'#c90d12',(r,t)=>{r(0,0,.46,.62,'#fffdf8');t(n,.23,.33,.5,'#d30a0e',{font:'Arial,sans-serif',weight:'italic 900'})},.03)

/* ------------------------------------------------------------------ lobby */
function lobby(p,updates){
  const {k,X,Z,box}=p,h=3.9
  enclosure(k,X,Z)
  runOn(p,2*X,'#c0c0c0','#a9a9ac',1.5,'#ffffff2c')
  const left=paint('#e6e5cb'),right=paint('#eeecdc')
  // Back wall: studio 1, bill, staff door, studio 2.
  wallRun(k,left,-X,X,-Z);skirting(p,'#8d8b80',['#c90d12',.98])
  for(const [n,x] of [['1',-3.35],['2',4.9]]){place(k,'radio-double',x,0,-Z);numbered(k,n,x,2.98,-Z)}
  place(k,'radio-plain',2.35,0,-Z,0,'!#dde2bf')
  framed(k,-.85,1.55,-Z,1.36,1.9,'#1d1d22',(r,t,c)=>{
    const g=c.createLinearGradient(0,0,1.36,0);for(const [a,b] of [[0,'#2c7ff0'],[.44,'#f4f8ff'],[.5,'#fff6d8'],[1,'#f2ae00']])g.addColorStop(a,b)
    c.fillStyle=g;c.fillRect(0,0,1.36,1.9)
    t('ラ イ ブ',.68,.26,.27,'#15151a');t('やらないか？',.68,1.68,.2,'#15151a')
    note(c,.3,.72,.3,'#15151a');note(c,1.06,1.42,.24,'#15151a')
    // A singing face riding a big quaver.
    note(c,.6,1.2,.62,'#15151a');c.fillStyle='#fffdf4';c.strokeStyle='#15151a';c.lineWidth=.03;c.beginPath();c.ellipse(.6,1.2,.23,.17,-.2,0,7);c.fill();c.stroke()
    c.fillStyle='#15151a';for(const u of [.52,.68]){c.beginPath();c.arc(u,1.17,.022,0,7);c.fill()}c.beginPath();c.ellipse(.6,1.26,.05,.04,0,0,7);c.fill()
  })
  framed(k,1.05,1.5,-Z,.62,1.5,'#c9c7ba',(r,t)=>{
    r(0,0,.62,1.5,'#fffefa')
    for(const [i,row] of ['関係者以外','立ち入り禁止'].entries())for(const [j,ch] of [...row].entries())t(ch,.45-i*.29,.16+j*.232,.22,'#d30a0e')
  },.02)
  // Right wall: studio 3 and the programme board.
  k.group(0,0,0,-half,()=>{
    wallRun(k,right,-Z,Z+beyond,-X)
    place(k,'radio-double',-2.3,0,-X);numbered(k,'3',-2.3,2.98,-X)
    framed(k,.7,1.95,-X,2.5,1.6,'#6d4a2c',(r,t)=>{
      r(0,0,2.5,1.6,'#23422f');t('本日の番組',1.25,.2,.21,'#fff6da')
      for(const [i,[at,what,who]] of [['6:00','おはようギコ体操','1'],['12:00','昼どき音楽便','2'],['18:00','夕凪リクエスト','1'],['21:00','G-Squid 生演奏','3']].entries()){
        const y=.52+i*.27;r(.14,y+.13,2.22,.012,'#5d8069');t(at,.2,y,.17,'#ffe08a',{align:'left'});t(what,.84,y,.17,'#fffdf2',{align:'left',max:1.2});r(2.14,y-.1,.2,.2,'#c90d12');t(who,2.24,y+.01,.16,'#fff')
      }
    })
    place(k,'radio-onair',.7,3.2,-X)
  })
  k.glow(X-.3,3.2,.7,1.8,0xff4030,.42)
  // Left wall: street entrance and the station name with a raised microphone.
  k.group(0,0,0,half,()=>{
    wallRun(k,left,-Z-beyond,Z,-X)
    framed(k,-.6,2.2,-X,2.7,.95,'#1d1d22',(r,t)=>{r(0,0,2.7,.95,'#c90d12');r(0,.8,2.7,.15,'#8f0609');t('ラヂヲ局',1.62,.42,.42,'#fff8e6')})
    k.group(-1.5,2.2,-X+.1,0,()=>{
      k.cyl(0,.17,.05,.15,.2,'#e9e9ec',14);k.ball(0,.27,.05,.15,.13,.15,'#e9e9ec');for(const y of [.14,.21,.28])box(0,y,.2,.2,.02,.02,'#7d7f85')
      box(0,-.08,.05,.06,.3,.05,'#2b2b30');box(0,-.24,.05,.34,.05,.12,'#2b2b30')
    })
  })
  place(k,'konbini-entry',-X+.09,0,-2.8,half)
  // Two smoking stands with six stools each.
  for(const x of [-3.9,3.9]){
    const z=2.55
    k.shade(x,0,z,1.7,1.7);place(k,'radio-ashtray',x,0,z);solid(p,x,z,.86,.86,.8)
    for(const [s,dir] of [[-1,0],[1,Math.PI]])for(const u of [-1.2,0,1.2])
      sit(p,'radio-stool',x+u,z+s*1.35,dir,{kind:'丸椅子',height:.56},'#ececec')
  }
  ceiling(p,h,paint('#f1efe4'));panels(p,h,[-4,0,4],[-2.6,1.2,5])
  glassFront(p,{frame:'#8f9298',wall:'#eeecdc',band:'#c90d12',trim:'#c90d12',updates,text:'出 口'})
}

/* ----------------------------------------------------------- dressing room */
function gakuya(p){
  const {k,g,X,Z,box}=p,h=3.9
  enclosure(k,X,Z)
  runOn(p,2*X,'#e6dfca','#cfc5aa',1.5,'#ffffff30')
  const back=paint('#faf2e4'),side=paint('#f7f0ca')
  wallRun(k,back,-X,X,-Z);skirting(p,'#a8987a')
  framed(k,-5.55,1.98,-Z,1.42,3.5,'#5a5a5e',(r,t)=>{
    r(0,0,1.42,3.5,'#fffefb');for(const [i,ch] of [...'探究心'].entries())t(ch,.71,.62+i*1.13,1.12,'#141416',{font:brush})
    r(1.12,3.16,.18,.2,'#c22a1e')
  },.03)
  for(let i=0;i<5;i++){
    const x=-3+i*1.5
    place(k,'radio-mirror',x,0,-Z);k.shade(x,0,-Z+.7,1.8,1.7)
    sit(p,'radio-stool',x,-4.6,Math.PI,{kind:'丸椅子',height:.56},'#c4080c')
    k.glow(x,1.55,-Z+.25,1.5,0xffe6b0,.3)
  }
  solid(p,0,-Z+.4,7.6,.78,1.3);k.light(0,0,-4.7,8.4,2.2,0xffe2a8,.34)
  // Tatami platform, slippers left in a row at its edge.
  const f=.08
  box(0,f/2,3,8.1,f,6.1,'#5d7a55')
  k.group(0,f-.01,3,0,()=>{const mat=rushMats(k);for(const x of [-2,2])for(const z of [-2,0,2])mat(x,z,4,2)})
  k.shade(0,f+.03,3,8.6,3);place(k,'radio-lowtable',0,f+.02,3);solid(p,0,3,7.1,1.8,.6)
  place(k,'radio-flask',-2.6,f+.55,3.1,.35)
  k.group(-2.6,f+.55,3.1,.02,()=>k.plane(0,.215,.222,.34,.12,sheet(.34,.12,(r,t)=>{r(0,0,.34,.12,'#1a63d8');t('もちつけ',.17,.063,.075,'#fff')})))
  place(k,'squid-plate',.1,f+.54,3.1,.5)
  k.plane(2.55,f+.551,3.42,1.5,.32,flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(480,100,c=>{c.font='bold 62px '+sans;c.textBaseline='middle';c.fillStyle='#4c4103';c.fillText('テラワロスwww',8,52,464)})}),0,-half)
  for(const [z,dir] of [[1.32,0],[4.68,Math.PI]])for(let i=0;i<5;i++){
    const x=-3+i*1.5
    k.shade(x,f+.03,z,1.35,1.35);place(k,'radio-cushion',x,f+.02,z,dir);g.seat({x,z:z-90,dir,kind:'座布団',height:.27,forward:0})
  }
  for(const [x,yaw] of [[-3.4,.1],[-2.75,-.15],[-2.1,.05]])place(k,'radio-slippers',x,.01,-.42,yaw)
  // Left wall: house rule on the blackboard, stage door behind it.
  k.group(0,0,0,half,()=>wallRun(k,side,-Z-beyond,Z,-X))
  k.group(-X,1.75,1.5,half,()=>{
    place(k,'radio-blackboard',0,0,0)
    k.plane(0,0,.08,2.6,1.4,sheet(2.6,1.4,(r,t,c)=>{
      r(0,0,2.6,1.4,'#0b6410');c.fillStyle='#ffffff0d';for(let i=0;i<9;i++)c.fillRect(.1+i*.27,.1+i%3*.3,.5,.16)
      t('１グループ、１バンド',1.3,.47,.23,'#f6f6ee');t('３曲まで',1.72,.92,.3,'#f6f6ee')
    }))
  })
  place(k,'radio-plain',-X,0,-2.25,half,'!#f4ead6')
  k.group(0,0,0,half,()=>framed(k,2.25,2.68,-X,1,.3,'#1d1d22',(r,t)=>{r(0,0,1,.3,'#1d1d22');t('舞台裏',.5,.16,.2,'#ffe08a')},.02))
  // Right wall: back to the lobby, running order, shoe lockers.
  k.group(0,0,0,-half,()=>{
    wallRun(k,side,-Z,Z+beyond,-X);place(k,'radio-plain',-2.25,0,-X,0,'!#dde2bf')
    framed(k,-2.25,2.68,-X,1,.3,'#1d1d22',(r,t)=>{r(0,0,1,.3,'#c90d12');t('ロビー',.5,.16,.2,'#fff8e6')},.02)
    framed(k,.55,2.35,-X,1.9,1.35,'#8b613b',(r,t)=>{
      r(0,0,1.9,1.35,'#c99a62');for(const [i,[a,b,col]] of [['一番','もなカル','#fffdf4'],['二番','モララーズ','#fdeaa8'],['三番','G-Squid','#cfe8f4']].entries()){const y=.12+i*.4;r(.12,y,1.66,.33,col);r(.9,y-.03,.08,.08,'#c90d12');t(a,.38,y+.18,.18,'#c0181c');t(b,1.18,y+.18,.19,'#26221f',{max:1})}
    })
  })
  place(k,'zashiki-lockers',X-.02,.02,.55,-half);solid(p,X-.22,.55,.44,1.86,1.15)
  place(k,'radio-costumes',X-.42,0,3.7,-half);k.shade(X-.42,0,3.7,1.4,2.8);solid(p,X-.42,3.7,.7,2.24,1.3)
  ceiling(p,h,paint('#f4efe0'));panels(p,h,[-3.6,3.6],[-2.6,2.6])
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,side,-X,X,-Z)
    // Costume curtain across the unseen side.
    k.plane(0,1.35,-Z+.03,9,2.5,sheet(9,2.5,r=>{for(let i=0;i<60;i++)r(i*.15,0,.151,2.5,['#7c2f4a','#8d3a56','#6a263d','#8d3a56'][i%4])},60));k.plane(0,2.64,-Z+.05,9.3,.08,flat('#8f9298'))
  })
}

/* -------------------------------------------------------------- studio one */
function studio(p){
  const {k,X,Z}=p,h=4
  enclosure(k,X,Z)
  runOn(p,2*X,'#c0c0c0','#adadb0',1.5,'#ffffff30')
  const left=paint('#e6e5cb'),right=paint('#eeecdc')
  wallRun(k,left,-X,X,-Z);skirting(p,'#6d4a2c')
  framed(k,-2.5,1.95,-Z,4.6,2.0,'#1a1a1d',(r,t,c)=>{
    r(0,0,4.6,2,'#efefef');c.globalAlpha=.42;note(c,3.72,1.62,1.35,'#5c5cff');c.globalAlpha=1
    t('メンバー募集のお知らせ',.2,.28,.3,'#1414e0',{align:'left'})
    t('ラヂヲ局専属楽団「',.2,.68,.25,'#17171a',{align:'left'});t('G-Squid',2.42,.68,.27,'#f01010',{align:'left',font:'"Courier New",monospace'});t('」',3.58,.68,.25,'#17171a',{align:'left'})
    t('歌い手、楽器演奏者、打ち込み職人。',.2,1.06,.23,'#17171a',{align:'left'});t('アマチュアバンドも歓迎。',.2,1.4,.23,'#17171a',{align:'left'});t('人数は自由です。（１〜８）',.2,1.74,.23,'#17171a',{align:'left'})
  },.05)
  // Foam on the free half of the back wall and down the left side.
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)place(k,'radio-foam',1.35+i*1.3,1.3+j*1.3,-Z)
  k.group(0,0,0,half,()=>wallRun(k,left,-Z-beyond,Z,-X))
  for(const z of [-4.2,-.9,2.4])for(let j=0;j<2;j++)for(const s of [-.65,.65])place(k,'radio-foam',-X,1.3+j*1.3,z+s,half)
  // Control room behind the right wall.
  k.group(0,0,0,-half,()=>{
    pierced(k,right,-Z,Z+beyond,-X,[-1.2,1.15,4.4,1.5]);place(k,'radio-booth',-1.2,1.15,-X)
    place(k,'radio-onair',-1.2,3.12,-X)
    framed(k,3.2,1.95,-X,1.5,1.05,'#c90d12',(r,t)=>{r(0,0,1.5,1.05,'#fffdf4');t('放送中は',.75,.33,.24,'#26221f');t('お静かに',.75,.71,.28,'#d30a0e')},.04)
  })
  k.glow(X-.3,3.12,-1.2,2.2,0xff3020,.5);k.glow(X-.2,1.8,-1.2,3.2,0x9ad8ff,.2)
  // Three rows of eight listen towards the announcer's table.
  const low={kind:'丸椅子',height:.56}
  for(const z of [-4.5,-1.9,.7])for(let i=0;i<8;i++)sit(p,'radio-stool',(i-3.5)*1.6,z,0,low,'#ececec')
  const tx=-.8,tz=4.15
  k.shade(tx,0,tz,2.2,2.2);place(k,'radio-table',tx,0,tz,0,'#ececec');solid(p,tx,tz,1.2,1.2,.8)
  place(k,'radio-mic',tx-.3,.79,tz-.05,.5);place(k,'radio-mic',tx+.3,.79,tz+.05,-.5)
  for(const s of [-1.45,1.45])sit(p,'radio-stool',tx+s,tz+.15,Math.PI,low,'#ececec')
  k.light(tx,0,tz,4.4,3.6,0xffe9c0,.26)
  ceiling(p,h,paint('#efede2'));panels(p,h,[-3.6,3.6],[-3.6,.4,4.4])
  k.group(0,0,0,Math.PI,()=>{
    k.plane(1.4,1.9,-Z+.03,3.9,1.95,sheet(3.9,1.95,(r,t)=>{
      r(0,0,3.9,1.95,'#6d4a2c');r(.07,.07,3.76,1.81,'#fffdf4');r(.07,.07,3.76,.42,'#c90d12');t('公開放送のおやくそく',1.95,.29,.25,'#fffdf4')
      for(const [i,s] of ['赤いランプがついたら しずかに','拍手は司会の合図で','飛び入りの一曲も歓迎'].entries()){r(.32,.72+i*.38,.2,.2,'#f0a91c');t(String(i+1),.42,.83+i*.38,.17,'#fff');t(s,.68,.83+i*.38,.22,'#26221f',{align:'left',max:3})}
    }))
    const wedge=sheet(2.5,2.5,(r,t,c)=>{for(let i=0;i<10;i++)for(let j=0;j<10;j++){const x=i*.25,y=j*.25;for(const [a,b,col] of [[[0,0],[.25,0],'#8f7f72'],[[.25,0],[.25,.25],'#5b504b'],[[.25,.25],[0,.25],'#463c3a'],[[0,.25],[0,0],'#6b5e57']]){c.fillStyle=col;c.beginPath();c.moveTo(x+a[0],y+a[1]);c.lineTo(x+b[0],y+b[1]);c.lineTo(x+.125,y+.125);c.fill()}}})
    for(const u of [-1.9,5.1])k.plane(u,1.95,-Z+.03,2.5,2.5,wedge)
  })
  backWall(p,left,4,{frame:'#2b2326',leaf:'#d30a0e',panel:'#e63236',pull:'#6b0406'},'ロビー',['#fff8e6','#1d1d22'])
}

/* -------------------------------------------------------------- studio two */
const violetFloor=(w,d)=>new T.MeshLambertMaterial({map:canvas(256,256,(c,s)=>{
  c.fillStyle='#33333c';c.fillRect(0,0,s,s)
  const g=c.createRadialGradient(s*.36,s*.6,4,s*.36,s*.6,s*.4);for(const [a,b] of [[0,'#4a22ff'],[.45,'#4326c4d8'],[1,'#33333c00']])g.addColorStop(a,b)
  c.fillStyle=g;c.fillRect(0,0,s,s);c.fillStyle='#ffffff0a';for(let i=0;i<9;i++)c.fillRect(0,i*s/9,s,1)
})})
function beat(p){
  const {k,g,X,Z,box}=p,h=4.9,H=.45,sd=6.3,sz=-Z+sd/2,front=-Z+sd
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,new T.MeshLambertMaterial({color:'#33333c'}))
  const blue=paint('#063a9c')
  wallRun(k,blue,-X,X,-Z)
  k.group(0,0,0,half,()=>wallRun(k,blue,-Z-beyond,Z,-X))
  box(0,h-.08,-Z+.05,2*X,.16,.1,'#07133a');for(const s of [-1,1]){box(s*(X-.04),h-.08,beyond/2,.08,.16,2*Z+beyond,'#07133a');box(s*(X-.03),.09,Z/2+4,.06,.18,Z+8.6,'#0a0f24')}
  // Stage: two floors of light either side of the decks.
  place(k,'radio-stage',0,0,sz)
  const nx=-.7,nw=1.7
  g.dais={x:0,z:sz-90,w:2*X,d:sd,h:H,steps:{x:nx,w:nw,d:.64,n:2}}
  for(const [a,b] of [[-X,nx-nw/2],[nx+nw/2,X]])solid(p,(a+b)/2,front-.05,b-a,.1,H)
  for(const s of [-1,1])solid(p,nx+s*(nw/2+.03),front-.32,.06,.64,H)
  const shaft=flat(0xffffff,{transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,map:canvas(4,64,(c,w,ht)=>{const f=c.createLinearGradient(0,ht,0,0);f.addColorStop(0,'#fffbd488');f.addColorStop(.5,'#fff7c02e');f.addColorStop(1,'#fff7c000');c.fillStyle=f;c.fillRect(0,0,w,ht)})})
  for(const x of [-4.2,2.8]){
    const z=sz-.65
    for(const s of [-1,1]){k.plane(x,H+.75,z+s*1.9,4.2,1.5,shaft);k.plane(x+s*2.1,H+.75,z,3.8,1.5,shaft,half)}
    k.glow(x,1,z,4.6,0xfff2a0,.3);solid(p,x-.1,sz+sd/2-.95,4.4,.12,.9)
  }
  place(k,'radio-decks',nx,H,sz+.1);k.shade(nx,H+.004,sz+.1,2.6,1.6);solid(p,nx,sz+.1,1.9,.86,1.3)
  place(k,'radio-beat',1.35,3.05,-Z);k.glow(2.6,3.05,-Z+.5,5.2,0x6a4bff,.34)
  place(k,'radio-plain',-4.85,H,-Z,0,'#9a9ba2')
  k.group(0,0,0,0,()=>framed(k,-4.85,3.18,-Z,1.2,.34,'#1d1d22',(r,t)=>{r(0,0,1.2,.34,'#14142c');t('舞台裏',.6,.18,.22,'#fff200')},.02))
  // Bar down the right wall, lit recess behind it.
  const cz=3.1,cx=4.2
  k.group(0,0,0,-half,()=>pierced(k,blue,-Z,Z+beyond,-X,[3.4,1.45,6,1.24]))
  place(k,'cellar-recess',X+.62,1.45,3.4,-half);k.glow(X-.3,2.1,3.4,3.4,0xf2ff9a,.3)
  place(k,'radio-counter',cx,0,cz,-half);k.shade(cx-.1,0,cz,2.2,6.8)
  solid(p,cx,cz+.35,.98,4.95,1.05);solid(p,cx+.42,.8,1.9,1.05,1.1)
  const high={kind:'スツール',height:.56},tint='#5a5cf0'
  for(let i=0;i<4;i++)sit(p,'radio-stool',cx-1.12,1.85+i*1.12,half,high,tint)
  k.light(cx-1,0,cz,3.2,6,0x7a6aff,.4)
  for(const [x,z,turn] of [[-4.5,2.4,1],[-2.45,5.35,0]]){
    k.shade(x,0,z,2,2);place(k,'radio-table',x,0,z,0,'#3c3c42');solid(p,x,z,1.2,1.2,.8);k.light(x,0,z,3.4,3.4,0xffffff,.16)
    for(const s of [-1,1])sit(p,'radio-stool',turn?x:x+s*1.32,turn?z+s*1.32:z,turn?(s<0?0:Math.PI):-s*half,{...high,side:.9},tint)
  }
  ceiling(p,h,paint('#0a1238'))
  // Lighting bar over the stage edge.
  k.beam([-5.6,h-.2,-1.4],[5.6,h-.2,-1.4],.09,'#26262a')
  for(const x of [-4.2,-.7,2.8]){place(k,'squid-lantern',x,h-.2,-1.4,Math.PI);k.beam([x+.6,h-.2,-1.4],[x+.6,h,-1.4],.05,'#26262a')}
  for(const [x,z] of [[-3.2,2.2],[1,3.6],[-3.2,6]]){k.cyl(x,h-.06,z,.18,.12,'#1b1b1e',14);k.cyl(x,h-.13,z,.13,.02,'!#9a8cff',14);k.light(x,0,z,3,3,0x7a5aff,.24)}
  backWall(p,blue,1.3,{frame:'#0a0f24',leaf:'#d30a0e',panel:'#e63236',pull:'#6b0406'},'ロビー',['#fff200','#14142c'])
}

/* --------------------------------------------------------------- backstage */
function backstage(p){
  const {k,X,Z,box}=p,h=4.7
  enclosure(k,X,Z)
  runOn(p,2*X,'#bcbcbc','#a5a5a8',1.5,'#ffffff24')
  const grey=paint('#6b6b6e'),pale=paint('#77777a')
  wallRun(k,pale,-X,X,-Z);skirting(p,'#3a3a3e',['#e0a42c',1.12])
  k.group(0,0,0,half,()=>wallRun(k,grey,-Z-beyond,Z,-X))
  k.group(0,0,0,-half,()=>wallRun(k,pale,-Z,Z+beyond,-X))
  // Three ways out on the right. Tape on the floor points to each.
  const tape=(color,text)=>flat(0xffffff,{transparent:true,depthWrite:false,map:canvas(256,128,c=>{
    c.fillStyle=color;c.fill(new Path2D('M8 44H150V14L246 64L150 114V84H8Z'));c.fillStyle='#fffdf4';c.font='900 40px '+sans;c.textAlign='center';c.textBaseline='middle';c.fillText(text,88,66,140)
  })})
  for(const [z,n,text,color] of [[4.5,0,'楽屋','#2f7d4f'],[0,'2','第２','#c90d12'],[-4.5,'3','第３','#c90d12']]){
    k.group(X,0,z,-half,()=>{
      if(n){place(k,'radio-double',0,0,0);numbered(k,n,0,2.98,0)}
      else{place(k,'radio-plain',0,0,0,0,'!#f4ead6');framed(k,0,2.72,0,.9,.34,'#1d1d22',(r,t)=>{r(0,0,.9,.34,'#2f7d4f');t('楽屋',.45,.18,.23,'#fff8e6')},.02)}
      k.box(0,3.6,.16,.4,.18,.3,'#2b2b30');k.box(0,3.5,.16,.3,.03,.22,'!#ffe9b8')
    })
    k.light(X-1,0,z,2.8,3,0xffe2b0,.36);k.glow(X-.25,3.45,z,1.5,0xffd890,.4)
    k.plane(.75,.016,z,1.7,.85,tape(color,text),0,-half)
  }
  // Four shop dummies lined up in stage order.
  for(const [z,turn] of [[4.95,.2],[3.35,.05],[-4.05,.2],[-5.65,.1]]){
    place(k,'radio-dummy',-X+.85,0,z,half-turn);k.shade(-X+.85,0,z,1.5,1.5);solid(p,-X+.85,z,.68,.68,1.3);k.light(-X+1,0,z,2.2,2.2,0xfff4dc,.16)
  }
  // Cases, cable and ladder along the free stretch of wall.
  for(const [z,y] of [[.95,0],[-.42,0],[.95,.93]])place(k,'radio-case',-X+.44,y,z,half)
  place(k,'radio-cable',-X+.45,.92,-.42);solid(p,-X+.44,.26,.74,2.62,1.3);k.shade(-X+.5,0,.26,1.6,3.4)
  place(k,'radio-ladder',-X,0,-2.15,half);solid(p,-X+.34,-2.15,.66,.66,1.3)
  // Legs of the stage curtain with the call sheet between them.
  for(const s of [-1,1])place(k,'radio-drape',s*2.12,.55,-Z+.16)
  framed(k,0,2.05,-Z,1.7,1.3,'#2b2b30',(r,t)=>{r(0,0,1.7,1.3,'#fffdf4');r(0,0,1.7,.34,'#1d1d22');t('舞 台 裏',.85,.18,.22,'#ffe08a');t('本番中は お静かに',.85,.62,.17,'#c0181c');t('照明よし　音響よし',.85,.96,.15,'#26221f')},.05)
  for(const s of [-1,1]){k.beam([s*1.9,h-.45,-Z],[s*1.9,h-.45,Z],.08,'#3f3f44');k.beam([s*1.4,h-.22,-Z],[s*1.4,h-.22,Z],.05,'#8d3a2c')}
  ceiling(p,h,paint('#4a4a4e'))
  for(const z of [-3.6,2.4]){box(0,h-.3,z,.24,.1,2.2,'#d9d8d2');box(0,h-.36,z,.16,.03,2.1,'!#fff6e0');k.light(0,0,z,4,4.6,0xfff0d8,.18)}
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,grey,-X,X,-Z);k.plane(0,1.95,-Z+.02,2.3,1.5,sheet(2.3,1.5,(r,t)=>{r(0,0,2.3,1.5,'#2b2b30');r(.06,.06,2.18,1.38,'#e0a42c');t('頭上注意',1.15,.5,.42,'#1d1d22');t('通路に物を置かない',1.15,1.08,.21,'#1d1d22')}))
  })
}

const grey=['#c0c0c0','#adadb0',1.5,'#ffffff30']
export const radio={
  21:{shell:lobby,snug:true,floor:['#c0c0c0','#a9a9ac',1.5,'#ffffff2c'],start:{x:0,z:3.7},links:[
    {index:23,x:-3.35,z:-3.9,dir:0,label:'第1スタジオ へ'},{index:24,x:4.9,z:-3.9,dir:0,label:'第2スタジオ へ'},{index:25,x:5.35,z:-2.3,dir:-half,label:'第3スタジオ へ'},{index:22,x:2.35,z:-3.9,dir:0,label:'楽屋 へ'},{index:-1,x:-5.4,z:-2.8,dir:half,label:'外に出る'}]},
  22:{shell:gakuya,snug:true,floor:['#e6dfca','#cfc5aa',1.5,'#ffffff30'],start:{x:5.2,z:2.9},links:[
    {index:26,x:-5.6,z:-2.25,dir:half,label:'舞台裏 へ'},{index:21,x:5.6,z:-2.25,dir:-half,label:'ラヂヲ局 へ'}]},
  23:{shell:studio,snug:true,floor:grey,start:{x:3,z:3.2},links:[{index:21,x:4,z:5.2,dir:Math.PI,label:'ラヂヲ局 へ'}]},
  24:{shell:beat,snug:true,floor:violetFloor,start:{x:.7,z:4.1},links:[
    {index:21,x:1.3,z:6,dir:Math.PI,label:'ラヂヲ局 へ'},{index:26,x:-4.85,z:-6,dir:0,label:'舞台裏 へ'}]},
  26:{shell:backstage,snug:true,floor:['#bcbcbc','#a5a5a8',1.5,'#ffffff24'],start:{x:-.1,z:3.6},links:[
    {index:24,x:1.9,z:0,dir:-half,label:'第2スタジオ へ'},{index:25,x:1.9,z:-4.5,dir:-half,label:'第3スタジオ へ'},{index:22,x:1.9,z:4.5,dir:-half,label:'楽屋 へ'}]},
}
