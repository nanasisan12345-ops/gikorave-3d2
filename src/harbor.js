import { T, Kit, half, TAU, canvas, flat, label, worldPlane } from './art.js'
import { brass, cream, iron, wood, bench, lantern, lamp } from './props.js'
import { wharf } from './town.js'

const white = '#fff3d9', hullBlue = '#164564', rope = '#d4ae7c', red = '#e3472d'
const water = -0.56
const lampGlass = '!#ffe6a6'

// Cross sections from the transom to the bow, in metres above the waterline.
// The chine is narrower than the gunwale and the foredeck rises at the tip.
const sections = [[-3.47, .89, 0], [-2.64, 1.15, 0], [-1.34, 1.26, 0],
  [.88, 1.25, .03], [2.1, 1.06, .1], [3.04, .63, .23], [3.81, .035, .42]]
function hull(k, trim) {
  const bands = [[-.38, .66, red], [.1, .86, hullBlue], [.27, .93, trim],
    [.39, .96, white], [.76, 1, hullBlue], [.86, 1, '#b68354']]
  function panel(points, paint) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0], 2))
    geometry.setIndex([0, 1, 2, 0, 2, 3])
    geometry.computeVertexNormals()
    k.add(geometry, paint, 0, 0, 0, 1, 1, 1)
    geometry.dispose()
  }
  const point = ([z, width, lift], [y, flare], s) =>
    [width * flare * s, y + lift * Math.max(0, y / .86), z]
  for (let i = 1; i < bands.length; i++) {
    const lo = bands[i - 1], hi = bands[i], stern = sections[0]
    panel([point(stern, lo, -1), point(stern, hi, -1), point(stern, hi, 1), point(stern, lo, 1)], lo[2])
    for (let j = 1; j < sections.length; j++) {
      const a = sections[j - 1], b = sections[j]
      for (const side of [-1, 1]) {
        const corners = [point(a, lo, side), point(a, hi, side), point(b, hi, side), point(b, lo, side)]
        panel(side > 0 ? corners : corners.reverse(), lo[2])
      }
      if (i === bands.length - 1) {
        panel([point(a, hi, -1), point(b, hi, -1), point(b, hi, 1), point(a, hi, 1)], hi[2])
        for (const side of [-1, 1]) k.beam(point(a, hi, side), point(b, hi, side), .075, white)
      }
    }
  }
}

function ring(k, x, y, z, radius, yaw, paint) {
  const torus = new T.TorusGeometry(radius, radius * .28, 6, 16)
  k.add(torus, paint, x, y, z, 1, 1, 1, 0, yaw)
  torus.dispose()
}

function lifebuoy(k, x, y, z, yaw) {
  k.group(x, y, z, yaw, () => {
    ring(k, 0, 0, 0, .31, 0, red)
    for (const s of [-1, 1]) {
      k.box(.31 * s, 0, 0, .18, .148, .17, white)
      k.box(0, .31 * s, 0, .148, .18, .17, white)
    }
  })
}

