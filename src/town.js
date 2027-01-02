import { deck, onDeck } from './bar-roof-plan.js'
import { inPassage } from './station-steps.js'
import { onBalcony } from './balcony.js'
import { strandAt } from './swimming.js'
import { raised, inInlet, onLink, link } from './quarter.js'
import { inShrine, isShrine, shrineLevel, inFestival, isBrook, isStadium } from './shrine-plan.js'
import { atSilo } from './silo-plan.js'
import { inLane, inSouth, isSouth, strand } from './south-plan.js'
import { hotelLevel, hotelPlace, isHotel, onHotel } from './hotel-plan.js'
// Metres. North is -Z. Main street, plaza, west arcade, hillside and foreshore.
export const places = [
  ['street', '開発局通り', 0, 13, 0, '局舎・西の商店街・海へ続く並木道'],
  ['plaza', '噴水広場', -0.63, -6.4, 0.07, '時計塔と噴水を囲む待ち合わせ場所'],
  ['stairs', '高台の階段', 5.8, 3.25, -Math.PI / 2, '石段と海風の小径'],
  ['hill', '高台', 18.23, 3.32, -1.285, '展望台と望遠鏡'],
  ['sea', '海岸', 18.8, -13.2, -1.49, '浜を南へ歩くとギコシーサイドの桟橋'],
  ['club', 'Neon Club', -14.48, -14, 1.57, '広場の西のダンスフロア'],
  ['arcade', '西の商店街', -32.96, -12.91, Math.PI / 2, 'ラヂヲ局の入口・レコードと音楽の通り'],
  ['jinja', '神社', -54, -33.2, Math.PI, '鰻道の先、竹林と鳥居の奥の境内'],
].map(([id, name, x, z, yaw, hint]) => ({ id, name, x, z, yaw, hint }))
export const ramps = [-14, 23]
// The landing and lookout share the sea chat and sound.
export const harbor = {
  id: 'sea', name: 'ギコシーサイド', x: 30.1, z: 11.16, yaw: -Math.PI / 2,
  // Close enough for the camera to start in front of the entrance sign.
  pitch: .2, zoom: 4.95,
  hint: 'はね橋を渡って灯台へ・赤レンガ倉庫とギコモザイク',
}
export const island = { id: 'island', name: '灯台', x: 55, z: -22, yaw: 0 }
// The gallery shares the island's chat and broadcast area. Its floor is
// above the walkable ground floor, never part of the ground route grid.
export const lighthouseDeck = { x: 55, z: -26.4, y: .18 + 9.3 * 1.12, radius: 1.89 }
export function atLighthouseDoor(p) {
  if (p.room !== 'island' || p.gallery || p.ticket) return false
  const x = Math.abs(p.x - lighthouseDeck.x), z = p.z - lighthouseDeck.z
  return (x*x + z*z < 1.45**2) || (x < 1.14 && z > 0 && z <= 3.48)
}
export function galleryPoint(dir) {
  const { x, z, radius } = lighthouseDeck
  return { x: x + Math.sin(dir) * radius, z: z + Math.cos(dir) * radius, dir }
}
export function onIsland(x, z, r = 0) {
  return (x - 55) ** 2 + (z + 26.4) ** 2 < (7.25 - r) ** 2 ||
    (Math.abs(x - 55) < 2 - r && z >= -21 && z < -13.6 - r)
}
// The festival ground shares the shrine's chat, one step west of the precinct.
export const fair = {
  id: 'jinja', name: '祭屋台', x: -70.6, z: -32.4, yaw: 0, pitch: .16, zoom: 5.4,
  hint: '神社の西どなり。昼と夜で屋台が変わる縁日',
}
// The meadow north of the shrine lane shares that chat as well.
export const brook = {
  id: 'jinja', name: '小川と井戸', x: -51.4, z: -57.2, yaw: .34, pitch: .2, zoom: 6,
  hint: '鰻道の北。板橋と草の丘、丸い井戸がふたつ',
}
// The silo stands across the brook. Arrive in front of its lowest step.
export const mill = {
  id: 'jinja', name: 'サイロ', x: -63.3, z: -58.9, yaw: 1.45, pitch: .1, zoom: 7.5,
  hint: '小川の西。らせん階段で屋上のピアノへ、うしろに風車',
}
// The athletics ground south-west of the shrine. Arrive beside the start line.
export const arena = {
  id: 'jinja', name: '競技場', x: -52.8, z: -14.3, yaw: 1.42, pitch: .22, zoom: 7,
  hint: '神社の南西の森。ハードルのならぶトラックと芝のコート',
}
// Behind the south alley. Arrive before the bank, with the lane at one's back.
export const southWay = {
  id: 'street', name: '南通り', x: -21.5, z: 62.4, yaw: 2.8, pitch: .2, zoom: 7.5,
  hint: '西の商店街の南。銀行、緑の店、西の端にボウリング場、東の端に海',
}
export const destinations = [...places, harbor, hotelPlace, fair, brook, mill, arena, southWay]
export const wharf = {
  shore: 23.6, north: -25.9, seaEdge: 42,
  start: 24, joint: 30, end: 42, z: 11, throat: 2.2, span: 5, level: -0.47, turn: 36, tip: 28,
}
export function onWharf(x, z, margin = 0) {
  if (x >= wharf.shore && x < wharf.seaEdge - margin &&
    z > wharf.north + margin && z < wharf.z + (x > wharf.joint + margin ? wharf.span : wharf.throat) - margin) return true
  const distance = Math.abs(z - wharf.z)
  return x >= wharf.start && x <= wharf.end - margin &&
    (distance < wharf.throat - margin || (x > wharf.joint + margin && distance < wharf.span - margin) ||
      (x > wharf.turn + margin && z >= wharf.z && z < wharf.tip - margin))
}
export function destinationOf(p) {
  if (p.room === 'island') return island
  if (p.room === 'sea' && onWharf(p.x, p.z)) return harbor
  if (p.room === 'sea' && isHotel(p.x, p.z)) return hotelPlace
  if (p.room === 'jinja' && inFestival(p.x, p.z)) return fair
  if (p.room === 'jinja' && atSilo(p.x, p.z)) return mill
  if (p.room === 'jinja' && isStadium(p.x, p.z)) return arena
  if (p.room === 'jinja' && isBrook(p.x, p.z)) return brook
  if (isSouth(p.x, p.z) && p.room !== 'inside') return southWay
  return places.find(place => place.id === p.room)
}
const seatOffset = 0.77
// Both benches face the sea (+X). Residents approach the centre from the ramp side.
export const shoreBenches = {
  x: 7.4,
  north: ramps[0] - 3.05,
  south: ramps[0] + 3.05,
  get approachX() { return this.x + seatOffset },
}
// The mixing desk, stage and resident DJ share one centre line facing the floor.
export const clubStage = { x: -18, z: -14, dir: Math.PI / 2, djHeight: 1.1 }
// Inner face of the school house, at the far side of the playground.
export const schoolLine = -78.6
// A vaulted way under the lookout, from the northern beach to the southern one. Only here
// do two floors lie over each other: whoever walks below carries `under`, all else is above.
export const tunnel = { x: 16.5, half: 1.45, z0: -.6, z1: 7.6, level: -.58, spring: 1.35, crown: 2.8 }
export const inTunnel = (x, z, r = 0) => Math.abs(x - tunnel.x) < tunnel.half - r && z > tunnel.z0 && z < tunnel.z1
export const isUnder = p => !!p.under && inTunnel(p.x, p.z)
// The floor below a point in the air, and below a person.
export const levelAt = (x, z, y) => y < 3 && inTunnel(x, z) ? tunnel.level : height(x, z)
export const floorOf = p => isUnder(p) ? tunnel.level : height(p.x, p.z)
export const roomOf = p => isUnder(p) ? 'sea' : roomAt(p.x, p.z)
// Stepping from p to a place in the strip: below if it comes from below or from the sand.
const passes = (p, x, z) => inTunnel(x, z) && (isUnder(p) || roomAt(p.x, p.z) !== 'hill')
// On the wire the lower floor is a place out at sea that nobody can reach. The room stays the
// beach for the server, and no message changes its form.
const AWAY = 45
export const toWire = p => isUnder(p) ? { x: p.x + AWAY, z: p.z } : { x: p.x, z: p.z }
export const fromWire = m => !m.swim && m.room === 'sea' && inTunnel(m.x - AWAY, m.z) ? { ...m, x: m.x - AWAY, under: true } : m
export const plazaLampX = { north: 8.92, south: 6.12 }
export function roomAt(x, z) {
  if (x > 47 && onIsland(x, z)) return 'island'
  if (z < -80) return 'inside'
  if (isShrine(x, z)) return 'jinja'
  // So are the grounds of the hotel, which share the chat list of the shore.
  if (isHotel(x, z)) return 'sea'
  // The south street is one place although the zone of the arcade would reach into it.
  if (z > 46 && x < 11.2) return 'street'
  if (x < -22.5) return 'arcade'
  if (z > 1.35 && z < 5.15 && x >= 5 && x < 14) return 'stairs'
  if (x >= 14 && x <= 22 && z > -0.6 && z < 7.6) return 'hill'
  if (x > 11.2) return 'sea'
  if (x < -13.65 && x > -21.3 && z < -8.45 && z > -19.55) return 'club'
  return z < 0.15 ? 'plaza' : 'street'
}
export function height(x, z) {
  if (onDeck(x, z)) return deck.level
  const id = roomAt(x, z)
  if (id === 'inside') return 0
  if (id === 'jinja') return shrineLevel(x, z)
  if (id === 'island') return .18 - .65 * Math.min(1, Math.max(0, (z + 19.15) / 2.55))
  if (id === 'hill') return 4.5
  if (id === 'stairs') return (x - 5) * 0.5
  if (id === 'sea' && isHotel(x, z)) return hotelLevel(x, z)
  const level = id === 'sea' && x >= link.x0 && raised(x, z)
  if (level) return level
  if (id === 'sea' && onWharf(x, z)) return wharf.level
  if (x > 10) return -0.6 * Math.min(1, (x - 10) / 4)
  return 0
}
// Navigation follows a smooth incline. Draw feet on the individual treads.
export function footHeight(x, z) {
  const id = roomAt(x, z)
  if (id === 'stairs') return Math.min(24, Math.floor((x - 5) / 0.375) + 1) * 0.1875
  if (id === 'club') return 0.118
  if (id === 'jinja') return shrineLevel(x, z, true)
  return id === 'sea' && x >= link.x0 && raised(x, z, true) || height(x, z)
}
export class Ground {
  doors = []
  signs = []
  vendors = []
  solids = []
  sight = []
  camera = []
  seats = []
  // Keep walkable space under eaves and foliage. Camera rays ignore low furniture.
  // `turn`: a box that stands askew, as the hotel does. It only stops eyes and cameras.
  overhead(x, z, w, d, h, y, turn) {
    const box = { x, z, w: w / 2, d: d / 2, h: h + y, base: y }
    if (turn) Object.assign(box, { cos: Math.cos(turn), sin: Math.sin(turn) })
    this.sight.push(box)
    if (h >= 1.4 || box.h - height(x, z) >= 1.4) this.camera.push(box)
    return box
  }
  block(x, z, w, d, h = 1, y = height(x, z)) {
    const box = this.overhead(x, z, w, d, h, y)
    this.solids.push(box)
    return box
  }
  round(x, z, radius, h, y) {
    this.block(x, z, radius * 2, radius * 2, h, y).radius = radius
  }
  // A slot has a walkable approach (x,z) and a separate position on the cushion.
  // Local Z faces forward. Dining booths have to be entered from the sides.
  seat({
    x,
    z,
    dir,
    kind,
    height,
    capacity = 1,
    forward = seatOffset,
    side = 0,
    spacing = 1.1,
    recline = false,
    flank,
    viewSide,
    viewTurn,
  }) {
    const sin = Math.sin(dir),
      cos = Math.cos(dir)
    const anchor = { x: x + forward * sin, z: z + forward * cos }
    for (let i = 0; i < capacity; i++) {
      const offset = (i - (capacity - 1) / 2) * spacing
      const approach = side ? (capacity === 1 ? side : Math.sign(offset) * side) : offset
      this.seats.push({
        x: anchor.x + approach * cos,
        z: anchor.z - approach * sin,
        anchor,
        center: { x: x + offset * cos, z: z - offset * sin },
        height,
        dir,
        kind,
        capacity,
        recline,
        flank,
        viewSide,
        ...viewTurn && { viewTurn },
      })
    }
  }
  doorAt(p) {
    let nearest, best = 2.36
    for (const door of this.doors) {
      const x = p.x-door.x, z = p.z-door.z
      if (Math.abs(x)>best || Math.abs(z)>best) continue
      const d = Math.hypot(x,z)
      if (d >= (door.radius ?? best) || d >= best || x*Math.sin(door.yaw)+z*Math.cos(door.yaw)<-(door.reach ?? .94)) continue
      const y = Math.max(0,height(p.x,p.z))+1.12
      if (Math.abs(height(p.x,p.z)-height(door.x,door.z))>1 || this.obstruct({x:p.x,z:p.z,y},{x:door.x,z:door.z,y},.04,true)<1) continue
      nearest = door
      best = d
    }
    return nearest
  }
  can(x, z, r = 0.32, under = false) {
    under &&= inTunnel(x, z)
    const blocked = (b) =>
      Math.abs(x - b.x) < b.w + r &&
      Math.abs(z - b.z) < b.d + r &&
      (!b.radius || (x - b.x) ** 2 + (z - b.z) ** 2 < (b.radius + r) ** 2)
    if (x > 47) return onIsland(x, z, r) && !this.solids.some(blocked)
    if (x > 20 && z > 8 && inInlet(x, z, r)) return false
    // A long room reaches past the back of the school yard, so it goes by its own bounds.
    if (this.bounds || z < -80)
      return (inPassage(this.flight,x,z,r) || onBalcony(this.balcony,x,z,r) || Math.abs(x) < (this.bounds?.x ?? 6.4) - r && Math.abs(z + 90) < (this.bounds?.z ?? 5.97) - r && (!this.outline || this.outline(x, z, r))) && !this.solids.some(blocked)
    const town = (x >= -35 + r && x <= 10.01 && z >= -31 + r && z <= 45 - r) ||
      (x >= -31.48 + r && x <= 4.02 - r && z >= schoolLine + r && z <= -30) || (x < -30 && inShrine(x, z, r)) || inLane(x, z, r) || inSouth(x, z, r)
    const path = x >= 4.75 && x < 14.5 && z > 1.35 + r && z < 5.15 - r
    const mouth = Math.abs(x - tunnel.x) < tunnel.half - r && (under || z < tunnel.z0 || z > tunnel.z1)
    const lookout = !under && x >= 14 && x < 21.85 - r && z > -0.38 + r && z < 7.35 - r
    const beach =
      (x >= 9.7 && x <= 15 && ramps.some((center) => Math.abs(z - center) < 3.3 - r)) ||
      (x > 14 + r &&
        x < strandAt(z) - .19 - r &&
        z > -31 + r &&
        (z < 41 - r || x > strand.x + r && z < strand.z1 - r) &&
        (z < -0.67 - r || z > 7.63 + r || x > 22.15 + r || mouth)) ||
      onWharf(x, z, r) || onLink(x, z, r) || onHotel(x, z, r)
    if (x > 4.98 && x < 14 && z > -0.68 && z < 6.25 && !path) return false
    if (!(town || path || lookout || beach)) return false
    return !this.solids.some(under ? b => b.base < 3 && blocked(b) : blocked)
  }
  advance(p, dx, dz, r = 0.32) {
    const ox = p.x, oz = p.z
    const nx = ox + dx, nz = oz + dz
    const go = (x, z) => {
      const under = passes(p, x, z)
      if (!this.can(x, z, r, under) || Math.abs((under ? tunnel.level : height(x, z)) - floorOf(p)) >= .23) return false
      p.x = x
      p.z = z
      if (under || p.under) p.under = under
      return true
    }
    if (go(nx, nz)) return Math.hypot(dx,dz)
    // Remove just the inward component at a round post or pot. Test the
    // tangent as well so it cannot slide through a neighbouring wall.
    for (const b of this.solids) {
      if (!b.radius || Math.abs(nx-b.x)>r+b.radius || Math.abs(nz-b.z)>r+b.radius) continue
      if ((nx-b.x)**2+(nz-b.z)**2 >= (r+b.radius)**2) continue
      const x = ox-b.x, z = oz-b.z
      const inward = (dx*x+dz*z)/(x*x+z*z)
      if (!(inward < 0)) continue
      const tx = nx-x*inward, tz = nz-z*inward
      if (go(tx, tz)) return Math.hypot(tx-ox,tz-oz)
    }
    // The edges of the hotel stand askew or are curves: glide along them instead of stopping.
    if (this.outline || onHotel(ox, oz)) for (const turn of [.2, .4, .7, 1.05]) for (const s of [turn, -turn]) {
      const c = Math.cos(s) ** 2, k = Math.sin(s) * Math.cos(s)
      if (go(ox + dx * c - dz * k, oz + dz * c + dx * k)) return Math.hypot(p.x - ox, p.z - oz)
    }
    go(p.x + dx, p.z)
    go(p.x, p.z + dz)
    return Math.hypot(p.x - ox, p.z - oz)
  }
  // First obstruction along a sight line, including objects above the path.
  obstruct(from, to, pad = 0.16, camera = false, ignore) {
    let nearest = 1
    for (const box of camera ? this.camera : this.sight) {
      if (ignore?.(box)) continue
      let a = from, b = to
      if (box.sin) {
        const spin = p => { const x = p.x - box.x, z = p.z - box.z; return { x: box.x + x * box.cos + z * box.sin, y: p.y, z: box.z + z * box.cos - x * box.sin } }
        a = spin(from)
        b = spin(to)
      }
      if ((a.x < box.x - box.w - pad && b.x < box.x - box.w - pad) ||
          (a.x > box.x + box.w + pad && b.x > box.x + box.w + pad) ||
          (a.z < box.z - box.d - pad && b.z < box.z - box.d - pad) ||
          (a.z > box.z + box.d + pad && b.z > box.z + box.d + pad)) continue
      let near = 0,
        far = nearest
      for (const k of ['x', 'z', 'y']) {
        const d = b[k] - a[k] || 1e-8,
          half = k === 'x' ? box.w : box.d
        const lo = ((k === 'y' ? box.base : box[k] - half) - pad - a[k]) / d
        const hi = ((k === 'y' ? box.h : box[k] + half) + pad - a[k]) / d
        near = Math.max(near, Math.min(lo, hi))
        far = Math.min(far, Math.max(lo, hi))
        if (far < near) break
      }
      if (near <= far && near > 0.001) nearest = Math.min(near, nearest)
    }
    return nearest
  }
  // Eight connected grid with corner checks. Built on the first click.
  route(from, to) {
    const islet = onIsland(from.x, from.z), roof = onDeck(from.x, from.z)
    if (islet !== onIsland(to.x, to.z)) return []
    // Keep taps down an open lane on that line. The grid is still used for
    // detours, including when the target itself is obstructed.
    const dx = to.x-from.x, dz = to.z-from.z
    const steps = Math.ceil(Math.hypot(dx,dz)/.12)
    if (!Number.isFinite(steps)) return []
    const below = !!to.under && inTunnel(to.x, to.z)
    let at = { x: from.x, z: from.z, under: isUnder(from) }
    for (let i=1;i<=steps;i++) {
      const x=from.x+dx*i/steps, z=from.z+dz*i/steps, next={ x, z, under: passes(at, x, z) }
      if (!this.can(x,z,.34,next.under) || Math.abs(floorOf(next)-floorOf(at))>.2) break
      if (i===steps && next.under===below) return [to]
      at=next
    }
    // More than the rows from the school yard to the south street, or two places share a key.
    // A room full of round furniture brings a finer grid and an outline of its own.
    const cell = this.cell ?? .5, key = (x, z) => x * 512 + z,
      // The roof of the bar has a grid of its own, so nobody below is sent up to it.
      g = islet ? (this.islandGrid ??= new Map()) : roof ? (this.roofGrid ??= new Map()) : (this.grid ??= new Map())
    const room = this.bounds, indoor = !!room || from.z < -80, far = Math.ceil(Math.max(9, room?.z ?? 0) / cell), wide = Math.max(12 / cell, Math.floor((room?.x ?? 0) / cell)), mid = -90 / cell
    if (!g.size)
      for (let i = islet ? 95 : indoor ? -wide : -160; i <= (islet ? 125 : indoor ? wide + 1 : 89); i++)
        for (let j = islet ? -68 : indoor ? Math.min(mid-far,this.flight?-206:mid-9/cell) : -158; j <= (islet ? -27 : indoor ? far+mid : i >= -42 ? 232 : 146); j++) {
          const x = i * cell,
            z = j * cell
          if (onDeck(x, z) === roof && this.can(x, z, 0.36)) g.set(key(i, j), { i, j, x, z, y: height(x, z) })
          // The lower floor has nodes of its own beside those of the lookout.
          if (!islet && !roof && !indoor && this.can(x, z, .36, true) && inTunnel(x, z)) g.set(key(i, j) + .25, { i, j, x, z, y: tunnel.level, under: true })
        }
    // Of two floors at one place, the one that can be reached from height y.
    const node = (i, j, y) => [g.get(key(i, j)), g.get(key(i, j) + .25)].find(n => n && Math.abs(n.y - y) <= .28)
    function closest(p, under) {
      let best = Infinity,
        at
      for (const n of g.values()) {
        if (!!n.under !== under) continue
        const d = (p.x - n.x) ** 2 + (p.z - n.z) ** 2
        if (d < best) {
          at = n
          best = d
        }
      }
      return at
    }
    let start = closest(from, isUnder(from)),
      end = closest(to, below),
      trail = new Map([[start, null]]),
      queue = [start]
    for (let i = 0; i < queue.length; i++) {
      const n = queue[i]
      if (n === end) break
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ]) {
        const next = node(n.i + di, n.j + dj, n.y)
        if (!next || trail.has(next)) continue
        if (di * dj && (!node(n.i + di, n.j, n.y) || !node(n.i, n.j + dj, n.y))) continue
        queue.push(next)
        trail.set(next, n)
      }
    }
    if (!trail.has(end)) return []
    const out = []
    for (let n = end; n !== start; n = trail.get(n)) out.unshift(n)
    if (this.can(to.x, to.z, .32, below) && Math.abs((below ? tunnel.level : height(to.x, to.z)) - end.y) < 0.3) out.push(to)
    return out
  }
}
