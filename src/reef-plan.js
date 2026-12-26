// Where the coral stands and who lives there. Everything follows from the shape of the shore, so
// every visitor meets the same reef; no drawing here, so the rules of the water can ask it too.
import { depthAt, strandAt, waterAt, landings } from './swimming.js'

const { sin, cos, min, max, hypot, floor, PI } = Math
const TAU = PI * 2
export const level = -.56
const smooth = (a, b, x) => { const f = min(1, max(0, (x - a) / (b - a))); return f * f * (3 - 2 * f) }
export const pick = (i, k = 0) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s) }
export const bedAt = (x, z) => level - depthAt(x, z)

const cell = 5.2, around = (near, o) => {
  for (let u = floor((o.x - 5) / 6); u <= floor((o.x + 5) / 6); u++) for (let v = floor((o.z - 5) / 6); v <= floor((o.z + 5) / 6); v++) {
    const key = u * 1000 + v
    near.has(key) ? near.get(key).push(o) : near.set(key, [o])
  }
}
let made
function make() {
  const heads = [], near = new Map()
  let n = 0
  for (let a = 0; a < 13; a++) for (let b = 0; b < 25; b++) {
    const i = ++n, x = 27 + (a + .18 + .64 * pick(i, 1)) * cell, z = -57 + (b + .18 + .64 * pick(i, 2)) * cell
    const edge = x - strandAt(z), depth = depthAt(x, z)
    // A few heads on the white lagoon floor, a belt along the drop, and tall ones in the blue.
    const chance = edge < 4.2 ? 0 : edge < 14 ? .56 : edge < 25 ? .86 : .4
    if (pick(i, 3) > chance || depth < 2.6 || !waterAt(x, z) || !waterAt(x - 2.4, z) || !waterAt(x, z - 2.4) || !waterAt(x, z + 2.4)) continue
    if (landings.some(l => hypot(l.waterX - x, l.waterZ - z) < 5.4)) continue
    const size = pick(i, 4), r = edge < 14 ? .75 + .7 * size : edge < 25 ? 1.1 + .95 * size : 1.3 + 1.5 * size
    const h = min(depth - 2, r * (edge < 14 ? .68 : edge < 25 ? .8 : 1.02))
    const head = { i, x, z, r, h, y: bedAt(x, z), turn: pick(i, 5) * TAU, zone: edge < 14 ? 0 : edge < 25 ? 1 : 2, kind: i % 2 }
    heads.push(head)
    around(near, head)
  }
  return { heads, near }
}
export const reefHeads = () => (made ??= make()).heads

// How far the coral stands above the sand here.
export function riseAt(x, z) {
  let top = 0
  corals()
  for (const o of (made ??= make()).near.get(floor(x / 6) * 1000 + floor(z / 6)) ?? []) {
    const d = hypot(x - o.x, z - o.z) / o.r
    if (d < 1.9) top = max(top, o.h * (1 - smooth(o.flat ? 1.05 : .55, 1.9, d)))
  }
  return top
}
// Is there coral on this spot of sand?
const crowded = (x, z, s) => (made.near.get(floor(x / 6) * 1000 + floor(z / 6)) ?? []).some(o => hypot(x - o.x, z - o.z) < o.r * (o.flat ? 1.1 : 1) + s)
// The top of a head itself, for whatever grows on it.
const crown = (o, d) => o.y + o.h * max(0, 1 - (d / o.r) ** 2.4) ** .6