function fishingBoat(scene, glass, name, trim, x, z, yaw, scale) {
  const group = new T.Group(), k = new Kit(group)
  group.name = name
  group.position.set(x, water, z)
  group.scale.setScalar(scale)
  group.rotation.order = 'YXZ'
  group.rotation.y = yaw
  scene.add(group)
  hull(k, trim)
  // Cabin, wraparound windows, whistle, mast and navigation lights.
  k.box(0, 1.27, -.41, 1.74, .84, 1.94, white)
  k.box(0, 1.48, -.41, 1.8, .124, 2, trim)
  k.box(0, 1.99, -.41, 1.66, .72, 1.89, glass)
  k.box(0, 2.38, -.41, 1.92, .12, 2.12, white)
  k.box(0, 2.49, -.41, 2.1, .118, 2.23, trim)
  for (const s of [-1, 1]) {
    for (const i of [-1, 0, 1]) {
      k.box(s * .843, 2, -.41 + .92 * i, .083, .74, .077, white)
      k.box(i * .55, 1.99, -.41 + s * .955, .049, .73, .046, cream)
    }
    for (const j of [-1, 1]) k.box(s * .834, 2.22, -.41 + j * .47, .02, .095, .74, '#7bc6d2')
    k.cyl(s * .83, 2.62, -.1, .08, .19, s < 0 ? '!#ff452f' : '!#20ed9e', 8)
    for (const [a, b] of [[.92, 1.28], [1.92, 1.36], [2.96, 1.46], [3.66, 1.68]]) {
      const w = a < 1 ? 1.19 : a < 2 ? 1.04 : a < 3 ? .63 : .13
      k.cyl(w * s, b - .206, a, .024, .44, white, 6)
    }
    k.beam([1.19 * s, 1.28, .92], [1.04 * s, 1.36, 1.92], .049, white)
    k.beam([1.04 * s, 1.36, 1.92], [.63 * s, 1.46, 2.96], .049, white)
    k.beam([.63 * s, 1.46, 2.96], [.13 * s, 1.68, 3.66], .049, white)
    k.plane(s * 1.27, .591, .04, 1.19, .324, label(name, hullBlue, white), s * half)
    for (const at of [-2.52, -1.48, 1.53]) {
      const width = at < -2 ? 1.2 : at < 0 ? 1.29 : 1.21
      k.beam([s * width, .91, at], [s * width, .6, at], .038, rope)
      ring(k, s * width, .443, at, .206, half, '#202639')
    }
    k.beam([s * .93, .91, -3.15], [s * 1.24, 2.89, -3], .066, iron)
    k.beam([0, 4, -.64], [s * 1.24, 2.89, -3], .028, rope)
    k.cyl(s * .89, 2.75, -3, .106, .21, lampGlass, 8)
    for (let j = 0; j < 4; j++) k.ball(s * .96, 1.04, -2.93 + .34 * j, .172, .2, .172, j % 2 ? cream : red)
  }
  k.beam([-1.32, 2.89, -3], [1.32, 2.89, -3], .074, iron)
  k.box(0, 1.14, -2.39, 1.33, .54, 1.06, '#22828a')
  k.box(0, 1.44, -2.39, 1.42, .1, 1.12, white)
  k.box(0, 1.061, 1.41, 1.2, .28, 1.01, trim)
  k.cyl(0, 3.62, -.64, .044, 2.21, iron, 8)
  k.box(0, 3.77, -.64, 1.68, .06, .06, iron)
  k.cyl(0, 4.73, -.64, .102, .18, lampGlass, 8)
  k.cyl(0, 2.83, .18, .082, .61, iron, 8)
  k.box(0, 3.16, .18, .86, .16, .21, white)
  k.box(0, 4.36, -1.07, .032, .406, .86, red)
  k.box(0, 4.36, -1.09, .035, .406, .133, white)
  k.finish()
  // The boats heave and roll around their own waterline. They never move the
  // walkable dock or require a shadow-map update every frame.
  for (const mesh of group.children) mesh.castShadow = false
  return group
}

// Rail along an edge, with a lower rope by each berth so the boats stay visible.
function ropeRail(k, x, z, u, v, count, low = false) {
  const top = low ? .425 : .91
  const point = (t, h) => [x + (u - x) * t, wharf.level + h, z + (v - z) * t]
  for (let i = 0; i <= count; i++) {
    const [px, , pz] = point(i / count, 0)
    k.cyl(px, wharf.level + top / 2 - .18, pz, .088, top + .55, wood, 8)
    k.cyl(px, wharf.level + top + .09, pz, .101, .084, brass, 8)
    if (!i) continue
    for (let j = 0; j < 4; j++) {
      const at = t => point((i - 1 + t) / count, top - .56 * t * (1 - t))
      k.beam(at(j / 4), at((j + 1) / 4), .046, rope)
    }
  }
}

function landing(k, g) {
  const y = wharf.level
  const x = 26.68
  for (const s of [-1, 1]) {
    const z = wharf.z + s * 2.05
    k.cyl(x, y + 1.99, z, .12, 3.98, hullBlue, 8)
    for (const h of [.14, 3.28, 3.85]) k.cyl(x, y + h, z, .145, .15, brass, 8)
    g.round(x, z, .14, 4, y)
    lantern(k, x, y + 2.84, wharf.z + s * 1.58, .98, s > 0)
  }
  k.group(x, y, wharf.z, -half, () => {
    k.box(0, 3.58, 0, 4.56, .18, .18, hullBlue)
    k.box(0, 3.81, 0, 2.98, 1, .21, brass)
    for (const s of [-1, 1]) {
      k.plane(0, 3.81, s * .113, 2.86, .89, label('潮見漁港', white, hullBlue, 108), s > 0 ? 0 : Math.PI)
    }
    k.box(0, 4.34, 0, 3.23, .112, .49, hullBlue)
  })
  g.overhead(x, wharf.z, .49, 4.58, 1.16, y + 3.28)
}

