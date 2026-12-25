// ポイ is the money of the town, medals are for the game hall only. Both stay on this
// device under the visitor's name. Every rate and reward that may be tuned is here.
export const medalsPerPoi = 10
export const exchanges = [1, 5, 10, 50]
// Pachinko balls are lent for ポイ and only go back as prizes: small gold plates, which a
// shop in the street buys. Bought and sold at the same rate; what is left over stays as balls.
export const ballsPerPoi = 25
export const lending = [1, 5, 10, 20]
export const plates = [{ id: 'large', name: '大', balls: 2500, poi: 100 }, { id: 'medium', name: '中', balls: 500, poi: 20 }, { id: 'small', name: '小', balls: 125, poi: 5 }]
export const platesFor = balls => plates.map(p => { const n = Math.floor(balls / p.balls); balls -= n * p.balls; return n })
export const firstBalls = 125
const limit = 99999999
// Whoever plays a casino game for the first time wins easily, with something on top each time.
export const luck = [50, 100, 200, 400, 777]
export const welcome = 50
// ポイ for somebody who comes to the town for the first time: once on this device, whatever the
// name, and not for those who have already left a trace here.
export const firstPoi = 50
const been = 'gikorave.been.v1', trace = /^gikorave(-3d2:visits|\.(been|wallet|stamps|reversi|shogi|myNotes|music)\b)/
export function newcomer(storage) {
  try { return !Array.from({ length: storage.length }, (_, i) => storage.key(i)).some(k => trace.test(k)) } catch { return true }
}
export function welcomeGift(storage, wallet) {
  try { storage.setItem(been, '1') } catch {}
  return wallet.earn(firstPoi)
}
const whole = v => Number.isSafeInteger(v) && v > 0 ? Math.min(v, limit) : 0

export function purse(storage, name) {
  const key = 'gikorave.wallet.v1.' + name
  let saved
  try { saved = JSON.parse(storage.getItem(key)) } catch {}
  const state = {
    poi: whole(saved?.poi), medals: whole(saved?.medals), best: whole(saved?.best),
    slot: saved?.slot && typeof saved.slot === 'object' ? saved.slot : null,
    finds: saved?.finds && typeof saved.finds === 'object' ? saved.finds : {},
    luck: saved?.luck && typeof saved.luck.game === 'string' ? { game: saved.luck.game, left: Math.min(luck.length, whole(saved.luck.left)) } : null,
    balls: whole(saved?.balls), koban: Object.fromEntries(plates.map(p => [p.id, whole(saved?.koban?.[p.id])])), pachi: saved?.pachi && typeof saved.pachi === 'object' ? saved.pachi : null, handful: !!saved?.handful,
    gift: !!saved?.gift, table: saved?.table ?? null, field: Array.isArray(saved?.field) ? saved.field : null, voyage: saved?.voyage && typeof saved.voyage === 'object' ? saved.voyage : null, days: saved?.days && typeof saved.days === 'object' ? saved.days : {},
    darts: { best: whole(saved?.darts?.best) }, beat: saved?.beat && typeof saved.beat === 'object' ? saved.beat : null, bonus: saved?.bonus && typeof saved.bonus === 'object' ? saved.bonus : null,
  }
  function save() {
    try { storage.setItem(key, JSON.stringify(state)) } catch {}
  }
  return {
    get poi() { return state.poi },
    get medals() { return state.medals },
    get best() { return state.best },
    // Free spins that were left behind continue on the next visit.
    get slot() { return state.slot },
    get finds() { return state.finds },
    get table() { return state.table },
    get field() { return state.field },
    // How far the cat has come on its journey to the treasure islands.
    get voyage() { return state.voyage },
    // The bells of the medal pusher, and a bonus that was left half-way.
    get bonus() { return state.bonus },
    get luck() { return state.luck },
    get days() { return state.days },
    // The best result at the dartboard of Bar 774.
    get darts() { return state.darts },
    // The best result of every song and level of GIKO BEAT.
    get beat() { return state.beat },
    get balls() { return state.balls },
    get koban() { return state.koban },
    get kobans() { return plates.reduce((n, p) => n + state.koban[p.id], 0) },
    get pachi() { return state.pachi },
    save,
    lend(poi) {
      if (!whole(poi) || poi > state.poi) return 0
      state.poi -= poi
      state.balls = Math.min(limit, state.balls + poi * ballsPerPoi)
      save()
      return poi * ballsPerPoi
    },
    // Balls that leave the tray and balls that come back. Written down with the next change.
    roll(out, back) {
      if (out > state.balls) return false
      state.balls = Math.min(limit, state.balls - out + back)
      if (back > 1) save()
      return true
    },
    // Balls into plates, the largest first.
    trade() {
      const got = platesFor(state.balls)
      plates.forEach((p, i) => { state.balls -= got[i] * p.balls; state.koban[p.id] = Math.min(limit, state.koban[p.id] + got[i]) })
      save()
      return got
    },
    sell() {
      const poi = plates.reduce((n, p) => n + state.koban[p.id] * p.poi, 0)
      if (!poi) return 0
      for (const p of plates) state.koban[p.id] = 0
      state.poi = Math.min(limit, state.poi + poi)
      save()
      return poi
    },
    // A handful to begin with, once, for somebody who could not even borrow any.
    treat() {
      if (state.handful || state.balls || state.poi >= 5) return 0
      state.handful = true
      state.balls = firstBalls
      save()
      return firstBalls
    },
    earn(n) {
      state.poi = Math.min(limit, state.poi + whole(n))
      save()
      return whole(n)
    },
    exchange(poi) {
      if (!whole(poi) || poi > state.poi) return 0
      state.poi -= poi
      state.medals = Math.min(limit, state.medals + poi * medalsPerPoi)
      save()
      return poi * medalsPerPoi
    },
    // Any other game: stake and win, and what has to be kept to go on after a break.
    play(stake, win, table) {
      if (stake > state.medals) return false
      state.medals = Math.min(limit, state.medals - stake + win)
      state.best = Math.max(state.best, win)
      if (table !== undefined) state.table = table
      save()
      return true
    },
    keep(what, value) {
      state[what] = value
      save()
    },
    // How many lucky wins are left in this game. The first casino game played has them.
    beginner(game) {
      if (!state.luck) { state.luck = { game, left: luck.length }; save() }
      return state.luck.game === game ? state.luck.left : 0
    },
    prize(game) {
      if (state.luck?.game !== game || !state.luck.left) return 0
      const more = luck[luck.length - state.luck.left--]
      state.medals = Math.min(limit, state.medals + more)
      save()
      return more
    },
    // A few medals to begin with, once, for somebody who has nothing to play with.
    greet() {
      if (state.gift || state.medals >= welcome || state.poi * medalsPerPoi >= welcome) return 0
      state.gift = true
      state.medals += welcome
      save()
      return welcome
    },
    // One spin: the stake leaves and the win arrives together, so closing the page
    // while the reels are turning loses nothing.
    settle(stake, win, slot) {
      if (stake > state.medals) return false
      state.medals = Math.min(limit, state.medals - stake + win)
      state.best = Math.max(state.best, win)
      state.slot = slot
      save()
      return true
    },
  }
}
