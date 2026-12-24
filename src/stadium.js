// Athletics ground, after the original room: four lanes with hurdles, a rail camera
// that follows the runner, a yellow race clock and the corner of a football pitch.
// Models come from tools/blender/stadium.py.
import { T, Kit, half, flat, canvas, label, worldPlane } from './art.js'
import { stand, chance } from './woods.js'
import { put } from './shrine.js'
import { ground as field, path, lanes, start, finish, rail, grass, bend, clock, hurdles, laneAt, onTrack, racing, leap, hopHeight } from './stadium-plan.js'

const TAU = Math.PI * 2, y = field.level
function tiled(w, d, cell, draw) {
  const map = canvas(256, 256, draw)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / cell, d / cell)
  return new T.MeshLambertMaterial({ map })
}
const rubber = (w, d, base, bits) => tiled(w, d, 3, (c, s) => {
  c.fillStyle = base
  c.fillRect(0, 0, s, s)
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = bits[i % bits.length]
    c.fillRect(i * 37.31 % s, i * i * .613 % s, 1.6 + i % 2, 1.6)
  }
})
// Flat ring segment on the ground, angles from +X towards +Z.
function arc(k, mat, x, z, r0, r1, a0, a1, h) {
  const g = new T.RingGeometry(r0, r1, Math.max(10, Math.round((a1 - a0) * 18)), 1, -a1, a1 - a0)
  k.add(g, mat, x, h, z, 1, 1, 1, -half)
}

