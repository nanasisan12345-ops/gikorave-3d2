// Rooms laid out after the original Gikopoi floor plans. The original drawings
// are not embedded. Fittings come from tools/blender/{konbini,gyudon,yojouhan}.py.
import {T,half,flat,canvas,label} from './art.js'
import {enclosure,furnish} from './furnish.js'
import {outlook} from './shop-fitout.js'

const library=typeof embeddedOrigin==='undefined'?null:embeddedOrigin
const isMarker=c=>typeof c==='number'&&c>>16>250&&(c>>8&255)<6&&(c&255)>250
function place(k,name,x,y,z,yaw=0,tint){
  const parts=library?.[name]
  if(!parts)return
  k.group(x,y,z,yaw,()=>k.model(tint?parts.map(p=>isMarker(p.color)?{...p,color:tint}:p):parts))
}
// Matte paint with only a faint falloff. No dark bands at the ceiling or floor.
function paint(color,mottle='#ffffff'){
  return flat(0xffffff,{map:canvas(256,256,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h)
    const wash=c.createLinearGradient(0,0,0,h)
    for(const [y,a] of [[0,'#fff6e222'],[.55,'#fff6e200'],[1,'#3a1f1a24']])wash.addColorStop(y,a)
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    for(let i=0;i<900;i++){
      c.fillStyle=i%2?mottle+'0d':'#4c322a0b'
      c.fillRect(i*37.13%w,(i*61.7+i*i*.013)%h,2,1)
    }
  })})
}
function flooring(color,line,w,d,cell,shine){
  const map=canvas(256,256,(c,s)=>{
    c.fillStyle=color;c.fillRect(0,0,s,s)
    if(shine){
      const g=c.createLinearGradient(0,0,s,s)
      for(const [a,b] of [[0,'#ffffff00'],[.45,shine],[.62,'#ffffff22'],[1,'#ffffff00']])g.addColorStop(a,b)
      c.fillStyle=g;c.fillRect(0,0,s,s)
    }
    for(let i=0;i<420;i++){c.fillStyle=i%2?'#ffffff16':'#5f49400d';c.fillRect(i*53.7%s,i*i*.71%s,2,2)}
    c.strokeStyle=line;c.lineWidth=2;c.strokeRect(0,0,s,s)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(w/cell,d/cell)
  return new T.MeshLambertMaterial({map})
}
// Walls are single-sided and run on past the entrance, so the trailing camera
// sees one continuous room instead of the dark backing around it.
const beyond=9, tall=7
function wallRun(k,mat,a,b,edge,y0=0,y1=tall){
  k.plane((a+b)/2,(y0+y1)/2,edge,b-a,y1-y0,mat)
}
// Solid wall with one opening: [centre, bottom, width, height].
function pierced(k,mat,a,b,edge,[u,v,w,h]){
  wallRun(k,mat,a,u-w/2,edge)
  wallRun(k,mat,u+w/2,b,edge)
  if(v>0)wallRun(k,mat,u-w/2,u+w/2,edge,0,v)
  wallRun(k,mat,u-w/2,u+w/2,edge,v+h)
}
function runOn(p,wide,color,line,cell,shine){
  // The same floor grid continues underneath the camera.
  const m=flooring(color,line,wide,beyond,cell,shine)
  p.k.ground(0,-.006,p.Z+beyond/2,wide,beyond,m)
}
// Seen after turning round. Only inward faces, so it never blocks the entry view.
function glassFront(p,{frame,wall,band,trim,updates,text}){
  const {k,X,Z}=p,edge=flat(frame),face=paint(wall)
  const glass=flat('#cfe8f4',{transparent:true,opacity:.16,depthWrite:false})
  k.group(0,0,0,Math.PI,()=>{
    const e=-Z,open=X-.7
    wallRun(k,face,-X,-open,e);wallRun(k,face,open,X,e)
    wallRun(k,face,-open,open,e,2.72)
    for(const s of [-1,1])wallRun(k,flat(band),s>0?1.25:-open,s>0?open:-1.25,e+.004,0,.5)
    k.group(0,0,e,0,()=>outlook(p,0,false,updates))
    k.plane(0,1.36,e+.02,2*open,2.72,glass)
    const bar=(x,y,w,h,d=.05)=>k.plane(x,y,e+d,w,h,edge)
    bar(0,2.72,2*open+.1,.12);bar(0,2.36,2*open,.07)
    for(const s of [-1,1]){
      bar(s*open,1.36,.1,2.72)
      bar(s*(open+1.25)/2,1.42,.07,1.95)
      bar(s*(open+1.25)/2,.5,open-1.25,.08)
      bar(s*1.22,1.2,.11,2.36,.07)
      bar(s*.05,1.2,.075,2.3,.09);bar(s*1.12,1.2,.075,2.3,.09)
      bar(s*.6,.08,1.1,.12,.09);bar(s*.6,2.3,1.1,.08,.09)
      k.plane(s*.6,1.12,e+.1,1.02,.045,flat(trim));k.plane(s*.6,1.05,e+.1,1.02,.03,flat('#fff7e4'))
      k.plane(s*.13,1.06,e+.12,.045,.42,flat('#4b535a'))
    }
    k.plane(0,2.54,e+.1,1.06,.27,label(text,'#fffbe8','#2c7a52'))
  })
}
function ceiling(p,h,mat){p.k.plane(0,h,beyond/2,2*p.X,2*p.Z+beyond,mat,0,half)}
// Built in room coordinates. Heights stay below the camera test, so shelves
// block walking without making the view jump.
const solid=(p,x,z,w,d,h=1.3)=>p.g.block(x,z-90,w,d,Math.min(h,1.35))

/* ---------------------------------------------------------------- konbini */
const snack=['#e2574c','#f2c14e','#5f9c56','#d97a2b','#7c4a9c','#3f7fb8','#e98fa8','#8a4a2a']
function konbini(p,updates){
  const {k,X,Z,box,cyl,ball,tag}=p,h=3.9
  enclosure(k,X,Z)
  runOn(p,2*X,'#e6d3bf','#d9ab78',1.5,'#ffffff4a')
  const cream=paint('#fde4bd'),tan=paint('#b89a7b'),brown=paint('#5b341e'),lilac=paint('#ddcff6')
  const inner=-5.1,recess=-1.75
  wallRun(k,cream,-X,X,-Z)
  // Left side: washroom block in front, entrance recess behind it.
  k.group(0,0,0,half,()=>{
    const side=(mat,a,b,edge,y0,y1)=>wallRun(k,mat,a,b,edge,y0,y1)
    // Local X runs towards -Z on this wall.
    for(const [mat,y0,y1] of [[tan,0,2.62],[brown,2.62,tall]]){
      side(mat,-Z-beyond,-2.15,inner,y0,y1)
      side(mat,-.72,-recess,inner,y0,y1)
      side(mat,-recess,Z,-X,y0===0?2.62:y0,y1)
    }
    side(tan,-2.15,-.72,inner,2.3,2.62);side(brown,-2.15,-.72,inner,2.62,tall)
    side(lilac,-recess,2.2,-X,0,2.62)
    side(lilac,4.44,Z,-X,0,2.62)
    k.group(0,0,-X,0,()=>outlook(p,0,false,updates))
  })
  // Lit washroom lobby. The vanity stands at its far end.
  const lit=paint('#f3cf72')
  k.plane(-X,1.3,1.43,1.44,2.6,lit,half)
  k.plane((inner-X)/2,1.3,.72,1.4,2.6,lit)
  k.plane((inner-X)/2,1.3,2.15,1.4,2.6,lit,Math.PI)
  k.plane((inner-X)/2,2.3,1.43,1.4,1.44,paint('#ffe9ab'),0,half)
  k.plane((inner-X)/2,1.3,recess,1.4,2.62,lilac,Math.PI)
  k.plane((inner-X)/2,4.8,recess,1.4,4.4,brown,Math.PI)
  for(const z of [.72,2.15])box(inner,1.15,z,.13,2.3,.09,'#7b5b42')
  box(inner,2.32,1.43,.13,.09,1.52,'#7b5b42')
  place(k,'konbini-vanity',-5.85,0,1.0,0)
  k.glow(-5.7,1.9,1.4,2.1,0xffd27a,.4)
  // Raised pictograms above the opening.
  for(const s of [-1,1]){
    const z=1.43+s*.13
    ball(inner+.04,2.66,z,.024,.045,.045,'#ffffff',1)
    k.cyl(inner+.04,2.5,z,s<0?.035:.075,.2,'#ffffff',3,s<0?.075:.03)
  }
  place(k,'konbini-entry',-X+.09,0,-3.32,half)
  place(k,'konbini-baskets',-5.98,0,-5.1,.25)
  box(-X+.1,2.86,-3.32,.09,.3,.62,'#f7fbf6');tag('非常口',-X+.151,2.86,-3.32,.56,.23,'#1f8a55','#ffffff',half)
  k.group(-X+.12,3.32,-3.9,half+.5,()=>{
    box(0,0,.13,.2,.17,.4,'#4a4a50');box(0,.0,.35,.13,.12,.05,'#17171b');k.beam([0,.05,.02],[0,.24,-.12],.05,'#4a4a50')
  })
  // Back wall niche line, coffee, staff counter and tills.
  box(.2,2.72,-Z+.04,13,.05,.07,'#e7c791')
  place(k,'konbini-coffee',-3.36,0,-5.53)
  place(k,'konbini-staff',2.35,0,-5.62)
  place(k,'konbini-till',1.96,0,-3.5)
  box(-1.52,.44,-4.55,.3,.88,1.2,'#fff6d8');box(-1.52,.92,-4.55,.36,.085,1.24,'#5a4640')
  box(6.05,.52,-3.42,.8,.66,.05,'#d9a86c');box(6.05,.52,-3.39,.66,.5,.02,'#c08a4c')
  for(const s of [-1,1])box(6.05+s*.42,.5,-3.42,.06,1,.09,'#a9b0b6')
  // Centre gondola: bags on hooks, cartons, flat packs, noodles on top.
  const gx=-.78,gz=2.2
  place(k,'konbini-gondola',gx,0,gz)
  for(const s of [-1,1])for(let i=0;i<12;i++){
    const z=gz-1.6+i*.291,yaw=s*half,j=Math.floor(i/3)
    if(s>0){
      for(let n=0;n<2;n++)place(k,'goods-bag',gx+.2+n*.14,.99,z,yaw,snack[(j*2+n*0+1)%8])
      place(k,'goods-carton',gx+.34,.638,z,yaw,snack[(j+5)%8]);place(k,'goods-carton',gx+.18,.638,z,yaw,snack[(j+5)%8])
      if(i%2===0)place(k,'goods-flat',gx+.36,.253,z+.14,yaw,['#2f86d6','#e57e2a','#a7abb0','#d7d667','#7d3b9c','#d64545'][i/2])
    }else{
      place(k,'goods-cup',gx-.22,.998,z,yaw,snack[(j*3)%8]);place(k,'goods-cup',gx-.41,.998,z,yaw,snack[(j*3)%8])
      place(k,'goods-cup',gx-.3,.638,z,yaw,snack[(j*3+4)%8]);place(k,'goods-cup',gx-.5,.638,z,yaw,snack[(j*3+4)%8])
      if(i%2===0)place(k,'goods-flat',gx-.36,.253,z+.14,yaw,snack[(i+3)%8])
    }
  }
  for(let i=0;i<14;i++)for(let n=0;n<3;n++)
    place(k,'goods-cup',gx+(n-1)*.25,1.418,gz-1.63+i*.251,half,['#d9a92e','#d9a92e','#3a6fc0','#4d9a78','#e08a8a'][Math.floor(i/3)])
  // Chilled case against the washroom wall.
  const cz=4.42
  place(k,'konbini-cooler',inner+.63,0,cz,half)
  const cx=inner+.63
  for(let i=0;i<12;i++){
    const z=cz-1.2+i*.218,g=Math.floor(i/3)
    for(let n=0;n<3;n++){
      place(k,'goods-can',cx-.18+n*.15,1.296,z,half,['#e7e4d8','#8fc64a','#f0cf3a','#dfe9ec'][g])
      place(k,'goods-bottle',cx-.14+n*.16,.876,z,half,['#6b3b1e','#1f2a24','#78c23c','#e88cb0'][g])
    }
  }
  for(let i=0;i<4;i++){
    place(k,'goods-bento',cx+.27,.436,cz-1.12+i*.4,half,snack[i%4])
    place(k,'goods-bento',cx-.06,.436,cz-1.12+i*.4,half,snack[(i+3)%8])
  }
  for(let i=0;i<4;i++)for(let n=0;n<2;n++)place(k,'goods-onigiri',cx+.33-n*.2,.436,cz+.42+i*.2,half,snack[(i+n)%8])
  for(let i=0;i<2;i++)place(k,'goods-milk',cx-.12,.436,cz+.5+i*.2,half,'#3f7fb8')
  // Nine freezer baskets.
  const fx=3.62,fz=3.02
  place(k,'konbini-chest',fx,0,fz)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const n=(a+1)*3+b+1,u=fx+a*.72,v=fz+b*.63,c=['#8e1f2a','#e8d9c0','#b99268','#3fb6de','#c9ccd2','#e9e4f2','#b7d336','#d8434a','#d9483b'][n]
    if(n%2)for(const s of [-1,1])for(const t of [-1,1])place(k,'goods-icecup',u+s*.15,.54,v+t*.14,0,c)
    else for(let i=-2;i<=2;i++)place(k,'goods-icebar',u+i*.125,.54+.01*(i%2),v+.03*(i%2),.08*i,c)
  }
  // Street window and magazines on the wall missing from the original view.
  k.group(0,0,0,-half,()=>{
    const hole=[2.35,1.12,4.5,1.62]
    pierced(k,cream,-Z,Z+beyond,-X,hole)
    k.group(0,0,-X,0,()=>outlook(p,0,false,updates))
    k.plane(hole[0],hole[1]+.81,-X+.02,hole[2],hole[3],flat('#cfe8f4',{transparent:true,opacity:.14,depthWrite:false}))
    for(const u of [-1,-.33,.33,1])box(hole[0]+u*2.25,1.93,-X+.05,.08,1.7,.12,'#b8bec6')
    for(const y of [1.12,2.74])box(hole[0],y,-X+.05,4.6,.09,.14,'#b8bec6')
    box(hole[0],1.06,-X+.1,4.7,.05,.24,'#e9d4ac')
  })
  place(k,'konbini-rack',X-.27,0,2.35,-half)
  // Skirting and continuous ceiling fittings.
  box(X-.03,.07,0,.05,.14,2*Z,'#8d7663')
  ceiling(p,h,paint('#f6efe3'))
  for(const x of [-3.2,.6,4.4])for(const z of [-3.9,-.4,3.1]){
    box(x,h-.05,z,.5,.09,2.5,'#e6e4df');for(const s of [-1,1])box(x+s*.12,h-.11,z,.09,.05,2.36,'!#fffdf2')
    k.light(x,0,z,3.6,4.4,0xfff0d2,.07)
  }
  // The extractor is ducted into the ceiling.
  box(5.45,3.38,-5.66,.62,1.1,.46,'#b9c0c6');for(const y of [2.95,3.45])box(5.45,y,-5.66,.67,.05,.51,'#d3d8dc')
  // Lit hot food boards over the tills: shallow boxes with a turned-back rim.
  box(1.1,3.22,-Z+.1,6.3,.76,.16,'#7b5b42')
  k.plane(1.1,3.22,-Z+.19,6.12,.62,new T.MeshBasicMaterial({map:canvas(1536,156,(c,w,h)=>{
    const boards=[['淹れたてコーヒー','#fff1d2','#6b3b1e'],['ほかほか中華まん','#ffe3a0','#a63a1d'],['揚げたてチキン','#ffd08a','#8c2f14'],['おにぎり 毎日入荷','#e4f0cf','#2f6a45']]
    boards.forEach(([word,bg,fg],i)=>{
      const x=i*w/4;c.fillStyle=bg;c.fillRect(x+3,0,w/4-6,h)
      c.fillStyle=fg+'22';c.fillRect(x+3,h*.76,w/4-6,h*.24)
      c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
      c.font='800 42px "Yu Gothic",Meiryo,sans-serif';c.fillText(word,x+w/8,h*.44,w/4-34)
    })
  })}))
  for(let i=-2;i<=2;i++)box(1.1+i*1.53,3.22,-Z+.2,.05,.7,.05,'#5b341e')
  glassFront(p,{frame:'#b8bec6',wall:'#fde4bd',band:'#b89a7b',trim:'#ed8751',updates,text:'出 口'})
  // Contact shade and walking limits.
  for(const [x,z,w,d,y] of [[gx,gz,1.44,3.84,1.35],[inner+.63,cz,1.26,2.76,1.35],[fx,fz,2.46,2.2,.76],[1.96,-3.5,7.38,1,.96],
    [2.35,-5.62,8.3,.78,1.35],[-3.36,-5.53,2.7,.92,1.35],[-1.52,-4.55,.36,1.3,.96],[6.05,-3.42,.9,.12,1],[X-.27,2.35,.52,4.2,1.05],[-5.98,-5.1,.6,.6,1.1]]){
    k.shade(x,0,z,w*1.24+.3,d*1.18+.3);solid(p,x,z,w,d,y)
  }
  // Washroom partitions.
  solid(p,-5.8,-.52,1.4,2.46);solid(p,-5.8,4.1,1.4,3.86);solid(p,-5.85,.98,1.2,.54,.9)
}

/* --------------------------------------------------------------- yoshinoya */
function strips(words,bg,fg){
  // Vertical paper menu slips share one texture.
  return flat(0xffffff,{map:canvas(1024,256,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    const step=w/words.length
    c.textAlign='center';c.textBaseline='middle'
    words.forEach((word,i)=>{
      const x=(i+.5)*step
      c.fillStyle='#8a451c55';c.fillRect(x-31,13,70,h-18)
      c.fillStyle='#fff7e3';c.fillRect(x-36,8,70,h-20)
      const chars=[...word],size=Math.min(50,214/chars.length)
      c.fillStyle=fg;c.font='900 '+size+'px "Yu Mincho","Yu Gothic",Meiryo,serif'
      chars.forEach((ch,j)=>c.fillText(ch,x-1,h/2-2+(j-(chars.length-1)/2)*size*1.03))
    })
  })})
}
function gyudon(p,updates){
  const {k,g,X,Z,box,cyl,tag}=p,h=4,front=-3.3
  enclosure(k,X,Z)
  runOn(p,2*X,'#bdbdbe','#9c9ca0',1.4,'#ffffff30')
  const cream=paint('#ffe7cd'),peach=paint('#ffdcb9'),orange=paint('#ea8d38'),deep=paint('#e0762a')
  const bandTop=.92
  // Dining side walls with the orange dado of the original.
  for(const s of [-1,1])k.group(0,0,0,-s*half,()=>{
    const a=s>0?front:-Z-beyond,b=s>0?Z+beyond:-front
    if(s>0)wallRun(k,cream,a,b,-X)
    else{
      const hole=[-1.6,1.25,6.4,1.7]
      pierced(k,cream,a,b,-X,hole)
      k.group(0,0,-X,0,()=>outlook(p,0,false,updates))
      k.plane(hole[0],2.1,-X+.02,6.4,1.7,flat('#cfe8f4',{transparent:true,opacity:.14,depthWrite:false}))
      for(let i=-2;i<=2;i++)box(hole[0]+i*1.6,2.1,-X+.05,.09,1.78,.13,'#a85a26')
      for(const y of [1.25,2.95])box(hole[0],y,-X+.05,6.55,.1,.16,'#a85a26')
    }
    wallRun(k,orange,a,b,-X+.012,0,bandTop)
    box((a+b)/2,bandTop,-X+.03,b-a,.06,.07,'#c9681f')
  })
  // Partition between the guests and the kitchen, open above the pass.
  const lx=-3.04,rx=4.25,cw=1.82
  for(const [a,b] of [[-X,lx-cw],[rx+cw,X]]){
    wallRun(k,cream,a,b,front);wallRun(k,orange,a,b,front+.012,0,bandTop)
    box((a+b)/2,bandTop,front+.03,b-a,.06,.07,'#c9681f')
    solid(p,(a+b)/2,front-.1,b-a,.2)
  }
  box(lx-cw+.05,h/2,front-.05,.1,h,.12,'#f3cfa6');box(rx+cw-.05,h/2,front-.05,.1,h,.12,'#f3cfa6')
  k.plane(lx-cw,3.5,-5.4,4.3,tall,peach,half)
  k.plane(rx+cw,3.5,-5.4,4.3,tall,peach,-half)
  wallRun(k,peach,lx-cw,rx+cw,-Z);wallRun(k,deep,lx-cw,rx+cw,-Z+.01,0,bandTop)
  // The tall cream block behind the right-hand counter.
  box(rx,h/2,-5.02,2*cw-.1,h,1.3,'#ffe2c2')
  k.plane(rx,bandTop/2,-4.36,2*cw-.1,bandTop,deep);box(rx,bandTop,-4.35,2*cw-.1,.06,.05,'#c9681f')
  k.group(rx+.95,2.5,-4.34,0,()=>{
    cyl(0,0,0,.33,.06,'#8a4a22',20,.33,half);cyl(0,0,.035,.285,.03,'#fffaf0',20,.285,half)
    for(let i=0;i<12;i++)box(.235*Math.sin(i*Math.PI/6),.235*Math.cos(i*Math.PI/6),.06,.018,i%3?.03:.06,.008,'#3a2a24',0,0,-i*Math.PI/6)
    k.beam([0,0,.07],[.1,.1,.07],.022,'#3a2a24');k.beam([0,0,.075],[-.03,.2,.075],.016,'#3a2a24')
  })
  // Pass counter and its menu fascia.
  const pa=lx+cw,pb=rx-cw,pm=(pa+pb)/2
  box(pm,.55,front,pb-pa,1.1,.16,'#e0762a');box(pm,1.13,front,pb-pa+.06,.07,.42,'#ffe9cf')
  for(let i=1;i<4;i++)box(pa+i*(pb-pa)/4,.55,front+.085,.02,1.02,.012,'#b9591a')
  solid(p,pm,front,pb-pa,.3,1.15)
  box((lx-cw+pb)/2,3.52,front,pb-lx+cw,.98,.24,'#e58432')
  box((lx-cw+pb)/2,3.02,front+.02,pb-lx+cw,.07,.3,'#b9591a')
  k.plane((lx-cw+pb)/2,3.5,front+.135,6.6,.8,strips(['牛丼','並盛','大盛','特盛','ねぎだく','ぎょく','みそ汁','お新香'],'#e58432','#7a2d12'))
  for(let i=0;i<9;i++)box((lx-cw+pb)/2-3.3+i*.825,3.5,front+.15,.03,.84,.03,'#8f4315')
  place(k,'gyudon-kitchen',-1.25,0,-Z+.5)
  place(k,'gyudon-fridge',2.95,0,-Z+.42)
  solid(p,-1.25,-Z+.5,6.6,.9);solid(p,2.95,-Z+.42,1.5,.76);solid(p,rx,-5.02,2*cw-.1,1.3)
  k.light(-1.2,0,-5.2,7,3.6,0xffe3b8,.4)
  // Two U counters, thirteen stools at each.
  function stool(x,z,dir){
    k.shade(x,0,z,.95,.95)
    if(library)place(k,'gyudon-stool',x,0,z)
    else cyl(x,.31,z,.28,.62,'#d3131c')
    g.block(x,z-90,.44,.44,.62)
    g.seat({x,z:z-90,dir,kind:'スツール',height:.63,forward:-.72})
  }
  for(const cx of [lx,rx]){
    place(k,'gyudon-counter',cx,0,front)
    k.ground(cx,.012,.3,1.9,7.3,flat('#8b8b90'))
    for(const s of [-1,1]){
      solid(p,cx+s*1.35,.8,.96,8.2,1)
      for(let i=0;i<5;i++)stool(cx+s*2.3,-2.1+i*1.26,-s*half)
      for(let i=0;i<3;i++)place(k,'gyudon-set',cx+s*1.17,1,-1.45+i*1.9,s*half)
      for(let i=0;i<5;i++)if((i+(s>0?1:0))%2===0)place(k,'gyudon-tea',cx+s*1.5,1,-1.86+i*1.26)
    }
    solid(p,cx,4.42,1.8,.96,1)
    for(let i=-1;i<=1;i++)stool(cx+i*1.02,5.38,Math.PI)
    place(k,'gyudon-set',cx,1,4.3)
    // A few trays waiting on the counter.
    for(const [u,v] of [[-1.5,.62],[1.48,1.95]]){place(k,'gyudon-bowl',cx+u,1,v);box(cx+u*.98,1.006,v,.36,.012,.44,'#5b2c18')}
  }
  // Poster panels: the bowls are modelled, not printed.
  function poster(x,y,z,dir,text){
    k.group(x,y,z,dir,()=>{
      box(0,0,.03,1.18,1.62,.06,'#a85a26');box(0,0,.066,1.06,1.5,.02,'#f08a2c');box(0,-.52,.08,1.06,.34,.012,'#fff4dc')
      k.group(0,-.18,.13,0,()=>{k.frame.multiply(new T.Matrix4().makeRotationX(.95));k.frame.scale(new T.Vector3(1.9,1.35,1.9));if(library)k.model(library['gyudon-bowl'])})
      tag(text,0,.48,.085,.92,.36,'transparent','#fff8e4');tag('あつあつ',0,-.53,.09,.7,.22,'transparent','#a0381a')
    })
  }
  poster(-6.7,2.15,front+.02,0,'牛 丼')
  poster(X-.02,2.1,4.4,-half,'大 盛')
  // Long orange menu board on the right wall.
  k.group(X-.02,2.15,0,-half,()=>{
    box(0,0,.03,4.7,1.3,.07,'#a85a26');box(0,0,.07,4.56,1.16,.02,'#e98f3b')
    k.plane(0,0,.085,4.5,1.1,strips(['ギョク','ねぎだく','大盛り','つゆだく','牛鮭定食','納豆定食'],'#e98f3b','#5a2412'))
    for(const u of [-2,2])for(const y of [.5,-.5])k.ball(u*1.08,y,.09,.035,.035,.03,'#ffe0a0')
  })
  ceiling(p,h,paint('#f8ecd9'))
  for(const x of [-6.6,-3.04,.6,4.25,7.2])for(const z of [-1.6,1.6,4.8]){
    cyl(x,h-.03,z,.2,.07,'#d9c6a8',14);cyl(x,h-.075,z,.15,.03,'!#fff3d2',14)
    k.light(x,0,z,2.9,2.9,0xffd9a0,.22)
  }
  k.group(.6,h-.03,-.1,0,()=>{box(0,0,0,1.3,.07,1.3,'#efe6d6');box(0,-.04,0,.8,.02,.8,'#cfc7b8');for(const s of [-1,1]){box(s*.55,-.045,0,.07,.02,.9,'#a59d90');box(0,-.045,s*.55,.9,.02,.07,'#a59d90')}})
  glassFront(p,{frame:'#a85a26',wall:'#ffe7cd',band:'#ea8d38',trim:'#ea8d38',updates,text:'出 口'})
}

