import {half,tiled,worldPlane} from './art.js'
import {board,lamp} from './props.js'
import {rooms} from './room-list.js'
import {schoolLine} from './town.js'
import {schoolyard} from './schoolyard.js'
import {fronts,shopfront} from './shopfronts.js'

// The coordinates are on the facade, with the local +Z axis facing the street.
const entries=[
  [7,-5.35,schoolLine,0,'ギコ学校'],
  [5,-31.48,-69,half,'体育館'],
  // The hearth house stands in the shrine lane and is drawn with it.
  [0,-41.9,-45.75,Math.PI],
  [1,-31.48,-54.67,half],
  [20,-31.48,-41.03,half],
  [15,-24.94,-42.98,Math.PI],
  [12,-18.2,-42.98,Math.PI],
  [13,-11.46,-42.98,Math.PI],
  [8,4.02,-40.46,-half],
  [19,4.02,-47.28,-half],
  [17,4.02,-54.1,-half],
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
  for(const [index,x,z,yaw,sign] of entries){
    const sin=Math.round(Math.sin(yaw)),cos=Math.round(Math.cos(yaw))
    g.doors.push({index,name:sign||rooms[index].name,x:x+sin*1.61,z:z+cos*1.61,yaw,radius:1.86,...fronts[index]&&{reach:1.35}})
    if(fronts[index])shopfront(k,g,index,x,z,yaw)
  }
  for(const [x,z] of [[-7.62,-36.34],[-2.88,-39.14],[-15,-44.04],[-21.57,-44.04],[2.49,-43.72]])
    lamp(k,g,x,0,z,.29)
  board(k,g,-7.49,0,-29.03,0,['学校・神社 ↑','北通り ↑'])
  board(k,g,-8.97,0,-48.96,0,['↑ 学校・校庭','← 神社'])
  board(k,g,-1.42,0,-44.18,Math.PI,['噴水広場 ↑','← コンビニ'])
  return {floor,tick:schoolyard(k,g,root,face)}
}
