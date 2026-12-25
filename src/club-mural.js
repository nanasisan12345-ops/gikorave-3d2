// The mural on the back of the club (tools/blender/mural.py): a cat scratches the moon like a
// record, fishes swim along the neon stave and the windows of the town dance to it. Only the
// outside of the wall; the club itself is not touched.
import { T } from './art.js'
import { rich, richGeometry, richMaterial } from './rich.js'

export const wall = { x: -21.165, z: -14, left: -5.4, right: 5.4, low: .06, high: 5.36, deep: .2 }
export const flow = x => 3.02 + .46 * Math.sin(x * .98 + .55) + .14 * Math.sin(x * 2.3)
export const towers = Array.from({ length: 24 }, (_, i) => ({
  x: wall.left + (i + .5) * .45,
  h: .72 + .5 * Math.abs(Math.sin(i * 1.7 + .3)) + .42 * Math.abs(Math.sin(i * .62 + 1)),
}))
export const windows = towers.flatMap(({ x, h }, tower) => {
  const rows = Math.floor((h - .22) / .145)
  return Array.from({ length: rows * 2 }, (_, k) => ({ tower, x: x + (k % 2 ? .09 : -.09), y: .24 + (k >> 1) * .145, level: ((k >> 1) + 1) / rows }))
})
const colors = ['#3df2ff', '#ff62c4', '#ffe04a', '#5cff9a', '#ffa04a', '#b79aff'], fish = 9, speed = .42
const fold = v => v - Math.floor(v)

export function clubMural(scene) {
  const root = new T.Group()
  root.position.set(wall.x, 0, wall.z)
  root.rotation.y = -Math.PI / 2
  const paint = richMaterial({ fog: true, envMapIntensity: .12 }), picture = rich('club-mural', paint), moon = rich('club-moon', paint)
  moon.position.set(2.55, 3.62, .104)
  const notes = new T.InstancedMesh(richGeometry('club-fish'), paint, fish)
  const lights = new T.InstancedMesh(new T.PlaneGeometry(.105, .085), new T.MeshBasicMaterial(), windows.length)
  const m = new T.Matrix4(), at = new T.Vector3(), turn = new T.Quaternion(), size = new T.Vector3(), axis = new T.Vector3(0, 0, 1), c = new T.Color()
  windows.forEach((w, i) => { lights.setMatrixAt(i, m.makeTranslation(w.x, w.y, .0885)); lights.setColorAt(i, c.set('#fff')) })
  for (let i = 0; i < fish; i++) notes.setColorAt(i, c.set(colors[i % 6]))
  notes.frustumCulled = lights.frustumCulled = false
  root.add(picture, moon, notes, lights)
  scene.add(root)
  const hues = colors.map(v => new T.Color(v)), dark = new T.Color('#2a2c66')
  let angle = 0, last = 0
  return {
    root,
    // beat and spectrum belong to the music of the club, so everybody sees the same dance.
    tick(time, beat, playing, bands, night, viewer) {
      const seen = viewer.x < wall.x + 1 && (viewer.x - wall.x) ** 2 + (viewer.z - wall.z) ** 2 < 75 ** 2
      root.visible = seen
      const dt = Math.min(.1, Math.max(0, time - last))
      last = time
      if (!seen) return
      const pulse = .5 + .5 * Math.cos(beat * Math.PI * 2)
      paint.userData.glow.value = (.62 + .72 * night) * (1 + .13 * pulse)
      // Two turns forward, then the paw pulls the record back a little.
      const scratch = fold(time / 7.5)
      angle -= dt * (scratch > .84 ? 5.2 * Math.sin((scratch - .84) / .16 * Math.PI * 4) : .85)
      moon.rotation.z = angle
      for (let i = 0; i < fish; i++) {
        const way = fold(time * speed / 10.4 + i / fish), x = -5.2 + way * 10.4, lane = (i * 2 % 5 - 2) * .15
        const edge = Math.min(1, Math.min(x + 5.2, 5.2 - x) / .5), up = (flow(x + .05) - flow(x - .05)) / .1
        at.set(x, flow(x) + lane + .035 * Math.sin(time * 3.1 + i * 2), .062)
        turn.setFromAxisAngle(axis, Math.atan(up) * .8 + .10 * Math.sin(time * 5.2 + i))
        size.setScalar(Math.max(1e-3, edge * .72))
        notes.setMatrixAt(i, m.compose(at, turn, size))
      }
      notes.instanceMatrix.needsUpdate = true
      windows.forEach((w, i) => {
        const wave = bands && playing ? bands[Math.abs(w.tower - 11.5) * 1.6 | 0] ?? 0 : .36 + .24 * Math.sin(time * 2.3 + w.tower * .9) + .2 * Math.sin(time * 3.7 + w.tower * 2.1) + .14 * pulse
        const lit = Math.max(0, Math.min(1, (wave - w.level) * 6 + 1))
        lights.setColorAt(i, c.copy(dark).lerp(hues[w.level > .8 ? 1 : w.level > .5 ? 2 : 0], lit).multiplyScalar(.62 + .38 * night))
      })
      lights.instanceColor.needsUpdate = true
    },
  }
}
