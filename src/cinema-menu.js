// What the counter of 星空シネマ sells, and how it looks in the hand.
export const cinemaMenu = [['ポップコーン', 'popcorn'], ['キャラメルポップコーン', 'caramel'], ['コーラ', 'cola'], ['メロンソーダ', 'cream']]
export const isCinema = kind => kind === 'popcorn' || kind === 'caramel' || kind === 'cola'

export function drawCinema(c, kind, left, { shape, oval }) {
  if (kind === 'cola') {
    c.strokeStyle = '#ffffff'
    c.lineWidth = 3
    c.beginPath(); c.moveTo(2, 0); c.lineTo(6, -29); c.lineTo(12, -32); c.stroke()
    c.strokeStyle = '#d5343c'
    c.lineWidth = 1.4
    c.stroke()
    shape('M-11 -19H11L8 15H-8Z', '#e7f3f8')
    if (left) {
      const top = 14 - left * 9.4, half = 8 + (14 - top) * .085
      shape(`M${-half} ${top}H${half}L7.4 13.6H-7.4Z`, '#5a1c14', 0)
      c.fillStyle = '#ffffff8c'
      for (let i = 0; i < left; i++) c.fillRect(-5 + i % 2 * 5, top + 2 + i * 7, 5, 5)
      c.fillStyle = '#e9c9a0'
      c.fillRect(-half + .6, top - 1.4, half * 2 - 1.2, 2.6)
    }
    shape('M-12 -21H12V-17H-12Z', '#fffaf0', 1.4)
    return
  }
  const [light, dark] = kind === 'caramel' ? ['#e9a13c', '#b86a1e'] : ['#fff6d8', '#f3d47c']
  // The heap gets lower; crumbs are left at the end.
  const heap = [[], [[-6, -13], [5, -13]], [[-8, -14], [0, -16], [8, -14]], [[-9, -15], [0, -17], [9, -15], [-5, -21], [5, -21], [0, -26], [11, -23], [-12, -22]]][left]
  heap.forEach(([x, y], i) => {
    oval(x, y, 5.4, 4.8, i % 3 === 1 ? dark : light, 1.3)
    oval(x + 1.6, y - 1.4, 2.4, 2, i % 3 === 1 ? light : '#ffffff', 0)
  })
  shape('M-13 -13H13L9 16H-9Z', '#fff8ec')
  c.fillStyle = '#cf2c36'
  for (const x of [-10, -2.6, 4.8]) { c.beginPath(); c.moveTo(x, -12.2); c.lineTo(x + 4.6, -12.2); c.lineTo((x + 4.6) * .72, 15.2); c.lineTo(x * .72, 15.2); c.fill() }
  oval(0, 2, 5.6, 5.6, '#1b2358', 1)
  c.fillStyle = '#ffe27a'
  c.beginPath()
  for (let i = 0; i < 10; i++) c.lineTo((i % 2 ? 1.7 : 4) * Math.sin(i * Math.PI / 5), 2 - (i % 2 ? 1.7 : 4) * Math.cos(i * Math.PI / 5))
  c.fill()
}
