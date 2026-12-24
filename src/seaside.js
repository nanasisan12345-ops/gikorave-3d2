import { piano } from './attractions.js'
import { T, TAU, half, flat, tiled, label, worldPlane } from './art.js'
import { brass, iron, cream, lamp, pot } from './props.js'
import { wharf } from './town.js'
import { mall, inlet } from './quarter.js'
import { warehouses, inletFront, stoneSteps } from './harborland.js'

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
  const x=31.95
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
  // The quay is cut away for the inlet and for the mall's own floor.
  pave(joint,end,z-span,inlet.z0)
  pave(joint,inlet.x0,inlet.z0,z+span)
  pave(inlet.x1,end,inlet.z0,z+span)
  pave(turn,end,z+span,tip)
  pave(shore,joint,north,mall.z0)
  pave(shore,joint,mall.z1,z-throat)
  pave(joint,seaEdge,north,mall.z0)
  pave(mall.x1,seaEdge,mall.z0,mall.z1)
  pave(joint,seaEdge,mall.z1,z-span)
  // The seaward strip continues behind the wheel, with a clear crosswalk to the ferry.
  railing(k,shore,north,seaEdge,north,12)
  railing(k,seaEdge,north,seaEdge,z-span,20)
  for(const [a,b] of [[24.24,-25.28],[41.46,-25.28],[41.46,-16],[41.46,-7.45],[24.24,-15.1],[31.3,-.42]])
    lamp(k,g,a,y,b,.16)
  for(const [a,b] of [[24.24,-24],[41.4,-24],[41.32,-15],[41.32,-6.55],[25.4,-15.1],[31.25,-15.05],
    [29.75,9.35],[35.62,15.3],[36.1,13.6]]) pot(k,a,y,b,1.12,g)
  stoneSteps(k,g,planter)
  warehouses(k,g,models,windows)
  floors.push(inletFront(k,g,models))
  monument(k,g,models.sign)
  terrace(k,g,2.9,-1)
  terrace(k,g,.75,-1)
  grandPiano(k,g,models.grand)
  garland(k,41.46,-7.45,41.46,-16,3.66)
  garland(k,41.46,-16,41.46,-25.28,3.66)
  return floors
}
