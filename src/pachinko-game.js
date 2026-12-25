// Playing ネコ夏祭り: the handle, the balls, the figures on the screen, and the win when the
// great pocket opens. The rules are in pachinko.js, the way of the balls in pachinko-board.js.
import { SlotSound } from './slot-sound.js'
import { number, tableFrame } from './table-frame.js'
import { Field } from './pachinko-board.js'
import { begin, calmSpins, catchBall, enter, helping, inRound, pay, roundsOf, timing, valid } from './pachinko.js'
import { festival } from './pachinko-scenes.js'

const pause = .6, step = 1 / 60
// Drums, flute and bell of a summer festival over the voices of the slot machine.
const song = [74, 76, 79, 81, 79, 76, 74, 71, 74, 79, 81, 83, 86, 83, 81, 79]
export class FestivalSound extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off'; this.last = 0 }
  quarter(at, long) {
    const q = this.beat % 4, hz = n => 440 * 2 ** ((n - 69) / 12), drum = (t, g, f = 96) => { this.tone(f, t, .20, g, { type: 'triangle', to: this.band, slide: f * .55 }); this.hiss(t, .04, g * .35, 'bandpass', 700, .8, this.band) }
    drum(at, q ? .20 : .36, q ? 128 : 88)
    if (q === 1 || q === 3) drum(at + long * .5, .16, 150)
    for (const d of [0, .5]) this.tone(2350, at + long * d, .09, d ? .022 : .035, { to: this.band })
    const n = song[(this.beat * 2 + (this.beat >> 4) * 3) % song.length]
    this.tone(hz(n), at, long * .9, .055, { type: 'triangle', to: this.band, wet: true, attack: .02 })
    if (this.beat % 3) this.tone(hz(song[(this.beat * 2 + 1) % song.length]), at + long * .5, long * .46, .045, { type: 'triangle', to: this.band, wet: true, attack: .015 })
    this.beat++
  }
  nail(v) {
    const t = this.c.currentTime
    if (t - this.last < .030) return
    this.last = t
    const g = Math.min(.034, .006 + v * .00003)
    this.tone(4200 + Math.random() * 2600, t, .035, g)
    this.tone(7100 + Math.random() * 1500, t, .02, g * .5)
  }
  shot() {
    const t = this.c.currentTime
    this.hiss(t, .03, .07, 'bandpass', 1700)
    this.tone(190, t, .05, .07, { type: 'triangle', slide: 110 })
  }
  pocket(big) {
    const t = this.c.currentTime
    for (const [i, n] of (big ? [79, 84, 88] : [84, 91]).entries()) this.vibes(n, t + i * .055, big ? .13 : .10, .45)
  }
  call() {
    const t = this.c.currentTime
    ;[69, 74, 76, 81].forEach((n, i) => this.vibes(n, t + i * .09, .13, .8))
    this.brass([57, 62, 69, 74], t + .36, .5, .03)
  }
  boom() {
    const t = this.c.currentTime
    this.tone(70, t, .8, .5, { type: 'triangle', slide: 34 })
    this.hiss(t, .9, .22, 'lowpass', 900)
    for (let i = 0; i < 12; i++) this.hiss(t + .18 + i * .05 + Math.random() * .04, .07, .05, 'highpass', 4200)
  }
}

