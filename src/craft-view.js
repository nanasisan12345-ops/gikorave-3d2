// The small things made of finds, put together from the shells of the beach and the cords and stands of
// tools/blender/crafts.py. Every one becomes a single model, so it can hang in a shop or have its
// picture taken like any other.
import { T } from './art.js'
import { crafts } from './crafts.js'
import { rich, richGeometry, richUnion } from './rich.js'

// How wide a find is as a model, and how it is turned to face the eye: most lie flat on the sand.
const lie = { white: [1.25, 0, 0], scallop: [1.25, 0, 0], sakura: [1.3, 0, 0], spiral: [.2, 0, 0], wood: [0, 0, 0], green: [1.45, 0, 0], blue: [1.45, 0, 0], red: [1.5, 0, 0], star: [1.5, 0, 0], urchin: [1.35, 0, 0], cowrie: [1.35, 0, 0], float: [0, 0, 0] }
const size = new Map()
// The matrix that brings a find to the middle, facing forward, one unit wide.
export function facing(id) {
  if (!size.has(id)) {
    const turn = new T.Matrix4().makeRotationFromEuler(new T.Euler(...lie[id], 'YXZ')), box = new T.Box3(), p = new T.Vector3(), at = richGeometry('drift-' + id).attributes.position
    for (let i = 0; i < at.count; i++) box.expandByPoint(p.fromBufferAttribute(at, i).applyMatrix4(turn))
    const s = 1 / Math.max(box.max.x - box.min.x, id === 'wood' ? 0 : box.max.y - box.min.y), c = box.getCenter(p)
    size.set(id, new T.Matrix4().makeScale(s, s, s).multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z)).multiply(turn))
  }
  return size.get(id)
}
export function craftModel(id) {
  const c = crafts.find(c => c.id === id)
  richUnion('made-' + id, [['craft-' + id, new T.Matrix4()], ...c.board.map(([part, x, y, s, r]) => ['drift-' + part, new T.Matrix4().makeTranslation((x - 100) / 100, (75 - y) / 100, .02).multiply(new T.Matrix4().makeRotationZ(-r * Math.PI / 180)).multiply(new T.Matrix4().makeScale(s / 100, s / 100, s / 100)).multiply(facing(part))])])
  return 'made-' + id
}
export const craftMesh = id => rich(craftModel(id))
