// The counter of もなちゃと: four drinks and four cakes, after the things of the room. The same ones
// stand on the wagon behind the counter (tools/blender/monatalk.py).
export const monaDrinks = [
  ['マターリメロンソーダ', 'monamelon', 'バニラアイスとさくらんぼ'],
  ['殺伐レッドソーダ', 'monared', '赤いベリーと、ぴりっとミント'],
  ['離席中のレモネード', 'monalemon', 'もどるまで、氷がとけません'],
  ['夜更かしぶどうソーダ', 'monagrape', 'ふわふわの泡をのせて'],
]
export const monaCakes = [
  ['吹き出しケーキ', 'monatalk', 'いちごクリーム。言いたいことは、たべてから'],
  ['虹のロールケーキ', 'monaroll', '六色のクリームをくるくると'],
  ['OKチーズケーキ', 'monaok', '四角くて、押したくなる'],
  ['カーソルのレモンタルト', 'monacursor', '矢印がのっています'],
]
export const monaMenu = [...monaDrinks, ...monaCakes]
const kinds = new Set(monaMenu.map(i => i[1]))
export const isMona = kind => kinds.has(kind)
const liquid = { monamelon: ['#1fae5c', '#8df0b0'], monared: ['#c9142c', '#ff7a6e'], monalemon: ['#f2b90c', '#fff08a'], monagrape: ['#5b2fc0', '#c39bff'] }
const rainbow = ['#f0525e', '#f99a3e', '#ffdf52', '#55c46c', '#4f8df0', '#a262e6']

// In the hand, with the tools of drawServing: a glass emptied from the top, a cake from the right.
export function drawMona(c, k, left, { shape, oval }) {
  const rim = '#482e32'
  if (liquid[k]) {
    const glass = 'M-12 -22H12L9 15H-9Z'
    shape(glass, '#eaf6fbd0')
    if (left) {
      const top = 13 - left * 10, g = c.createLinearGradient(0, 13, 0, -17)
      liquid[k].forEach((col, i) => g.addColorStop(i, col))
      c.save(); c.clip(new Path2D(glass)); c.fillStyle = g; c.fillRect(-14, top, 28, 30)
      c.fillStyle = '#ffffff9c'
      for (let i = 0; i < left * 2; i++) { c.beginPath(); c.arc(-5 + i * 7 % 12, 9 - i * 4.4, 1.5, 0, 7); c.fill() }
      c.restore()
      if (k === 'monamelon') { oval(0, top - 2, 9, 7, '#fff8ea'); oval(3, top - 9, 3.6, 3.6, '#d81f38') }
      if (k === 'monagrape') { oval(0, top, 11, 4.5, '#fff8ea'); oval(-3, top - 5, 3.2, 3.2, '#8f5be8') }
      if (k === 'monared') { oval(-3, top - 2, 3.4, 5.6, '#4db04a', 1); oval(3, top - 3, 3.2, 5, '#2c7d38', 1) }
      if (k === 'monalemon') { c.fillStyle = '#ffffffb0'; c.fillRect(-7, top + 2, 6, 6); c.fillRect(1, top + 5, 6, 6) }
    }
    if (k === 'monalemon') { oval(10, -21, 6.4, 6.4, '#f7cd21'); oval(10, -21, 3.8, 3.8, '#fff6b8', 0) }
    c.strokeStyle = rim; c.lineWidth = 3.8; c.lineCap = 'round'
    c.beginPath(); c.moveTo(-3, -16); c.lineTo(-8, -33); c.stroke()
    c.strokeStyle = k === 'monared' ? '#fff' : '#ff8fb8'; c.lineWidth = 1.9; c.stroke()
    c.strokeStyle = rim; c.lineWidth = 1.8; c.stroke(new Path2D(glass))
    return
  }
  // A white plate, the cake, and what has been eaten of it.
  shape('M-24 6H24Q20 14 10 14H-10Q-20 14 -24 6Z', '#fffdf8')
  if (!left) { c.strokeStyle = '#c9b9a6'; c.lineWidth = 1.2; c.beginPath(); for (const x of [-7, 0, 8]) { c.moveTo(x, 9.5); c.lineTo(x + 2, 10.5) } c.stroke(); return }
  c.save()
  c.beginPath(); c.rect(-40, -44, [0, 33, 46, 90][left], 52); c.clip()
  if (k === 'monatalk') {
    shape('M-12 -26H12Q20 -26 20 -17V-10Q20 -2 12 -2H2L-8 7L-7 -2H-12Q-20 -2 -20 -10V-17Q-20 -26 -12 -26Z', '#ff9cc8', 2)
    shape('M-12 -26H12Q20 -26 20 -18Q12 -14 6 -19Q-2 -13 -8 -19Q-14 -15 -20 -18Q-20 -26 -12 -26Z', '#fff8ea', 1.2)
    for (const x of [-9, 0, 9]) oval(x, -9, 2.4, 2.4, '#fff8ea', .8)
  } else if (k === 'monaroll') {
    rainbow.forEach((col, i) => oval(0, -9, 17 - i * 2.6, 15.5 - i * 2.4, col, i ? .5 : 2))
    oval(0, -9, 2.4, 2.2, '#fff8ea', .5)
  } else if (k === 'monaok') {
    shape('M-17 -22L-11 -28H19L15 -22V3L-17 5Z', '#fff7d2', 2)
    shape('M-17 -22H14V5H-17Z', '#fff0bd', 1.4)
    shape('M-17 0H14V5H-17Z', '#c98a3f', 1.2)
    c.fillStyle = rim; c.font = '900 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OK', -1.5, -10)
  } else {
    shape('M-20 -3H20L15 7H-15Z', '#c98a3f', 1.8)
    oval(0, -3, 19, 4.6, '#ffdf3a')
    shape('M-9 -34L-9 -5L-3 -11L1 -2L6 -4L2 -13L10 -13Z', '#ffe94f', 1.8)
  }
  c.restore()
}
