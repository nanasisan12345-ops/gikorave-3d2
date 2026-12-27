// rail-stair in station.py, expressed in the local coordinates of each room.
import {balconyLevel} from './balcony.js'
const steps=9, run=.38, rise=.19
export const stationLength=steps*run
export const stationGate={
  11:{x:3.06,z:-99,sign:1,to:28},
  28:{x:-3.44,z:-99,sign:-1,to:11},
  // Narrow, and without a gate at either end (`out`: how far before the stair one arrives).
  15:{x:1,z:-96.8,sign:-1,to:34,w:.7,out:1.05},
  34:{x:-2.5,z:-93.8,sign:1,to:15,w:.7,out:1.9},
}
export function inPassage(o,x,z,r=0){
  return !!o && Math.abs(x-o.x)<(o.w??1.31)-r && z>o.z-stationLength-1+r && z<=o.z+.85
}
export function stairLevel(o,x,z,smooth=false){
  if(!inPassage(o,x,z))return
  const t=Math.max(0,Math.min(steps,(o.z-z)/run))
  const n=smooth?t:o.sign>0?Math.ceil(t-1e-7):Math.floor(t+1e-7)
  return o.sign*n*rise
}
// Stage floor in front of an audience. Steps are cut into its front edge.
export function daisLevel(o,x,z,smooth=false){
  if(!o || Math.abs(x-o.x)>o.w/2 || Math.abs(z-o.z)>o.d/2)return
  const s=o.steps,t=(o.z+o.d/2-z)/s.d
  if(Math.abs(x-s.x)>s.w/2 || t>1)return o.h
  return o.h*(smooth?t:Math.min(s.n,Math.floor(t*s.n)+1)/(s.n+1))
}
// Where a tap lands on the stage top, rather than on the floor hidden behind it.
export function hitDais({origin:p,direction:v},o){
  const t=(o.h-p.y)/v.y,x=p.x+t*v.x,z=p.z+t*v.z
  if(t>0 && daisLevel(o,x,z)!=null)return {x,y:o.h,z}
}
// The rows of a picture house: every edge along z is one step higher than the floor before it.
export function tierLevel(o,x,z,smooth=false){
  if(!o || Math.abs(x)>o.x+.5 || z>o.back || z<o.edges[0]-.3)return
  let y=0
  for(const e of o.edges)y+=smooth?Math.max(0,Math.min(1,(z-e+.28)/.56)):+(z>e)
  return y*o.rise
}
export function hitTiers({origin:p,direction:v},o){
  let best=null
  o.edges.forEach((e,i)=>{
    const y=(i+1)*o.rise,t=(y-p.y)/v.y,x=p.x+t*v.x,z=p.z+t*v.z,end=o.edges[i+1]??o.back
    if(t>0 && z>e && z<=end && Math.abs(x)<o.x && (!best || t<best.t))best={t,x,y,z}
  })
  return best
}
export const indoorLevel=(g,x,z,smooth)=>stairLevel(g.flight,x,z,smooth) ?? daisLevel(g.dais,x,z,smooth) ?? balconyLevel(g.balcony,x,z,smooth) ?? tierLevel(g.tiers,x,z,smooth)
export function hitFlight(ray,o){
  const {origin:p,direction:v}=ray
  let nearest=Infinity
  for(let i=0;i<steps;i++){
    const y=o.sign*rise*(o.sign>0?i+1:i)
    const z=o.z-run*i
    const t=(y-p.y)/v.y,depth=z-p.z-t*v.z
    if(t>0 && depth>=0 && depth<=run && Math.abs(p.x+t*v.x-o.x)<(o.w??1.33))nearest=Math.min(nearest,t)
    const u=(z-(o.sign<0?run:0)-p.z)/v.z,h=p.y+u*v.y
    if(u>0 && h<=y && h>=y-rise && Math.abs(p.x+u*v.x-o.x)<(o.w??1.33))nearest=Math.min(nearest,u)
  }
  return Number.isFinite(nearest)
}
