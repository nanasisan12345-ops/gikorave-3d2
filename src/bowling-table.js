// One lane of しおさいボウル: who sits there, whose turn it is, and what a throw has brought. It runs
// in the town server; a page without a connection runs its own against residents.
//
// A page only says how it lets go of the ball. The little that every hand adds is put in here, and
// the pins that fall are worked out here; the pages work out the same throw to show it.
// `s` is plain data. `io`: now() random() tell(id, event) room(view) name(id) prize(id, result) keep()
import { balls, lane, rack, release, roll, rollOn, speeds, spots } from './bowling-physics.js'
import { current, frameDone, fresh, lengths, streak, totals } from './bowling-score.js'

export const lanes = 6, most = 4, residentsEach = 3
export const turnTime = 40000, againTime = 25000, gatherTime = 60000, misses = 2
// Four steps to the line; and the time the machine needs to clear and set the pins.
export const approach = 1350, clearing = 3300
const grace = 700, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const blank = () => ({ phase: 'idle', seats: Array(most).fill(null), host: null, queue: [], length: 10, game: null, due: 0, until: 0, limit: 0, again: [], order: null, last: null, rev: 0 })

// How the ball leaves the hand. `hand` is what the page asks for, all whole numbers: x in
// millimetres, slope in ten-thousandths, power and spin in thousandths.
export const redZone = 860
export function letGo(hand, random, skill = 1) {
  const bell = () => random() + random() + random() - 1.5
  // Whoever forces it loses the line.
  const over = Math.max(0, hand.power - redZone) / (1000 - redZone), wild = (5 + 34 * over * over) * skill
  return {
    x: Math.round(clamp(hand.x + bell() * 5 * skill, -430, 430)), slope: Math.round(hand.slope + bell() * wild),
    speed: Math.round((speeds.least + (speeds.most - speeds.least) * hand.power / 1000 + bell() * .1 * skill) * 1000),
    spin: Math.round(clamp(hand.spin * (1 + bell() * .07 * skill), -1000, 1000)), ball: hand.ball,
  }
}
// The slope that brings a ball to `goal` (metres from the middle) at the depth z.
export function aimAt(goal, { x, speed, spin }, z = lane.head + .17, bumpers = false) {
  let lo = -700, hi = 700
  for (let i = 0; i < 15; i++) {
    const mid = (lo + hi) / 2, b = release({ x: x / 1000, slope: mid / 10000, speed: speed / 1000, spin: spin / 1000 })
    for (let k = 0; k < 900 && b.z > z && !b.gutter; k++) rollOn(b, 1 / 90, bumpers)
    if (b.gutter ? b.gutter < 0 : b.x < goal) lo = mid
    else hi = mid
  }
  return Math.round((lo + hi) / 2)
}
// What a resident means to do: the pocket with a full rack, otherwise the foremost pin and as
// many of its neighbours as possible.
export function residentThrow(pins, { skill, spin = 0, ball = 2, power = 560 }, random) {
  const full = pins.length === 10, use = full ? spin : Math.round(spin * .35), side = spin > 0 ? -1 : 1
  let goal = .062 * side, z = lane.head + .17
  if (!full) {
    const near = [...pins].sort((a, b) => b[2] - a[2])[0], beside = pins.filter(p => p !== near && Math.abs(p[1] - near[1]) < 340)
    goal = (near[1] + (beside.length ? Math.sign(beside[0][1] - near[1]) * 55 : 0)) / 1000
    z = near[2] / 1000 + .15
  }
  const x = full ? spin ? 150 * side : 0 : clamp(Math.round(-goal * 500), -250, 250), speed = (speeds.least + (speeds.most - speeds.least) * power / 1000) * 1000
  const slope = aimAt(goal, { x, speed, spin: use }, z)
  return { x, slope: Math.round(slope + (random() + random() - 1) * 46 * skill), power, spin: use, ball }
}
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b
export const validHand = m => whole(m.x, -430, 430) && whole(m.slope, -700, 700) && whole(m.power, 0, 1000) && whole(m.spin, -1000, 1000) && whole(m.ball, 0, balls.length - 1)

