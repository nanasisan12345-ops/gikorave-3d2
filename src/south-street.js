// The south street: the lane through the shops, paving, lamps, the big tree at the west end,
// the railing towards the sea, and the gardens that keep the plots until shops are built.
import { T, Kit, half, TAU, tiled, worldPlane, label, canvas } from './art.js'
import { lamp, bench, board, strand, lantern, rail, iron, cream, wood, brass } from './props.js'
import { stand, chance } from './woods.js'
import { eastHalf, seesEast, lane, south, plots, plotSize, strand as sands } from './south-plan.js'
import { bankHouse } from './bank-front.js'

const { sin, cos } = Math
const { wide, deep } = plotSize
const green = ['#4e894a', '#6fa24b', '#3d7748', '#8ab85c']

// Low borders along the pavement, in the frame of a plot: x along the wall line, z back.
function pickets(k, a, b, z, color = '#f3efe4', h = .82) {
  const n = Math.round((b - a) / .24)
  for (let i = 0; i <= n; i++) k.box(a + (b - a) * i / n, h / 2 + .04 * (i % 2), z, .1, h, .04, color)
  for (const y of [.26, .62]) k.box((a + b) / 2, y, z + .035, b - a, .07, .04, color)
}
function stoneWall(k, a, b, z, cap = '#d9cdb8', body = '#a99c90') {
  k.box((a + b) / 2, .25, z, b - a, .5, .3, body)
  k.box((a + b) / 2, .54, z, b - a + .08, .09, .38, cap)
  for (let i = 0; i < (b - a) / .62; i++) k.box(a + .3 + i * .62, .16 + .2 * (i % 2), z - .155, .56, .17, .012, i % 3 ? '#b8aca0' : '#9a8d82')
}
function hedge(k, a, b, z, h = .8, deepness = .5) {
  k.box((a + b) / 2, h * .46, z, b - a, h * .92, deepness * .8, green[2])
  const n = Math.round((b - a) / .34)
  for (let i = 0; i < n; i++) for (const s of [-1, 1])
    k.ball(a + (b - a) * (i + .5) / n, h * (.8 + .07 * chance(i, z, s + 3)), z + s * deepness * .2, .25, .2, .23, green[(i + s + 1) % 3])
}
const lawn = (k, color, a = -wide / 2, b = wide / 2, z0 = .2, z1 = deep) => k.box((a + b) / 2, -.03, (z0 + z1) / 2, b - a, .08, z1 - z0, color)
const bloom = (k, x, z, s, color, leaf = green[1]) => {
  k.ball(x, .16 * s, z, .24 * s, .24 * s, .24 * s, leaf)
  k.ball(x, .38 * s, z, .15 * s, .13 * s, .15 * s, color)
}

