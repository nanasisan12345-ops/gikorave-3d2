// ネコ夏祭り: the painted board, the night behind the figures, and the three long pictures: a
// goldfish to be scooped, a rocket that has to open, and the shrine that is carried up the hill.
import { canvas } from './art.js'
import { backs, firework, goldfish, lantern, matsuriCat, numeralOf, outlined, rays, rnd, size, wash } from './pachinko-screen.js'

const { w, h } = size, clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), numeral = numeralOf('festival')

const back = backs((c, kind) => {
  wash(c, h, { rest: ['#141038', '#3a1c5e', '#a83a4a', '#ff9a4a'], heat: ['#3a0610', '#8a1018', '#e8401c', '#ffd24a'], sure: ['#2a0a3e', '#7a1a5a', '#e84a3a', '#ffe07a'], pool: ['#0e3a6a', '#1468a0', '#28a0c0', '#8ae0dc'], hill: ['#0c0a2c', '#2a1450', '#6a2450', '#b8483c'] }[kind])
  if (kind === 'pool') {
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 5
    for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 50) * h, 40 + rnd(i + 9) * 60, 10 + rnd(i + 4) * 12, 0, .2, 2.9); c.stroke() }
    return
  }
  for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,240,210,' + (.2 + rnd(i) * .6) + ')'; c.fillRect(rnd(i + 7) * w, rnd(i + 77) * h * .6, 2, 2) }
  if (kind === 'hill') return
  if (kind === 'sure') rays(c, w / 2, h * .55, 24, 'rgba(255,220,120,.16)', 'rgba(255,90,70,.14)')
  firework(c, w * .17, h * .24, 88, 18, 28, 1, 2, .85); firework(c, w * .84, h * .20, 104, 42, 30, 1, 5, .9); firework(c, w * .54, h * .14, 62, 350, 22, 1, 9, .7)
  // the scaffold in the middle and the stalls on both sides
  c.fillStyle = 'rgba(24,8,28,.88)'
  c.beginPath(); c.moveTo(w * .40, h); c.lineTo(w * .43, h * .62); c.lineTo(w * .57, h * .62); c.lineTo(w * .60, h); c.fill()
  c.beginPath(); c.moveTo(w * .39, h * .56); c.quadraticCurveTo(w * .5, h * .40, w * .61, h * .56); c.lineTo(w * .57, h * .58); c.lineTo(w * .43, h * .58); c.fill()
  for (const [x, s] of [[.02, '#e2433a'], [.20, '#f0a02c'], [.66, '#2f8ad0'], [.84, '#d23a6a']]) {
    c.fillStyle = 'rgba(30,10,24,.92)'; c.fillRect(x * w, h * .78, w * .15, h * .22)
    c.fillStyle = '#ffd98a'; c.fillRect(x * w + 8, h * .80, w * .15 - 16, h * .09)
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff4e0' : s; c.beginPath(); c.moveTo((x - .008 + i * .0278) * w, h * .79); c.lineTo((x + i * .0278 + .004) * w, h * .70); c.lineTo((x + (i + 1) * .0278 - .002) * w, h * .70); c.lineTo((x - .008 + (i + 1) * .0278) * w, h * .79); c.fill() }
  }
  for (const [x0, y0, x1, y1, n] of [[0, .10, .47, .47, 6], [1, .10, .53, .47, 6]]) for (let i = 0; i < n; i++) {
    const t = (i + .4) / n
    lantern(c, (x0 + (x1 - x0) * t) * w, (y0 + (y1 - y0) * t + .06 * Math.sin(t * 3.14)) * h, 17 - i * 1.4, '#d8261e', 1, '')
  }
})

