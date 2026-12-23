import { plaque } from './shop-signs.js'
import { piano } from './attractions.js'
import { T, TAU, half, flat, tiled, label, worldPlane } from './art.js'
import { brass, iron, cream, lamp, pot } from './props.js'
import { wharf } from './town.js'

const y = wharf.level, navy = '#1d405b', ivory = '#fff4da', stone = '#dabda1'
export function garland(k, x, z, u, v, h = 3.15) {
  const n = Math.ceil(Math.hypot(x-u,z-v) / .38)
  let last
  for (let i=0; i<=n; i++) {
    const t = i/n
    const point = [x+(u-x)*t, y+h-1.46*t*(1-t), z+(v-z)*t]
    if (last) k.beam(last,point,.018,iron)
    if (i && i<n) k.ball(point[0],point[1]-.048,point[2],.055,.075,.055,i%3 ? '!#fff3c9' : '!#ffbf74')
    last = point
  }
}

export function railing(k,x,z,u,v,n,low=false) {
  const h = low ? .44 : .86
  for (let i=0; i<=n; i++) {
    const a = x+(u-x)*i/n, b = z+(v-z)*i/n
    k.box(a,y+h/2,b,.1,h,.1,ivory)
    k.box(a,y+.07,b,.145,.14,.145,navy)
    k.cyl(a,y+h+.043,b,.084,.081,brass,8)
  }
  for (const f of [.47,1]) k.beam([x,y+h*f,z],[u,y+h*f,v],f===1?.073:.045,ivory)
}

function steps(k,g) {
  // Each rise has its own clear approach, offset so nobody sits behind another avatar.
  for (let i=0; i<3; i++) {
    const h = .44*(3-i), x = 30.58+i*.74
    k.box(x,y+(h-.11)/2,3.25,.738,h-.11,3.92,stone)
    k.box(x,y+h-.05,3.25,.739,.114,3.96,'#b2724e')
    k.box(x+.373,y+h-.155,3.25,.02,.04,3.68,'!#ffdb91')
    for (const s of [-1,1]) k.box(x,y+h-.03,3.25+1.94*s,.738,.16,.13,ivory)
    g.seat({x,z:3.25+(i-1)*1.24,dir:half,kind:'海辺の階段',height:h,forward:33.28-x})
  }
  for(const side of [-1,1]){
    k.group(31.28,y,3.25+side*2.05,0,()=>{
      planter(k,0,0,2.38)
      k.cyl(1.14,.42,0,.042,.84,iron)
      k.ball(1.14,.881,0,.112,.112,.112,'!#ffe9b5')
      k.glow(1.14,.87,0,1.34)
    })
  }
  g.block(31.32,3.25,2.2,4.47,1.32,y)
  k.light(32.5,y,3.25,3.2,5.4,0xffae64,.52)
}

function warehouse(k,g,brick,z,w,name,model,windows) {
  const x=27.8, front=1.85
  g.block(x,z,front*2,w,3.89,y)
  g.overhead(x+2.37,z,1.13,w-.4,.72,y+2.08)
  g.doors.push({x:x+front+1.04,z,name,yaw:half,radius:1.79})
  k.group(x,y,z,half,()=>{
    k.box(0,1.88,0,w,3.76,3.7,brick)
    k.model(model.map(p=>p.color==='!#ffcf89'?{...p,color:windows}:p))
    k.plane(0,2.84,-1.948,2.88,.56,plaque(name),Math.PI)
    for (const side of [-1,1]) {
      const at=side*w*.234
      k.box(at,1.52,-1.9,1.56,1.46,.127,navy)
      k.box(at,1.52,-1.974,1.4,1.29,.055,windows)
      for (const col of [-.23,.23]) k.box(at+col,1.52,-2.015,.065,1.36,.053,navy)
      k.box(at,1.75,-2.015,1.39,.064,.053,navy)
      k.box(at,.765,-1.991,1.71,.098,.28,stone)
    }
    k.light(0,0,-2,6.1,3.6)
    k.plane(0,3.25,2.084,3.23,.625,plaque(name))
    for(const s of [-1,1]){
      pot(k,s*(w*.5-.26),0,2.32,.85,g)
      k.glow(s*(w/2-.38),3.28,2.39,1.86)
    }
    k.light(0,0,2.37,7,4)
    garland(k,-w/2,2.86,w/2,2.86,3.13)
  })
}

function planter(k,x,z,w) {
  k.box(x,.162,z,w,.32,.47,'#6f6360')
  for(let i=0;i<w/.22;i++){
    const at=x-w/2+.12+i*.22
    k.ball(at,.4,z,.22,.161,.231,i%2?'#377458':'#689543')
    k.ball(at,.56,z+.045,.061,.064,.06,i%3?'!#fff4ce':'#fa9f98')
    k.ball(at-.073,.49,z+.196,.043,.042,.042,'!#ffcb73')
  }
}

function monument(k,g,model) {
  const x=30.7,z=-18.96
  k.group(x,y,z,-half,()=>{
    k.box(0,.17,0,7.51,.34,1.1,navy)
    k.box(0,.37,0,7.62,.12,1.16,brass)
    // Read from the observation deck without mirrored lettering.
    k.plane(0,2.315,-.235,3.65,1.24,label('GIKO',ivory,'#206275',105),Math.PI)
    k.plane(0,.989,-.235,6.12,1.23,label('SEASIDE',ivory,'#206275',108),Math.PI)
    k.protect(0,1.69,.31,6.06,2.44)
    k.model(model.map(p=>p.color==='!#cefbff'?{...p,color:flat('#fff6cf',{fog:false})}:p))
    for(let i=-5;i<=5;i++) k.ball(i*.329,2.983,-.078,.062,.064,.062,'!#ffdf98')
    for (let i=-12;i<=12;i++) k.ball(.302*i,.31,.577,.057,.058,.057,'!#ffe599')
    for(const s of [-1,1]){
      planter(k,s*3.526,.31,.86)
      k.light(2*s,0,.66,4.21,3.2)
      k.glow(2*s,.55,.53,2.1)
    }
  })
  g.block(x,z,1.11,7.62,2.98,y)
}

