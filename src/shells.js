// What the tide leaves on the sand. Every half hour other things lie in other places; each
// visitor finds their own. Ids are kept in the purse: an id never changes, new ones go to the end.
export const drift = [
  { id: 'white', name: 'しろい二枚貝', base: 1, often: 20 },
  { id: 'spiral', name: 'まき貝', base: 1, often: 17 },
  { id: 'wood', name: '流木', base: 1, often: 13 },
  { id: 'scallop', name: 'ホタテの貝がら', base: 2, often: 12 },
  { id: 'green', name: '緑のシーグラス', base: 2, often: 12 },
  { id: 'star', name: 'ヒトデ', base: 3, often: 8 },
  { id: 'sakura', name: 'サクラガイ', base: 3, often: 7 },
  { id: 'urchin', name: 'ウニのから', base: 4, often: 5 },
  { id: 'blue', name: '青いシーグラス', base: 4, often: 5 },
  { id: 'cowrie', name: 'タカラガイ', base: 6, often: 3.5, rare: 1 },
  { id: 'red', name: '赤いシーグラス', base: 12, often: 1.4, rare: 1 },
  { id: 'float', name: 'ガラスの浮き玉', base: 15, often: 1.1, rare: 1 },
  { id: 'nautilus', name: 'オウムガイ', base: 25, often: .5, rare: 2 },
  { id: 'pearl', name: '真珠の入った貝', base: 30, often: .4, rare: 2 },
].map(d => ({ rare: 0, ...d }))
export const driftOf = id => drift.find(d => d.id === id)
export function washed(v) {
  let left = v * drift.reduce((n, d) => n + d.often, 0)
  return (drift.find(d => (left -= d.often) < 0) ?? drift[0]).id
}
// Open sand with nothing standing near, from the northern beach to the southern one.
export const sands = [
  [19.57, -29.82], [22.96, -29.3], [17.95, -27.64], [25.26, -26.69], [21.19, -26.29], [21.97, -23.85], [16.38, -21.56], [21.84, -20.18], [20.51, -17.72],
  [23.54, -16.49], [18.48, -16.43], [20.95, -14.4], [17.13, -14.12], [17.66, -4.27], [19.8, 8.74], [16.99, 9.14], [22.65, 9.91], [17.22, 11.62],
  [20.95, 11.72], [21.88, 14], [24.37, 15.65], [17.45, 18.19], [21.1, 19.3], [18.82, 20.19], [26.34, 20.56], [23.91, 20.85], [21.65, 22.47],
  [24.86, 23.37], [17.81, 23.37], [28.77, 23.65], [23.3, 25.22], [27.2, 25.9], [16.97, 26.15], [30.62, 26.83], [20.97, 26.87], [23.88, 27.75],
  [29.97, 29.31], [21.36, 30.8], [27.6, 30.6], [26.42, 32.62], [22.5, 32.98], [29.59, 35.64], [23.36, 37.38], [30.11, 39.58], [18.67, 39.84],
  [21.2, 43.4], [25.7, 44.6], [19.6, 46.2], [23.4, 47.8], [20.9, 50.3], [24.2, 52.1], [19.5, 53.6], [23.7, 55.9], [23.9, 59.4],
  [20.2, 60.7], [22.4, 62.6], [24.1, 64.8], [19.7, 65.9], [21.9, 68.2], [23.8, 70.4],
]
export const pieces = 12
const count = v => Number.isSafeInteger(v) && v > 0 ? Math.min(v, 9999) : 0
export const basket = saved => Object.fromEntries(drift.map(d => [d.id, count(saved?.[d.id])]).filter(([, n]) => n))
