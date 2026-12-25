// Coins and notes that lie in the town or pass from hand to hand.
import { T } from './art.js'
import { rich, richMaterial } from './rich.js'
import { isNote, pictures, pieces } from './money.js'

const models = { 1: 'poi-one', 5: 'poi-five', 10: 'poi-ten' }
let metal, sheet, other
const printed = new Map()
function paint(name) {
  if (!printed.has(name)) {
    const map = pictures[name] ? new T.TextureLoader().load(pictures[name]) : null
    if (map) { map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4 }
    printed.set(name, new T.MeshLambertMaterial(map ? { map } : { color: 0xf0ddb8 }))
  }
  return printed.get(name)
}
// Paper is never quite flat: a soft wave runs through the note, the same on both sides.
function paper(back) {
  const geo = new T.PlaneGeometry(.375, .2, 14, 2), p = geo.attributes.position, uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, .014 * Math.sin(p.getX(i) * 13 + 1) + .008 * Math.sin(p.getY(i) * 9))
    if (back) uv.setX(i, 1 - uv.getX(i))
  }
  if (back) geo.index.array.reverse()
  geo.computeVertexNormals()
  return geo
}
// One piece of money, standing upright and facing +z.
export function piece(kind) {
  if (!isNote(kind)) return rich(models[kind], metal ??= richMaterial({ fog: true, envMapIntensity: .6 }))
  const note = new T.Group()
  note.add(new T.Mesh(sheet ??= paper(false), paint('' + kind)), new T.Mesh(other ??= paper(true), paint(kind + '-back')))
  return note
}

// Money on its way: from a hand, a machine or the ground into the purse of the visitor.
const flight = .78, gap = .13
export function handover(root) {
  const spare = {}, flying = []
  return {
    get busy() { return flying.length },
    // `to` is looked at again in every frame, so the money follows whoever walks on.
    give(from, to, amount, time) {
      pieces(amount, 5).forEach((kind, i) => {
        const mesh = (spare[kind] ??= []).pop() ?? piece(kind)
        mesh.visible = false
        root.add(mesh)
        flying.push({ kind, mesh, from: { x: from.x, y: from.y, z: from.z }, to, at: time + i * gap, turn: i * 1.7 })
      })
    },
    tick(time) {
      for (let i = flying.length - 1; i >= 0; i--) {
        const f = flying[i], t = (time - f.at) / flight
        if (t < 0) continue
        if (t >= 1) {
          f.mesh.removeFromParent()
          spare[f.kind].push(f.mesh)
          flying.splice(i, 1)
          continue
        }
        const k = t * t * (3 - 2 * t), paper = isNote(f.kind)
        f.mesh.visible = true
        f.mesh.position.set(f.from.x + (f.to.x - f.from.x) * k, f.from.y + (f.to.y - .1 - f.from.y) * k + .62 * Math.sin(Math.PI * t), f.from.z + (f.to.z - f.from.z) * k)
        f.mesh.rotation.set(paper ? .5 * Math.sin(t * 7 + f.turn) : .25, f.turn + t * (paper ? 3.2 : 9), paper ? .4 * Math.sin(t * 5 + f.turn) : 0)
        f.mesh.scale.setScalar(1.25 * Math.min(1, t * 7, (1 - t) * 6))
      }
    },
  }
}
