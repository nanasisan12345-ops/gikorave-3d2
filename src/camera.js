import { Vector3, MathUtils } from 'three'
import { levelAt } from './town.js'

export function clearance(ground, origin, eye, ignore) {
  let fraction = ground.obstruct(origin, eye, origin.x>23 && origin.x<43 ? .42 : .26, true, ignore)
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

// In the rooms of the hotel (ground.near, ground.roof): glass all round, and nothing behind it. Before a wall the
// boom gets shorter and rises towards the ceiling; only where that is still too near does it swing aside, and
// then it travels there over the head instead of hopping.
function createHall() {
  const trial = new Vector3(), turns = [.3, .55, .8, 1.05, 1.3, 1.57, 1.9, 2.3, 2.7, Math.PI]
  let swing = 0, aim = 0, length = 0, speed = 0, rise = 0, lifting = 0, turning = 0, last = null, previous = new Vector3()
  // Where the eye comes to stand for one way of looking: in `trial`; returns how far that is.
  function fit(ground, look, angle, slope, distance, near) {
    const run = Math.cos(slope) * distance, up = Math.sin(slope) * distance, s = Math.sin(angle), c = Math.cos(angle)
    trial.set(look.x + s * run, look.y, look.z + c * run)
    const free = clearance(ground, look, trial), flat = free < 1 ? Math.max(.05, free * run - .12) : run
    const want = Math.min(distance, near + .7), high = Math.max(up * flat / run, Math.sqrt(Math.max(0, want * want - flat * flat)))
    trial.set(look.x + s * flat, 0, look.z + c * flat)
    trial.y = look.y + Math.min(Math.max(.1, ground.roof(trial.x, trial.z, trial) - look.y), high)
    const f = clearance(ground, look, trial)
    if (f < 1) trial.lerpVectors(look, trial, Math.max(.05, f - .05))
    return trial.distanceTo(look)
  }
  // tall: a phone held upright sees so little to the left and right that it has to stand further back.
  return function resolve(ground, look, eye, dt, tall) {
    const near = ground.near * (tall ? 1.35 : 1)
    const dx = eye.x - look.x, dy = eye.y - look.y, dz = eye.z - look.z, distance = Math.hypot(dx, dy, dz)
    const angle = Math.atan2(dx, dz), slope = Math.asin(MathUtils.clamp(dy / distance, -1, 1)), enough = Math.min(near, distance)
    const fresh = last !== ground || previous.distanceTo(look) > 3
    if (fresh) swing = aim = speed = lifting = turning = 0
    const straight = fit(ground, look, angle, slope, distance, near)
    // A little more than enough before it comes back, or it would go to and fro.
    if (straight >= enough + (aim ? .25 : 0)) aim = 0
    else if (!aim || fit(ground, look, angle + aim, slope, distance, near) < enough) {
      let best = straight, to = 0
      const side = Math.sign(aim) || 1
      search: for (const turn of turns) for (const sign of [side, -side]) {
        const d = fit(ground, look, angle + turn * sign, slope, distance, near)
        if (d > best + .05) { best = d; to = turn * sign }
        if (d >= enough) break search
      }
      aim = to
    }
    if (fresh) swing = aim
    else { const off = around(swing - aim), push = turning + 10 * off, calm = Math.exp(-10 * dt); swing = aim + (off + push * dt) * calm; turning = (turning - 10 * push * dt) * calm }
    if (Math.abs(around(aim - swing)) < .0005) { swing = aim; turning = 0 }
    fit(ground, look, angle + swing, slope, distance, near)
    // Everything in its own time, shorter quickest of all: for a moment the eye may pass through a pillar, but it never hops.
    let far = trial.distanceTo(look), up = Math.asin(MathUtils.clamp((trial.y - look.y) / far, -1, 1))
    eye.copy(trial)
    if (!fresh) {
      const w = far > length ? pace.open * 1.5 : 15, off = length - far, push = speed + w * off, calm = Math.exp(-w * dt), d = far + (off + push * dt) * calm, bend = rise - up, tug = lifting + 12 * bend, still = Math.exp(-12 * dt), l = up + (bend + tug * dt) * still
      trial.set(look.x + Math.sin(angle + swing) * Math.cos(l) * d, look.y + Math.sin(l) * d, look.z + Math.cos(angle + swing) * Math.cos(l) * d)
      speed = (speed - w * push * dt) * calm; lifting = (lifting - 12 * tug * dt) * still; eye.copy(trial); far = d; up = l
    }
    length = far; rise = up; last = ground
    previous.copy(look)
  }
}

// By the pool of the hotel, lying or walking, near roofs on four posts and parasols (ground.roofs). Posts, poles and trunks are thin: they
// pass through the picture, as they do for anybody who walks round. The roofs only keep the eye low enough to look
// in below them: they are taken for round, so that no corner is felt, and a little wider, so that the eye begins to
// sink before they are in the way. Nothing here ever looks for another side.
export const spring = (off, v, w, dt) => { const push = v + w * off, calm = Math.exp(-w * dt); return [(off + push * dt) * calm, (v - w * push * dt) * calm] }
// How far somebody lies down, as the camera sees it: it takes about a second and a half and starts and ends at rest.
export function createLie() {
  let at = 0, speed = 0
  return { get at() { return at }, to(weight, dt, cut) { let off; if (cut) at = weight, speed = 0; else { [off, speed] = spring(at - weight, speed, 3.2, dt); at = weight + off } return at } }
}
const slim = .3, passing = roofs => box => box.w < slim || roofs.some(r => r.box === box)
function createRest() {
  const trial = new Vector3()
  let length = 0, speed = 0, rise = 0, lifting = 0, aside = 0, turning = 0
  return {
    // Takes over from wherever the eye stood.
    begin(look, eye, angle) {
      trial.subVectors(eye, look); length = trial.length()
      rise = Math.asin(MathUtils.clamp(trial.y / length, -1, 1)); aside = around(Math.atan2(trial.x, trial.z) - angle)
      speed = lifting = turning = 0
    },
    step(ground, look, eye, dt, roofs) {
      const dx = eye.x - look.x, dy = eye.y - look.y, dz = eye.z - look.z, distance = Math.hypot(dx, dy, dz), angle = Math.atan2(dx, dz), s = Math.sin(angle), c = Math.cos(angle)
      let slope = Math.asin(MathUtils.clamp(dy / distance, -1, 1))
      for (const roof of roofs) {
        const x = look.x - roof.x, z = look.z - roof.z, b = x * s + z * c, part = 1 - MathUtils.smoothstep(Math.abs(x * c - z * s), roof.r, roof.r + 1)
        const half = Math.sqrt(Math.max(0, roof.r ** 2 - (x * c - z * s) ** 2)), edge = half - b, high = roof.y - .1 - look.y
        if (!part || edge <= 0 || -half - b > distance) continue
        // Below the far edge, or where the eye itself is under it.
        const inside = Math.asin(MathUtils.clamp(high / distance, -1, 1)), low = distance * Math.cos(inside) < edge ? inside : Math.atan2(high, edge)
        if (low < slope) slope = MathUtils.lerp(slope, low, part)
      }
      trial.set(look.x + s * Math.cos(slope) * distance, look.y + Math.sin(slope) * distance, look.z + c * Math.cos(slope) * distance)
      const f = clearance(ground, look, trial, passing(roofs)), far = f < 1 ? Math.max(.6, f * distance - .12) : distance
      let off
      [off, speed] = spring(length - far, speed, 7, dt); length = far + off
      ;[off, lifting] = spring(rise - slope, lifting, 7, dt); rise = slope + off
      ;[aside, turning] = spring(aside, turning, 4, dt)
      const run = Math.cos(rise) * length
      eye.set(look.x + Math.sin(angle + aside) * run, look.y + Math.sin(rise) * length, look.z + Math.cos(angle + aside) * run)
    },
  }
}

export function createOrbit() {
  const hall = createHall(), rest = createRest(), stood = new Vector3()
  let lying = false
  const arm = new Vector3(), trial = new Vector3(), previous = new Vector3()
  // What the walls have made of the boom: how much of its length is left, and how far it was swung aside.
  let side = 1, lastGround, share = 1, swing = 0, lift = 0
  // bed: the roofs round the seat on which somebody lies.
  return function resolve(ground, look, eye, dt, tall, bed) {
    if (ground.near) return hall(ground, look, eye, dt, tall)
    arm.subVectors(eye, look)
    const distance = arm.length()
    // Whoever walks there has the usual view, unless a roof or a post is in the way of it, and nothing else.
    if (!bed && ground.roofs?.some(r => Math.hypot(r.x - look.x, r.z - look.z) < distance + r.r) && clearance(ground, look, eye) < 1 && clearance(ground, look, eye, passing(ground.roofs)) === 1) bed = ground.roofs
    if (bed) {
      const angle = Math.atan2(arm.x, arm.z)
      if (!lying) rest.begin(look, ground === lastGround && previous.distanceTo(look) < 3 ? trial.addVectors(stood, look) : eye, angle)
      const up = Math.asin(MathUtils.clamp(arm.y / distance, -1, 1))
      rest.step(ground, look, eye, dt, bed)
      // Whoever gets up is followed from here on, without a jump.
      stood.subVectors(eye, look); const r = stood.length()
      share = r / distance; swing = around(Math.atan2(stood.x, stood.z) - angle); lift = Math.asin(MathUtils.clamp(stood.y / r, -1, 1)) - up
      lying = true; lastGround = ground; previous.copy(look)
      return
    }
    lying = false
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
    stood.subVectors(eye, look)
    previous.copy(look)
    lastGround = ground
  }
}
