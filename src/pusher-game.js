// Playing the medal pusher: aim, drop medals, wait for the edge to give way. A medal that
// goes through the green ring starts the lottery on the screen, and every win moves the cat
// over the map of the treasure islands (treasure.js).
import { draw, field, giant, most, nozzle, prizes } from './pusher.js'
import { number, tableFrame, tallScreen } from './table-frame.js'
import { Voyage, bronze, silver, strides } from './treasure.js'

const step = 1 / 60, pause = .21
export function pusherGame({ panel, toast, wallet, change, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'pusher', stake: '入れた枚数', leave, audio, volume })
  const keys = ui.row('gtKeys gtAim')
  let side, aim = 0, held = false, last = -9, clock = 0, rest = 0, used = 0, got = 0, tally = 0, queue = 0, lottery = null, pours = 0, giants = 0, poured = 0, kept = 0, turn = 0, warned = 0
  let voyage, act = null, asked = null, look = {}, near = 0, owed = 0
  const hold = (b, start, end = () => {}) => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); start() })
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, end)
  }
  const left = ui.button('◀', () => {}, '', keys), main = ui.button('メダルを入れる', () => {}, 'gtMain', keys), right = ui.button('▶', () => {}, '', keys)
  left.setAttribute('aria-label', '左へ')
  right.setAttribute('aria-label', '右へ')
  hold(left, () => { turn = -1 }, () => { turn = 0 })
  hold(right, () => { turn = 1 }, () => { turn = 0 })
  hold(main, () => { held = true; shoot() }, () => { held = false })
  ui.button('遊び方', rules, '', keys)
  // Which way at a fork, which chest at the end: buttons above the bar.
  const pick = document.createElement('div')
  pick.className = 'gtPick'
  pick.hidden = true
  ui.root.insertBefore(pick, ui.bar)

  function open(machine) {
    side = machine.unit
    voyage = new Voyage(wallet().voyage)
    side.begin(wallet().field, voyage)
    act = asked = null
    near = 0
    pick.hidden = true
    ui.open(side.group, wallet().medals)
    ui.sound?.play('rest')
    ui.sound?.duck(true)
    aim = used = got = tally = queue = pours = giants = 0
    lottery = null
    held = false
    kept = clock
    ui.stake(0)
    ui.win(0)
    tell({ text: '緑の輪をねらえ！' })
    addEventListener('pointerup', release)
  }
  const release = () => { held = false; turn = 0 }
  // Medals that are still to fall are laid on the table before leaving.
  function close() {
    removeEventListener('pointerup', release)
    while (queue-- > 0) prize(draw())
    if (lottery) prize(lottery.prize)
    pours += owed
    owed = 0
    while (pours > 0 && side.play.items.length < most) { pours--; side.play.pour() }
    // What finds no room on the table is paid out.
    if (pours > 0) wallet().play(0, pours)
    while (giants-- > 0) side.play.pour(true)
    for (let i = 0; i < 150; i++) collect(side.play.step(step), true)
    keep()
    pick.hidden = true
    side.end()
    ui.close()
  }
  const keep = () => { kept = clock; wallet().keep('voyage', voyage.save()); wallet().keep('field', side.play.save()) }
  // The strip above the map: the drums change, both ends tell about the journey.
  function tell(middle) {
    look = middle ?? look
    side.write({ ...look, left: [voyage.island.name + (voyage.lap ? '　' + (voyage.lap + 1) + '周目' : ''), voyage.asks === 'chest' ? 'ゴール！' : 'あと' + voyage.left + 'マス'], right: ['大秘宝', number(voyage.pot) + '枚'] })
  }
  function prize(p) {
    if (p?.medals) pours += p.medals
    if (p?.giant) giants++
    if (p) voyage.win(p.id)
  }
  const gain = e => { if (e.medals) pours += e.medals; if (e.giant) giants += e.giant; return e.giant ? '大メダル' : 'メダル' + e.medals + '枚' }
  // One thing after the other: a hop, a chest, a gust of wind. Whatever is won is on its way
  // at once; the picture follows.
  function travel(dt) {
    if (act) {
      if ((act.t += dt) < act.time) return
      const { then } = act
      act = null
      then?.()
      return
    }
    if (voyage.asks) return ask()
    const e = voyage.step()
    if (!e) return
    const { board } = side
    if (e.type === 'move') {
      const time = voyage.steps > 4 ? .2 : .3
      board.hop(e.from, e.to, time)
      const text = e.chest && gain(e.chest)
      act = { t: 0, time: time + .04, then: () => {
        ui.sound?.thud(e.to % 3)
        tell()
        if (!text) return
        board.open(e.to)
        ui.sound?.win(1)
        ui.banner('宝箱', text + 'が出てきた！', 1.5, 'big low')
        act = { t: 0, time: 1.1 }
      } }
    } else if (e.type === 'medals') {
      ui.banner('メダルのマス', gain(e) + 'もらった！', 1.3, 'low')
      ui.sound?.coin(1.3)
      act = { t: 0, time: .8 }
    } else if (e.type === 'wind') {
      ui.banner('追い風！', 'もう2マス進む', 1.2, 'low')
      ui.sound?.chance()
      act = { t: 0, time: .8 }
    } else if (e.type === 'crab') {
      ui.banner('カニにはさまれた！', '1マス戻る', 1.3, 'low')
      ui.sound?.thud(0)
      act = { t: 0, time: .55, then: () => { board.hop(e.from, e.to, .4); act = { t: 0, time: .5, then: () => tell() } } }
    }
    wallet().keep('voyage', voyage.save())
  }
  function ask() {
    const kind = voyage.asks, id = kind + voyage.isle + ':' + voyage.at
    if (asked === id) return
    asked = id
    const title = document.createElement('p'), row = document.createElement('div')
    const add = (text, note, k) => {
      const b = document.createElement('button')
      b.textContent = text
      if (note) b.append(Object.assign(document.createElement('small'), { textContent: note }))
      b.onclick = () => answer(k)
      row.append(b)
    }
    if (kind === 'way') {
      title.textContent = '分かれ道だ！　どっちへ行く？'
      voyage.node.ways.forEach((w, k) => add(w.name, w.squares + 'マス　' + (w.chests ? '宝箱' + w.chests + 'つ' : 'カニ' + w.crabs + '匹'), k))
    } else {
      held = false
      title.textContent = '宝箱を1つえらぼう！'
      ;['左', 'まん中', '右'].forEach((t, k) => add(t, '', k))
      side.board.offer()
      ui.sound?.win(2)
      tell()
    }
    pick.replaceChildren(title, row)
    pick.dataset.kind = kind
    pick.hidden = false
  }
  function answer(k) {
    if (pick.hidden || act) return
    if (voyage.asks === 'way') {
      if (!voyage.choose(k)) return
      ui.sound?.click()
      pick.hidden = true
      asked = null
      wallet().keep('voyage', voyage.save())
      return
    }
    const r = voyage.open(k)
    if (!r) return
    pick.hidden = true
    asked = null
    // Up to sixty medals rain on the table, the rest goes straight to the player.
    const rain = Math.min(60, r.medals), rest = r.medals - rain
    if (rest) wallet().play(0, rest)
    got += rest
    wallet().keep('voyage', voyage.save())
    side.board.reveal(k, r.inside)
    ui.sound?.chance()
    act = { t: 0, time: .55, then: () => {
      const name = { double: '大秘宝が2倍！', great: '大秘宝', silver: '銀の宝', bronze: '銅の宝' }[r.got]
      ui.banner(name, number(r.medals) + '枚', r.great ? 3 : 2.2, 'big low found' + (r.great ? ' treasure' : ''))
      ui.sound?.win(r.great ? 4 : 2)
      ui.medals(wallet().medals)
      ui.win(got)
      act = { t: 0, time: r.great ? 3.2 : 2.6, then: () => {
        pours += owed
        owed = 0
        side.board.travel(voyage)
        tell()
        ui.banner(r.last ? r.lap + '周達成！' : '次の島へ', '「' + voyage.island.name + '」に着いた', 2, 'low')
      } }
    } }
    // Leaving the seat now must not lose the rain.
    owed = rain
  }
  function shoot() {
    if (clock - last < pause || near > .5) return
    const w = wallet()
    if (!w.medals) {
      held = false
      if (clock - warned < 1.5) return
      warned = clock
      return w.poi ? change() : toast('メダルがなくなりました。ポイがあれば両替できます')
    }
    if (side.play.items.length > most) return
    w.play(1, 0)
    last = clock
    used++
    side.shot(side.play.drop(side.spout.position.x))
    if (voyage.feed()) tell()
    ui.sound?.click()
    ui.medals(w.medals, true)
    ui.stake(used)
  }
  function collect(e, quiet) {
    if (e.won) {
      wallet().play(0, e.won)
      got += e.won
      tally += e.won
      rest = .9
      if (quiet) return
      ui.medals(wallet().medals)
      ui.win(got)
      for (let i = 0; i < Math.min(3, e.won); i++) ui.sound?.coin(1.2)
      if (e.giants) { ui.banner('大メダル', '＋' + giant.worth + '枚', 2, 'big'); ui.sound?.win(2) }
      else if (tally >= 10) ui.banner(number(tally) + '枚', 'まとめて落ちた！', 1.2, 'big low')
    }
    if (quiet) return
    if (e.landed) ui.sound?.coin(.5)
    if (e.gate) { queue = Math.min(5, queue + e.gate); ui.sound?.chance(); side.passed() }
  }
  function drums(dt) {
    if (!lottery) {
      if (!queue || pours > 6) return
      queue--
      const p = draw(), id = p?.id ?? 'none', all = prizes.map(v => v.id), other = () => all[Math.floor(Math.random() * all.length)]
      let end = [id, id, id]
      if (!p) { const a = other(), b = Math.random() < .35 ? a : other(); let c = other(); while (a === b && c === a) c = other(); end = [a, b, c] }
      lottery = { prize: p, end, t: 0, seen: '' }
    }
    const l = lottery
    l.t += dt
    const stops = [.55, .95, l.end[0] === l.end[1] ? 1.95 : 1.35], spin = Math.floor(l.t * 14), all = prizes.map(v => v.id)
    const now = stops.map((s, i) => l.t >= s ? l.end[i] : all[(spin + i * 2) % all.length]), done = l.t >= stops[2]
    const text = now.join() + done
    if (text !== l.seen) {
      l.seen = text
      const n = stops.filter(s => l.t >= s).length
      if (n !== l.n) { l.n = n; if (n) ui.sound?.thud(n - 1) }
      tell({ drums: now, lit: done && l.prize })
    }
    if (done && !l.paid) {
      l.paid = true
      prize(l.prize)
      if (l.prize) {
        ui.banner(l.prize.name, l.prize.giant ? '1枚出る　' + strides.giant + 'マス進む！' : l.prize.medals + '枚　' + strides[l.prize.id] + 'マス進む！', 1.9, l.prize.id === 'seven' ? 'jackpot' : 'big low won')
        ui.sound?.win(l.prize.id === 'seven' ? 4 : l.prize.medals > 9 || l.prize.giant ? 2 : 1)
      }
    }
    if (l.t > stops[2] + (l.prize ? 1.5 : .6)) {
      lottery = null
      if (!queue) tell({ text: '緑の輪をねらえ！' })
    }
  }
  let spare = 0
  function frame(time, dt) {
    clock = time
    spare = Math.min(.05, spare + dt)
    while (spare >= step) { spare -= step; collect(side.play.step(step)) }
    if (turn && near < .5) aim = Math.max(-nozzle.reach, Math.min(nozzle.reach, aim + turn * dt * .62))
    if (held) shoot()
    side.spout.position.x += (aim - side.spout.position.x) * Math.min(1, dt * 16)
    side.ring(dt)
    side.mouth(time, dt, side.board.wanted || near > .3)
    drums(dt)
    travel(dt)
    side.board.tick(time, dt)
    if ((pours > 0 || giants > 0) && clock - poured > .075 && side.play.items.length < most) {
      poured = clock
      if (pours > 0) { pours--; side.play.pour() } else { giants--; side.play.pour(true) }
    }
    if ((rest -= dt) < 0) tally = 0
    if (clock - kept > 8) keep()
    side.draw()
    const tall = tallScreen(), close = side.board.wanted
    near = Math.max(0, Math.min(1, near + (close ? dt * 3 : -dt * 3)))
    // For the three chests the eye goes up to the map.
    ui.frame(time, dt, close ? { x: 0, y: 1.50, z: .74, w: 1.24, d: .1, h: .64, rise: .16, air: 1.0, yaw: side.yaw, clear: 2.2, pace: 4.5 }
      : { x: 0, y: 1.32, z: 1.0, w: 1.27, d: .82, h: .97, rise: tall ? .36 : .45, air: 1.0, yaw: side.yaw, clear: 2.2 })
  }
  // A click or tap drops one medal right under the spout, wherever it lands on the screen.
  function click(x, y) {
    if (side.board.wanted) return voyage.asks === 'chest' && answer(side.board.nearest(x, ui.camera))
    shoot()
  }
  function rules() {
    panel('ネコメダル', `<p>上からメダルを落として、動く台でほかのメダルを押し出します。手前に落ちたメダルが、もらえる枚数です。左右のすき間に落ちた分は戻りません。</p>
      <p>◀ ▶ で落とす場所を決めて、「メダルを入れる」を押します。押したままにすると続けて入ります。台をクリック（タップ）しても、赤い出口の真下に1枚落ちます。</p>
      <h3>緑の輪</h3><p>左右に動く緑の輪にメダルを通すと、画面の抽選が始まります。絵が3つそろうと当たりです。</p>
      <table class="gtTable">${prizes.map(p => `<tr><td>${p.name}</td><td>${p.giant ? '大メダル（落とすと' + giant.worth + '枚分）' : p.medals + '枚'}</td><td>${strides[p.id]}マス</td></tr>`).join('')}</table>
      <h3>ネコの宝島</h3><p>当たると、奥の地図でネコが進みます。島は4つ。進んだところは席を立っても残り、次の日も続きから遊べます。</p>
      <table class="gtTable"><tr><td>宝箱</td><td>通るだけで開く</td></tr><tr><td>メダルのマス</td><td>止まるとメダルがもらえる</td></tr><tr><td>追い風のマス</td><td>止まるともう2マス進む</td></tr><tr><td>カニのマス</td><td>止まると1マス戻る</td></tr><tr><td>分かれ道</td><td>近道か宝の道をえらぶ</td></tr></table>
      <p>ゴールでは3つの宝箱から1つをえらびます。中身は大秘宝・銀の宝（${silver}枚）・銅の宝（${bronze}枚）。大秘宝はメダルを入れるほど増えます。4つめの島では、どの箱にも大秘宝が入っていて、1つは2倍です。</p>`)
  }
  const keysDown = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
  addEventListener('keyup', e => { if (e.code in keysDown) turn = 0; if (e.code === 'Space') held = false })
  return {
    camera: ui.camera, open, close, frame, click, refresh: () => ui.medals(wallet().medals, true),
    key(e) {
      if (e.code === 'Escape') return leave()
      if (!pick.hidden && /^(Digit|Numpad)[1-3]$/.test(e.code)) return answer(+e.code.at(-1) - 1)
      if (e.code in keysDown) { e.preventDefault(); turn = keysDown[e.code] }
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) { held = e.code === 'Space'; shoot() } }
    },
    look: () => ({ used, got, queue, lottery, pours, side, aim, items: side.play.items.length, voyage: voyage.save(), asks: voyage.asks, act: !!act }),
    set(v) { if (v.queue) queue += v.queue; if (v.passed) side.passed(); if (v.aim != null) aim = v.aim; if (v.shoot) shoot(); if (v.prize) prize(prizes.find(p => p.id === v.prize)); if (v.steps) voyage.steps += v.steps; if (v.voyage) { voyage.restore({ ...voyage.save(), ...v.voyage }); side.board.travel(voyage); asked = act = null; pick.hidden = true; tell() } },
  }
}
