import { T, canvas, flat } from './art.js'
import { records, columns, rows, recordShelf } from './catalog.js'

// The printed sleeves in the room and the enlarged artwork use one drawing.
const palettes = [
  ['#3d235b', '#ff6a68', '#ffe9a1'],
  ['#0c1445', '#485de7', '#87ffec'],
  ['#00799b', '#61e3c2', '#fff4bc'],
  ['#331333', '#f73671', '#ffca80'],
  ['#172156', '#3a77ed', '#89ffea'],
  ['#052b36', '#24af8e', '#edff92'],
  ['#5c204f', '#fb7742', '#fff0ba'],
  ['#26194c', '#995bed', '#ffa7db'],
]
function print(c, track) {
  const i = records.indexOf(track)
  const [ink, tone, paper] = palettes[i < 3 ? i : 3 + ((i * 3) % 5)]
  const rect = (color, ...a) => {
    c.fillStyle = color
    c.fillRect(...a)
  }
  const disc = (color, x, y, r) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  const gradient = c.createLinearGradient(0, 0, 0, 218)
  gradient.addColorStop(0, ink)
  gradient.addColorStop(1, tone)
  rect(gradient, 0, 0, 256, 256)
  const design = track.genre === 'trance' ? 5 : track.genre === 'disco-house' ? 8 : i % 10
  if (design < 2) {
    // Sunset on the water or a moonlit skyline.
    const x = 154 + Math.sin(i) * 43
    disc(paper, x, 100, 58)
    if (!design) {
      rect(ink, 0, 136, 256, 120)
      for (let n = 0; n < 15; n++) {
        rect(n % 3 ? tone : paper, x - 33 + 22 * Math.cos(n * 5), 138 + n * 6, 70 - n * 3, 3)
        rect(tone, 9 + ((n * 67) % 219), 142 + n * 6, 30, 2)
      }
      c.fillStyle = paper
      c.fill(new Path2D('M31 116L55 65V116ZM60 116V86L76 116ZM24 120H82L72 129H35Z'))
    } else {
      disc(ink, x - 19, 86, 51)
      for (let n = 0; n < 17; n++) {
        const y = 99 + (n * 39 + i * 7) % 80
        rect(ink, n * 16, y, 17, 155)
        for (let j = 0; j < 5; j++) rect(j % 2 ? tone : paper, n * 16 + 4, y + 8 + 11 * j, 4, 5)
      }
      for (let n = 0; n < 16; n++) disc(paper, (n * 75) % 256, 30 + (n * 39) % 63, 1.8)
    }
  } else if (design === 2) {
    for (let n = 0; n < 19; n++) disc(n % 2 ? paper : tone, (n * 83) % 256, 33 + (n * 47) % 154, 2 + n % 9)
    c.fillStyle = paper
    c.fill(new Path2D('M54 90H192L170 218H82Z M148 108L186 28H228V35H191L158 108Z'))
    c.fillStyle = tone
    c.fill(new Path2D('M66 108H181L163 207H90Z'))
    disc('#ff5757', 151, 85, 22)
    disc(paper, 143, 77, 5)
    for (let n = 0; n < 7; n++) disc(paper, 97 + (n * 31) % 60, 122 + (n * 15) % 72, 3 + n % 3)
  } else if (design === 3) {
    for (let n = 0; n < 16; n++) {
      c.save()
      c.translate(128, 126)
      c.rotate(n * Math.PI / 8 + i)
      rect(tone, 20, 0, 168, 13)
      c.restore()
    }
    disc(ink, 128, 126, 88)
    for (let r = 42; r < 86; r += 9) {
      c.beginPath()
      c.arc(128, 126, r, 0, Math.PI * 2)
      c.strokeStyle = tone
      c.stroke()
    }
    disc(paper, 128, 126, 33)
    disc(ink, 128, 126, 6)
  } else if (design === 4) {
    for (let n = 0; n < 11; n++) {
      c.save()
      c.translate(128, 122)
      c.rotate(i + 0.125 * n)
      c.lineWidth = 6
      c.strokeStyle = n % 3 ? tone : paper
      const r = 16 + n * 10
      c.strokeRect(-r, -r, 2 * r, 2 * r)
      c.restore()
    }
  } else if (design === 5) {
    disc(paper, 128, 135, 94)
    for (let n = 0; n < 5; n++) rect(tone, 18, 122 + 14 * n, 220, 3 + n)
    c.fillStyle = ink
    c.fill(new Path2D('M0 188L53 125L76 144L139 76L191 150L220 121L256 173V256H0Z'))
    c.fillStyle = tone
    c.fill(new Path2D('M139 76L87 172L76 144ZM220 121L207 163L191 150Z'))
  } else if (design === 7) {
    // Expressway under a striped sun.
    disc(paper, 128, 106, 72)
    for (let n = 0; n < 7; n++) rect(tone, 41, 76 + n * 10, 174, 1 + n * 0.8)
    rect(ink, 0, 136, 256, 100)
    c.fillStyle = tone
    c.fill(new Path2D('M115 136H141L254 216H0Z'))
    c.fillStyle = paper
    c.fill(new Path2D('M126 142H130L132 154H124ZM123 164H133L139 201H117Z'))
    for (let n = 0; n < 4; n++) {
      const y = 136 + n * n * 6
      rect(tone, 0, y, 256, 2)
    }
  } else if (design === 8) {
    // Mirror tiles on the dance floor.
    rect(paper, 126, 0, 4, 45)
    disc(ink, 128, 125, 85)
    for (let x = -6; x <= 6; x++)
      for (let y = -6; y <= 6; y++)
        if (x * x + y * y <= 39)
          rect(Math.sin(i + x * 15 + y * 9) > 0.45 ? paper : tone, 123 + 12 * x, 120 + 12 * y, 10, 10)
    c.fillStyle = paper
    c.fill(new Path2D('M65 31L72 62L99 68L71 74L65 103L59 74L32 68L59 62Z'))
  } else if (design === 9) {
    for (let n = 0; n < 6; n++) {
      c.beginPath()
      c.moveTo(0, 230)
      for (let x = 0; x < 257; x += 4)
        c.lineTo(x, 85 + n * 24 + 41 * Math.sin(x / 48 + i + n * 0.67))
      c.lineTo(256, 230)
      c.fillStyle = [tone, ink, paper][n % 3]
      c.fill()
    }
    disc(paper, 184, 60, 19)
  } else {
    for (let n = 0; n < 22; n++) {
      const h = 8 + 80 * Math.abs(Math.sin(n * 0.75 + i) * Math.sin(n * 0.2))
      rect(n % 3 ? paper : tone, 9 + n * 11, 126 - h, 7, h * 2)
    }
  }
  rect(ink, 0, 212, 256, 44)
  c.fillStyle = paper
  c.font = 'bold 23px sans-serif'
  c.fillText(track.label, 12, 242, 232)
  c.font = 'bold 13px monospace'
  c.fillText('TAKADAI   /   FM', 12, 21)
  c.fillText(String(i + 1).padStart(2, '0'), 221, 21)
}
// Load only visible pages. Keep a compact copy per cover instead of retaining
// full-size originals for every shelf, button and preview.
const artwork = new Map()
function coverArt(path) {
  if (!artwork.has(path)) {
    const image = new Image()
    image.decoding = 'async'
    image.src = path
    const ready = image.decode().then(() => {
      const tile = document.createElement('canvas')
      const size = 480
      tile.width = tile.height = size
      const c = tile.getContext('2d')
      const scale = size / Math.max(image.naturalWidth, image.naturalHeight)
      const w = image.naturalWidth * scale, h = image.naturalHeight * scale
      c.fillStyle = '#10172a'
      c.fillRect(0, 0, size, size)
      c.imageSmoothingQuality = 'high'
      c.drawImage(image, (size - w) / 2, (size - h) / 2, w, h)
      return tile
    }).catch(() => {
      artwork.delete(path)
      return null
    })
    artwork.set(path, ready)
  }
  return artwork.get(path)
}

