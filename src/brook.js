// Meadow with a brook, a hill and two wells, after the original rooms river,
// idoA and idoB. Models come from tools/blender/brook.py. The ground is one
// height field with its drawing repainted when the season of the town changes.
import {T,Kit,half,flat,canvas,label,lampTex} from './art.js'
import {tree} from './props.js'
import {plant} from './woods.js'
import {meadow,gate,field,bridge,wells,wellSize,bench,shoreStone,maple,cherry,roads,stream,water,waterLevel,fromStream,lawn} from './brook-plan.js'
import {silo,turbine,fromSilo} from './silo-plan.js'

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const looks={
  春:{base:'#a5cf52',blade:['#bfe06a','#86b83c','#d2ea86'],far:'#8cc04a',road:'#dfc9a0',grit:['#efdcb8','#c3a878'],bed:'#8fa4a4',water:'#cfeaf2'},
  夏:{base:'#5fae34',blade:['#7cc748','#468f28','#92d65c'],far:'#4a9a30',road:'#dcc08c',grit:['#ecd6a6','#b99b66'],bed:'#7d979a',water:'#c2e8f4'},
  秋:{base:'#c08e3c',blade:['#d9a94a','#a06c2c','#e2b85e'],far:'#a9702e',road:'#b98553',grit:['#d0a06e','#96643a'],bed:'#7a7468',water:'#c9d8d6'},
  冬:{base:'#eaf1f7',blade:['#ffffff','#d3dfea','#f6fafd'],far:'#dbe6ef',road:'#cdc5b8',grit:['#e6e2da','#a89c8a'],bed:'#8b9aa4',water:'#d3e6f0'},
}
// Fixed scatter, so every repaint puts the same tuft in the same place.
const at=(i,a)=>{const v=Math.sin(i*a)*43758.5453;return v-Math.floor(v)}

