// The room of the keeper of the town. Whoever is in there came over a connection of its own that was
// veiled from its first word: town.members() does not know them, so nothing that is said about the
// visitors can speak of them. For the others they left the town like anybody who leaves it, and when
// they come back they arrive like anybody who arrives, under a new number.
//
// Three ways in, each a secret of 64 digits of which only the fingerprint is known here: the purse of
// the keeper, the purse of somebody the keeper has appointed, and an invitation for a while.
import { characters } from '../src/characters.js'
import { sayLimit } from '../src/chat-area.js'
import { validGesture, cooldown } from '../src/gestures.js'
import { logMost } from '../src/guard.js'
import { guestMinutes, guestsMost, insideMost, keepRoom, offerFor, staffMost } from '../src/keep.js'
import { size } from '../src/keeper-room-plan.js'
import { validOutfit } from '../src/outfit.js'
import { moves } from '../src/steps.js'
import { digest } from './bank.js'
import { phrase, plain } from './words.js'

const secret = () => [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('')
export const passOf = text => digest('staff:' + plain(text))
const hands = ['offer', 'take', 'decline', 'cancel']

export class Keep {
  constructor(town, kv) { Object.assign(this, { town, kv, lists: {} }) }
  // ---- Two short lists that outlive a sleep of the server. Written first, then believed.
  list(name) { return this.lists[name] ??= this.kv.get(name) ?? [] }
  put(name, list) { this.save({ [name]: list }) }
  // Several at once: all of them or none, so that nothing happens without its line in the record.
  save(lists) {
    this.town.ctx.storage.transactionSync(() => {
      for (const name in lists) if (lists[name].length) this.kv.put(name, lists[name]); else this.kv.delete(name)
    })
    Object.assign(this.lists, lists)
  }
  // The record of what was done from here, or by whoever may come in here. Nobody can take a line out.
  nameOf({ name, purse, veil }) { return this.staff.find(s => s.purse && s.purse === (veil?.purse ?? purse))?.name ?? name }
  logged(state, act, more, now) { return [...this.list('keepLog'), { at: now, by: this.nameOf(state), act, ...more }].slice(-logMost) }
  note(state, act, more, now = Date.now()) { try { this.save({ keepLog: this.logged(state, act, more, now) }) } catch {} }
  // Who looks after the boards of the town: the keeper, and those the keeper has appointed.
  mayTidy(m) { return this.town.bank.isWarden(m) || this.isStaff(m.purse) }
  get staff() { return this.list('keepStaff') }
  get guests() { return this.list('keepGuests') }
  isStaff(purse) { return !!purse && this.staff.some(s => s.purse === purse) }

  insiders() { return this.town.everyone().filter(ws => ws.deserializeAttachment().veil) }
  // To those in the room and to nobody else.
  whisper(event, except, only) {
    const data = JSON.stringify(event)
    for (const ws of this.insiders()) if (ws !== except && (!only || only(ws.deserializeAttachment()))) try { ws.send(data) } catch { this.town.remove(ws, 1011) }
  }
  send(ws, event) { try { ws.send(JSON.stringify({ type: 'keep', ...event })) } catch {} }

  // ---- Coming in.
  // Who this key belongs to, if it opens the door at all.
  admit(key, now) {
    const guest = this.guests.find(g => g.hash === key)
    if (guest) {
      if ((guest.until ?? guest.offer) <= now) return null
      // The time runs from the first step into the room, also when the connection breaks in between.
      const until = guest.until ?? now + guest.minutes * 60000
      if (!guest.until) this.put('keepGuests', this.guests.map(g => g === guest ? { ...g, until } : g))
      return { role: 'guest', guest: guest.id, until }
    }
    const purse = this.town.bank.glance(key)
    return purse?.keeper ? { role: 'keeper', purse: purse.id } : purse && this.isStaff(purse.id) ? { role: 'staff', purse: purse.id } : null
  }
  async join(ws, msg, name) {
    const key = typeof msg.keep === 'string' && /^[0-9a-f]{64}$/.test(msg.keep) ? await digest(msg.keep) : null
    const now = Date.now(), state = ws.deserializeAttachment()
    // Somebody may have left, or asked twice, while this was worked out.
    if (!state?.expires || state.id) return
    const veil = key && this.admit(key, now)
    const writer = typeof msg.writer === 'string' && /^[0-9a-f-]{36}$/.test(msg.writer) ? msg.writer : undefined
    // Whoever was banned after they had been invited.
    if (!veil || veil.role === 'guest' && this.town.guard.barred({ writer }, now)) return this.town.remove(ws, 4005)
    // The same person again: the connection before is dead, whether it knows it or not.
    for (const old of this.insiders()) {
      const v = old.deserializeAttachment().veil
      if (v.purse ? v.purse === veil.purse : v.guest === veil.guest) this.town.remove(old, 4007)
    }
    if (veil.role !== 'keeper' && this.insiders().length >= insideMost) return this.town.remove(ws, 4001)
    delete state.spare
    Object.assign(state, { id: crypto.randomUUID(), name, expires: now + 90000, room: keepRoom, veil })
    state.writer = writer ?? state.id
    ws.serializeAttachment(state)
    this.town.welcome(ws, state, msg, now, { role: veil.role, until: veil.until })
    this.whisper({ type: 'joined', peer: { id: state.id, name, in: veil.role } }, ws)
    this.tell()
  }
  // Away from the room, by whoever may say so or because the time is over.
  eject(ws, why) {
    this.send(ws, { act: 'over', why })
    this.town.remove(ws, 4006)
  }
  left(member, now = Date.now()) {
    this.whisper({ type: 'left', id: member.id })
    this.tidy(now)
    this.tell()
  }
  tidy(now) {
    for (const ws of this.insiders()) if (ws.deserializeAttachment().veil.until <= now) this.eject(ws, 'time')
    const kept = this.guests.filter(g => (g.until ?? g.offer) > now)
    if (kept.length !== this.guests.length) { this.put('keepGuests', kept); this.tell() }
  }
  // When somebody has to be looked at next, for the alarm.
  next() { return Math.min(Infinity, ...this.guests.map(g => g.until ?? g.offer)) }

  // ---- What is said from inside. Only what is named here is heard at all.
  hear(ws, state, msg, now, raw, notice) {
    if (state.veil.until <= now) return this.tidy(now)
    const count = what => { state[what] = (state[what] || 0) + 1; ws.serializeAttachment(state); return state[what] }
    switch (msg?.type) {
      case 'ping':
        state.expires = now + 90000
        ws.serializeAttachment(state)
        return ws.send(JSON.stringify({ type: 'pong', ...this.town.musicState(msg.sent) }))
      case 'leave':
        // Whoever was invited and goes has been here; the invitation is used up.
        if (state.veil.guest) this.put('keepGuests', this.guests.filter(g => g.id !== state.veil.guest))
        return this.town.remove(ws, 1000)
      case 'pose': return count('poses') > 46 ? this.town.remove(ws, 1008) : this.pose(ws, state, msg, raw)
      case 'gesture':
        if (!state.pose || !validGesture(msg.kind) || now < state.nextGesture || raw.length > 96) return
        state.nextGesture = now + cooldown * 1000
        ws.serializeAttachment(state)
        return this.whisper({ type: 'gesture', id: state.id, kind: msg.kind }, ws)
      case 'say': return this.say(ws, state, msg, notice)
      case 'tongue': return raw.length > 64 || count('tableActions') > 24 ? undefined : this.town.words.listen(ws, state, msg.to)
      // Who is on the air in the town, for the list of places.
      case 'live': return msg.op === 'room' && count('signals') < 64 ? this.town.live.status(ws) : undefined
      case 'bank':
        if (count('bank') > 90) return this.town.remove(ws, 1008)
        if (hands.includes(msg.act)) return this.town.bank.send(ws, { act: 'no', id: msg.id, text: 'この部屋では、ポイの手渡しはできません' })
        return this.town.bank.handle(ws, state, msg, now, raw.length)
      // What one writes on a board everybody can read would tell that one is here.
      case 'desk':
        if (raw.length > 1024 || count('tableActions') > 24) return
        if (['post', 'edit'].includes(msg.act)) return ws.send(JSON.stringify({ type: 'desk', act: msg.act, id: msg.id, error: 'この部屋からは書けません。街に戻ってからどうぞ' }))
        return this.town.desk.handle(ws, state, msg, now)
      case 'notes':
        if (raw.length > 512 || count('tableActions') > 24) return
        return ws.send(JSON.stringify({ type: 'notes', ...this.town.wall.snapshot(now), reply: msg.act, id: msg.id, error: 'この部屋からは書けません。街に戻ってからどうぞ' }))
      case 'keep': return raw.length > 256 || count('tableActions') > 40 ? undefined : this.act(ws, state, msg, now)
    }
  }
  pose(ws, state, { x, z, dir, action, avatar, move, seat, outfit, up, robe }, raw) {
    if (raw.length > 256 || outfit !== undefined && !validOutfit(outfit)) return
    if (![x, z, dir].every(Number.isFinite) || Math.abs(x) > size.w / 2 || Math.abs(z + 90) > size.d / 2 || Math.abs(dir) > 100 ||
      !Number.isInteger(avatar) || !characters[avatar] || !Number.isInteger(move) || !moves[move] || !Number.isInteger(seat) || seat < -1 || seat > 20 ||
      !['idle', 'walk', 'dance', 'sit'].includes(action)) return
    const pose = { type: 'pose', id: state.id, room: keepRoom, x, z, dir, action, avatar, move, seat, outfit }
    if (up === true) pose.up = true
    if (robe === true && this.town.bank.isWarden(state)) pose.warden = pose.robe = true
    state.pose = pose
    ws.serializeAttachment(state)
    this.whisper(pose, ws)
  }
  // Never to the town, whatever the message asks for.
  say(ws, state, msg, notice) {
    const text = this.town.clean(msg.text)
    if (!text) return notice('内容を確認して' + sayLimit + '文字以内で送ってください')
    if (++state.posts > 5) return notice('少し間を空けてください')
    ws.serializeAttachment(state)
    const key = crypto.randomUUID()
    this.whisper({ type: 'post', id: state.id, key, text, scope: 'here', warden: this.town.bank.asWarden(state) || undefined })
    return this.town.words?.hear(ws, state, key, text, m => !!m.veil)
  }

  // ---- The computer on the desk: who was appointed, who is invited.
  // Guests see nothing of it; the words for others are the keeper's alone.
  view(role) {
    const inside = new Map(this.insiders().map(ws => ws.deserializeAttachment()).map(m => [m.veil.purse ?? m.veil.guest, m.id]))
    return {
      act: 'list', now: Date.now(),
      guests: this.guests.map(({ id, peer, name, minutes, offer, until }) => ({ id, peer: until ? undefined : peer, name, minutes, offer: until ? undefined : offer, until, inside: inside.get(id) })),
      ...this.town.guard.people(role, Date.now()),
      staff: role === 'keeper' ? this.staff.map(({ id, name, at, purse }) => ({ id, name, at, used: !!purse, inside: inside.get(purse) })) : undefined,
    }
  }
  tell() {
    for (const ws of this.insiders()) {
      const { role } = ws.deserializeAttachment().veil
      if (role !== 'guest') this.send(ws, this.view(role))
    }
  }
  act(ws, state, msg, now) {
    const { role } = state.veil, no = text => this.send(ws, { act: 'no', text })
    if (role === 'guest') return
    this.tidy(now)
    try {
      if (msg.act === 'list') return this.send(ws, this.view(role))
      if (msg.act === 'invite') return this.invite(ws, state, msg, now, no).catch(() => no('いまは招待できません'))
      if (msg.act === 'end') return this.end(msg.id, state)
      if (this.town.guard.handles.has(msg.act)) return this.town.guard.act(ws, state, msg, now, no)
      if (role !== 'keeper') return no('合言葉を出せるのは、管理人だけです')
      if (msg.act === 'issue') return this.issue(ws, state, msg, now, no).catch(() => no('いまは合言葉を作れません'))
      if (msg.act === 'revoke') return this.revoke(msg.id, state)
    } catch { no('いまは保存できません。すこし待ってください') }
  }
  async issue(ws, state, msg, now, no) {
    const name = this.town.clean(msg.name, 12)
    if (!name) return no('だれに渡す合言葉か、12文字までで書いてください')
    const text = phrase(), hash = await passOf(text)
    if (ws.deserializeAttachment()?.veil?.role !== 'keeper') return
    if (this.staff.length >= staffMost) return no('任命できるのは' + staffMost + '人までです')
    const one = { id: crypto.randomUUID(), name, at: now, hash }
    this.save({ keepStaff: [...this.staff, one], keepLog: this.logged(state, 'issue', { name }, now) })
    // Told this once; from now on only its fingerprint is known.
    this.send(ws, { act: 'word', id: one.id, name, text })
    this.tell()
  }
  // Somebody says the words at the bank: from now on their purse opens the room, and the words nothing.
  // True when it was taken, a text when not, nothing when it is no such word.
  redeem(hash, purse, keeper) {
    const one = this.staff.find(s => s.hash === hash)
    if (!one) return
    if (keeper) return 'これは、ほかの人に渡すための合言葉です'
    if (this.isStaff(purse)) return 'このおさいふは、もう任命されています'
    this.save({ keepStaff: this.staff.map(s => s === one ? { ...s, purse, hash: undefined } : s), keepLog: this.logged(one, 'redeem', { name: one.name }, Date.now()) })
    this.tell()
    return true
  }
  revoke(id, state) {
    const one = this.staff.find(s => s.id === id)
    if (!one) return
    this.save({ keepStaff: this.staff.filter(s => s !== one), keepLog: this.logged(state, 'revoke', { name: one.name }, Date.now()) })
    if (one.purse) for (const ws of this.town.everyone()) {
      const m = ws.deserializeAttachment()
      if (m.veil?.role === 'staff' && m.veil.purse === one.purse) this.eject(ws, 'revoked')
      // Their page stops showing the way at once.
      else if (m.purse === one.purse) this.town.bank.again(ws, m)
    }
    this.tell()
  }
  async invite(ws, state, msg, now, no) {
    const find = () => this.town.members().find(w => w.deserializeAttachment().id === msg.id)
    if (!guestMinutes.includes(msg.minutes) || !find()) return no('その人は、いま街にいません')
    const key = secret(), hash = await digest(key), peer = find()
    if (!peer || !ws.deserializeAttachment()?.veil) return
    if (this.guests.some(g => !g.until && g.peer === msg.id)) return no('この人の返事を待っています')
    if (this.guests.length >= guestsMost) return no('一度に招待できるのは' + guestsMost + '人までです')
    const { name } = peer.deserializeAttachment(), one = { id: crypto.randomUUID(), peer: msg.id, name, minutes: msg.minutes, offer: now + offerFor, hash }
    this.save({ keepGuests: [...this.guests, one], keepLog: this.logged(state, 'invite', { name, span: msg.minutes }, now) })
    this.send(peer, { act: 'invited', id: one.id, key, minutes: one.minutes, wait: offerFor })
    this.tell()
  }
  end(id, state) {
    const one = this.guests.find(g => g.id === id)
    if (!one) return
    this.save({ keepGuests: this.guests.filter(g => g !== one), ...state && { keepLog: this.logged(state, 'end', { name: one.name }, Date.now()) } })
    for (const ws of this.town.everyone()) {
      const m = ws.deserializeAttachment()
      if (m.veil?.guest === id) this.eject(ws, 'ended')
      else if (!one.until && m.id === one.peer) this.send(ws, { act: 'gone', id })
    }
    this.tell()
  }
  // From the town, all there is to say about the room: no, thank you.
  decline(state, msg) {
    const one = this.guests.find(g => g.id === msg.id && g.peer === state.id && !g.until)
    if (msg.act !== 'decline' || !one) return
    this.put('keepGuests', this.guests.filter(g => g !== one))
    this.whisper({ type: 'keep', act: 'declined', name: one.name }, undefined, m => m.veil.role !== 'guest')
    this.tell()
  }
}
