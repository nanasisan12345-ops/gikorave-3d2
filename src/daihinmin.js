// 大貧民: the rules alone. The town server deals and decides with them, the page uses the same to
// show which cards can be played. A game is plain data; every step gives a new one or null.
//
// A card is a number: four of a rank after each other from 3 up to 2 (0-51), then the two jokers
// (52, 53). A second pack begins at 54.
export const pack = 54
export const suitOf = c => c % pack > 51 ? 4 : c % pack % 4
// 0 is a three, 12 a two, 13 a joker.
export const rankOf = c => c % pack > 51 ? 13 : c % pack >> 2
export const suits = ['♠', '♥', '♦', '♣', '']
export const ranks = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2', 'JOKER']
const eight = 5, jack = 8, two = 12, joker = 13, three = 0

export const options = [
  { id: 'revolution', name: '革命', about: '同じ数字4枚以上で、強さがさかさまになる' },
  { id: 'eight', name: '8切り', about: '8を出すと場が流れて、もう一度自分の番' },
  { id: 'stairs', name: '階段', about: '同じマークの続き番号を、3枚以上まとめて出せる' },
  { id: 'joker', name: 'ジョーカー', about: 'どのカードの代わりにもなる。1枚なら最強' },
  { id: 'spade3', name: 'スペードの3返し', about: '1枚だけのジョーカーに、スペードの3で勝てる' },
  { id: 'bind', name: '縛り', about: '同じマークが続いたら、場が流れるまでそのマークだけ' },
  { id: 'back', name: '11バック', about: 'Jが出ると、場が流れるまで強さがさかさま' },
  { id: 'foul', name: '反則上がり', about: '2・8・ジョーカーでは上がれない（革命中は2でなく3）' },
  { id: 'fall', name: '都落ち', about: '大富豪が1位になれないと、その場で大貧民' },
  { id: 'trade', name: 'カード交換', about: '2回戦から、上の人と下の人がカードを交換する' },
]
const only = (...on) => Object.fromEntries(options.map(o => [o.id, on.includes(o.id)]))
export const sets = [
  { id: 'easy', name: 'かんたん', about: '革命・8切り', rules: only('revolution', 'eight') },
  { id: 'usual', name: '標準', about: '革命・8切り・階段・ジョーカー・スペードの3返し', rules: only('revolution', 'eight', 'stairs', 'joker', 'spade3') },
]
export const readRules = v => Object.fromEntries(options.map(o => [o.id, v?.[o.id] === true]))
export const setOf = rules => sets.findIndex(s => options.every(o => s.rules[o.id] === rules[o.id]))
export const packs = n => n > 6 ? 2 : 1
// What a place at the end is called.
export function titleOf(place, n) {
  if (!place) return '大富豪'
  if (place === n - 1) return '大貧民'
  return place === 1 ? '富豪' : place === n - 2 ? '貧民' : '平民'
}

export function shuffle(cards, random) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)), c = cards[i]
    cards[i] = cards[j]
    cards[j] = c
  }
  return cards
}
const byRank = (a, b) => rankOf(a) - rankOf(b) || suitOf(a) - suitOf(b)
export const sorted = (hand, turned = false) => [...hand].sort((a, b) => {
  const x = rankOf(a), y = rankOf(b)
  return (x === joker ? 99 : turned ? -x : x) - (y === joker ? 99 : turned ? -y : y) || suitOf(a) - suitOf(b)
})
export const turned = g => g.rev !== g.back
// How strong a rank is just now.
export const power = (rank, up) => rank === joker ? joker : up ? two - rank : rank

