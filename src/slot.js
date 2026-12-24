// ネコポイ777: rules only. Three reels, three rows, five lines, no drawing.
// Every bet is per line, so one spin costs lines.length times the bet.
export const symbols = ['paw', 'fish', 'yarn', 'bell', 'crown', 'cat', 'seven']
export const names = { paw: '肉球', fish: '魚', yarn: '毛糸玉', bell: '鈴', crown: '王冠', cat: '猫', seven: '金の7' }
export const pays = { paw: 3, fish: 5, yarn: 8, bell: 12, crown: 25, cat: 50, seven: 777 }
export const pawPay = 1
export const bets = [1, 2, 5, 10, 20]
// Row on each reel, top row 0. The first three are straight, then both diagonals.
export const lines = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]]
export const bonus = { spins: 10, more: 5, times: 2, most: 100 }

const letters = { p: 'paw', f: 'fish', y: 'yarn', b: 'bell', c: 'crown', n: 'cat', '7': 'seven' }
const strip = text => Array.from(text, c => letters[c])
// Printed order on the reels. During the bonus the paws are wild, so that set
// carries fewer of them; both returns are pinned by tests/slot.test.js.
export const reels = {
  base: [
    strip('fpyfpybpfbpfcnfpycf7ncbpynfb7pcy'),
    strip('fypfycfybfnyfpybfcbnpyc7fypf7nbc'),
    strip('yfbcfybfncfypbynpcfnbfpyc7ypfbnc'),
  ],
  bonus: [
    strip('fbcyfcyfnbyfbcfypfypfbn7cfnbcy7p'),
    strip('fybfycfypfnybfypcfn7cpbyfb7fncyp'),
    strip('yfcyfnyfbyfcybfcpnfbyfcbnfyb7pcn'),
  ],
}

export const mod = (n, m) => ((n % m) + m) % m
export const windowAt = (strips, stops) => stops.map((stop, r) => [0, 1, 2].map(row => strips[r][mod(stop + row - 1, strips[r].length)]))

// Best result of one line. A wild paw stands for the other symbol on the line.
export function lineWin(row, wild = false) {
  const other = wild ? row.find(s => s !== 'paw') : row[0]
  const kind = other ?? 'paw'
  if (row.every(s => s === kind || (wild && s === 'paw'))) return { kind, count: 3, pay: pays[kind] }
  if (row[0] === 'paw') return { kind: 'paw', count: 1, pay: pawPay }
  return null
}
export function judge(view, wild = false) {
  const wins = []
  for (const [i, rows] of lines.entries()) {
    const win = lineWin(rows.map((row, r) => view[r][row]), wild)
    if (win) wins.push({ line: i, ...win })
  }
  return wins
}
// With two reels stopped: the best symbol that the last reel can still complete.
export function reachOf(view, wild = false) {
  let best = null
  for (const [i, rows] of lines.entries()) {
    const [a, b] = [view[0][rows[0]], view[1][rows[1]]]
    const kind = a === b ? a : wild && a === 'paw' ? b : wild && b === 'paw' ? a : null
    if (kind && kind !== 'paw' && (!best || pays[kind] > pays[best.kind])) best = { kind, line: i }
  }
  return best
}

// The whole machine as plain data. spin() needs the medals already taken.
export function machine() {
  return { free: 0, played: 0, bonusWin: 0, bet: 1 }
}
export const cost = bet => bet * lines.length
export function spin(state, bet, random = Math.random) {
  const free = state.free > 0, set = free ? reels.bonus : reels.base
  const stake = free ? state.bet : bet
  const stops = set.map(s => Math.min(s.length - 1, Math.floor(random() * s.length)))
  const view = windowAt(set, stops), wins = judge(view, free)
  const pay = wins.reduce((n, w) => n + w.pay, 0) * stake * (free ? bonus.times : 1)
  const cats = wins.some(w => w.kind === 'cat' && w.count === 3)
  const next = { ...state, bet: stake }
  let entered = false, added = 0
  if (free) {
    next.free--
    next.played++
    next.bonusWin += pay
    if (cats) {
      added = Math.min(bonus.more, Math.max(0, bonus.most - next.played - next.free))
      next.free += added
    }
  } else if (cats) {
    entered = true
    next.free = bonus.spins
    next.played = next.bonusWin = 0
  }
  return { free, stops, view, wins, pay, stake, cats, entered, added, reach: reachOf(view, free), ended: free && next.free === 0, state: next }
}

// Exact return per medal, by counting every stop of the reels.
export function returns() {
  const share = set => set.map(s => Object.fromEntries(symbols.map(k => [k, s.filter(v => v === k).length / s.length])))
  const line = (set, wild) => {
    const odds = share(set)
    let pay = 0
    for (const a of symbols) for (const b of symbols) for (const c of symbols)
      pay += odds[0][a] * odds[1][b] * odds[2][c] * (lineWin([a, b, c], wild)?.pay ?? 0)
    return pay
  }
  const chance = (set, wild, test) => {
    let hit = 0
    const [x, y, z] = set.map(s => s.length)
    for (let i = 0; i < x; i++) for (let j = 0; j < y; j++) for (let k = 0; k < z; k++) if (test(judge(windowAt(set, [i, j, k]), wild))) hit++
    return hit / (x * y * z)
  }
  const cats = wins => wins.some(w => w.kind === 'cat' && w.count === 3)
  const base = line(reels.base, false), free = line(reels.bonus, true) * bonus.times
  const enter = chance(reels.base, false, cats), again = chance(reels.bonus, true, cats)
  const length = bonus.spins / (1 - bonus.more * again)
  return { base, free, enter, again, length, hit: chance(reels.base, false, w => w.length > 0), total: base + enter * length * free }
}
