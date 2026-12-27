import { hatted, wardrobe } from './outfit.js'
// The keeper of the town: a cream-coloured furry suit with the hood up, drawn from the keeper's own
// design. Only the keeper's purse opens it (worker/town.js), so it is not in the list of characters.
export const keeperLook = { key: 'keeper', name: '管理人', fur: '#fae4bd', shadow: '#dfc297', ink: '#1f1611', size: 1, group: 'keeper' }
const robeKey = 'gikorave-3d2.robe.v1', knownKey = 'gikorave-3d2.keeper.v1', walletKey = 'gikorave.wallet.v1.'
// Whether the keeper wants to be seen in the suit: yes, until they say otherwise on this device.
// Purses are kept under the nickname. The device remembers which of them was the keeper's the last
// time, so that the entrance can offer the suit, and open that purse under any nickname. What others
// see is still up to the town.
export function robeChoice() {
  let on = true, home = null
  const keep = (key, value) => { try { localStorage.setItem(key, value) } catch {} }
  try {
    on = localStorage.getItem(robeKey) !== 'off'
    home = localStorage.getItem(knownKey)
    // Not written down yet: the copies of the purses on this device tell.
    if (home === null) for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key.startsWith(walletKey) && JSON.parse(localStorage.getItem(key))?.keeper) { home = key.slice(walletKey.length); break }
    }
  } catch {}
  return {
    get on() { return on },
    get known() { return !!home },
    // Whose purse to open: the keeper's when they come in the suit, otherwise that of the nickname.
    purseOf(name) { return on && home || name },
    wear(value) {
      if (value === on) return
      on = value
      keep(robeKey, on ? 'on' : 'off')
    },
    turn() { this.wear(!on); return on },
    // The town has said whether the purse of this name is the keeper's.
    know(name, value) {
      if (value ? name === home || home && !on : name !== home) return
      home = value ? name : ''
      keep(knownKey, home)
    },
  }
}
// Which drawing a person wears: a number from the characters, or the suit of the keeper.
// 'regular' is somebody of the town with a look of their own (regular-look.js).
export const lookOf = p => p.robe ? 'keeper' : p.look ?? p.avatar

const { sin, cos, abs, hypot, PI } = Math, TAU = PI * 2
const skin = '#fcf0d8', pink = '#f9b9bc', tan = '#e3c99c'
const f = v => v.toFixed(1)

// A smooth line through the points of the design, closed or open.
function through(points, open = false, steps = 14) {
  const n = points.length, at = i => open ? points[Math.max(0, Math.min(n - 1, i))] : points[(i + n) % n], out = []
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let k = 0; k < steps; k++) {
      const t = k / steps
      out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)))
    }
  }
  if (open) out.push(points[n - 1])
  return out
}
const flip = points => points.map(([x, y]) => [192 - x, y])
const both = points => [...points, ...flip(points).reverse()]
const path = (list, open) => 'M' + list.map(([x, y]) => f(x) + ' ' + f(y)).join('L') + (open ? '' : 'Z')
// The ink of the fur along a line: strokes with a gap between them, each beginning a little inside
// and leaving with its tip out, the way hair lies. `out` is the side it leaves to.
function coat(list, { long = 9, gap = 2.5, tip = 1.15, out = 1 } = {}) {
  const way = [0]
  for (let i = 1; i < list.length; i++) way.push(way[i - 1] + hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]))
  const all = way.at(-1), point = (s, off) => {
    let i = 0
    while (i < list.length - 2 && way[i + 1] < s) i++
    const [a, b] = [list[i], list[i + 1]], k = Math.min(1, (s - way[i]) / (way[i + 1] - way[i] || 1)), d = hypot(b[0] - a[0], b[1] - a[1]) || 1
    return f(a[0] + (b[0] - a[0]) * k + (b[1] - a[1]) / d * off * out) + ' ' + f(a[1] + (b[1] - a[1]) * k - (b[0] - a[0]) / d * off * out)
  }
  let d = ''
  for (let s = 0, i = 0; s < all - 2; i++) {
    const l = Math.min(all - s, long * (.8 + .4 * abs(sin(i * 2.4 + 1))))
    // Each stroke is a little rounder than the shape itself, like a scale.
    d += 'M' + point(s, -1.1)
    for (let k = 1; k < 7; k++) d += 'L' + point(s + l * k / 6, -1.1 + (1.1 + tip * (.6 + .5 * abs(sin(i * 1.7)))) * k / 6 + .55 * sin(PI * k / 6))
    s += l + gap
  }
  return d
}
// A few thin hairs side by side, the last ones shorter.
const hairs = (x, y, lean = -.6, s = 1) => [6, 5.2, 3.6].map((h, i) => 'M' + f(x + (i - 1) * 3.7 * s) + ' ' + f(y - 2.6 + i * .5) + 'q' + f((lean * h * .1 - 1.1) * s) + ' ' + f(h * .5 * s) + ' ' + f(lean * h * .34 * s) + ' ' + f(h * s)).join('')
// Where the fur parts at the top: hairs that stand up like a fan.
const fan = (x, y, wide, s = 1) => [-2, -1, 0, 1, 2].map(i => 'M' + f(x + i * wide) + ' ' + f(y + abs(i) * .7) + 'q' + f(i * .5) + ' ' + f(-2.4 * s) + ' ' + f(i * 1.2) + ' ' + f(-4.6 * s)).join('')

