// Festival ground west of the shrine, after the original room: one row of five
// stalls with a staff aisle behind them. The goods change between day and night.
// Models come from tools/blender/matsuri.py. Bays run from west to east.
import {T,Kit,half,flat,canvas,worldPlane} from './art.js'
import {yard,festival} from './shrine-plan.js'
import {path} from './stadium-plan.js'

const {bays,counter:cz,gate}=festival,W=2.66,y=yard.level
const sans='"Yu Gothic",Meiryo,sans-serif',brush='"HGP行書体","Yu Mincho","Hiragino Mincho ProN",serif'
// Prizes on the shooting tiers: model, x, tier, and size for the game.
export const prizes=[
  ['d',-.92,2,.13,.18],['e',-.1,2,.2,.2],['d',.78,2,.13,.18],
  ['e',-.82,1,.2,.2],['b',-.12,1,.13,.36],['a',.62,1,.17,.3],
  ['f',-.5,0,.2,.2],['c',.28,0,.2,.42],
]
export const tiers=[[.7,-2.13],[1.02,-2.31],[1.34,-2.44]]
const day=[
  {cloth:'#f2b22e',ink:'#7a2614',text:'やきそば',front:'#ffb43c',top:'#e0a514',goods:'yakisoba'},
  {cloth:'#dd1c17',ink:'#fff3d8',text:'くじ',target:true,front:'#f54545',top:'#cf5048',goods:'kuji'},
  {cloth:'#4fc9c8',ink:'#f4ffff',text:'わたあめ',front:'#8bd0f7',top:'#b9b9b9',goods:'wataame'},
  {cloth:'#ec9150',ink:'#4c2716',text:'たいやき',front:'#fb7ea6',top:'#a13a4b',goods:'taiyaki'},
  {cloth:'#ab6cc4',ink:'#fff6e0',text:'じゃがバター',front:'#f9c38c',top:'#e6ac6b',goods:'jaga',word:'じゃがバター',wordInk:'#944a2c'},
]
const night=[
  null,
  {cloth:'#b81f1b',ink:'#fff3d8',text:'射的',target:true,front:'#8a5a5a',top:'#8a3a36',goods:'guns'},
  {cloth:'#59636f',ink:'#f7fbff',text:'かき氷',at:[.27,.64],front:'#2b4a86',top:'#1f6390',goods:'kakigori'},
  {cloth:'#c9702f',ink:'#4a2413',text:'たこやき',front:'#8f3a2b',top:'#8a5030',goods:'tako'},
  {cloth:'#a5992c',ink:'#4d3012',text:'チョコバナナ',front:'#1c7040',top:'#7a5c60',goods:'kyuri',word:'冷やしきゅうり',wordInk:'#bfe3c4'},
]

const paint=(w,h,px,draw,props)=>[canvas(w*px,h*px,c=>{c.scale(px,px);c.textAlign='center';c.textBaseline='middle';draw(c)}),props]
const ink=(w,h,px,draw)=>flat(0xffffff,{transparent:true,depthWrite:false,map:paint(w,h,px,draw)[0]})
// Cloth is lit by the sun by day and by the lamps under the awning at night.
function fabric(w,h,draw,dark){
  const map=paint(w,h,150,draw)[0],props={map,side:T.DoubleSide}
  return dark?flat(0xf2dcc6,props):new T.MeshLambertMaterial(props)
}
const sheets=new Map()
function hanging(w,h,waves){
  const key=[w,h,waves].join()
  if(!sheets.has(key)){
    const g=new T.PlaneGeometry(w,h,waves*4,2),p=g.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,.028*Math.sin(p.getX(i)/w*waves*Math.PI*2)*(.5-p.getY(i)/h))
    g.computeVertexNormals();sheets.set(key,g)
  }
  return sheets.get(key)
}
function valance(s,w,h,dark,front){
  return fabric(w,h,c=>{
    c.fillStyle=s.cloth;c.fillRect(0,0,w,h);c.fillStyle='#ffffff1c';c.fillRect(0,0,w,.05)
    c.fillStyle='#e2ae3a';c.fillRect(0,h-.055,w,.055);c.fillStyle='#a97a1c';for(let x=0;x<w;x+=.035)c.fillRect(x,h-.05,.008,.05)
    if(!front)return
    if(s.target)for(const [r,col] of [[.225,'#7b1c14'],[.19,'#f6f2ec'],[.145,'#8e2116'],[.1,'#f6f2ec'],[.055,'#8e2116']]){c.fillStyle=col;c.beginPath();c.arc(w/2,h/2-.025,r,0,7);c.fill()}
    if(s.text){
      c.font='bold .4px '+brush;c.fillStyle=s.ink
      // Two letters stand either side of the target. The ice flag hangs on the
      // left, so that name moves clear of its cords.
      const [mid,u]=s.at||[0,s.target?1.36:2.3/s.text.length]
      for(const [i,t] of [...s.text].entries())c.fillText(t,w/2+mid+(i-(s.text.length-1)/2)*u,h/2-.03,Math.min(u*.96,.44))
    }
  },dark)
}

