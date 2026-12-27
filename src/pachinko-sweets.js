// ネコの洋菓子店: a bright shop by day. The long pictures: cream puffs piled into a tower, a
// soufflé that has to rise over the line, and a cake from the bowl to the last candle.
import { canvas } from './art.js'
import { kitty } from './pachinko-kitty.js'
import { backs, numeralOf, outlined, rays, rnd, round, size, wash } from './pachinko-screen.js'

const { w, h } = size, clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), numeral = numeralOf('sweets')
const colors = ['#ff6a92', '#58d0b0', '#ffc64a', '#fff4e6', '#8ac6ff']
const disc = (c, x, y, a, b, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill() }

const cook = {
  fur: '#fff7e8', patch: '#e9b06a', ink: '#4a2618', coat: '#ffffff', coat2: '#ffffff', whisker: '#4a2618', eye: { white: '#4a2618', wide: 6.4, pupil: '#2a120c', slit: 5 },
  front(c) {
    c.fillStyle = '#ff7a9c'; c.beginPath(); c.moveTo(-20, 28); c.lineTo(20, 28); c.lineTo(9, 42); c.lineTo(-9, 42); c.fill()
    c.fillStyle = '#ffd9e2'; c.beginPath(); c.roundRect(-26, 56, 52, 34, 8); c.fill(); c.strokeStyle = '#ff7a9c'; c.lineWidth = 2.6; c.stroke()
    c.fillStyle = '#e2a23a'; for (const y of [48, 60]) for (const x of [-9, 9]) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill() }
  },
  hat(c, wave) {
    c.save(); c.translate(0, -48); c.rotate(.05 + wave * .02); c.fillStyle = '#fff'; c.strokeStyle = '#4a2618'; c.lineWidth = 4
    c.beginPath(); c.moveTo(-25, 2); c.lineTo(-27, -20); c.bezierCurveTo(-52, -24, -44, -58, -18, -50); c.bezierCurveTo(-10, -70, 14, -68, 18, -50); c.bezierCurveTo(46, -56, 50, -24, 27, -20); c.lineTo(25, 2); c.quadraticCurveTo(0, 8, -25, 2); c.closePath(); c.fill(); c.stroke()
    c.lineWidth = 2.4; for (const x of [-9, 9]) { c.beginPath(); c.moveTo(x, -20); c.lineTo(x * 1.1, -34); c.stroke() }
    c.fillStyle = '#ff5a82'; c.fillRect(-25, -10, 50, 8); c.restore()
  },
}
const chef = (c, x, y, s, o) => kitty(c, x, y, s, o, cook)

/* ------- sweets to draw */
function berry(c, x, y, r) {
  const g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r * 1.2); g.addColorStop(0, '#ff8a8a'); g.addColorStop(.5, '#f0263a'); g.addColorStop(1, '#a80c22')
  c.fillStyle = g; c.beginPath(); c.moveTo(x, y + r * 1.15); c.bezierCurveTo(x - r * 1.3, y + r * .2, x - r, y - r * .8, x, y - r * .62); c.bezierCurveTo(x + r, y - r * .8, x + r * 1.3, y + r * .2, x, y + r * 1.15); c.fill()
  c.fillStyle = '#ffe6a0'; for (const [a, b] of [[-.4, -.1], [.35, -.15], [0, .3], [-.3, .5], [.35, .45]]) { c.beginPath(); c.ellipse(x + a * r, y + b * r, r * .06, r * .1, 0, 0, 7); c.fill() }
  c.fillStyle = '#3f9e4a'; for (let i = -2; i < 3; i++) { c.beginPath(); c.ellipse(x + i * r * .26, y - r * .72, r * .13, r * .3, i * .5, 0, 7); c.fill() }
}
function puff(c, x, y, r) {
  const g = c.createRadialGradient(x - r * .3, y - r * .5, r * .1, x, y, r * 1.1); g.addColorStop(0, '#ffe0a0'); g.addColorStop(.55, '#e8a24a'); g.addColorStop(1, '#a8621e')
  c.fillStyle = g; c.beginPath(); c.moveTo(x - r, y + r * .3); c.bezierCurveTo(x - r * 1.15, y - r * .5, x - r * .55, y - r, x - r * .1, y - r * .78); c.bezierCurveTo(x + r * .4, y - r * 1.08, x + r * 1.15, y - r * .5, x + r, y + r * .3); c.bezierCurveTo(x + r * .8, y + r * .72, x - r * .8, y + r * .72, x - r, y + r * .3); c.fill()
  c.fillStyle = '#fffaf0'; c.beginPath(); for (let i = 0; i < 5; i++) c.ellipse(x + (i - 2) * r * .4, y + r * .26, r * .26, r * .17, 0, 0, 7); c.fill()
  c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) c.fillRect(x + (rnd(i) - .5) * r * 1.2, y - r * (.25 + rnd(i + 5) * .5), 2.6, 2.6)
}
function sprinkle(c, time, n = 40, fast = 60) {
  for (let i = 0; i < n; i++) {
    const x = (rnd(i) * w + 20 * Math.sin(time + i)) % w, y = (rnd(i + 40) * h + time * (fast + 50 * rnd(i + 9))) % (h + 30) - 15
    c.save(); c.translate(x, y); c.rotate(time * 2 + i); c.fillStyle = colors[i % 5]; round(c, -9, -3, 18, 6, 3); c.fill(); c.restore()
  }
}

