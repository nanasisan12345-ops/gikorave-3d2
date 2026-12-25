// Playing the medal pusher: aim, drop medals, wait for the edge to give way. A medal that
// goes through the green ring starts the lottery on the screen, and every win moves the cat
// over the map of the treasure islands (treasure.js).
import { draw, field, giant, most, nozzle, prizes } from './pusher.js'
import { number, tableFrame, tallScreen } from './table-frame.js'
import { Bonus, bells, bonus as rule } from './pusher-bonus.js'
import { PusherSound } from './pusher-sound.js'
import { Voyage, bronze, silver, strides } from './treasure.js'
import { Tilt } from './pusher-tilt.js'
import { Scolding } from './pusher-scold.js'

const step = 1 / 60, pause = .21
export function pusherGame({ panel, toast, wallet, change, sound: audio, volume, leave, keeper }) {
  const ui = tableFrame({ id: 'pusher', stake: '入れた枚数', Sound: PusherSound, leave, audio, volume })
  const keys = ui.row('gtKeys gtAim')
  let side, aim = 0, held = false, last = -9, clock = 0, rest = 0, used = 0, got = 0, tally = 0, queue = 0, lottery = null, pours = 0, giants = 0, poured = 0, kept = 0, turn = 0, warned = 0
  let grab = null, shoved = -9, nerve, scold = null
  let bonus, lead = 0, shown = '', voyage, act = null, asked = null, look = {}, near = 0, owed = 0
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
    bonus = new Bonus(wallet().bonus)
    nerve = new Tilt(wallet().tilt, Date.now())
    grab = null
    side.lit = bonus.bells
    lead = 0
    shown = ''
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
    if (bonus.on) fever('ボーナスタイムのつづき')
    addEventListener('pointerup', release)
    addEventListener('pointercancel', release)
    addEventListener('pointermove', pull)
  }
  const release = e => {
    held = false
    turn = 0
    const g = grab
    grab = null
    // A click is a click, a pull at the cabinet is not.
    if (g && e?.type === 'pointerup' && !g.shoved && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 16) shoot()
  }
  // Somebody takes hold of the cabinet and jerks it sideways.
  function pull(e) {
    if (!grab || !e.isPrimary) return
    const t = performance.now(), g = grab
    g.path.push([t, e.clientX])
    while (g.path.length > 2 && t - g.path[0][0] > 170) g.path.shift()
    const way = e.clientX - g.path[0][1]
    if (Math.abs(way) < Math.min(110, Math.max(54, innerWidth * .11))) return
    g.path = [[t, e.clientX]]
    shove(Math.sign(way))
  }
  function shove(dir) {
    if (grab) grab.shoved = true
    if (clock - shoved < .42 || scold || modal?.open || near > .3 || !pick.hidden && voyage.asks === 'chest') return
    shoved = clock
    side.shove(dir)
    side.play.shove(dir)
    ui.sound?.shove(dir)
    const e = nerve.shove(Date.now())
    wallet().keep('tilt', nerve.save())
    if (e === 'near') ui.sound?.grumble()
    if (e !== 'alarm' && e !== 'out') return
    held = false
    turn = 0
    pick.classList.add('hushed')
    side.alarm(true)
    side.write({ alarm: true })
    ui.sound?.siren()
    ui.sound?.duck(true)
    scold = new Scolding({ ui, side, keeper: keeper?.(), out: e === 'out', done: () => {
      const out = scold.out
      hush()
      if (out) return leave()
      ui.sound?.duck(!bonus.on)
      shown = ''
      tell()
    } })
  }
  function hush() {
    scold?.stop()
    scold = null
    side.alarm(false)
    pick.classList.remove('hushed')
  }
  // Medals that are still to fall are laid on the table before leaving.
  function close() {
    removeEventListener('pointerup', release)
    removeEventListener('pointercancel', release)
    removeEventListener('pointermove', pull)
    grab = null
    hush()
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
  const keep = () => { kept = clock; wallet().keep('voyage', voyage.save()); wallet().keep('field', side.play.save()); wallet().keep('bonus', bonus.save()) }
  // The strip above the map: the drums change, both ends tell about the journey.
  function tell(middle) {
    look = middle ?? look
    if (bonus.on) return
    side.write({ ...look, left: [voyage.island.name + (voyage.lap ? '　' + (voyage.lap + 1) + '周目' : ''), voyage.asks === 'chest' ? 'ゴール！' : 'あと' + voyage.left + 'マス'], right: ['大秘宝', number(voyage.pot) + '枚'] })
  }
  function prize(p) {
    if (p?.medals) pours += p.medals
    if (p?.giant) giants++
    if (p) voyage.win(p.id)
    if (p?.bell) side.lit = bonus.ring()
  }
  // All bells shine: as soon as nothing else is going on the bonus begins. A choice of the way
  // can wait, the three chests come first.
  const ready = () => bonus.full && !lottery && !act && !pours && !giants && near < .1 && voyage.asks !== 'chest' && (!voyage.steps || voyage.asks)
  function fever(title) {
    if (!bonus.on) bonus.start()
    lead = 2.2
    side.lit = 0
    side.fever(true)
    pick.hidden = true
    asked = null
    ui.banner(title, '輪が大きくなって、メダルがふってくる！', 2.3, 'jackpot fever')
    ui.sound?.open()
    ui.sound?.play('bonus')
    ui.sound?.duck(false)
    keep()
  }
  function calm() {
    const { medals, hits, top, squares } = bonus
    side.fever(false)
    side.lit = bonus.bells
    voyage.walk(squares)
    bonus.clear()
    ui.banner(medals + '枚 出た！', '輪を' + hits + '回' + (top > 1 ? '　さいこう' + top + '連続' : '') + (squares ? '　ネコが' + squares + 'マス進む' : ''), 3.4, 'big fever')
    ui.sound?.over()
    ui.sound?.play('rest')
    ui.sound?.duck(true)
    // The result is read before the drums and the cat go on.
    act = { t: 0, time: 2.4 }
    tell({ text: '緑の輪をねらえ！' })
    keep()
  }
  function party(dt) {
    if (!bonus.on) { if (ready()) fever('ボーナスタイム！'); return }
    if (lead > 0) lead -= dt
    else {
      const e = bonus.tick(dt)
      pours += e.rain
      if (e.over) return calm()
    }
    const text = [Math.ceil(bonus.left), Math.floor(bonus.left * 5), bonus.chain, bonus.medals].join()
    if (text !== shown) { shown = text; side.write({ bonus }) }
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
    if (pick.hidden || act || scold) return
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
    if (clock - last < pause || near > .5 || scold) return
    const w = wallet()
    // In the bonus nobody has to stop for want of a medal.
    const free = !w.medals && bonus.on
    if (!w.medals && !free) {
      held = false
      if (clock - warned < 1.5) return
      warned = clock
      return w.poi ? change() : toast('メダルがなくなりました。ポイがあれば両替できます')
    }
    if (side.play.items.length > most) return
    if (!free) { w.play(1, 0); used++ }
    last = clock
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
    if (bonus.on) {
      for (let i = 0; i < e.own; i++) {
        const r = bonus.hit()
        pours += r.medals
        side.passed(r.chain > 1 ? r.chain + '連続！' : '通った！')
        ui.sound?.chain(r.chain)
      }
      if (e.miss) bonus.miss()
    } else if (e.gate) { queue = Math.min(5, queue + e.gate); ui.sound?.chance(); side.passed() }
  }
  function drums(dt) {
    if (!lottery) {
      if (!queue || pours > 6 || bonus.on || bonus.full) return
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
        if (l.prize.bell) {
          ui.banner(bonus.full ? '鈴がそろった！' : '鈴', bonus.full ? 'もうすぐボーナスタイム' : 'あと' + (bells - bonus.bells) + 'つでボーナスタイム', 1.7, 'big low won')
          ui.sound?.bell(bonus.bells)
        } else ui.banner(l.prize.name, l.prize.giant ? '1枚出る　' + strides.giant + 'マス進む！' : l.prize.medals + '枚　' + strides[l.prize.id] + 'マス進む！', 1.9, l.prize.id === 'seven' ? 'jackpot' : 'big low won')
        if (!l.prize.bell) ui.sound?.win(l.prize.id === 'seven' ? 4 : l.prize.medals > 9 || l.prize.giant ? 2 : 1)
      }
    }
    if (l.t > stops[2] + (l.prize ? 1.5 : .6)) {
      lottery = null
      if (!queue) tell({ text: '緑の輪をねらえ！' })
    }
  }
  let spare = 0
  const modal = document.getElementById('modal')
  function frame(time, dt) {
    clock = time
    spare = Math.min(.05, spare + dt)
    while (spare >= step) { spare -= step; collect(side.play.step(step)) }
    if (turn && near < .5) aim = Math.max(-nozzle.reach, Math.min(nozzle.reach, aim + turn * dt * .62))
    if (held) shoot()
    side.spout.position.x += (aim - side.spout.position.x) * Math.min(1, dt * 16)
    side.ring(dt)
    side.mouth(time, dt, side.board.wanted || near > .3)
    side.hang(time, dt)
    // Reading the rules costs no time.
    if (!modal?.open && !scold) party(dt)
    if (!scold) drums(dt)
    if (!scold && (!bonus.on || act)) travel(dt)
    side.board.tick(time, dt)
    if ((pours > 0 || giants > 0) && clock - poured > .075 && side.play.items.length < most) {
      poured = clock
      if (pours > 0) { pours--; bonus.on ? side.play.rain() : side.play.pour() } else { giants--; side.play.pour(true) }
    }
    if ((rest -= dt) < 0) tally = 0
    if (clock - kept > 8) keep()
    side.draw()
    const tall = tallScreen(), close = side.board.wanted
    near = Math.max(0, Math.min(1, near + (close ? dt * 3 : -dt * 3)))
    // For the three chests the eye goes up to the map.
    ui.frame(time, dt, close ? { x: 0, y: 1.50, z: .74, w: 1.24, d: .1, h: .64, rise: .16, air: 1.0, yaw: side.yaw, clear: 2.2, pace: 4.5 }
      : { x: 0, y: 1.32, z: 1.0, w: 1.27, d: .82, h: .97, rise: tall ? .36 : .45, air: 1.0, yaw: side.yaw, clear: 2.2 })
    side.rock(dt)
    scold?.frame(time, dt)
  }
  // A click or tap drops one medal right under the spout, wherever it lands on the screen.
  function click(x, y) {
    if (side.board.wanted) return voyage.asks === 'chest' && answer(side.board.nearest(x, ui.camera))
    if (scold) return scold.answer()
    grab = { x0: x, y0: y, path: [[performance.now(), x]], shoved: false }
  }
  function rules() {
    panel('ネコメダル', `<p>上からメダルを落として、動く台でほかのメダルを押し出します。手前に落ちたメダルが、もらえる枚数です。左右のすき間に落ちた分は戻りません。</p>
      <p>◀ ▶ で落とす場所を決めて、「メダルを入れる」を押します。押したままにすると続けて入ります。台をクリック（タップ）しても、赤い出口の真下に1枚落ちます。</p>
      <h3>緑の輪</h3><p>左右に動く緑の輪にメダルを通すと、画面の抽選が始まります。絵が3つそろうと当たりです。</p>
      <table class="gtTable">${prizes.map(p => `<tr><td>${p.name}</td><td>${p.giant ? '大メダル（落とすと' + giant.worth + '枚分）' : p.bell ? '鈴が1つ光る' : p.medals + '枚'}</td><td>${p.bell ? '−' : strides[p.id] + 'マス'}</td></tr>`).join('')}</table>
      <h3>ボーナスタイム</h3><p>地図の下の鈴が${bells}つ光ると、${rule.time}秒のボーナスタイムです。緑の輪が2倍の大きさになり、上からメダルがふってきます。輪に続けて通すと、出るメダルが増えて、時間も${rule.more}秒ずつ延びます（最長${rule.longest}秒）。光った鈴は、席を立っても残ります。</p>
      <h3>ネコの宝島</h3><p>当たると、奥の地図でネコが進みます。島は4つ。進んだところは席を立っても残り、次の日も続きから遊べます。</p>
      <table class="gtTable"><tr><td>宝箱</td><td>通るだけで開く</td></tr><tr><td>メダルのマス</td><td>止まるとメダルがもらえる</td></tr><tr><td>追い風のマス</td><td>止まるともう2マス進む</td></tr><tr><td>カニのマス</td><td>止まると1マス戻る</td></tr><tr><td>分かれ道</td><td>近道か宝の道をえらぶ</td></tr></table>
      <p>ゴールでは3つの宝箱から1つをえらびます。中身は大秘宝・銀の宝（${silver}枚）・銅の宝（${bronze}枚）。大秘宝はメダルを入れるほど増えます。4つめの島では、どの箱にも大秘宝が入っていて、1つは2倍です。</p>`)
  }
  const keysDown = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
  addEventListener('keyup', e => { if (e.code in keysDown) turn = 0; if (e.code === 'Space') held = false })
  return {
    camera: ui.camera, open, close, frame, click,
    // Closed for a while: the words of the keeper, or nothing.
    shut() {
      const left = new Tilt(wallet().tilt, Date.now()).left(Date.now())
      return left ? (keeper?.()?.name ?? 'ぴこ') + '「ネコメダルは、あと' + (left > 60 ? Math.ceil(left / 60) + '分' : Math.ceil(left) + '秒') + 'ほどお休みです。……もう、揺らしちゃダメですよ？」' : ''
    }, refresh: () => ui.medals(wallet().medals, true),
    key(e) {
      if (e.code === 'Escape') return leave()
      if (scold) { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); scold.answer() } return }
      if (e.shiftKey && e.code in keysDown) { e.preventDefault(); if (!e.repeat) shove(keysDown[e.code]); return }
      if (!pick.hidden && /^(Digit|Numpad)[1-3]$/.test(e.code)) return answer(+e.code.at(-1) - 1)
      if (e.code in keysDown) { e.preventDefault(); turn = keysDown[e.code] }
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) { held = e.code === 'Space'; shoot() } }
    },
    look: () => ({ bonus: { ...bonus.save(), chain: bonus.chain, on: bonus.on }, lead, used, got, queue, lottery, pours, side, aim, items: side.play.items.length, voyage: voyage.save(), asks: voyage.asks, act: !!act, nerve: nerve.save(), scold: scold && { out: scold.out, phase: scold.phase, who: scold.who } }),
    set(v) { if (v.bells != null) { bonus.bells = v.bells; side.lit = v.bells } if (v.left != null) bonus.left = v.left; if (v.queue) queue += v.queue; if (v.passed) side.passed(); if (v.aim != null) aim = v.aim; if (v.shoot) shoot(); if (v.prize) prize(prizes.find(p => p.id === v.prize)); if (v.steps) voyage.steps += v.steps; if (v.voyage) { voyage.restore({ ...voyage.save(), ...v.voyage }); side.board.travel(voyage); asked = act = null; pick.hidden = true; tell() } },
  }
}
