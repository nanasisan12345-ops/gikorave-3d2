// The map of ネコの宝島 on the back wall of the medal pusher: a relief of the island, the
// travelling cat, the chests along the way and the three big ones at the end. Models come
// from tools/blender/islands.py, the rules are in treasure.js.
import { T, canvas, lampTex } from './art.js'
import { rich, richGeometry } from './rich.js'
import { islands } from './islands.js'

export const board = { y: 1.222, z: .654, scale: 1.14, high: .0205 }
const chestScale = .74, bigScale = 4.2, bigAt = [-.3, 0, .3]
const ease = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t))
const spark = (color, size) => {
  const s = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))
  s.scale.set(size, size, 1)
  return s
}

// Red pin over the traveller's head, with a white rim so that it shows on any ground.
const pin = () => new T.Sprite(new T.SpriteMaterial({ map: canvas(96, 96, c => {
  c.lineJoin = 'round'
  c.beginPath(); c.moveTo(16, 18); c.lineTo(80, 18); c.lineTo(48, 78); c.closePath()
  c.lineWidth = 26; c.strokeStyle = '#3a0a14'; c.stroke()
  c.lineWidth = 18; c.strokeStyle = '#ffffff'; c.stroke()
  c.lineWidth = 6; c.strokeStyle = c.fillStyle = '#ff2a2a'; c.stroke(); c.fill()
}, true), transparent: true, depthTest: false, depthWrite: false, fog: false }))
const ring = () => {
  const m = new T.Mesh(new T.RingGeometry(.80, 1, 40), new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, depthWrite: false, fog: false }))
  m.renderOrder = 2
  return m
}
const tall = 1.42
// Name plates at both ends of the way: middle of the plate for each island, clear of the squares.
const plates = [[[-.447, .013], [.446, .028]], [[-.432, .222], [.322, .322]], [[.447, .012], [-.447, .020]], [[-.443, .104], [.288, .312]]]
const papers = {}
const paper = (goal, down) => papers[goal + '/' + down] ??= canvas(320, 128, (c, w, h) => {
  const y = down ? 8 : 28, tone = goal ? '#e2203f' : '#1766d8', shape = () => { c.beginPath(); c.roundRect(12, y, w - 24, 88, 26); const s = down ? 1 : -1, b = down ? y + 86 : y + 2; c.moveTo(w / 2 - 20, b); c.lineTo(w / 2, b + s * 24); c.lineTo(w / 2 + 20, b) }
  c.lineJoin = 'round'
  shape(); c.lineWidth = 20; c.strokeStyle = '#1c1238'; c.stroke()
  shape(); c.lineWidth = 11; c.strokeStyle = goal ? '#ffd447' : '#ffffff'; c.stroke()
  shape(); c.fillStyle = tone; c.fill()
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 62px "Yu Gothic","Hiragino Sans",Meiryo,sans-serif'
  c.fillText(goal ? 'ゴール' : 'スタート', w / 2, y + 46, w - 44)
}, true)

