// Playing ネコポイ777: timing, camera, counters and sound around one spin after another.
// What a spin may give is drawn and stored at the lever (slot.js, wallet.js); the visitor
// stops each reel.
import { T } from './art.js'
import { bets, bonus, cost, finish, helps, lever, lines, mod, names, pays, pawPay, reachOf, rest, settle, symbols, valid, validTurn, windowAt } from './slot.js'
import { SlotMachine, symbolImage } from './slot-machine.js'
import { SlotSound } from './slot-sound.js'

const $ = id => document.getElementById(id)
const number = n => Math.round(n).toLocaleString('ja-JP')
// Centre, size of what has to be seen, and how far the eye is above it.
const views = {
  play: { at: [0, 1.73, .35], box: [1.24, 2.12], lift: .42 },
  reels: { at: [0, 1.74, .30], box: [1.0, .86], lift: .22 },
  tray: { at: [0, 1.30, .46], box: [1.18, 1.52], lift: .86 },
  far: { at: [0, 1.70, .20], box: [1.7, 2.35], lift: .30 },
}
const keep = state => state.free || state.held.length ? state : null

export function slotGame({ panel, toast, wallet, change, sound: audio, volume, leave }) {
  const root = document.createElement('section')
  root.id = 'slot'
  root.hidden = true
  root.innerHTML = `<div id="slotTop" class="glass"><span>メダル<b id="slotMedals"></b></span><span id="slotWinBox">WIN<b id="slotWin">0</b></span><button id="slotExit">席を立つ</button></div>
    <div id="slotBanner" role="status" aria-live="polite" hidden></div>
    <div id="slotBar"><div id="slotHeld" hidden></div><div id="slotFree" hidden></div>
    <div id="slotStops"><button aria-label="左のリールを止める">左<kbd>1</kbd></button><button aria-label="中のリールを止める">中<kbd>2</kbd></button><button aria-label="右のリールを止める">右<kbd>3</kbd></button></div>
    <div id="slotKeys"><button id="slotTable" aria-label="配当表">配当</button>
    <div id="slotBet"><button id="betLess" aria-label="賭ける枚数を減らす">−</button><span>BET<b id="betNow"></b></span><button id="betMore" aria-label="賭ける枚数を増やす">＋</button></div>
    <button id="slotSpin">まわす</button><button id="slotAuto" aria-pressed="false">オート</button></div></div>`
  document.body.append(root)
  const camera = Object.assign(new T.PerspectiveCamera(30, 1, .05, 60), { playing: true }), eye = new T.Vector3(), look = new T.Vector3(), spotAt = new T.Vector3()
  let host, unit, sound, phase, result, state, seen, since, shown, target, bet = 1, auto = false, view, blend, clock = 0, told, wait = 0, hold = 0, turn, stops = [null, null, null], touched = 0
  const keys = [...$('slotStops').children]
  keys.forEach((b, i) => { b.onpointerdown = e => { e.preventDefault(); stopReel(i) }; b.onclick = () => stopReel(i) })

  function open(machine) {
    host = machine
    const saved = wallet().slot, left = validTurn(saved?.turn, valid(saved))
    state = valid(saved)
    if (left) {
      const r = complete(state, left)
      state = r.state
      if (r.pay) toast('途中だった回転の配当　' + number(r.pay) + '枚')
    }
    seen = state
    if (state.free) bet = state.bet
    unit = new SlotMachine({ full: true, stops: machine.unit.position })
    unit.group.position.copy(machine.unit.group.position)
    machine.unit.group.parent.add(unit.group)
    machine.unit.group.visible = false
    machine.stool.visible = false
    shown = target = wallet().medals
    unit.tray.fill(heap(shown))
    phase = 'ready'
    auto = false
    view = 'play'
    blend = null
    wait = .7
    const c = audio()
    sound = c ? new SlotSound(c, volume) : null
    mood()
    root.hidden = false
    $('slotBanner').hidden = true
    win(0)
    refresh()
    if (state.free) banner('ネコポイタイム', 'フリースピン のこり' + state.free + '回', 1.6)
    frame(clock, 0)
  }
  function close() {
    if (phase === 'spin') {
      const r = complete(state, turn, stops)
      state = r.state
      unit.position = [...r.stops]
      if (r.pay) toast('途中だった回転の配当　' + number(r.pay) + '枚')
    }
    sound?.stop()
    sound = null
    // The machine keeps showing the symbols it stopped at.
    if (unit.set === host.unit.set) host.unit.position = unit.position.map((p, i) => mod(Math.round(p), unit.set[i].length))
    host.unit.draw(clock)
    unit.dispose()
    unit = null
    host.unit.group.visible = true
    host.stool.visible = true
    root.hidden = true
    auto = false
  }
  const heap = n => Math.min(n, Math.round(unit.tray.limit * .82))
  const mood = () => {
    unit.mode = state.free ? 'bonus' : 'idle'
    root.classList.toggle('bonus', !!state.free)
    sound?.play(state.free ? 'bonus' : 'rest')
    sound?.duck(false)
  }
  function refresh() {
    const w = wallet()
    if (phase === 'ready') {
      // Medals changed while sitting here drop into the bin like a win.
      const more = w.medals > shown ? heap(w.medals) - unit.tray.items.length : 0
      if (more > 0) unit.pay(more)
      shown = target = w.medals
    }
    $('slotMedals').textContent = number(shown)
    // Never tell the result while the reels are still turning.
    if (phase !== 'spin') seen = state
    const free = seen.free > 0 || phase === 'show' && result.free
    $('betNow').textContent = cost(bet) + '枚'
    $('betLess').disabled = free || phase !== 'ready' || bet === bets[0]
    $('betMore').disabled = free || phase !== 'ready' || bet === bets.at(-1)
    $('slotSpin').disabled = phase === 'spin'
    buttons()
    const wants = state.held.map(h => h.kind).sort((a, b) => pays[b] - pays[a]), tip = $('slotHeld')
    tip.hidden = !wants.length || phase === 'show'
    if (wants.length) tip.textContent = 'ねらえ！　' + [...new Set(wants)].map(k => names[k] + (wants.filter(v => v === k).length > 1 ? '×' + wants.filter(v => v === k).length : '')).join('・')
    $('slotAuto').setAttribute('aria-pressed', auto)
    const label = $('slotFree')
    label.hidden = !free
    if (free) label.textContent = 'ネコポイタイム　のこり ' + (phase === 'spin' ? seen.free - 1 : seen.free) + '回　／　合計 ' + number(seen.bonusWin) + '枚'
  }
  function win(n) {
    $('slotWin').textContent = number(n)
    $('slotWinBox').classList.toggle('lit', n > 0)
  }
  function banner(title, note, time, kind = '') {
    const b = $('slotBanner')
    b.className = kind
    b.replaceChildren(...[['strong', title], ['span', note]].filter(v => v[1]).map(([tag, text]) => Object.assign(document.createElement(tag), { textContent: text })))
    b.hidden = false
    hold = clock + time
  }

  /* ------- one spin */
  function press() {
    if (phase === 'spin') return stopReel(stops.indexOf(null))
    if (phase === 'show') { if (clock - since > .35 && !result.entered && !result.ended) next(); return }
    if (phase !== 'ready' || wait > 0) return
    const free = state.free > 0, price = free ? 0 : cost(bet)
    if (price > wallet().medals) {
      auto = false
      // Offer a smaller stake before sending anybody away.
      const smaller = bets.filter(b => cost(b) <= wallet().medals).at(-1)
      if (smaller) { bet = smaller; toast('メダルに合わせて ' + cost(bet) + '枚賭けにしました') }
      else if (wallet().poi) change()
      else toast('メダルが足りません。ポイがあれば両替できます')
      return refresh()
    }
    // What this spin may give is drawn and kept now, so closing the page loses nothing.
    const drawn = lever(state, bet, Math.random, free ? 0 : wallet().beginner('slot'))
    turn = drawn.turn
    state = drawn.state
    wallet().settle(price, 0, { ...state, turn })
    stops = [null, null, null]
    if (price) {
      // The heap in the bin is what the visitor owns, up to what fits in: with more than that
      // in the purse it does not get smaller.
      unit.insert(clock, unit.tray.items.length - heap(wallet().medals))
      sound?.drop()
    }
    shown = target = wallet().medals
    unit.start(free ? 'bonus' : 'base', clock)
    unit.mode = free ? 'bonus' : 'spin'
    unit.ready = false
    sound?.lever()
    phase = 'spin'
    told = false
    touched = clock
    win(0)
    $('slotBanner').hidden = true
    // Every spin is watched from close by, whatever it was drawn to give.
    view = 'reels'
    if (turn.fresh) {
      banner('チャンス！', names[turn.fresh] + 'をねらえ', 1.5, 'reach')
      sound?.chance()
    }
    refresh()
  }
  function stopReel(i) {
    if (phase !== 'spin' || i < 0 || stops[i] != null || !unit.can(i, clock)) return
    const at = unit.at(i), { stop, slip } = rest(turn, stops, i, at)
    stops[i] = stop
    unit.halt(i, slip, clock)
    unit.stops[i].userData.press = clock
    sound?.click()
    touched = clock
    buttons()
  }
  function landed(i) {
    sound?.thud(i)
    touched = clock
    if (unit.landed.every(Boolean)) return show()
    if (unit.landed.filter(Boolean).length < 2) return
    // Two of three are standing: is there still a line to complete?
    const views = unit.set.map((strip, r) => unit.landed[r] ? windowAt(unit.set, stops.map(s => s ?? 0))[r] : null), reach = reachOf(views, turn.free), rank = reach ? symbols.indexOf(reach.kind) : 0
    if (rank < 3 || stops.every(s => s != null)) return
    told = reach.kind
    unit.mode = 'reach'
    unit.reaching = rank >= 4
    sound?.duck(true)
    sound?.reach(1.5, rank)
    view = 'reels'
    if (rank >= 4) banner('リーチ！', names[reach.kind], 1.6, 'reach')
  }
  // The automatic play waits for the symbol that is due, like a practised hand.
  function autoStop() {
    const i = stops.indexOf(null), waited = clock - touched
    if (i < 0 || waited < (i ? .30 : .55) || (i && !unit.landed[i - 1]) || !unit.can(i, clock)) return
    if (waited > 4.5 || helps(turn, stops, i, unit.at(i))) stopReel(i)
  }
  function buttons() {
    keys.forEach((b, i) => { b.disabled = phase !== 'spin' || stops[i] != null || !unit?.can(i, clock) })
  }
  // Pay a spin that was left while the reels were turning.
  function complete(from, unfinished, standing) {
    const r = settle(from, unfinished, standing)
    wallet().settle(0, r.pay, keep(r.state))
    return r
  }
  function show() {
    phase = 'show'
    since = clock
    result = finish(state, turn, stops)
    state = result.state
    wallet().settle(0, result.pay, keep(state))
    const { pay, wins, stake, entered, added } = result, ratio = pay / (stake * lines.length), seven = wins.some(w => w.kind === 'seven')
    const lucky = pay && !result.free && result.wins.some(w => w.count === 3) ? wallet().prize('slot') : 0
    $('slotBanner').hidden = true
    sound?.duck(pay > 0 && ratio >= 5)
    if (pay) {
      unit.mark(wins, clock)
      unit.mode = seven ? 'jackpot' : 'win'
      const room = Math.max(12, Math.round(unit.tray.limit * .6))
      unit.pay(Math.min(pay, seven ? room * 3 : room))
      target = wallet().medals
      win(pay)
      const tier = seven ? 4 : ratio >= 10 ? 3 : ratio >= 4 ? 2 : ratio >= 1 ? 1 : 0
      sound?.win(tier)
      if (tier >= 3) unit.burst(seven ? 90 : 34, clock)
      if (seven) banner('777', '大当たり　' + number(pay) + '枚', 5, 'jackpot')
      else if (tier === 3) banner('BIG WIN', number(pay) + '枚', 2.2, 'big')
      else if (tier === 2) banner(number(pay) + '枚', names[wins.reduce((a, b) => pays[b.kind] * (b.count === 3) > pays[a.kind] * (a.count === 3) ? b : a).kind] + 'がそろった', 1.4)
      if (lucky) {
        win(pay + lucky)
        unit.pay(Math.min(lucky, room))
        banner('ビギナーズラック！', number(pay) + '枚 ＋ ' + number(lucky) + '枚', 2.8, 'big')
      }
      // Even a small win is followed down to where the medals fall.
      view = tier || lucky ? 'tray' : 'play'
      result.rest = Math.max(lucky ? 2.8 : 0, [.75, 1.35, 2.0, 3.0, 6.4][tier])
    } else {
      if (told && symbols.indexOf(told) >= 4) sound?.miss()
      unit.mode = result.free ? 'bonus' : 'idle'
      result.rest = result.free ? .35 : .12
    }
    if (added) result.rest += 1.1
    if (entered) result.rest = Math.max(result.rest, 2.4)
    refresh()
  }
  function next() {
    if (result.added && !result.saidMore) {
      result.saidMore = true
      since = clock
      result.rest = 1.5
      banner('＋' + result.added + '回', 'フリースピン追加！', 1.4, 'bonus')
      sound?.win(2)
      return
    }
    if (result.entered && !result.said) {
      result.said = true
      since = clock
      result.rest = 3
      view = 'far'
      unit.mode = 'bonus'
      root.classList.add('bonus')
      sound?.play('off')
      sound?.bonus()
      banner('ネコポイタイム', 'フリースピン' + bonus.spins + '回・肉球がワイルド・配当' + bonus.times + '倍', 2.9, 'bonus')
      refresh()
      return
    }
    if (result.ended && !result.said) {
      result.said = true
      since = clock
      result.rest = 3.2
      view = 'tray'
      banner('ネコポイタイム終了', '合計 ' + number(state.bonusWin) + '枚', 3.1, 'big')
      sound?.win(state.bonusWin ? 3 : 1)
      if (state.bonusWin) unit.burst(30, clock)
      return
    }
    phase = 'ready'
    if (view !== 'reels') view = 'play'
    shown = target = wallet().medals
    unit.ready = true
    mood()
    wait = state.free ? .18 : auto ? .25 : 0
    refresh()
  }
  function frame(time, dt) {
    if (!unit) return
    clock = time
    sound?.frame()
    if (wait > 0) wait -= dt
    for (const i of unit.update(time, dt, v => sound?.coin(v))) landed(i)
    if (phase === 'spin') {
      if (auto) autoStop()
      if (keys.some((b, i) => b.disabled === (stops[i] == null && unit.can(i, clock)))) buttons()
    }
    if (phase === 'show') {
      if (shown < target) {
        shown = Math.min(target, shown + Math.max(1, (target - shown) * Math.min(1, dt * 5)))
        $('slotMedals').textContent = number(shown)
      }
      if (clock - since > result.rest) next()
    } else if (phase === 'ready' && wait <= 0 && !$('modal').open && (state.free || auto)) press()
    // Nobody pulls the lever for a while: the whole machine comes back into sight.
    if (phase === 'ready' && view === 'reels' && clock - since > 4) view = 'play'
    if (clock > hold) $('slotBanner').hidden = true
    unit.ready = phase === 'ready'
    aim(dt)
  }
  /* ------- the eye */
  function aim(dt) {
    // On a phone held sideways the buttons stand beside the machine.
    const w = innerWidth, h = innerHeight, beside = h <= 500 && w > h, v = views[view]
    const top = beside ? 6 : 58, low = beside ? 6 : $('slotBar').offsetHeight + 14, side = beside ? $('slotBar').offsetWidth + 14 : 0, room = Math.max(160, h - top - low)
    camera.aspect = w / h
    const f = Math.tan(camera.fov * Math.PI / 360), far = Math.max(v.box[1] / 2 / f * h / room, v.box[0] / 2 / f * h / (w - side))
    const goal = { x: v.at[0], y: v.at[1], z: v.at[2], far, lift: v.lift, shift: (low - top) / 2, side: side / 2 }
    if (!blend) blend = { ...goal }
    const k = 1 - Math.exp(-dt * (view === 'reels' ? 1.7 : 3.4))
    for (const n in goal) blend[n] += (goal[n] - blend[n]) * k
    const { x, y, z } = host.unit.group.getWorldPosition(spotAt)
    look.set(x + blend.x, y + blend.y, z + blend.z)
    eye.copy(look).add({ x: Math.sin(clock * .35) * .035, y: blend.lift, z: Math.sqrt(Math.max(.2, blend.far ** 2 - blend.lift ** 2)) })
    camera.position.copy(eye)
    camera.lookAt(look)
    camera.setViewOffset(w, h, blend.side, blend.shift, w, h)
    camera.updateProjectionMatrix()
  }
  const ray = new T.Raycaster(), spot = new T.Vector2()
  function click(x, y) {
    spot.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)
    camera.updateMatrixWorld()
    ray.setFromCamera(spot, camera)
    if (phase === 'spin') {
      // Tap a cap or the reel itself.
      const cap = ray.intersectObjects(unit.stops, false)[0], reel = ray.intersectObject(unit.glass, false)[0]
      if (cap) stopReel(unit.stops.indexOf(cap.object))
      else if (reel) stopReel(Math.min(2, Math.floor(reel.uv.x * 3)))
    } else if (ray.intersectObjects([unit.lever, unit.button, unit.glass], false).length) press()
  }
  function table() {
    const icon = k => `<i class="reelIcon" style="background-image:url(${symbolImage()});background-position:${symbols.indexOf(k) % 4 / 3 * 100}% ${Math.floor(symbols.indexOf(k) / 4) * 100}%"></i>`
    const dots = l => '<span class="lineMap">' + [0, 1, 2].map(r => l.map(v => `<i${v === r ? ' class="on"' : ''}></i>`).join('')).join('') + '</span>'
    panel('ネコポイ777', '<div id="payTable">' + [...symbols].reverse().map(k => `<div>${icon(k).repeat(3)}<span>${names[k]}</span><b>×${pays[k]}</b></div>`).join('') +
      `<div>${icon('paw')}<span>左端に肉球</span><b>×${pawPay}</b></div></div>
      <h3>5ライン</h3><div class="lineMaps">${lines.map(dots).join('')}</div>
      <p>賭けた枚数は5本のラインに等しく分かれ、配当は1ライン分の枚数にかかります。</p>
      <h3>止め方</h3><p>リールは、左・中・右のボタンか、リールそのものをタップして止めます。どの順番でもかまいません。押した所から少しだけ滑って止まります。肉球・魚・毛糸玉・鈴は、当たっていれば自然にそろいます。</p>
      <p>王冠・猫・金の7が当たると「ねらえ！」と出ます。その絵柄をねらって止めてください。外しても当たりは消えず、次の回転に持ち越します。何回か外すと、引き込む力が強くなります。</p>
      <h3>ネコポイタイム</h3><p>猫が3つそろうとフリースピン${bonus.spins}回。肉球がワイルドになり、配当は${bonus.times}倍。その間に猫がそろうと${bonus.more}回追加。</p>
      <p><small>これまでの最高　${number(wallet().best)}枚</small></p>`)
  }
  const step = d => {
    if (phase !== 'ready' || state.free) return
    bet = bets[Math.max(0, Math.min(bets.length - 1, bets.indexOf(bet) + d))]
    refresh()
  }
  $('betLess').onclick = () => step(-1)
  $('betMore').onclick = () => step(1)
  $('slotSpin').onclick = press
  $('slotTable').onclick = table
  $('slotExit').onclick = () => leave()
  $('slotAuto').onclick = () => {
    auto = !auto
    refresh()
  }
  return {
    camera, open, close, frame, click, refresh,
    key(e) {
      if (e.code === 'Escape') return leave()
      const reel = [['Digit1', 'Numpad1', 'ArrowLeft'], ['Digit2', 'Numpad2', 'ArrowDown'], ['Digit3', 'Numpad3', 'ArrowRight']].findIndex(k => k.includes(e.code))
      if (phase === 'spin' && reel >= 0) {
        e.preventDefault()
        if (!e.repeat) stopReel(reel)
        return
      }
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault()
        if (!e.repeat) press()
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowDown') step(-1)
      else if (e.code === 'ArrowRight' || e.code === 'ArrowUp') step(1)
    },
    // For checks from outside: what is on the table right now.
    look: () => ({ phase, state, result, shown, bet, unit, view, turn, stops, clock }),
    set(v) { if (v.view) view = v.view; if (v.press) press() },
  }
}
