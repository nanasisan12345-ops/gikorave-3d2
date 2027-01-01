import { placeOf } from '../src/chat-area.js'

// One spoken line, for the whole town or only for the people at the same place.
// The place is what the server knows about the sender, never what the message claims.
export function say(town, ws, state, msg, text, notice) {
  if (msg.scope !== undefined && msg.scope !== 'here') return
  const here = msg.scope === 'here', area = here && placeOf(state)
  if (here && !area) return notice('場所を確認しています。少し待ってから送ってください')
  if (++state.posts > 5) return notice('少し間を空けてください')
  const key = crypto.randomUUID()
  // What a socket carries through a sleep of the server is small, so a long line is cut there. The whole
  // line stays in memory, where a report finds it as long as the server is awake.
  state.recent = [...(state.recent ?? []), { key, text: text.length > 80 ? text.slice(0, 79) + '…' : text }].slice(-2)
  const whole = new Map(state.recent.map(r => [r.key, town.lines?.get(state.id)?.get(r.key) ?? r.text]))
  whole.set(key, text)
  town.lines?.set(state.id, whole)
  ws.serializeAttachment(state)
  const only = here ? (m) => placeOf(m) === area : undefined
  town.broadcast({ type: 'post', id: state.id, key, text, scope: here ? 'here' : undefined, warden: town.bank?.asWarden(state) || undefined }, undefined, only)
  // The line itself never waits for its translation.
  return town.words?.hear(ws, state, key, text, only)
}
