// Small things that can turn up in the town. Nothing here is announced: whoever looks,
// finds. Time is cut into slices, and each slice decides by itself what lies where, so
// the same visitor sees the same things until they are taken. No drawing in this file.
import { which } from './trinkets.js'
import { pieces, sands, washed } from './shells.js'

const minute = 60000
export const slices = { vending: 40 * minute, purse: 25 * minute, fountain: 20 * minute, sea: 12 * minute, nook: 45 * minute, sand: 30 * minute }
// `nook`: something is there at all. Of that, the last two shares are an odd little thing and
// a sum that somebody must have hidden.
export const odds = { vending: .24, purse: .42, fountain: .36, sea: .5, rich: .07, nook: .24, medals: .3, thing: .055, hoard: .02, sand: .85 }
// Beside benches, shops and lamps, never in the middle of a path.
export const pursePlaces = [[-3.9, 20.4], [3.8, 24.6], [-9.8, 25.8], [-24.6, 25.4], [-31.4, 11.7], [-23.5, -8.6], [-31.5, -15.8], [-9.6, -29.4], [5.6, -26.9], [1.9, -20.6], [-5.4, -7.4], [-3.7, 14.4], [-13.8, 44.2], [-3.6, 39.6]]
export const seaPlaces = [[37.6, 31.4], [40.8, 35.6], [44.6, 31.8], [47.4, 38.2], [51.2, 33.4], [45.8, 44.6], [55.6, 41.2], [39.4, 46.8], [50.4, 48.6], [60.2, 35.8]]
export const glintPlaces = [[1.32, .5], [-.4, 1.42], [-1.36, -.42], [.62, -1.3], [1.1, -1.05], [-1.2, .96]]

