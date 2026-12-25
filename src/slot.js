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
// Printed order on the reels. The common symbols are spread evenly, so that they can
// always be pulled in from where the reel is stopped; the great ones have to be aimed at.
export const reels = {
  base: [
    strip('fybnpfcypbf7ypfbpycfnpbyf7pbyfcp'),
    strip('bfycpnfbypfbpy7fcpbyfnpyfbpcfy7p'),
    strip('fcpbyf7pybfcpfynpbfpy7cfpbyfbpyn'),
  ],
  bonus: [
    strip('ypfcbynf7pfcnybf7pyfnbycfpbcyfnb'),
    strip('fp7yfbncyp7fnbycfpbfnybcfpyfcbny'),
    strip('fcp7fbynfcbpcfbynfypcybfnyp7fnyb'),
  ],
}
// What the lever draws, as chances for one spin. The rest of the time nothing lines up.
// The common wins carry the machine, so that about half of all visits of a hundred spins
// end with more medals. Return that sits in the cat and the seven is not felt that soon.
export const odds = {
  base: { paw: .0300, fish: .1250, yarn: .0820, bell: .0500, crown: .0190, cat: .0095, seven: .00061 },
  bonus: { paw: .0037, fish: .1977, yarn: .1323, bell: .0647, crown: .0647, cat: .0348, seven: .0070 },
}
// How often a paw shows on the left reel: not at all, in the middle, above or below.
export const pawOdds = { base: [11 / 32, 7 / 32, 14 / 32], bonus: [23 / 32, 3 / 32, 6 / 32] }
// These wait until they have been stopped in line, in this spin or in a later one.
const aimed = { base: ['seven', 'cat', 'crown'], bonus: ['seven', 'crown'] }
export const slip = 4
// Every spin that misses makes the pull a little stronger, so nobody has to be quick.
export const patience = 3
export const pull = age => slip + 2 * Math.max(0, age - patience)

export const mod = (n, m) => ((n % m) + m) % m
const column = (strip, stop) => [0, 1, 2].map(row => strip[mod(stop + row - 1, strip.length)])
export const windowAt = (strips, stops) => stops.map((stop, r) => column(strips[r], stop))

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
// With two reels stopped, in any order: the best symbol that the last can still complete.
export function reachOf(view, wild = false) {
  let best = null
  const [p, q] = [0, 1, 2].filter(r => view[r])
  for (const [i, rows] of lines.entries()) {
    const [a, b] = [view[p][rows[p]], view[q][rows[q]]]
    const kind = a === b ? a : wild && a === 'paw' ? b : wild && b === 'paw' ? a : null
    if (kind && kind !== 'paw' && (!best || pays[kind] > pays[best.kind])) best = { kind, line: i }
  }
  return best
}

// The whole machine as plain data. held: great wins that were drawn but not lined up yet,
// each with the stake it was drawn with.
export function machine() {
  return { free: 0, played: 0, bonusWin: 0, bet: 1, held: [] }
}
export const cost = bet => bet * lines.length
const draw = (table, random) => {
  let r = random()
  for (const [key, chance] of Object.entries(table)) if ((r -= chance) < 0) return key
  return null
}
const setOf = turn => reels[turn.free ? 'bonus' : 'base']

// The lever: draws what this spin may give. Needs the medals already taken.
// lucky: wins that are still promised to a beginner; the last one is the way into the bonus.
export function lever(state, bet, random = Math.random, lucky = 0) {
  const free = state.free > 0, mode = free ? 'bonus' : 'base', stake = free ? state.bet : bet
  const held = [...state.held ?? []]
  let flag = draw(odds[mode], random), fresh = null
  if (lucky && !free) {
    const cat = held.some(h => h.kind === 'cat')
    if (lucky === 1) flag = cat ? null : 'cat'
    else if (!flag && random() < .8) flag = ['fish', 'yarn', 'bell'][Math.floor(random() * 3)]
  }
  const paw = +(draw(pawOdds[mode], random) ?? 0)
  if (aimed[mode].includes(flag)) {
    fresh = flag
    held.push({ kind: flag, stake: stake * (free ? bonus.times : 1), age: 0 })
    flag = null
  }
  const aims = flag ? [] : aimed[mode].filter(k => held.some(h => h.kind === k))
  const waited = Math.max(0, ...held.filter(h => aims.includes(h.kind)).map(h => h.age))
  return { turn: { free, stake, flag, paw, aims, fresh, pull: pull(waited) }, state: { ...state, bet: stake, held } }
}

