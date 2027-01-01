// The bicycles of the town: where they stand, where one may ride and how they move. No pictures here, the
// server reads this file too. The measures of the parts are those of tools/blender/bicycle.py.
import { height, isUnder, roomAt, roomOf } from './town.js'
import { onDeck } from './bar-roof-plan.js'
import { forWheels, isHotel } from './hotel-plan.js'

const { sin, cos, abs, min, max, hypot, atan2, sqrt, PI } = Math
export const S = .82
export const wheelSize = .33 * S
// x to the left of the rider, y up, z forwards, from the ground below the saddle.
export const parts = {
  rear: [0, .33 * S, -.24 * S], front: [0, .33 * S, .86 * S], crank: [0, .28 * S, .22 * S],
  arm: .165 * S, pedal: .118 * S, saddle: [0, .745 * S, .005 * S],
  // The steering axis goes through this point and leans back.
  head: [0, .7 * S, (.795 - (.7 - .33) * .404) * S], axis: [0, 1 / hypot(1, .404), -.404 / hypot(1, .404)],
  grip: [.2685 * S, 1.036 * S, (.795 - (.955 - .33) * .404 - .145) * S],
}
// The tandem is one more machine: whoever steers sits where one always sits, the second rider this far behind.
// A real one is a little shorter, but the heads of the town are wide.
export const gap = 1.28 * S
export const second = { rear: [0, .33 * S, -.24 * S - gap], crank: [0, .28 * S, .22 * S - gap], saddle: [0, .745 * S, .005 * S - gap], grip: [.2689 * S, .984 * S, -.79 * S] }
export const colors = [null, { name: '赤', paint: '#a81722' }, { name: '紺', paint: '#17345f' }, { name: 'クリーム', paint: '#e6d6ae' }, { name: '深緑', paint: '#1d5140' }, { name: '空色のタンデム', paint: '#3a87a3', long: true }]
export const isLong = c => !!colors[c]?.long
export const behind = p => ({ x: p.x - gap * sin(p.dir), z: p.z - gap * cos(p.dir) })
// The colours that stand in a rack, from one end to the other, with the tandem in the middle.
export const parked = [1, 3, 5, 2, 4], pitch = .6

// yaw is the side from which one takes a bicycle. Measured against the walls, doors, seats and the walks of the residents.
// One place for the whole town, by the wish of its keeper (2026-12-28).
export const racks = [
  { name: '噴水広場', x: -10.1, z: -23, yaw: PI / 2 },
]
// From the frame of a rack to the town: `along` the row, `out` to the open side.
export const rackPoint = (r, along, out) => ({ x: r.x + along * cos(r.yaw) + out * sin(r.yaw), z: r.z - along * sin(r.yaw) + out * cos(r.yaw) })
// What nobody can walk through: the row of bicycles, the end of the long one, and the post with the board.
export function rackBlocks(r) {
  const turned = abs(sin(r.yaw)) > .5, row = rackPoint(r, 0, .55), tail = rackPoint(r, 0, 1.75), post = rackPoint(r, -1.5 - .3 * S, 0)
  return [{ ...row, w: turned ? 1.35 : 3.1, d: turned ? 3.1 : 1.35, h: .85 }, { ...tail, w: turned ? 1.05 : .44, d: turned ? .44 : 1.05, h: .85 }, { ...post, w: .14, d: .14, h: 1.8 }]
}
export function rackNear(p) {
  if (p.room === 'inside' || isUnder(p)) return
  return racks.find(r => {
    const dx = p.x - r.x, dz = p.z - r.z, along = dx * cos(r.yaw) - dz * sin(r.yaw), out = dx * sin(r.yaw) + dz * cos(r.yaw)
    return abs(along) < 2.3 && out > .4 && out < 3.2
  })
}
// Which of the parked bicycles somebody stands at.
// `long` asks for that kind only.
export function colorAt(r, p, long) {
  const along = (p.x - r.x) * cos(r.yaw) - (p.z - r.z) * sin(r.yaw)
  let best, far = Infinity
  parked.forEach((c, i) => { const d = abs(along + (i - 2) * pitch); if (c && (long === undefined || isLong(c) === long) && d < far) { best = c; far = d } })
  return best
}

