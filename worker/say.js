import { placeOf } from '../src/chat-area.js'

// One spoken line, for the whole town or only for the people at the same place.
// The place is what the server knows about the sender, never what the message claims.
export function say(town, ws, state, msg, text, notice) {
  if (msg.scope !== undefined && msg.scope !== 'here') return
  const here = msg.scope === 'here', area = here && placeOf(state)
  if (here && !area) return notice('場所を確認しています。少し待ってから送ってください')
  if (++state.posts > 5) return notice('少し間を空けてください')
  const key = crypto.randomUUID()
  state.recent = [...(state.recent ?? []), { key, text }].slice(-2)
  ws.serializeAttachment(state)
  town.broadcast({ type: 'post', id: state.id, key, text, scope: here ? 'here' : undefined, warden: town.bank?.asWarden(state) || undefined }, undefined,
    here ? (m) => placeOf(m) === area : undefined)
}