const paws = view => (view[1] === 'paw' ? 1 : 0) + (view[0] === 'paw' ? 2 : 0) + (view[2] === 'paw' ? 2 : 0)
const target = turn => turn.paw === 1 ? 1 : turn.paw ? 2 : 0
const fits = (seen, kind, wild) => seen === kind || (wild && seen === 'paw')
const open = (views, kind, wild) => lines.some(rows => rows.every((row, r) => !views[r] || fits(views[r][row], kind, wild)))
// Three in line that were not drawn must not appear, nor two lines at once.
function result(turn, views) {
  const three = judge(views, turn.free).filter(w => w.count === 3)
  const allowed = turn.flag ? k => k === turn.flag : k => turn.aims.includes(k)
  return { wrong: three.length > 1 || three.some(w => !allowed(w.kind)), hit: three.length > 0 }
}
const wanted = 300
// Where a reel comes to rest when it is stopped at symbol `at`: there, or a few symbols
// further on. It never gives what was not drawn, and never loses a common win.
export function rest(turn, stops, reel, at) {
  const set = setOf(turn), views = stops.map((s, r) => s == null ? null : column(set[r], s)), left = stops.filter(s => s == null).length
  let best = null
  for (let s = 0; s < set[reel].length; s++) {
    // Further than usual only when nothing nearer will do.
    let score = s + Math.max(0, s - slip) * 5
    if (best && score - (turn.aims.length && s <= turn.pull ? wanted : 0) >= best.score) break
    const stop = mod(at - s, set[reel].length)
    views[reel] = column(set[reel], stop)
    const aim = s <= turn.pull ? turn.aims.find(k => open(views, k, turn.free)) : null
    if (aim) score -= wanted - 8 + pays[aim] / 200
    if (turn.flag && !open(views, turn.flag, turn.free)) score += 10000
    if (reel === 0) {
      const extra = paws(views[0]) - target(turn)
      // A reel that is aimed at may show fewer paws than drawn, never more.
      score += extra > 0 ? extra * 400 : aim ? 0 : -extra * (turn.flag ? 60 : 90)
    }
    if (left === 1) {
      const { wrong, hit } = result(turn, views)
      if (wrong) score += 100000
      if (turn.flag && !hit) score += 10000
    } else if (left === 2) {
      const far = reachLimit(turn, set, views)
      score += far < set[reel].length ? Math.max(0, far - slip) * 3 : 50000
    } else if (turn.flag && !possible(turn, set, views)) score += 50000
    if (!best || score < best.score) best = { stop, score, slip: s }
  }
  return best
}
// The left reel shows no more paws than were drawn, unless three paws are what was drawn.
const calm = (turn, view) => turn.flag === 'paw' || paws(view) <= target(turn)
// With one reel stopped: can the other two still show what was drawn, and nothing else?
function possible(turn, set, views) {
  const all = [...views], [p, q] = [0, 1, 2].filter(r => !views[r])
  for (let i = 0; i < set[p].length; i++) {
    all[p] = column(set[p], i)
    if (p === 0 && !calm(turn, all[0])) continue
    all[q] = null
    if (!open(all, turn.flag, turn.free)) continue
    for (let j = 0; j < set[q].length; j++) {
      all[q] = column(set[q], j)
      const { wrong, hit } = result(turn, all)
      if (hit && !wrong) return true
    }
  }
  return false
}
// The longest way the last reel could have to slip after this one stops here.
function reachLimit(turn, set, views) {
  const last = views.findIndex(v => !v), fine = set[last].map((_, stop) => {
    const all = views.map((v, r) => r === last ? column(set[last], stop) : v), { wrong, hit } = result(turn, all)
    return !wrong && (!turn.flag || hit) && (last > 0 || calm(turn, all[0]))
  })
  let run = 0, longest = 0
  for (let i = 0; i < fine.length * 2 && longest < fine.length; i++) {
    run = fine[i % fine.length] ? 0 : run + 1
    longest = Math.max(longest, run)
  }
  return longest
}
// Would stopping here keep an aimed symbol on a line? Used by the automatic play.
export function helps(turn, stops, reel, at) {
  const set = setOf(turn), views = stops.map((s, r) => s == null ? null : column(set[r], s))
  if (!turn.aims.some(k => open(views, k, turn.free))) return true
  views[reel] = column(set[reel], rest(turn, stops, reel, at).stop)
  return turn.aims.some(k => open(views, k, turn.free))
}

