// Playing darts: hold on the board to aim, let go when the circle is small. Alone for the most
// points in eight rounds, or from 301 down to nothing against the barman.
import { dress } from './money.js'
import { T } from './art.js'
import { award, bedAt, circle, finishes, goal, land, levels, match, perRound, rings, rival, rounds, sum, sway } from './darts.js'
import { centre, face, release, scale } from './darts-corner.js'
import { SlotSound } from './slot-sound.js'
import { number, tableFrame, tallScreen } from './table-frame.js'

const half = Math.PI / 2
// Only the sounds of the board: the music of a room belongs to everybody in it.
class DartSound extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off' }
  air() { this.hiss(this.c.currentTime, .20, .10, 'bandpass', 1500, .6) }
  stick(bed) {
    const t = this.c.currentTime
    if (!bed.points) {
      this.tone(170, t, .10, .30, { type: 'triangle', slide: 90 })
      return this.hiss(t, .05, .20, 'bandpass', 700)
    }
    this.tone(120, t, .11, .42, { type: 'triangle', slide: 62 })
    this.hiss(t, .045, .30, 'bandpass', 1750, .9)
    this.tone(2350, t, .05, .035)
    if (bed.n === 25) [79, 83, 88].forEach((n, i) => this.vibes(n, t + .05 + i * .07, .15, .8))
    else if (bed.times > 1) [76, bed.times === 3 ? 83 : 81].forEach((n, i) => this.vibes(n, t + .05 + i * .07, .11, .5))
  }
  chalk() { for (let i = 0; i < 3; i++) this.hiss(this.c.currentTime + i * .09, .06, .045, 'highpass', 4300) }
}

