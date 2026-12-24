// Playing blackjack. The round is kept after every step: whoever leaves in the middle has
// the hand played out as it stands and is paid.
import { bets, canDouble, canSplit, count, current, deal, double, finish, hit, split, stand, valid } from './blackjack.js'
import { drawChip } from './chips.js'
import { number, tableFrame, tallScreen } from './table-frame.js'

const words = { win: '勝ち', push: '引き分け', lose: '負け', bust: 'バースト', natural: 'ブラックジャック！' }
export function blackjackGame({ panel, toast, wallet, change, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'blackjack', leave, audio, volume })
  const row = ui.row('gtChips'), keys = ui.row('gtKeys'), acts = ui.row('gtActs')
  const tags = ui.side
  tags.classList.add('gtTags')
  let unit, yaw = 0, bet = 10, phase = 'bet', round = null, since = 0, clock = 0, prize = 0, before = 0
  const pick = bets.map(v => {
    const b = ui.button('', () => { bet = v; refresh() }, 'gtChip', row), c = document.createElement('canvas')
    c.width = c.height = 104
    drawChip(c.getContext('2d'), 52, 52, 51, v === 20 ? 10 : v, v)
    b.append(c)
    b.setAttribute('aria-label', v + '枚賭ける')
    return b
  })
  ui.button('遊び方', rules, '', keys)
  const start = ui.button('くばる', begin, 'gtMain', keys)
  const act = {
    hit: ui.button('もう1枚', () => step('hit'), '', acts), stand: ui.button('止める', () => step('stand'), 'gtMain', acts),
    double: ui.button('倍がけ', () => step('double'), '', acts), split: ui.button('分ける', () => step('split'), '', acts),
  }

  function open(machine) {
    unit = machine.unit
    yaw = unit.group.rotation.y
    const left = valid(wallet().table)
    if (left) {
      const done = finish(left)
      wallet().play(0, done.pay, null)
      toast('途中だったブラックジャックの配当　' + number(done.pay) + '枚')
    }
    ui.open(unit.group, wallet().medals)
    ui.sound?.play('rest')
    if (bet > wallet().medals) bet = bets.filter(v => v <= wallet().medals).at(-1) ?? bets[0]
    phase = 'bet'
    round = null
    refresh()
  }
  function close() {
    if (phase === 'play') {
      const done = finish(round)
      wallet().play(0, done.pay, null)
      toast('途中の手は、そのまま止めました。配当　' + number(done.pay) + '枚')
    }
    unit.clear()
    ui.close()
  }
  const stacks = () => round
    ? round.hands.flatMap((h, i) => {
      const x = round.hands.length > 1 ? (i ? .31 : -.31) : 0, z = x ? .377 : .44, own = [{ x: x + (h.doubled ? -.05 : 0), z, amount: h.stake / (h.doubled ? 2 : 1) }, ...h.doubled ? [{ x: x + .05, z, amount: h.stake / 2 }] : []]
      return round.closed ? h.pay ? [...own, ...h.pay > h.stake ? [{ x: x + .13, z: z - .01, amount: h.pay - h.stake }] : []] : [] : own
    })
    : [{ x: 0, z: .44, amount: bet }]
  function refresh() {
    const betting = phase === 'bet', w = wallet()
    row.hidden = keys.hidden = !betting
    acts.hidden = betting
    pick.forEach((b, i) => { b.setAttribute('aria-pressed', bets[i] === bet) })
    ui.stake(round ? round.hands.reduce((n, h) => n + h.stake, 0) : bet)
    const ready = phase === 'play' && unit.still
    act.hit.disabled = act.stand.disabled = !ready
    act.double.disabled = !ready || !canDouble(round) || w.medals < round.stake
    act.split.disabled = !ready || !canSplit(round) || w.medals < round.stake
    unit.chips(stacks())
    label()
  }
  // The points beside the cards, set where the cards are on the screen.
  function label() {
    const show = round && unit.cards.size, list = []
    if (show) {
      const opened = phase === 'house' || phase === 'show', house = opened ? count(round.house.slice(0, shownHouse())).sum : count([round.house[0]]).sum
      list.push(['ディーラー　' + house + (opened ? '' : ' ＋ ?'), 0, -.232, ''])
      round.hands.forEach((h, i) => {
        const { sum, soft } = count(h.cards), x = round.hands.length > 1 ? (i ? .27 : -.27) : 0
        list.push([phase === 'show' ? words[h.result] + '　' + sum : (soft && sum < 21 ? sum - 10 + ' か ' : '') + sum, x, x ? .10 : .352, phase === 'show' ? h.result : phase === 'play' && i === round.at ? 'on' : ''])
      })
    }
    while (tags.children.length > list.length) tags.lastChild.remove()
    while (tags.children.length < list.length) tags.append(document.createElement('b'))
    list.forEach(([text, x, z, cls], i) => {
      const b = tags.children[i]
      if (b.textContent !== text) b.textContent = text
      b.className = cls
      const p = unit.lane.localToWorld(unit.lane.position.clone().set(x, .02, z)).project(ui.camera)
      b.style.transform = `translate(-50%,-50%) translate(${(p.x + 1) / 2 * innerWidth}px,${(1 - p.y) / 2 * innerHeight}px)`
    })
  }
  const shownHouse = () => [...unit.cards].filter(([k, c]) => k[0] === 'd' && c.wait <= 0 && c.up > .5).length || 1

  function begin() {
    if (phase !== 'bet') return
    const w = wallet()
    if (bet > w.medals) {
      const smaller = bets.filter(v => v <= w.medals).at(-1)
      if (smaller) { bet = smaller; toast('メダルに合わせて ' + bet + '枚賭けにしました'); return refresh() }
      return w.poi ? change() : toast('メダルが足りません。1回5枚からです')
    }
    round = deal(bet, Math.random, w.beginner('blackjack') > 0)
    if (!w.play(bet, 0, round)) return
    before = w.medals
    ui.medals(before, true)
    ui.win(0)
    ui.quiet()
    prize = 0
    phase = 'play'
    unit.show(round, false)
    ui.sound?.drop()
    refresh()
  }
  function step(what) {
    if (phase !== 'play' || !unit.still || act[what].disabled) return
    const next = { hit, stand, double, split }[what](round), more = what === 'double' || what === 'split' ? round.stake : 0
    if (next === round || !wallet().play(more, 0, next)) return
    round = next
    before = wallet().medals
    ui.medals(before, true)
    ui.sound?.click()
    unit.show(round, false)
    refresh()
  }
  // All hands are done: decided and paid at once, then shown card by card.
  function settle() {
    round = finish(round)
    const w = wallet()
    w.play(0, round.pay, null)
    prize = round.pay > round.paid ? w.prize('blackjack') : 0
    phase = 'house'
    unit.show(round, true)
    refresh()
  }
  function reveal() {
    phase = 'show'
    since = clock
    const { pay, paid, hands } = round, best = hands.find(h => h.result === 'natural') ? 3 : pay > paid ? 2 : -1
    ui.medals(wallet().medals)
    ui.win(pay + prize)
    if (prize) ui.banner('ビギナーズラック！', number(pay) + '枚 ＋ ' + number(prize) + '枚', 3.4, 'luck')
    else if (hands.length === 1) ui.banner(words[hands[0].result], pay ? (pay === paid ? '賭けたメダルが戻ります' : number(pay) + '枚') : '', pay > paid ? 2.4 : 1.7, pay > paid ? 'big' : '')
    else ui.banner(pay > paid ? '勝ち' : pay === paid ? '引き分け' : 'ざんねん', pay ? number(pay) + '枚' : '', 2.2, pay > paid ? 'big' : '')
    if (best > 0) ui.sound?.win(prize ? 3 : best)
    else if (pay) ui.sound?.win(0)
    else ui.sound?.miss()
    refresh()
  }
  function next() {
    phase = 'bet'
    round = null
    unit.show(null)
    ui.win(0)
    refresh()
  }
  let was = null
  function frame(time, dt) {
    clock = time
    if (unit.dealt) ui.sound?.hiss(ui.sound.c.currentTime, .06, .12, 'bandpass', 2600)
    if (phase === 'play' && round.over && unit.still) settle()
    else if (phase === 'house' && unit.still) reveal()
    else if (phase === 'show' && clock - since > (prize ? 3.8 : 2.6)) next()
    if (unit.still !== was) { was = unit.still; refresh() }
    const tall = tallScreen(), two = round?.hands.length > 1
    ui.frame(time, dt, { x: 0, y: .92, z: tall ? .10 : .12, w: tall ? two ? .98 : .84 : 1.5, d: tall ? .92 : .86, rise: tall ? 1.02 : .92, h: .06, yaw })
    label()
  }
  function click() {
    if (phase === 'show' && clock - since > .7) next()
  }
  function rules() {
    panel('ブラックジャック', `<p>配られたカードの合計を21に近づけて、ディーラーに勝つゲームです。21を超えると負けです。</p>
      <table class="gtTable"><tr><th>カード</th><th>点数</th></tr><tr><td>2〜10</td><td>数字のとおり</td></tr><tr><td>J・Q・K</td><td>10</td></tr><tr><td>A</td><td>1か11の、都合のいい方</td></tr></table>
      <h3>できること</h3><table class="gtTable"><tr><td>もう1枚</td><td>カードを引く</td></tr><tr><td>止める</td><td>今の合計で勝負する</td></tr><tr><td>倍がけ</td><td>賭けを2倍にして、1枚だけ引く</td></tr><tr><td>分ける</td><td>同じ点の2枚を、2つの手に分ける</td></tr></table>
      <h3>配当</h3><p>勝つと賭けた枚数の2倍、最初の2枚で21（ブラックジャック）なら2.5倍。同じ点なら賭けた分が戻ります。ディーラーは17以上で必ず止まります。</p>`)
  }
  return {
    camera: ui.camera, open, close, frame, click, refresh,
    key(e) {
      if (e.code === 'Escape') return leave()
      if (['Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (e.repeat) return; return phase === 'bet' ? begin() : phase === 'play' ? step('hit') : click() }
      const what = { KeyH: 'hit', KeyS: 'stand', KeyD: 'double', KeyP: 'split' }[e.code]
      if (what) return step(what)
      const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code)
      if (i >= 0 && phase === 'bet') { bet = bets[i]; refresh() }
    },
    look: () => ({ phase, round, bet, prize, unit, current: round && current(round) }),
    set(v) { if (v.round) { round = v.round; phase = 'play'; unit.show(round, false); refresh() } if (v.do) step(v.do); if (v.begin) begin() },
  }
}
