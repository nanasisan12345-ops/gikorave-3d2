// しおさいボウル at the west end of the south street. The building and what moves on it are Blender models
// (tools/blender/bowlfront.py); names, light and collisions are here, the moving parts are started by lively.js.
import { T, half, label } from './art.js'
import { bowlSite } from './south-plan.js'

export const bowlName = 'しおさいボウル'
export function bowlingFront(k, g) {
  const { x, z, wide, deep } = bowlSite, at = (u, v) => ({ x: x + v, z: z - u })
  // u runs along the front to the north, v out into the street.
  const wall = (u, v, w, d, h) => { const p = at(u, v); g.block(p.x, p.z, d, w, h, 0) }
  g.block(x - deep / 2, z, deep, wide, 7, 0)
  g.overhead(x - .8, z - 5.85, 2.4, 2.2, 6, 7)
  g.overhead(x + .7, z + 1.4, 1.5, 12.2, .3, 3.17)
  wall(5.85, .2, 2, .56, 7)
  wall(-4.55, .72, 4.6, .76, .7)
  for (const s of [-1, 1]) { const p = at(s * 2, 1.55); g.round(p.x, p.z, .35, .78, 0) }
  k.group(x, 0, z, half, () => {
    if (typeof embeddedCampus !== 'undefined') k.model(embeddedCampus['front-bowling'])
    k.plane(-1.8, 4.95, .255, 8.9, 1.12, label(bowlName, '#fff3cf', 'transparent', 96))
    for (const [i, c] of [...'ボウリング'].entries()) k.plane(5.85, 6.58 - i * .75, .535, .74, .74, label(c, '#ffe7a4', 'transparent', 96))
    k.plane(0, 2.61, .05, 1.5, .19, label('いらっしゃいませ', '#fff6dc', '#d0352f', 60))
    k.shade(0, .012, .6, 17, 4)
    k.light(0, .03, 2.0, 8.4, 6, 0xffd9a0, .66)
    k.light(-4.5, .03, 1.7, 6, 4, 0xffd9a0, .4)
    k.light(3.3, .03, 1.5, 4, 4, 0xffd9a0, .4)
    k.glow(0, 1.6, .7, 4.6, 0xffd9a0, .32)
    k.glow(-4.4, 1.8, .6, 5, 0xffc890, .28)
    k.glow(3.2, 1.8, .6, 3.4, 0xffd9a0, .26)
    k.glow(-1.8, 4.9, .7, 9, 0xffd58c, .2)
    k.glow(5.85, 5, .8, 4.4, 0xffd58c, .22)
    k.glow(5.85, 10.2, -.6, 8.6, 0xfff2d8, .4)
    // The ten skylights, for anybody who looks down from the hill or the air.
    for (let r = 0; r < 4; r++) k.glow(.4, 6.95, -8.3 - r * 1.75, 2.2 + r * .9, 0xffe8b4, .22)
  })
  g.doors.push({ index: 40, name: bowlName, x: x + 1.7, z, yaw: half, radius: 1.95, reach: 1.35 })
}

// The ball rolls along the canopy and knocks the three pins over, again and again.
const roll = { from: -6.7, hit: 3.05, gone: 4.7, every: 11, pins: [[3.45, .86], [3.95, .72], [3.95, 1.02], [4.4, .86]] }
export function rolling(time) {
  const t = (time % roll.every + roll.every) % roll.every, u = Math.max(0, t - 1), run = roll.hit - roll.from
  // Slowly off, then ever faster; after the pins it disappears behind the tower.
  const x = roll.from + (u < 4.4 ? run * (u / 4.4) ** 1.35 : run + (u - 4.4) * 1.9), fall = t - 5.4
  return { x, seen: x < roll.gone, turn: (x - roll.from) / .31, pins: roll.pins.map(([px], i) => { const f = Math.max(0, fall - (px - roll.hit) * .42), up = Math.max(0, Math.min(1, (t - 8.6 - i * .16) / .5)); return Math.min(1, f * f * 5) * (1 - up * up * (3 - 2 * up)) }) }
}
export function bowlingParts(g, put, shape) {
  const white = new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: '#fff1d6', emissiveIntensity: 0 }), great = new T.Mesh(shape('bowlbig'), [white, white])
  great.position.set(5.85, 7.86, -.62)
  great.castShadow = true
  g.add(great)
  const ball = put('bowlball', 0, 3.78, .98), pins = roll.pins.map(([x, z]) => put('bowlpin', x, 3.45, z))
  return (time, dt, see, now) => {
    const r = rolling(time)
    if (now) white.emissiveIntensity = .62 * (now.night ?? 0)
    // It turns to and fro a little, like everything that is proud of itself.
    great.rotation.y = time * .25
    ball.visible = r.seen
    ball.position.x = r.x
    ball.rotation.z = -r.turn
    pins.forEach((p, i) => { const a = r.pins[i]; p.rotation.z = -a * half * .98; p.rotation.x = a * (i === 1 ? -.5 : i === 2 ? .5 : 0); p.position.y = 3.45 + .07 * a + .25 * Math.sin(a * Math.PI) })
  }
}
