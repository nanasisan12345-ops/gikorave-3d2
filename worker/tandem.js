import { behind, isLong } from '../src/bicycle-plan.js'

// The second saddle of a tandem. Whoever wants to sit there asks, and whoever steers says yes or no. The
// town only keeps who sits behind whom; every screen works out the place from the one in front.
const waits = 20000
const word = (ws, m) => ws.send(JSON.stringify({ type: 'tandem', ...m }))
const all = members => members.map(ws => [ws, ws.deserializeAttachment()]).filter(([, s]) => s?.id)
const free = s => s.pose && s.pose.room === s.room && !s.room.startsWith('door') && s.pose.seat === -1 && !s.pose.bike && !s.pose.swim &&
  !s.pose.gear && !s.pose.rod && !s.pose.tipsy && !s.pose.gallery && !s.pose.ticket && !s.pose.activity && s.pose.action !== 'dance'
const away = (a, b) => { const p = behind(b); return Math.min(Math.hypot(a.x - p.x, a.z - p.z), Math.hypot(a.x - b.x, a.z - b.z)) }

export function tandem(ws, state, msg, now, members, broadcast) {
  const list = all(members), find = id => list.find(([, s]) => s.id === id)
  if (msg.act === 'off') {
    if (!state.front) return
    const front = find(state.front)
    delete state.front
    if (state.pose) delete state.pose.behind
    ws.serializeAttachment(state)
    if (state.pose) broadcast(state.pose, ws)
    if (front) word(front[0], { act: 'off', id: state.id })
    return
  }
  const [peer, other] = find(msg.id) ?? []
  if (!peer || other.id === state.id) return
  if (msg.act === 'ask') {
    if (now < state.nextRide) return
    state.nextRide = now + 1500
    const taken = list.some(([, s]) => s.front === other.id)
    const ok = free(state) && !state.front && other.pose && isLong(other.pose.bike) && !taken && away(state.pose, other.pose) < 4.5
    if (ok) state.ride = { to: other.id, until: now + waits }
    ws.serializeAttachment(state)
    return ok ? word(peer, { act: 'ask', id: state.id }) : word(ws, { act: 'no', id: other.id, taken: taken || undefined })
  }
  // The answer of the one who steers. Everything is looked at once more: in twenty seconds one may be far away.
  if (msg.act !== 'yes' && msg.act !== 'no') return
  if (other.ride?.to !== state.id) return
  const ok = msg.act === 'yes' && other.ride.until > now && isLong(state.pose?.bike) && free(other) && !other.front &&
    !list.some(([, s]) => s.front === state.id) && away(other.pose, state.pose) < 9
  delete other.ride
  if (ok) {
    other.front = state.id
    other.sat = now
    other.pose.behind = state.id
  }
  peer.serializeAttachment(other)
  word(peer, { act: ok ? 'ride' : 'no', id: state.id })
  if (msg.act === 'yes') word(ws, { act: ok ? 'on' : 'gone', id: other.id })
  if (ok) broadcast(other.pose, peer)
}
// With every message of where somebody is: does this one still sit behind the other?
// A message that was already on its way when the answer came does not know of it yet.
export function seatBehind(state, msg, members, now) {
  if (!state.front) return
  const front = all(members).find(([, s]) => s.id === state.front)?.[1]
  if ((msg.behind === true || now - state.sat < 3000) && isLong(front?.pose?.bike)) return state.front
  delete state.front
}
// The one in front got off or left the town.
export function release(id, members) {
  for (const [ws, s] of all(members)) if (s.front === id) {
    delete s.front
    if (s.pose) delete s.pose.behind
    ws.serializeAttachment(s)
  }
}