// One garden for each empty plot, no two alike. x runs along the street, z away from it.
const gardens = {
  bamboo(k) {
    lawn(k, '#8d8f6c')
    for (let i = 0; i < 27; i++) k.cyl(-3.5 + i * .27, .5 + .05 * (i % 3), .22, .055, 1 + .1 * (i % 3), i % 4 ? '#9aa85a' : '#b7b56c', 6)
    for (const y of [.32, .78]) k.box(0, y, .15, 7.1, .05, .05, '#6b5330')
    for (let i = 0; i < 24; i++) {
      const x = -3.3 + 6.6 * chance(i, 1), z = 2.6 + 4.6 * chance(i, 2), h = 3.4 + 1.6 * chance(i, 3), lean = .3 * (chance(i, 4) - .5)
      k.beam([x, 0, z], [x + lean, h, z + lean * .6], .07, i % 3 ? '#7f9a4a' : '#a3ad5a')
      for (let j = 0; j < 3; j++) k.ball(x + lean + .3 * sin(j * 2.2 + i), h * (.62 + .19 * j), z + .28 * cos(j * 2.2 + i), .5, .26, .42, ['#6f9a48', '#86ad55', '#567f3f'][(i + j) % 3])
    }
    for (let i = 0; i < 5; i++) k.box(-2.6 + i * .95, .02, 1 + .36 * sin(i), .66, .05, .5, '#b9b2a6', .3 * i)
  },
  roses(k) {
    lawn(k, '#7f9e5a')
    stoneWall(k, -3.6, 3.6, .24)
    k.box(0, .015, 3.9, 1.1, .03, 6.6, '#cbb89a')
    // Three arches over the middle path, grown over with roses.
    for (const z of [1.7, 3.7, 5.7]) {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * i / 8, x = 1 * cos(a), y = 1.45 + .95 * sin(a)
        k.ball(x, y, z, .27, .24, .24, green[i % 3])
        k.ball(x * 1.12, y + .13, z - .16, .13, .13, .12, ['#e8637c', '#f7c6cf', '#fff1e6'][(i + z * 2 | 0) % 3])
      }
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { k.box(s, .72, z, .07, 1.44, .07, cream); k.ball(s, .3 + j * .42, z, .21, .25, .21, green[(j + 1) % 3]); k.ball(s * 1.06, .5 + j * .4, z - .17, .11, .11, .1, j % 2 ? '#f7c6cf' : '#e8637c') }
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) bloom(k, s * (1.7 + j * .72), 1.3 + i * 1.6, 1.25, ['#f0b24a', '#fff1e6', '#d9546a', '#f7a9b6'][(i + j) % 4])
  },
  kitchen(k) {
    lawn(k, '#8c6a4c')
    pickets(k, -3.6, 3.6, .24, '#a9784c', .74)
    for (let r = 0; r < 6; r++) {
      const x = -2.9 + r * 1.16
      k.box(x, .06, 3.5, .74, .14, 5, '#6f4f38')
      for (let i = 0; i < 9; i++) {
        const z = 1.3 + i * .55
        if (r === 0) { k.ball(x, .22, z, .24, .16, .24, '#9cc25f'); k.ball(x, .28, z, .13, .13, .13, '#cfe39a') }
        else if (r === 1) { k.ball(x, .28, z, .15, .28, .15, green[1]); if (i % 2) k.ball(x + .12, .2, z, .08, .08, .08, '#e8742c') }
        else if (r === 2) { k.beam([x - .18, .1, z], [x, 1.5, z], .035, '#c39a5a'); k.beam([x + .18, .1, z], [x, 1.5, z], .035, '#c39a5a'); k.ball(x, .7, z, .24, .5, .2, green[0]); k.ball(x + .16, .62 + .2 * (i % 3), z - .1, .08, .08, .08, '#d8402f') }
        else if (r === 3) for (const s of [-1, 1]) k.beam([x, .1, z], [x + s * .16, .62, z + .1], .06, '#7fae58')
        else if (r === 4) { k.ball(x, .24, z, .2, .22, .2, i % 2 ? '#7a3f78' : '#8b4f86'); k.ball(x, .3, z, .26, .1, .26, '#5f8f4c') }
        else { k.beam([x, .1, z], [x, 1.35, z], .04, '#7fae58'); k.ball(x, 1.42, z, .19, .19, .07, '#f5c63a'); k.ball(x, 1.42, z - .05, .09, .09, .05, '#6b4128') }
      }
    }
    // Tool shed with a lean-to roof and a rain barrel.
    k.box(2.6, .95, 6.7, 1.9, 1.9, 1.3, '#a4683c'); k.box(2.6, 2.02, 6.6, 2.2, .1, 1.7, '#5f7f8a', 0, .16); k.box(2.3, .8, 6.03, .7, 1.5, .05, '#7a452c')
    k.cyl(1.2, .42, 6.6, .32, .84, '#7a5a3c', 12); k.cyl(1.2, .84, 6.6, .28, .02, '#6fa9b8', 12)
  },
  blossom(k) {
    lawn(k, '#86ab5c')
    hedge(k, -3.6, -1, .3, .7); hedge(k, 1, 3.6, .3, .7)
    k.box(0, .02, 1.7, 1.3, .04, 3, '#cbb89a')
    stand(k, 'sakura-a', 0, 0, 4.7, 6, 2.5)
    // A ring of a bench round the trunk, too far back to be used from the street.
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; k.box(1.05 * sin(a), .4, 4.7 + 1.05 * cos(a), .88, .08, .36, '#c08a54', a); k.box(1.05 * sin(a), .19, 4.7 + 1.05 * cos(a), .1, .36, .28, '#8a5a35', a) }
    for (let i = 0; i < 26; i++) { const a = chance(i, 5) * TAU, r = 1.5 + 1.8 * chance(i, 6); k.box(r * cos(a), .018, 4.7 + r * .8 * sin(a), .09, .012, .07, '#f8c9d2', a) }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) bloom(k, s * 2.9, 1.6 + i * 1.15, 1.05, ['#fff6de', '#f6d36a'][i % 2])
  },
  meadow(k) {
    lawn(k, '#93b463')
    for (let i = 0; i < 6; i++) { k.cyl(-3.5 + i * 1.4, .36, .24, .055, .72, '#8a5a35', 7); if (i < 5) k.beam([-3.5 + i * 1.4, .58, .24], [-2.1 + i * 1.4, .58, .24], .045, '#c9a878') }
    for (let i = 0; i < 74; i++) {
      const x = -3.4 + 6.8 * chance(i, 11), z = .8 + 6.4 * chance(i, 12), h = .3 + .3 * chance(i, 13)
      k.beam([x, 0, z], [x + .05, h, z], .025, '#6fa24b')
      k.ball(x + .05, h, z, .1, .08, .1, ['#f6d36a', '#fff6f0', '#f08a7c', '#7fa8dc', '#f3b4cf'][i % 5])
    }
    for (let i = 0; i < 7; i++) k.ball(-3 + i, .1, 6.9 - .5 * (i % 2), .5, .34, .4, green[i % 4])
  },
  birches(k) {
    lawn(k, '#7f9e6a')
    hedge(k, -3.6, 3.6, .32, .9, .56)
    for (const [x, z, h] of [[-2.5, 2.4, 5.6], [-.4, 3.9, 6.4], [1.9, 2.6, 5.2], [2.8, 5.6, 6], [-2.2, 6, 5.8]]) stand(k, 'shirakaba', x, 0, z, h, 1.35)
    for (let i = 0; i < 16; i++) k.ball(-3.2 + 6.4 * chance(i, 21), .08, 1.4 + 5.6 * chance(i, 22), .3, .2, .3, ['#a9c07a', '#8aa860', '#dfe7a8'][i % 3])
  },
  lavender(k) {
    lawn(k, '#b7a684')
    stoneWall(k, -3.6, 3.6, .24, '#e4dccb', '#c3b49c')
    // Long rows that draw a pattern when the street is seen from the hill.
    for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) {
      const x = -3.2 + i * .43, z = 1.15 + r * 1.08
      k.ball(x, .17, z, .27, .2, .24, '#7c9a72')
      k.ball(x + .06, .4, z, .2, .19, .17, ['#8f7cc8', '#a48fd8', '#7b68b8'][(i + r) % 3])
    }
  },
  orchard(k) {
    lawn(k, '#8fae5e')
    pickets(k, -3.6, 3.6, .24)
    for (const [i, [x, z]] of [[-2.2, 2.3], [.2, 3.4], [2.5, 2.2], [-1.6, 5.8], [1.7, 6]].entries()) {
      k.cyl(x, .5, z, .12, 1, '#7a5a3c', 7, .09)
      k.ball(x, 1.62, z, 1, .88, .95, green[i % 3], 1)
      for (let j = 0; j < 9; j++) { const a = j * 2.4 + i, y = -.5 + .13 * j; k.ball(x + .96 * cos(a) * Math.sqrt(1 - y * y * .7), 1.62 + .86 * y, z + .92 * sin(a) * Math.sqrt(1 - y * y * .7), .12, .12, .12, '#f0922e') }
    }
    k.box(-.4, .2, 1.2, .62, .34, .42, '#b98a54', .2); for (let j = 0; j < 6; j++) k.ball(-.58 + .18 * (j % 3), .4, 1.12 + .17 * (j >> 1 & 1), .1, .1, .1, '#f0922e')
    k.beam([.9, 0, 3.1], [.62, 1.9, 3.3], .05, '#c39a5a'); k.beam([1.25, 0, 3.3], [.92, 1.9, 3.45], .05, '#c39a5a'); for (let j = 1; j < 6; j++) k.beam([.9 - .28 * j / 6, 1.9 * j / 6, 3.1 + .2 * j / 6], [1.25 - .33 * j / 6, 1.9 * j / 6, 3.3 + .15 * j / 6], .04, '#c39a5a')
  },
  // Timber, sand and tiles wait for the next shop. The place is the first to be built on.
  timber(k) {
    lawn(k, '#b9a78a')
    for (let i = 0; i < 6; i++) k.box(-3.5 + i * 1.4, .42, .24, .09, .84, .09, '#d9a85a')
    for (const y of [.3, .7]) k.box(0, y, .19, 7.1, .11, .04, y < .5 ? '#f3efe4' : '#e8a23a')
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) k.box(-1.5 + (i + j / 2) * .32, .2 + j * .28, 4.3, .28, .24, 4.4, ['#d8b27a', '#c99a62', '#e2c08c'][(i + j) % 3])
    for (const z of [2.8, 5.8]) k.box(-.7, .05, z, 2.3, .1, .16, '#8a5a35')
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) k.box(2 + i * .62, .1 + j * .13, 5.9, .54, .1, .9, j % 2 ? '#4f6f86' : '#5d7f96')
    k.ball(2.3, .05, 2.6, 1.15, .72, .95, '#dcc596'); k.beam([2.9, .3, 2.1], [2.55, 1.35, 2.5], .045, '#a4683c')
    for (const s of [-1, 1]) { k.beam([-2.9 + s * .4, 0, 1.5], [-2.9, 1, 1.6], .06, '#b98a54'); k.beam([-1.5 + s * .4, 0, 1.5], [-1.5, 1, 1.6], .06, '#b98a54') }
    k.box(-2.2, 1.03, 1.6, 2, .07, .22, '#e2c08c')
  },
  stones(k) {
    lawn(k, '#d8d2c2')
    stoneWall(k, -3.6, 3.6, .24, '#6b7175', '#e9e2d2')
    for (const [x, z, r] of [[-1.5, 3.6, 1], [1.7, 4.9, .8]]) for (let j = 1; j < 5; j++) for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20, q = r + j * .3
      k.box(x + q * cos(a), .018, z + q * .8 * sin(a), .3 * q * .98, .02, .06, '#b9b2a0', half - a)
    }
    k.ball(-1.5, .28, 3.6, .74, .62, .55, '#7c7f80'); k.ball(-.8, .14, 3.9, .4, .3, .36, '#8f9190'); k.ball(1.7, .2, 4.9, .58, .4, .48, '#85888a')
    for (const [x, z] of [[-1.5, 3], [1.4, 5.4], [-2.6, 6.4]]) k.ball(x, .05, z, .6, .14, .4, '#7f9e5a')
    stand(k, 'momiji', 2.5, 0, 2.3, 3.9, 1.5)
    // Stone lantern with a small light in it.
    k.cyl(-2.8, .5, 1.6, .13, 1, '#8f9190', 8); k.box(-2.8, 1.04, 1.6, .52, .1, .52, '#a3a5a2'); k.box(-2.8, 1.25, 1.6, .28, .3, .28, '!#ffd98a'); k.cyl(-2.8, 1.52, 1.6, .44, .26, '#8f9190', 4, .1); k.glow(-2.8, 1.25, 1.6, 1.8, 0xffc060, .4); k.light(-2.8, .02, 1.5, 3, 3, 0xffc060, .4)
  },
  dune(k) {
    lawn(k, '#dcc79c')
    for (let i = 0; i < 8; i++) { k.cyl(-3.5 + i, .3 + .06 * (i % 2), .24, .075, .62 + .12 * (i % 2), '#a99c8a', 7); if (i < 7) k.beam([-3.5 + i, .46, .24], [-2.5 + i, .46, .24], .04, '#e8dcc0') }
    for (const [x, z, a, h] of [[-1.7, 5.2, 1.7, .7], [1.9, 3.6, 1.5, .5], [1.2, 6.8, 2, .6]]) k.ball(x, 0, z, a, h, a * .7, '#e3d0a6', 1)
    for (let i = 0; i < 34; i++) {
      const x = -3.3 + 6.6 * chance(i, 31), z = 1.2 + 5.8 * chance(i, 32)
      for (let j = 0; j < 3; j++) k.beam([x, .1, z], [x + .24 * cos(j * 2.1 + i), .85 + .2 * chance(i, j + 40), z + .24 * sin(j * 2.1 + i)], .03, ['#a9b06a', '#c3b878', '#8f9f5c'][j])
    }
    stand(k, 'matsu-b', -1.9, .3, 3.2, 4, 1.7)
    // An old rowing boat, planted with thrift.
    k.group(1.6, .28, 2, .5, () => {
      for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1, w = .52 * Math.sqrt(1 - t * t * .86); for (const s of [-1, 1]) k.box(t * 1.35, 0, s * w, .48, .4, .06, i % 2 ? '#3f7f96' : '#f3efe4', s * t * .5) }
      k.box(0, -.12, 0, 2.1, .1, .7, '#8a6a4a')
      for (let i = 0; i < 9; i++) bloom(k, -1 + i * .25, .16 * sin(i * 2), .8, ['#f08a9c', '#fff1e6'][i % 2])
    })
  },
}

