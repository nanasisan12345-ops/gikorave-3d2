import { duration, pieceAt } from './piano-pieces.js'

// Every cabin dwells at the pier for three seconds. Use the same phase for
// the model and its passengers, including when joining an occupied town.
export const wheel = {x:37.73, y:6.12, z:-1, radius:3.65, cabins:8, interval:8000, dwell:3000}
export const gate = {x:34.85,z:-1}
export const piano = {x:36.15,z:-9.12}
export const lap = wheel.interval*wheel.cabins
export function wheelTurn(now) {
  const step = now / wheel.interval
  const u = Math.max(0, (now % wheel.interval - wheel.dwell)/(wheel.interval-wheel.dwell))
  return (Math.floor(step)%wheel.cabins + u*u*(3-2*u))*2*Math.PI/wheel.cabins
}
export function cabin(now, index) {
  const a=wheelTurn(now)-index*2*Math.PI/wheel.cabins
  return {x:wheel.x,y:wheel.y-wheel.radius*Math.cos(a),z:wheel.z-wheel.radius*Math.sin(a)}
}
export function nextCabin(now) {
  const start=now-now%wheel.interval+(now%wheel.interval<wheel.dwell?0:wheel.interval)
  return {start, index:start/wheel.interval%wheel.cabins}
}
export function nearFacility(p,kind) {
  if (p?.room!=='sea' || p.ticket || p.gallery || p.swim) return false
  const target=kind==='wheel'?gate:piano
  return kind==='wheel'?p.x<=35.16 && p.x>=32.54 && Math.abs(p.z-target.z)<3.28 :
    Math.hypot(p.x-target.x,p.z-target.z)<2.08 && p.x<36.91
}
export function active(a,now) {
  return !!a && now<a.start+(a.kind==='wheel'?lap:duration(a))
}
export function reserve(p,kind,now,others,track) {
  if (!['wheel','piano'].includes(kind) || !nearFacility(p,kind)) return
  const inUse = others.filter(a=>active(a,now) && a.kind===kind)
  if(kind==='piano') return inUse.length ? null : {kind,start:now,track:pieceAt(now,track)}
  const next=nextCabin(now)
  const seat=[0,1].find(n=>!inUse.some(a=>a.index===next.index && a.seat===n))
  return seat===undefined ? null : {kind,...next,seat}
}
export function exitPoint(a) {
  return a.kind==='piano' ? {x:piano.x-1.02,z:piano.z+.95,dir:-Math.PI/2} :
    {x:gate.x-.35,z:gate.z+(a.seat ? .68:-.68),dir:-Math.PI/2}
}
export function spot(a,now) {
  if (a.kind==='piano') return {x:piano.x+.135,y:.044,z:piano.z,dir:Math.PI/2}
  if (now<a.start) return null
  const center=cabin(now,a.index)
  return {x:center.x+(a.seat ? .55:-.55),y:center.y-2.06,z:center.z,dir:0}
}
export function pianistStart(now) {
  const start = now - now%360000
  return now-start<duration({start}) ? start : null
}
