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
export function createOrbit() {
  const arm = new Vector3(), trial = new Vector3(), previous = new Vector3()
  let side = 1, lastGround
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
      search: for (const turn of [0, 0.18, 0.36, 0.56, 0.76, 0.96, 1.16, 1.36, 1.57, 2.0, 2.5, Math.PI]) {
        if (best >= Math.min(close, min)) break
        for (const sign of turn === 0 ? [side] : [side, -side]) {
          const a = angle + turn * sign
          for (const pitch of [Math.max(0.32, slope), 0.78, 1.04, 0.08]) {
            const run = Math.cos(pitch) * min
            trial.set(Math.sin(a) * run, Math.sin(pitch) * min, Math.cos(a) * run).add(look)
            const f = clearance(ground, look, trial)
            if (f === 1 || f * min * 0.985 > best) {
              best = f === 1 ? min : f * min * 0.985
              eye.lerpVectors(look, trial, best / min)
              if (f === 1) {
                if (turn) side = sign
                break search
              }
            }
          }
        }
      }
    }
    // Ease out of a corner only through clear space. A warp resets the camera.
    if (ground === lastGround && previous.distanceTo(look) < distance + 1) {
      trial.lerpVectors(previous, eye, 1 - Math.exp(-dt * 13))
      if (trial.distanceTo(look) >= min - 0.15 && clearance(ground, look, trial) === 1) eye.copy(trial)
    }
    previous.copy(eye)
    lastGround = ground
  }
}