function fishCrates(k, g, x, z) {
  g.block(x, z, 2.1, 1.13, .82, wharf.level)
  k.group(x, wharf.level, z, 0, () => {
    k.shade(0, 0, 0, 3.35, 1.88)
    for (const [cx, y, paint] of [[-.55, 0, '#246c8b'], [-.55, .4, '#df9f40'], [.55, 0, '#349c9d']]) {
      k.box(cx, y + .18, 0, .97, .36, 1.04, paint)
      k.box(cx, y + .37, 0, 1, .074, 1.1, paint)
      k.box(cx, y + .41, 0, .89, .04, .97, '#bdd5dc')
      for (const side of [-1, 1]) k.box(cx, y + .29, side * .53, .35, .093, .032, iron)
      for (let i = -1; i <= 1; i++) {
        const at = i * .3
        k.ball(cx - .04, y + .46, at, .32, .094, .118, '#709fbe')
        k.ball(cx - .04, y + .45, at - .034, .313, .079, .103, white)
        k.cyl(cx + .28, y + .46, at, .12, .183, '#3e6377', 3, .026, 0, half)
        k.ball(cx - .24, y + .51, at - .061, .026, .026, .026, iron)
      }
    }
  })
}

// A painted anchor on the planks, with clear wood between the strokes.
function dockMark(k, x, y, z) {
  const map = canvas(384, 384, c => {
    c.translate(192, 192)
    c.strokeStyle = c.fillStyle = '#ffecbf'
    c.lineCap = 'round'
    for (const [radius, center, width] of [[176, 0, 6], [159, 0, 3], [23, -97, 14]]) {
      c.lineWidth = width
      c.beginPath()
      c.arc(0, center, radius, 0, TAU)
      c.stroke()
    }
    c.lineWidth = 16
    c.beginPath()
    c.moveTo(0, -74)
    c.lineTo(0, 116)
    c.moveTo(-62, -40)
    c.lineTo(62, -40)
    for (const s of [-1, 1]) {
      c.moveTo(0, 115)
      c.quadraticCurveTo(s * 86, 82, s * 98, 27)
    }
    c.stroke()
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(s * 104, -6)
      c.lineTo(s * 119, 46)
      c.lineTo(s * 67, 28)
      c.fill()
    }
  })
  k.plane(x, y + .008, z, 2.64, 2.64, flat(white, { map, transparent: true, opacity: .72, depthWrite: false }), -half, -half)
}

