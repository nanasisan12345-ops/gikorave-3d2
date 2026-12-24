// The shogi board of the shrine precinct as it stands in the town. Board, stands and
// the piece come from tools/blender/shogi.py; the writing is one drawn sheet.
import { T, Kit, flat, canvas } from './art.js'
import { Board, start, base, fromOf, toOf, dropOf, upOf } from './shogi.js'

// Far enough from the fence to walk round behind the stand of the first player.
export const site = { x: -50.15, z: -29.8 }
export const cw = .0835, cd = .0915, top = .531, shelf = .507
// Width, length and height of each kind, the king largest.
const sizes = [0, [.051, .064, .017], [.053, .069, .019], [.058, .069, .019], [.064, .073, .021], [.064, .073, .021], [.068, .077, .023], [.068, .077, .023], [.072, .081, .025]]
const pair = ['王将', '歩兵', '香車', '桂馬', '銀将', '金将', '角行', '飛車', '玉将', 'と金', '成香', '成桂', '成銀', '', '龍馬', '龍王']
const single = ['王', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '杏', '圭', '全', '', '馬', '龍']
const brush = '"HGP行書体","HGS行書体","Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif'
const most = 40
export const moveTime = .46

// Where a captured piece lies. Side 0 sits at +Z; both have the stand at their right hand.
// Rook and bishop first, two in a row, pawns along the front.
const slots = Object.fromEntries([7, 6, 5, 4, 3, 2, 1].map((kind, i) => [kind, [kind === 1 ? .578 : .51 + i % 2 * .135, .1 + (i >> 1) * .088]]))
const row = [0, 6, 5, 4, 3, 2, 1, 0]
export function handSpot(side, kind, narrow) {
  const [x, z] = narrow ? [-.327 + row[kind] * .109, .535] : slots[kind]
  return side ? [-x, -z] : [x, z]
}

function sheet() {
  return canvas(1280, 640, c => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const s = 160
    for (let i = 0; i < 16; i++) for (const one of [0, 1]) {
      const x = i % 8 * s + s / 2, y = ((i >> 3) + one * 2) * s + s / 2, red = i > 8
      if (i === 13) {
        // Soft shadow in the shape of a piece.
        const g = c.createRadialGradient(x, y, 0, x, y, s * .49)
        for (const [t, a] of [[0, .62], [.55, .5], [.8, .2], [1, 0]]) g.addColorStop(t, 'rgba(40,20,4,' + a + ')')
        c.fillStyle = g
        c.fillRect(x - s / 2, y - s / 2, s, s)
        continue
      }
      c.fillStyle = red ? '#b01218' : '#17110c'
      if (one) {
        c.font = '900 138px ' + brush
        c.fillText(single[i], x, y + 6, 146)
      } else {
        c.font = '900 84px ' + brush
        c.save()
        c.translate(x, y + 4)
        c.scale(1.12, .93)
        c.fillText(pair[i][0], 0, -38)
        c.fillText(pair[i][1], 0, 42)
        c.restore()
      }
    }
  })
}