/* ---------------------------------------------------------------- yojouhan */
function yojouhan(p,updates){
  const {k,g,X,Z,box,tag,cyl}=p,h=3.3
  enclosure(k,X,Z)
  const wall=paint('#dcb486','#fff1d0'),post='#8a6238'
  const straw=canvas(128,128,c=>{
    c.fillStyle='#b5ad6c';c.fillRect(0,0,128,128)
    for(let i=0;i<128;i+=3){c.fillStyle=i%2?'#a59d5c':'#c1b97a';c.fillRect(0,i,128,1)}
    for(let i=0;i<220;i++){c.fillStyle=i%2?'#8f8a4e22':'#d9d29822';c.fillRect(i*31.7%128,i*17.3%128,11,1)}
  })
  straw.wrapS=straw.wrapT=T.RepeatWrapping;straw.repeat.set(1,2)
  const mat=new T.MeshLambertMaterial({map:straw}),hem='#4f636b',u=8/3
  function tatami(x,z,w,d){
    // The weave runs across each mat; cloth borders follow its long edges.
    box(x,.012,z,w-.012,.024,d-.012,'#8f8850')
    if(w>=d)k.plane(x,.026,z,w-.02,d-.02,mat,0,-half)
    else k.plane(x,.026,z,d-.02,w-.02,mat,0,-half,half)
    for(const s of [-1,1])w>=d?box(x,.027,z+s*(d/2-.055),w-.02,.008,.095,hem):box(x+s*(w/2-.055),.027,z,.095,.008,d-.02,hem)
  }
  tatami(-u/2,-u,2*u,u);tatami(u,-u/2,u,2*u);tatami(u/2,u,2*u,u);tatami(-u,u/2,u,2*u);tatami(0,0,u,u)
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)tatami(i*u,Z+u+j*2*u,u,2*u)
  // Plaster walls with exposed corner posts and a picture rail.
  const wz=1.3,hole=[-wz,1.46,2.3,1.12]
  wallRun(k,wall,-X,X,-Z)
  k.group(0,0,0,half,()=>{
    pierced(k,wall,-Z-beyond,Z,-X,hole)
    k.group(0,0,-X,0,()=>outlook(p,0,false,updates))
    k.plane(hole[0],2.02,-X+.01,2.3,1.12,flat('#dff1f5',{transparent:true,opacity:.2,depthWrite:false}))
  })
  k.group(0,0,0,-half,()=>wallRun(k,wall,-Z,Z+beyond,-X))
  place(k,'yojouhan-sash',-X+.07,2.02,wz,half)
  for(const [x,z] of [[-X+.05,-Z+.05],[X-.05,-Z+.05]])box(x,h/2,z,.13,h,.13,post)
  box(0,h-.05,-Z+.05,2*X,.11,.1,post)
  for(const s of [-1,1])box(s*(X-.05),h-.05,beyond/2,.1,.11,2*Z+beyond,post)
  box(2.0,.05,-Z+.03,1.4,.1,.05,post);box(X-.03,.05,0,.05,.1,2*Z,post)
  // Boarded ceiling with slim battens.
  ceiling(p,h,paint('#a9804f'))
  // Downward faces only: a raised camera must not see them floating.
  for(let i=-4;i<=4;i++)k.plane(i*.9,h-.02,beyond/2,.05,2*Z+beyond,flat('#7d5a34'),0,half)
  // Left run: refrigerator, low cupboard and everything standing on it.
  const top=.967
  place(k,'yojouhan-fridge',-3.42,0,3.36,half)
  place(k,'yojouhan-lowboard',-3.44,0,.03,half)
  place(k,'yojouhan-aloe',-3.42,top,2.22)
  place(k,'yojouhan-small',-3.3,top,.5,half)
  place(k,'yojouhan-flask',-3.32,top,-.12,half)
  place(k,'yojouhan-radio',-3.55,top,-1.08,half-.12)
  // Back run: television across the corner, console, record shelves.
  place(k,'yojouhan-drawers',-1.36,0,-3.41)
  place(k,'yojouhan-tv',-3.2,top,-3.14,.72)
  place(k,'yojouhan-console',-1.62,top,-3.42)
  place(k,'yojouhan-records',.08,top,-3.62);place(k,'yojouhan-records',.89,top,-3.62)
  for(const [a,b] of [[[-2.72,1.03,-3.3],[-2.2,.985,-3.55]],[[-2.2,.985,-3.55],[-1.87,1.02,-3.5]]])k.beam(a,b,.018,'#2a2829')
  place(k,'yojouhan-calendar',1.95,1.95,-Z+.03)
  place(k,'yojouhan-door',3.12,0,-Z+.05)
  // Pennants near the corner, slightly crooked.
  for(const [name,y,z,c,r] of [['BAR GIKO',2.86,-2.72,'#8d1f2d',.09],['ぎこっぽい',2.34,-2.86,'#27408b',-.07]])
    k.group(-X+.03,y,z,half,()=>{
      k.frame.multiply(new T.Matrix4().makeRotationZ(r))
      place(k,'yojouhan-pennant',0,0,0,0,c)
      k.plane(-.2,0,.055,.5,.17,label(name,'#ffd95e','transparent',64))
    })
  // Kotatsu, plugged into the wall by its red cord.
  const cx=1.33,cz=1.33
  k.shade(cx,.03,cz,3.5,3.5)
  place(k,'yojouhan-kotatsu',cx,.03,cz)
  solid(p,cx,cz,1.72,1.72,.56)
  box(1.6,.42,-Z+.03,.2,.3,.03,'#f3ead6');box(1.6,.42,-Z+.075,.09,.09,.07,'#c4151d')
  const cord=[[1.6,.4,-3.9],[1.62,.1,-3.72],[1.7,.045,-3.2],[1.86,.045,-2.3],[1.74,.045,-1.3],[1.52,.045,-.5],[1.42,.06,.1]]
  for(let i=1;i<cord.length;i++)k.beam(cord[i-1],cord[i],.026,i%2?'#b3161e':'#8f1118')
  const near=1.86
  for(const [x,z,dir] of [[cx+near,2,-half],[cx+near,.67,-half],[.67,cz+near,Math.PI],[2,cz+near,Math.PI],[.67,cz-near,0],[2,cz-near,0],
    [cx-near,.67,half],[cx-near,2,half],[cx-near,cz-near,half/2]]){
    k.group(x,.03,z,dir,()=>{
      k.shade(0,0,0,1.05,1.05)
      box(0,.045,0,.72,.07,.7,'#7a4b52');box(0,.082,0,.6,.02,.58,'#8d5a60');k.ball(0,.093,0,.035,.012,.035,'#e8c98a')
    })
    g.seat({x,z:z-90,dir,kind:'こたつ',height:.12,forward:0})
  }
  place(k,'yojouhan-lamp',.3,h-.64,.4)
  k.glow(.3,h-.78,.4,2.4,0xffd79a,.4);k.light(.6,.03,.8,6,6,0xffc98a,.34)
  // Behind the entrance: sliding closet doors, one of them left ajar.
  k.group(0,0,0,Math.PI,()=>{
    const e=-Z
    wallRun(k,wall,-X,X,e)
    const edge=flat('#5b3b22'),paper=paint('#efe3c6'),dim=flat('#3c2c26')
    k.plane(0,1.22,e+.02,5.4,2.5,edge);k.plane(0,1.2,e+.03,5.16,2.3,dim)
    for(const [x,d] of [[-1.72,.05],[-.1,.07],[1.42,.05]]){
      k.plane(x,1.2,e+d,1.76,2.3,edge);k.plane(x,1.2,e+d+.006,1.64,2.18,paper)
      k.plane(x+.66,1.12,e+d+.012,.1,.16,edge)
      for(let j=0;j<3;j++)k.plane(x-.4+j*.36,.55+.09*j,e+d+.01,.3,.05,flat('#c9b27c'))
    }
    for(let j=0;j<4;j++)k.plane(2.44,.3+j*.17,e+.045,.24,.15,flat(['#c06a5a','#6e8fb0','#d9cba4','#7e9a6a'][j]))
  })
  for(const [x,z,w,d,y] of [[-3.42,3.36,1.16,1.24,1.35],[-3.44,.03,1.14,5.42,1],[-1.36,-3.41,5.34,1.2,1.35]]){k.shade(x,.03,z,w*1.2+.2,d*1.12+.2);solid(p,x,z,w,d,y)}
}

