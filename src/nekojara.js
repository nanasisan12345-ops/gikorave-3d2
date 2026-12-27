// ネコジャラ: eight tiles in the hand, one drawn and one put down each time. Three sets of three equal
// pictures win. Every finished hand has a name (`roles`), which says how many coins it brings, and a
// few tiles stand for any picture. Plain data in, plain data out: the same rules run in the town
// server, in the page and in the tests.
export const motifs = ['ねこ', '魚', '肉球', '鈴', '毛糸玉', '星', '月', '花', 'ギコ', 'モナー', 'しぃ', 'おにぎり']
export const copies = 6, seats = 4, held = 8, sets = 3
// にじねこ, the tile for every picture: the numbers after those of the pictures.
export const wilds = 2, wildName = 'にじねこ', wild = motifs.length
export const total = motifs.length * copies + wilds
export const kindOf = c => Math.min(wild, Math.floor(c / copies))
export const isWild = c => c >= wild * copies
export const nameOf = c => motifs[kindOf(c)] ?? wildName
export const sorted = hand => [...hand].sort((a, b) => a - b)
const count = hand => { const n = Array(motifs.length).fill(0); for (const c of hand) if (!isWild(c)) n[kindOf(c)]++; return n }
const free = hand => hand.filter(isWild).length

/* ------- the names of the hands */
export const colors = [{ name: '赤', of: [2, 4, 10] }, { name: '青', of: [1, 6, 8] }, { name: '黄', of: [0, 3, 7] }, { name: '緑', of: [5, 9, 11] }]
export const colorOf = k => colors.findIndex(c => c.of.includes(k))
const shades = l => new Set(l.map(colorOf)).size, has = (...k) => l => k.every(o => l.includes(o))
// The highest first; only the highest one counts. `of`: pictures that have to be there.
export const roles = [
  { name: '一色', coins: 24, about: '3組とも同じ色', fits: l => shades(l) === 1 },
  { name: 'なかよし三人', coins: 18, of: [8, 9, 10] },
  { name: '夜のお花見', coins: 18, of: [5, 6, 7] },
  { name: 'まねき猫', coins: 18, of: [0, 3, 4] },
  { name: 'だいすき', coins: 9, of: [8, 10] },
  { name: 'ごちそう', coins: 9, of: [0, 1] },
  { name: 'お弁当', coins: 9, of: [9, 11] },
  { name: 'いたずら', coins: 9, of: [2, 4] },
  { name: '二色', coins: 6, about: '2組が同じ色、1組は別の色', fits: l => shades(l) === 2 },
  { name: '三色', coins: 3, about: '3組とも別の色', fits: l => shades(l) === 3 },
].map(r => ({ ...r, fits: r.fits ?? has(...r.of), about: r.about ?? r.of.map(k => motifs[k]).join('・') + (r.of.length < 3 ? '＋好きな1組' : '') }))
export const reachCoins = 3, startCoins = 30, lengths = [1, 2, 4]
// Every three sets there can be, and the hands they make.
const triples = []
for (let a = 0; a < wild; a++) for (let b = a; b < wild; b++) for (let c = b; c < wild; c++) if (a !== c) {
  const l = [a, b, c], fits = roles.map((r, i) => r.fits(l) ? i : -1).filter(i => i >= 0)
  triples.push({ l, fits, need: [...new Set(l)].map(k => [k, l.filter(o => o === k).length * 3]) })
}
const inHand = (hand, melds) => count([...hand, ...melds.flatMap(m => m.cards ?? m)])
const lacks = (t, n) => t.need.reduce((sum, [k, many]) => sum + Math.max(0, many - n[k]), 0)
const holds = (t, melds) => { const l = [...t.l]; return melds.every(m => { const i = l.indexOf(kindOf((m.cards ?? m)[0])); if (i >= 0) l.splice(i, 1); return i >= 0 }) }
// How many tiles are missing for each of the named hands, with what is already laid open.
export function toward(hand, melds = []) {
  const n = inHand(hand, melds), w = free(hand), best = roles.map(() => Infinity)
  for (const t of triples) if (holds(t, melds)) { const far = Math.max(0, lacks(t, n) - w); for (const i of t.fits) if (far < best[i]) best[i] = far }
  return best
}
// The best reading of a finished hand: which role, and its tiles as three sets.
export function reading(hand, melds = []) {
  const n = inHand(hand, melds), w = free(hand)
  let best = null
  for (const t of triples) if ((!best || t.fits[0] < best.fits[0]) && lacks(t, n) === w && holds(t, melds)) best = t
  if (!best) return null
  const rest = [...best.l], sets = melds.map(m => { const cards = m.cards ?? m; rest.splice(rest.indexOf(kindOf(cards[0])), 1); return [...cards] }), jokers = hand.filter(isWild), left = sorted(hand)
  for (const k of rest) { const own = left.filter(c => kindOf(c) === k).slice(0, 3); own.forEach(c => left.splice(left.indexOf(c), 1)); while (own.length < 3) own.push(jokers.pop()); sets.push(own) }
  return { role: best.fits[0], kinds: [...melds.map(m => kindOf((m.cards ?? m)[0])), ...rest], sets }
}
// Coins from hand to hand: whoever put the tile down pays all, or each of the others a third.
// Nobody pays more than they have. `gain`: what everybody has won or lost.
export function settleCoins(over, coins) {
  const gain = coins.map(() => 0)
  if (over.k !== 'out') coins.forEach((n, i) => {
    if (i === over.s || over.k === 'ron' && i !== over.from) return
    const due = Math.min(n, over.k === 'ron' ? over.coins : over.coins / 3)
    gain[i] -= due
    gain[over.s] += due
  })
  return { gain, coins: coins.map((n, i) => n + gain[i]) }
}
// Whoever has as many as another has the same place.
export const placeOf = (coins, i) => coins.filter(n => n > coins[i]).length

