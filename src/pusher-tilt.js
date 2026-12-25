// How much shoving the medal pusher puts up with. Nothing on the screen speaks of it: a few
// shoves pass, then the alarm calls the keeper, and whoever goes on has to leave the machine
// alone for a while.
export const tilt = {
  calm: 20,             // seconds until one shove is forgotten
  first: [3, 4.6],      // shoves in a row before the alarm
  second: [1, 2.4],     // and after the warning
  memory: 240,          // seconds the keeper keeps an eye on somebody
  rest: 300,            // seconds the machine stays closed
}
const finite = (v, most) => typeof v === 'number' && v >= 0 && v <= most ? v : 0

export class Tilt {
  constructor(saved, now, random = Math.random) {
    this.random = random
    this.heat = finite(saved?.heat, 9)
    this.at = finite(saved?.at, now)
    this.warned = finite(saved?.warned, now + tilt.memory * 1000)
    this.shut = finite(saved?.shut, now + tilt.rest * 1000)
    this.limit = finite(saved?.limit, 9) || this.roll(tilt.first)
  }
  roll([a, b]) { return a + this.random() * (b - a) }
  // Seconds until the machine may be played again.
  left(now) { return Math.max(0, (this.shut - now) / 1000) }
  // '' nothing happens, 'near' the machine grumbles, 'alarm' the keeper comes, 'out' closed.
  shove(now) {
    if (this.warned && now >= this.warned) { this.warned = 0; this.heat = 0; this.limit = this.roll(tilt.first) }
    this.heat = Math.max(0, this.heat - (now - this.at) / 1000 / tilt.calm) + 1
    this.at = now
    if (this.heat <= this.limit) {
      if (this.warned) this.warned = now + tilt.memory * 1000
      return this.heat > this.limit - 1 ? 'near' : ''
    }
    this.heat = 0
    if (!this.warned) {
      this.warned = now + tilt.memory * 1000
      this.limit = this.roll(tilt.second)
      return 'alarm'
    }
    this.warned = 0
    this.shut = now + tilt.rest * 1000
    this.limit = this.roll(tilt.first)
    return 'out'
  }
  save() { return { heat: this.heat, at: this.at, warned: this.warned, shut: this.shut, limit: this.limit } }
}
