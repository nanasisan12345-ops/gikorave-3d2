// The private karaoke room, after the original plan. Fittings come from
// tools/blender/karaoke.py; what the screen shows is in karaoke-screen.js.
import { T, half, flat, canvas, lampTex } from './art.js'
import { enclosure } from './furnish.js'
import { place, paint, beyond, wallRun, ceiling, solid, sheet, skirting } from './origin-parts.js'
import { KaraokeUnit } from './karaoke-screen.js'

const height = 3.55
// The large screen on the end wall: its middle and size; `eye`: from where it is looked at.
export const wall = { x: .1, y: 1.93, w: 3.4, h: 3.4 * 9 / 16, eye: 1.6 }
const chequers = (w, d) => {
  const map = canvas(256, 256, (c, s) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i === 0 || i === 3 ? '#17181f' : '#2a5560'
      c.fillRect(i % 2 * s / 2, (i >> 1) * s / 2, s / 2, s / 2)
    }
    const g = c.createLinearGradient(0, 0, s, s)
    for (const [a, b] of [[0, '#b9a0ff00'], [.5, '#b9a0ff2c'], [1, '#b9a0ff00']]) g.addColorStop(a, b)
    c.fillStyle = g
    c.fillRect(0, 0, s, s)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  // Whole squares across, and a line of squares ending exactly at the far edge.
  map.repeat.set(Math.round(w / 1.48), d / 1.4667)
  map.offset.y = -(d / 1.4667 % 1)
  return new T.MeshLambertMaterial({ map })
}

/* --------------------------------------------------------------- the room */
// Paint that glows under the violet lamps: a night over the bay.
const mural = () => flat(0xffffff, { transparent: true, depthWrite: false, map: canvas(1066, 254, c => {
  c.scale(130, 130)
  const dot = (x, y, a, color) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, a, 0, 7)
    c.fill()
  }
  for (let i = 0; i < 90; i++) dot(i * 1.37 % 8.2, i * i * .031 % 1.4, .012 + i % 4 * .008, ['#9af2ff', '#ffb0e8', '#fff6b0'][i % 3])
  dot(6.9, .5, .3, '#fff2a0')
  dot(7.02, .43, .27, '#423968')
  c.lineWidth = .05
  for (const [y, color] of [[1.42, '#36d0d8'], [1.6, '#5a8cff'], [1.78, '#b26aff']]) {
    c.strokeStyle = color
    c.beginPath()
    for (let x = 0; x <= 8.2; x += .1) c[x ? 'lineTo' : 'moveTo'](x, y + .07 * Math.sin(x * 4 + y * 9))
    c.stroke()
  }
  // Two squid and a fish jump over the waves.
  for (const [x, y, a, color] of [[1.4, .85, -.4, '#ff7ac8'], [4.7, .75, .35, '#7affc0']]) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.fillStyle = color
    c.beginPath()
    c.moveTo(0, -.52)
    c.lineTo(.27, -.2)
    c.lineTo(.13, -.2)
    c.lineTo(.15, .2)
    c.lineTo(-.15, .2)
    c.lineTo(-.13, -.2)
    c.lineTo(-.27, -.2)
    c.fill()
    for (let i = 0; i < 5; i++) c.fillRect(-.14 + i * .062, .2, .034, .22 + i % 2 * .09)
    dot(-.06, .1, .028, '#23204a')
    dot(.06, .1, .028, '#23204a')
    c.restore()
  }
  c.fillStyle = '#ffc24a'
  c.beginPath()
  c.ellipse(3.1, 1.05, .28, .13, -.3, 0, 7)
  c.moveTo(2.88, 1.12)
  c.lineTo(2.62, 1.02)
  c.lineTo(2.7, 1.32)
  c.fill()
}) })

