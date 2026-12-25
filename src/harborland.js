import { T, half, flat, tiled, label, worldPlane } from './art.js'
import { brass, iron, wood, bench, lamp, pot, tree } from './props.js'
import { plaque } from './shop-signs.js'
import { garland } from './seaside.js'
import { wharf } from './town.js'
import { litTimber } from './bridge-lights.js'
import { mall, link, sheds, inlet, bridge, deckTop } from './quarter.js'

// Built after Kobe Harborland: two hipped brick warehouses with a covered
// alley, a balance-beam drawbridge over an inlet, and a mall whose upper
// street and boardwalk are reached by an outside stair or from the lookout.
const y = wharf.level, hidden = flat(0xffffff, { visible: false })
const navy = '#1d405b', ivory = '#fff4da'

// Masonry with openings cut right through, in metres so bricks keep one size.
function masonry(k, mat, w, h, holes, depth, x, z, yaw) {
  const shape = new T.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(p => new T.Vector2(...p)))
  for (const [at, r, sill, spring, rise] of holes) {
    const hole = new T.Path([new T.Vector2(at-r,Math.max(.01,sill)), new T.Vector2(at-r,spring)])
    for (let i=1;i<=10;i++) hole.lineTo(at-r*Math.cos(i*Math.PI/10), spring+rise*Math.sin(i*Math.PI/10))
    hole.lineTo(at+r,Math.max(.01,sill))
    shape.holes.push(hole)
  }
  const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  k.group(x,0,z,yaw,()=>k.add(geo,mat,0,0,-depth,1,1,1))
  geo.dispose()
}

function shed(k, g, brick, windows, model, [x0,x1], name, sea) {
  const d=x1-x0, x=(x0+x1)/2, z=(sheds.z0+sheds.z1)/2, w=sheds.z1-sheds.z0
  g.block(x,z,d,w,3.2,y)
  g.overhead(x,z,.9*d,w-2.2,.95,y+3.1)
  g.doors.push({ x:x1+(sea?1.02:.98), z, name, yaw:half, radius:1.79 })
  k.group(x,y,z,half,()=>{
    const front = (sea?[-3.5,-1.8,1.8,3.5]:[-3.4,-1.85,1.85,3.4]).map(u=>[u,.52,.78,1.72,.38])
    masonry(k,brick,w,2.66,[...front,[0,.72,.02,1.78,.46]],.24,0,d/2,0)
    masonry(k,brick,w,2.66,sea?[-3.1,-1.05,1.05,3.1].map(u=>[u,.46,.92,1.7,.34]):[],.24,0,.008-d/2,Math.PI)
    for (const s of [-1,1]) masonry(k,brick,d-.02,2.66,[[0,.62,.78,1.72,.42]],.24,s*w/2,0,s*half)
    k.model(model.map(p=>p.color==='!#ffcf89'?{...p,color:windows}:p))
    // Hanging enamel sign, lit from both sides.
    k.box(1.42,1.86,d/2+.44,.09,.46,1.02,wood)
    for (const s of [-1,1]) k.plane(1.42+s*.05,1.86,d/2+.44,.96,.4,plaque(name),s*half)
    k.box(0,2.86,d/2+(sea?.36:.32),2.5,.5,.1,wood)
    k.plane(0,2.86,d/2+(sea?.42:.38),2.42,.44,plaque(name))
    k.light(0,0,d/2+.8,8,3.2)
    for (const u of [-2.65,2.65]) k.glow(u,2.1,d/2+.5,1.7)
  })
}

