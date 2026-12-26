// What swims off the pier and the lighthouse rocks, what it bites on and how it is drawn from the
// water. The town server decides with these tables; no drawing in this file. Ids are kept in the
// purse: an id never changes, new ones go to the end.
import { onIsland, onWharf } from './town.js'
import { waterAt } from './swimming.js'

// base: ポイ at the usual size `cm[1]`. pull: how hard it fights, 1 to 5. need: the first rod that
// holds it. pier/isle: how common it is there. bait: how it likes 練りエサ, ゴカイ, エビ, 小アジ.
export const fish = [
  { id: 'iwashi', name: 'マイワシ', base: 1, cm: [8, 14, 22], pull: 1, need: 0, pier: 9, isle: 3, bait: [9, 5, 3, 0] },
  { id: 'aji', name: 'マアジ', base: 2, cm: [10, 18, 36], pull: 1, need: 0, pier: 10, isle: 6, bait: [8, 8, 7, 1] },
  { id: 'saba', name: 'マサバ', base: 3, cm: [18, 28, 46], pull: 2, need: 0, pier: 6, isle: 6, bait: [4, 6, 6, 4] },
  { id: 'kisu', name: 'シロギス', base: 3, cm: [10, 18, 29], pull: 1, need: 0, pier: 9, isle: 2, bait: [1, 10, 3, 0] },
  { id: 'bera', name: 'ベラ', base: 2, cm: [10, 17, 28], pull: 1, need: 0, pier: 6, isle: 7, bait: [3, 9, 5, 0] },
  { id: 'kasago', name: 'カサゴ', base: 4, cm: [10, 18, 32], pull: 2, need: 0, pier: 3, isle: 9, bait: [1, 6, 8, 5] },
  { id: 'mebaru', name: 'メバル', base: 4, cm: [10, 18, 31], pull: 2, need: 0, pier: 5, isle: 8, bait: [1, 6, 9, 3], night: 2 },
  { id: 'fugu', name: 'クサフグ', base: 3, cm: [8, 14, 24], pull: 1, need: 0, pier: 6, isle: 4, bait: [3, 6, 6, 2] },
  { id: 'hagi', name: 'カワハギ', base: 6, cm: [12, 20, 33], pull: 2, need: 0, pier: 4, isle: 6, bait: [0, 7, 8, 0] },
  { id: 'butterfly', name: 'トゲチョウチョウウオ', base: 12, cm: [5, 10, 17], pull: 1, need: 0, pier: 1, isle: 1.6, bait: [1.4, 3, 3, 0], rare: 1 },
  { id: 'seahorse', name: 'タツノオトシゴ', base: 14, cm: [5, 8, 13], pull: 1, need: 0, pier: .9, isle: .9, bait: [1.2, 2, 3, 0], rare: 1 },
  { id: 'karei', name: 'マコガレイ', base: 7, cm: [15, 28, 49], pull: 2, need: 1, pier: 7, isle: 1, bait: [0, 9, 3, 0] },
  { id: 'tako', name: 'マダコ', base: 7, cm: [25, 45, 72], pull: 3, need: 1, pier: 5, isle: 5, bait: [0, 2, 6, 6] },
  { id: 'tachi', name: 'タチウオ', base: 8, cm: [50, 80, 128], pull: 3, need: 1, pier: 4, isle: 4, bait: [0, 1, 4, 9], night: 3 },
  { id: 'ika', name: 'アオリイカ', base: 9, cm: [15, 25, 47], pull: 3, need: 1, pier: 3, isle: 6, bait: [0, 0, 6, 9], night: 2 },
  { id: 'kurodai', name: 'クロダイ', base: 9, cm: [20, 35, 59], pull: 3, need: 1, pier: 4, isle: 5, bait: [3, 4, 8, 3] },
  { id: 'suzuki', name: 'スズキ', base: 11, cm: [35, 58, 98], pull: 4, need: 1, pier: 5, isle: 4, bait: [0, 4, 3, 9] },
  { id: 'hirame', name: 'ヒラメ', base: 16, cm: [30, 48, 90], pull: 4, need: 2, pier: 5, isle: 1, bait: [0, 1, 2, 8], rare: 1 },
  { id: 'madai', name: 'マダイ', base: 18, cm: [22, 42, 88], pull: 4, need: 2, pier: 2, isle: 5, bait: [0, 2, 8, 5], rare: 1 },
  { id: 'buri', name: 'ブリ', base: 20, cm: [45, 70, 108], pull: 5, need: 2, pier: 2, isle: 4, bait: [0, 0, 2, 8], rare: 1 },
  // The old one under the lighthouse.
  { id: 'kue', name: 'クエ', base: 60, cm: [60, 90, 142], pull: 5, need: 2, pier: 0, isle: .8, bait: [0, 0, 1, 6], rare: 2 },
].map(f => ({ rare: 0, night: 1, ...f }))
export const fishOf = id => fish.find(f => f.id === id)

