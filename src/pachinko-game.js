// Playing ネコ夏祭り: the handle, the balls, the figures on the screen, and the win when the
// great pocket opens. The rules are in pachinko.js, the way of the balls in pachinko-board.js.
import { FestivalSound } from './pachinko-sound.js'
import { number, tableFrame } from './table-frame.js'
import { Field } from './pachinko-board.js'
import { calmSpins, helping, inRound, pay, kindness, roundsOf, settings, timing, valid } from './pachinko.js'
import { letters } from './ledger.js'
import { festival } from './pachinko-scenes.js'

const pause = .6, step = 1 / 60
export function pachinkoGame({ panel, toast, wallet, lend, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'pachinko', unit: '玉', stake: 'スタート', leave, audio, volume, Sound: FestivalSound })
  const grip = ui.row('paGrip')
  grip.innerHTML = '<span>弱</span><input type="range" min="0" max="100" step="1" aria-label="ハンドルの強さ"><span>強</span><b></b>'
  const slider = grip.querySelector('input'), strength = grip.querySelector('b'), keys = ui.row('gtKeys')
  const fire = ui.button('打つ', () => toggle(), 'gtMain', keys)
  ui.button('玉を借りる', () => { stop(); lend() }, '', keys)
  ui.button('遊び方', () => rules(), '', keys)
  let host, unit, field, state, power = .5, firing = false, last = 0, clock = 0, spare = 0, turn = null, since = 0, times = null, hold = 0, kept = 0, seen = '', wing = 0, great = 0, painted = 0, idle = 0, said = 0, cheer = 0, warned = -9, near = 0, dirty = true, veil = null, helped = false, heard = 0, step3 = 0, stirred = 0, rolled = false, drawn = [], nature = null, waited = 0
  const natures = new Map()
  slider.oninput = () => { power = slider.value / 100; show() }
  const show = () => { slider.value = Math.round(power * 100); strength.textContent = Math.round(power * 100) }
  // A win is settled when the figures start to turn. Until the last one stops, lamps, screen and
  // music go on as before, or they would tell.
  const face = () => veil && turn && clock - since <= times.stops[2] ? { ...state, ...veil } : state
  const open = machine => {
    host = machine
    unit = machine.unit
    if (!natures.has(machine)) { if (!drawn.length) drawn = settings(); natures.set(machine, drawn.pop()) }
    nature = natures.get(machine)
    look()
    waited = state.holds.length
    power = wallet().grip
    field = new Field()
    host.stool.visible = true
    turn = veil = null
    firing = false
    spare = said = cheer = near = 0
    idle = clock
    hold = clock + (state.round ? 1.6 : .4)
    seen = ''
    dirty = true
    ui.open(unit.group, wallet().balls)
    show()
    label()
    if (state.round) ui.banner('大当たりの途中です', 'のこり' + state.round.left + 'ラウンド', 1.6, 'big')
    else if (!wallet().balls) ui.banner('玉を借りてください', wallet().poi ? '' : 'ポイがあれば玉を借りられます', 2.4)
  }
  // The town decides what a ball brings. Here is only read what the purse knows.
  const look = () => { state = valid(wallet().pachi) }
  const board = mark => { const r = wallet().board(mark); look(); return r }
  const keep = () => { kept = clock; wallet().keep('grip', power) }
  const label = () => {
    fire.textContent = firing ? '止める' : '打つ'
    fire.classList.toggle('on', firing)
    const { turns, wins, hot, help } = face()
    ui.stake(turns)
    const text = JSON.stringify([turns, wins, hot, help])
    if (text === seen) return
    seen = text
    unit.tally({ turns, wins, note: hot ? '確変' : help ? '時短 あと' + help : '' })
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
    give(pay[e.pocket], quiet)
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
    ui.banner(state.hot ? 'お祭りラッシュ！' : '夏祭りタイム', state.hot ? '次の大当たりが すぐそこ' : calmSpins + '回転 当たりやすい', 3, state.hot ? 'jackpot' : 'big')
    ui.sound?.play('none')
    ui.sound?.over(state.hot)
  }
  function spin(dt) {
    if (!turn) {
      if (state.round || clock < hold) return
      if (!state.holds.length) return
      const old = state, b = board('b')
      if (!b) return
      veil = b.turn.hit ? { hot: old.hot, help: Math.max(0, old.help - 1), chain: old.chain, won: old.won, wins: old.wins } : null
      helped = old.help === 1 && !old.hot && !b.turn.hit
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
    if (turn.hit) {
      const n = turn.stops[0]
      unit.party = clock + 6
      hold = clock + 3.0
      ui.win(state.won)
      ui.banner(state.round.of > roundsOf(n) ? 'ラッシュボーナス！' : '大当たり！', state.round.of + 'ラウンド' + (n % 2 ? '　確変！' : ''), 2.8, n === 7 ? 'jackpot' : 'big')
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
    unit.show(festival({ state: face(), turn, times, t: turn ? clock - since : 0, cheer: cheer > clock ? cheer - clock : 0, idle: clock - idle, opening: hold > clock, won: state.won }), time)
  }
  function frame(time, dt) {
    if (!unit) return
    clock = time
    spare = Math.min(.08, spare + dt)
    look()
    // A ball in the start pocket begins to wait as soon as the town has answered.
    if (state.holds.length > waited) ui.sound?.hold(state.holds.at(-1).tone)
    waited = state.holds.length
    if (firing && !wallet().online) { stop(); toast('街とのつながりが切れたので、いったん止めました') }
    const busy = document.getElementById('modal')?.open
    if (firing && !busy && clock - last >= pause) {
      if (!wallet().balls) empty()
      else if (board('x')) {
        field.shoot(power, kindness(nature, power))
        last = Math.max(last + pause, clock - .1)
        idle = clock
        dirty = true
        ui.sound?.shot()
        ui.medals(wallet().balls, true)
      }
    }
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
    ui.frame(time, dt, { x: 0, y: mix(1.355, 1.42), z: .02, w: mix(.80, .60), d: 0, h: mix(.98, .66), rise: .045, air: 1.0, clear: .72, pace: 8 })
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
    panel('ネコ夏祭り', `<p>「打つ」で玉が出ます。もう一度押すと止まります。つまみで強さを決めて、画面の左上をねらうのがこつです。強すぎると右へ落ちて損をします。</p>
      <p>ちょうどいい強さと、玉の入りやすさは、台ごとに違います。お店に来るたびに変わるので、「スタート」がよく増える台と強さを探してみてください。</p>
      <h3>当たりまで</h3><p>画面の下の「ヘソ」に玉が入ると数字が回ります。3つそろうと大当たり。回っている間に入った分は、4つまで待ってくれます。待っている玉の色が青・赤・金になると期待できます。</p>
      <h3>大当たり</h3><p>下の大きな入口が開きます。1ラウンドは${inRound}個まで、1個で${pay.great}玉もらえます。7がそろうと${roundsOf(7)}ラウンド、ほかは${roundsOf(1)}ラウンドです。お祭りラッシュ中の当たりは大きくなり、7で${roundsOf(7, true)}ラウンド、ほかは${roundsOf(1, true)}ラウンドになります。</p>
      <table class="gtTable"><tr><td>1・3・5・7</td><td>お祭りラッシュ（次の当たりまで続く）</td></tr><tr><td>2・4・6</td><td>夏祭りタイム（${calmSpins}回転）</td></tr><tr><td>ヘソ</td><td>${pay.start}玉</td></tr><tr><td>桜の入口</td><td>${pay.sideL}玉</td></tr></table>
      <p>席を立っても、玉と当たりの途中はそのまま残ります。玉は、カジノ側の両替所で景品に替えられます。</p>
      <p class="keyHelp">Space：打つ・止める　← →：強さ</p>`)
  }
  const turnBy = { ArrowLeft: -.02, ArrowDown: -.02, ArrowRight: .02, ArrowUp: .02 }
  return {
    camera: ui.camera, open, close, frame,
    click() { toggle() },
    refresh() { dirty = true; ui.medals(wallet().balls, true) },
    key(e) {
      if (e.code === 'Escape') return leave()
      if (e.code in turnBy) { e.preventDefault(); power = Math.max(0, Math.min(1, power + turnBy[e.code])); return show() }
      if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) toggle() }
    },
    // Somebody has left the hall: next time every machine is set differently.
    renew() { natures.clear(); drawn = [] },
    look: () => ({ nature, tune: ui.sound?.style, shows: seen, state, turn, t: turn ? clock - since : 0, firing, power, balls: wallet().balls, field, near, hold: hold - clock }),
    set(v) {
      if (v.power != null) { power = v.power; show() }
      if (v.fire != null) { firing = v.fire; label() }
      if (v.state) { wallet().keep('pachi', valid({ ...state, ...v.state })); look(); if (!v.keepTurn) turn = veil = null; hold = clock + .2 }
      if (v.t != null && turn) since = clock - v.t
    },
  }
}