// The scoop goes after one fish; k runs from 0 to 1, after that it is known.
function fishing(n, k, done, hit) {
  return (c, time) => {
    for (let i = 0; i < 7; i++) {
      const a = time * (.5 + i * .07) + i * 2.1
      goldfish(c, w * (.5 + .42 * Math.cos(a)), h * (.62 + .24 * Math.sin(a * 1.3)), .9 + i % 3 * .25, Math.cos(a) * .3, Math.sin(time * 9 + i), i % 3 ? '#f0392b' : '#3a3040', Math.sin(a) > 0 ? 1 : -1)
    }
    const flee = 1 - .75 * k, a = time * 1.6, x = w * (.52 + .25 * flee * Math.sin(a)), y = h * (.60 + .13 * flee * Math.cos(a * 1.4)), up = done ? ease(clamp((done - 1) * 2.4)) : 0
    const fx = hit ? x + (w * .5 - x) * up : x + w * .7 * up, fy = hit ? y - h * .12 * up : y + h * .2 * up
    c.save()
    c.translate(fx, fy)
    goldfish(c, 0, 0, 3.1 + (hit ? up * .9 : 0), Math.sin(a * 2) * .16, Math.sin(time * 12), '#ff5a26', Math.cos(a) > 0 ? -1 : 1)
    numeral(c, n, 4, 2, 92)
    c.restore()
    // The paper scoop comes closer and dips.
    const dip = done ? up : .5 + .5 * Math.sin(time * 5), px = done ? fx + 6 : x + 120 * (1 - k) + 26 * Math.sin(time * 3.1), py = (done ? fy + 34 : y - 70 * (1 - k)) + 26 * dip
    c.save(); c.translate(px, py); c.rotate(-.5)
    c.strokeStyle = '#7a1420'; c.lineWidth = 24; c.beginPath(); c.moveTo(70, 0); c.lineTo(230, 0); c.stroke(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 16; c.stroke()
    c.beginPath(); c.ellipse(0, 0, 84, 70, 0, 0, 7); c.fillStyle = done && !hit ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.55)'; c.fill(); c.lineWidth = 15; c.strokeStyle = '#7a1420'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#ff5a4a'; c.stroke()
    if (done && !hit) { c.fillStyle = '#28a0c0'; c.beginPath(); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283, r = i % 2 ? 30 : 58; c.lineTo(Math.cos(q) * r, Math.sin(q) * r * .8) } c.fill() }
    c.restore()
    matsuriCat(c, w * .13, h * .66, 1.35, { mood: done ? hit ? 1 : 2 : 0, wave: Math.sin(time * 8) })
  }
}
function rocket(n, k, done, hit) {
  return (c, time) => {
    const top = h * .40
    for (let i = 0; i < 4; i++) { const t = (time * .45 + i * .25) % 1; firework(c, w * [.12, .88, .30, .72][i], h * [.30, .24, .14, .16][i], 70 + 20 * (i % 2), [14, 40, 350, 28][i], 18, ease(t), i + 3, 1 - t) }
    if (!done) {
      const y = h * (1.02 - .58 * ease(k)), x = w / 2 + Math.sin(time * 7) * 7 * (1 - k)
      const g = c.createLinearGradient(0, y, 0, y + 150); g.addColorStop(0, '#fff6c0'); g.addColorStop(.3, '#ffae3a'); g.addColorStop(1, 'rgba(255,90,20,0)')
      c.fillStyle = g; c.beginPath(); c.moveTo(x - 15, y); c.lineTo(x + 15, y); c.lineTo(x + Math.sin(time * 22) * 14, y + 150); c.fill()
      c.fillStyle = '#7a1018'; c.beginPath(); c.arc(x, y, 46, 0, 7); c.fill(); c.strokeStyle = '#ffd447'; c.lineWidth = 7; c.stroke()
      numeral(c, n, x, y, 64)
    } else {
      const t = ease(clamp((done - 1) * 1.6))
      if (hit) { firework(c, w / 2, top + 20, 300, 38, 44, t, 1, 1); firework(c, w / 2, top + 20, 190, 12, 34, t, 7, 1); numeral(c, n, w / 2, top + 20, 90 + 170 * t) }
      else { firework(c, w / 2, top, 60, 20, 12, t, 4, 1 - t); c.globalAlpha = 1 - t * .6; numeral(c, n, w / 2, top + 220 * t, 64); c.globalAlpha = 1 }
    }
    matsuriCat(c, w * .13, h * .66, 1.3, { mood: done ? hit ? 1 : 2 : 0, wave: Math.sin(time * 8) })
  }
}
// The portable shrine, x/y: middle of its floor.
function shrine(c, x, y, s, n, tilt, lit) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
  if (lit) rays(c, 0, -60, 20, 'rgba(255,220,120,.34)', 'rgba(255,150,60,.12)', 330)
  c.fillStyle = '#6a2a10'; for (const q of [0, 12]) { c.beginPath(); c.roundRect(-150, q - 2, 300, 9, 4); c.fill() }
  c.fillStyle = '#1a0a0c'; c.fillRect(-62, -18, 124, 20); c.fillStyle = '#ffd24a'; c.fillRect(-62, -22, 124, 6)
  c.fillStyle = '#b8161e'; c.fillRect(-50, -84, 100, 64); c.fillStyle = '#ffd24a'; for (const q of [-50, 42]) c.fillRect(q, -84, 8, 64)
  c.fillStyle = '#fff3d8'; c.fillRect(-34, -80, 68, 58); numeral(c, n, 0, -52, 52)
  // roof with a curl at both ends, bells, and the phoenix
  const g = c.createLinearGradient(0, -150, 0, -84); g.addColorStop(0, '#2a1a30'); g.addColorStop(1, '#0c0812'); c.fillStyle = g
  c.beginPath(); c.moveTo(-92, -92); c.quadraticCurveTo(-52, -98, -22, -146); c.lineTo(22, -146); c.quadraticCurveTo(52, -98, 92, -92); c.quadraticCurveTo(84, -80, 66, -82); c.lineTo(-66, -82); c.quadraticCurveTo(-84, -80, -92, -92); c.fill()
  c.strokeStyle = '#ffd24a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-92, -92); c.quadraticCurveTo(-52, -98, -22, -146); c.lineTo(22, -146); c.quadraticCurveTo(52, -98, 92, -92); c.stroke()
  c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(0, -108, 11, 0, 7); c.fill()
  c.beginPath(); c.moveTo(-4, -146); c.quadraticCurveTo(-40, -190, -52, -166); c.quadraticCurveTo(-26, -166, -8, -156); c.quadraticCurveTo(-2, -194, 14, -190); c.quadraticCurveTo(4, -176, 8, -156); c.quadraticCurveTo(30, -170, 50, -170); c.quadraticCurveTo(34, -194, 4, -146); c.fill()
  for (const q of [-66, 66]) { c.strokeStyle = '#e2322b'; c.lineWidth = 5; c.beginPath(); c.moveTo(q, -84); c.lineTo(q, -48); c.stroke(); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(q, -44, 7, 0, 7); c.fill() }
  c.restore()
}
// The long one: up the hill in three goes, each a little steeper, to the place where the rockets are.
function parade(n, k, done, hit) {
  return (c, time) => {
    const go = done ? 1 : k < .28 ? k / .28 * .30 : k < .36 ? .30 : k < .62 ? .30 + (k - .36) / .26 * .36 : k < .72 ? .66 : .66 + (k - .72) / .28 * .34
    const rest = !done && (k >= .28 && k < .36 || k >= .62 && k < .72), slope = -.16 - .20 * go, end = done ? ease(clamp((done - 1) * 1.5)) : 0, pan = go * 1500
    // hills far off, lanterns along the way, the way itself
    c.fillStyle = '#1c0e34'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 24) c.lineTo(x, h * .52 - 46 * Math.sin((x + pan * .12) * .008) - 20 * Math.sin((x + pan * .12) * .021)); c.lineTo(w, h); c.fill()
    if (go > .5 || done) for (let i = 0; i < 4; i++) { const t = (time * .5 + i * .25) % 1; firework(c, w * [.2, .82, .56, .36][i], h * [.2, .16, .10, .30][i], 80, [14, 40, 350, 28][i], 20, ease(t), i + 3, (1 - t) * clamp(done ? 1 : (go - .5) * 3)) }
    c.save(); c.translate(w / 2, h * .80); c.rotate(slope)
    for (let i = -5; i < 7; i++) { const x = i * 120 - pan % 120; c.strokeStyle = '#120818'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 6); c.lineTo(x, -150); c.stroke(); lantern(c, x, -156, 19, '#d8261e', 1, '') }
    c.fillStyle = '#3a1c22'; c.fillRect(-600, 0, 1200, 500); c.fillStyle = '#74432c'; c.fillRect(-600, 0, 1200, 12)
    c.fillStyle = '#542c24'; for (let i = -8; i < 9; i++) c.fillRect(i * 90 - pan % 90, 24, 46, 8)
    const jog = rest || done ? 0 : Math.abs(Math.sin(time * 9)) * 11, sag = done && !hit ? 58 * end : rest ? 10 + 3 * Math.sin(time * 14) : 0, fly = done && hit ? -120 * end : 0
    for (const [i, x] of [-128, -84, 84, 128].entries()) matsuriCat(c, x, -50 + (i % 2 ? jog : 11 - jog) + sag * .4, .58, { mood: done && !hit || rest ? 2 : 1, wave: Math.sin(time * 9 + i) })
    shrine(c, 0, -84 - jog + sag + fly, 1.05 + (hit ? .35 * end : 0), n, done ? (hit ? -slope * end : .10 * end) : .05 * Math.sin(time * 9), done && hit)
    c.restore()
    if (!done) {
      // How far it still is.
      c.fillStyle = 'rgba(20,4,20,.72)'; c.beginPath(); c.roundRect(w * .30, h * .05, w * .40, 18, 9); c.fill(); c.fillStyle = '#ffcf4a'; c.beginPath(); c.roundRect(w * .30 + 3, h * .05 + 3, Math.max(12, (w * .40 - 6) * go), 12, 6); c.fill()
      const say = k < .12 ? 'わっしょい！' : rest ? 'もうひとふんばり！' : k > .74 ? 'てっぺんまで あと少し！' : k > .36 && k < .46 ? '坂がきつくなってきた！' : ''
      if (say) outlined(c, say, w / 2, h * .22, 54)
    } else if (!hit) outlined(c, 'あと一歩…', w / 2, h * .22, 60, '#dfe8ff', '#1c2c66')
  }
}

