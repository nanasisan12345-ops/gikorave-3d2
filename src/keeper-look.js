// The keeper of the town: a cream-coloured furry suit with the hood up, drawn from the keeper's own
// design. Only the keeper's purse opens it (worker/town.js), so it is not in the list of characters.
export const keeperLook = { key: 'keeper', name: '管理人', fur: '#fbe3b9', shadow: '#ecd0a0', ink: '#1f1713', size: .98, group: 'keeper' }
const robeKey = 'gikorave-3d2.robe.v1'
// Whether the keeper wants to be seen in the suit: yes, until they say otherwise on this device.
export function robeChoice() {
  let on = true
  try { on = localStorage.getItem(robeKey) !== 'off' } catch {}
  return { get on() { return on }, turn() {
    on = !on
    try { localStorage.setItem(robeKey, on ? 'on' : 'off') } catch {}
    return on
  } }
}
// Which drawing a person wears: a number from the characters, or the suit of the keeper.
export const lookOf = p => p.robe ? 'keeper' : p.avatar

const { sin, cos, PI, hypot, max, min } = Math, TAU = PI * 2
const skin = '#fff4e2', pink = '#f8b3b0', deep = '#cfa873', eyeInk = '#33211c'
const f = v => v.toFixed(1)

// Points round a closed shape. `at(t)` gives a place for t from 0 to 1, clockwise from the top.
const ring = (at, n = 200) => Array.from({ length: n }, (_, i) => at(i / n))
const smooth = list => 'M' + list.map(([x, y]) => f(x) + ' ' + f(y)).join('L') + 'Z'
// An outline of fur: short strokes that lie over one another like shingles, each with its tip out,
// all of them falling down from the top on either side.
function coat(list, { long = 8.6, gap = 3.4, out = 1.9, from = 0, to = 1 } = {}) {
  const n = list.length, way = [0]
  for (let i = 1; i <= n; i++) way.push(way[i - 1] + hypot(list[i % n][0] - list[i - 1][0], list[i % n][1] - list[i - 1][1]))
  const all = way[n], point = s => {
    s = ((s % all) + all) % all
    let i = 0
    while (way[i + 1] < s) i++
    const a = list[i], b = list[(i + 1) % n], k = (s - way[i]) / (way[i + 1] - way[i] || 1), d = hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[1] - a[1]) / d, -(b[0] - a[0]) / d]
  }
  let d = ''
  for (const way of [1, -1]) {
    let s = from * all, i = 0
    while (s < min(to, .5) * all) {
      const l = long * (.8 + .4 * Math.abs(sin(i * 2.4 + 1))), [x, y, u, v] = point(way * s), [mx, my, mu, mv] = point(way * (s + l * .55)), [ex, ey, eu, ev] = point(way * (s + l)), tip = out * (.7 + .6 * Math.abs(sin(i * 1.7)))
      d += 'M' + f(x - u * .6) + ' ' + f(y - v * .6) + 'Q' + f(mx + mu * .9) + ' ' + f(my + mv * .9) + ' ' + f(ex + eu * tip) + ' ' + f(ey + ev * tip)
      s += l + gap * .8
      i++
    }
  }
  return d
}
// The tuft at the very top, where the two sides part.
const tuft = (x, y, s = 1) => [-1, 0, 1].map(i => 'M' + f(x + i * 3 * s) + ' ' + f(y + Math.abs(i) * .8) + 'q' + f(i * .5) + ' ' + f(-3 * s) + ' ' + f(i * 2 * s) + ' ' + f((-5 + Math.abs(i)) * s)).join('')
// Three little hairs somewhere on the coat.
const hairs = (x, y, lean = 0, s = 1) => [-1, 0, 1].map(i => 'M' + f(x + i * 3.6 * s) + ' ' + f(y + Math.abs(i) * .6) + 'q' + f(lean * s - .7) + ' ' + f(2.6 * s) + ' ' + f(lean * s) + ' ' + f((5 - Math.abs(i)) * s)).join('')

