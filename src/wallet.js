// ポイ is the money of the town, medals are for the game hall only. Both stay on this
// device under the visitor's name. Every rate and reward that may be tuned is here.
export const medalsPerPoi = 10
export const exchanges = [1, 5, 10, 50]
const limit = 99999999
const whole = v => Number.isSafeInteger(v) && v > 0 ? Math.min(v, limit) : 0

export function purse(storage, name) {
  const key = 'gikorave.wallet.v1.' + name
  let saved
  try { saved = JSON.parse(storage.getItem(key)) } catch {}
  const state = {
    poi: whole(saved?.poi), medals: whole(saved?.medals), best: whole(saved?.best),
    slot: saved?.slot && typeof saved.slot === 'object' ? saved.slot : null,
    finds: saved?.finds && typeof saved.finds === 'object' ? saved.finds : {},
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
