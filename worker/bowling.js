// The six lanes of しおさいボウル. Like the card tables they are kept in memory while somebody plays,
// with a copy on the connection of one of the players; there is no timer while nobody is there. The
// best scores of the day are written down once at the end of a game.
import { Lane, lanes } from '../src/bowling-table.js'
import { today } from '../src/earnings.js'

export const bowlingRoom = 'door100'
export const topMost = 5
const secure = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296

export class Bowling {
  constructor(town, kv, { random = secure, now = () => Date.now(), later = (f, ms) => setTimeout(f, ms), stop = id => clearTimeout(id) } = {}) {
    Object.assign(this, { town, kv, random, now, later, stop, timer: null, lanes: null })
  }
  find(id) { return this.town.members().find(ws => ws.deserializeAttachment().id === id) }
  send(ws, event) {
    try { ws.send(JSON.stringify({ type: 'bowling', ...event })) } catch {}
  }
  all(event) {
    for (const ws of this.town.members()) if (ws.deserializeAttachment().room === bowlingRoom) this.send(ws, event)
  }
  load() {
    if (this.lanes) return this.lanes
    const states = this.town.members().map(ws => ws.deserializeAttachment())
    this.lanes = Array.from({ length: lanes }, (_, t) => {
      const saved = states.map(m => m.bowling?.t === t ? m.bowling.s : null).filter(Boolean).sort((a, b) => b.rev - a.rev)[0]
      return new Lane(t, this.io(t), saved)
    })
    const here = new Set(states.filter(m => m.room === bowlingRoom).map(m => m.id))
    for (const lane of this.lanes) for (const p of [...lane.s.queue, ...lane.people]) if (!here.has(p.id)) lane.leave(p.id)
    return this.lanes
  }
  io(t) {
    return {
      now: this.now, random: this.random,
      name: id => this.find(id)?.deserializeAttachment().name ?? 'ゲスト',
      tell: (id, event) => { const ws = this.find(id); if (ws) this.send(ws, event) },
      room: view => this.all(view),
      prize: (id, result) => {
        const ws = this.find(id)
        if (!ws) return null
        this.honour(ws, result)
        return this.town.bank.reward(ws, 'bowling', result, this.now())
      },
      keep: () => this.keep(t),
    }
  }
  // Nobody plays on two lanes, so one copy for each connection is enough.
  keep(t) {
    const lane = this.lanes?.[t]
    if (!lane) return
    const owner = [...lane.people, ...lane.s.queue][0]?.id
    for (const ws of this.town.members()) {
      const m = ws.deserializeAttachment()
      if (m.id !== owner && m.bowling?.t !== t) continue
      m.bowling = m.id === owner ? { t, s: lane.s } : undefined
      ws.serializeAttachment(m)
    }
  }
  get top() {
    const saved = this.board ??= this.kv?.get('bowling') ?? null
    return saved?.day === today(this.now()) ? saved.top : []
  }
  // Full games with open gutters only, and never the keeper of the town.
  honour(ws, { score, length, bumpers }) {
    const m = ws.deserializeAttachment()
    if (length !== 10 || bumpers || !score || this.town.bank.isWarden?.(m)) return
    const old = this.top, mine = old.find(e => e.name === m.name)
    if (mine && mine.score >= score) return
    const top = [...old.filter(e => e !== mine), { name: m.name, score }].sort((a, b) => b.score - a.score).slice(0, topMost)
    if (!top.some(e => e.name === m.name)) return
    this.board = { day: today(this.now()), top }
    try { this.kv?.put('bowling', this.board) } catch {}
    this.all({ top })
  }
  arm() {
    if (this.timer !== null) this.stop(this.timer)
    this.timer = null
    const due = this.lanes.map(l => l.s.due).filter(Boolean)
    if (due.length) this.timer = this.later(() => { this.timer = null; this.wake() }, Math.max(20, Math.min(...due) - this.now()))
  }
  wake() {
    if (!this.lanes && !this.town.members().some(ws => ws.deserializeAttachment().bowling)) return
    for (const lane of this.load()) lane.tick(this.now())
    this.arm()
  }
  handle(ws, state, msg) {
    const lane = Number.isInteger(msg.t) && this.load()[msg.t]
    if (!lane) return
    if (state.room !== bowlingRoom) return this.send(ws, { t: msg.t, text: 'ボウリング場のレーンで遊べます', out: true })
    if (msg.act === 'sit') for (const other of this.lanes) if (other !== lane) other.leave(state.id)
    lane.act(state.id, msg)
    this.arm()
  }
  moved(ws) {
    const m = ws.deserializeAttachment()
    if (!m?.id) return
    if (m.room !== bowlingRoom) return this.leave(m)
    for (const lane of this.load()) this.send(ws, { ...lane.view(), quiet: true })
    this.send(ws, { top: this.top })
    this.arm()
  }
  leave({ id }) {
    if (!this.lanes && !this.town.members().some(ws => ws.deserializeAttachment().bowling)) return
    for (const lane of this.load()) lane.leave(id)
    this.arm()
  }
}
