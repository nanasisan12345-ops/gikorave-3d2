// Lays out the squares of ネコの宝島 along smooth lines and writes src/islands.js, which the
// game and tools/blender/islands.py both read. Run: node tools/islands.mjs [preview.svg]
// Board coordinates in metres: x to the right from the middle, y up from the lower edge.
// Squares: . plain, $ medals, c chest, w wind, k crab, f fork, j where two ways meet, g goal.
import { writeFile } from 'node:fs/promises'

const isles = [
  { name: 'ねこ浜', lines: [
    [null, [[-.45, .06], [-.36, .045], [-.27, .09], [-.29, .18], [-.21, .265]], 's.$..w.f'],
    [0, [[-.21, .265], [-.08, .25], [.03, .20], [.09, .165]], '.k.j', '近道'],
    [0, [[-.21, .265], [-.17, .155], [-.10, .065], [.03, .055], [.09, .165]], '.c.$..cj', '宝の道'],
    [1, [[.09, .165], [.16, .265], [.27, .285], [.32, .19], [.27, .09], [.35, .045], [.44, .08]], '.$..w..$.k.g'],
  ] },
  { name: 'もりの島', lines: [
    [null, [[-.45, .27], [-.36, .285], [-.27, .25]], 's.$.f'],
    [0, [[-.27, .25], [-.16, .21], [-.06, .235]], '.k.j', '近道'],
    [0, [[-.27, .25], [-.34, .16], [-.28, .06], [-.15, .055], [-.09, .13], [-.06, .235]], '.$c..w.cj', '宝の道'],
    [1, [[-.06, .235], [.05, .28], [.16, .245]], '.w$.f'],
    [3, [[.16, .245], [.25, .19], [.32, .11]], '.k.j', '近道'],
    [3, [[.16, .245], [.10, .15], [.10, .055], [.21, .04], [.32, .11]], '..c$.c.j', '宝の道'],
    [4, [[.32, .11], [.42, .07], [.45, .16], [.37, .22], [.41, .29]], '.$..w.g'],
  ] },
  { name: 'ほのおの山', lines: [
    [null, [[.45, .06], [.35, .045], [.26, .09], [.29, .19], [.20, .265]], 's$..k.w.f'],
    [0, [[.20, .265], [.07, .295], [-.08, .295], [-.20, .245]], '.k.wkj', '近道'],
    [0, [[.20, .265], [.15, .16], [.09, .06], [-.05, .045], [-.15, .11], [-.20, .245]], '.c.$.c.w$.j', '宝の道'],
    [1, [[-.20, .245], [-.31, .285], [-.42, .24], [-.36, .15], [-.27, .09], [-.34, .045], [-.44, .065]], '.$..k.w..$.g'],
  ] },
  { name: '黄金の都', lines: [
    [null, [[-.45, .15], [-.40, .24], [-.29, .275]], 's.$.f'],
    [0, [[-.29, .275], [-.18, .25], [-.06, .255]], '.k.j', '近道'],
    [0, [[-.29, .275], [-.31, .17], [-.27, .07], [-.16, .045], [-.09, .13], [-.06, .255]], '.$.c.w.$cj', '宝の道'],
    [1, [[-.06, .255], [.05, .29], [.16, .255]], '.w$.f'],
    [3, [[.16, .255], [.25, .20], [.31, .115]], 'k.kj', '近道'],
    [3, [[.16, .255], [.10, .16], [.08, .06], [.20, .04], [.31, .115]], '.c.$.c.cj', '宝の道'],
    [4, [[.31, .115], [.38, .05], [.45, .10], [.44, .20], [.36, .27]], '.$..w.k.g'],
  ] },
]

const curve = points => {
  const at = i => points[Math.max(0, Math.min(points.length - 1, i))], out = []
  for (let i = 0; i < points.length - 1; i++) for (let s = 0; s < 40; s++) {
    const t = s / 40, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)))
  }
  return [...out, points.at(-1)]
}
function spread(points, n) {
  const line = curve(points), far = [0]
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  return Array.from({ length: n }, (_, k) => {
    const d = far.at(-1) * (k + 1) / n, i = Math.max(1, far.findIndex(v => v >= d - 1e-9)), t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1)
    return [0, 1].map(c => +(line[i - 1][c] + (line[i][c] - line[i - 1][c]) * t).toFixed(4))
  })
}

const list = isles.map(({ name, lines }) => {
  const nodes = [], ends = []
  for (const [from, points, kinds, way] of lines) {
    let last = from === null ? -1 : ends[from], todo = [...kinds]
    if (from === null) { nodes.push({ x: points[0][0], y: points[0][1], kind: todo.shift(), next: [] }); last = 0 }
    // The second of two ways ends on the square where the first one ended.
    const twin = way === '宝の道' ? ends.at(-1) : -1, places = spread(points, todo.length)
    todo.forEach((kind, i) => {
      const end = i === todo.length - 1, k = end && twin >= 0 ? twin : nodes.push({ x: places[i][0], y: places[i][1], kind, next: [] }) - 1
      nodes[last].next.push(k)
      if (i === 0 && way) (nodes[last].ways ??= []).push({ name: way, squares: todo.length, chests: todo.filter(v => v === 'c').length, crabs: todo.filter(v => v === 'k').length })
      last = k
    })
    ends.push(last)
  }
  return { name, nodes }
})
for (const { name, nodes } of list) {
  let near = 9
  nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i) near = Math.min(near, Math.hypot(a.x - b.x, a.y - b.y)) }))
  console.log(name, nodes.length, 'squares, closest', near.toFixed(3))
  if (near < .033) throw new Error('squares too close on ' + name)
}
await writeFile(new URL('../src/islands.js', import.meta.url), '// Written by tools/islands.mjs. The part after the equals sign is plain JSON for Blender.\nexport const islands = ' + JSON.stringify(list).replaceAll('},{"x"', '},\n{"x"').replaceAll(']},{"name"', ']},\n{"name"') + '\n')
if (process.argv[2]) {
  const color = { s: '#fff', '.': '#fff', $: '#ffcf4d', c: '#b5651d', w: '#7fd8ff', k: '#ff6a5a', f: '#d08cff', j: '#fff', g: '#ff2f6a' }
  await writeFile(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" width="1960" height="1480">${list.map(({ nodes }, n) => `<g transform="translate(${490 + n % 2 * 980} ${370 + Math.floor(n / 2) * 740}) scale(960)"><rect x="-.5" y="-.355" width="1" height=".36" fill="#1d5f86"/>${nodes.map(a => a.next.map(k => `<line x1="${a.x}" y1="${-a.y}" x2="${nodes[k].x}" y2="${-nodes[k].y}" stroke="#ffffff88" stroke-width=".006"/>`).join('')).join('')}${nodes.map((a, i) => `<circle cx="${a.x}" cy="${-a.y}" r=".0155" fill="${color[a.kind]}"/><text x="${a.x}" y="${-a.y + .005}" font-size=".014" text-anchor="middle">${i}</text>`).join('')}</g>`).join('')}</svg>`)
}
