// Drawing for the money of the town: waves, cats, paws and frames as SVG text. The coins use it
// as a height map (relief.html), the notes in colour (notes.html). Runs in any browser.
export const f = v => +v.toFixed(2)
export const move = (x, y, s = 1, body = '', turn = 0, flip = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${turn}) scale(${f(s * flip)} ${f(s)})">${body}</g>`
export const range = n => Array.from({ length: n }, (_, i) => i)

/* ------- the sea */
// A breaking wave about 260 wide, its foot at y = 100, falling to the right.
export const crest = 'M-150 100C-138 18 -92 -66 -2 -80C62 -89 104 -52 96 -8C91 21 56 30 41 9C31 -6 41 -24 57 -21C44 -44 6 -38 -9 -8C-27 28 -2 74 62 100Z'
export const back = ['M-122 100C-112 34 -76 -38 -6 -56', 'M-92 100C-86 50 -62 -8 -16 -34', 'M-62 100C-60 66 -48 26 -28 -4']
export const claws = [[-20, -80, 9], [4, -86, 10], [30, -85, 11], [56, -76, 12], [78, -60, 12], [92, -38, 11], [98, -14, 9], [88, 8, 9], [70, 20, 8], [52, 18, 7]]
export const drops = [[122, -58, 6], [112, -84, 4.5], [136, -28, 4], [70, -106, 5], [36, -112, 3.6]]
// Scales of the sea: rows of three nested arcs.
export function scales(x, y, w, h, r, line) {
  let s = ''
  for (let j = 0; j * r * .5 <= h + r; j++) for (let i = -1; i * r * 2 <= w + r; i++) {
    const cx = x + i * r * 2 + (j % 2 ? r : 0), cy = y + j * r * .5
    s += `<g><circle cx="${f(cx)}" cy="${f(cy + r)}" r="${f(r)}" class="ground"/>` + [1, .68, .36].map(k => `<circle cx="${f(cx)}" cy="${f(cy + r)}" r="${f(r * k - line / 2)}" class="arc" fill="none"/>`).join('') + '</g>'
  }
  return s
}
// A curl of cloud or wind.
export const cloud = 'M-60 14C-44 -18 -14 -22 0 -4C10 -26 44 -26 60 10M-40 22C-28 4 -10 2 0 14C10 2 28 2 40 20'

/* ------- the cat of the town */
// Its head is about 200 wide; the ears belong to the outline.
export const head = 'M-92 22C-96 -10 -92 -58 -86 -92C-84 -103 -76 -104 -69 -96L-38 -62C-14 -69 14 -69 38 -62L69 -96C76 -104 84 -103 86 -92C92 -58 96 -10 92 22C86 62 46 78 0 78C-46 78 -86 62 -92 22Z'
export const inner = ['M-76 -78C-78 -62 -78 -48 -76 -36C-68 -46 -60 -53 -50 -58Z', 'M76 -78C78 -62 78 -48 76 -36C68 -46 60 -53 50 -58Z']
export const stripes = ['M0 -64V-38', 'M-17 -61V-43', 'M17 -61V-43']
export const whiskers = ['M-70 22L-122 12', 'M-70 34L-120 40', 'M70 22L122 12', 'M70 34L120 40']
export const mouth = 'M-15 32C-13 42 -2 42 0 32C2 42 13 42 15 32'
export const paw = { pad: 'M0 -6C22 -6 34 14 44 30C54 48 40 62 24 58C12 55 -12 55 -24 58C-40 62 -54 48 -44 30C-34 14 -22 -6 0 -6Z', toes: [[-52, -12, 15, 21, -24], [-20, -40, 16, 23, -8], [20, -40, 16, 23, 8], [52, -12, 15, 21, 24]] }
export const pawPath = (extra = '') => `<path d="${paw.pad}" ${extra}/>` + paw.toes.map(([x, y, a, b, t]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${t} ${x} ${y})" ${extra}/>`).join('')