const paints = {
  staghorn: ['#f0dcb8', '#9fc4ff', '#ffb9cf', '#cfe59a', '#c9b4ff', '#ffd79a'],
  table: ['#d9c39a', '#b9cf95', '#e0b59a', '#a9c6c9'],
  brain: ['#ffffff', '#d6f0b0', '#ffd9b0'],
  leather: ['#fff1cf', '#e8ffd8', '#ffe0ee'],
  fan: ['#ff7a55', '#ffb23f', '#e45a8a'],
}
let grown
export function corals() {
  if (grown) return grown
  const list = grown = []
  const put = (kind, x, y, z, s, seed, more = {}) => list.push({ kind, x, y, z, s, turn: pick(seed, 9) * TAU, tilt: 0, beat: pick(seed, 10) * TAU, paint: paints[kind]?.[floor(pick(seed, 11) * paints[kind].length)] ?? '#ffffff', ...more })
  for (const o of reefHeads()) {
    list.push({ kind: 'head-' + 'ab'[o.kind], x: o.x, y: o.y - .06, z: o.z, s: o.r, high: o.h, turn: o.turn, tilt: 0, beat: 0, paint: ['#ffffff', '#fff0e0', '#e8f4ff'][o.i % 3] })
    const more = 3 + floor(pick(o.i, 20) * 3) + o.zone
    for (let j = 0; j < more; j++) {
      const s = o.i * 17 + j, a = pick(s, 21) * TAU, low = pick(s, 22) < .5
      const d = o.r * (low ? 1.0 + .35 * pick(s, 23) : .25 + .5 * pick(s, 23)), x = o.x + d * sin(a), z = o.z + d * cos(a)
      if (!waterAt(x, z)) continue
      const roll = pick(s, 24), kind = o.zone === 0 ? (roll < .42 ? 'staghorn' : roll < .62 ? 'brain' : roll < .82 ? 'leather' : 'table')
        : o.zone === 1 ? (roll < .36 ? 'table' : roll < .68 ? 'staghorn' : roll < .84 ? 'brain' : 'leather')
          : roll < .4 ? 'fan' : roll < .62 ? 'leather' : roll < .82 ? 'staghorn' : 'table'
      const size = { staghorn: .5, table: .72, brain: .38, leather: .36, fan: .72 }[kind] * (.75 + .6 * pick(s, 25)) * (o.zone ? 1.15 : 1)
      const y = low ? bedAt(x, z) : max(crown(o, d), bedAt(x, z))
      put(kind, x, y - .05, z, size, s)
      // The big ones are in the way of a diver as well.
      if (kind !== 'brain' && kind !== 'leather') around(made.near, { x, z, r: size * .95, h: y - bedAt(x, z) + size * .6, flat: 1 })
    }
    // One anemone with its fish on every third head; a clam, stars and urchins at the foot.
    if (o.i % 3 === 0 && o.zone < 2) {
      const a = o.turn + 1, d = o.r * .42
      o.anemone = { x: o.x + d * sin(a), z: o.z + d * cos(a) }
      put('anemone', o.anemone.x, o.anemone.y = crown(o, d) - .05, o.anemone.z, .44, o.i + 300)
    }
    const foot = (kind, k, s) => { const a = pick(o.i, k) * TAU, d = o.r * 1.35 + .5 * pick(o.i, k + 1), x = o.x + d * sin(a), z = o.z + d * cos(a); if (waterAt(x, z) && !crowded(x, z, s)) put(kind, x, bedAt(x, z) - .01, z, s, o.i * 7 + k) }
    if (o.i % 4 === 1) foot('clam', 30, .3)
    if (o.i % 2) foot('star', 32, .2)
    if (o.i % 3 === 1) foot('urchin', 34, .2)
    if (o.i % 5 === 2 && o.zone) { const d = o.r * .8; o.moray = true; put('moray', o.x + d * sin(o.turn), crown(o, d) - .04, o.z + d * cos(o.turn), .75, o.i, { turn: o.turn + PI / 2 }) }
  }
  // Gardens of eels, on open sand.
  for (const [j, [x, z]] of [[43.5, 34.5], [35.6, 47.5], [36.5, -31], [38.6, 63.5], [47.5, 49.5]].entries()) for (let i = 0; i < 26; i++) {
    const a = i * 2.4, d = .42 * Math.sqrt(i) + .1, px = x + d * sin(a), pz = z + d * cos(a)
    if (waterAt(px, pz) && riseAt(px, pz) < .1) put('eel', px, bedAt(px, pz), pz, .6 + .34 * pick(i, j + 40), i * 5 + j, { turn: .5 + .5 * pick(i, 41) })
  }
  return list
}

