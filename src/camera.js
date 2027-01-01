import { Vector3, MathUtils } from 'three'
import { levelAt } from './town.js'

function clearance(ground, origin, eye) {
  let fraction = ground.obstruct(origin, eye, origin.x>23 && origin.x<43 ? .42 : .26, true)
  // Also stop short of the hillside and the top of the stairs.
  const steps = Math.ceil(eye.distanceTo(origin) / 0.32)
  for (let i = 1; i <= steps * fraction; i++) {
    const t = i / steps
    const x = MathUtils.lerp(origin.x, eye.x, t)
    const z = MathUtils.lerp(origin.z, eye.z, t)
    const y = MathUtils.lerp(origin.y, eye.y, t)
    if (y < levelAt(x, z, y) + 0.32) {
      fraction = (i - 1) / steps
      break
    }
  }
  return fraction
}

// Shorten the boom first, then lift it, so that the view keeps its direction and
// the walking keys keep their meaning. Only when that is too tight look along the
// same facade or below a canopy. Check each complete ray, including any vertical
// correction.
const close = 2.6
// How quickly the picture follows the hand: about a tenth of a second for a turn, a little longer for
// the distance. Everything that is pulled back by a wall comes out again at the pace of `open`.
export const pace = { turn: 17, zoom: 10, walk: 15, floor: 11, open: 5.5, aside: 9 }
const ease = (rate, dt) => 1 - Math.exp(-rate * dt)
const around = a => Math.atan2(Math.sin(a), Math.cos(a))

// The view the hand asks for, and the one that is shown: the second follows the first. `cut` after a door
// or the map, where nothing lies between the old picture and the new one.
export function createSight() {
  const now = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, z: 0 }
  let before = null, placed = false
  return {
    now,
    turn({ yaw, pitch, zoom }, dt, cut) {
      if (cut || !before) { before = {}; placed = false; return Object.assign(now, { yaw, pitch, zoom }) }
      const k = ease(pace.turn, dt)
      now.yaw = yaw - around(yaw - now.yaw) * (1 - k)
      now.pitch += (pitch - now.pitch) * k
      now.zoom += (zoom - now.zoom) * ease(pace.zoom, dt)
      return now
    },
    // The point that is looked at: a step behind whoever walks, never on the other side of a wall.
    aim(x, y, z, dt, free) {
      if (!placed || Math.hypot(x - before.x, z - before.z) > 3 || Math.abs(y - before.y) > 1.6) Object.assign(now, { x, y, z })
      else {
        const k = ease(pace.walk, dt)
        let dx = (now.x - x) * (1 - k), dz = (now.z - z) * (1 - k)
        for (let i = 0; i < 4 && Math.hypot(dx, dz) > .02 && !free(x + dx, z + dz); i++) { dx /= 2; dz /= 2 }
        now.x = x + dx
        now.z = z + dz
        now.y = y + MathUtils.clamp((now.y - y) * (1 - ease(pace.floor, dt)), -.45, .45)
      }
      placed = true
      Object.assign(before, { x, y, z })
      return now
    },
  }
}

export function createOrbit() {
  const arm = new Vector3(), trial = new Vector3(), previous = new Vector3()
  // What the walls have made of the boom: how much of its length is left, and how far it was swung aside.
  let side = 1, lastGround, share = 1, swing = 0, lift = 0
  return function resolve(ground, look, eye, dt) {
    arm.subVectors(eye, look)
    const distance = arm.length()
    const min = Math.min(look.x< -30 && look.z>6 && look.z<25?2.69:3.35,distance)
    const fraction = clearance(ground, look, eye)
    if (fraction < 1) eye.lerpVectors(look, eye, Math.max(.012,fraction-.12/distance))
    let best = eye.distanceTo(look)
    if (best < min) {
      const angle = Math.atan2(arm.x, arm.z)
      const slope = Math.asin(arm.y / distance)
      // Near an awning the space below it may be the only opening.
      // First where it stood a moment ago, so that it does not hop to and fro between two openings.
      const stay = ground === lastGround && previous.distanceTo(look) < 3 && Math.abs(swing) > .1
      search: for (const turn of [...stay ? [swing] : [], 0, 0.18, 0.36, 0.56, 0.76, 0.96, 1.16, 1.36, 1.57, 2.0, 2.5, Math.PI]) {
        if (best >= Math.min(close, min)) break
        for (const sign of turn === 0 ? [side] : stay && turn === swing ? [1] : [side, -side]) {
          const a = angle + turn * sign
          for (const pitch of [Math.max(0.32, slope), 0.78, 1.04, 0.08]) {
            const run = Math.cos(pitch) * min
            trial.set(Math.sin(a) * run, Math.sin(pitch) * min, Math.cos(a) * run).add(look)
            const f = clearance(ground, look, trial)
            if (f === 1 || f * min * 0.985 > best) {
              best = f === 1 ? min : f * min * 0.985
              eye.lerpVectors(look, trial, best / min)
              if (f === 1) {
                if (turn) side = Math.sign(turn * sign)
                break search
              }
            }
          }
        }
      }
    }
    // Shorter at once, so that the lens is never inside a wall; longer, and around a corner, in its own time.
    // In the open nothing of this is felt. A warp resets the camera.
    const facing = Math.atan2(arm.x, arm.z), rise = Math.asin(MathUtils.clamp(arm.y / distance, -1, 1))
    const read = () => { trial.subVectors(eye, look); best = trial.length(); return [best / distance, around(Math.atan2(trial.x, trial.z) - facing), Math.asin(MathUtils.clamp(trial.y / best, -1, 1)) - rise] }
    let [s, a, l] = read()
    if (ground === lastGround && previous.distanceTo(look) < 3) {
      const k = ease(pace.aside, dt), a2 = swing + around(a - swing) * k, l2 = lift + (l - lift) * k
      const s2 = s > share ? share + (s - share) * ease(pace.open, dt) : s
      const hold = (turn, up, part) => {
        const run = Math.cos(rise + up) * distance * part
        return trial.set(Math.sin(facing + turn) * run, Math.sin(rise + up) * distance * part, Math.cos(facing + turn) * run).add(look)
      }
      const still = Math.abs(a2 - a) < .002 && Math.abs(l2 - l) < .002
      if (still) { eye.copy(hold(a, l, s2)); s = s2 }
      else {
        const f = clearance(ground, look, hold(a2, l2, s2)), part = f < 1 ? s2 * Math.max(.012, f - .12 / (distance * s2)) : s2
        if (part * distance >= Math.min(best, min, close) - .15) { eye.copy(hold(a2, l2, part)); [s, a, l] = [part, a2, l2] }
      }
    }
    share = s; swing = a; lift = l
    previous.copy(look)
    lastGround = ground
  }
}
