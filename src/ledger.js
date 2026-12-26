// Everything that changes a purse, one action at a time. The town server decides with these
// rules; a page runs them too, as a forecast (`guess`), and takes the server's word afterwards.
import { pay, works } from './earnings.js'
import { errands, stampBook } from './errands.js'
import { finds } from './finds.js'
import { begin, catchBall, enter, helping, pay as pockets, valid } from './pachinko.js'
import { amount, medalsPerPoi, whole } from './account.js'
import { atOnce } from './prizes.js'
import { gap, nooks, reach } from './nooks.js'
import { baits, bite, canFish, creelMost, patience, work } from './fish.js'
import { buyers, dayOf, price, sold } from './market.js'
import { tackleAt } from './tackle-plan.js'
import { basket } from './shells.js'
import { atHearth, fedFor, fedMost, forgotten, grade, heat, places, refusal } from './roast.js'

// More medals than this nobody wins in a day, counted against what was lost: the greatest wins of
// the hall several times over. The games run on the page, so this is where made-up wins end.
export const luckADay = 100000
export const machines = 24, cats = ['friendly', 'shy', 'follow', 'sleep'], deliveries = 40
// Rummaging. Somebody notices after this many searches in one place (`warn`, perhaps a little
// later), and loses patience after `out`: then nothing is found there for a while. One search is
// forgotten every `calm` milliseconds. No more ポイ than `day` comes out of corners in a day.
export const rummaging = { warn: 3, out: 6, calm: 75000, rest: 8 * 60000, day: 200, quick: 700 }
// What an action answers that did not happen.
export const nothing = kind => kind === 'work' ? { poi: 0, left: 0, off: true } : kind === 'trade' ? [0, 0, 0] : null

// One thing that happened on the pachinko board, as one letter:
// x a ball leaves, f it falls back, o it is lost, s start pocket, w small wing, l r side pockets,
// g great pocket, G the same just after it has closed, b the figures begin to turn.
const into = { s: 'start', w: 'wing', l: 'sideL', r: 'sideR', g: 'great', G: 'great' }
export const letters = { start: 's', wing: 'w', sideL: 'l', sideR: 'r', great: 'g' }
export function ball(money, mark, { draw = Math.random, guard, now } = {}) {
  let state = valid(money.pachi)
  const done = r => { money.keep('pachi', state); return r }
  if (mark === 'b') {
    if (!helping(state) && !state.round && state.won) state = { ...state, won: 0 }
    const b = begin(state)
    if (!b) return null
    state = b.state
    return done({ turn: b.turn })
  }
  if (guard && !allowed(guard, state, mark, now)) return null
  if (mark === 'x') return money.roll(1, 0) ? {} : null
  if (mark === 'f') return money.roll(0, 1) ? {} : null
  if (mark === 'o') return {}
  const n = pockets[into[mark]]
  if (!n) return null
  money.roll(0, n)
  if (state.round || state.won) state = { ...state, won: state.won + n }
  if (mark === 's' || mark === 'w') {
    // A page does not draw: it shows the ball that waits when the server has answered.
    if (!draw) return done({ pays: n })
    const r = enter(state, draw)
    state = r.state
    return done({ pays: n, full: r.full })
  }
  if (mark === 'g' && state.round) {
    const r = catchBall(state)
    state = r.state
    return done({ pays: n, closed: r.closed, over: r.over })
  }
  return done({ pays: n })
}
// What a board can do at best: not more than one ball every .6 seconds, no ball that falls
// twice, and pockets that are only so easy to hit. Measured with the most generous machine.
const pace = 580, fuel = 60, burst = 12
function allowed(g, state, mark, now) {
  if (mark === 'x') {
    g.fuel = Math.min(fuel, (g.fuel ?? fuel) + Math.max(0, now - (g.at ?? now)) / pace)
    g.at = now
    if (g.fuel < 1) return false
    g.fuel--
    g.fly = Math.min(80, (g.fly ?? 0) + 1)
    g.start = Math.min(burst, (g.start ?? burst / 2) + (helping(state) ? .31 : .2))
    g.side = Math.min(burst, (g.side ?? burst / 2) + .14)
    return true
  }
  if (!g.fly) return false
  const kind = mark === 's' || mark === 'w' ? 'start' : mark === 'l' || mark === 'r' ? 'side' : null
  if (kind) {
    if (!(g[kind] >= 1)) return false
    g[kind]--
  }
  if (mark === 'g') {
    if (!state.round) return false
    g.late = 8
  }
  if (mark === 'G') {
    if (!g.late) return false
    g.late--
  }
  g.fly--
  return true
}