// Streets, squares, the beach and the quay. Not the stage of the club, stairs, the hill, the shrine, the island or a roof.
const open = new Set(['street', 'plaza', 'arcade', 'sea'])
export const rideRoom = id => open.has(id)
export const rideable = p => open.has(roomOf(p)) && !onDeck(p.x, p.z) && (!isHotel(p.x, p.z) || forWheels(p.x, p.z))
// Everything during which nobody can sit on a bicycle.
export const seatedElsewhere = p => !!(p.room === 'inside' || p.seat || p.swim || p.gear || p.ticket || p.activity || p.gallery || p.rod || p.tipsy || p.action === 'sit' || p.action === 'dance')

// Two who pedal together are the fastest; alone the long one is heavy.
export const pace = { cruise: 5.6, fast: 7.4, alone: { cruise: 5.1, fast: 6.7 }, both: { cruise: 6.3, fast: 8.2 } }
const wrap = a => atan2(sin(a), cos(a))
// One step of riding. `wish` is the way one wants to go in the town, or nothing. Returns what happened.
// p.dir turns gradually; ride.speed is what the wheels do.
export function drive(p, ride, ground, wish, dt, { fast = false, left = Infinity, long = false, both = false } = {}) {
  const way_ = long ? both ? pace.both : pace.alone : pace, top = fast ? way_.fast : way_.cruise
  let goal = 0
  if (wish) {
    const off = wrap(atan2(wish.x, wish.z) - p.dir), rate = long ? min(2.5 - .7 * min(1, ride.speed / pace.both.fast), .7 + ride.speed) : 5.2 - 2.5 * min(1, ride.speed / pace.fast)
    const turn = max(-rate * dt, min(rate * dt, off))
    p.dir = wrap(p.dir + turn)
    // The rear wheel of the long one stays in its track: the front swings out, not the tail.
    if (long) ground.advance(p, cos(p.dir) * turn * second.rear[2] * -1, -sin(p.dir) * turn * second.rear[2] * -1)
    // Slow in a tight turn, and in time before the place one has pointed at.
    goal = min(max(long ? 1.7 : .9, top * max(0, cos(off)) ** 1.5), .7 + sqrt(5 * max(0, left)))
  }
  const change = goal > ride.speed ? 4.4 : wish ? 7.5 : 2.6
  ride.speed = goal > ride.speed ? min(goal, ride.speed + change * dt) : max(goal, ride.speed - change * dt)
  if (ride.speed < .03 && !wish) ride.speed = 0
  const way = ride.speed * dt
  if (!way) return { moved: 0 }
  let moved = 0, edge = false
  // Short steps, so that nothing thin is jumped over at a low frame rate.
  for (let n = Math.ceil(way / .1), i = 0; i < n; i++) {
    const x = p.x, z = p.z, under = p.under, wide = ground.can(x, z, .5, isUnder(p)) ? .5 : .32
    let step = ground.advance(p, sin(p.dir) * way / n, cos(p.dir) * way / n, wide)
    if (step < way / n * .3 && wide > .32) step += ground.advance(p, sin(p.dir) * way / n, cos(p.dir) * way / n)
    if (!rideable(p)) { Object.assign(p, { x, z, under }); edge = true; step = 0; break }
    moved += step
  }
  // Along a wall it goes on more slowly; straight into one it stops.
  if (moved < way * .9) ride.speed = min(ride.speed, max(wish ? .9 : 0, moved / dt))
  // Steps and slopes too steep for wheels, or a place where nobody rides: is there a way on foot?
  if (!edge && wish && moved < way * .2) {
    const walker = { x: p.x, z: p.z, under: p.under, room: p.room }
    edge = ground.advance(walker, sin(p.dir) * .3, cos(p.dir) * .3) > .15 && !rideable(walker)
  }
  p.room = roomAt(p.x, p.z) === 'hill' && isUnder(p) ? 'sea' : roomOf(p)
  return { moved, edge }
}

