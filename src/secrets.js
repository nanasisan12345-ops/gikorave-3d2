// Draws the small finds of finds.js in the town and turns them into something that can
// be picked up. No notice, no list, no marker on the map.
import { T, Kit, lampTex } from './art.js'
import { finds } from './finds.js'
import { swimY, depthAt } from './swimming.js'
import { footHeight } from './town.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function secrets(root, player, cats, toast) {
  let found = null, last = -1, purseAt, glint, coins = [], gifts = []
  function build(draw) {
    const group = new T.Group(), k = new Kit(group)
    draw(k)
    k.finish()
    group.visible = false
    root.add(group)
    return group
  }
  // A folded brown purse with a corner of paper showing.
  const wallet = build(k => {
    k.shade(0, .012, 0, .42, .34)
    k.box(0, .034, 0, .25, .05, .17, '#7a4527')
    k.box(0, .064, .012, .25, .014, .15, '#8f5632')
    k.box(.03, .052, -.088, .16, .012, .02, '#e9dfc4')
    k.box(.085, .073, .03, .05, .012, .05, '#d9a441')
  })
  wallet.rotation.y = .7
  const shines = Array.from({ length: 5 }, () => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xfff2b8, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))
    s.visible = false
    root.add(s)
    return s
  })
  const disc = new T.CylinderGeometry(.085, .085, .02, 14), gold = new T.MeshBasicMaterial({ color: 0xf0bd4e })
  const pieces = Array.from({ length: 3 }, () => {
    const m = new T.Mesh(disc, gold)
    m.visible = false
    root.add(m)
    return m
  })
  const bed = (x, z) => Math.max(swimY(2, x, z) - .42, -.56 - depthAt(x, z) + .16)
  const say = n => '　＋' + n + 'ポイ'

  function look(now) {
    purseAt = found.purse(now)
    glint = found.glint(now)
    coins = found.sea(now)
    gifts = cats.filter(c => found.gift(c.kind, now))
  }
  const pick = { label: '拾う', use: () => {
    if (!found.pick()) return
    purseAt = null
    toast('誰かの財布だ')
  } }
  const water = { label: '水の底をのぞく', use: () => {
    const got = found.takeGlint()
    glint = null
    if (got) toast((got.ring ? '古い指輪が沈んでいた' : 'コインが沈んでいた') + say(got.poi))
  } }
  const present = { label: '猫が何かくわえている', use: () => {
    const cat = gifts.find(c => distance(c, player) < 2.4), got = cat && found.takeGift(cat.kind)
    if (!got) return
    gifts = gifts.filter(c => c !== cat)
    cat.happy = last + 2.2
    toast(got.what + 'をくれた' + say(got.poi))
  } }
  return {
    start(name, purse) {
      found = finds(name, purse)
      last = -1
    },
    get carrying() { return !!found?.carrying },
    // Only the machine that is being used is searched.
    search(machine, where) {
      const n = found?.lookVending(machine, where) || 0
      toast(n ? (where === 'cup' ? 'おつりが残っていた' : '奥で何か光っている……取れた') + say(n) : where === 'cup' ? '空っぽだ' : 'ほこりしかない')
    },
    handIn: () => found?.handIn(),
    stroked: cat => found?.stroke(cat.kind),
    context() {
      if (!found || player.seat || player.swim) return null
      if (gifts.some(c => distance(c, player) < 2.4)) return present
      if (purseAt && distance(purseAt, player) < 1.5) return pick
      if (glint && Math.hypot(player.x - glint.x, player.z + 14 - glint.z) < 2.7) return water
      return null
    },
    tick(time, inside) {
      for (const s of shines) s.visible = false
      for (const p of pieces) p.visible = false
      wallet.visible = false
      if (!found || inside) return
      if (time - last > 2 || last < 0) {
        last = time
        look(Date.now())
      }
      if (purseAt && distance(purseAt, player) < 26) {
        wallet.visible = true
        wallet.position.set(purseAt.x, footHeight(purseAt.x, purseAt.z), purseAt.z)
      }
      let n = 0
      const shine = (x, y, z, size, beat) => {
        const s = shines[n++]
        if (!s || beat <= 0) return
        s.visible = true
        s.position.set(x, y, z)
        s.scale.setScalar(size * beat)
      }
      // A glint, then nothing for a while.
      const wink = (rate, at) => Math.max(0, Math.sin(time * rate + at)) ** 14
      if (glint && Math.hypot(player.x, player.z + 14) < 16) shine(glint.x, .66, -14 + glint.z, glint.ring ? .62 : .46, wink(1.3, 0))
      if (player.swim) for (const c of coins) {
        if (distance(c, player) > 22) continue
        const y = bed(c.x, c.z), p = pieces[c.i]
        p.visible = player.swim === 2
        p.position.set(c.x, y, c.z)
        p.rotation.set(1.1, time * .9, 0)
        shine(c.x, y + .06, c.z, player.swim === 2 ? .8 : .5, wink(1.7, c.i * 2))
        if (player.swim === 2 && distance(c, player) < 1.15) {
          const got = found.takeSea(c.i)
          coins = coins.filter(o => o !== c)
          if (got) toast('海の底でコインを見つけた' + say(got))
          break
        }
      }
      for (const c of gifts) if (distance(c, player) < 12) shine(c.x + Math.sin(c.dir) * .42, footHeight(c.x, c.z) + .36, c.z + Math.cos(c.dir) * .42, .34, .4 + .6 * wink(2.2, 1))
    },
  }
}
