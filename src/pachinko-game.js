// Playing one of the three pachinko machines: the handle, the balls, the figures on the screen, and the win when the
// great pocket opens. The rules are in pachinko.js, the way of the balls in pachinko-board.js.
import { FestivalSound } from './pachinko-sound.js'
import { number, tableFrame } from './table-frame.js'
import { Field } from './pachinko-board.js'
import { helping, models, once, roundsOf, rushAfter, timing, valid } from './pachinko.js'
import { letters } from './ledger.js'
import { dayOf } from './den-plan.js'
import { looks, pictureOf, stepAt } from './pachinko-scenes.js'

const pause = .6, step = 1 / 60
// Where the nails can be looked at from close by: over the start pocket, the road to it, and the
// place at the upper left that everybody aims at. Middle and width in metres.
const closer = [null, { x: 0, y: 1.232, w: .20, h: .17 }, { x: -.140, y: 1.262, w: .24, h: .20 }, { x: -.165, y: 1.480, w: .27, h: .25 }]
const strong = .96
export function pachinkoGame({ panel, toast, wallet, lend, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'pachinko', unit: '玉', stake: 'スタート', leave, audio, volume, Sound: FestivalSound })
  const grip = ui.row('paGrip')
  grip.innerHTML = '<span>弱</span><input type="range" min="0" max="100" step="1" aria-label="ハンドルの強さ"><span>強</span><b></b>'
  const slider = grip.querySelector('input'), strength = grip.querySelector('b'), keys = ui.row('gtKeys')
  const fire = ui.button('打つ', () => toggle(), 'gtMain', keys)
  ui.button('玉を借りる', () => { stop(); lend() }, '', keys)
  const see = ui.button('釘を見る', () => { near2 = (near2 + 1) % closer.length; see.textContent = ['釘を見る', 'ヘソへの道', '左上の釘', 'もどす'][near2]; ui.root.classList.toggle('nails', !!near2) }, '', keys)
  ui.button('遊び方', () => rules(), '', keys)
  const way = ui.button('右打ちにする', () => aim(power < .8), 'paRight', grip)
  let near2 = 0, left = .4, m = models[0], asked = false, laps = 0, shown = 0, ran = false, fell = false, drop = 0, dropTo = 0
  let host, unit, field, state, power = .5, firing = false, last = 0, clock = 0, spare = 0, turn = null, since = 0, times = null, hold = 0, kept = 0, seen = '', wing = 0, great = 0, painted = 0, idle = 0, said = 0, cheer = 0, warned = -9, near = 0, dirty = true, veil = null, helped = false, heard = 0, step3 = 0, stirred = 0, rolled = false, waited = 0
  slider.oninput = () => { power = slider.value / 100; show() }
  // The third machine opens on the right hand side while it wins.
  // (While the figures still turn, a win that is already settled must not be given away.)
  const rightward = () => m.right && (state.round && !turn || helping(face()) || cheer > clock)
  function aim(right) { if (right) { left = power; power = strong } else power = left > .75 ? .4 : left; asked = right; show(); keep() }
  const show = () => { slider.value = Math.round(power * 100); strength.textContent = Math.round(power * 100); way.textContent = power < .8 ? '右打ちにする' : '左打ちにもどす' }
  // A win is settled when the figures start to turn. Until the last one stops, lamps, screen and
  // music go on as before, or they would tell.
  const face = () => veil && turn && clock - since <= times.stops[2] ? { ...state, ...veil } : state
  const open = machine => {
    host = machine
    unit = machine.unit
    m = models[unit.no]
    way.hidden = !m.right
    near2 = 0
    see.textContent = '釘を見る'
    ui.root.classList.remove('nails')
    asked = false
    dropTo = drop = 0
    // The town has to know at which machine the balls run.
    wallet().board(String(unit.no + 1))
    // The hall closes at midnight: whoever sits down after that finds other nails.
    unit.hammer(dayOf(wallet().now()))
    look()
    waited = state.holds.length
    power = wallet().grip
    if (power < .8) left = power; else if (!m.right) power = left
    field = new Field(Math.random, unit.board)
    host.stool.visible = true
    turn = veil = null
    firing = false
    spare = said = cheer = near = 0
    idle = clock
    hold = clock + (state.round ? 1.6 : .4)
    seen = ''
    dirty = true
    ui.open(unit.group, wallet().balls)
    if (ui.sound) ui.sound.no = unit.no
    ui.root.setAttribute('aria-label', m.name)
    show()
    label()
    if (state.round) ui.banner('大当たりの途中です', 'のこり' + state.round.left + 'ラウンド', 1.6, 'big')
    else if (!wallet().balls) ui.banner('玉を借りてください', wallet().poi ? '' : 'ポイがあれば玉を借りられます', 2.4)
  }
  // The town decides what a ball brings. Here is only read what the purse knows.
  const look = () => { state = valid(wallet().pachi, m) }
  const board = mark => { const r = wallet().board(mark); look(); return r }
  const keep = () => { kept = clock; wallet().keep('grip', power) }
  const label = () => {
    fire.textContent = firing ? '止める' : '打つ'
    fire.classList.toggle('on', firing)
    const { turns, wins, hot, help, st } = face()
    ui.stake(turns)
    const text = JSON.stringify([turns, wins, hot, help, st])
    if (text === seen) return
    seen = text
    unit.tally({ turns, wins, note: hot ? m.st ? 'ST あと' + st : '確変' : help ? '時短 あと' + help : '' })
  }
  function stop() { firing = false; label() }
  function toggle() {
    if (!firing && !wallet().online) return toast('いま街とつながっていないので、打てません')
    if (!firing && !wallet().balls) return empty()
    firing = !firing
    ui.sound?.click()
    label()
  }
  function empty() {
    stop()
    if (clock - warned < 1.5) return
    warned = clock
    if (wallet().poi) lend()
    else toast('玉がなくなりました。ポイがあれば両替所か台で借りられます')
  }
  const give = (n, quiet) => {
    dirty = true
    if (state.round || helping(state)) ui.win(face().won)
    ui.medals(wallet().balls)
    if (n > 1 && !quiet) ui.sound?.pour(n)
  }
  function took(e, quiet) {
    if (e.type === 'nail') return quiet || ui.sound?.nail(e.v, e.x)
    if (e.type === 'foul') { board('f'); dirty = true; return }
    if (e.type === 'out') { board('o'); return quiet || ui.sound?.lost() }
    if (e.type !== 'in' || !letters[e.pocket]) return
    const was = state.round, r = board(e.pocket === 'great' && (!was || turn) ? 'G' : letters[e.pocket])
    if (!r) return
    give(m.pay[e.pocket], quiet)
    if (!quiet) { if (e.pocket === 'start' || e.pocket === 'wing') ui.sound?.start(); else if (e.pocket !== 'great') ui.sound?.pocket(e.x) }
    if (e.pocket === 'great' && was && !turn) {
      if (!quiet) ui.sound?.caught(was.count + 1)
      if (r.closed) closed(was, r.over, quiet)
    }
  }
  function closed(round, over, quiet) {
    hold = clock + (over ? 3.4 : 1.5)
    if (!over || quiet) return
    cheer = clock + 3.2
    ui.banner(state.hot ? m.rush + '！' : m.calm, state.hot ? m.st ? m.st + '回転のあいだ 大当たりのチャンス' : '次の大当たりが すぐそこ' : m.help + '回転 当たりやすい', 3, state.hot ? 'jackpot' : 'big')
    ui.sound?.play('none')
    ui.sound?.over(state.hot)
  }
  function spin(dt) {
    if (!turn) {
      if (state.round || clock < hold) return
      if (!state.holds.length) return
      const old = state, b = board('b')
      if (!b) return
      laps = shown = 0
      ran = fell = false
      veil = b.turn.hit ? { hot: old.hot, st: old.st, help: Math.max(0, old.help - 1), chain: old.chain, won: old.won, wins: old.wins } : null
      helped = b.turn.last
      waited = state.holds.length
      turn = b.turn
      times = timing(turn)
      since = clock
      said = heard = 0
      rolled = false
      ui.sound?.turn(turn.quick)
      label()
      return
    }
    const t = clock - since
    // The figures start once more: every time it promises more.
    if (t < times.from) { const lap = Math.floor(t / once), v = t - lap * once; while (heard < 3 && v > [.75, 1.1, 1.5][heard] && laps === lap) ui.sound?.stopped(heard++); if (laps === lap && v > 1.7) { laps++; ui.sound?.again(laps) } if (v < .5 && heard) { heard = 0; ui.sound?.turn(false) } return }
    if (times.from && laps < 9) { laps = 9; heard = 0; ui.sound?.turn(false) }
    const card = stepAt(turn, times, t)
    if (card > shown) { shown = card; ui.sound?.card(card) }
    if (turn.herd && !ran) { ran = true; ui.sound?.herd() }
    if (turn.drop && !fell && t > times.last + .15) { fell = true; dropTo = 1; ui.sound?.fall() }
    while (heard < 3 && t > times.stops[heard]) ui.sound?.stopped(heard++, turn.quick && !turn.reach)
    if (turn.reach && t > times.call && said < 1) {
      said = 1
      ui.sound?.alike()
    }
    if (said === 1 && t < times.stops[2]) {
      const k = Math.floor(t * 2.4)
      if (k !== step3) ui.sound?.creep(Math.min(1, (t - times.call) / ((times.scene ?? times.stops[2]) - times.call)))
      step3 = k
    }
    if (said === 2 && t < times.last && clock > stirred) { stirred = clock + .5 + Math.random() * .7; ui.sound?.stir(turn.reach) }
    if (times.scene && t > times.scene && said < 2) {
      said = 2
      stirred = clock + 1.6
      ui.sound?.scene(turn.reach)
    }
    if (said === 2 && t > times.last && !rolled) { rolled = true; ui.sound?.roll() }
    if (t > times.stops[2] && said < 3) {
      said = 3
      ui.sound?.play('none')
      if (turn.hit) ui.sound?.hit(turn.reach); else if (turn.reach) ui.sound?.miss(turn.reach)
    }
    if (t < times.end) return
    // After a new line the town may know nothing of this win: then it is only taken off the screen.
    if (turn.hit && state.round) {
      const n = turn.stops[0]
      unit.party = clock + 6
      hold = clock + 3.0
      ui.win(state.won)
      ui.banner(state.round.of > roundsOf(m, n) ? 'ラッシュボーナス！' : '大当たり！', state.round.of + 'ラウンド' + (rushAfter(m, n) ? '　' + m.rush + 'へ！' : ''), 2.8, n === 7 ? 'jackpot' : 'big')
      ui.sound?.fanfare(n === 7)
      cheer = clock + 2.8
    } else {
      hold = clock + .12
      if (!helping(state) && !state.round) { if (helped) ui.sound?.ended(); ui.win(0) }
    }
    turn = veil = null
    keep()
    label()
  }
  // Which tune belongs to this moment. Just before the last figure stops there is none at all.
  function music() {
    const { sound } = ui
    if (!sound) return
    const v = face(), t = turn ? clock - since : 0, still = clock - idle
    if (turn && (t > times.stops[2] - .5 && turn.reach || turn.hit && t > times.stops[2])) sound.play('none', { fade: .02 })
    else if (turn && said === 2) sound.play(turn.reach)
    else if (turn && said === 1) sound.play('reach')
    else if (state.round && v === state) { const { left, of, count, figure } = state.round; sound.play(left === of && !count && clock < hold ? 'none' : figure === 7 ? 'seven' : 'win') }
    else if (cheer > clock) sound.play('none')
    else if (v.hot) sound.play('rush', { lift: Math.min(5, Math.max(0, v.chain - 1)) })
    else if (v.help) sound.play('help')
    else sound.play(turn || still < 25 ? 'calm' : 'none', { fade: .3 })
    sound.soft(!turn && !firing && !state.round && still > 5)
  }
  function paint(time) {
    if (time - painted < .04) return
    painted = time
    unit.show(pictureOf(looks[unit.no], m, { right: rightward(), state: face(), turn, times, t: turn ? clock - since : 0, cheer: cheer > clock ? cheer - clock : 0, idle: clock - idle, opening: hold > clock, won: state.won }), time)
  }
  function frame(time, dt) {
    if (!unit) return
    clock = time
    spare = Math.min(.08, spare + dt)
    look()
    // Also after the line was cut: the town has to know at which machine the balls run.
    if (wallet().online && wallet().hall !== unit.no) wallet().board(String(unit.no + 1))
    // A ball in the start pocket begins to wait as soon as the town has answered.
    if (state.holds.length > waited) ui.sound?.hold(state.holds.at(-1).tone)
    waited = state.holds.length
    if (firing && !wallet().online) { stop(); toast('街とのつながりが切れたので、いったん止めました') }
    const busy = document.getElementById('modal')?.open
    if (firing && !busy && clock - last >= pause) {
      if (!wallet().balls) empty()
      else if (board('x')) {
        field.shoot(power)
        last = Math.max(last + pause, clock - .1)
        idle = clock
        dirty = true
        ui.sound?.shot()
        ui.medals(wallet().balls, true)
      }
    }
    if (m.right && rightward() && !asked && power < .8 && !turn && clock > hold - .7) { asked = true; ui.banner('右打ち！', '「右打ちにする」を押して、右側をねらいます', 2.6, 'big') }
    else if (m.right && !rightward() && asked && power > .8 && !turn) { asked = false; ui.banner('左打ちにもどします', '「左打ちにもどす」を押してください', 2.4) }
    way.classList.toggle('lit', m.right && rightward() === power < .8)
    const v = face(), door = !!state.round && !turn && clock > hold
    field.wing = helping(v) && !(state.round && v === state)
    if (door !== field.great) { door ? ui.sound?.round(state.round.of - state.round.left + 1) : ui.sound?.door(false) }
    field.great = door
    ui.root.classList.toggle('rush', v.hot)
    while (spare >= step) { spare -= step; for (const e of field.tick()) took(e) }
    spin(dt)
    music()
    const ease = (v, to, k) => v + (to - v) * (1 - Math.exp(-dt * k))
    wing = ease(wing, +field.wing, 14)
    great = ease(great, +field.great, 12)
    unit.wing(wing)
    unit.great(great)
    unit.tulips(field.tulips, 1 - Math.exp(-dt * 16))
    // The great ornament falls, shakes, and goes up again after the last figure.
    if (!turn || clock - since > times.stops[2] + .12) dropTo = 0
    drop = Math.max(0, Math.min(1, drop + dt * (dropTo ? 4.5 : -2.2)))
    if (drop || unit.fall.visible) { const v = dropTo ? drop * drop * (1 + .10 * Math.sin(drop * 3.14)) : drop; unit.drop(v, unit.no === 2 ? time * (dropTo ? 9 : 3) : .05 * Math.sin(time * 26) * drop, 1.3 + Math.sin(time * 18)) }
    unit.draw(field)
    unit.wheels.forEach((w, i) => { w.rotation.z += field.spin[i] * dt })
    unit.handle.rotation.z = ease(unit.handle.rotation.z, firing ? -.35 - power * 1.7 : 0, 9)
    const hot = turn?.hit && clock - since > times.stops[2] || state.round && v === state || unit.party > clock
    unit.light(hot ? 2 + 1.6 * Math.sin(time * 16) : v.hot ? 1.4 + .8 * Math.sin(time * 7) : turn?.reach && clock - since > times.call ? 1.2 + .9 * Math.sin(time * 11) : .55 + .25 * Math.sin(time * 1.6))
    unit.buttonLook.userData.glow.value = .6
    if (dirty) { dirty = false; unit.stock(wallet().balls) }
    ui.medals(wallet().balls, wallet().balls < 1)
    label()
    paint(time)
    if (clock - kept > 6) keep()
    const close = turn && times.scene && clock - since > times.scene
    near = ease(near, +!!close, 3)
    const mix = (a, b) => a + (b - a) * near
    ui.frame(time, dt, { x: 0, y: mix(1.355, 1.42), z: .02, w: mix(.80, .60), d: 0, h: mix(.98, .66), rise: .045, air: 1.0, clear: .72, pace: 8, ...closer[near2] })
  }
  function close() {
    // What is still on its way is counted now; figures that turn have already been decided.
    turn = veil = null
    for (let i = 0; i < 60 * 30 && field.balls.length; i++) {
      field.wing = helping(state) && !state.round
      field.great = !!state.round
      for (const e of field.tick()) took(e, true)
    }
    keep()
    wallet().rest()
    firing = false
    unit.rest(state)
    unit = null
    ui.close()
  }
  function rules() {
    const { pay, each, st, help, rush, calm, name, kind } = m, odd = '1・3・5・7', even = '2・4・6'
    const after = m.odd ? `<tr><td>${odd}</td><td>${rush}（${st ? st + '回転' : '次の当たりまで続く'}）</td></tr><tr><td>${even}</td><td>${calm}（${help}回転）</td></tr>` : `<tr><td>どの数字でも</td><td>${rush}（${st}回転）</td></tr>`
    panel(name, `<p><b>${kind}</b>　${{ festival: '当たりやすさも玉の数も、3台のまんなかです。', sweets: 'よく当たり、少しずつ増える台です。', ninja: '当たりは遠めですが、一度に出る玉が多い台です。' }[m.id]}</p>
      <p>「打つ」で玉が出ます。もう一度押すと止まります。つまみで強さを決めて、画面の左上をねらうのがこつです。${m.right ? '大当たりとラッシュのあいだは「右打ちにする」を押して、右側をねらいます。それ以外で右へ打つと損をします。' : '強すぎると右へ落ちて損をします。'}</p>
      <p>玉の入りやすさは、釘の並びで決まります。釘は台ごとに違い、毎日0時に打ち直されます。当たりの抽選は、釘やその日によって変わりません。「釘を見る」でヘソの上の2本や、そこへ続く道を見比べて、よく回る台と強さを探してみてください。</p>
      <h3>当たりまで</h3><p>画面の下の「ヘソ」に玉が入ると数字が回ります。3つそろうと大当たり。回っている間に入った分は、4つまで待ってくれます。待っている玉やカードの色が、青・緑・赤・金と変わるほど期待できます。</p>
      <h3>大当たり</h3><p>${m.right ? '右下' : '下'}の大きな入口が開きます。1ラウンドは${each}個まで、1個で${pay.great}玉もらえます。7がそろうと${roundsOf(m, 7)}ラウンド、ほかは${roundsOf(m, 1)}ラウンド。${rush}中は、7で${roundsOf(m, 7, true)}ラウンド、ほかは${roundsOf(m, 1, true)}ラウンドです。</p>
      <table class="gtTable">${after}<tr><td>ヘソ</td><td>${pay.start}玉</td></tr><tr><td>${m.id === 'sweets' ? '左右のチューリップ' : m.right ? '左下の入口' : '左右の入口'}</td><td>${pay.sideL}玉</td></tr></table>
      ${m.id === 'sweets' ? '<p>チューリップは、玉が入ると花が開いて入りやすくなり、次の1個で閉じます。</p>' : ''}
      <p>席を立っても、玉と当たりの途中は台ごとにそのまま残ります。玉は、カジノ側の両替所で景品に替えられます。</p>
      <p class="keyHelp">Space：打つ・止める　← →：強さ　N：釘を見る${m.right ? '　R：右打ち' : ''}</p>`)
  }
  const turnBy = { ArrowLeft: -.02, ArrowDown: -.02, ArrowRight: .02, ArrowUp: .02 }
  return {
    camera: ui.camera, open, close, frame,
    click() { toggle() },
    refresh() { dirty = true; ui.medals(wallet().balls, true) },
    key(e) {
      if (e.code === 'Escape') return leave()
      if (e.code in turnBy) { e.preventDefault(); power = Math.max(0, Math.min(1, power + turnBy[e.code])); return show() }
      if (e.code === 'KeyN' && !e.repeat) return see.click()
      if (e.code === 'KeyR' && m.right && !e.repeat) return way.click()
      if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) toggle() }
    },
    look: () => ({ no: unit?.no, drop, near2, nails: unit?.board.set, tune: ui.sound?.style, shows: seen, state, turn, t: turn ? clock - since : 0, firing, power, balls: wallet().balls, field, near, hold: hold - clock }),
    set(v) {
      if (v.power != null) { power = v.power; show() }
      if (v.fire != null) { firing = v.fire; label() }
      if (v.state) { wallet().keep('pachi', valid({ ...state, ...v.state }, m)); look(); if (!v.keepTurn) turn = veil = null; hold = clock + .2 }
      if (v.t != null && turn) since = clock - v.t
    },
  }
}
