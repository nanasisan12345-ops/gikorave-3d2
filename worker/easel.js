import { decode, easelRoom, enough, life, pause, places, seen } from '../src/easel.js'

// The drawings on the screen of もなちゃと. Sent only to those in the room; one row in the storage.
export class Easel {
  constructor(town, kv) { Object.assign(this, { town, kv, items: null, last: new Map() }) }
  load(now) {
    this.items ??= this.kv.get('easel') ?? []
    const kept = this.items.filter(p => p.at + life > now)
    if (kept.length !== this.items.length) this.keep(kept)
    return this.items
  }
  keep(items) {
    this.items = items
    if (items.length) this.kv.put('easel', items)
    else this.kv.delete('easel')
  }
  // What others may know: not the key of the writer, nor who has complained.
  view({ id, at, author, name, art }) { return { id, at, author, name, art } }
  tell(event, now) {
    this.town.broadcast({ type: 'easel', now, ...event }, undefined, m => m.room === easelRoom)
  }
  moved(ws, now) {
    const m = ws.deserializeAttachment()
    if (m?.id && m.room === easelRoom) ws.send(JSON.stringify({ type: 'easel', now, all: this.load(now).map(this.view) }))
  }
  handle(ws, state, msg, now) {
    const answer = (text, act) => ws.send(JSON.stringify({ type: 'easel', now, text, act, id: msg.id }))
    if (state.room !== easelRoom) return answer('もなちゃとの画面の前で使えます')
    const items = this.load(now), mine = p => p.writer === state.writer || p.author === state.id
    if (msg.act === 'show') {
      const stop = this.town.guard?.stop(state, now)
      if (stop) return answer(stop)
      const strokes = decode(msg.art)
      if (!strokes || !seen(strokes)) return answer('この絵は出せませんでした')
      const before = Math.max(this.last.get(state.writer) ?? -Infinity, ...items.filter(mine).map(p => p.at))
      if (now - before < pause) return answer('次の絵まで、あと' + Math.ceil((pause - now + before) / 1000) + '秒です')
      this.last.set(state.writer, now)
      for (const [who, at] of this.last) if (now - at > pause) this.last.delete(who)
      const add = { id: crypto.randomUUID(), at: now, author: state.id, writer: state.writer, name: state.name, art: msg.art, flags: [] }
      const kept = [...items.filter(p => !mine(p)), add].slice(-places)
      try { this.keep(kept) } catch { this.items = items; return answer('いまは絵を出せません。すこし待ってください') }
      this.tell({ add: this.view(add), gone: items.filter(p => !kept.includes(p)).map(p => p.id) }, now)
      return answer('', 'show')
    }
    const p = items.find(p => p.id === msg.id)
    if (!p) return answer('この絵は、もう消えています', 'gone')
    if (msg.act === 'wipe' && (mine(p) || (this.town.keep?.mayTidy(state) ?? this.town.bank?.isWarden(state)))) {
      this.keep(items.filter(q => q !== p))
      if (!mine(p)) this.town.keep?.note(state, 'wipe', { name: p.name }, now)
      return this.tell({ gone: [p.id] }, now)
    }
    if (msg.act === 'report' && !mine(p) && !p.flags.includes(state.writer)) {
      p.flags.push(state.writer)
      const out = p.flags.length >= enough
      this.keep(out ? items.filter(q => q !== p) : [...items])
      if (out) this.tell({ gone: [p.id] }, now)
      this.town.guard?.report(state, { id: p.author, name: p.name, writer: p.writer }, '（絵）', now, 'picture').catch(() => {})
      return answer('通報して、画面から隠しました', 'report')
    }
    answer('この操作はできません')
  }
  // When the next one is due to go.
  expire(now) {
    const items = this.load(now)
    return items.length ? items[0].at + life : undefined
  }
}
