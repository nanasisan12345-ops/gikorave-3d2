// ポイ is the money of the town, medals are for the game hall only. Both stay on this
// device under the visitor's name. Every rate and reward that may be tuned is here.
export const medalsPerPoi = 10
export const exchanges = [1, 5, 10, 50]
const limit = 99999999
// Whoever plays a casino game for the first time wins easily, with something on top each time.
export const luck = [50, 100, 200, 400, 777]
export const welcome = 50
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
    gift: !!saved?.gift, table: saved?.table ?? null, field: Array.isArray(saved?.field) ? saved.field : null, voyage: saved?.voyage && typeof saved.voyage === 'object' ? saved.voyage : null, days: saved?.days && typeof saved.days === 'object' ? saved.days : {},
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
    get luck() { return state.luck },
    get days() { return state.days },
    save,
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
