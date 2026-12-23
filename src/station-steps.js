// rail-stair in station.py, expressed in the local coordinates of each room.
const steps=9, run=.38, rise=.19
export const stationLength=steps*run
export const stationGate={
  11:{x:3.06,z:-99,sign:1,to:28},
  28:{x:-3.44,z:-99,sign:-1,to:11},
}
export function inPassage(o,x,z,r=0){
  return !!o && Math.abs(x-o.x)<1.31-r && z>o.z-stationLength-1+r && z<=o.z+.85
}
export function stairLevel(o,x,z,smooth=false){
  if(!inPassage(o,x,z))return
  const t=Math.max(0,Math.min(steps,(o.z-z)/run))
  const n=smooth?t:o.sign>0?Math.ceil(t-1e-7):Math.floor(t+1e-7)
  return o.sign*n*rise
}
export function hitFlight(ray,o){
  const {origin:p,direction:v}=ray
  let nearest=Infinity
  for(let i=0;i<steps;i++){
    const y=o.sign*rise*(o.sign>0?i+1:i)
    const z=o.z-run*i
    const t=(y-p.y)/v.y,depth=z-p.z-t*v.z
    if(t>0 && depth>=0 && depth<=run && Math.abs(p.x+t*v.x-o.x)<1.33)nearest=Math.min(nearest,t)
    const u=(z-(o.sign<0?run:0)-p.z)/v.z,h=p.y+u*v.y
    if(u>0 && h<=y && h>=y-rise && Math.abs(p.x+u*v.x-o.x)<1.33)nearest=Math.min(nearest,u)
  }
  return Number.isFinite(nearest)
}
