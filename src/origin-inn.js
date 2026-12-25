// The hearth room, the banquet hall and the attic, after the original floor plans.
// Fittings come from tools/blender/{irori,enkai,loft}.py.
import {T,Kit,half,flat,canvas} from './art.js'
import {enclosure} from './furnish.js'
import {outlook} from './shop-fitout.js'
import {brush,sheet,framed,place,paint,beyond,wallRun,ceiling,solid,garden} from './origin-parts.js'
import {openings} from './origin-bars.js'
import {balcony} from './balcony.js'

// Planks run along Z unless turned. One tile holds four boards with staggered ends.
export function planks(tones,line,w,d,{board=.36,length=3.2,across=false,lit=true}={}){
  const map=canvas(256,512,(c,s,t)=>{
    for(let i=0;i<4;i++){
      c.fillStyle=tones[i%tones.length];c.fillRect(i*s/4,0,s/4,t)
      for(let j=0;j<26;j++){c.fillStyle=j%2?'#0000000e':'#ffffff0c';c.fillRect(i*s/4+(j*23.7)%(s/4-3),(j*j*37.1)%t,1+j%2,40+j*7%90)}
      c.fillStyle=line;c.fillRect(i*s/4,0,2,t);c.fillRect(i*s/4,(i*.37%1)*t,s/4,2)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  if(across){map.rotation=half;map.repeat.set(w/length,d/(board*4));map.center.set(0,0);map.repeat.set(d/(board*4),w/length)}
  else map.repeat.set(w/(board*4),d/length)
  return lit?new T.MeshLambertMaterial({map}):flat(0xffffff,{map})
}
// Straw mats in one sheet: long hems along Z, a seam at each end.
function matting(w,d,straw,hem,mw=1.95,md=3.9){
  const map=canvas(128,256,(c,s,t)=>{
    c.fillStyle=straw;c.fillRect(0,0,s,t)
    for(let y=0;y<t;y+=2){c.fillStyle=y%4?'#ffffff12':'#00000010';c.fillRect(0,y,s,1)}
    c.fillStyle=hem;c.fillRect(0,0,7,t);c.fillRect(s-7,0,7,t);c.fillStyle='#00000033';c.fillRect(0,0,s,1);c.fillRect(0,0,1,t)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/mw,d/md)
  return new T.MeshLambertMaterial({map})
}
export function ring(p,name,x,z,radius,n,{height=.19,kind='座布団',shade=1.3,out=0}={}){
  const {k,g}=p
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*Math.PI/n,u=x+radius*Math.sin(a),v=z+radius*Math.cos(a)
    k.shade(u,0,v,shade,shade);place(k,name,u,.03,v,a+Math.PI)
    g.seat({x:u,z:v-90,dir:a+Math.PI,kind,height,forward:-out})
  }
}

/* ------------------------------------------------------------------ hearth */
// Clay wall catching the fire: warm in the middle, sooty at the top and the corners.
function clay(at=.5,warm='#8a5c3a'){
  return (w,h)=>flat(0xffffff,{map:canvas(512,256,(c,s,t)=>{
    c.fillStyle='#4a3021';c.fillRect(0,0,s,t)
    c.save();c.translate(s*at,t*.86);c.scale(Math.min(1,5.2/w)*2.1,1)
    const g=c.createRadialGradient(0,0,8,0,0,t*.95);g.addColorStop(0,warm);g.addColorStop(.5,'#6b4529');g.addColorStop(1,'#4a302100')
    c.fillStyle=g;c.fillRect(-s,-t,2*s,2*t);c.restore()
    const u=c.createLinearGradient(0,t*.42,0,t*.75);u.addColorStop(0,'#1b110dcc');u.addColorStop(1,'#1b110d00');c.fillStyle=u;c.fillRect(0,0,s,t)
    for(let i=0;i<2600;i++){c.fillStyle=i%3?'#00000014':'#ffd9a014';c.fillRect((i*37.13)%s,(i*61.7+i*i*.013)%t,1.6,1.2)}
    for(let i=0;i<60;i++){c.fillStyle='#d9b06e22';c.fillRect((i*83.7)%s,(i*i*29.3)%t,5+i%6,1)}
  })})
}
const hearthFloor=(w,d)=>planks(['#5a3820','#523219','#623e24','#4d2f18'],'#2a180c',w,d)
function irori(p,updates){
  const {k,g,X,Z,box}=p,h=3.9,post='#2c1b12',long=2*Z+beyond
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,hearthFloor(2*X,beyond))
  wallRun(k,clay(.5)(2*X,7),-X,X,-Z)
  k.group(0,0,0,half,()=>wallRun(k,clay(.78)(long,7),-Z-beyond,Z,-X))
  // Night lattice in the right wall. The paper follows the sky outside.
  const paper=flat('#33406a'),day=new T.Color('#9db2c6'),night=new T.Color('#33406a')
  updates.push((time,n,lamps)=>paper.color.copy(day).lerp(night,Math.max(n,lamps*.85)))
  k.group(0,0,0,-half,()=>{
    wallRun(k,clay(.2)(long,7),-Z,Z+beyond,-X)
    k.plane(-2.2,1.5,-X+.012,3.3,2.8,paper)
  })
  for(const [i,z] of [-3.02,-1.4].entries())place(k,'irori-lattice',X-.02-i*.09,0,z,-half)
  box(X-.08,2.78,-2.2,.2,.16,3.6,post);for(const z of [-3.95,-.48])box(X-.08,h/2,z,.2,h,.2,post)
  k.light(X-1.1,0,-2.2,2,3.4,0x7f9fd8,.2)
  // Frame of the house: posts, head rail and sill.
  for(const s of [-1,1]){box(s*(X-.06),h/2,-Z+.06,.24,h,.24,post);box(s*(X-.04),2.95,beyond/2,.12,.18,long,post);box(s*(X-.03),.09,beyond/2,.08,.18,long,post)}
  for(const x of [-2.15,2.05])box(x,h/2,-Z+.04,.2,h,.16,post)
  box(0,2.95,-Z+.05,2*X,.18,.12,post);box(0,.09,-Z+.03,2*X,.18,.08,post)
  // Hearth, twelve cushions and the kettle on its hanger.
  k.light(0,.01,0,10.5,8.8,0xff9438,.5);k.light(0,.02,0,6.4,6.4,0xffb35c,.42)
  place(k,'irori-hearth',0,0,0);solid(p,0,0,3,3,.3)
  place(k,'irori-kettle',.02,0,-.2);place(k,'irori-pot',.62,.12,-.52,.5)
  const fire=new T.Group(),f=new Kit(fire)
  fire.position.set(0,.2,-90);k.root.add(fire);place(f,'irori-flame',0,0,0);f.finish()
  updates.push(t=>{
    fire.scale.set(1+.07*Math.sin(t*9.1),1+.13*Math.sin(t*7.3)+.07*Math.sin(t*17.9),1+.07*Math.cos(t*8.3))
    fire.rotation.y=.25*Math.sin(t*1.7)
  })
  k.glow(0,.62,0,3.6,0xff8a2a,.5);k.glow(0,1.1,0,6.8,0xff7420,.2)
  for(let n=0;n<4;n++)for(const a of [-1.2,0,1.2]){
    const s=Math.sin(n*half),c=Math.cos(n*half),x=2.24*s+a*c,z=2.24*c-a*s
    k.shade(x,.0,z,1.35,1.35);place(k,'irori-cushion',x,.03,z,n*half)
    g.seat({x,z:z-90,dir:n*half+Math.PI,kind:'座布団',height:.19,forward:0})
  }
  // Left: open stair to the thatched roof, chest, lantern and a tray of sake.
  place(k,'irori-stair',-X+.72,0,.55);solid(p,-X+.72,-1.75,1.34,4.6,1.35)
  place(k,'irori-chest',-3.75,0,-Z+.05);solid(p,-3.75,-Z+.45,2,.82,1.2);k.shade(-3.75,0,-Z+.6,2.7,1.7)
  place(k,'irori-tray',-3.7,.03,-3.02,.4);k.shade(-3.7,0,-3.02,1.2,1.2)
  place(k,'irori-andon',-1.45,0,-Z+.62);solid(p,-1.45,-Z+.62,.7,.7,1.1);k.glow(-1.45,.62,-Z+.62,2.4,0xffc070,.42);k.light(-1.45,0,-Z+.9,2.8,2.4,0xffc070,.34)
  // Right: rain gear, water jar, firewood and persimmons under the eaves.
  place(k,'irori-raincoat',.35,0,-Z+.02)
  place(k,'irori-jar',3.05,0,-Z+.62);solid(p,3.05,-Z+.62,.86,.86,1);k.shade(3.05,0,-Z+.62,1.4,1.4)
  place(k,'irori-firewood',X-.04,0,2.45,-half);solid(p,X-.36,2.45,.72,2.1,1.2);k.shade(X-.4,0,2.45,1.5,2.8)
  place(k,'irori-persimmon',X-.62,2.86,1.05,-half)
  // Smoke-dark roof with crooked logs; the stair opening glows from above.
  const reeds=canvas(128,128,(c,s)=>{
    c.fillStyle='#24160f';c.fillRect(0,0,s,s)
    for(let i=0;i<s;i+=7){c.fillStyle=i%2?'#3a2517':'#2f1d12';c.fillRect(i,0,5,s);c.fillStyle='#523622';c.fillRect(i+1,0,1,s)}
    for(let y=20;y<s;y+=54){c.fillStyle='#120a07';c.fillRect(0,y,s,4)}
  })
  reeds.wrapS=reeds.wrapT=T.RepeatWrapping;reeds.repeat.set(7,9);ceiling(p,h,flat(0xffffff,{map:reeds}))
  k.plane(-X+.72,h-.02,-3.2,1.34,1.9,flat('#6b4a24'),0,half);k.glow(-X+.72,h-.1,-3.2,1.6,0xffc070,.3)
  for(const z of [-2.7,1.7])place(k,'irori-log',0,h-.32,z)
  k.beam([0,h-.24,-2.7],[0,h-.24,1.7],.2,'#38231a')
  // Behind the guests: storm shutters, one of them carrying the month's chores.
  k.group(0,0,0,Math.PI,()=>{
    const e=-Z,face=(u,v,d,w,ht,c)=>k.plane(u,v,e+d,w,ht,typeof c==='string'?flat(c):c)
    wallRun(k,clay(.5)(2*X,7),-X,X,e)
    const shutter=sheet(1.7,2.5,r=>{
      r(0,0,1.7,2.5,'#2a1a11');for(let i=0;i<7;i++)r(.08+i*.222,.08,.21,2.34,i%2?'#54361f':'#4a2f1b')
      for(const y of [.2,1.2,2.2])r(.04,y,1.62,.09,'#2f1d12');r(1.36,1.24,.07,.26,'#120a07')
    },110)
    for(const x of [-2.7,-.9,.9,2.7])face(x,1.3,.02,1.7,2.5,shutter)
    face(4.75,1.75,.03,.98,1.32,sheet(.98,1.32,(r,t)=>{
      r(0,0,.98,1.32,'#1d120c');r(.04,.04,.9,1.24,'#d9c79a');t('師走',.49,.24,.28,'#7d1f16',{font:brush})
      for(const [i,s] of ['薪わり','すすはらい','もちつき'].entries())t(s,.49,.56+i*.27,.17,'#2a1a12',{font:brush})
    }))
    face(0,2.72,.05,2*X,.16,post);face(0,.08,.05,2*X,.16,post)
  })
}

/* ------------------------------------------------------------ banquet hall */
const hallFloor=(w,d)=>planks(['#d99a48','#cf8f3f','#dfa352','#d49444'],'#a8692a',w,d,{board:.26,length:3.8})
function cheerful(c,x,y,s){
  // The round-faced cat, laughing.
  c.lineWidth=s*.07;c.strokeStyle='#1d1512';c.fillStyle='#fffdf6';c.lineJoin='round'
  c.beginPath();c.moveTo(x-s*.5,y);c.lineTo(x-s*.42,y-s*.62);c.lineTo(x-s*.12,y-s*.36);c.lineTo(x+s*.12,y-s*.36);c.lineTo(x+s*.42,y-s*.62);c.lineTo(x+s*.5,y);c.quadraticCurveTo(x+s*.46,y+s*.44,x,y+s*.44);c.quadraticCurveTo(x-s*.46,y+s*.44,x-s*.5,y);c.fill();c.stroke()
  for(const d of [-1,1]){c.beginPath();c.moveTo(x+d*s*.32,y+s*.02);c.lineTo(x+d*s*.2,y-s*.1);c.lineTo(x+d*s*.1,y+s*.02);c.stroke()}
  c.fillStyle='#d9202a';c.beginPath();c.moveTo(x-s*.13,y+s*.12);c.lineTo(x+s*.13,y+s*.12);c.lineTo(x,y+s*.34);c.closePath();c.fill();c.stroke()
}
// Behind the right wall. The back, the ceiling and the ends face inwards only, so
// a camera outside looks over the guests' shoulders into the hall. Floor, ceiling
// and walls run on past them, as the hall itself does behind its entrance.
function upstairs({k,g,X,Z},up,plaster){
  const o=g.balcony=balcony,foot=o.foot+90,head=o.head+90,end=o.end+90,H=o.h,deep=o.back-X,mid=X+deep/2
  place(k,'enkai-stair',(o.left+o.inner)/2,0,foot)
  g.block(o.inner,(foot+head)/2-90,.08,foot-head,H,0);g.block((X+o.inner)/2,foot+.03-90,o.inner-X,.06,H,0)
  // The newel and rail on the open side of the first treads.
  g.block(o.left-.02,(foot-4.86)/2-90,.1,foot+4.96,1.1,0)
  // Seen from below the hall wall is closed; upstairs the camera may cross it.
  const wall=g.sides[1]
  g.camera=g.camera.filter(b=>b!==wall);g.sight=g.sight.filter(b=>b!==wall)
  g.screen=g.overhead(X,(foot+Z)/2-90,.08,Z-foot,6,0);g.screen.low=H-.1
  // The end wall continues, also for the camera.
  g.overhead(X+3.8,-Z-90,7.6,.08,6,0)
  k.plane((X+o.inner)/2,H/2,foot-.004,o.inner-X,H,plaster,Math.PI)
  // Back wall: papered doors with bands of mist and a few birds.
  const long=end+Z,doors=sheet(3.6,2.02,(r,t,c)=>{
    r(0,0,3.6,2.02,'#ead9ae');for(let i=0;i<60;i++)r(i*1.31%3.6,i*i*.27%2.02,.34,.012,i%2?'#f3e6c2':'#dcc792')
    for(const [x,y,a,col] of [[.7,.62,.62,'#cfe0d4'],[1.5,.48,.5,'#bcd4cc'],[2.7,1.5,.7,'#cfe0d4'],[3.2,1.36,.4,'#bcd4cc'],[.3,1.62,.4,'#dfe9dc']]){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,.1,0,0,7);c.ellipse(x+a*.4,y-.09,a*.55,.09,0,0,7);c.fill()}
    c.strokeStyle='#3c5a78';c.lineWidth=.022;for(const [x,y] of [[1.9,.6],[2.14,.48],[2.4,.62],[1.1,1.18],[1.3,1.08]]){c.beginPath();c.moveTo(x-.1,y-.05);c.quadraticCurveTo(x-.04,y-.07,x,y);c.quadraticCurveTo(x+.04,y-.07,x+.1,y-.05);c.stroke()}
    for(let i=0;i<=4;i++)r(i*.9-.025,0,.05,2.02,'#3a2318');r(0,0,3.6,.05,'#3a2318');r(0,1.95,3.6,.07,'#3a2318')
    for(let i=0;i<4;i++){c.fillStyle='#3a2318';c.beginPath();c.arc(i*.9+(i%2?.14:.76),1.06,.045,0,7);c.fill()}
  },120)
  k.group(0,0,0,-half,()=>{
    wallRun(k,plaster,-Z,end,-o.back,H-.1,up)
    for(const u of [-2.3,1.4,5.1])k.plane(u,H+1.01,-o.back+.012,3.6,2.02,doors)
    // A round paper window over the passage: the moon behind bamboo.
    k.plane(-6.65,H+1.02,-o.back+.012,1.5,1.5,flat(0xffffff,{transparent:true,map:canvas(256,256,(c,q)=>{
      c.scale(q/1.5,q/1.5);c.fillStyle='#5a3218';c.beginPath();c.arc(.75,.75,.74,0,7);c.fill();c.fillStyle='#fff1cf';c.beginPath();c.arc(.75,.75,.66,0,7);c.fill()
      c.save();c.beginPath();c.arc(.75,.75,.66,0,7);c.clip();c.fillStyle='#e8c98c';c.beginPath();c.arc(1.02,.5,.2,0,7);c.fill()
      c.strokeStyle='#7d8f74';c.lineWidth=.035;for(const [x,d] of [[.3,.2],[.48,.1],[.62,.26]]){c.beginPath();c.moveTo(x,1.5);c.quadraticCurveTo(x-.02,.8,x+d,.28);c.stroke()}
      c.fillStyle='#7f9775';for(const [x,y] of [[.34,.92],[.45,.55],[.55,.86],[.72,.5],[.84,.36]])for(const a of [.35,1.05,1.85,2.6]){c.beginPath();c.ellipse(x+.1*Math.cos(a),y+.1*Math.sin(a),.1,.02,a,0,7);c.fill()}
      c.fillStyle='#8a5a2c';for(const x of [.42,.75,1.08])c.fillRect(x-.012,0,.024,1.5);for(const y of [.5,1])c.fillRect(0,y-.012,1.5,.024);c.restore()
    })}))
    for(const [y,t] of [[H+.03,.08],[H+2.03,.06]])k.plane((end-Z)/2,y,-o.back+.02,long,t,flat('#7d4a20'))
  })
  const far=X+7.6,z0=-Z,z1=end+6,wide=far-X,cx=(far+X)/2
  k.plane(cx,up,(z0+z1)/2,wide,z1-z0,flat('#c9a878'),0,half)
  for(let z=-8.4;z<z1;z+=1.05)k.plane(cx,up-.012,z,wide,.07,flat('#8a5426'),0,half)
  const boards=planks(['#b87f42','#c08a4a','#b27a3e','#bc8547'],'#6b4422',far-o.back,z1-z0,{board:.25})
  k.ground((far+o.back)/2,H-.004,(z0+z1)/2,far-o.back,z1-z0,boards)
  k.ground(mid,H-.004,(end+z1)/2,deep,z1-end,boards)
  k.group(0,0,0,-half,()=>wallRun(k,plaster,end,z1,-o.back,H-.1,up))
  k.plane(cx,(H+up)/2-.05,end,wide,up-H+.1,plaster,Math.PI)
  k.plane((far+o.back)/2,(H+up)/2-.05,-Z,far-o.back,up-H+.1,plaster)
  k.plane(mid,H+1.05,end-.012,.52,1.35,sheet(.52,1.35,(r,t,c)=>{r(0,0,.52,1.35,'#8fa7a0');r(.06,.12,.4,1.1,'#fff6da');for(const [i,ch] of [...'満員御礼'].entries())t(ch,.26,.27+i*.265,.25,'#1d1512',{font:brush})}),Math.PI)
  k.plane(mid,up/2,-Z,deep,up,plaster)
  k.plane(mid+.1,H+1,-Z+.012,.7,1,sheet(.7,1,(r,t,c)=>{r(0,0,.7,1,'#6b3a1c');c.translate(.04,.04);r(0,0,.62,.92,'#f6e7c0');cheerful(c,.31,.34,.42);t('お席は',.31,.64,.13,'#1d1512',{font:brush});t('こちら →',.31,.8,.13,'#c4202c',{font:brush})}))
  for(const z of [-Z+.3,-.45,3.25,end-.36]){
    place(k,'enkai-andon',o.back-.24,H,z);g.block(o.back-.2,z-90,.34,.34,.6,H)
    k.glow(o.back-.3,H+.36,z,1.5,0xffc878,.42);k.light(o.back-.6,H+.03,z,1.8,1.8,0xffc878,.34)
  }
  for(const z of [-.45,3.25])place(k,'enkai-flasks',X+.62,H+.004,z,.6+z)
  // The sign hangs before the stair, above everybody's ears.
  const sx=(o.left+X)/2
  framed(k,sx,2.92,foot+.12,1.16,.36,'#6b3a1c',(r,t)=>{r(0,0,1.16,.36,'#f7e6b0');t('二階席 ↑',.58,.18,.23,'#1d1512')},.04)
  for(const s of [-1,1])k.beam([sx+s*.5,3.1,foot+.14],[sx+s*.5,5.24,foot+.14],.024,'#6b3a1c')
}
function enkai(p,updates){
  const {k,g,X,Z,box}=p,h=5.3,oak='#c98640',oak2='#9c5f28',long=2*Z+beyond
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,hallFloor(2*X,beyond))
  const plaster=paint('#f1eee4')
  // Bunting across the whole end wall, then the stage and its lantern beam.
  wallRun(k,flat('#a8642c'),-X,X,-Z,0,.5);wallRun(k,plaster,-X,X,-Z,.5)
  for(let i=0;i<12;i++)place(k,'enkai-bunting',-X+.875+i*1.75,.32,-Z)
  const cx=.7,front=-4.8,W=16.8,H=.5
  place(k,'enkai-stage',cx,0,front-2.1)
  g.dais={x:cx,z:front-2.1-90,w:W,d:4.2,h:H,steps:{x:-6.95,w:1.5,d:.64,n:2}}
  solid(p,cx+.75,front-.05,W-1.5,.1,H);solid(p,-6.17,front-.32,.06,.64,H)
  solid(p,cx-W/2-.03,front-2.1,.06,4.2,H);solid(p,cx+W/2+.03,front-2.1,.06,4.2,H)
  framed(k,cx,3.12,-Z+.16,5.4,1.15,'#e0a83a',(r,t,c)=>{
    r(0,0,5.4,1.15,'#f7e6b0');r(.06,.06,5.28,1.03,'#fff4cf');t('大漁祝賀会',2.7,.575,.64,'#1d1512',{font:brush})
    cheerful(c,.55,.62,.62);cheerful(c,4.85,.62,.62)
  },.12)
  for(const x of [cx-W/2-.1,cx+W/2+.1]){box(x,2.3,front-.02,.2,4.6,.2,oak);solid(p,x,front-.02,.2,.2,1.3)}
  box(cx,4.52,front-.02,W+.6,.18,.18,oak);place(k,'enkai-lanterns',cx,4.44,front-.02)
  for(let i=0;i<6;i++)k.glow(cx-7+i*2.8,3.92,front+.3,1.7,0xff9a4a,.3)
  for(const x of [-5.1,6.5]){
    place(k,'enkai-drape',x,H,front-1.0);place(k,'squid-speaker',x+(x<0?.35:-.35),H,front-.55);solid(p,x+(x<0?.35:-.35),front-.55,1.16,1.02,1.3)
  }
  for(const x of [-3,cx,4.4])k.light(x,H+.01,-6.9,4.6,3.6,0xffdfa0,.24)
  place(k,'enkai-karaoke',-8.9,0,-5.2,.35);solid(p,-8.9,-5.2,.95,.75,.9);k.shade(-8.9,0,-5.2,1.6,1.3)
  // Matting with forty tray tables. Guests sit on both sides and enter from the aisles.
  k.ground(.5,.012,1.4,15.6,11.8,matting(15.6,11.8,'#c6c37c','#476b62'))
  for(const s of [-1,1]){box(.5+s*7.82,.02,1.4,.05,.04,11.8,oak2);box(.5,.02,1.4+s*5.92,15.7,.04,.05,oak2)}
  const rows=[-3.6,-2.62,-1.64,-.66,1.1,2.08,3.06,4.04,5.62,6.6]
  for(const [c,x] of [-5.6,-1.4,2.8,7].entries()){
    for(const [z,d] of [[-2.13,3.72],[2.57,3.72],[6.11,1.76]]){solid(p,x,z,.78,d,.42);k.shade(x,.01,z,1.5,d+.9)}
    for(const [r,z] of rows.entries()){
      place(k,'enkai-tray',x,.02,z,(c+r)%2?half:-half)
      for(const s of [-1,1]){
        place(k,'enkai-cushion',x+s*.95,.02,z,half+.05*Math.sin(r*5+c))
        g.seat({x:x+s*.95,z:z-90,dir:-s*half,kind:'座布団',height:.17,forward:-.66})
      }
    }
  }
  // Two empties big enough to sit on, spilt flasks, slippers left in rows.
  for(const [x,z,a] of [[-8.7,-2.7,.5],[.7,.2,-.25]]){
    k.shade(x,.01,z,1.5,.8);place(k,'zashiki-bottle',x,.02,z,a);g.seat({x,z:z-90,dir:a,kind:'酒瓶',height:.34,forward:.7})
  }
  for(const [x,z,a] of [[-3.5,.3,.4],[4.9,.15,2],[-3.4,4.9,1.1],[.75,5,.2]])place(k,'enkai-flasks',x,.02,z,a)
  for(const z of [-3.1,-.2,3.4])place(k,'enkai-slippers',8.72,.0,z,half);for(const x of [-5,-1.9,3.6])place(k,'enkai-slippers',x,0,7.72,Math.PI)
  // Right wall: screens and a poster below, the gallery above with its own guests.
  const bays=[-2.3,1.4,5.1],up=4.82
  k.group(0,0,0,-half,()=>{
    openings(k,plaster,-Z,Z+beyond,-X,[[(-Z-4.1)/2,0,Z-4.1,up],...bays.map(u=>[u,2.75,3.6,up-2.75])])
    framed(k,1.4,1.42,-X+.02,1.5,1.95,'#6b3a1c',(r,t,c)=>{
      const s=c.createLinearGradient(0,0,0,1.95);s.addColorStop(0,'#38a0e0');s.addColorStop(.5,'#bfeaf6');s.addColorStop(.52,'#2f86c4');s.addColorStop(.72,'#7fd0e0');s.addColorStop(.74,'#f7e3ae');c.fillStyle=s;c.fillRect(0,0,1.5,1.95)
      c.fillStyle='#fffdf6';for(const [x,y,a] of [[.3,.3,.13],[.44,.26,.16],[.6,.32,.12]]){c.beginPath();c.arc(x,y,a,0,7);c.fill()}
      c.fillStyle='#8fd8d0';c.strokeStyle='#1d5a6a';c.lineWidth=.025;c.beginPath();c.moveTo(.93,.5);c.lineTo(1.13,.5);c.lineTo(1.13,.72);c.quadraticCurveTo(1.26,.82,1.26,1);c.lineTo(1.26,1.5);c.quadraticCurveTo(1.03,1.58,.8,1.5);c.lineTo(.8,1);c.quadraticCurveTo(.8,.82,.93,.72);c.closePath();c.fill();c.stroke()
      r(.8,1.06,.46,.3,'#fffdf6');t('ラムネ',1.03,1.21,.14,'#d9202a');c.fillStyle='#dff6f4';for(const [x,y] of [[.92,.95],[1.12,.9],[1.05,.62]]){c.beginPath();c.arc(x,y,.035,0,7);c.fill()}
      cheerful(c,.42,1.12,.56);t('冷えてます',.75,1.78,.24,'#d9202a')
    })
  })
  for(const [i,z] of bays.entries()){
    place(k,'enkai-gallery',X,2.75,z,-half)
    if(i!==1)for(const s of [-.78,.78])place(k,'enkai-screen',X-(s<0?.02:.07),.04,z+s,-half)
    k.glow(X+.9,4.1,z,2.8,0xffe2a8,.26);k.light(X+1.3,2.79,z,2.2,3.4,0xffe0a8,.26)
    for(const u of i?[-1,0,1]:[-.55,.55]){
      place(k,'enkai-cushion',X+.62,2.77,z+u,half)
      g.seat({x:X+.62,z:z+u-90,dir:-half,kind:'二階席',height:.18,forward:-.82})
    }
    if(i!==1)place(k,'enkai-rod',X-.06,3.18,z-.2,-half)
  }
  for(const z of [-4,-.45,3.25,6.98])box(X-.05,h/2,z,.16,h,.18,oak)
  upstairs(p,up,plaster)
  garden(p,X+.1,-1,updates)
  // Left wall: sliding screens drawn half open on the garden side, menu slips above.
  k.group(0,0,0,half,()=>{
    const doors=[-6.3,-2.4,1.5]
    openings(k,plaster,-Z-beyond,Z,-X,doors.map(u=>[u,.06,3,2.36]))
    k.group(0,0,-X,0,()=>outlook(p,0,false,updates))
    for(const [i,text] of ['いかの姿造り','えびフライ','おにぎり','枝豆','ラムネ','熱燗','茶碗蒸し','〆のうどん'].entries()){
      const u=-7.4+i*1.36
      framed(k,u,3.55,-X,.42,1.3,'#efe2bd',(r,t)=>{r(0,0,.42,1.3,'#fff6da');const step=Math.min(.24,1.16/text.length);for(const [j,ch] of [...text].entries())t(ch,.21,.65+(j-(text.length-1)/2)*step,Math.min(.24,step),i%3===1?'#c4202c':'#241a16',{font:brush})},.02)
    }
    for(const u of doors)place(k,'enkai-screen',u-.75,.04,-X+.04)
  })
  for(const s of [-1,1]){
    // On the right they start beyond the stair.
    const from=s>0?-4.1:-Z,run=Z+beyond-from,mid=from+run/2
    box(s*(X-.04),2.58,mid,.1,.14,run,oak);box(s*(X-.04),.05,mid,.08,.1,run,oak2);box(s*(X-.04),h-.08,beyond/2,.1,.16,long,oak2)
  }
  for(const z of [-1.5,2.4,6.3,-5.0])box(-X+.05,h/2,z+.45,.16,h,.18,oak)
  // Coffered ceiling with paper lamps.
  const coffer=canvas(128,128,(c,s)=>{
    c.fillStyle='#d9b67c';c.fillRect(0,0,s,s);for(let i=0;i<30;i++){c.fillStyle=i%2?'#c9a263':'#e2c28c';c.fillRect(0,i*4.3,s,1)}
    c.fillStyle='#8a5426';c.fillRect(0,0,s,9);c.fillRect(0,0,9,s);c.fillStyle='#b5763a';c.fillRect(9,9,s,3);c.fillRect(9,9,3,s)
  })
  coffer.wrapS=coffer.wrapT=T.RepeatWrapping;coffer.repeat.set(2*X/1.5,long/1.5);ceiling(p,h,flat(0xffffff,{map:coffer}))
  for(const x of [-5.6,.7,7])for(const z of [-2,3.6]){place(k,'zashiki-lamp',x,h,z);k.glow(x,h-.75,z,3.2,0xffe2a8,.28);k.light(x,.01,z,6.4,6.4,0xffe0a8,.24)}
  // Behind: gilded sliding doors with a pine, and the way out.
  k.group(0,0,0,Math.PI,()=>{
    const e=-Z,face=(u,v,d,w,ht,c)=>k.plane(u,v,e+d,w,ht,typeof c==='string'?flat(c):c)
    wallRun(k,plaster,-X,X,e)
    face(0,1.32,.02,11.2,2.6,sheet(11.2,2.6,(r,t,c)=>{
      r(0,0,11.2,2.6,'#e2b54a');for(let i=0;i<150;i++)r(i*1.37%11.2,i*i*.31%2.6,.5,.02,i%2?'#f2cf74':'#cf9d34')
      c.fillStyle='#f7dc92';for(const [x,y,a] of [[1.4,.5,.9],[4.6,2.1,1.1],[9.6,.6,1],[7.2,2.2,.8]]){c.beginPath();c.ellipse(x,y,a,.24,0,0,7);c.ellipse(x+a*.7,y+.14,a*.6,.18,0,0,7);c.fill()}
      c.strokeStyle='#4a2c1a';c.lineWidth=.26;c.beginPath();c.moveTo(5,2.6);c.quadraticCurveTo(4.5,1.8,5.5,1.5);c.quadraticCurveTo(6.5,1.2,6,.6);c.stroke();c.lineWidth=.13;c.beginPath();c.moveTo(5.3,1.55);c.lineTo(3.2,1.1);c.moveTo(6.1,1.2);c.lineTo(8.3,1.35);c.stroke()
      for(const [x,y,a] of [[3,1,1],[4.2,.75,.8],[5.9,.5,1.1],[7.2,.95,.9],[8.4,1.3,.8]])for(const [i,col] of ['#1f5236','#2f6e46','#4a8a58'].entries()){c.fillStyle=col;c.beginPath();c.ellipse(x,y-.05*i,a*(1-.2*i),.24-.06*i,0,0,7);c.fill()}
      for(let i=0;i<=6;i++)r(i*1.86-.03,0,.08,2.6,'#2a1a16');r(0,0,11.2,.07,'#2a1a16');r(0,2.53,11.2,.07,'#2a1a16')
      for(let i=0;i<6;i++){c.fillStyle='#2a1a16';c.beginPath();c.arc(i*1.86+(i%2?.24:1.62),1.36,.08,0,7);c.fill()}
    },70))
    face(-7.6,1.3,.02,1.9,2.56,sheet(1.9,2.56,(r,t)=>{r(0,0,1.9,2.56,oak2);r(.1,.1,1.7,2.4,'#fff3da');for(let i=1;i<6;i++)r(.1+i*.283,.1,.03,2.4,'#dcae72');for(let i=1;i<7;i++)r(.1,.1+i*.34,1.7,.03,'#dcae72');r(.91,.1,.08,2.4,oak2)},90))
    face(-7.6,2.86,.03,1.5,.42,sheet(1.5,.42,(r,t)=>{r(0,0,1.5,.42,'#c4202c');t('出 口',.75,.21,.28,'#fff6da')}))
    face(0,2.68,.05,2*X,.14,oak);face(0,.05,.05,2*X,.1,oak2)
  })
}

