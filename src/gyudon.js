// A bowl of 牛丼 as it is ordered at 吉野家: size, what there is more of, and with or without an egg.
// The style that goes over the wire is 'gyu' and three digits, so every bowl looks as it was asked for.
export const sizes = ['並', '大盛り', '特盛り'], extras = ['ふつう', 'ねぎだく', 'つゆだく', 'ねぎだくつゆだく']
export const styles = [0, 1, 2].flatMap(s => [0, 1, 2, 3].flatMap(m => [0, 1].map(e => 'gyu' + s + m + e)))
export const bowlOf = kind => /^gyu[0-2][0-3][01]$/.test(kind) ? { size: +kind[3], more: +kind[4], egg: +kind[5] } : null
// What is said at the counter, in one breath.
export const words = ({ size, more, egg }) => [sizes[size], more ? extras[more] : '', egg ? 'ギョク' : ''].filter(Boolean)
export function compose(b) {
  const said = words(b)
  return [said.length > 1 ? said.join('') : '牛丼 ' + said[0], 'gyu' + b.size + b.more + b.egg]
}
export const isMaster = kind => kind === 'gyu111'

export function drawBowl(c, kind, left, { shape, oval }) {
  const { size, more, egg } = bowlOf(kind), w = 21 + size * 2.6, rise = 1 + size * .9, wet = more > 1, onions = more % 2
  shape(`M${-w} -4H${w}Q${w - 4} 13 ${w * .42} 15H${-w * .42}Q${4 - w} 13 ${-w} -4Z`, '#fff6e4')
  // The band and the little waves around the bowl.
  shape(`M${1.5 - w} 0H${w - 1.5}L${w - 2.6} 4H${2.6 - w}Z`, '#e0762a', 0)
  oval(0, -5, w, 8, '#fff6e4')
  if (!left) return oval(0, -4, w - 5, 4.6, wet ? '#8a4a22' : '#ecd9ba', 0)
  const k = left / 3
  oval(0, -5, w - 3, 6.3, wet ? '#7c3d18' : '#fffaf0', 0)
  // Meat in folds on a mound, onion between them.
  const folds = [[-.62, 1], [.6, 1.4], [-.2, 2.6], [.3, -1.2], [-.42, -2.6], [.12, -4.6], [-.05, -6]]
  folds.slice(0, 2 + Math.round(5 * k)).forEach(([x, y], i) => {
    oval(x * (w - 7), -6 + y * rise * k, 8.6, 4.1, i % 2 ? '#8b4a22' : '#a35c2c', 1)
    c.strokeStyle = '#d59a62'; c.lineWidth = 1
    c.beginPath(); c.moveTo(x * (w - 7) - 5, -6.6 + y * rise * k); c.quadraticCurveTo(x * (w - 7), -9 + y * rise * k, x * (w - 7) + 5, -6.4 + y * rise * k); c.stroke()
  })
  c.lineCap = 'round'
  for (let i = 0; i < (onions ? 11 : 4) * k; i++) {
    const a = i * 2.4, r = .28 + .62 * (i % 5) / 5, x = Math.cos(a) * r * (w - 6), y = -7 - 3 * rise * k + Math.sin(a) * 4.4
    for (const [col, t] of [['#a98a55', 3.6], ['#fdf3cf', 2.2]]) { c.strokeStyle = col; c.lineWidth = t; c.beginPath(); c.arc(x, y + 2, 4.4, 3.5 + i % 3 * .3, 5.9); c.stroke() }
  }
  if (egg) { oval(3, -9 - 4 * rise * k, 9.5, 5.2, '#fffdf4', 1); oval(3.5, -10.6 - 4 * rise * k, 5, 4.2, '#ffab1f', 1.1); oval(2, -12 - 4 * rise * k, 1.5, 1, '#fff2b8', 0) }
  // Red ginger at the rim.
  if (left > 1) for (let i = 0; i < 4; i++) { c.strokeStyle = '#d8283a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(w - 13 + i * 2, -5 - i % 2 * 2); c.lineTo(w - 9 + i, -9 + i); c.stroke() }
}