const round = (cx, cy, rx, ry, k = 1, low = 0) => ring(t => {
  const a = t * TAU, s = sin(a), c = -cos(a)
  return [cx + rx * Math.sign(s) * Math.abs(s) ** k, cy + ry * Math.sign(c) * Math.abs(c) ** k * (c > 0 ? 1 - low : 1)]
})
// The hood, rather wide than high, and flatter below.
const hood = round(96, 72, 69, 46.5, .9), hoodSide = round(88, 72, 62, 46.5, .92)
const trunk = ring(t => {
  const a = t * TAU, c = -cos(a), y = 144.5 + 43.5 * c
  return [96 + sin(a) * (33 + 13 * max(0, min(1, (y - 104) / 56))) * (1 + .12 * (1 - c * c)), y]
})
// Round at the top and a little narrower where they grow out, leaning outward.
const ear = (x, lean) => ring(t => {
  const a = t * TAU, c = -cos(a), s = sin(a)
  return [x + s * (13.6 - .8 * c) + lean * -c * 7, 27.5 + 22 * c]
}, 90)
const ears = [ear(48, -1), ear(144, 1)], earsSide = [ear(112, .5), ear(74, -.3)]
const face = 'M96 41C127 41 147 57 147 81C147 104 129 115 96 115C63 115 45 104 45 81C45 57 65 41 96 41Z'
const seam = 'M47 105Q38 96 38 81C38 54 60 34.5 96 34.5C132 34.5 154 54 154 81Q154 96 145 105'
// Seen from the side the face looks out of the hood, with a small nose.
const faceSide = 'M119 37C136 36 147 47 150 64Q151 73 153 77Q160 80 159.5 87Q158 95 151 97Q145 110 128 113C107 115 94 101 94 79C94 56 104 38 119 37Z'
const seamSide = 'M110 33C94 40 87 57 87 79Q87 99 99 112'
const art = {
  hood: smooth(hood), hoodCoat: coat(hood, { from: .02, to: .415 }), hoodBack: coat(hood, { from: .02 }), hoodSide: smooth(hoodSide), hoodSideCoat: coat(hoodSide, { from: .02 }),
  trunk: smooth(trunk), trunkCoat: coat(trunk, { from: .16 }),
  ears: ears.map(smooth), earCoats: ears.map(e => coat(e, { long: 6.2, out: 1.7, gap: 2.6, from: .045, to: .37 })),
  earsSide: earsSide.map(smooth), earSideCoats: earsSide.map(e => coat(e, { long: 6.2, out: 1.7, gap: 2.6, from: .045, to: .4 })),
}
const pom = round(96, 160, 14, 13), pomSide = ring(t => {
  const a = t * TAU
  return [50 + 17 * sin(a) + 3 * cos(a), 163 - 11 * cos(a) - 5 * sin(a)]
}, 90)
Object.assign(art, { pom: smooth(pom), pomCoat: coat(pom, { long: 6, out: 1.6 }), pomSide: smooth(pomSide), pomSideCoat: coat(pomSide, { long: 6.4, out: 2 }) })

