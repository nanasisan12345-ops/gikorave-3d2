// The hats, the glasses and the headphones that were made in Blender (tools/blender/wear.py), put on a
// figure that is drawn with a pen: the ink round them has the colour and width of the figure's own,
// and stays even when a hat is made wider or lower for a head.
const pictures = typeof embeddedWear === 'undefined' ? null : embeddedWear
const images = {}, waiting = []
export const wear = { ready: false }
export function whenWorn(done) { wear.ready ? done() : waiting.push(done) }
if (pictures && typeof Image !== 'undefined') Promise.all(Object.entries(pictures).map(([name, src]) => {
  const image = images[name] = new Image()
  image.src = src
  return image.decode()
})).then(() => {
  wear.ready = true
  for (const done of waiting.splice(0)) done()
}, () => {}) // Without them the drawings of before are used.

// Dots for each unit of the 192 x 224 of a figure.
const fine = 3, { cos, sin, PI, ceil, hypot, atan2 } = Math
const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: ceil(w), height: ceil(h) })
const kept = new Map()
function keep(key, make) {
  let made = kept.get(key)
  if (!made) {
    if (kept.size > 60) kept.delete(kept.keys().next().value)
    kept.set(key, made = make())
  }
  return made
}
// The shape of a layer in one colour, as a stamp for the ink.
function stamp(layer, color) {
  const s = sheet(layer.width, layer.height), c = s.getContext('2d')
  c.drawImage(layer, 0, 0)
  c.globalCompositeOperation = 'source-in'
  c.fillStyle = color
  c.fillRect(0, 0, s.width, s.height)
  return s
}
function inked(c, layer, ink, w) {
  const shape = stamp(layer, ink), r = w * fine
  for (let i = 0; i < 24; i++) c.drawImage(shape, r * cos(i * PI / 12), r * sin(i * PI / 12))
  c.drawImage(layer, 0, 0)
}
// Grey cloth takes the colour and keeps its folds.
function dyed(layer, color) {
  const s = sheet(layer.width, layer.height), c = s.getContext('2d')
  c.drawImage(layer, 0, 0)
  c.globalCompositeOperation = 'multiply'
  c.fillStyle = color
  c.fillRect(0, 0, s.width, s.height)
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(layer, 0, 0)
  return s
}

// The hats by their number in the wardrobe. In the picture of 192 x 96: the top, and the lower edge in
// the middle, which comes `below` the line of the brim. The layers from the back to the front: name,
// width of the ink, and whether the cloth is dyed. What dangles swings with the walk.
const around = 5
export const hats = {
  1: { name: 'cap', top: 24.5, edge: 76, below: 1.5, wide: 1, layers: [['crown', 2.7, true], ['visor', 2.7, true], ['mark', 1.2]] },
  2: { name: 'hat', top: 15.5, edge: 80.5, below: 3.5, wide: .89, layers: [['brim', 3], ['crown', 2.7], ['ribbon', 1.9, true]] },
  3: { name: 'knit', top: 5, edge: 77, below: 7, wide: .97, layers: [['crown', 2.7, true], ['row', .9], ['cuff', 2.7, true], ['pom', 2.4]] },
  4: { name: 'santa', top: 3, edge: 80, below: 8, wide: .92, layers: [['cone', 2.7, true], ['trim', 2.7]], dangling: [['pom', 2.7]] },
}
// How a hat is set on a head: its lower edge at the line of the brim, its top with the ink
// inside the sheet, also for the bigger characters, who grow upwards from their feet.
export function hatPlace(kind, brim, width, size = 1) {
  const { top, edge, below, wide: factor } = hats[kind]
  const wide = width * factor, low = brim + below, highest = 211 - 209.6 / size + 2.7, high = Math.min(wide * 1.12, (low - highest) / (edge - top))
  return { wide, high, top: low - edge * high }
}
export function drawHat(c, { kind, view, x, brim, width, size, ink, color, sway = 0 }) {
  const { name, layers, dangling } = hats[kind], at = hatPlace(kind, brim, width, size), w = 192 * at.wide, h = 96 * at.high
  for (const some of dangling ? [layers, dangling] : [layers]) {
    const made = keep([name, some === dangling, view, brim, width, size, ink, color].join(), () => {
      const s = sheet((w + around * 2) * fine, (h + around * 2) * fine), out = s.getContext('2d')
      for (const [part, line, cloth] of some) {
        const layer = sheet(s.width, s.height)
        layer.getContext('2d').drawImage(images[name + '-' + part + '-' + view], around * fine, around * fine, w * fine, h * fine)
        inked(out, cloth ? dyed(layer, color) : layer, ink, line)
      }
      return s
    })
    c.drawImage(made, x - w / 2 - around, at.top - around + (some === dangling ? 3 * sway : 0), w + around * 2, h + around * 2)
  }
}