const sets={
  8:{shell:konbini,floor:['#e6d3bf','#d9ab78',1.5,'#ffffff4a'],start:{x:1.22,z:4.6},links:[{index:-1,x:-5.55,z:-3.32,dir:half,label:'外に出る'}]},
  19:{shell:gyudon,floor:['#bdbdbe','#9c9ca0',1.4,'#ffffff30'],start:{x:.6,z:6.3}},
  20:{shell:yojouhan,floor:['#8f8850','#8f8850',4],start:{x:-1.35,z:2.75},zoom:[6.1,6.3],links:[{index:-1,x:3.12,z:-2.95,dir:0,label:'外に出る'}]},
}
export const hasOriginSet=i=>i in sets
export function originRoom(scene,plan){
  const {w,d,i}=plan,{shell,floor,start,links=[],zoom}=sets[i],updates=[]
  const [color,line,cell,shine]=floor
  const room=furnish(scene,{w,d,wall:'#fff',trim:'#985035',surface:flooring(color,line,w,d,cell,shine),
    shell:p=>shell(p,updates)},()=>{})
  return {...room,plan,zoom,start:{x:start.x,z:start.z-90},
    links:links.map(l=>({...l,z:l.z-90})),
    animate:(...args)=>updates.forEach(update=>update(...args))}
}
