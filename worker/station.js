import { DurableObject } from 'cloudflare:workers'
import { program, live } from '../src/broadcast.js'
export { Town } from './town.js'

const sites = new Set(['https://nanasisan12345-ops.github.io', 'https://gikorave-3d2.pages.dev'])

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin')
    if (['/weather', '/news'].includes(url.pathname) && request.method === 'GET') {
      const weather = await env.TOWN.getByName(url.pathname === '/news' ? url.searchParams.get('check') === '1' ? 'check' : 'main' : 'tokyo-weather').fetch(request)
      const response = new Response(weather.body, weather)
      response.headers.append('Vary', 'Origin')
      if (sites.has(origin)) response.headers.set('Access-Control-Allow-Origin', origin)
      return response
    }
    if (!['/studio', '/town'].includes(url.pathname) || request.method !== 'GET') return new Response(null, { status: 404 })
    if (!sites.has(origin))
      return new Response(null, { status: 403 })
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
      return new Response(null, { status: 426 })
    if (url.pathname === '/town') {
      // A single isolated room for public smoke tests. Never accept arbitrary room names.
      const room = url.searchParams.get('check') === '1' ? 'check' : 'main'
      return env.TOWN.getByName(room).fetch(request)
    }
    return env.STUDIO.getByName('radio').fetch(request)
  },
}

// The host socket owns the programme. Attachments survive hibernation but
// vanish on disconnect. No chat, names, video files or history are stored.
export class Studio extends DurableObject {
  fetch() {
    const pair = new WebSocketPair()
    if (this.peers().length >= 20) {
      pair[1].accept()
      pair[1].close(4001, 'full')
    } else {
      this.ctx.acceptWebSocket(pair[1])
      this.send(pair[1])
    }
    return new Response(null, { status: 101, webSocket: pair[0] })
  }
  peers() {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === 1)
  }
  current() {
    const now = Date.now()
    for (const ws of this.peers()) {
      const song = ws.deserializeAttachment()?.song
      if (live(song, now)) return { owner: ws, song }
    }
    return { owner: null, song: null }
  }
  send(ws, error = null) {
    const { song, owner } = this.current()
    ws.send(JSON.stringify({ song, host: owner === ws, now: Date.now(), error }))
  }
  broadcast(except) {
    const { song, owner } = this.current()
    for (const ws of this.peers()) {
      if (ws === except) continue
      try {
        ws.send(JSON.stringify({ song, host: owner === ws, now: Date.now() }))
      } catch {
        ws.close(1011, 'gone')
      }
    }
  }
  webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 256) return ws.close(1008, 'invalid')
    const now = Date.now()
    const member = ws.deserializeAttachment() ?? {}
    if (!member.window || now - member.window >= 10000) {
      member.window = now
      member.count = 0
    }
    if (++member.count > 12) return ws.close(1008, 'rate')
    ws.serializeAttachment(member)
    let msg
    try {
      msg = JSON.parse(raw)
    } catch {
      return ws.close(1008, 'invalid')
    }
    if (msg?.type === 'sync') return this.send(ws)
    const { owner } = this.current()
    if (msg?.type === 'stop') {
      if (owner !== ws) return this.send(ws)
      member.song = null
    } else if (msg?.type === 'play') {
      if (owner) return this.send(ws, 'busy')
      const song = program(msg, now)
      if (!song) return this.send(ws, 'invalid')
      if (member.last && now - member.last < 5000) return this.send(ws, 'wait')
      member.last = now
      member.song = song
    } else return ws.close(1008, 'invalid')
    ws.serializeAttachment(member)
    this.broadcast()
  }
  webSocketClose(ws) {
    const member = ws.deserializeAttachment()
    if (member?.song) {
      ws.serializeAttachment(null)
      this.broadcast(ws)
    }
  }
  webSocketError(ws) {
    this.webSocketClose(ws)
  }
}
