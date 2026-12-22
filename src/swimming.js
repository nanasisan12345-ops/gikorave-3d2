// A sheltered cove south of the moorings. Keep water off the walking grid.
export const landings=[
  {x:24.88,z:31.77,waterX:28.74,waterZ:31.77,label:'砂浜'},
  {x:38.47,z:26.63,waterX:34.31,waterZ:26.37,label:'桟橋'},
]
export function embark(p){
  if(p.room!=='sea'||p.seat||p.ticket||p.activity||p.swim)return
  return landings.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<2.31)||
    (p.x>23.64 && p.z>=26 && p.z<40 ? landings[0] : undefined)
}
export const swimY = depth=>depth===2?-4.91:-1.39
export function swimPoint(x,z){
  return {x:Math.max(27,Math.min(35.34,x)),z:Math.max(25.91,Math.min(40.46,z))}
}
export function wetPose(p) {
  const {x,z}=swimPoint(p.x,p.z)
  return p.room==='sea' && (p.swim===1||p.swim===2) && p.x===x && p.z===z && p.seat===-1 && !p.gallery
}
export const lagoon={
  advance(p,dx,dz){
    const {x,z}=swimPoint(p.x+dx,p.z+dz)
    const d=Math.hypot(p.x-x,p.z-z)
    p.x=x;p.z=z
    return d
  }
}
