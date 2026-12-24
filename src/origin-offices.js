// The development bureau, its forgotten predecessor and the hackers' den,
// after the original floor plans. Fittings: tools/blender/{bureau,hacker}.py.
import {T,half,flat,canvas} from './art.js'
import {enclosure} from './furnish.js'
import {outlook} from './shop-fitout.js'
import {brush,sheet,framed,place,paint,beyond,wallRun,ceiling,solid,skirting,garden} from './origin-parts.js'
import {sit} from './origin-halls.js'
import {openings} from './origin-bars.js'
import {rushMats} from './origin-taverns.js'
import {ring} from './origin-inn.js'

const oak='#c98640',oak2='#9c5f28'
// Rows of mats with staggered joints, so four corners never meet.
function lay(mat,X,from,to,n){
  const d=(to-from)/n
  for(let r=0;r<n;r++){
    const z=from+d*(r+.5)
    if(r%2){mat(-X*.75,z,X/2,d);mat(0,z,X,d);mat(X*.75,z,X/2,d)}
    else{mat(-X/2,z,X,d);mat(X/2,z,X,d)}
  }
}
const fusuma=(w,h,ground,ink)=>sheet(w,h,(r,t,c)=>{
  r(0,0,w,h,'#2a2026');r(.05,.05,w-.1,h-.1,ground)
  c.fillStyle=ink;for(const [x,y,a] of [[.3,.3,.5],[.75,.42,.4],[.6,.78,.5],[.25,.86,.35]]){c.beginPath();c.ellipse(w*x,h*y,w*a*.6,.1,0,0,7);c.ellipse(w*x+.12,h*y+.09,w*a*.4,.07,0,0,7);c.fill()}
  c.fillStyle='#8a6a2c';c.beginPath();c.arc(w-.16,h*.54,.06,0,7);c.fill()
},110)

