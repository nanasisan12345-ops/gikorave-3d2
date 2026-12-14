// Only exchange two bounded SDP descriptions per viewer. ICE candidates
// are gathered in the browser before sending, with no trickle or TURN.
const send = (ws, op, data = {}) => ws.send(JSON.stringify({ type: 'live', op, ...data }))
const state = (ws) => ws.deserializeAttachment()
const save = (ws, data) => ws.serializeAttachment(data)

export class RoomLive {
  constructor(town) {
    this.town = town
  }
  room(id) {
    return this.town.members().filter((w) => state(w).room === id)
  }
  status(id, exclude) {
    const room = this.room(id).filter((w) => w !== exclude)
    const host = room.find((w) => state(w).casting)
    const viewers = room.filter((w) => state(w).watching?.ready).length
    for (const w of room)
      send(w, 'status', {
        room: id,
        host: host ? state(host).id : null,
        viewers,
        video: host ? state(host).casting === 2 : false,
      })
  }
  close(ws, member, leaving = false) {
    const { room, casting, watching } = member
    if (!room) return
    if (casting) {
      for (const w of this.room(room)) {
        const peer = state(w)
        if (peer.watching?.host !== member.id) continue
        delete peer.watching
        save(w, peer)
        send(w, 'ended')
      }
    }
    if (watching) {
      const host = this.room(room).find((w) => state(w).id === watching.host)
      if (host) send(host, 'drop', { token: watching.token })
    }
    delete member.casting
    delete member.watching
    save(ws, member)
    if (casting || watching) this.status(room, leaving ? ws : null)
  }
  handle(ws, member, msg, now) {
    const { op, token } = msg
    const fail = (reason) => send(ws, 'error', { reason })
    if (op === 'room') {
      if (
        typeof msg.room !== 'string' ||
        !/^(street|plaza|stairs|hill|sea|club|arcade|door[0-9]{1,2})$/.test(msg.room)
      )
        return fail('room')
      this.close(ws, member, true)
      if (member.pose) {
        delete member.pose
        this.town.broadcast({ type: 'gone', id: member.id }, ws)
      }
      member.room = msg.room
      save(ws, member)
      this.status(member.room)
      return
    }
    if (!member.room) return fail('room')
    const room = this.room(member.room)
    const host = room.find((w) => state(w).casting)
    const viewers = room.filter((w) => state(w).watching)
    if (op === 'stop') return this.close(ws, member)
    if (op === 'start' || op === 'watch') {
      if (member.casting || member.watching) return fail('busy')
      if (!member.attemptAt || now - member.attemptAt >= 60000) {
        member.attemptAt = now
        member.attempts = 0
      }
      member.attempts++
      save(ws, member)
      if (member.attempts > 5) return fail('rate')
      if (op === 'start') {
        if (host) return fail('busy')
        member.casting = msg.video === true ? 2 : 1
        save(ws, member)
        this.status(member.room)
        return
      }
      if (!host || state(host).id !== msg.host) return fail('gone')
      if ((state(host).casting === 2) !== (msg.video === true)) return fail('gone')
      if (viewers.length >= 20) return fail('full')
      const link = { token: crypto.randomUUID(), host: msg.host, until: now + 30000 }
      member.watching = link
      save(ws, member)
      send(ws, 'watching', { token: link.token })
      send(host, 'add', { token: link.token })
      return
    }
    const peer = viewers.find((w) => state(w).watching.token === token)
    if (!peer || !host || (ws !== host && ws !== peer)) return
    const viewer = state(peer)
    const link = viewer.watching
    if (op === 'reject' && ws === host) {
      this.close(peer, viewer)
      return send(peer, 'error', { reason: 'network' })
    }
    if (op === 'ready' && ws === peer && link.answered && !link.ready) {
      link.ready = true
      save(peer, viewer)
      this.status(member.room)
      return
    }
    const offer = op === 'offer' && ws === host && !link.offered
    const answer = op === 'answer' && ws === peer && link.offered && !link.answered
    if (!offer && !answer) return
    const sdp = msg.sdp
    if (
      typeof sdp !== 'string' ||
      !sdp.startsWith('v=0\r\n') ||
      !/^m=audio /m.test(sdp) ||
      /^m=(?!(audio|video) )| typ relay\b|^a=sendrecv/m.test(sdp) ||
      (sdp.match(/^m=audio /gm) ?? []).length !== 1 ||
      (sdp.match(/^m=video /gm) ?? []).length !== (state(host).casting === 2 ? 1 : 0) ||
      sdp.length > 15000
    ) {
      this.close(peer, viewer)
      return send(peer, 'error', { reason: 'network' })
    }
    if (offer) link.offered = true
    else link.answered = true
    save(peer, viewer)
    send(offer ? peer : host, op, { token, sdp })
  }
}
