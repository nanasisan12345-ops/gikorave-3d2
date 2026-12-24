// European roulette: rules only. A bet is a set of numbers; it returns 36 / size times the
// stake. The house is kind: a ball that would lose is sometimes thrown again.
export const wheel = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
export const reds = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
export const colorOf = n => n === 0 ? 'green' : reds.has(n) ? 'red' : 'black'
export const chips = [1, 5, 10, 50, 100]
export const most = 500
export const kindness = .24

const all = Array.from({ length: 36 }, (_, i) => i + 1), take = f => all.filter(f)
// The boxes outside the numbers, in the order they are printed.
export const outside = {
  'dozen1': ['1〜12', take(n => n < 13)], 'dozen2': ['13〜24', take(n => n > 12 && n < 25)], 'dozen3': ['25〜36', take(n => n > 24)],
  'low': ['1〜18', take(n => n < 19)], 'even': ['偶数', take(n => n % 2 === 0)], 'red': ['赤', take(n => reds.has(n))],
  'black': ['黒', take(n => !reds.has(n))], 'odd': ['奇数', take(n => n % 2)], 'high': ['19〜36', take(n => n > 18)],
  'column3': ['上の列', take(n => n % 3 === 0)], 'column2': ['中の列', take(n => n % 3 === 2)], 'column1': ['下の列', take(n => n % 3 === 1)],
}
export function numbersOf(key) {
  if (Object.hasOwn(outside, key)) return outside[key][1]
  const nums = String(key).split('-').map(Number)
  return legal(nums) ? nums : null
}
// One number, two neighbours, a row of three or a square of four.
function legal(nums) {
  if (!nums.length || nums.length > 4 || new Set(nums).size !== nums.length || nums.some(n => !Number.isInteger(n) || n < 0 || n > 36)) return false
  if (nums.length === 1) return true
  const [a] = nums
  if (a === 0) return false
  const offsets = nums.map(n => n - a).join()
  if (offsets === '0,3') return true
  if (offsets === '0,1') return a % 3 !== 0
  if (offsets === '0,1,2') return a % 3 === 1
  return offsets === '0,1,3,4' && a % 3 !== 0
}
export const nameOf = key => outside[key]?.[0] ?? String(key).split('-').join('・')
export const returnOf = key => 36 / numbersOf(key).length

// The printed layout: u counts columns of three (0 to 12, the zero before them), v runs down
// from the row of 3, 6, 9: three rows, the dozens, the even chances.
export const rows = { dozen: 3.8, even: 4.65 }
export function spotAt(u, v, edge = .2) {
  if (v < 0 || v >= rows.even) return null
  if (v >= 3) {
    // Just over the line below the numbers: the row of three.
    if (u < 0 || u >= 12) return null
    if (v >= rows.dozen) return ['low', 'even', 'red', 'black', 'odd', 'high'][Math.floor(u / 2)]
    return 'dozen' + (Math.floor(u / 4) + 1)
  }
  if (u < 0) return u > -.9 ? '0' : null
  const r = Math.floor(v), b = v - r
  if (u >= 12) return u < 12.95 ? 'column' + (3 - r) : null
  const c = Math.floor(u), a = u - c, n = (i, j) => i * 3 + 3 - j
  const i = a < edge && c > 0 ? c - 1 : a > 1 - edge && c < 11 ? c + 1 : c, j = b < edge && r > 0 ? r - 1 : b > 1 - edge && r < 2 ? r + 1 : r
  if (r === 2 && b > 1 - edge * .8 && i === c) return [n(c, 2), n(c, 1), n(c, 0)].join('-')
  return [...new Set([n(c, r), n(i, r), n(c, j), n(i, j)])].sort((p, q) => p - q).join('-')
}
export function centreOf(key) {
  const k = { dozen1: [2, 3.4], dozen2: [6, 3.4], dozen3: [10, 3.4], column3: [12.46, .5], column2: [12.46, 1.5], column1: [12.46, 2.5] }[key]
  if (k) return k
  const even = ['low', 'even', 'red', 'black', 'odd', 'high'].indexOf(key)
  if (even >= 0) return [even * 2 + 1, (rows.dozen + rows.even) / 2]
  const nums = numbersOf(key)
  if (nums[0] === 0) return [-.42, 1.5]
  const at = nums.map(n => [Math.floor((n - 1) / 3) + .5, 2.5 - (n - 1) % 3])
  if (nums.length === 3) return [at[0][0], 3]
  return [0, 1].map(i => at.reduce((s, p) => s + p[i], 0) / at.length)
}

export const total = bets => Object.values(bets).reduce((a, b) => a + b, 0)
export const payout = (bets, n) => Object.entries(bets).reduce((sum, [key, stake]) => numbersOf(key).includes(n) ? sum + stake * returnOf(key) : sum, 0)
export function valid(bets) {
  const list = Object.entries(bets ?? {})
  return list.length > 0 && list.every(([key, n]) => numbersOf(key) && Number.isInteger(n) && n > 0 && n <= most)
}
const pick = (list, random) => list[Math.floor(random() * list.length)]
// Where the ball will lie. For a beginner it nearly always finds one of their numbers.
export function throwBall(bets, random = Math.random, lucky = false) {
  const stake = total(bets), wins = wheel.filter(n => payout(bets, n) > stake)
  if (lucky && wins.length && random() < .9) return pick(wins, random)
  const n = pick(wheel, random)
  return payout(bets, n) < stake && random() < kindness ? pick(wheel, random) : n
}
// Chance that a bet of its own comes up, and what comes back for each medal.
export function chance(key) {
  const p = numbersOf(key).length / 37
  return p + (1 - p) * kindness * p
}
