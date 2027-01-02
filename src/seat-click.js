import { Box3, Ray, Vector3 } from 'three'
import { height } from './town.js'
import { indoorLevel } from './station-steps.js'
import { occupied } from './seating.js'

// The furniture is batched by material. Pick its cushion and back in seat-local
// coordinates, so a tap does not project through a stool onto the floor behind it.
export function pickSeat(ground, ray) {
  const box = new Box3(), hit = new Vector3(), local = new Ray()
  let closest
  for (const slot of ground.seats) {
    // A card table is walked up to as a whole.
    if (slot.game) continue
    const { center, dir, kind, recline } = slot
    const base = indoorLevel(ground, center.x, center.z) ?? height(center.x, center.z)
    const half = slot.capacity > 1 ? 0.73 : kind === '椅子' || recline ? 0.46 : 0.38
    local.origin.copy(ray.origin).sub(hit.set(center.x, base, center.z)).applyAxisAngle(up, -dir)
    local.direction.copy(ray.direction).applyAxisAngle(up, -dir)
    function part(back, front, bottom, top) {
      box.min.set(-half, bottom, back)
      box.max.set(half, top, front)
      if (!local.intersectBox(box, hit)) return
      const distance = local.origin.distanceTo(hit)
      if (closest && distance >= closest.distance) return
      ray.at(distance, hit)
      if (ground.obstruct(ray.origin, hit, 0, true) < 0.999) return
      closest = { slot, distance }
    }
    if(kind==='湯船'){
      part(-.84,.76,.59,.73)
      continue
    }
    if(kind==='専用の湯'){
      part(-.55,.5,.3,.6)
      continue
    }
    part(recline ? -0.74 : -0.45, recline ? 0.99 : 0.41, 0.025, slot.height + 0.06)
    if (recline) part(-1.22, -0.62, 0.26, 0.88)
    else if (slot.capacity > 1 || kind === '椅子') part(-0.46, -0.1, slot.height, 1.16)
  }
  return closest
}
// Where chairs stand close to the way, a tap meant for the floor often lands on one. There (slot.calm) a tap
// from afar only leads up to the chair; whoever stands still beside it sits down with the next one.
export const walksUp = (slot, player, moving) => !!slot.calm && (moving || Math.min(distance(slot, player), slot.flank ? distance(slot.flank, player) : Infinity) > .9)
const up = new Vector3(0, 1, 0)
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function seatRoute(ground, slot, player, others) {
  if (distance(player, slot.center) > 18) return { error: '席が遠いので、もう少し近づいてください' }
  // On a shared bench either end is fine. Never silently choose a different chair.
  const slots = [slot, ...ground.seats.filter((s) => s !== slot && s.anchor === slot.anchor)]
  let full = true
  for (const candidate of slots) {
    if (occupied(candidate, player, others)) continue
    full = false
    const entries = [candidate]
    if (candidate.flank) entries.push(candidate.flank)
    entries.sort((a, b) => distance(a, player) - distance(b, player))
    for (const point of entries) {
      if (!ground.can(point.x, point.z)) continue
      const route = ground.route(player, { x: point.x, z: point.z })
      const end = route.at(-1)
      if (!end || distance(end, point) > 0.01) continue
      // Store the pending interaction on the last waypoint. Any ordinary path
      // cancellation (walking, warp, exit, conversation) cancels it as well.
      route[route.length - 1] = { x: point.x, z: point.z, sit: candidate }
      return { route }
    }
  }
  return { error: full ? 'この席は使用中です' : '席までの通り道が見つかりません' }
}
