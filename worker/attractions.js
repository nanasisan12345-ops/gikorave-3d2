import { duration } from '../src/piano-pieces.js'
import { active, exitPoint, reserve } from '../src/attractions.js'

// Reservations live on the socket, just like the ferry. Disconnect releases a place.
// The stored coordinates are the safe stopping point after a ride or performance.
export function attraction(town,ws,m,op,now,track) {
  const fail=error=>ws.send(JSON.stringify({type:'attraction',error}))
  if (now<m.facilityAt) return fail('少し間を空けてください')
  m.facilityAt=now+300
  ws.serializeAttachment(m)
  const p=m.pose
  if (!p || p.room!==m.room || m.room!=='sea') return fail('乗り場やピアノのそばで操作してください')
  let pose
  if(op==='leave' && p.activity) {
    pose={...p}
    delete pose.activity
  } else {
    if(active(p.activity,now)) return fail('利用中です')
    const others=town.members().filter(s=>s!==ws).map(s=>s.deserializeAttachment().pose?.activity)
    const activity=reserve(p,op,now,others,track)
    if(!activity) return fail(op==='wheel'?'次のゴンドラをお待ちください':'ほかの人が演奏中です')
    if(activity.kind==='piano') town.pianoUntil=activity.start+duration(activity)
    pose={...p,...exitPoint(activity),action:'idle',seat:-1,activity}
  }
  m.pose=pose
  ws.serializeAttachment(m)
  town.broadcast({type:'attraction',pose,pianoUntil:town.pianoUntil})
}
