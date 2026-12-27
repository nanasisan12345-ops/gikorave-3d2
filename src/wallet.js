// ポイ is the money of the town, medals are for the game hall only. Both live in account.js and are
// decided by the town server; how far somebody has come in a game stays on this device under the
// visitor's name. Every rate and reward that may be tuned is here or there.
import { account, medalsPerPoi, whole } from './account.js'
import { act, ball } from './ledger.js'
export { ballsPerPoi, firstBalls, firstPoi, medalsPerPoi, plates, platesFor, welcome } from './account.js'
export const exchanges = [1, 5, 10, 50]
// Pachinko balls are lent for ポイ and only go back as prizes: small gold plates, which a
// shop in the street buys. Bought and sold at the same rate; what is left over stays as balls.
export const lending = [1, 5, 10, 20]
// Whoever plays a casino game for the first time wins easily, with something on top each time.
export const luck = [50, 100, 200, 400, 777]
// Somebody who comes to the town for the first time: once on this device, whatever the name, and
// not those who have already left a trace here.
const been = 'gikorave.been.v1', trace = /^gikorave(-3d2:visits|\.(been|bank|wallet|stamps|reversi|shogi|myNotes|music)\b)/
export function newcomer(storage) {
  try { return !Array.from({ length: storage.length }, (_, i) => storage.key(i)).some(k => trace.test(k)) } catch { return true }
}
export function arrived(storage) {
  try { storage.setItem(been, '1') } catch {}
}

const pair = v => ({ in: whole(v?.in), out: whole(v?.out) })
export function purse(storage, name) {
  const key = 'gikorave.wallet.v1.' + name
  let saved, stamps
  try { saved = JSON.parse(storage.getItem(key)) } catch {}
  // Deliveries used to be written down in a book of their own.
  if (!saved?.errand) try { stamps = JSON.parse(storage.getItem('gikorave.stamps.v1.' + name)) } catch {}
  const money = account({ ...saved, errand: saved?.errand ?? stamps })
  const state = {
    best: whole(saved?.best),
    slot: saved?.slot && typeof saved.slot === 'object' ? saved.slot : null,
    luck: saved?.luck && typeof saved.luck.game === 'string' ? { game: saved.luck.game, left: Math.min(luck.length, whole(saved.luck.left)) } : null,
    table: saved?.table ?? null, field: Array.isArray(saved?.field) ? saved.field : null, voyage: saved?.voyage && typeof saved.voyage === 'object' ? saved.voyage : null,
    darts: { best: whole(saved?.darts?.best) }, bowl: { best: Math.min(300, whole(saved?.bowl?.best)) }, beat: saved?.beat && typeof saved.beat === 'object' ? saved.beat : null, bonus: saved?.bonus && typeof saved.bonus === 'object' ? saved.bonus : null,
    tilt: saved?.tilt && typeof saved.tilt === 'object' ? saved.tilt : null,
    retro: saved?.retro && typeof saved.retro === 'object' ? saved.retro : null,
    // How the plush balls lie in the crane.
    crane: saved?.crane && typeof saved.crane === 'object' ? saved.crane : null,
    // How the handle of the pachinko machine was left.
    grip: [saved?.grip, saved?.pachi?.power, .4].find(v => typeof v === 'number' && v >= 0 && v <= 1),
  }
  // Rounds the town has not heard of yet are kept too, for a page that is closed on the way.
  function save() {
    try { storage.setItem(key, JSON.stringify({ ...money.data, ...state, owed: line?.owed })) } catch {}
  }
  // With a line to the town every action goes through it. Without one (in the tests) it is
  // settled right here.
  let line = null
  function run(op) {
    const got = line ? line.run(op) : act(money, op)
    save()
    return got
  }
  // The round is over: what was staked and what came back. Stakes need the purse to be here.
  function round(stake, win) {
    if (stake > money.medals || stake && line && !line.awake()) return false
    if (stake || win) line ? line.play(stake, win) : act(money, { k: 'play', in: stake, out: win })
    state.best = Math.max(state.best, win)
    return true
  }
  return {
    money, save, run,
    owed: { ...pair(saved?.owed), sent: (Array.isArray(saved?.owed?.sent) ? saved.owed.sent : []).slice(-20).map(s => ({ n: whole(s?.n), ...pair(s) })) },
    connect(l) { line = l },
    get online() { return !line || line.live },
    now: () => line ? line.now() : Date.now(),
    // The answer of the town itself, for what nobody can know before.
    ask: op => line ? line.ask(op) : Promise.resolve(run(op)),
    board: mark => line ? line.board(mark) : ball(money, mark),
    rest() { line?.flush(true); save() },
    get poi() { return money.poi },
    get free() { return money.free },
    // The keeper's: never empty, and with a list of what was given away.
    get endless() { return money.endless },
    get gave() { return money.data.gave },
    get medals() { return money.medals },
    // What the bank keeps, and the last lines of its passbook.
    get safe() { return money.safe },
    get book() { return money.book },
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
    get crane() { return state.crane },
    // Won from the crane: how many of each. Kept by the town, like the money.
    get prizes() { return money.prizes },
    get plays() { return money.plays },
    // Odd little things found in the corners of the town.
    get trinkets() { return money.trinkets },
    // Fishing, and what was picked up on the beach.
    get creel() { return money.creel },
    get log() { return money.log },
    get rod() { return money.rod },
    get bait() { return money.bait },
    get grilled() { return money.grilled },
    get fed() { return money.fed },
    get basket() { return money.basket },
    get gathered() { return money.gathered },
    get stalls() { return money.stalls },
    // Made of finds, asked for by the residents, ordered by the photo studio.
    get crafts() { return money.crafts },
    get favors() { return money.favors },
    get film() { return money.film },
    get album() { return money.album },
    // From the hackers' den; the best results on its old machine stay on this device.
    get den() { return money.den },
    get retro() { return state.retro },
    coin: () => run({ k: 'coin' }),
    caught: ids => run({ k: 'prize', ids }),
    get days() { return money.days },
    // The best result at the dartboard of Bar 774.
    get darts() { return state.darts },
    get bowl() { return state.bowl },
    // The best result of every song and level of GIKO BEAT.
    get beat() { return state.beat },
    get grip() { return state.grip },
    get balls() { return money.balls },
    get koban() { return money.koban },
    get kobans() { return money.kobans },
    get pachi() { return money.pachi },
    get hall() { return money.hall },
    lend: poi => run({ k: 'balls', poi }) ?? 0,
    trade: () => run({ k: 'trade' }),
    sell: () => run({ k: 'sell' }) ?? 0,
    treat: () => run({ k: 'treat' }) ?? 0,
    work: (w, r) => run({ k: 'work', w, r }),
    // Only for a purse without a line; the town server does not know this action.
    earn(n) { const got = money.earn(n); save(); return got },
    exchange: poi => (run({ k: 'medals', poi }) ?? 0) * medalsPerPoi,
    // Any other game: stake and win, and what has to be kept to go on after a break.
    play(stake, win, table) {
      if (!round(stake, win)) return false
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
      const more = luck[luck.length - state.luck.left--], { best } = state
      round(0, more)
      state.best = best
      save()
      return more
    },
    greet: () => line && !line.live ? 0 : run({ k: 'greet' }) ?? 0,
    // One spin: the stake leaves and the win arrives together, so closing the page
    // while the reels are turning loses nothing.
    settle(stake, win, slot) {
      if (!round(stake, win)) return false
      state.slot = slot
      save()
      return true
    },
  }
}
