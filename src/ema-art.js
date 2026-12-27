// The great votive tablet of the shrine: a new picture and a new date for every year.
// The twelve animals, the brush letters and the two seals are paintings (assets/ema, see docs/EMA_PROMPT.md).
// The letters of the year are set here over the picture, 500 units to a metre from the top left corner.
export const tablet = { wide: 2.5, eave: 1.22, tall: 1.62 }
const W = 1250, H = 810
export const size = [W, H]
// The sheet of letters: six rows of six, each in the middle of its cell.
export const letters = '令和年歳十一二三四五六七八九甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥'
const cell = 150, seal = 220, ink = '#1b1d28'
const serif = '"HGP行書体","HG行書体","Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif'
const pictures = typeof embeddedEma === 'undefined' ? {} : embeddedEma

function unpack(name) {
  const image = new Image()
  image.src = pictures[name]
  return image.decode().then(() => image, () => undefined)
}
// Only the picture of the year is ever unpacked, together with the letters and the seals.
export function pictureOf(animal) {
  if (!pictures[animal]) return
  return Promise.all([animal, 'letters', 'seals'].map(unpack)).then(([picture, letters, seals]) => ({ picture, letters, seals }))
}

// Bare cypress, for the moment before the picture is ready.
function wood(c) {
  c.fillStyle = '#eec08a'
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < 90; i++) {
    c.beginPath()
    for (let x = 0; x <= W; x += 50) c[x ? 'lineTo' : 'moveTo'](x, i * 9 + 3 * Math.sin(x * .004 + i * .7))
    c.strokeStyle = i % 4 ? '#c98d5230' : '#b3743c40'
    c.lineWidth = i % 4 ? 1.6 : 2.6
    c.stroke()
  }
}

// One upright line of writing from a height down, never past the bottom.
function column(c, sheet, text, x, top, bottom, large) {
  const all = [...text], step = Math.min(large * .98, (bottom - top) / all.length), high = step / .98
  for (const [i, s] of all.entries()) {
    const n = letters.indexOf(s), y = top + (i + .5) * step
    if (sheet && n >= 0) c.drawImage(sheet, n % 6 * cell, Math.floor(n / 6) * cell, cell, cell, x - high / 2, y - high / 2, high, high)
    else {
      c.font = `bold ${high * .9}px ${serif}`
      c.fillStyle = ink
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(s, x, y)
    }
  }
}

export function paintTablet(c, { era, sign, animal, branch }, art) {
  wood(c)
  // The paintings are 3 to 2, a little taller than the board: the bare top is cut away.
  const picture = art?.picture
  if (picture) c.drawImage(picture, 0, H - W * picture.height / picture.width, W, W * picture.height / picture.width)
  c.save()
  // Ink is laid on like a glaze: the grain stays visible under it.
  c.globalCompositeOperation = 'multiply'
  // A year without a painting shows the name of its animal in one great character.
  if (!pictures[animal]) column(c, undefined, branch, 700, 260, 720, 450)
  if (art || !pictures[animal]) {
    column(c, art?.letters, era, 254, 196, 740, 132)
    column(c, art?.letters, sign, 122, 262, 640, 124)
  }
  if (art?.seals) {
    c.drawImage(art.seals, 0, 0, seal, seal, 74, 660, 96, 96)
    c.drawImage(art.seals, seal, 0, seal, seal, 322, 156, 92, 92)
  }
  c.restore()
  // The frame throws a soft shadow on the edge of the picture.
  c.save()
  c.shadowColor = '#3a1c08'
  c.shadowBlur = 26
  c.lineWidth = 24
  c.strokeStyle = '#5a3418'
  c.beginPath()
  for (const [i, [x, y]] of [[8, 212], [W / 2, 14], [W - 8, 212], [W - 8, H - 10], [8, H - 10]].entries()) c[i ? 'lineTo' : 'moveTo'](x, y)
  c.closePath()
  c.stroke()
  c.restore()
}