// The headphones: from the front 192 x 112 round the middle of the head, from the side 64 x 112 with
// the cup in the middle, `x` and `y`.
export function headphones(c, { side, x, y, ink, color }) {
  const view = side ? 'side' : 'front', w = side ? 64 : 192, h = 112
  const made = keep(['phones', view, ink, color].join(), () => {
    const s = sheet((w + around * 2) * fine, (h + around * 2) * fine), out = s.getContext('2d')
    for (const [part, line] of [['pads', 2.7], ['shell', 2.7], ['badge', 1.4]]) {
      const layer = sheet(s.width, s.height)
      layer.getContext('2d').drawImage(images['phones-' + part + '-' + view], around * fine, around * fine, w * fine, h * fine)
      inked(out, part === 'shell' ? dyed(layer, color) : layer, ink, line)
    }
    return s
  })
  // The cups are 22 below the middle of the picture. A little narrower, so that they stay inside the
  // drawing on the widest heads.
  const wide = (w + around * 2) * (side ? 1 : .93)
  c.drawImage(made, x - wide / 2, y - 22 - h / 2 - around, wide, h + around * 2)
}

// Of each kind: the picture of the rim and how far the rim reaches in it. The bridge reaches 20 of 24;
// the temple is a slanting piece.
const frames = { glasses: { w: 48, h: 40, rx: 18, ry: 16 }, shades: { w: 60, h: 44, rx: 22, ry: 15 } }
const slant = atan2(-5.8, 14), length = hypot(5.8, 14)
export function glasses(c, { kind = 'glasses', ink, rims, bridge, temples }) {
  const y0 = rims[0].y - 26, high = 52
  const made = keep(kind + JSON.stringify([ink, rims, bridge, temples]), () => {
    const s = sheet(192 * fine, high * fine), out = s.getContext('2d'), frame = sheet(s.width, s.height), f = frame.getContext('2d')
    for (const o of [out, f]) {
      o.scale(fine, fine)
      o.translate(0, -y0)
    }
    const { w: pw, h: ph, rx: px, ry: py } = frames[kind]
    const put = (o, part, { x, y, rx, ry, flip }) => {
      o.save()
      o.translate(x, y)
      o.scale(flip ? -rx / px : rx / px, ry / py)
      o.drawImage(images[kind + '-' + part], -pw / 2, -ph / 2, pw, ph)
      o.restore()
    }
    // Dark glass lets the eyes through a little.
    if (kind === 'shades') {
      out.globalAlpha = .74
      for (const rim of rims) put(out, 'lens', rim)
      out.globalAlpha = 1
      out.lineCap = 'round'
      out.strokeStyle = '#b9dcf5b0'
      for (const { x, y, rx, ry } of rims) for (const [d, w] of [[-.52, 3], [-.26, 1.5]]) {
        out.lineWidth = w
        out.beginPath()
        out.moveTo(x + (d - .1) * rx, y + .12 * ry)
        out.lineTo(x + (d + .1) * rx, y - .36 * ry)
        out.stroke()
      }
    }
    // Clear glass that catches a little of the sky.
    else for (const { x, y, rx, ry } of rims) {
      out.save()
      out.beginPath()
      out.ellipse(x, y, rx, ry, 0, 0, PI * 2)
      out.clip()
      out.fillStyle = '#cfeaff2e'
      out.fillRect(x - rx, y - ry, rx * 2, ry * 2)
      out.lineCap = 'round'
      out.strokeStyle = '#ffffffb8'
      for (const [d, w, l] of [[-.50, 3.4, .30], [-.20, 1.5, .24]]) {
        out.lineWidth = w
        out.beginPath()
        out.moveTo(x + (d - l * .7) * rx, y + (-.42 + l) * ry)
        out.lineTo(x + (d + l * .7) * rx, y + (-.42 - l) * ry)
        out.stroke()
      }
      out.restore()
    }
    for (const [xa, ya, xb, yb] of temples) {
      f.save()
      f.translate((xa + xb) / 2, (ya + yb) / 2)
      // Lit from above on either side.
      if (xb < xa) f.scale(-1, 1)
      f.rotate(atan2(yb - ya, Math.abs(xb - xa)))
      f.scale(hypot(xb - xa, yb - ya) / length, 1)
      f.rotate(-slant)
      f.drawImage(images[kind + '-temple'], -10, -6, 20, 12)
      f.restore()
    }
    if (bridge) {
      const [xa, xb, y] = bridge, w = (xb - xa) / 20 * 24
      f.drawImage(images[kind + '-bridge'], (xa + xb - w) / 2, y - 6, w, 12)
    }
    for (const rim of rims) put(f, 'rim', rim)
    out.setTransform(1, 0, 0, 1, 0, 0)
    inked(out, frame, ink, 1.2)
    return s
  })
  c.drawImage(made, 0, y0, 192, high)
}