export const rods = [
  { name: '貸し竿', poi: 0, about: '海づり桟橋の貸し竿。小さな魚ならこれで十分' },
  { name: '投げ竿', poi: 60, about: 'カレイやスズキ、イカやタコも釣れるようになる' },
  { name: '磯竿', poi: 180, about: 'マダイやブリのような大物にも負けない' },
]
export const baits = [
  { id: 'paste', name: '練りエサ', about: 'いくらでも使える。小魚むけ' },
  { id: 'worm', name: 'ゴカイ', poi: 3, many: 5, about: '砂地の魚と、岩場の小魚が好き' },
  { id: 'shrimp', name: 'エビ', poi: 6, many: 5, about: '岩場の魚とタイが好き' },
  { id: 'small', name: '小アジ', poi: 12, many: 5, about: '大きな魚とイカが好き' },
]
export const baitMost = 95, creelMost = 30, reach = 3.6
// A cast is over by itself after this long.
export const patience = 90000

const hour = now => new Date(now + 9 * 3600000).getUTCHours()
export const isNight = now => { const h = hour(now); return h >= 18 || h < 5 }
// Early in the morning and before dark the fish are hungry.
export const isFeeding = now => { const h = hour(now); return h >= 4 && h < 8 || h >= 16 && h < 19 }

// Where one may fish, and which way the line goes: the outer half of the pier, clear of the
// lighthouse boat, and the turf above the rocks of the island.
export function spot({ room, x, z, seat, swim, gallery, ticket, activity } = {}) {
  if (swim || gallery || ticket || activity || typeof seat === 'number' && seat >= 0 || seat && typeof seat === 'object') return null
  if (room === 'sea' && onWharf(x, z) && x > 36 && z > 19) {
    const east = 42 - x, south = 28 - z
    if (Math.min(east, south) > 1.7) return null
    return { place: 'pier', dir: east <= south ? Math.PI / 2 : 0 }
  }
  if (room === 'island' && onIsland(x, z)) {
    const dx = x - 55, dz = z + 26.4, far = Math.hypot(dx, dz)
    // Not towards the landing stage and the boat.
    if (far < 5.4 || dz > 0 && Math.abs(dx) < 4.6) return null
    return { place: 'isle', dir: Math.atan2(dx, dz) }
  }
  return null
}
export const floatAt = (p, dir) => ({ x: p.x + Math.sin(dir) * reach, z: p.z + Math.cos(dir) * reach })
export const canFish = p => { const s = spot(p); if (!s) return null; const f = floatAt(p, s.dir); return waterAt(f.x, f.z) ? s : null }

export function chances(place, rod, bait, now) {
  const night = isNight(now)
  return fish.map(f => f.need > rod ? 0 : f[place] * f.bait[bait] * (f.night > 1 ? night ? f.night : .45 : 1))
}
// One bite: which fish, how long, and after what wait.
// `fed`: with something warm in the stomach they bite sooner, the shy ones too.
export function bite(place, rod, bait, now, random = Math.random, fed = false) {
  const all = chances(place, rod, bait, now).map((w, i) => fed && fish[i].rare ? w * 1.25 : w), sum = all.reduce((a, b) => a + b, 0)
  let left = random() * sum
  const f = fish[Math.max(0, all.findIndex(w => w > 0 && (left -= w) < 0))]
  const [lo, usual, hi] = f.cm, v = random()
  // Half of them stay below the usual size, a real giant is one of many.
  const cm = v < .5 ? lo + (usual - lo) * (v * 2) ** .6 : usual + (hi - usual) * ((v - .5) * 2) ** 2.6
  const wait = (3500 + 6500 * random()) * (isFeeding(now) ? .65 : 1) * (bait ? 1 : 1.2) * (fed ? .7 : 1)
  return { id: f.id, cm: Math.round(cm * 10) / 10, wait: Math.round(wait), pull: f.pull }
}
// What everybody else is told about the rod: one number for how good it is and what goes on.
export const rodOf = (mode, level, id) => mode === 'hold' ? 7 + Math.max(0, fish.findIndex(f => f.id === id)) * 3 + level : (mode === 'fight' ? 4 : 1) + level
export const rodMost = 6 + fish.length * 3
export const readRod = v => !Number.isInteger(v) || v < 1 || v > rodMost ? null : v < 4 ? { mode: 'wait', level: v - 1 } : v < 7 ? { mode: 'fight', level: v - 4 } : { mode: 'hold', level: (v - 7) % 3, id: fish[Math.floor((v - 7) / 3)].id }
// How long the button has to be held altogether to bring it in, in seconds.
export const work = (pull, rod) => (1.3 + pull * 1.25) * [1.12, 1, .9][rod]
export const big = f => f.cm >= (fishOf(f.id).cm[1] + fishOf(f.id).cm[2]) / 2