// The places below were measured on the design, front, side and back, in the space of 192 x 224.
const hoodRight = [[96, 28.5], [122, 33], [147, 47], [164, 66], [174, 88], [174, 108], [167, 125], [155, 137], [138, 142]]
const hood = through(both(hoodRight.slice(1)).concat([[96, 28.5]])), hoodEdge = through(hoodRight, true)
const below = edge => edge.filter(([, y]) => y > 48 && y < 138)
const face = through(both([[118, 57], [138, 69], [150, 86], [151.6, 102], [146, 121], [132, 132.5], [112, 136.8]]).concat([[79, 55], [96, 53.6]].slice(1)))
const earRight = [[121.5, 36.5], [124, 23], [133, 13.5], [143, 10], [150, 15], [152, 27], [150, 38], [142.5, 46]]
const trunkRight = [[132, 128], [143, 140], [144, 152], [142.5, 164], [138, 175], [131, 184], [122, 190.5], [111, 194]]
const trunk = through(both(trunkRight)), trunkEdge = through(trunkRight.slice(1), true)
const hoodBehind = [[138, 39], [119, 31], [96, 29.5], [76, 32], [58, 37], [41, 49.5], [28, 65], [21, 86], [21.5, 106], [28, 123], [40, 133], [57, 139.5]]
const hoodSide = through([...hoodBehind, [84, 143], [120, 140], [142, 132], [150, 90], [148, 50]])
const faceSideAt = [[144.6, 51.5], [153, 60], [158.5, 75], [160.2, 89], [161, 95.5], [165.5, 101], [166.5, 109], [161, 121], [150, 130], [133, 134.6], [117, 132], [105.5, 121], [101, 104], [103, 86], [111, 69], [126, 56.5]]
const earNear = [[93.6, 41], [92, 25], [85, 16], [75, 13], [66, 17], [63, 28], [64, 38], [70, 47]], earFar = [[94, 30], [95, 19], [105, 11], [114, 16], [119, 31]]
const trunkSide = through([[62, 128], [55, 142], [51, 154], [52, 166], [57, 177], [66, 186], [80, 192], [97, 194], [114, 191], [129, 182], [138, 168], [140.5, 152], [139, 138], [128, 128]])
const backSide = through([[55, 142], [51, 154], [52, 166], [57, 177], [66, 186], [80, 192], [90, 194]], true), frontSide = through([[140, 137], [140.5, 152], [138, 168], [129, 182], [114, 191], [105, 194]], true)
const tailAt = [[64, 163], [50, 163.5], [39, 167], [33.5, 174], [37, 182.5], [47, 187], [62, 185]]
const pom = through(Array.from({ length: 12 }, (_, i) => [96 + 13 * sin(i * TAU / 12), 172 - 13 * cos(i * TAU / 12)]))
const mirror = list => flip(list)
// The top of the hood from the side, up to the forehead.
const hoodBrow = [...hoodSide.slice(0, 29).reverse(), ...hoodSide.slice(-14).reverse()]
const crownRight = hoodEdge.filter(([x]) => x > 105 && x < 123)
const open = list => path(list, true)
// The same curve as the closed shape, without the side where it grows out of something.
const rim = points => through(points).slice(0, (points.length - 1) * 14 + 1)
const hoodOut = hoodEdge.filter(([, y]) => y < 138), hoodTip = hoodEdge.filter(([, y]) => y > 135 && y < 140.4)
const art = {
  // Where fur meets the open air a thin line runs below the strokes, so no colour gets out between them.
  hoodRim: open(hoodOut) + open(mirror(hoodOut)),
  // Down to the shoulders, while the arms hang there.
  hoodTips: open(hoodTip) + open(mirror(hoodTip)),
  earRims: [mirror, l => l].map(way => open(way(rim(earRight)))),
  hoodSideRim: open(hoodSide.slice(0, 11 * 14 + 1)) + open(hoodSide.slice(-14).concat([hoodSide[0]])),
  earNearRim: open(rim(earNear)), earFarRim: open(rim(earFar)),
  trunkRim: open(through(trunkRight, true)) + open(mirror(through(trunkRight, true))) + 'M80 194.4H112',
  trunkSideRim: open(trunkSide.slice(0, 13 * 14)), tailRim: open(rim(tailAt)),
  hood: path(hood), hoodInk: coat(below(hoodEdge), { long: 9.6 }) + coat(below(mirror(hoodEdge)), { long: 9.6, out: -1 }),
  hoodWhole: coat(hoodOut, { long: 9.6 }) + coat(mirror(hoodOut), { long: 9.6, out: -1 }),
  hoodSideWhole: coat(through(hoodBehind, true), { long: 9.5, out: -1 }) + coat(hoodBrow.filter(([x]) => x > 110), { long: 8, gap: 2.4 }),
  // Drawn through between the ears, except where the hair parts.
  crown: open(crownRight) + open(mirror(crownRight)),
  face: path(face), faceInk: path(through([[74.5, 136.2], [60, 132.5], [46, 121], [40.4, 102], [42, 86], [54, 69], [74, 57], [96, 53.6], [118, 57], [138, 69], [150, 86], [151.6, 102], [146, 121], [132, 132.5], [117.5, 136.2]], true), true),
  ears: [path(through(earRight.map(([x, y]) => [192 - x, y]))), path(through(earRight))],
  // One solid line up from the hood, then loose hair round the tip.
  earInk: [mirror, l => l].map((way, i) => { const e = way(rim(earRight)); return path(e.slice(0, 22), true) + coat(e.slice(26, 38), { long: 6, gap: 2, out: i ? 1 : -1 }) + coat(e.slice(58), { long: 7, gap: 2.4, out: i ? 1 : -1 }) }),
  hoodSide: path(hoodSide), hoodSideInk: coat(through(hoodBehind, true).filter(([x, y]) => x < 62 || y > 60), { long: 9.5, out: -1 }) + coat(hoodBrow.filter(([x]) => x > 110), { long: 8, gap: 2.4 }),
  faceSide: path(through(faceSideAt)), faceSideInk: path(through([[143, 132.5], ...faceSideAt.slice(1, 9).reverse(), faceSideAt[0], ...faceSideAt.slice(9).reverse()].slice(0, 0).concat([[141, 133], [150, 130], [161, 121], [166.5, 109], [165.5, 101], [161, 95.5], [160.2, 89], [158.5, 75], [153, 60], [144.6, 51.5], [126, 56.5], [111, 69], [103, 86], [101, 104], [105.5, 121], [117, 132], [130, 134.6]]), true), true),
  earNear: path(through(earNear)), earNearInk: (e => path(e.slice(0, 14), true) + coat(e.slice(18, 34), { long: 6, gap: 2, out: -1 }) + coat(e.slice(58), { long: 7, gap: 2.4, out: -1 }))(rim(earNear)),
  earFar: path(through(earFar)), earFarInk: (e => coat(e.slice(0, 20), { long: 6, gap: 2 }) + coat(e.slice(34), { long: 7, gap: 2 }))(rim(earFar)),
  trunk: path(trunk), trunkInk: coat(trunkEdge, { long: 6.6, gap: 2.4 }) + coat(mirror(trunkEdge), { long: 6.6, gap: 2.4, out: -1 }) + 'M83 194.4H89M103 194.4H109' + 'M92.5 193l-.6 2.6M96 193.4v2.4M99.5 193l.6 2.6',
  trunkSide: path(trunkSide), trunkSideInk: coat(backSide, { long: 7, gap: 2.4, out: -1 }) + coat(frontSide, { long: 7, gap: 2.4 }),
  tail: path(through(tailAt)), tailInk: coat(through(tailAt, true), { long: 8, gap: 2.2, out: -1 }),
  pom: path(pom), pomInk: coat([...pom, pom[0]], { long: 6, gap: 2.6, tip: 1.1 }),
}

