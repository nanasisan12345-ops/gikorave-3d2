// The map of ネコの宝島 on the back wall of the medal pusher: a relief of the island, the
// travelling cat, the chests along the way and the three big ones at the end. Models come
// from tools/blender/islands.py, the rules are in treasure.js.
import { T, lampTex } from './art.js'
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

export class Board {
  group = new T.Group()
  constructor(isle) {
    this.group.position.set(0, board.y, board.z)
    this.group.scale.setScalar(board.scale)
    this.relief = rich('isle-' + isle)
    this.isle = isle
    this.group.add(this.relief)
  }
  // Cat and chests exist only on the side somebody plays at.
  begin(voyage) {
    if (!this.cat) {
      this.cat = rich('isle-cat')
      this.cat.rotation.x = .10
      this.halo = spark('#ffe08a', .15)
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
      this.group.add(this.cat, this.halo, this.boxes, this.lids, ...this.big)
    }
    for (const o of [this.cat, this.halo, this.boxes, this.lids]) o.visible = true
    this.travel(voyage)
  }
  end() {
    if (this.cat) for (const o of [this.cat, this.halo, this.boxes, this.lids, ...this.big]) o.visible = false
  }
  travel(voyage) {
    if (this.isle !== voyage.isle) this.relief.geometry = richGeometry('isle-' + voyage.isle)
    this.isle = voyage.isle
    this.nodes = islands[voyage.isle].nodes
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
      cat.scale.setScalar(.92)
    } else {
      // It breathes, and looks round now and then.
      const b = Math.sin(time * 3.4)
      cat.rotation.z = 0
      cat.rotation.y = .32 * Math.sin(time * .9) * clamp(Math.sin(time * .43) * 2)
      cat.scale.set(.92 - .012 * b, .92 + .024 * b, .92)
    }
    this.halo.position.set(cat.position.x, cat.position.y + .020, cat.position.z - .010)
    this.halo.material.opacity = .42 + .16 * Math.sin(time * 4)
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
    for (const g of this.big ?? []) g.light.material.dispose()
  }
}