export class Lane {
  constructor(t, io, saved) {
    Object.assign(this, { t, io, s: saved ?? blank() })
  }
  get people() { return this.s.seats.filter(p => p?.id) }
  seatOf(id) { return this.s.seats.findIndex(p => p?.id === id) }
  knows(id) { return this.seatOf(id) >= 0 || this.s.queue.some(q => q.id === id) }
  get playing() { return this.s.phase === 'play' }

  /* ------- coming and going */
  sit(id) {
    const { s } = this
    if (this.knows(id)) return this.push()
    if (s.phase === 'idle') Object.assign(s, blank(), { phase: 'wait', host: id, rev: s.rev })
    const who = { id, name: this.io.name(id) }
    if (s.phase !== 'wait' || !this.place(who)) {
      if (s.queue.length >= most) return this.no(id, 'このレーンは満員です。となりのレーンへどうぞ', true)
      s.queue.push(who)
    }
    if (s.phase === 'wait' && !s.until && this.people.length > 1) this.wait(gatherTime)
    this.push()
  }
  place(who) {
    const { seats } = this.s
    let i = seats.indexOf(null)
    if (i < 0) i = seats.findIndex(p => p.npc !== undefined)
    if (i < 0) return false
    seats[i] = who
    return true
  }
  leave(id, why) {
    const { s } = this, i = this.seatOf(id)
    if (!this.knows(id)) return
    s.queue = s.queue.filter(q => q.id !== id)
    s.again = s.again.filter(a => a !== id)
    if (why) this.no(id, why, true)
    if (i >= 0) {
      s.seats[i] = null
      if (s.host === id) s.host = this.people[0]?.id ?? null
      if (!this.people.length) return this.empty()
      if (this.playing) {
        // The others go on without them.
        if (s.game.turn === i) this.advance(Math.max(0, (s.game.free ?? 0) - this.io.now()))
      } else if (s.phase === 'over' && this.people.every(p => s.again.includes(p.id))) return this.next()
      else if (s.phase === 'wait' && this.people.length < 2) this.wait(0)
    }
    this.push()
  }
  empty() {
    const { queue, rev } = this.s
    this.s = Object.assign(blank(), { rev })
    this.push()
    for (const q of queue) this.sit(q.id)
  }

  /* ------- before a game */
  setup(id, msg) {
    const { s } = this, i = this.seatOf(id)
    // Everybody chooses for themselves whether the gutters are closed.
    if (typeof msg.bumpers === 'boolean' && i >= 0 && (s.phase === 'wait' || s.phase === 'over')) { s.seats[i].bumpers = msg.bumpers; return this.push() }
    if (s.host !== id) return this.no(id, '回数とメンバーは、最初に来た人が決めます')
    if (s.phase === 'over') { this.gather(); return this.push() }
    if (s.phase !== 'wait') return
    if (lengths.includes(msg.length)) s.length = msg.length
    if (msg.npc === 1) {
      const free = s.seats.indexOf(null), used = new Set(s.seats.map(p => p?.npc)), list = Array.from({ length: residentsEach }, (_, k) => this.t * residentsEach + k).filter(k => !used.has(k))
      if (free >= 0 && list.length) s.seats[free] = { npc: list[Math.floor(this.io.random() * list.length)] }
    } else if (msg.npc === -1) {
      const at = s.seats.findLastIndex(p => p?.npc !== undefined)
      if (at >= 0) s.seats[at] = null
    }
    if (s.until) this.wait(Math.max(20000, s.until - this.io.now()))
    this.push()
  }
  // Back to the choice, with everybody who is still here.
  gather() {
    const { s } = this
    Object.assign(s, { phase: 'wait', game: null, order: null, last: null, again: [] })
    for (const q of s.queue.splice(0)) if (!this.place(q)) s.queue.push(q)
    this.wait(this.people.length > 1 ? gatherTime : 0)
  }
  start(id) {
    if (this.s.phase !== 'wait') return
    if (this.s.host !== id) return this.no(id, '最初に来た人が「はじめる」を押すと始まります')
    this.begin()
  }
  begin() {
    const { s } = this
    s.seats.forEach(p => { if (p) delete p.late })
    s.game = { turn: s.seats.findIndex(Boolean), frames: s.seats.map(() => []), notes: s.seats.map(() => []), f: 0, pins: rack(this.io.random), n: 0, free: 0 }
    Object.assign(s, { phase: 'play', order: null, again: [], last: null })
    this.schedule(900)
    this.push()
  }

