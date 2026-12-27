// 忍びの黒猫: a night on the roofs under a great moon. The long pictures: a throwing star for the
// last target, one stroke against the badger, and the way into the keep through the storm.
import { canvas } from './art.js'
import { kitty } from './pachinko-kitty.js'
import { backs, numeralOf, outlined, rays, rnd, round, size, wash } from './pachinko-screen.js'

const { w, h } = size, clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), numeral = numeralOf('ninja')

const spy = {
  fur: '#24242e', patch: '#1a1a22', ink: '#07070d', coat: '#2c3570', coat2: '#2c3570', paw: '#24242e', veiled: true, eye: { white: '#ffd23a', wide: 9, pupil: '#0a0a10', slit: 3, line: '#ffd23a' },
  front(c) { c.strokeStyle = '#8a94c8'; c.lineWidth = 5; c.beginPath(); c.moveTo(-18, 27); c.lineTo(8, 62); c.moveTo(18, 27); c.lineTo(-8, 62); c.stroke(); c.fillStyle = '#c21a26'; c.fillRect(-40, 60, 80, 10) },
  mask(c) { c.fillStyle = '#2c3570'; c.fillRect(-70, 3, 140, 40); c.fillRect(-70, -44, 140, 17) },
  hat(c, wave) {
    c.fillStyle = '#c8d2e6'; round(c, -21, -44, 42, 16, 4); c.fill(); c.strokeStyle = '#07070d'; c.lineWidth = 2.6; c.stroke(); star(c, 0, -36, 6.4, .3, '#1a2050')
    // the scarf in the wind
    c.fillStyle = '#d81e2c'; c.strokeStyle = '#07070d'; c.lineWidth = 3; c.beginPath(); c.moveTo(-36, 26); c.quadraticCurveTo(0, 40, 36, 26); c.lineTo(34, 40); c.quadraticCurveTo(0, 54, -34, 40); c.closePath(); c.fill(); c.stroke()
    for (const q of [0, 1]) { c.beginPath(); c.moveTo(-32, 30 + q * 6); c.bezierCurveTo(-70, 20 + wave * 9 + q * 10, -86, 44 - wave * 9 + q * 8, -122, 24 + wave * 12 + q * 15); c.lineTo(-116, 38 + wave * 12 + q * 15); c.bezierCurveTo(-86, 58 - wave * 9 + q * 8, -68, 34 + wave * 9 + q * 10, -32, 42 + q * 5); c.closePath(); c.fill(); c.stroke() }
  },
}
const badger = {
  fur: '#a87848', patch: '#6a4426', muzzle: '#f0dcb8', ink: '#1c0e08', coat: '#7a1420', coat2: '#7a1420', whisker: '#1c0e08', eye: { white: '#1c0e08', wide: 6, pupil: '#000', slit: 5 },
  mask(c) { c.fillStyle = '#4a2c18'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 23, -5, 17, 13, k * .4, 0, 7); c.fill() } c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * 21, -7, 9, 0, 7); c.fill() } },
  front(c) { c.fillStyle = '#f0dcb8'; c.beginPath(); c.ellipse(0, 70, 26, 22, 0, 0, 7); c.fill(); c.fillStyle = '#d8a52e'; c.fillRect(-40, 52, 80, 9) },
  hat(c) { c.fillStyle = '#d8b060'; c.strokeStyle = '#1c0e08'; c.lineWidth = 4; c.beginPath(); c.moveTo(-78, -34); c.quadraticCurveTo(-30, -58, 0, -92); c.quadraticCurveTo(30, -58, 78, -34); c.quadraticCurveTo(0, -48, -78, -34); c.fill(); c.stroke() },
}
const cat = (c, x, y, s, o) => kitty(c, x, y, s, o, spy)
function star(c, x, y, r, turn, fill = '#c8d4ea', edge) {
  c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = fill; c.beginPath()
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .34 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q) }
  c.closePath(); c.fill()
  if (edge) { c.strokeStyle = edge; c.lineWidth = r * .07; c.lineJoin = 'round'; c.stroke(); c.fillStyle = edge; c.beginPath(); c.arc(0, 0, r * .16, 0, 7); c.fill() }
  c.restore()
}
const moon = (c, x, y, r, a = '#fff6d0', b = '#ffdf8a') => {
  const g = c.createRadialGradient(x, y, r * .8, x, y, r * 2.1); g.addColorStop(0, b + '70'); g.addColorStop(1, b + '00'); c.fillStyle = g; c.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4)
  const d = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); d.addColorStop(0, a); d.addColorStop(1, b); c.fillStyle = d; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill()
  c.fillStyle = 'rgba(170,120,50,.16)'; for (const [u, v, q] of [[-.3, .2, .22], [.34, -.2, .16], [.12, .5, .13], [-.1, -.5, .12]]) { c.beginPath(); c.arc(x + u * r, y + v * r, q * r, 0, 7); c.fill() }
}
// A castle; x: middle, y: ground.
function keep(c, x, y, s, wall = '#2a3052', roof = '#0c1024', light = '#ffd46a') {
  c.save(); c.translate(x, y); c.scale(s, s)
  c.fillStyle = '#1a1e36'; c.beginPath(); c.moveTo(-140, 0); c.quadraticCurveTo(-104, -30, -100, -72); c.lineTo(100, -72); c.quadraticCurveTo(104, -30, 140, 0); c.fill()
  for (const [wide, high, up] of [[176, 62, 72], [130, 54, 148], [84, 48, 214]]) {
    c.fillStyle = wall; c.fillRect(-wide / 2, -up - high, wide, high)
    c.fillStyle = light; for (let i = 0; i < wide / 42; i++) c.fillRect(-wide / 2 + 14 + i * 40, -up - high * .62, 14, 18)
    c.fillStyle = roof; c.beginPath(); const e = wide / 2 + 30, t = -up - high; c.moveTo(-e, t + 6); c.quadraticCurveTo(-e * .6, t, -wide * .30, t - 26); c.lineTo(wide * .30, t - 26); c.quadraticCurveTo(e * .6, t, e, t + 6); c.lineTo(e - 8, t + 14); c.lineTo(-e + 8, t + 14); c.fill()
  }
  c.fillStyle = roof; c.beginPath(); c.moveTo(-44, -284); c.lineTo(0, -322); c.lineTo(44, -284); c.fill(); c.fillStyle = '#ffce3a'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 24, -300, 5, 12, k * .5, 0, 7); c.fill() }
  c.restore()
}
const bamboo = (c, x, y, high, thick, tone, lean = 0) => {
  c.save(); c.translate(x, y); c.rotate(lean); c.fillStyle = tone; c.fillRect(-thick / 2, -high, thick, high); c.fillStyle = 'rgba(0,0,0,.35)'; for (let q = 40; q < high; q += 62) c.fillRect(-thick / 2 - 1.5, -q, thick + 3, 4)
  c.fillStyle = tone; for (let q = 100, i = 0; q < high; q += 62, i++) for (const k of [-1, 1]) if ((i + (k > 0)) % 2) { c.beginPath(); c.ellipse(k * 30, -q - 8, 30, 6, k * -.35, 0, 7); c.fill(); c.beginPath(); c.ellipse(k * 24, -q + 9, 24, 5, k * .3, 0, 7); c.fill() }
  c.restore()
}
const roofs = (c, y, pan, tone, tile) => { for (let i = -1; i < 5; i++) { const x = i * 230 - pan % 230; c.fillStyle = tone; c.beginPath(); c.moveTo(x - 18, y + 46); c.quadraticCurveTo(x + 34, y + 38, x + 62, y); c.lineTo(x + 158, y); c.quadraticCurveTo(x + 186, y + 38, x + 238, y + 46); c.lineTo(x + 238, h); c.lineTo(x - 18, h); c.fill(); c.fillStyle = tile; c.fillRect(x + 56, y - 5, 108, 9); for (let q = 0; q < 6; q++) c.fillRect(x + 66 + q * 17, y + 8, 5, 30) } }
const flash = (c, time) => { const t = time * .7 % 1; if (t < .07) { c.fillStyle = 'rgba(220,230,255,' + (.75 - t * 10) + ')'; c.fillRect(0, 0, w, h) } }