// The painted board, 1024 for the 420 mm of the field. Dark and quiet: the nails have to show.
const board = () => canvas(1024, 1024, (c, s) => {
  const m = s / 420, X = v => (v + 210) * m, Y = v => (210 - v) * m
  wash(c, s, ['#0c0a2c', '#1f1046', '#43123c', '#4a1018'], [0, .42, .74, 1])
  rays(c, X(0), Y(20), 120, 'rgba(255,200,120,.030)', 'rgba(120,60,190,.05)', 900)
  // Fireworks as thin lines, far off.
  c.save(); c.globalAlpha = .34
  for (const [x, y, r, u, n, k] of [[-138, 92, 118, 32, 30, 1], [146, 116, 128, 14, 32, 2], [52, 178, 74, 44, 22, 3], [-66, 176, 66, 350, 20, 4]]) firework(c, X(x), Y(y), r, u, n, 1, k, .8)
  c.restore()
  // a string of lanterns down both flanks, dimmed
  c.save(); c.globalAlpha = .62
  for (const k of [-1, 1]) {
    c.strokeStyle = '#1a0810'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(k * 204), Y(66)); c.quadraticCurveTo(X(k * 172), Y(-8), X(k * 128), Y(-36)); c.stroke()
    for (const [x, y, r] of [[190, 36, 24], [168, 0, 27]]) lantern(c, X(k * x), Y(y), r, '#a8221c', 0)
  }
  c.restore()
  // the river at the foot
  for (let j = 0; j < 8; j++) for (let i = -1; i < 13; i++) {
    const r = 60, x = i * r * 1.55 + (j % 2 ? r * .78 : 0), y = Y(-112) + j * 42
    for (const [q, a] of [[1, '#6a6078'], [.94, '#12264e'], [.60, '#54587a'], [.55, '#173462'], [.24, '#54587a'], [.18, '#12264e']]) { c.fillStyle = a; c.beginPath(); c.arc(x, y + 34, r * q, Math.PI, 0); c.fill() }
  }
  c.save(); c.globalAlpha = .8
  for (const [x, y, k, t] of [[-96, -168, 1.5, -.3], [100, -166, 1.6, .3], [-160, -118, 1.2, .5], [160, -116, 1.2, -.5]]) goldfish(c, X(x), Y(y), k, t, .3, '#c8382c', x < 0 ? -1 : 1)
  c.restore()
  const edge = c.createRadialGradient(s / 2, s / 2, s * .40, s / 2, s / 2, s * .5)
  edge.addColorStop(0, 'rgba(6,0,16,0)'); edge.addColorStop(1, 'rgba(6,0,16,.6)')
  c.fillStyle = edge; c.fillRect(0, 0, s, s)
}, true)

