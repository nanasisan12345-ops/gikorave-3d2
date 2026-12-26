import { MathUtils, Vector3 } from 'three'
import { galleryPoint, lighthouseDeck } from './town.js'

const { clamp } = MathUtils
// Bearings from the tower, measured from +Z to match avatar headings.
export const galleryViews = {
  fire: { dir:.235,pitch:-.024,fov:41 },
  town: { dir: -1.408, pitch: .144, fov: 44 },
  port: { dir: -.47, pitch: .273, fov: 34 },
  // The town on the far side, over the open water.
  across: { dir: 2.5, pitch: .022, fov: 41 },
}
export function panorama(player, camera) {
  const target = new Vector3()
  let original, dir, pitch, fov
  function render() {
    Object.assign(player, galleryPoint(dir))
    const y = lighthouseDeck.y + 1.57
    camera.position.set(player.x + .23*Math.sin(dir), y, player.z + .23*Math.cos(dir))
    target.set(player.x + Math.sin(dir), y - Math.tan(pitch), player.z + Math.cos(dir))
    camera.lookAt(target)
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    camera.updateMatrixWorld()
  }
  function aim(name) {
    const view = galleryViews[name]
    dir = view.dir
    pitch = view.pitch
    fov = view.fov
    if (camera.aspect < .85) {
      // Keep the clock tower in a vertical composition.
      if (name === 'town') dir = -1.544
      if (name === 'across') dir = 2.62
      fov = name === 'town' ? 59 : 51
    }
    render()
  }
  return {
    enter() {
      if (original) return
      original = { x: player.x, z: player.z, dir: player.dir, fov: camera.fov }
      Object.assign(player, { gallery: true, action: 'idle', seat: null, gesture: null })
      aim('town')
    },
    leave() {
      if (!original) return
      const { x, z, dir, fov } = original
      Object.assign(player, { x, z, dir, gallery: false })
      camera.fov = fov
      camera.updateProjectionMatrix()
      original = null
    },
    aim,
    turn(dx, dy) {
      if (!original) return
      dir = MathUtils.euclideanModulo(dir + dx + Math.PI, 2 * Math.PI) - Math.PI
      pitch = clamp(pitch + dy, -.36, .85)
      render()
    },
    zoom(factor) {
      if (!original) return
      fov = clamp(fov * factor, 14, 70)
      render()
    },
    render,
  }
}