  /* ------- after a game */
  again(id) {
    const { s } = this
    if (s.phase !== 'over' || this.seatOf(id) < 0 || s.again.includes(id)) return
    s.again.push(id)
    if (this.people.every(p => s.again.includes(p.id))) return this.next()
    this.push()
  }
  next() {
    const { s } = this
    for (const p of this.people.filter(p => !s.again.includes(p.id))) {
      s.seats[this.seatOf(p.id)] = null
      this.no(p.id, '返事がなかったので、レーンを空けました', true)
    }
    for (const q of s.queue.splice(0)) if (!this.place(q)) s.queue.push(q)
    if (!this.people.length) return this.empty()
    if (this.seatOf(s.host) < 0) s.host = this.people[0].id
    this.begin()
  }
  over(ms) {
    const { s } = this, { frames } = s.game
    const points = frames.map(f => current(f, s.length))
    s.order = s.seats.map((p, i) => i).filter(i => s.seats[i]).sort((a, b) => points[b] - points[a])
    Object.assign(s, { phase: 'over', again: [] })
    this.limit(againTime + ms)
    this.push()
    for (const p of this.people) {
      const i = this.seatOf(p.id), got = this.io.prize(p.id, { score: points[i], length: s.length, bumpers: !!p.bumpers })
      if (got) this.io.tell(p.id, { t: this.t, prize: got })
    }
  }

  /* ------- playing */
  act(id, msg) {
    const { s } = this, seat = this.seatOf(id)
    if (msg.act === 'sit') return this.sit(id)
    if (msg.act === 'leave') return this.leave(id)
    if (msg.act === 'setup') return this.setup(id, msg)
    if (msg.act === 'start') return this.start(id)
    if (msg.act === 'again') return this.again(id)
    if (msg.act !== 'throw' || !this.playing || seat < 0) return
    // A page may be a moment ahead of the machine here; the throw then simply waits for nothing.
    if (s.game.turn !== seat || msg.n !== s.game.n || this.io.now() < s.game.free - 1500) return
    if (!validHand(msg)) return
    delete s.seats[seat].late
    this.throw(letGo(msg, this.io.random), msg.foul === true)
  }
  throw(shot, foul = false) {
    const { s } = this, g = s.game, seat = g.turn, p = s.seats[seat], before = g.pins, bumpers = !!p.bumpers
    const r = roll(shot, before, { bumpers, film: false }), frame = g.frames[seat][g.f] ??= [], note = g.notes[seat][g.f] ??= []
    const down = foul ? 0 : r.down.length
    frame.push(down)
    note.push(foul ? 'F' : r.gutter ? 'G' : '')
    // After a foul the pins it felled are set up again.
    const last = g.f === s.length - 1, done = frameDone(frame, last)
    g.n++
    s.last = { n: g.n, s: seat, f: g.f, i: frame.length - 1, shot, pins: before, bumpers, down, foul, gutter: r.gutter, left: r.left.map(l => l[0]), row: streak(g.frames[seat].slice(0, g.f + 1)) }
    g.pins = done || fresh(frame) || foul && frame.length === 1 ? rack(this.io.random) : r.left
    const ms = approach + Math.round(r.time * 1000) + clearing
    if (done) this.advance(ms)
    else this.schedule(ms)
    this.push()
  }
  // The next one who has not had this frame.
  advance(ms) {
    const { s } = this, g = s.game
    for (let k = 0; k < most * 2; k++) {
      g.turn++
      if (g.turn >= most) { g.turn = 0; g.f++ }
      if (g.f >= s.length) return this.over(ms)
      if (s.seats[g.turn]) break
    }
    g.pins = rack(this.io.random)
    this.schedule(ms)
  }
  limit(ms) {
    const now = this.io.now()
    Object.assign(this.s, { until: ms ? now + ms : 0, limit: ms, due: ms ? now + ms + grace : 0 })
  }
  wait(ms) { this.limit(ms) }
  schedule(ms) {
    const { s } = this, now = this.io.now(), p = s.seats[s.game.turn]
    s.game.free = now + ms
    if (p.npc === undefined) { this.limit(turnTime + ms); s.limit = turnTime; return }
    this.limit(0)
    s.due = now + ms + 900 + this.io.random() * 900
  }
  tick(now = this.io.now()) {
    const { s } = this
    if (!s.due || now < s.due) return
    if (s.phase === 'wait') return this.people.length > 1 ? this.begin() : this.wait(0)
    if (s.phase === 'over') return s.again.length ? this.next() : this.closed()
    const g = s.game, p = s.seats[g.turn], { random } = this.io
    if (p.npc !== undefined) {
      const r = residents[p.npc]
      return this.throw(letGo(residentThrow(g.pins, r, random), random, r.skill))
    }
    p.late = (p.late ?? 0) + 1
    if (p.late >= misses) return this.leave(p.id, 'しばらく投げなかったので、レーンを空けました')
    // The time is up: the ball goes by itself, straight on.
    this.throw(letGo({ x: 0, slope: 0, power: 450, spin: 0, ball: 1 }, random, 2.5))
    this.s.last.late = true
  }
  closed() {
    for (const p of this.people) this.no(p.id, '返事がなかったので、レーンを空けました', true)
    this.empty()
  }

