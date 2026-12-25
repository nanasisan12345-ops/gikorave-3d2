// The part of a purse that is worth ポイ: the ポイ themselves, pachinko balls and gold plates,
// and what has already been earned, found and delivered. The town server keeps the real one;
// a visitor's page holds a copy and runs the same rules, so it can show a result at once.
import { valid } from './pachinko.js'

export const ballsPerPoi = 25
export const plates = [{ id: 'large', name: '大', balls: 2500, poi: 100 }, { id: 'medium', name: '中', balls: 500, poi: 20 }, { id: 'small', name: '小', balls: 125, poi: 5 }]
export const platesFor = balls => plates.map(p => { const n = Math.floor(balls / p.balls); balls -= n * p.balls; return n })
export const firstBalls = 125, firstPoi = 50, movedMost = 500
// From one visitor to another: at once, and on one day (given and received each).
export const handMost = 500, dayMost = 1000
export const limit = 99999999
export const whole = (v, top = limit) => Number.isSafeInteger(v) && v > 0 ? Math.min(v, top) : 0
const object = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null

export function read(saved) {
  return {
    n: whole(saved?.n), seed: typeof saved?.seed === 'string' ? saved.seed : '',
    // `tied` can be spent but not handed on: what somebody began with or brought along.
    poi: whole(saved?.poi), tied: whole(saved?.tied),
    balls: whole(saved?.balls), koban: Object.fromEntries(plates.map(p => [p.id, whole(saved?.koban?.[p.id])])), handful: !!saved?.handful,
    pachi: object(saved?.pachi), days: object(saved?.days) ?? {}, finds: object(saved?.finds) ?? {}, errand: object(saved?.errand) ?? {},
    hands: object(saved?.hands) ?? {}, guard: object(saved?.guard) ?? {},
  }
}
export function account(saved) {
  const s = read(saved)
  const worth = () => s.poi + Math.ceil(s.balls / ballsPerPoi) + plates.reduce((n, p) => n + s.koban[p.id] * p.poi, 0)
  return {
    data: s,
    adopt: other => Object.assign(s, read(other)),
    get poi() { return s.poi },
    get balls() { return s.balls },
    get koban() { return s.koban },
    get kobans() { return plates.reduce((n, p) => n + s.koban[p.id], 0) },
    get pachi() { return s.pachi },
    get days() { return s.days },
    get finds() { return s.finds },
    get errand() { return s.errand },
    get seed() { return s.seed },
    // What may go into other hands.
    get free() { return Math.max(0, s.poi - s.tied) },
    // Money that is gone was the tied money first.
    settle() { s.tied = Math.min(s.tied, worth()) },
    save() {},
    keep(what, value) { s[what] = value },
    earn(n) {
      s.poi = Math.min(limit, s.poi + whole(n))
      return whole(n)
    },
    spend(n) {
      if (!whole(n) || n > s.poi) return 0
      s.poi -= n
      s.tied = Math.max(0, s.tied - n)
      return n
    },
    give(n) {
      if (!whole(n) || n > this.free) return 0
      s.poi -= n
      return n
    },
    lend(poi) {
      if (!whole(poi) || poi > s.poi) return 0
      s.poi -= poi
      s.balls = Math.min(limit, s.balls + poi * ballsPerPoi)
      return poi * ballsPerPoi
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
      if (s.handful || s.balls || s.poi >= 5) return 0
      s.handful = true
      s.balls = firstBalls
      return firstBalls
    },
  }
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
    d.pachi = was.pachi && { ...valid(was.pachi), holds: [] }
    d.days = { date: String(was.days.date ?? '').slice(0, 10), done: Object.fromEntries(Object.entries(object(was.days.done) ?? {}).slice(0, 20).map(([k, v]) => [k.slice(0, 12), whole(v, 99)])) }
    const cats = Object.entries(object(was.finds.cats) ?? {}).slice(0, 4).filter(([k, v]) => k.length < 12 && Number.isFinite(v)).map(([k, v]) => [k, Math.max(v, now)])
    d.finds = { cats: Object.fromEntries(cats), ...(was.finds.carrying ? { carrying: 1 } : {}) }
    const { active, done } = was.errand
    d.errand = { active: Number.isInteger(active) ? active : -1, done: (Array.isArray(done) ? done : []).slice(0, 40).map(t => Number.isFinite(t) && t > 0 ? Math.min(t, now) : 0) }
  }
  d.tied = limit
  a.settle()
  return { money: a, moved: fresh ? 0 : d.poi }
}
