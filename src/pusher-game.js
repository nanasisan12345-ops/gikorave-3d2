// Playing the medal pusher: aim, drop medals, wait for the edge to give way. A medal that
// goes through the green paw starts the lottery on the screen.
import { draw, field, giant, most, nozzle, prizes } from './pusher.js'
import { number, tableFrame, tallScreen } from './table-frame.js'

const step = 1 / 60, pause = .21
export function pusherGame({ panel, toast, wallet, change, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'pusher', stake: '入れた枚数', leave, audio, volume })
  const keys = ui.row('gtKeys gtAim')
  let side, aim = 0, held = false, last = -9, clock = 0, rest = 0, used = 0, got = 0, tally = 0, queue = 0, lottery = null, pours = 0, giants = 0, poured = 0, kept = 0, turn = 0, warned = 0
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

  function open(machine) {
    side = machine.unit
    side.begin(wallet().field)
    ui.open(side.group, wallet().medals)
    ui.sound?.play('rest')
    ui.sound?.duck(true)
    aim = used = got = tally = queue = pours = giants = 0
    lottery = null
    held = false
    kept = clock
    ui.stake(0)
    ui.win(0)
    side.write({ text: '緑の輪をねらえ！' })
    addEventListener('pointerup', release)
  }
  const release = () => { held = false; turn = 0 }
  // Medals that are still to fall are laid on the table before leaving.
  function close() {
    removeEventListener('pointerup', release)
    while (queue-- > 0) prize(draw())
    if (lottery) prize(lottery.prize)
    while (pours-- > 0 && side.play.items.length < most) side.play.pour()
    while (giants-- > 0) side.play.pour(true)
    for (let i = 0; i < 150; i++) collect(side.play.step(step), true)
    keep()
    side.end()
    ui.close()
  }
  const keep = () => { kept = clock; wallet().keep('field', side.play.save()) }
  function prize(p) {
    if (p?.medals) pours += p.medals
    if (p?.giant) giants++
  }
  function shoot() {
    if (clock - last < pause) return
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
    side.play.drop(aim)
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
    if (e.gate) { queue = Math.min(5, queue + e.gate); ui.sound?.chance() }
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
      side.write({ drums: now, lit: done && l.prize })
    }
    if (done && !l.paid) {
      l.paid = true
      prize(l.prize)
      if (l.prize) {
        ui.banner(l.prize.name, l.prize.giant ? '大メダルが出る！' : l.prize.medals + '枚が降ってくる！', 1.9, l.prize.id === 'seven' ? 'jackpot' : 'big')
        ui.sound?.win(l.prize.id === 'seven' ? 4 : l.prize.medals > 9 || l.prize.giant ? 2 : 1)
      }
    }
    if (l.t > stops[2] + (l.prize ? 1.5 : .6)) {
      lottery = null
      if (!queue) side.write({ text: '緑の輪をねらえ！' })
    }
  }
  let spare = 0
  function frame(time, dt) {
    clock = time
    spare = Math.min(.05, spare + dt)
    while (spare >= step) { spare -= step; collect(side.play.step(step)) }
    if (turn) aim = Math.max(-nozzle.reach, Math.min(nozzle.reach, aim + turn * dt * .62))
    if (held) shoot()
    side.spout.position.x += (aim - side.spout.position.x) * Math.min(1, dt * 16)
    drums(dt)
    if ((pours > 0 || giants > 0) && clock - poured > .075 && side.play.items.length < most) {
      poured = clock
      if (pours > 0) { pours--; side.play.pour() } else { giants--; side.play.pour(true) }
    }
    if ((rest -= dt) < 0) tally = 0
    if (clock - kept > 8) keep()
    side.draw()
    const tall = tallScreen()
    ui.frame(time, dt, { x: 0, y: 1.27, z: 1.0, w: 1.24, d: .82, h: .86, rise: tall ? .36 : .52, air: 1.0, yaw: side.yaw, clear: 2.2 })
  }
  // A tap on the field aims there and drops one medal.
  function click(x, y) {
    const p = ui.onTable(x, y, field.slide, side.yaw)
    if (!p) return
    aim = Math.max(-nozzle.reach, Math.min(nozzle.reach, p.x))
    side.spout.position.x = aim
    shoot()
  }
  function rules() {
    panel('ネコメダル', `<p>上からメダルを落として、動く台でほかのメダルを押し出します。手前に落ちたメダルが、もらえる枚数です。左右のすき間に落ちた分は戻りません。</p>
      <p>◀ ▶ で落とす場所を決めて、「メダルを入れる」を押します。押したままにすると続けて入ります。台をタップすると、その場所に1枚落とします。</p>
      <h3>緑の輪</h3><p>左右に動く緑の輪にメダルを通すと、画面の抽選が始まります。絵が3つそろうと当たりです。</p>
      <table class="gtTable">${prizes.map(p => `<tr><td>${p.name}</td><td>${p.giant ? '大メダルが1枚出る（落とすと' + giant.worth + '枚分）' : p.medals + '枚が降ってくる'}</td></tr>`).join('')}</table>`)
  }
  const keysDown = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
  addEventListener('keyup', e => { if (e.code in keysDown) turn = 0; if (e.code === 'Space') held = false })
  return {
    camera: ui.camera, open, close, frame, click, refresh: () => ui.medals(wallet().medals, true),
    key(e) {
      if (e.code === 'Escape') return leave()
      if (e.code in keysDown) { e.preventDefault(); turn = keysDown[e.code] }
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) { held = e.code === 'Space'; shoot() } }
    },
    look: () => ({ used, got, queue, lottery, pours, side, aim, items: side.play.items.length }),
    set(v) { if (v.queue) queue += v.queue; if (v.aim != null) aim = v.aim; if (v.shoot) shoot(); if (v.prize) prize(prizes.find(p => p.id === v.prize)) },
  }
}
