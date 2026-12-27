// The table of ネコジャラ: four chairs, and more to wait for than a turn. After a tile is put down,
// whoever can use it is asked; only they learn that they are asked. Seats, waiting, leaving and
// the residents are those of every table (card-table.js).
// A match has one, two or four rounds. Everybody begins it with the same number of coins, which exist
// only on this table; at its end the town gives medals by the number of coins.
import { CardTable, turnTime } from './card-table.js'
import * as neko from './nekojara.js'

export const askTime = 8000, betweenTime = 14000
const grace = 700

export class NekoTable extends CardTable {
  constructor(t, io, saved) {
    super(t, io, saved)
    // A game that began before there were coins.
    if (saved?.game && !saved.coins) Object.assign(this.s, { round: 0, rounds: 1, coins: Array(neko.seats).fill(neko.startCoins) })
  }
  get most() { return neko.seats }
  get rounds() { return this.s.rounds ?? 2 }
  // Between two rounds nobody is asked whether to stay.
  get between() { return this.s.phase === 'over' && !this.s.final }
  setup(id, msg) {
    const { s } = this
    if (this.between) return
    if (s.phase === 'wait' && s.host === id && neko.lengths.includes(msg.rounds)) s.rounds = msg.rounds
    super.setup(id, msg)
  }
  // A new match.
  begin() {
    const { s } = this
    Object.assign(s, { round: 0, coins: Array(neko.seats).fill(neko.startCoins) })
    s.seats.forEach(p => { if (p) delete p.since })
    this.round()
  }
  round() {
    const { s } = this
    this.fill()
    // The winner begins the next one.
    s.game = neko.deal(this.io.random, s.first)
    Object.assign(s, { phase: 'play', order: null, again: [], last: { k: 'deal' }, asked: -1, final: false, gain: null })
    this.schedule(1900)
    this.push()
  }
  over() {
    const { s } = this, { over } = s.game, paid = neko.settleCoins(over, s.coins)
    Object.assign(s, { phase: 'over', again: [], order: null, ...paid, first: over.k === 'out' ? undefined : over.s })
    s.final = s.round + 1 >= this.rounds || s.coins.some(n => n < 1)
    s.seats.forEach(p => delete p.after)
    this.limit(s.final ? this.againTime + 6000 : betweenTime)
    this.push()
    const pay = (id, work, place, more, as) => { const got = this.io.prize(id, work, place, neko.seats, more); if (got) this.io.tell(id, { t: this.t, [as]: got }) }
    if (over.k !== 'out' && s.seats[over.s].id) pay(s.seats[over.s].id, this.work, 0, { reach: over.reach }, 'prize')
    if (!s.final) return
    // Who has come later is paid for the rounds since then.
    s.seats.forEach((p, i) => { if (p.id) pay(p.id, 'nekomatch', neko.placeOf(s.coins, i), { rounds: this.rounds - (p.since ?? 0) }, 'medals') })
  }
  next() {
    const { s } = this
    if (s.final) return super.next()
    s.round++
    for (const q of s.queue.splice(0)) if (this.place(q)) s.seats[this.seatOf(q.id)].since = s.round; else s.queue.push(q)
    this.round()
  }
  tick(now = this.io.now()) {
    if (this.between && this.s.due && now >= this.s.due) return this.next()
    super.tick(now)
  }
  move(id, seat, msg) {
    const g = this.s.game
    if (msg.ply !== g.ply) return
    let next, last
    if (['ron', 'pon', 'pass'].includes(msg.act)) { next = neko.answer(g, seat, msg.act); last = this.told(next, g) }
    else if (msg.act === 'win') { next = neko.win(g, seat); last = { k: 'tsumo', s: seat } }
    else if (msg.act === 'drop') { next = neko.drop(g, seat, msg.c, msg.reach === true); last = { k: 'drop', s: seat, c: msg.c, reach: msg.reach === true } }
    if (!next) return this.no(id, 'いまは、それはできません')
    delete this.s.seats[seat].late
    this.go(next, last)
  }
  // What an answer has led to, for everybody. As long as others are still asked: nothing.
  told(next, before) {
    if (!next || next.call) return this.s.last
    if (next.over?.k === 'ron') return { k: 'ron', s: next.over.s, c: next.over.c, from: next.over.from }
    if (next.tags[0] === 'ポン') return { k: 'pon', s: next.turn, c: before.call.c, from: before.call.s }
    return { k: 'on' }
  }
  schedule(more = 0) {
    const { s } = this, g = s.game, { random } = this.io, now = this.io.now(), npc = i => s.seats[i].npc !== undefined
    if (g.call) {
      const open = Object.keys(g.call.can).map(Number).filter(i => !g.call.said[i])
      if (s.asked !== g.ply) { this.limit(open.some(i => !npc(i)) ? askTime : 0); s.asked = g.ply }
      s.due = open.some(npc) ? now + 750 + random() * 550 : s.until + grace
      return
    }
    if (g.tags[0] === 'ポン') more += 500
    if (npc(g.turn)) { this.limit(0); s.due = now + more + 850 + random() * 850; return }
    // After a リーチ the tile goes by itself, unless it is the one.
    if (g.reach[g.turn] && !neko.canWin(g, g.turn)) { this.limit(0); s.due = now + more + 1150; return }
    this.limit(turnTime + more)
  }
  turn(now) {
    const { s } = this, g = s.game, { random } = this.io
    if (g.call) {
      const asked = Object.keys(g.call.can).map(Number)
      let next = g
      for (const i of asked) {
        if (!next.call || next.call.said[i]) continue
        if (s.seats[i].npc !== undefined) next = neko.answer(next, i, neko.reply(next, i, random))
        // Nobody misses a win by being slow.
        else if (now >= s.until) next = neko.answer(next, i, next.call.can[i].includes('ron') ? 'ron' : 'pass')
      }
      return this.go(next, this.told(next, g))
    }
    const seat = g.turn, p = s.seats[seat]
    if (p.id && !(g.reach[seat] && !neko.canWin(g, seat))) {
      p.late = (p.late ?? 0) + 1
      if (p.late >= this.misses) return this.leave(p.id, 'しばらく操作がなかったので、NPCに代わりました')
      return this.do(seat, neko.forced(g, seat), true)
    }
    this.do(seat, p.id ? neko.forced(g, seat) : neko.think(g, seat, random))
  }
  do(seat, m, late) {
    const g = this.s.game
    if (m.act === 'win') return this.go(neko.win(g, seat), { k: 'tsumo', s: seat, late })
    this.go(neko.drop(g, seat, m.c, m.reach), { k: 'drop', s: seat, c: m.c, reach: !!m.reach, late })
  }
  own(g, seat) {
    return { hand: g.hands[seat], drew: g.turn === seat ? g.drew : null, can: g.call && !g.call.said[seat] ? g.call.can[seat] ?? null : null }
  }
  open() {
    const { s } = this
    return { ...super.open(), rounds: this.rounds, round: s.round ?? 0, coins: s.game ? s.coins : null, gain: s.phase === 'over' ? s.gain : null, final: s.phase === 'over' && s.final }
  }
  // Tiles in the hands and in the wall are only ever counted here; the winner's are shown.
  table(g) {
    return {
      ply: g.ply, turn: g.turn, count: g.hands.map(h => h.length), melds: g.melds, rivers: g.rivers, reach: g.reach, wall: g.wall.length, drew: g.drew !== null,
      call: g.call && { s: g.call.s, c: g.call.c }, tags: g.tags, over: g.over, sets: g.over && g.over.k !== 'out' ? neko.shown(g) : null,
      waiting: g.over ? g.hands.map((h, i) => h.length % 3 === 2 ? neko.waits(h, g.melds[i].length) : []) : null,
    }
  }
}
export const makeTable = (t, io, saved) => new (t === 2 ? NekoTable : CardTable)(t, io, saved)
