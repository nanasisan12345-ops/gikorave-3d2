import { Kit, T } from './art.js'

export const table = { x: 3.4, z: 8.52, top: .623 }
export const cell = .14
export function opening() {
  const cells = Array(64).fill(0)
  cells[27] = cells[36] = 2
  cells[28] = cells[35] = 1
  return cells
}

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
  function show(cells) {
    let count = 0
    cells.forEach((color,i) => {
      if (!color) return
      transform.makeRotationX(color === 1 ? 0 : Math.PI)
      transform.setPosition((i%8-3.5)*cell, 0, (Math.floor(i/8)-3.5)*cell)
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
