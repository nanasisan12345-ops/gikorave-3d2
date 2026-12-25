// Ordering and the three small games on the festival ground. Results stay on
// this screen; other people only see the food in someone's hand.
import { dress } from './money.js'
import { festival } from './shrine-plan.js'
import { prizes, tiers } from './matsuri.js'

export const lots = [
  ['1等', 2, ['町いちばんの大きなぬいぐるみ', '赤いリボンの大箱']],
  ['2等', 7, ['青いリボンの箱', '組み立て灯台']],
  ['3等', 15, ['緑のリボンの箱', 'ねじまき船']],
  ['4等', 28, ['紙ふうせん', 'けん玉', '竹とんぼ']],
  ['5等', 48, ['スーパーボール', 'ビー玉', 'シャボン玉', 'おはじき']],
]
export function drawLot(random = Math.random) {
  let n = random() * 100, i = 0
  while (i < lots.length - 1 && n >= lots[i][1]) n -= lots[i++][1]
  const list = lots[i][2]
  return { rank: lots[i][0], prize: list[Math.min(list.length - 1, Math.floor(random() * list.length))] }
}
// Shooting. Positions are in metres on the tiers; the sight swings by itself.
export const names = { a: 'くまのぬいぐるみ', b: 'うさぎの人形', c: '白い猫の人形', d: 'キャラメル', e: 'ボードゲーム', f: 'ハートの置物' }
export const sightAt = t => ({ x: 1.12 * Math.sin(t * 1.13), y: 1.16 + .42 * Math.sin(t * 1.71 + .6) })
export function shoot(aim, fallen) {
  let grazed = -1
  for (const [i, [, x, tier, w, h]] of prizes.entries()) {
    if (fallen.has(i)) continue
    const dx = Math.abs(aim.x - x) / (w / 2 + .03), dy = Math.abs(aim.y - tiers[tier][0] - h / 2) / (h / 2 + .03)
    if (dx < 1 && dy < 1) return { hit: i }
    if (dx < 1.7 && dy < 1.4) grazed = i
  }
  return { hit: -1, grazed }
}
// Scooping. Paper weakens with every lift, faster when the ball is quick.
export const wear = (speed, random = Math.random) => .11 + .13 * speed + .1 * random()
export const ballAt = (b, t) => {
  const a = b.phase + t * b.speed
  return { x: Math.cos(a) * (.8 + b.lane), y: Math.sin(a) * (.52 + b.lane) }
}

const food = {
  day: [['やきそば屋台', 'やきそば'], null, ['わたあめ屋台', 'わたあめ'], ['たいやき屋台', 'たいやき'], ['じゃがバター屋台', 'じゃがバター']],
  night: [null, null, ['かき氷屋台', 'かき氷'], ['たこやき屋台', 'たこやき'], ['冷やしきゅうり屋台', '冷やしきゅうり・チョコバナナ']],
}
const colors = ['#ff5fa8', '#ffe14d', '#52d273', '#ff8b3d', '#5fa4ff', '#c77dff', '#ff5252', '#f8f6ff']
const $ = id => document.getElementById(id)

