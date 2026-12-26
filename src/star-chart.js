// The chart of tonight: the whole sky as one sees it lying on one's back, head to the north, and the
// page of advice that goes with it.
import { constellations, famous, tints } from './star-atlas.js'
import { clockText, evening, horizon, moon, night, planet } from './ephemeris.js'
import { tonight } from './tonight.js'

const rad = Math.PI / 180, sans = '"Yu Gothic",Meiryo,sans-serif'
// The hour the chart is drawn for: nine in the evening, or when it is dark.
export const chartHour = ms => Math.max(evening(ms) + 21 * 3600e3, night(ms).from)
const tones = { 金星: '#fff3cf', 火星: '#ff9d6c', 木星: '#ffe3b0', 土星: '#f3d99a', 水星: '#e0d6cc' }

export function drawChart(c, size, ms, { names = true } = {}) {
  const at = chartHour(ms), plan = tonight(ms), R = size / 2 - size * .055, k = size / 640, picked = plan.picks.map(p => p.name)
  // North up; east to the left, as over one's head.
  const put = (ra, dec) => { const h = horizon({ ra, dec }, at), r = (90 - h.alt) / 90 * R; return { x: size / 2 - r * Math.sin(h.az * rad), y: size / 2 - r * Math.cos(h.az * rad), alt: h.alt } }
  c.save()
  c.clearRect(0, 0, size, size)
  c.fillStyle = '#0b1434'
  c.beginPath(); c.arc(size / 2, size / 2, size / 2, 0, 7); c.fill()
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, R)
  g.addColorStop(0, '#0d1a48'); g.addColorStop(.75, '#152663'); g.addColorStop(1, '#24407e')
  c.fillStyle = g
  c.beginPath(); c.arc(size / 2, size / 2, R, 0, 7); c.fill()
  c.strokeStyle = '#8fb0f033'; c.lineWidth = 1 * k
  for (const r of [1 / 3, 2 / 3]) { c.beginPath(); c.arc(size / 2, size / 2, R * r, 0, 7); c.stroke() }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(size / 2 - R * Math.sin(a), size / 2 - R * Math.cos(a)); c.lineTo(size / 2 + R * Math.sin(a), size / 2 + R * Math.cos(a)); c.stroke() }
  c.save()
  c.beginPath(); c.arc(size / 2, size / 2, R, 0, 7); c.clip()
  c.lineCap = 'round'
  const labels = []
  for (const s of constellations) {
    const p = Object.fromEntries(Object.entries(s.stars).map(([n, v]) => [n, put(v[0], v[1])])), best = picked.includes(s.name)
    c.strokeStyle = best ? '#ffd98a' : '#86a8e8aa'; c.lineWidth = (best ? 2.6 : 1.4) * k
    for (const [a, b] of s.lines) if (p[a].alt > -6 && p[b].alt > -6) { c.beginPath(); c.moveTo(p[a].x, p[a].y); c.lineTo(p[b].x, p[b].y); c.stroke() }
    let x = 0, y = 0, n = 0
    for (const [name, v] of Object.entries(s.stars)) {
      const q = p[name]
      if (q.alt < -1) continue
      x += q.x; y += q.y; n++
      c.fillStyle = tints[s.name + name] ?? '#eef3ff'
      c.beginPath(); c.arc(q.x, q.y, Math.max(.8, 4.4 - v[2] * .92) * k, 0, 7); c.fill()
    }
    if (n > Object.keys(s.stars).length * .55 && (best || names)) labels.push([s.name, x / n, y / n, best])
  }
  const mark = (name, body, tone, r) => { const q = put(body.ra, body.dec); if (q.alt < 0) return; c.fillStyle = tone; c.beginPath(); c.arc(q.x, q.y, r * k, 0, 7); c.fill(); labels.push([name, q.x, q.y + (r + 12) * k, null]) }
  for (const n of Object.keys(tones)) mark(n, planet(n, at), tones[n], 5.4)
  mark('月', moon(at), '#fff6d8', 10)
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
  const taken = [], first = l => l[3] ? 0 : l[3] === null ? 1 : 2
  for (let [text, x, y, best] of labels.sort((a, b) => first(a) - first(b))) {
    const tall = (best ? 21 : best === null ? 17 : 14.5) * k
    c.font = `bold ${tall}px ${sans}`
    const w = c.measureText(text).width / 2 + 3 * k, d = Math.hypot(Math.abs(x - size / 2) + w, y - size / 2)
    if (d > R - 6 * k) { const u = x - size / 2, v = y - size / 2, pull = Math.sqrt(Math.max(0, (R - 8 * k) ** 2 - v * v)) - w; if (pull < 0) continue; x = size / 2 + Math.sign(u) * Math.min(Math.abs(u), pull) }
    if (taken.some(t => Math.abs(t[0] - x) < t[2] + w && Math.abs(t[1] - y) < t[3] + tall * .55)) { if (!best) continue; y += tall * 1.2 }
    taken.push([x, y, w, tall * .55])
    c.lineWidth = 5 * k; c.strokeStyle = '#0b1434d8'; c.strokeText(text, x, y)
    c.fillStyle = best ? '#ffe3a0' : best === null ? '#ffcf86' : '#c5d6ff'
    c.fillText(text, x, y)
  }
  c.restore()
  c.strokeStyle = '#d9a34a'; c.lineWidth = 3 * k
  c.beginPath(); c.arc(size / 2, size / 2, R, 0, 7); c.stroke()
  c.font = `bold ${22 * k}px ${sans}`; c.fillStyle = '#ffdf9a'; c.textAlign = 'center'; c.textBaseline = 'middle'
  for (const [t, x, y] of [['北', 0, -1], ['東', -1, 0], ['南', 0, 1], ['西', 1, 0]]) c.fillText(t, size / 2 + x * (R + size * .028), size / 2 + y * (R + size * .028))
  c.restore()
  return at
}
// The figure of one constellation on its own, turned as it stands at its best tonight.
export function drawFigure(c, w, h, pick) {
  const s = constellations.find(s => s.name === pick.name), p = {}, up = pick.at
  const mid = horizon(pick, up)
  for (const [n, v] of Object.entries(s.stars)) {
    const q = horizon({ ra: v[0], dec: v[1] }, up), da = (q.az - mid.az) * rad, a = q.alt * rad, b = mid.alt * rad, k = Math.sin(b) * Math.sin(a) + Math.cos(b) * Math.cos(a) * Math.cos(da)
    p[n] = [Math.cos(a) * Math.sin(da) / (1 + k), (Math.cos(b) * Math.sin(a) - Math.sin(b) * Math.cos(a) * Math.cos(da)) / (1 + k), v[2]]
  }
  const all = Object.values(p), x0 = Math.min(...all.map(q => q[0])), x1 = Math.max(...all.map(q => q[0])), y0 = Math.min(...all.map(q => q[1])), y1 = Math.max(...all.map(q => q[1])), k = Math.min((w - 44) / Math.max(.05, x1 - x0), (h - 36) / Math.max(.05, y1 - y0)), X = q => w / 2 + (q[0] - (x0 + x1) / 2) * k, Y = q => h / 2 - (q[1] - (y0 + y1) / 2) * k
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#0c1640'); g.addColorStop(1, '#23407c')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(210,224,255,${.18 + i % 5 * .08})`; c.fillRect(i * 97.3 % w, i * i * 13.7 % h, 1.4, 1.4) }
  c.strokeStyle = '#7fa6f0'; c.lineWidth = 1.6
  for (const [a, b] of s.lines) { c.beginPath(); c.moveTo(X(p[a]), Y(p[a])); c.lineTo(X(p[b]), Y(p[b])); c.stroke() }
  for (const [n, q] of Object.entries(p)) {
    const r = Math.max(1.5, 5.4 - q[2]), t = tints[s.name + n] ?? '#eef3ff', x = X(q), y = Y(q), m = c.createRadialGradient(x, y, 0, x, y, r * 2.6)
    m.addColorStop(0, '#fff'); m.addColorStop(.3, t); m.addColorStop(1, 'rgba(120,150,230,0)')
    c.fillStyle = m
    c.beginPath(); c.arc(x, y, r * 2.6, 0, 7); c.fill()
  }
}
// The Moon as a small picture: phase in degrees.
export const moonIcon = phase => {
  const w = Math.cos(phase * rad), right = phase < 180, r = 20, bulge = (Math.abs(w) * r).toFixed(1), out = right ? 1 : 0, back = (w > 0) === right ? 0 : 1
  return `<svg class="moonIcon" viewBox="-24 -24 48 48" aria-hidden="true"><circle r="20" fill="#2a3763"/><path d="M0 -20A20 20 0 0 ${out} 0 20A${bulge} 20 0 0 ${back} 0 -20" fill="#ffeeb8"/></svg>`
}
const row = (head, body) => `<div class="starRow"><b>${head}</b><span>${body}</span></div>`
export function chartPage(ms) {
  const t = tonight(ms), m = t.main, x = t.next, at = chartHour(ms)
  const fall = s => s.when ? `${s.when} ごろ、${s.side}の空を中心に` : ''
  return `<div id="starPage"><p class="starLead"><b>${t.date}の夜</b>　神戸あたりの空です。暗くなるのは ${clockText(t.dark.from)} ごろ、明るくなるのは ${clockText(t.dark.to)} ごろ。</p>
    <canvas id="starMap" width="960" height="960" aria-label="今夜の星図"></canvas><p class="starNote">${clockText(at)} の空。あおむけで見上げた向きなので、東が左です。金色の線が、今夜のおすすめ。</p>
    <h3>今夜のおすすめの星座</h3><div class="starPicks">${t.picks.map((p, i) => `<article><canvas data-pick="${i}" width="440" height="250"></canvas><b>${p.name}</b><em>${p.clock} ごろ　${p.height === '頭の真上' ? p.height : p.side + 'の' + p.height}</em><small>${p.about}</small></article>`).join('')}</div>
    <h3>流れ星</h3>${m ? row(m.name, `${m.away > 0 ? `いちばん多い夜まで、あと${m.away}日。` : m.away === 0 ? '<strong>今夜がいちばん多い夜！</strong> ' : 'いちばん多い夜は過ぎましたが、まだ流れます。'}${m.when ? '見えやすいのは ' + fall(m) + '。' : ''}${m.away === 0 ? `暗い空なら1時間に${m.many}個ほど。` : ''}${m.moonlit ? '月が明るいので、月に背を向けて。' : '月の光は、じゃましません。'}`)
      : row('今夜', '大きな流星群はありません。それでも暗い空なら、1時間に数個は流れます。夜中すぎのほうが多めです。')}
    ${x ? row('つぎは', `${x.name}。${new Date(x.top + 9 * 3600e3).getUTCMonth() + 1}月${new Date(x.top + 9 * 3600e3).getUTCDate()}日ごろの、${x.when ?? ''}。${x.moonlit ? '月明かりがあります。' : '月は、じゃましません。'}`) : ''}
    <h3>月と惑星</h3><div class="starMoon">${moonIcon(t.moon.phase)}<div><b>${t.moon.name}</b><span>${t.moon.span ? '見えるのは ' + t.moon.span : '今夜は見えません。星を見るのにいい夜です'}</span></div></div>
    ${t.wanderers.map(p => row(p.name, `${p.span}。いちばん高いのは ${p.clock} ごろ、${p.side}の空`)).join('') || row('惑星', '今夜は見えません')}
    <p class="starNote">時刻は日付から計算した目安です。流星群の見ごろは年によって1〜2日ずれます。</p></div>`
}
export function fillPage(root, ms) {
  const t = tonight(ms)
  drawChart(root.querySelector('#starMap').getContext('2d'), 960, ms)
  for (const c of root.querySelectorAll('[data-pick]')) drawFigure(c.getContext('2d'), 440, 250, t.picks[+c.dataset.pick])
}
export { famous }
