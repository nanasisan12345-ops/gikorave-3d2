// The roof at the top of the bar's ladder: a bare maroon floor inside a low brick edge, as
// in the original. Edge, tank, hatch and box belong to the model of the front
// (tools/blender/shopfronts.py, "Brick box bar").
import { half, canvas, T, worldPlane } from './art.js'
import { deck, bar, tank, hatch, landing, box } from './bar-roof-plan.js'

export function barRoof(k, g, root, down) {
  const y = deck.level, w = deck.x1 - deck.x0, d = deck.z1 - deck.z0
  const map = canvas(512, 512, (c, s) => {
    c.fillStyle = '#6f3b3a'
    c.fillRect(0, 0, s, s)
    for (let i = 0; i < 900; i++) {
      c.fillStyle = ['#7b444250', '#61313148', '#84504a38'][i % 3]
      c.fillRect(i * 37.31 % s, i * i * .613 % s, 3 + i % 3, 2)
    }
    // Sheets of roofing, their seams and the darker rim along the wall.
    c.strokeStyle = '#532a2a'
    c.lineWidth = 3
    for (let i = 1; i < 4; i++) c.strokeRect(-5, i * s / 4, s + 10, .1)
    for (let j = 0; j < 4; j++) c.strokeRect(((j * 2 + 1) % 4 + .6) * s / 4.4, j * s / 4, .1, s / 4)
    c.lineWidth = 16
    c.strokeStyle = '#532a2a90'
    c.strokeRect(0, 0, s, s)
  })
  const floor = worldPlane(root, w, d, new T.MeshLambertMaterial({ map }), (deck.x0 + deck.x1) / 2, y, (deck.z0 + deck.z1) / 2)

  // The four walls of the house up to the brick edge. Nobody steps over it.
  const x0 = bar.x - 3.245, x1 = bar.x + 3.245, z0 = bar.z, z1 = bar.z + 6
  for (const [a, b, c, e] of [[x0, x1, z0, deck.z0], [x0, x1, deck.z1, z1], [x0, deck.x0, z0, z1], [deck.x1, x1, z0, z1]])
    g.block((a + b) / 2, (c + e) / 2, b - a, e - c, 4.7, 0)
  g.round(tank.x, tank.z, tank.r, 2, y)
  g.block(hatch.x, hatch.z, hatch.w, hatch.w, .3, y)
  g.block(box.x, box.z, box.w, box.d, box.h, y)
  // Appended to the seats of the town, so the numbers on the wire stay as they are.
  g.seat({ x: box.x, z: box.z, dir: 0, kind: '屋上の箱', height: box.h, forward: .72 })
  g.doors.push({ x: landing.x, z: landing.z, yaw: half, radius: .95, reach: 1, name: 'バーの屋上', label: 'はしごでバーへ降りる', use: down })
  return { floors: [floor] }
}
