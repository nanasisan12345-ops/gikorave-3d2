// Who in the town buys what comes out of the sea, for how much, and what each shop is looking
// for today. The same for everybody, worked out from the day; the town server uses the same rules.
import { fish, fishOf } from './fish.js'
import { drift, driftOf } from './shells.js'
import { craftOf, crafts, worth } from './crafts.js'

// `room` is the name of the shop on the server. `most`: pieces one visitor can sell there in a day.
export const buyers = [
  { shop: '金魚屋', room: 'door12', kind: 'fish', most: 6, says: 'きれいな子なら、水槽に迎えたいな', takes: { bera: 1.6, fugu: 1.5, hagi: 1.1, mebaru: .9, butterfly: 1.25, seahorse: 1.25 } },
  { shop: '風見亭', room: 'door29', kind: 'fish', most: 6, says: '定食にする魚を、いつも探しています', takes: { iwashi: 1.3, aji: 1.3, saba: 1.25, kasago: 1, karei: 1.2, madai: 1, buri: 1.2 } },
  { shop: '洋食ハトヤ', room: 'door5', kind: 'fish', most: 6, says: 'フライやムニエルに合う魚をください', takes: { aji: 1.1, kisu: 1.4, suzuki: 1.2, hirame: 1.25, kurodai: 1.1, ika: 1.05, madai: 1.15 } },
  { shop: '地下街居酒屋名無し', called: '居酒屋 名無し', room: 'door69', kind: 'fish', most: 6, says: '酒に合うやつなら、いい値をつけるよ', takes: { iwashi: 1.1, kasago: 1.3, mebaru: 1.25, hagi: 1.3, tako: 1.3, tachi: 1.25, ika: 1.2, buri: 1, kue: 1.1 } },
  { shop: '港の雑貨店', room: 'door36', kind: 'drift', most: 10, says: '貝の飾りやおみやげにします', takes: { white: 1, spiral: 1.2, scallop: 1.2, sakura: 1.2, cowrie: 1.2, star: 1.1, red: 1.1, nautilus: 1.15, pearl: 1.15 } },
  { shop: '花屋', room: 'door10', kind: 'drift', most: 10, says: '花と一緒に飾れるものを探しています', takes: { wood: 1.4, green: 1.1, blue: 1.15, white: 1, urchin: 1.2, sakura: 1, float: 1 } },
  { shop: '白波', room: 'door21', kind: 'drift', most: 10, says: '海の匂いがするものなら、うちの壁に飾るよ', takes: { wood: 1.1, star: 1.3, scallop: 1, green: 1.2, blue: 1, float: 1.25, red: 1, nautilus: 1 } },
  { shop: '写真館', room: 'door4', kind: 'craft', most: 3, says: '手づくりの写真立てなら、すぐ使わせてもらうよ', takes: { frame: 1.3, earring: 1.05, mobile: 1, pendant: 1 } },
  { shop: 'ミズイロ', room: 'door16', kind: 'craft', most: 4, says: '海の色のものを、窓辺にならべたいんです', takes: { bracelet: 1.2, earring: 1.2, lamp: 1.1, pendant: 1.15, chime: 1 } },
  { shop: '波音カフェ', room: 'door35', kind: 'craft', most: 4, says: 'テラスに似合うものを、探しています', takes: { chime: 1.2, urchin: 1.2, lamp: 1.15, mobile: 1.1, frame: 1, bracelet: 1 } },
]
export const buyerOf = shop => buyers.findIndex(b => b.shop === shop)
export const callIt = b => b.called ?? b.shop
export const dayOf = now => Math.floor((now + 9 * 3600000) / 86400000)
export const thing = (b, id) => ({ fish: fishOf, drift: driftOf, craft: craftOf })[b.kind](id)

export function hash(...parts) {
  let h = 2166136261
  for (const c of parts.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h = Math.imul(h ^ h >>> 15, 2246822507)
  h = Math.imul(h ^ h >>> 13, 3266489909)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}
// Two things a day pay double: one that everybody can bring, and one from the whole list.
export function wanted(i, day) {
  const b = buyers[i], all = Object.keys(b.takes), easy = all.filter(id => { const t = thing(b, id); return !t.rare && !t.need })
  const first = easy[Math.floor(hash(day, b.shop, 'a') * easy.length)], rest = all.filter(id => id !== first)
  return [first, rest[Math.floor(hash(day, b.shop, 'b') * rest.length)]]
}
// `cm`: how long a fish is, or how well a thing is made.
export function price(i, id, cm, day) {
  const b = buyers[i], t = b && Object.hasOwn(b.takes, id) && thing(b, id)
  if (!t) return 0
  const size = b.kind === 'fish' ? (cm / t.cm[1]) ** 1.2 : b.kind === 'craft' ? worth[cm] || 1 : 1
  return Math.max(1, Math.round(t.base * size * b.takes[id] * (wanted(i, day).includes(id) ? 2 : 1)))
}
// Where a thing brings the most today.
export function bestShop(kind, id, cm, day) {
  let best = null
  buyers.forEach((b, i) => { const poi = b.kind === kind ? price(i, id, cm, day) : 0; if (poi > (best?.poi ?? 0)) best = { i, poi, shop: callIt(b) } })
  return best
}
export const sold = (stalls, i, day) => stalls?.day === day ? stalls.n?.[i] ?? 0 : 0
export const known = { fish, drift, craft: crafts }