export function dartsGame({ panel, toast, wallet, sound: audio, volume, leave, keeper, paid }) {
  const ui = tableFrame({ id: 'darts', stake: 'ラウンド', unit: 'スコア', Sound: DartSound, leave, audio, volume })
  const $ = q => ui.root.querySelector(q), camera = ui.camera
  $('[data-exit]').textContent = 'おわる'
  $('[data-win]').firstChild.textContent = 'この回'
  const strip = ui.side
  strip.classList.add('daMarks')
  const help = Object.assign(document.createElement('p'), { className: 'daHelp glass' }), keys = ui.row('daKeys')
  ui.bar.prepend(help)
  const menu = document.createElement('div')
  menu.className = 'gtPick daMenu'
  ui.root.insertBefore(menu, ui.bar)
  ui.button('遊び方', rules, '', keys)
  const other = ui.button('ほかの遊びにする', () => { if (phase !== 'menu') choose() }, '', keys)

  let unit, game, phase = 'menu', level = 1, clock = 0, since = 0, thrown = 0, held = -1, aim = { x: 0, y: 0 }, finger = null, hover = null, pressed = new Set(), turned = 0, pending = null, barman = null, home = null, view = 'room', plan = [], hurry = false
  const record = () => wallet().darts?.best ?? 0

  /* ------- choosing a game */
  function option(text, note, click) {
    const b = document.createElement('button')
    b.append(text, Object.assign(document.createElement('small'), { textContent: note }))
    b.onclick = click
    return b
  }
  function ask(title, options, ...notes) {
    const p = Object.assign(document.createElement('p'), { textContent: title }), row = document.createElement('div')
    row.append(...options)
    menu.replaceChildren(p, ...notes.filter(Boolean).map(text => dress(Object.assign(document.createElement('p'), { className: 'daNote', textContent: text }))), row)
    menu.hidden = false
  }
  function choose() {
    phase = 'menu'
    view = 'room'
    game = null
    unit.clear()
    unit.idle(record())
    stepBack()
    ui.quiet()
    ask('どちらで遊びますか？', [option('カウントアップ', 'ひとりで' + rounds.countup + '回　点を集める', () => start('countup')), option(goal + '　ジンと対戦', '先に0点ちょうどで勝ち', askLevel)])
    show()
  }
  function askLevel() {
    ask('ジンの腕前は？', levels.map((l, i) => option(l.name, ['のんびり投げる', 'なかなかの腕', '本気のジン'][i], () => { level = i; start('zero') })))
  }
  function start(mode) {
    ui.sound?.chalk()
    menu.hidden = true
    game = match(mode)
    aim = { x: 0, y: 0 }
    if (mode === 'zero') stepIn()
    turn()
  }
  // The barman comes out from behind his counter, and goes back after the game.
  function stepIn() {
    barman = keeper?.() ?? null
    if (!barman || home) return
    home = { x: barman.x, z: barman.z, dir: barman.dir, stand: barman.stand }
    const at = unit.group.localToWorld(new T.Vector3(.12, 0, 2.70))
    Object.assign(barman, { x: at.x, z: at.z, dir: unit.group.rotation.y + Math.PI, stand: 0, gesture: null })
  }
  function stepBack() {
    if (home && barman) Object.assign(barman, home, { gesture: null })
    home = null
  }

  /* ------- one turn after the other */
  function turn() {
    const s = game.state
    unit.pull()
    held = -1
    finger = null
    chalk()
    if (s.turn) {
      phase = 'host'
      view = 'host'
      since = clock
      thrown = 0
      hurry = false
      ui.banner('ジンの番', 'のこり ' + s.score[1], 1.1, 'low')
    } else {
      phase = 'aim'
      view = 'board'
      if (s.round === 1) ui.banner(s.mode === 'zero' ? goal + '　はじめ！' : 'カウントアップ　はじめ！', s.mode === 'zero' ? '0点ちょうどにすると勝ち' : rounds.countup + '回×3本の合計点', 1.5)
      else if (s.round === rounds[s.mode]) ui.banner('最後の回', '', 1.1, 'low')
    }
    show()
  }
  function chalk() {
    const s = game.state, zero = s.mode === 'zero', c = '#f3efe2'
    unit.write(0, [['あなた', 46, '#ffb27a', .11], [zero ? 'のこり' : '合計', 32, '#d9e6dc', .23], [String(s.score[0]), 116, '#ffe08a', .40], ['ラウンド', 32, '#d9e6dc', .68], [s.round + ' / ' + rounds[s.mode], 60, c, .80]])
    unit.write(1, zero ? [['ジン', 52, '#9fd8ff', .11], ['のこり', 32, '#d9e6dc', .23], [String(s.score[1]), 116, '#ffe08a', .40], ['腕前', 32, '#d9e6dc', .68], [levels[level].name, 50, c, .80]]
      : [['最高記録', 42, '#9fd8ff', .11], [String(record() || '―'), 96, '#ffe08a', .38], ['ブルは', 32, '#d9e6dc', .68], ['50点', 60, c, .80]])
  }
  function show() {
    const s = game?.state
    ui.bar.classList.toggle('daPlaying', phase !== 'menu')
    other.hidden = phase === 'menu'
    $('.gtTop span').firstChild.textContent = s?.mode === 'zero' ? 'のこり' : 'スコア'
    $('[data-medals]').textContent = s ? number(s.score[0]) : '―'
    $('[data-stake] b').textContent = s ? s.round + ' / ' + rounds[s.mode] : '―'
    $('[data-win] b').textContent = s ? sum(s.throws) : '―'
    help.hidden = phase === 'menu'
    const ends = s?.mode === 'zero' && phase === 'aim' ? finishes(s.score[0]) : []
    help.style.visibility = phase === 'show' ? 'hidden' : ''
    help.textContent = ends.length ? 'あと1本で上がれます　' + ends.map(b => b.n === 25 ? 'ブル' : b.n + ['', '', 'のダブル', 'のトリプル'][b.times]).join('・') : phase === 'host' ? 'ジンが投げています（タップで早送り）' : turned > 5 ? 'のこり ' + (game?.left ?? 3) + '本' : '的の上で押したまま狙って、輪が小さくなったら離す'
    const slots = s ? Array.from({ length: perRound }, (_, i) => {
      const bed = s.throws[i], e = document.createElement('i')
      e.textContent = bed ? bed.name === 'はずれ' ? '0' : bed.n === 25 ? 'ブル' : (['', '', 'D', 'T'][bed.times] + bed.n) : '・'
      if (bed?.times > 1) e.className = 'fine'
      return e
    }) : []
    if (s?.mode === 'zero') slots.push(Object.assign(document.createElement('b'), { className: s.turn ? 'on' : '', textContent: 'ジン ' + s.score[1] }))
    strip.replaceChildren(...slots)
    unit.hint(ends)
  }
  function send(x, y) {
    const s = game.state
    pending = { x, y, at: clock }
    // From the hand beside the eye, or from where the barman stands.
    const hand = s.turn ? { x: .30, y: 1.36, z: 2.35 } : { x: .16, y: centre - .20, z: 1.15 }
    unit.toss(s.turn, s.throws.length, x, y, clock, hand)
    ui.sound?.air()
    unit.aim(null)
    unit.hint([])
  }
  function arrive() {
    const { x, y } = pending, s = game.state, bed = bedAt(x, y)
    pending = null
    const r = game.hit(bed)
    ui.sound?.stick(bed)
    unit.flash(bed, clock)
    if (!s.turn) turned++
    if (!r.done) {
      ui.banner(bed.name, bed.points && bed.times > 1 ? bed.points + '点' : '', .95, 'low')
      if (!s.turn) phase = 'aim'
      return show()
    }
    phase = 'show'
    since = clock
    view = 'board'
    const total = sum(s.throws), title = award(s.throws)
    if (r.won) {
      ui.banner(s.turn ? 'ジンの勝ち' : 'あがり！', s.turn ? '' : bed.name + 'でちょうど0', 2.2, s.turn ? '' : 'big')
      if (s.turn) ui.sound?.miss()
      else ui.sound?.win(3)
    } else if (r.bust) {
      ui.banner('バースト', 'こえたので、' + s.score[s.turn] + 'にもどる', 1.9)
      ui.sound?.miss()
    } else if (title) {
      ui.banner(title, total + '点', 2.3, 'big')
      ui.sound?.win(total >= 151 || title.startsWith('ハット') || title.startsWith('スリー') ? 3 : 2)
    } else {
      ui.banner(total + '点', s.mode === 'zero' ? 'のこり ' + s.score[s.turn] : '', 1.5)
      ui.sound?.chalk()
    }
    chalk()
    show()
  }
  function finish() {
    const s = game.state, zero = s.mode === 'zero', won = s.winner === 0, points = s.score[0]
    phase = 'menu'
    view = 'room'
    unit.pull()
    unit.hint([])
    const thanks = paid?.(zero ? { won, level } : { points }) || ''
    let title, text
    if (zero) {
      title = won ? 'あなたの勝ち！' : 'ジンの勝ち'
      text = won ? ['ジン「やるねえ。次は負けないよ」', 'ジン「まいった。いい腕だ」', 'ジン「本気で投げたんだけどな……。おみごと」'][level] : 'ジン「いい勝負だった。もう一回どう？」'
      if (points && s.score[1]) text = 'のこりは あなた ' + points + '、ジン ' + s.score[1] + '。少ないほうの勝ちです'
    } else {
      const best = record(), fresh = points > best
      if (fresh) wallet().keep('darts', { best: points })
      title = number(points) + '点' + (fresh ? '　新記録！' : '')
      text = fresh && best ? 'これまでの最高は ' + number(best) + '点でした' : fresh ? '黒板に書いておきますね' : '最高記録は ' + number(best) + '点'
      if (fresh) ui.sound?.win(2)
      chalk()
    }
    if (won && barman) barman.gesture = { id: 'clap', start: clock }
    ask(title, [option('もう一度', zero ? 'ジン（' + levels[level].name + '）と' : 'カウントアップ', () => start(s.mode)), option('ほかの遊び', '遊び方をえらぶ', choose)], text, thanks)
    show()
  }

  /* ------- the eye */
  function look(dt) {
    const tall = tallScreen(), yaw = unit.group.rotation.y
    if (view === 'board') ui.frame(clock, dt, { x: 0, y: centre, z: face, w: tall ? .575 : .62, d: 0, h: .585, rise: .001, air: 1, over: 34, yaw, pace: 5 })
    // From behind him, never so near that he would fade.
    else if (view === 'host') ui.frame(clock, dt, { x: tall ? .32 : .30, y: tall ? 1.16 : 1.12, z: 1.35, w: tall ? 1.95 : 2.9, d: 0, h: innerHeight > 500 ? 2.2 : 2.75, rise: .10, air: 1, over: 34, yaw: yaw + (tall ? -.27 : -.42), clear: 2.15, pace: 30 })
    else ui.frame(clock, dt, { x: 0, y: 1.52, z: face, w: tall ? 1.42 : 2.1, d: 0, h: 1.35, rise: .03, air: 1, yaw, clear: 2.3, pace: 4 })
  }
  const ray = new T.Raycaster(), spot = new T.Vector2(), start0 = new T.Vector3(), way = new T.Vector3()
  // Where a point of the screen lies on the board, in millimetres.
  function onBoard(x, y) {
    spot.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)
    camera.updateMatrixWorld()
    ray.setFromCamera(spot, camera)
    start0.copy(ray.ray.origin)
    way.copy(ray.ray.origin).add(ray.ray.direction)
    unit.group.worldToLocal(start0)
    unit.group.worldToLocal(way).sub(start0)
    const t = (face - start0.z) / way.z
    return { x: (start0.x + way.x * t) / scale, y: (start0.y + way.y * t - centre) / scale }
  }
  const near = p => Math.hypot(p.x, p.y) < rings.rim + 45

  /* ------- the hand */
  function down(e) {
    if (e.target.tagName !== 'CANVAS' || !e.isPrimary) return
    if (phase === 'host') return void (hurry = true)
    if (phase === 'show') return void (since -= 1)
    if (phase !== 'aim' || pending || e.button) return
    // A finger hides what is under it: the aim stands above.
    const touch = e.pointerType !== 'mouse'
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY, up: touch ? 74 : 0, rate: touch ? .8 : 1, at: { x: e.clientX, y: e.clientY } }
    held = clock
  }
  function move(e) {
    if (finger?.id === e.pointerId) finger.at = { x: e.clientX, y: e.clientY }
    else if (e.pointerType === 'mouse') hover = e.target.tagName === 'CANVAS' ? { x: e.clientX, y: e.clientY } : null
  }
  function up(e) {
    if (finger?.id !== e.pointerId) return
    move(e)
    follow()
    finger = null
    if (e.pointerType !== 'mouse') hover = null
    letGo(e.type === 'pointercancel')
  }
  function follow() {
    if (finger) aim = onBoard(finger.x + (finger.at.x - finger.x) * finger.rate, finger.y - finger.up + (finger.at.y - finger.y) * finger.rate)
    else if (hover && held < 0) aim = onBoard(hover.x, hover.y)
  }
  function letGo(cancel) {
    if (held < 0) return
    const time = clock - held
    held = -1
    if (cancel || phase !== 'aim' || pending) return
    if (time < .2) return toast('押したまま狙って、輪が小さくなったら離してください')
    if (!near(aim)) return toast('的の上で離すと投げます')
    const s = sway(clock, time), at = land({ x: aim.x + s.x, y: aim.y + s.y }, circle(time))
    phase = 'fly'
    send(at.x, at.y)
  }
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }
  function keyUp(e) {
    pressed.delete(e.code)
    if (e.code === 'Space' && !finger) letGo()
  }
  const lost = () => { pressed.clear(); finger = null; held = -1 }

  function frame(time, dt) {
    clock = time
    if (!unit) return
    // He would turn to the visitor beside him.
    if (home && phase !== 'menu') barman.dir = unit.group.rotation.y + Math.PI
    if (phase === 'aim' && !pending) {
      follow()
      for (const code of pressed) { const [x, y] = arrows[code]; aim.x += x * dt * 95; aim.y += y * dt * 95; hover = null }
      const time2 = held < 0 ? 0 : clock - held, s = held < 0 ? { x: 0, y: 0 } : sway(clock, time2)
      const pixel = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(unit.group.localToWorld(way.set(0, centre, face))) / innerHeight
      unit.aim(near(aim) && (held >= 0 || hover || !finger && turned === 0 || pressed.size || keyed) ? { x: aim.x + s.x, y: aim.y + s.y } : null, circle(time2), pixel, held >= 0)
    }
    if (pending && clock - pending.at >= release) arrive()
    if (phase === 'host' && !pending) {
      const wait = hurry ? .25 : thrown ? .85 : 1.15
      if (clock - since > wait) {
        if (thrown) view = 'board'
        const at = rival(game.state.score[1], level)
        thrown++
        since = clock + release
        if (barman && view === 'host') barman.gesture = { id: 'wave', start: clock - .1 }
        send(at.x, at.y)
      } else if (thrown && clock - since > .30) view = 'board'
    }
    if (phase === 'show' && clock - since > (game.state.over ? 2.3 : 1.75)) {
      if (game.state.over) finish()
      else { game.next(); if (game.state.over) finish(); else turn() }
    }
    look(dt)
  }
  let keyed = false
  function rules() {
    panel('ダーツ', `<p>的の上で<b>押したまま</b>狙います。輪が大きくなったり小さくなったりするので、<b>小さくなったときに離す</b>と、輪の中のどこかに刺さります。長く持っていると、手が疲れて輪が小さくなりにくくなります。</p>
      <p><small>指で遊ぶときは、指の少し上に狙いが出ます。キーボードは、矢印キーで狙い、スペースキーを押したままにして離します。</small></p>
      <table class="gtTable"><tr><th>刺さった所</th><th>点</th></tr>
      <tr><td>まん中の丸（ブル）</td><td>50点</td></tr><tr><td>外がわの細い輪（ダブル）</td><td>数字の2倍</td></tr><tr><td>中ほどの細い輪（トリプル）</td><td>数字の3倍</td></tr><tr><td>ほかの所</td><td>数字の点</td></tr></table>
      <h3>カウントアップ</h3><p>3本ずつ${rounds.countup}回投げて、合計点をきそいます。まずは300点が目標です。</p>
      <h3>${goal}　ジンと対戦</h3><p>${goal}点から、取った点を引いていきます。先に<b>ちょうど0点</b>にした人の勝ち。引きすぎると「バースト」で、その回の前の点にもどります。あと1本で上がれるときは、ねらう場所が光ります。${rounds.zero}回で決まらなければ、残りの少ないほうの勝ちです。</p>
      <p><small>よい結果を出すと、1日3回まで、バーからポイのお礼があります。</small></p>`)
  }
  return {
    camera, frame, click() {},
    open(machine) {
      unit = machine.unit
      ui.open(unit.group, 0)
      turned = 0
      hover = null
      keyed = false
      addEventListener('pointerdown', down)
      addEventListener('pointermove', move)
      addEventListener('pointerup', up)
      addEventListener('pointercancel', up)
      addEventListener('keyup', keyUp)
      addEventListener('blur', lost)
      choose()
    },
    close() {
      for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keyup', keyUp], ['blur', lost]]) removeEventListener(n, f)
      lost()
      stepBack()
      pending = null
      phase = 'menu'
      unit.clear()
      unit.idle(record())
      ui.close()
      unit = null
    },
    key(e) {
      if (e.code === 'Escape') return leave()
      if (arrows[e.code]) { e.preventDefault(); keyed = true; pressed.add(e.code) }
      if (e.code === 'Space' && phase !== 'menu') {
        e.preventDefault()
        if (e.repeat) return
        if (phase === 'host') hurry = true
        else if (phase === 'aim' && !pending && held < 0) { keyed = true; held = clock }
      }
    },
    look: () => ({ phase, view, game: game?.state, held, aim, level, pending, turned, barman, screen: at => { const v = unit.group.localToWorld(new T.Vector3(at.x * scale, centre + at.y * scale, face)).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] } }),
    set(v) { if (v.mode) { level = v.level ?? level; start(v.mode) } if (v.score) { game.state.score = [...v.score]; game.state.start = v.score[game.state.turn]; show(); chalk() } if (v.send) { phase = 'fly'; send(v.send.x, v.send.y) } },
  }
}
