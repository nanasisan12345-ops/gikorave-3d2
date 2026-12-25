// The darts corner of Bar 774: board, cabinet, lamp and mat (tools/blender/darts.py), the
// darts in flight, the lit beds and the two slates that are written on during a game.
import { T, canvas } from './art.js'
import { rich } from './rich.js'
import { hand, order, rings } from './darts.js'

// Metres of the town for a millimetre of the real board, and where its face stands.
export const scale = .00125, centre = 1.73, face = .0775, line = 2.4475
const { sin, cos, PI } = Math, tau = PI * 2, flight = .34

const bedShape = (r0, r1, i) => {
  const at = [], index = [], n = 8, a0 = i < 0 ? 0 : (i - .5) * tau / 20, a1 = i < 0 ? tau : (i + .5) * tau / 20, m = i < 0 ? 40 : n
  for (let j = 0; j <= m; j++) {
    const a = a0 + (a1 - a0) * j / m
    for (const r of [r0, r1]) at.push(r * scale * sin(a), r * scale * cos(a), 0)
    if (j < m) index.push(2 * j, 2 * j + 2, 2 * j + 1, 2 * j + 1, 2 * j + 2, 2 * j + 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setIndex(index)
  return g
}
const { bull, outer, treble, double } = rings
const areas = ({ n, times }) => n === 25 ? [[0, outer, -1]] : n ? (i => times === 3 ? [[...treble, i]] : times === 2 ? [[...double, i]] : [[outer, treble[0], i], [treble[1], double[0], i]])(order.indexOf(n)) : []

export function dartsCorner(parent, x, z, yaw) {
  const group = new T.Group()
  group.position.set(x, 0, z)
  group.rotation.y = yaw
  parent.add(group)
  const put = (name, y, d) => { const m = rich(name); m.position.set(0, y, d); group.add(m); return m }
  put('darts-cabinet', centre, 0)
  put('darts-board', centre, .03)
  put('darts-lamp', centre + .40, 0)
  put('darts-mat', 0, 0)
  // Light of the lamp on the board, laid over it so that the beds stay true in colour.
  const beam = canvas(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * .3, 4, w / 2, h * .42, w * .42)
    g.addColorStop(0, 'rgba(255,232,186,.34)')
    g.addColorStop(1, 'rgba(255,214,150,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  const own = [], keep = m => (own.push(m), m)
  const shine = new T.Mesh(new T.PlaneGeometry(1.9, 1.5), keep(new T.MeshBasicMaterial({ map: beam, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })))
  shine.position.set(0, centre + .04, face + .006)
  group.add(shine)

  /* ------- slates */
  const slates = [-1, 1].map(s => {
    const map = canvas(256, 640, () => {}), m = new T.Mesh(new T.PlaneGeometry(.262, .655), keep(new T.MeshBasicMaterial({ map, fog: false })))
    m.position.set(s * .501, centre + .008, .0315)
    group.add(m)
    return map
  })
  // rows: [text, size, colour, y from 0 to 1]
  function write(side, rows) {
    const map = slates[side], c = map.image.getContext('2d'), w = 256, h = 640
    c.fillStyle = '#1f2825'
    c.fillRect(0, 0, w, h)
    // What the duster has left.
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#ffffff08' : '#ffffff05'; c.fillRect(0, i * 73 + 9, w, 34) }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const [text, size, color, y] of rows) {
      c.font = 'bold ' + size + 'px sans-serif'
      c.fillStyle = color
      c.fillText(text, w / 2, h * y, w - 22)
    }
    map.needsUpdate = true
  }

  /* ------- darts */
  const pools = ['darts-orange', 'darts-blue'].map(name => Array.from({ length: 3 }, () => {
    const holder = new T.Group(), model = rich(name)
    holder.add(model)
    holder.visible = false
    group.add(holder)
    const shade = new T.Mesh(shadeShape, keep(new T.MeshBasicMaterial({ color: '#140d08', transparent: true, opacity: 0, depthWrite: false })))
    group.add(shade)
    return { holder, model, shade, at: null }
  }))
  const all = pools.flat(), from = new T.Vector3(), to = new T.Vector3(), spot = new T.Vector3(), ahead = new T.Vector3()
  // Resting darts: three of each colour stand in the shelf under the board.
  const rest = []
  pools.forEach((p, side) => p.forEach((d, i) => {
    const m = rich(['darts-orange', 'darts-blue'][side])
    m.position.set((side ? 1 : -1) * (.045 + i * .042), centre - .475, .055)
    m.rotation.x = -PI / 2
    group.add(m)
    rest.push(m)
  }))
  function toss(side, i, x, y, time, start) {
    const d = pools[side][i], r = Math.random
    Object.assign(d, { time, x, y, start: { ...start }, up: .10 + r() * .14, turn: (r() - .5) * .22, at: 'fly', stuck: false })
    d.model.rotation.z = r() * tau
    d.holder.visible = true
    d.shade.material.opacity = 0
    rest[side * 3 + i].visible = false
  }
  function pull() {
    for (const d of all) { d.at = null; d.holder.visible = false; d.shade.material.opacity = 0 }
    for (const m of rest) m.visible = true
  }
  function move(d, time) {
    const t = Math.min(1, (time - d.time) / flight), sx = d.x * scale, sy = centre + d.y * scale
    from.copy(d.start)
    to.set(sx, sy, face - .008)
    const path = (s, out) => { out.lerpVectors(from, to, s); out.y += .30 * s * (1 - s); return out }
    if (t < 1) {
      path(t, spot)
      path(t + .02, ahead)
      d.holder.position.copy(spot)
      // The model points to -z.
      ahead.sub(spot).normalize()
      d.holder.quaternion.setFromUnitVectors(forward, ahead)
      return
    }
    d.stuck = true
    const s = time - d.time - flight, shake = .11 * Math.exp(-s * 11) * sin(s * 74)
    d.holder.position.copy(to)
    d.holder.rotation.set(-d.up + shake, d.turn, 0)
    d.shade.material.opacity = .24
    d.shade.position.set(sx, sy, face + .0035)
    d.shade.rotation.z = -.5 + d.turn
    if (s > .6) d.at = 'in'
  }

  /* ------- lit beds: `hints` breathe, `flash` fades */
  const lit = new T.Group()
  lit.position.set(0, centre, face + .0032)
  group.add(lit)
  const light = color => keep(new T.MeshBasicMaterial({ color, transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }))
  const hintLight = light('#ffd25a'), flashLight = light('#fff2c0')
  let hints = [], flash = [], flashed = -9
  const drop = list => list.forEach(m => { lit.remove(m); m.geometry.dispose() })
  const add = (beds, material) => beds.flatMap(areas).map(a => { const m = new T.Mesh(bedShape(...a), material); lit.add(m); return m })

  /* ------- the circle of the aim, always the same width on the screen */
  const n = 72, ringGeo = new T.BufferGeometry(), places = new Float32Array((n + 1) * 6), index = []
  for (let i = 0; i < n; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
  ringGeo.setAttribute('position', new T.BufferAttribute(places, 3))
  ringGeo.setIndex(index)
  const paint = (color, opacity) => keep(new T.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: false }))
  const edgeGeo = ringGeo.clone(), aim = new T.Group(), ink = paint('#fff', .96)
  const edge = new T.Mesh(edgeGeo, paint('#1b0d14', .72)), ring = new T.Mesh(ringGeo, ink), dot = new T.Mesh(new T.CircleGeometry(1, 20), ink), dotEdge = new T.Mesh(new T.CircleGeometry(1, 20), edge.material)
  ;[edge, dotEdge, ring, dot].forEach((m, i) => { m.renderOrder = 20 + i; m.frustumCulled = false; aim.add(m) })
  aim.visible = false
  group.add(aim)
  const draw = (geo, r, w) => {
    const p = geo.attributes.position
    for (let i = 0; i <= n; i++) {
      const a = i / n * tau, x = sin(a), y = cos(a)
      p.setXYZ(2 * i, x * (r - w), y * (r - w), 0)
      p.setXYZ(2 * i + 1, x * (r + w), y * (r + w), 0)
    }
    p.needsUpdate = true
  }

  const unit = {
    group, write, toss, pull,
    flying: time => all.some(d => d.at === 'fly' && time - d.time < flight),
    // null hides it. x, y, r in millimetres; `unitWide` is one pixel in metres.
    aim(at, r = 0, pixel = .001, held = false) {
      aim.visible = !!at
      if (!at) return
      aim.position.set(at.x * scale, centre + at.y * scale, face + .004)
      const small = held && r < hand.small + 8
      ink.color.set(small ? '#ffe04a' : '#ffffff')
      draw(ringGeo, r * scale, pixel * (small ? 1.7 : 1.15))
      draw(edgeGeo, r * scale, pixel * 2.7)
      ring.visible = edge.visible = held
      dot.scale.setScalar(pixel * 2.6)
      dotEdge.scale.setScalar(pixel * 4.3)
    },
    hint(beds) { drop(hints); hints = add(beds, hintLight) },
    flash(bed, time) { drop(flash); flash = add([bed], flashLight); flashed = time },
    idle(best) {
      write(0, [['DARTS', 62, '#f6e7bd', .16], ['投げて', 58, '#f3efe2', .40], ['みませんか', 44, '#f3efe2', .52], ['左の3本を', 34, '#ffb27a', .80], ['どうぞ', 34, '#ffb27a', .87]])
      write(1, best ? [['最高記録', 44, '#9fd8ff', .16], ['カウントアップ', 32, '#d9e6dc', .27], [String(best), 104, '#ffe08a', .50], ['点', 40, '#ffe08a', .64], ['あなた', 34, '#d9e6dc', .84]]
        : [['本日の相手', 42, '#9fd8ff', .16], ['ジン', 86, '#f3efe2', .36], ['301', 92, '#ffe08a', .62], ['受けて立ちます', 32, '#d9e6dc', .84]])
    },
    clear() { pull(); unit.hint([]); drop(flash); flash = []; unit.aim(null) },
    tick(time) {
      for (const d of all) if (d.at === 'fly') move(d, time)
      hintLight.opacity = .62 + .32 * sin(time * 4.2)
      flashLight.opacity = Math.max(0, .75 - (time - flashed) * .9)
    },
    dispose() {
      unit.clear()
      for (const m of own) { m.map?.dispose(); m.dispose() }
      for (const g of [ringGeo, edgeGeo, dot.geometry, dotEdge.geometry, shine.geometry]) g.dispose()
    },
  }
  unit.idle(0)
  return unit
}
const forward = new T.Vector3(0, 0, -1)
// A dart lit from above throws a thin shadow downwards.
const shadeShape = new T.PlaneGeometry(.010, .115).translate(0, -.0575, 0)
export const release = flight
