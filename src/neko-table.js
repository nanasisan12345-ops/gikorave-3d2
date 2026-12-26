// The table of ネコジャラ: four chairs, and more to wait for than a turn. After a tile is put down,
// whoever can use it is asked; only they learn that they are asked. Seats, waiting, leaving and
// the residents are those of every table (card-table.js).
import { CardTable, turnTime } from './card-table.js'
import * as neko from './nekojara.js'

export const askTime = 8000
const grace = 700

export class NekoTable extends CardTable {
  get most() { return neko.seats }
  begin(prev) {
    const { s } = this
    this.fill()
    // The winner begins the next one.
    s.game = neko.deal(this.io.random, prev?.[0])
    Object.assign(s, { phase: 'play', order: null, again: [], last: { k: 'deal' }, asked: -1 })
    this.schedule(1900)
    this.push()
  }
  over() {
    const { s } = this, { over } = s.game
    s.phase = 'over'
    s.again = []
    s.order = over.k === 'out' ? null : [0, 1, 2, 3].map(i => (over.s + i) % neko.seats)
    s.seats.forEach(p => delete p.after)
    this.limit(this.againTime + 3000)
    this.push()
    const winner = over.k !== 'out' && s.seats[over.s].id
    if (!winner) return
    const got = this.io.prize(winner, this.work, 0, neko.seats, { reach: over.reach })
    if (got) this.io.tell(winner, { t: this.t, prize: got })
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
