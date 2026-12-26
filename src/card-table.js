// One table where 大貧民 or UNO is played (and the ground of neko-table.js): who sits where, whose turn it is, how long they have, and
// what the residents on the empty chairs do. It runs in the town server, so that the cards of the
// others never reach a page; a page without a connection runs one of its own against residents.
//
// Everything is in `s`, which is plain data. `io` is the way out:
//   now() random() tell(id, event) room(viewOf) name(id) prize(id, work, place, n) keep()
import * as daihinmin from './daihinmin.js'
import * as uno from './uno.js'

export const cardGames = [
  { id: 'daihinmin', name: '大貧民', rules: daihinmin },
  { id: 'uno', name: 'UNO', rules: uno },
  { id: 'nekojara', name: 'ネコジャラ' },
]
export const fewest = 4, most = 8
// Residents who may fill the chairs of one table; each table has its own.
export const regularsEach = 7
export const turnTime = 25000, tradeTime = 25000, callTime = 3600, againTime = 25000, gatherTime = 60000, reactPause = 1200, misses = 2
export const reactions = ['いいね！', 'やられた〜', 'ナイス！', 'まって！', 'わーい！', 'おつかれさま']
const grace = 700
export const rulesToBits = rules => daihinmin.options.reduce((n, o, i) => n | (rules[o.id] ? 1 << i : 0), 0)
export const bitsToRules = bits => Object.fromEntries(daihinmin.options.map((o, i) => [o.id, !!(bits >> i & 1)]))

const blank = () => ({ phase: 'idle', size: fewest, rules: { ...daihinmin.sets[1].rules }, seats: Array(fewest).fill(null), host: null, queue: [], game: null, due: 0, until: 0, limit: 0, again: [], order: null, last: null, rev: 0, forget: false })

export class CardTable {
  constructor(t, io, saved) {
    Object.assign(this, { t, io, s: saved ?? blank(), work: cardGames[t].id, reacted: new Map() })
  }
  get most() { return most }
  get againTime() { return againTime }
  get misses() { return misses }
  get people() { return this.s.seats.filter(p => p?.id) }
  seatOf(id) { return this.s.seats.findIndex(p => p?.id === id) }
  // Somebody who sits here or waits for the next game.
  knows(id) { return this.seatOf(id) >= 0 || this.s.queue.some(q => q.id === id) }
  get playing() { return this.s.phase === 'play' || this.s.phase === 'trade' }

  /* ------- coming and going */
  sit(id) {
    const { s } = this
    if (this.knows(id)) return this.push()
    const who = { id, name: this.io.name(id) }
    if (s.phase === 'idle') Object.assign(s, blank(), { phase: 'wait', host: id, rev: s.rev })
    if (s.phase !== 'wait' || !this.place(who)) {
      if (s.queue.length >= most) return this.no(id, 'いまは満席です。ここから見ていられます')
      s.queue.push(who)
    }
    if (s.phase === 'wait' && !s.until && this.people.length > 1) this.wait(gatherTime)
    this.push()
  }
  place(who) {
    const { s } = this
    let i = s.seats.indexOf(null)
    if (i < 0) i = s.phase === 'wait' ? -1 : s.seats.findIndex(p => p?.npc !== undefined)
    if (i < 0 && s.size < this.most) { i = s.size++; s.seats.push(null) }
    if (i < 0) return false
    s.seats[i] = who
    return true
  }
  leave(id, why) {
    const { s } = this, i = this.seatOf(id)
    if (!this.knows(id)) return
    s.queue = s.queue.filter(q => q.id !== id)
    s.again = s.again.filter(a => a !== id)
    this.reacted.delete(id)
    if (why) this.no(id, why, true)
    if (i >= 0) {
      s.seats[i] = this.playing || s.phase === 'over' ? this.regular(this.io.name(id)) : null
      if (s.host === id) s.host = this.people[0]?.id ?? null
      if (!this.people.length) return this.empty()
      if (this.playing) this.schedule()
      else if (s.phase === 'over' && this.people.every(p => s.again.includes(p.id))) return this.next()
      else if (s.phase === 'wait' && this.people.length < 2) this.wait(0)
    }
    this.push()
  }
  // Nobody plays any more. Whoever was waiting for a chair gets one now.
  empty() {
    const { queue, rev } = this.s
    this.s = Object.assign(blank(), { rev })
    this.push()
    for (const q of queue) this.sit(q.id)
  }
  // A resident for a chair; `after`: whose cards they take over.
  regular(after) {
    const used = new Set(this.s.seats.map(p => p?.npc)), free = Array.from({ length: regularsEach }, (_, i) => this.t * regularsEach + i).filter(i => !used.has(i))
    return { npc: free[Math.floor(this.io.random() * free.length)], after }
  }

