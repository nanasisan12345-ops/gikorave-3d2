import { floorOf, height } from './town.js'
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const poseOf = (p) => p.seat ?? p.life?.seat
export const occupied = (slot, actor, others) =>
  others.some((other) => {
    // `up`: on the floor above, where the seats are others.
    if (other === actor || other.hidden || other.up) return false
    const sitting = poseOf(other)?.slot
    if (sitting) return sitting === slot || distance(slot.center, sitting.center) < 0.81
    return distance(slot, other) < 0.72 || distance(slot.center, other) < 0.61
  })

// AI routes use the middle of a piece of furniture as a landmark. Pick an
// available end and check it again on arrival in case the player got there first.
export function seatAt(ground, point, actor, others) {
  return ground.seats
    .filter((s) => distance(s.anchor, point) < 0.08 && ground.can(s.x, s.z) && !occupied(s, actor, others))
    .sort((a, b) => distance(a, actor) - distance(b, actor))[0]
}

export function nearbySeat(ground, actor, others) {
  let slot = null,
    best = 1.34,
    full = false
  for (const s of ground.seats) {
    // A lounger can also be reached along the outside of its parasol.
    const approach = s.flank && distance(s.flank, actor) < distance(s, actor) ? s.flank : s
    const d = distance(approach, actor)
    // A chair at a card table is given by the table.
    if (s.game || d > best || !ground.can(approach.x, approach.z)) continue
    // Don't reach through the back of a chair or cross a counter.
    if (
      ground.obstruct(
        { x: actor.x, z: actor.z, y: floorOf(actor) + 0.2 },
        { x: approach.x, z: approach.z, y: height(approach.x, approach.z) + 0.2 },
        0.18,
      ) < 0.999
    )
      continue
    if (occupied(s, actor, others)) {
      full = true
      continue
    }
    slot = s
    best = d
  }
  return { slot, full: !slot && full }
}

export function seated(slot, progress, from = slot) {
  const t = Math.min(1, Math.max(0, progress)),
    w = t * t * (3 - 2 * t)
  // The seated drawing's hips are 7 cm above its local origin.
  const y = Math.round((slot.height - 0.07) * 1000) / 1000
  return {
    slot,
    progress: t,
    weight: w,
    x: from.x + (slot.center.x - from.x) * w,
    z: from.z + (slot.center.z - from.z) * w,
    y: y * w,
  }
}

export function sitDown(actor, slot) {
  actor.action = 'sit'
  if (!slot) {
    actor.seat = null
    return
  }
  // Keep the actual walkable return point when boarding from the side.
  const entry = slot.recline ? actor : slot
  if (actor.seat?.slot === slot) {
    Object.assign(actor, { x: entry.x, z: entry.z, dir: slot.dir })
    return
  }
  const from = { x: actor.x, z: actor.z }
  actor.seat = { ...seated(slot, 0, from), from }
  Object.assign(actor, { x: entry.x, z: entry.z, dir: slot.dir })
}

export function stepSeat(actor, dt) {
  if (!actor.seat) return
  const { slot, progress, from } = actor.seat
  const rising = actor.action !== 'sit'
  const t = progress + (rising ? -5 : 3.6) * dt * (slot.recline ? 0.59 : 1)
  if (t <= 0 && rising) {
    actor.seat = null
    return
  }
  actor.seat = { ...seated(slot, t, rising ? actor : from), from }
}
