// The ground floor of the hotel, in metres: lobby, restaurant and lounge as one room. Numbers only; the
// game (hotel-hall.js), the tests and the Blender model (tools/blender/hotel_ground.py) share them.
// Same frame as hotel-plan.js: u along the row of rooms, v out to sea, the middle of the lobby is 0/0;
// the floor of the house is level 0. An angle turns from u towards v.
const { sin, cos, PI, hypot, min, max, atan2, abs, floor } = Math
const deg = PI / 180, half = PI / 2

export const size = { w: 40, d: 18.8 }, middle = { u: 14, v: -3.3 }
export const toRoom = (u, v) => ({ x: u - middle.u, z: -(v - middle.v) })
export const fromRoom = (x, z) => ({ u: x + middle.u, v: middle.v - z })
// A way of looking in the house as a way of looking in the room of the game.
export const dirOf = a => a + half

export const H = 3.4, back = -12.2, end = 23.4, curveV = -9
export const lobby = { r: 5.25, top: 7.4, open: [331 * deg - 2 * PI, 36 * deg], door: 118 * deg }
export const drum = { u: 0, v: -2.2, r: 1.47 }
export const desk = { r0: 2.3, r1: 2.98, a0: .72, a1: PI - .72, h: 1.04 }
export const stair = { r0: 1.53, r1: 2.95, a0: 1.1 * PI, a1: 2.1 * PI, up: 3.9, treads: 22 }
export const lifts = { u: [4.02, 5.28], v: -2.5, core: [3.3, 6, back, -2.5] }
export const glassAt = u => 3.05 + .45 * max(0, min(3, floor((u - 5) / 4.6)))
export const row = [[3.8, 3.05], [9.6, 3.05], [9.6, 3.5], [14.2, 3.5], [14.2, 3.95], [18.8, 3.95], [18.8, 4.4], [end, 4.4]]
export const ell = (t, d = 0) => [end + (9.95 - d) * sin(t), curveV + (13.4 - d) * cos(t)]
export const bend = [...Array.from({ length: 28 }, (_, i) => ell(half * (i + 1) / 28)), [33.15, -10.6], [32.65, back]]
const inner = Array.from({ length: 9 }, (_, i) => { const t = half * i / 8; return [end + 3.1 * cos(t), curveV + 3.1 * sin(t)] })
// The long rooms, sea side first, and back along the kitchen and the lifts.
export const hall = [[3.3, 3.05], ...row.slice(1), ...bend, [26.5, back], ...inner, [6, -5.9], [6, -2.5], [3.3, -2.5]]
export const kitchen = { u0: 7, u1: 20.4, v: -3.4, front: -3.12, wall: -5.86 }
export const oven = { u: 18.6, v: -5.1, r: 1.12 }
export const hearth = { u: 27.42, v: -3.35, r: 1.04, seat: 2.08, back: 2.80 }
export const bar = { u: 29.7, v: -13.9, r0: 3.45, r1: 3.95, a0: half - .62, a1: half + .62 }
export const sofa = { u: 1.9, v: 2.9, r0: .5, r1: 1.12 }

