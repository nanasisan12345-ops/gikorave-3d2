import { DurableObject } from 'cloudflare:workers'

function clean(value, limit) {
  if (typeof value !== 'string') return ''
  const text = value.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').trim()
  if (Array.from(text).length > limit || /死ね|殺す|しねよ|ころすぞ/.test(text.normalize('NFKC').replace(/\s/g, ''))) return ''
  return text
}
const person = ({ id, name }) => ({ id, name })

export class Town extends DurableObject {
  async fetch() {
    const [client, ws] = Object.values(new WebSocketPair())
    if (this.clients().length >= 20) {
      ws.accept()
      ws.close(4001, 'full')
    } else {
      this.ctx.acceptWebSocket(ws)
      ws.serializeAttachment({ expires: Date.now() + 12000 })
      const alarm = await this.ctx.storage.getAlarm()
      if (!alarm || alarm > Date.now() + 15000) await this.ctx.storage.setAlarm(Date.now() + 15000)
    }
    return new Response(null, { status: 101, webSocket: client })
  }
  clients() {
    return this.ctx.getWebSockets().filter(ws => ws.readyState === 1 && ws.deserializeAttachment()?.expires)
  }
  members() {
    return this.clients().filter(ws => ws.deserializeAttachment().id)
  }
  broadcast(event, except) {
    const data = JSON.stringify(event)
    for (const peer of this.members()) {
      if (peer === except) continue
      try {
        peer.send(data)
      } catch {
        this.remove(peer, 1011)
      }
    }
  }
  remove(ws, code) {
    const member = ws.deserializeAttachment()
    if (!member?.expires) return
    ws.serializeAttachment(null)
    if (member.id) this.broadcast({ type: 'left', id: member.id })
    if (code) ws.close(code, 'ended')
  }
  webSocketClose(ws) { this.remove(ws) }
  webSocketError(ws) { this.remove(ws, 1011) }

  async alarm() {
    const now = Date.now()
    for (const ws of this.ctx.getWebSockets()) {
      if (ws.deserializeAttachment()?.expires <= now) this.remove(ws, 4002)
    }
    const reports = await this.ctx.storage.get('reports')
    const retained = reports?.filter(r => r.at + 86400000 > now) ?? []
    if (reports && reports.length !== retained.length) {
      if (retained.length) await this.ctx.storage.put('reports', retained)
      else await this.ctx.storage.delete('reports')
    }
    if (this.clients().length) await this.ctx.storage.setAlarm(now + 30000)
    else if (retained.length) await this.ctx.storage.setAlarm(retained[0].at + 86400000)
  }
  async webSocketMessage(ws, raw) {
    const state = ws.deserializeAttachment()
    if (!state?.expires) return
    const now = Date.now()
    if (typeof raw !== 'string' || raw.length > 512) return this.remove(ws, 1008)
    if (!state.window || now - state.window >= 10000) {
      Object.assign(state, { window: now, packets: 0, posts: 0 })
    }
    if (++state.packets > 12) return this.remove(ws, 1008)
    ws.serializeAttachment(state)
    let msg
    try { msg = JSON.parse(raw) } catch { return this.remove(ws, 1008) }
    const notice = text => ws.send(JSON.stringify({ type: 'notice', text }))
    if (!state.id) {
      const name = clean(msg?.name, 12)
      if (msg?.type !== 'join' || !name) return this.remove(ws, 4003)
      const peers = this.members().map(peer => person(peer.deserializeAttachment()))
      const taken = new Set(peers.map(p => p.name.normalize('NFKC').toLowerCase()))
      let unique = name
      for (let i = 2; taken.has(unique.normalize('NFKC').toLowerCase()); i++) unique = name + '・' + i
      Object.assign(state, { id: crypto.randomUUID(), name: unique, expires: now + 90000 })
      ws.serializeAttachment(state)
      const self = person(state)
      ws.send(JSON.stringify({ type: 'welcome', self, peers }))
      this.broadcast({ type: 'joined', peer: self }, ws)
      return
    }
    if (msg?.type === 'ping') {
      state.expires = now + 90000
      ws.serializeAttachment(state)
      return ws.send('{"type":"pong"}')
    }
    if (msg?.type === 'leave') return this.remove(ws, 1000)
    if (msg?.type === 'report') {
      if (state.reportAt && now - state.reportAt < 30000) return notice('通報は30秒空けてください')
      const author = this.members().map(w => w.deserializeAttachment()).find(m => m.id === msg.id)
      const post = author?.recent?.find(p => p.key === msg.key)
      if (!post || author.id === state.id) return notice('この発言の通報期限が過ぎました')
      state.reportAt = now
      ws.serializeAttachment(state)
      const reports = (await this.ctx.storage.get('reports')) ?? []
      reports.push({ at: now, author: person(author), text: post.text, reporter: state.id })
      await this.ctx.storage.put('reports', reports.slice(-100))
      return notice('発言を通報しました')
    }
    if (msg?.type !== 'say') return this.remove(ws, 1008)
    const text = clean(msg.text, 80)
    if (!text) return notice('内容を確認して80文字以内で送ってください')
    if (++state.posts > 5) return notice('少し間を空けてください')
    const key = crypto.randomUUID()
    state.recent = [...(state.recent ?? []), { key, text }].slice(-3)
    ws.serializeAttachment(state)
    this.broadcast({ type: 'post', id: state.id, key, text })
  }
}