function paintField(c,season){
  const s=looks[season],w=field.x1-field.x0,d=field.z1-field.z0
  const path=(pts,width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach(([x,z],i)=>c[i?'lineTo':'moveTo'](x,z));c.stroke()}
  c.save();c.scale(c.canvas.width/w,c.canvas.height/d);c.translate(-field.x0,-field.z0)
  c.fillStyle=s.base;c.fillRect(field.x0,field.z0,w,d)
  for(let i=0;i<150;i++){c.fillStyle=(i%3?s.far:s.blade[2])+'38';c.beginPath();c.ellipse(field.x0+at(i,12.9)*w,field.z0+at(i,78.2)*d,1+at(i,3.7)*2.2,.6+at(i,9.1)*1.4,i,0,7);c.fill()}
  for(let i=0;i<15000;i++){const x=field.x0+at(i,12.9898)*w,z=field.z0+at(i,78.233)*d,a=at(i,4.1)*3;c.strokeStyle=s.blade[i%3]+(season==='冬'?'58':'78');c.lineWidth=.02+.02*at(i,7.7);c.beginPath();c.moveTo(x,z);c.lineTo(x+.14*Math.cos(a),z+.14*Math.sin(a));c.stroke()}
  if(season==='冬')for(let i=0;i<170;i++){const x=field.x0+at(i,5.3)*w,z=field.z0+at(i,8.9)*d;c.fillStyle=['#b9bfa238','#aab49030','#c8d3dc60'][i%3];if(z>-55||i%5===0){c.beginPath();c.ellipse(x,z,.2+at(i,2.2)*.5,.1+at(i,6.1)*.25,i,0,7);c.fill()}}
  // Bed of the brook with pebbles, then the sandy road over the grass edge.
  path(stream,3.1,s.far+'90');path(stream,2.5,s.bed)
  for(let i=0;i<1500;i++){const [x,z]=stream[Math.floor(at(i,11.7)*stream.length)],a=at(i,3.3)*7,r=1.15*Math.sqrt(at(i,5.9));c.fillStyle=['#a9b4b6','#66757a','#c9cfce','#58666c'][i%4]+'c0';c.beginPath();c.ellipse(x+r*Math.cos(a)+at(i,8.3)*.3,z+r*Math.sin(a),.05+.08*at(i,2.9),.04+.05*at(i,6.3),i,0,7);c.fill()}
  for(const [i,r] of roads.entries()){const m=i?1.75:2.5;path(r,m+.25,s.road+'70');path(r,m,s.road)}
  for(const {x,z} of wells){c.fillStyle=s.road+'8c';c.beginPath();c.arc(x,z,2.65,0,7);c.fill();c.fillStyle=s.road+'70';c.beginPath();c.arc(x,z,1.9,0,7);c.fill()}
  for(const [n,r] of roads.entries())for(let i=0;i<(n?260:1300);i++){
    const k=at(i+n*991,9.17)*(r.length-1),j=Math.floor(k),t=k-j,o=(at(i,3.91)-.5)*(n?1.9:2.7),[ax,az]=r[j],[bx,bz]=r[j+1],l=Math.hypot(bx-ax,bz-az),x=ax+(bx-ax)*t-o*(bz-az)/l,z=az+(bz-az)*t+o*(bx-ax)/l
    if(Math.abs(o)>(n?.8:1.18)){c.strokeStyle=s.blade[i%3];c.lineWidth=.035;c.beginPath();c.moveTo(x,z);c.lineTo(x+.1*Math.cos(i),z+.1*Math.sin(i));c.stroke()}
    else{c.fillStyle=s.grit[i%2]+'70';c.beginPath();c.ellipse(x,z,.03+.05*at(i,1.7),.025+.03*at(i,2.3),i,0,7);c.fill()}
  }
  // Petals or leaves collect under the trees.
  const fallen={春:['#ffd3e2','#ffe6ee','#f7b4cb'],秋:['#d6432a','#ef8a2c','#a83420','#f2b63c']}[season]
  if(fallen)for(const [n,t] of [cherry,maple].entries())for(let i=0;i<(season==='春'&&n?0:520);i++){const a=at(i+n*77,3.3)*7,r=3.9*Math.sqrt(at(i,5.9));c.fillStyle=fallen[i%fallen.length]+'d0';c.beginPath();c.ellipse(t.x+r*Math.cos(a)+(n?0:.8),t.z+r*Math.sin(a),.055,.035,i,0,7);c.fill()}
  // The wood grows over the edges in uneven tongues.
  for(let i=0;i<230;i++){const t=at(i,5.17),side=i%4,n=at(i,8.3)*(side===1?2.1:side===2?.9:1.7)-.5,x=side<2?(side?field.x0+n:field.x0+t*w):side===2?field.x1-n:field.x0+t*w,z=side===0?field.z0+n:side===3?field.z1-n*.35:field.z0+t*d
    if(side===3&&x>gate.x0-1.4&&x<gate.x1+1.4)continue
    c.fillStyle=['#3e5630','#466036','#38502d'][i%3]+'d8';c.beginPath();c.ellipse(x,z,.6+at(i,2.7)*.9,.4+at(i,6.1)*.6,side===1||side===2?half:0,0,7);c.fill()}
  c.restore()
}

