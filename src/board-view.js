import { Kit, T } from './art.js'
import { opening } from './reversi.js'
export { opening }

export const table = { x: 3.4, z: 7.38, top: .623 }
export const cell = .14
// The game is watched from straight above. Lights strung across the street
// hang between that camera and the board, so it only sees below the ceiling.
export const lens = { y: 6.6, ceiling: 3.7 }
const flipTime = .29, delay = .068
export const flipDuration = flips => flips.length ? flipTime + (flips.length - 1) * delay : 0

// The frame is batched with the street. One instanced mesh carries every disc,
// with black facing up and white on the reverse of the same Blender mesh.
export function boardView(kit, board, stone) {
  kit.group(table.x, table.top, table.z, 0, () => kit.model(board))
  const template = new T.Group()
  const part = new Kit(template)
  part.model(stone)
  part.finish()
  const disc = template.children[0]
  const stones = new T.InstancedMesh(disc.geometry, disc.material, 64)
  stones.position.set(table.x, table.top + .06, table.z)
  const transform = new T.Matrix4()
  function show(cells, flips = [], elapsed = Infinity) {
    let count = 0
    cells.forEach((color,i) => {
      if (!color) return
      const index = flips.indexOf(i)
      const t = index<0 ? 1 : Math.max(0,Math.min(1,(elapsed-index*delay)/flipTime))
      const angle = (1-t)*Math.PI
      transform.makeRotationX((color===1 ? 0 : Math.PI)+angle)
      transform.setPosition((i%8-3.5)*cell, .065*Math.sin(angle), (Math.floor(i/8)-3.5)*cell)
      stones.setMatrixAt(count++,transform)
    })
    stones.count = count
    stones.instanceMatrix.needsUpdate = true
    stones.computeBoundingSphere()
  }
  show(opening())
  kit.root.add(stones)
  return { show, stones }
}