export function festivalVisit({ panel, toast, fair, menu, modal, paid = () => '' }) {
  // One canvas and one button; drawing stops as soon as the panel is replaced.
  function stage(title, text, action, draw, press) {
    panel(title, '<div class="fair"><canvas id="fairView" width="640" height="420" role="img" aria-label="' + title + '"></canvas><p id="fairNote">' + text + '</p></div>' +
      (action ? '<button id="fairAct">' + action + '</button>' : '') + '<small>結果はこの画面だけに出ます。</small>')
    const view = $('fairView'), c = view.getContext('2d'), start = performance.now()
    const now = () => (performance.now() - start) / 1000
    const frame = () => {
      if (!view.isConnected || !modal.open) return
      c.setTransform(1, 0, 0, 1, 0, 0)
      draw(c, now())
      requestAnimationFrame(frame)
    }
    view.onpointerdown = e => {
      const r = view.getBoundingClientRect()
      press(now(), { x: (e.clientX - r.left) / r.width * 640, y: (e.clientY - r.top) / r.height * 420 })
    }
    if (action) $('fairAct').onclick = () => press(now())
    requestAnimationFrame(frame)
    return s => { $('fairNote').textContent = s; dress($('fairNote')) }
  }
  const again = (label, run) => {
    let b = $('fairAct')
    if (!b) { b = document.createElement('button'); b.id = 'fairAct'; document.querySelector('.fair').after(b) }
    b.textContent = label
    b.onclick = run
  }

  function lottery() {
    const s = drawLot()
    panel('くじ', '<div class="fortune"><strong>' + s.rank + '</strong><p>' + s.prize + '　が当たりました</p></div>' +
      '<button id="lotAgain">もう一度引く</button><small>結果はこの画面だけに出ます。</small>')
    $('lotAgain').onclick = lottery
  }

  function gallery() {
    const fallen = new Map(), sx = x => 320 + x * 250, sy = v => 400 - (v - .52) * 262
    let corks = 5, last = null
    prizes.forEach((_, i) => fair.knock(i, false))
    const note = stage('射的', 'コルク弾は5つ。ねらいが景品に重なったら撃ってください。', '撃つ', (c, t) => {
      c.fillStyle = '#6d1f1b'; c.fillRect(0, 0, 640, 420)
      for (const [i, [v]] of tiers.entries()) { c.fillStyle = '#a83232'; c.fillRect(24, sy(v), 592, 13); c.fillStyle = i ? '#7f2622' : '#23306e'; c.fillRect(24, sy(v) + 13, 592, i ? 70 : 60) }
      for (const [i, [kind, x, tier, w, h]] of prizes.entries()) {
        const at = fallen.get(i), age = at == null ? 0 : (t - at) * 2.4
        if (age > 1) continue
        c.save(); c.translate(sx(x), sy(tiers[tier][0])); c.rotate(age * 1.4 + (last?.grazed === i && t - last.t < .5 ? .1 * Math.sin((t - last.t) * 40) : 0)); c.globalAlpha = 1 - age * .8
        prize(c, kind, w * 250, h * 262); c.restore()
      }
      if (last && t - last.t < .16) { c.fillStyle = '#f4d8a4'; c.beginPath(); c.arc(sx(last.x), sy(last.y), 9, 0, 7); c.fill() }
      if (corks) {
        const a = sightAt(t); c.strokeStyle = '#fff6cf'; c.lineWidth = 4; c.beginPath(); c.arc(sx(a.x), sy(a.y), 25, 0, 7)
        for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(sx(a.x) + p * 12, sy(a.y) + q * 12); c.lineTo(sx(a.x) + p * 38, sy(a.y) + q * 38) }
        c.stroke()
      }
    }, t => {
      if (!corks || last && t - last.t < .35) return
      const aim = sightAt(t), r = shoot(aim, fallen)
      last = { ...aim, t, grazed: r.grazed }
      corks--
      if (r.hit >= 0) { fallen.set(r.hit, t); fair.knock(r.hit) }
      const left = corks ? '　残り' + corks + '発' : ''
      note(r.hit >= 0 ? names[prizes[r.hit][0]] + 'を倒した！' + left : (r.grazed >= 0 ? 'かすった。惜しい！' : 'はずれ。') + left)
      if (corks) return
      const won = [...fallen.keys()].map(i => names[prizes[i][0]])
      note(won.length ? '景品：' + won.join('、') + '　' + paid('shooting', won.length) : '今回は景品なし。また挑戦してください。')
      setTimeout(() => $('fairView') && again('もう一度遊ぶ', gallery), 450)
    })
  }

  function scoop() {
    const balls = Array.from({ length: 16 }, (_, i) => ({ phase: i * 2.399, lane: (i * 7 % 5 - 2) * .045, speed: .28 + (i * 5 % 7) * .055, color: colors[i % 8] }))
    let used = 0, count = 0, last = null
    const sx = x => 320 + x * 290, sy = v => 210 + v * 260
    const note = stage('スーパーボールすくい', '流れてくる玉を押すとすくえます。ポイの紙が破れるまで。', '', (c, t) => {
      c.fillStyle = '#4a3b38'; c.fillRect(0, 0, 640, 420)
      const ring = (a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(320, 210, a, b, 0, 0, 7); c.fill() }
      ring(312, 202, '#79c7de'); ring(292, 184, '#4ea6c4'); ring(284, 176, '#62c6dd'); ring(150, 62, '#2c5f78')
      for (const b of balls) {
        if (b.gone) continue
        const p = ballAt(b, t)
        c.fillStyle = '#1f5b7040'; c.beginPath(); c.arc(sx(p.x) + 3, sy(p.y) + 6, 17, 0, 7); c.fill()
        c.fillStyle = b.color; c.beginPath(); c.arc(sx(p.x), sy(p.y), 17, 0, 7); c.fill()
        c.fillStyle = '#ffffffb0'; c.beginPath(); c.arc(sx(p.x) - 5, sy(p.y) - 6, 5, 0, 7); c.fill()
      }
      if (last && t - last.t < .45) {
        const lift = (t - last.t) * 70
        c.strokeStyle = '#f2598a'; c.lineWidth = 6; c.beginPath(); c.arc(last.x, last.y - lift, 32, 0, 7); c.moveTo(last.x + 24, last.y - lift + 22); c.lineTo(last.x + 58, last.y - lift + 58); c.stroke()
        c.fillStyle = used >= 1 ? '#ffffff20' : '#ffffff90'; c.beginPath(); c.arc(last.x, last.y - lift, 29, 0, 7); c.fill()
        if (last.color) { c.fillStyle = last.color; c.beginPath(); c.arc(last.x, last.y - lift, 16, 0, 7); c.fill() }
      }
      c.fillStyle = '#00000060'; c.fillRect(20, 386, 170, 16); c.fillStyle = used > .7 ? '#ff7a6a' : '#fff3d8'; c.fillRect(22, 388, 166 * Math.max(0, 1 - used), 12)
    }, (t, at) => {
      if (!at || used >= 1 || last && t - last.t < .3) return
      let best = 34, ball
      for (const b of balls) if (!b.gone) { const p = ballAt(b, t), d = Math.hypot(sx(p.x) - at.x, sy(p.y) - at.y); if (d < best) { best = d; ball = b } }
      last = { x: at.x, y: at.y, t }
      used += ball ? wear(ball.speed) : .08
      const torn = used >= 1
      if (ball && !torn) { ball.gone = true; count++; last.color = ball.color }
      const all = balls.every(b => b.gone)
      if (all) used = 1
      note(all ? '全部すくいました！　' + paid('scooping', count) : torn ? '紙が破れました。すくえた数は' + count + '個。' + paid('scooping', count) : ball ? count + '個目をすくった！' : '水をすくった。紙が少し弱くなった。')
      if (used >= 1) again('新しいポイで遊ぶ', scoop)
    })
  }

  const games = { day: ['くじ', 'くじを引く', lottery, 1], night: ['射的', '射的で遊ぶ', gallery, 1] }
  const make = (when, i, name, label, use) => ({
    name, label, z: festival.counter + 1.25, yaw: 0, radius: 1.34,
    // Only the stalls that are open now can be used.
    get x() { return fair.night === (when === 'night') ? festival.bays[i] : 1e5 }, use,
  })
  return ['day', 'night'].flatMap(when => food[when].map((f, i) => {
    if (f) return make(when, i, f[0], f[1] + 'を注文', () => menu(f[0]))
    if (i === games[when][3]) return make(when, i, ...games[when].slice(0, 3))
    return make(when, i, 'スーパーボールすくい', 'スーパーボールすくいで遊ぶ', scoop)
  }))
}