export function warehouses(k, g, models, windows) {
  const brick=tiled('brick',.72,.72)
  brick.userData.pavement=false
  brick.color.setRGB(1.02,.42,.27)
  shed(k,g,brick,windows,models['shed-sea'],sheds.sea,'波音カフェ',true)
  shed(k,g,brick,windows,models['shed-land'],sheds.land,'港の雑貨店',false)
  // Cloth canopy over the alley door and the café awning.
  g.overhead(sheds.land[1]+.58,4.5,1.16,8.2,.5,y+2.1)
  g.overhead(sheds.sea[1]+.52,4.5,1.04,2.5,.5,y+2.1)
  k.shade(26.7,y,4.5,3.4,10.4)
  pot(k,25.62,y,.2,.8,g)
  masonry(k,brick,7.9,4.62,[],.05,22.2,3.55,half)
  // The lookout's blank retaining walls get the same brick and blind arches.
  for (const [x,z,w,yaw,holes] of [[18,7.7,8.1,0,[-2.6,0,2.6]],[17.2,-.7,6.5,Math.PI,[-1.9,1.9]]]) {
    k.group(0,-.6,0,0,()=>{
      masonry(k,brick,w,4.62,holes.map(u=>[u,.95,.36,2.35,.95]),.1,x,z,yaw)
      k.group(x,0,z,yaw,()=>{
        k.box(0,.16,.05,w+.1,.34,.16,'#b7b2ab')
        k.box(0,4.6,.05,w+.12,.13,.18,'#8f3f30')
        for (const u of holes) {
          k.box(u,.41,.06,2.1,.11,.2,'#b7b2ab')
          k.box(u,1.95,-.07,1.92,3.1,.03,'#6a5f63')
          for (let i=0;i<9;i++) {
            const a=(i+.5)*Math.PI/9
            k.box(u+1.07*Math.cos(a),2.35+1.07*Math.sin(a),.03,.3,.2,.1,i%2?'#a34a37':'#c98a68',0,0,a+half)
          }
          for (let i=0;i<8;i++) k.ball(u-.75+i*.21,.62+.26*Math.abs(Math.sin(i*2.1)),.05,.2,.24,.12,i%2?'#4c7d4c':'#74994f')
        }
      })
    })
  }
}

// Stone lined basin. The sea itself shows through the opening in the quay.
export function inletFront(k, g, models) {
  const {x0,x1,z0,z1}=inlet, d=z1-z0, coping='#cfc8bd'
  for (const [x,s] of [[x0,-1],[x1,1]]) {
    k.box(x+s*.14,y+.045,(z0+z1)/2,.3,.09,d+.3,coping)
    k.box(x+s*.03,y-.3,(z0+z1)/2,.08,.6,d,'#8f8a86')
    for (let i=0;i<5;i++) k.box(x+s*.14,y+.093,z0+.5+i*1.6,.3,.012,.03,'#8f8a86')
    // Low rail with a gap where the bridge meets the quay.
    for (const [a,b] of [[z0+.05,9.55],[12.45,z1-.05]]) {
      const n=Math.max(1,Math.round((b-a)/.9))
      for (let i=0;i<=n;i++) {
        k.cyl(x+s*.14,y+.3,a+(b-a)*i/n,.05,.52,iron,8)
        k.ball(x+s*.14,y+.59,a+(b-a)*i/n,.075,.075,.075,brass)
      }
      for (const h of [.27,.48]) k.beam([x+s*.14,y+h,a],[x+s*.14,y+h,b],.035,iron)
    }
    for (const at of [13.2,14.9]) k.box(x-s*.03,y-.16,at,.06,.16,.16,iron)
  }
  k.box((x0+x1)/2,y+.045,z0-.14,x1-x0+.58,.09,.3,coping)
  k.box((x0+x1)/2,y-.3,z0-.03,x1-x0,.6,.08,'#8f8a86')
  // The head of the basin is open to the cafe side, so it needs its own rail.
  for (let i=0;i<=4;i++) {
    const x=x0-.14+(x1-x0+.28)*i/4
    k.cyl(x,y+.3,z0-.14,.05,.52,iron,8)
    k.ball(x,y+.59,z0-.14,.075,.075,.075,brass)
  }
  for (const h of [.27,.48]) k.beam([x0-.14,y+h,z0-.14],[x1+.14,y+h,z0-.14],.035,iron)
  k.light(bridge.x,y,7.4,5,3.6,0xffc07a,.45)
  k.group(bridge.x,y,bridge.z,0,()=>k.model(litTimber(models['haneko-bridge'])))
  for (const s of [-1,1]) {
    const x=bridge.x+s*2.05
    for (const t of [-1,1]) {
      g.block(x,bridge.z+t*1.45,.46,.36,3.6,y)
      // Wall lamps on the outer side of the posts.
      k.box(x+s*.27,2.53,bridge.z+t*1.45,.13,.05,.17,iron)
      k.ball(x+s*.31,2.4,bridge.z+t*1.45,.075,.115,.075,'!#ffe2a4')
      k.cyl(x+s*.31,2.27,bridge.z+t*1.45,.05,.03,iron,8)
      k.glow(x+s*.31,2.4,bridge.z+t*1.45,2.1,0xffd89a,.38)
    }
    g.overhead(x,bridge.z,.36,3.3,.8,y+2.72)
    // Counterweight, high over the quay. The camera has to clear it.
    g.overhead(bridge.x+s*4.12,bridge.z,.6,3,.6,y+3.75)
    // The outer plate of the model stands .165 proud of the beam.
    k.plane(x+s*.172,y+3.28,bridge.z,1.24,.25,label('はねっこ橋','#ffffff','#36565c',90),s*half)
    k.plane(x-s*.145,y+3.28,bridge.z,1.24,.25,label('はねっこ橋','#ffffff','#36565c',90),-s*half)
    k.light(bridge.x+s*3.3,y,bridge.z,3.8,4.6,s<0?0xff86b4:0x7fb8ff,.62)
    for (const t of [-1,1]) g.block(bridge.x+s*1.25,bridge.z+t*bridge.half,2.5,.09,.95,y+.3)
  }
  for (const [x,z,yaw] of [[32.55,14.1,1.62],[34.5,12.95,1.5]]) k.group(x,y-.1,z,yaw,()=>k.model(models['haneko-boat']))
  // Walkable arch for taps. The visible deck boards follow the same curve.
  const arch=worldPlane(k.root,1,1,hidden,0,0,0)
  arch.geometry.dispose()
  arch.geometry=new T.PlaneGeometry(2*bridge.reach,2*bridge.half,20,1)
  const p=arch.geometry.attributes.position
  for (let i=0;i<p.count;i++) p.setZ(i,deckTop(bridge.x+p.getX(i)*.9999,bridge.z))
  arch.geometry.computeVertexNormals()
  arch.position.set(bridge.x,0,bridge.z)
  return arch
}

