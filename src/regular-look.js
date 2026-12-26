// イワオ, the regular of 吉野家: a white cat with a hard face, in a dark suit. Drawn for this town only,
// in the same 192 x 224 space as everybody else (avatar.js).
const hair = '#2b2a33', skin = '#fffdf8'
export const regularLook = { key: 'regular', name: 'イワオ', fur: skin, shadow: '#dcd9d6', ink: '#15151b', size: 1.05, group: 'regular', cloth: '#3a3c48', clothShade: '#292a34', head, suit }

const skull = 'M31 78L36 15L66 36Q96 28 124 36L156 14L160 78Q160 98 142 106L118 117H74L49 106Q31 98 31 78Z'

function head(c, { pen, fill, oval }, { side, back, face, talk, rest, ink, fierce = 0 }) {
  fill(skull, skin)
  c.save()
  c.clip(new Path2D(skull))
  fill('M22 84Q34 98 58 98L80 112H112L134 98Q158 98 168 82V128H22Z', '#dcd9d6')
  // Short hair, cut square, grey over the ears.
  fill(back ? 'M24 8H168V80Q150 92 128 90L122 98H70L62 90Q40 92 24 80Z' : 'M24 8H168V60L150 66L146 47L128 53L120 46L104 52L94 45L80 53L68 46L58 53L46 48L42 66L24 60Z', hair)
  fill(back ? 'M24 60L44 66L40 84L24 80Z M168 60L148 66L152 84L168 80Z' : 'M28 50L44 50L41 68L28 66Z M164 50L148 50L151 68L164 66Z', '#8d8b94')
  if (!back) fill('M43 47L46 27L59 40Z M147 45L149 26L133 40Z', '#d9aaa2')
  // The nick in the left ear.
  c.restore()
  fill('M34 34L46 31L36 26Z', back ? '#0000' : '#fff0')
  pen(skull, ink, 3.6)
  if (back) return
  c.save()
  if (side) { c.translate(43, 0); c.scale(.74, 1) }
  for (const s of [-1, 1]) {
    const x = 96 + s * 29, shut = rest > .5 || face === 5
    c.save()
    c.translate(x, 72)
    c.scale(s, 1)
    // Narrow eyes, cut off by the heavy brow.
    if (shut) pen('M-12 1Q0 5 13 -1', ink, 4)
    else {
      fill('M-14 1L14 -7Q15 4 4 7Q-7 8 -14 1Z', '#fff')
      oval(-1, 1.4, 3.5, 4.3, ink)
      if (fierce) oval(-1, .6, 1.4, 1.6, '#ffd04a')
      pen('M-14 1L14 -7Q15 4 4 7Q-7 8 -14 1Z', ink, 2.6)
    }
    fill('M-18 -4L-15 -13L17 -22L20 -14L15 -9Z', ink)
    // Lines below the eye and along the cheek.
    pen('M-11 12Q-1 15 9 10', '#8f8a8a', 2)
    pen('M20 9L13 27', ink, 2.8)
    pen('M24 15L19 27', '#8f8a8a', 2)
    c.restore()
  }
  pen('M93 49L95 58 M99 49L98 58', ink, 2.4)
  pen('M97 74L92 87L100 88', ink, 3)
  if (talk || face === 3) { fill('M82 98H112L108 107H86Z', '#8a2f33'); pen('M82 98H112L108 107H86Z', ink, 3.2); fill('M86 99H108V102H86Z', '#fff') }
  else pen('M80 102Q96 96 114 102', ink, 4.2)
  pen('M91 109H103', '#8f8a8a', 2)
  // An old scar over the chin.
  pen('M70 91L79 101 M72 97L78 93', '#b98a86', 2.2)
  c.restore()
}

// Jacket, white shirt and an orange tie: his colour is that of the shop.
function suit(c, { pen, fill }, side, back) {
  const ink = '#15151b'
  c.save()
  if (side) { c.translate(14, 0); c.scale(.9, 1) }
  if (!back) {
    fill('M78 106H114L108 128L98 150L86 128Z', '#fffdf4')
    fill('M92 112H102L105 141L98 152L90 141Z', '#e8792b')
    pen('M92 112H102L105 141L98 152L90 141Z M92 119H103', ink, 2.2)
    fill('M66 106L80 106L97 153L88 166L66 134Z M127 106L113 106L97 153L106 164L128 134Z', '#4a4d5c')
    pen('M80 106L97 153L88 166 M113 106L97 153L106 164 M66 128L76 130L72 138 M127 128L118 130L122 138', ink, 2.8)
    pen('M110 141L122 138', '#fffdf4', 3.2)
  } else pen('M96 150V178 M66 110Q96 122 126 110', ink, 2.6)
  c.restore()
}

// The band across the screen when somebody orders as he would: only the eyes.
export function drawEyes(c, w, h) {
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, w, h)
  const k = h / 34
  c.setTransform(k, 0, 0, k, w / 2 - 96 * k, -51 * k)
  const pen = (p, col, t) => { c.strokeStyle = col; c.lineWidth = t; c.lineJoin = c.lineCap = 'round'; c.stroke(new Path2D(p)) }
  const fill = (p, col) => { c.fillStyle = col; c.fill(new Path2D(p)) }
  const oval = (x, y, a, b, col) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill() }
  fill('M-400 0H600V200H-400Z', skin)
  head(c, { pen, fill, oval }, { face: 0, rest: 0, ink: '#15151b', fierce: 1 })
}
