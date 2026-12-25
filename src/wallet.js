// ポイ is the money of the town, medals are for the game hall only. What is worth ポイ lives in
// account.js and is decided by the town server; medals and everything about the games stay on this
// device under the visitor's name. Every rate and reward that may be tuned is here or there.
import { account, limit, whole } from './account.js'
import { act, ball } from './ledger.js'
export { ballsPerPoi, firstBalls, firstPoi, plates, platesFor } from './account.js'
export const medalsPerPoi = 10
export const exchanges = [1, 5, 10, 50]
// Pachinko balls are lent for ポイ and only go back as prizes: small gold plates, which a
// shop in the street buys. Bought and sold at the same rate; what is left over stays as balls.
export const lending = [1, 5, 10, 20]
// Whoever plays a casino game for the first time wins easily, with something on top each time.
export const luck = [50, 100, 200, 400, 777]
export const welcome = 50
// Somebody who comes to the town for the first time: once on this device, whatever the name, and
// not those who have already left a trace here.
const been = 'gikorave.been.v1', trace = /^gikorave(-3d2:visits|\.(been|bank|wallet|stamps|reversi|shogi|myNotes|music)\b)/
export function newcomer(storage) {
  try { return !Array.from({ length: storage.length }, (_, i) => storage.key(i)).some(k => trace.test(k)) } catch { return true }
}
export function arrived(storage) {
  try { storage.setItem(been, '1') } catch {}
}

export function purse(storage, name) {
  const key = 'gikorave.wallet.v1.' + name
  let saved, stamps
  try { saved = JSON.parse(storage.getItem(key)) } catch {}
  // Deliveries used to be written down in a book of their own.
  if (!saved?.errand) try { stamps = JSON.parse(storage.getItem('gikorave.stamps.v1.' + name)) } catch {}
  const money = account({ ...saved, errand: saved?.errand ?? stamps })
  const state = {
    medals: whole(saved?.medals), best: whole(saved?.best),
    slot: saved?.slot && typeof saved.slot === 'object' ? saved.slot : null,
    luck: saved?.luck && typeof saved.luck.game === 'string' ? { game: saved.luck.game, left: Math.min(luck.length, whole(saved.luck.left)) } : null,
    gift: !!saved?.gift, table: saved?.table ?? null, field: Array.isArray(saved?.field) ? saved.field : null, voyage: saved?.voyage && typeof saved.voyage === 'object' ? saved.voyage : null,
    darts: { best: whole(saved?.darts?.best) }, beat: saved?.beat && typeof saved.beat === 'object' ? saved.beat : null, bonus: saved?.bonus && typeof saved.bonus === 'object' ? saved.bonus : null,
    tilt: saved?.tilt && typeof saved.tilt === 'object' ? saved.tilt : null,
    // How the handle of the pachinko machine was left.
    grip: [saved?.grip, saved?.pachi?.power, .4].find(v => typeof v === 'number' && v >= 0 && v <= 1),
  }
  function save() {
    try { storage.setItem(key, JSON.stringify({ ...money.data, ...state })) } catch {}
  }
  // With a line to the town every action goes through it. Without one (in the tests) it is
  // settled right here.
  let line = null
  function run(op) {
    const got = line ? line.run(op) : act(money, op)
    save()
    return got
  }
  return {
    money, save, run,
    connect(l) { line = l },
    get online() { return !line || line.live },
    now: () => line ? line.now() : Date.now(),
    // The answer of the town itself, for what nobody can know before.
    ask: op => line ? line.ask(op) : Promise.resolve(run(op)),
    board: mark => line ? line.board(mark) : ball(money, mark),
    rest() { line?.flush(true); save() },
    // Medals for ポイ. A negative number takes them back when the town has refused.
    pour(poi) { state.medals = Math.max(0, Math.min(limit, state.medals + poi * medalsPerPoi)) },
    get poi() { return money.poi },
    get free() { return money.free },
    get medals() { return state.medals },
    get best() { return state.best },
    // Free spins that were left behind continue on the next visit.
    get slot() { return state.slot },
    get finds() { return money.finds },
    get errand() { return money.errand },
    get seed() { return money.seed },
    get table() { return state.table },
    get field() { return state.field },
    // How far the cat has come on its journey to the treasure islands.
    get voyage() { return state.voyage },
    // The bells of the medal pusher, and a bonus that was left half-way.
    get bonus() { return state.bonus },
    get tilt() { return state.tilt },
    get luck() { return state.luck },
    get days() { return money.days },
    // The best result at the dartboard of Bar 774.
    get darts() { return state.darts },
    // The best result of every song and level of GIKO BEAT.
    get beat() { return state.beat },
    get grip() { return state.grip },
    get balls() { return money.balls },
    get koban() { return money.koban },
    get kobans() { return money.kobans },
    get pachi() { return money.pachi },
    lend: poi => run({ k: 'balls', poi }) ?? 0,
    trade: () => run({ k: 'trade' }),
    sell: () => run({ k: 'sell' }) ?? 0,
    treat: () => run({ k: 'treat' }) ?? 0,
    work: (w, r) => run({ k: 'work', w, r }),
    // Only for a purse without a line; the town server does not know this action.
    earn(n) { const got = money.earn(n); save(); return got },
    exchange(poi) {
      const got = run({ k: 'medals', poi }) ?? 0
      if (!line) { this.pour(got); save() }
      return got * medalsPerPoi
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
      if (what in money.data) money.keep(what, value)
      else state[what] = value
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
      if (state.gift || state.medals >= welcome || money.poi * medalsPerPoi >= welcome) return 0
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
