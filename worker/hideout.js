import { alarmFor, alarmRest, cellarRoom, denRoom, openFor, pullRest } from '../src/den-plan.js'

// The case of the hackers' den and its alarm, the same for everybody there. Nothing is written
// down: after a pause of the server the case is simply shut.
export class Hideout {
  constructor(town) { Object.assign(this, { town, open: 0, alarm: 0, last: 0 }) }
  state(now) { return { type: 'hideout', now, open: this.open > now ? this.open : 0, alarm: this.alarm > now ? this.alarm : 0 } }
  static here(room) { return room === denRoom || room === cellarRoom }
  moved(ws, now) {
    const m = ws.deserializeAttachment()
    if (m?.id && Hideout.here(m.room)) ws.send(JSON.stringify(this.state(now)))
  }
  handle(ws, state, msg, now) {
    if (!Hideout.here(state.room)) return
    if (msg.op === 'pull') {
      if (now - this.last < pullRest) return
      this.last = now
      this.open = this.open > now ? 0 : now + openFor
    } else if (msg.op === 'pass') {
      // Somebody comes up the stairs: it is open for them, whoever is in the room.
      this.open = Math.max(this.open, now + openFor / 2)
    } else if (msg.op === 'alarm' && state.room === denRoom) {
      if (now - this.alarm < alarmRest - alarmFor) return
      this.alarm = now + alarmFor
    } else return
    this.town.broadcast({ ...this.state(now), by: state.id, op: msg.op }, undefined, m => Hideout.here(m.room))
  }
}
