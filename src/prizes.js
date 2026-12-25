// The plush balls of the crane game: residents of the town, rounded. They cannot be sold; they
// stand in the visitor's own locker. The ids are kept in the purse on the town server, so an id
// never changes and new ones go to the end. `often` is the weight when the crane is filled,
// `firm` how much of the grip a slippery one takes away.
export const prizes = [
  { id: 'white', name: 'しろ耳', often: 10 },
  { id: 'blush', name: 'ほほ紅', often: 10 },
  { id: 'rice', name: 'さんかく', often: 10 },
  { id: 'pup', name: 'たれ耳', often: 9 },
  { id: 'bunny', name: '雪うさぎ', often: 9 },
  { id: 'penguin', name: '波ペンギン', often: 8 },
  { id: 'bear', name: 'みつくま', often: 7 },
  { id: 'frog', name: '雨がえる', often: 7 },
  { id: 'fox', name: 'こぎつね', often: 5 },
  { id: 'dj', name: '夜ねこ', often: 4 },
  { id: 'star', name: '星空ねこ', often: 3, slip: .06, rare: 1 },
  { id: 'gold', name: '金のしろ耳', often: 1.5, slip: .10, rare: 2 },
].map(p => ({ slip: 0, rare: 0, ...p }))
export const prizeIds = prizes.map(p => p.id)
// One game, in medals, and how many paid games may be left open.
export const craneFee = 10, openGames = 3
// What one game can bring: the one in the claw, and one that rolled along.
export const atOnce = 2
const count = v => Number.isSafeInteger(v) && v > 0 ? Math.min(v, 9999) : 0
export const shelf = saved => Object.fromEntries(prizeIds.map(id => [id, count(saved?.[id])]).filter(([, n]) => n))
export const kinds = own => prizeIds.filter(id => own?.[id]).length
export const pieces = own => prizeIds.reduce((n, id) => n + (own?.[id] ?? 0), 0)

// Names and numbers, for the purse.
export function prizeList(own) {
  if (!pieces(own)) return ''
  return `<h3>クレーンゲームの景品<small>　${kinds(own)} / ${prizes.length}種類・ぜんぶで${pieces(own)}こ</small></h3><p class="prizeNames">${prizes.filter(p => own[p.id]).map(p => `<span${p.rare ? ' class="rare"' : ''}>${p.name}<b>×${own[p.id]}</b></span>`).join('')}</p>`
}
