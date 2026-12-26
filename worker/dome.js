import { domeRoom, rest, running, showTime } from '../src/dome-show.js'

// The lamps under the dome of 天文堂: down for ten minutes, for everybody there. One small row.
export class Dome {
  constructor(town, kv) { Object.assign(this, { town, kv, show: undefined, last: 0 }) }
  load(now) {
    this.show ??= this.kv.get('dome') ?? null
    if (this.show && !running(this.show, now)) this.show = null
    return this.show
  }
  moved(ws, now) {
    const m = ws.deserializeAttachment()
    if (m?.id && m.room === domeRoom) ws.send(JSON.stringify({ type: 'dome', now, show: this.load(now) }))
  }
  handle(ws, state, msg, now) {
    if (state.room !== domeRoom || typeof msg.on !== 'boolean' || now - this.last < rest) return
    const show = this.load(now)
    // Somebody else was quicker.
    if (!!show === msg.on) return this.moved(ws, now)
    this.last = now
    this.show = msg.on ? { at: now, until: now + showTime } : null
    if (this.show) this.kv.put('dome', this.show)
    else this.kv.delete('dome')
    this.town.broadcast({ type: 'dome', now, show: this.show, by: state.name }, undefined, m => m.room === domeRoom)
  }
}