function stall(k,put,i,s,dark){
  put(k,'fest-frame',0,0,0);put(k,'fest-counter',0,0,0);k.shade(0,.005,0,3.1,1.5)
  // Awning, front cloth and the cloth that turns the corner.
  const h=.56,roof=fabric(3.2,3.2,c=>{for(let j=0;j<8;j++){c.fillStyle=j%2?'#efe7d4':'#e2d6bb';c.fillRect(j*.4,0,.4,3.2)}},dark)
  k.add(hanging(W+.02,3.54,3),roof,0,2.655,-.91,1,1,1,-half+Math.atan2(.125,3.06))
  k.add(hanging(W,h,5),valance(s,W,h,dark,true),0,2.5-h/2,.868,1,1,1)
  const wing=valance(s,1.75,h,dark)
  for(const a of [-1,1])if(a<0||!s.target)k.add(hanging(1.75,h,3),wing,a*(W/2+.004),2.5-h/2+.03,-.04,1,1,.4,0,a*half)
  if(s.target){
    // A deep curtain screens the east end, clear of the staff aisle.
    const c0=fabric(1.2,1.72,c=>{c.fillStyle=s.cloth;c.fillRect(0,0,1.2,1.72);c.fillStyle='#00000018';for(let x=.2;x<1.2;x+=.3)c.fillRect(x,0,.03,1.72)},dark)
    k.add(hanging(1.2,1.72,2),c0,W/2+.008,1.65,.2,1,1,.5,0,half)
  }
  const L=W-.16
  k.box(0,.4,.397,L,.78,.012,s.front);k.box(0,.8015,0,L+.02,.006,.82,s.top)
  if(s.word)k.plane(0,.4,.408,2.36,.56,ink(2.36,.56,200,c=>{const u=2.2/s.word.length;c.font='bold .36px '+brush;c.fillStyle=s.wordInk;for(const [j,t] of [...s.word].entries())c.fillText(t,1.18+(j-(s.word.length-1)/2)*u,.28,u*.98)}))
  put(k,'fest-'+s.goods,0,.003,0)
  if(dark){k.glow(0,2.1,-.2,3.2,0xffb765,.34);k.light(0,.03,1.1,4.2,3,0xffb566,.55);k.ball(0,2.34,-.4,.075,.09,.075,'!#fff0c4',1);k.cyl(0,2.47,-.4,.012,.2,'#2a2624',5);k.glow(0,2.32,-.4,1.1,0xffe2a0,.7)}
}