// Feet of the prize at the origin, w wide and h tall.
function prize(c, kind, w, h) {
  const oval = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill() }
  const box = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(x - a / 2, y - b, a, b) }
  if (kind === 'd') { box(0, 0, w, h, '#f2c53d'); box(0, -h * .42, w, h * .3, '#b3272d'); return }
  if (kind === 'e') { box(0, 0, w, h, '#3f8f5c'); box(0, -h * .28, w * .74, h * .58, '#cfe8d2'); box(0, -h * .1, w * .74, h * .1, '#f6efc9'); return }
  if (kind === 'f') {
    c.fillStyle = '#e8323a'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w * .75, -h * .5, -w * .5, -h * 1.15, 0, -h * .78); c.bezierCurveTo(w * .5, -h * 1.15, w * .75, -h * .5, 0, 0); c.fill(); return
  }
  const col = { a: '#c08a50', b: '#f1eef0', c: '#f7f7f7' }[kind], head = kind === 'b' ? -h * .55 : -h * .7
  oval(0, -h * .27, w * .4, h * .27, col)
  if (kind === 'b') for (const s of [-1, 1]) { oval(s * w * .2, -h * .82, w * .13, h * .18, col); oval(s * w * .2, -h * .82, w * .06, h * .13, '#f4a9bb') }
  if (kind === 'a') for (const s of [-1, 1]) oval(s * w * .34, -h * .9, w * .16, h * .09, '#a8743c')
  if (kind === 'c') for (const s of [-1, 1]) { c.fillStyle = col; c.beginPath(); c.moveTo(s * w * .12, -h * .8); c.lineTo(s * w * .46, -h); c.lineTo(s * w * .5, -h * .7); c.fill() }
  oval(0, head, w * .48, h * .18, col)
  for (const s of [-1, 1]) oval(s * w * .19, head - h * .02, w * .05, h * .025, kind === 'b' ? '#b3272d' : '#221812')
}
