// The straw hat and the round glasses that were made in Blender (tools/blender/wear.py), put on a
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

// In the picture of 192 x 96: the top of the crown and the lower edge of the brim in the middle.
export const hatTop = 15.5, hatEdge = 80.5, around = 5
// How a hat is set on a head: its lower edge just below the line of the brim, its top with the ink
// inside the sheet, also for the bigger characters, who grow upwards from their feet.
export function hatPlace(brim, wide, size = 1) {
  const edge = brim + 3.5, highest = 211 - 209.6 / size + 2.7, high = Math.min(wide * 1.12, (edge - highest) / (hatEdge - hatTop))
  return { wide, high, top: edge - hatEdge * high }
}
export function strawHat(c, { view, x, brim, wide, size, ink, color }) {
  const at = hatPlace(brim, wide, size), w = 192 * at.wide, h = 96 * at.high
  const made = keep(['hat', view, brim, wide, size, ink, color].join(), () => {
    const s = sheet((w + around * 2) * fine, (h + around * 2) * fine), out = s.getContext('2d')
    for (const [part, line] of [['brim', 3], ['crown', 2.7], ['ribbon', 1.9]]) {
      const layer = sheet(s.width, s.height)
      layer.getContext('2d').drawImage(images['hat-' + part + '-' + view], around * fine, around * fine, w * fine, h * fine)
      inked(out, part === 'ribbon' ? dyed(layer, color) : layer, ink, line)
    }
    return s
  })
  c.drawImage(made, x - w / 2 - around, at.top - around, w + around * 2, h + around * 2)
}

// The rim is .18 x .16 in a picture of .48 x .40; the bridge reaches .20 of .24; the temple is a slanting piece.
const slant = atan2(-5.8, 14), length = hypot(5.8, 14)
export function glasses(c, { ink, rims, bridge, temples }) {
  const y0 = rims[0].y - 26, high = 52
  const made = keep('glasses' + JSON.stringify([ink, rims, bridge, temples]), () => {
    const s = sheet(192 * fine, high * fine), out = s.getContext('2d'), frame = sheet(s.width, s.height), f = frame.getContext('2d')
    for (const o of [out, f]) {
      o.scale(fine, fine)
      o.translate(0, -y0)
    }
    // Clear glass that catches a little of the sky.
    for (const { x, y, rx, ry } of rims) {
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
      f.drawImage(images['glasses-temple'], -10, -6, 20, 12)
      f.restore()
    }
    if (bridge) {
      const [xa, xb, y] = bridge, w = (xb - xa) / 20 * 24
      f.drawImage(images['glasses-bridge'], (xa + xb - w) / 2, y - 6, w, 12)
    }
    for (const { x, y, rx, ry, flip } of rims) {
      f.save()
      f.translate(x, y)
      f.scale(flip ? -rx / 18 : rx / 18, ry / 16)
      f.drawImage(images['glasses-rim'], -24, -20, 48, 40)
      f.restore()
    }
    out.setTransform(1, 0, 0, 1, 0, 0)
    inked(out, frame, ink, 1.2)
    return s
  })
  c.drawImage(made, 0, y0, 192, high)
}
