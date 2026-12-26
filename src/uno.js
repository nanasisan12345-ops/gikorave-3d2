// UNO: the rules alone, for the town server and for the page. A game is plain data; every step
// gives a new one or null.
//
// A card is a number: 25 of each colour (one 0, two each of 1-9, skip, reverse, draw two), then four
// wild cards (100-103) and four that also make the next one draw four (104-107). More packs follow.
import { shuffle } from './daihinmin.js'

export const pack = 108
export const colors = ['あか', 'きいろ', 'みどり', 'あお']
export const skip = 10, reverse = 11, draw2 = 12, wild = 13, wild4 = 14
export const colorOf = c => c % pack > 99 ? -1 : Math.floor(c % pack / 25)
export function valueOf(c) {
  const k = c % pack
  if (k > 99) return k < 104 ? wild : wild4
  const v = k % 25
  return v < 10 ? v : v < 19 ? v - 9 : skip + (v - 19 >> 1)
}
export const pointsOf = c => { const v = valueOf(c); return v < 10 ? v : v < wild ? 20 : 50 }
export const words = ['スキップ', 'リバース', 'ドロー2', 'ワイルド', 'ワイルドドロー4']
export const packs = n => n > 4 ? 2 : 1
export const penalty = 2
export const sorted = hand => [...hand].sort((a, b) => (colorOf(a) < 0 ? 9 : colorOf(a)) - (colorOf(b) < 0 ? 9 : colorOf(b)) || valueOf(a) - valueOf(b))

export function deal(n, random) {
  const draw = shuffle(Array.from({ length: pack * packs(n) }, (_, i) => i), random), hands = Array.from({ length: n }, () => draw.splice(0, 7))
  // The first card is always a number.
  const i = draw.findIndex(c => valueOf(c) < 10), top = draw.splice(i, 1)[0]
  return { n, hands: hands.map(sorted), draw, pile: [top], color: colorOf(top), dir: 1, turn: Math.floor(random() * n), drew: null, call: null, over: false, ply: 0, tags: [] }
}
export const top = g => g.pile.at(-1)
const fits = (g, c) => colorOf(c) === g.color || valueOf(c) === valueOf(top(g))
// A draw four is only for those who have nothing of the colour.
export function can(g, hand, c) {
  const v = valueOf(c)
  if (v === wild4) return !hand.some(o => o !== c && colorOf(o) === g.color)
  return v === wild || fits(g, c)
}
export const playable = (g, seat) => g.over || g.call || g.turn !== seat ? [] : g.hands[seat].filter(c => (g.drew === null || g.drew === c) && can(g, g.hands[seat], c))
const after = (g, seat, k = 1) => ((seat + g.dir * k) % g.n + g.n) % g.n
// Takes from the pile; what was played comes back shuffled when it is empty.
function take(g, seat, n, random) {
  const got = []
  g.draw = [...g.draw]
  while (n-- > 0) {
    if (!g.draw.length) {
      if (g.pile.length < 2) break
      g.draw = shuffle(g.pile.slice(0, -1), random)
      g.pile = g.pile.slice(-1)
      g.tags.push('切りなおし')
    }
    got.push(g.draw.pop())
  }
  g.hands[seat] = sorted([...g.hands[seat], ...got])
  return got
}
const copy = g => ({ ...g, hands: [...g.hands], pile: [...g.pile], tags: [], drawn: [], ply: g.ply + 1 })
export function play(g, seat, card, color, random) {
  if (!playable(g, seat).includes(card)) return null
  const v = valueOf(card)
  if (v >= wild && ![0, 1, 2, 3].includes(color)) return null
  const next = copy(g)
  next.hands[seat] = g.hands[seat].filter(c => c !== card)
  next.pile.push(card)
  next.color = v >= wild ? color : colorOf(card)
  next.drew = null
  if (v === reverse) { next.dir = -g.dir; next.tags.push('リバース') }
  const hit = after(next, seat)
  if (v === draw2 || v === wild4) {
    const many = v === draw2 ? 2 : 4
    next.tags.push(many === 2 ? 'ドロー2' : 'ドロー4')
    if (next.hands[seat].length) next.drawn.push({ s: hit, n: take(next, hit, many, random).length })
  }
  if (v === skip) next.tags.push('スキップ')
  // Two at the table: a reverse lets the other one sit out.
  next.turn = v === skip || v === draw2 || v === wild4 || v === reverse && g.n === 2 ? after(next, seat, 2) : hit
  if (!next.hands[seat].length) return finish(next, seat)
  if (next.hands[seat].length === 1) next.call = { s: seat }
  return next
}
function finish(g, seat) {
  const points = g.hands.map(h => h.reduce((n, c) => n + pointsOf(c), 0))
  g.points = points
  g.order = g.hands.map((_, s) => s).sort((a, b) => (b === seat) - (a === seat) || points[a] - points[b] || g.hands[a].length - g.hands[b].length)
  g.over = true
  g.turn = -1
  g.call = null
  return g
}
// One card; if it fits it may be played at once, otherwise it is the next one's turn.
export function draw(g, seat, random) {
  if (g.over || g.call || g.turn !== seat || g.drew !== null) return null
  const next = copy(g), [got] = take(next, seat, 1, random)
  next.drawn.push({ s: seat, n: got === undefined ? 0 : 1 })
  if (got !== undefined && can(next, next.hands[seat], got)) next.drew = got
  else next.turn = after(next, seat)
  return next
}
export function keep(g, seat) {
  if (g.over || g.turn !== seat || g.drew === null) return null
  return { ...copy(g), drew: null, turn: after(g, seat) }
}
// One card left: said in time, or two more to carry.
export function call(g, seat, random) {
  if (g.call?.s !== seat) return null
  const next = { ...copy(g), call: null }
  if (random) { next.drawn.push({ s: seat, n: take(next, seat, penalty, random).length }); next.tags.push('言い忘れ') } else next.tags.push('UNO')
  return next
}
export function favorite(hand, random = Math.random) {
  const n = [0, 1, 2, 3].map(c => hand.filter(o => colorOf(o) === c).length + random() * .5)
  return n.indexOf(Math.max(...n))
}
// What a resident would do: { card, color }, or null to draw (or to keep what was drawn).
export function think(g, seat, random = Math.random) {
  const list = playable(g, seat), hand = g.hands[seat]
  if (!list.length) return null
  const near = g.hands[after(g, seat)].length < 3, best = favorite(hand.filter(c => colorOf(c) >= 0), random)
  const worth = c => {
    const v = valueOf(c)
    return (v === wild4 ? near ? 30 : -12 : v === wild ? hand.length < 4 ? 6 : -9 : v >= skip ? near ? 24 : 9 : v) + (colorOf(c) === best ? 5 : 0) + random() * 4
  }
  const card = [...list].sort((a, b) => worth(b) - worth(a))[0], rest = hand.filter(c => c !== card)
  return { card, color: favorite(rest, random) }
}