export function fishingPort(k, g, scene) {
  const { start, joint, end, z, throat, span, level, turn, tip } = wharf
  const north = z - span, south = z + span
  const boards = ['#b97e55', '#c28b60', '#bc845f', '#cd976a']
  const floors = [[start, joint, throat], [joint, end, span]].map(([a, b, radius]) => {
    const count = (b - a) * 3
    for (let i = 0; i < count; i++) {
      k.box(a + (i + .5) / 3, level - .092, z, .324, .184, radius * 2,
        boards[i % 4])
    }
    for (const s of [-1, 1]) {
      const to = s > 0 && b === end ? turn : b
      k.box((a + to) / 2, level - .07, z + s * radius, to - a, .22, .13, wood)
    }
    return worldPlane(scene, b - a, radius * 2, flat(wood), (a + b) / 2, level - .01, z)
  })
  landing(k, g)
  for (const s of [-1, 1]) {
    const edge = z + s * span
    const lane = z + s * throat
    ropeRail(k, 25, lane, joint, lane, 3)
    // On the sand the terrain alone cannot stop a walker crossing the rail.
    g.block(25.5, lane, 1.1, .13, 1.12, level)
    ropeRail(k, joint, lane, joint, edge, 2)
    ropeRail(k, joint, edge, s < 0 ? end : turn, edge, s < 0 ? 7 : 4, s < 0)
    lamp(k, g, 30.46, level, z + s * 2.74, .42)
    lamp(k, g, 41.55, level, s < 0 ? 6.43 : 17.35, .49)
    lifebuoy(k, 30.6, level + 1.21, z + s * 2.74, half)
  }
  const mid = (turn + end) / 2, length = tip - south
  floors.push(worldPlane(scene, end - turn, length, flat(wood), mid, level - .01, south + length / 2))
  for (let i = 0; i < length * 3; i++)
    k.box(mid, level - .092, south + (i + .5) / 3, end - turn, .184, .324, boards[i % 4])
  for (const x of [turn, end]) {
    k.box(x, level - .07, south + length / 2, .13, .22, length, wood)
    ropeRail(k, x, south, x, tip, 7)
  }
  ropeRail(k, end, north, end, south, 5, true)
  ropeRail(k, turn, tip, end, tip, 4)
  for (const x of [turn + .4, end - .4]) lamp(k, g, x, level, tip - .4, .42)
  // Preserve seat indices for online players.
  for (const at of [20, 25]) bench(k, g, turn + .7, level, at, half)
  dockMark(k, 36.46, level, z)
  for (let i = -5; i <= 5; i++) {
    k.box(end - .49, level + .004, z + i * .82, .092, .008, .54, cream)
    k.box(36 + i * .82, level + .004, north + .49, .54, .008, .092, cream)
  }
  bench(k, g, 31.28, level, 7.78, half)
  bench(k, g, 34.52, level, 15.15, Math.PI)
  fishCrates(k, g, 32.31, 15.08)
  for (const [x, at] of [[41.8, 7.78], [41.8, 14.22], [33.25, 6.21], [38.75, 6.21]]) {
    k.cyl(x, level + .16, at, .149, .32, iron, 8)
    k.cyl(x, level + .36, at, .211, .092, brass, 8)
    g.round(x, at, .16, .42, level)
  }
  const dayGlass = new T.Color('#1e4359'), litGlass = new T.Color('#ffc26a')
  const glass = flat(dayGlass)
  const boats = [
    fishingBoat(scene, glass, '汐風丸', '#188b97', 44.54, z, 0, 1),
    fishingBoat(scene, glass, '朝凪丸', '#cb492c', 36, 4.36, -half, .86),
  ]
  // Keep the camera on the quay side of the hull and wheelhouse.
  for (const [i, boat] of boats.entries()) {
    const { x, z } = boat.position
    const size = boat.scale.x
    g.overhead(x, z, (i ? 7.3 : 2.6) * size, (i ? 2.6 : 7.3) * size, 1.36, water)
    g.overhead(x + (i ? .36 : 0), z - (i ? 0 : .41), 2.1 * size, 2.22 * size, 3.58 * size, water)
  }
  // Each line is fixed to the quay at one end. The other follows the hull.
  const ends = new Float32Array(4 * 6)
  const lines = new T.BufferGeometry()
  const vertices = new T.BufferAttribute(ends, 3).setUsage(T.DynamicDrawUsage)
  lines.setAttribute('position', vertices)
  const ropes = new T.LineSegments(lines, new T.LineBasicMaterial({ color: rope }))
  ropes.frustumCulled = false
  scene.add(ropes)
  const cleat = new T.Vector3()
  function tick(t, camera, night) {
    glass.color.lerpColors(dayGlass, litGlass, T.MathUtils.smoothstep(night, .42, .86))
    const near = Math.hypot(camera.x - 39, camera.z - 10) < 55
    ropes.visible = near
    if (!near) return
    for (const [i, boat] of boats.entries()) {
      const phase = 1.46 * t + 2.7 * i
      boat.position.y = water + .048 * Math.sin(phase)
      boat.rotation.z = .027 * Math.sin(phase + .6)
      boat.rotation.x = .012 * Math.cos(phase * .74)
      boat.updateMatrix()
      for (const s of [-1, 1]) {
        const first = i * 4 + s + 1
        const anchor = i ? [36 - 2.75 * s, 6.21] : [41.8, z + 3.22 * s]
        vertices.setXYZ(first, anchor[0], level + .26, anchor[1])
        cleat.set((i ? 1 : -1) * 1.12, .89, 2.04 * s).applyMatrix4(boat.matrix)
        vertices.setXYZ(first + 1, cleat.x, cleat.y, cleat.z)
      }
    }
    vertices.needsUpdate = true
  }
  return { floors, tick }
}