// The browser reads each long outline only once.
let read = false
function prepare() {
  read = true
  for (const [key, d] of Object.entries(art)) art[key] = Array.isArray(d) ? d.map(p => new Path2D(p)) : new Path2D(d)
}
const mix = (a, b, t) => a + (b - a) * t
// Riding, the legs grow out further to the front, above the pedals. They never get longer than this.
const rideHip = (i, side) => { const s = i === 12 ? -1 : 1; return [side ? 107 + s * 2 : 96 + s * 20.5, 183] }
export const longest = 27
const reach = l => l < 17 ? l : 17 + (longest - 17) * (1 - Math.exp((17 - l) / (longest - 17)))
// The poses of the town belong to long limbs and a small head. Here they become short arms further
// down and short legs. A hand that holds something stays where the thing is.
export function suitPose(p, motion, gesture, side, back, rest) {
  const moving = Math.min(1, (motion?.walking || 0) + (motion?.dancing || 0) + (motion?.sitting || 0) + (motion?.swim || motion?.balance ? 1 : 0))
  const lively = gesture || motion?.wave || motion?.swim || motion?.balance ? 1 : motion?.dancing || (motion ? 0 : 1) * 0
  for (const i of [0, 6]) {
    const s = i ? 1 : -1, x = side ? 95 + s * 2 : 96 + s * 48.5, y = 147, holds = motion?.ride || motion?.rod || motion?.keys || motion?.grip && (i === 6) === (motion.grip.x > 96) || motion?.drink && !i
    const k = mix(.42, .78, lively)
    if (holds) {
      p[i + 2] = (x + p[i + 4]) / 2 + (side ? 0 : s * 6)
      p[i + 3] = (y + p[i + 5]) / 2 + 9
    } else for (const j of [2, 4]) {
      // At rest they hang straight down, a little round on the outside.
      const hang = side ? k : mix(j === 2 ? .3 : .18, k, Math.max(lively, motion?.sitting || 0))
      p[i + j] = Math.max(12, Math.min(180, x + (p[i + j] - p[i]) * hang))
      p[i + j + 1] = y + (p[i + j + 1] - p[i + 1]) * k
    }
    p[i] = x
    p[i + 1] = y
  }
  // The feet go round with the pedals as far as such short legs reach.
  if (motion?.ride) for (const i of [12, 14]) {
    const [hx, hy] = rideHip(i, side), dx = p[i] - hx, dy = p[i + 1] - hy, l = hypot(dx, dy) || 1, k = reach(l) / l
    p[i] = hx + dx * k
    p[i + 1] = hy + dy * k
  } else for (const i of [12, 14]) {
    const s = i === 12 ? -1 : 1
    p[i] = side ? mix(96 + s * 3.5, 96 + (p[i] - 96) * mix(.52, .8, motion?.sitting || 0), rest ? 1 : moving) : 96 + (p[i] - 96) * .84
    p[i + 1] = Math.min(201, p[i + 1] + 2)
  }
  // The mouth is lower down than in the other faces.
  if (motion?.drink && !back) p[5] += 15 * motion.sip
  return p
}