const back = backs((c, kind) => {
  wash(c, h, { rest: ['#070a24', '#131a4c', '#2c2c74', '#5a4a92'], heat: ['#1a0208', '#5a0812', '#b81c1e', '#ff8a3a'], sure: ['#160a3a', '#4a1a7a', '#a8306a', '#ffd46a'], dojo: ['#06081c', '#101a40', '#28406a', '#4a6a7a'], storm: ['#05060f', '#10142c', '#1e2646', '#343c5e'] }[kind])
  if (kind === 'storm') { for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(' + (i % 2 ? '66,72,108' : '24,28,52') + ',.34)'; c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 30) * h * .36, 90 + rnd(i + 7) * 80, 26 + rnd(i + 3) * 24, 0, 0, 7); c.fill() } return }
  if (kind === 'sure') return rays(c, w / 2, h * .5, 26, 'rgba(255,226,140,.20)', 'rgba(140,90,255,.18)')
  for (let i = 0; i < 80; i++) { c.fillStyle = 'rgba(230,236,255,' + (.2 + rnd(i) * .6) + ')'; c.fillRect(rnd(i + 7) * w, rnd(i + 77) * h * .6, 2, 2) }
  if (kind === 'heat') { rays(c, w / 2, h * .42, 30, 'rgba(255,190,90,.14)', 'rgba(60,0,10,.18)'); moon(c, w / 2, h * .42, 130, '#ffb08a', '#f0482a') } else moon(c, w * (kind === 'dojo' ? .5 : .72), h * .30, kind === 'dojo' ? 108 : 74)
  if (kind === 'dojo') {
    c.fillStyle = '#0c1a26'; c.fillRect(0, h * .80, w, h * .2)
    for (let i = 0; i < 120; i++) { const x = rnd(i) * w; c.strokeStyle = i % 3 ? '#1c3a40' : '#34585a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, h * .86); c.quadraticCurveTo(x + 5, h * .78, x + 16 + rnd(i + 3) * 12, h * (.70 + rnd(i + 9) * .08)); c.stroke() }
    return
  }
  keep(c, w * .24, h * .93, .86, kind === 'heat' ? '#4a1420' : '#2a3052', '#0a0c1c')
  for (const [x, t] of [[.02, .03], [.90, -.04], [.97, .02]]) bamboo(c, w * x, h * 1.02, h * .98, 15, kind === 'heat' ? '#2a0a10' : '#0e2a30', t)
  c.fillStyle = kind === 'heat' ? '#1a0408' : '#080c22'; c.fillRect(0, h * .90, w, h * .1)
})

// Three targets, and the last star flies slowly.
function throwing(n, k, done, hit) {
  return (c, time) => {
    const end = done ? ease(clamp((done - 1) * 2)) : 0, target = (x, y, r, struck, text) => { for (const [q, f] of [[1, '#6a4424'], [.94, '#f4ead2'], [.70, '#c21a26'], [.46, '#f4ead2'], [.24, '#c21a26']]) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r * q, 0, 7); c.fill() } if (text) numeral(c, text, x, y, r * .9); if (struck) star(c, x + 4, y - 3, r * .46, .3, '#c8d4ea', '#07070d') }
    const flight = [clamp(k / .22), clamp((k - .26) / .22), clamp((k - .54) / .46)], spots = [[w * .46, h * .30, 48], [w * .84, h * .28, 48], [w * .66, h * .58, 92]], from = [w * .20, h * .62]
    spots.forEach(([x, y, r], i) => { c.strokeStyle = '#3a2414'; c.lineWidth = 12; c.beginPath(); c.moveTo(x - r * .5, y + r * .7); c.lineTo(x - r * .8, h); c.moveTo(x + r * .5, y + r * .7); c.lineTo(x + r * .8, h); c.stroke(); target(x, y, r, i < 2 && flight[i] === 1, i === 2 ? n : 0) })
    spots.forEach(([x, y], i) => {
      if (done && i === 2 || flight[i] <= 0 || i < 2 && flight[i] >= 1) return
      const t = i === 2 ? .94 * ease(flight[i]) : flight[i], sx = from[0] + (x - from[0]) * t, sy = from[1] + (y - from[1]) * t - 70 * Math.sin(t * 3.14)
      c.strokeStyle = 'rgba(190,214,255,.4)'; c.lineWidth = 9; c.beginPath(); c.moveTo(sx - 74 * (1 - t * .4), sy + 24); c.lineTo(sx, sy); c.stroke()
      star(c, sx, sy, i === 2 ? 34 + 14 * t : 28, time * 22, '#dfe8ff', '#1a2050')
    })
    if (done) { const [x, y] = spots[2]; if (hit) { rays(c, x, y, 24, 'rgba(255,240,170,.55)', 'rgba(255,120,60,.3)', 420 * end); numeral(c, n, x + (w / 2 - x) * end, y - h * .08 * end, 82 + 160 * end); star(c, x + 60, y - 62, 44, .4, '#dfe8ff', '#1a2050') } else { star(c, x - 90 - 160 * end, y - 60 - 100 * end + 380 * end * end, 38, time * 25, '#dfe8ff', '#1a2050'); outlined(c, 'カキン！', x - 90, h * .28, 58, '#ffffff', '#1c2c66') } }
    cat(c, w * .13, h * .62, 1.2, { mood: done ? hit ? 1 : 2 : 0, wave: Math.sin(time * 8) })
  }
}
// They stand, they wait, they run; then it is over at once.
function duel(n, k, done, hit) {
  return (c, time) => {
    const wait = clamp(k / .78), run = clamp((k - .80) / .20), after = done ? clamp((done - 1) * 1.6) : 0, ax = w * (.22 + .60 * ease(done ? 1 : run)), bx = w * (.78 - .60 * ease(done ? 1 : run)), y = h * .60
    for (let i = 0; i < 22; i++) { const t = (time * (.2 + rnd(i) * .2) + rnd(i + 9)) % 1; c.save(); c.translate(w * (1.1 - 1.3 * t), h * (rnd(i + 4) * .8 + .1 * Math.sin(time * 3 + i))); c.rotate(time * 3 + i); c.fillStyle = i % 2 ? '#e8a0b4' : '#c8586a'; c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, 7); c.fill(); c.restore() }
    const blade = (x, flip, swing) => { c.save(); c.translate(x + flip * 56, y + 34); c.scale(flip, 1); c.rotate(swing); c.fillStyle = '#1a0e0c'; c.fillRect(-6, -4, 30, 9); c.fillStyle = '#d8a52e'; c.fillRect(22, -9, 6, 19); const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#fff'); g.addColorStop(1, '#8a9ac0'); c.fillStyle = g; c.beginPath(); c.moveTo(28, -4); c.quadraticCurveTo(100, -12, 156, -30); c.quadraticCurveTo(104, 0, 28, 5); c.fill(); c.restore() }
    const lose = done && !hit, win = done && hit
    kitty(c, bx, y + (win ? 40 * after : 0), 1.25, { mood: win ? 2 : lose ? 1 : 0, wave: Math.sin(time * 7), turn: win ? -.5 * after : 0 }, badger); if (!win) blade(bx, -1, done ? .5 : -.5 + .05 * Math.sin(time * 5))
    cat(c, ax, y + (lose ? 40 * after : 0), 1.25, { mood: lose ? 2 : win ? 1 : 0, wave: Math.sin(time * 9), turn: lose ? .4 * after : 0 }); if (!lose) blade(ax, 1, done ? .5 : -.45 + .05 * Math.sin(time * 5 + 1))
    if (!done) {
      if (run > 0) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; for (let i = 0; i < 16; i++) { const q = h * rnd(i + 2); c.beginPath(); c.moveTo(w * rnd(i) * .5, q); c.lineTo(w * (.5 + rnd(i + 5) * .5), q); c.stroke() } }
      // Narrow bands close in on the eyes.
      const band = h * .16 * ease(wait); c.fillStyle = '#04050c'; c.fillRect(0, 0, w, band * .55); c.fillRect(0, h - band * .3, w, band * .3)
      numeral(c, n, w / 2, h * .32 + 6 * Math.sin(time * 3), 104)
    } else {
      if (after < .35) { c.fillStyle = 'rgba(255,255,255,' + (1 - after * 2.8) + ')'; c.fillRect(0, 0, w, h) }
      c.strokeStyle = win ? '#ffe27a' : '#a8c0ff'; c.lineWidth = 16 * (1 - after) + 2; c.beginPath(); c.moveTo(w * .06, h * .74); c.quadraticCurveTo(w * .5, h * .46, w * .94, h * .22); c.stroke()
      if (win) { rays(c, w / 2, h * .38, 24, 'rgba(255,230,150,.40)', 'rgba(255,90,60,.22)', 440 * after); numeral(c, n, w / 2, h * .38, 110 + 140 * after) } else { c.globalAlpha = 1 - after * .7; numeral(c, n, w / 2, h * .32 + 190 * after, 90); c.globalAlpha = 1 }
    }
  }
}
// The long one: over the roofs in the rain, up the wall, past the lamp, and the leap for the scroll.
function storm(n, k, done, hit) {
  return (c, time) => {
    const part = done ? 3 : Math.min(3, Math.floor(k / .25)), t = done ? 1 : (k - part * .25) / .25, end = done ? ease(clamp((done - 1) * 1.6)) : 0
    if (part === 0) {
      const pan = time * 330; keep(c, w * (.86 - .14 * t), h * .84, .62 + .12 * t); roofs(c, h * .70, pan * .45, '#10142c', '#1e2444'); roofs(c, h * .84, pan, '#0a0c1e', '#2a3258')
      const hop = Math.abs(Math.sin(time * 4.2)); cat(c, w * .34, h * .60 - 70 * hop, .95, { wave: Math.sin(time * 12), turn: .14 })
    } else if (part === 1) {
      // The wall of stones slides down, the rope leads up.
      const pan = t * 520; for (let j = -1; j < 7; j++) for (let i = -1; i < 7; i++) { c.fillStyle = ['#2a3050', '#343c60', '#232842'][(i * 5 + j * 3 + 30 + Math.floor(pan / 84) * 3) % 3]; round(c, i * 118 + (j + Math.floor(pan / 84)) % 2 * 58 + 3, j * 84 + pan % 84 + 3, 112, 78, 16); c.fill() }
      c.strokeStyle = '#d8b070'; c.lineWidth = 7; c.beginPath(); c.moveTo(w * .56, -5); c.quadraticCurveTo(w * (.53 + .02 * Math.sin(time * 3)), h * .5, w * .52, h + 5); c.stroke()
      cat(c, w * .53 + 7 * Math.sin(time * 6), h * .56, 1.1, { mood: 1, wave: Math.sin(time * 6), turn: .08 * Math.sin(time * 6) })
    } else if (part === 2) {
      // Inside: the badger with a lamp walks by, the cat hangs from the beam.
      wash(c, h, ['#1a100c', '#38241a', '#4a3020', '#2a1a10']); c.fillStyle = '#1a0e08'; c.fillRect(0, h * .10, w, 26); for (const x of [.12, .5, .88]) c.fillRect(w * x - 12, 0, 24, h)
      for (const x of [.16, .54]) { c.fillStyle = '#d8c8a0'; c.globalAlpha = .34; c.fillRect(w * x, h * .24, w * .30, h * .56); c.globalAlpha = 1; c.strokeStyle = '#1a0e08'; c.lineWidth = 5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * (x + i * .075), h * .24); c.lineTo(w * (x + i * .075), h * .80); c.stroke() } }
      c.fillStyle = '#1a0e08'; c.fillRect(0, h * .84, w, h * .16)
      const bx = w * (1.15 - 1.35 * t); const g = c.createRadialGradient(bx - 70, h * .66, 10, bx - 70, h * .66, 210); g.addColorStop(0, 'rgba(255,214,120,.8)'); g.addColorStop(1, 'rgba(255,190,80,0)')
      kitty(c, bx, h * .60, 1.1, { wave: Math.sin(time * 5) }, badger); c.fillStyle = '#ffdc8a'; c.beginPath(); c.ellipse(bx - 72, h * .68, 20, 27, 0, 0, 7); c.fill(); c.fillStyle = g; c.fillRect(bx - 290, h * .2, 440, h * .8)
      c.save(); c.translate(w * .40, h * .30); c.rotate(Math.PI); c.scale(.72, .72); cat(c, 0, 0, 1, { wave: Math.sin(time * 4) }); c.restore()
    } else {
      // On the ridge: the scroll at the tip, the leap in slow motion.
      moon(c, w * .5, h * .40, 124); c.fillStyle = '#0a0c1e'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * .06, h * .74); c.quadraticCurveTo(w * .30, h * .72, w * .36, h * .86); c.lineTo(w * .40, h); c.fill(); c.beginPath(); c.moveTo(w, h); c.lineTo(w * .96, h * .60); c.quadraticCurveTo(w * .72, h * .60, w * .66, h * .78); c.lineTo(w * .62, h); c.fill()
      const j = done ? 1 : ease(t), x = w * (.20 + .50 * j), y = h * (.58 - .30 * Math.sin(j * 2.2)), sx = w * .80, sy = h * .40
      if (!(done && hit)) { c.save(); c.translate(sx, sy); c.rotate(-.2 + .06 * Math.sin(time * 3)); c.fillStyle = '#f4ead2'; c.fillRect(-46, -38, 92, 76); c.fillStyle = '#c21a26'; for (const q of [-52, 44]) { round(c, q - 2, -46, 13, 92, 5); c.fill() } numeral(c, n, 0, 2, 64); c.restore() }
      for (let i = 3; i > 0 && !done; i--) { c.globalAlpha = .14 * (4 - i); const q = Math.max(0, j - i * .06); cat(c, w * (.20 + .50 * q), h * (.58 - .30 * Math.sin(q * 2.2)), 1, { wave: 0, turn: .2 }); c.globalAlpha = 1 }
      if (done && hit) { rays(c, w / 2, h * .42, 26, 'rgba(255,236,160,.5)', 'rgba(150,110,255,.28)', 460 * end); numeral(c, n, w / 2, h * .36, 90 + 150 * end); cat(c, w * .5, h * (.60 + .06 * end), 1.05, { mood: 1, wave: Math.sin(time * 9) }) }
      else cat(c, x - 40 * end, y + h * .7 * end * end, 1, { mood: done ? 2 : 0, wave: Math.sin(time * 7), turn: .2 + end * 1.4 })
      if (done && !hit) for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(200,206,226,' + .5 * (1 - end * .5) + ')'; c.beginPath(); c.arc(w * .64 + (rnd(i) - .5) * 200 * end, h * .52 + (rnd(i + 5) - .5) * 150 * end, 20 + 46 * end, 0, 7); c.fill() }
    }
    if (part !== 2) { c.strokeStyle = 'rgba(190,206,246,.42)'; c.lineWidth = 2.4; for (let i = 0; i < 60; i++) { const y = (rnd(i) * h + time * (900 + 400 * rnd(i + 5))) % h, x = (rnd(i + 90) * (w + 100) - y * .16 + 60) % (w + 40); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 38); c.stroke() } if (!done) flash(c, time) }
    if (!done && t < .6) outlined(c, ['嵐の城へ 走れ！', '石垣を のぼれ！', '見つかるな…', '巻物に とびつけ！'][part], w / 2, h * .15, 58, '#fff2b8', '#5a0612')
    if (done && !hit) outlined(c, 'ここは 退くでござる…', w / 2, h * .15, 50, '#dfe8ff', '#1c2c66')
  }
}

