import { T } from './art.js'

// Deform the drawing along the chair: head on the raised cushion, hips on
// the flat part, one knee slightly raised. Width curves down around the body.
export function loungeSurface() {
  const cols = 16,
    rows = 32
  const geometry = new T.PlaneGeometry(1.364, 1.59, cols, rows)
  const vertices = geometry.attributes.position
  const initial = vertices.array.slice()
  geometry.boundingSphere = new T.Sphere(new T.Vector3(), 2)
  return (weight, time, view, behind) => {
    const sin = Math.sin(view)
    // Turn the shoulders gently into profile, while the pelvis and feet
    // remain on the chair. A rear view exposes the back of the head.
    const twist = sin * (behind ? -0.55 : 0.68 * sin * sin)
    const tilt = behind ? 0.05 : 0.7
    const cosTilt = Math.cos(tilt),
      sinTilt = Math.sin(tilt)
    const cosTurn = Math.cos(twist),
      sinTurn = Math.sin(twist)
    const breath = 0.016 * Math.sin(time * 1.75)
    for (let j = 0; j <= rows; j++) {
      const h = (0.5 - j / rows) * 1.59
      const head = Math.max(0, h)
      const neck = T.MathUtils.smoothstep(h, -0.18, 0.09)
      const chest = Math.exp(-((h + 0.16) ** 2) / 0.04)
      const knee = Math.exp(-((h + 0.53) ** 2) / 0.009)
      for (let i = 0; i <= cols; i++) {
        const n = j * (cols + 1) + i
        const x = initial[n * 3]
        const round = Math.max(0, 1 - (x / (0.28 + 0.25 * neck)) ** 2)
        const y =
          0.098 + 0.06 * h + cosTilt * head + round * (0.07 + 0.04 * neck + breath * chest) + 0.068 * knee
        const z = -0.22 - 1.21 * Math.min(0, h) - head * sinTilt + 0.056 * round * neck - x * sinTurn * neck
        vertices.setX(n, x * (1 - weight * neck * (1 - cosTurn)))
        vertices.setY(n, initial[n * 3 + 1] * (1 - weight) + (y - 0.71) * weight)
        vertices.setZ(n, z * weight)
      }
    }
    vertices.needsUpdate = true
    return geometry
  }
}