// What the backs of the south row show now that somebody can look at them.
function backyards(k, at) {
  for (const [x, h, tone, second] of [[6.46, 5.2, '#d9cdb8', 0], [-1.04, 5.6, '#8a5a35', 1], [-8.54, 7.4, '#6d3a20', 2], [-16.04, 4.6, '#8c1f18', 0], [-31.04, 4.6, '#8a4a2c', 0]]) { const k = at(x); k.group(x, 0, 51.02, 0, () => {
    k.box(-2.3, 1.1, .03, 1, 2.2, .1, tone); k.box(-2.3, 2.42, .3, 1.3, .08, .6, '#5d676a'); k.box(-1.5, 2, .05, .14, .2, .1, '!#ffe7b0')
    for (const [i, u] of [0, 1.9].entries()) { k.box(u, 1.75, .03, 1.2, .95, .08, '#efe6d6'); k.box(u, 1.75, .045, 1.02, .77, .08, i ? '#7d98a0' : '!#ffe0a0'); k.box(u, 1.75, .06, .05, .77, .08, '#efe6d6') }
    for (let f = 0; f <= second; f++) if (f || second) for (const [i, u] of [-2.3, 0, 2.2].entries()) { const y = 2.95 + f * 1.55; if (y > h - .7) continue; k.box(u, y, .03, 1.1, .95, .08, '#efe6d6'); k.box(u, y, .045, .92, .77, .08, (i + f) % 2 ? '!#ffe0a0' : '#7d98a0'); k.box(u, y, .06, .05, .77, .08, '#efe6d6') }
    k.cyl(3.3, h / 2, .1, .06, h - .3, '#9aa0a4', 7)
    k.box(2.9, .38, .4, .95, .7, .4, '#d5d8d3'); k.cyl(2.8, .4, .61, .24, .02, '#5d676a', 12, .24, half)
    for (let i = 0; i < 3; i++) k.box(.3 + i * .6, .2, .5, .52, .38, .42, ['#b98a54', '#d0b27c', '#5f7f8a'][i])
  }) }
  // The market hall is glass at the back as well: panes and bars, only a few of them lit.
  at(6.46).group(6.46, 0, 51.02, 0, () => {
    const k = at(6.46)
    const top = u => Math.abs(u) < 2.4 ? 5.02 : 4.07 + (3.65 - Math.abs(u)) * .76
    for (let i = 0; i < 10; i++) {
      const u = -3.24 + i * .72, h = top(Math.abs(u) + .36)
      for (const [j, [a, b]] of [[3.08, 3.72], [3.72, 4.3], [4.3, 4.94]].entries()) { const c = Math.min(b, h); if (c - a > .12) k.box(u, (a + c) / 2, .03, .7, c - a, .06, (i * 2 + j) % 7 === 3 ? '!#ffe3a6' : j % 2 ? '#8fb7ab' : '#a5c8bb') }
      if (i) k.box(u - .36, (3.05 + top(u - .36)) / 2, .06, .06, top(u - .36) - 3.05, .08, '#2f7a4a')
    }
    for (const [y, w] of [[3.06, 7.3], [3.72, 7.3], [4.3, 6.6]]) k.box(0, y, .06, w, .07, .09, '#2f7a4a')
    k.box(0, 5.25, -.28, 2.5, .34, .06, '#8fb7ab')
    for (let i = 0; i < 5; i++) k.box(-1.2 + i * .6, 5.25, -.24, .05, .36, .06, '#2f7a4a')
  })
  // The service path between the two rows, closed at the lane by gates of boards.
  k.box(-15.4, -.02, 52.6, 52, .06, 3.1, '#a39a90')
  for (const x of [lane.x0, lane.x1]) {
    for (let i = 0; i < 11; i++) k.box(x, .85, 51.2 + i * .3, .06, 1.7, .27, i % 2 ? '#8a5a35' : '#96653d')
    for (const y of [.4, 1.35]) k.box(x, y, 52.7, .1, .09, 3.2, '#6b4128')
  }
  for (const [i, x] of [-40.5, -36.4, -33.2, -29.4, -11.4, -6.2, -3.8, .8, 8].entries()) stand(at(x), ['kusu', 'momiji', 'hinoki', 'keyaki', 'ichou'][i % 5], x, 0, 53.5, 3.4 + .8 * chance(i, 51), 1.15)
}

