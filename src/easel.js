// Drawings for the screen of もなちゃと, shared by the page and the Worker. A drawing travels as a
// short text, never as a picture file: strokes joined by dots, each one letter for the ink, one
// for the pen and three for every point.
export const easelRoom = 'door77'
export const board = { w: 512, h: 384 }
export const inks = ['#26262a', '#ef3f4b', '#f7902f', '#f8cf2c', '#3dba5f', '#2f86ea', '#9450dd', '#ff7fb6', '#fffdf8']
export const paper = '#fffdf8', eraser = inks.length - 1
export const pens = [5, 11, 26]
// One drawing a person, four on the screen, gone after twenty minutes.
export const life = 20 * 60e3, places = 4, pause = 45e3, most = 9000, enough = 2
const signs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const value = Object.fromEntries([...signs].map((s, i) => [s, i]))

const spot = (x, y) => { const n = x * 512 + y; return signs[n >> 12] + signs[n >> 6 & 63] + signs[n & 63] }
export const encode = strokes => strokes.map(s => signs[s.ink] + signs[s.pen] + s.at.map(([x, y]) => spot(x, y)).join('')).join('.')
// Null for anything that is not a drawing.
export function decode(text) {
  if (typeof text !== 'string' || !text || text.length > most) return null
  const strokes = []
  for (const part of text.split('.')) {
    const ink = value[part[0]], pen = value[part[1]], at = []
    if (!(ink < inks.length) || !(pen < pens.length) || part.length < 5 || part.length % 3 !== 2) return null
    for (let i = 2; i < part.length; i += 3) {
      const n = value[part[i]] * 4096 + value[part[i + 1]] * 64 + value[part[i + 2]], x = n >> 9, y = n & 511
      if (!Number.isInteger(n) || y >= board.h) return null
      at.push([x, y])
    }
    strokes.push({ ink, pen, at })
  }
  return strokes
}
export const cost = strokes => strokes.reduce((n, s) => n + 3 + s.at.length * 3, 0)
// Only white on white is not a drawing either.
export const seen = strokes => strokes.some(s => s.ink !== eraser)

// The first `upto` points of a drawing, so that the screen can draw it once more.
export function paint(c, strokes, upto = Infinity) {
  c.fillStyle = paper
  c.fillRect(0, 0, board.w, board.h)
  c.lineCap = c.lineJoin = 'round'
  for (const { ink, pen, at } of strokes) {
    if (upto <= 0) return
    const n = Math.min(at.length, Math.ceil(upto))
    upto -= at.length
    c.strokeStyle = c.fillStyle = inks[ink]
    c.lineWidth = pens[pen]
    c.beginPath()
    if (n === 1) { c.arc(...at[0], pens[pen] / 2, 0, 7); c.fill(); continue }
    c.moveTo(...at[0])
    for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...at[i], (at[i][0] + at[i + 1][0]) / 2, (at[i][1] + at[i + 1][1]) / 2)
    c.lineTo(...at[n - 1])
    c.stroke()
  }
}
// Which drawing the screen shows: the same one for everybody.
export const turn = 14e3
export const showing = (items, now) => items.length ? items[Math.floor(now / turn) % items.length] : null