// The painted board: the night, a dim moon behind the keep, bamboo on the flanks.
const board = () => canvas(1024, 1024, (c, s) => {
  const m = s / 420, X = v => (v + 210) * m, Y = v => (210 - v) * m
  wash(c, s, ['#060922', '#0e1440', '#1a1c4e', '#0c0e26'], [0, .42, .76, 1])
  for (let i = 0; i < 130; i++) { c.fillStyle = 'rgba(210,220,255,' + (.12 + rnd(i) * .34) + ')'; c.beginPath(); c.arc(rnd(i + 7) * s, rnd(i + 77) * s * .6, 1 + rnd(i + 2) * 2, 0, 7); c.fill() }
  c.save(); c.globalAlpha = .42; moon(c, X(-128), Y(98), 128, '#e8dcb0', '#b8a064'); c.restore()
  // seigaiha of clouds in thin silver lines
  c.strokeStyle = 'rgba(170,186,240,.17)'; c.lineWidth = 3
  for (const [x, y] of [[140, 130], [176, 84], [120, 60], [-168, 28], [-120, 168], [66, 186]]) for (let q = 1; q < 5; q++) { c.beginPath(); c.arc(X(x), Y(y), q * 17, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(X(x + 20), Y(y - 7), q * 13, Math.PI, 0); c.stroke() }
  c.save(); c.globalAlpha = .75
  for (const [x, t, k] of [[-196, .02, 18], [-172, .05, 13], [196, -.02, 18], [168, -.05, 13]]) bamboo(c, X(x), Y(-190), 640, k, '#173a44', t)
  c.restore()
  // roofs of the town along the foot, a few windows lit
  for (const [y, tone, tile, off] of [[-112, '#12163a', '#232a5c', 40], [-150, '#0a0d26', '#2a3268', 150]]) for (let i = -1; i < 6; i++) { const x = i * 236 - off; c.fillStyle = tone; c.beginPath(); c.moveTo(x - 18, Y(y) + 46); c.quadraticCurveTo(x + 34, Y(y) + 38, x + 62, Y(y)); c.lineTo(x + 158, Y(y)); c.quadraticCurveTo(x + 186, Y(y) + 38, x + 238, Y(y) + 46); c.lineTo(x + 238, s); c.lineTo(x - 18, s); c.fill(); c.fillStyle = tile; c.fillRect(x + 56, Y(y) - 5, 108, 7); c.fillStyle = 'rgba(255,206,110,.42)'; c.fillRect(x + 92, Y(y) + 62, 15, 19); c.fillRect(x + 114, Y(y) + 62, 15, 19) }
  const edge = c.createRadialGradient(s / 2, s / 2, s * .38, s / 2, s / 2, s * .5); edge.addColorStop(0, 'rgba(2,2,12,0)'); edge.addColorStop(1, 'rgba(2,2,12,.6)'); c.fillStyle = edge; c.fillRect(0, 0, s, s)
}, true)

export const ninja = {
  id: 'ninja', board, back, numeral, hero: cat,
  scenes: { star: { title: '手裏剣の的', kind: 'heat', draw: throwing }, duel: { title: '月下の一騎打ち', kind: 'dojo', draw: duel }, storm: { title: '嵐の城 潜入', kind: 'storm', draw: storm } },
  steps: ['足音を消して…', '屋根から屋根へ…', '忍び文を読む…', '煙玉を投げた！', '月が満ちた！'],
  herd: (c, x, y, i, time) => i % 3 ? cat(c, x, y - 16 * Math.abs(Math.sin(time * 10 + i)), .55, { wave: Math.sin(time * 14 + i), turn: .16 }) : star(c, x, y, 40, time * 20, '#dfe8ff', '#1a2050'),
  cheer: (c, time) => { for (let i = 0; i < 16; i++) { const t = (time * (.3 + rnd(i) * .3) + rnd(i + 5)) % 1; star(c, w * rnd(i + 2), h * (1.1 - 1.2 * t), 12 + 18 * rnd(i + 8), time * 5 + i, i % 2 ? '#ffe27a' : '#dfe8ff') } },
  idle: (c, time) => cat(c, w / 2, h * .62, 1.9, { wave: Math.sin(time * 3) }),
  ink: ['#ffe27a', '#5a0612'], low: ['#ffffff', '#1c1c66'], rush: ['#fff2b8', '#5a1aa0cc'], calm: ['#ffffff', '#1c3a9ccc'],
}
