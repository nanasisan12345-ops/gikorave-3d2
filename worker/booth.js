import { Booth, boothRoom } from '../src/dj-stage.js'

// The DJ booth of the game corner. What the DJ does arrives in small lists with the time of every
// move and goes on to the others in the room at once; they play it half a second later, all alike.
// The server keeps the sum of it, for those who come in later and for itself after a sleep.
export class DjBooth {
  constructor(town, kv, later = (f, ms) => setTimeout(f, ms)) { Object.assign(this, { town, kv, later, due: false }) }
  get booth() { return this.kept ??= new Booth(this.kv.get('booth')) }
  people(except) {
    return this.town.members().filter(ws => ws !== except).map(ws => ws.deserializeAttachment()).filter(m => m?.id && m.room === boothRoom).map(m => ({ id: m.id, name: m.name }))
  }
  // While somebody plays, one row every few seconds is enough.
  save(soon) {
    if (soon) return this.kv.put('booth', this.booth.s)
    if (this.due) return
    this.due = true
    this.later(() => { this.due = false; if (this.kept) this.kv.put('booth', this.kept.s) }, 4000)
  }
  send(m, except) { this.town.broadcast({ type: 'booth', ...m }, except, p => p.room === boothRoom) }
  // The small things: who plays, who waits. The state of the mix only goes to those who come in.
  tell(now, more) {
    const { mix, ...rest } = this.booth.view(now)
    void mix
    this.send({ time: now, ...rest, ...more })
  }
  settle(now, { changed, events }) {
    if (events.length) this.send({ e: events })
    if (changed) this.tell(now)
    if (changed || events.length) this.save(true)
  }
  moved(ws, now) {
    const m = ws.deserializeAttachment()
    if (!m?.id) return
    if (m.room !== boothRoom) {
      if (!m.atBooth) return
      delete m.atBooth
      ws.serializeAttachment(m)
      return this.left(m, now)
    }
    m.atBooth = true
    ws.serializeAttachment(m)
    const people = this.people()
    if (people.length === 1 && !this.booth.mine(people[0])) { this.booth.clear(); this.kv.delete('booth') }
    else this.settle(now, this.booth.wake(now, people))
    ws.send(JSON.stringify({ type: 'booth', time: now, ...this.booth.view(now) }))
  }
  left(m, now) {
    const people = this.people().filter(p => p.id !== m.id)
    if (!people.length) { this.booth.clear(); return this.kv.delete('booth') }
    this.settle(now, this.booth.gone(m, now))
  }
  handle(ws, state, msg, now) {
    const say = no => ws.readyState === 1 && ws.send(JSON.stringify({ type: 'booth', no }))
    if (state.room !== boothRoom) return say('here')
    const { booth } = this, p = { id: state.id, name: state.name }
    if (msg.op === 'mix') {
      if (!booth.play(p, msg.e, now)) return booth.mine(p) ? say('mix') : undefined
      this.send({ e: msg.e }, ws)
      return this.save()
    }
    if (msg.op === 'take' || msg.op === 'wait') {
      const due = booth.wake(now, this.people())
      this.settle(now, due)
      const no = booth[msg.op](p, now)
      if (no) return say(no)
      this.save(true)
      return this.tell(now)
    }
    if (msg.op === 'quit') return this.settle(now, booth.gone(p, now))
    if (msg.op === 'wake') return this.settle(now, booth.wake(now, this.people()))
    if (msg.op === 'cheer' || msg.op === 'mixed') {
      const good = msg.op === 'mixed'
      if (good && !booth.mine(p) || now < (state[good ? 'nextMixed' : 'nextClap'] ?? 0)) return
      state[good ? 'nextMixed' : 'nextClap'] = now + (good ? 9000 : 700)
      ws.serializeAttachment(state)
      booth.warm(good ? .22 : booth.mine(p) ? 0 : .06, now)
      this.save()
      this.send({ [msg.op]: 1, id: state.id, warm: [+booth.heat(now).toFixed(3), now] })
    }
  }
}
