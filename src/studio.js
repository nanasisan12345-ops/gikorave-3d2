import { T, TAU, half, flat, canvas, label } from './art.js'
import { iron, brass } from './props.js'
import { keen, lampString } from './night-light.js'

// Four tapered trusses above the rooftop. After dark they are lit from below like Tokyo
// Tower on a festive night: red steel turning magenta towards the top, a golden spire, and
// hundreds of pink and violet lamps on the lattice. The obstruction lights keep blinking.
const foot = { x: -38.27, y: 6.72, z: -12.91 }, ledge = y => 1.73 - .18 * y / 1.9
export const illumination = []
for (let side = 0; side < 4; side++) {
  const put = (x, y, z, kind) => {
    const c = [1, 0, -1, 0][side], s = [0, 1, 0, -1][side]
    illumination.push({ at: [foot.x + x * c + z * s, foot.y + y, foot.z - x * s + z * c], y, side, kind })
  }
  // One lamp on every leg, and between them two and one by turns.
  for (let i = 1; i < 16; i++) {
    const y = i * .95, r = ledge(y)
    if (Math.abs(y - 7.95) < .5) continue
    put(-r - .05, y, r + .05, 'lattice')
    for (const t of i % 2 ? [0] : [-.42, .42]) put(t * r, y, r + .07, 'lattice')
  }
  for (let i = 0; i < 8; i++) put(-1.25 + i * .357, 8.34, 1.27, 'deck')
  for (let i = 0; i < 4; i++) put(-.66 + i * .44, 15.92, .70, 'top')
}
for (let i = 0; i < 5; i++) illumination.push({ at: [foot.x, foot.y + 16.3 + i * .93, foot.z], y: 16.3 + i, side: 0, kind: 'spire' })
export function mast(k) {
  const lamp = keen(flat(0xff5454), .9)
  const steel = (color, low, high) => keen(new T.MeshLambertMaterial({ color, flatShading: true }), .85, `
    float up=vTown.y-6.72,flood=.5+.34*exp(-max(0.,up)*.34)+.42*exp(-max(0.,up-7.7)*.34)*step(7.6,up)+.34*exp(-max(0.,up-15.3)*.5)*step(15.2,up);
    vec3 tone=mix(mix(vec3(${low}),vec3(${high}),smoothstep(4.5,13.,up)),vec3(1.7,.86,.24),smoothstep(15.5,15.9,up));
    totalEmissiveRadiance+=tone*flood*keenNight.x;`)
  k.group(-38.27, 6.72, -12.91, half, () => {
    k.box(0, 0, 0, 4.1, 0.32, 4.1, iron)
    const paint = [steel('#ec5949', '1.3,.07,.035', '1.05,.10,.52'), steel('#f8e8ce', '1.3,.15,.08', '1.,.36,.92')]
    for (let f = 0; f < 4; f++)
      k.group(0, 0, 0, f * half, () => {
        for (let i = 0; i < 8; i++) {
          const y = i * 1.9,
            r = 1.73 - 0.18 * i,
            d = r - 0.18,
            shade = paint[Math.floor(i / 2) % 2]
          k.beam([r, y, r], [d, y + 1.9, d], 0.128, shade)
          k.box(0, y, r, r * 2, 0.1, 0.1, shade)
          for (const s of [-1, 1]) k.beam([r * s, y, r], [-d * s, y + 1.9, d], 0.068, shade)
        }
      })
    for (const [y, r] of [
      [7.6, 1.4],
      [15.2, 0.76],
    ]) {
      k.box(0, y, 0, r * 2, 0.22, r * 2, iron)
      for (const s of [-1, 1]) k.ball(s * r, y + 0.21, r, 0.136, 0.15, 0.136, lamp, 1)
      // The lit deck: a band of windows under a dark roof.
      k.box(0, y + .36, 0, r * 1.66, .42, r * 1.66, '!#fff1cc')
      k.box(0, y + .61, 0, r * 1.78, .08, r * 1.78, iron)
      for (let a = 0; a < 4; a++) k.group(0, 0, 0, a * half, () => { for (let j = -2; j <= 2; j++) k.box(j * r * .4, y + .36, r * .835, .05, .42, .03, iron) })
      k.glow(0, y + .4, 0, r * 2.6, 0xc9a0ff, .42)
    }
    for (let i = 0; i < 5; i++) k.cyl(0, 15.79 + i * 0.98, 0, 0.135, 0.98, paint[i % 2])
    k.ball(0, 20.36, 0, 0.23, 0.27, 0.23, lamp, 1)
    // The air inside the trusses glows.
    for (const [y, size, o, c] of [[1.6, 5, .30, 0xff3b2a], [4.8, 5.4, .34, 0xd02cff], [10.8, 4.6, .36, 0xb030ff], [13.6, 3.6, .34, 0xd850ff], [17.6, 2.8, .46, 0xff9a30]]) k.glow(0, y, 0, size, c, o)
    for (const s of [-1, 1])
      k.group(0, 0, 0, s * 0.91, () => {
        k.cyl(0, 9, 1.02, 0.81, 0.38, '#eff1e8', 16, 0.17, -half)
        k.cyl(0, 9, 1.38, 0.06, 0.44, iron, 8, 0.04, half)
      })
    k.box(0, 0.76, 2.14, 5.76, 1.24, 0.26, iron)
    k.plane(0, 0.76, 2.29, 5.48, 1, label('FM　高台ラヂヲ', '#ffe6b6', '#1b575d'))
    k.glow(0, -.1, 2.44, 4.3, 0xffc687, 0.16)
  })
  const wide = { lattice: 2.3, deck: 1.7, top: 1.5, spire: 2.6 }, n = illumination.length
  const string = lampString(k.root, illumination.flatMap(l => l.at), illumination.map(l => wide[l.kind]))
  const cores = new T.InstancedMesh(new T.IcosahedronGeometry(.078, 1), new T.MeshBasicMaterial({ fog: false }), n - 5), m = new T.Matrix4()
  for (let i = 0; i < n - 5; i++) cores.setMatrixAt(i, m.makeTranslation(...illumination[i].at))
  cores.frustumCulled = false
  k.root.add(cores)
  const pink = new T.Color('#ff2fc4'), violet = new T.Color('#9a48ff'), ice = new T.Color('#7f9dff'), gold = new T.Color('#ff9a2e'), white = new T.Color('#ffffff'), off = new T.Color('#c9b8bd'), c = new T.Color(), core = new T.Color()
  let lit = null
  return (time) => {
    lamp.color.setRGB(0.21 + 2.6 * Math.max(0, Math.cos((TAU * time) / 2.6)) ** 6, 0.028, 0.02)
    if (!string.visible) {
      if (lit !== false) { for (let i = 0; i < n - 5; i++) cores.setColorAt(i, off); cores.instanceColor.needsUpdate = true }
      lit = false
      return
    }
    lit = true
    const colors = string.geometry.attributes.color
    illumination.forEach((l, i) => {
      // Violet waves climb the tower; every lamp also sparkles a little by itself.
      const wave = .5 + .5 * Math.sin(l.y * .62 - time * .9 + l.side * .5), spark = .82 + .30 * Math.max(0, Math.sin(time * 2.3 + i * 2.4)) ** 6
      if (l.kind === 'lattice') c.copy(pink).lerp(violet, wave * .85)
      else c.copy(l.kind === 'spire' ? gold : l.kind === 'deck' ? ice : violet)
      c.multiplyScalar(spark)
      colors.setXYZ(i, c.r, c.g, c.b)
      if (i < n - 5) cores.setColorAt(i, core.copy(c).lerp(white, .55))
    })
    colors.needsUpdate = cores.instanceColor.needsUpdate = true
  }
}