/* ------------------------------------------------------ development bureau */
function bureau(p,updates){
  const {k,g,X,Z,box}=p,h=3.5,split=.3,long=2*Z+beyond
  enclosure(k,X,Z)
  const plaster=paint('#eeebe0'),mat=rushMats(k)
  lay(mat,X,-Z,split,4);lay(mat,X,split,Z,4);lay(mat,X,Z,Z+beyond,5)
  // End wall: shelf alcove, log post, picture alcove, and the host in front of it.
  openings(k,plaster,-X,X,-Z,[[-1.95,0,4.6,2.64],[2.3,0,3,2.66]])
  place(k,'bureau-shelves',-1.95,0,-Z);place(k,'zashiki-alcove',2.3,0,-Z);place(k,'zashiki-post',.58,0,-Z+.08)
  place(k,'zashiki-scroll',2.0,1.62,-Z-1.32)
  k.plane(2.0,1.62,-Z-1.27,.5,1.02,sheet(.5,1.02,(r,t)=>{r(0,0,.5,1.02,'#efe6bd');for(const [i,ch] of [...'鋭意開発'].entries())t(ch,.25,.16+i*.225,.22,'#1d1512',{font:brush});r(.4,.92,.06,.06,'#b3261c')}))
  place(k,'bureau-vase',2.95,.2,-Z-.68);k.shade(2.95,.21,-Z-.68,.7,.6);k.glow(2.2,2.2,-Z-.6,2.6,0xfff0c8,.3);k.glow(-2,2.1,-Z-.5,3,0xffe2a8,.26)
  place(k,'bureau-host',3.45,.03,-5.75,-.5);solid(p,3.45,-5.75,.86,.8,1.35);k.shade(3.45,.02,-5.75,1.3,1.2)
  box(0,h-.06,-Z+.04,2*X,.12,.09,oak2);box(X-.28,1.32,-Z+.03,.12,2.64,.1,oak)
  // Long table with the cake; four cushions along each side.
  k.shade(0,.03,-3.45,5.8,2.6);place(k,'bureau-longtable',0,.03,-3.45);solid(p,0,-3.45,4.9,1.8,.52)
  place(k,'bureau-cake',1.4,.53,-3.45,-.12)
  for(const [z,dir] of [[-5.05,0],[-1.85,Math.PI]])for(const x of [-1.95,-.65,.65,1.95]){
    k.shade(x,.03,z,1.35,1.35);place(k,'bureau-cushion',x,.03,z,dir);g.seat({x,z:z-90,dir,kind:'座布団',height:.21,forward:0})
  }
  // Head beam between the rooms, then the round table with eight more.
  place(k,'bureau-transom',0,0,split)
  k.shade(0,.03,3.6,3.2,3.2);place(k,'bureau-round',0,.03,3.6);g.round(0,3.6-90,1.12,.5)
  ring(p,'bureau-cushion',0,3.6,1.98,8,{height:.21})
  place(k,'bureau-chest',X-.03,.02,1.05,-half);solid(p,X-.38,1.05,.74,1.34,1.2);k.shade(X-.4,.02,1.05,1.4,1.9)
  place(k,'bureau-squid',X-.32,.03,2.02,-half-.3);place(k,'bureau-tray',X-.95,.03,1.9);
  // Garden side: snow-viewing screens pushed apart, veranda and hedge beyond.
  const bays=[-3.45,4.35]
  k.group(0,0,0,-half,()=>{
    openings(k,plaster,-Z,Z+beyond,-X,bays.map(u=>[u,0,3.3,2.52]))
    k.group(0,0,-X-1.7,0,()=>outlook(p,0,false,updates))
    for(const u of bays){place(k,'bureau-veranda',u,0,-X);for(const s of [-1,1])place(k,'bureau-screen',u+s*1.62,.03,-X+.02)}
  })
  garden(p,X+1.2,1,updates)
  for(const z of bays)k.light(X-1.1,.02,z,2.6,3.2,0xfff4d8,.22)
  // Work wall: desk, plan of the month and the door nobody opens.
  k.group(0,0,0,half,()=>{
    wallRun(k,plaster,-Z-beyond,Z,-X)
    framed(k,-2.05,2.05,-X,1.9,1.15,'#8a8d92',(r,t)=>{
      r(0,0,1.9,1.15,'#fbfcfa');t('今月の開発',.95,.16,.17,'#2f62a8')
      for(const [i,[mark,s]] of [['済','校庭にブランコ'],['済','囲炉裏に火'],['中','屋根裏の片づけ'],['未','地下の、その先']].entries()){r(.12,.31+i*.19,.2,.15,mark==='済'?'#3f8a5a':mark==='中'?'#e0a030':'#9aa0a6');t(mark,.22,.39+i*.19,.12,'#fff');t(s,.42,.39+i*.19,.14,'#26262a',{align:'left'})}
    })
    framed(k,3.5,1.75,-X,1.7,1.2,oak2,(r,t)=>{
      r(0,0,1.7,1.2,'#d0a468')
      for(const [i,[x,y,c,s]] of [[.12,.1,'#fff6b8','席が足りない'],[.92,.08,'#c9e6f4','船が揺れすぎ'],[.2,.62,'#f7cdd2','猫が入れない'],[.98,.64,'#d3ecc0','直しました']].entries()){r(x,y,.62,.44,c);t(s,x+.31,y+.24,.095,'#26262a',{max:.56});r(x+.29,y+.02,.05,.05,i%2?'#d9302a':'#2f62a8')}
    })
  })
  place(k,'bureau-desk',-X+.02,.02,2.05,half);solid(p,-X+.44,2.05,.88,2.0,1.1);k.shade(-X+.5,.02,2.05,1.5,2.7);k.glow(-X+.7,1.05,2.4,1.5,0x7af09a,.2)
  place(k,'bureau-door',-X,.0,-1.1,half)
  for(const [i,z] of [4.55,5.9].entries())place(k,'bureau-screen',-X+.02+i*.06,.03,z,half)
  for(const s of [-1,1]){
    box(s*(X-.05),2.64,beyond/2,.12,.14,long,oak);box(s*(X-.03),.04,beyond/2,.08,.08,long,oak2);box(s*(X-.04),h-.06,beyond/2,.09,.12,long,oak2);box(s*(X-.06),h/2,-Z+.06,.16,h,.16,oak2)
  }
  for(const z of [-5.75,-1.05,2.0,6.7])box(X-.05,h/2,z,.15,h,.15,z===-1.05?'#a8502c':oak)
  for(const z of [-3.3,3.4]){place(k,'zashiki-lamp',0,h,z);k.glow(0,h-.75,z,3.2,0xffe2a8,.32);k.light(0,.04,z,6.8,6.4,0xffe0a8,.32)}
  ceiling(p,h,paint('#b98a55'));for(let i=-4;i<=4;i++)k.plane(i*.95,h-.02,beyond/2,.05,long,flat('#8a5c30'),0,half)
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,plaster,-X,X,-Z);const door=fusuma(1.86,2.52,'#e9e4d2','#b9c9c4')
    for(let i=0;i<4;i++)k.plane(-2.88+i*1.92,1.3,-Z+.02,1.86,2.52,door)
    k.plane(0,2.64,-Z+.05,2*X,.14,flat(oak));k.plane(0,.04,-Z+.05,2*X,.08,flat(oak2))
    k.plane(0,3.05,-Z+.03,2.2,.5,sheet(2.2,.5,(r,t)=>{r(0,0,2.2,.5,'#6b3a1c');r(.04,.04,2.12,.42,'#f7edd0');t('開 発 局',1.1,.27,.32,'#1d1512',{font:brush})}))
  })
}