// `prev`: the seats in the order of the last game, for the exchange and the fall of the richest.
export function deal(n, rules, random, prev = null) {
  const cards = []
  for (let p = 0; p < packs(n); p++) for (let c = 0; c < (rules.joker ? pack : 52); c++) cards.push(p * pack + c)
  shuffle(cards, random)
  const hands = Array.from({ length: n }, () => []), first = Math.floor(random() * n)
  cards.forEach((c, i) => hands[(first + i) % n].push(c))
  const g = { n, rules, hands: hands.map(h => h.sort(byRank)), turn: 0, last: -1, field: null, passed: Array(n).fill(false), rev: false, back: false, bind: null, done: [], fouls: [], fallen: -1, prev: prev?.length === n ? prev : null, trade: null, over: false, ply: 0 }
  g.turn = g.prev ? g.prev[n - 1] : Math.max(0, g.hands.findIndex(h => h.includes(2)))
  if (g.prev && rules.trade) {
    // The poor hand over their best at once; what they get back is up to the rich.
    g.trade = []
    const pairs = n > 3 ? [[0, n - 1, 2], [1, n - 2, 1]] : [[0, n - 1, 1]]
    for (const [up, down, many] of pairs) {
      const from = g.prev[down], to = g.prev[up], best = [...g.hands[from]].sort((a, b) => byRank(b, a)).slice(0, many)
      g.hands[from] = g.hands[from].filter(c => !best.includes(c))
      g.hands[to] = [...g.hands[to], ...best].sort(byRank)
      g.trade.push({ from, to, many, got: best, back: null })
    }
  }
  return g
}
export function giveBack(g, seat, cards) {
  const t = g.trade?.find(t => t.to === seat && !t.back)
  if (!t || cards.length !== t.many || new Set(cards).size !== t.many || !cards.every(c => g.hands[seat].includes(c))) return null
  const next = { ...g, hands: [...g.hands], trade: g.trade.map(o => o === t ? { ...t, back: cards } : o), ply: g.ply + 1 }
  next.hands[seat] = g.hands[seat].filter(c => !cards.includes(c))
  next.hands[t.from] = [...g.hands[t.from], ...cards].sort(byRank)
  if (next.trade.every(t => t.back)) { next.traded = next.trade; next.trade = null }
  return next
}

