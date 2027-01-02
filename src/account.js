// The part of a purse that is worth ポイ: the ポイ themselves, pachinko balls and gold plates,
// and what has already been earned, found and delivered. The town server keeps the real one;
// a visitor's page holds a copy and runs the same rules, so it can show a result at once.
import { models, valid } from './pachinko.js'
import { craneFee, openGames, prizeIds, shelf } from './prizes.js'
import { pouch } from './trinkets.js'
import { baitMost, baits, creelMost, fish, fishOf, rods } from './fish.js'
import { basket } from './shells.js'
import { craftMost, made } from './crafts.js'
import { album, film } from './studio-jobs.js'
import { denOf } from './den-plan.js'

export const ballsPerPoi = 25
export const plates = [{ id: 'large', name: '大', balls: 2500, poi: 100 }, { id: 'medium', name: '中', balls: 500, poi: 20 }, { id: 'small', name: '小', balls: 125, poi: 5 }]
export const platesFor = balls => plates.map(p => { const n = Math.floor(balls / p.balls); balls -= n * p.balls; return n })
export const firstBalls = 125, firstPoi = 50, movedMost = 500
// From one visitor to another: at once, and on one day (given and received each).
export const handMost = 500, dayMost = 1000
export const limit = 99999999
// The keeper of the town has a purse that never empties, and may give away this much at once: not
// a limit of generosity, only of slips of the finger. `endless` stands for what cannot be counted.
export const endless = limit + 1, giftMost = 100000, giftLines = 30
export const poiText = n => n > limit ? '∞' : n.toLocaleString('ja-JP')
// Medals are for the game hall only and never become ポイ again. Those a page had kept by itself
// come along once; nobody can check them, so there is a limit here too.
export const medalsPerPoi = 10, welcome = 50, movedMedals = 100000
// The bank writes the last of these into the passbook.
export const bookLines = 12
export const whole = (v, top = limit) => Number.isSafeInteger(v) && v > 0 ? Math.min(v, top) : 0
// Nothing, or a whole number; anything else is no amount at all.
export const amount = v => v === undefined || v === 0 ? 0 : whole(v) || NaN
// The three pachinko machines each keep how far somebody has come; `hall` is the one in front of
// which they sit. The first name is older than the other machines.
const halls = ['pachi', 'pachi2', 'pachi3']
const object = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null