export class Board {
  group = new T.Group()
  constructor(isle) {
    this.group.position.set(0, board.y, board.z)
    this.group.scale.setScalar(board.scale)
    this.relief = rich('isle-' + isle)
    this.isle = isle
    this.group.add(this.relief)
    this.names = [0, 1].map(() => new T.Mesh(new T.PlaneGeometry(.118, .0472), new T.MeshBasicMaterial({ transparent: true, fog: false })))
    this.group.add(...this.names)
    this.name()
  }
  name() {
    const { nodes } = islands[this.isle], ends = [nodes[0], nodes.find(v => v.kind === 'g')]
    this.names.forEach((m, i) => {
      const [x, y] = plates[this.isle][i]
      m.position.set(x, y, .046)
      m.material.map = paper(i, y > ends[i].y)
      m.material.needsUpdate = true
    })
  }
  // Cat and chests exist only on the side somebody plays at.
  begin(voyage) {
    if (!this.cat) {
      this.cat = rich('isle-cat')
      this.cat.rotation.x = .10
      this.halo = spark('#ffe08a', .15)
      // A dark line all round the cat: the same shape, a little fatter, seen from inside.
      const ink = new T.MeshBasicMaterial({ color: '#1c1238', side: T.BackSide, fog: false })
      ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(normal)*.0017;') }
      this.edge = new T.Mesh(richGeometry('isle-cat'), ink)
      this.cat.add(this.edge)
      this.pin = pin()
      this.pin.scale.setScalar(.042)
      this.pin.renderOrder = 6
      this.rings = [ring(), ring()]
      this.signs = [this.halo, this.pin, ...this.rings]
      const material = this.relief.material
      this.boxes = new T.InstancedMesh(richGeometry('isle-chest'), material, 8)
      this.lids = new T.InstancedMesh(richGeometry('isle-lid'), material, 8)
      this.big = bigAt.map(x => {
        const g = new T.Group(), body = rich('isle-chest'), lid = rich('isle-lid'), gold = rich('isle-gold'), light = spark('#ffc24a', .36)
        lid.position.set(0, .025, -.015)
        light.position.set(0, .05, -.004)
        g.position.set(x, .115, .10)
        g.rotation.x = .22
        g.add(body, lid, gold, light)
        return Object.assign(g, { lid, gold, light, visible: false })
      })
      for (const m of [this.boxes, this.lids]) m.frustumCulled = false
      this.group.add(this.cat, ...this.signs, this.boxes, this.lids, ...this.big)
    }
    for (const o of [this.cat, ...this.signs, this.boxes, this.lids]) o.visible = true
    this.travel(voyage)
  }
  end() {
    if (this.cat) for (const o of [this.cat, ...this.signs, this.boxes, this.lids, ...this.big]) o.visible = false
  }
  travel(voyage) {
    if (this.isle !== voyage.isle) this.relief.geometry = richGeometry('isle-' + voyage.isle)
    this.isle = voyage.isle
    this.nodes = islands[voyage.isle].nodes
    this.name()
    this.chests = this.nodes.flatMap((v, i) => v.kind === 'c' ? [{ at: i, open: +voyage.opened.includes(i), goal: +voyage.opened.includes(i) }] : [])
    this.jump = null
    this.offered = 0
    this.wanted = false
    this.found = null
    this.stand(voyage.at)
    this.lay()
  }
  spot(i, out = new T.Vector3()) { const v = this.nodes[i]; return out.set(v.x, v.y - .002, board.high + .009) }
  stand(i) { this.spot(i, this.cat.position); this.now = i }
  hop(from, to, time) { this.jump = { from: this.spot(from), to: this.spot(to), time, t: 0 }; this.now = to }
  open(i) { const c = this.chests.find(v => v.at === i); if (c) c.goal = 1 }
  // The three chests come forward; reveal() opens the chosen one, then the others.
  offer() { this.wanted = true; this.found = null }
  reveal(k, inside) { this.found = { k, inside, t: 0 } }
  lay() {
    const m = new T.Matrix4(), q = new T.Quaternion(), at = new T.Vector3(), s = new T.Vector3().setScalar(chestScale), lean = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), .30), turn = new T.Quaternion(), x = new T.Vector3(1, 0, 0)
    this.chests.forEach((c, i) => {
      this.spot(c.at, at)
      at.y -= .008; at.z -= .002
      this.boxes.setMatrixAt(i, m.compose(at, lean, s))
      at.add(new T.Vector3(0, .025, -.015).multiplyScalar(chestScale).applyQuaternion(lean))
      this.lids.setMatrixAt(i, m.compose(at, q.copy(lean).multiply(turn.setFromAxisAngle(x, -1.75 * ease(c.open))), s))
    })
    for (const o of [this.boxes, this.lids]) { o.count = this.chests.length; o.instanceMatrix.needsUpdate = true }
  }
  tick(time, dt) {
    if (!this.cat?.visible) return
    const { cat, jump } = this
    if (jump) {
      const t = clamp((jump.t += dt) / jump.time)
      cat.position.lerpVectors(jump.from, jump.to, ease(t))
      cat.position.y += .020 * Math.sin(t * Math.PI)
      cat.position.z += .016 * Math.sin(t * Math.PI)
      cat.rotation.z = Math.sin(t * Math.PI) * (jump.to.x > jump.from.x ? -.16 : .16)
      if (t >= 1) this.jump = null
      cat.scale.setScalar(tall)
    } else {
      // It breathes, and looks round now and then.
      const b = Math.sin(time * 3.4)
      cat.rotation.z = 0
      cat.rotation.y = .32 * Math.sin(time * .9) * clamp(Math.sin(time * .43) * 2)
      cat.scale.set(tall * (1 - .013 * b), tall * (1 + .026 * b), tall)
    }
    this.halo.position.set(cat.position.x, cat.position.y + .020, cat.position.z - .010)
    this.halo.material.opacity = .42 + .16 * Math.sin(time * 4)
    for (const o of this.signs) o.visible = !this.wanted
    this.pin.position.set(cat.position.x, Math.min(.345, cat.position.y + .104 + .010 * Math.abs(Math.sin(time * 4.2))), cat.position.z + .020)
    this.rings.forEach((r, i) => {
      const t = (time * .8 + i * .5) % 1
      r.position.set(cat.position.x, cat.position.y + .002, board.high + .006)
      r.scale.setScalar(.014 + .030 * t)
      r.material.opacity = 1 - t * t
    })
    let moved = false
    for (const c of this.chests) if (c.open < c.goal) { c.open = Math.min(1, c.open + dt * 3); moved = true }
    if (moved) this.lay()
    this.offered = clamp(this.offered + (this.wanted ? dt * 2.2 : -dt * 3))
    if (this.found) this.found.t += dt
    this.big.forEach((g, i) => {
      g.visible = this.offered > 0
      if (!g.visible) return
      const f = this.found, wait = f ? f.k === i ? 0 : 1.25 : 9, t = f ? clamp((f.t - wait) / .5) : 0, mine = !f || f.k === i, rich = f && /great|double/.test(f.inside[i])
      const grow = clamp(this.offered * 1.6 - i * .2)
      g.scale.setScalar(bigScale * (1 + .10 * Math.sin(grow * Math.PI)) * ease(grow) * (mine ? 1 : .86) + 1e-4)
      g.position.y = .115 + (f ? 0 : .006 * Math.abs(Math.sin(time * 3 + i)))
      g.rotation.z = f ? 0 : .035 * Math.sin(time * 5 + i * 2)
      g.lid.rotation.x = -1.8 * ease(t)
      g.gold.visible = t > 0
      g.gold.scale.set(1, !f ? 1 : rich ? 1.1 : f.inside[i] === 'silver' ? .96 : .88, 1)
      g.light.material.opacity = t * (rich ? .85 : .28) * (mine ? 1 : .5) * (.85 + .15 * Math.sin(time * 9))
      const wide = rich && mine ? .085 + .012 * Math.sin(time * 7) : .045
      g.light.scale.set(wide, wide, 1)
    })
  }
  // Which big chest is nearest to a place on the screen.
  nearest(x, camera) {
    const p = new T.Vector3()
    return this.big.map((g, i) => [Math.abs((g.getWorldPosition(p).project(camera).x + 1) / 2 * innerWidth - x), i]).sort((a, b) => a[0] - b[0])[0][1]
  }
  dispose() {
    for (const m of [this.boxes, this.lids]) m?.dispose()
    this.halo?.material.dispose()
    this.pin?.material.map.dispose()
    for (const o of [this.pin, this.edge, ...this.rings ?? []]) o?.material.dispose()
    for (const m of this.names) { m.geometry.dispose(); m.material.dispose() }
    for (const g of this.big ?? []) g.light.material.dispose()
  }
}
