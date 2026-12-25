// What ネコポイ777 looks like: reels, lamps, lever, pay lines and medals around the
// Blender cabinet (tools/blender/slot.py). The rules are in slot.js.
import { T, canvas, lampTex } from './art.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { reels, symbols, lines, mod } from './slot.js'
import { MedalTray } from './medal-tray.js'

// Same numbers as in slot.py. The head leans back around its lower front edge.
const head = { y: 1.35, z: .30, lean: -.075 }, glassY = .405, wide = .8, high = .56
const bin = { x0: -.40, x1: .27, z0: .455, z1: .745, floor: .845, rim: .895 }
const step = .4524, radius = .42, axis = -.48, across = wide / 3, cellW = .246
const row = [-1, 0, 1].map(r => -radius * Math.sin(r * step))
const lineColors = ['#ffe07a', '#ff7f9a', '#7fd8ff', '#9cf08a', '#d6a0ff']
// Symbols that pass in a second. A symbol takes two seconds round, slow enough to aim at.
export const pace = 15, slowPace = 10
const stopX = [-.292, -.165, -.038], tiltDeck = -Math.PI / 2 + .611
const phone = () => Math.min(innerWidth, innerHeight) < 700

/* ------------------------------------------------------------------ symbols */
let sheet, picture
const cw = 332, ch = 256, columns = 5, rows = 3
function paintSheet(c, img) {
  symbols.forEach((_, i) => {
    for (const blurred of [0, 1]) {
      const at = i + blurred * symbols.length, x = at % columns * cw, y = Math.floor(at / columns) * ch
      c.save()
      c.beginPath()
      c.rect(x, y, cw, ch)
      c.clip()
      const g = c.createLinearGradient(x, 0, x + cw, 0)
      for (const [t, s] of [[0, '#d9c7a4'], [.07, '#f6ead2'], [.5, '#fffaf0'], [.93, '#f6ead2'], [1, '#d9c7a4']]) g.addColorStop(t, s)
      c.fillStyle = g
      c.fillRect(x, y, cw, ch)
      c.fillStyle = '#b8892f'
      for (const s of [8, cw - 11]) c.fillRect(x + s, y, 3, ch)
      if (img) {
        const size = i === 6 ? 292 : 284, sx = i % 4 * 256, sy = Math.floor(i / 4) * 256
        const put = (dy, tall = 1) => c.drawImage(img, sx, sy, 256, 256, x + (cw - size) / 2, y + (ch - size * tall) / 2 + dy, size, size * tall)
        if (blurred) {
          c.globalAlpha = .13
          for (let k = -5; k <= 5; k++) put(k * 7, 1.02)
        } else {
          c.shadowColor = '#5a35206e'
          c.shadowBlur = 13
          c.shadowOffsetY = 7
          put(0)
        }
      }
      c.restore()
    }
  })
}
function symbolSheet() {
  if (sheet) return sheet
  sheet = canvas(cw * columns, ch * rows, c => paintSheet(c), true)
  if (typeof embeddedSymbols !== 'undefined' && typeof Image !== 'undefined') {
    picture = new Image()
    picture.onload = () => {
      paintSheet(sheet.image.getContext('2d'), picture)
      sheet.needsUpdate = true
      if (cut) cut.needsUpdate = true
    }
    picture.src = embeddedSymbols
  }
  return sheet
}
export const symbolImage = () => typeof embeddedSymbols === 'undefined' ? '' : embeddedSymbols
// The bare symbols, for the ones that jump out of a winning line.
let cut
function cutouts() {
  symbolSheet()
  if (!cut) {
    cut = new T.Texture(picture)
    cut.colorSpace = T.SRGBColorSpace
    if (picture?.complete && picture.width) cut.needsUpdate = true
  }
  return cut
}
function uvOf(kind, blurred) {
  const at = symbols.indexOf(kind) + (blurred ? symbols.length : 0), x = at % columns, y = Math.floor(at / columns)
  return [(x * cw + 2) / (cw * columns), 1 - (y * ch + ch - 1) / (ch * rows), (x * cw + cw - 2) / (cw * columns), 1 - (y * ch + 1) / (ch * rows)]
}