/* -------------------------------------------------------- forgotten bureau */
// Grey plaster with damp, drips and the pale ghosts of whatever used to hang there.
function aged(seed,ghosts=[]){
  return (w,h)=>flat(0xffffff,{map:canvas(512,256,(c,s,t)=>{
    const m=s/w,n=t/h
    c.fillStyle='#bdbcb4';c.fillRect(0,0,s,t)
    for(const [x,y,a,b] of ghosts){c.fillStyle='#d3d2c8';c.fillRect(x*m,t-(y+b)*n,a*m,b*n);c.strokeStyle='#a5a298';c.strokeRect(x*m,t-(y+b)*n,a*m,b*n)}
    for(let i=0;i<9;i++){
      const x=(i*97.3+seed*131)%s,y=t*(.54+.1*Math.sin(i*3+seed)),r=26+i*7%34,g=c.createRadialGradient(x,y,2,x,y,r)
      g.addColorStop(0,'#8f8a7430');g.addColorStop(.8,'#8a836a38');g.addColorStop(1,'#8a836a00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
      c.fillStyle='#8a836a2c';c.fillRect(x-1,y,2,30+i*13%60)
    }
    const f=c.createLinearGradient(0,t*.7,0,t);f.addColorStop(0,'#6d684f00');f.addColorStop(1,'#6d684f66');c.fillStyle=f;c.fillRect(0,0,s,t)
    c.strokeStyle='#85827a';c.lineWidth=1;for(let i=0;i<3;i++){let x=(i*173+seed*61)%s,y=t*.55;c.beginPath();c.moveTo(x,y);for(let j=0;j<6;j++)c.lineTo(x+=9*Math.sin(j*4+i),y+=9);c.stroke()}
  })})
}
function forgotten(p,updates){
  const {k,g,X,Z,box}=p,h=3.3,long=2*Z+beyond,frame='#6a655c'
  enclosure(k,X,Z)
  // Seven mats remain; the eighth was lifted by the door and never put back.
  const mat=rushMats(k,{straw:'#a5a878',lit:'#b8ba8c',dark:'#8c8f60',hem:'#5a6a54'}),d=2*Z/4
  for(let r=0;r<4;r++)for(const s of [-1,1])if(r<3||s>0)mat(s*X/2,-Z+d*(r+.5),X,d)
  k.ground(-X/2,.004,Z-d/2,X,d,flat('#2a1f19'));place(k,'bureau-pit',-X+1.35,0,Z-d/2+.02);k.ground(-.7,.02,Z-d/2,1.4,d-.1,flat('#5a4636'))
  for(let r=0;r<4;r++)for(const s of [-1,1])mat(s*X/2,Z+beyond/4*(r+.5),X,beyond/4)
  wallRun(k,aged(1,[[.7,1.3,1.1,1.0],[3.3,1.15,.8,1.5]])(2*X,7),-X,X,-Z)
  k.group(0,0,0,half,()=>wallRun(k,aged(2)(long,7),-Z-beyond,Z,-X))
  k.group(0,0,0,-half,()=>{
    wallRun(k,aged(3,[[3,1.2,1.4,1.0],[7.4,1.3,.9,1.2]])(long,7),-Z,Z+beyond,-X)
    framed(k,-.3,1.85,-X,1.7,1.15,'#5a554c',(r,t,c)=>{
      r(0,0,1.7,1.15,'#d9c24a');for(let i=-3;i<12;i++){c.fillStyle='#2a2622';c.beginPath();c.moveTo(i*.24,0);c.lineTo(i*.24+.12,0);c.lineTo(i*.24-.08,.2);c.lineTo(i*.24-.2,.2);c.fill();c.beginPath();c.moveTo(i*.24,.95);c.lineTo(i*.24+.12,.95);c.lineTo(i*.24-.08,1.15);c.lineTo(i*.24-.2,1.15);c.fill()}
      t('只今、工事中',.85,.46,.22,'#2a2622');t('あなたは 00774 人目',.85,.76,.115,'#7d2a20')
    })
  })
  for(const s of [-1,1]){box(s*(X-.03),h-.06,beyond/2,.07,.12,long,frame);box(s*(X-.03),.05,beyond/2,.06,.1,long,frame);box(s*(X-.04),h/2,-Z+.04,.1,h,.1,frame)}
  box(0,h-.06,-Z+.03,2*X,.12,.07,frame);box(0,.05,-Z+.03,2*X,.1,.06,frame)
  // Round table, flattened cushions, and the squid that is still waiting.
  k.shade(0,.03,-1.15,3.2,3.2);place(k,'bureau-round',0,.03,-1.15,.6);g.round(0,-1.15-90,1.12,.5)
  ring(p,'bureau-oldcushion',0,-1.15,1.98,8,{height:.14})
  place(k,'bureau-chest',3.25,.02,-Z+.04);solid(p,3.25,-Z+.4,1.34,.74,1.2);k.shade(3.25,.02,-Z+.5,2,1.5)
  place(k,'bureau-squid',2.3,.03,-Z+.34,.25);place(k,'bureau-tray',2.55,.03,-Z+1.12)
  place(k,'bureau-cartons',-2.95,.02,-Z+.06);solid(p,-2.95,-Z+.46,1.9,.8,1.1);k.shade(-2.95,.02,-Z+.5,2.6,1.5)
  framed(k,-.35,2.05,-Z,2.0,.72,'#4a443a',(r,t)=>{r(0,0,2,.72,'#d8d0b0');t('開発日誌',1,.24,.24,'#3a352c',{font:brush});t('平成十五年',1,.52,.18,'#5a5348',{font:brush})},.05)
  // Daylight leaks through the boards; one bulb still works.
  const leak=flat('#fff1c4'),day=new T.Color('#fff1c4'),night=new T.Color('#2c3b63')
  updates.push((time,n,lamps)=>leak.color.copy(day).lerp(night,Math.max(n,lamps*.8)))
  k.plane(-X+.015,1.85,-.9,2.2,1.4,leak,half);place(k,'bureau-boards',-X+.01,1.85,-.9,half)
  place(k,'bureau-bulb',0,h,-1.15);k.glow(0,h-.88,-1.15,1.9,0xffdf9a,.5);k.light(0,.04,-1.15,6,6,0xffd9a0,.34)
  place(k,'bureau-web',-X+.03,h-.12,-Z+.06);place(k,'bureau-web',X-.05,h-.12,-Z+.03,-half)
  place(k,'bureau-door',-X,.0,Z-d/2,half)
  ceiling(p,h,aged(5)(2*X,long));for(const x of [-2.1,0,2.1])k.plane(x,h-.02,beyond/2,.07,long,flat('#7d786c'),0,half)
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,aged(4,[[2.2,1.2,1.6,1.1]])(2*X,7),-X,X,-Z);const door=fusuma(1.86,2.4,'#c9c5b2','#a9a68f')
    for(const x of [-2.9,-.98])k.plane(x,1.24,-Z+.02,1.86,2.4,door)
    k.plane(2.2,1.7,-Z+.03,.86,1.1,sheet(.86,1.1,(r,t)=>{r(0,0,.86,1.1,'#d8d0b0');t('2003',.43,.16,.18,'#7d2a20');t('12',.43,.42,.3,'#3a352c');for(let i=0;i<31;i++)r(.09+i%7*.1,.62+(i/7|0)*.09,.06,.05,i>23?'#d8d0b0':'#8a8474')}))
    k.plane(0,h-.06,-Z+.03,2*X,.12,flat(frame));k.plane(0,.05,-Z+.03,2*X,.1,flat(frame))
  })
}

