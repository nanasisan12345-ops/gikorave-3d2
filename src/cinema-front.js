// What changes on the front of 星空シネマ: the lights running round the sign, and the
// posters and the timetable of the day. The house itself is assets/front-hoshimi.glb.
import { T, canvas, flat } from './art.js'
import { drawSign, programmeSheet, sheetQuads } from './cinema-print.js'

// The sign fills its notched board; the board is 5.16 x 1.56 m.
let sign
const signFace = () => sign ??= flat('#ffffff', { map: canvas(1056, 320, drawSign), alphaTest: .5, fog: false })
export function dressCinema(k) {
  k.plane(0, 4.62, .428, 5.16, 1.56, signFace())
  const root = new T.Group()
  root.applyMatrix4(k.frame)
  k.root.add(root)
  root.add(new T.Mesh(sheetQuads([
    { x: -1.22, y: 1.62, z: .084, w: .5, h: .72, part: '0-0' }, { x: 1.2, y: 1.62, z: .084, w: .44, h: .634, part: '1-0' }, { x: 1.78, y: 1.62, z: .084, w: .44, h: .634, part: '3-0' },
    { x: 2.3, y: 1.07, z: .727, w: .8, h: 1.02, part: 'stand', lean: -.17 },
  ]), programmeSheet().face))
  // The carpet runs over the pavement to whoever comes along the street.
  k.box(0, .022, .75, 1.32, .03, 2.1, '#9d1f2b')
  for (const s of [-1, 1]) k.box(s * .57, .039, .75, .06, .008, 2.06, '#e0b04c')
  k.box(0, .039, 1.76, 1.2, .008, .06, '#e0b04c')
}

const bulbs = []
for (let i = 0; i < 17; i++) bulbs.push([-2.36 + i * .295, 5.485])
for (let j = 0; j < 4; j++) bulbs.push([2.665, 5.04 - j * .28])
for (let i = 16; i >= 0; i--) bulbs.push([-2.36 + i * .295, 3.755])
for (let j = 3; j >= 0; j--) bulbs.push([-2.665, 5.04 - j * .28])
export function marquee(g) {
  const dots = new T.InstancedMesh(new T.IcosahedronGeometry(.056, 1), flat('#ffffff', { fog: false }), bulbs.length), at = new T.Matrix4(), color = new T.Color()
  bulbs.forEach(([x, y], i) => { dots.setMatrixAt(i, at.makeTranslation(x, y, .43)); dots.setColorAt(i, color.set('#fff0b8')) })
  dots.computeBoundingSphere()
  g.add(dots)
  let last = -1
  return time => {
    const step = Math.floor(time * 7)
    if (step === last) return
    last = step
    programmeSheet().refresh()
    for (let i = 0; i < bulbs.length; i++) dots.setColorAt(i, color.set(['#fffbe6', '#ffe09a', '#c98f3e'][(i - step % 3 + 3) % 3]))
    dots.instanceColor.needsUpdate = true
  }
}
