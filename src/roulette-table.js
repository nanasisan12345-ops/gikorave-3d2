// The roulette table as it stands in the hall: wood and wheel from tools/blender/tables.py,
// the printed felt, the chips and the run of the ball are here.
import { T, canvas } from './art.js'
import { rich } from './rich.js'
import { ChipPile, felt as cloth } from './chips.js'
import { centreOf, colorOf, numbersOf, outside, rows, spotAt, wheel } from './roulette.js'

export const wheelAt = { x: -.98, y: .905 }
const top = .9165, x0 = -.36, cell = .13, z0 = -.46, row = .2
const step = Math.PI * 2 / 37, tau = Math.PI * 2
export const place = (u, v) => ({ x: x0 + u * cell, z: z0 + v * row })
export const spot = (x, z, edge) => spotAt((x - x0) / cell, (z - z0) / row, edge)

// Felt from x -.52 to 1.44, z -.50 to .60; the writing can be turned for a tall screen.
const area = { x: -.52, z: -.5, w: 1.96, d: 1.1 }
function layout(turned) {
  return cloth(area.w, area.d, 1024, (c, m) => {
    const box = (u0, v0, u1, v1, fill, text, size = .075, color = '#fff6df') => {
      const a = place(u0, v0), b = place(u1, v1), x = (a.x - area.x) * m, y = (a.z - area.z) * m, w = (b.x - a.x) * m, h = (b.z - a.z) * m
      if (fill) {
        c.fillStyle = fill
        c.beginPath()
        c.roundRect(x + 5, y + 5, w - 10, h - 10, 9)
        c.fill()
      }
      c.strokeStyle = '#f3dfae'
      c.lineWidth = 3.2
      c.strokeRect(x, y, w, h)
      if (!text) return
      c.save()
      c.translate(x + w / 2, y + h / 2)
      if (turned) c.rotate(-Math.PI / 2)
      c.fillStyle = color
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `700 ${size * m}px Georgia,"Yu Mincho",serif`
      c.fillText(text, 0, size * m * .04, (turned ? h : w) * .9)
      c.restore()
    }
    const paint = { red: '#a81522', black: '#17141a', green: '#0f7a45' }
    box(-.88, 0, 0, 3, paint.green, '0', .10)
    for (let n = 1; n <= 36; n++) {
      const u = Math.floor((n - 1) / 3), v = 2 - (n - 1) % 3
      box(u, v, u + 1, v + 1, paint[colorOf(n)], String(n), .088)
    }
    for (const v of [0, 1, 2]) box(12, v, 12.92, v + 1, null, '3倍', .052)
    for (const i of [0, 1, 2]) box(i * 4, 3, i * 4 + 4, rows.dozen, null, outside['dozen' + (i + 1)][0], .078)
    ;['low', 'even', 'red', 'black', 'odd', 'high'].forEach((key, i) => {
      const color = key === 'red' ? paint.red : key === 'black' ? paint.black : null
      box(i * 2, rows.dozen, i * 2 + 2, rows.even, color, outside[key][0], .076)
    })
  }, '#0d5a3b')
}
function numberRing() {
  const W = 2368, map = canvas(W, 72, c => {
    const w = W / 37
    wheel.forEach((n, i) => {
      for (const x of [W - i * w, -i * w]) {
        c.fillStyle = { red: '#a3141f', black: '#131116', green: '#12804a' }[colorOf(n)]
        c.fillRect(x - w / 2, 0, w, 72)
        c.fillStyle = '#e8c36a'
        c.fillRect(x - w / 2 - 1, 0, 2, 72)
        c.fillStyle = '#fffaf0'
        c.font = '700 46px Georgia,serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(n, x, 39)
      }
    })
  })
  map.wrapS = T.RepeatWrapping
  const n = 148, geo = new T.BufferGeometry(), at = [], uv = [], index = []
  for (let i = 0; i <= n; i++) {
    const a = i / n * tau
    for (const [r, y, v] of [[.2085, .002, 0], [.261, .0115, 1]]) {
      at.push(r * Math.sin(a), y, r * Math.cos(a))
      uv.push(1 - i / n, v)
    }
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  return new T.Mesh(geo, new T.MeshBasicMaterial({ map, side: T.DoubleSide, fog: false, color: '#e9dcc8' }))
}

// The run of the ball: round the track against the wheel, over the canoes and into its
// pocket. The place it ends in is known, so the way there is reckoned backwards.
export const run = { drop: 4.1, rest: 6.1 }
export function ballRun(number, random = Math.random) {
  const dt = 1 / 120, n = Math.round(run.rest / dt), way = new Float32Array(n + 1), goal = wheel.indexOf(number) * step
  const quick = 8.4 + random() * 1.6, speed = s => {
    const v = t => quick * Math.exp(-t * .3) + 1.4
    return s < run.drop ? v(s) : v(run.drop) * (1 - (s - run.drop) / (run.rest - run.drop)) ** 1.7
  }
  way[n] = goal
  for (let i = n - 1; i >= 0; i--) way[i] = way[i + 1] - speed((i + .5) * dt) * dt
  const ease = t => t * t * (3 - 2 * t), hit = .9 + random() * .25
  return t => {
    const s = Math.min(n, Math.max(0, t / dt)), i = Math.min(n - 1, Math.floor(s)), angle = way[i] + (way[i + 1] - way[i]) * (s - i)
    if (t >= run.rest) return { angle: goal, r: .177, y: -.0175, done: true }
    const leave = run.drop - .35
    if (t < leave) return { angle, r: .389, y: .079 }
    const p = Math.min(1, (t - leave) / (run.rest - .5 - leave)), r = .389 - .199 * ease(p) - (t > run.rest - .5 ? .013 * (t - run.rest + .5) / .5 : 0)
    // Down the wood, across the numbers, over the frets.
    const ground = r > .282 ? .021 + (r - .282) * .54 : r > .206 ? .013 + (r - .206) * .19 : .012 - .0295 * Math.min(1, (.206 - r) / .02)
    const hop = Math.abs(Math.sin((t - leave) * 7.4 * hit)) * .05 * Math.max(0, 1 - (t - leave) / (run.rest - leave)) ** 1.1 * Math.min(1, (t - leave) * 4)
    return { angle, r, y: ground + hop, hop }
  }
}

export class RouletteTable {
  group = new T.Group()
  angle = 0
  constructor() {
    this.group.name = 'ルーレット'
    this.rotor = rich('roulette-rotor')
    this.rotor.add(numberRing())
    this.rotor.position.set(wheelAt.x, wheelAt.y, 0)
    this.ball = new T.Mesh(new T.SphereGeometry(.0115, 18, 12), new T.MeshStandardMaterial({ color: '#fffdf6', roughness: .2, metalness: 0, emissive: '#6b6258', fog: false }))
    this.ball.visible = false
    this.felt = new T.Mesh(new T.PlaneGeometry(area.w, area.d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ fog: false }))
    this.felt.position.set(area.x + area.w / 2, top, area.z + area.d / 2)
    this.turn(false)
    this.pile = new ChipPile(top + .001)
    this.lit = new T.InstancedMesh(new T.PlaneGeometry(cell * .93, row * .95).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .42, depthWrite: false, fog: false }), 37)
    this.lit.count = 0
    this.lit.position.y = top + .0008
    this.lit.frustumCulled = false
    this.dolly = rich('slot-coin')
    this.dolly.visible = false
    this.group.add(rich('roulette-table'), this.rotor, this.ball, this.felt, this.lit, this.pile.group, this.dolly)
  }
  turn(turned) {
    if (this.turned === turned) return
    this.turned = turned
    this.felt.material.map?.dispose()
    this.felt.material.map = layout(turned)
    this.felt.material.needsUpdate = true
  }
  light(nums) {
    const m = new T.Matrix4()
    nums.forEach((n, i) => {
      const { x, z } = place(...centreOf(String(n)))
      this.lit.setMatrixAt(i, m.makeScale(n ? 1 : .86, 1, n ? 1 : 3).setPosition(x, 0, z))
    })
    this.lit.count = nums.length
    this.lit.instanceMatrix.needsUpdate = true
  }
  chips(bets) {
    this.pile.show(Object.entries(bets).map(([key, amount]) => ({ ...place(...centreOf(key)), amount })))
  }
  mark(n) {
    this.dolly.visible = n != null
    if (n == null) return
    const { x, z } = place(...centreOf(String(n)))
    this.dolly.position.set(x + .033, top + .008, z - .06)
    this.dolly.rotation.x = -Math.PI / 2
  }
  throw(number, time) {
    this.path = ballRun(number)
    this.since = time
    this.ball.visible = true
  }
  clear() {
    this.path = null
    this.ball.visible = false
    this.light([])
    this.mark(null)
    this.chips({})
  }
  numbers = key => numbersOf(key)
  tick(time) {
    const dt = Math.min(.1, Math.max(0, time - (this.last ?? time)))
    this.last = time
    const t = this.path ? time - this.since : -1
    this.angle -= dt * (t >= 0 && t < run.rest ? 1.5 : .42)
    this.rotor.rotation.y = this.angle
    if (!this.path) return
    const b = this.at = this.path(t), a = b.angle + this.angle
    this.ball.position.set(wheelAt.x + b.r * Math.sin(a), wheelAt.y + b.y + .004, b.r * Math.cos(a))
  }
  dispose() {
    if (this.gone) return
    this.gone = true
    this.felt.material.map.dispose()
    this.pile.dispose()
  }
}