export function pachinkoGame({ panel, toast, wallet, lend, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'pachinko', unit: '玉', stake: 'スタート', leave, audio, volume, Sound: FestivalSound })
  const grip = ui.row('paGrip')
  grip.innerHTML = '<span>弱</span><input type="range" min="0" max="100" step="1" aria-label="ハンドルの強さ"><span>強</span><b></b>'
  const slider = grip.querySelector('input'), strength = grip.querySelector('b'), keys = ui.row('gtKeys')
  const fire = ui.button('打つ', () => toggle(), 'gtMain', keys)
  ui.button('玉を借りる', () => { stop(); lend() }, '', keys)
  ui.button('遊び方', () => rules(), '', keys)
  const push = document.createElement('button')
  push.className = 'paPush'
  push.textContent = '押す！'
  push.hidden = true
  push.onclick = () => pushed()
  ui.root.append(push)
  let host, unit, field, state, power = .5, firing = false, last = 0, clock = 0, spare = 0, turn = null, since = 0, times = null, hold = 0, kept = 0, seen = '', wing = 0, great = 0, painted = 0, idle = 0, said = 0, pressed = false, cheer = 0, warned = -9, near = 0, dirty = true
  slider.oninput = () => { power = slider.value / 100; show() }
  const show = () => { slider.value = Math.round(power * 100); strength.textContent = Math.round(power * 100) }
  const open = machine => {
    host = machine
    unit = machine.unit
    const saved = wallet().pachi
    state = valid(saved)
    power = typeof saved?.power === 'number' ? Math.max(0, Math.min(1, saved.power)) : .4
    field = new Field()
    host.stool.visible = true
    turn = null
    firing = false
    spare = said = cheer = near = 0
    idle = clock
    hold = clock + (state.round ? 1.6 : .4)
    seen = ''
    dirty = true
    ui.open(unit.group, wallet().balls)
    ui.root.classList.remove('rush')
    ui.sound?.play('off')
    show()
    label()
    if (state.round) ui.banner('大当たりの途中です', 'のこり' + state.round.left + 'ラウンド', 1.6, 'big')
    else if (!wallet().balls) ui.banner('玉を借りてください', wallet().poi ? '' : 'ポイがあれば玉を借りられます', 2.4)
  }
  const keep = () => { kept = clock; wallet().keep('pachi', { ...state, power }) }
  const label = () => {
    fire.textContent = firing ? '止める' : '打つ'
    fire.classList.toggle('on', firing)
    ui.stake(state.turns)
    const text = JSON.stringify([state.turns, state.wins, state.hot, state.help])
    if (text === seen) return
    seen = text
    unit.tally({ turns: state.turns, wins: state.wins, note: state.hot ? '確変' : state.help ? '時短 あと' + state.help : '' })
  }
  function stop() { firing = false; label() }
  function toggle() {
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
  const give = (n, big) => {
    wallet().roll(0, n)
    dirty = true
    if (state.round || state.won) { state = { ...state, won: state.won + n }; ui.win(state.won) }
    ui.medals(wallet().balls)
    if (n > 1) ui.sound?.pocket(big)
  }
  function took(e, quiet) {
    if (e.type === 'nail') return quiet || ui.sound?.nail(e.v)
    if (e.type === 'foul') { wallet().roll(0, 1); dirty = true; return }
    if (e.type !== 'in') return
    give(pay[e.pocket], e.pocket === 'great')
    if (e.pocket === 'start' || e.pocket === 'wing') {
      const r = enter(state)
      state = r.state
      if (!r.full && !quiet) { const h = state.holds.at(-1); if (h.tone === 'red' || h.tone === 'gold') ui.sound?.chance() }
      keep()
    }
    if (e.pocket === 'great' && state.round && !turn) {
      const was = state.round, r = catchBall(state)
      state = r.state
      if (r.closed) closed(was, r.over, quiet)
      keep()
    }
  }
  function closed(round, over, quiet) {
    hold = clock + (over ? 3.4 : 1.5)
    if (!over || quiet) return
    cheer = clock + 3.2
    ui.banner(state.hot ? 'お祭りラッシュ！' : '夏祭りタイム', state.hot ? '次の大当たりが すぐそこ' : calmSpins + '回転 当たりやすい', 3, state.hot ? 'jackpot' : 'big')
    ui.sound?.win(state.hot ? 3 : 2)
    ui.sound?.play(state.hot ? 'bonus' : 'off')
    ui.root.classList.toggle('rush', state.hot)
  }
  function pushed() {
    if (push.hidden || pressed) return
    pressed = true
    push.hidden = true
    ui.sound?.click()
    // The button brings the end forward, never changes it.
    since = clock - (times.stops[2] - .5)
  }
  function spin(dt) {
    if (!turn) {
      if (state.round || clock < hold) return
      const b = begin(state)
      if (!b) return
      state = b.state
      turn = b.turn
      times = timing(turn)
      since = clock
      said = 0
      pressed = false
      keep()
      label()
      return
    }
    const t = clock - since
    if (turn.reach && t > times.call && said < 1) {
      said = 1
      ui.sound?.reach(times.scene ? 3 : 4.6, 3)
    }
    if (times.scene && t > times.scene && said < 2) {
      said = 2
      ui.sound?.call()
    }
    if (times.push && t > times.push && t < times.stops[2] - .5 && !pressed) push.hidden = false
    else push.hidden = true
    if (t > times.stops[2] && said < 3) {
      said = 3
      if (turn.hit) { ui.sound?.boom(); ui.sound?.win(turn.stops[0] === 7 ? 4 : 3) } else if (turn.reach) ui.sound?.miss()
    }
    if (t < times.end) return
    push.hidden = true
    if (turn.hit) {
      const n = turn.stops[0]
      unit.party = clock + 6
      hold = clock + 3.0
      ui.win(state.won)
      ui.banner('大当たり！', roundsOf(n) + 'ラウンド' + (n % 2 ? '　確変！' : ''), 2.8, n === 7 ? 'jackpot' : 'big')
      ui.sound?.bonus()
      ui.sound?.play('bonus')
      cheer = clock + 2.8
    } else {
      hold = clock + .12
      if (!helping(state) && !state.round) { ui.sound?.play('off'); ui.root.classList.remove('rush'); if (state.won) { state = { ...state, won: 0 }; ui.win(0) } }
    }
    turn = null
    keep()
    label()
  }
  function paint(time) {
    if (time - painted < .04) return
    painted = time
    unit.show(festival({ state, turn, times, t: turn ? clock - since : 0, cheer: cheer > clock ? cheer - clock : 0, idle: clock - idle, opening: hold > clock, won: state.won, push: !push.hidden }), time)
  }
  function frame(time, dt) {
    if (!unit) return
    clock = time
    spare = Math.min(.08, spare + dt)
    const busy = document.getElementById('modal')?.open
    if (firing && !busy && clock - last >= pause) {
      if (!wallet().balls) empty()
      else {
        wallet().roll(1, 0)
        field.shoot(power)
        last = Math.max(last + pause, clock - .1)
        idle = clock
        dirty = true
        ui.sound?.shot()
        ui.medals(wallet().balls, true)
      }
    }
    field.wing = helping(state) && !state.round && !turn?.hit
    field.great = !!state.round && !turn && clock > hold
    while (spare >= step) { spare -= step; for (const e of field.tick()) took(e) }
    spin(dt)
    const ease = (v, to, k) => v + (to - v) * (1 - Math.exp(-dt * k))
    wing = ease(wing, +field.wing, 14)
    great = ease(great, +field.great, 12)
    unit.wing(wing)
    unit.great(great)
    unit.draw(field)
    unit.wheels.forEach((w, i) => { w.rotation.z += field.spin[i] * dt })
    unit.handle.rotation.z = ease(unit.handle.rotation.z, firing ? -.35 - power * 1.7 : 0, 9)
    const hot = turn?.hit && clock - since > times.stops[2] || state.round || unit.party > clock
    unit.light(hot ? 2 + 1.6 * Math.sin(time * 16) : state.hot ? 1.4 + .8 * Math.sin(time * 7) : turn?.reach && clock - since > times.call ? 1.2 + .9 * Math.sin(time * 11) : .55 + .25 * Math.sin(time * 1.6))
    unit.buttonLook.userData.glow.value = push.hidden ? .6 : 3 + 2 * Math.sin(time * 14)
    unit.button.position.y = unit.buttonY - (pressed && turn ? .010 : 0)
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
    turn = null
    for (let i = 0; i < 60 * 30 && field.balls.length; i++) {
      field.wing = helping(state) && !state.round
      field.great = !!state.round
      for (const e of field.tick()) took(e, true)
    }
    keep()
    firing = false
    push.hidden = true
    unit.rest(state)
    unit = null
    ui.close()
  }
  function rules() {
    panel('ネコ夏祭り', `<p>「打つ」で玉が出ます。もう一度押すと止まります。つまみで強さを決めて、画面の左上をねらうのがこつです。強すぎると右へ落ちて損をします。</p>
      <h3>当たりまで</h3><p>画面の下の「ヘソ」に玉が入ると数字が回ります。3つそろうと大当たり。回っている間に入った分は、4つまで待ってくれます。待っている玉の色が青・赤・金になると期待できます。</p>
      <h3>大当たり</h3><p>下の大きな入口が開きます。1ラウンドは${inRound}個まで、1個で${pay.great}玉もらえます。7がそろうと${roundsOf(7)}ラウンド、ほかは${roundsOf(1)}ラウンドです。</p>
      <table class="gtTable"><tr><td>1・3・5・7</td><td>お祭りラッシュ（次の当たりまで続く）</td></tr><tr><td>2・4・6</td><td>夏祭りタイム（${calmSpins}回転）</td></tr><tr><td>ヘソ</td><td>${pay.start}玉</td></tr><tr><td>桜の入口</td><td>${pay.sideL}玉</td></tr></table>
      <p>席を立っても、玉と当たりの途中はそのまま残ります。玉は、カジノ側の両替所で景品に替えられます。</p>
      <p class="keyHelp">Space：打つ・止める　← →：強さ　Enter：押す</p>`)
  }
  const turnBy = { ArrowLeft: -.02, ArrowDown: -.02, ArrowRight: .02, ArrowUp: .02 }
  return {
    camera: ui.camera, open, close, frame,
    click() { push.hidden ? toggle() : pushed() },
    refresh() { dirty = true; ui.medals(wallet().balls, true) },
    key(e) {
      if (e.code === 'Escape') return leave()
      if (e.code in turnBy) { e.preventDefault(); power = Math.max(0, Math.min(1, power + turnBy[e.code])); return show() }
      if (e.code === 'Enter' && !push.hidden) { e.preventDefault(); return pushed() }
      if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) push.hidden ? toggle() : pushed() }
    },
    look: () => ({ state, turn, t: turn ? clock - since : 0, firing, power, balls: wallet().balls, field, near, hold: hold - clock }),
    set(v) {
      if (v.power != null) { power = v.power; show() }
      if (v.fire != null) { firing = v.fire; label() }
      if (v.state) { state = valid({ ...state, ...v.state }); if (!v.keepTurn) turn = null; hold = clock + .2 }
      if (v.t != null && turn) since = clock - v.t
    },
  }
}
