// The bicycles that stand where somebody got off: what the town tells of them, and how they look. Without a
// town server they are this visitor's own affair and work in the same way.
import { T, lampTex } from './art.js'
import { footHeight, fromWire, toWire, tunnel } from './town.js'
import { balance, isLong } from './bicycle-plan.js'
import { bicycle } from './bicycle-model.js'
import { gone, mayTake, near, parkingSpot } from './left-bikes.js'

const fine = 9, far = 62
export function bikesLeft({ root, world, toast, send }) {
  const shown = new Map(), hit = new T.Vector3()
  let list = [], shared = false, skew = 0, waiting = null
  const now = () => Date.now() + skew
  const read = b => fromWire({ ...b, room: 'sea' })
  const all = () => list.filter(b => !gone(b, now()))
  function show(b) {
    const machine = bicycle(b.color, true), level = b.under ? () => tunnel.level : footHeight
    const state = balance({}, b, level(b.x, b.z), 1, level, isLong(b.color))
    Object.assign(state, { steer: .34, lean: .035, crank: .5, wheel: 0, speed: 0 })
    machine.place(state)
    const shade = new T.Mesh(new T.PlaneGeometry(.95, isLong(b.color) ? 3.1 : 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: lampTex, color: 0x10131f, transparent: true, opacity: .42, depthWrite: false }))
    shade.position.set(0, .012, isLong(b.color) ? -.25 : .25)
    machine.root.add(shade)
    root.add(machine.root)
    return { machine, state, close: false, remove() { machine.dispose(); shade.geometry.dispose(); shade.material.dispose() } }
  }
  return {
    all,
    connect(items, at) {
      shared = Array.isArray(items)
      waiting = null
      if (!shared) return
      if (Number.isFinite(at)) skew = at - Date.now()
      list = items.map(read)
    },
    disconnect() { shared = false; waiting = null },
    receive(m) {
      if (Number.isFinite(m.now)) skew = m.now - Date.now()
      if (m.all) list = m.all.map(read)
      if (m.act === 'took' && waiting?.id === m.bike?.id) { const { ready } = waiting; waiting = null; ready(read(m.bike)) }
      else if (m.act === 'no') { waiting = null; toast('この自転車には、いま乗れません', true) }
    },
    // `p` is where it was ridden last, with its colour.
    put(p) {
      const spot = parkingSpot(p, world, all()), item = { ...spot, color: p.bike, under: p.under || undefined }
      if (shared) { const { x, z } = toWire({ ...item }); send({ act: 'put', x, z, dir: Math.round(spot.dir * 100) / 100 }) }
      // It stands there at once. The list of the town follows and takes its place.
      list = [...all().filter(b => !b.own), { ...item, id: 'mine', at: now(), own: true }]
      return item
    },
    may: b => mayTake(b, b.own, now()),
    take(b, ready) {
      if (shared && b.id !== 'mine') {
        if (waiting?.until > now()) return
        waiting = { id: b.id, ready, until: now() + 4000 }
        return send({ act: 'take', id: b.id })
      }
      list = list.filter(o => o !== b)
      ready(b)
    },
    near(p) {
      let best, close = near
      for (const b of all()) {
        if (!!b.under !== !!p.under) continue
        const sin = Math.sin(b.dir), cos = Math.cos(b.dir), d = Math.min(...[0, .6, isLong(b.color) ? -1 : 0].map(n => Math.hypot(b.x + n * sin - p.x, b.z + n * cos - p.z)))
        if (d < close) { close = d; best = b }
      }
      return best
    },
    tap(ray, camera) {
      let best, close = 26
      for (const b of all()) {
        const y = b.under ? tunnel.level : footHeight(b.x, b.z), long = isLong(b.color), sin = Math.sin(b.dir), cos = Math.cos(b.dir), box = new T.Box3()
        for (const n of [.8, long ? -1.4 : -.4]) box.expandByPoint(hit.set(b.x + n * sin, y, b.z + n * cos))
        box.expandByVector(new T.Vector3(.28, 0, .28))
        box.max.y = y + .95
        if (!ray.intersectBox(box, hit)) continue
        const d = camera.distanceTo(hit)
        if (d < close && world.obstruct(camera, hit.clone().lerp(camera, .06), .01) > .94) { close = d; best = b }
      }
      return best
    },
    tick(eye) {
      const here = all()
      for (const [id, o] of shown) if (!here.some(b => b.id === id)) { o.remove(); shown.delete(id) }
      for (const b of here) {
        const d = Math.hypot(eye.x - b.x, eye.z - b.z)
        let o = shown.get(b.id)
        if (!o) { if (d > far) continue; shown.set(b.id, o = show(b)) }
        o.machine.root.visible = d < far
        if (d >= far) continue
        o.close = d < fine + (o.close ? 1 : 0)
        o.machine.show(o.state, !o.close, 0)
      }
    },
  }
}