  /* ------- before a game */
  setup(id, msg) {
    const { s } = this
    if (s.host !== id) return this.no(id, '人数とルールは、最初に座った人が決めます')
    if (s.phase === 'over') {
      // Back to the rules with everybody who is still here.
      Object.assign(s, { phase: 'wait', game: null, order: null, last: null, again: [], seats: s.seats.map(p => p?.id ? p : null) })
      for (const q of s.queue.splice(0)) if (!this.place(q)) s.queue.push(q)
      this.wait(this.people.length > 1 ? gatherTime : 0)
      return this.push()
    }
    if (s.phase !== 'wait') return
    const { people } = this
    if (Number.isInteger(msg.size) && msg.size >= Math.max(fewest, people.length) && msg.size <= this.most && msg.size !== s.size) {
      s.size = msg.size
      if (s.seats.slice(msg.size).some(Boolean)) s.seats = [...people]
      s.seats = Array.from({ length: s.size }, (_, i) => s.seats[i] ?? null)
      for (const q of s.queue.splice(0)) if (!this.place(q)) s.queue.push(q)
    }
    if (!this.t && Number.isInteger(msg.rules) && msg.rules >= 0) s.rules = bitsToRules(msg.rules)
    if (s.until) this.wait(Math.max(20000, s.until - this.io.now()))
    this.push()
  }
  start(id) {
    if (this.s.phase !== 'wait') return
    if (this.s.host !== id) return this.no(id, '最初に座った人が「はじめる」を押すと始まります')
    this.begin(null)
  }
  // Residents on the chairs that are still free.
  fill() {
    const { s } = this
    s.seats.forEach((p, i) => { if (!p) s.seats[i] = this.regular() })
    for (const p of s.seats) { delete p.after; delete p.late }
  }
  begin(prev) {
    const { s } = this, { random } = this.io
    this.fill()
    s.game = this.t ? uno.deal(s.size, random) : daihinmin.deal(s.size, s.rules, random, prev)
    Object.assign(s, { phase: s.game.trade ? 'trade' : 'play', order: null, again: [], last: { k: 'deal' } })
    this.schedule(1500)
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
    const { s } = this, n = s.size, gone = this.people.filter(p => !s.again.includes(p.id))
    for (const p of gone) {
      s.seats[this.seatOf(p.id)] = this.regular()
      this.no(p.id, '返事がなかったので、席を空けました', true)
    }
    for (const q of s.queue.splice(0)) if (!this.place(q)) s.queue.push(q)
    if (!this.people.length) return this.empty()
    if (this.seatOf(s.host) < 0) s.host = this.people[0].id
    this.begin(s.size === n ? s.order : null)
  }
  over() {
    const { s } = this
    s.order = s.game.order
    s.phase = 'over'
    s.again = []
    s.seats.forEach(p => delete p.after)
    this.limit(againTime)
    this.push()
    for (const p of this.people) {
      const got = this.io.prize(p.id, this.work, s.order.indexOf(this.seatOf(p.id)), s.size)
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
    if (seat < 0) return
    if (msg.act === 'react') {
      const now = this.io.now()
      if (!reactions[msg.i] || now - (this.reacted.get(id) ?? 0) < reactPause) return
      this.reacted.set(id, now)
      return this.io.room(() => ({ t: this.t, react: msg.i, s: seat }))
    }
    if (this.playing) this.move(id, seat, msg)
  }
  move(id, seat, msg) {
    const { s } = this, g = s.game
    if (msg.ply !== g.ply && msg.act !== 'uno' && msg.act !== 'give') return
    const cards = Array.isArray(msg.cards) && msg.cards.length < 27 && msg.cards.every(Number.isInteger) ? msg.cards : []
    let next, last
    if (msg.act === 'give' && s.phase === 'trade') {
      next = daihinmin.giveBack(g, seat, cards)
      last = { k: 'give', s: seat }
    } else if (s.phase === 'play') {
      if (msg.act === 'play') {
        next = this.t ? uno.play(g, seat, cards[0], msg.color, this.io.random) : daihinmin.play(g, seat, cards)
        last = { k: 'play', s: seat, cards }
      } else if (msg.act === 'pass' && !this.t) { next = daihinmin.pass(g, seat); last = { k: 'pass', s: seat } }
      else if (msg.act === 'draw' && this.t) { next = uno.draw(g, seat, this.io.random); last = { k: 'draw', s: seat } }
      else if (msg.act === 'keep' && this.t) { next = uno.keep(g, seat); last = { k: 'keep', s: seat } }
      else if (msg.act === 'uno' && this.t) { next = uno.call(g, seat); last = { k: 'uno', s: seat } }
    }
    if (!next) return msg.act === 'uno' ? undefined : this.no(id, 'そのカードは、いま出せません')
    delete s.seats[seat].late
    this.go(next, last)
  }
  go(game, last) {
    const { s } = this
    s.game = game
    s.last = last
    if (game.over) return this.over()
    if (s.phase === 'trade' && !game.trade) { s.phase = 'play'; this.schedule(1800) } else this.schedule()
    this.push()
  }
  limit(ms) {
    const now = this.io.now()
    Object.assign(this.s, { until: ms ? now + ms : 0, limit: ms, due: ms ? now + ms + grace : 0 })
  }
  wait(ms) { this.limit(ms) }
  // When something has to happen next if nobody does anything.
  schedule(more = 0) {
    const { s } = this, g = s.game, { random } = this.io, now = this.io.now(), npc = i => s.seats[i].npc !== undefined
    if (s.phase === 'trade') {
      const open = g.trade.filter(t => !t.back)
      if (s.until <= now || s.limit !== tradeTime) this.limit(tradeTime + more)
      s.limit = tradeTime
      if (open.some(t => npc(t.to))) s.due = now + more + 900
      else s.due = s.until + grace
      return
    }
    // Something that has to be seen first: a cleared table, cards drawn, a revolution.
    if (!more && g.tags?.length) more = 650
    if (g.call) {
      if (!npc(g.call.s)) return this.limit(callTime)
      s.forget = random() < .14
      this.limit(0)
      s.due = now + (s.forget ? 2300 : 650 + random() * 500)
      return
    }
    if (!npc(g.turn)) return this.limit(turnTime + more)
    this.limit(0)
    // Those who have finished do not have to sit through the rest.
    const watched = s.seats.some((p, i) => p.id && (this.t || daihinmin.inPlay(g, i)))
    s.due = now + (watched ? more + 800 + random() * 900 : 320)
  }
  tick(now = this.io.now()) {
    const { s } = this
    if (!s.due || now < s.due) return
    if (s.phase === 'wait') return this.people.length > 1 ? this.begin(null) : this.wait(0)
    if (s.phase === 'over') return s.again.length ? this.next() : this.closed()
    this.turn(now)
  }
  turn(now) {
    const { s } = this, g = s.game, { random } = this.io
    if (s.phase === 'trade') {
      const t = g.trade.find(t => !t.back && (s.seats[t.to].npc !== undefined || now >= s.until))
      if (!t) { s.due = s.until + grace; return }
      return this.go(daihinmin.giveBack(g, t.to, daihinmin.spare(g, t.to)), { k: 'give', s: t.to })
    }
    if (g.call) {
      const { s: who } = g.call, late = !!s.seats[who].id || s.forget
      return this.go(uno.call(g, who, late ? random : undefined), { k: late ? 'forgot' : 'uno', s: who })
    }
    const seat = g.turn, p = s.seats[seat]
    if (p.id) {
      p.late = (p.late ?? 0) + 1
      if (p.late >= misses) return this.leave(p.id, 'しばらく操作がなかったので、NPCに代わりました')
      if (this.t) {
        // One card is drawn for whoever let the time pass, and kept.
        let next = g.drew === null ? uno.draw(g, seat, random) : uno.keep(g, seat)
        if (next.drew !== null) next = { ...uno.keep(next, seat), drawn: next.drawn }
        return this.go(next, { k: 'late', s: seat })
      }
      const cards = daihinmin.forced(g, seat)
      return this.go(cards ? daihinmin.play(g, seat, cards) : daihinmin.pass(g, seat), { k: 'late', s: seat, cards: cards ?? undefined })
    }
    if (this.t) {
      const m = uno.think(g, seat, random)
      if (m) return this.go(uno.play(g, seat, m.card, m.color, random), { k: 'play', s: seat, cards: [m.card] })
      return this.go(g.drew === null ? uno.draw(g, seat, random) : uno.keep(g, seat), { k: g.drew === null ? 'draw' : 'keep', s: seat })
    }
    const cards = daihinmin.think(g, seat, random) ?? daihinmin.forced(g, seat)
    this.go(cards ? daihinmin.play(g, seat, cards) : daihinmin.pass(g, seat), { k: cards ? 'play' : 'pass', s: seat, cards: cards ?? undefined })
  }
  // Nobody wanted another game.
  closed() {
    for (const p of this.people) this.no(p.id, '返事がなかったので、席を空けました', true)
    this.empty()
  }

  /* ------- what a page is told */
  no(id, text, out) { this.io.tell(id, { t: this.t, text, out }) }
  push() {
    this.s.rev++
    this.io.keep()
    const open = this.view()
    this.io.room(id => this.view(id, open))
  }
  // The same for everybody in the room; whoever plays also gets their own cards, and only those.
  view(id, open = this.open()) {
    const seat = id === undefined ? -1 : this.seatOf(id), g = this.s.game
    if (seat < 0 || !g) return open
    return { ...open, own: this.own(g, seat) }
  }
  own(g, seat) {
    const own = { hand: g.hands[seat] }
    if (this.t) own.drew = g.turn === seat ? g.drew : null
    else {
      const all = g.trade ?? g.traded ?? [], to = all.find(t => t.to === seat), from = all.find(t => t.from === seat)
      if (to) Object.assign(own, { got: to.got, give: to.back ? 0 : to.many, gave: to.back })
      if (from) Object.assign(own, { gave: from.got, got: from.back })
    }
    return own
  }
  open() {
    const { s } = this, g = s.game
    return {
      t: this.t, rev: s.rev, phase: s.phase, size: s.size, rules: rulesToBits(s.rules), host: s.host, again: s.again, order: s.order, last: s.last,
      seats: s.seats.map(p => p && (p.id ? { id: p.id, name: p.name } : { npc: p.npc, after: p.after })), queue: s.queue.map(({ id, name }) => ({ id, name })),
      left: s.until ? Math.max(0, s.until - this.io.now()) : 0, limit: s.limit,
      game: g && this.table(g),
    }
  }
  table(g) {
    return this.t
        ? { ply: g.ply, turn: g.turn, count: g.hands.map(h => h.length), top: uno.top(g), color: g.color, dir: g.dir, call: g.call, drew: g.drew !== null, drawn: g.drawn ?? [], deck: g.draw.length, tags: g.tags, points: g.points }
        : { ply: g.ply, turn: g.turn, count: g.hands.map(h => h.length), field: g.field, passed: g.passed, up: g.rev, back: g.back, bind: g.bind, done: g.done, fouls: g.fouls, fallen: g.fallen, trade: g.trade?.map(({ from, to, many, back }) => ({ from, to, many, done: !!back })) ?? null, prev: g.prev, tags: g.tags ?? [] }
  }
}