const compass = () => new T.MeshLambertMaterial({ transparent: true, depthWrite: false, map: canvas(512, 512, (c, s) => {
  const m = s / 2, disc = (r, color) => { c.fillStyle = color; c.beginPath(); c.arc(m, m, r, 0, 7); c.fill() }
  c.clearRect(0, 0, s, s)
  disc(250, '#c2ae92'); disc(238, '#3f727a'); disc(176, '#d9c8ae'); disc(168, '#4f868c')
  for (let i = 0; i < 48; i++) { c.save(); c.translate(m, m); c.rotate(i * TAU / 48); c.fillStyle = i % 2 ? '#e8d9bd' : '#c98f5a'; c.fillRect(-9, -230, 18, 46); c.restore() }
  // Eight points, one half of each in the light.
  for (const [n, long, wide, a, b] of [[4, 118, 26, '#c98f5a', '#a86f42'], [0, 164, 32, '#fff4dc', '#dcc6a0']]) for (let i = 0; i < 4; i++) {
    c.save(); c.translate(m, m); c.rotate((i + n / 8) * TAU / 4)
    for (const [side, color] of [[1, a], [-1, b]]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.lineTo(side * wide, -wide); c.lineTo(0, -long); c.fill() }
    c.restore()
  }
  disc(15, '#c98f5a')
}) })

