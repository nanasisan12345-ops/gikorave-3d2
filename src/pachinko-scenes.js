// What the screen of a pachinko machine shows at every moment: turning figures, the signs on the
// way, the long pictures, the rounds and the rush. The course is the same for all three, what is
// drawn comes from pachinko-festival.js, -sweets.js and -ninja.js.
import { once } from './pachinko.js'
import { festival } from './pachinko-festival.js'
import { sweets } from './pachinko-sweets.js'
import { ninja } from './pachinko-ninja.js'
import { outlined, size } from './pachinko-screen.js'

export const looks = [festival, sweets, ninja]
const { w, h } = size, clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t)
const label = (c, text, x, y, n, fill, back) => {
  c.font = '900 ' + n + 'px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'
  const wide = c.measureText(text).width + n * 1.1
  c.fillStyle = back
  c.beginPath(); c.roundRect(x - wide / 2, y - n * .78, wide, n * 1.56, n * .5); c.fill()
  c.strokeStyle = '#ffe6a8'; c.lineWidth = 3; c.stroke()
  c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + n * .05)
}
const arrows = (c, time, h) => { for (let i = 0; i < 3; i++) { c.globalAlpha = .35 + .65 * Math.max(0, Math.sin(time * 7 - i * .9)); c.fillStyle = '#ffe27a'; c.strokeStyle = '#1a0a30'; c.lineWidth = 5; c.beginPath(); const x = w - 118 + i * 34, y = h - 34; c.moveTo(x, y - 20); c.lineTo(x + 24, y); c.lineTo(x, y + 20); c.closePath(); c.stroke(); c.fill() } c.globalAlpha = 1; outlined(c, '右打ち', w - 192, h - 34, 38, '#ffffff', '#5a1aa0') }
// How much the colour of a card promises: white, blue, green, red, gold.
const cards = [['#f4f0ea', '#4a4452'], ['#2a7ff0', '#ffffff'], ['#1c9a5a', '#ffffff'], ['#d81e2c', '#ffffff'], ['#ffc83a', '#5a1a08']]
const pace = (turn, times) => turn.reach ? [times.call + .35, Math.min(.66, (times.scene ? times.scene - times.call - .5 : 3.6) / turn.steps)] : [.35, .8]
export const stepAt = (turn, times, t) => {
  if (!turn.steps) return 0
  const [from, each] = pace(turn, times)
  return t < from || t > from + each * turn.steps + (turn.reach ? 0 : .3) ? 0 : Math.min(turn.steps, 1 + Math.floor((t - from) / each))
}
function card(style, i, k) {
  const [back, ink] = cards[i - 1]
  return (c, time) => {
    const slide = (1 - ease(clamp(k * 5))) * w, y = h * .50
    c.save(); c.translate(slide, 0)
    c.fillStyle = '#0a0612cc'; c.beginPath(); c.moveTo(-20, y - 96); c.lineTo(w + 20, y - 122); c.lineTo(w + 20, y + 96); c.lineTo(-20, y + 122); c.fill()
    c.fillStyle = back; c.beginPath(); c.moveTo(-20, y - 84); c.lineTo(w + 20, y - 110); c.lineTo(w + 20, y + 84); c.lineTo(-20, y + 110); c.fill()
    c.save(); c.clip(); style.hero(c, w * .15, y + 2, 1.35, { mood: i > 3 ? 1 : 0, wave: Math.sin(time * 9) }); c.restore()
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + (i > 3 ? 64 : 54) + 'px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'; c.fillText(style.steps[i - 1], w * .62, y - 4, w * .66)
    c.font = '900 24px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'; c.fillText('STEP ' + i, w * .62, y - 62, w * .6)
    c.restore()
  }
}
const herd = (style, k) => (c, time) => { for (let i = 0; i < 26; i++) { const x = w * (-.25 + 1.9 * k - .018 * i - .20 * ((i * 7) % 5) / 5 + .3), y = h * (.12 + .78 * ((i * 37) % 26) / 26); if (x > -90 && x < w + 90) style.herd(c, x, y, i, time) } }
const party = (style, text, low, mood = 1) => (c, time) => {
  style.cheer(c, time)
  style.hero(c, w / 2, h * .53 + 10 * Math.abs(Math.sin(time * 6)), 1.75, { mood, wave: Math.sin(time * 9) })
  outlined(c, text, w / 2, h * .20, 98, ...style.ink)
  if (low) outlined(c, low, w / 2, h * .87, 80, ...style.low)
}
// One picture out of the state of the machine; t: seconds since the figures began to turn.
export function pictureOf(style, model, { state, turn, times, t, cheer, idle, opening, won, right }) {
  const holds = state.holds.map(v => v.tone), kind = state.hot ? 'heat' : 'rest'
  const over = (c, time) => {
    if (state.hot) label(c, model.rush + (model.st ? '　のこり' + state.st + '回' : '　' + state.chain + '連'), w / 2, 40, 38, ...style.rush)
    else if (state.help) label(c, model.calm + '　あと' + state.help + '回', w / 2, 40, 38, ...style.calm)
    if (right) arrows(c, time, h)
  }
  if (turn) {
    const [a, b, d] = times.stops, [x, y, z] = turn.stops, u = t - times.from
    // The figures stop, and start once more.
    if (u < 0) {
      const lap = Math.floor(t / once), v = t - lap * once, near = [x, x, (x + lap + 1) % 7 + 1], stop = i => v > [.75, 1.1, 1.5][i] ? { at: near[i], shake: v > 2.15 } : { spin: v * 13 + i * 2.3, fast: 1 }
      return { kind, numbers: [stop(0), stop(1), stop(2)], holds: v > 1.7 ? null : holds, over: (c, time) => { over(c, time); if (v > 1.7) { outlined(c, 'もう一回！', w / 2, h * .82, 84, ...style.ink) } if (lap) label(c, lap + 1 + '回目', w * .13, h * .16, 34, '#ffffff', ['', '#1c56b8dd', '#1c8a4add', '#c4141cdd'][lap]) } }
    }
    const open = turn.reach && t > times.call && t < d
    const wheel = (i, stop, n) => t >= stop ? { at: n, big: turn.hit && t > d ? 1 + .10 * Math.abs(Math.sin(t * 9)) : 1, shake: false } : { spin: i === 2 && open ? t * 2.4 : t * 13 + i * 2.3, fast: i === 2 && open ? 0 : 1 }
    const numbers = [wheel(0, a, x), wheel(1, b, y), wheel(2, d, z)], step = stepAt(turn, times, t)
    if (times.scene && t > times.scene) {
      const k = clamp((t - times.scene) / (d - .5 - times.scene)), done = t > d - .5 ? 1 + t - (d - .5) : 0, s = style.scenes[turn.reach], name = t - times.scene
      if (t < d) numbers[2] = { spin: t * 9, fast: 1 }
      return { kind: s.kind, numbers: null, scene: s.draw(x, k, done, turn.hit), holds: null,
        over: (c, time) => {
          over(c, time)
          if (name < 1.7) { c.fillStyle = 'rgba(8,4,14,' + .62 * clamp((1.7 - name) * 4) + ')'; c.fillRect(0, h * .26, w, h * .48); outlined(c, s.title, w / 2, h * .43, 104, ...style.ink); outlined(c, turn.big === 3 ? '激アツ！！' : 'チャンス！', w / 2, h * .63, turn.big === 3 ? 84 : 66, ...style.low) }
          else if (turn.hit && t > d) outlined(c, '大当たり！', w / 2, h * .82, 124, ...style.ink)
        } }
    }
    const run = turn.herd ? u / 1.4 : -1, count = turn.again ?? 0
    return { kind: open ? 'heat' : kind, numbers, holds, over: (c, time) => {
      over(c, time)
      if (open && !step) outlined(c, 'リーチ', w / 2, h * .13, 84, ...style.ink)
      if (count) label(c, count + 1 + '回目', w * .13, h * .16, 34, '#ffffff', ['', '#1c56b8dd', '#1c8a4add', '#c4141cdd'][count])
      if (step) card(style, step, stepPart(turn, times, t))(c, time)
      if (run > 0 && run < 1) herd(style, run)(c, time)
      if (turn.hit && t > d) outlined(c, '大当たり！', w / 2, h * .82, 124, ...style.ink)
    } }
  }
  if (state.round) {
    const { left, of, count } = state.round, each = model.each
    if (opening && left === of && !count) return { kind: 'sure', scene: party(style, '大当たり！', of + 'ラウンド'), over: (c, time) => right && arrows(c, time, h * .50) }
    return { kind: 'sure', scene: party(style, 'ラウンド ' + (of - left + 1) + ' / ' + of, '＋' + won.toLocaleString('ja-JP') + '玉'), over: (c, time) => { if (right) arrows(c, time, h * .50); for (let i = 0; i < each; i++) { c.beginPath(); c.arc(w / 2 + (i - (each - 1) / 2) * 44, h * .70, 16, 0, 7); c.fillStyle = i < count ? '#ffd447' : '#2a0c1ecc'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff6dc'; c.stroke() } } }
  }
  if (cheer) return { kind: state.hot ? 'heat' : 'sure', scene: party(style, state.hot ? model.rush + '！' : model.calm, '＋' + won.toLocaleString('ja-JP') + '玉'), over: (c, time) => right && arrows(c, time, h * .50) }
  if (idle > 9 && !state.hot && !state.help) return { kind: 'rest', scene: (c, time) => { style.idle(c, time); outlined(c, model.name, w / 2, h * .20, model.name.length > 6 ? 84 : 104, ...style.ink); if (time % 1.6 < 1.1) outlined(c, '「打つ」でスタート', w / 2, h * .90, 58, ...style.low) } }
  return { kind, numbers: (state.shown ?? [7, 7, 3]).map(n => ({ at: n })), holds, over }
}
function stepPart(turn, times, t) {
  const [from, each] = pace(turn, times)
  return (t - from) / each % 1
}
