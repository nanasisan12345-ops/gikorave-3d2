import { venue, viewerLimit, leaveRadius, videoAllowed } from '../src/live-rooms.js'
import { rideRoom } from '../src/bicycle-plan.js'
import { TurnPool } from './turn.js'

const send = (ws, op, data = {}) => ws?.send(JSON.stringify({ type: 'live', op, ...data }))
const state = (ws) => ws.deserializeAttachment()
const save = (ws, data) => ws.serializeAttachment(data)
const fail = (ws, reason, host) => send(ws, 'error', { reason, host })
const links = (m) => m.links || []
const nearby = (a, b) => a.pose && b.pose && Math.hypot(a.pose.x - b.pose.x, a.pose.z - b.pose.z) <= leaveRadius + 1
function allowedSDP(sdp, video, relay, offer) {
  if (typeof sdp !== 'string' || sdp.length > 14500 || !sdp.startsWith('v=0\r\n')) return false
  const sections = sdp.split(/^m=/m).slice(1)
  return sections.length === (video ? 2 : 1) &&
    sections.every((s, i) => s.startsWith(i ? 'video ' : 'audio ') &&
      (offer ? /^a=sendonly\r?$/m : /^a=recvonly\r?$/m).test(s)) &&
    !/^a=(?:sendrecv|inactive)\b/m.test(sdp) &&
    sdp.split(/\r?\n/).every((line) => !line.startsWith('a=candidate:') || candidateType(line, relay))
}
const candidateType = (s, relay) => relay ? / typ relay\b/.test(s) : / typ (host|srflx|prflx)\b/.test(s)