// The browser reads each long outline only once.
let read = false
function prepare() {
  read = true
  for (const [key, d] of Object.entries(art)) art[key] = Array.isArray(d) ? d.map(p => new Path2D(p)) : new Path2D(d)
}
export function keeperLayers(c, { pen, fill, oval }, { back, side, talk, sway, rest }) {
  if (!read) prepare()
  const { fur, shadow, ink } = keeperLook
  function pivot(x, y, angle, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.translate(-x, -y)
    draw()
    c.restore()
  }
  function within(path, draw) {
    c.save()
    c.clip(new Path2D(path))
    draw()
    c.restore()
  }
  function furry(shape, coat, w = 3.7) {
    fill(shape)
    pen(shape, fur, 2.4)
    pen(coat, ink, w)
  }
  return {
    trunk: art.trunk,
    // The arms start further out: the suit is stout.
    shoulder: side ? 0 : 12,
    outline: () => pen(art.trunkCoat, ink, 5.4),
    tail() {
      if (back) return pivot(96, 160, sway * .1, () => {
        furry(art.pom, art.pomCoat, 3.2)
        pen(hairs(96, 160, 1, .9), deep, 1.7)
      })
      if (side) pivot(66, 160, sway * .16, () => {
        furry(art.pomSide, art.pomSideCoat, 3.4)
        pen(hairs(49, 163, -1, .8), deep, 1.6)
      })
    },
    torso() {
      within(art.trunk, () => {
        fill(side ? 'M40 104H66Q56 146 84 190H40Z' : 'M40 170Q96 196 152 170V194H40Z', shadow)
      })
      if (back) return pen(hairs(70, 132, -.6) + hairs(120, 140, .6), deep, 1.8)
      if (side) return pen(hairs(74, 150, -.8), deep, 1.8)
      // A zip down the front: it is a suit, after all.
      pen('M96 124V172', deep, 1.9)
      pen('M93.4 129h5.2M93.4 135h5.2M93.4 141h5.2M93.4 147h5.2M93.4 153h5.2M93.4 159h5.2M93.4 165h5.2', deep, 1.3)
      oval(96, 128.5, 3.5, 4.6, ink)
      oval(96, 128.2, 2, 3, '#ffd062')
      pen(hairs(69, 152, -.6) + hairs(122, 146, .6), deep, 1.8)
    },
    head(frame) {
      const lids = side ? art.earsSide : art.ears, tips = side ? art.earSideCoats : art.earCoats, xs = side ? [112, 74] : [48, 144]
      for (const i of [0, 1]) pivot(xs[i], 44, sway * .06 * (i ? 1 : -1), () => {
        fill(lids[i], side && !i ? shadow : fur)
        pen(tips[i], ink, 3.5)
        pen(tuft(xs[i] + (side ? i ? -2 : 3.5 : i ? 7 : -7), 7.5, .8), ink, 2.2)
        if (!back && !side) pen(hairs(xs[i] + (i ? 4 : -4), 27, i ? 1 : -1, .8), deep, 1.7)
      })
      const shape = side ? art.hoodSide : art.hood
      pen(tuft(side ? 88 : 96, 27), ink, 2.6)
      furry(shape, side ? art.hoodSideCoat : back ? art.hoodBack : art.hoodCoat, 3.7)
      within(shape, () => fill(side ? 'M14 84Q40 122 104 126H14Z' : 'M14 88Q44 124 96 124Q148 124 178 88V130H14Z', shadow))
      // No line where the ears grow out of the hood.
      for (const [i, x] of xs.entries()) oval(x + (side ? 0 : i ? -4 : 4), side ? 41 : 44, 8.6, 9, fur)
      if (back) return pen(hairs(96, 34, .4) + hairs(56, 72, -1) + hairs(136, 80, 1) + hairs(92, 96, .3), deep, 1.8)
      pen(side ? hairs(58, 62, -1) + hairs(72, 98, -.6) : hairs(96, 25, .4, .9) + hairs(36, 66, -1, .8) + hairs(157, 74, 1, .8), deep, 1.8)
      // The hem of the hood, stitched, and the face that looks out of it.
      c.save()
      c.setLineDash([4.6, 3.8])
      pen(side ? seamSide : seam, deep, 1.7)
      c.restore()
      fill(side ? faceSide : face, skin)
      within(side ? faceSide : face, () => fill(side ? 'M96 36H136Q112 46 108 78Q106 104 124 118H92Z' : 'M44 38H148V74Q140 50 96 50Q52 50 44 74Z', '#f7e2c4'))
      pen(side ? faceSide : face, ink, 3.7)
      const smile = frame === 3 || frame === 11, shut = frame === 5, eyes = side ? [[135, 74]] : [[75, 78], [117, 78]]
      for (const [x, y] of eyes) {
        const s = side ? 1 : x < 96 ? -1 : 1
        if (rest > .5) pen('M' + (x - 7) + ' ' + y + 'q7 7 14 0', eyeInk, 3.4)
        else if (shut) pen('M' + (x - 6) + ' ' + (y + 1) + 'h12', eyeInk, 3.6)
        else if (smile) pen('M' + (x - 7) + ' ' + (y + 3) + 'q7 -11 14 0', eyeInk, 3.7)
        else {
          // Tall button eyes of the town, not round shining ones.
          oval(x, y, side ? 4.1 : 4.8, 7.4, eyeInk)
          oval(x + (side ? 1 : 1.3), y - 2.9, 1.5, 2, '#fff')
        }
        if (rest <= .5) pen('M' + (x - 4 * s - 2) + ' ' + (y - 14.5) + 'q3 -3 7 -1.4', eyeInk, 2.1)
      }
      for (const [x, y] of side ? [[114, 92]] : [[60, 95], [132, 95]]) {
        // Cheeks like two drops of jam, with the three lines of the design.
        c.beginPath()
        c.ellipse(x, y, side ? 8.6 : 10.4, 6.4, side ? 0 : x < 96 ? .22 : -.22, 0, TAU)
        c.fillStyle = pink
        c.fill()
        pen([-1, 0, 1].map(i => 'M' + f(x + i * 4.1 + 1) + ' ' + f(y - 2.6) + 'l-2 5.2').join(''), '#d9706c', 2)
      }
      if (side) {
        if (talk || frame === 3) {
          fill('M147 91Q153 92 156 91Q155 101 149 101Q145 99 147 91Z', '#f08a80')
          pen('M147 91Q153 92 156 91Q155 101 149 101Q145 99 147 91Z', ink, 2.6)
        } else pen('M146 90q4 5 10 1', ink, 3)
        oval(157.4, 82, 2.6, 2.2, ink)
        return
      }
      oval(96, 86.5, 3.3, 2.3, ink)
      pen('M96 88Q95 97 85 92.5M96 88Q97 97 107 92.5', ink, 3)
      if (talk || frame === 3) {
        fill('M89.5 95.5Q96 98 102.5 95.5Q102 106 96 106Q90 106 89.5 95.5Z', '#f08a80')
        pen('M89.5 95.5Q96 98 102.5 95.5Q102 106 96 106Q90 106 89.5 95.5Z', ink, 2.5)
      } else pen('M93 101.5q3 1.8 6 0', ink, 2.2)
    },
  }
}