// Everything these cards can stand for: a set of one rank, or a run of one suit.
export function read(cards, rules) {
  const real = cards.filter(c => rankOf(c) !== joker), count = cards.length, wild = count - real.length, list = []
  if (!count) return list
  if (!real.length) return [{ kind: 'set', rank: joker, count, suits: [] }]
  const rs = real.map(rankOf), low = Math.min(...rs), high = Math.max(...rs), marks = real.map(suitOf).sort()
  if (low === high) list.push({ kind: 'set', rank: low, count, suits: marks, wild })
  if (rules.stairs && count > 2 && new Set(rs).size === rs.length && new Set(marks).size === 1 && high - low < count)
    for (let s = Math.max(0, high - count + 1); s <= Math.min(low, 13 - count); s++) list.push({ kind: 'run', rank: s, count, suits: [marks[0]], wild })
  return list
}
const covers = (suits, bind) => { const left = [...bind]; return suits.every(s => { const i = left.indexOf(s); if (i < 0) return false; left.splice(i, 1); return true }) }
function beats(g, play, cards) {
  const f = g.field, up = turned(g)
  if (!f) return true
  if (play.kind !== f.kind || play.count !== f.count) return false
  if (g.rules.spade3 && f.count === 1 && f.rank === joker && cards[0] % pack === 0) return true
  if (g.bind && !covers(play.suits, g.bind)) return false
  return power(play.rank, up) > power(f.rank, up)
}
// What the cards would be if they were played now; the strongest reading that is allowed.
export function reading(g, cards) {
  const up = turned(g), all = read(cards, g.rules).filter(p => beats(g, p, cards))
  return all.sort((a, b) => (a.kind === 'run') - (b.kind === 'run') || power(b.rank, up) - power(a.rank, up))[0] ?? null
}
export const inPlay = (g, s) => g.hands[s].length > 0 && s !== g.fallen
function following(g, from, ok) {
  for (let i = 1; i <= g.n; i++) { const s = (from + i) % g.n; if (ok(s)) return s }
  return -1
}
function clear(g, lead) {
  Object.assign(g, { field: null, back: false, bind: null, passed: Array(g.n).fill(false), last: -1 })
  g.turn = inPlay(g, lead) ? lead : following(g, lead, s => inPlay(g, s))
  g.tags.push('流れ')
}
// Would these cards be a foul as the last ones?
export function foul(g, cards) {
  if (!g.rules.foul) return false
  const strong = turned(g) ? three : two
  return cards.some(c => { const r = rankOf(c); return r === joker || r === strong || g.rules.eight && r === eight }) || !!g.field && g.field.rank === joker && g.field.count === 1
}
function settle(g) {
  const left = Array.from({ length: g.n }, (_, s) => s).filter(s => inPlay(g, s))
  if (left.length > 1) return false
  g.order = [...g.done, ...left, ...[...g.fouls].reverse(), ...g.fallen < 0 ? [] : [g.fallen]]
  g.over = true
  g.turn = -1
  return true
}
export function play(g, seat, cards) {
  if (g.over || g.trade || g.turn !== seat || !Array.isArray(cards) || !cards.length || new Set(cards).size !== cards.length || !cards.every(c => g.hands[seat].includes(c))) return null
  const p = reading(g, cards)
  if (!p) return null
  const { rules } = g, spade = !!g.field && g.field.rank === joker && g.field.count === 1 && cards[0] % pack === 0 && p.rank !== joker, wrong = foul(g, cards)
  const next = { ...g, hands: [...g.hands], passed: [...g.passed], done: [...g.done], fouls: [...g.fouls], tags: [], ply: g.ply + 1, last: seat }
  next.hands[seat] = g.hands[seat].filter(c => !cards.includes(c))
  // The suits have to be the same without a joker's help.
  if (rules.bind && !g.bind && g.field && !p.wild && !g.field.wild && p.suits.length && p.suits.join() === g.field.suits.join()) { next.bind = p.suits; next.tags.push('縛り') }
  next.field = { ...p, cards: arranged(cards, p), by: seat }
  if (rules.revolution && (p.kind === 'set' ? p.count > 3 : p.count > 4)) { next.rev = !g.rev; next.tags.push('革命') }
  if (rules.back && p.kind === 'set' && p.rank === jack && !next.back) { next.back = true; next.tags.push('11バック') }
  if (!next.hands[seat].length) {
    if (wrong) { next.fouls.push(seat); next.tags.push('反則上がり') }
    else {
      next.done.push(seat)
      next.tags.push('上がり')
      const rich = next.prev?.[0]
      if (rules.fall && next.done.length === 1 && rich !== undefined && rich !== seat && inPlay(next, rich)) { next.fallen = rich; next.tags.push('都落ち') }
    }
  }
  if (settle(next)) return next
  const cut = rules.eight && (p.kind === 'set' ? p.rank === eight : p.rank <= eight && p.rank + p.count > eight)
  if (cut || spade) {
    next.tags.push(cut ? '8切り' : 'スペ3返し')
    clear(next, seat)
  } else onward(next, seat)
  return next
}
// Cards in the order they are laid on the table.
export function arranged(cards, p) {
  if (p.kind === 'set') return [...cards].sort(byRank)
  const wild = cards.filter(c => rankOf(c) === joker), out = []
  for (let r = p.rank; r < p.rank + p.count; r++) out.push(cards.find(c => rankOf(c) === r) ?? wild.pop())
  return out
}
// The next who may still answer; nobody left means that the table is cleared for whoever was last.
function onward(g, from) {
  const s = following(g, from, s => s !== g.last && inPlay(g, s) && !g.passed[s])
  if (s < 0) clear(g, g.last)
  else g.turn = s
}
export function pass(g, seat) {
  if (g.over || g.trade || g.turn !== seat || !g.field) return null
  const next = { ...g, passed: g.passed.map((p, s) => p || s === seat), tags: [], ply: g.ply + 1 }
  onward(next, seat)
  return next
}

