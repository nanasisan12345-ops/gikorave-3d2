// ネコの宝島: the long journey behind the medal pusher. Every win of the lottery moves the
// cat over the map of an island; at the end of each island three chests wait. Rules only:
// what it looks like is in treasure-board.js, the squares are in islands.js.
import { islands } from './islands.js'
export { islands }

// Squares for each win of the lottery (pusher.js).
export const strides = { paw: 1, fish: 2, crown: 3, giant: 4, seven: 6 }
export const start = 100, richer = 10, share = 10
export const silver = 40, bronze = 20
const between = (r, a, b) => a + Math.floor(r * (b - a + 1))
export const first = lap => start + richer * Math.min(lap, 10)

export class Voyage {
  constructor(saved, random = Math.random) {
    this.random = random
    this.isle = 0; this.at = 0; this.steps = 0; this.way = -1; this.lap = 0; this.pot = first(0); this.crumbs = 0
    this.last = 0; this.opened = []; this.landed = true
    this.restore(saved)
  }
  get island() { return islands[this.isle] }
  get node() { return this.island.nodes[this.at] }
  // What the cat waits for: a way to choose, or one of the three chests.
  get asks() { return this.node.kind === 'g' ? 'chest' : this.node.kind === 'f' && this.way < 0 ? 'way' : null }
  save() { return { isle: this.isle, at: this.at, steps: this.steps, way: this.way, lap: this.lap, pot: this.pot, crumbs: this.crumbs, last: this.last, opened: this.opened, landed: this.landed } }
  restore(s) {
    const whole = (v, top) => Number.isSafeInteger(v) && v >= 0 && v <= top
    if (!s || typeof s !== 'object' || !whole(s.isle, islands.length - 1)) return false
    const { nodes } = islands[s.isle]
    if (!whole(s.at, nodes.length - 1) || !whole(s.last, nodes.length - 1) || !whole(s.steps, 999) || !whole(s.lap, 99999) || !whole(s.pot, 9999999) || !whole(s.crumbs, share) || ![-1, 0, 1].includes(s.way)) return false
    if (!Array.isArray(s.opened) || !s.opened.every(k => whole(k, nodes.length - 1))) return false
    Object.assign(this, { isle: s.isle, at: s.at, steps: s.steps, way: s.way, lap: s.lap, pot: s.pot, crumbs: s.crumbs, last: s.last, opened: [...new Set(s.opened)], landed: s.landed !== false })
    return true
  }
  // Every medal that goes in makes the great treasure a little larger.
  feed() { if (++this.crumbs >= share) { this.crumbs = 0; this.pot++; return true } return false }
  win(id) { this.walk(strides[id] ?? 0) }
  walk(n) { this.steps = Math.min(999, this.steps + n) }
  // How many squares are left on the shorter way.
  get left() {
    const { nodes } = this.island, far = Array(nodes.length).fill(Infinity)
    let ring = [this.at], n = 0
    far[this.at] = 0
    while (ring.length) { n++; const out = []; for (const i of ring) for (const k of nodes[i].next) if (far[k] > n) { far[k] = n; out.push(k) } ring = out }
    return far[nodes.findIndex(v => v.kind === 'g')]
  }
  // The next thing that happens, or null while there is nothing to do or a choice is open.
  step() {
    if (this.asks) return null
    if (this.steps > 0) {
      const from = this.at, { next } = this.node
      this.last = from
      this.at = next[Math.max(0, this.way)] ?? next[0]
      this.way = -1
      this.steps--
      this.landed = false
      const e = { type: 'move', from, to: this.at }
      // A chest is opened in passing, once on every journey.
      if (this.node.kind === 'c' && !this.opened.includes(this.at)) { this.opened.push(this.at); e.chest = this.chest() }
      return e
    }
    if (this.landed) return null
    this.landed = true
    const { kind } = this.node
    if (kind === '$') return { type: 'medals', at: this.at, medals: between(this.random(), 2, 5) }
    if (kind === 'w') { this.steps += 2; return { type: 'wind', at: this.at } }
    if (kind === 'k') { const from = this.at; this.at = this.last; return { type: 'crab', from, to: this.at } }
    return null
  }
  chest() {
    const r = this.random()
    return r < .1 ? { giant: 1 } : r < .25 ? { medals: 18 } : { medals: between(this.random(), 5, 10) }
  }
  choose(way) {
    if (this.asks !== 'way' || !this.node.next[way]) return false
    this.way = way
    return true
  }
  // One of three chests. On the last island the great treasure is in all of them, in one twice.
  open(k) {
    if (this.asks !== 'chest' || !(k >= 0 && k < 3)) return null
    const last = this.isle === islands.length - 1, inside = last ? ['double', 'great', 'great'] : ['great', 'silver', 'bronze']
    for (let i = 2; i > 0; i--) { const j = Math.floor(this.random() * (i + 1)); [inside[i], inside[j]] = [inside[j], inside[i]] }
    const got = inside[k], medals = { double: this.pot * 2, great: this.pot, silver, bronze }[got], great = got === 'great' || got === 'double'
    if (last) this.lap++
    if (great) this.pot = first(this.lap)
    this.isle = (this.isle + 1) % islands.length
    this.at = this.last = 0
    this.opened = []
    this.way = -1
    this.landed = true
    return { got, inside, medals, great, last, lap: this.lap }
  }
}
