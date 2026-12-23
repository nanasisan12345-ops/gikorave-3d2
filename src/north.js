import {half,tiled,label,worldPlane} from './art.js'
import {board,lamp,bench,tree,pot,lantern} from './props.js'
import {rooms} from './room-list.js'

// The coordinates are on the facade, with the local +Z axis facing the street.
const entries=[
  [7,-5.35,-58.3,0,'academy','#145459','ギコ学校'],
  [5,-21.61,-58.3,0,'gymhall','#215976','体育館'],
  [0,-31.48,-54.67,half,'nagaya','#a74b29'],
  [1,-31.48,-47.85,half,'nagaya','#754b67'],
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
  const floor=worldPlane(root,46,33,tiled('stone',9.2,6.6),-13,0,-48.5)
  k.ground(-5.35,.016,-38.72,4.62,16.97,tiled('brick',1.02,3.8))
  k.ground(-13.73,.015,-47.11,35.82,3.21,tiled('brick',7.41,.71))
  k.ground(-13.73,.017,-54.01,35.82,8.53,tiled('sand',4.8,1.24))
  for(const x of [-21.61,-5.35])k.ground(x,.032,-54.01,3.78,8.49,tiled('stone',.84,1.9))
  for(const s of [-1,1]){
    k.box(-5.35+s*2.32,.028,-38.26,.11,.04,14.65,'#e0c89d')
    k.box(-13.73,.023,-47.11+s*1.6,35.82,.027,.087,'#e0c89d')
  }
  for(const [index,x,z,yaw,model,color,sign] of entries){
    const school=index===7,gym=index===5
    const width=school?19.4:gym?11.26:6.49
    const sin=Math.round(Math.sin(yaw)),cos=Math.round(Math.cos(yaw))
    const name=sign||rooms[index].name
    g.block(x-3*sin,z-3*cos,sin?6:width,sin?width:6,school?9.52:gym?8.2:6.84)
    g.overhead(x+.68*sin,z+.68*cos,sin?1.32:width,sin?width:1.32,.74,2.62)
    g.doors.push({index,name,x:x+sin*1.61,z:z+cos*1.61,yaw,radius:1.86})
    k.group(x,0,z,yaw,()=>{
      if(typeof embeddedCampus!=='undefined')k.model(embeddedCampus[model])
      const w=school?4.03:gym?3.12:Math.min(5.52,Math.max(2.74,name.length*.63))
      const v=school?1.101:gym?.65:.89,y=school?4.18:gym?3.99:3.512
      k.box(0,y,v,w+.21,1.02,.21,'#603e30')
      k.plane(0,y,v+.119,w,.876,label(name,'#fff7db',color,91))
      k.glow(0,2.98,1.1,3.8,0xffda85,.29)
      k.shade(0,.04,.5,width*1.47,2.27)
      if(school){
        k.cyl(0,8.01,.38,1.12,.56,color,32,1.12,half)
        k.plane(0,8.01,.68,2.05,2.05,face)
        for(const s of [-1,1])g.block(x+s*3.56,z+1.115,.286,.29,3.28)
      }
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
      pot(k,school?4.58:2.72,.03,.764,.83,g)
      k.light(0,.04,1.119,6.14,4.35,0xffbe78,.52)
    })
  }
  // A single wide opening at the end of the approach. The gym is reachable
  // along the inside of the fence, with a second opening to the western lane.
  const fence=(a,b)=>{
    const x=(a+b)/2,w=b-a,z=-50.15
    g.block(x,z,w,.226,1.39)
    k.box(x,.253,z,w,.483,.25,'#b9ac9c')
    for(let h of [.49,1.36])k.box(x,h,z,w,.066,.086,'#435c61')
    for(let i=0;i<w;i+=.291)k.box(a+i,.93,z,.036,.87,.045,'#435c61')
  }
  fence(-31.48,-24.12);fence(-19.1,-7.97);fence(-2.73,4.02)
  for(const x of [-24.12,-19.1,-7.97,-2.73]){
    g.block(x,-50.15,.593,.604,2.16)
    k.box(x,1.021,-50.15,.596,2.04,.59,'#a18975')
    k.box(x,2.051,-50.15,.71,.158,.71,'#e4d8be')
    for(let j=1;j<7;j++)k.box(x,j*.287,-50.15,.601,.021,.602,'#755e51')
  }
  for(const [x,t] of [[-14.18,'ギコ学校'],[-26.43,'体育館']]){
    k.box(x,1.215,-49.96,3.79,.893,.118,'#76543a')
    k.plane(x,1.215,-49.886,3.6,.759,label(t,'#fae9b1','#164354'))
  }
  for(const x of [-25.86,-17.16,-10.69,.11])tree(k,g,x,0,-52.36,.894,true)
  for(const x of [-13.95,.41])bench(k,g,x,0,-54.81,Math.PI)
  for(const [x,z] of [[-7.62,-36.34],[-2.88,-39.14],[-15,-44.04],[-27.85,-43.64],[2.49,-43.72],[-18.78,-51],[-8.21,-51.33],[-2.51,-51.33]])
    lamp(k,g,x,0,z,.29)
  board(k,g,-7.49,0,-29.03,0,['学校 ↑','北通り ↑'])
  board(k,g,-8.97,0,-48.96,0,['↑ 学校','← 体育館'])
  board(k,g,-1.42,0,-44.18,Math.PI,['噴水広場 ↑','← コンビニ'])
  return floor
}
