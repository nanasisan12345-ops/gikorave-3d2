// What the screen of ネコ夏祭り shows at every moment: turning figures, the two great chances
// (a goldfish to be scooped, a rocket that has to open), the rounds and the rush.
import { inRound } from './pachinko.js'
import { firework, goldfish, lantern, matsuriCat, numeral, outlined, size } from './pachinko-screen.js'

const { w, h } = size, clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t)
const label = (c, text, x, y, n, fill, back) => {
  c.font = '900 ' + n + 'px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'
  const wide = c.measureText(text).width + n * 1.1
  c.fillStyle = back
  c.beginPath(); c.roundRect(x - wide / 2, y - n * .78, wide, n * 1.56, n * .5); c.fill()
  c.strokeStyle = '#ffe6a8'; c.lineWidth = 3; c.stroke()
  c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + n * .05)
}
const strip = state => c => {
  if (state.hot) label(c, 'お祭りラッシュ　' + state.chain + '連', w / 2, 40, 40, '#fff3b0', '#c4141ccc')
  else if (state.help) label(c, '夏祭りタイム　あと' + state.help + '回', w / 2, 40, 40, '#ffffff', '#1c56b8cc')
}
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
    c.translate(fx, fy); c.scale(1, 1)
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
const party = (state, text, low) => (c, time) => {
  for (let i = 0; i < 5; i++) { const t = (time * .55 + i * .2) % 1; firework(c, w * [.14, .86, .5, .28, .72][i], h * [.28, .24, .16, .5, .46][i], 110, [12, 40, 28, 350, 48][i], 26, ease(t), i, 1 - t * t) }
  for (let i = 0; i < 8; i++) lantern(c, w * (i + .5) / 8, 26 + 9 * Math.sin(time * 2 + i), 21, '#d8261e', 1, '')
  matsuriCat(c, w / 2, h * .53 + 10 * Math.abs(Math.sin(time * 6)), 1.9, { mood: 1, wave: Math.sin(time * 9) })
  outlined(c, text, w / 2, h * .20, 98)
  if (low) outlined(c, low, w / 2, h * .87, 80, '#ffffff', '#1c2c66')
}
// One picture out of the state of the machine; t: seconds since the figures began to turn.
export function festival({ state, turn, times, t, cheer, idle, opening, won, push }) {
  const holds = state.holds.map(v => v.tone), over = strip(state), kind = state.hot ? 'heat' : 'rest'
  if (turn) {
    const [a, b, d] = times.stops, [x, y, z] = turn.stops, open = turn.reach && t > times.call && t < d
    const wheel = (i, stop, n) => t >= stop ? { at: n, big: turn.hit && t > d ? 1 + .10 * Math.abs(Math.sin(t * 9)) : 1, shake: false } : { spin: i === 2 && open ? t * 2.4 : t * 13 + i * 2.3, fast: i === 2 && open ? 0 : 1 }
    const numbers = [wheel(0, a, x), wheel(1, b, y), wheel(2, d, z)]
    if (times.scene && t > times.scene) {
      const k = clamp((t - times.scene) / (d - .5 - times.scene)), done = t > d - .5 ? 1 + t - (d - .5) : 0
      if (t < d) numbers[2] = { spin: t * 9, fast: 1 }
      return { kind: turn.reach === 'fish' ? 'pool' : 'heat', numbers: done && turn.hit && t > d ? null : [numbers[0], numbers[1]], small: true, scene: (turn.reach === 'fish' ? fishing : rocket)(x, k, done, turn.hit), holds,
        over: c => { over(c); if (t < times.scene + 1.9) { outlined(c, turn.reach === 'fish' ? '金魚すくい' : '花火', w / 2, h * .40, 112); outlined(c, 'チャンス！', w / 2, h * .68, 112) } else if (turn.hit && t > d) outlined(c, '大当たり！', w / 2, h * .80, 124); else if (push) outlined(c, '押せ！', w / 2, h * .80, 104, '#ffffff', '#c4141c') } }
    }
    return { kind: open ? 'heat' : kind, numbers, holds, over: c => { over(c); if (open) outlined(c, 'リーチ', w / 2, h * .13, 84); if (turn.hit && t > d) outlined(c, '大当たり！', w / 2, h * .82, 124) } }
  }
  if (state.round) {
    const { left, of, count } = state.round
    if (opening && left === of && !count) return { kind: 'sure', scene: party(state, '大当たり！', of + 'ラウンド') }
    return { kind: 'sure', scene: party(state, 'ラウンド ' + (of - left + 1) + ' / ' + of, '＋' + won.toLocaleString('ja-JP') + '玉'), over: c => { for (let i = 0; i < inRound; i++) { c.beginPath(); c.arc(w / 2 + (i - (inRound - 1) / 2) * 48, h * .70, 17, 0, 7); c.fillStyle = i < count ? '#ffd447' : '#2a0c1ecc'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff6dc'; c.stroke() } } }
  }
  if (cheer) return { kind: state.hot ? 'heat' : 'sure', scene: party(state, state.hot ? 'お祭りラッシュ！' : '夏祭りタイム', '＋' + won.toLocaleString('ja-JP') + '玉') }
  if (idle > 9 && !state.hot && !state.help) return { kind: 'rest', scene: (c, time) => { matsuriCat(c, w / 2, h * .60, 2.0, { wave: Math.sin(time * 3), scoop: .1 * Math.sin(time * 2.2) }); outlined(c, 'ネコ夏祭り', w / 2, h * .20, 104); if (time % 1.6 < 1.1) outlined(c, '「打つ」でスタート', w / 2, h * .90, 58, '#ffffff', '#7a1420') } }
  const at = state.shown ?? [7, 7, 3]
  return { kind, numbers: at.map(n => ({ at: n })), holds, over }
}
