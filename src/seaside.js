import { T, TAU, half, tiled, label, worldPlane } from './art.js'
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
    k.box(x,y+h/2,5.78,.74,h,3.92,stone)
    k.box(x,y+h-.05,5.78,.76,.1,3.96,'#b2724e')
    k.box(x+.373,y+h-.155,5.78,.02,.04,3.68,'!#ffdb91')
    for (const s of [-1,1]) k.box(x,y+h-.03,5.78+1.94*s,.76,.16,.13,ivory)
    g.seat({x,z:5.78+(i-1)*1.24,dir:half,kind:'海辺の階段',height:h,forward:33.28-x})
  }
  g.block(31.32,5.78,2.2,3.9,1.32,y)
  k.light(32.5,y,5.78,3.2,5.4,0xffae64,.52)
}

function warehouse(k,g,brick,z,w,name,accent) {
  const x=27.18, front=1.85
  g.block(x,z,front*2,w,3.89,y)
  g.doors.push({x:x+front+1.04,z,name,yaw:half})
  k.group(x,y,z,half,()=>{
    // Recessed windows, lintels, striped canvas and a raised parapet.
    k.box(0,1.88,0,w,3.76,3.7,brick)
    for (const h of [.19,2.99,3.73]) k.box(0,h,0,w+.12,.15,3.83,h>3?navy:stone)
    k.box(0,3.84,0,w+.19,.09,3.94,'#70403b')
    for (const s of [-1,1]) {
      k.box(s*(w/2-.14),1.86,front,.26,3.7,.23,'#9d4b38')
      k.box(s*.56,1.14,front+.07,.09,2.23,.12,navy)
      k.box(s*.24,1.16,front+.14,.055,.22,.06,brass)
      for (const side of [-1,1]) {
        k.group(s*w*.5,0,side*.85,s*half,()=>windowBay(k,1.22))
      }
      k.group(s*w*.284,0,front,0,()=>windowBay(k,w*.288))
      pot(k,s*(w*.5-.26),0,2.32,.85,g)
      k.box(s*(w*.5-.17),2.59,2.23,.12,.13,.8,navy)
      k.ball(s*(w*.5-.17),2.42,2.56,.125,.18,.125,'!#ffecb2')
      k.glow(s*(w*.5-.17),2.42,2.56,1.86)
    }
    k.box(0,1.14,front+.02,1.1,2.26,.08,'!#ffc986')
    for (const h of [.36,1.65,2.29]) k.box(0,h,front+.08,1.2,.09,.1,navy)
    k.box(0,1.13,front+.09,.065,2.2,.08,navy)
    for(let i=0;i<17;i++){
      const u=(i-8)*(w-.44)/17, color=i%4<3?accent:cream
      k.box(u,2.53,2.21,(w-.43)/17,.085,.86,color,0,.36)
      k.box(u,2.33,2.605,(w-.43)/17,.16,.06,color)
    }
    k.box(0,3.22,1.99,3.34,.78,.16,brass)
    k.plane(0,3.22,2.082,3.25,.69,label(name,ivory,navy,90))
    k.light(0,0,2.37,7,4)
    garland(k,-w/2,2.08,w/2,2.08,3.09)
  })
}

function windowBay(k,w) {
  k.box(0,1.36,.035,w,1.52,.08,'!#ffdfa1')
  for (const a of [-.37,-.22,.06,.17,.33]) {
    const h=.22+.14*Math.sin(a*30)
    k.box(a*w,.63+h/2,.085,.105,h,.025,'#a4593a')
  }
  k.box(0,1.26,.087,w,.045,.03,'#ab5736')
  for (const f of [-.5,-.18,.18,.5]) k.box(f*w,1.36,.104,.065,1.55,.09,navy)
  for (const h of [.59,1.69,2.14]) k.box(0,h,.114,w+.11,.08,.09,navy)
  k.box(0,.54,.15,w+.26,.12,.32,stone)
}

function terrace(k,g,z,sign) {
  const x=31.12
  const side=z+.97*sign
  g.round(x,z,.49,.82,y)
  k.cyl(x,y+.41,z,.066,.82,iron)
  k.cyl(x,y+.05,z,.34,.1,iron)
  k.cyl(x,y+.78,z,.56,.092,'#ce895e',16)
  k.cyl(x,y+1.6,z,.04,2.02,cream)
  k.cyl(x+.29,y+.91,z,.092,.18,ivory)
  for (let i=0;i<12;i++){
    const geo=new T.CylinderGeometry(.074,1.31,.48,1,1,true,i*TAU/12,TAU/12)
    k.add(geo,i%2?ivory:'#20918e',x,y+2.69,z,1,1,1)
    geo.dispose()
  }
  g.overhead(x,z,2.4,2.4,.49,y+2.44)
  g.round(x,side,.34,1,y)
  k.cyl(x,y+.51,side,.39,.1,'#bd7141')
  k.box(x-.33,y+.93,side,.084,.32,.68,navy)
  for (const s of [-1,1]) for(const u of [-1,1])
    k.cyl(x+.26*s,y+(s<0?.45:.23),side+.23*u,.034,s<0?.91:.45,iron,6)
  g.seat({x,z:side,kind:'カフェテラス',height:.55,dir:half})
}

export function promenade(k,g,scene) {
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
  railing(k,shore,north,seaEdge,north,7)
  railing(k,seaEdge,north,seaEdge,-1.65,7)
  railing(k,seaEdge,1.65,seaEdge,6,3)
  for(const [a,b] of [[25.47,-11.62],[35.57,-11.58],[35.57,5.5],[29.63,7.98],[35.57,-6.8]]) lamp(k,g,a,y,b,.38)
  for(const [a,b] of [[26,-10.96],[35.3,-10.92],[35.48,4.45],[29.52,6.96],[32.31,15.08],[33.1,15.08],[31.55,15.08]])
    pot(k,a,y,b,1.15,g)
  steps(k,g)
  const brick=tiled('brick',1.25,1)
  brick.userData.pavement=false
  brick.color.set('#d27a65')
  warehouse(k,g,brick,-5,5.94,'波音カフェ','#265562')
  warehouse(k,g,brick,.87,5.32,'港の雑貨店','#a24538')
  terrace(k,g,-6.9,-1)
  terrace(k,g,-3.12,1)
  garland(k,29.63,7.98,35.57,5.5)
  garland(k,35.57,-6.8,35.57,-11.58)
  garland(k,35.57,-11.58,25.47,-11.62,3.46)
  return floors
}
