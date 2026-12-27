// Life in しおさいボウル while nobody plays: on two of the lanes residents bowl against each other. What
// happens follows from the clock of the town alone, so everybody sees the same throws.
import { rack, roll } from './bowling-physics.js'
import { current, frameDone, fresh, streak } from './bowling-score.js'
import { letGo, residents, residentsEach, residentThrow } from './bowling-table.js'

export const showLanes = [1, 4]
export const slot = 15500
const people = 2, frames = 10, throws = people * frames * 2 + 4, period = slot * throws
const seeded = seed => () => { seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296 }

// Some minutes of every hour belong to the moonlight: the lamps go down, lanes and pins glow.
export const moonlight = { from: 30, minutes: 6 }
export function moonlit(now) {
  const m = now / 60000 % 60, into = (m - moonlight.from) * 60, left = moonlight.minutes * 60 - into
  return Math.max(0, Math.min(1, into / 4, left / 4))
}
export const moonWait = now => { const m = now / 60000 % 60; return Math.ceil((moonlight.from - m + 60) % 60) }

export class Show {
  constructor(t) { this.t = t; this.turn = showLanes.indexOf(t); this.game = -1 }
  begin(game) {
    const random = seeded(game * 977 + this.t * 131 + 7), first = Math.floor(random() * residentsEach)
    Object.assign(this, { game, random, k: 0, last: null, pins: rack(random), seats: [first, (first + 1 + Math.floor(random() * 2)) % residentsEach].map(i => ({ npc: this.t * residentsEach + i })), frames: [[], []], notes: [[], []] })
  }
  // One throw at a time, so that somebody who comes in late does not have to wait for all at once.
  // Gives the state as the town server would tell it, or null while it is still catching up.
  view(now) {
    // The two lanes take turns, half a step apart.
    const at = now + this.turn * slot / 2, game = Math.floor(at / period), k = Math.floor(at % period / slot), since = at % slot
    if (game !== this.game) this.begin(game)
    if (this.k <= k && this.k < people * frames * 2) this.step(this.k++)
    if (this.k <= k && this.k < people * frames * 2) return null
    const last = k < people * frames * 2 ? this.last?.k === k ? this.last : null : null, next = Math.min(k + (last ? 1 : 0), people * frames * 2 - 1)
    return {
      t: this.t, show: true, phase: k >= people * frames * 2 ? 'over' : 'show', length: frames, since, seats: this.seats, last,
      game: { frames: this.frames, notes: this.notes, turn: Math.floor(next / 2) % people, f: Math.floor(next / 2 / people), pins: this.pins, n: game * 100 + k },
    }
  }
  step(k) {
    const s = Math.floor(k / 2) % people, f = Math.floor(k / 2 / people), frame = this.frames[s][f] ??= [], note = this.notes[s][f] ??= []
    if (k % 2 && frameDone(frame, f === frames - 1)) return
    const r = residents[this.seats[s].npc], before = this.pins, shot = letGo(residentThrow(before, r, this.random), this.random, r.skill)
    // The last frame of somebody with a strike or a spare is thrown out in one go.
    const throwOnce = (pins, own) => {
      const got = roll(own, pins, { film: false })
      frame.push(got.down.length)
      note.push(got.gutter ? 'G' : '')
      this.pins = fresh(frame) || frameDone(frame, f === frames - 1) ? rack(this.random) : got.left
      return got
    }
    const got = throwOnce(before, shot)
    this.last = { k, n: this.game * 100 + k, s, f, i: frame.length - 1, shot, pins: before, bumpers: false, down: got.down.length, foul: false, gutter: got.gutter, left: got.left.map(l => l[0]), row: streak(this.frames[s].slice(0, f + 1)) }
    if (f === frames - 1 && k % 2) while (!frameDone(frame, true)) throwOnce(this.pins, letGo(residentThrow(this.pins, r, this.random), this.random, r.skill))
    if (k % 2 === 1) this.pins = rack(this.random)
  }
}
export const leader = view => view.game.frames.map(f => current(f, view.length))