export function shogiBoard(root, y, models) {
  const group = new T.Group(), wood = flat(0xffffff, { vertexColors: true, fog: false }), ink = flat(0xffffff, { map: sheet(), transparent: true, depthWrite: false, side: T.DoubleSide })
  group.position.set(site.x, y, site.z)
  root.add(group)
  const batch = (name, place) => {
    const g = new T.Group(), k = new Kit(g)
    k.unlit = wood
    if (models?.[name]) place(() => k.model(models[name]), k)
    k.finish()
    group.add(g)
    return g
  }
  batch('shrine-ban', draw => draw())
  const stands = batch('shrine-komadai', (draw, k) => { for (const s of [1, -1]) k.group(s * .578, 0, s * .232, 0, draw) })
  const trays = batch('shrine-tray', (draw, k) => { for (const s of [1, -1]) k.group(0, 0, s * .535, 0, draw) })
  trays.visible = false
  const pattern = batch('shrine-koma', draw => draw())
  group.remove(pattern)
  const shape = pattern.children[0]?.geometry ?? new T.BoxGeometry()
  const bodies = new T.InstancedMesh(shape, wood, most), place = new T.Matrix4(), turn = new T.Quaternion(), roll = new T.Quaternion(), spot = new T.Vector3(), scale = new T.Vector3(), corner = new T.Vector3()
  bodies.frustumCulled = false
  // Two squares for each piece: its shadow and its writing.
  const faces = new T.BufferGeometry(), pos = new Float32Array(most * 8 * 3), uv = new Float32Array(most * 8 * 2), index = []
  for (let i = 0; i < most * 2; i++) index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  faces.setAttribute('position', new T.BufferAttribute(pos, 3))
  faces.setAttribute('uv', new T.BufferAttribute(uv, 2))
  faces.setIndex(index)
  const writing = new T.Mesh(faces, ink)
  writing.frustumCulled = false
  writing.renderOrder = 1
  group.add(bodies, writing)

  let at = start, last = 0, before = null, clock = 1, narrow = false, one = false, held = null, dirty = true
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1)
  const cellAt = s => [(s % 9 - 4) * cw, top, (Math.floor(s / 9) - 4) * cd]
  function quad(n, glyph, points) {
    const u = glyph % 8 / 8, v = 1 - (Math.floor(glyph / 8) + 1) / 4
    for (let i = 0; i < 4; i++) {
      points[i].toArray(pos, (n * 4 + i) * 3)
      uv[(n * 4 + i) * 2] = u + (i === 1 || i === 2 ? .1245 : .0005)
      uv[(n * 4 + i) * 2 + 1] = v + (i > 1 ? .2495 : .0005)
    }
  }
  const four = [0, 1, 2, 3].map(() => new T.Vector3())
  function draw() {
    const b = new Board(at), list = []
    const piece = (p, side, x, y, z, turned = side, flip = 0, lift = 0) => list.push({ p, side, x, y, z, turned, flip, lift })
    const pile = (side, kind, i, n) => {
      const [x, z] = handSpot(side, kind, narrow), step = Math.min(kind === 1 && !narrow ? .013 : .0085, (kind === 1 && !narrow ? .13 : .034) / Math.max(1, n - 1)), s = side ? -1 : 1
      return [x + s * (i - (n - 1) / 2) * step, shelf + i * .0035, z]
    }
    const moving = before && clock < 1, to = moving ? toOf(last) : -1, drop = moving ? dropOf(last) : 0
    for (let s = 0; s < 81; s++) {
      const c = b.cells[s]
      if (!c) continue
      const p = Math.abs(c), side = c > 0 ? 0 : 1
      if (s !== to) {
        const up = held === s ? .035 : 0, [x, y, z] = cellAt(s)
        piece(p, side, x, y, z, side, 0, up)
        continue
      }
      const t = Math.min(1, clock / .62), w = t * t * (3 - 2 * t), a = drop ? pile(side, drop, 0, 1) : cellAt(fromOf(last)), e = cellAt(s)
      const flip = upOf(last) ? w : 0
      piece(upOf(last) && w < .5 ? p - 8 : p, side, a[0] + (e[0] - a[0]) * w, a[1] + (e[1] - a[1]) * w, a[2] + (e[2] - a[2]) * w, side, flip, .075 * Math.sin(Math.PI * w))
    }
    const taken = moving ? before.cells[to] : 0
    for (const side of [0, 1]) for (let kind = 1; kind < 8; kind++) {
      const n = b.hands[side][kind]
      for (let i = 0; i < n; i++) {
        const end = pile(side, kind, i, n)
        if (taken && i === n - 1 && base(Math.abs(taken)) === kind && (taken > 0 ? 1 : 0) === side) {
          const t = Math.max(0, Math.min(1, (clock - .34) / .66)), w = t * t * (3 - 2 * t), a = cellAt(to)
          piece(w < .5 ? Math.abs(taken) : kind, side, a[0] + (end[0] - a[0]) * w, a[1] + (end[1] - a[1]) * w, a[2] + (end[2] - a[2]) * w, w < .5 ? 1 - side : side, 0, .09 * Math.sin(Math.PI * w))
        } else piece(kind, side, ...end, side, 0, held === 81 + kind && i === n - 1 && side === (b.turn > 0 ? 0 : 1) ? .035 : 0)
      }
    }
    bodies.count = Math.min(most, list.length)
    pos.fill(0)
    for (const [i, o] of list.slice(0, most).entries()) {
      const [w, l, h] = sizes[base(o.p)]
      turn.setFromAxisAngle(Y, o.turned ? Math.PI : 0).multiply(roll.setFromAxisAngle(Z, o.flip * Math.PI * 2))
      spot.set(o.x, o.y + o.lift + (o.flip ? h * .5 * Math.sin(o.flip * Math.PI) : 0), o.z)
      place.compose(spot, turn, scale.set(w, h, l))
      bodies.setMatrixAt(i, place)
      // Shadow on the board, wider and lower while the piece is in the air.
      const g = .5 + o.lift * 1.6
      for (const [j, [u, v]] of [[-1, 1], [1, 1], [1, -1], [-1, -1]].entries()) four[j].set(o.x + u * w * (g + .1) + .004 + o.lift * .3, o.y + .0012, o.z + v * l * (g + .06) + .003)
      quad(i, 13, four)
      // The writing lies on the sloping face.
      const near = .40, far = -.36, half = .43
      for (const [j, [u, v]] of [[-half, near], [half, near], [half * .93, far], [-half * .93, far]].entries()) four[j].copy(corner.set(u, 1.03 - .42 * (.5 - v), v).applyMatrix4(place))
      quad(most + i, (o.p === 8 && o.side ? 0 : o.p) + (one ? 16 : 0), four)
    }
    bodies.instanceMatrix.needsUpdate = true
    faces.attributes.position.needsUpdate = true
    faces.attributes.uv.needsUpdate = true
    dirty = false
  }
  draw()
  return {
    group, bodies, writing,
    // The position now, and how it came about when the move should be seen.
    show(sfen, previous, m) {
      if (at === sfen && !previous) return
      at = sfen
      before = previous ? new Board(previous) : null
      last = m
      clock = previous ? 0 : 1
      held = null
      dirty = true
    },
    hold(s) { held = s; dirty = true },
    pose(thin, large) {
      narrow = thin
      one = large
      stands.visible = !thin
      trays.visible = thin
      dirty = true
    },
    moving: () => clock < 1,
    // Paper lamps light the board after dark; a game in progress is always readable.
    tick(dt, night, playing) {
      const light = playing ? 1 - .06 * night : 1 - .42 * night
      wood.color.setRGB(light, light * (1 - .03 * night), light * (1 - .1 * night))
      ink.color.copy(wood.color)
      if (clock < 1) { clock = Math.min(1, clock + dt / moveTime); dirty = true }
      if (dirty) draw()
    },
  }
}
