// Playing the crane: move the claw, press to let it down, press once more to close it on the way.
import { Crane, seconds, top } from './crane.js'
import { atOnce, craneFee, kinds, prizes } from './prizes.js'
import { SlotSound } from './slot-sound.js'
import { tableFrame, tallScreen } from './table-frame.js'

const midi = n => 440 * 2 ** ((n - 69) / 12)
// A little march for toy piano and tuba. [root, chord, melody in eighths]
const march = [
  [48, [64, 67], [76, 0, 79, 0, 84, 0, 79, 76]], [43, [62, 67], [74, 0, 79, 0, 83, 0, 79, 0]], [45, [60, 64], [72, 0, 76, 0, 81, 0, 76, 72]], [40, [59, 64], [71, 0, 76, 79, 0, 76, 71, 0]],
  [41, [60, 65], [69, 0, 72, 0, 77, 0, 76, 74]], [48, [60, 64], [72, 0, 76, 0, 79, 0, 84, 0]], [50, [62, 65], [74, 0, 77, 74, 81, 0, 77, 0]], [43, [59, 65], [83, 0, 81, 0, 79, 77, 74, 0]],
]
class CraneSound extends SlotSound {
  constructor(...a) {
    super(...a)
    const { c } = this
    this.motor = c.createOscillator()
    this.motor.type = 'sawtooth'
    this.motor.frequency.value = 86
    const low = c.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = 420
    this.hum = c.createGain()
    this.hum.gain.value = 0
    this.motor.connect(low).connect(this.hum).connect(this.out)
    this.motor.start()
  }
  quarter(at, long) {
    const [root, chord, tune] = march[Math.floor(this.beat / 4) % march.length], b = this.beat % 4, half = long / 2
    for (const k of [0, 1]) {
      const n = tune[b * 2 + k], t = at + k * half
      if (n) { this.tone(midi(n), t, .26, .085, { type: 'triangle', to: this.band, wet: true }); this.tone(midi(n + 12) * 1.002, t, .12, .03, { to: this.band }) }
      this.hiss(t, .03, k ? .022 : .035, 'highpass', 6800, .7, this.band)
    }
    if (b % 2) for (const n of chord) this.tone(midi(n), at, .11, .045, { type: 'triangle', to: this.band })
    else this.tone(midi(root - 12 + (b ? 7 : 0)), at, long * .8, .24, { type: 'triangle', to: this.band, attack: .01 })
    this.beat++
  }
  // The motor: louder and higher the faster it runs.
  run(speed) {
    const t = this.c.currentTime
    this.hum.gain.setTargetAtTime(Math.min(1, speed) * .10, t, .03)
    this.motor.frequency.setTargetAtTime(78 + speed * 46, t, .05)
  }
  begin() { [72, 76, 79, 84].forEach((n, i) => this.vibes(n, this.c.currentTime + i * .08, .13, .5)) }
  down() { const t = this.c.currentTime; [84, 81, 77, 74, 72].forEach((n, i) => this.tone(midi(n), t + i * .13, .14, .06, { type: 'square', to: this.out })) }
  shut() { const t = this.c.currentTime; this.hiss(t, .05, .18, 'bandpass', 1800); this.tone(240, t, .10, .2, { type: 'triangle', slide: 130 }) }
  slip() { this.tone(520, this.c.currentTime, .34, .09, { type: 'triangle', slide: 190 }) }
  soft() { const t = this.c.currentTime; this.tone(120, t, .13, .26, { type: 'triangle', slide: 60 }); this.hiss(t, .07, .10, 'lowpass', 800) }
  hurry() { this.tone(midi(88), this.c.currentTime, .07, .07, { type: 'square' }) }
  stop() {
    this.hum.gain.setTargetAtTime(0, this.c.currentTime, .03)
    this.motor.stop(this.c.currentTime + .4)
    super.stop()
  }
}