const bends = 5
class Reel {
  constructor(material) {
    const n = 6 * (bends + 1) * 2, geo = this.geo = new T.BufferGeometry()
    for (const [name, size] of [['position', 3], ['uv', 2], ['color', 3]]) geo.setAttribute(name, new T.BufferAttribute(new Float32Array(n * size), size).setUsage(T.DynamicDrawUsage))
    const index = []
    for (let i = 0; i < 6; i++) for (let j = 0; j < bends; j++) {
      const a = (i * (bends + 1) + j) * 2
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
    geo.setIndex(index)
    this.mesh = new T.Mesh(geo, material)
    this.mesh.frustumCulled = false
  }
  // position counts symbols; whole numbers show that symbol on the middle row.
  show(strip, position, speed = 0, lit) {
    const { position: p, uv, color } = this.geo.attributes, first = Math.floor(position) - 2
    for (let i = 0; i < 6; i++) {
      const at = first + i, [u0, v0, u1, v1] = uvOf(strip[mod(at, strip.length)], speed > 9)
      const r = at - Math.round(position), glow = lit ? lit(r) : 1
      for (let j = 0; j <= bends; j++) {
        const angle = Math.max(-1.45, Math.min(1.45, (at - .5 + j / bends - position) * step)), y = -radius * Math.sin(angle), z = radius * Math.cos(angle), k = (i * (bends + 1) + j) * 2
        const shade = glow * Math.max(.1, 1 - Math.abs(angle / .72) ** 3.2 * .62)
        for (const s of [0, 1]) {
          p.setXYZ(k + s, (s - .5) * cellW, y, z)
          uv.setXY(k + s, s ? u1 : u0, v1 + (v0 - v1) * j / bends)
          color.setXYZ(k + s, shade, shade, shade)
        }
      }
    }
    p.needsUpdate = uv.needsUpdate = color.needsUpdate = true
  }
}

/* -------------------------------------------------------------------- lamps */
function lampPlaces() {
  const list = [], a = wide / 2 + .027, b = high / 2 + .027, gap = .0375
  const side = (n, f) => { for (let i = 0; i < n; i++) list.push(f((i + .5) / n)) }
  const nx = Math.round(2 * a / gap), ny = Math.round(2 * b / gap)
  side(nx, t => [-a + 2 * a * t, b])
  side(ny, t => [a, b - 2 * b * t])
  side(nx, t => [a - 2 * a * t, -b])
  side(ny, t => [-a, -b + 2 * b * t])
  return list.map(([x, y]) => [x, glassY + y, .004])
}
const places = lampPlaces()
const color = new T.Color(), hue = (h, s, l) => color.setHSL(h, s, l)
// Lamp i of n at time t. Nothing here flashes faster than three times a second.
const patterns = {
  idle: (i, n, t) => { const v = .28 + .72 * Math.max(0, Math.sin(i / n * 25.13 - t * 2.2)) ** 3; return color.setRGB(v, v * .16, v * .1) },
  spin: (i, n, t) => { const v = .22 + .78 * Math.max(0, Math.sin(i / n * 37.7 - t * 9)) ** 2; return color.setRGB(v, v * .22, v * .1) },
  reach: (i, n, t) => { const v = .3 + .7 * (.5 + .5 * Math.sin(t * 11 + (i % 2) * Math.PI)); return color.setRGB(1, v * .55, v * .18) },
  win: (i, n, t) => { const v = .35 + .65 * (.5 + .5 * Math.sin(i / n * 50.3 + t * 8)); return color.setRGB(v, v * .74, v * .2) },
  bonus: (i, n, t) => { const v = Math.sin(i / n * 18.85 - t * 5); return hue(.86 + .12 * v, .95, .46 + .16 * v) },
  jackpot: (i, n, t) => hue((i / n * 2 + t * .7) % 1, .95, .58),
}

/* ------------------------------------------------------------------ machine */
export class SlotMachine {
  // A quiet one stands in the hall. The full one replaces it while it is played.
  constructor({ full = false, stops = [3, 3, 3], idle } = {}) {
    this.full = full
    this.group = new T.Group()
    this.material = richMaterial()
    this.body = rich(full ? 'slot-body' : 'slot-idle', this.material)
    this.head = new T.Group()
    this.head.position.set(0, head.y, head.z)
    this.head.rotation.x = head.lean
    this.group.add(this.body, this.head)
    this.reelPaint = new T.MeshBasicMaterial({ map: symbolSheet(), vertexColors: true, fog: false, side: T.DoubleSide })
    this.reels = [0, 1, 2].map(i => {
      const reel = new Reel(this.reelPaint)
      reel.mesh.position.set((i - 1) * across, glassY, axis)
      this.head.add(reel.mesh)
      return reel
    })
    this.set = reels.base
    this.position = [...stops]
    this.speed = [0, 0, 0]
    this.mode = idle ?? 'idle'
    this.lever = rich('slot-lever', this.material)
    this.lever.position.set(.47, .895, .62)
    this.button = rich('slot-spin', this.material)
    if (full) {
      this.button.material = richMaterial()
      this.buttonGlow = this.button.material.userData.glow
    }
    this.button.position.set(.27, 1.283, .42)
    this.button.rotation.x = tiltDeck
    this.group.add(this.lever, this.button)
    // One cap for each reel, lit while its reel can be stopped.
    this.stops = full ? stopX.map(x => {
      const cap = rich('slot-stop', richMaterial())
      cap.position.set(x, 1.283, .42)
      cap.rotation.x = tiltDeck
      cap.userData.press = -9
      this.group.add(cap)
      return cap
    }) : []
    this.lamps = new T.InstancedMesh(new T.CircleGeometry(.0072, 8), new T.MeshBasicMaterial({ fog: false }), places.length)
    this.halo = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: full ? .052 : .07, map: lampTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))
    this.halo.geometry.setAttribute('position', new T.Float32BufferAttribute(places.flatMap(([x, y, z]) => [x, y, z + .006]), 3))
    this.halo.geometry.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(places.length * 3), 3))
    places.forEach((p, i) => this.lamps.setMatrixAt(i, new T.Matrix4().setPosition(...p)))
    this.head.add(this.lamps, this.halo)
    // A thin sheet of glass, seen only by its reflection.
    const shine = canvas(256, 192, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h)
      for (const [t, a] of [[0, 0], [.16, .04], [.2, .34], [.31, .22], [.33, .02], [.40, .02], [.42, .16], [.47, .10], [.49, 0], [1, 0]]) g.addColorStop(t, `rgba(255,244,226,${a})`)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }, true)
    this.glass = new T.Mesh(new T.PlaneGeometry(wide, high), new T.MeshBasicMaterial({ map: shine, transparent: true, opacity: .42, depthWrite: false, blending: T.AdditiveBlending, fog: false }))
    this.glass.position.set(0, glassY, -.006)
    this.glass.renderOrder = 3
    this.head.add(this.glass)
    if (full) this.furnish()
    this.lampTime = -1
    this.draw()
  }
  furnish() {
    // Pay lines, the symbols that jump forward and the medals.
    this.lines = lines.map((rowsOf, i) => {
      const y = r => glassY + row[r], pts = [[-wide / 2 + .01, y(rowsOf[0])], ...rowsOf.map((r, k) => [(k - 1) * across, y(r)]), [wide / 2 - .01, y(rowsOf[2])]]
      const at = [], index = []
      pts.forEach(([x, v], k) => {
        const [ax, ay] = pts[Math.max(0, k - 1)], [bx, by] = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l
        for (const s of [-1, 1]) at.push(x + nx * s * .0062, v + ny * s * .0062, 0)
        if (k) index.push(k * 2 - 2, k * 2, k * 2 - 1, k * 2 - 1, k * 2, k * 2 + 1)
      })
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
      geo.setIndex(index)
      const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: lineColors[i], transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide }))
      mesh.position.z = -.02
      mesh.renderOrder = 1
      mesh.visible = false
      this.head.add(mesh)
      return mesh
    })
    this.jumpers = Array.from({ length: 9 }, () => {
      const m = new T.Mesh(new T.PlaneGeometry(.21, .21), new T.MeshBasicMaterial({ map: cutouts(), transparent: true, depthWrite: false, fog: false }))
      m.visible = false
      m.renderOrder = 2
      this.head.add(m)
      return m
    })
    this.tray = new MedalTray(bin, phone() ? 160 : 230)
    const metal = this.metal = richMaterial({ envMapIntensity: 1.9 })
    this.medals = new T.InstancedMesh(richGeometry('slot-coin'), metal, this.tray.limit)
    this.medals.frustumCulled = false
    this.shower = new T.InstancedMesh(richGeometry('slot-coin'), metal, phone() ? 46 : 90)
    this.shower.frustumCulled = false
    this.shower.count = 0
    this.sparks = []
    this.token = new T.Mesh(richGeometry('slot-medal'), metal)
    this.token.visible = false
    this.group.add(this.medals, this.shower, this.token)
    this.falling = 0
    this.owed = 0
  }
  /* ------- reels: they turn until each one is stopped */
  start(kind, time) {
    this.set = reels[kind]
    this.position = this.position.map((p, i) => mod(p, this.set[i].length))
    this.began = time
    this.goal = [null, null, null]
    this.halts = [null, null, null]
    this.landed = [false, false, false]
    this.caught = [0, 0, 0]
    this.reaching = false
    this.from = [...this.position]
    this.marks = null
    this.lines?.forEach(l => { l.visible = false })
    this.jumpers?.forEach(j => { j.visible = false })
    this.pull = time
  }
  // The buttons light up once the reels run at full speed.
  can(i, time) { return !!this.goal && this.goal[i] == null && time - this.began > .42 + i * .05 }
  // The symbol that would come to the middle next.
  at(i) { return Math.floor(this.position[i] + 1e-6) }
  // Stop at the next symbol, or a few further on.
  halt(i, slip, time) {
    const stop = this.at(i) - slip
    this.goal[i] = mod(stop, this.set[i].length)
    this.halts[i] = { stop, from: this.position[i], time, speed: Math.max(12, this.speed[i], slip / .42) }
  }
  turn(time, dt) {
    const events = []
    this.goal?.forEach((goal, i) => {
      if (this.landed[i]) {
        // A short overshoot as the reel is caught.
        const t = time - this.caught[i]
        this.position[i] = goal - (t < .26 ? Math.sin(t / .26 * Math.PI) * .13 * (1 - t / .26) : 0)
        this.speed[i] = 0
        return
      }
      const halt = this.halts[i], t = time - this.began - i * .05
      if (halt) {
        this.speed[i] = halt.speed
        this.position[i] = Math.max(halt.stop, halt.from - (time - halt.time) * halt.speed)
        if (this.position[i] > halt.stop) return
        this.landed[i] = true
        this.caught[i] = time
        this.position[i] = goal
        this.speed[i] = 0
        events.push(i)
      } else if (t > 0 && t < .3) {
        // A small lift, then down from where the reel stood.
        this.position[i] = this.from[i] + .16 * Math.sin(Math.min(1, t / .1) * Math.PI) - t * t * pace / .6
        this.speed[i] = t / .3 * pace
      } else if (t >= .3) {
        this.speed[i] += ((this.reaching ? slowPace : pace) - this.speed[i]) * Math.min(1, dt * 5)
        this.position[i] -= this.speed[i] * dt
      }
    })
    return events
  }
  get spinning() { return !!this.goal && !this.landed.every(Boolean) }
  mark(wins, time, times = 0) {
    this.marks = { wins, time }
    let n = 0
    const used = new Set()
    for (const w of wins) {
      this.lines[w.line].visible = true
      for (let r = 0; r < w.count; r++) {
        const at = lines[w.line][r], key = r * 3 + at
        if (used.has(key) || n >= this.jumpers.length) continue
        used.add(key)
        const j = this.jumpers[n++], kind = this.set[r][mod(this.goal[r] + at - 1, this.set[r].length)], i = symbols.indexOf(kind), uv = j.geometry.attributes.uv
        const u = i % 4 / 4, v = 1 - Math.floor(i / 4) / 2
        ;[[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b], k) => uv.setXY(k, u + a * .25, v - b * .5))
        uv.needsUpdate = true
        j.position.set((r - 1) * across, glassY + row[at], -.014)
        j.visible = true
      }
    }
    this.used = used
  }
  /* ------- medals */
  pay(count) {
    this.owed += count
  }
  // The coin that goes into the slot comes off the top; count: how many leave the heap for good.
  insert(time, count = 5) {
    const from = count > 0 ? this.tray.take(count)[0] : this.tray.items.filter(m => !m.moving).reduce((a, b) => a && a.p.y > b.p.y ? a : b, null)?.p
    this.token.visible = true
    this.toss = { time, from: from ? from.clone() : new T.Vector3(-.2, .9, .6) }
  }
  burst(count, time) {
    for (let i = 0; i < count; i++) {
      if (this.sparks.length >= this.shower.instanceMatrix.count) this.sparks.shift()
      const a = Math.random() * 6.28, r = .25 + Math.random() * .7
      this.sparks.push({ time: time + i * .022, p: new T.Vector3(-.065, .98, .55), v: new T.Vector3(Math.cos(a) * r, 2.5 + Math.random() * 1.4, .55 + Math.random() * .8), q: new T.Euler(Math.random() * 6, Math.random() * 6, 0), w: 4 + Math.random() * 9 })
    }
  }
  release(dt, hit) {
    if (this.owed <= 0 && !this.tray.busy) return this.tray.step(dt, hit)
    // Few medals drop one by one; a great win pours.
    const rate = Math.min(56, 11 + this.owed * .22)
    this.falling += dt * rate
    while (this.falling >= 1 && this.owed > 0) {
      this.falling--
      this.owed--
      const r = Math.random
      this.tray.add([-.065 + (r() - .5) * .24, .945, .475], [(r() - .5) * .9, .1 + r() * .35, .32 + r() * .62], [(r() - .5) * 24, (r() - .5) * 10, (r() - .5) * 24])
    }
    if (this.owed <= 0) this.falling = 0
    this.tray.step(dt, hit)
  }
  /* ------- one picture */
  draw(time = 0) {
    this.reels.forEach((reel, i) => {
      const { marks, used } = this, lit = marks?.wins.length ? r => used.has(i * 3 + r + 1) ? 1.12 : .5 : null
      reel.show(this.set[i], this.position[i], this.speed[i], lit)
    })
    this.light(time)
  }
  light(time) {
    if (time - this.lampTime < (this.full ? .03 : .09) && this.lampTime >= 0) return
    this.lampTime = time
    const f = patterns[this.mode], halo = this.halo.geometry.attributes.color
    for (let i = 0; i < places.length; i++) {
      const c = f(i, places.length, time)
      this.lamps.setColorAt(i, c)
      halo.setXYZ(i, c.r * .62, c.g * .62, c.b * .62)
    }
    halo.needsUpdate = this.lamps.instanceColor.needsUpdate = true
  }
  update(time, dt, hit) {
    const events = this.turn(time, Math.min(dt, .05))
    const t = time - (this.pull ?? -9)
    this.lever.rotation.x = t < .7 ? .62 * Math.sin(Math.min(1, t / .7) * Math.PI) ** .8 : Math.sin(time * 1.1) * .012
    if (this.full) {
      const down = Math.max(0, 1 - Math.abs(t - .06) / .1)
      this.button.position.y = 1.283 - .011 * down
      this.buttonGlow.value = this.ready ? .8 + .35 * Math.sin(time * 3.4) : .35
      this.stops.forEach((cap, i) => {
        cap.position.y = 1.283 - .009 * Math.max(0, 1 - Math.abs(time - cap.userData.press - .05) / .1)
        cap.material.userData.glow.value = this.can(i, time) ? 1.15 + .2 * Math.sin(time * 6) : .12
      })
      this.material.userData.glow.value = .95 + .1 * Math.sin(time * 2.1)
      this.release(dt, hit)
      this.tray.draw(this.medals)
      this.drawShower(time, dt)
      if (this.toss) {
        const k = (time - this.toss.time) / .34, { from } = this.toss
        this.token.position.set(from.x + (-.48 - from.x) * k, from.y + (.94 - from.y) * k + .16 * Math.sin(Math.min(1, k) * Math.PI), from.z + (.60 - from.z) * k)
        this.token.rotation.set(0, k * 7, 0)
        if (k >= 1) { this.token.visible = false; this.toss = null }
      }
      if (this.marks) {
        const beat = time - this.marks.time, shown = this.marks.wins.length
        this.marks.wins.forEach((w, i) => {
          const own = shown < 2 || Math.floor(beat / .55) % shown === i
          this.lines[w.line].material.opacity = own ? .95 : .22
        })
        for (const j of this.jumpers) if (j.visible) {
          const s = 1.02 + .10 * Math.abs(Math.sin(beat * 4.6)) * Math.max(.45, 1 - beat * .2)
          j.scale.set(s, s, 1)
        }
      }
    }
    this.reelPaint.color.set(this.set === reels.bonus ? 0xffdcec : 0xffffff)
    this.draw(time)
    return events
  }
  // The quiet machines only move their lamps.
  tick(time) {
    this.light(time)
  }
  drawShower(time, dt) {
    if (!this.sparks.length && !this.shower.count) return
    const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(1, 1, 1)
    this.sparks = this.sparks.filter(p => p.p.y > .2)
    let n = 0
    for (const p of this.sparks) {
      if (time < p.time) continue
      p.v.y -= 4.6 * dt
      p.p.addScaledVector(p.v, dt)
      p.q.x += p.w * dt
      p.q.y += p.w * .4 * dt
      this.shower.setMatrixAt(n++, m.compose(p.p, q.setFromEuler(p.q), s))
    }
    this.shower.count = n
    this.shower.instanceMatrix.needsUpdate = true
  }
  dispose() {
    this.group.removeFromParent()
    this.group.traverse(o => {
      if (o.isInstancedMesh) o.dispose()
      // Cabinet shapes are shared by every machine and kept for the next visit.
      else if (o.geometry && !o.name) o.geometry.dispose()
    })
    for (const m of [this.material, this.metal, this.reelPaint, this.lamps.material, this.halo.material, this.glass.material, this.button.material, ...this.stops.map(c => c.material)]) m?.dispose()
    this.glass.material.map.dispose()
  }
}
