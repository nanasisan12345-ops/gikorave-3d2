// Helping out at a counter: three customers say what they would like, and the visitor
// puts the same things on the tray from memory. Every shop uses its own menu.
import { dress } from './money.js'
import { drawServing } from './serving.js'

const sizes = [2, 3, 5]
export function orderFor(items, size, random = Math.random) {
  const n = items.map(() => 0)
  for (let i = 0; i < size; i++) n[Math.floor(random() * items.length)]++
  return n
}
export const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i])
const coats = [['#fffdf8', '#f4a9bb'], ['#f2b66d', '#fff1d8'], ['#8f97ab', '#f4d7dc']]
function guest(c, x, y, [fur, ear], mood) {
  c.lineWidth = 6
  c.lineJoin = 'round'
  c.strokeStyle = '#2a2230'
  c.fillStyle = fur
  c.beginPath(); c.moveTo(x - 46, y + 128); c.quadraticCurveTo(x - 44, y + 52, x, y + 50); c.quadraticCurveTo(x + 44, y + 52, x + 46, y + 128); c.closePath(); c.fill(); c.stroke()
  c.beginPath(); c.moveTo(x - 74, y + 6); c.lineTo(x - 66, y - 74); c.lineTo(x - 26, y - 44); c.quadraticCurveTo(x, y - 50, x + 26, y - 44); c.lineTo(x + 66, y - 74); c.lineTo(x + 74, y + 6); c.quadraticCurveTo(x + 70, y + 58, x, y + 60); c.quadraticCurveTo(x - 70, y + 58, x - 74, y + 6); c.closePath(); c.fill(); c.stroke()
  c.fillStyle = ear
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 59, y - 54); c.lineTo(x + s * 60, y - 24); c.lineTo(x + s * 40, y - 40); c.fill() }
  c.lineWidth = 5
  c.lineCap = 'round'
  for (const s of [-1, 1]) {
    c.beginPath()
    if (mood === 'glad') c.arc(x + s * 28, y + 6, 9, Math.PI, 0)
    else c.ellipse(x + s * 28, y + 2, 4, 6, 0, 0, 7)
    c.stroke()
  }
  c.beginPath()
  if (mood === 'puzzled') { c.moveTo(x - 9, y + 28); c.quadraticCurveTo(x, y + 20, x + 9, y + 28) }
  else { c.moveTo(x - 12, y + 20); c.quadraticCurveTo(x - 6, y + 30, x, y + 21); c.quadraticCurveTo(x + 6, y + 30, x + 12, y + 20) }
  c.stroke()
}
export function helpShop({ name, items, panel, modal, paid }) {
  let round = 0, right = 0
  function dish(c, i, x, y, scale) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    drawServing(c, { kind: items[i][1], left: 3 }, 0, 0, 0)
    c.restore()
  }
  function serve() {
    const wish = orderFor(items, sizes[round]), tray = items.map(() => 0)
    let phase = 'say'
    panel(name + 'のお手伝い', '<div class="fair"><canvas id="helpView" width="640" height="400" role="img" aria-label="お客さんとお盆"></canvas><p id="helpNote" role="status"></p></div><div class="roomGrid" id="helpKeys"></div>')
    const view = document.getElementById('helpView'), c = view.getContext('2d'), note = document.getElementById('helpNote'), keys = document.getElementById('helpKeys')
    const line = n => items.flatMap(([title], i) => n[i] ? [title + ' ' + n[i] + 'つ'] : []).join('、')
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, 400)
      g.addColorStop(0, '#fbe3bb'); g.addColorStop(1, '#eeb98a')
      c.fillStyle = g; c.fillRect(0, 0, 640, 400)
      c.fillStyle = '#d98f5f'; for (let i = 0; i < 8; i++) c.fillRect(i * 80 + 38, 0, 4, 262)
      guest(c, 122, 128, coats[round], phase === 'say' || phase === 'wait' ? '' : phase)
      c.fillStyle = '#8b4c2d'; c.fillRect(0, 250, 640, 150)
      c.fillStyle = '#c67c48'; c.fillRect(0, 250, 640, 22)
      if (phase === 'say') {
        c.fillStyle = '#fffdf6'; c.strokeStyle = '#2a2230'; c.lineWidth = 5
        c.beginPath(); c.roundRect(226, 18, 396, 212, 26); c.fill(); c.stroke()
        c.beginPath(); c.moveTo(230, 104); c.lineTo(200, 122); c.lineTo(230, 134); c.fill(); c.beginPath(); c.moveTo(227, 104); c.lineTo(200, 122); c.lineTo(227, 134); c.stroke()
        const rows = items.flatMap((_, i) => wish[i] ? [i] : []), tall = Math.min(92, 186 / rows.length)
        rows.forEach((i, k) => {
          const y = 124 + (k - (rows.length - 1) / 2) * tall
          dish(c, i, 282, y + 4, Math.min(1.5, tall / 50))
          c.fillStyle = '#2a2230'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 27px "Yu Gothic",Meiryo,sans-serif'
          c.fillText(items[i][0], 336, y, 204)
          c.fillStyle = '#c8372f'; c.textAlign = 'right'; c.font = '800 38px "Yu Gothic",Meiryo,sans-serif'
          c.fillText('×' + wish[i], 606, y)
        })
      }
      c.fillStyle = '#5d2f1c'; c.beginPath(); c.roundRect(150, 292, 340, 90, 20); c.fill()
      c.fillStyle = '#a3633a'; c.beginPath(); c.roundRect(160, 298, 320, 74, 16); c.fill()
      const all = tray.flatMap((n, i) => Array(n).fill(i))
      all.forEach((i, k) => dish(c, i, 320 + (k - (all.length - 1) / 2) * Math.min(62, 284 / all.length), 338, all.length > 4 ? 1.02 : 1.2))
      c.fillStyle = '#3c1d12'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px "Yu Gothic",Meiryo,sans-serif'
      c.fillText((round + 1) + '人目 / 3', 16, 26)
    }
    function button(text, use, cls = '') {
      const b = document.createElement('button')
      b.textContent = text
      b.className = cls
      b.onclick = use
      keys.append(b)
      return b
    }
    function ask() {
      phase = 'say'
      note.textContent = '「' + line(wish) + '、おねがいします」　おぼえてね。'
      keys.replaceChildren()
      button('おぼえた！', pick, 'main')
      draw()
    }
    function pick() {
      phase = 'wait'
      note.textContent = 'お盆にのせて、「わたす」を押してください。'
      keys.replaceChildren()
      items.forEach(([title], i) => button(title, () => {
        if (tray.reduce((a, b) => a + b) > 6) return
        tray[i]++
        draw()
      }))
      button('お盆をからにする', () => { tray.fill(0); draw() })
      button('わたす', give, 'main')
      draw()
    }
    function give() {
      if (!tray.some(Boolean)) return
      const ok = same(tray, wish)
      if (ok) right++
      phase = ok ? 'glad' : 'puzzled'
      note.textContent = ok ? '「ありがとう！」' : '「あれ、' + line(wish) + 'って言ったんだけど……」'
      keys.replaceChildren()
      button(round < 2 ? '次のお客さん' : 'おしまい', () => { if (round < 2) { round++; serve() } else end() }, 'main')
      draw()
    }
    ask()
  }
  function end() {
    panel(name + 'のお手伝い', '<div id="shopStage"></div><div class="roomGrid" id="helpKeys"></div>')
    const stage = document.getElementById('shopStage'), text = paid(right)
    for (const t of ['3人中 ' + right + '人の注文が合っていました。', right === 3 ? '店の人「助かったよ、ありがとう！」' : right ? '店の人「お疲れさま。また頼むね」' : '店の人「はじめはみんなそうだよ。またおいで」', text]) {
      if (!t) continue
      const p = document.createElement('p')
      p.textContent = t
      stage.append(dress(p))
    }
    const b = document.createElement('button')
    b.textContent = 'お店に戻る'
    b.onclick = () => modal.close()
    document.getElementById('helpKeys').append(b)
  }
  serve()
}