// All reels are standing: count, and move the machine on.
export function finish(state, turn, stops) {
  const { free, stake } = turn, view = windowAt(setOf(turn), stops), wins = judge(view, free), held = (state.held ?? []).map(h => ({ ...h }))
  const mode = free ? 'bonus' : 'base'
  let pay = 0, base = stake
  for (const w of wins) {
    const at = w.count === 3 && aimed[mode].includes(w.kind) ? held.reduce((b, h, i) => h.kind === w.kind && (b < 0 || h.stake > held[b].stake) ? i : b, -1) : -1
    const own = at < 0 ? stake * (free ? bonus.times : 1) : held.splice(at, 1)[0].stake
    if (at >= 0 && w.kind === 'cat') base = own
    pay += w.paid = w.pay * own
  }
  const cats = wins.some(w => w.kind === 'cat' && w.count === 3)
  for (const h of held) if (turn.aims.includes(h.kind)) h.age++
  const next = { ...state, bet: base, held }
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
  return { free, stops, view, wins, pay, stake, cats, entered, added, ended: free && next.free === 0, state: next }
}
// Stop whatever is still turning, as after leaving in the middle of a spin.
export function settle(state, turn, stops = [null, null, null], random = Math.random) {
  const all = [...stops]
  for (const r of [0, 1, 2]) all[r] ??= rest(turn, all, r, Math.floor(random() * 32)).stop
  return finish(state, turn, all)
}

// Return per medal, counted from the chances above.
export function returns() {
  const paw = mode => pawOdds[mode][1] + 2 * pawOdds[mode][2]
  const line = mode => (Object.entries(odds[mode]).reduce((n, [k, p]) => n + p * pays[k], 0) + paw(mode)) / lines.length
  const base = line('base'), free = line('bonus') * bonus.times
  const length = bonus.spins / (1 - bonus.more * odds.bonus.cat)
  return { base, free, enter: odds.base.cat, length, total: base + odds.base.cat * length * free }
}

const count = (n, most) => Number.isInteger(n) && n > 0 ? Math.min(n, most) : 0
// What the browser kept, read with care: a damaged store must not stop the machine.
export function valid(s) {
  if (!s || !bets.includes(s.bet)) return machine()
  const held = (Array.isArray(s.held) ? s.held : []).filter(h => ['crown', 'cat', 'seven'].includes(h?.kind) && (bets.includes(h.stake) || bets.includes(h.stake / bonus.times)))
  return { free: count(s.free, bonus.most), played: count(s.played, bonus.most), bonusWin: count(s.bonusWin, 1e8), bet: s.bet, held: held.slice(0, 60).map(h => ({ kind: h.kind, stake: h.stake, age: count(h.age, 99) })) }
}
export function validTurn(t, state) {
  if (!t || !bets.includes(t.stake)) return null
  const free = state.free > 0, flag = Object.hasOwn(odds.base, t.flag ?? '') ? t.flag : null
  return { free, stake: t.stake, flag, paw: count(t.paw, 2), aims: [], fresh: null, pull: pull(0) }
}
