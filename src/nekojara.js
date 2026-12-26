// ネコジャラ: eight tiles in the hand, one drawn and one put down each time. Three sets of three equal
// pictures win; there are no other hands and no points. Plain data in, plain data out: the same
// rules run in the town server, in the page and in the tests.
export const motifs = ['ねこ', '魚', '肉球', '鈴', '毛糸玉', '星', '月', '花', 'ギコ', 'モナー', 'しぃ', 'おにぎり']
export const copies = 6, seats = 4, held = 8, sets = 3
export const total = motifs.length * copies
export const kindOf = c => Math.floor(c / copies)
export const sorted = hand => [...hand].sort((a, b) => a - b)
const count = hand => { const n = Array(motifs.length).fill(0); for (const c of hand) n[kindOf(c)]++; return n }

// How many tiles are missing for `many` more sets.
export function missing(hand, many = sets) {
  const cost = []
  for (const n of count(hand)) for (let j = 1; j * 3 <= copies; j++) cost.push(Math.max(0, 3 * j - n) - Math.max(0, 3 * (j - 1) - n))
  return cost.sort((a, b) => a - b).slice(0, many).reduce((a, b) => a + b, 0)
}
const need = (g, s) => sets - g.melds[s].length
export const complete = (hand, melds = 0) => missing(hand, sets - melds) === 0
// Which pictures would complete a hand that has just put one down.
export const waits = (hand, melds = 0) => motifs.map((_, k) => k).filter(k => complete([...hand, k * copies], melds))
const without = (hand, ...cards) => hand.filter(c => !cards.includes(c))
// Tiles that may be put down with a リーチ.
export function reachable(g, s) {
  if (g.over || g.call || g.turn !== s || g.reach[s] || !g.wall.length) return []
  return g.hands[s].filter(c => waits(without(g.hands[s], c), g.melds[s].length).length)
}
export const canWin = (g, s) => !g.over && !g.call && g.turn === s && g.drew !== null && complete(g.hands[s], g.melds[s].length)

export function deal(random, first = Math.floor(random() * seats)) {
  const wall = Array.from({ length: total }, (_, i) => i)
  for (let i = wall.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [wall[i], wall[j]] = [wall[j], wall[i]] }
  const hands = Array.from({ length: seats }, () => sorted(wall.splice(-held)))
  return draw({ ply: 0, first, turn: first, hands, melds: hands.map(() => []), rivers: hands.map(() => []), reach: hands.map(() => false), wall, drew: null, call: null, over: null, tags: [] })
}
// The next tile of the wall for whoever's turn it is.
function draw(g) {
  if (!g.wall.length) return { ...g, turn: -1, drew: null, over: { k: 'out', waiting: g.hands.map((h, s) => waits(h, g.melds[s].length).length > 0) } }
  const c = g.wall.at(-1)
  return { ...g, wall: g.wall.slice(0, -1), hands: g.hands.map((h, s) => s === g.turn ? [...h, c] : h), drew: c }
}
const next = g => draw({ ...g, call: null, turn: (g.call.s + 1) % seats })

