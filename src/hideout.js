// What one can do in the hackers' den: the board, the terminal, the cameras, the old machine, and
// what is behind the case. The case and the alarm are the same for everybody there (worker/hideout.js).
// The cartridges that lie about in the town are here as well.
import { T, lampTex } from './art.js'
import { bbs } from './bbs.js'
import { carts, cartStand, chestStand, dayOf, openFor, owns, pullRest, spotOf, alarmFor } from './den-plan.js'
import { library } from './origin-parts.js'
import { shape } from './lively.js'
import { stationGate } from './station-steps.js'
import { slide, tomeAt } from './hideout-room.js'
import { footHeight } from './town.js'

const front = -96.8 + .64
export function hideout({ root, kit, player, panel, toast, wallet, games, place, send, near, voices, info, clock, audio, volume }) {
  const board = bbs({ panel, info }), lying = [], glints = [], tapBox = new T.Box3(), spot = new T.Vector3()
  let time = 0, shift = 0, until = 0, alarm = 0, last = -9, known = null, live = false, asking = false, checked = -9, rumble
  const server = () => Date.now() + shift
  const plan = () => place()?.plan?.i, unit = () => place()?.machines?.[0]?.unit

  /* ------------------------------------------------------------- the case */
  function noise(from, to, long, level, type = 'lowpass') {
    const c = audio(), v = volume()
    if (!c || c.state !== 'running' || !v) return
    rumble ??= (() => { const b = c.createBuffer(1, c.sampleRate * 2.4, c.sampleRate), d = b.getChannelData(0); let k = 0; for (let i = 0; i < d.length; i++) d[i] = k = k * .92 + (Math.random() * 2 - 1) * .3; return b })()
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime
    s.buffer = rumble
    f.type = type
    f.frequency.setValueAtTime(from, t)
    f.frequency.linearRampToValueAtTime(to, t + long)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level * v, t + .08)
    g.gain.setValueAtTime(level * v, t + long - .25)
    g.gain.linearRampToValueAtTime(0, t + long)
    s.connect(f).connect(g).connect(c.destination)
    s.start(t)
    s.stop(t + long + .05)
  }
  const inWay = () => { const w = stationGate[15]; return [player, ...near()].some(p => Math.abs(p.x - w.x) < w.w + .35 && p.z < front + .3) }
  function pull() {
    if (time - last < pullRest / 1000 || inWay()) return
    last = time
    unit().pull(time)
    noise(900, 300, .3, .1, 'bandpass')
    until = until > server() ? 0 : server() + openFor
    send({ op: 'pull' })
  }
  // The finger has to be on the one book, and the reader before the shelf.
  function tap(ray, eye) {
    const u = plan() === 15 && unit()
    if (!u || Math.hypot(player.x - tomeAt.x, player.z - tomeAt.z) > 2.3) return false
    const s = u.gap * u.gap * (3 - 2 * u.gap), x = tomeAt.x - slide * s
    tapBox.min.set(x - .1, tomeAt.y - .28, tomeAt.z - .3)
    tapBox.max.set(x + .1, tomeAt.y + .28, tomeAt.z + .2)
    if (!ray.intersectBox(tapBox, spot) || u.gap > .02 && u.gap < .98) return false
    pull()
    return true
  }

  /* ------------------------------------------------- what is on the screens */
  const face = () => { const u = unit(), seat = place().ground.seats.find(s => Math.hypot(s.x - 2.45, s.z + 92.75) < .4); return { unit: u, seat: seat && !near().some(p => p.seat?.slot === seat) ? seat : undefined, free: true } }
  const chair = () => { const seat = place().ground.seats.find(s => Math.hypot(s.x - 2.6, s.z + 85.15) < .4); return { unit: unit(), seat: seat && !near().some(p => p.seat?.slot === seat) ? seat : undefined, free: true } }
  async function chest() {
    if (asking) return
    const w = wallet(), u = unit()
    if (w.den.chest === dayOf(w.now())) return toast('宝箱はからっぽだ。底に「また明日」と書いてある')
    asking = true
    const got = await w.ask({ k: 'chest' })
    asking = false
    if (!got) return toast(w.online ? 'ふたが重くて、開かない' : 'いま街とつながっていないので、開けられません')
    u.lid(true)
    noise(500, 1200, .5, .06, 'bandpass')
    toast((got.first ? '宝箱の中に、古い封筒。' : '宝箱の底に、') + got.poi + 'ポイ' + (got.first ? 'が入っていた！' : 'あった'), true)
  }
  function take() {
    const w = wallet(), i = carts.findIndex(c => c.hidden)
    if (owns(w.den, i)) return toast('ガラスの下は、もうからっぽだ')
    if (!w.online || !w.run({ k: 'cart', i })) return toast('いま街とつながっていないので、持っていけません')
    unit().cart = false
    toast('ふしぎなカセット「' + carts[i].name + '」を手に入れた', true)
  }
  const memo = () => panel('走り書きのメモ', `<div class="memo"><p>ここを見つけたきみへ。</p><p>この部屋は、街ができた日からある。上の本棚を作った大工だけが、棚の裏のことを知っていた。</p><p>わたしは毎晩、10台のカメラで街を見ている。悪いことをする人はいない。みんな踊って、釣りをして、だれかの頼まれごとを届けている。それを見るのが好きなだけだ。</p><p>ただ、月曜の夜明け前だけ、カメラに映らない客が来る。足あとは噴水から始まって、井戸で消える。小さい、丸い足あとだ。</p><p>追いかけるのはやめた。かわりに、台座の上のカセットを置いておくことにした。次の朝、箱に小銭が入っていた。</p><p>それから毎日、すこしずつ入っている。</p><p class="end">きみも、よかったら持っていくといい。見つけた人のものだ。　──アジトの主</p></div>`)
  const use = name => {
    if (name === 'bbs') return board.list()
    if (name === 'cctv') return games().open('cctv', { unit: unit(), free: true })
    if (name === 'hack') return games().open('hack', face())
    if (name === 'retro') return games().open('retro', chair())
    if (name === 'chest') return chest()
    if (name === 'memo') return memo()
    if (name === 'cart') return take()
  }
  // Whoever is about has something to say when a terminal is cracked, or when the alarm goes.
  function react(won) {
    const words = won ? ['やるじゃん', 'おお、抜けた！', '見なかったことにする'] : ['わっ、警報！？', '電源！ 電源ぬいて！', 'み、見つかった？', 'しーっ！']
    voices().slice(0, 3).forEach((p, i) => { p.message = words[(i + Math.floor(time)) % words.length]; p.until = time + 3.4 + i * .3 })
  }

  /* -------------------------------------------------- cartridges in the town */
  const color = i => parseInt(carts[i].color.slice(1), 16)
  function make(i) {
    const parts = library?.['hacker-cart'] ?? [], m = new T.Mesh(shape('hacker-cart', parts.map(p => typeof p.color === 'number' && p.color >> 16 > 250 && (p.color >> 8 & 255) < 6 ? { ...p, color: color(i) } : p)), [kit.solid, kit.unlit])
    const g = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xfff2c0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }))
    g.scale.setScalar(.5)
    root.add(m, g)
    m.visible = g.visible = false
    lying[i] = m
    glints[i] = g
  }
  const actions = carts.map((c, i) => ({ label: 'ゲームカセットを拾う', use: () => pick(i) }))
  function pick(i) {
    const w = wallet()
    if (!w.online) return toast('いま街とつながっていないので、拾えません')
    if (!w.run({ k: 'cart', i })) return
    if (lying[i]) lying[i].visible = glints[i].visible = false
    toast('ゲームカセット「' + carts[i].name + '」を拾った！　ハッカーのアジトのゲーム機で遊べます', true)
  }
  const reach = 1.9, hold = new T.Box3(), at = new T.Vector3()
  // A tap on a cartridge itself: what to do there, and whether one stands near enough.
  function touch(ray, eye) {
    for (const [i, m] of lying.entries()) {
      if (!m?.visible || !free() || eye.distanceTo(m.position) > 26) continue
      hold.setFromCenterAndSize(at.copy(m.position).setY(m.position.y + .1), size)
      if (ray.intersectBox(hold, at)) return { x: m.position.x, y: m.position.y + .2, z: m.position.z, near: Math.hypot(m.position.x - player.x, m.position.z - player.z) < reach, use: () => context() === actions[i] && pick(i) }
    }
  }
  const size = new T.Vector3(.75, .5, .75)
  const free = () => !player.swim && !player.seat && !player.ticket && !player.activity && player.room !== 'inside'
  function context() {
    const w = wallet()
    if (!w || !free()) return null
    const day = dayOf(w.now())
    for (const [i, c] of carts.entries()) if (c.spots && !owns(w.den, i)) { const s = spotOf(i, day); if (Math.hypot(s.x - player.x, s.z - player.z) < reach) return actions[i] }
    return null
  }
  function litter(show) {
    const w = wallet(), day = w && dayOf(w.now())
    carts.forEach((c, i) => {
      if (!c.spots) return
      const s = w && show && !owns(w.den, i) && spotOf(i, day), here = s && Math.hypot(s.x - player.x, s.z - player.z) < 30
      if (!here) { if (lying[i]) lying[i].visible = glints[i].visible = false; return }
      if (!lying[i]) make(i)
      const y = footHeight(s.x, s.z)
      // It leans back a little, as if it had slid out of a bag.
      lying[i].position.set(s.x, y + .05, s.z)
      lying[i].rotation.set(-1.18, .5 + i * 1.3, 0, 'YXZ')
      glints[i].position.set(s.x, y + .16, s.z)
      glints[i].material.opacity = .75 * Math.max(0, Math.sin(time * 1.9 + i * 2) - .72) / .28
      lying[i].visible = glints[i].visible = true
    })
  }
  return {
    use, tap, touch, context, react,
    connect(ok) { live = ok },
    disconnect() { live = false; shift = 0 },
    receive(m) {
      shift = m.now - Date.now()
      if (m.op === 'pull' && plan() === 15 && time - last > 1.5) { last = time; unit().pull(time); noise(900, 300, .3, .1, 'bandpass') }
      until = m.open
      if (m.alarm > alarm + 1000) voices().length && m.op === 'alarm' && react(false)
      alarm = m.alarm
    },
    // Up the stairs: the case is open for whoever comes.
    arrive() {
      if (until < server() + 4000) { until = server() + openFor / 2; send({ op: 'pass' }) }
      unit().set(true, true)
      known = unit()
    },
    ring() { alarm = server() + alarmFor; send({ op: 'alarm' }) },
    tick(now, show) {
      time = now
      if (now - checked > .5) { checked = now; litter(show) } else if (show) for (const [i, g] of glints.entries()) if (g?.visible) g.material.opacity = .75 * Math.max(0, Math.sin(time * 1.9 + i * 2) - .72) / .28
      const i = plan(), u = i === 15 || i === 34 ? unit() : null
      if (!u) { known = null; return }
      if (i === 34) {
        const own = wallet().den
        for (const l of place().links) if (l.den === 'chest') l.label = own.chest === dayOf(wallet().now()) ? '宝箱をのぞく' : '宝箱をあける'
        else if (l.den === 'cart') l.label = owns(own, carts.findIndex(c => c.hidden)) ? '空の台座を見る' : 'カセットを手に取る'
        if (known === u) return
        known = u
        const w = wallet()
        u.lid(w.den.chest === dayOf(w.now()))
        u.cart = !owns(w.den, carts.findIndex(c => c.hidden))
        return
      }
      const open = until > server()
      if (known !== u) { known = u; u.set(open, true) }
      else if (open !== u.open && (open || !inWay())) { u.set(open); noise(130, 210, 2.3, .3) }
      u.alarm(alarm > server() ? time + (alarm - server()) / 1000 : 0)
      // Nobody is left standing inside of it.
      if (!u.settled && player.z < front + .3 && player.x < tomeAt.x + .7 && player.x > tomeAt.x - slide - 1.8 && !(Math.abs(player.x - stationGate[15].x) < stationGate[15].w && u.gap > .9)) player.z = front + .32
    },
    look: () => ({ open: until > server(), gap: unit()?.gap, alarm: alarm > server(), live, lying: lying.filter(m => m?.visible).length }),
    stands: { chest: chestStand, cart: cartStand },
  }
}