const back = backs((c, kind) => {
  wash(c, h, { rest: ['#ffd9e4', '#ffeef0', '#d8f4ea', '#a8e2d0'], heat: ['#a8143c', '#e8386a', '#ff8a9c', '#ffd98a'], sure: ['#ff7aa2', '#ffb0b8', '#ffe2a0', '#fff6d8'], oven: ['#3a160c', '#5e2814', '#7a361a', '#4a1e10'], table: ['#5a1c34', '#8a2e4c', '#c85a6a', '#f0b08a'] }[kind])
  if (kind === 'rest') {
    // striped wallpaper, a shelf of cakes behind glass, a striped awning
    for (let i = 0; i < 24; i += 2) { c.fillStyle = 'rgba(255,255,255,.38)'; c.fillRect(i * w / 24, 0, w / 24, h * .66) }
    c.fillStyle = '#b9794a'; c.fillRect(0, h * .62, w, 13); c.fillStyle = '#8a5230'; c.fillRect(0, h * .62 + 13, w, 5)
    for (let i = 0; i < 9; i++) {
      const x = (i + .5) * w / 9, y = h * .62
      if (i % 3 === 0) { c.fillStyle = '#fff8ea'; round(c, x - 26, y - 34, 52, 34, 5); c.fill(); c.fillStyle = '#ff8aa8'; round(c, x - 26, y - 38, 52, 13, 5); c.fill(); berry(c, x, y - 45, 10) }
      else if (i % 3 === 1) { puff(c, x - 15, y - 15, 17); puff(c, x + 15, y - 15, 17); puff(c, x, y - 38, 17) }
      else { c.fillStyle = '#7a4222'; c.beginPath(); c.moveTo(x - 20, y); c.lineTo(x - 26, y - 25); c.lineTo(x + 26, y - 25); c.lineTo(x + 20, y); c.fill(); disc(c, x, y - 29, 28, 13, '#fff1d8'); disc(c, x, y - 40, 17, 11, '#fff8ea'); berry(c, x, y - 50, 8) }
    }
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, h * .655, w, h * .345); c.strokeStyle = '#7ad0b8'; c.lineWidth = 6; c.strokeRect(-9, h * .68, w + 18, h)
    for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#fff8f0' : '#ff7a9c'; c.beginPath(); const x = i * w / 14, q = w / 14; c.moveTo(x, 0); c.lineTo(x + q, 0); c.lineTo(x + q, 40); c.arc(x + q / 2, 40, q / 2, 0, Math.PI); c.fill() }
  } else if (kind === 'oven') {
    for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) { c.fillStyle = ['#8a4022', '#7a361c', '#944a2a'][(i * 7 + j * 3 + 21) % 3]; round(c, i * 88 + (j % 2) * 44 + 3, j * 54 + 3, 82, 48, 5); c.fill() }
  } else {
    rays(c, w / 2, h * .52, 28, kind === 'heat' ? 'rgba(255,240,200,.16)' : 'rgba(255,255,255,.34)', kind === 'heat' ? 'rgba(170,10,60,.16)' : 'rgba(255,150,180,.18)')
    if (kind === 'table') { c.fillStyle = '#7a4222'; c.fillRect(0, h * .80, w, h * .2); c.fillStyle = '#a8683a'; c.fillRect(0, h * .80, w, 9) }
    for (let i = 0; i < 26; i++) disc(c, rnd(i) * w, rnd(i + 60) * h, 4 + rnd(i + 3) * 7, 4 + rnd(i + 3) * 7, colors[i % 5] + '66')
  }
})

