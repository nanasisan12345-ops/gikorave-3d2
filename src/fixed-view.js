// The town as the original shows its rooms: the picture stands still and only the figure moves. A room is seen as
// a whole from above, with the near walls taken away. The streets are divided into places, each with a camera of
// its own; the picture changes when somebody walks from one into the next. Nothing glides, nothing turns.
import { Plane, PerspectiveCamera, Vector3 } from 'three'
import { clearance } from './camera.js'
import { Ground } from './town.js'

// How wide a place is (m), on a wide screen and on a phone held upright, and how far one may walk over its edge.
export const widths = { room: [19, 7.6], town: [14, 8], hall: [12, 7.6] }, over = 1.3
export const lenses = { room: 34, town: 40 }
// Where the buttons and the chat leave the picture free, from the bottom (-1) to the top (1).
const free = [[-.84, .84], [-.5, .74]]
const roomTurns = [.55, -.55, Math.PI - .55, Math.PI + .55], roomSlopes = [[.62, .95], [.76, 1.02]]
const townTurns = [.5, -.5, 0, 1.1, -1.1, 1.65, -1.65, 2.5, -2.5, Math.PI], townSlopes = [[.66, .9, 1.15], [.76, .96, 1.18]]
// Beams and lamps before the floor are taken away as well: everything above this height in the middle of the room,
// less near the lens and more at the far wall, with its signs and screens.
const tops = { room: [3.1, .17], stay: [2.35, .08] }
// The one shop that does not say how large it is.
const usual = { x: 6.4, z: 5.97 }
const far = 1e4
// Towers and the edge of the woods: nobody walks there, so the ground knows nothing of them, but a lens looks past
// them from further off than usual. w, d: half the width and depth.
const aloft = new Ground()
aloft.camera = [[0, -37, 3, 3, 0, 17], [-39, -12, 2, 2, 0, 30], [-67, -81.5, 18, 2.5, 0, 9.5], [-84.5, -66, 2, 8, 0, 9.5], [-84.5, -21, 2, 6, 0, 10.5],
  [-63, 7, 18, 2, 0, 7.5], [-67.5, -63, 3, 3, 2.5, 7], [-74, -48, 2.5, 2, 2.5, 7.5]].map(([x, z, w, d, base, h]) => ({ x, z, w, d, base, h }))

// Riding, swimming and everything with a view of its own are followed as usual.
export const stands = player => !(player.swim || player.bike || player.behind || player.front || player.ticket || player.activity || player.gallery || player.dj || player.photo || player.seat?.slot?.ride)

// Equal parts of a length that are not wider than `width`; a little more is not worth a part of its own.
export const parts = (length, width) => Math.max(1, Math.ceil(length / width - .12))
export function cellOf(v, from, length, width) {
  const n = parts(length, width), w = length / n, i = Math.min(n - 1, Math.max(0, Math.floor((v - from) / w)))
  return { i, mid: from + (i + .5) * w, half: w / 2 }
}

const corner = new Vector3(), side = new Vector3()
// Step back until the whole box is in the free part of the picture. Returns where the camera stands and looks.
export function fit(lens, box, yaw, slope, tall) {
  const [low, high] = free[tall ? 1 : 0], look = new Vector3(box.x, box.y + .6, box.z), eye = new Vector3()
  const sin = Math.sin(yaw), cos = Math.cos(yaw)
  for (let d = 6; d < 70; d += .5) {
    let wide = 0, bottom = 0, top = 0
    look.set(box.x, box.y + .6, box.z)
    for (let turn = 0; ; turn++) {
      eye.set(look.x + sin * Math.cos(slope) * d, look.y + Math.sin(slope) * d, look.z + cos * Math.cos(slope) * d)
      lens.position.copy(eye); lens.lookAt(look); lens.updateMatrixWorld()
      wide = 0; bottom = 9; top = -9
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const h of [0, box.h]) {
        corner.set(box.x + a * box.w, box.y + h, box.z + b * box.d).applyMatrix4(lens.matrixWorldInverse)
        // Too near: a corner lies beside or behind the lens.
        if (corner.z > -2) { wide = 9; continue }
        corner.applyMatrix4(lens.projectionMatrix)
        wide = Math.max(wide, Math.abs(corner.x)); bottom = Math.min(bottom, corner.y); top = Math.max(top, corner.y)
      }
      if (turn === 4 || wide === 9) break
      // Towards the middle of the free part, by moving the point that is looked at over the ground.
      const off = ((bottom + top) - (low + high)) / 2 * d * Math.tan(lens.fov * Math.PI / 360) / Math.sin(slope)
      look.x -= sin * off; look.z -= cos * off
    }
    if (wide < .96 && top - bottom < high - low) break
  }
  return { eye, look, yaw, slope }
}