function hash(...parts) {
  let h = 2166136261
  for (const c of parts.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h = Math.imul(h ^ h >>> 15, 2246822507)
  h = Math.imul(h ^ h >>> 13, 3266489909)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}
const between = (v, a, b) => a + Math.floor(v * (b - a + 1))

export function finds(name, wallet, random = Math.random) {
  // Looked up each time: the town may have sent a newer purse in the meantime.
  const book = () => { const b = wallet.finds; b.taken ??= {}; b.cats ??= {}; return b }
  const clock = () => wallet.now?.() ?? Date.now()
  const slice = (kind, now) => Math.floor(now / slices[kind])
  const free = (kind, i, now) => book().taken[kind + i] !== slice(kind, now)
  const roll = (kind, i, now, what = '') => hash(wallet.seed || name, kind, i, slice(kind, now), what)
  function take(kind, i, now) {
    book().taken[kind + i] = slice(kind, now)
    wallet.save()
  }
  const there = (kind, i, now) => roll(kind, i, now) < odds[kind] && free(kind, i, now)
  const coins = v => v > .96 ? 10 : between(v / .96, 1, 3)
  return {
    // A coin in the change cup or in the gap below the machine.
    vending(i, now = clock()) {
      return there('vending', i, now) ? { where: roll('vending', i, now, 'where') < .5 ? 'cup' : 'gap', poi: coins(roll('vending', i, now, 'sum')) } : null
    },
    lookVending(i, where, now = clock()) {
      const coin = this.vending(i, now)
      if (coin?.where !== where) return 0
      take('vending', i, now)
      return wallet.earn(coin.poi)
    },
    // On a shelf, in a jar, under a bench: most of the time nothing at all.
    nook(i, now = clock()) {
      if (!there('nook', i, now)) return null
      const v = roll('nook', i, now, 'what'), sum = roll('nook', i, now, 'sum')
      if (v < odds.hoard) return { poi: between(sum, 3, 8) * 10 }
      if (v < odds.hoard + odds.thing) return { thing: which(sum) }
      if (v < odds.hoard + odds.thing + odds.medals) return { medals: between(sum, 3, 12) }
      return { poi: between(sum, 1, 3) }
    },
    seen: (i, now = clock()) => !free('nook', i, now),
    // Whatever was there is gone, and so is what was written down about earlier times.
    takeNook(i, now = clock()) {
      const got = this.nook(i, now), { taken } = book()
      for (const k of Object.keys(taken)) if (k.startsWith('nook') && taken[k] !== slice('nook', now)) delete taken[k]
      take('nook', i, now)
      if (got?.poi) wallet.earn(got.poi)
      if (got?.medals) wallet.play(0, got.medals)
      if (got?.thing) wallet.pocket(got.thing)
      return got
    },
    // Somebody's purse. It has to be carried to the police box.
    purse(now = clock()) {
      if (book().carrying || !there('purse', 0, now)) return null
      const [x, z] = pursePlaces[Math.floor(roll('purse', 0, now, 'place') * pursePlaces.length)]
      return { x, z }
    },
    pick(now = clock()) {
      if (!this.purse(now)) return false
      book().carrying = roll('purse', 0, now, 'owner') < odds.rich ? 2 : 1
      take('purse', 0, now)
      return true
    },
    get carrying() { return !!book().carrying },
    handIn() {
      if (!book().carrying) return null
      const rich = book().carrying === 2
      book().carrying = 0
      return { rich, poi: wallet.earn(rich ? between(random(), 20, 50) * 10 : between(random(), 5, 15)) }
    },
    glint(now = clock()) {
      if (!there('fountain', 0, now)) return null
      const [x, z] = glintPlaces[Math.floor(roll('fountain', 0, now, 'place') * glintPlaces.length)]
      const ring = roll('fountain', 0, now, 'ring') < .06
      return { x, z, ring, poi: ring ? 40 : coins(roll('fountain', 0, now, 'sum')) }
    },
    takeGlint(now = clock()) {
      const glint = this.glint(now)
      if (!glint) return null
      take('fountain', 0, now)
      return { ...glint, poi: wallet.earn(glint.poi) }
    },
    sea(now = clock()) {
      const list = []
      for (let i = 0; i < 3; i++) {
        if (!there('sea', i, now)) continue
        // Three groups of places, so two coins never share one.
        const pool = seaPlaces.filter((_, j) => j % 3 === i), [x, z] = pool[Math.floor(roll('sea', i, now, 'place') * pool.length)]
        list.push({ i, x, z, poi: between(roll('sea', i, now, 'sum'), 2, 6) })
      }
      return list
    },
    takeSea(i, now = clock()) {
      if (!there('sea', i, now)) return 0
      const poi = between(roll('sea', i, now, 'sum'), 2, 6)
      take('sea', i, now)
      return wallet.earn(poi)
    },
    // Left on the beach by the tide.
    sand(now = clock()) {
      const list = []
      for (let i = 0; i < pieces; i++) {
        if (!there('sand', i, now)) continue
        const pool = sands.filter((_, j) => j % pieces === i), [x, z] = pool[Math.floor(roll('sand', i, now, 'place') * pool.length)]
        list.push({ i, x, z, id: washed(roll('sand', i, now, 'what')), turn: roll('sand', i, now, 'turn') * 6.28 })
      }
      return list
    },
    takeSand(i, now = clock()) {
      const got = this.sand(now).find(s => s.i === i)
      if (!got) return null
      take('sand', i, now)
      wallet.gather(got.id)
      return { id: got.id }
    },
    // A cat remembers being stroked and brings something half a day to three days later.
    stroke(kind, now = clock()) {
      if (book().cats[kind]) return
      book().cats[kind] = now + between(random(), 12 * 60, 72 * 60) * minute
      wallet.save()
    },
    gift: (kind, now = clock()) => !!book().cats[kind] && now >= book().cats[kind],
    takeGift(kind, now = clock()) {
      if (!this.gift(kind, now)) return null
      delete book().cats[kind]
      const v = random(), what = ['きれいな石', 'ぴかぴかのボタン', '海のガラス', '小さな鈴', 'まるい木の実'][between(random(), 0, 4)]
      return { what, poi: wallet.earn(v > .9 ? 30 : between(v / .9, 5, 15)) }
    },
  }
}