// Puffs fall one by one onto a tower that sways more and more; the last one carries the figure.
function tower(n, k, done, hit) {
  const spots = []
  for (let row = 0, y = 0; row < 5; row++, y++) for (let i = 0; i < 5 - row; i++) spots.push([(i - (4 - row) / 2) * 66, -row * 52])
  return (c, time) => {
    const base = h * .84, all = k * 14.6, lean = Math.sin(time * 3.2) * .02 * (1 + k * 3), fall = done ? ease(clamp((done - 1) * 1.6)) : 0
    c.fillStyle = '#fff8ea'; round(c, w * .5 - 210, base + 20, 420, 16, 8); c.fill(); c.fillStyle = '#c8587a'; c.fillRect(w * .5 - 34, base + 36, 68, 60)
    c.save(); c.translate(w / 2, base); c.rotate(done ? hit ? 0 : .22 * fall : lean)
    spots.forEach(([x, y], i) => {
      const t = done ? 1 : clamp(all - i), top = i === 14
      if (t <= 0) return
      const drop = (1 - ease(t)) * -330, away = done && !hit && i > 5 ? fall : 0
      c.save(); c.translate(x + away * (60 + i * 16), y - 12 + drop + away * away * 260); c.rotate(away * (i % 2 ? 2 : 3)); puff(c, 0, 0, top ? 44 : 36); if (top) numeral(c, n, 0, -4, 62 + (done && hit ? 34 * fall : 0)); c.restore()
    })
    c.restore()
    if (done && hit) sprinkle(c, time, 60, 220)
    chef(c, w * .13, h * .64, 1.25, { mood: done ? hit ? 1 : 2 : 0, wave: Math.sin(time * 8) })
  }
}
// The dough rises behind the window of the oven. Over the line and it wins.
function oven(n, k, done, hit) {
  return (c, time) => {
    const x = w * .56, y = h * .52, end = done ? ease(clamp((done - 1) * 1.8)) : 0, glow = .75 + .25 * Math.sin(time * 5)
    c.fillStyle = '#2a2026'; round(c, x - 212, y - 178, 424, 372, 26); c.fill(); c.strokeStyle = '#d8b070'; c.lineWidth = 9; c.stroke()
    c.save(); round(c, x - 172, y - 126, 344, 256, 18); c.clip()
    const g = c.createRadialGradient(x, y + 90, 20, x, y + 40, 280); g.addColorStop(0, 'rgba(255,196,80,' + glow + ')'); g.addColorStop(.6, '#c8501a'); g.addColorStop(1, '#4a1408'); c.fillStyle = g; c.fillRect(x - 180, y - 130, 360, 270)
    c.fillStyle = '#3a1a10'; for (let i = 0; i < 9; i++) c.fillRect(x - 172 + i * 42, y + 104, 8, 26); c.fillRect(x - 180, y + 98, 360, 8)
    // The line to be reached, and the soufflé with its trembling head.
    const line = y - 62, rise = done ? hit ? 176 + 44 * end : 158 - 104 * end : 18 + 146 * (ease(k) * .82 + k * .18) + 5 * Math.sin(time * 4)
    c.setLineDash([16, 12]); c.strokeStyle = '#fff3c0'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 172, line); c.lineTo(x + 172, line); c.stroke(); c.setLineDash([])
    const top = y + 60 - rise * .72
    const d = c.createLinearGradient(0, top - 30, 0, y + 60); d.addColorStop(0, '#fff0b0'); d.addColorStop(.3, '#f0b04a'); d.addColorStop(1, '#d88a2e'); c.fillStyle = d
    c.beginPath(); c.moveTo(x - 82, y + 62); c.lineTo(x - 84, top + 16); c.bezierCurveTo(x - 112, top - 8, x - 60, top - 34 - 4 * Math.sin(time * 6), x, top - 26); c.bezierCurveTo(x + 60, top - 38 + 4 * Math.sin(time * 6), x + 112, top - 8, x + 84, top + 16); c.lineTo(x + 82, y + 62); c.fill()
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 92, y + 34); c.lineTo(x + 92, y + 34); c.lineTo(x + 82, y + 98); c.lineTo(x - 82, y + 98); c.fill(); c.fillStyle = '#e8dcd4'; for (let i = -6; i < 7; i++) c.fillRect(x + i * 13 - 2, y + 42, 4, 52)
    if (!done || !hit) numeral(c, n, x, Math.min(y + 18, top + 36), 58)
    c.restore()
    c.fillStyle = '#d8b070'; round(c, x - 150, y + 146, 300, 15, 7); c.fill()
    // The thermometer.
    c.fillStyle = '#fff8ea'; round(c, x + 226, y - 120, 26, 250, 13); c.fill(); const t = done ? hit ? 1 : .5 : k; c.fillStyle = '#f0263a'; round(c, x + 232, y + 124 - 236 * t, 14, 236 * t, 7); c.fill()
    if (done && hit) { rays(c, x, y - 10, 22, 'rgba(255,244,190,.5)', 'rgba(255,190,90,.3)', 420 * end); numeral(c, n, x, y - 14, 90 + 150 * end); sprinkle(c, time, 60, 220) }
    chef(c, w * .12, h * .64, 1.2, { mood: done ? hit ? 1 : 2 : 0, wave: Math.sin(time * 8) })
  }
}
// The long one in four parts: bowl, sponge, cream, candles.
function cake(n, k, done, hit) {
  return (c, time) => {
    const x = w * .54, base = h * .82, end = done ? ease(clamp((done - 1) * 1.6)) : 0, part = done ? 3 : Math.min(3, Math.floor(k / .25)), t = done ? 1 : (k - part * .25) / .25
    if (part === 0) {
      // The whisk goes round, eggs and sugar fall in.
      for (let i = 0; i < 3; i++) { const q = clamp(t * 3.4 - i * .8); if (q > 0 && q < 1) { c.save(); c.translate(x - 90 + i * 90, h * (.10 + .42 * q * q)); c.rotate(q * 3); disc(c, 0, 0, 21, 27, i === 1 ? '#ffffff' : '#ffdcae'); c.restore() } }
      disc(c, x, base - 128, 150, 30, '#ffe9b0'); c.strokeStyle = '#fff8dc'; c.lineWidth = 7; for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(x, base - 128, 38 * i, 7.5 * i, 0, time * 8, time * 8 + 4.4); c.stroke() }
      const a = time * 8, px = x + 74 * Math.cos(a), py = base - 136 + 14 * Math.sin(a)
      c.strokeStyle = '#8a92a0'; c.lineWidth = 5; for (const q of [-20, -8, 8, 20]) { c.beginPath(); c.moveTo(px + 26, py - 128); c.quadraticCurveTo(px + q * 2, py - 58, px, py); c.stroke() } c.lineWidth = 17; c.strokeStyle = '#d8527a'; c.beginPath(); c.moveTo(px + 26, py - 128); c.lineTo(px + 60, py - 210); c.stroke()
      const g = c.createLinearGradient(x - 160, 0, x + 160, 0); g.addColorStop(0, '#58c8ac'); g.addColorStop(.35, '#c4f4e6'); g.addColorStop(1, '#2a9a80'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 160, base - 130); c.quadraticCurveTo(x - 146, base, x - 62, base); c.lineTo(x + 62, base); c.quadraticCurveTo(x + 146, base, x + 160, base - 130); c.quadraticCurveTo(x, base - 78, x - 160, base - 130); c.fill()
    } else {
      // Three floors, one after another; then cream runs down; then the candles.
      const floors = part === 1 ? t * 3.2 : 3, cream = part === 1 ? 0 : part === 2 ? t : 1
      disc(c, x, base + 4, 206, 17, '#fff8ea')
      for (const [i, [wide, high, y]] of [[340, 70, 0], [250, 62, 70], [164, 56, 132]].entries()) {
        const q = clamp(floors - i); if (!q) continue
        const top = base - y - high - (1 - ease(q)) * 260, tip = done && !hit && i === 2 ? end * 26 : 0
        c.save(); c.translate(tip, 0); c.rotate(tip * .002)
        c.fillStyle = '#d89a4e'; round(c, x - wide / 2, top, wide, high, 8); c.fill(); c.fillStyle = '#ffe2a8'; c.fillRect(x - wide / 2 + 4, top + high * .42, wide - 8, 9)
        const cover = clamp(cream * 3 - i * .9)
        if (cover > 0) {
          c.save(); c.beginPath(); c.rect(x - wide / 2 - 12, top - 20, (wide + 24) * cover, high + 30); c.clip()
          c.fillStyle = ['#fff6ec', '#ffc8d6', '#fff6ec'][i]; round(c, x - wide / 2 - 4, top - 5, wide + 8, high + 5, 9); c.fill()
          c.fillStyle = ['#ff7a9c', '#fff6ec', '#7a3a1c'][i]; c.beginPath(); c.moveTo(x - wide / 2 - 5, top - 6); for (let j = 0; j <= 24; j++) c.lineTo(x - wide / 2 - 5 + (wide + 10) * j / 24, top + 17 + 8 * Math.sin(j * 1.6)); c.lineTo(x + wide / 2 + 5, top - 6); c.fill()
          for (let j = 0; j < wide / 34 - 1; j++) i % 2 ? disc(c, x - wide / 2 + 20 + j * 34, top + high - 7, 11, 8, '#fff') : berry(c, x - wide / 2 + 20 + j * 34, top + high - 11, 10)
          c.restore()
        }
        c.restore()
      }
      if (part === 3) {
        const lit = done ? hit ? 7 : 7 * (1 - end * 2) : t * 6.6
        for (let i = 0; i < 7; i++) {
          const cx = x + (i - 3) * 21, top = base - 190
          c.fillStyle = colors[i % 3]; c.fillRect(cx - 4, top - 34, 8, 34)
          if (lit > i) { const f = 1 + .2 * Math.sin(time * 17 + i * 2), g = c.createRadialGradient(cx, top - 45, 1, cx, top - 45, 26); g.addColorStop(0, 'rgba(255,240,170,.95)'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(cx - 28, top - 74, 56, 56); c.fillStyle = '#ffb02a'; c.beginPath(); c.moveTo(cx, top - 60 * f); c.quadraticCurveTo(cx + 9, top - 42, cx, top - 35); c.quadraticCurveTo(cx - 9, top - 42, cx, top - 60 * f); c.fill() }
          else if (done && !hit) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, top - 36); c.quadraticCurveTo(cx + 12, top - 54, cx + 2 - end * 8, top - 78); c.stroke() }
        }
        if (!done || !hit) numeral(c, n, x, base - 40, 74)
        else { rays(c, x, h * .45, 24, 'rgba(255,250,200,.42)', 'rgba(255,170,190,.26)', 460 * end); numeral(c, n, x, h * .45, 90 + 170 * end); sprinkle(c, time, 80, 240) }
      }
    }
    chef(c, w * .12, h * .62, 1.25, { mood: done ? hit ? 1 : 2 : 0, wave: Math.sin(time * 8) })
    if (!done && t < .62) outlined(c, ['まずは生地づくり！', 'ふっくら焼けた！', 'クリームでおめかし', 'ろうそく ぜんぶ灯れ！'][part], w / 2, h * .13, 54, '#ffffff', '#c22a5a')
    if (done && !hit) outlined(c, '火が消えちゃった…', w / 2, h * .13, 54, '#ffffff', '#7a4a5a')
  }
}

