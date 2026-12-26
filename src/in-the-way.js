// While somebody plays a machine, others may stand at it as well. Whoever is between the eye and
// the machine is not drawn on that screen; a neighbour on the next stool (.98 away) stays.
export const beside = .85

export function inTheWay(camera, person, player) {
  if (camera.hides) return camera.hides(person)
  if (!camera.playing) return false
  const m = camera.matrixWorld.elements, long = Math.hypot(m[8], m[10])
  if (long < .05) return false
  const fx = -m[8] / long, fz = -m[10] / long, from = p => ({ x: p.x - camera.position.x, z: p.z - camera.position.z }), a = from(person), b = from(player)
  return a.x * fx + a.z * fz < b.x * fx + b.z * fz + .35 && Math.abs(a.x * fz - a.z * fx) < beside
}
