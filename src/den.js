// Inside the game hall. The fittings are one Blender model in room coordinates
// (tools/blender/den.py); the walls, carpet, collisions, seats and moving parts are here.
import { T, half, flat, canvas, label } from './art.js'
import { enclosure, exitPanel } from './furnish.js'
import { wallRun, ceiling, solid, beyond } from './origin-parts.js'
import { rich, richGeometry } from './rich.js'
import { SlotMachine } from './slot-machine.js'
import { medalsPerPoi } from './wallet.js'
import { RouletteTable } from './roulette-table.js'
import { BlackjackTable } from './blackjack-table.js'
import { passage } from './corner.js'

export const bank = { xs: [-2.05, 0, 2.05], z: -4.95, stool: -3.75 }
const height = 5
// Both tables with the places of their stools, in room coordinates.
export const tables = {
  roulette: { x: 0, z: .6, yaw: 0, stools: [[-.75, 1.27], [-.1, 1.27], [.55, 1.27], [1.2, 1.27], [2.03, .05]].map(([x, z]) => ({ x, z: z + .6, dir: z < .5 ? -half : Math.PI })) },
  blackjack: { x: -5, z: 3.35, yaw: half, stools: [-1, 0, 1].map(i => {
    const a = half + i * .74, u = 1.48 * Math.cos(a), v = -.30 + 1.42 * Math.sin(a)
    return { x: -5 + v, z: 3.35 - u, dir: Math.atan2(-v - .25, u) }
  }) },
}
export const way = { z: -4.05, wide: 2.1, high: 2.65 }

const pad = (c, x, y, s, color) => {
  c.fillStyle = color
  const dot = (a, b, rx, ry) => {
    c.beginPath()
    c.ellipse(x + a * s, y + b * s, rx * s, ry * s, 0, 0, 7)
    c.fill()
  }
  dot(0, .18, .34, .27)
  for (const [a, b] of [[-.42, -.12], [-.16, -.38], [.16, -.38], [.42, -.12]]) dot(a, b, .125, .17)
}
// Fans and paws in wine red and navy, as in the picture palaces of the thirties.
function carpet(w, d, cell = 2) {
  const map = canvas(512, 512, (c, s) => {
    c.fillStyle = '#5d1019'
    c.fillRect(0, 0, s, s)
    const fan = (x, y) => {
      for (const [r, color] of [[126, '#1f1428'], [115, '#8a5a33'], [111, '#6a1520'], [83, '#8a5a33'], [80, '#241c38'], [51, '#8a5a33'], [48, '#771925']]) {
        c.fillStyle = color
        c.beginPath()
        c.arc(x, y, r, Math.PI, 0)
        c.fill()
      }
      c.strokeStyle = '#8a5a33'
      c.lineWidth = 2
      for (let i = 1; i < 8; i++) {
        const a = Math.PI + i * Math.PI / 8
        c.beginPath()
        c.moveTo(x + Math.cos(a) * 82, y + Math.sin(a) * 82)
        c.lineTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110)
        c.stroke()
      }
      pad(c, x, y - 20, 30, '#c08d4a')
    }
    for (let j = 0; j <= 4; j++) for (let i = -1; i <= 2; i++) fan(i * 256 + (j % 2 ? 128 : 0), j * 128 + 128)
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = i % 2 ? '#ffffff09' : '#0000001a'
      c.fillRect(i * 53.7 % s, i * i * .71 % s, 2, 3)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / cell, d / cell)
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, color: '#b7a6ab' })
}
// Wine damask above the panelling, lighter where the sconces stand.
function damask(w, h) {
  return flat(0xffffff, { map: canvas(Math.min(2048, Math.round(w * 110)), Math.round(h * 110), (c, W, H) => {
    c.fillStyle = '#6a1a26'
    c.fillRect(0, 0, W, H)
    for (let j = -1; j < H / 62; j++) for (let i = -1; i < W / 72; i++) {
      const x = i * 72 + (j % 2 ? 36 : 0), y = j * 62
      c.strokeStyle = '#8f3038'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(x, y - 34)
      c.bezierCurveTo(x + 30, y - 16, x + 30, y + 16, x, y + 34)
      c.bezierCurveTo(x - 30, y + 16, x - 30, y - 16, x, y - 34)
      c.stroke()
      pad(c, x, y, 17, '#a8443f')
    }
    const wash = c.createLinearGradient(0, 0, 0, H)
    for (const [y, a] of [[0, '#1b0a1488'], [.3, '#1b0a1420'], [.55, '#ffb46a26'], [1, '#1b0a1470']]) wash.addColorStop(y, a)
    c.fillStyle = wash
    c.fillRect(0, 0, W, H)
  }) })
}
// Dark coffers with gold lines.
function coffers(w, d) {
  return flat(0xffffff, { map: canvas(1024, 1024, (c, s) => {
    c.fillStyle = '#26121c'
    c.fillRect(0, 0, s, s)
    const n = 7, m = Math.round(n * d / w), a = s / n, b = s / m
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const x = i * a, y = j * b, g = c.createRadialGradient(x + a / 2, y + b / 2, 4, x + a / 2, y + b / 2, a * .7)
      g.addColorStop(0, '#6d2a30')
      g.addColorStop(1, '#3a1822')
      c.fillStyle = '#170a12'
      c.fillRect(x + a * .06, y + b * .06, a * .88, b * .88)
      c.fillStyle = g
      c.fillRect(x + a * .1, y + b * .1, a * .8, b * .8)
      c.strokeStyle = '#b98238'
      c.lineWidth = 3
      c.strokeRect(x + a * .1, y + b * .1, a * .8, b * .8)
    }
  }) })
}