// The painted board: chocolate and raspberry, darker than the nails.
const board = () => canvas(1024, 1024, (c, s) => {
  const m = s / 420, X = v => (v + 210) * m, Y = v => (210 - v) * m
  wash(c, s, ['#7c2447', '#64203c', '#46202a', '#331812'], [0, .4, .72, 1])
  // quilted like the inside of a chocolate box
  c.strokeStyle = 'rgba(255,190,205,.10)'; c.lineWidth = 3
  for (let i = -16; i < 34; i++) { c.beginPath(); c.moveTo(i * 62, 0); c.lineTo(i * 62 + s, s); c.stroke(); c.beginPath(); c.moveTo(i * 62, 0); c.lineTo(i * 62 - s, s); c.stroke() }
  for (let j = 0; j < 34; j++) for (let i = 0; i < 18; i++) disc(c, i * 62 + (j % 2) * 31, j * 31, 3.2, 3.2, 'rgba(255,214,190,.16)')
  // lace along the edge
  for (const [r, n, a] of [[197, 60, .20], [184, 60, .13]]) for (let i = 0; i < n; i++) { const q = i / n * 6.2832; c.strokeStyle = 'rgba(255,238,226,' + a + ')'; c.lineWidth = 3.4; c.beginPath(); c.arc(X(Math.cos(q) * r), Y(Math.sin(q) * r), 9.6 * m, 0, 7); c.stroke() }
  // sweets in the quiet corners, dimmed
  c.save(); c.globalAlpha = .55
  berry(c, X(-172), Y(-46), 30); berry(c, X(172), Y(-24), 30); puff(c, X(-160), Y(-140), 44); puff(c, X(160), Y(-140), 44); berry(c, X(-40), Y(188), 22); berry(c, X(40), Y(188), 22)
  c.restore()
  // chocolate that runs down from the edge at the foot
  c.fillStyle = 'rgba(28,10,6,.62)'; c.beginPath(); c.moveTo(0, s); c.lineTo(0, Y(-150)); for (let i = 0; i <= 40; i++) c.lineTo(i * s / 40, Y(-168) - 26 * Math.cos(i * .9) - 20 * Math.cos(i * .37)); c.lineTo(s, s); c.fill()
  const edge = c.createRadialGradient(s / 2, s / 2, s * .38, s / 2, s / 2, s * .5); edge.addColorStop(0, 'rgba(30,4,12,0)'); edge.addColorStop(1, 'rgba(30,4,12,.5)'); c.fillStyle = edge; c.fillRect(0, 0, s, s)
}, true)