const faces=[['ﾟωﾟ','´∀｀','－ω－'],['´ω｀','ﾟーﾟ','ﾟДﾟ'],['・ω・','｀ー´','＾ω＾']]
function wares(k,i,s,dark){
  if(s.goods==='kuji'){
    k.plane(-.12,.92,.27,.4,.17,ink(.4,.17,400,c=>{c.font='bold .14px '+sans;c.fillStyle='#c8291d';c.fillText('くじ',.2,.085)}))
    k.plane(.72,.873,.294,.4,.12,ink(.4,.12,400,c=>{c.font='bold .1px '+sans;c.fillStyle='#26262a';c.fillText('5等',.2,.06)}))
    k.plane(0,.49,-1.957,2.36,.24,ink(2.36,.24,300,c=>{c.font='bold .19px '+sans;c.fillStyle='#26262a';for(const [j,t] of ['1等','2等','3等'].entries())c.fillText(t,.38+j*.8,.12)}))
  }
  if(s.goods==='wataame')for(const [j,row] of faces.entries()){
    const t=.05+(2-j)*.31
    k.plane(-.62,.8+t+.19,.36-t*.647+.118,1.02,.13,ink(1.02,.13,330,c=>{c.font='bold .085px "MS PGothic",'+sans;c.fillStyle='#2b2024';for(const [n,f] of row.entries())c.fillText(f,.51+(n-1)*.39,.065,.2)}))
  }
  if(s.goods==='kakigori'){
    for(const [j,t] of ['レモン','メロン','ブルーハワイ','ぶどう','いちご'].entries()){
      const n=t.length,u=Math.min(.12,.5/n)
      k.plane(-1.03+j*.2,.47,.409,.15,.54,ink(.15,.54,400,c=>{c.fillStyle='#fbfaf4';c.fillRect(0,0,.15,.54);c.fillStyle='#1d5a4c';c.font='bold '+Math.min(.1,u*.95)+'px '+brush;for(const [m,ch] of [...t].entries()){c.save();c.translate(.075,.27+(m-(n-1)/2)*u);if(ch==='ー')c.rotate(half);c.fillText(ch,0,0);c.restore()}}))
    }
    const flag=fabric(.46,.62,c=>{c.fillStyle='#fbfbf6';c.fillRect(0,0,.46,.62);c.fillStyle='#2f79c4';c.beginPath();c.moveTo(0,.62);for(let x=0;x<=.46;x+=.02)c.lineTo(x,.5+.03*Math.sin(x*27));c.lineTo(.46,.62);c.fill();c.fillStyle='#d3261f';c.font='900 .34px '+brush;c.fillText('氷',.23,.25)},dark)
    k.box(-.95,1.86,1.0,.5,.02,.02,'#8a7040');k.beam([-1.15,1.87,1],[-1.15,2.45,.87],.008,'#e8e2d0');k.beam([-.75,1.87,1],[-.75,2.45,.87],.008,'#e8e2d0')
    k.plane(-.95,1.54,1.0,.46,.62,flag)
  }
}