const by = id => prizes.find(p => p.id === id)
// Almost square to the side: that shows how far back everything lies.
const beside = 1.44
export function craneGame({ panel, toast, wallet, change, sound: audio, volume, leave }) {
  const ui = tableFrame({ id: 'crane', stake: '1回', Sound: CraneSound, leave, audio, volume }), $ = s => ui.root.querySelector(s)
  $('[data-exit]').textContent = 'おわる'
  $('[data-win]').firstChild.textContent = 'のこり'
  const help = Object.assign(document.createElement('p'), { className: 'daHelp glass' })
  ui.bar.append(help)
  const board = ui.row('crBoard'), pad = document.createElement('div')
  pad.className = 'crPad'
  board.append(pad)
  const ways = { up: [0, -1, '▲', 'おくへ'], left: [-1, 0, '◀', '左へ'], right: [1, 0, '▶', '右へ'], down: [0, 1, '▼', '手前へ'] }, held = new Map()
  for (const [name, [x, z, mark, label]] of Object.entries(ways)) {
    const b = ui.button(mark, () => {}, 'cr-' + name, pad)
    b.setAttribute('aria-label', label)
    b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId) } catch {} held.set('p' + e.pointerId, [x, z]); b.classList.add('on') }
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => { held.delete('p' + e.pointerId); b.classList.remove('on') }
    b.oncontextmenu = e => e.preventDefault()
  }
  const go = ui.button('', press, 'gtMain crGo', board), keys = ui.row('daKeys')
  const view = ui.button('横から見る', turn, '', keys)
  ui.button('遊び方', rules, '', keys)

  let unit = null, crane = null, clock = 0, side = false, phase = 'menu', got = null, since = 0, late = 0, moved = false
  const paid = () => wallet().plays > 0
  function show() {
    const w = wallet(), live = phase === 'play' && crane.phase !== 'rest', now = live ? crane.phase : ''
    ui.medals(w.medals)
    $('[data-stake] b').textContent = craneFee + '枚'
    $('[data-win] b').textContent = now === 'move' ? Math.ceil(crane.left) + '秒' : '―'
    $('[data-win]').classList.toggle('lit', now === 'move' && crane.left < 6)
    go.textContent = now === 'move' ? 'つかむ' : now === 'down' ? 'ここで止める' : live ? '……' : phase === 'show' ? 'やった！' : paid() ? 'つづきから' : 'はじめる'
    if (!live && phase === 'menu' && !paid()) go.append(Object.assign(document.createElement('small'), { textContent: 'メダル' + craneFee + '枚' }))
    go.disabled = live && now !== 'move' && now !== 'down'
    pad.classList.toggle('sleep', now !== 'move')
    view.textContent = side ? '正面から見る' : '横から見る'
    help.textContent = now === 'move' ? moved ? 'ねらいの真上で「つかむ」' : 'ボタンや矢印キーで、アームを動かす' : now === 'down' ? 'もう一度押すと、その高さでつかむ' : live ? 'そーっと、そーっと……' : phase === 'show' ? 'ロッカーにかざりました' : '集めた景品　' + kinds(w.prizes) + ' / ' + prizes.length + '種類'
  }
  function turn() {
    side = !side
    unit.aside?.(side)
    show()
  }
  function start() {
    const w = wallet()
    if (!paid()) {
      if (w.medals < craneFee) return w.poi ? change() : toast('メダルが足りません。1回' + craneFee + '枚です')
      if (!w.coin()) return
    }
    crane.fill(w.prizes)
    if (!crane.start()) return
    phase = 'play'
    moved = false
    late = 0
    unit.aim(true)
    ui.quiet()
    ui.sound?.begin()
    show()
  }
  function press() {
    if (phase === 'show') return finish()
    if (phase === 'menu') return start()
    if (crane.press()) show()
  }
  const events = {
    down: () => ui.sound?.down(), close: () => { ui.sound?.shut(); unit.aim(false) }, slip: () => ui.sound?.slip(), drop: () => ui.sound?.shut(),
    won: () => ui.sound?.soft(), jolt: () => crane.held && ui.sound?.soft(),
    end() {
      const won = crane.won.slice(0, atOnce), w = wallet(), r = w.caught(won)
      keep()
      phase = 'menu'
      if (won.length && r) {
        const fresh = r.fresh.length, best = r.fresh.map(by).sort((a, b) => b.rare - a.rare)[0] ?? won.map(by).sort((a, b) => b.rare - a.rare)[0]
        got = best.id
        phase = 'show'
        since = clock
        ui.banner(won.length > 1 ? '2つ いっぺんに！' : best.name + ' をゲット！', won.length > 1 ? won.map(id => by(id).name).join('・') : fresh ? 'はじめての景品です' : 'これで' + w.prizes[best.id] + 'こ目', 3.4, best.rare ? 'big' : '')
        ui.sound?.duck(true)
        ui.sound?.win(best.rare > 1 ? 4 : best.rare || won.length > 1 ? 3 : 2)
      } else if (won.length) toast('いま、おさいふにつながっていないので、景品を受け取れませんでした')
      else {
        ui.banner(crane.caught ? 'おしい！' : 'つかめなかった', crane.misses > 2 ? 'アームの力が少し強くなりました' : '', 1.7, 'low')
        ui.sound?.miss()
      }
    },
  }
  function keep() { wallet().keep('crane', crane.saved) }
  function finish() {
    phase = 'menu'
    got = null
    unit.show(null)
    unit.flap.rotation.x = 0
    ui.quiet()
    ui.sound?.duck(false)
    show()
  }
  const codes = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' }
  const keyUp = e => held.delete(e.code), lost = () => { held.clear(); for (const b of pad.children) b.classList.remove('on') }
  // Up is always away from the eye, also when looking in from the side.
  function steer() {
    let x = 0, z = 0
    for (const [a, b] of held.values()) { x += a; z += b }
    if (x || z) moved = true
    if (side) [x, z] = [z, -x]
    crane.steer(x, z)
  }
  let mode = ''
  function frame(time, dt) {
    clock = time
    if (!unit) return
    const { claw } = crane, before = { x: claw.x, y: claw.y, z: claw.z }
    if (phase === 'play' && crane.phase === 'move') steer()
    crane.frame(dt)
    const speed = dt ? Math.hypot(claw.x - before.x, claw.y - before.y, claw.z - before.z) / dt : 0
    ui.sound?.run(phase === 'play' ? speed / .32 : 0)
    // The claw hangs behind a little when it moves.
    const k = 1 - Math.exp(-dt * 5)
    unit.lean.x += (claw.vx * .42 - unit.lean.x) * k
    unit.lean.z += (claw.vz * .42 - unit.lean.z) * k
    unit.draw()
    unit.light(time, phase === 'show' ? 1 : 0)
    unit.stick.rotation.set((crane.phase === 'move' ? crane.want.z : 0) * .30, 0, (crane.phase === 'move' ? crane.want.x : 0) * -.30)
    unit.button.position.y = .008 - (['settle', 'down'].includes(crane.phase) ? .006 : 0)
    if (phase === 'show') {
      unit.show(got, (clock - since) / 1.6)
      if (clock - since > 5) finish()
    }
    const left = Math.ceil(crane.left)
    if (crane.phase === 'move' && left < 6 && left !== late) { late = left; ui.sound?.hurry() }
    const now = phase + crane.phase + left + moved
    if (now !== mode) { mode = now; show() }
    const tall = tallScreen()
    if (phase === 'show') ui.frame(time, dt, { x: 0, y: tall ? 1.20 : 1.17, z: .5, w: tall ? .95 : 1.2, d: 0, h: .95, rise: .06, air: 1, pace: 3 })
    else ui.frame(time, dt, { x: 0, y: tall ? 1.27 : 1.29, z: .02, w: side ? .98 : 1.10, d: .1, h: tall ? 1.02 : .98, rise: side ? .24 : .34, air: 1, yaw: side ? beside : 0, pace: 5 })
  }
  function rules() {
    panel('まるぬいキャッチ', `<p>メダル${craneFee}枚で1回。${seconds}秒のあいだ、アームを動かせます。<b>赤い輪</b>が、アームの真下です。ぬいぐるみの<b>まん中の真上</b>で「つかむ」を押すと、しっかりつかめます。</p>
      <p>アームが下りているあいだにもう一度押すと、その高さで止まってつかみます。山の上のほうをねらうときに使えます。「横から見る」で、奥行きを確かめられます。</p>
      <p>左手前のあなに落とすと、景品がもらえます。取れない回がつづくと、アームの力が少しずつ強くなります。</p>
      <p><small>キーボードは、矢印キーかWASDで動かし、スペースキーでつかみます。Vキーで横から見ます。取った景品は、となりの「自分の景品ロッカー」にならびます。ポイやメダルには替えられません。</small></p>`)
  }
  return {
    camera: ui.camera, frame, click() {},
    refresh: () => ui.medals(wallet().medals),
    open(machine) {
      unit = machine.unit
      unit.busy = true
      unit.load()
      crane = unit.crane
      crane.on = name => events[name]?.()
      side = false
      phase = 'menu'
      mode = ''
      crane.claw.y = top
      ui.open(unit.group, wallet().medals)
      addEventListener('keyup', keyUp)
      addEventListener('blur', lost)
      show()
    },
    close() {
      removeEventListener('keyup', keyUp)
      removeEventListener('blur', lost)
      lost()
      // The claw was already on its way: what it brings is still handed over. Before that the
      // game stays paid and waits for the next time.
      if (phase === 'play') {
        if (crane.phase === 'move') Object.assign(crane, { phase: 'rest' })
        for (let i = 0; i < 6000 && crane.phase !== 'rest'; i++) crane.tick()
      }
      keep()
      unit.show(null)
      unit.flap.rotation.x = 0
      unit.stick.rotation.set(0, 0, 0)
      unit.aim(false)
      crane.on = () => {}
      unit.aside?.(false)
      unit.busy = false
      unit.draw()
      phase = 'menu'
      ui.close()
      unit = null
    },
    key(e) {
      if (e.code === 'Escape') return leave()
      if (codes[e.code]) { e.preventDefault(); const [x, z] = ways[codes[e.code]]; held.set(e.code, [x, z]) }
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); if (!go.disabled) press() }
      if (e.code === 'KeyV' && !e.repeat) turn()
    },
    look: () => ({ phase, side, claw: { ...crane.claw }, now: crane.phase, left: crane.left, balls: crane.balls.map(b => ({ id: b.id, x: b.x, y: b.y, z: b.z })), misses: crane.misses, caught: crane.caught, won: [...crane.won], got }),
    set(v) { if (v.luck != null) crane.random = () => v.luck; if (v.balls) crane.balls = v.balls.map(b => crane.ball(...b)) },
  }
}
export { Crane }
