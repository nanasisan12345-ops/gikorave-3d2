// Blackjack: rules only. Cards are numbers 0 to 51: suit * 13 + rank, rank 0 is the ace.
// Six packs are so many that every card is drawn afresh. The dealer stands on 17.
export const bets = [5, 10, 20, 50, 100]
export const suits = ['♠', '♥', '♦', '♣']
export const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
// The house is kind: a poor second card, or a good one for the dealer, is sometimes changed.
export const kindness = { hand: .26, dealer: .20 }

export const rankOf = card => card % 13
export const worth = card => Math.min(10, rankOf(card) + 1)
export function count(cards) {
  let sum = cards.reduce((n, c) => n + worth(c), 0)
  const soft = cards.some(c => rankOf(c) === 0) && sum + 10 <= 21
  return { sum: soft ? sum + 10 : sum, soft }
}
export const natural = cards => cards.length === 2 && count(cards).sum === 21
const card = random => Math.floor(random() * 52)
const cardWorth = (n, random) => {
  const ranks = n === 11 ? [0] : n === 10 ? [9, 10, 11, 12] : [n - 1]
  return Math.floor(random() * 4) * 13 + ranks[Math.floor(random() * ranks.length)]
}

// A round as plain data, so that it can be kept and finished later.
export function deal(stake, random = Math.random, lucky = false) {
  let mine = [card(random), card(random)], house = [card(random), card(random)]
  if (lucky && random() < .88) {
    const [a, b] = [[11, 10], [10, 10], [11, 9], [6, 5], [10, 9]][Math.floor(random() * 5)]
    mine = [cardWorth(a, random), cardWorth(b, random)]
    house = [cardWorth(4 + Math.floor(random() * 3), random), cardWorth(10, random)]
  } else {
    const { sum, soft } = count(mine)
    if (!soft && sum > 11 && sum < 17 && random() < kindness.hand) mine[1] = card(random)
  }
  const round = { stake, lucky, house, hands: [{ cards: mine, stake, done: natural(mine) }], at: 0, over: false }
  if (natural(mine) || natural(house)) round.hands[0].done = round.over = true
  return round
}
export const current = round => round.over ? null : round.hands[round.at] ?? null
export const canDouble = round => current(round)?.cards.length === 2
export const canSplit = round => round.hands.length === 1 && current(round)?.cards.length === 2 && worth(current(round).cards[0]) === worth(current(round).cards[1])
const copy = round => ({ ...round, house: [...round.house], hands: round.hands.map(h => ({ ...h, cards: [...h.cards] })) })
function move(round) {
  while (round.at < round.hands.length && round.hands[round.at].done) round.at++
  if (round.at >= round.hands.length) round.over = true
  return round
}
export function hit(from, random = Math.random) {
  const round = copy(from), hand = current(round)
  if (!hand) return from
  hand.cards.push(card(random))
  hand.done = count(hand.cards).sum >= 21
  return move(round)
}
export function stand(from) {
  const round = copy(from), hand = current(round)
  if (!hand) return from
  hand.done = true
  return move(round)
}
export function double(from, random = Math.random) {
  if (!canDouble(from)) return from
  const round = copy(from), hand = current(round)
  hand.stake *= 2
  hand.doubled = true
  hand.cards.push(card(random))
  hand.done = true
  return move(round)
}
export function split(from, random = Math.random) {
  if (!canSplit(from)) return from
  const round = copy(from), [{ cards: [a, b], stake }] = round.hands, ace = rankOf(a) === 0
  // Two aces get one card each.
  round.hands = [a, b].map(c => {
    const cards = [c, card(random)]
    return { cards, stake, split: true, done: ace || count(cards).sum === 21 }
  })
  round.at = 0
  return move(round)
}
// The dealer turns the hidden card over and draws to 17. Returns the finished round.
export function finish(from, random = Math.random) {
  const round = copy(from)
  while (!round.over) Object.assign(round, stand(round))
  const alive = round.hands.filter(h => count(h.cards).sum <= 21), first = natural(round.hands[0].cards) && round.hands.length === 1
  if (alive.length && !first && !natural(round.house)) {
    const best = Math.max(...alive.map(h => count(h.cards).sum))
    while (count(round.house).sum < 17) {
      let next = card(random)
      const good = c => { const { sum } = count([...round.house, c]); return sum <= 21 && sum >= Math.max(17, best) }
      for (let i = 0; i < (round.lucky ? 9 : 1) && good(next) && (round.lucky || random() < kindness.dealer); i++) next = card(random)
      round.house.push(next)
    }
  }
  const house = count(round.house).sum
  round.hands = round.hands.map(h => {
    const { sum } = count(h.cards), mine = natural(h.cards) && !h.split, theirs = natural(round.house)
    const result = sum > 21 ? 'bust' : mine && !theirs ? 'natural' : theirs && !mine ? 'lose' : house > 21 || sum > house ? 'win' : sum === house ? 'push' : 'lose'
    return { ...h, result, pay: { bust: 0, lose: 0, push: h.stake, win: h.stake * 2, natural: Math.ceil(h.stake * 2.5) }[result] }
  })
  round.pay = round.hands.reduce((n, h) => n + h.pay, 0)
  round.paid = round.hands.reduce((n, h) => n + h.stake, 0)
  round.closed = true
  return round
}
// What the browser kept, read with care.
export function valid(r) {
  const cards = list => Array.isArray(list) && list.length > 1 && list.length < 22 && list.every(c => Number.isInteger(c) && c >= 0 && c < 52)
  if (!r || r.closed || !bets.includes(r.stake) || !cards(r.house) || !Array.isArray(r.hands) || !r.hands.length || r.hands.length > 2) return null
  if (!r.hands.every(h => cards(h?.cards) && (h.stake === r.stake || h.stake === r.stake * 2))) return null
  return copy({ ...r, at: r.at === 1 ? 1 : 0, over: !!r.over })
}
// A sound way to play, for the hint and for the tests.
export function advice(round) {
  const hand = current(round), { sum, soft } = count(hand.cards), up = worth(round.house[0]) === 1 ? 11 : worth(round.house[0])
  if (canSplit(round)) {
    const w = worth(hand.cards[0])
    if (w === 1 || w === 8 || ([2, 3, 6, 7, 9].includes(w) && up < 7)) return 'split'
  }
  if (canDouble(round) && !soft && (sum === 11 || (sum === 10 && up < 10) || (sum === 9 && up > 2 && up < 7))) return 'double'
  if (soft) return sum > 18 || (sum === 18 && up < 9) ? 'stand' : 'hit'
  return sum > 16 || (sum > 12 && up < 7) || (sum === 12 && up > 3 && up < 7) ? 'stand' : 'hit'
}