// How many tiles are missing for `many` more sets.
export function missing(hand, many = sets) {
  const cost = []
  for (const n of count(hand)) for (let j = 1; j * 3 <= copies; j++) cost.push(Math.max(0, 3 * j - n) - Math.max(0, 3 * (j - 1) - n))
  return Math.max(0, cost.sort((a, b) => a - b).slice(0, many).reduce((a, b) => a + b, 0) - free(hand))
}
const need = (g, s) => sets - g.melds[s].length
export const complete = (hand, melds = 0) => missing(hand, sets - melds) === 0
// Which pictures would complete a hand that has just put one down.
export const waits = (hand, melds = 0) => motifs.map((_, k) => k).filter(k => complete([...hand, k * copies], melds))
const without = (hand, ...cards) => hand.filter(c => !cards.includes(c))
// Tiles that may be put down with a リーチ.
export function reachable(g, s) {
  if (g.over || g.call || g.turn !== s || g.reach[s] || !g.wall.length) return []
  return g.hands[s].filter(c => loose(g.hands[s], c) && waits(without(g.hands[s], c), g.melds[s].length).length)
}
// にじねこ is never put down, as long as there is anything else.
const loose = (hand, c) => !isWild(c) || hand.every(isWild)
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
  if (g.over || g.call || g.turn !== s || !g.hands[s].includes(c) || !loose(g.hands[s], c)) return null
  if (g.reach[s] && c !== g.drew) return null
  if (reach && !reachable(g, s).includes(c)) return null
  const hands = g.hands.map((h, i) => i === s ? sorted(without(h, c)) : h), can = {}
  for (let i = 1; i < seats; i++) {
    const o = (s + i) % seats, own = []
    if (complete([...hands[o], c], g.melds[o].length)) own.push('ron')
    if (!g.reach[o] && !isWild(c) && hands[o].filter(x => kindOf(x) === kindOf(c)).length > 1) own.push('pon')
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
const finish = (g, s, k, c, from) => {
  const { role } = reading(g.hands[s], g.melds[s])
  return { ...g, turn: -1, drew: null, tags: [k === 'ron' ? 'ロン' : 'ツモ'], over: { k, s, c, from, reach: g.reach[s], role, coins: roles[role].coins + (g.reach[s] ? reachCoins : 0) } }
}
// The nine tiles of the winner as three sets.
export const shown = g => reading(g.hands[g.over.s], g.melds[g.over.s]).sets

/* ------- residents */
// Tiles of each picture that this seat cannot see.
function unseen(g, s) {
  const left = Array(motifs.length).fill(copies)
  for (const c of [...g.hands[s], ...g.melds.flat().flatMap(m => m.cards), ...g.rivers.flat().map(r => r.c)]) if (!isWild(c)) left[kindOf(c)]--
  return left
}
// The most coins that are no further away than any other end of this hand.
function hope(hand, melds) {
  const n = inHand(hand, melds)
  let far = Infinity, top = 0
  for (const t of triples) {
    const d = lacks(t, n)
    if (d > far || !holds(t, melds)) continue
    const { coins } = roles[t.fits[0]]
    if (d < far) { far = d; top = coins } else if (coins > top) top = coins
  }
  return top
}
function best(g, s, hand, random) {
  const left = unseen(g, s), many = need(g, s), n = count(hand)
  let pick = null
  for (const c of new Map(hand.filter(c => loose(hand, c)).map(c => [kindOf(c), c])).values()) {
    const rest = without(hand, c), far = missing(rest, many)
    // What could still help the hand that remains.
    const help = motifs.reduce((sum, _, k) => sum + (missing([...rest, k * copies], many) < far ? left[k] : 0), 0)
    const score = -far * 100 + help - (n[kindOf(c)] ?? 0) * 2 + hope(rest, g.melds[s]) * .3 + random() * 3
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
export const forced = (g, s) => canWin(g, s) ? { act: 'win' } : { act: 'drop', c: g.drew !== null && loose(g.hands[s], g.drew) ? g.drew : g.hands[s].findLast(c => loose(g.hands[s], c)) }