export const sweets = {
  id: 'sweets', board, back, numeral, hero: chef,
  scenes: { puff: { title: 'シュークリームの塔', kind: 'table', draw: tower }, oven: { title: 'ふくらめスフレ', kind: 'oven', draw: oven }, cake: { title: '特製デコレーション', kind: 'table', draw: cake } },
  steps: ['粉をふるって…', 'たまごを割って…', 'よーく混ぜて…', 'オーブンへ！', 'あまい香りが！'],
  herd: (c, x, y, i, time) => { c.save(); c.translate(x, y); c.rotate(time * 7 + i); i % 3 === 0 ? berry(c, 0, 0, 30) : i % 3 === 1 ? puff(c, 0, 0, 34) : (disc(c, 0, 0, 34, 34, '#d89a4e'), disc(c, 0, 0, 30, 30, colors[i % 5]), disc(c, 0, 0, 11, 11, '#a8143c')); c.restore() },
  cheer: (c, time) => sprinkle(c, time, 70, 150),
  idle: (c, time) => chef(c, w / 2, h * .63, 1.8, { wave: Math.sin(time * 3) }),
  ink: ['#ffffff', '#d8245c'], low: ['#fff6d0', '#7a3a1c'], rush: ['#ffffff', '#e0386acc'], calm: ['#ffffff', '#e0386acc'],
}