function chamber(p, updates) {
  const { k, g, X, Z, box } = p, root = new T.Group()
  root.position.z = -90
  k.root.add(root)
  enclosure(k, X, Z)
  k.ground(0, -.006, Z + beyond / 2, 2 * X, beyond, chequers(2 * X, beyond))
  const back = paint('#4a4078', '#b9a0ff'), dark = paint('#262c52', '#8fa0ff'), side = paint('#423968', '#b9a0ff')
  wallRun(k, back, -X, X, -Z)
  k.group(0, 0, 0, half, () => wallRun(k, dark, -Z - beyond, Z, -X))
  k.group(0, 0, 0, -half, () => {
    wallRun(k, side, -Z, Z + beyond, -X)
    k.plane(0, 2.2, -X + .015, 8.2, 1.95, mural())
  })
  ceiling(p, height, paint('#2a2548', '#b9a0ff'))
  skirting(p, '#1a1830')
  // A shelf along the end wall hides five orange lamps.
  box(0, height - .46, -Z + .16, 2 * X, .09, .32, '#2c2650')
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.95
    box(x, height - .4, -Z + .16, .7, .04, .16, '!#ffc46a')
    k.glow(x, height - .3, -Z + .3, 1.9, 0xffa030, .62)
    k.plane(x, height - .22, -Z + .012, 1.7, .5, flat(0xffa030, { map: lampTex, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending }))
  }
  // End wall: the large screen between two hanging speakers.
  const unit = new KaraokeUnit()
  place(k, 'karaoke-screen', wall.x, wall.y, -Z)
  const picture = new T.Mesh(new T.PlaneGeometry(wall.w, wall.h), unit.material)
  picture.position.set(wall.x, wall.y, -Z + .13)
  root.add(picture)
  k.glow(.1, 1.9, -Z + .5, 5.4, 0x6fd0d0, .16)
  k.light(.1, .01, -Z + 1.2, 5.2, 3, 0x7fd8d8, .3)
  place(k, 'karaoke-speaker', -3.75, height, -Z + .62, .5)
  place(k, 'karaoke-speaker', 3.75, height, -Z + .62, -.5)
  // Left wall from the back: microphone stand, rack with the machine, amplifier, door.
  place(k, 'karaoke-stand', -4.05, 0, -3.72, -.7)
  k.shade(-4.05, 0, -3.72, .9)
  g.round(-4.05, -93.72, .27, 1.3)
  place(k, 'karaoke-rack', -X + .02, 0, -1.42, half)
  place(k, 'karaoke-machine', -X + .06, .74, -.62, half)
  place(k, 'karaoke-cradle', -X + .1, .74, -2.05, half)
  solid(p, -X + .42, -1.42, .84, 3.3, 1.3)
  k.shade(-X + .6, 0, -1.42, 1.7, 3.9)
  k.glow(-X + 1.0, 1.15, -.5, 2.1, 0x7f6aff, .3)
  k.glow(-X + .5, 1.7, -2.3, 2.6, 0x8fc0a0, .16)
  place(k, 'karaoke-amp', -X + .04, 0, .86, half)
  solid(p, -X + .38, .86, .74, .98, 1.26)
  k.shade(-X + .5, 0, .86, 1.5, 1.6)
  place(k, 'karaoke-phone', -X + .01, 1.42, 1.72, half)
  place(k, 'karaoke-door', -X + .005, 0, 3.05, half)
  k.glow(-X + .3, 1.35, 3.0, 1.5, 0xf0d060, .24)
  k.light(-X + .9, .01, 3.0, 2.2, 2, 0xf0d060, .26)
  // Low table with the song tablet, drinks and two more microphones.
  const tz = -.35
  place(k, 'karaoke-table', 0, 0, tz)
  place(k, 'karaoke-things', 0, .462, tz)
  place(k, 'karaoke-tablet', -.72, .462, tz + .12, .25)
  k.group(-.72, .462, tz + .12, .25, () => {
    k.frame.multiply(new T.Matrix4().makeRotationX(-.55))
    k.plane(0, .22, .035, .5, .32, sheet(.5, .32, (r, t) => {
      r(0, 0, .5, .32, '#0f2a30')
      r(0, 0, .5, .07, '#9af2d8')
      t('曲をえらぶ', .25, .037, .046, '#0f2a30')
      for (const [i, s] of ['曲名でさがす', '歌手でさがす', '予約リスト'].entries()) {
        r(.02, .09 + i * .074, .46, .062, ['#2f7f7c', '#5a48c0', '#a03a7a'][i])
        t(s, .25, .123 + i * .074, .042, '#fffdf2')
      }
    }, 700))
  })
  k.glow(-.72, .75, tz + .3, 1.3, 0x9af2d8, .3)
  solid(p, 0, tz, 3.3, 1.95, .46)
  k.shade(0, 0, tz, 4.6, 3.1)
  // Wine sofas along two sides and the round stool in the corner.
  const seat = (x, z, dir, kind, tall) => g.seat({ x, z: z - 90, dir, kind, height: tall, forward: .86 })
  place(k, 'karaoke-sofa', .1, 0, 4.26, Math.PI)
  solid(p, .1, 3.84, 5, .98, .9)
  k.shade(.1, 0, 3.8, 6.4, 1.8)
  for (let i = 0; i < 4; i++) seat(.1 + (i - 1.5) * 1.2, 3.76, Math.PI, 'ソファー', .42)
  place(k, 'karaoke-sofa', X - .1, 0, -1.25, -half)
  solid(p, X - .52, -1.25, .98, 5, .9)
  k.shade(X - .5, 0, -1.25, 1.8, 6.4)
  for (let i = 0; i < 4; i++) seat(X - .6, -1.25 + (i - 1.5) * 1.2, -half, 'ソファー', .42)
  place(k, 'karaoke-stool', 4.1, 0, 3.35)
  k.shade(4.1, 0, 3.35, 1.1)
  g.round(4.1, -86.65, .31, .45)
  seat(4.1, 3.35, -Math.PI * .75, 'スツール', .44)
  k.light(0, .01, .6, 9, 7.4, 0x8a6aff, .22)
  k.light(0, .02, tz, 4.6, 3.4, 0xffb0e0, .16)
  // Behind the front sofa: the menu, seen after turning round.
  k.group(0, 0, 0, Math.PI, () => {
    wallRun(k, side, -X, X, -Z)
    k.plane(0, .07, -Z + .03, 2 * X, .14, flat('#1a1830'))
    k.plane(-1.1, 1.95, -Z + .03, 2.1, 1.3, sheet(2.1, 1.3, (r, t) => {
      r(0, 0, 2.1, 1.3, '#ff7ac8')
      r(.05, .05, 2, 1.2, '#1b1838')
      t('ドリンク', 1.05, .22, .2, '#ffe6a0')
      for (const [i, [name, color]] of [['いちごソーダ', '#ff8aa0'], ['メロンソーダ', '#8af0a0'], ['アイスコーヒー', '#ffc27a'], ['ポテトもり', '#ffe070']].entries()) t(name, 1.05, .48 + i * .2, .15, color)
    }))
    k.plane(1.7, 1.95, -Z + .03, 1.5, 1.3, sheet(1.5, 1.3, (r, t) => {
      r(0, 0, 1.5, 1.3, '#58d8e0')
      r(.05, .05, 1.4, 1.2, '#1b1838')
      t('おねがい', .75, .24, .18, '#ffe6a0')
      for (const [i, s] of ['マイクは振り回さない', 'つぎの人にゆずる', '終わりは五分前に電話'].entries()) t(s, .75, .54 + i * .24, .12, '#dff6ff', { max: 1.3 })
    }))
  })
  // Mirror ball: spots of light travel round the walls, the floor and the ceiling.
  const ball = [0, height, .35]
  place(k, 'karaoke-ball', ...ball)
  const n = 84, spots = new T.InstancedMesh(new T.PlaneGeometry(.46, .3), new T.MeshBasicMaterial({ map: lampTex, transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending, fog: false }), n)
  const heading = new T.Vector3(), here = new T.Vector3(), turn = new T.Quaternion(), grow = new T.Vector3(1, 1, 1), at = new T.Matrix4(), tilt = new T.Euler()
  for (let i = 0; i < n; i++) spots.setColorAt(i, new T.Color(['#cfd8ff', '#ffb8ea', '#a8fff0', '#ffe6a8'][i % 4]).multiplyScalar(.62))
  spots.frustumCulled = false
  root.add(spots)
  updates.push(time => {
    unit.tick(time)
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + time * .22, y = -.8 + 1.15 * (i + .5) / n, r = Math.sqrt(1 - y * y)
      heading.set(r * Math.sin(a), y, r * Math.cos(a))
      const tx = X / Math.abs(heading.x), tz = (Z - Math.sign(heading.z) * ball[2]) / Math.abs(heading.z), ty = y < 0 ? 3.05 / -y : .5 / y, t = Math.min(tx, ty, tz) - .03
      tilt.set(t < ty - .031 ? 0 : -Math.sign(-y) * half, t < tx - .031 ? (heading.z > 0 ? Math.PI : 0) : -Math.sign(heading.x) * half, 0, 'YXZ')
      if (t >= ty - .031) tilt.y = a
      here.set(heading.x * t, 3.05 + y * t, ball[2] + heading.z * t)
      at.compose(here, turn.setFromEuler(tilt), grow.setScalar(.8 + t * .12))
      spots.setMatrixAt(i, at)
    }
    spots.instanceMatrix.needsUpdate = true
  })
  unit.screen = { ...wall, z: -90 - Z + .13 }
  return [{ unit, seat: null }]
}

const reach = (x, y, z, w, h, d) => new T.Box3(new T.Vector3(x - w / 2, y - h / 2, z - 90 - d / 2), new T.Vector3(x + w / 2, y + h / 2, z - 90 + d / 2))
export const karaoke = {
  shell: chamber, floor: chequers, start: { x: -2.9, z: 2.3 }, zoom: [6.2, 6.4], snug: true, lamp: [0xb9a4ff, 24],
  links: [
    { index: -1, x: -4.15, z: 3.05, dir: half, label: '外に出る' },
    { x: -.72, z: 1.35, dir: Math.PI, label: '曲をえらぶ', songs: true, box: reach(-.72, .7, -.2, .8, .6, .7) },
    { x: -3.75, z: -.62, dir: -half, label: '曲をえらぶ', songs: true, box: reach(-4.8, 1.1, -.62, .9, .8, 1.2) },
    { x: -3.4, z: -3.3, dir: 0, label: 'マイクで歌う', songs: true, box: reach(-4, 1, -3.7, .7, 1.7, .7) },
  ],
}