export function matsuri(town,g,root,{put,tiles,share}){
  const {x0,x1,z0,z1}=festival,group=()=>{const o=new T.Group(),k=share(new Kit(o));root.add(o);return [o,k]}
  const [base,k]=group(),[sunny,d]=group(),[evening,n]=group()
  // Goods under the bulbs stay bright while the wood around them is dark.
  const warm=n.solid=new Kit(evening).solid
  warm.color.setRGB(1.75,1.45,1.16)
  // Trodden earth, with the grass coming in at the edges.
  const back=z0-.75,w=x1-x0,h=z1-back
  const earth=tiles(4,4,4,(c,s)=>{
    c.fillStyle='#d3a56c';c.fillRect(0,0,s,s)
    for(let i=0;i<900;i++){c.fillStyle=['#e6c08a48','#b0834f40','#f0d09a40','#8f6a4030'][i%4];c.fillRect(i*37.31%s,i*i*.613%s,2+i%3,2+i%2)}
    for(let i=0;i<9;i++){c.fillStyle='#a87c4a30';c.beginPath();c.ellipse(i*71.3%s,i*i*23.7%s,9+i%5*3,4+i%3,i,0,7);c.fill()}
  })
  earth.map.repeat.set(w/4,h/4)
  const floors=[worldPlane(base,w,h,earth,(x0+x1)/2,y,(back+z1)/2)]
  const link=earth.clone();link.map=earth.map.clone();link.map.repeat.set(.2,.7)
  floors.push(worldPlane(base,yard.x0-x1+.02,gate.z1-gate.z0+.3,link,(yard.x0+x1)/2,y+.004,(gate.z0+gate.z1)/2))
  // The path to the stadium leaves through the rope on the south side.
  const way=[path.x0-.15,path.x1+.15]
  for(let i=0;i<44;i++){
    const t=i*.618%1,side=i%3
    const [a,b]=side===0?[x0+w*t,z1+.12]:side===1?[x0-.12,back+h*t]:[x0+w*t,back-.1]
    if(b>z1&&a>way[0]-.3&&a<way[1]+.3)continue
    k.ball(a,y+.02,b,.26+.1*(i%3),.1+.05*(i%4),.2,['#6d9a4e','#7ba85a','#5c8a48'][i%3])
  }
  // Bamboo rail on the side of the precinct. The way in from the precinct stays open.
  // Pegs and a slack rope keep the view open to the south and west.
  const row=(a,b)=>{const m=Math.max(1,Math.round(Math.abs(a-b)/(w/12)));return [...Array(m+1)].map((_,i)=>[a+(b-a)*i/m,z1+.1])}
  const side=[...Array(7)].map((_,i)=>[x0-.1,z1-.9-i*1.45])
  for(const pegs of [row(x1,way[1]),way[0]>x0+.3?[...row(way[0],x0),...side]:side])for(const [i,[a,b]] of pegs.entries()){
    k.cyl(a,y+.2,b,.045,.4,'#a08650',7,.04)
    if(!i)continue
    const [p,q]=pegs[i-1],mid=[(a+p)/2,y+.22,(b+q)/2];k.beam([p,y+.34,q],mid,.025,'#d8c79c');k.beam(mid,[a,y+.34,b],.025,'#d8c79c')
  }
  put(k,'stakes',x1+.1,y,-30.6,half);put(k,'stakes',x1+.1,y,-37.3,half,1.1)
  // Gate posts carry the lantern line, the loudspeaker and a name board.
  const post=(x,z,h)=>{k.cyl(x,y+h/2,z,.055,h,'#a08650',9);for(let j=1;j<h/.45;j++)k.cyl(x,y+j*.45,z,.06,.025,'#7d6638',9)}
  const gx=yard.x0-.14,east=[gx,y+3.42,gate.z0-.06],west=[x0-.1,y+3.42,cz+1.1]
  post(gx,gate.z0-.06,3.6);post(gx,gate.z1+.06,2.7);post(west[0],west[2],3.6)
  for(const side of [-1,1]){
    k.box(gx+side*.135,y+1.72,gate.z1+.06,.035,1.12,.34,'#6f4a2a')
    k.plane(gx+side*.154,y+1.72,gate.z1+.06,.32,1.08,ink(.32,1.08,300,c=>{c.fillStyle='#f3e2bd';c.fillRect(.02,.02,.28,1.04);c.fillStyle='#8c2018';c.font='bold .24px '+brush;for(const [i,t] of [...'祭屋台'].entries())c.fillText(t,.16,.21+i*.33)}),side*half)
  }
  put(k,'fest-horn',gx-.12,y+2.95,gate.z0-.06,-half-.5)
  // Nine lanterns, red and white in turn, on one sagging wire.
  const at=t=>[east[0]+(west[0]-east[0])*t,east[1]-.16*4*t*(1-t),east[2]+(west[2]-east[2])*t]
  for(let i=0;i<24;i++)k.beam(at(i/24),at((i+1)/24),.012,'#1f1d1e')
  for(let i=0;i<9;i++){
    const [x,v,z]=at((i+.9)/9.8),name=i%2?'white':'red'
    put(d,'fest-lamp-'+name,x,v-.29,z)
    put(n,'fest-lamp-'+name,x,v-.29,z,0,1,i%2?{c43a22:0,f4e8c8:'!#ffc46a','8a7550':'!#d98a35'}:{c43a22:'!#ff6a2e','5d2016':'!#b93414'})
    n.glow(x,v-.29,z,1.9,i%2?0xffb04a:0xff5a22,.55)
  }
  for(const [i,x] of bays.entries()){
    for(const [kit,s,dark] of [[d,day[i],false],[n,night[i],true]])if(s)kit.group(x,y,cz,0,()=>{
      stall(kit,(k2,name,...a)=>put(k2,name,...a),i,s,dark);wares(kit,i,s,dark)
    })
    // Counters, poles and the pool share one obstacle, so nobody is caught when the goods change.
    const deep=i?[-.42,.56]:[-.42,.74]
    g.block(x,cz+(deep[0]+deep[1])/2,W+.02,deep[1]-deep[0],.8,y);g.overhead(x,cz-.91,W,3.5,.22,y+2.46)
    // A slatted step behind each counter, for the keeper to stand on.
    const {back:sb,w:sw,d:sd,h:sh}=festival.step
    for(let j=0;j<4;j++)k.box(x,y+sh-.02,cz-sb+(j-1.5)*.106,sw,.036,.092,j%2?'#a9814f':'#b88f5b')
    for(const a of [-1,0,1])k.box(x+a*(sw/2-.12),y+(sh-.038)/2,cz-sb,.07,sh-.038,sd-.03,'#7f5c36')
    g.block(x,cz-sb,sw,sd,sh,y)
    // The front cloth and the ice flag stop the camera, so the view south never starts inside a stall.
    g.overhead(x,cz+.95,W+.04,.16,1.4,y+1.12)
  }
  put(d,'fest-kujishelf',bays[1],y,cz-.71);put(n,'fest-tiers',bays[1],y,cz-.71);g.block(bays[1],cz-2.26,W-.26,.58,1.3,y)
  put(n,'fest-pool',bays[0],y,cz+.15);n.shade(bays[0],y+.005,cz,3.4,1.9);n.light(bays[0],y+.03,cz+1.1,4.4,3.2,0xffb566,.5);n.light(bays[0],y+.42,cz,2.6,1.2,0xffe0a0,.3)
  // Each prize can be knocked over on this screen.
  const targets=prizes.map(([name,x,tier])=>{
    const o=new T.Group(),kit=share(new Kit(o));kit.solid=warm;o.position.set(bays[1]+x,y+tiers[tier][0],cz+tiers[tier][1])
    put(kit,'fest-prize-'+name,0,0,0);kit.finish();evening.add(o);return o
  })
  // The great lantern float rests on the grass, facing the stalls.
  const fx=festival.float.x,fz=festival.float.z
  n.group(fx,y-.03,fz,Math.PI,()=>{put(n,'fest-float',0,0,0);put(n,'fest-nebuta',0,0,0);n.shade(0,.02,0,7.4,3.8)})
  n.glow(fx+.5,y+1.6,fz-.9,5.2,0xffd9a8,.3);n.glow(fx+.6,y+3.3,fz-.2,5.6,0xe23cf0,.26);n.glow(fx-1.7,y+2.5,fz-.2,4.2,0xe23cf0,.24)
  n.light(fx,y+.03,fz-2.5,8.4,5,0xff9a4a,.6)
  const mass=g.overhead(fx,fz,5.8,2.3,3.9,y)
  // Benches with red felt, for eating.
  for(const x of festival.benches){
    put(k,'fest-bench',x,y,festival.bench);k.shade(x,y+.01,festival.bench,2.5,1.2);g.block(x,festival.bench,1.92,.68,.42,y)
    for(const s of [-.46,.46])g.seat({x:x+s,z:festival.bench,dir:Math.PI,kind:'縁台',height:.42,forward:.8})
  }
  for(const kit of [k,d,n])kit.finish()
  let dark=null
  const set=v=>{if(v===dark)return;dark=v;sunny.visible=!v;evening.visible=v;mass.x=v?fx:1e5}
  set(false)
  return {floors,targets,get night(){return dark},
    knock(i,down=true){if(targets[i])targets[i].visible=!down},
    tick(level){if(dark?level<.42:level>.5)set(!dark)}}
}