function hall(p, updates) {
  const { k, g, X, Z } = p, root = new T.Group()
  root.position.z = -90
  k.root.add(root)
  enclosure(k, X, Z)
  k.ground(0, -.006, Z + beyond / 2, 2 * X, beyond, carpet(2 * X, beyond))
  const long = damask(2 * Z + beyond, height)
  wallRun(k, damask(2 * X, height), -X, X, -Z, 0, height)
  k.group(0, 0, 0, half, () => wallRun(k, long, -Z - beyond, Z, -X, 0, height))
  // Right wall, open behind the curtain: the way to the game corner.
  const a = way.z - way.wide / 2, b = way.z + way.wide / 2
  k.group(0, 0, 0, -half, () => {
    wallRun(k, damask(a + Z, height), -Z, a, -X, 0, height)
    wallRun(k, damask(Z + beyond - b, height), b, Z + beyond, -X, 0, height)
    wallRun(k, damask(way.wide, height - way.high), a, b, -X, way.high, height)
  })
  k.group(X, 0, way.z, -half, () => passage(k, ['#2f3488', '#14163a'], 'ゲームコーナー', '#7fdcff'))
  ceiling(p, height, coffers(2 * X, 2 * Z + beyond))
  k.group(0, 0, 0, Math.PI, () => {
    wallRun(k, damask(2 * X, height), -X, X, -Z, 0, height)
    k.plane(0, .55, -Z + .012, 2 * X, 1.1, flat('#4a2018'))
    for (const [y, h, s] of [[1.12, .05, '#c08a3c'], [.1, .2, '#2e120f'], [height - .1, .16, '#4a2018']]) k.plane(0, y, -Z + .024, 2 * X, h, flat(s))
    exitPanel(k, -Z + .04, '#7c1723')
  })
  root.add(rich('den-hall'))
  // Samples of the prizes, between the two windows of the exchange.
  const samples = rich('koban-case')
  samples.position.set(-4.79, 1.125, -2.35)
  samples.rotation.y = Math.PI / 2
  root.add(samples)

  // Light on the carpet under every lamp.
  k.light(0, 0, -3.4, 9.5, 5.2, 0xff9a52, .34)
  k.light(0, 0, 1.1, 7, 7, 0xffc27a, .34)
  k.light(-4.4, 0, -2.3, 4.2, 5.4, 0xffb060, .26)
  k.light(5.35, 0, -1.05, 3.8, 3.8, 0xffd08a, .3)
  k.glow(0, 3.98, -Z + .5, 7.4, 0xff4a5e, .28)
  k.glow(0, 4.45, 1.1, 4.6, 0xffc27a, .34)
  for (const s of [-1, 1]) {
    k.glow(s * 4.95, 2.8, -Z + .3, 3.2, 0xff5a5a, .26)
    for (const z of s < 0 ? [-.1, 4.6] : [-1.7, 4.75]) k.glow(s * (X - .22), 2.68, z, 1.9, 0xffb866, .42)
  }

  // Lounge first: the attendant takes one of its seats, never a stool at a machine.
  const sofaZ = 2.75, front = { kind: 'ソファー', height: .46 }
  for (const [i, side] of [[-1, 0], [0, .78], [1, 0]]) g.seat({ x: 6.38, z: sofaZ - 90 + i * .94, dir: -half, forward: .77, side, ...front })
  g.seat({ x: 3.95, z: sofaZ - 90, dir: half, capacity: 2, spacing: .94, forward: -.77, ...front })
  solid(p, 6.42, sofaZ, .84, 3.1, 1)
  solid(p, 3.95, sofaZ, .76, 1.98, .46)
  g.round(5.08, sofaZ - 90, .36, .54, 0)
  // Counter with its keeper, the display and the roped-off stage.
  g.block(-5.86, -92.35, 2.28, 3.75, 2.7)
  g.round(5.35, -91.05, .74, 1.3, 0)
  for (const [x, z] of [[-6.35, -5.25], [6.35, 5.25], [-6.35, 5.25]]) g.round(x, z - 90, .36, 1.3, 0)
  for (const s of [-1, 1]) solid(p, s * 6.55, -5.88, .5, .24)

  // Three machines, each with its own stool.
  const machines = bank.xs.map((x, i) => {
    const unit = new SlotMachine({ stops: [[3, 11, 20], [0, 0, 0], [17, 6, 9]][i] })
    unit.group.position.set(x, 0, bank.z)
    const stool = rich('den-stool')
    stool.position.set(x, 0, bank.stool)
    root.add(unit.group, stool)
    k.shade(x, .01, bank.z + .2, 1.9, 2.1)
    k.shade(x, .01, bank.stool, .95, .95)
    solid(p, x, bank.stool, .46, .46, .6)
    const seat = g.seats.length
    g.seat({ x, z: bank.stool - 90, dir: Math.PI, kind: 'スツール', height: .624, forward: -.77 })
    return { unit, stool, seat: g.seats[seat], x }
  })
  // Roulette in the middle of the room, blackjack at the left wall, each with its dealer.
  const table = (unit, { x, z, yaw, stools }, dealer, [u, v]) => {
    const turn = (p, q) => [x + Math.cos(yaw) * p + Math.sin(yaw) * q, z - Math.sin(yaw) * p + Math.cos(yaw) * q]
    unit.group.position.set(x, 0, z)
    unit.group.rotation.y = yaw
    const cat = rich(dealer), [cx, cz] = turn(u, v)
    cat.position.set(cx, 0, cz)
    cat.rotation.y = yaw
    root.add(unit.group, cat)
    k.shade(cx, .01, cz, 1.1, 1.1)
    solid(p, cx, cz, .62, .62)
    updates.push(time => { unit.tick(time); cat.rotation.z = Math.sin(time * 1.1 + x) * .012; cat.scale.y = 1 + Math.sin(time * 1.9 + x) * .006 })
    stools.forEach(s => {
      const stool = rich('den-stool')
      stool.position.set(s.x, 0, s.z)
      root.add(stool)
      k.shade(s.x, .01, s.z, .95, .95)
      solid(p, s.x, s.z, .44, .44, .6)
      const seat = g.seats.length
      g.seat({ x: s.x, z: s.z - 90, dir: s.dir, kind: 'スツール', height: .624, forward: -.77 })
      machines.push({ unit, stool, seat: g.seats[seat], x: s.x })
    })
  }
  table(new RouletteTable(), tables.roulette, 'dealer-calico', [.55, -1.16])
  table(new BlackjackTable(), tables.blackjack, 'dealer-tabby', [0, -1.0])
  k.shade(0, .01, .6, 3.6, 2.1)
  solid(p, .02, .6, 3.0, 1.5, 1)
  k.shade(-4.95, .01, 3.35, 1.7, 2.7)
  solid(p, -4.98, 3.35, 1.04, 2.2, 1)
  k.glow(-5, 1.5, 3.35, 2.6, 0xffc27a, .12)
  // At its full height, so that the camera never slips into the cabinets.
  g.block(0, -95.1, 5.5, 1.84, 2.4)

  // Giant medal and chips, turning slowly on the velvet.
  const medal = new T.Group(), width = name => { const s = richGeometry(name); s.computeBoundingBox(); return s.boundingBox.max.x - s.boundingBox.min.x }
  const big = rich('slot-medal')
  big.scale.setScalar(.66 / width('slot-medal'))
  medal.position.set(5.35, 1.38, -1.05)
  medal.add(big)
  root.add(medal)
  for (let i = 0; i < 5; i++) {
    const chip = rich('slot-chip'), a = i / 5 * Math.PI * 2 + .3
    chip.scale.setScalar(.21 / width('slot-chip'))
    chip.position.set(5.35 + .39 * Math.sin(a), 1.02, -1.05 + .39 * Math.cos(a))
    chip.rotation.set(-.32, a, 0, 'YXZ')
    root.add(chip)
  }
  k.glow(5.35, 1.4, -1.05, 1.9, 0xffd27a, .3)

  // Bulbs run around the name of the hall.
  const bulbs = [], ring = (w, h, n) => {
    for (let i = 0; i < n; i++) {
      let t = i / n * 2 * (w + h)
      const [x, y] = t < w ? [t - w / 2, h / 2] : (t -= w) < h ? [w / 2, h / 2 - t] : (t -= h) < w ? [w / 2 - t, -h / 2] : [-w / 2, t - w - h / 2]
      bulbs.push([x, 3.98 + y, -Z + .235])
    }
  }
  ring(5.86, 1.2, 74)
  const lamps = marquee(bulbs, .085, .024)
  root.add(lamps.group)
  updates.push(time => {
    lamps.tick(time)
    medal.rotation.y = time * .8
    for (const m of machines) if (m.unit.group.visible) m.unit.tick(time)
  })
  return machines
}