// Broad stone steps on the open north quay. They face the sea and the
// lighthouse, with nothing but the promenade in between.
export function stoneSteps(k, g, planter) {
  const back=36.2, z=-22.5
  // Local +Z runs out to sea, local X along the quay.
  k.group(back,y,z,half,()=>{
    for (let i=0;i<3;i++) {
      const h=.44*(3-i), v=.46+i*.74
      k.box(0,(h-.11)/2,v,3.92,h-.11,.738,'#cfc8bd')
      for (let j=-3;j<=3;j++) k.box(j*.55+(i%2)*.2,(h-.11)/2,v+.372,.018,h-.13,.008,'#9b948d')
      k.box(0,h-.05,v,3.96,.114,.739,'#b2724e')
      k.box(0,h-.155,v+.373,3.68,.04,.02,'!#ffdb91')
      g.seat({x:back+v,z:z+(i-1)*1.24,dir:half,kind:'海辺の階段',height:h,forward:2.76-v})
    }
    // A planted brick back instead of a bare slab, seen from the quay.
    k.box(0,.62,0,4.1,1.24,.22,'#a5503c')
    for (let r=0;r<7;r++) for (let j=0;j<9;j++) k.box(-1.86+j*.45+(r%2)*.16,.1+r*.17,-.118,.4,.13,.02,['#b45d45','#96452f','#bf7256'][(r*2+j)%3])
    k.box(0,1.27,0,4.24,.09,.32,'#cfc8bd')
    for (let i=0;i<16;i++) k.ball(-1.9+i*.253,1.4,0,.19,.17,.17,i%3?'#4c7d4c':'#86a653')
  })
  for (const s of [-1,1]) {
    k.group(back+1.2,y,z+s*2.2,0,()=>planter(k,0,0,2.2))
    k.cyl(back+2.18,y+.42,z+s*2.2,.042,.84,iron)
    k.ball(back+2.18,y+.88,z+s*2.2,.112,.112,.112,'!#ffe9b5')
    k.glow(back+2.18,y+.87,z+s*2.2,1.34)
  }
  g.block(back+1.12,z,2.42,4.86,1.32,y)
  k.light(back+2.66,y,z,3.2,5.4,0xffae64,.52)
}

