// The medal pusher: rules and motion only. Medals lie flat in layers; they are carried by
// what they lie on, push their neighbours aside and drop where their middle finds no hold.
// z grows from the wall towards the player. The heights are those of tools/blender/corner.py.
export const field = { half: .56, back: .62, front: 1.42, open: 1.31, bed: .951, slide: 1.030, chute: .872 }
export const medal = { r: .036, t: .0095 }
export const giant = { r: .074, t: .015, worth: 30 }
export const stroke = { mid: 1.0, reach: .095, time: 3.1 }
export const gate = { y: 1.16, z: .745, reach: .40, half: .07, wide: .14, time: 4.3 }
export const nozzle = { y: 1.285, z: .745, reach: .50 }
export const most = 330
// After this long the table and the ring are both where they started.
const cycle = 133.3
// What the lottery gives when a medal passes the paw. Chances for one draw.
export const prizes = [
  { id: 'seven', name: '777', chance: .006, medals: 100 }, { id: 'giant', name: '大メダル', chance: .02, giant: 1 }, { id: 'crown', name: '王冠', chance: .035, medals: 20 },
  { id: 'fish', name: '魚', chance: .10, medals: 8 }, { id: 'paw', name: '肉球', chance: .21, medals: 3 }, { id: 'bell', name: '鈴', chance: .10, bell: 1 },
]
export function draw(random = Math.random) {
  let r = random()
  for (const p of prizes) if ((r -= p.chance) < 0) return p
  return null
}

const cell = .15, wide = 10
const key = (x, z) => Math.floor((x + .75) / cell) + wide * Math.floor((z - .4) / cell)