// The fish in the creel, each with a number of its own, and the book: how many of each kind so far,
// and the longest one.
const creel = v => (Array.isArray(v) ? v : []).filter(f => whole(f?.no) && fishOf(f.id) && f.cm > 0 && f.cm < 1000).slice(-creelMost).map(({ no, id, cm }) => ({ no, id, cm }))
const log = v => Object.fromEntries(fish.map(f => [f.id, { n: whole(v?.[f.id]?.n), cm: Number.isFinite(v?.[f.id]?.cm) ? v[f.id].cm : 0 }]).filter(([, l]) => l.n))
const grilled = v => Object.fromEntries(fish.map(f => [f.id, { n: whole(v?.[f.id]?.n), best: Math.min(2, whole(v?.[f.id]?.best)) }]).filter(([, l]) => l.n))
export function read(saved) {
  return {
    n: whole(saved?.n), seed: typeof saved?.seed === 'string' ? saved.seed : '',
    // `tied` can be spent but not handed on: what somebody began with or brought along.
    poi: whole(saved?.poi), tied: whole(saved?.tied),
    balls: whole(saved?.balls), koban: Object.fromEntries(plates.map(p => [p.id, whole(saved?.koban?.[p.id])])), handful: !!saved?.handful,
    pachi: object(saved?.pachi), pachi2: object(saved?.pachi2), pachi3: object(saved?.pachi3), hall: whole(saved?.hall, 2), days: object(saved?.days) ?? {}, finds: object(saved?.finds) ?? {}, errand: object(saved?.errand) ?? {},
    hands: object(saved?.hands) ?? {}, guard: object(saved?.guard) ?? {},
    // `cased`: the medals of the old page have been brought along. `gift`: the first few were given.
    medals: whole(saved?.medals), cased: !!saved?.cased, gift: !!saved?.gift,
    safe: { poi: whole(saved?.safe?.poi), medals: whole(saved?.safe?.medals) }, book: (Array.isArray(saved?.book) ? saved.book : []).slice(-bookLines),
    // Won from the crane, and games of it that are paid but not over.
    prizes: shelf(saved?.prizes), plays: whole(saved?.plays, openGames),
    // Odd little things found in corners.
    trinkets: pouch(saved?.trinkets),
    // Fishing and what lay on the beach. `gathered`: everything ever picked up, for the book.
    creel: creel(saved?.creel), log: log(saved?.log), fishNo: whole(saved?.fishNo), rod: whole(saved?.rod, rods.length - 1),
    bait: Object.fromEntries(baits.filter(b => b.poi).map(b => [b.id, whole(saved?.bait?.[b.id], baitMost)])),
    // Grilled at the hearth: how many of each and how well at best. `fed`: until when a warm meal lasts.
    grilled: grilled(saved?.grilled), fed: Number.isFinite(saved?.fed) && saved.fed > 0 ? saved.fed : 0,
    // Made of finds. Favors for the residents, and the orders of the photo studio.
    crafts: made(saved?.crafts), craftNo: whole(saved?.craftNo), favors: object(saved?.favors) ?? {}, film: film(saved?.film), album: album(saved?.album),
    basket: basket(saved?.basket), gathered: basket(saved?.gathered), stalls: object(saved?.stalls) ?? {},
    // Cartridges and files of the hackers' den, and the day its chest was last opened.
    den: denOf(saved?.den),
    // The purse of the keeper, what was given out of it, and what somebody else was given by the
    // keeper so far (a ranking can leave that out). On the server `keeper` names the key it was
    // opened with; the page is only told that it is so.
    keeper: saved?.keeper || false, gave: (Array.isArray(saved?.gave) ? saved.gave : []).slice(-giftLines), gifted: whole(saved?.gifted),
    // Whether it opens the room of the keeper: only told to the page, the town looks it up (worker/keep.js).
    way: !!saved?.way,
    // Who may open this purse, and the password that lets another device in. Only on the server.
    word: object(saved?.word), keys: (Array.isArray(saved?.keys) ? saved.keys : []).filter(k => typeof k === 'string'),
  }
}
export function account(saved) {
  const s = read(saved)
  const worth = () => s.poi + s.safe.poi + Math.ceil(s.balls / ballsPerPoi) + plates.reduce((n, p) => n + s.koban[p.id] * p.poi, 0)
  return {
    data: s,
    adopt: other => Object.assign(s, read(other)),
    get endless() { return !!s.keeper },
    get poi() { return s.keeper ? endless : s.poi },
    get balls() { return s.balls },
    get koban() { return s.koban },
    get kobans() { return plates.reduce((n, p) => n + s.koban[p.id], 0) },
    get hall() { return s.hall },
    get pachi() { return s[halls[s.hall]] },
    get days() { return s.days },
    get finds() { return s.finds },
    get errand() { return s.errand },
    get seed() { return s.seed },
    get medals() { return s.medals },
    get safe() { return s.safe },
    get book() { return s.book },
    get prizes() { return s.prizes },
    get plays() { return s.plays },
    get trinkets() { return s.trinkets },
    // What may go into other hands.
    get free() { return s.keeper ? giftMost : Math.max(0, s.poi - s.tied) },
    // Money that is gone was the tied money first.
    settle() { s.tied = Math.min(s.tied, worth()) },
    save() {},
    keep(what, value) { s[what === 'pachi' ? halls[s.hall] : what] = value },
    earn(n) {
      s.poi = Math.min(limit, s.poi + whole(n))
      return whole(n)
    },
    spend(n) {
      if (!whole(n) || n > this.poi) return 0
      if (s.keeper) return n
      s.poi -= n
      s.tied = Math.max(0, s.tied - n)
      return n
    },
    give(n) {
      if (!whole(n) || n > this.free) return 0
      if (!s.keeper) s.poi -= n
      return n
    },
    lend(poi) {
      if (!whole(poi) || poi > this.poi) return 0
      if (!s.keeper) s.poi -= poi
      s.balls = Math.min(limit, s.balls + poi * ballsPerPoi)
      return poi * ballsPerPoi
    },
    // Medals staked and won, of one round or of a few seconds together.
    play(stake, win) {
      if (stake > s.medals + win) return false
      s.medals = Math.min(limit, s.medals - stake + win)
      return true
    },
    // A few medals to begin with, once, for somebody who has nothing to play with.
    greet() {
      if (s.gift || s.medals >= welcome || this.poi * medalsPerPoi >= welcome) return 0
      s.gift = true
      s.medals += welcome
      return welcome
    },
    // A game of the crane is paid before it begins, and brings something at its end or not.
    coin() {
      if (s.plays >= openGames || s.medals < craneFee) return false
      s.medals -= craneFee
      s.plays++
      return true
    },
    caught(ids) {
      if (!s.plays || !ids.every(id => prizeIds.includes(id))) return null
      s.plays--
      const fresh = ids.filter((id, i) => !s.prizes[id] && ids.indexOf(id) === i)
      for (const id of ids) s.prizes = shelf({ ...s.prizes, [id]: (s.prizes[id] ?? 0) + 1 })
      return { fresh }
    },
    get creel() { return s.creel },
    get log() { return s.log },
    get rod() { return s.rod },
    get bait() { return s.bait },
    get grilled() { return s.grilled },
    get fed() { return s.fed },
    // Eaten by the fire: `until` never shortens a better meal.
    grill(id, best) {
      const was = s.grilled[id]
      s.grilled = { ...s.grilled, [id]: { n: (was?.n ?? 0) + 1, best: Math.max(was?.best ?? 0, best) } }
      return { first: !was, better: best === 2 && was?.best !== 2 }
    },
    feed(ms, now, most) { if (ms) s.fed = Math.min(now + most, Math.max(s.fed, now) + ms) },
    get crafts() { return s.crafts },
    get favors() { return s.favors },
    get film() { return s.film },
    get album() { return s.album },
    get den() { return s.den },
    make(id, stars) {
      const c = { no: ++s.craftNo, id, stars }
      s.crafts = [...s.crafts, c].slice(-craftMost)
      return c
    },
    part(no) {
      const c = s.crafts.find(c => c.no === no)
      if (c) s.crafts = s.crafts.filter(o => o !== c)
      return c ?? null
    },
    use(id, n) { s.basket = basket({ ...s.basket, [id]: (s.basket[id] ?? 0) - n }) },
    get basket() { return s.basket },
    get gathered() { return s.gathered },
    get stalls() { return s.stalls },
    gather(id) {
      s.basket = basket({ ...s.basket, [id]: (s.basket[id] ?? 0) + 1 })
      s.gathered = basket({ ...s.gathered, [id]: (s.gathered[id] ?? 0) + 1 })
    },
    // A fish that was landed: into the creel, and into the book.
    land(id, cm) {
      const was = s.log[id], no = ++s.fishNo
      s.creel = [...s.creel, { no, id, cm }].slice(-creelMost)
      s.log = { ...s.log, [id]: { n: (was?.n ?? 0) + 1, cm: Math.max(was?.cm ?? 0, cm) } }
      return { no, id, cm, first: !was, best: !!was && cm > was.cm }
    },
    letGo(no) {
      const f = s.creel.find(f => f.no === no)
      if (f) s.creel = s.creel.filter(o => o !== f)
      return f ?? null
    },
    // Rods are bought one after the other, bait by the handful.
    tackle(what) {
      const next = s.rod + 1, b = baits.find(b => b.id === what && b.poi)
      if (what === 'rod') return next < rods.length && this.spend(rods[next].poi) ? { rod: s.rod = next } : null
      if (!b || s.bait[b.id] + b.many > baitMost || !this.spend(b.poi)) return null
      s.bait = { ...s.bait, [b.id]: s.bait[b.id] + b.many }
      return { bait: b.id }
    },
    pocket(id) { s.trinkets = pouch({ ...s.trinkets, [id]: (s.trinkets[id] ?? 0) + 1 }) },
    // Between the purse and the bank: into it with 1, out of it with -1. All of it or nothing.
    bank(way, poi, medals, at) {
      const p = amount(poi), m = amount(medals), [from, to] = way > 0 ? [s, s.safe] : [s.safe, s]
      if (!(p + m > 0) || p > (way > 0 ? this.poi : from.poi) || m > from.medals || to.poi + p > limit || to.medals + m > limit) return null
      if (way < 0 || !s.keeper) from.poi -= p
      to.poi += p
      from.medals -= m
      to.medals += m
      const line = { at, way, poi: p, medals: m, left: { ...s.safe } }
      s.book = [...s.book, line].slice(-bookLines)
      return line
    },
    // Balls that leave the tray and balls that come back.
    roll(out, back) {
      if (out > s.balls) return false
      s.balls = Math.min(limit, s.balls - out + back)
      return true
    },
    // Balls into plates, the largest first.
    trade() {
      const got = platesFor(s.balls)
      plates.forEach((p, i) => { s.balls -= got[i] * p.balls; s.koban[p.id] = Math.min(limit, s.koban[p.id] + got[i]) })
      return got
    },
    sell() {
      const poi = plates.reduce((n, p) => n + s.koban[p.id] * p.poi, 0)
      for (const p of plates) s.koban[p.id] = 0
      return this.earn(poi)
    },
    // A handful to begin with, once, for somebody who could not even borrow any.
    treat() {
      if (s.handful || s.balls || this.poi >= 5) return 0
      s.handful = true
      s.balls = firstBalls
      return firstBalls
    },
  }
}