/* ------------------------------------------------------------ hackers' den */
const carpet=(w,d)=>{
  const map=canvas(256,256,(c,s)=>{
    c.fillStyle='#83898d';c.fillRect(0,0,s,s);for(let i=0;i<1500;i++){c.fillStyle=i%2?'#ffffff0e':'#1f262c12';c.fillRect(i*53.7%s,i*i*.71%s,2,2)}
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle='#5f666b';c.fillRect(x*64+(y%2?40:8),y*64+20,4,3)}
  })
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/2.6,d/2.6);return new T.MeshLambertMaterial({map})
}
function den(p){
  const {k,g,X,Z,box}=p,h=3.4,long=2*Z+beyond,post='#b5602c'
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,carpet(2*X,beyond))
  const wall=paint('#aaa07a')
  wallRun(k,wall,-X,X,-Z);skirting(p,'#7d7452')
  for(const s of [-1,1])box(s*(X-.05),h/2,-Z+.05,.18,h,.18,post)
  for(const [x,z] of [[X,1.62],[X,6.2],[-X,6.4],[-X,-1.9]])box(x-Math.sign(x)*.04,h/2,z,.14,h,.2,post)
  // Radio bench, bookcase and bin on the end wall.
  const stool={kind:'丸椅子',height:.58}
  place(k,'hacker-radio',-2.95,0,-Z);solid(p,-2.95,-Z+.5,2.5,1,1.2);k.shade(-2.95,0,-Z+.6,3.1,1.7);sit(p,'hacker-stool',-2.95,-5.15,Math.PI,stool);k.glow(-2.8,1.1,-Z+.8,1.4,0x49e08a,.24)
  place(k,'hacker-bookcase',.75,0,-Z);solid(p,.75,-Z+.32,2,.64,1.35);k.shade(.75,0,-Z+.4,2.7,1.4)
  place(k,'hacker-bin',2.45,0,-Z+.4);g.round(2.45,-Z+.4-90,.28,.6);k.shade(2.45,0,-Z+.4,.9,.9)
  framed(k,.75,2.45,-Z,2.1,.9,'#3a3a40',(r,t)=>{
    r(0,0,2.1,.9,'#101a16');t('GIKONET  BBS',1.05,.18,.16,'#7af09a',{font:'Consolas,monospace'})
    for(const [i,s] of ['> 新着  774件','> ログイン中  全員','> ヤルキ  0%'].entries())t(s,.16,.4+i*.17,.125,'#49c87a',{font:'Consolas,Meiryo,monospace',align:'left'})
  })
  // Right wall: rack, long bench, television and the old tube set.
  place(k,'hacker-rack',X-.02,0,-5.45,-half);solid(p,X-.5,-5.45,1,1.5,1.3);sit(p,'hacker-stool',2.45,-5.3,half,stool)
  place(k,'hacker-bench',X-.02,0,-1.15,-half);solid(p,X-.5,-1.35,1,5.5,1.2);k.shade(X-.5,0,-1.2,1.7,6.2);sit(p,'hacker-stool',2.45,-2.75,half,stool)
  place(k,'hacker-tv',X-.02,0,2.85,-half);solid(p,X-.4,2.85,.82,2,1.3);place(k,'hacker-tube',X-.02,0,4.85,-half);solid(p,X-.42,4.85,.84,1.2,1.3);k.shade(X-.5,0,3.6,1.6,4.4)
  for(const [z,c,o] of [[-5.45,0x9fc4e0,.26],[-2.8,0x7ac85a,.3],[-1.55,0xff8ac0,.26]])k.glow(X-.75,1.45,z,2.1,c,o)
  k.group(0,0,0,-half,()=>{
    wallRun(k,wall,-Z,Z+beyond,-X)
    framed(k,-.1,2.62,-X,1.15,.85,'#3a4a50',(r,t,c)=>{r(0,0,1.15,.85,'#7f9aa0');for(let i=1;i<4;i++){r(i*.29,0,.02,.85,'#3a4a50');r(0,i*.21,1.15,.02,'#3a4a50')}r(.1,.4,.34,.36,'#f3ead0');r(.72,.1,.3,.2,'#e0c04a');t('回路図',.27,.58,.09,'#26262a')},.05)
    framed(k,3.2,2.72,-X,1.5,.6,'#26262a',(r,t)=>{r(0,0,1.5,.6,'#1b2430');t('夜ふかし 可',.75,.31,.24,'#ffd24a')},.05)
  })
  // Low table: ten cushions in three washed-out colours.
  const tx=-.75,tz=.35,tints=['#c3dcdb','#e6bfdb','#e8d3b8']
  k.shade(tx,0,tz,2.4,6.4);place(k,'hacker-table',tx,0,tz);solid(p,tx,tz,1.3,5.4,.55)
  const pad=(x,z,dir,i)=>{k.shade(x,0,z,1.35,1.35);place(k,'hacker-cushion',x,.02,z,dir,tints[i%3]);g.seat({x,z:z-90,dir,kind:'座布団',height:.2,forward:0})}
  pad(tx,tz-3.4,0,0);pad(tx,tz+3.4,Math.PI,0)
  for(const [j,z] of [-1.95,-.65,.65,1.95].entries()){pad(tx-1.32,tz+z,half,j+2);pad(tx+1.32,tz+z,-half,j+1)}
  // Left wall: tool board, wiring plan and the front door.
  k.group(0,0,0,half,()=>{
    wallRun(k,wall,-Z-beyond,Z,-X)
    framed(k,3.95,1.9,-X,2.2,1.3,'#8a8d92',(r,t,c)=>{
      r(0,0,2.2,1.3,'#fbfcfa');t('アジト配線図',1.1,.15,.15,'#2f62a8');c.strokeStyle='#26262a';c.lineWidth=.018
      const n=[[.35,.5,'無線'],[1.1,.42,'電話'],[1.85,.52,'灯台'],[.55,1.02,'冷蔵庫'],[1.55,1.02,'ここ']]
      for(const [a,b] of [[0,1],[1,2],[1,4],[3,4],[0,3],[2,4]]){c.beginPath();c.moveTo(n[a][0],n[a][1]);c.lineTo(n[b][0],n[b][1]);c.stroke()}
      for(const [i,[x,y,s]] of n.entries()){r(x-.24,y-.1,.48,.2,i===4?'#ffe07a':'#dcebf4');t(s,x,y+.01,.12,'#26262a')}
    })
  })
  place(k,'hacker-tools',-X+.01,1.85,.55,half);place(k,'hacker-door',-X,0,5.35,half)
  // Fluorescent battens on a pale ceiling.
  ceiling(p,h,paint('#d9d5c4'))
  for(const x of [-1.9,1.5])for(const z of [-4,.4,4.8]){box(x,h-.05,z,.34,.08,2,'#b9b7ac');box(x,h-.1,z,.24,.03,1.9,'!#fbfdf4');k.light(x,0,z,3.8,4.6,0xf0f6e8,.13)}
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,wall,-X,X,-Z)
    k.plane(-1.7,1.85,-Z+.03,2.6,1.5,sheet(2.6,1.5,r=>{r(0,0,2.6,1.5,'#6d6a60');for(let i=0;i<16;i++)r(.06,.06+i*.087,2.48,.062,i%2?'#d3d0c2':'#c6c3b4');r(2.3,.06,.02,1.3,'#8a877a')},110))
    k.plane(1.9,1.8,-Z+.03,1.5,2.0,sheet(1.5,2,(r,t)=>{r(0,0,1.5,2,'#26262a');r(.05,.05,1.4,1.9,'#e9e2cc');t('アジト心得',.75,.26,.21,'#8f2a22');for(const [i,s] of ['一、寝落ち厳禁','一、保存は','　　こまめに','一、猫は','　　踏ませない'].entries())t(s,.18,.62+i*.26,.15,'#26262a',{align:'left'})}))
    for(const s of [-1,1])k.plane(s*(X-.12),h/2,-Z+.03,.2,h,flat(post));k.plane(0,.07,-Z+.03,2*X,.14,flat('#7d7452'))
  })
}

export const offices={
  2:{shell:bureau,snug:true,floor:['#7f9a5c','#7f9a5c',4],start:{x:.9,z:6.05},zoom:[6.6,6.6],links:[
    {index:27,x:-3.45,z:-1.1,dir:half},{index:-1,x:-3.45,z:5.2,dir:half,label:'外に出る'}]},
  15:{shell:den,snug:true,floor:carpet,start:{x:.9,z:5.7},zoom:[6.6,6.6],links:[{index:-1,x:-3.55,z:5.35,dir:half,label:'外に出る'}]},
  27:{shell:forgotten,snug:true,floor:['#7d7f5c','#7d7f5c',4],start:{x:1.1,z:4.1},zoom:[6.4,6.4],links:[{index:2,x:-3.35,z:3.9,dir:half}]},
}