  /* ------- what a page is told */
  no(id, text, out) { this.io.tell(id, { t: this.t, text, out }) }
  push() {
    this.s.rev++
    this.io.keep()
    this.io.room(this.view())
  }
  view() {
    const { s } = this, g = s.game, now = this.io.now()
    return {
      t: this.t, rev: s.rev, phase: s.phase, length: s.length, host: s.host, again: s.again, order: s.order, last: s.last,
      seats: s.seats.map(p => p && (p.id ? { id: p.id, name: p.name, bumpers: !!p.bumpers } : { npc: p.npc })), queue: s.queue.map(({ id, name }) => ({ id, name })),
      left: s.until ? Math.max(0, s.until - now) : 0, limit: s.limit,
      game: g && { turn: g.turn, f: g.f, n: g.n, pins: g.pins, frames: g.frames, notes: g.notes, free: Math.max(0, g.free - now) },
    }
  }
}
export const points = (view, i) => view.game ? { totals: totals(view.game.frames[i], view.length), now: current(view.game.frames[i], view.length) } : null

// Three regulars for every lane. `skill`: how far off they are; one is all but a professional.
export const residents = [
  ['ドーラ', 'blush', 1.5, -520, 1, 560], ['ピンゾウ', 'tanuki', .75, -760, 3, 640], ['マキ', 'rice', 1.9, 0, 0, 430],
  ['ロール', 'bear', 1.2, 0, 4, 720], ['サチ', 'bunny', 1.6, -400, 1, 520], ['ゲン', 'round', 1.0, -640, 3, 600],
  ['スパイク', 'fox', .9, 600, 2, 660], ['おキク', 'moon', 1.7, 0, 0, 400], ['ヒロ', 'pup', 1.4, -500, 2, 620],
  ['チャック', 'hook', 1.1, -700, 4, 650], ['ミント', 'frog', 1.8, 0, 1, 500], ['ナギ', 'breeze', 1.2, -450, 2, 580],
  ['タツ', 'stripe', .85, -800, 3, 620], ['ココ', 'penguin', 2.0, 0, 0, 450], ['ユズ', 'sprout', 1.5, -350, 1, 540],
  ['ボブ', 'lens', .7, -720, 4, 630], ['ハナエ', 'apple', 1.6, 0, 1, 480], ['ジュン', 'dj', 1.2, 560, 2, 640],
].map(([name, type, skill, spin, ball, power], i) => ({ name, type, skill, spin, ball, power, outfit: [0, 0, 0, i % 3 === 1 ? 2 : i % 3, 0, 0, 0, i % 6] }))
export const spotOf = i => spots[i]
