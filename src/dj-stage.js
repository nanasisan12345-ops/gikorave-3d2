// Who stands at the DJ booth, who waits, how warm the floor is: the same rules on the server and,
// without the town, in the page.
import { apply, at, blend, bpmAt, fresh, heard, knobs, letGo, level, noFx, reach, runs, valid } from './dj-mix.js'

export const boothRoom = 'door92'
// Alone one may stay as long as one likes. Once somebody waits the turn ends after ten minutes,
// but never within three of the moment they came; who is called has half a minute to step up.
export const longTurn = 600000, leastTurn = 180000, stepUp = 30000, cooling = 75000, longest = 8

export class Booth {
  constructor(kept) {
    this.s = kept?.mix ? kept : { dj: null, queue: [], call: null, warm: [0, 0], mix: fresh() }
    // Older rows may lack a knob that came later.
    while (this.s.mix.mix.length < knobs.length) this.s.mix.mix.push([0, 0, 0, 0])
    this.s.mix.fx ??= noFx()
  }
  heat(now) { const [v, t] = this.s.warm; return v * .5 ** (Math.max(0, now - t) / cooling) }
  warm(by, now) { this.s.warm = [Math.min(1, this.heat(now) + by), now] }
  mine(p) { return this.s.dj?.id === p.id }
  sounds(now) { const { mix } = this.s; reach(mix, now); return heard(mix, now) >= 0 || mix.plan.length > 0 }
  // null, or a word for why not.
  take(p, now) {
    const { s } = this
    if (this.mine(p)) return
    if (s.dj || s.call && s.call.id !== p.id) return 'taken'
    this.enter(p, now)
  }
  enter(p, now) {
    const { s } = this
    s.queue = s.queue.filter(q => q.id !== p.id)
    s.call = null
    s.dj = { id: p.id, name: p.name, since: now, until: s.queue.length ? now + longTurn : 0 }
  }
  wait(p, now) {
    const { s } = this
    if (this.mine(p) || s.queue.some(q => q.id === p.id)) return
    if (!s.dj && !s.call) return this.take(p, now)
    if (s.queue.length >= longest) return 'full'
    s.queue.push({ id: p.id, name: p.name })
    if (s.dj && !s.dj.until) s.dj.until = Math.max(s.dj.since + longTurn, now + leastTurn)
  }
  // Hands off; the record plays on to its end, or the machine goes on by itself.
  step(now) {
    const { s } = this
    if (!s.dj) return []
    s.dj = null
    reach(s.mix, now)
    const out = letGo(s.mix, now)
    for (const e of out) apply(s.mix, e)
    this.next(now)
    return out
  }
  next(now) {
    const { s } = this
    s.call = s.queue.length ? { ...s.queue.shift(), until: now + stepUp } : null
  }
  gone(p, now) {
    const { s } = this, was = this.mine(p), before = s.queue.length + !!s.call
    s.queue = s.queue.filter(q => q.id !== p.id)
    if (s.call?.id === p.id) this.next(now)
    if (was) return { changed: true, events: this.step(now) }
    if (s.dj && !s.queue.length) s.dj.until = 0
    return { changed: before !== s.queue.length + !!s.call, events: [] }
  }
  // What falls due without anybody doing something. people: those who are still in the room.
  wake(now, people) {
    const { s } = this, out = []
    let changed = false
    for (const p of [...(s.dj ? [s.dj] : []), ...(s.call ? [s.call] : []), ...s.queue]) if (!people.some(q => q.id === p.id)) { const r = this.gone(p, now); changed ||= r.changed; out.push(...r.events) }
    if (s.dj?.until && now >= s.dj.until && s.queue.length) { out.push(...this.step(now)); changed = true }
    if (s.call && now >= s.call.until) { this.next(now); changed = true }
    reach(s.mix, now)
    if (!s.dj && s.mix.auto && !s.mix.plan.length) {
      const plan = blend(s.mix, now), e = ['p', Math.round(now), plan.length ? 1 : 0, plan]
      apply(s.mix, e)
      out.push(e)
    }
    return { changed, events: out }
  }
  // Events from the DJ: all are right, or none is taken.
  play(p, list, now) {
    if (!this.mine(p) || !Array.isArray(list) || !list.length || list.length > 48 || !list.every(e => valid(e, now))) return false
    const { mix } = this.s
    for (const e of list) { reach(mix, e[1]); apply(mix, e) }
    return true
  }
  view(now) {
    const { dj, queue, call, mix } = this.s, warm = this.heat(now)
    return { dj, queue, call, warm: [+warm.toFixed(3), now], mix }
  }
  // The room is empty: the next one finds the booth in order.
  clear() { this.s = new Booth().s }
}
export { at, bpmAt, level, runs }
