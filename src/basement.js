// Street faces of the two shops in the underground hall, after the original
// basement. Models come from tools/blender/basement.py. Local z=0 is the wall.
import {half} from './art.js'
const model=(k,name)=>{if(typeof embeddedCampus!=='undefined')k.model(embeddedCampus['front-'+name])}
export const wallX=5.96

function nanashi(k,tag){
  model(k,'nanashi')
  tag('居酒屋 名無し',0,3.36,.411,3.2,.6,'#4c2d1e','#ffe6b0')
  for(const [i,t] of ['名','無'].entries())tag(t,i*.95-.475,2.22,.58,.62,.62,'transparent','#ffffff')
  for(const [i,t] of ['居','酒','屋'].entries())tag(t,1.72,1.03-i*.33,1.285,.34,.34,'transparent','#2b2024')
  tag('酒',1.415,.74,.98,.42,.42,'transparent','#2b2024',-half)
  k.glow(1.72,.74,1.0,2.5,0xffd48a,.42);k.light(1.4,.07,1.3,3.2,2.4,0xffc878,.42)
  k.glow(0,3.3,.7,3.6,0xffd9a0,.2)
}
function bar(k,tag){
  model(k,'bar774')
  tag('BAR 774',0,3.42,.425,2.2,.54,'transparent','#f8f4ff')
  k.glow(0,3.42,.5,4.2,0x8f74ff,.42);k.light(0,.08,1.2,4.4,2.6,0x8b6cff,.4)
  k.glow(2.05,1.9,.45,2.2,0x6fdcff,.28)
}
// side -1 is the west wall, +1 the east wall; the links keep their old places.
export function basementShop({k,block,tag},side,z){
  k.group(side*wallX,0,z,-side*half,()=>side<0?nanashi(k,tag):bar(k,tag))
  const solid=(along,out,w,d,h)=>block(side*(wallX-out),z+side*along,d,w,h)
  solid(0,.15,6.1,.36,4)
  if(side<0){solid(1.72,.98,.72,.72,1.4);solid(-2.06,.72,1.42,.7,1.22)}
  else solid(-2.05,.82,.84,.84,.98)
}