// Climbers on the wall of the green shop that is seen from the lane and the shopping street.
function trellis(k) {
  const x = -19.86
  k.group(x, 0, 57.1, -half, () => {
    for (let i = 0; i < 6; i++) k.box(-2.5 + i, 2.95, .05, .06, 5.3, .06, '#8a5a35')
    for (let j = 0; j < 6; j++) k.box(0, .75 + j * .95, .08, 5.3, .06, .05, '#8a5a35')
    for (let i = 0; i < 112; i++) {
      const u = -2.6 + 5.2 * chance(i, 91), top = 3.1 + 2.3 * Math.abs(sin(u * 1.4 + .6)), v = .2 + (top - .2) * chance(i, 92)
      if (Math.abs(u) < .95 && v > .9 && v < 2.55) continue
      k.ball(u, v, .13, .27, .25, .14, green[i % 4])
      if (i % 5 === 0) k.ball(u + .1, v + .1, .27, .1, .1, .06, ['#f6d36a', '#f3b4cf', '#fff4e0'][i % 3])
    }
    k.box(0, .16, .2, 5.4, .32, .4, '#a4553c')
    k.plane(0, 3.02, .29, 2.1, .5, label('緑の店', '#ffecab', '#235e49', 91)); k.box(0, 3.02, .24, 2.24, .62, .08, '#8a5a35')
    k.box(0, 3.42, .42, 1.5, .06, .3, iron); k.box(0, 3.36, .5, 1.2, .04, .1, '!#fff2c4'); k.glow(0, 3.1, .5, 2.6, 0xffe0a0, .28)
  })
}