export function drop(g, s, c, reach = false) {
  if (g.over || g.call || g.turn !== s || !g.hands[s].includes(c)) return null
  if (g.reach[s] && c !== g.drew) return null
  if (reach && !reachable(g, s).includes(c)) return null
  const hands = g.hands.map((h, i) => i === s ? sorted(without(h, c)) : h), can = {}
  for (let i = 1; i < seats; i++) {
    const o = (s + i) % seats, own = []
    if (complete([...hands[o], c], g.melds[o].length)) own.push('ron')
    if (!g.reach[o] && hands[o].filter(x => kindOf(x) === kindOf(c)).length > 1) own.push('pon')
    if (own.length) can[o] = own
  }
  const now = {
    ...g, ply: g.ply + 1, hands, drew: null, tags: reach ? ['リーチ'] : [],
    rivers: g.rivers.map((r, i) => i === s ? [...r, { c, reach: reach || undefined }] : r), reach: g.reach.map((r, i) => r || i === s && reach),
    call: { s, c, can, said: {} },
  }
  return Object.keys(can).length ? now : next(now)
}
// `what`: ron, pon or pass. The nearest ロン goes first, then the nearest ポン; it waits for whoever could still go before.
export function answer(g, s, what) {
  if (!g.call?.can[s] || g.call.said[s] || what !== 'pass' && !g.call.can[s].includes(what)) return null
  return settle({ ...g, call: { ...g.call, said: { ...g.call.said, [s]: what } } })
}
function settle(g) {
  const { s: from, c, can, said } = g.call, near = [1, 2, 3].map(i => (from + i) % seats)
  for (const what of ['ron', 'pon']) for (const s of near) {
    if (!can[s]?.includes(what)) continue
    if (!said[s]) return g
    if (said[s] !== what) continue
    const taken = { ...g, ply: g.ply + 1, call: null, rivers: g.rivers.map((r, i) => i === from ? r.slice(0, -1) : r) }
    if (what === 'ron') return finish({ ...taken, hands: g.hands.map((h, i) => i === s ? [...h, c] : h) }, s, 'ron', c, from)
    const pair = g.hands[s].filter(x => kindOf(x) === kindOf(c)).slice(0, 2)
    return { ...taken, turn: s, drew: null, tags: ['ポン'], hands: g.hands.map((h, i) => i === s ? without(h, ...pair) : h), melds: g.melds.map((m, i) => i === s ? [...m, { cards: [...pair, c], from }] : m) }
  }
  return next({ ...g, ply: g.ply + 1, tags: [] })
}
export const win = (g, s) => canWin(g, s) ? finish({ ...g, ply: g.ply + 1 }, s, 'tsumo', g.drew) : null
const finish = (g, s, k, c, from) => ({ ...g, turn: -1, drew: null, tags: [k === 'ron' ? 'ロン' : 'ツモ'], over: { k, s, c, from, reach: g.reach[s] } })
// The nine tiles of the winner as three sets.
export function shown(g) {
  const { s } = g.over, by = new Map()
  for (const c of g.hands[s]) by.set(kindOf(c), [...by.get(kindOf(c)) ?? [], c])
  return [...g.melds[s].map(m => m.cards), ...[...by.values()].flatMap(l => l.length > 5 ? [l.slice(0, 3), l.slice(3)] : [l])]
}

/* ------- residents */
// Tiles of each picture that this seat cannot see.
function unseen(g, s) {
  const left = Array(motifs.length).fill(copies)
  for (const c of [...g.hands[s], ...g.melds.flat().flatMap(m => m.cards), ...g.rivers.flat().map(r => r.c)]) left[kindOf(c)]--
  return left
}
function best(g, s, hand, random) {
  const left = unseen(g, s), many = need(g, s), n = count(hand)
  let pick = null
  for (const c of new Map(hand.map(c => [kindOf(c), c])).values()) {
    const rest = without(hand, c), far = missing(rest, many)
    // What could still help the hand that remains.
    const help = motifs.reduce((sum, _, k) => sum + (missing([...rest, k * copies], many) < far ? left[k] : 0), 0)
    const score = -far * 100 + help - n[kindOf(c)] * 2 + random() * 3
    if (!pick || score > pick.score) pick = { c, far, help, score }
  }
  return pick
}
export function think(g, s, random) {
  if (canWin(g, s)) return { act: 'win' }
  if (g.reach[s]) return { act: 'drop', c: g.drew }
  const { c, far, help } = best(g, s, g.hands[s], random)
  return { act: 'drop', c, reach: far === 1 && help > 1 && g.wall.length > 3 && random() < .85 }
}
export function reply(g, s, random) {
  const can = g.call.can[s], many = need(g, s)
  if (can.includes('ron')) return 'ron'
  const pair = g.hands[s].filter(x => kindOf(x) === kindOf(g.call.c)).slice(0, 2), rest = without(g.hands[s], ...pair)
  return missing(rest, many - 1) < missing(g.hands[s], many) && random() < .6 ? 'pon' : 'pass'
}
// What is done for somebody who lets the time pass: never against them.
export const forced = (g, s) => canWin(g, s) ? { act: 'win' } : { act: 'drop', c: g.drew ?? g.hands[s].at(-1) }