function grandPiano(k,g,model) {
  const x=piano.x+1.45,z=piano.z
  k.group(x,y,z,-half,()=>{
    k.model(model)
    // Raise the key tops and expose the hinges on the imported grand.
    for(let i=0;i<35;i++){
      const u=(i-17)*.051
      k.box(u,.839,.674,.046,.019,.403,'#fff7e6')
      if(i%7!==2&&i%7!==6)k.box(u+.026,.899,.568,.034,.029,.227,'#191626')
    }
    k.beam([.72,.94,-.12],[.53,1.87,-.12],.049,'#b67834')
    for(const [a,h] of [[.72,.96],[.53,1.85]])k.ball(a,h,-.12,.062,.052,.063,'#ffc360')
    k.light(0,0,.63,3,3)
  })
  g.block(x+.15,z,1.85,1.94,1.24,y)
  g.overhead(x+.14,z-.44,1.78,.98,.95,y+1.16)
  g.block(piano.x,z,.53,.87,.56,y)
}

function terrace(k,g,z,sign) {
  const x=31.76
  const side=z+.97*sign
  g.round(x,z,.49,.82,y)
  k.cyl(x,y+.41,z,.066,.82,iron)
  k.cyl(x,y+.05,z,.34,.1,iron)
  k.cyl(x,y+.78,z,.56,.092,'#ce895e',16)
  k.cyl(x,y+1.6,z,.04,2.02,cream)
  k.cyl(x+.29,y+.91,z,.092,.18,ivory)
  for (let i=0;i<12;i++){
    const geo=new T.CylinderGeometry(.074,1.09,.38,1,1,true,i*TAU/12,TAU/12)
    k.add(geo,i%2?ivory:'#20918e',x,y+2.45,z,1,1,1)
    geo.dispose()
  }
  g.overhead(x,z,2.15,2.15,.46,y+2.22)
  g.round(x,side,.34,1,y)
  k.cyl(x,y+.51,side,.39,.1,'#bd7141')
  k.box(x-.33,y+.93,side,.084,.32,.68,navy)
  for (const s of [-1,1]) for(const u of [-1,1])
    k.cyl(x+.26*s,y+(s<0?.45:.23),side+.23*u,.034,s<0?.91:.45,iron,6)
  g.seat({x,z:side,kind:'カフェテラス',height:.55,dir:half})
}

export function promenade(k,g,scene,models,windows) {
  const {start,joint,end,z,throat,span,level,turn,tip,shore,north,seaEdge}=wharf
  const paving=tiled('brick',1,1)
  paving.color.set('#e7e5ef')
  const floors=[]
  function pave(x0,x1,z0,z1) {
    const w=x1-x0,d=z1-z0,x=(x0+x1)/2,mid=(z0+z1)/2
    // Continuous world-space joints across the connected pieces.
    const tile=worldPlane(scene,w,d,paving,x,level,mid)
    const uv=tile.geometry.attributes.uv
    for(let i=0;i<uv.count;i++) uv.setXY(i,(x0+w*uv.getX(i))/4,(d*uv.getY(i)-z1)/4)
    k.box(x,level-.22,mid,w,.42,d,stone)
    floors.push(tile)
  }
  pave(start,joint,z-throat,z+throat)
  pave(joint,end,z-span,z+span)
  pave(turn,end,z+span,tip)
  pave(shore,joint,north,z-throat)
  pave(joint,seaEdge,north,z-span)
  // The seaward strip continues behind the wheel, with a clear crosswalk to the ferry.
  railing(k,shore,north,seaEdge,north,12)
  railing(k,seaEdge,north,seaEdge,z-span,20)
  for(const [a,b] of [[24.24,-25.28],[41.46,-25.28],[41.46,-16],[41.46,-7.45],[25.43,-14.54],[25.43,-1.38]])
    lamp(k,g,a,y,b,.16)
  for(const [a,b] of [[24.24,-24],[41.4,-24],[41.32,-15],[41.32,-6.55],[25.43,-13.38],[25.43,-2.81],
    [32.31,15.08],[33.1,15.08],[31.55,15.08]]) pot(k,a,y,b,1.12,g)
  steps(k,g)
  const brick=tiled('brick',1.25,1)
  brick.userData.pavement=false
  brick.color.set('#d27a65')
  warehouse(k,g,brick,-10.7,5.94,'波音カフェ',models.cafe,windows)
  warehouse(k,g,brick,-4.96,5.32,'港の雑貨店',models.goods,windows)
  // Recessed masonry connects the two warehouses, without coplanar walls.
  k.box(27.8,y+1.82,-7.674,3.63,3.64,.16,brick)
  g.block(27.8,-7.67,3.62,.22,3.66,y)
  monument(k,g,models.sign)
  terrace(k,g,-12.6,-1)
  terrace(k,g,-8.82,1)
  grandPiano(k,g,models.grand)
  garland(k,41.46,-7.45,41.46,-16,3.66)
  garland(k,41.46,-16,41.46,-25.28,3.66)
  garland(k,25.43,-14.54,25.43,-1.38,3.66)
  return floors
}