// The medals of an old page, once.
export function bringMedals(money, old) {
  const d = money.data
  if (d.cased || !Number.isInteger(old?.medals)) return false
  Object.assign(d, { cased: true, gift: d.gift || !!old.gift, medals: whole(old.medals, movedMedals) })
  return true
}

// The first purse on the server. A newcomer gets a little to begin with; whoever has played
// before brings along what the old page kept, up to a limit: nobody can check those figures.
export function opened({ fresh, old } = {}, seed = '', now = Date.now()) {
  const was = read(old), a = account({ seed }), d = a.data
  if (fresh) a.earn(firstPoi)
  else {
    let room = movedMost
    d.poi = Math.min(room, was.poi)
    room -= d.poi
    for (const p of plates) {
      d.koban[p.id] = Math.min(was.koban[p.id], Math.floor(room / p.poi))
      room -= d.koban[p.id] * p.poi
    }
    d.balls = Math.min(was.balls, room * ballsPerPoi)
    d.handful = was.handful || was.balls > 0
    // A win under way is kept, balls that wait for their turn are not: those could be made up.
    d.pachi = was.pachi && { ...valid(was.pachi, models[0]), holds: [] }
    d.days = { date: String(was.days.date ?? '').slice(0, 10), done: Object.fromEntries(Object.entries(object(was.days.done) ?? {}).slice(0, 20).map(([k, v]) => [k.slice(0, 12), whole(v, 99)])) }
    const cats = Object.entries(object(was.finds.cats) ?? {}).slice(0, 4).filter(([k, v]) => k.length < 12 && Number.isFinite(v)).map(([k, v]) => [k, Math.max(v, now)])
    d.finds = { cats: Object.fromEntries(cats), ...(was.finds.carrying ? { carrying: 1 } : {}) }
    const { active, done } = was.errand
    d.errand = { active: Number.isInteger(active) ? active : -1, done: (Array.isArray(done) ? done : []).slice(0, 40).map(t => Number.isFinite(t) && t > 0 ? Math.min(t, now) : 0) }
  }
  bringMedals(a, old)
  d.tied = limit
  a.settle()
  return { money: a, moved: fresh ? 0 : d.poi }
}