// ---- What people sit on. `a` is where one looks.
const seats = []
const seat = (u, v, a, kind, height, more) => { seats.push({ u, v, a, kind, height, ...more }); return seats.at(-1) }
const polar = (o, r, a) => [o.u + r * cos(a), o.v + r * sin(a)]
// The round sofa under the chandelier, and two chairs at the window beside the stair.
// (none of its places faces the glass, which is too near to stand there)
for (const d of [85, 132, 180, 228, 275]) { const a = (57 + d) * deg; seat(...polar(sofa, .84, a), a, 'ソファー', .44, { forward: .74 }) }
export const nook = { u: 4.35 * cos(3.135), v: 4.35 * sin(3.135) }
export const wings = [[2.95, .25], [3.32, -.25]].map(([a, t]) => ({ u: 4.28 * cos(a), v: 4.28 * sin(a), a: a + PI + t, m: 'cream' }))
// Four bays: two tables at the window in each, and a round booth in all but the first, which stays open
// for those who come from the lobby. The booths keep close to the windows: the way along the counter is the main one.
export const tables = [], tubs = [], booths = []
for (let b = 0; b < 4; b++) {
  const g = glassAt(5.2 + 4.6 * b)
  for (const [j, f] of [.25, .75].entries()) {
    const t = { u: 5 + 4.6 * b + 4.6 * f, v: g - .98, shade: (b + j) % 2 }
    tables.push(t)
    for (const s of [-1, 1]) { const a = half + s * 2.05, [u, v] = polar(t, .74, a); tubs.push({ u, v, a: a + PI + s * .35, by: (s < 0) === !j ? [u + s * .26, v - .7] : [u - s * .4975, v - (s > 0 && b ? .88 : .44)], m: ['navy', 'cream', 'coral', 'mossy'][(b + j) % 4] }) }
  }
  if (b) booths.push({ u: 5 + 4.6 * (b + .5) + .05, v: -.06 + .4 * b, m: b % 2 ? 'cognac' : 'velvet' })
}
for (const t of tubs) seat(t.u, t.v, t.a, '窓辺のいす', .47, { by: t.by })
export const boothAngles = [PI + .35, 1.36 * PI, 1.64 * PI, 2 * PI - .35]
// One slides in from the open side, which looks at the sea.
for (const b of booths) for (const [i, a] of boothAngles.entries()) seat(...polar(b, .97, a), a + PI, '丸いボックス席', .45, { by: [b.u + (i < 2 ? -1.02 : 1.02), b.v + .78] })
// The tops of both counters end half a metre before whoever sits there, so nobody is stuck in the stone.
export const stools = Array.from({ length: 10 }, (_, i) => ({ u: kitchen.u0 + .75 + i * 1.32, v: -2.60, a: -half, m: i % 2 ? 'velvet' : 'cognac' }))
export const barStools = Array.from({ length: 6 }, (_, i) => { const a = half - .46 + .92 * i / 5, [u, v] = polar(bar, 4.44, a); return { u, v, a: a + PI, m: 'cognac' } })
for (const w of wings) seat(w.u, w.v, w.a, 'ひじかけいす', .43, { forward: .80 })
// Round the fire, and pairs of chairs that look out to sea.
// Both benches leave room at their ends: one goes round the fire on either side, to the bar and to the garden.
export const benches = [{ a0: 84 * deg, a1: 150 * deg, n: 3 }, { a0: 204 * deg, a1: 280 * deg, n: 3 }]
for (const { a0, a1, n } of benches) for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n; seat(...polar(hearth, 2.34, a), a + PI, '火のそばのソファー', .45, { forward: .80 }) }
export const sideTables = [106, 128, 222, 262].map(a => ({ u: hearth.u + 2.02 * cos(a * deg), v: hearth.v + 2.02 * sin(a * deg) }))
export const pairs = [[.20, 0], [.62, 1], [1.33, 3]].map(([t, k]) => {
  const [u, v] = ell(t, 1.15), a = half - t, at = (x, y) => ({ u: u + x * cos(a) - y * sin(a), v: v + x * sin(a) + y * cos(a) })
  return { u, v, a, table: at(.12, 0), lamp: at(-.42, k % 2 ? 1.18 : -1.18), chairs: [-1, 1].map(s => ({ ...at(0, s * .62), a: a - s * .16, m: ['cream', 'mossy', 'cream', 'coral'][k] })) }
})
for (const p of pairs) for (const c of p.chairs) seat(c.u, c.v, c.a, 'ひじかけいす', .43, { forward: -.86, by: c.by })
for (const s of stools) seat(s.u, s.v + .05, s.a, 'カウンター席', .73, { forward: -.74 })
for (const s of barStools) seat(s.u - .05 * cos(s.a), s.v - .05 * sin(s.a), s.a, 'バーの席', .73, { forward: -.74 })
export { seats }

export const pots = [[4.62 * cos(3.72), 4.62 * sin(3.72), .34, 'tree'], [3.35, 3.28, .34, 'tree'], [6.35, -3.6, .3, 'blade'], [21.35, -3.6, .3, 'blade'], [23.62, 3.62, .38, 'tree'], [32.55, -8.45, .38, 'blade']].map(([u, v, r, kind]) => ({ u, v, r, kind }))
export const cart = { u: -.02, v: 4.56, a: -.08 }
export const pillars = [9.6, 14.2, 18.8].map(u => ({ u, v: glassAt(u - .1) - .02 }))
// The books stand along the curve of the inner wall.
export const shelves = Array.from({ length: 5 }, (_, i) => { const t = half - .16 - i * .302; return { u: end + 3.1 * cos(t), v: curveV + 3.1 * sin(t), a: t } })

