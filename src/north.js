import {half,tiled,label,worldPlane} from './art.js'
import {board,lamp,pot,lantern} from './props.js'
import {rooms} from './room-list.js'
import {schoolLine} from './town.js'
import {schoolyard} from './schoolyard.js'

// The coordinates are on the facade, with the local +Z axis facing the street.
const entries=[
  [7,-5.35,schoolLine,0,null,null,'ギコ学校'],
  [5,-31.48,-69,half,null,null,'体育館'],
  // The hearth house stands in the shrine lane and is drawn with it.
  [0,-41.9,-45.75,Math.PI],
  [1,-31.48,-54.67,half,'nagaya','#754b67'],
  [20,-31.48,-41.03,half,'copper','#2b634d'],
  [15,-24.94,-42.98,Math.PI,'copper','#26384b'],
  [12,-18.2,-42.98,Math.PI,'corner','#573049'],
  [13,-11.46,-42.98,Math.PI,'copper','#16436b'],
  [8,4.02,-40.46,-half,'corner','#227055'],
  [19,4.02,-47.28,-half,'nagaya','#bd4e26'],
  [17,4.02,-54.1,-half,'corner','#694c73'],
]
export function northStreet(k,g,root,face){
  // Extend the floor used for tap raycasts as well as the paving.
  const floor=worldPlane(root,46,51,tiled('stone',9.2,10.2),-13,0,-57.5)
  k.ground(-5.35,.016,-37.87,4.62,15.28,tiled('brick',1.02,3.42))
  k.ground(-13.73,.015,-47.11,35.82,3.21,tiled('brick',7.41,.71))
  for(const s of [-1,1]){
    k.box(-5.35+s*2.32,.028,-38.26,.11,.04,14.65,'#e0c89d')
    k.box(-13.73,.023,-47.11+s*1.6,35.82,.027,.087,'#e0c89d')
  }
  for(const [index,x,z,yaw,model,color,sign] of entries){
    const width=6.49
    const sin=Math.round(Math.sin(yaw)),cos=Math.round(Math.cos(yaw))
    const name=sign||rooms[index].name
    g.doors.push({index,name,x:x+sin*1.61,z:z+cos*1.61,yaw,radius:1.86})
    if(!model)continue
    g.block(x-3*sin,z-3*cos,sin?6:width,sin?width:6,6.84)
    g.overhead(x+.68*sin,z+.68*cos,sin?1.32:width,sin?width:1.32,.74,2.62)
    k.group(x,0,z,yaw,()=>{
      if(typeof embeddedCampus!=='undefined')k.model(embeddedCampus[model])
      const w=Math.min(5.52,Math.max(2.74,name.length*.63)),v=.89,y=3.512
      k.box(0,y,v,w+.21,1.02,.21,'#603e30')
      k.plane(0,y,v+.119,w,.876,label(name,'#fff7db',color,91))
      k.glow(0,2.98,1.1,3.8,0xffda85,.29)
      k.shade(0,.04,.5,width*1.47,2.27)
      if(index===8)for(let j=0;j<3;j++)
        k.box(0,2.97+j*.1,1.272,6.55,.096,.041,['#ed8751','#fff7d4','#328e80'][j])
      if(model==='nagaya'){
        for(let j=-2;j<=2;j++)k.box(j*.416,2.328,.607,.397,.676,.042,color)
        for(const s of [-1,1])lantern(k,2.65*s,2.16,.76,.94,s>0)
      }
      if(index===12||index===13){
        k.box(-2.06,1.63,.353,1.57,.631,.074,color)
        k.plane(-2.06,1.63,.4,1.49,.52,label(index===13?'B1・下階':'BAR','#ffd98f',color))
      }
      pot(k,2.72,.03,.764,.83,g)
      k.light(0,.04,1.119,6.14,4.35,0xffbe78,.52)
    })
  }
  for(const [x,z] of [[-7.62,-36.34],[-2.88,-39.14],[-15,-44.04],[-21.57,-43.5],[2.49,-43.72]])
    lamp(k,g,x,0,z,.29)
  board(k,g,-7.49,0,-29.03,0,['学校・神社 ↑','北通り ↑'])
  board(k,g,-8.97,0,-48.96,0,['↑ 学校・校庭','← 神社'])
  board(k,g,-1.42,0,-44.18,Math.PI,['噴水広場 ↑','← コンビニ'])
  return {floor,tick:schoolyard(k,g,root,face)}
}