/* ------- what can be played, and what a resident would play */
const choose = (list, k) => !k ? [[]] : list.length < k ? [] : [...choose(list.slice(1), k - 1).map(c => [list[0], ...c]), ...choose(list.slice(1), k)]
export function plays(g, seat, most = 400) {
  const hand = g.hands[seat], jokers = hand.filter(c => rankOf(c) === joker), out = [], f = g.field, add = cards => { if (out.length < most && reading(g, cards)) out.push(cards) }
  const groups = new Map()
  for (const c of hand) if (rankOf(c) !== joker) groups.set(rankOf(c), [...groups.get(rankOf(c)) ?? [], c])
  if (!f || f.kind === 'set') {
    for (const list of groups.values()) for (let n = f?.count ?? 1; n <= (f?.count ?? list.length + jokers.length); n++) for (let w = Math.max(0, n - list.length); w <= Math.min(jokers.length, n - 1); w++) for (const c of choose(list, n - w)) add([...c, ...jokers.slice(0, w)])
    for (let n = f?.count ?? 1; n <= (f?.count ?? jokers.length) && n <= jokers.length; n++) add(jokers.slice(0, n))
  }
  if (g.rules.stairs && (!f || f.kind === 'run')) for (let s = 0; s < 4; s++) {
    const own = new Map(hand.filter(c => suitOf(c) === s).map(c => [rankOf(c), c]))
    for (let low = 0; low < 11; low++) for (let n = f?.count ?? 3; n <= (f?.count ?? 13 - low) && low + n <= 13; n++) {
      const cards = [], free = [...jokers]
      for (let r = low; r < low + n; r++) cards.push(own.get(r) ?? free.pop())
      if (!cards.includes(undefined) && cards.filter(c => rankOf(c) !== joker).length > 1) add(cards)
    }
  }
  return out
}
export function think(g, seat, random = Math.random) {
  const hand = g.hands[seat], list = plays(g, seat), up = turned(g), size = r => hand.filter(c => rankOf(c) === r).length
  if (!list.length) return null
  const least = Math.min(...g.hands.filter((h, s) => s !== seat && inPlay(g, s)).map(h => h.length))
  let best = null, cost = Infinity
  for (const cards of list) {
    const p = reading(g, cards), rest = hand.filter(c => !cards.includes(c)), rs = cards.map(rankOf)
    if (!rest.length && !foul(g, cards)) return cards
    let v = rs.reduce((n, r) => n + power(r, up), 0) / rs.length - cards.length * (g.field ? 0 : 1.7)
    // Jokers, twos and eights are kept for later, sets are not torn apart.
    v += rs.filter(r => r === joker).length * 9 + rs.filter(r => power(r, up) === 12).length * 3 + (g.rules.eight && rs.includes(eight) ? rest.length > 4 ? 3 : -4 : 0)
    if (p.kind === 'set' && p.rank !== joker) v += (size(p.rank) - rs.filter(r => r === p.rank).length) * 2.4
    if (p.kind === 'run') v += rs.reduce((n, r) => n + (r !== joker && size(r) > 1 ? 1.2 : 0), 0) - 2
    if (!rest.length || foul({ ...g, field: null }, rest) && rest.length < 3) v += 14
    v += random() * 1.6
    if (v < cost) { cost = v; best = cards }
  }
  // Too dear for now, unless somebody is about to finish.
  return g.field && cost > 8 + (14 - Math.min(14, hand.length)) * .7 + (least < 4 ? 9 : 0) ? null : best
}
// What a rich resident returns: single low cards, never a special one if it can be helped.
export function spare(g, seat) {
  const { many } = g.trade.find(t => t.to === seat && !t.back), hand = g.hands[seat], size = r => hand.filter(c => rankOf(c) === r).length
  const cost = c => rankOf(c) + (size(rankOf(c)) - 1) * 5 + (g.rules.eight && rankOf(c) === eight ? 6 : 0) + (g.rules.spade3 && c % pack === 0 ? 4 : 0)
  return [...hand].sort((a, b) => cost(a) - cost(b)).slice(0, many)
}
// When the time is up: the cheapest card on an empty table, otherwise a pass.
export const forced = (g, seat) => g.field ? null : [sorted(g.hands[seat], turned(g))[0]]
