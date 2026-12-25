// ボーナスタイム of the medal pusher, rules only. Three bells on the drums light one bell on the
// machine. When all of them shine the ring grows, medals rain on the table, and medals sent
// through the ring one after the other bring more medals and more time.
export const bells = 7
export const bonus = { time: 30, more: 1, longest: 60, rain: .45, best: 3, square: 5, squares: 10 }

export class Bonus {
  constructor(saved) {
    this.bells = 0
    this.clear()
    this.restore(saved)
  }
  clear() { this.left = this.whole = this.hits = this.chain = this.top = this.medals = this.drip = 0 }
  get on() { return this.left > 0 }
  get full() { return this.bells >= bells }
  ring() { if (!this.on) this.bells = Math.min(bells, this.bells + 1); return this.bells }
  start() {
    this.clear()
    this.bells = 0
    this.left = this.whole = bonus.time
  }
  // A medal of the player went through the ring: what it brings.
  hit() {
    if (!this.on) return null
    this.hits++
    this.top = Math.max(this.top, ++this.chain)
    const medals = Math.min(bonus.best, this.chain), more = this.chain > 1 ? Math.min(bonus.more, bonus.longest - this.whole) : 0
    this.left += more
    this.whole += more
    this.medals += medals
    return { medals, more, chain: this.chain }
  }
  miss() { this.chain = 0 }
  // How many medals fall now, and whether this was the end.
  tick(dt) {
    if (!this.on) return { rain: 0, over: false }
    this.drip += Math.min(dt, this.left) / bonus.rain
    const rain = Math.floor(this.drip + 1e-9)
    this.drip -= rain
    this.medals += rain
    this.left = Math.max(0, this.left - dt)
    return { rain, over: !this.left }
  }
  // The cat on the map does not have to wait: its squares for this bonus.
  get squares() { return Math.min(bonus.squares, Math.floor(this.hits / bonus.square)) }
  save() { return { bells: this.bells, left: Math.round(this.left * 100) / 100, whole: this.whole, hits: this.hits, top: this.top, medals: this.medals } }
  restore(s) {
    const whole = (v, top) => Number.isSafeInteger(v) && v >= 0 && v <= top
    if (!s || typeof s !== 'object' || !whole(s.bells, bells) || !whole(s.whole, bonus.longest) || !(s.left >= 0 && s.left <= s.whole) || !whole(s.hits, 9999) || !whole(s.top, s.hits) || !whole(s.medals, 99999)) return false
    Object.assign(this, { bells: s.bells, left: s.left, whole: s.whole, hits: s.hits, top: s.top, medals: s.medals })
    return true
  }
}