// Stage of the lane: an arch with the name of the street, lanterns and planters.
function gateway(k, g) {
  const z = 45.75, mid = (lane.x0 + lane.x1) / 2
  for (const s of [-1, 1]) {
    const x = mid + s * 3.45
    g.block(x, z, .4, .4, 5.4)
    k.box(x, .3, z, .56, .6, .56, '#7f7a76'); k.box(x, 2.75, z, .3, 4.9, .3, '#1b4f57'); k.box(x, 5.28, z, .46, .16, .46, brass)
    k.ball(x, 5.55, z, .2, .22, .2, '!#fff2c4', 1); k.glow(x, 5.55, z, 2.4, 0xffc870, .5)
    k.beam([x, 3.6, z], [x - s * .95, 4.55, z], .12, '#1b4f57')
    lantern(k, x - s * .62, 3.25, z - .02, 1.05, false); k.box(x - s * .38, 3.98, z, .6, .07, .07, iron)
    k.light(x - s * .5, .02, z, 5, 5, 0xffc060, .5)
  }
  g.overhead(mid, z, 7.2, .4, 1, 4.42)
  for (let i = 0; i < 12; i++) {
    const t = a => { const u = a / 12 * 2 - 1; return [mid + u * 3.45, 4.62 + .62 * (1 - u * u), z] }
    k.beam(t(i), t(i + 1), .13, '#1b4f57'); if (i) k.ball(...t(i).map((v, j) => j === 1 ? v + .15 : v), .075, .075, .075, i % 2 ? '!#ffd27a' : '!#fff2c4')
  }
  k.box(mid, 4.72, z, 3.3, .86, .16, '#1b4f57'); k.box(mid, 4.72, z, 3.44, .72, .12, brass)
  for (const s of [-1, 1]) k.plane(mid, 4.72, z + s * .09, 3.1, .7, label(s > 0 ? '西の商店街' : '南 通 り', '#fff4d2', '#1b4f57', 91), s > 0 ? 0 : Math.PI)
  k.glow(mid, 4.7, z - .4, 4.6, 0xffcf80, .26)
}