export const stalls = [
  {name:'浜手ベーカリー',x:25.6,z:-13.15,yaw:half},
  {name:'モザイククレープ',x:25.6,z:-10.65,yaw:half},
  {name:'港のジェラート',x:25.6,z:-8.15,yaw:half},
  {name:'波止場スタンド',x:33.02,z:-8.09,yaw:half},
]

export function upperStreet(k, g, scene, models, windows) {
  const {x0,x1,z0,z1,deck,top,lane}=mall, floors=[]
  const terra=tiled('brick',1,1), boards=tiled('wood',1,1)
  // The shared textures are dark; lift them to sunlit tile and weathered teak.
  terra.color.setRGB(1.6,1.26,.98)
  boards.color.setRGB(1.62,1.72,1.66)
  function floor(a,b,c,d,mat,scale) {
    const w=b-a,h=d-c, tile=worldPlane(scene,w,h,mat,(a+b)/2,deck,(c+d)/2), uv=tile.geometry.attributes.uv
    for (let i=0;i<uv.count;i++) uv.setXY(i,(a+w*uv.getX(i))/scale,(h*uv.getY(i)-d)/scale)
    floors.push(tile)
  }
  floor(x0,mall.boards,z0,lane,terra,3.2)
  floor(mall.boards,x1,z0,lane,boards,2)
  floor(x0,top,lane,z1,terra,3.2)
  floor(link.x0,x0,link.z0,link.z1,terra,3.2)
  const stair=worldPlane(scene,Math.hypot(x1-top,deck-y),z1-lane,hidden,(x1+top)/2,(deck+y)/2,(lane+z1)/2)
  stair.rotation.order='ZXY'
  stair.rotation.z=-Math.atan((deck-y)/(x1-top))
  const run=link.end-link.z1
  const flight=worldPlane(scene,link.x1-link.x0,Math.hypot(run,4.5-deck),hidden,(link.x0+link.x1)/2,(deck+4.5)/2,(link.z1+link.end)/2)
  flight.rotation.x=-half-Math.atan((4.5-deck)/run)
  floors.push(stair,flight)

  k.group(27.2,y,-8.2,0,()=>k.model(models.mall.map(p=>p.color==='!#ffcf89'?{...p,color:windows}:p)))
  // Mass below the upper street. Movement is stopped by the height change;
  // the thin parapets keep a body's width clear of both sides of each edge.
  g.overhead((x0+x1)/2,(z0+lane)/2,x1-x0,lane-z0,deck-y,y)
  for (let i=0;i<4;i++) {
    const a=top+(x1-top)*i/4, h=(deck-y)*(1-(i+1)/4)
    if (h>.2) g.overhead(a+(x1-top)/8,(lane+z1)/2,(x1-top)/4,z1-lane,h,y)
  }
  const edge=(a,b,c,d,h=1,base=deck)=>g.block((a+c)/2,(b+d)/2,Math.max(.1,Math.abs(a-c)),Math.max(.1,Math.abs(b-d)),h,base)
  edge(x1,z0,x1,lane); edge(x0,z0,x1,z0)
  edge(top,lane,x1,lane); edge(x0,z1,top,z1); edge(top,z1,x1,z1,.5,y+.4)
  edge(x0,link.z1,x0,z1); edge(x0,mall.west[1],x0,link.z0); edge(link.x0,link.z0,x0,link.z0)
  edge(link.x0,link.z0,link.x0,link.end); edge(link.x1,link.z1,link.x1,link.end)
  edge(link.x1,link.z1,x0,link.z1)
  // One storey over the shops, kept below the lookout's handrail.
  const body=(a,b,c,d,h)=>g.block((a+b)/2,(c+d)/2,b-a,d-c,h,deck)
  body(x0,mall.street,...mall.west,2.62)
  body(...mall.sea,...mall.house,2.62)
  g.overhead(27.35,-11.4,5.5,1.1,.3,deck+2.2)

  // Names. Each stall shares its plaque with its menu.
  const sign=(x,z,yaw,h,w,mat,out,tall=.144*w)=>k.group(x,0,z,yaw,()=>k.plane(0,h,out,w,tall,mat))
  for (const s of stalls.slice(0,3)) sign(mall.street,s.z,half,deck+2.19,1.76,plaque(s.name),.515,.27)
  sign(mall.sea[0],-12.65,-half,deck+2.19,1.76,label('海図と帆船',ivory,'#7b3340',88),.515,.27)
  for (const [i,name] of ['海図と帆船','波止場スタンド','帆布かばん','港の硝子'].entries()) {
    const z=-9.35-(i-1.5)*2.525
    sign(x1,z,half,y+2.53,1.64,i===1?plaque(name):label(name,ivory,['#2f7280','','#5b7038','#2f7280'][i],88),.03)
  }
  k.group(x1+.12,y,(lane+z1)/2,half,()=>{
    for (const s of [-1,1]) { k.box(s*1.22,1.5,0,.12,3,.12,wood); k.ball(s*1.22,3.06,0,.1,.1,.1,brass) }
    k.box(0,2.7,0,2.6,.52,.12,wood)
    // Glazed tesserae frame the name on both faces.
    for (const s of [-1,1]) {
      k.plane(0,2.7,s*.066,1.94,.34,label('ギコモザイク',ivory,navy,100),s>0?0:Math.PI)
      for (let i=0;i<18;i++) for (const h of [2.48,2.92]) k.box(-1.06+i*.125,h,s*.064,.1,.055,.02,['#2f7f92','#d9674f','#efb64e','#8fb8a2'][(i+(h>2.7?2:0))%4])
    }
    k.glow(0,2.3,.3,1.8)
  })
  g.overhead(x1+.12,(lane+z1)/2,.2,2.6,.6,y+2.44)
  for (const z of [-4.37,-1.93]) g.round(x1+.12,z,.08,3,y)

  // Lamps and planting on the street, boardwalk and landings.
  lamp(k,g,31.6,deck,-4.62,1.35)
  lamp(k,g,22.85,deck,-2.45,1.35)
  for (const [x,z,s] of [[29.72,-13.98,.8],[25.05,-14.02,.8],[29.1,-4.74,.7],[24.28,-6.56,.75]]) pot(k,x,deck,z,s,g)
  for (const [x,z] of [[26.4,-13.1],[26.4,-10.2],[26.4,-7.3],[30.4,-9],[30.4,-5.6]]) k.light(x,deck,z,3.4,3.4)
  for (const z of [-13.15,-10.65,-8.15]) k.glow(24.75,deck+1.7,z,2.1,0xffc37c,.36)
  for (const z of [-13.14,-10.61,-8.09,-5.56]) { k.light(x1+1,y,z,3.4,3); k.glow(x1+.1,y+1.9,z,1.7,0xffc37c,.32) }
  for (const [a,b,c,d] of [[24.8,-13.4,30,-12.9],[24.8,-9.2,31.92,-8.5],[24.8,-7.1,31.92,-8.5],[31.92,-8.5,31.6,-4.62]]) garland(k,a,b,c,d,5.75)
  // A mast on the rail carries the strings, leaving the street itself clear.
  k.cyl(31.95,deck+1.32,-8.5,.06,2.64,wood,8)
  k.ball(31.95,deck+2.68,-8.5,.1,.1,.1,brass)

  // New seats go last: every earlier index is already in use on the wire.
  bench(k,g,27.4,deck,-13.85,0)
  bench(k,g,30.7,deck,-10.45,0)
  for (const [x,z] of [[30.5,-7.6],[30.5,-5.2]]) {
    k.group(x,deck,z,0,()=>{ k.shade(0,0,0,2.4); k.model(models['mall-table']) })
    g.round(x,z,.5,.78,deck)
    g.overhead(x,z,1.7,1.7,.45,deck+1.95)
    for (const s of [-1,1]) {
      if (z>-6 && s<0) continue
      k.group(x+s*.78,deck,z,0,()=>k.model(models['mall-stool']))
      g.block(x+s*.78,z,.3,.3,.5,deck)
      g.seat({x:x+s*.78,z,kind:'海の広場',height:.5,dir:-s*half,forward:0,side:-s*.62})
    }
  }
  bench(k,g,40.1,y,-17.8,half)
  bench(k,g,39.9,y,-12.9,half)
  return floors
}
