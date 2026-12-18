import { aboard, atPier, boarding, landing, seats, timetable } from '../src/cruise.js'

// The Town DO owns one boat. Reserve a seat synchronously on the socket,
// so disconnects free seats and hibernation preserves existing passengers.
export function ferry(town, ws, member, op, now) {
  const send = error => ws.send(JSON.stringify({ type: 'cruise', departure: town.departure, error }))
  if (now < member.nextBoat) return send('少し間を空けてください')
  member.nextBoat = now + 450
  ws.serializeAttachment(member)
  const p = member.pose
  if (!p || p.room !== member.room) return send('船着き場に近づいてください')
  const { phase } = timetable(town.departure, now)
  const riding = aboard(p.ticket, town.departure, now)
  const island = p.room === 'island'
  const pose = { ...p, action: 'idle', seat: -1 }
  if (op === 'leave' && p.ticket) {
    Object.assign(pose, landing(p.ticket.seat, phase === 'island'))
    delete pose.ticket
  } else {
    if (riding || !atPier(p)) return send('船着き場に近づいてください')
    if (op === 'call' && island && phase === 'port') {
      town.startVoyage(now)
      return town.broadcast({ type: 'cruise', departure: town.departure, calledBy: member.id })
    }
    if (op !== 'board' || !(island ? phase === 'island' : phase === 'port' || phase === 'boarding'))
      return send('次の到着をお待ちください')
    const taken = new Set()
    for (const peer of town.members()) {
      const ticket = peer.deserializeAttachment().pose?.ticket
      if (aboard(ticket, town.departure, now)) taken.add(ticket.seat)
    }
    const seat = seats.findIndex((_, i) => !taken.has(i))
    if (seat < 0) return send('満席です。次の便をお待ちください')
    if (phase === 'port') town.startVoyage(now + boarding)
    // The permanent pose is also the safe fallback on return to port.
    Object.assign(pose, landing(seat, false), { ticket: { dep: town.departure, seat } })
  }
  if (pose.ticket && member.casting) town.live.handle(ws, member, { op: 'stop' }, now)
  if (member.room !== pose.room) town.live.handle(ws, member, { op: 'room', room: pose.room }, now)
  member.pose = pose
  ws.serializeAttachment(member)
  town.broadcast({ type: 'cruise', departure: town.departure, pose })
}
