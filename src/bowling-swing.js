// How a visitor carries the ball and swings it: the picture of the figure (avatar.js) and the ball in
// its hand (bowling-lanes.js) follow the same numbers.
import { approach } from './bowling-table.js'

export const letGoAt = approach / 1000
// time, angle of the arm (0 hangs down, forwards is positive), length of the arm, how far the body dips.
const keys = [[0, 1.25, .19, 0], [.28, 1.2, .27, 0], [.55, .1, .31, -.01], [.86, -1.15, .31, -.03], [1.02, -1.0, .31, -.06], [letGoAt, .16, .32, -.15], [1.62, 2.1, .29, -.11], [2.0, 2.3, .22, -.03], [2.5, .3, .28, 0]]
const smooth = t => t * t * (3 - 2 * t)
export function swing(t) {
  if (t <= 0) return { a: keys[0][1], reach: keys[0][2], low: 0, hold: true }
  const i = keys.findIndex(k => k[0] > t)
  if (i < 0) return null
  const p = keys[i - 1], q = keys[i], k = smooth((t - p[0]) / (q[0] - p[0]))
  return { a: p[1] + (q[1] - p[1]) * k, reach: p[2] + (q[2] - p[2]) * k, low: p[3] + (q[3] - p[3]) * k, hold: false }
}
const shoulder = .70, right = .20
// Where the ball is for somebody at (x, z) who looks along `dir`.
export function inHand({ x, z, dir, y = 0 }, s) {
  const ahead = Math.sin(s.a) * (s.reach + .06) + .05, r = s.hold ? .06 : right
  return { x: x + Math.sin(dir) * ahead - Math.cos(dir) * r, y: y + Math.max(.13, shoulder + s.low - Math.cos(s.a) * (s.reach + .08)), z: z + Math.cos(dir) * ahead + Math.sin(dir) * r }
}
export const bowlingOf = (p, time) => p.bowl ? p.bowl.at === null ? swing(0) : swing(time - p.bowl.at) : null
// Is the ball in the hand of `p`? One that is on its way belongs to nobody, whoever stands ready for the next.
export const holds = (p, time, stage) => stage !== 'roll' && !!bowlingOf(p, time) && (p.bowl.at === null ? stage !== 'walk' : time - p.bowl.at < letGoAt)
// The arms of the drawing, in its own points; 141 of them are a metre.
export function swingArms(p, s, side, back) {
  const dx = Math.sin(s.a) * s.reach * 141, dy = Math.cos(s.a) * s.reach * 141
  if (s.hold) {
    if (side) p.splice(0, 12, 88, 126, 100, 148, 122, 134, 92, 126, 108, 147, 126, 129)
    else if (back) p.splice(0, 12, 66, 126, 52, 142, 62, 146, 122, 126, 138, 142, 128, 146)
    else p.splice(0, 12, 66, 126, 58, 150, 86, 142, 122, 126, 131, 150, 104, 142)
  } else if (side) p.splice(0, 12, 91, 126, 91 + dx * .5 - 3, 126 + dy * .5, 91 + dx, 126 + dy, 92, 126, 74, 138, 60, 142)
  else {
    const i = back ? 6 : 0, j = 6 - i, s_ = back ? 1 : -1, x = back ? 124 : 66, o = back ? 66 : 124
    p.splice(i, 6, x, 126, x + 6 * s_, 126 + dy * .5, x + 9 * s_, 126 + dy)
    p.splice(j, 6, o, 126, o - 18 * s_, 137, o - 33 * s_, 143)
  }
}
