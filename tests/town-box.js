import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { sealOf } from '../worker/bank.js'

// The real town server, whole, without its network: only what the platform gives it is made up here.
registerHooks({ resolve: (name, context, next) => name === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}', shortCircuit: true } : next(name, context) })
globalThis.WebSocketPair = class { constructor() { const a = new Socket(), b = new Socket(); a.other = b; b.other = a; this[0] = a; this[1] = b } }
globalThis.Response = class extends Response { constructor(body, init) { super(body, init?.status === 101 ? { status: 200 } : init); this.webSocket = init?.webSocket } }
class Socket {
  readyState = 1; inbox = []; kept = null
  accept() {}
  send(data) { if (this.readyState !== 1) throw Error('closed'); this.other.inbox.push(JSON.parse(data)) }
  close(code) { for (const s of [this, this.other]) { s.readyState = 3; s.code ??= code } }
  serializeAttachment(v) { this.kept = structuredClone(v) }
  deserializeAttachment() { return structuredClone(this.kept) }
}
const { Town } = await import('../worker/town.js')

export const master = 'てすと・だけの・かぎ', seal = await sealOf(master), hex = n => n.toString(16).padStart(64, '0')
const calm = () => new Promise(f => setTimeout(f, 12))
export function town() {
  const db = new Map(), rows = new Map(), sockets = []
  const kv = { get: k => structuredClone(db.get(k)), put: (k, v) => { if (kv.full) throw Error('full'); db.set(k, structuredClone(v)) }, delete: k => db.delete(k) }
  const sql = { exec(q, id, data) {
    if (q.startsWith('SELECT')) return { toArray: () => rows.has(id) ? [{ data: rows.get(id) }] : [] }
    if (q.startsWith('DELETE')) rows.delete(id); else if (q.startsWith('INSERT')) rows.set(id, data)
  } }
  const ctx = { acceptWebSocket: ws => sockets.push(ws), getWebSockets: () => sockets, blockConcurrencyWhile: f => f(),
    storage: { kv, sql, transactionSync: f => f(), get: async k => kv.get(k), put: async (k, v) => kv.put(k, v), delete: async k => kv.delete(k), getAlarm: async () => null, setAlarm: async at => { ctx.alarm = at } } }
  const t = { db, rows, kv, ctx, box: new Town(ctx, { KEEPER: seal }), serial: 0,
    // Forgets everything that was not written down; the lines stay, as when the server sleeps.
    sleep() { t.box = new Town(ctx, { KEEPER: seal }) },
    async line(ip) {
      const r = await t.box.fetch({ url: 'https://x/town', headers: new Headers({ 'CF-Connecting-IP': ip ?? '9.9.9.' + ++t.serial }) }), ws = r.webSocket
      const v = { ws, get inbox() { return ws.inbox }, get closed() { return ws.code },
        say: async m => { if (ws.readyState === 1) await t.box.webSocketMessage(ws.other, JSON.stringify(m)); await calm() },
        all: type => ws.inbox.filter(m => m.type === type), last: (type, act) => ws.inbox.findLast(m => m.type === type && (!act || m.act === act)) }
      return v
    },
    async join(name, { keep, key, room = 'street', x = 0, z = 13, ip, writer } = {}) {
      const v = await t.line(ip)
      await v.say({ type: 'join', name, keep, writer })
      if (v.closed) return v
      v.id = v.last('welcome').self.id
      if (key) await v.say({ type: 'bank', act: 'open', key, fresh: true })
      if (!keep && room) { await v.say({ type: 'live', op: 'room', room }); await v.say(pose({ x, z })) }
      return v
    } }
  return t
}
export const pose = more => ({ type: 'pose', x: 0, z: 13, dir: 0, action: 'idle', avatar: 0, move: 0, seat: -1, ...more })
export const inRoom = more => pose({ x: -.5, z: -90.5, ...more })
// The keeper of this town: a purse that was opened with the key of the keeper.
export async function keeperOf(t, name = 'ひみつのひと', key = hex(1)) {
  const v = await t.join(name, { key })
  await v.say({ type: 'bank', act: 'link', key: hex(99), word: master })
  assert.equal(v.last('bank', 'keeper').data.way, true)
  return { v, key, name }
}
export const appointed = async (t, boss, name, key) => {
  await boss.say({ type: 'keep', act: 'issue', name })
  const { text } = boss.last('keep', 'word'), v = await t.join(name, { key })
  await v.say({ type: 'bank', act: 'link', key: hex(98), word: text })
  return { v, text, key }
}