// What the server lets others see: a colour, how fast and how often the bell has rung.
export function readBike(msg, pose) {
  if (!colors[msg.bike] || !Number.isInteger(msg.bike) || msg.bike < 1 || !['idle', 'walk'].includes(pose.action) || pose.seat !== -1 || pose.swim || pose.gallery || pose.gear || pose.tipsy || pose.rod || !open.has(pose.room)) return
  return {
    bike: msg.bike,
    pace: Number.isFinite(msg.pace) ? max(0, min(isLong(msg.bike) ? pace.both.fast : pace.fast, Math.round(msg.pace * 10) / 10)) : 0,
    bell: Number.isInteger(msg.bell) && msg.bell > 0 ? msg.bell % 100 : 0,
  }
}
// Messages come up to four times a second: in between the others go on the way they were going.
export function ahead(target, age) {
  const t = min(.45, max(0, age)) * (target.pace || 0)
  return { x: target.x + sin(target.dir) * t, z: target.z + cos(target.dir) * t }
}

// The long one stands on two wheels far apart, so its height comes from both of them.
function stretch(state, { x, z, dir }, dt, level, fresh, gone, jump) {
  const at = d => level(x + sin(dir) * d, z + cos(dir) * d), a = parts.front[2], b = second.rear[2], front = at(a), rear = at(b)
  const climb = max(-.3, min(.3, atan2(front - rear, a - b))), y = rear - b * (front - rear) / (a - b)
  state.climb = (state.climb ?? 0) + (climb - (state.climb ?? 0)) * (fresh ? 1 : 1 - Math.exp(-dt * 14))
  state.y = fresh || abs(y - state.y) > .6 ? y : state.y + (y - state.y) * (1 - Math.exp(-dt * 16))
  state.wheel = ((state.wheel ?? 0) + (jump ? 0 : gone) / wheelSize) % (2 * PI)
  state.gone = jump ? 0 : gone
  return Object.assign(state, { x, z, dir })
}

// How the machine leans and climbs, from where it has been drawn before. Shared by one's own and the others'.
export function balance(state, { x, z, dir }, y, dt, level = height, long = false) {
  const first = state.x === undefined, gone = first ? 0 : hypot(x - state.x, z - state.z), jump = gone > 2.5
  const speed = first || jump ? 0 : gone / dt, turned = first || jump ? 0 : wrap(dir - state.dir) / dt, k = 1 - Math.exp(-dt * 9)
  state.speed = (state.speed ?? 0) + (speed - (state.speed ?? 0)) * (1 - Math.exp(-dt * 14))
  state.turn = (state.turn ?? 0) + (max(-5, min(5, turned)) - (state.turn ?? 0)) * k
  // Which way the wheels go: the handlebar turns more, the slower one rides.
  state.steer = max(-.62, min(.62, atan2((1.1 * S + (long ? gap : 0)) * state.turn, max(1.3, state.speed)) * 1.15))
  state.lean = max(-.24, min(.24, state.turn * state.speed / 9.8 * .42))
  if (long) return stretch(state, { x, z, dir }, dt, level, first || jump, gone, jump)
  const rise = (level(x + sin(dir) * .42, z + cos(dir) * .42) - level(x - sin(dir) * .42, z - cos(dir) * .42)) / .84
  state.climb = (state.climb ?? 0) + (max(-.3, min(.3, atan2(rise, 1))) - (state.climb ?? 0)) * (first || jump ? 1 : k)
  state.y = first || jump || abs(y - state.y) > .6 ? y : state.y + (y - state.y) * (1 - Math.exp(-dt * 16))
  state.wheel = ((state.wheel ?? 0) + (jump ? 0 : gone) / wheelSize) % (2 * PI)
  state.gone = jump ? 0 : gone
  Object.assign(state, { x, z, dir })
  return state
}