export class Pusher {
  time = 0
  items = []
  // The large ring of the bonus (pusher-bonus.js).
  wide = false
  constructor(random = Math.random, saved) {
    this.random = random
    this.face = stroke.mid
    if (!this.restore(saved)) this.fill()
  }
  get gateX() { return gate.reach * Math.sin(this.time / gate.time * Math.PI * 2) }
  get gateHalf() { return this.wide ? gate.wide : gate.half }
  faceAt(t) { return stroke.mid + stroke.reach * Math.sin(t / stroke.time * Math.PI * 2) }
  add(x, y, z, big = false) {
    const m = { x, y, z, r: big ? giant.r : medal.r, t: big ? giant.t : medal.t, big, v: 0, dx: 0, dz: 0, turn: this.random() * 6.28, tx: 0, tz: 0, on: 0, sx: 0, sz: 0 }
    this.items.push(m)
    return m
  }
  drop(x) { return Object.assign(this.add(Math.max(-nozzle.reach, Math.min(nozzle.reach, x)), nozzle.y, nozzle.z + (this.random() - .5) * .02), { own: true }) }
  // From under the canopy, in front of the ring.
  rain() { return this.add((this.random() - .5) * .96, 1.92 + this.random() * .08, .85 + this.random() * .07) }
  pour(big) { return this.add((this.random() - .5) * .8, 1.30 + this.random() * .05, field.back + (big ? .10 : .06) + this.random() * .06, big) }
  // The cabinet is shoved to one side. Only small medals at the very edge come loose, and at
  // both ends some of them go down the gap. The rest is left as it lies: rows that settle anew
  // grow longer and would press a great medal over the edge.
  shove(dir) {
    // A great medal holds down whatever lies around it, or it would come down with them.
    const great = this.items.filter(m => m.big)
    for (const m of this.items) {
      if (!m.on || m.big || great.some(g => Math.hypot(g.x - m.x, g.z - m.z) < g.r + m.r * 2)) continue
      const rim = field.front - m.z
      if (rim < m.r * 1.1 && this.random() < .5) { m.sz = .03 + this.random() * .11; m.sx = dir * (.03 + this.random() * .09) }
    }
  }
  // A field as it looks after a day of play: tight on the bed, a few on top.
  fill() {
    const { random } = this, r = medal.r * 1.01, lay = (y, z0, z1, keep) => {
      for (let j = 0, z = z0; z < z1; j++, z += r * 1.74) for (let x = -field.half + r + (j % 2 ? r : 0); x < field.half - r * .9; x += r * 2)
        if (random() < keep) this.add(x + (random() - .5) * .004, y, z + (random() - .5) * .004)
    }
    lay(field.bed, stroke.mid + stroke.reach + r, field.front - r * .1, .97)
    lay(field.bed + medal.t, stroke.mid + stroke.reach + r * 1.6, field.front - .07, .62)
    lay(field.slide, field.back + r, stroke.mid - r * .3, .90)
    lay(field.slide + medal.t, field.back + r * 1.5, stroke.mid - .08, .30)
    this.add(.18 - random() * .36, field.bed + medal.t * 2, 1.24, true)
    // Let it find its own rest before anybody sees it.
    for (let i = 0; i < 560; i++) this.step(1 / 60)
    this.time = 0
  }
  // The place of the sliding table comes first. Medals are kept to a tenth of a millimetre:
  // anything coarser would press them apart and push free medals over the edge.
  save() { return [[Math.round(this.time % cycle * 1000)], ...this.items.filter(m => m.y < 1.2).map(m => [Math.round(m.x * 1e4), Math.round(m.y * 1e5), Math.round(m.z * 1e4), +m.big, Math.round(m.turn * 1000)])] }
  restore(list) {
    if (!Array.isArray(list) || list.length < 90 || list.length > most + 60) return false
    if (list[0]?.length === 1) {
      const [[time], ...rest] = list
      if (!(time >= 0 && time <= cycle * 1000)) return false
      if (!rest.every(m => Array.isArray(m) && m.length === 5 && m.every(Number.isFinite) && Math.abs(m[0]) < 6400 && m[1] > 87000 && m[1] < 130000 && m[2] > 6000 && m[2] < 15000)) return false
      for (const [x, y, z, big, turn] of rest) this.add(x / 1e4, y / 1e5, z / 1e4, !!big).turn = turn / 1000
      this.time = time / 1000
      this.face = this.faceAt(this.time)
      return true
    }
    if (!list.every(m => Array.isArray(m) && m.length === 4 && m.every(Number.isFinite) && Math.abs(m[0]) < 640 && m[1] > 8700 && m[1] < 13000 && m[2] > 600 && m[2] < 1500)) return false
    for (const [x, y, z, big] of list) this.add(x / 1000, y / 10000, z / 1000, !!big)
    return true
  }
  step(dt) {
    const { items } = this, before = this.face
    this.time += dt
    this.face = this.faceAt(this.time)
    const push = this.face - before, ahead = push > 0, events = { won: 0, giants: 0, lost: 0, gate: 0, own: 0, miss: 0, landed: 0 }
    items.sort((a, b) => a.y - b.y)
    const grid = new Map()
    for (const m of items) {
      const k = m.k = key(m.x, m.z)
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k).push(m)
    }
    const near = (m, f) => {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const list = grid.get(m.k + i + wide * j)
        if (list) for (const o of list) if (o !== m) f(o)
      }
    }
    // Carried along: by the sliding table, or by the medals underneath.
    for (const m of items) {
      m.dx = m.dz = 0
      if (m.v < 0) continue
      if (m.on === 1) m.dz = push
      else if (m.on === 2 && m.below) {
        let n = 0
        for (const o of m.below) { m.dx += o.dx; m.dz += o.dz; n++ }
        m.dx /= n
        m.dz /= n
      }
      if (m.sx || m.sz) {
        m.dx += m.sx * dt
        m.dz += m.sz * dt
        m.sx = Math.abs(m.sx) < .002 ? 0 : m.sx * .9
        m.sz = m.sz < .002 ? 0 : m.sz * .9
      }
    }
    for (const m of items) { m.ox = m.x; m.oz = m.z; m.x += m.dx; m.z += m.dz }
    // Neighbours of the same layer keep their distance; from the wall outwards, so that a
    // push runs through the whole row in one go.
    const order = [...items].sort((a, b) => a.z - b.z), side = .5
    for (let n = 0; n < 5; n++) {
      for (const m of order) {
        near(m, o => {
          if (o.z < m.z || (o.z === m.z && o.x <= m.x) || Math.abs(o.y - m.y) > Math.min(o.t, m.t) * .8) return
          const x = o.x - m.x, z = o.z - m.z, r = o.r + m.r, d2 = x * x + z * z
          if (d2 >= r * r) return
          const d = Math.sqrt(d2) || .0001, over = r - d, w = ahead && m.y < field.slide - .004 ? .12 : side, a = over / d
          m.x -= x * a * w
          m.z -= z * a * w
          o.x += x * a * (1 - w)
          o.z += z * a * (1 - w)
        })
        this.hold(m)
      }
    }
    // Hold from below.
    for (const m of items) {
      m.k = key(m.x, m.z)
      let floor = -9, on = 0
      if (Math.abs(m.x) < field.half + .004) {
        if (m.z < this.face + .001 && m.y > field.slide - .006) { floor = field.slide; on = 1 }
        else if (m.z < field.front) { floor = field.bed; on = 3 }
      }
      const flat = floor
      let below = null, sx = 0, sz = 0, beside = 0, bx = 0, bz = 0
      near(m, o => {
        const x = o.x - m.x, z = o.z - m.z
        if (o.y > m.y - Math.min(o.t, m.t) * .45) {
          if (o.y < m.y + o.t * 1.5 && x * x + z * z < (o.r + m.r) ** 2 * 1.35) { beside++; bx += x; bz += z }
          return
        }
        const reach = Math.max(o.r, m.r) + Math.min(o.r, m.r) * .68
        if (x * x + z * z > reach * reach) return
        const lies = o.y + o.t
        if (lies > floor + .0015) { floor = lies; on = 2; below = [o]; sx = x; sz = z }
        else if (on === 2 && lies > floor - .0035) { below.push(o); sx += x; sz += z }
      })
      m.lean = false
      if (on === 2) {
        // Only its rim is held: it slips off to the free side.
        const n = below.length, d = Math.hypot(sx, sz) / n, limit = n > 1 ? .60 : .55
        if (d > Math.max(m.r, below[0].r) * limit) {
          const go = .16 * dt / (d * n)
          m.x -= sx * go
          m.z -= sz * go
          m.lean = true
          this.hold(m)
        }
        // High up and free on one side: it slides down the heap, rather towards the player.
        const layers = (floor - flat) / medal.t
        if (layers > 1.5 && beside < 4) {
          const x = beside ? -bx / beside / m.r * .6 : Math.sin(m.turn), z = (beside ? -bz / beside / m.r * .6 : Math.cos(m.turn) * .5) + .45, go = Math.min(.30, .06 * layers) * dt
          m.x += x * go
          m.z += z * go
          m.lean = true
          this.hold(m)
        }
        const f = m.lean ? .34 : .10
        m.tx += (-sz / n / m.r * f - m.tx) * .2
        m.tz += (sx / n / m.r * f - m.tz) * .2
      } else { m.tx *= .8; m.tz *= .8 }
      m.below = below
      if (m.y > floor + .0004) {
        m.v -= 6.5 * dt
        const was = m.y
        m.y = Math.max(floor, m.y + m.v * dt)
        if (was > gate.y && m.y <= gate.y && m.z < .80) {
          if (Math.abs(m.x - this.gateX) < this.gateHalf) { events.gate++; if (m.own) events.own++; m.lit = this.time }
          else if (m.own) events.miss++
        }
        if (m.y === floor) { if (m.v < -.5) events.landed++; m.v = 0 }
      } else {
        m.y += (floor - m.y) * .5
        m.v = 0
      }
      m.on = on
      if (m.v < 0 && on === 0) { m.tx += dt * 7; if (m.z > field.front) m.z += dt * .12 }
      if (m.y < field.chute) {
        m.gone = true
        if (m.z >= field.front - .012 && Math.abs(m.x) < field.half + .02) { events.won += m.big ? giant.worth : 1; if (m.big) events.giants++ }
        else events.lost++
      }
    }
    if (items.some(m => m.gone)) this.items = items.filter(m => !m.gone)
    return events
  }
  hold(m) {
    if (m.y < field.bed - .02) return
    if (m.z < field.open + m.r * .4) m.x = Math.max(-field.half + m.r, Math.min(field.half - m.r, m.x))
    // The front of the sliding table pushes what lies on the bed, the wall stops the rest.
    const wall = m.y < field.slide - .004 ? this.face : field.back
    if (m.z < wall + m.r) m.z = wall + m.r
  }
}
