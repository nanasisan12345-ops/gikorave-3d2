// Everything on the gear that a finger can take hold of, and which of it lies under a point of the
// screen. A small key is also found a little beside it, the nearest one first.
import { T } from './art.js'
import { gear, mixerAt, mm, point, spots } from './dj-gear.js'

const { player, mixer } = gear
export const places = { mix: { x: mixerAt[0], z: mixerAt[1] + 4 * mm, w: 420 * mm, d: 436 * mm } }
spots.forEach(([x, z], i) => { places[i] = { x, z: z + 2 * mm, w: 356 * mm, d: 500 * mm } })

// deck: 0 to 3, or 'mix'. at: its middle; ex, ez: half of its width and depth.
export const controls = { mix: [] }
function add(deck, name, kind, x, z, w, d, y, lean, more) {
  const device = deck === 'mix' ? 'mixer' : 'player', o = deck === 'mix' ? mixerAt : spots[deck], at = point(device, o, x, z, y, lean)
  ;(controls[deck] ??= []).push({ deck, name, kind, at, ex: point(device, o, x + w, z, y, lean).sub(at), ez: point(device, o, x, z + d, y, lean).sub(at), size: w * d, ...more })
}
for (const [deck, device] of [['mix', mixer], ...spots.map((_, i) => [i, player])]) {
  const f = device.face
  for (const [n, [x, z, w, d, y, lean]] of Object.entries(device.keys)) if (!n.startsWith('fxlamp')) add(deck, n, 'key', x, z, w / 2, d / 2, y, lean)
  for (const [n, [x, z, r, y, , out]] of Object.entries(device.rounds)) add(deck, n, 'key', x, z, Math.max(r, out), Math.max(r, out), y)
  for (const [n, [x, z, r, rest]] of Object.entries(device.knobs)) add(deck, n, 'knob', x, z, r + 1, r + 1, f + 9, 0, { rest })
  for (const [n, [x, z, reach, upright, w, d]] of Object.entries(device.faders)) add(deck, n, 'fader', x, z, upright ? w / 2 : reach + d / 2, upright ? reach + d / 2 : w / 2, f + 8, 0, { upright, share: reach / (reach + d / 2) })
  for (const [n, [x, z, , on, upright]] of Object.entries(device.switches)) add(deck, n, 'switch', x, z, upright ? 4 : 8, upright ? 7 : 5, f + 3, 0, { on, upright, two: ['centerlock', 'eqcurve', 'insertsource'].includes(n) })
}
add('mix', 'xpad', 'pad', mixer.xpad[0], mixer.xpad[1], mixer.xpad[2] / 2, 6, mixer.xpad[4])
spots.forEach((_, i) => {
  const [x, z, r, foot] = player.dial, [jx, jz, jr, jy] = player.jog, [lx, lz] = player.levers.direction, [sx, sz, sw, sh, sy] = player.screen
  add(i, 'dial', 'dial', x, z, r + 5, r + 5, foot + 18, 1)
  add(i, 'direction', 'lever', lx + 8, lz, 16, 11, player.face + 6)
  add(i, 'jog', 'jog', jx, jz, jr, jr, jy, 0, { behind: 3, inner: 88 / jr })
  add(i, 'screen', 'screen', sx, sz, sw / 2, sh / 2, sy, 1, { behind: 3 })
})

const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3()
// group: the booth; the result is in pixels.
function project(v, p, group, camera) { v.copy(p); group.localToWorld(v).project(camera); v.x = (v.x + 1) / 2 * innerWidth; v.y = (1 - v.y) / 2 * innerHeight; return v }
export const toScreen = (p, group, camera) => { const v = project(new T.Vector3(), p, group, camera); return [v.x, v.y] }
// Where a control is on the screen: middle, half width, half height.
export function boxOf(k, group, camera) {
  project(a, k.at, group, camera)
  project(b, c.copy(k.at).add(k.ex), group, camera)
  const w = Math.abs(b.x - a.x)
  project(b, c.copy(k.at).add(k.ez), group, camera)
  return [a.x, a.y, w, Math.abs(b.y - a.y)]
}
export function pick(deck, x, y, group, camera, slop = 6) {
  let best = null
  for (const k of controls[deck]) {
    const [cx, cy, w, h] = boxOf(k, group, camera), dx = Math.abs(x - cx), dy = Math.abs(y - cy)
    const off = k.kind === 'jog' ? Math.max(0, Math.hypot(dx, dy * w / h) - w) : Math.hypot(Math.max(0, dx - w), Math.max(0, dy - h)), far = off + (k.behind ?? 0) + Math.min(1, k.size / 1e4)
    if (off <= slop && (!best || far < best.far)) best = { k, far }
  }
  return best?.k ?? null
}