// Who swims where. `n` is halved on a small device.
// style: 'hover' stays over one coral, 'roam' goes round the reef together.
let kept
export function schools() {
  if (kept) return kept
  corals()
  const list = [], heads = reefHeads(), add = (kind, o, n, size, more) => list.push({ kind, n, size, x: o.x, z: o.z, y: o.y + o.h, r: o.r, seed: list.length * 13 + 5, style: 'hover', spread: .9, over: .55, ...more })
  for (const [j, o] of heads.entries()) {
    if (o.anemone) list.push({ kind: 'clown', n: 4, size: .25, ...o.anemone, r: .34, seed: j * 3, style: 'hover', spread: .3, over: .42, shy: 1 })
    const turn = j % 6
    if (o.zone === 0) {
      if (turn < 3) add('chromis', o, 14, .2, { shy: 1, spread: o.r * .95, over: .6 })
      else if (turn < 5) add('damsel', o, 7, .18, { shy: 1, spread: o.r, over: .3 })
      else add('butterfly', o, 2, .36, { style: 'roam', path: 2.3, speed: .42 })
    } else if (o.zone === 1) {
      if (turn === 0) add('tang', o, 6, .38, { style: 'roam', path: 3.1, speed: .7, spread: .7 })
      else if (turn === 1) add('chromis', o, 16, .21, { shy: 1, spread: o.r, over: .7 })
      else if (turn === 2) add('idol', o, 3, .42, { style: 'roam', path: 2.9, speed: .5, spread: .5 })
      else if (turn === 3) add('snapper', o, 16, .36, { spread: o.r * 1.1, over: .8 })
      else if (turn === 4) add('parrot', o, 3, .74, { style: 'roam', path: 4, speed: .62, spread: .9 })
      else add('butterfly', o, 2, .38, { style: 'roam', path: 2.6, speed: .45 })
    } else if (turn < 3) add('anthias', o, 16, .23, { shy: 1, spread: o.r * 1.15, over: .8 })
    else if (turn < 5) add('snapper', o, 14, .38, { spread: o.r * 1.1, over: .9 })
    else add('idol', o, 3, .44, { style: 'roam', path: 3.2, speed: .5, spread: .5 })
  }
  // Fusiliers stream past in the open water; turtles and mantas have a round of their own.
  for (const [x, z, path, high] of [[53, 37, 9, 3.6], [52, 56, 8, 3.4], [50, -3, 7.5, 3], [62, 14, 11, 4.4], [47, -37, 7, 3]]) add('fusilier', { x, z, r: 1, h: 0, y: bedAt(x, z) }, 26, .34, { style: 'roam', path, speed: 1.5, spread: 1.5, over: high })
  for (const [x, z, path] of [[41, 41, 5.5], [46.5, 60, 6], [49, -8, 5], [66, 28, 8]]) add('turtle', { x, z, r: 1, h: 0, y: bedAt(x, z) }, 1, 1.35, { style: 'roam', path, speed: .55, over: 1.9 })
  for (const [x, z, path] of [[61, 45, 10], [64, 2, 10]]) add('manta', { x, z, r: 1, h: 0, y: bedAt(x, z) }, 1, 2.5, { style: 'roam', path, speed: .95, over: 4.2 })
  // The ones an angler hopes for really live here.
  const deep = heads.filter(o => o.zone === 2), crest = heads.filter(o => o.zone === 1), shallow = heads.filter(o => o.zone === 0)
  for (const [j, [kind, where, size, more]] of [
    ['kue', deep, 1.1, { over: .5, spread: .2 }], ['madai', deep, .8, { style: 'roam', path: 3, speed: .5 }], ['buri', deep, .95, { style: 'roam', path: 6, speed: 1.4, over: 2 }],
    ['kurodai', crest, .62, { style: 'roam', path: 3, speed: .5 }], ['hagi', crest, .4, { over: .35, spread: .4 }], ['kasago', crest, .4, { over: .13, spread: .05 }], ['ika', crest, .55, { over: 1.4, spread: .5 }],
    ['fugu', shallow, .34, { style: 'roam', path: 1.8, speed: .3, over: .3 }], ['bera', shallow, .32, { style: 'roam', path: 1.9, speed: .5, over: .3 }], ['seahorse', shallow, .3, { over: .2, spread: .05, upright: 1 }],
  ].entries()) for (let k = 0; k < 2; k++) if (where.length) add('fish-' + kind, where[(j * 5 + k * 7 + 2) % where.length], 1, size, more)
  return kept = list
}

const at = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }
// The place of fish `i` of a school at a moment. `d` is how near a diver is to the school.
function where(o, i, t, d, out) {
  const s = o.seed * 7 + i, a = i * 2.4 + o.seed, wide = o.spread * (.35 + .65 * pick(s, 1))
  if (o.style === 'roam') {
    const w = o.speed / o.path, turn = t * w * (o.seed % 2 ? 1 : -1) + o.seed, k = o.seed % 2 ? 1 : -1
    // Follow the one before, a little to the side: the lag bends the shoal round its curve.
    const back = o.n > 1 ? (i / o.n) * o.spread * 2.6 : 0, u = turn - k * back / o.path, R = o.path * (1 + .18 * sin(u * 3 + o.seed)) + (o.n > 1 ? wide * .55 * sin(a) : 0)
    out.x = o.x + R * cos(u)
    out.z = o.z + R * sin(u)
    const low = bedAt(out.x, out.z) + riseAt(out.x, out.z) * .9
    out.y = max(low + .3 + o.size * .4, min(level - .5 - o.size * .3, low + o.over + (o.n > 1 ? .45 * wide * cos(a * 1.7) : 0) + .25 * sin(u * 2 + a)))
    return out
  }
  const tight = o.shy ? .3 + .7 * smooth(1.2, 3.4, d) : 1, q = t * (.5 + .4 * pick(s, 2))
  out.x = o.x + tight * wide * cos(a + .25 * sin(q)) + .09 * sin(q * 1.9 + a)
  out.z = o.z + tight * wide * sin(a + .25 * sin(q)) + .09 * cos(q * 1.6 + a * 2)
  // The sand climbs towards the beach and the island; they keep off it.
  out.y = min(level - .4, max(bedAt(out.x, out.z) + .08 + o.size * .35, o.y + tight * (o.over * (.45 + 1.1 * pick(s, 3))) + .05 * sin(q * 2.2 + a)))
  return out
}
const next = { x: 0, y: 0, z: 0 }
export function swim(o, i, t, d) {
  where(o, i, t, d, at)
  if (o.style === 'roam') {
    where(o, i, t + .12, d, next)
    const dx = next.x - at.x, dz = next.z - at.z, run = hypot(dx, dz)
    at.yaw = Math.atan2(dz, -dx)
    at.pitch = Math.atan2(next.y - at.y, max(.001, run)) * .8
  } else {
    // All of them look into the same slow current.
    at.yaw = .8 * sin(t * .13 + o.seed) + o.seed + .45 * sin(t * (.5 + .4 * pick(i, 4)) + i * 2)
    at.pitch = .12 * sin(t * .9 + i)
  }
  return at
}
