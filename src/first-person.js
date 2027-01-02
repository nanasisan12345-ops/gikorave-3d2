// The town through one's own eyes. Only the picture on this screen changes: whoever stands nearby sees the
// same figure as ever. Nothing bobs or leans with the steps, and the lens never has to step aside for a wall.
const key = 'gikorave.view.v1'
const read = () => { try { return localStorage.getItem(key) } catch { return null } }
const write = v => { try { localStorage.setItem(key, v) } catch {} }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
// What can be chosen in the settings, the usual view first. 'fixed' is fixed-view.js.
export const views = ['usual', 'own', 'fixed']
// Above the floor, and above the floor below a seat. `most`: how far up or down one can look.
export const eyeHeight = { stand: 1.3, sit: 1.02 }, most = 1.25, level = .04

// Walking and sitting are seen with one's own eyes. Whatever shows the figure itself keeps the usual view.
export function throughEyes(player) {
  const slot = player.seat?.slot
  if (player.swim || player.bike || player.behind || player.front || player.ticket || player.activity || player.gallery || player.dj || player.photo) return false
  if (player.action === 'dance') return false
  return !slot || !(slot.recline || slot.ride || ['湯船', '専用の湯', 'ハンモック'].includes(slot.kind))
}
// A phone held upright sees little to the left and right: it looks through a wider lens.
export const lensOf = aspect => aspect < 1 ? 74 : 60

export function createEyes() {
  let mode = views.includes(read()) ? read() : views[0], want = level, shown = level, high = eyeHeight.stand
  return {
    get on() { return mode === 'own' },
    get mode() { return mode },
    get pitch() { return want },
    choose(v) { mode = views.includes(v) ? v : views[0]; write(mode); want = shown = level },
    // Down is positive, as in the usual view.
    tilt(to) { want = clamp(to, -most, most) },
    straight() { want = shown = level },
    place(camera, { x, y, z, yaw, sitting }, dt, cut) {
      const to = sitting ? eyeHeight.sit : eyeHeight.stand
      shown = cut ? want : shown + (want - shown) * (1 - Math.exp(-17 * dt))
      high = cut ? to : high + (to - high) * (1 - Math.exp(-7 * dt))
      camera.position.set(x, y + high, z)
      camera.rotation.set(-shown, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
    },
  }
}