export function stadium(town, g, scene) {
  const root = new T.Group(), k = new Kit(root)
  scene.add(root)
  for (const key of ['solid', 'unlit', 'hot', 'signs', 'trees', 'needles', 'bark', 'flowers', 'flag', 'lanterns']) k[key] = town[key]
  const { x0, x1, z0, z1 } = field, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, line = flat('#fbfaf4')
  // The terrace of the shrine runs on to the south; its bank falls to the gardens.
  town.box(-62.75, .33, -.2, 35.4, 1.06, 11.8, '#4c6a3e')
  const floors = [worldPlane(root, w, d, rubber(w, d, '#a04c47', ['#b25d5640', '#8c3f3c48', '#c46f6630']), mx, y, (z0 + z1) / 2)]
  const turf = tiled(path.x1 - path.x0, 12.6, 3, (c, s) => {
    c.fillStyle = '#c9a878'
    c.fillRect(0, 0, s, s)
    for (let i = 0; i < 900; i++) {
      c.fillStyle = ['#e0c69a48', '#a8865640', '#f0dcb438'][i % 3]
      c.fillRect(i * 37.31 % s, i * i * .613 % s, 2 + i % 2, 2)
    }
  })
  floors.push(worldPlane(root, path.x1 - path.x0, 12.6, turf, (path.x0 + path.x1) / 2, y + .004, -22.4))

  /* ---------- lanes */
  const red = rubber(33, 4.88, '#882a28', ['#9a3a3648', '#74201f58', '#a8484230']), depth = lanes.z1 - lanes.z0, cz = (lanes.z0 + lanes.z1) / 2
  k.ground((x1 - 77.9) / 2, y + .008, cz, x1 + 77.9, depth, red)
  const bed = flat('#855853'), outerR = bend.r + depth
  k.ground((x1 - 74.4) / 2, y + .006, (lanes.z1 + grass.z0) / 2, x1 + 74.4, grass.z0 - lanes.z1, bed)
  k.ground(-72.9, y + .005, -.6, 3.2, 10.6, bed)
  arc(k, red, bend.x, bend.z, bend.r, outerR, Math.PI, Math.PI * 1.5, y + .011)
  k.ground(bend.x - bend.r - depth / 2, y + .011, (bend.z + z1) / 2, depth, z1 - bend.z, red)
  for (let i = 0; i <= 4; i++) {
    const z = lanes.z1 - i * lanes.w, r = bend.r + i * lanes.w
    k.ground((x1 - 77.9) / 2, y + .017, z, x1 + 77.9, .055, line)
    arc(k, line, bend.x, bend.z, r - .028, r + .028, Math.PI, Math.PI * 1.5, y + .019)
    k.ground(bend.x - r, y + .019, (bend.z + z1) / 2, .055, z1 - bend.z, line)
  }
  for (const x of [start, finish]) k.ground(x, y + .021, cz, .07, depth, line)
  // Staggered line of the longer races.
  arc(k, line, finish - 6.82, lanes.z1, 6.692, 6.748, -.813, 0, y + .02)
  const number = n => flat(0xffffff, { transparent: true, depthWrite: false, map: canvas(128, 160, c => {
    c.fillStyle = '#fbfaf4'
    c.font = 'bold 150px "Arial Narrow",Arial,sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(String(n), 64, 84)
  }) })
  // Read by a runner who faces west.
  for (let i = 0; i < 4; i++) for (const x of [start, finish]) k.ground(x + .75, y + .022, laneAt(i), .66, .84, number(i + 1), half)

  /* ---------- grass and its lines */
  const gw = grass.x1 - grass.goal, gd = z1 - grass.z0
  const lawn = tiled(gw, gd, 5.04, (c, s) => {
    for (const [i, color] of ['#7da254', '#87ac5e'].entries()) {
      c.fillStyle = color
      c.fillRect(i * s / 2, 0, s / 2, s)
    }
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = ['#6b914640', '#9bbd7238', '#5d843c38'][i % 3]
      c.fillRect(i * 37.31 % s, i * i * .613 % s, 1.5, 4)
    }
  })
  k.ground((grass.x1 + grass.goal) / 2, y + .012, (grass.z0 + z1) / 2, gw, gd, lawn)
  const gx = grass.goal + .6, side = grass.z0 + .8, far = grass.z1 - .3, mid = (side + far) / 2, chalk = flat('#dfeccd')
  const row = (a, b, z) => k.ground((a + b) / 2, y + .02, z, Math.abs(b - a), .08, chalk), col = (x, a, b) => k.ground(x, y + .02, (a + b) / 2, .08, Math.abs(b - a), chalk)
  row(gx, grass.x1 - .5, side)
  row(gx, grass.x1 - .5, far)
  col(gx, side, far)
  col(grass.x1 - .5, side, far)
  col(-58.4, side, far)
  arc(k, chalk, -58.4, mid, 1.55, 1.63, 0, TAU, y + .021)
  for (const [u, sgn] of [[gx, 1], [grass.x1 - .5, -1]]) {
    for (const [reach, spread] of [[4.1, 3.3], [1.7, 2.2]]) {
      row(u, u + sgn * reach, mid - spread)
      row(u, u + sgn * reach, mid + spread)
      col(u + sgn * reach, mid - spread, mid + spread)
    }
    arc(k, chalk, u, side, .62, .7, sgn > 0 ? 0 : half, sgn > 0 ? half : Math.PI, y + .021)
    arc(k, chalk, u, far, .62, .7, sgn > 0 ? 3 * half : Math.PI, sgn > 0 ? TAU : 3 * half, y + .021)
    k.shade(u - sgn * .5, y + .005, mid, 1.6, 4.2)
    put(k, 'stad-goal', u, y, mid, sgn * half)
    for (const s of [-1, 1]) g.block(u - sgn * .5, mid + s * 1.8, 1.2, .14, 1.3, y)
    g.block(u - sgn * 1.05, mid, .14, 3.6, 1.0, y)
  }

  /* ---------- rail, camera and markers */
  k.box((rail.x0 + rail.x1) / 2, y + .03, rail.z, rail.x1 - rail.x0, .06, rail.w, '#a9abac')
  for (const s of [-1, 1]) {
    k.box((rail.x0 + rail.x1) / 2, y + .075, rail.z + s * .36, rail.x1 - rail.x0, .035, .09, '#5b5e60')
    k.box((rail.x0 + rail.x1) / 2, y + .065, rail.z + s * (rail.w / 2 - .05), rail.x1 - rail.x0, .02, .06, '#8b8e90')
  }
  put(k, 'stad-endbox', rail.x0 + .5, y + .05, rail.z, half)
  g.block(rail.x0 + .5, rail.z, 1.1, 1.15, 1.25, y)
  k.shade(rail.x0 + .5, y + .05, rail.z, 1.9)
  const dolly = new T.Group(), dk = new Kit(dolly)
  dk.solid = town.solid
  dk.unlit = town.unlit
  dolly.position.set(rail.dolly[1], y + .07, rail.z)
  root.add(dolly)
  put(dk, 'stad-camera', 0, 0, 0, Math.PI)
  dk.finish()
  // Only the short stretch where the camera rolls is taken.
  const [a, b] = rail.dolly
  g.block((a + b) / 2, rail.z, b - a + 2.1, 1.0, .4, y)
  for (const [x, z, yaw] of [[-68.6, -5.15, Math.PI], [-72.4, -13.4, 0]]) {
    put(k, 'stad-marker', x, y, z, yaw)
    k.shade(x, y + .01, z, .8)
    g.round(x, z, .16, 1.1, y)
  }
  for (const [x, z] of [[-47.1, -5.0], [-49.0, -14.9], [-78.9, -13.4]]) {
    put(k, 'stad-cone', x, y, z)
    k.shade(x, y + .01, z, .8)
    g.round(x, z, .17, .6, y)
  }

  /* ---------- race clock: the panel is redrawn while it runs */
  put(k, 'stad-clock', clock.x, y, clock.z, Math.PI)
  k.shade(clock.x, y + .02, clock.z, 3, 1.6)
  g.block(clock.x, clock.z, 2.3, .8, 1.3, y)
  const face = document.createElement('canvas')
  face.width = 512
  face.height = 128
  const pen = face.getContext('2d'), digits = new T.CanvasTexture(face)
  digits.colorSpace = T.SRGBColorSpace
  let shown
  // Seven bars to a figure, as on the real board.
  const bars = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011']
  const show = text => {
    if (text === shown) return
    shown = text
    pen.fillStyle = '#131417'
    pen.fillRect(0, 0, 512, 128)
    let x = 22
    for (const ch of text) {
      if (ch === '.') {
        pen.fillStyle = '#ffb52e'
        pen.fillRect(x, 98, 11, 11)
        x += 25
        continue
      }
      const s = bars[ch], bar = (i, u, v, p, q) => {
        pen.fillStyle = s?.[i] === '1' ? '#ffb52e' : '#2b2620'
        pen.fillRect(x + u, v, p, q)
      }
      bar(0, 8, 16, 44, 10)
      bar(1, 0, 24, 10, 36)
      bar(2, 50, 24, 10, 36)
      bar(3, 8, 58, 44, 10)
      bar(4, 0, 66, 10, 36)
      bar(5, 50, 66, 10, 36)
      bar(6, 8, 99, 44, 10)
      x += 72
    }
    digits.needsUpdate = true
  }
  show('00.00.00')
  const board = flat(0xffffff, { map: digits }), brand = label('SHIIGIKO', '#1d1e22', '#e2bb3c', 92)
  for (const yaw of [0, Math.PI]) k.group(clock.x, y, clock.z, yaw, () => {
    k.plane(0, 1.24, .166, 1.88, .47, board)
    k.plane(0, .79, .156, 1.5, .27, brand)
  })
  k.glow(clock.x, y + 1.24, clock.z - .3, 2.2, 0xffb040, .24)

  /* ---------- hurdles */
  const model = new T.Group(), mk = new Kit(model)
  mk.solid = town.solid
  put(mk, 'stad-hurdle', 0, 0, 0)
  mk.finish()
  const meshes = model.children.map(({ geometry, material }) => {
    const m = new T.InstancedMesh(geometry, material, hurdles.length)
    m.frustumCulled = false
    root.add(m)
    return m
  })
  const down = hurdles.map(() => ({ tilt: 0, to: 0, until: 0 })), matrix = new T.Matrix4(), turnBy = new T.Matrix4().makeRotationY(half), tip = new T.Matrix4()
  const place = i => {
    matrix.makeTranslation(hurdles[i].x, y + .015, hurdles[i].z).multiply(turnBy).multiply(tip.makeRotationX(-down[i].tilt * (half - .03)))
    for (const m of meshes) m.setMatrixAt(i, matrix)
  }
  hurdles.forEach((h, i) => {
    place(i)
    k.shade(h.x + .2, y + .01, h.z, .8, 1.3)
    g.seat({ x: h.x, z: h.z, dir: half, kind: 'ハードル', height: .72, forward: .72 })
  })

  /* ---------- fence, gate, lamps and the edge of the wood */
  const run = (ax, az, bx, bz) => {
    const long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(long / 2.4)), yaw = ax === bx ? half : 0
    for (let i = 0; i < n; i++) put(k, 'stad-fence', ax + (bx - ax) * (i + .5) / n, y, az + (bz - az) * (i + .5) / n, yaw, long / n / 2.4)
    g.block((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) || .12, Math.abs(bz - az) || .12, 1.04, y)
  }
  run(path.x1 + .15, z0 - .12, x1 + .12, z0 - .12)
  run(x1 + .12, z0 - .12, x1 + .12, z1 + .12)
  run(x0 - .12, z1 + .12, x1 + .12, z1 + .12)
  run(x0 - .12, z0 - .12, x0 - .12, z1 + .12)
  const px = (path.x0 + path.x1) / 2
  put(k, 'stad-gate', px, y, z0 - .25)
  for (const s of [-1, 1]) g.block(px + s * 1.85, z0 - .25, .24, .24, 2.6, y)
  for (const yaw of [0, Math.PI]) k.group(px, y, z0 - .25, yaw, () => k.plane(0, 2.42, .056, 2.9, .46, label('ギコ競技場', '#fffaf0', '#a8322c', 100)))
  for (const [x, z, yaw] of [[-54, z0 + .35, 0], [-69.5, z0 + .35, 0], [-52, z1 - .35, Math.PI], [-65, z1 - .35, Math.PI]]) {
    put(k, 'stad-light', x, y, z, yaw)
    k.shade(x, y + .01, z, 1)
    g.round(x, z, .2, 1.3, y)
    k.glow(x, y + 5.45, z + .3 * Math.cos(yaw), 4.6, 0xfff2cc, .42)
    k.light(x, y + .03, z + 4 * Math.cos(yaw), 12, 9, 0xfff0c4, .36)
  }
  const show2 = (x, z, text, yaw) => k.group(x, y, z, yaw, () => {
    for (const u of [-.5, .5]) k.box(u, .55, -.03, .06, 1.1, .06, '#f2f3f0')
    k.box(0, 1.12, 0, 1.36, .5, .05, '#a8322c')
    k.plane(0, 1.12, .03, 1.26, .4, label(text, '#fffaf0', '#a8322c', 74))
  })
  show2(start - .1, -13.35, 'スタート', 0)
  g.block(start - .1, -13.35, 1.3, .16, 1.3, y)
  show2(finish - .1, -13.35, 'ゴール', 0)
  g.block(finish - .1, -13.35, 1.3, .16, 1.3, y)
  // Posts along the path from the festival ground.
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const x = px + s * 1.92, z = -27.3 + i * 2.45
    k.cyl(x, y + .3, z, .07, .6, '#a08650', 8)
    if (i) k.beam([x, y + .5, z - 2.45], [x, y + .5, z], .035, '#d8c79c')
    if (i) g.block(x, z - 1.22, .12, 2.45, .6, y)
  }
  k.group(-75.2, y, -27.9, 0, () => {
    // The post ends below the board, so that both sides can be read.
    k.box(0, .59, 0, .08, 1.18, .08, '#a08650')
    k.box(0, 1.35, 0, 1.1, .36, .05, '#f3e2bd')
    k.plane(0, 1.35, .03, 1.02, .28, label('祭屋台 ↑', '#8c2018', '#f3e2bd', 78))
    k.plane(0, 1.35, -.03, 1.02, .28, label('競技場 ↑', '#8c2018', '#f3e2bd', 78), Math.PI)
  })
  g.round(-75.2, -27.9, .08, 1.3, y)
  const wood = ['sugi-a', 'keyaki', 'hinoki', 'kusu', 'momiji', 'sugi-b', 'matsu-a', 'ichou', 'kunugi', 'momi', 'sakura-b', 'shirakaba']
  let n = 0
  const grow = (x, z, h, s = 1) => {
    const name = wood[n++ * 5 % 12]
    stand(town, name, x, h, z, s * (/sugi|hinoki|momi$/.test(name) ? 7.2 : 5.9) * (.9 + .2 * chance(x, z)), s * (name === 'hinoki' ? 1.25 : 1.75))
  }
  for (let i = 0; i < 13; i++) grow(-80.6 + i * 2.95 + .5 * Math.sin(i * 2.3), 6.5 + .35 * Math.cos(i * 1.7), -.2)
  for (let i = 0; i < 14; i++) grow(-79 + i * 2.6 + .6 * Math.sin(i * 1.9), 9.6 + 2.6 * (i % 2) + .5 * Math.cos(i * 2.7), -.2, 1.1)
  for (let i = 0; i < 9; i++) if (i < 2 || i > 4) grow(-43.4 + .3 * Math.sin(i * 2.1), -17.5 + i * 2.75, -.2, .92)
    else n++ // open behind the start, where the runner is seen from
  for (let i = 0; i < 9; i++) grow(-81.7 - .5 * (i % 2), -18.6 + i * 2.85, .82, 1.02)
  for (let i = 0; i < 34; i++) {
    const t = i * .618 % 1, [x, z] = [[x0 + w * t, z1 + .75], [x1 + .75, z0 + d * t], [x0 - .75, z0 + d * t], [-73 + 26 * t, z0 - .75]][i % 4]
    town.ball(x, y + .05, z, .62 + .2 * (i % 3), .4 + .1 * (i % 4), .5, ['#4f7a42', '#5f8a4a', '#42693c'][i % 3])
  }
  k.finish()

  /* ---------- running */
  const race = { state: 'idle', at: 0, time: 0 }, was = new Map()
  let now = 0
  const stamp = t => {
    const h = Math.floor(t * 100), two = v => String(v).padStart(2, '0')
    return two(Math.floor(h / 6000)) + '.' + two(Math.floor(h / 100) % 60) + '.' + two(h % 100)
  }
  const stumble = { until: 0 }
  const note = (mark, time) => Object.assign(race, { mark, marked: time })
  return {
    floors, race,
    racing: () => race.state === 'set' || race.state === 'run',
    near: p => onTrack(p.x, p.z),
    jump(p, time) {
      if (!onTrack(p.x, p.z) || p.seat || time - (p.hop ?? -9) < leap.time + .02) return false
      p.hop = time
      return true
    },
    // Everybody runs a race at the same speed, with Shift or without. A clean leap
    // carries the runner on a little faster; a fallen hurdle costs a moment.
    pace(time) {
      const trip = time < stumble.until ? .4 : 1
      return race.state === 'run' ? { fast: true, by: trip * (.84 + .015 * Math.min(4, race.flow)) } : { fast: false, by: trip }
    },
    fallen: () => down.filter(o => o.to).length,
    // Stand behind the line of the nearest free lane and wait for the signal.
    ready(lane) {
      Object.assign(race, { state: 'set', at: now + 3.2, lane, said: 0, clear: 0, met: 0, nice: 0, flow: 0, mark: null })
      stumble.until = 0
      down.forEach(o => { o.to = 0 })
      return { x: start + .62, z: laneAt(lane) }
    },
    tick(time, dt, eye, people, player, say) {
      now = time
      root.visible = eye.y > 9 || eye.x < -40 && eye.z > -48
      if (!root.visible) {
        if (race.state !== 'idle') {
          race.state = 'idle'
          show('00.00.00')
        }
        return
      }
      // Whoever runs into a bar without a leap knocks it over. It stands up again a little
      // later. Other runners are not asked: they are shown leaping over it.
      let moved = false
      for (const p of people) {
        const id = p.id ?? p.name ?? p, old = was.get(id), { x, z } = p
        was.set(id, x)
        if (p.seat || old == null || Math.abs(x - old) < 1e-4 || Math.abs(x - old) > 2 || !onTrack(x, z)) continue
        hurdles.forEach((h, i) => {
          if (i >= racing || down[i].to || Math.abs(z - h.z) >= .5) return
          const bar = h.x + .22
          if (p !== player) {
            const gap = (bar - x) * Math.sign(x - old)
            if (dt && gap > 0 && gap < Math.abs(x - old) / dt * leap.time * .5 && time - (p.hop ?? -9) > leap.time) p.hop = time
            return
          }
          if ((old - bar) * (x - bar) > 0 || x === bar) return
          const high = hopHeight(p.hop, time), run = race.state === 'run' && x < old
          if (run) race.met++
          if (high >= leap.clear) {
            if (!run) return
            race.clear++
            if (high < leap.nice) return note('clear', time)
            race.nice++
            race.flow++
            return note('nice', time)
          }
          Object.assign(down[i], { to: x < old ? 1 : -.86, until: time + 7 })
          stumble.until = time + .5
          race.flow = 0
          note('miss', time)
        })
      }
      down.forEach((o, i) => {
        if (o.to && (time > o.until || people.some(p => p.seat && Math.hypot(p.seat.x - hurdles[i].x, p.seat.z - hurdles[i].z) < .3))) o.to = 0
        if (o.tilt === o.to) return
        const step = dt * (o.to ? 4.2 : 1.6)
        o.tilt = Math.abs(o.to - o.tilt) < step ? o.to : o.tilt + Math.sign(o.to - o.tilt) * step
        place(i)
        moved = true
      })
      if (moved) for (const m of meshes) m.instanceMatrix.needsUpdate = true
      // Clock
      const { x, z } = player, west = race.x != null && Math.abs(x - race.x) < 2 && x < race.x
      if (race.state === 'set') {
        const left = race.at - time
        if (x < start - .1) {
          race.state = 'idle'
          say('フライングです！ もう一度スタート位置へどうぞ')
        } else if (left <= 0) {
          race.state = 'run'
          race.at = time
          say('ドン！')
          this.onStart?.(race.lane)
        } else if (left < 1.5 && race.said < 1) {
          race.said = 1
          say('よーい…')
        }
      } else if (race.state !== 'run' && west && race.x > start && x <= start && onTrack(x, z)) {
        Object.assign(race, { state: 'run', at: time, clear: 0, met: 0, nice: 0, flow: 0, mark: null })
      }
      if (race.state === 'run') {
        const t = time - race.at
        show(stamp(t))
        if (west && race.x > finish && x <= finish && onTrack(x, z)) {
          race.state = 'done'
          race.time = t
          const best = !race.best || t < race.best
          if (best) race.best = t
          say('ゴール！ ' + t.toFixed(2) + '秒　' + (race.met && race.clear === race.met ? (race.nice === race.met ? '全部ナイスジャンプ！' : '全部クリア！') : race.clear + '台クリア') + (best ? '　自己ベスト' : '　ベストは' + race.best.toFixed(2) + '秒') + (this.onFinish?.(race) ?? ''))
        } else if (t > 90 || z < field.z0 || z > lanes.z1 + 5 || x > start + 5) {
          race.state = 'idle'
          show('00.00.00')
        }
      } else if (race.state === 'set') show('00.00.00')
      race.x = x
      // The rail camera keeps the nearest runner in the picture.
      const seen = onTrack(x, z) || z < lanes.z1 + 5 ? x : rail.dolly[1]
      const goal = Math.max(rail.dolly[0], Math.min(rail.dolly[1], seen))
      dolly.position.x += (goal - dolly.position.x) * Math.min(1, dt * 1.4)
    },
  }
}
