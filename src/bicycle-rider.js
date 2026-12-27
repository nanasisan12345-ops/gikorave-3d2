// How somebody sits on a bicycle: the drawn figure takes hold of the real handlebar and the real pedals.
// The places of the grips and pedals are looked up on the paper of the figure as the camera sees them.
import { T } from './art.js'
import { parts, wheelSize } from './bicycle-plan.js'

const { sin, cos, max, min, hypot } = Math
// The paper reaches further down than for walking, for the lower foot.
export const rows = 268
export const paper = () => new T.PlaneGeometry(1.364, 1.59 * rows / 224).translate(0, .795 - 1.59 * rows / 448, 0)
// How far the figure is lifted so that it sits on the saddle. The suit of the keeper has
// very short legs: it sinks in over the saddle, so that they come near the pedals.
export const sitAt = (size, suit) => parts.saddle[1] - (1.505 - .0070982 * (211 + ((suit ? 167 : 179) - 211) * size))

const v = new T.Vector3(), n = new T.Vector3(), q = new T.Vector3(), eye = new T.Vector3()
// Where a point of the town lies on the paper, in the space of the drawing (192 across).
export function onPaper(point, mesh, camera, size, out = []) {
  eye.setFromMatrixPosition(camera.matrixWorld)
  n.setFromMatrixColumn(mesh.matrixWorld, 2).normalize()
  v.setFromMatrixPosition(mesh.matrixWorld)
  q.copy(point).sub(eye)
  const down = q.dot(n)
  if (Math.abs(down) > 1e-4) q.multiplyScalar(v.sub(eye).dot(n) / down).add(eye)
  else q.copy(point)
  mesh.worldToLocal(q)
  out[0] = ((q.x / 1.364 + .5) * 192 - 96) / size + 96
  out[1] = ((.795 - q.y) / 1.59 * 224 - 211) / size + 211
  return out
}

// The elbow or knee as the bend of a soft line between two ends. `way` says to which side it gives.
export function bend(ax, ay, bx, by, long, way) {
  const dx = bx - ax, dy = by - ay, d = max(1, hypot(dx, dy)), out = d < long ? Math.sqrt((long / 2) ** 2 - (d / 2) ** 2) : 0
  return [(ax + bx) / 2 + dy / d * out * way * 1.5, (ay + by) / 2 - dx / d * out * way * 1.5]
}
// ride = { hands: [near or left, far or right], feet: [...] } in the space of the drawing.
export function ridePose(p, legs, ride, side, back) {
  for (const j of [0, 1]) {
    const s = j ? 1 : -1, i = j * 6, f = 12 + j * 2, [hx, hy] = ride.hands[j], [fx, fy] = ride.feet[j]
    const sx = side ? 93 + s * 3 : 95 + s * 28, sy = 127
    p[i] = sx
    p[i + 1] = sy
    ;[p[i + 2], p[i + 3]] = side ? bend(sx, sy, hx, hy, 62, -1) : [(sx + hx) / 2 + s * 13, max(sy, hy) + 9]
    p[i + 4] = hx
    p[i + 5] = hy
    p[f] = fx
    p[f + 1] = fy
    const hip = side ? 92 + s * 3 : 95 + s * 16, leg = legs?.[j]
    if (!leg) continue
    leg.hip = hip
    const [kx, ky] = side ? bend(hip, 162, fx, fy, 88, 1) : [(hip + fx) / 2 + s * (4 + max(0, 236 - fy) * .16), (162 + fy) / 2 - max(0, 228 - fy) * .12]
    leg.knee = kx
    leg.low = back ? max(ky, 176) : ky
  }
}
// The pedals go round while somebody pushes, and rest level while the bicycle rolls.
export function pedalling(state, on, dt) {
  const ratio = wheelSize * 2.9
  if (on) return state.crank = ((state.crank ?? 1.57) + state.gone / ratio) % (2 * Math.PI)
  const a = state.crank ?? 1.57, level = Math.round((a - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2
  return state.crank = a + (level - a) * (1 - Math.exp(-dt * 4))
}
export const pedalAt = (turn, s, crank = parts.crank) => [s * parts.pedal, crank[1] - s * parts.arm * cos(turn), crank[2] - s * parts.arm * sin(turn)]
export const nod = (turn, effort) => .010 * effort * sin(turn * 2) + min(.004, effort * .004)