export const festival = {
  id: 'festival', board, back, numeral,
  hero: (c, x, y, s, o) => matsuriCat(c, x, y, s, o),
  scenes: { fish: { title: '金魚すくい', kind: 'pool', draw: fishing }, fire: { title: '打ち上げ花火', kind: 'heat', draw: rocket }, parade: { title: 'おみこしの坂', kind: 'hill', draw: parade } },
  steps: ['太鼓が鳴りだした', '提灯に火が入った', '屋台がにぎわう', 'おみこしが来た！', '花火まで もうすぐ！'],
  herd: (c, x, y, i, time) => goldfish(c, x, y, 1.2 + i % 3 * .3, .1 * Math.sin(time * 9 + i), Math.sin(time * 14 + i), i % 4 ? '#ff4a2a' : '#ffc23a', 1),
  cheer: (c, time) => {
    for (let i = 0; i < 5; i++) { const t = (time * .55 + i * .2) % 1; firework(c, w * [.14, .86, .5, .28, .72][i], h * [.28, .24, .16, .5, .46][i], 110, [12, 40, 28, 350, 48][i], 26, ease(t), i, 1 - t * t) }
    for (let i = 0; i < 8; i++) lantern(c, w * (i + .5) / 8, 26 + 9 * Math.sin(time * 2 + i), 21, '#d8261e', 1, '')
  },
  idle: (c, time) => matsuriCat(c, w / 2, h * .60, 2.0, { wave: Math.sin(time * 3), scoop: .1 * Math.sin(time * 2.2) }),
  ink: ['#ffe27a', '#7a0a10'], low: ['#ffffff', '#1c2c66'], rush: ['#fff3b0', '#c4141ccc'], calm: ['#ffffff', '#1c56b8cc'],
}
