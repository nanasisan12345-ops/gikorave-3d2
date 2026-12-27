// Playing on a lane of しおさいボウル: where to stand, which arrow to aim at, how hard, how much the ball turns.
import { T } from './art.js'
import { dress } from './money.js'
import { sitDown, stepSeat } from './seating.js'
import { tableFrame, tallScreen } from './table-frame.js'
import { balls, lane, release, rollOn, speeds } from './bowling-physics.js'
import { current, marks, totals } from './bowling-score.js'
import { most, redZone } from './bowling-table.js'
import { ballColor, nameOf } from './bowling-lanes.js'
import { letGoAt } from './bowling-swing.js'
import * as plan from './bowling-plan.js'

const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text })
const mid = -90, reach = -lane.arrows, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const feels = ['とても軽い', '軽い', 'ふつう', '重い', 'とても重い']
// Held down, the strength rises, waits a moment at the top and comes back.
export const strength = t => { const k = t % 3.1; return Math.round(1000 * (k < 1.5 ? (k / 1.5) ** .9 : k < 1.6 ? 1 : ((3.1 - k) / 1.5) ** .9)) }
export const foulAt = 985

export function bowlingGame({ wallet, panel, toast, sound: audio, volume, leave, link, player }) {
  const ui = tableFrame({ id: 'bowl', stake: 'フレーム', unit: 'スコア', leave: exit, audio, volume }), camera = ui.camera, $ = q => ui.root.querySelector(q)
  const help = el('button', '', '遊び方')
  $('.gtTop').insertBefore(help, $('[data-exit]'))
  help.onclick = rules
  const sheet = ui.side
  sheet.classList.add('bwSheet')
  const box = el('section', 'cdPanel bwPanel')
  ui.root.insertBefore(box, ui.bar)
  const say = ui.row('cdSay bwSay'), text = el('b'), clockBar = el('i')
  say.append(text, clockBar)
  const ballRow = ui.row('bwBalls'), controls = ui.row('bwGo')
  const chips = balls.map((b, i) => { const c = el('button'); c.innerHTML = `<i style="--ball:${ballColor(i)}"></i><b>${b.pounds}</b>`; c.setAttribute('aria-label', b.pounds + 'ポンド（' + feels[i] + '）'); c.onclick = () => { ball = i; keepBall(); ui.sound?.click(); draw() }; ballRow.append(c); return c })
  const spinBar = el('div', 'bwSpin'), dot = el('i'), go = el('button', 'bwThrow'), gauge = el('div', 'bwPower'), level = el('i')
  spinBar.append(el('small', '', '左に曲がる'), dot, el('small', '', '右に曲がる'))
  gauge.append(level)
  go.append(gauge, el('b', '', '押して振りかぶる'))
  controls.append(go, spinBar)
  let t = 0, open = false, m = null, time = 0, home = null, prize = null, ball = 2, x = 0, aim = 0, spin = 0, held = -1, grip = null, drag = null, sent = -1, slot = null, sure = 0, shown = '', shownAt = 0, seenN = null, boxKey = '', sheetKey = '', last = '', pose = '', looked = null, hinted = 0, aimed = false
  try { ball = clamp(Number(localStorage.getItem('gikorave-bowl-ball') ?? 2) || 0, 0, 4) } catch {}
  const keepBall = () => { try { localStorage.setItem('gikorave-bowl-ball', String(ball)) } catch {} }
  const seat = () => m?.seats?.findIndex(p => p?.id === link.me()) ?? -1
  const view = () => link.alley?.lanes[t]
  const send = (act, more) => { if (!link.send(t, act, more)) { toast('街につながっていないため、送れませんでした'); return false } return true }
  const mine = () => m?.phase === 'play' && m.game.turn === seat() && seat() >= 0
  // One's own turn begins when the machine has set the pins.
  const ready = () => mine() && sent !== m.game.n && !view()?.busy

  /* ------- the line of the throw */
  const line = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#7ff3ff', transparent: true, opacity: .8, depthWrite: false, fog: false, side: T.DoubleSide, vertexColors: true })), mark = new T.Mesh(new T.RingGeometry(.055, .08, 24), new T.MeshBasicMaterial({ color: '#ffe06a', transparent: true, opacity: .95, depthTest: false, fog: false }))
  mark.rotation.x = -Math.PI / 2
  line.renderOrder = 2; mark.renderOrder = 3; line.frustumCulled = false
  const slopeOf = () => clamp(Math.round((aim - x) / reach * 10000), -700, 700)
  let drawn = ''
  function guide(show) {
    line.visible = mark.visible = show
    if (!show) return
    const p = held < 0 ? 560 : Math.max(180, strength(time - held)), bump = !!m.seats[seat()]?.bumpers, key = [x, aim, spin, Math.round(p / 20), bump].join()
    mark.position.set(plan.laneX(t) + x + slopeOf() / 10000 * reach, .012, plan.foul - reach)
    if (key === drawn) return
    drawn = key
    const b = release({ x, slope: slopeOf() / 10000, speed: speeds.least + (speeds.most - speeds.least) * p / 1000, spin: spin / 1000 }), far = bump ? -17.6 : -10.5, at = [], color = []
    let left = []
    for (let i = 0; i < 1200 && b.z > far && !b.gutter; i++) {
      if (i % 9 === 0) left.push([b.x, b.z])
      rollOn(b, 1 / 120, bump)
    }
    for (let i = 0; i + 1 < left.length; i++) {
      const [ax, az] = left[i], [bx, bz] = left[i + 1], w = .026 + .012 * -az / 10, k = Math.max(.05, 1 - (az / far) ** 2)
      for (const [px, pz] of [[ax - w, az], [ax + w, az], [bx + w, bz], [ax - w, az], [bx + w, bz], [bx - w, bz]]) { at.push(plan.laneX(t) + px, .009, plan.foul + pz); color.push(1, 1, 1, k) }
    }
    line.geometry.dispose()
    line.geometry = new T.BufferGeometry()
    line.geometry.setAttribute('position', new T.Float32BufferAttribute(at, 3)); line.geometry.setAttribute('color', new T.Float32BufferAttribute(color, 4))
  }

  // The best full game with open gutters, on this device.
  let fresh = -1
  const record = () => wallet?.().bowl?.best ?? 0
  function write() {
    fresh = -1
    const s = seat()
    if (s < 0 || m.length !== 10 || m.seats[s]?.bumpers || !m.game) return
    const score = current(m.game.frames[s], 10), old = record()
    if (score > old) { fresh = old; wallet?.().keep('bowl', { best: score }) }
  }

  /* ------- what the town says */
  function hear(e) {
    if (!open) return
    if (e.off) { toast('街との接続が切れました'); return leave() }
    if (e.top || e.t !== t) return
    if (e.text) { toast(e.text); if (e.out) return leave() }
    if (e.prize) { prize = e.prize; boxKey = ''; draw() }
    if (e.phase) update(e)
  }
  link.listeners.add(hear)
  function update(next) {
    const was = m
    m = next
    if (m.last && m.last.n !== seenN && was) { seenN = m.last.n; last = ''; aimed = false }
    if (next.phase === 'over' && was?.phase === 'play') write()
    if (next.phase === 'over' && was?.phase !== 'over') { const l = view(); shownAt = time + (l?.act ? letGoAt + l.act.time - l.since + 2.4 : .5) }
    if (next.phase !== 'over') prize = null
    if (next.phase === 'play' && was?.phase !== 'play') { sent = -1; seenN = next.last?.n ?? null; ui.banner('スタート！', next.length + 'フレーム', 1.3) }
    draw()
  }
  // Sitting with the others, or standing with the ball.
  function stand() {
    const up = ready() || mine() && sent === m.game.n && player.bowl, l = view()
    if (up) {
      if (pose !== 'up') { pose = 'up'; player.seat = null; player.gesture = null; if (ui.sound) [76, 83].forEach((n, i) => ui.sound.vibes(n, ui.sound.c.currentTime + i * .09, .10, .6)) }
      if (player.bowl?.at == null) { player.bowl = { at: null, ball }; Object.assign(player, { x: plan.laneX(t) + x - .06, z: plan.stand + mid, dir: Math.PI, action: 'idle' }) }
      return
    }
    // The time was up and the ball went by itself: nothing is left in the hand.
    if (player.bowl?.at === null && l?.stage() === 'roll') player.bowl = null
    // After the throw one stays to see what falls.
    if (player.bowl || l?.act?.last.s === seat() && l.after < 1.1) return
    if (pose === 'sit') return
    pose = 'sit'
    slot = link.slotOf(t, Math.max(0, seat()), link.neighbours())
    Object.assign(player, { x: slot.x, z: slot.z, dir: slot.dir, seat: null })
    sitDown(player, slot)
    stepSeat(player, 1)
  }
  function walk() {
    const b = player.bowl
    if (b?.at == null) return
    const k = Math.min(1, (time - b.at) / (letGoAt - .06)), e = k * (.55 + .45 * k)
    Object.assign(player, { action: k < 1 ? 'walk' : 'idle', x: plan.laneX(t) + b.x - .06 - .14 * Math.min(1, k * 3), z: plan.stand + mid + (plan.foul + (b.foul ? -.12 : .22) - plan.stand) * e, dir: Math.PI })
    const step = Math.floor(k * 4)
    if (step !== b.step && k < 1) { b.step = step; link.sound?.step(.9) }
  }

  /* ------- throwing */
  function hold() {
    if (!ready() || held >= 0) return
    held = time
    ui.sound?.click()
  }
  function let_() {
    if (held < 0) return
    const power = strength(time - held), long = time - held
    held = -1
    grip = null
    if (!ready()) return draw()
    if (long < .16) { toast('押したままにすると力がたまります。離すと投げます'); return draw() }
    const foul = power >= foulAt, hand = { n: m.game.n, x: Math.round(x * 1000), slope: slopeOf(), power, spin: Math.round(spin), ball, foul }
    if (!send('throw', hand)) return
    sent = hand.n
    sentAt = time
    player.bowl = { at: time, ball, x, foul }
    draw()
  }
  let sentAt = 0

  /* ------- the hand */
  const ray = new T.Raycaster(), at = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3()
  function onFloor(px, py) {
    at.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2)
    camera.updateMatrixWorld()
    ray.setFromCamera(at, camera)
    if (!ray.ray.intersectPlane(plane, hit)) return null
    return { x: hit.x - plan.laneX(t), z: hit.z - mid - plan.foul }
  }
  function down(e) {
    if (!open || !e.isPrimary || e.button) return
    if (go.contains(e.target)) { e.preventDefault(); grip = { id: e.pointerId, x: e.clientX, spin }; return hold() }
    if (spinBar.contains(e.target) && ready()) { drag = { id: e.pointerId, what: 'spin' }; return move(e) }
    if (e.target.tagName !== 'CANVAS' || !ready()) return
    const p = onFloor(e.clientX, e.clientY)
    // The ball in front is moved sideways; everything beyond the line is for aiming.
    drag = { id: e.pointerId, what: !p || p.z > -.6 ? 'stand' : 'aim', from: p?.x ?? 0, x }
    hinted++
    move(e)
  }
  function move(e) {
    if (grip?.id === e.pointerId) { spin = clamp(grip.spin + (e.clientX - grip.x) / Math.min(150, innerWidth * .32) * 1000, -1000, 1000); return spun() }
    if (drag?.id !== e.pointerId) return
    if (drag.what === 'spin') { const r = spinBar.getBoundingClientRect(); spin = clamp(((e.clientX - r.left) / r.width * 2 - 1) * 1150, -1000, 1000); if (Math.abs(spin) < 90) spin = 0; return spun() }
    const p = onFloor(e.clientX, e.clientY)
    if (drag.what === 'stand') { const w = innerWidth / innerHeight * Math.tan(camera.fov * Math.PI / 360) * 2 * 1.9; x = clamp(drag.x + (e.clientX - (drag.px ??= e.clientX)) / innerWidth * w, -.43, .43); aimed = true } else if (p) { const z = Math.min(-1.2, p.z); aim = clamp(x + (p.x - x) * reach / -z, -.5, .5); aimed = true }
    if (drag.what === 'aim') last = ''
    draw()
  }
  function up(e) {
    if (grip?.id === e.pointerId) { move(e); if (e.type === 'pointercancel') { held = -1; grip = null; return draw() } return let_() }
    if (drag?.id === e.pointerId) drag = null
  }
  const spun = () => { dot.style.left = 50 + spin / 20 + '%'; spinBar.classList.toggle('on', Math.abs(spin) > 60) }
  const pressed = new Set()
  function keyUp(e) { pressed.delete(e.code); if (e.code === 'Space' && !grip) let_() }
  const lost = () => { pressed.clear(); held = -1; grip = drag = null }

  /* ------- the page */
  const button = (label, act, cls = '', parent) => { const b = el('button', cls, label); b.onclick = act; parent.append(b); return b }
  function draw() {
    if (!open || !m) return
    const s = seat(), on = ready(), playing = m.phase === 'play', waiting = m.queue?.some(q => q.id === link.me())
    ui.root.classList.toggle('bwTurn', on)
    ballRow.hidden = controls.hidden = !on
    chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === ball)))
    go.classList.toggle('held', held >= 0)
    go.lastChild.textContent = held >= 0 ? '離すと投げる' : '押して振りかぶる'
    spun()
    let words = ''
    if (m.phase === 'idle') words = 'レーンを用意しています…'
    else if (on) words = held >= 0 ? '左右にずらすと曲がる・赤まで行くと力みすぎ' : aimed || hinted > 3 ? feels[ball] + 'ボール（' + balls[ball].pounds + 'ポンド）' : '床の矢印をねらって、下のボタンを長押し'
    else if (playing) { const v = view(), who = v ? v.bowler : m.game.turn, p = m.seats[who < 0 ? m.game.turn : who]; words = (s < 0 ? waiting ? '次のゲームから入ります。いまは' : '観戦中　' : '') + (p?.id === link.me() ? v?.stage() === 'clear' || v?.stage() === 'ready' ? 'ピンを並べています' : '' : p ? nameOf(p) + 'の番' : '') }
    if (text.textContent !== words) text.textContent = words
    say.hidden = !words
    say.classList.toggle('on', on)
    drawSheet()
    drawBox()
  }
  function drawSheet() {
    const g = m.game, v = view(), hiding = v?.act && v.after < .15 ? v.act.last : null, key = JSON.stringify([m.rev, v?.bowler, !!hiding, m.phase, box.hidden, innerWidth < 700])
    if (key === sheetKey) return
    sheetKey = key
    sheet.hidden = !g || m.phase === 'wait' || !box.hidden
    if (sheet.hidden) return
    const s = seat(), mark_ = v?.bowler ?? g.turn
    sheet.style.setProperty('--n', m.length)
    sheet.replaceChildren(...m.seats.map((p, i) => {
      if (!p) return ''
      const row = el('div', 'bwRow' + (i === mark_ ? ' on' : '') + (i === s ? ' self' : '')), cells = el('div', 'bwCells')
      const own = hiding?.s === i ? g.frames[i].map((f, k) => k === hiding.f ? f.slice(0, hiding.i) : f).filter((f, k) => k !== hiding.f || f.length) : g.frames[i], sums = totals(own, m.length)
      for (let f = 0; f < m.length; f++) {
        const c = el('span'), two = el('i')
        two.append(...(own[f] ? marks(own[f], g.notes[i][f], f === m.length - 1) : []).map(k => el('em', '', k)))
        c.append(two, el('b', '', sums[f] ?? ''))
        cells.append(c)
      }
      row.append(el('strong', '', nameOf(p)), cells, el('u', '', String(current(own, m.length))))
      return row
    }))
    const i = s >= 0 ? s : g.turn, own = hiding?.s === i ? null : g.frames[i]
    if (own) $('[data-medals]').textContent = String(current(own, m.length))
    $('[data-stake] b').textContent = Math.min(g.f + 1, m.length) + ' / ' + m.length
  }
  function drawBox() {
    const show = m.phase === 'wait' || m.phase === 'over' && time >= shownAt
    box.hidden = !show
    $('.gtTop').classList.toggle('quiet', show || m.phase === 'idle')
    if (!show) return
    const key = JSON.stringify([m.phase, m.seats, m.queue, m.length, m.host, m.again, prize])
    if (key === boxKey) return
    boxKey = key
    box.replaceChildren()
    const host = m.host === link.me(), s = seat()
    if (m.phase === 'wait') {
      box.append(el('h2', '', t + 1 + '番レーン'))
      const list = el('ul', 'cdSeats')
      m.seats.forEach(p => { const li = el('li', p ? '' : 'free'); if (p) { const img = el('img'); img.alt = ''; img.src = link.portrait(p); li.append(img, el('b', '', p.id === link.me() ? p.name + '（あなた）' : nameOf(p))) } else li.append(el('b', '', 'あいています')); list.append(li) })
      box.append(list)
      const size = el('div', 'cdSets')
      for (const [n, about] of [[3, '3回だけ'], [10, '正式な10回']]) { const b = button(about, () => send('setup', { length: n }), '', size); b.setAttribute('aria-pressed', String(m.length === n)); b.disabled = !host }
      box.append(size)
      const npc = el('div', 'cdSets')
      button('住人を呼ぶ', () => send('setup', { npc: 1 }), '', npc).disabled = !host || !m.seats.includes(null)
      button('住人をへらす', () => send('setup', { npc: -1 }), '', npc).disabled = !host || !m.seats.some(p => p?.npc !== undefined)
      box.append(npc)
      const bump = el('div', 'cdSets')
      if (s >= 0) button(m.seats[s].bumpers ? '✓ ガターよけを使う' : 'ガターよけを使わない', () => send('setup', { bumpers: !m.seats[s].bumpers }), '', bump).setAttribute('aria-pressed', String(!!m.seats[s].bumpers))
      box.append(bump)
      const row = el('div', 'gtActs')
      box.append(row)
      if (host) button('はじめる', () => send('start'), 'gtMain', row)
      else box.append(el('p', 'cdHint', (m.seats.find(p => p?.id === m.host)?.name ?? '最初に来た人') + 'が「はじめる」を押すと始まります'))
      if (record()) box.append(el('p', 'cdHint', 'あなたの自己最高（10回）　' + record() + '点'))
      if (!link.served) box.append(el('p', 'cdHint', 'いまは街につながっていないので、練習です。ポイはもらえません'))
      return
    }
    const place = m.order.indexOf(s), score = i => current(m.game.frames[i], m.length)
    box.append(el('h2', '', s < 0 ? 'ゲーム終了' : m.order.length > 1 ? place ? place + 1 + '位　' + score(s) + '点' : '1位！　' + score(s) + '点' : score(s) + '点'))
    const list = el('ol', 'cdOrder')
    m.order.forEach((i, k) => { const p = m.seats[i]; if (!p) return; const li = el('li', i === s ? 'self' : ''), img = el('img'); img.alt = ''; img.src = link.portrait(p); li.append(el('i', '', k + 1 + '位'), img, el('b', '', nameOf(p)), el('small', '', 'ストライク ' + m.game.frames[i].flat().filter((v, q, a) => v === 10).length), el('small', 'bwPoints', score(i) + '点')); list.append(li) })
    box.append(list)
    if (s >= 0) box.append(dress(el('p', 'cdPrize', prize?.poi ? '賞金　' + prize.poi + 'ポイ！（きょうはあと' + prize.left + '回）' : prize?.full ? 'きょうの賞金は、もう3回もらいました' : prize?.off ? '' : prize ? (m.length === 10 ? '60点' : '25点') + 'をこえると、賞金がもらえます' : '')))
    if (fresh >= 0) box.append(el('p', 'cdHint bwBest', '自己最高を更新！' + (fresh ? '　これまでは' + fresh + '点' : '')))
    else if (s >= 0 && m.length === 10 && record()) box.append(el('p', 'cdHint', '自己最高　' + record() + '点'))
    const row = el('div', 'gtActs')
    box.append(row)
    if (s >= 0) {
      const wait = m.again.includes(link.me())
      button(wait ? 'みんなの返事を待っています' : 'もう一度', () => send('again'), 'gtMain', row).disabled = wait
      if (host) button('回数を変える', () => send('setup'), '', row)
    }
  }
  function rules() {
    panel('ボウリング', `<p>1回に2球まで投げて、10本のピンを倒します。</p>
      <table class="gtTable"><tr><td>立つ位置</td><td>手前のボールを左右に動かす（キーは ← →）</td></tr><tr><td>ねらい</td><td>床の矢印のあたりを押す（キーは A と D）</td></tr><tr><td>強さ</td><td>下のボタンを押したままにして、離すと投げる（キーはスペース）</td></tr><tr><td>曲がり</td><td>押したまま左右にずらす（キーは Q と E）</td></tr></table>
      <p>レーンの手前は油ですべり、<b>奥で曲がります</b>。強く投げるほど曲がりは小さくなります。力が赤いところまで行くと、力みすぎて向きがぶれます。いっぱいまでためると線をふみこえて<b>ファウル</b>（0本）です。</p>
      <p>まん中より少し横、1番ピンととなりのピンの間をねらうと、ストライクになりやすいです。重いボールほどピンに負けません。</p>
      <h3>点の数え方</h3><table class="gtTable"><tr><td>X　ストライク</td><td>1球で全部。10点＋次の2球</td></tr><tr><td>/　スペア</td><td>2球で全部。10点＋次の1球</td></tr><tr><td>G</td><td>ガター（みぞに落ちた）</td></tr><tr><td>F</td><td>ファウル</td></tr></table>
      <h3>賞金</h3><p>10回のゲームは60点から3〜15ポイ、3回のゲームは25点から2〜5ポイ。1日3回までもらえます。ガターよけを使うと3ポイまでです。</p>
      <p>毎時30分から6分間は、照明を落とした「ムーンライトタイム」です。</p>`)
  }
  function exit() {
    if (seat() >= 0 && m.phase === 'play' && !(sure > time)) { sure = time + 4; return toast('ゲームのとちゅうです。もう一度押すと、レーンをはなれます') }
    leave()
  }

  /* ------- the eye */
  const eye = new T.Vector3(), look = new T.Vector3(), to = new T.Vector3(), eyeTo = new T.Vector3()
  function film(dt) {
    const l = view(), tall = tallScreen(), low = innerHeight <= 500, lx = plan.laneX(t), stage = l?.stage() ?? 'ready', w = l?.where()
    let mode = 'hall', fov = tall ? 62 : 42, pace = 5, lift = 0
    if (m.phase === 'play' || m.phase === 'over' && l?.busy) {
      if (stage === 'walk') { mode = 'walk'; eyeTo.set(lx + .75, 1.62, plan.foul + (tall ? 5.4 : 5.9)); to.set(lx, tall ? .35 : .55, plan.foul - 5); pace = 7 } else if (stage === 'roll' || l?.act && l.after < 1.9) {
        mode = 'roll'
        const z = Math.max(w && !w.gone ? w.z + 3.0 : -99, plan.head + (tall ? 3.3 : 2.7))
        eyeTo.set(lx + .05, .55 + clamp((z - plan.head) / 16, 0, 1) * .95 + .35, z); to.set(lx, .2, Math.max(plan.head - .4, z - 6)); pace = 9
      } else if (ready()) { mode = 'aim'; lift = tall ? .10 : .15; eyeTo.set(lx + x * .55, 1.5, plan.stand + (tall ? 1.7 : 2.3)); to.set(lx + x * .2, tall ? -.35 : .1, plan.foul - 5.2); fov = tall ? 60 : low ? 42 : 45 } else { mode = 'watch'; eyeTo.set(lx + (t & 1 ? -.75 : .75), 2.05, 11.2); to.set(lx, .75, plan.foul - 3); pace = 4 }
    } else { const p = plan.pairs[t >> 1]; eyeTo.set(p, 2.35, 13.6); to.set(p, 1.35, 1) }
    eyeTo.z += mid; to.z += mid
    const cut = looked === null || looked !== mode && (mode === 'aim' || looked === 'roll')
    if (cut) { eye.copy(eyeTo); look.copy(to); camera.fov = fov } else { const k = 1 - Math.exp(-dt * pace); eye.lerp(eyeTo, k); look.lerp(to, k); camera.fov += (fov - camera.fov) * k }
    looked = mode
    camera.position.copy(eye)
    camera.lookAt(look)
    camera.near = .08
    // The ball stands above the buttons.
    if (lift) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * lift, innerWidth, innerHeight)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
  }
  // Nobody stands before the eye while one aims.
  camera.hides = p => looked === 'aim' && p.z > plan.stand + mid - .5 && Math.abs(p.x - plan.laneX(t)) < 1.4
  camera.close = .5
  function result() {
    const l = view()
    if (!l?.act || l.after < .12 || last === l.act.last.n + '') return
    last = l.act.last.n + ''
    const word = l.word(), good = /ストライク|ダブル|ターキー|スペア|パーフェクト/.test(word), row = l.act.last.row
    ui.banner(word, '', good ? 2 : 1.3, good ? row > 1 ? 'jackpot' : 'big' : 'plain')
    if (good) ui.sound?.win(row > 2 ? 3 : /スペア/.test(word) ? 1 : 2)
    else if (word === 'ガター' || word === 'ファウル') ui.sound?.miss()
    draw()
  }
  return {
    camera,
    // One is seen from behind while the ball is on its way.
    get shows() { return ['walk', 'roll', 'hall', 'watch'].includes(looked) },
    open(machine) {
      t = machine.table
      open = true
      m = null
      x = aim = spin = 0
      held = sent = -1; sentAt = 0; seenN = null; prize = null; boxKey = sheetKey = shown = last = pose = ''; looked = null; sure = 0; hinted = 0; aimed = false
      home = { x: player.x, z: player.z, dir: player.dir }
      ui.open(link.alley.group, 0)
      ui.sound?.play('off')
      link.alley.group.add(line, mark)
      link.alley.look(t)
      for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keyup', keyUp], ['blur', lost]]) addEventListener(n, f)
      update({ ...(link.states[t] ?? { t, phase: 'idle', seats: [], queue: [], game: null }) })
      send('sit')
    },
    close() {
      open = false
      lost()
      link.send(t, 'leave')
      for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keyup', keyUp], ['blur', lost]]) removeEventListener(n, f)
      line.removeFromParent(); mark.removeFromParent()
      link.alley?.look(-1)
      Object.assign(player, { seat: null, bowl: null, action: 'idle', x: plan.laneX(t), z: 8.95 + mid, dir: Math.PI })
      ui.close()
    },
    frame(now, dt) {
      time = now
      if (!m) return
      // Whoever has no answer from the town may throw again.
      if (sent >= 0 && m.phase === 'play' && sent === m.game.n && time - sentAt > 4) { sent = -1; player.bowl = null; toast('街からの返事がありません。もう一度投げてください') }
      stand()
      walk()
      if (ready()) {
        if (pressed.size) {
          const k = dt * (pressed.has('ShiftLeft') ? .1 : .28)
          if (held < 0) { if (pressed.has('ArrowLeft')) x -= k; if (pressed.has('ArrowRight')) x += k } else { if (pressed.has('ArrowLeft')) spin -= dt * 1300; if (pressed.has('ArrowRight')) spin += dt * 1300 }
          if (pressed.has('KeyA')) aim -= k; if (pressed.has('KeyD')) aim += k; if (pressed.has('KeyQ')) spin -= dt * 1300; if (pressed.has('KeyE')) spin += dt * 1300
          x = clamp(x, -.43, .43); aim = clamp(aim, -.5, .5); spin = clamp(spin, -1000, 1000)
          aimed = true
          spun()
        }
        const p = held < 0 ? 0 : strength(time - held)
        level.style.transform = `scaleX(${p / 1000})`
        gauge.classList.toggle('red', p >= redZone)
      }
      guide(ready())
      result()
      const state = [ready(), held >= 0, view()?.bowler, view()?.stage(), box.hidden, m.phase === 'over' && time >= shownAt, innerWidth, innerHeight, aimed].join()
      if (state !== shown) { shown = state; draw() }
      const left = m.limit && m.left ? Math.max(0, m.left - (performance.now() - m.at)) : 0
      clockBar.style.transform = `scaleX(${left && m.phase === 'play' && mine() ? Math.min(1, left / m.limit) : 0})`
      if ((m.phase === 'wait' || m.phase === 'over' && !box.hidden) && left) { const s = m.phase === 'wait' ? 'あと' + Math.ceil(left / 1000) + '秒ではじまります' : '返事は、あと' + Math.ceil(left / 1000) + '秒'; if (text.textContent !== s) text.textContent = s; say.hidden = false }
      ui.frame(now, dt, { x: 0, y: 1, z: 0, w: 2, d: 1 })
      film(dt)
    },
    click() {},
    key(e) {
      if (e.code === 'Escape') return exit()
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'KeyQ', 'KeyE', 'ShiftLeft'].includes(e.code)) { e.preventDefault(); pressed.add(e.code) }
      if (/^Digit[1-5]$/.test(e.code) && ready()) { ball = Number(e.code[5]) - 1; keepBall(); draw() }
      if (e.code === 'Space') { if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur(); e.preventDefault(); if (!e.repeat) hold() }
    },
    look: () => ({ t, m, x, aim, spin, ball, ready: !!m && ready(), held, mode: looked, stage: view()?.stage(), lane: view(), seat: seat() }),
    set(v) { if (v.x !== undefined) x = v.x; if (v.aim !== undefined) aim = v.aim; if (v.spin !== undefined) spin = v.spin; if (v.ball !== undefined) ball = v.ball; if (v.hold) hold(); if (v.go) { held = time - v.go; let_() } if (v.send) send(...v.send); draw() },
  }
}
export { most }