function believe(g, stake, win, now) {
  const left = Math.min(luckADay, (g.luck ?? luckADay) + Math.max(0, now - (g.luckAt ?? now)) / 86400000 * luckADay)
  const paid = Math.min(win, stake + Math.floor(left))
  g.luck = Math.min(luckADay, left + stake - paid)
  g.luckAt = now
  return paid
}
const near = (pose, x, z) => !!pose && Math.hypot(pose.x - x, pose.z - z) < 9
// Whether somebody who lives or works there has had enough. Only on the server and in the tests.
function noticed(g, room, now, random) {
  const all = g.heat ??= {}
  for (const [k, h] of Object.entries(all)) if (now > (h.rest ?? 0) && now - h.at > h.n * rummaging.calm) delete all[k]
  const h = all[room] ??= { n: 0, at: now }
  if (now < (h.rest ?? 0)) return { shut: true }
  h.n = Math.max(0, h.n - Math.floor((now - h.at) / rummaging.calm)) + 1
  h.at = now
  if (h.n < rummaging.warn) h.told = false
  if (h.n >= rummaging.out && h.told) { h.rest = now + rummaging.rest; h.n = 0; h.told = false; return { scold: 2 } }
  if (h.n >= rummaging.warn && !h.told && (h.n > rummaging.warn || random() < .6)) { h.told = true; return { scold: 1 } }
  return {}
}
// Corners of the town where nobody lives or works are not watched.
const watched = n => n.room !== 'town'
function rummage(money, book, op, now, { random, strict, pose }) {
  const g = money.data.guard, n = Number.isInteger(op.i) ? nooks[op.i] : null
  if (!n) return null
  if (strict) {
    if (now - (g.nook ?? 0) < rummaging.quick || !pose || pose.seat >= 0 || pose.swim) return null
    if ((String(pose.room).startsWith('door') ? pose.room : 'town') !== n.room || gap(n, pose) > reach + .9) return null
  }
  g.nook = now
  const mood = watched(n) ? noticed(g, n.room, now, random) : {}
  if (mood.shut) return mood
  if (book.seen(n.i, now)) return { again: true, ...mood }
  const day = Math.floor((now + 9 * 3600000) / 86400000)
  if (g.nooks?.day !== day) g.nooks = { day, poi: 0 }
  // Enough for one day: what is still there stays there.
  if (g.nooks.poi >= rummaging.day && book.nook(n.i, now)?.poi) return { ...mood }
  const got = book.takeNook(n.i, now)
  g.nooks.poi += got?.poi ?? 0
  return { ...got, ...mood }
}
// A line in the water: the town draws the fish when it is cast, and gives it out when it was
// brought in, neither before it bit nor faster than a hand can turn the reel.
function cast(money, op, now, { random, strict, pose }) {
  const g = money.data.guard, b = Number.isInteger(op.b) ? baits[op.b] : null, at = pose && canFish(pose)
  if (!b || strict && (!at || now - (g.cast?.at ?? 0) < 1500) || money.creel.length >= creelMost) return null
  if (b.poi) {
    if (!(money.bait[b.id] > 0)) return null
    money.keep('bait', { ...money.bait, [b.id]: money.bait[b.id] - 1 })
  }
  const got = bite(at?.place ?? 'pier', money.rod, op.b, now, random, now < money.fed)
  g.cast = { at: now, ...got }
  return { wait: got.wait, pull: got.pull }
}
function land(money, op, now, { strict, pose }) {
  const g = money.data.guard, c = g.cast
  if (!c?.id) return null
  g.cast = { at: c.at }
  if (!op.ok || strict && (now - c.at < c.wait + work(c.pull, money.rod) * 700 || now - c.at > c.wait + patience || !pose || !canFish(pose))) return null
  return money.land(c.id, c.cm)
}
// A skewer in the ash. The fish stays in the creel until it is taken from the fire, so nobody loses
// one who is called away. The clock of the town says how brown it is.
function fire(money, op, now, { strict, pose }) {
  const g = money.data.guard
  if (strict && !atHearth(pose)) return null
  if (op.k === 'skewer') {
    const f = money.creel.find(f => f.no === op.no)
    if (!f || refusal(f.id) || !Number.isInteger(op.s) || op.s < 0 || op.s >= places) return null
    return { roast: g.roast = { no: f.no, id: f.id, cm: f.cm, s: op.s, since: now, at: now, face: 0, v: [0, 0] } }
  }
  const r = g.roast
  if (!r || now - r.since > forgotten || !money.creel.some(f => f.no === r.no)) { delete g.roast; return null }
  if (op.k === 'unskewer') { delete g.roast; return {} }
  const v = heat(r, now)
  if (op.k === 'turn') return { roast: g.roast = { ...r, v, at: now, face: 1 - r.face } }
  const done = grade(v)
  if (done === null) return { raw: true, roast: r }
  delete g.roast
  money.letGo(r.no)
  const told = money.grill(r.id, done)
  money.feed(fedFor(r, done), now, fedMost)
  return { id: r.id, cm: r.cm, grade: done, fed: money.fed, ...told }
}
// Fish by their numbers, things from the beach by kind and count. A shop takes only so many a day.
function vend(money, op, now, { strict, pose }) {
  const b = Number.isInteger(op.s) ? buyers[op.s] : null, day = dayOf(now)
  if (!b || strict && pose?.room !== b.room) return null
  const before = sold(money.stalls, op.s, day)
  let left = b.most - before, poi = 0, n = 0
  if (b.kind === 'fish') {
    for (const no of Array.isArray(op.no) ? op.no.slice(0, b.most) : []) {
      const f = money.creel.find(f => f.no === no), pays = f ? price(op.s, f.id, f.cm, day) : 0
      if (!pays || left < 1) continue
      money.letGo(no)
      poi += pays
      n++
      left--
    }
  } else if (typeof op.id === 'string' && Object.hasOwn(money.basket, op.id)) {
    const pays = price(op.s, op.id, 0, day), have = money.basket[op.id]
    n = pays ? Math.min(left, have, whole(op.n)) : 0
    poi = n * pays
    if (n) money.keep('basket', basket({ ...money.basket, [op.id]: have - n }))
  }
  if (!n) return null
  money.keep('stalls', { day, n: { ...(money.stalls.day === day ? money.stalls.n : {}), [op.s]: before + n } })
  return { poi: money.earn(poi), n }
}
// op.k names the action. `null` or 0 as the answer: it did not happen. `strict` is the server,
// which believes neither the clock nor the place of the visitor.
export function act(money, op, { now = Date.now(), random = Math.random, guess = false, strict = false, pose, treat } = {}) {
  const book = finds('', money, random), g = money.data.guard, at = (x, z) => !strict || near(pose, x, z)
  const answer = () => {
    switch (op.k) {
      case 'work': {
        if (typeof op.w !== 'string' || !Object.hasOwn(works, op.w) || op.r == null || strict && now - (g.work ?? 0) < 4000) return nothing('work')
        const r = pay(money, op.w, op.r, now)
        if (r.poi) g.work = now
        return r
      }
      case 'look': return Number.isInteger(op.i) && op.i >= 0 && op.i < machines ? book.lookVending(op.i, op.where, now) : 0
      case 'pick': {
        const p = book.purse(now)
        return !!p && at(p.x, p.z) && book.pick(now)
      }
      case 'glint': return at(0, -14) ? book.takeGlint(now) : null
      case 'sea': {
        const c = book.sea(now).find(c => c.i === op.i)
        return c && at(c.x, c.z) ? book.takeSea(c.i, now) : 0
      }
      // These four are only known when the server has decided.
      case 'handIn': return guess ? null : book.handIn()
      case 'stroke': if (!guess && cats.includes(op.c)) book.stroke(op.c, now); return null
      case 'gift': return guess || !cats.includes(op.c) ? null : book.takeGift(op.c, now)
      case 'rummage': return guess ? null : rummage(money, book, op, now, { random, strict, pose })
      case 'sand': {
        const s = book.sand(now).find(s => s.i === op.i)
        if (!s || strict && (now - (g.sand ?? 0) < 500 || pose?.room !== 'sea' || pose.swim || Math.hypot(pose.x - s.x, pose.z - s.z) > 3)) return null
        g.sand = now
        return book.takeSand(op.i, now)
      }
      case 'cast': return guess ? null : cast(money, op, now, { random, strict, pose })
      case 'land': return guess ? null : land(money, op, now, { strict, pose })
      case 'skewer': case 'turn': case 'unskewer': case 'pull': return guess ? null : fire(money, op, now, { strict, pose })
      // A helping of what somebody else has grilled. Only the town knows of one.
      case 'taste': {
        if (guess || !treat) return null
        money.feed(fedFor(treat, treat.grade), now, fedMost)
        return { ...treat, fed: money.fed }
      }
      case 'letgo': return money.letGo(op.no)
      case 'tackle': return !strict || pose?.room === 'sea' && Math.hypot(pose.x - tackleAt.x, pose.z - tackleAt.z) < 5 ? money.tackle(op.w) : null
      case 'vend': return vend(money, op, now, { strict, pose })
      case 'errand': return errand(money, op, now, strict)
      case 'medals': {
        const poi = money.spend(op.poi)
        money.play(0, poi * medalsPerPoi)
        return poi
      }
      case 'play': {
        const stake = amount(op.in), win = amount(op.out)
        if (!(stake + win > 0) || stake > money.medals + win) return null
        const paid = strict ? believe(g, stake, win, now) : win
        return money.play(stake, paid) ? { cut: win - paid } : null
      }
      case 'greet': return money.greet()
      case 'put': return money.bank(1, op.poi, op.medals, now)
      case 'draw': return money.bank(-1, op.poi, op.medals, now)
      case 'coin': {
        if (!money.coin()) return null
        g.coin = now
        return { plays: money.plays }
      }
      // The claw moves on the page. The town sees to it that every prize was paid for and took its time.
      case 'prize': {
        if (!Array.isArray(op.ids) || op.ids.length > atOnce || strict && op.ids.length && now - (g.coin ?? 0) < 3500) return null
        return money.caught(op.ids)
      }
      case 'balls': return money.lend(op.poi)
      case 'trade': return money.trade()
      case 'sell': return money.sell()
      case 'treat': return money.treat()
      case 'board': {
        let odd = 0
        for (const mark of String(op.log ?? '').slice(0, 400)) if (!ball(money, mark, { draw: guess ? null : random, guard: strict ? g : null, now })) odd++
        return { odd }
      }
    }
    return null
  }
  const got = answer()
  money.settle()
  return got
}

// The deliveries between the residents. The book itself is the one of errands.js.
export const bookOf = money => stampBook({
  getItem: () => JSON.stringify(money.errand),
  setItem: (_, v) => money.keep('errand', { ...money.errand, ...JSON.parse(v) }),
}, '')
function errand(money, op, now, strict) {
  const book = bookOf(money), giving = !!book.active, q = book.active ?? errands[op.i]
  if (op.act === 'drop') { book.cancel(); return {} }
  if (!q || giving !== (op.act === 'give')) return null
  if (!giving) {
    if (!book.visit(q.from, now)) return null
    money.errand.since = now
    return { poi: 0 }
  }
  // Nobody walks through the town in a moment, and nobody carries letters all day long.
  if (strict && now - (money.errand.since ?? 0) < 3000) return null
  const day = Math.floor((now + 9 * 3600000) / 86400000), many = money.errand.day === day ? whole(money.errand.many) : 0
  book.visit(q.to, now)
  Object.assign(money.errand, { day, many: many + 1 })
  return { poi: many < deliveries ? money.earn(q.poi) : 0 }
}
