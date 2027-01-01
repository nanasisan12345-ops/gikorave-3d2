import { isLong, rackNear, rideable } from '../src/bicycle-plan.js'
import { fromWire } from '../src/town.js'
import { gone, mayTake, most, readSpot, takeReach } from '../src/left-bikes.js'
import { release } from './tandem.js'

// The bicycles that stand about in the town. Whoever gets off leaves his own where he was; the town
// believes only that, and only for a bicycle it has seen him ride. Kept in one row of the storage, so
// that they are still there when the server has slept.
const late = 4000
export class Bikes {
  constructor(town, kv) { Object.assign(this, { town, kv, list: null, saved: 0, dirty: false }) }
  load(now) {
    this.list ??= this.kv.get('bikes') ?? []
    if (this.list.some(b => gone(b, now))) this.list = this.list.filter(b => !gone(b, now))
    return this.list
  }
  // At most one write in two seconds, however often somebody gets on and off. The alarm writes the rest.
  keep(list, now) {
    this.list = list
    this.dirty = true
    if (now - this.saved >= 2000) this.flush(now)
  }
  flush(now) {
    if (!this.dirty) return
    try {
      if (this.list.length) this.kv.put('bikes', this.list)
      else this.kv.delete('bikes')
      this.saved = now
      this.dirty = false
    } catch {}
  }
  // Never whose it is, only whether it is one's own.
  view(b, m) { return { id: b.id, color: b.color, x: b.x, z: b.z, dir: b.dir, at: b.at, own: b.owner === m.writer || undefined } }
  all(m, now) { return this.load(now).map(b => this.view(b, m)) }
  tell(now) {
    for (const ws of this.town.members()) {
      try { ws.send(JSON.stringify({ type: 'bikes', now, all: this.all(ws.deserializeAttachment(), now) })) } catch {}
    }
  }
  leave(m, color, spot, now, auto) {
    const item = { id: crypto.randomUUID(), color, ...spot, at: now, owner: m.writer, auto: auto || undefined }
    this.keep([...this.load(now).filter(b => b.owner !== m.writer), item].slice(-most), now)
    this.tell(now)
  }
  // He rode until now and does not any more: by the racks it is given back, elsewhere it stays. Pages from
  // before this was possible say no more than that.
  ended(m, pose, now) {
    if (!pose?.bike || rackNear(fromWire(pose))) return
    const { x, z, dir } = pose
    this.leave(m, pose.bike, { x, z, dir }, now, true)
  }
  handle(ws, state, msg, now) {
    if (msg.act === 'put') {
      const pose = state.pose, mine = this.load(now).find(b => b.owner === state.writer && b.auto && now - b.at < late)
      // On the way into a shop the town has put it down already, and only the place is told more exactly.
      const from = pose?.bike ? pose : mine, color = pose?.bike ?? mine?.color, spot = from && readSpot(msg, from)
      if (!spot || !rideable(fromWire({ ...spot, room: 'sea' }))) return
      if (pose?.bike) {
        if (isLong(pose.bike)) release(state.id, this.town.members())
        for (const k of ['bike', 'pace', 'bell']) delete pose[k]
        ws.serializeAttachment(state)
        this.town.broadcast(pose, ws)
      }
      return this.leave(state, color, spot, now)
    }
    if (msg.act !== 'take') return
    const b = this.load(now).find(b => b.id === msg.id), p = state.pose
    const reach = b && p && p.seat === -1 && !p.bike && !p.swim && !p.tipsy && Math.hypot(b.x - p.x, b.z - p.z) < takeReach
    if (!reach || state.front || !mayTake(b, b.owner === state.writer, now))
      return ws.send(JSON.stringify({ type: 'bikes', act: 'no', id: msg.id, now, all: this.all(state, now) }))
    this.keep(this.list.filter(o => o !== b), now)
    ws.send(JSON.stringify({ type: 'bikes', act: 'took', bike: this.view(b, state) }))
    this.tell(now)
  }
}