// Under water the diving mask takes the place of what is worn on the face.
export const wornAt = (outfit, swim) => swim === 2 && outfit?.[1] ? outfit.map((n, i) => i === 1 ? 0 : n) : outfit

export function drawKeeper(c, { pen, fill, oval }, { p, character, clothes, side, back, talk, frame, sway, rest, sit, tilt, part, ride }) {
  if (!read) prepare()
  const { fur, shadow, outfit } = character, ink = character.ink, line = 3.3, dark = outfit?.[4] ? shadow : tan
  const cheek = wardrobe[6][2][outfit?.[6]] || pink, bare = !outfit?.[2] && !outfit?.[3]
  function pivot(x, y, angle, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.translate(-x, -y)
    draw()
    c.restore()
  }
  function within(shape, draw) {
    c.save()
    c.clip(shape)
    draw()
    c.restore()
  }
  // The colour ends in the middle of the ink.
  function furry(shape, strokes, rim, w = line, color = fur) {
    if (rim) pen(rim, ink, 2.7)
    fill(shape, color)
    pen(strokes, ink, w)
  }
  const strokes = (d, w = 1.15) => pen(d, ink, w)
  const raised = i => p[i + 5] < 143 || p[i + 3] < 128
  function arm(i, far) {
    const s = i ? 1 : -1, w = side && p[i + 5] > 150 ? 18 : 13, color = far ? shadow : fur
    const d = 'M' + f(p[i]) + ' ' + f(p[i + 1]) + 'Q' + f(p[i + 2]) + ' ' + f(p[i + 3]) + ' ' + f(p[i + 4]) + ' ' + f(p[i + 5])
    pen(d, ink, w + line * 2)
    pen(d, color, w)
    // Open at the shoulder, where it grows out of the coat.
    oval(p[i] - (side ? 0 : s * 3.8), p[i + 1] - 2.5, side ? w / 2 + 3.6 : 8.4, 8, color)
    if (!far && p[i + 5] > 150) strokes(hairs(p[i + 4], p[i + 5] - 1, s * .7, .72))
  }
  // A leg is one soft shape from the coat to the toes, wide where it grows out and open there, so
  // that it never looks like a part that was put on.
  function leg(i) {
    const s = i === 12 ? -1 : 1, far = side && s > 0, color = far ? shadow : fur, [hx, hy] = ride ? rideHip(i, side) : [side ? 96 + s * 2 : 96 + s * 20.5, sit && side ? 182 : 185], x = p[i], y = p[i + 1] + (sit && !side && !back ? -3 : 1.5)
    if (sit && !side && !back) {
      // Sitting, the feet point at whoever looks.
      oval(x, y + 1, 11 + line, 9.4 + line, ink)
      oval(x, y + 1, 11, 9.4, color)
      return oval(x, y + 5.6, 7.6, 3.2, dark)
    }
    const l = Math.max(7, hypot(x - hx, y - hy)), u = (x - hx) / l, v = (y - hy) / l, w = side ? 1 : s, toe = side ? 3 : 1.2
    const at = ([along, out]) => [hx + u * along + v * out * w, hy + v * along - u * out * w]
    const line1 = through([[-2, 13.5], [l * .4, 10.6], [l - 4, 9], [l + 2, 9.8 + toe], [l + 6, 7.4 + toe], [l + 7.8, 1 + toe], [l + 6.2, -7.4], [l + 1.6, -9.8], [l - 4, -8.8], [l * .4, -10], [-2, -12.5]].map(at), true, 6)
    // The ink begins where the coat ends.
    const d = path(line1, true), edge = path(v > .8 ? line1.slice(5, -5) : line1, true)
    fill(d, color)
    pen(edge, ink, line)
    // The coat runs on into it.
    const top = [[-9, 9], [2, 10.2], [2, -9.2], [-9, -8]].map(at).map(([a, b]) => [a, v > .8 ? b : Math.min(b, 187)])
    fill(path(top), color)
    if (far) return
    within(new Path2D(d), () => oval(...at([l + 6.6, toe * .6]), 8, 2.6, dark))
    pen(edge, ink, line)
    strokes('M' + f(x - 2) + ' ' + f(y - 8) + 'l-.8 3.8M' + f(x + 1.6) + ' ' + f(y - 7.4) + 'l-.7 3')
  }

  // Beside a bicycle the far arm and leg are drawn alone, behind its frame.
  if (part === 'far') {
    arm(6, true)
    return leg(14)
  }
  if (side) {
    pivot(64, 172, sway * .16, () => {
      furry(art.tail, art.tailInk, art.tailRim)
      oval(49, 182, 8, 2.6, dark)
    })
    if (!part) {
      if (!raised(6)) arm(6, true)
      leg(14)
    }
    furry(art.trunkSide, art.trunkSideInk, art.trunkSideRim)
    leg(12)
    clothes?.torso()
    if (bare) strokes(hairs(75, 172))
    if (!raised(0)) arm(0)
    clothes?.scarf()
  } else {
    furry(art.trunk, art.trunkInk, art.trunkRim)
    for (const i of [12, 14]) leg(i)
    clothes?.torso()
    if (back) pivot(96, 172, sway * .1, () => {
      furry(art.pom, art.pomInk, null, 2.9)
      oval(97, 180, 7, 2.6, dark)
      strokes(hairs(96, 172, -.5, .7))
    })
    else if (bare) strokes(hairs(94.5, 147, -.3) + hairs(62, 170, .9) + hairs(131, 172, -.9))
    for (const i of [0, 6]) if (back || rest || !raised(i)) arm(i)
    clothes?.scarf()
  }
  c.save()
  tilt()
  head()
  c.restore()
  // Raised, the short arms pass in front of the wide hood.
  if (!back && !rest) for (const i of side ? [0] : [0, 6]) if (raised(i)) arm(i)

  function head() {
    // Under a hat the ears are tucked away, and the fur of the hood runs on where they were.
    const lift = sway * .05, hat = hatted(outfit)
    // Bare, the hood runs into the coat. Over clothes it ends in a line.
    if (!bare) {
      const under = new Path2D(), half = side ? 32 : outfit[2] ? 40 : 34
      under.rect((side ? 100 : 96) - half, 128, half * 2, 40)
      within(under, () => pen(side ? art.hoodSide : art.hood, ink, 7.4))
    }
    if (side) {
      if (!hat) pivot(107, 30, lift, () => {
        furry(art.earFar, art.earFarInk, art.earFarRim, 3, shadow)
        strokes(fan(105.5, 14.5, 2.4))
      })
      furry(art.hoodSide, hat ? art.hoodSideWhole : art.hoodSideInk, art.hoodSideRim)
      within(art.hoodSide, () => fill('M28 121q3 4 7 5q1 3 6 3q2 3 6 2q3 3 7 2q3 3 7 1q3 3 7 1q3 1 5 3L70 146H20Z', dark))
      clothes?.phones()
      clothes?.crown()
      if (!hat) pivot(80, 42, -lift, () => {
        pen(art.earNearRim, ink, 2.7)
        fill(art.earNear)
        within(art.earNear, () => fill('M60 36q3 3 6 2q2 3 5 2q3 2 7 3L74 50H58Z', dark))
        pen(art.earNearInk, ink, 3)
        strokes(fan(75.5, 17, 2.6))
        strokes(hairs(78, 40, .8, .6))
      })
      strokes(hairs(41, 73, .9))
      fill(art.faceSide, skin)
      pen(art.faceSideInk, ink, line)
      looks([[142, 93]])
      clothes?.head()
      return
    }
    if (!rest) pen(art.hoodTips, ink, 2.7)
    furry(art.hood, hat ? art.hoodWhole : art.hoodInk, art.hoodRim)
    pen(art.crown, ink, line)
    strokes(fan(96, 32.5, 3))
    clothes?.phones()
    if (!hat) for (const i of [0, 1]) pivot(i ? 136 : 56, 41, lift * (i ? 1 : -1), () => {
      const s = i ? 1 : -1
      pen(art.earRims[i], ink, 2.7)
      fill(art.ears[i])
      within(art.ears[i], () => fill(i ? 'M154 35q-3 3-6 2q-2 3-5 2q-3 3-7 2L140 50H154Z' : 'M38 35q3 3 6 2q2 3 5 2q3 3 7 2L52 50H38Z', dark))
      pen(art.earInk[i], ink, 3)
      strokes(fan(96 + s * 46, 14, 2.8))
      strokes(hairs(96 + s * 41.5, 37.5, s * .9, .7))
    })
    if (back) return clothes?.crown()
    strokes((outfit?.[0] ? '' : hairs(96, 45, -.3)) + hairs(34, 71, .9) + hairs(160, 85, -.9))
    fill(art.face, skin)
    pen(art.faceInk, ink, line)
    pen('M81.5 137.2Q96 138.6 110 137.2', ink, 2.5)
    looks([[74, 96.3], [118, 96.3]])
    clothes?.crown()
    clothes?.head()
  }
  function looks(eyes) {
    const smile = frame === 3 || frame === 11, open = talk || frame === 3
    for (const [x, y] of eyes) {
      if (rest > .5) pen('M' + (x - 7) + ' ' + y + 'q7 6.5 14 0', ink, 3.2)
      else if (frame === 5) pen('M' + (x - 6.5) + ' ' + (y + 1) + 'h13', ink, 3.4)
      else if (smile) pen('M' + (x - 7) + ' ' + (y + 3.4) + 'q7 -11 14 0', ink, 3.4)
      else {
        // Round and black, with a large light above and a thin one below.
        oval(x, y, side ? 6 : 7.8, 7.8)
        oval(x + (side ? 1.6 : .3), y - 2.2, side ? 1.9 : 3.5, side ? 2.7 : 3.1, '#fff')
        pen('M' + f(x - (side ? 1.4 : 2.6)) + ' ' + f(y + 3.3) + 'q' + (side ? 1.5 : 2.6) + ' 1.5 ' + (side ? 3 : 5.2) + ' 0', '#fff', 1.25)
      }
      const brow = side ? x : x + (x < 96 ? 3.3 : -3.3)
      pen('M' + f(brow - 1) + ' ' + f(y - 16) + 'h2', ink, 2.5)
    }
    if (side) {
      if (outfit?.[6] !== 1) oval(127, 109, 13.2, 12, cheek)
      if (open) {
        fill('M151.5 106.5Q157 109 162 106.5Q161 116 156 116Q152 115 151.5 106.5Z', '#f08a80')
        pen('M151.5 106.5Q157 109 162 106.5Q161 116 156 116Q152 115 151.5 106.5Z', ink, 2.4)
      } else pen('M152 107Q156.5 113 162 107.4', ink, 2.9)
      return
    }
    if (outfit?.[6] !== 1) for (const x of [56, 136]) {
      oval(x, 108, 11.7, 8.4, cheek)
      pen([-1, 0, 1].map(i => 'M' + f(x + i * 6.6 + 1.5) + ' 105.2L' + f(x + i * 6.6 - 1.4) + ' 111').join(''), ink, 2.5)
    }
    pen('M96 106.6V110.2M96 110.2Q92.4 115 88.6 112.4Q86.8 111 86.6 109M96 110.2Q99.6 115 103.4 112.4Q105.2 111 105.4 109', ink, 2.9)
    if (open) {
      const mouth = 'M90.4 115.4Q96 113.4 101.6 115.4Q101.6 124.6 96 124.6Q90.4 124.6 90.4 115.4Z'
      fill(mouth, '#f08a80')
      pen(mouth, ink, 2.4)
    } else pen('M93 118.8q3 1.7 6 0', ink, 2.4)
  }
}
