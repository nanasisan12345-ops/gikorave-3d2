// What the games of the old machine share: a picture of 256 by 192 dots, sixty steps a second,
// four directions and two buttons. A game is {create(random)}; what it makes has step(input),
// draw(g), and says how it stands (score, lives, over, won). Nothing here needs a page until
// something is drawn.
export const W = 256, H = 192
// What was heard since the last step: names of effects (see sound.js).
export const game = (id, help, create) => ({ id, help, create })
export const seeded = seed => () => {
  seed = seed + 0x6d2b79f5 | 0
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
  return ((t ^ t >>> 14) >>> 0) / 4294967296
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
export const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
// The games speak of the buttons A and B. Where there is no pad on the screen, the keys are named instead.
const padShown = () => globalThis.matchMedia?.('(pointer:coarse), (max-width:700px)').matches ?? true
export const keyNames = (s, pad = padShown()) => pad ? s : s.replace(/A(?=[でを])/g, 'スペース').replace(/B(?=[でを])/g, 'X')
export function text(g, s, x, y, color = '#fff', size = 9, align = 'left') {
  g.font = `bold ${size}px "BIZ UDGothic","MS Gothic",Meiryo,monospace`
  g.textAlign = align
  g.textBaseline = 'middle'
  g.fillStyle = '#000'
  g.fillText(s, Math.round(x) + 1, Math.round(y) + 1)
  g.fillStyle = color
  g.fillText(s, Math.round(x), Math.round(y))
}
const kept = new Map()
// Dots from letters: one string a row, one colour a letter.
export function sprite(name, rows, colors, flip) {
  const key = name + (flip ? '<' : '')
  let c = kept.get(key)
  if (!c) {
    kept.set(key, c = Object.assign(document.createElement('canvas'), { width: rows[0].length, height: rows.length }))
    const g = c.getContext('2d')
    rows.forEach((row, y) => [...row].forEach((k, x) => { if (colors[k]) { g.fillStyle = colors[k]; g.fillRect(flip ? row.length - 1 - x : x, y, 1, 1) } }))
  }
  return c
}
export const put = (g, s, x, y) => g.drawImage(s, Math.round(x), Math.round(y))

// The heroes: a white cat with a scarf, a mouse, a fish. Sixteen dots and less.
const ink = { k: '#2a2030', w: '#fffaf0', p: '#ff9fb0', r: '#e8453c', b: '#4a7ae8', y: '#ffd24a', g: '#9aa0b4', d: '#6a6f86', o: '#f0a13a', n: '#8a5a3a' }
const run = [
  ['..kk....kk......', '..kwk..kwk......', '..kwwkkwwk......', '..kwwwwwwk......', '..kwkwwkwk...kk.', '..kwkwwkwk..kwk.', '..kpwkkwpk..kwk.', '...kwwwwk..kwk..', '..rrrrrrkkkwwk..', '.rrkwwwwwwwwk...', '...kwwwwwwwwk...', '...kwwwwwwwwk...', '...kwkkwwkkwk...', '...kwk.kk.kwk...', '...kk......kk...', '................'],
  ['..kk....kk......', '..kwk..kwk......', '..kwwkkwwk......', '..kwwwwwwk......', '..kwkwwkwk......', '..kwkwwkwk...kk.', '..kpwkkwpk..kwk.', '...kwwwwk.kkwwk.', '..rrrrrrkkwwwk..', 'rr.kwwwwwwwwk...', '...kwwwwwwwwk...', '...kwwwwwwwwk...', '..kwwkkkkkwwk...', '..kwk.....kwk...', '..kk.......kk...', '................'],
]
export const cat = (step, left) => sprite('cat' + step, run[step], ink, !left)
const small = ['..kk......', '.kpgk.kk..', '.kpggkggk.', 'kkggggggk.', 'kwgkggggk.', 'pgggggggkk', '.kgggggk.k', '..kkkkk.kk']
export const mouse = left => sprite('mouse', small, ink, !left)
const bone = ['....bb....', '..bbbbbb.b', '.bwkbbbbbb', '.bbbbbbbbb', '..bbbbbb.b', '....bb....']
export const fishy = (color = '#58c8ff') => sprite('fish' + color, bone, { b: color, w: '#fff', k: '#123' })
export const face = (name, colors) => sprite('face' + name, ['.k......k.', 'kwk....kwk', 'kwwkkkkwwk', 'kwwwwwwwwk', 'kwkwwwwkwk', 'kwkwwwwkwk', 'kpwwkkwwpk', '.kwwwwwwk.', '..kkkkkk..'], { ...ink, ...colors })
