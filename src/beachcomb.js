// What the tide has left on the sand, drawn where finds.js says it lies, and picked up by hand.
import { T, lampTex } from './art.js'
import { finds } from './finds.js'
import { bestShop, dayOf } from './market.js'
import { richGeometry, richMaterial } from './rich.js'
import { driftOf } from './shells.js'
import { footHeight } from './town.js'

const hand = 1.3, flight = .55
export function beachcomb({ root, player, toast }) {
  let found = null, money = null, last = -9, picked = -9, now = 0, lying = [], paint
  const meshes = [], glints = [], flying = [], actions = new Map()
  const distance = s => Math.hypot(s.x - player.x, s.z - player.z)
  const free = () => player.room === 'sea' && !player.swim && !player.seat && !player.ticket && !player.activity
  const put = (id, i) => {
    paint ??= richMaterial({ fog: true, envMapIntensity: .5 })
    const m = meshes[i] ??= new T.Mesh(richGeometry('drift-' + id), paint)
    if (!m.parent) root.add(m)
    m.geometry = richGeometry('drift-' + id)
    m.visible = true
    return m
  }
  function pick(s) {
    if (now - picked < .6 || !lying.includes(s) || !free() || distance(s) > hand + .3) return
    if (!money.online) return toast('いま街とつながっていないので、拾えません')
    const first = !money.gathered[s.id], got = money.run({ k: 'sand', i: s.i })
    picked = now
    if (!got) return
    lying = lying.filter(o => o !== s)
    flying.push({ ...s, at: now })
    const d = driftOf(got.id), shop = bestShop('drift', got.id, 0, dayOf(money.now()))
    toast((d.rare ? '★ ' : '') + d.name + 'を拾った！' + (first ? '（はじめて）' : '') + (shop ? '　' + shop.shop + 'で' + shop.poi + 'ポイ' : ''), true)
  }
  const action = s => {
    const key = s.i + s.id + s.x
    if (!actions.has(key)) actions.set(key, { label: driftOf(s.id).name + 'を拾う', use: () => { const at = lying.find(o => o.i + o.id + o.x === key); if (at) pick(at) } })
    return actions.get(key)
  }
  return {
    get lying() { return lying },
    start(purse) {
      money = purse
      // Without a seed from the town the rules go by an empty name, here as there.
      found = finds('', purse)
      last = -9
      lying = []
    },
    context() {
      if (!found || !free()) return null
      const s = lying.filter(s => distance(s) < hand).sort((a, b) => distance(a) - distance(b))[0]
      return s ? action(s) : null
    },
    // A tap close to one of them: where to walk, and what to do there.
    tap(ray) {
      if (!found || !free()) return null
      const at = new T.Vector3()
      let best = null, width = .34
      for (const s of lying) {
        at.set(s.x, footHeight(s.x, s.z) + .05, s.z)
        const off = ray.distanceToPoint(at)
        if (distance(s) < 26 && off < width) { best = s; width = off }
      }
      return best && { x: best.x, z: best.z, near: distance(best) < hand, use: action(best).use }
    },
    tick(time, inside) {
      now = time
      for (const m of meshes) if (m) m.visible = false
      for (const g of glints) g.visible = false
      if (!found || inside || player.x < 8) return
      if (time - last > 2) {
        last = time
        const list = money.online ? found.sand(money.now()) : []
        // The same thing in the same place stays the same object.
        lying = list.map(s => lying.find(o => o.i === s.i && o.id === s.id && o.x === s.x) ?? s)
      }
      let n = 0
      for (const s of lying) {
        const far = distance(s)
        if (far > 36) continue
        const m = put(s.id, s.i), y = footHeight(s.x, s.z)
        m.position.set(s.x, y - .012, s.z)
        m.rotation.set(0, s.turn, 0)
        m.scale.setScalar(1.3)
        const wink = driftOf(s.id).rare ? Math.max(0, Math.sin(time * 1.6 + s.i)) ** 12 : 0
        if (wink > .02 && far < 24) {
          const g = glints[n] ??= new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xfff6d8, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))
          if (!g.parent) root.add(g)
          n++
          g.visible = true
          g.position.set(s.x, y + .2, s.z)
          g.scale.setScalar(.6 * wink)
        }
      }
      for (let i = flying.length - 1; i >= 0; i--) {
        const f = flying[i], t = (time - f.at) / flight
        if (t >= 1) { flying.splice(i, 1); continue }
        const m = put(f.id, f.i), k = t * t * (3 - 2 * t), y = footHeight(f.x, f.z)
        m.position.set(f.x + (player.x - f.x) * k, y + .75 * k + .35 * Math.sin(Math.PI * t), f.z + (player.z - f.z) * k)
        m.rotation.set(t * 2, f.turn + t * 5, 0)
        m.scale.setScalar(1.3 * Math.min(1, (1 - t) * 4))
      }
    },
  }
}