/* ------------------------------------------------------------------- attic */
const loftFloor=(w,d)=>{
  const map=canvas(256,256,(c,s)=>{
    for(let i=0;i<4;i++){c.fillStyle=i===0||i===3?'#6b431f':'#5c3817';c.fillRect(i%2*s/2,(i>>1)*s/2,s/2,s/2)}
    for(let i=0;i<260;i++){c.fillStyle=i%2?'#ffffff0c':'#00000014';c.fillRect(i*53.7%s,i*i*.71%s,14,1)}
  })
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/2.1,d/2.1);return new T.MeshLambertMaterial({map})
}
// What the round window shows: the same hills in four seasons.
function hills(){
  const month=new Date().getMonth(),season=month<2||month>10?3:month<5?0:month<8?1:2
  const [sky,far,near,dot]=[['#bfe3f4','#a9c79a','#7fae6a','#f7b8cc'],['#6fc0ee','#5f9a6a','#3f8a4a','#fff6d0'],['#f4cf9a','#c98a4a','#a8582c','#e0662a'],['#dfe9f0','#c3d2dc','#f7fafc','#ffffff']][season]
  return flat(0xffffff,{transparent:true,map:canvas(256,256,c=>{
    c.beginPath();c.arc(128,128,127,0,7);c.clip();c.fillStyle=sky;c.fillRect(0,0,256,256)
    c.fillStyle=far;c.beginPath();c.moveTo(0,170);c.quadraticCurveTo(70,96,140,160);c.quadraticCurveTo(200,110,256,165);c.lineTo(256,256);c.lineTo(0,256);c.fill()
    c.fillStyle=near;c.beginPath();c.moveTo(0,200);c.quadraticCurveTo(90,160,170,204);c.quadraticCurveTo(220,186,256,206);c.lineTo(256,256);c.lineTo(0,256);c.fill()
    c.fillStyle=dot;for(let i=0;i<46;i++){c.beginPath();c.arc(i*61.7%256,season===3?i*i*17.3%256:150+i*37.1%96,2+i%3,0,7);c.fill()}
  })})
}
function attic(p,updates){
  const {k,g,X,Z,box}=p,low=3,rise=.3,at=z=>low+rise*(z+Z),beam='#5a3a26',long=2*Z+beyond
  enclosure(k,X,Z)
  k.ground(0,-.006,Z+beyond/2,2*X,beyond+.1,loftFloor(2*X,beyond))
  const wall=paint('#5a5038'),gable=paint('#64654c')
  openings(k,wall,-X,X,-Z,[[-2.1,.7,3.6,1.28]])
  // Recess with bedding and a trunk, lit by its own little lamp.
  box(-2.1,1.34,-Z-.82,3.7,1.34,.06,'#6d5a2c');box(-2.1,.68,-Z-.42,3.7,.05,.84,'#7a5a34');box(-2.1,2.0,-Z-.42,3.7,.05,.84,'#4a3420')
  for(const s of [-1,1])box(-2.1+s*1.83,1.34,-Z-.42,.06,1.34,.84,'#5a4a26')
  for(const [y,h] of [[.68,.1],[2.02,.1]])box(-2.1,y,-Z+.03,3.9,h,.1,beam);for(const s of [-1,1])box(-2.1+s*1.88,1.35,-Z+.03,.1,1.42,.1,beam)
  place(k,'loft-stored',-2.1,.71,-Z-.76);k.glow(-2.1,1.75,-Z-.2,2.4,0xffd090,.24)
  k.group(0,0,0,-half,()=>wallRun(k,gable,-Z,Z+beyond,-X))
  k.group(0,0,0,half,()=>{
    wallRun(k,gable,-Z-beyond,Z,-X)
    framed(k,-3.25,2.2,-X,1.9,1.35,beam,(r,t,c)=>{
      // A hand-made board game: twenty squares winding up to the finish.
      r(0,0,1.9,1.35,'#efe0b4');t('おもちゃ双六',.95,.15,.17,'#8f2a22',{font:brush})
      const cols=['#d98a7a','#e0b85a','#8fb070','#7fa3c4','#b48fb8']
      for(let i=0;i<20;i++){const row=i/5|0,x=row%2?4-i%5:i%5;r(.14+x*.335,1.08-row*.26,.3,.22,cols[(i*3)%5]);t(i===19?'上り':i?String(i):'始',.29+x*.335,1.2-row*.26,.12,'#2a1a12')}
    })
  })
  // Counter of old toys under the net hammock.
  place(k,'loft-counter',X-.02,0,-1.5,-half);solid(p,X-.75,-1.5,1.5,6,1.0);k.shade(X-.9,0,-1.5,2.6,6.8)
  place(k,'loft-dolls',X-.08,.925,-3.42,-half);place(k,'loft-cats',X-.08,.925,-1.35,-half);place(k,'loft-games',X-.08,.925,.32,-half)
  place(k,'loft-kite',2.35,1.52,-Z+.02)
  place(k,'loft-net',3.05,2.98,-1.65,half)
  for(const z of [-3.8,.5])k.beam([3.05,2.98,z],[3.05,at(z)-.05,z],.045,'#a5783a')
  for(const s of [-.55,.55])g.seat({x:3.05,z:-1.65+s-90,dir:-half,kind:'ハンモック',height:1.95,forward:1.0})
  // Boards climb the gable to the round window.
  for(const [y,z] of [[.86,3.62],[1.72,2.86],[2.58,2.1]])place(k,'loft-step',X-.02,y,z,-half)
  solid(p,X-.42,3.62,.86,1.5,.9)
  const view=hills(),dayTone=new T.Color('#ffffff'),duskTone=new T.Color('#f0a878'),nightTone=new T.Color('#3a4a78')
  updates.push((time,n,lamps)=>view.color.copy(dayTone).lerp(duskTone,lamps*.7).lerp(nightTone,n))
  place(k,'loft-window',X-.02,3.78,3.3,-half);k.plane(X-.03,3.78,3.3,2,2,view,-half)
  k.glow(X-.3,3.78,3.3,3.4,0xf4f6ff,.22);k.light(1.6,.01,2.3,5.6,4.4,0xf7e6c0,.3)
  // Four straw mats, a pierced lamp and two hatches down.
  for(const [x,z] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]){
    const u=-.7+x,v=.35+z,dir=Math.atan2(-x,-z)
    k.shade(u,0,v,1.25,1.25);place(k,'loft-mat',u,.02,v,dir);g.seat({x:u,z:v-90,dir,kind:'座布団',height:.1,forward:0})
  }
  k.light(-.7,.01,.35,5.6,5.6,0xffc478,.34)
  for(const [z,text] of [[2.75,'屋根の上'],[-1.05,'もなちゃと ↓']]){
    place(k,'loft-hatch',-X+.72,0,z,half);solid(p,-X+.72,z,1.4,1.4,1.1)
    k.group(-X+.72,0,z,half,()=>k.plane(0,.62,-.6,1.0,.3,sheet(1,.3,(r,t)=>{r(0,0,1,.3,'#efe0b4');t(text,.5,.16,.17,'#3a2116',{max:.92})})))
  }
  k.glow(-X+.7,.5,2.75,1.8,0xff9a48,.34)
  place(k,'loft-lamp',-X+.55,0,.85);g.round(-X+.55,.85-90,.32,.55);k.glow(-X+.55,.42,.85,1.9,0xffb050,.5);k.light(-X+.7,0,.85,2.8,2.8,0xffb050,.36)
  // Roof slope rising from the eaves to the ridge; rafters and purlins below it.
  const tilt=Math.atan(rise),slope=2*Z/Math.cos(tilt),boards=planks(['#4a3322','#432d1d','#523a27','#3f2a1b'],'#22150d',2*X,slope,{lit:false})
  k.plane(0,low+rise*Z,0,2*X,slope,boards,0,half-tilt);k.plane(0,at(Z),Z+beyond/2,2*X,beyond,flat('#3a281b'),0,half)
  for(const x of [-4.9,-2.45,0,2.45,4.9])k.beam([x,low-.09,-Z],[x,at(Z)-.09,Z],.17,beam)
  for(const z of [-1.9,1.5])box(0,at(z)-.3,z,2*X,.26,.24,'#6a4730')
  box(0,low-.12,-Z+.07,2*X,.26,.16,beam);box(0,.07,-Z+.02,2*X,.14,.05,beam);for(const s of [-1,1])box(s*(X-.02),.07,beyond/2,.05,.14,long,beam)
  k.group(0,0,0,Math.PI,()=>{
    const e=-Z
    wallRun(k,gable,-X,X,e)
    for(const x of [-3.2,0,3.2])k.plane(x,3,e+.02,.22,6,flat(beam));k.plane(0,2.6,e+.03,2*X,.2,flat(beam));k.plane(0,.07,e+.03,2*X,.14,flat(beam))
    k.plane(1.6,1.55,e+.03,2.5,1.5,sheet(2.5,1.5,(r,t,c)=>{
      r(0,0,2.5,1.5,'#3a2518');r(.06,.06,2.38,1.38,'#d9c79a');c.strokeStyle='#5a7a9a';c.lineWidth=.02
      const s=[[.3,.4],[.7,.3],[1.1,.55],[1.5,.42],[1.9,.8],[1.62,1.15],[1.1,1.05]];c.beginPath();s.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke()
      c.fillStyle='#8f2a22';for(const [x,y] of s){c.beginPath();c.arc(x,y,.035,0,7);c.fill()}t('いか座',2.0,.32,.17,'#2a1a12',{font:brush});t('冬の夜空',.55,1.24,.15,'#2a1a12',{font:brush})
    },120))
    k.plane(-1.6,1.2,e+.03,2.4,2.2,sheet(2.4,2.2,r=>{r(0,0,2.4,2.2,'#3a2518');for(let y=0;y<4;y++)for(let i=0;i<9;i++)r(.1+i*.25,.12+y*.52,.21,.44-.06*((i*3+y)%4),['#7a3a34','#3f5f6a','#8a7034','#54704a','#5a4a70'][(i+y*2)%5]);for(let y=0;y<4;y++)r(.04,.56+y*.52,2.32,.05,'#7a5236')},80))
  })
}

export const inn={
  0:{shell:irori,snug:true,floor:hearthFloor,start:{x:1.15,z:3.6},zoom:[6.4,6.6],links:[
    {index:31,x:-5.78,z:1.35,dir:0,label:'階段で屋根の上 へ'},{index:-1,x:5.55,z:-2.2,dir:-half,label:'外に出る'}]},
  1:{shell:enkai,floor:hallFloor,start:{x:.7,z:8.15},zoom:[7.7,7.2]},
  18:{shell:attic,snug:true,floor:loftFloor,start:{x:.5,z:3.3},zoom:[6.6,6.6],links:[
    {index:17,x:-3.1,z:-1.05,dir:half,label:'もなちゃと へ'},{index:31,x:-3.1,z:2.75,dir:half,label:'屋根の上 へ'}]},
}
