import { closeEnough, isDrink } from '../src/drinks.js'

// A can only changes hands after the recipient accepts. Recheck both positions
// and the held item, even if the offer was valid before a warp or a disconnect.
export function share(ws, state, msg, now, members, notice) {
  if (!state.pose || state.room !== state.pose.room || msg.id === state.id ||
      !['offer','take'].includes(msg.act) || now < state.nextShare) return
  const peer = members.find(w => w.deserializeAttachment().id === msg.id)
  const other = peer?.deserializeAttachment()
  if (!other?.pose || other.room !== other.pose.room || !closeEnough(state.pose,other.pose))
    return notice('もう少し近づいてください')
  if (msg.act === 'offer') {
    if (!isDrink(state.pose.drink) || other.pose.drink) return notice('手が空いている人に渡せます')
    state.nextShare = now+3500
    state.offer = { to:other.id, kind:state.pose.drink, until:now+20000 }
    ws.serializeAttachment(state)
    peer.send(JSON.stringify({ type:'drink', act:'offer', id:state.id, kind:state.pose.drink }))
    return
  }
  const offer = other.offer
  if (state.pose.drink || !offer || offer.to !== state.id || offer.until <= now || offer.kind !== other.pose.drink)
    return notice('受け渡しの時間が過ぎました')
  delete other.offer
  other.pose.drink = null
  state.pose.drink = offer.kind
  state.nextShare = now+1000
  peer.serializeAttachment(other)
  ws.serializeAttachment(state)
  peer.send(JSON.stringify({ type:'drink', act:'given', id:state.id, kind:offer.kind }))
  ws.send(JSON.stringify({ type:'drink', act:'got', id:other.id, kind:offer.kind }))
}
