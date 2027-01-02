import {onIsland,onWharf} from './town.js'
import {strand} from './south-plan.js'
import {riseAt} from './reef-plan.js'
import {headland,inPool} from './hotel-plan.js'
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
function smooth(a,b,x){const f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f)}
// Shore profile is also used by the sand mesh and the sea fragment shader. In the south it goes round the point of the hotel.
export const strandAt=z=>headland(z)+26.28+6.33*smooth(16.5,28,z)*(1-smooth(40.8,52,z))-.62*smooth(36,49,Math.abs(z-5))+.41*Math.sin(.38*z)+.16*Math.sin(.92*z)
export const offshore={east:76,north:-44,south:73}
export const landings=[
  {x:31.47,z:33.21,waterX:34.13,waterZ:33.21,label:'砂浜'},
  {x:38.47,z:26.63,waterX:34.54,waterZ:26.37,label:'桟橋'},
]
// The pier extends beyond the circular island. Accept approaches from its tip
// and sides as well as the rocky shore, always landing on the same safe deck.
export function atIslandShore(p){
  return p.room==='sea' && !!p.swim &&
    (Math.hypot(p.x-55,p.z+26.4)<10.25 ||
     Math.hypot(Math.max(0,Math.abs(p.x-55)-2),p.z-clamp(p.z,-21,-13.6))<3)
}
export function embark(p){
  if(p.room!=='sea'||p.seat||p.ticket||p.activity||p.swim)return
  const fixed=landings.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<1.85)
  if(fixed)return fixed
  const {x,z}=p
  if(z>16.46 && z<strand.z1 && x>strandAt(z)-2.33 && x<strandAt(z)+.2 ||
      z< -26.5 && x>strandAt(z)-2.31 && x<27)return landings[0]
  if(x>40.07 && z> -25.82 && z<27.88)return {x,z,waterX:43.18,waterZ:z,label:'遊歩道'}
}
export function depthAt(x,z){
  // White sand under a shallow lagoon, then the drop into the blue. The surface has the same rule in sky.js.
  const edge=x-strandAt(z),drop=smooth(15,34,edge)
  const island=Math.hypot(x-55,z+26.4)
  return Math.min(edge<.7?.06:.06+1.25*(1-Math.exp((.7-edge)*2.4))+(edge-.7)*.62,4.3+.25*Math.sin(x*.41+z*.13)+drop*(7+.5*Math.sin(x*.54)*Math.sin(z*.61)),2+Math.max(0,island-6)*1.44)
}
// A diver keeps a little above the sand, and rises over the coral. The pool of the hotel stands higher than the sea.
export const swimY=(mode,x=44,z=34)=>inPool(x,z,.1)?-.69:mode===2?Math.max(-.62-depthAt(x,z),-1.55-Math.min(6.6,Math.max(.32,depthAt(x,z)-2.25-Math.max(0,riseAt(x,z)-.6)))):-1.35
export const waveGap=(x,time)=>((x-32+time*3.4)%17+17)%17
export function ride(x,dir,time){
  const gap=waveGap(x,time),quality=1-Math.min(gap,17-gap)/3.3
  if(quality<=0)return null
  const aim=-Math.sin(dir)
  return {speed:2.82+quality*.85+aim*.25,range:14+quality*18+aim*2,steer:Math.cos(dir)*.26}
}
export function waterAt(x,z){
  return Number.isFinite(x)&&Number.isFinite(z)&&x<=offshore.east&&z>=offshore.north&&z<=offshore.south&&
    x>=strandAt(z)+.91 && !onWharf(x,z,-.37) && !onIsland(x,z,-.72)
}
export function swimPoint(x,z){
  z=clamp(z,offshore.north,offshore.south)
  x=clamp(x,strandAt(z)+.94,offshore.east)
  if(onWharf(x,z,-.39))x=(z>16.4&&x<39)?35.55:42.45
  if(onIsland(x,z,-.72)){
    if(z>=-18.4 && Math.abs(x-55)<2.73)return z>=-14.2?{x,z:-12.8}:{x:x<55?52.1:57.9,z}
    const a=Math.atan2(z+26.4,x-55)
    x=55+8.06*Math.cos(a);z=-26.4+8.06*Math.sin(a)
    if(onIsland(x,z,-.75))x=x<55?52.1:57.9
  }
  return {x,z}
}
export function wetPose(p){
  return p.room==='sea' && (p.swim===1||p.swim===2) && (waterAt(p.x,p.z) || p.swim===1 && inPool(p.x,p.z,.25)) && p.seat===-1 && !p.gallery
}
export const lagoon={
  advance(p,dx,dz){
    const ox=p.x,oz=p.z
    const target=swimPoint(ox+dx,oz+dz)
    if(waterAt(ox+dx,oz+dz)||((oz+dz>offshore.south||oz+dz<offshore.north)&&waterAt(target.x,target.z))){
      Object.assign(p,target)
      return Math.hypot(ox-p.x,oz-p.z)
    }
    const x=clamp(ox+dx,strandAt(oz)+.94,offshore.east)
    if(waterAt(x,oz))p.x=x
    const z=clamp(oz+dz,offshore.north,offshore.south)
    if(waterAt(p.x,z))p.z=z
    else if(p.x<strandAt(z)+.94 && waterAt(strandAt(z)+.94,z)){p.z=z;p.x=strandAt(z)+.94}
    return Math.hypot(ox-p.x,oz-p.z)
  }
}