// ---- Ways in and out: [where one stands inside, where one looks, where one comes out in the garden]
const doorOut = 7.1
export const exits = {
  front: { u: 4.0 * cos(lobby.door), v: 4.0 * sin(lobby.door), a: lobby.door + PI, at: [doorOut * cos(lobby.door), doorOut * sin(lobby.door)], out: lobby.door },
  terrace: { u: 4.85, v: 2.45, a: -half, at: [4.85, 4.15], out: half, label: 'テラスに出る', name: 'ギコシーサイドホテル テラスの扉' },
  garden: { u: ell(.42, .75)[0], v: ell(.42, .75)[1], a: half - .42 + PI, at: ell(.42, -1.2), out: half - .42, label: '庭とプールに出る', name: 'ギコシーサイドホテル 庭の扉' },
}
export const terraceDoor = [4.2, 5.5], gardenDoor = .42

// ---- Who works here. The doorman stands outside, before the turning door.
export const staff = {
  desk: { u: .72, v: -.32, a: half }, waiter: { u: 14.2, v: -.55, a: -half }, cook: { u: 14.8, v: -4.5, a: half }, barkeeper: { u: 28.9, v: -11.12, a: half },
  doorman: { u: -4, v: 5.75, a: lobby.door },
}

// ---- Where one may walk: inside the glass, round what stands there.
const within = (list, u, v) => {
  let odd = false
  for (let i = 0, j = list.length - 1; i < list.length; j = i++) {
    const [a, b] = list[i], [c, d] = list[j]
    if (b > v !== d > v && u < (c - a) * (v - b) / (d - b) + a) odd = !odd
  }
  return odd
}
const from = (list, u, v) => {
  let best = Infinity
  for (let i = 0, j = list.length - 1; i < list.length; j = i++) {
    const [a, b] = list[j], x = list[i][0] - a, y = list[i][1] - b, t = max(0, min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y || 1)))
    best = min(best, hypot(u - a - x * t, v - b - y * t))
  }
  return best
}
export const onFloor = (u, v, r = 0) => hypot(u, v) < lobby.r - .12 - r || within(hall, u, v) && from(hall, u, v) > r
// In the restaurant and the lounge somebody takes orders.
export const areaOf = u => u < 5.6 ? 'lobby' : u < 23 ? 'restaurant' : 'lounge'

// Is the eye within the walls?
export const indoors = (u, v) => hypot(u, v) < lobby.r - .2 || within(hall, u, v)
export const rounds = [], boxes = [] // [u, v, r, h] and [u0, u1, v0, v1, h]
const round = (u, v, r, h) => rounds.push([u, v, r, h])
round(drum.u, drum.v, drum.r + .06, 7)
for (let i = 0; i < 9; i++) round(...polar(drum, 2.24, stair.a0 + .22 + (stair.a1 - stair.a0 - .30) * i / 8), .74, i > 5 ? 3.9 : 1.6)
for (let i = 0; i < 13; i++) round(...polar(drum, 2.64, desk.a0 + .05 + (desk.a1 - desk.a0 - .1) * i / 12), .34, desk.h)
for (const a of [.60, PI - .60]) round(...polar(drum, 1.98, a), .42, desk.h) // the flaps at both ends
round(sofa.u, sofa.v, sofa.r1, .8)
for (const { u, v } of wings) round(u, v, .46, .74)
round(nook.u, nook.v, .22, .5)
for (const { u, v } of tables) round(u, v, .42, .74)
for (const { u, v } of tubs) round(u, v, .33, .76)
for (const b of booths) {
  for (let i = 0; i < 9; i++) round(...polar(b, 1.05, PI - .02 + (PI + .04) * i / 8), .34, .95)
  round(b.u, b.v + .1, .62, .74)
}
for (const s of [...stools, ...barStools]) round(s.u, s.v, .20, .94)
boxes.push([kitchen.u0 - .08, kitchen.u1 + .08, -3.86, kitchen.front + .05, 1.06], [6, 23.5, -6.2, -5.02, 2.6], [6, 6.98, -5.1, -3.3, 1.5], [20.3, 22.1, -5.1, -3.3, 1.5])
round(oven.u, oven.v, oven.r + .04, 2.2)
round(hearth.u, hearth.v, hearth.r, .46)
for (const { a0, a1 } of benches) { const n = Math.round((a1 - a0) * 2.45 / .4); for (let i = 0; i <= n; i++) round(...polar(hearth, 2.44, a0 + .13 + (a1 - a0 - .26) * i / n), .37, .84) }
for (const p of pairs) { for (const c of p.chairs) round(c.u, c.v, .46, .74); round(p.table.u, p.table.v, .20, .45); round(p.lamp.u, p.lamp.v, .12, 1.7) }
for (const { u, v } of shelves) for (const s of [0]) round(u + s, v, .42, 2.75)
for (let i = 0; i < 10; i++) round(...polar(bar, 3.63, bar.a0 + .06 + (bar.a1 - bar.a0 - .12) * i / 9), .34, 1.06)
boxes.push([26.4, 27.0, -11.7, -10.35, 1.06], [32.3, 33.4, -11.9, -10.35, 1.06], [26.4, 33.2, -12.3, -11.62, 2.85])
for (const { u, v } of pillars) boxes.push([u - .21, u + .21, v - .5, v + .5, H])
boxes.push([3.3, 3.85, 2.8, 3.3, H])
for (const { u, v, r } of pots) round(u, v, r, 1.3)
boxes.push([cart.u - .56, cart.u + .56, cart.v - .32, cart.v + .32, 1.9])
for (const s of [1.75, 2.75]) { const a = stair.a0; round(drum.u + s * cos(a) - .18 * sin(a), drum.v + s * sin(a) + .18 * cos(a), .12, .96) }