export function southStreet(town, g, scene) {
  // Merged on its own, so that nothing of it is drawn while one looks the other way.
  const root = new T.Group(), k = new Kit(root), behind = new T.Group(), rear = new Kit(behind), at = x => x > eastHalf ? rear : k
  for (const kit of [k, rear]) for (const key of ['solid', 'unlit', 'hot', 'signs', 'trees', 'needles', 'bark', 'flowers', 'flag', 'lanterns', 'wind', 'windTime', 'snow', 'leafAmount', 'canopies']) kit[key] = town[key]
  behind.name = 'south-east'
  scene.add(root, behind)
  const stone = tiled('stone', 10.4, 1.68), brick = tiled('brick', 1.8, 3.4)
  const floors = [worldPlane(root, 52.4, 8.4, stone, -16, 0, 64.2), worldPlane(root, lane.x1 - lane.x0, 15.05, brick, (lane.x0 + lane.x1) / 2, 0, 52.52)]
  // The roadway in brick, with pale kerbs, runs into the lane without a step.
  k.ground(-16.3, .016, 64.2, 51, 4.3, tiled('brick', 11.8, .98))
  for (const s of [-1, 1]) for (const [a, b] of s < 0 ? [[-41.8, -27.4], [-19.7, 9.2]] : [[-41.8, 9.2]]) {
    k.box((a + b) / 2, .034, 64.2 + s * 2.2, b - a, .068, .17, cream)
    for (let i = 0; i < (b - a) / 3; i++) k.box(a + 1.5 + i * 3, .02, 64.2 + s * 3.15, .07, .02, 1.7, '#8f8b98')
  }
  for (const s of [-1, 1]) k.box((lane.x0 + lane.x1) / 2 + s * 2.55, .034, 53.4, .17, .068, 14.6, cream)
  // A compass of stones where the lane meets the street, in front of the bank.
  k.cyl(-23.54, .026, 64.2, 1.75, .02, '#d9c8ae', 36)
  k.ground(-23.54, .04, 64.2, 3.36, 3.36, compass())

  gateway(k, g)
  backyards(k, at)
  trellis(k)
  bankHouse(k, g)
  for (const { side, x, use } of plots) {
    const north = side === 'north', z = north ? south.z0 : south.z1
    if (!gardens[use]) continue
    // Closed towards the street; the kerb of the garden is low, so one looks over it.
    g.block(x, z + (north ? -1 : 1) * .32, wide, .5, .9)
    at(x).group(x, 0, z, north ? Math.PI : 0, () => gardens[use](at(x)))
  }
  // Partings between the plots, and the line of hedges behind the south side.
  for (const [x, a] of [[-34.85, 0], [-27.52, 0], [-12.48, 0], [-5.25, 0], [2.05, 0], [-34.85, 1], [-27.72, 1], [-19.3, 1], [-12.15, 1], [-4.85, 1], [2.45, 1]]) {
    const z = a ? 72.3 : 56.2
    k.box(x, .42, z, .12, .84, 7.2, '#b5a68e'); k.box(x, .86, z, .2, .07, 7.24, '#d9cdb8')
    g.block(x, z, .2, 7.4, .9)
  }
  // The garden beside the lane is seen from the shopping street: roses climb on its rail.
  for (let i = 0; i < 12; i++) { k.ball(lane.x0 - .06, .95, 54.7 + i * .46, .16, .2, .26, green[i % 3]); if (i % 2) k.ball(lane.x0 + .08, 1.05, 54.7 + i * .46, .1, .1, .1, ['#e8637c', '#f7c6cf'][i >> 1 & 1]) }
  k.group(-16.2, 0, 76.1, 0, () => hedge(k, -25.8, 3.2, 0, 1.5, .8))
  rear.group(-16.2, 0, 76.1, 0, () => hedge(rear, 3.2, 26.2, 0, 1.5, .8))
  for (let i = 0; i < 13; i++) if (i !== 4 && i !== 5) stand(at(-41 + i * 4.15), ['kusu', 'ichou', 'keyaki', 'sugi-a', 'momiji', 'hinoki', 'kunugi'][i % 7], -41 + i * 4.15, 0, 76.9 + .4 * (i % 2), 4.6 + 1.5 * chance(i, 61), 1.6)

  // Lamps stand between the plots, left and right in turn, tied by strings of bulbs.
  const north = [-34.85, -12.5, 2.05], southern = [-27.9, -19.2, -4.85, 9.2]
  for (const x of north) lamp(k, g, x, 0, 60.75)
  for (const x of southern) lamp(k, g, x, 0, 67.65)
  const path = [[-34.85, 60.75], [-27.9, 67.65], null, [-19.2, 67.65], [-12.5, 60.75], [-4.85, 67.65], [2.05, 60.75], [9.2, 67.65]]
  for (let i = 1; i < path.length; i++) if (path[i] && path[i - 1]) strand(k, path[i - 1][0], 3.12, path[i - 1][1], path[i][0], 3.12, path[i][1], .42, 10)
  for (const x of [-26.75, -20.3]) lamp(k, g, x, 0, 58.9, .2)
  // Planters along the lane keep to its sides; the view to the bank stays open.
  for (const [x, z] of [[-26.75, 48.4], [-20.35, 48.4], [-26.75, 55.4], [-20.35, 56.2]]) {
    g.block(x, z, .7, 1.7, .62)
    k.box(x, .24, z, .7, .48, 1.7, '#8b6a4d'); k.box(x, .49, z, .78, .07, 1.78, '#c9a878')
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { k.ball(x + s * .16, .62, z - .66 + i * .33, .2, .22, .2, green[(i + s + 1) % 3]); if ((i + s) % 2) k.ball(x + s * .19, .82, z - .66 + i * .33, .1, .09, .1, ['#f6d36a', '#f08a7c', '#fff4e0'][i % 3]) }
  }

  // West end: a camphor tree on a round step, with benches, before a tiled garden wall.
  g.round(-39.9, 64.2, 1.12, .6)
  k.cyl(-39.9, .2, 64.2, 1.12, .4, '#a99c90', 20); k.cyl(-39.9, .43, 64.2, 1.2, .08, '#d9cdb8', 20); k.cyl(-39.9, .475, 64.2, 1.04, .02, '#5d7a45', 20)
  g.round(-39.9, 64.2, .3, 5, .4); g.overhead(-39.9, 64.2, 5, 5, 3.6, 3.3)
  stand(k, 'kusu', -39.9, .46, 64.2, 6.4, 2.7); k.shade(-39.9, .02, 64.2, 6.4)
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; bloom(k, -39.9 + .8 * cos(a), 64.2 + .8 * sin(a), .7, ['#fff4e0', '#f3b4cf'][i % 2]) }
  bench(k, g, -36.9, 0, 61.1, 0); bench(k, g, -36.9, 0, 67.35, Math.PI)
  k.box(-42.35, .8, 64.2, .36, 1.6, 8.8, '#efe6d6'); k.box(-42.35, .2, 64.2, .42, .4, 8.8, '#7f7a76')
  for (const s of [-1, 1]) k.box(-42.35 + s * .2, 1.72, 64.2, .52, .1, 8.9, '#4a5566', 0, 0, -s * .42)
  k.box(-42.35, 1.86, 64.2, .2, .14, 8.9, '#5d6a7d')
  for (let i = 0; i < 6; i++) stand(k, ['keyaki', 'sugi-b', 'ichou', 'kusu', 'hinoki', 'kunugi'][i], -44.6 - .7 * (i % 2), 0, 58 + i * 3.1, 5.6 + 1.4 * chance(i, 71), 1.9)

  // East end: the street stops at a railing, and the sea begins behind the low dunes.
  rail(k, 10.42, 60.1, 10.42, 68.3, 0, 7)
  g.block(10.5, 64.2, .16, 8.6, 1.1, 0)
  k.box(10.6, -.3, 64.2, .5, .7, 8.8, '#9c9395'); k.box(10.6, .06, 64.2, .56, .07, 8.9, cream)
  bench(k, g, 8.2, 0, 64.2, half)
  lamp(k, g, 9.55, 0, 60.6)
  board(k, g, -28.3, 0, 61.2, .5, ['海の見える手すり →', '← 大きな楠'])
  // The ground falls away to the beach in two steps of grass.
  for (const [x, w, y, c] of [[12.6, 3.6, -.3, '#8fae5e'], [16, 4.4, -.52, '#b9b272']]) k.box(x, y - .4, 62, w, .8, 33, c)
  for (let i = 0; i < 36; i++) { const x = 11.6 + 7.6 * chance(i, 81), z = 47 + 30 * chance(i, 82); k.ball(x, -.3 - .055 * (x - 11), z, .42, .2 + .14 * chance(i, 83), .42, ['#7f9e5a', '#a9b06a', '#93b463'][i % 3]); if (i % 3 === 0) k.ball(x + .3, -.05 - .055 * (x - 11), z + .2, .09, .08, .09, ['#f6d36a', '#f3b4cf'][i % 2]) }
  // A rope keeps walkers on the sand off the grass. Marram grass has crept past it.
  for (let i = 0; i <= 12; i++) {
    const x = sands.x - .22 + .12 * sin(i * 1.7), z = 41.7 + i * 2.6, next = sands.x - .22 + .12 * sin(i * 1.7 + 1.7)
    k.cyl(x, -.28, z, .055, .68, i % 2 ? '#a98a66' : '#947452', 6)
    if (i < 12) for (let j = 0; j < 4; j++) { const at = t => [x + (next - x) * t, .0 - .6 * t * (1 - t), z + 2.6 * t]; k.beam(at(j / 4), at(j / 4 + .25), .035, '#e6d3a8') }
  }
  for (let i = 0; i < 30; i++) {
    const x = sands.x - .75 + 1.9 * chance(i, 91) ** 2, z = 42 + 34 * chance(i, 92), h = .34 + .3 * chance(i, 93), c = ['#8aa35c', '#a3ad68', '#c2b878'][i % 3]
    for (let j = 0; j < 4; j++) { const a = i + j * 1.6; k.beam([x, -.62, z], [x + .24 * cos(a), -.62 + h * (1 - .12 * j), z + .24 * sin(a)], .035, c) }
  }
  for (const [x, z, h] of [[15.4, 47.2, 3.7], [14.2, 50.4, 3.1]]) stand(k, 'matsu-b', x, -.45, z, h, 1.35)
  // A dinghy lies keel up on two logs, as fishermen leave them for the winter.
  k.group(20.9, -.6, 56.6, .42, () => { if (typeof embeddedCampus !== 'undefined') k.model(embeddedCampus['shore-boat']) }); k.shade(20.9, -.585, 56.6, 3.9, 2.6)
  for (const u of [-.75, 0, .75]) g.round(20.9 + u * cos(.42), 56.6 - u * sin(.42), .62, .75, -.6)
  k.finish(); rear.finish()
  return { floors, tick: eye => { behind.visible = seesEast(eye) } }
}
