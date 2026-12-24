// Playing roulette: put chips on the felt, let the ball run, collect. The number is drawn and
// the medals are settled when the ball is thrown, so leaving in the middle loses nothing.
import { chance, chips, colorOf, most, nameOf, numbersOf, payout, throwBall, total } from './roulette.js'
import { run, spot, wheelAt } from './roulette-table.js'
import { drawChip } from './chips.js'
import { calm, number, tableFrame, tallScreen } from './table-frame.js'

const views = {
  bet: { x: .42, y: .92, z: .03, w: 1.98, d: 1.14, rise: 1.13 },
  all: { x: -.02, y: .92, z: .0, w: 2.96, d: 1.36, rise: 1.02 },
  wheel: { x: wheelAt.x, y: .93, z: 0, w: 1.0, d: .98, rise: .98, pace: 2.2 },
}
export function rouletteGame({ panel, toast, wallet, change, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'roulette', leave, audio, volume })
  const past = ui.side, tools = ui.row('gtTools'), row = ui.row('gtChips'), keys = ui.row('gtKeys')
  past.classList.add('gtPast')
  let unit, bets = {}, steps = [], former = null, chip = 5, phase = 'bet', number36, won, since = 0, clock = 0, view = 'bet', seen = [], clicked = 0, told
  const pick = chips.map((v, i) => {
    const b = ui.button('', () => { chip = v; refresh() }, 'gtChip', row), c = document.createElement('canvas')
    c.width = c.height = 104
    drawChip(c.getContext('2d'), 52, 52, 51, v, v)
    b.append(c)
    b.setAttribute('aria-label', 'チップ ' + v + '枚')
    b.title = v + '枚（' + (i + 1) + 'キー）'
    return b
  })
  const undo = ui.button('ひとつ戻す', () => { if (phase === 'bet' && steps.length) { bets = steps.pop(); refresh() } }, '', tools)
  const wipe = ui.button('全部戻す', () => { if (phase === 'bet' && total(bets)) { steps.push(bets); bets = {}; refresh() } }, '', tools)
  const again = ui.button('同じ賭け', () => {
    if (phase !== 'bet' || !former) return
    if (total(former) > wallet().medals) return toast('メダルが足りません')
    steps.push(bets)
    bets = { ...former }
    ui.sound?.drop()
    refresh()
  }, '', tools)
  ui.button('遊び方', rules, '', keys)
  const spin = ui.button('まわす', press, 'gtMain', keys)

  function open(machine) {
    unit = machine.unit
    ui.open(unit.group, wallet().medals)
    ui.sound?.play('rest')
    bets = {}
    steps = []
    phase = 'bet'
    view = 'bet'
    refresh()
    addEventListener('pointermove', hover)
  }
  function close() {
    removeEventListener('pointermove', hover)
    if (phase === 'spin' && won) toast('ルーレットの配当　' + number(won) + '枚')
    unit.clear()
    unit.turn(false)
    ui.close()
  }
  function refresh() {
    const sum = total(bets), betting = phase === 'bet'
    ui.stake(sum)
    if (betting) ui.medals(wallet().medals - sum, true)
    pick.forEach((b, i) => { b.setAttribute('aria-pressed', chips[i] === chip); b.disabled = !betting })
    undo.disabled = !betting || !steps.length
    wipe.disabled = !betting || !sum
    again.disabled = !betting || !former || !!sum
    spin.disabled = !betting
    unit.pile.facing = unit.turned ? Math.PI / 2 : 0
    unit.chips(bets)
    past.replaceChildren(...seen.slice(-9).reverse().map(n => Object.assign(document.createElement('i'), { className: colorOf(n), textContent: n })))
  }
  function put(key) {
    const had = bets[key] ?? 0, left = wallet().medals - total(bets), add = Math.min(chip, most - had)
    if (!add) return toast('1か所に賭けられるのは' + most + '枚まで')
    if (left < add) {
      const smaller = chips.filter(v => v <= left).at(-1)
      if (smaller) { chip = smaller; toast('メダルに合わせて、チップを' + chip + '枚にしました'); refresh() }
      else if (!left && !total(bets) && wallet().poi) change()
      else toast(total(bets) ? 'メダルはぜんぶ賭けています' : 'メダルが足りません。ポイがあれば両替できます')
      return
    }
    steps.push(bets)
    bets = { ...bets, [key]: had + add }
    ui.sound?.click()
    ui.quiet()
    told = nameOf(key) + '　' + number(bets[key]) + '枚　→　当たると' + number(bets[key] * 36 / numbersOf(key).length) + '枚'
    ui.banner(told, '', 1.5, 'low')
    refresh()
  }
  function press() {
    if (phase === 'show' && clock - since > .6) return next()
    if (phase === 'spin' && clock - since > 1) { since = clock - Math.max(clock - since, run.rest - .9); unit.since = since; return }
    if (phase !== 'bet') return
    const sum = total(bets)
    if (!sum) return wallet().medals ? toast('テーブルにチップを置いてください') : wallet().poi ? change() : toast('メダルが足りません。ポイがあれば両替できます')
    const w = wallet(), lucky = w.beginner('roulette')
    number36 = throwBall(bets, Math.random, lucky > 0)
    won = payout(bets, number36)
    if (!w.play(sum, won)) return
    former = bets
    steps = []
    phase = 'spin'
    since = clock
    unit.mark(null)
    unit.light([])
    unit.throw(number36, clock)
    ui.medals(w.medals - won, true)
    ui.win(0)
    ui.quiet()
    ui.sound?.lever()
    view = calm ? 'all' : 'wheel'
    clicked = 0
    refresh()
  }
  function land() {
    phase = 'show'
    since = clock
    seen.push(number36)
    const sum = total(bets), prize = won > sum ? wallet().prize('roulette') : 0, color = { red: '赤', black: '黒', green: '緑' }[colorOf(number36)]
    unit.mark(number36)
    unit.light([number36])
    bets = Object.fromEntries(Object.entries(bets).filter(([key]) => numbersOf(key).includes(number36)))
    unit.chips(bets)
    ui.medals(wallet().medals)
    ui.win(won + prize)
    const tier = won >= sum * 12 ? 3 : won >= sum * 2.5 ? 2 : won > sum ? 1 : won ? 0 : -1
    if (prize) ui.banner('ビギナーズラック！', number36 + '（' + color + '）　' + number(won) + '枚 ＋ ' + number(prize) + '枚', 3.4, 'luck')
    else ui.banner(number36 + '　' + color, won ? number(won) + '枚' : 'ざんねん', won ? 2.6 : 1.7, won ? 'big' : '')
    ui.sound?.win(prize ? 3 : Math.max(0, tier))
    if (tier < 0) ui.sound?.miss()
    unit.wait = prize ? 3.5 : won ? 2.7 : 1.8
    past.replaceChildren()
    view = 'all'
    const kept = bets
    refresh()
    bets = kept
  }
  function next() {
    phase = 'bet'
    bets = {}
    view = 'bet'
    unit.path = null
    unit.ball.visible = false
    unit.light([])
    ui.win(0)
    refresh()
  }
  function frame(time, dt) {
    clock = time
    const turned = tallScreen()
    if (unit.turned !== turned) { unit.turn(turned); refresh() }
    if (phase === 'spin') {
      const b = unit.at, t = time - since
      // A tick for every fret and canoe the ball touches on its way down.
      if (b?.hop != null && b.hop < .004 && t > run.drop - .2 && time - clicked > .09) { clicked = time; ui.sound?.click() }
      if (t >= run.rest) land()
    } else if (phase === 'show' && time - since > unit.wait) next()
    ui.frame(time, dt, { ...views[view], turned })
  }
  const at = (x, y) => { const p = ui.onTable(x, y, .9165); return p && spot(p.x, p.z, unit.turned ? .17 : .2) }
  function hover(e) {
    if (e.pointerType === 'touch' || phase !== 'bet' || !unit) return
    const key = e.target.tagName === 'CANVAS' ? at(e.clientX, e.clientY) : null
    unit.light(key ? numbersOf(key) : [])
  }
  function click(x, y) {
    if (phase !== 'bet') return press()
    const key = at(x, y)
    if (!key) return
    unit.light(numbersOf(key))
    put(key)
  }
  function rules() {
    const line = (what, how, key) => `<tr><td>${what}</td><td>${how}</td><td>${36 / numbersOf(key).length}倍</td><td>約${(chance(key) * 100).toFixed(chance(key) < .1 ? 1 : 0)}%</td></tr>`
    panel('ルーレット', `<p>玉がどの数字に入るかを当てます。チップを選んで、テーブルの好きな場所をタップしてください。何か所に賭けてもかまいません。</p>
      <table class="gtTable"><tr><th>賭け方</th><th>置く場所</th><th>当たると</th><th>当たりやすさ</th></tr>
      ${line('赤・黒、偶数・奇数、1〜18・19〜36', '名前の枠', 'red')}${line('12個まとめて', '1〜12などの枠、右はしの「3倍」', 'dozen1')}
      ${line('4つの数字', '4つの枠の角', '1-2-4-5')}${line('3つの数字', '列の下の線', '1-2-3')}${line('2つの数字', '枠と枠の境目の線', '1-2')}${line('1つの数字', '数字の枠', '17')}</table>
      <p><small>この店の玉は少しお客さんの味方で、外れそうなときに投げ直してくれることがあります。</small></p>`)
  }
  return {
    camera: ui.camera, open, close, frame, click, refresh: () => phase === 'bet' && refresh(),
    key(e) {
      if (e.code === 'Escape') return leave()
      const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code)
      if (i >= 0) { chip = chips[i]; refresh() }
      if (e.code === 'Backspace') { e.preventDefault(); undo.click() }
      if (['Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) press() }
    },
    look: () => ({ phase, bets, number: number36, won, chip, unit, view }),
    set(v) { if (v.bets) { bets = v.bets; refresh() } if (v.press) press() },
  }
}