export function broadcast(k) {
  const panel = canvas(768, 256, () => {})
  panel.generateMipmaps = false
  panel.minFilter = T.LinearFilter
  k.box(0, 3.58, -5.37, 4.26, 1.54, 0.41, iron)
  k.plane(0, 3.58, -5.145, 4.1, 1.38, flat(0xffffff, { map: panel }))
  for (let i = -6; i <= 6; i++) {
    k.box(i * 0.266, 1.5, -5.61, 0.17, 2.67, 0.33, i % 2 ? '#5d4252' : '#824f4b')
  }
  for (const s of [-1, 1]) {
    k.box(1.32 * s, 4.26, -5.71, 0.09, 0.5, 0.13, brass)
    for (const x of [2.34, 5.56]) k.box(s * x, 2.19, -4.87, 0.041, 3.42, 0.05, '!#f5b37e')
    // Pair of studio monitors.
    k.group(s * 1.86, 1.13, -2, -s * 0.24, () => {
      k.box(0, 0.5, 0, 0.64, 1, 0.55, '#14182a')
      for (const [y, r] of [
        [0.36, 0.243],
        [0.79, 0.106],
      ]) {
        k.cyl(0, y, 0.292, r, 0.054, '#bca475', 24, r, half)
        k.cyl(0, y, 0.334, r * 0.87, 0.06, '#24314a', 24, r * 0.77, half)
        k.cyl(0, y, 0.38, r * 0.39, 0.044, '#070d1b', 16, r * 0.36, half)
      }
    })
  }
  // Turntable, cue arm and mixing desk.
  k.box(-0.95, 1.19, -2, 1.03, 0.125, 0.87, iron)
  k.cyl(-1, 1.278, -2, 0.385, 0.06, '#111525', 36)
  k.cyl(-1, 1.31, -2, 0.14, 0.015, '!#faa844', 20)
  k.beam([-0.51, 1.35, -2.29], [-0.81, 1.35, -1.79], 0.038, brass)
  k.box(0.52, 1.23, -1.93, 1.71, 0.24, 0.89, iron, 0, 0.14)
  for (let i = 0; i < 10; i++) {
    const x = -0.193 + i * 0.16
    k.box(x, 1.373, -2.18, 0.118, 0.04, 0.085, i % 3 ? '!#35deca' : '!#ff8f7a')
    k.box(x, 1.356, -1.9, 0.024, 0.018, 0.39, '#111326', 0, 0.14)
    const z = -1.91 + 0.13 * Math.cos(4 * i)
    k.box(x, 1.374 - (z + 1.9) * 0.14, z, 0.101, 0.059, 0.067, '#ffdda9', 0, 0.14)
  }
  // Articulated boom and foam windscreen.
  k.beam([-1.47, 1.17, -2.37], [-1.3, 2.34, -2.43], 0.053, iron)
  k.beam([-1.3, 2.34, -2.43], [-0.24, 2.14, -2.47], 0.052, brass)
  k.cyl(-0.24, 2, -2.47, 0.097, 0.32, iron, 16)
  k.ball(-0.24, 1.82, -2.47, 0.135, 0.178, 0.135, '#202032', 1)
  const c = panel.image.getContext('2d')
  let lastUpdate = -1
  return (time, radio, station) => {
    if (time - lastUpdate < 0.083) return
    lastUpdate = time
    const watching = station?.title
    const on = watching || radio.playing
    c.fillStyle = '#10192d'
    c.fillRect(0, 0, 768, 256)
    c.fillStyle = on ? '#f04949' : '#425271'
    c.fillRect(24, 18, 218, 60)
    c.fillStyle = '#fffcdd'
    c.font = 'bold 46px sans-serif'
    c.textAlign = 'center'
    c.fillText(on ? 'ON AIR' : 'OFF AIR', 133, 65)
    c.fillStyle = '#78edda'
    c.fillText('FM   高台ラヂヲ', 488, 65)
    c.fillStyle = '#fff1d0'
    c.font = 'bold 60px sans-serif'
    c.fillText(watching || (on ? radio.track.label : '音楽室'), 384, 161, 705)
    const levels = watching ? station.levels() : on && radio.levels()
    for (let i = 0; i < 44; i++) {
      const h = levels ? Math.max(4, levels[i] * 0.248) : 4
      c.fillStyle = i > 36 ? '#ffc67d' : '#6bdcce'
      c.fillRect(36 + i * 16, 236 - h, 11, h)
    }
    panel.needsUpdate = true
  }
}