// A chain of bulbs with a travelling light, two draw calls for all of them.
export function marquee(places, halo, bulb) {
  const group = new T.Group(), color = new T.Color(), n = places.length
  const glass = new T.InstancedMesh(new T.IcosahedronGeometry(bulb, 1), new T.MeshBasicMaterial({ fog: false }), n)
  const points = new T.BufferGeometry()
  points.setAttribute('position', new T.Float32BufferAttribute(places.flat(), 3))
  points.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3), 3))
  const shine = new T.Points(points, new T.PointsMaterial({ size: halo * 3, map: spot(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))
  places.forEach((p, i) => glass.setMatrixAt(i, new T.Matrix4().setPosition(...p)))
  group.add(glass, shine)
  let last = -1
  return {
    group,
    tick(time, level = 1) {
      if (time - last < .07 && time > last) return
      last = time
      for (let i = 0; i < n; i++) {
        const v = (i + Math.floor(time * 7)) % 4 ? .34 : 1, c = points.attributes.color
        glass.setColorAt(i, color.setRGB(.45 + .55 * v, .22 + .62 * v, .08 + .42 * v))
        c.setXYZ(i, v * .8 * level, v * .5 * level, v * .2 * level)
      }
      glass.instanceColor.needsUpdate = points.attributes.color.needsUpdate = true
    },
  }
}
let round
const spot = () => round ??= canvas(64, 64, c => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  for (const [t, a] of [[0, 1], [.2, .6], [.5, .16], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`)
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
}, true)

const box = (x, y, z, w, h, d) => new T.Box3(new T.Vector3(x - w / 2, y - h / 2, z - 90 - d / 2), new T.Vector3(x + w / 2, y + h / 2, z - 90 + d / 2))
export const den = {
  shell: hall, floor: (w, d) => carpet(w, d), start: { x: 0, z: 4.9 }, zoom: [6.4, 6.6],
  links: [
    ...bank.xs.map((x, i) => ({ x, z: bank.stool + .77, dir: 0, label: 'ネコポイ777で遊ぶ', game: 'slot', at: i, box: box(x, 1.25, bank.z + .2, 1.3, 2.5, 1.5) })),
    ...['roulette', 'blackjack'].flatMap((game, n) => tables[game].stools.map((s, i) => ({
      x: s.x - Math.sin(s.dir) * .77, z: s.z - Math.cos(s.dir) * .77, dir: s.dir + Math.PI, label: ['ルーレット', 'ブラックジャック'][n] + 'で遊ぶ', game, at: 3 + n * 5 + i,
      box: box(s.x + Math.sin(s.dir) * .45, .75, s.z + Math.cos(s.dir) * .45, .8, 1.5, .8),
    }))),
    { index: 32, x: 5.95, z: way.z, dir: -half, label: 'ゲームコーナーへ', arrive: { x: 5.4, z: -86.1, dir: -half, yaw: -.4 }, box: box(7.4, 1.3, way.z, 1.4, 2.6, way.wide) },
    { x: -4.2, z: -2.35, dir: half, label: 'メダル両替', change: true, box: box(-5.6, 1.6, -2.35, 1.7, 3.2, 3.8) },
  ],
}
