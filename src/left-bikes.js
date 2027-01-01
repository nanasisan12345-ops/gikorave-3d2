// Bicycles that somebody has got off and left in the street. The rules for the page and for the town
// server: how long they stay, who may take one, and where one may stand. No pictures here.
import { gap, isLong, rackNear, rideable } from './bicycle-plan.js'

// So long it stays, and so long it is kept for the one who left it. Nobody has more than one out.
export const stays = 600000, kept = 180000, most = 12
// As far as one can have gone between two messages, with the step aside for a better place.
export const putReach = 7, takeReach = 3.4, near = 1.5
const number = n => Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN

// What a page says about a place, or nothing when no bicycle may stand there. `from` is where it was ridden last.
export function readSpot(msg, from) {
  const x = number(msg?.x), z = number(msg?.z), dir = number(msg?.dir)
  if (![x, z, dir].every(Number.isFinite) || Math.abs(dir) > 100 || Math.hypot(x - from.x, z - from.z) > putReach) return
  return { x, z, dir }
}
export const gone = (b, now) => now >= b.at + stays
export const mayTake = (b, own, now) => !gone(b, now) && (own || now >= b.at + kept)

// A place for the bicycle close to where its rider stopped: not before a door, a seat or a machine, not
// inside a wall with its wheels, and not on top of another one.
export function parkingSpot(p, world, others = []) {
  const { dir } = p, sin = Math.sin(dir), cos = Math.cos(dir), tail = isLong(p.bike) ? -.3 - gap : -.35
  const clear = (x, z) => {
    const at = { x, z, room: undefined, under: p.under }
    if (!rideable(at) || rackNear(at) || !world.can(x, z, .3, !!p.under)) return -1
    let good = 0
    for (const d of [.75, tail]) if (!world.can(x + sin * d, z + cos * d, .1, !!p.under)) good--
    for (const d of world.doors ?? []) if (Math.hypot(d.x - x, d.z - z) < 1.9) good -= 3
    for (const s of world.seats ?? []) if (Math.hypot(s.x - x, s.z - z) < .9) good -= 2
    for (const v of world.vendors ?? []) if (Math.hypot(v.front.x - x, v.front.z - z) < 1.1) good -= 2
    for (const o of others) if (Math.hypot(o.x - x, o.z - z) < .75) good -= 2
    return good
  }
  let best = { x: p.x, z: p.z }, score = clear(p.x, p.z)
  for (const r of [.5, 1, 1.5, 2.1, 2.8]) for (let i = 0; score < 0 && i < 12; i++) {
    const a = dir + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6, x = p.x + r * Math.sin(a), z = p.z + r * Math.cos(a)
    // Never through a wall into the next yard.
    if (!world.can((x + p.x) / 2, (z + p.z) / 2, .2, !!p.under)) continue
    const n = clear(x, z)
    if (n > score) { score = n; best = { x, z } }
  }
  return { ...best, dir }
}