// Straight pieces of wall and glass that stop the camera: [u0, v0, u1, v1, bottom, top]
export const screens = []
for (let i = 0; i < 24; i++) {
  const step = (2 * PI - (lobby.open[1] - lobby.open[0])) / 24, a = lobby.open[1] + step * i, b = a + step, r = lobby.r + .1
  screens.push([r * cos(a), r * sin(a), r * cos(b), r * sin(b), 0, lobby.top])
}
{ const n = 5, r = lobby.r; for (let i = 0; i < n; i++) { const [p, q] = lobby.open, a = p + (q - p) * i / n, b = p + (q - p) * (i + 1) / n; screens.push([r * cos(a), r * sin(a), r * cos(b), r * sin(b), H, lobby.top]) } }
{ const line = [bend.at(-2), bend.at(-1), [26.5, back], ...inner.filter((_, i) => i % 2 === 0)]; for (let i = 0; i < line.length - 1; i++) screens.push([...line[i], ...line[i + 1], 0, H]) }
screens.push([end, -5.95, 6, -5.95, 0, H], [3.3, -2.6, 6, -2.6, 0, H], [6.05, -2.5, 6.05, -5.95, 0, H], [kitchen.u0, -3.2, kitchen.u1, -3.2, 2.05, H])
// The glass towards the sea. Outside of it there is nothing but the picture of the town.
{ const line = [[3.8, 3.15], ...row.slice(1).map(([u, v]) => [u, v + .1]), ...bend.slice(0, -1).filter((_, i) => i % 3 === 2).map(([u, v]) => { const a = atan2(v - curveV, u - end); return [u + .1 * cos(a), v + .1 * sin(a)] }), [33.25, -10.6]]; for (let i = 0; i < line.length - 1; i++) screens.push([...line[i], ...line[i + 1], 0, H]) }
// The hood over the fire.
for (const [x, y] of [[.85, 0], [0, .85]]) screens.push([hearth.u - x, hearth.v - y, hearth.u + x, hearth.v + y, 1.7, H])

// What lies overhead and stops the camera: [u0, u1, v0, v1, bottom, top]. The passage of the first floor
// before the lifts, and the ceilings of the long rooms.
export const slabs = [[2.3, 5.25, -2.4, -.9, 3.64, 5], [5.3, 23, -6, 4.5, 3, 4.6], [23, 34, -12.4, 4.6, H, 4.6]]

// The hand over a lift shows on which floor it is, the same for everybody: it rests, then goes to the next one.
export function liftFloor(ms, k) {
  const step = 19000, t = ms / step + k * .41, n = floor(t), f = t - n, stop = i => { const x = sin((i + k * 57) * 91.7) * 4375.85; return 1 + floor((x - floor(x)) * 5) }
  const a = stop(n), b = stop(n + 1), go = abs(b - a) * .14
  const s = go ? max(0, min(1, (f - 1 + go) / go)) : 0
  return a + (b - a) * s * s * (3 - 2 * s)
}
