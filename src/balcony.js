// The upper seats of the banquet hall, behind its right wall: a stair in the
// aisle beside the stage, a landing at its head, and a passage that runs back
// behind the cushions. Plain numbers in world coordinates; the Worker reads
// them as well, so that people upstairs are seen by everybody.
const steps = 13, run = 3.7 / 12, z0 = -94.1
export const balcony = {
  room: 1, h: 2.76, steps, run, rise: 2.76 / steps,
  // Hall wall, foot of the stair, inner edge of the passage, its back wall and far end.
  wall: 10.5, foot: z0, inner: 11.05, back: 12.8, end: -83.05,
  // Middle of each opening towards the hall.
  bays: [-92.3, -88.6, -84.9],
  left: 9.25, head: z0 - 12 * run, stop: -99,
}
const b = balcony
const parts = [
  [b.left, b.inner, b.stop, b.foot],      // stair
  [b.left, b.back, b.stop, b.head],       // landing
  [b.inner, b.back, b.stop, b.end],       // passage
  [b.wall, b.back, b.foot, b.end],        // cushions
]
export const onBalcony = (o, x, z, r = 0) =>
  !!o && parts.some(([x0, x1, a, c]) => x > x0 + r && x < x1 - r && z > a + r && z < c - r)
export function balconyLevel(o, x, z, smooth = false) {
  if (!o || !onBalcony(o, x, z)) return
  if (x > o.inner || z > o.foot) return o.h
  const t = (o.foot - z) / o.run
  return o.rise * Math.min(o.steps, smooth ? t + .5 : Math.floor(t) + 1)
}
// How far a camera in the hall has to step aside to see somebody upstairs
// through the nearest opening instead of a paper screen or a post.
export function glimpse(o, p, eye, span = .68) {
  if (!(eye.x < o.wall && p.x > o.wall)) return 0
  const t = (o.wall - p.x) / (eye.x - p.x), at = p.z + (eye.z - p.z) * t
  if (p.z < o.foot) return 0
  const bay = o.bays.reduce((a, b) => Math.abs(b - p.z) < Math.abs(a - p.z) ? b : a)
  return (Math.max(bay - span, Math.min(bay + span, at)) - at) / t
}
// The tread, riser or upper floor that a tap meets first.
export function hitBalcony({ origin: p, direction: v }, o) {
  if (!o) return
  let near = Infinity, hit
  const offer = (t, ok, z) => {
    if (!(t > 0 && t < near)) return
    const x = p.x + t * v.x, at = p.z + t * v.z
    if (ok(x, at, p.y + t * v.y)) { near = t; hit = { x, y: p.y + t * v.y, z: z ?? at, t } }
  }
  if (v.y < 0) offer((o.h - p.y) / v.y, (x, z) => onBalcony(o, x, z) && (x > o.inner || z > o.foot || z < o.head))
  for (let i = 0; i < o.steps; i++) {
    const y = (i + 1) * o.rise, z = o.foot - i * o.run, back = i === o.steps - 1 ? o.stop : z - o.run
    const wide = x => x > o.left && x < o.inner
    if (v.y < 0) offer((y - p.y) / v.y, (x, at) => wide(x) && at <= z && at >= back)
    if (v.z < 0) offer((z - p.z) / v.z, (x, at, h) => wide(x) && h <= y && h >= y - o.rise, z - o.run / 2)
  }
  return hit
}