export class RoomLive {
  constructor(town, turn = new TurnPool(town.env?.METERED_TURN_SECRET, fetch, Date.now, town.ctx.storage), video = videoAllowed) {
    this.town = town
    this.turn = turn
    this.video = video
  }
  // Who is where, by the room the server believes in. Once in the welcome, afterwards one change at a time.
  places() {
    return Object.fromEntries(this.members().filter(([, m]) => m.room).map(([, m]) => [m.id, m.room]))
  }
  members() {
    return this.town.members().map((socket) => [socket, state(socket)])
  }
  status(to) {
    const all = this.members().map(([, m]) => m)
    const channels = all.filter((m) => m.casting && m.channel).map((m) => ({
      host: m.id, room: m.room, channel: m.channel, video: m.casting === 2,
      viewers: all.filter((v) => links(v).some((l) => l.host === m.id && l.ready)).length,
    }))
    if (to) send(to, 'status', { channels })
    else this.town.broadcast({ type: 'live', op: 'status', channels })
  }
  drop(ws, m, link, reason, silent = false) {
    m.links = links(m).filter((l) => l.token !== link.token)
    save(ws, m)
    const host = this.members().find(([, h]) => h.id === link.host)?.[0]
    send(host, 'drop', { token: link.token, reason })
    if (!silent) send(ws, 'ended', { host: link.host, token: link.token, reason })
  }
  endCast(ws, m) {
    if (!m.casting) return
    delete m.casting
    delete m.channel
    save(ws, m)
    for (const [peer, viewer] of this.members()) {
      for (const link of links(viewer)) if (link.host === m.id) this.drop(peer, viewer, link, 'gone')
    }
  }
  close(ws, m) {
    if (!m.room) return
    const changed = m.casting || links(m).length
    this.endCast(ws, m)
    for (const link of links(m)) this.drop(ws, m, link, null, true)
    if (changed) this.status()
  }
  async alarm(now) {
    const active = this.members().some(([, m]) => links(m).some((l) => l.round === 2))
    const blocked = active ? await this.turn.check() : null
    let changed = false
    for (const [ws, m] of this.members()) {
      for (const l of links(m)) {
        const problem = l.round === 2 && blocked || (l.expires <= now && 'expired') ||
          (!l.ready && l.until <= now && 'network')
        if (problem) {
          this.drop(ws, m, l, problem)
          changed = true
        }
      }
    }
    if (changed) this.status()
  }
  // Both participants can notice a failure. The generation number makes
  // simultaneous requests idempotent and discards late trickle candidates.
  async retry(peer, viewer, link, now) {
    if (link.round === 1 && !link.answered) {
      this.drop(peer, viewer, link, 'negotiation')
      return this.status()
    }
    const round = ++link.round
    if (round > 2) {
      this.drop(peer, viewer, link, 'network')
      return this.status()
    }
    Object.assign(link, { ready: false, offered: false, answered: false, sent: 0, received: 0, until: now + 30000 })
    save(peer, viewer)
    this.status()
    let lease
    if (round === 2) {
      const all = this.members()
      if (all.flatMap(([, m]) => links(m)).filter((l) => l.round === 2).length > 3)
        return this.drop(peer, viewer, link, 'relayFull')
      if (!viewer.ticketAt || now - viewer.ticketAt >= 60000) {
        viewer.ticketAt = now
        viewer.tickets = 0
      }
      if (++viewer.tickets > 3) return this.drop(peer, viewer, link, 'rate')
      save(peer, viewer)
      lease = await this.turn.prepare()
      // Never use an attachment captured before an asynchronous request.
      viewer = state(peer)
      const token = link.token
      link = viewer && links(viewer).find((l) => l.token === token)
      if (!link || link.round !== round) return
      if (lease.reason) return this.drop(peer, viewer, link, lease.reason)
      link.expires = lease.expires
      link.until = Math.max(Date.now(), lease.available) + 30000
      save(peer, viewer)
    }
    const host = this.members().find(([, m]) => m.id === link.host && m.casting && m.room === viewer.room)
    if (!host || !nearby(host[1], viewer)) return this.drop(peer, viewer, link, 'gone')
    const next = { token: link.token, round, iceServers: lease?.iceServers,
      lifetime: lease ? lease.expires - Date.now() : undefined,
      delay: lease ? Math.max(0, lease.available - Date.now()) : 0 }
    send(peer, 'retry', next)
    send(host[0], 'retry', next)
  }
  handle(ws, m, msg, now) {
    const { op, token } = msg
    if (op === 'room') {
      if (typeof msg.room !== 'string' || !/^(street|plaza|stairs|hill|sea|island|jinja|club|arcade|door[0-9]{1,3})$/.test(msg.room))
        return fail(ws, 'room')
      if (m.room !== msg.room) {
        this.close(ws, m)
        const pose = m.pose
        if (pose) this.town.broadcast({ type: 'gone', id: m.id }, ws)
        delete m.pose
        m.room = msg.room
        save(ws, m)
        this.town.broadcast({ type: 'live', op: 'at', id: m.id, room: m.room }, ws)
        // Into a shop, or up the hill by the map: the bicycle stays in the street.
        if (pose?.bike && !rideRoom(m.room)) this.town.bikes?.ended(m, pose, now)
      }
      return this.status(ws)
    }
    if (op === 'stop') {
      if (!m.casting) return
      this.endCast(ws, m)
      return this.status()
    }
    if (op === 'unwatch') {
      const link = links(m).find((l) => l.host === msg.host)
      if (link) {
        this.drop(ws, m, link, null, true)
        this.status()
      }
      return
    }
    const place = venue(m.room)
    if (!place) return fail(ws, 'room', msg.host)
    const members = this.members().filter(([, h]) => h.room === m.room)
    if (op === 'start' || op === 'watch') {
      if (!m.pose || m.pose.ticket) return fail(ws, 'position', msg.host)
      if (!m.attemptAt || now - m.attemptAt >= 60000) {
        m.attemptAt = now
        m.attempts = 0
      }
      m.attempts++
      save(ws, m)
      if (m.attempts > 15) return fail(ws, 'rate', msg.host)
      if (op === 'start') {
        const n = msg.channel
        // Also for a page that was opened while there were pictures, and for one that was tampered with.
        // Such a page knows this answer: no broadcast here.
        if (msg.video && !this.video) return fail(ws, 'room')
        if (m.casting || !Number.isInteger(n) || n < 1 || n > place.channels ||
            members.some(([, p]) => p.channel === n)) return fail(ws, 'busy')
        m.casting = msg.video === true ? 2 : 1
        m.channel = n
        save(ws, m)
        this.status()
        return
      }
      const host = members.find(([, p]) => p.casting && p.id === msg.host)
      if (!host || host[0] === ws || (host[1].casting === 2) !== msg.video) return fail(ws, 'gone', msg.host)
      if (!nearby(host[1], m)) return fail(ws, 'distance', msg.host)
      const reservations = members.filter(([, v]) => links(v).some((l) => l.host === msg.host))
      if (reservations.some(([socket]) => socket === ws)) return
      if (reservations.length >= viewerLimit(msg.video)) return fail(ws, 'full', msg.host)
      const link = { token: crypto.randomUUID(), host: msg.host, round: 0, until: now + 30000, sent: 0, received: 0 }
      m.links = [...links(m), link]
      save(ws, m)
      send(ws, 'watching', { host: msg.host, token: link.token })
      send(host[0], 'add', { token: link.token })
      return
    }
    const pair = members.find(([, p]) => links(p).some((l) => l.token === token))
    if (!pair) return
    const [peer, viewer] = pair
    const link = viewer.links.find((l) => l.token === token)
    const host = members.find(([, p]) => p.id === link.host && p.casting)
    if (!host || (ws !== peer && ws !== host[0]) || msg.round !== link.round) return
    const casting = ws === host[0], dest = casting ? peer : host[0]
    const header = { token, round: link.round }
    if (op === 'retry') return this.retry(peer, viewer, link, now)
    if (op === 'reject') {
      this.drop(peer, viewer, link, 'network')
      return this.status()
    }
    if (op === 'ready' && !casting && link.answered && !link.ready) {
      link.ready = true
      save(peer, viewer)
      return this.status()
    }
    if (op === 'ice') {
      const { candidates } = msg
      if (!(casting ? link.offered : link.answered) || !Array.isArray(candidates) ||
          candidates.length > 12 || !candidates.length) return
      const count = casting ? 'sent' : 'received'
      if (link[count] + candidates.length > 32) return
      const clean = []
      for (const c of candidates) {
        if (!c || typeof c.candidate !== 'string' || !/^candidate:[^\r\n]{1,600}$/.test(c.candidate) ||
            !candidateType(c.candidate, link.round === 2) || ![0, 1].includes(c.sdpMLineIndex)) return
        clean.push({ candidate: c.candidate, sdpMLineIndex: c.sdpMLineIndex })
      }
      link[count] += clean.length
      save(peer, viewer)
      return send(dest, op, { ...header, candidates: clean })
    }
    const offer = op === 'offer' && casting && !link.offered
    const answer = op === 'answer' && !casting && link.offered && !link.answered
    if (!offer && !answer) return
    if (!allowedSDP(msg.sdp, host[1].casting === 2, link.round === 2, offer)) {
      this.drop(peer, viewer, link, 'format')
      return this.status()
    }
    if (offer) link.offered = true
    else link.answered = true
    save(peer, viewer)
    send(dest, op, { ...header, sdp: msg.sdp })
  }
}
