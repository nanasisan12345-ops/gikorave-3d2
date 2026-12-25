// Odd little things that turn up once in a long while. The ids are kept in the purse on the town
// server: an id never changes, new ones go to the end. `often` is the weight, `rare` stands out.
export const trinkets = [
  { id: 'marble', name: 'ビー玉', often: 10 },
  { id: 'crane', name: '色あせた折り鶴', often: 9 },
  { id: 'ohajiki', name: 'ガラスのおはじき', often: 9 },
  { id: 'ticket', name: '昔のきっぷ', often: 8 },
  { id: 'top', name: '小さなこま', often: 7 },
  { id: 'key', name: '真ちゅうの鍵', often: 5 },
  { id: 'kokeshi', name: '豆こけし', often: 4 },
  { id: 'clover', name: '四つ葉のしおり', often: 4 },
  { id: 'watch', name: '止まった懐中時計', often: 1.5, rare: 1 },
  { id: 'gikocoin', name: '古い招き猫の金貨', often: 1, rare: 1 },
].map(t => ({ rare: 0, ...t }))
export const nameOf = id => trinkets.find(t => t.id === id)?.name ?? ''
export function which(v) {
  let left = v * trinkets.reduce((n, t) => n + t.often, 0)
  return (trinkets.find(t => (left -= t.often) < 0) ?? trinkets[0]).id
}
const count = v => Number.isSafeInteger(v) && v > 0 ? Math.min(v, 9999) : 0
export const pouch = saved => Object.fromEntries(trinkets.map(t => [t.id, count(saved?.[t.id])]).filter(([, n]) => n))
// For the purse. Whoever has found nothing sees nothing.
export function trinketList(own) {
  const mine = trinkets.filter(t => own?.[t.id])
  return mine.length ? `<h3>ひろいもの</h3><p class="prizeNames">${mine.map(t => `<span${t.rare ? ' class="rare"' : ''}>${t.name}<b>×${own[t.id]}</b></span>`).join('')}</p>` : ''
}
