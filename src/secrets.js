// Draws the small finds of finds.js in the town and turns them into something that can
// be picked up. No notice, no list, no marker on the map.
import { T, Kit, lampTex } from './art.js'
import { finds } from './finds.js'
import { pieces as inPieces } from './money.js'
import { piece } from './money-view.js'
import { swimY, depthAt } from './swimming.js'
import { footHeight } from './town.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function secrets(root, player, cats, toast, hand = () => {}) {
  let found = null, money = null, last = -1, purseAt, glint, coins = [], gifts = []
  function build(draw) {
    const group = new T.Group(), k = new Kit(group)
    draw(k)
    k.finish()
    group.visible = false
    root.add(group)
    return group
  }
  // A folded brown purse. Two notes look out of it and a shell has rolled away.
  const wallet = build(k => {
    k.shade(0, .012, 0, .42, .34)
    k.box(0, .034, 0, .25, .05, .17, '#7a4527')
    k.box(0, .064, .012, .25, .014, .15, '#8f5632')
    k.box(.085, .073, .03, .05, .012, .05, '#4a2a18')
  })
  for (const [kind, x, y, z, rx, rz, s] of [[100, -.01, .058, -.085, -1.5, .05, .62], [50, .02, .064, -.07, -1.47, -.1, .62], [1, .2, .03, .13, -1.45, .5, .72]]) {
    const p = piece(kind)
    p.position.set(x, y, z)
    p.rotation.set(rx, 0, rz)
    p.scale.setScalar(s)
    wallet.add(p)
  }
  wallet.rotation.y = .7
  const shines = Array.from({ length: 5 }, () => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xfff2b8, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))
    s.visible = false
    root.add(s)
    return s
  })
  // The coins themselves: what lies there is what it is worth.
  const lying = {}
  const show = (kind, slot) => {
    const m = (lying[kind] ??= [])[slot] ??= piece(kind)
    if (!m.parent) root.add(m)
    m.visible = true
    return m
  }
  const bed = (x, z) => Math.max(swimY(2, x, z) - .42, -.56 - depthAt(x, z) + .16)
  const say = n => '　＋' + n + 'ポイ'

  function look(now) {
    purseAt = glint = null
    coins = gifts = []
    if (!money.online) return
    purseAt = found.purse(now)
    glint = found.glint(now)
    coins = found.sea(now)
    gifts = cats.filter(c => found.gift(c.kind, now))
  }
  const pick = { label: '拾う', use: () => {
    if (!money.run({ k: 'pick' })) return
    purseAt = null
    toast('誰かの財布だ')
  } }
  const water = { label: '水の底をのぞく', use: () => {
    const at = glint, got = money.run({ k: 'glint' })
    glint = null
    if (got) hand({ x: at.x, y: .66, z: -14 + at.z }, got.poi)
    if (got) toast((got.ring ? '古い指輪が沈んでいた' : 'コインが沈んでいた') + say(got.poi))
  } }
  const present = { label: '猫が何かくわえている', use: async () => {
    const cat = gifts.find(c => distance(c, player) < 2.4), had = cat && money.ask({ k: 'gift', c: cat.kind })
    if (!had) return
    gifts = gifts.filter(c => c !== cat)
    const got = await had
    if (!got) return
    cat.happy = last + 2.2
    hand({ x: cat.x + Math.sin(cat.dir) * .42, y: footHeight(cat.x, cat.z) + .36, z: cat.z + Math.cos(cat.dir) * .42 }, got.poi)
    toast(got.what + 'をくれた' + say(got.poi))
  } }
  return {
    start(name, purse) {
      money = purse
      found = finds(name, purse)
      last = -1
    },
    get carrying() { return !!found?.carrying },
    // Only the machine that is being used is searched.
    search(machine, where) {
      const n = money?.run({ k: 'look', i: machine, where })
      if (n == null) return
      toast(n ? (where === 'cup' ? 'おつりが残っていた' : '奥で何か光っている……取れた') + say(n) : where === 'cup' ? '空っぽだ' : 'ほこりしかない')
    },
    // Only the town knows what the owner gives.
    handIn: () => money.ask({ k: 'handIn' }),
    stroked(cat) { if (money?.online && !money.finds.cats?.[cat.kind]) money.run({ k: 'stroke', c: cat.kind }) },
    context() {
      if (!found || player.seat || player.swim) return null
      if (gifts.some(c => distance(c, player) < 2.4)) return present
      if (purseAt && distance(purseAt, player) < 1.5) return pick
      if (glint && Math.hypot(player.x - glint.x, player.z + 14 - glint.z) < 2.7) return water
      return null
    },
    tick(time, inside) {
      for (const s of shines) s.visible = false
      for (const list of Object.values(lying)) for (const p of list) if (p) p.visible = false
      wallet.visible = false
      if (!found || inside) return
      if (time - last > 2 || last < 0) {
        last = time
        look(money.now())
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
      const basin = glint && Math.hypot(player.x, player.z + 14) < 16
      if (basin && !glint.ring) {
        const p = show(inPieces(glint.poi)[0], 3)
        p.position.set(glint.x, .645, -14 + glint.z)
        p.rotation.set(-1.4 + .06 * Math.sin(time * 1.6), 0, time * .1)
      }
      if (basin) shine(glint.x, .66, -14 + glint.z, glint.ring ? .62 : .46, wink(1.3, 0))
      if (player.swim) for (const c of coins) {
        if (distance(c, player) > 22) continue
        const y = bed(c.x, c.z)
        if (player.swim === 2) {
          const p = show(inPieces(c.poi)[0], c.i)
          p.position.set(c.x, y, c.z)
          p.rotation.set(-.35, time * .9, 0)
          p.scale.setScalar(1.25)
        }
        shine(c.x, y + .06, c.z, player.swim === 2 ? .8 : .5, wink(1.7, c.i * 2))
        if (player.swim === 2 && distance(c, player) < 1.15) {
          const got = money.run({ k: 'sea', i: c.i })
          coins = coins.filter(o => o !== c)
          hand({ x: c.x, y, z: c.z }, got)
          if (got) toast('海の底でコインを見つけた' + say(got))
          break
        }
      }
      for (const c of gifts) if (distance(c, player) < 12) shine(c.x + Math.sin(c.dir) * .42, footHeight(c.x, c.z) + .36, c.z + Math.cos(c.dir) * .42, .34, .4 + .6 * wink(2.2, 1))
    },
  }
}