export function sleeve(track, size = 160, onReady) {
  const el = document.createElement('canvas')
  el.width = el.height = 256
  print(el.getContext('2d'), track)
  if (track.cover && typeof Image !== 'undefined') {
    coverArt(track.cover).then((tile) => {
      if (!tile) return
      el.width = el.height = size
      el.getContext('2d').drawImage(tile, 0, 0, el.width, el.height)
      onReady?.(el)
    })
  }
  el.setAttribute('aria-hidden', 'true')
  return el
}

const strips = []
export const shelf = recordShelf(records)
// A smaller collection gets larger covers. Keep the same layout across pages.
const across = records.length <= 12 ? 3 : columns
const down = records.length <= 20 ? 2 : rows
const pitch = 3.16 / across, step = 2.28 / down, top = 3.28, front = -4.79
const firstRight = () => Math.ceil(shelf.tracks().length / 2)
function slot(right, row, col) {
  const index = row * across + col
  if (index < firstRight()) return shelf.tracks()[index + (right ? firstRight() : 0)]
}
export function rack(k, x) {
  for (let row = 0; row < down; row++) {
    const y = top - step * (row + 1)
    k.box(x, y, -4.92, 3.48, 0.065, 0.48, '#965834')
    k.box(x, y + 0.02, -4.68, 3.26, 0.023, 0.018, '!#ffc074')
    // One texture per row keeps the thirty covers to six draw calls.
    const strip = canvas(across * 272, 256, () => {})
    const paint = () => {
      const c = strip.image.getContext('2d')
      c.fillStyle = '#2c1823'
      c.fillRect(0, 0, across * 272, 256)
      for (let col = 0; col < across; col++) {
        const record = slot(x > 0, row, col)
        if (!record) continue
        const left = col * 272 + 8
        const tile = sleeve(record, 256, (loaded) => {
          // A slow download must not repaint the next page's slot.
          if (slot(x > 0, row, col) !== record) return
          c.drawImage(loaded, left, 0)
          strip.needsUpdate = true
        })
        c.drawImage(tile, left, 0)
      }
      strip.needsUpdate = true
    }
    strips.push(paint)
    paint()
    k.plane(x, y + step / 2, front, across * pitch, pitch * 256 / 272, flat(0xffffff, { map: strip }))
  }
  for (let i = 0; i < 36; i++)
    k.box(x + (i - 17.5) * 0.086, 0.62, -4.89, 0.077, 0.61, 0.21, palettes[i % 8][i % 3 ? 0 : 1])
  k.box(x, 0.28, -4.92, 3.48, 0.081, 0.48, '#965834')
}

export function turnShelf(delta) {
  shelf.turn(delta)
  for (const paint of strips) paint()
}

const face = new T.Plane(new T.Vector3(0, 0, 1), 90 - front)
export function pickSleeve(ray) {
  if (ray.direction.z >= 0) return
  const hit = ray.intersectPlane(face, new T.Vector3())
  if (!hit) return
  const side = hit.x < 0 ? -1 : 1
  const col = Math.floor((hit.x - side * 3.93) / pitch + across / 2)
  const row = Math.floor((top - hit.y) / step)
  if (col < 0 || col >= across || row < 0 || row >= down) return
  return slot(side > 0, row, col)
}
