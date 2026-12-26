// The two card tables of the game corner and the one of ネコジャラ. They are kept in memory while somebody plays, with a copy on
// the connection of one of the players, so nothing is written to the storage. There is no timer
// while nobody sits there.
import { cardGames } from '../src/card-table.js'
import { makeTable } from '../src/neko-table.js'

export const cardRoom = 'door92'
const secure = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296

export class Cards {
  constructor(town, { random = secure, now = () => Date.now(), later = (f, ms) => setTimeout(f, ms), stop = id => clearTimeout(id) } = {}) {
    Object.assign(this, { town, random, now, later, stop, timer: null, tables: null })
  }
  find(id) { return this.town.members().find(ws => ws.deserializeAttachment().id === id) }
  send(ws, event) {
    try { ws.send(JSON.stringify({ type: 'cards', ...event })) } catch {}
  }
  load() {
    if (this.tables) return this.tables
    const states = this.town.members().map(ws => ws.deserializeAttachment())
    this.tables = cardGames.map((_, t) => {
      const saved = states.map(m => m.cards?.[t]).filter(Boolean).sort((a, b) => b.rev - a.rev)[0]
      return makeTable(t, this.io(t), saved)
    })
    // Whoever left while nothing was in memory.
    const here = new Set(states.filter(m => m.room === cardRoom).map(m => m.id))
    for (const table of this.tables) for (const p of [...table.s.queue, ...table.people]) if (!here.has(p.id)) table.leave(p.id)
    return this.tables
  }
  io(t) {
    return {
      now: this.now, random: this.random,
      name: id => this.find(id)?.deserializeAttachment().name ?? 'ゲスト',
      tell: (id, event) => { const ws = this.find(id); if (ws) this.send(ws, event) },
      room: viewOf => {
        for (const ws of this.town.members()) { const m = ws.deserializeAttachment(); if (m.room === cardRoom) this.send(ws, viewOf(m.id)) }
      },
      prize: (id, work, place, n, more) => { const ws = this.find(id); return ws ? this.town.bank.reward(ws, work, { place, n, ...more }, this.now()) : null },
      keep: () => this.keep(t),
    }
  }
  keep(t) {
    const table = this.tables?.[t]
    if (!table) return
    const owner = [...table.people, ...table.s.queue][0]?.id
    for (const ws of this.town.members()) {
      const m = ws.deserializeAttachment()
      if (m.id !== owner && !m.cards?.[t]) continue
      m.cards = { ...m.cards, [t]: m.id === owner ? table.s : undefined }
      ws.serializeAttachment(m)
    }
  }
  arm() {
    if (this.timer !== null) this.stop(this.timer)
    this.timer = null
    const due = this.tables.map(t => t.s.due).filter(Boolean)
    if (due.length) this.timer = this.later(() => { this.timer = null; this.wake() }, Math.max(20, Math.min(...due) - this.now()))
  }
  wake() {
    for (const table of this.load()) table.tick(this.now())
    this.arm()
  }
  handle(ws, state, msg) {
    const table = Number.isInteger(msg.t) && this.load()[msg.t]
    if (!table) return
    if (state.room !== cardRoom) return this.send(ws, { t: msg.t, text: 'ゲームコーナーのテーブルで遊べます', out: true })
    if (msg.act === 'sit') for (const other of this.tables) if (other !== table) other.leave(state.id)
    table.act(state.id, msg)
    this.arm()
  }
  // Into the room, or out of it.
  moved(ws) {
    const m = ws.deserializeAttachment()
    if (!m?.id) return
    if (m.room !== cardRoom) return this.leave(m)
    for (const table of this.load()) this.send(ws, table.view(m.id))
    this.arm()
  }
  leave({ id }) {
    if (!this.tables && !this.town.members().some(ws => ws.deserializeAttachment().cards)) return
    for (const table of this.load()) table.leave(id)
    this.arm()
  }
}