function terrain(root,map){
  const nx=112,nz=78,w=field.x1-field.x0,d=field.z1-field.z0,pos=[],uv=[],index=[]
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=field.x0+w*i/nx,z=field.z0+d*j/nz,o=fromStream(x,z)
    const bank=lawn(x,z),bed=waterLevel(z)-water.bed-.05*Math.cos(Math.min(1,o)*half)
    pos.push(x,(o<1.7?bed+(bank-bed)*smooth((o-.62)/.72):bank)+.02,z);uv.push(i/nx,1-j/nz)
    if(i<nx&&j<nz){const a=j*(nx+1)+i;index.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map}));mesh.receiveShadow=true;root.add(mesh);return mesh
}
// Flat strip that follows the course. The bank hides its edges.
function ribbon(from,to,width,rise,per){
  const pos=[],uv=[],index=[];let run=0
  for(let i=from;i<=to;i++){
    const [x,z]=stream[i],a=stream[Math.max(0,i-1)],b=stream[Math.min(stream.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l
    if(i>from)run+=Math.hypot(x-stream[i-1][0],z-stream[i-1][1])
    for(const s of [-1,1]){pos.push(x-s*tz*width,waterLevel(z)+rise,z+s*tx*width);uv.push(s*.5+.5,run/per)}
    if(i<to){const n=(i-from)*2;index.push(n,n+1,n+2,n+2,n+1,n+3)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g
}
const repeat=map=>{map.wrapS=map.wrapT=T.RepeatWrapping;return map}

export function brookside(town,g,root,{put,share}){
  const group=()=>{const o=new T.Group(),k=share(new Kit(o));root.add(o);return [o,k]}
  const [base,k]=group(),seasonal=Object.fromEntries(Object.keys(looks).map(n=>[n,group()]))
  const drawing=canvas(2048,1410,c=>paintField(c,'春'),true),floor=terrain(base,drawing)
  // Water: soft ripples, and a faster white sheet over the little fall.
  const flow=repeat(canvas(256,512,(c,w,h)=>{
    c.fillStyle='#ffffff';c.fillRect(0,0,w,h)
    for(let i=0;i<210;i++){const x=at(i,3.1)*w,y=at(i,7.3)*h,n=10+at(i,5.7)*46;c.strokeStyle=['#7fb6cc','#9fd0e0','#5f9fba'][i%3]+'66';c.lineWidth=1.5+at(i,2.1)*4;for(const o of [0,-h,h]){c.beginPath();c.moveTo(x,y+o);c.quadraticCurveTo(x+8*Math.sin(i),y+o+n/2,x+3,y+o+n);c.stroke()}}
  })),foam=repeat(canvas(128,256,(c,w,h)=>{
    c.clearRect(0,0,w,h)
    for(let i=0;i<120;i++){const x=w*(.08+.84*at(i,3.1)),y=at(i,7.3)*h,n=12+at(i,5.7)*50;c.strokeStyle='#ffffff'+['b0','70','e0'][i%3];c.lineWidth=1.5+at(i,2.1)*3.4;for(const o of [0,-h,h]){c.beginPath();c.moveTo(x,y+o);c.lineTo(x+4*Math.sin(i*2),y+o+n);c.stroke()}}
  }))
  const surface=new T.MeshLambertMaterial({map:flow,transparent:true,opacity:.74,depthWrite:false}),end=stream.length-1
  const river=new T.Mesh(ribbon(0,end,1.22,0,3.4),surface);river.receiveShadow=true
  const near=stream.findIndex(p=>p[1]>water.fall-1),spray=new T.MeshLambertMaterial({map:foam,transparent:true,opacity:.8,depthWrite:false})
  base.add(river,new T.Mesh(ribbon(near-1,near+7,.86,.012,1.6),spray))
  const tap=new T.Mesh(new T.PlaneGeometry(bridge.half*2,bridge.w),flat(0xffffff));tap.rotation.x=-half;tap.position.set(bridge.x,meadow.level+bridge.rise,bridge.z);tap.visible=false;base.add(tap)

  // Bridge, the long timber beside it and a flat stone at the water.
  put(k,'brook-bridge',bridge.x,meadow.level,bridge.z);k.shade(bridge.x,waterLevel(bridge.z)+.01,bridge.z,2.6,2.6)
  put(k,'brook-bench',bench.x,meadow.level,bench.z);k.shade(bench.x,meadow.level+.02,bench.z,1.3,4)
  g.block(bench.x,bench.z,.54,bench.length,.46,meadow.level)
  g.seat({x:bench.x,z:bench.z,dir:-half,kind:'角材の腰掛け',height:.46,capacity:bench.seats,spacing:1.04,forward:-.8})
  put(k,'brook-seatstone',shoreStone.x,meadow.level,shoreStone.z);g.round(shoreStone.x,shoreStone.z,.36,.3,meadow.level)
  g.seat({x:shoreStone.x,z:shoreStone.z,dir:-half,kind:'水辺の石',height:.29,forward:-.8})
  // Stones in the bed and along both banks, and tufts that hang over the edge.
  for(let i=3;i<end-1;i++){
    const [x,z]=stream[i],a=stream[i-1],l=Math.hypot(x-a[0],z-a[1]),nx=-(z-a[1])/l,nz=(x-a[0])/l,clear=Math.abs(z-bridge.z)<1.55&&Math.abs(x-bridge.x)<1.6
    if(z>-50.4||z< -77.4||clear)continue
    const side=i%2?1:-1,o=(1.1+.12*at(i,3.3))*side
    if(i%3!==1)put(k,'brook-stones-'+'abc'[i%3],x+nx*o,lawn(x+nx*o,z+nz*o)-.12,z+nz*o,i*1.7)
    if(i%4===0)put(k,'brook-stones-'+'cab'[i%3],x+nx*.45*side,waterLevel(z)-.09,z+nz*.45*side,i)
    for(const s of [-1,1]){const u=1.32*s,gx=x+nx*u,gz=z+nz*u;if((i+(s>0))%2===0&&Math.hypot(gx-shoreStone.x,gz-shoreStone.z)>.6)for(const n of ['春','夏'])put(seasonal[n][1],'brook-grass',gx,lawn(gx,gz)-.06,gz,i*.9)}
  }
  // Wells. The first has twelve folding stools and tall grass, the second flower beds.
  const pool=flat(0xffffff,{map:canvas(256,256,(c,w)=>{const p=c.createRadialGradient(w/2,w/2,4,w/2,w/2,w/2);p.addColorStop(0,'#b8fdff');p.addColorStop(.3,'#39e6f5');p.addColorStop(1,'#12b4d6');c.fillStyle=p;c.fillRect(0,0,w,w);c.strokeStyle='#d8ffff70';c.lineWidth=3;for(const r of [34,62,94]){c.beginPath();c.ellipse(w/2+4,w/2-3,r,r*.94,0,r*.1,4.6+r*.01);c.stroke()}})})
  const [a,b]=wells
  for(const {x,z} of wells){
    const y=lawn(x,z);put(k,'brook-well',x,y,z);k.shade(x,y+.01,z,3.7);g.round(x,z,wellSize.outer+.05,wellSize.height,y)
    k.add(new T.CircleGeometry(wellSize.inner+.03,28),pool,x,y+.43,z,1,1,1,-half);k.glow(x,y+.75,z,2.5,0x4fe8ff,.34);k.light(x,y+.03,z,5,5,0x5fe0ff,.2)
    put(seasonal.冬[1],'brook-well-snow',x,y,z)
  }
  for(let i=0;i<12;i++){
    const t=(i+.5)*Math.PI/6,x=a.x+wellSize.chairs*Math.sin(t),z=a.z+wellSize.chairs*Math.cos(t),y=lawn(x,z)
    put(k,'brook-stool',x,y,z,t);k.shade(x,y+.01,z,.8);g.round(x,z,.22,.44,y);g.seat({x,z,dir:t+Math.PI,kind:'折り畳み椅子',height:.42,forward:-.72})
  }
  for(let i=0;i<30;i++){
    const side=i%4,t=(Math.floor(i/4)+.5)/7.5*2-1,x=a.x+(side===0?3.75:side===1?-3.75:t*3.6),z=a.z+(side===2?3.7:side===3?-3.7:t*3.6)
    if(side===1&&Math.abs(z-a.z)<1.7)continue
    for(const n of ['春','夏'])put(seasonal[n][1],'brook-tall',x,lawn(x,z)-.02,z,i,1)
    put(seasonal.秋[1],i%3?'brook-tall':'brook-pampas',x,lawn(x,z)-.02,z,i,1,{'6fcf3a':'#c9a24a','4fae2c':'#a9803a','9be35c':'#dcbc68'})
    if(i%2)put(seasonal.冬[1],'brook-tall',x,lawn(x,z)-.35,z,i,1,{'6fcf3a':'#b9a980','4fae2c':'#9c8c68','9be35c':'#d8cfb4'})
  }
  for(const [sx,sz] of [[1,-1],[1,1],[-1,-1]]){
    const x=b.x+sx*3,z=b.z+sz*3,y=lawn(x,z);g.block(x,z,1.5,1.5,.4,y)
    k.ground(x,y+.035,z,1.75,1.75,label('　','#6b4a33','#6b4a33',20,false))
    for(let i=0;i<4;i++)k.box(x+(i<2?(i?.87:-.87):0),y+.07,z+(i<2?0:i===2?.87:-.87),i<2?.09:1.83,.14,i<2?1.83:.09,'#8a7252')
    for(let i=0;i<5;i++){const u=x+(i%3-1)*.5+(i>2?.25:0),v=z+(i>2?.34:-.36)
      for(const [n,colors] of [['春'],['夏',{f08a86:'#ff9f3a','6a5fe0':'#ff5f7a'}],['秋',{f08a86:'#c43a4a','6a5fe0':'#b86ad8',fffdf2:'#ffd66a'}],['冬',{'6a5fe0':'#7b6ad0',f08a86:'#e0566a'}]])if(n!=='冬'||i%2===0)put(seasonal[n][1],'brook-flowers',u,y+(n==='冬'?-.1:.02),v,i*1.3,1,colors)}
  }
  // Two trees of the original view. They take the colours of the town's trees.
  tree(town,g,cherry.x,lawn(cherry.x,cherry.z)-.03,cherry.z,1.75,true,.82,'sakura-a');tree(town,g,maple.x,lawn(maple.x,maple.z)-.03,maple.z,1.45,false,.72,'kunugi')
  // One tree of each other kind, clear of the paths, the wells and the way west.
  for(const [name,x,z,s,crown] of [['yanagi',-58.2,-72.6,1.2,.7],['shirakaba',-71.2,-74.3,1.25,.66],['shirakaba',-69.3,-74.9,1.05,.62],['momiji',-58.4,-53.4,1.05,.74],['matsu-a',-41.4,-63.1,1.1,.64],['ichou',-48.3,-74.7,1.2,.66]])tree(town,g,x,lawn(x,z)-.03,z,s,false,crown,name)
  // Slim cedars stand in front of the gymnasium and the back of the houses.
  for(let i=0;i<14;i++){
    const x=-38.75+.1*(i%2),z=-76.7+i*1.86,s=.95+.3*at(i,3.7);plant(town,i%3===1?'sugi-a':'hinoki',x,-.02,z,s*1.08,i%3===1?.72:1.02)
    g.overhead(x,z,1.9,1.9,6.2*s,.9)
  }
  // Flowers on the hill and the east bank.
  const clear=(x,z,m=1.5)=>fromStream(x,z)>m+.3&&!roads.some((r,n)=>r.some((p,i)=>{if(!i)return false;const [ax,az]=r[i-1],dx=p[0]-ax,dz=p[1]-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-dx*t,z-az-dz*t)<(n?1.15:1.6)}))&&wells.every(w=>Math.max(Math.abs(x-w.x),Math.abs(z-w.z))>4.2)&&[cherry,maple].every(t=>Math.hypot(x-t.x,z-t.z)>.7)&&fromSilo(x,z)>silo.out+.7&&Math.hypot(x-turbine.x,z-turbine.z)>1.4
  for(let i=0;i<150;i++){
    const x=meadow.x0+1+at(i,12.9)*(meadow.x1-meadow.x0-2),z=meadow.z0+1+at(i,78.2)*(meadow.z1-meadow.z0-3.4)
    if(!clear(x,z))continue
    const y=lawn(x,z)-.01,west=x<bridge.x
    if(i%3===0)put(seasonal.春[1],'brook-dandelion',x,y,z,i);else if(!west&&i%3===1)for(const n of ['春','夏'])put(seasonal[n][1],'brook-clover',x,y,z,i)
    if(i%3===2)put(seasonal.夏[1],'brook-grass',x,y,z,i,1.2)
    if(i%7===3)put(seasonal.秋[1],'brook-pampas',x,y-.05,z,i)
    if(i%5===2)put(seasonal.冬[1],'brook-grass',x,y-.08,z,i,1,{'7ab53a':'#b8a877','5f9a30':'#95865c','93c94a':'#d3c8a2'})
  }
  // Cosmos on the lower bank, by the road to the bridge.
  for(let i=0;i<34;i++){const x=-57.6-at(i,5.1)*6.4,z=-63.9+at(i,9.7)*1.9-(at(i,2.7)>.5?0:1.2);if(clear(x,z,1.2))put(seasonal.秋[1],'brook-cosmos',x,lawn(x,z)-.02,z,i)}
  const snow=seasonal.冬[1];put(snow,'brook-bridge-snow',bridge.x,meadow.level,bridge.z);put(snow,'brook-bench-snow',bench.x,meadow.level,bench.z)

  // Way in through the lane's fence, with a name board on the east post.
  for(const x of [gate.x0-.04,gate.x1+.04]){k.cyl(x,.95,gate.z,.075,1.9,'#8a5a34',8);k.cyl(x,1.93,gate.z,.1,.06,'#5e3f2a',8);g.round(x,gate.z,.08,1.3,0)}
  k.group(gate.x1+.04,1.3,gate.z+.1,0,()=>{k.box(0,0,0,.34,.98,.045,'#6f4a2a');k.plane(0,0,.026,.29,.92,flat(0xffffff,{map:canvas(116,368,(c,w,h)=>{c.fillStyle='#f3e6c6';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#24506a';c.font='bold 62px "HGP行書体","Yu Mincho","Hiragino Mincho ProN",serif';for(const [i,s] of [...'小川井戸'].entries())c.fillText(s,w/2,54+i*78+(i>1?14:0));c.fillStyle='#24506a80';c.fillRect(24,188,68,3)})}))})
  // Paper lamps like those in the lane.
  for(const [x,z] of [[-53.15,-52.7],[-53.35,-64.3],[-58.6,-60.4],[-48.6,-59.6],[-49.6,-70.8]]){
    const y=lawn(x,z);k.box(x,y+1.72,z,.2,.34,.2,'!#ffe2a4');for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.box(x+p*.105,y+1.72,z+q*.105,.03,.4,.03,'#3b2a20')
    k.box(x,y+1.94,z,.32,.05,.32,'#3b2a20');k.box(x,y+1.51,z,.26,.05,.26,'#3b2a20');k.box(x,y+.75,z,.07,1.5,.07,'#3b2a20')
    g.round(x,z,.06,1.3,y);k.glow(x,y+1.72,z,2.6,0xffc877,.5);k.light(x,y+.03,z,5,5,0xffcf8a,.42)
  }
  // Shrubs close the edges in front of the wood.
  for(let i=0;i<120;i++){
    const side=i%3,t=(Math.floor(i/3)+.2+.6*at(i,3.7))/40,o=at(i,9.3)**2*(side===2?.7:1.7),size=.6+.75*at(i,4.9),x=side===0?meadow.x0+(meadow.x1-meadow.x0)*t:side===1?meadow.x0-size*.8-.1-o:meadow.x1+size*.8+o,z=side===0?meadow.z0-size*.75-o:meadow.z0+(meadow.z1-meadow.z0)*t
    if(side===0&&fromStream(x,z)<1.9||fromSilo(x,z)<silo.out+size*1.1+.3)continue
    k.ball(x,lawn(x,z)+.14*size,z,size,size*(.55+.35*at(i,6.7))*(side===2?2.3:1),size*.85,town.needles[Math.floor(at(i,1.9)*3)])
  }
  for(let i=0;i<26;i++){const x=-75.5+i*1.42;if(x>gate.x0-.9&&x<gate.x1+.9||fromStream(x,-51)<1.5)continue;k.ball(x,lawn(x,-50.75)+.16,-50.72,.7,.4+.1*(i%3),.42,town.needles[i%3])}
  // The brook leaves through a dark stone mouth under the bushes.
  const [ox,oz]=stream.at(-2);k.group(ox,0,oz,-.35,()=>{k.box(0,.42,.45,2.9,.34,.5,'#7b7f84');for(const s of [-1,1])k.box(s*1.32,.1,.45,.34,.7,.52,'#6d7177');k.box(0,.1,.6,2.3,.5,.1,'#1b2226')})
  for(const kit of [k,...Object.values(seasonal).map(v=>v[1])])kit.finish()

  // Fireflies on summer nights, drifting low over the water and the wells.
  const count=64,spots=new Float32Array(count*3),glow=new T.PointsMaterial({map:lampTex,color:0xd8ff6a,size:.55,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
  const cloud=new T.BufferGeometry();cloud.setAttribute('position',new T.BufferAttribute(spots,3));const flies=new T.Points(cloud,glow);flies.frustumCulled=false;root.add(flies)
  let season,last=0
  return {floors:[floor,tap],get season(){return season},tick(time,now,night){
    if(now&&now!==season&&looks[now]){
      season=now;paintField(drawing.image.getContext('2d'),season);drawing.needsUpdate=true;surface.color.set(looks[season].water)
      for(const [n,[o]] of Object.entries(seasonal))o.visible=n===season
    }
    const dt=Math.min(.1,Math.max(0,time-last));last=time
    flow.offset.y=(flow.offset.y-dt*.2)%1;foam.offset.y=(foam.offset.y-dt*.85)%1
    glow.opacity=season==='夏'?smooth((night-.55)/.35)*(.72+.28*Math.sin(time*1.7)):0
    if(flies.visible=glow.opacity>.01){
      for(let i=0;i<count;i++){const p=i%4===3?[wells[i>>2&1].x,wells[i>>2&1].z]:stream[8+i*41%(end-22)],w=i%4===3?2.6:1.7;spots[i*3]=p[0]+w*Math.sin(time*.23+i*2.1)+.3*Math.sin(time*.9+i);spots[i*3+1]=.85+.55*Math.sin(time*.41+i*1.3)*Math.cos(i)+.4*at(i,3.1);spots[i*3+2]=p[1]+w*Math.cos(time*.19+i*1.7)}
      cloud.attributes.position.needsUpdate=true
    }
  }}
}