export function createFixed() {
  const lens = new PerspectiveCamera(), head = new Vector3(), end = new Vector3(), made = new Map()
  const planes = [new Plane(new Vector3(-1, 0, 0), far), new Plane(new Vector3(0, 0, -1), far), new Plane(new Vector3(0, -1, 0), far), new Plane(new Vector3(1, 0, 0), far), new Plane(new Vector3(0, 0, 1), far)]
  let on = false, cell = null, shot = null, lost = 0, next = 0, place = null, shape = ''

  // Is somebody who stands there seen from that camera? In a room the walls that are taken away do not count.
  function sees(s, ground, x, y, z) {
    for (const h of [1.15, .55]) {
      head.set(x, y + h, z); end.copy(s.eye)
      if (!place) { if (aloft.obstruct(head, end, .1, true) === 1 && clearance(ground, head, end) === 1) return true; continue }
      side.subVectors(end, head)
      let t = 1
      if (side.x) t = Math.min(t, ((side.x > 0 ? place.X : -place.X) - x) / side.x)
      if (side.z) t = Math.min(t, (-90 + (side.z > 0 ? place.Z : -place.Z) - z) / side.z)
      if (t <= 0) return false
      // Nor does what hangs above them.
      t = Math.min(t, Math.max(.1, y + place.cut[0] - .1 - head.y) / side.y)
      end.copy(head).addScaledVector(side, t * .96)
      if (ground.obstruct(head, end, .04, true) === 1) return true
    }
    return false
  }
  // Every camera a place could have, the best first: as much as possible of the ground people walk on is seen,
  // and the direction is that of the places around it unless another one shows clearly more.
  function choose(c, ground, tall, all) {
    const stood = []
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const x = c.box.x + c.box.w * i * .42, z = c.box.z + c.box.d * j * .42
      if (ground.can(x, z, .2)) stood.push([x, c.level(x, z), z])
    }
    lens.fov = place ? lenses.room : lenses.town; lens.updateProjectionMatrix()
    const list = []
    ;(place ? roomSlopes : townSlopes)[tall ? 1 : 0].forEach((slope, k) => (place ? roomTurns : townTurns).forEach((yaw, i) => {
      if (!all && list[0]?.score > .86) return
      const s = fit(lens, c.box, yaw, slope, tall)
      s.score = (stood.length ? stood.filter(p => sees(s, ground, ...p)).length / stood.length : .5) - i * .035 - k * .09
      list.push(s); list.sort((a, b) => b.score - a.score)
    }))
    return list
  }
  function enter(ground, inside, at, level, tall) {
    const size = widths[!place ? 'town' : Math.max(place.X, place.Z) * 2 > 21 ? 'hall' : 'room'][tall ? 1 : 0]
    const a = place ? cellOf(at.x, -place.X, place.X * 2, size) : cellOf(at.x, -240, 480, size)
    const b = place ? cellOf(at.z, -90 - place.Z, place.Z * 2, size) : cellOf(at.z, -240, 480, size)
    const floor = place ? at.y : level(a.mid, b.mid, at.y), y = Math.abs(floor - at.y) < 1.6 ? floor : at.y
    const key = [a.i, b.i, Math.round(y / 1.2), !!at.under].join()
    cell = made.get(key)
    if (!cell) made.set(key, cell = { box: { x: a.mid, z: b.mid, w: a.half, d: b.half, y, h: place ? 2.2 : 1.7 }, level: (x, z) => place ? at.y : level(x, z, at.y), base: y })
    cell.list ??= choose(cell, ground, tall)
    shot = null
  }
  const within = at => cell && Math.abs(at.x - cell.box.x) < cell.box.w + over && Math.abs(at.z - cell.box.z) < cell.box.d + over && Math.abs(at.y - cell.base) < 1.9

  return {
    get on() { return on },
    get yaw() { return shot?.yaw ?? 0 },
    // How much further away the lens stands than the usual one: names and people are shown as if it were near.
    get away() { return on ? Math.max(0, shot.eye.distanceTo(shot.look) - 9) : 0 },
    leave() { on = false; cell = shot = null; lost = next = 0 },
    // at: the feet. level(x, z, y): the ground near that height. Returns false where no camera could see the
    // figure, such as on a stair between two walls: there the usual view goes on.
    frame(camera, { ground, inside, at, level, tall }, dt) {
      const b = inside && (ground.bounds ?? usual), now = (inside ? inside.plan?.i ?? inside.group?.uuid : 'town') + (tall ? ' tall ' : ' ') + camera.aspect.toFixed(2)
      if (now !== shape) {
        shape = now; made.clear(); this.leave()
        place = b ? { X: b.x, Z: b.z, cut: inside.stay ? tops.stay : tops.room } : null
        lens.aspect = camera.aspect
      }
      if (inside && (Math.abs(at.x) > b.x + .3 || Math.abs(at.z + 90) > b.z + .3)) { this.leave(); return false }
      if (!within(at)) { enter(ground, inside, at, level, tall); next = 0; lost = 1 }
      next -= dt
      if (next <= 0) {
        next = .12
        if (shot && sees(shot, ground, at.x, at.y, at.z)) lost = 0
        else if ((lost += .12) > .4) {
          // Only now are all the others worth the trouble.
          if (!cell.all) { cell.list = choose(cell, ground, tall, true); cell.all = true }
          shot = cell.list.find(s => s !== shot && sees(s, ground, at.x, at.y, at.z)) ?? null
          lost = 0; if (!shot) next = .4
        }
      }
      on = !!shot
      if (!on) return false
      const fov = place ? lenses.room : lenses.town
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
      camera.position.copy(shot.eye); camera.lookAt(shot.look); camera.updateMatrixWorld()
      return true
    },
    // What is cut away in a room, only while the picture itself is drawn: the near walls, and what lies far behind the others.
    cut(openRoom) {
      if (!on || !place) return null
      const s = Math.sign(Math.sin(shot.yaw)), c = Math.sign(Math.cos(shot.yaw)), behind = openRoom ? far : .5, deep = openRoom ? far : 3
      planes[0].constant = s > 0 ? place.X - .02 : place.X + behind
      planes[3].constant = s < 0 ? place.X - .02 : place.X + behind
      // z lies around -90.
      planes[1].constant = -90 + (c > 0 ? place.Z - .05 : place.Z + deep)
      planes[4].constant = 90 + (c < 0 ? place.Z - .05 : place.Z + deep)
      const [top, rise] = place.cut, a = Math.sin(shot.yaw), b = Math.cos(shot.yaw), n = planes[2].normal.set(-rise * a, -1, -rise * b), long = n.length()
      planes[2].constant = (cell.base + top + rise * (a * cell.box.x + b * cell.box.z)) / long; n.divideScalar(long)
      return planes
    },
  }
}
