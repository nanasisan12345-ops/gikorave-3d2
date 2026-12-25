// Looking into shelves, jars and drawers. There is no button and no hint: whoever touches the
// thing itself while standing before it looks inside. The town server knows what is in there.
import { T, lampTex } from './art.js'
import { gap, inRoom, low, reach } from './nooks.js'
import { nameOf } from './trinkets.js'
import { perform } from './gestures.js'

const empty = {
  shelf: ['棚の奥には、何もない', '並んでいるのは品物だけだ'], books: ['本のあいだには、何もはさまっていない', '読みかけのしおりがあるだけだ'],
  cubby: ['中は空っぽだ', '誰かの忘れ物もない'], drawer: ['引き出しは空っぽだ', '古い紙きれしか入っていない'], pot: ['植木鉢の下には、何もない', '土がついただけだ'],
  jar: ['中は空っぽだ', '底のほうまで見たが、何もない'], bucket: ['中は空っぽだ', '水が少したまっているだけだ'], basket: ['かごの中には、何もない', '底まで見たが、何もない'],
  crate: ['箱の中は空っぽだ', 'すき間にも何もない'], bin: ['ゴミしか入っていない', '見なかったことにしよう'], machine: ['奥には、ほこりしかない', '暗くてよく見えない……何もなさそうだ'],
  under: ['下には、ほこりしかない', '手をのばしたが、何もない'], lantern: ['中には、ろうそくの跡だけ', '石がひんやりしている'], bench: ['ベンチの下には、何もない', '落ち葉が一枚あるだけだ'],
}
const again = ['さっき見たばかりだ', 'もう何もない']
const words = {
  shop: ['あの……何か、お探しですか？', 'お客さま、そこは売り物じゃないんです……', 'もうっ、勝手に漁らないでください！　しばらく、さわっちゃだめです！'],
  bar: ['そこはお店のものだよ。何を探してるんだい？', '……見てるよ、ちゃんと。', 'おいおい、そのへんにしておきな。　しばらく、手はひざの上だ'],
  home: ['ひとのうちの物を、のぞいちゃだめだよ？', 'えっと……そこ、何も入ってないよ？', 'こらっ、いいかげんにしなさい！　しばらく、おとなしくしてて！'],
  police: ['もしもし。そこで何をしているのかな？', '……お話、聞かせてもらおうか？', 'はい、そこまで！　しばらく、そこに立っていなさい！'],
}
// Homes, clubrooms and the school on one side, everything with a counter on the other.
const homes = [0, 2, 3, 4, 5, 6, 7, 15, 18, 20, 22, 26, 27, 31], bars = [9, 10, 12, 13, 14, 16, 17]
const manner = room => { const n = Number(room.slice(4)); return n === 9 ? words.police : homes.includes(n - 60) ? words.home : bars.includes(n - 60) ? words.bar : words.shop }
const pick = list => list[Math.floor(Math.random() * list.length)]
const wait = .8

export function rummage({ scene, player, camera, toast, wallet, hand, gesture, people, floor, audio, volume }) {
  let room = '', here = [], job = null, visit = null, now = 0, noise
  const puffs = Array.from({ length: 5 }, (_, i) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xe6d9bd, transparent: true, depthWrite: false }))
    s.visible = false
    scene.add(s)
    return { s, a: i * 1.26 + .3 }
  })
  const glint = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xfff0b0, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))
  glint.visible = false
  scene.add(glint)
  const box = new T.Box3(), hit = new T.Vector3()
  const ready = () => !job && !player.seat && !player.swim && !player.under && !player.ticket && !player.activity && !player.gallery && wallet()?.online
  const near = n => gap(n, player) < reach

  // Two or three strokes over wood and paper, and a small clink when there was something.
  function sound(found) {
    const c = audio(), level = volume()
    if (!c || c.state !== 'running' || !level) return
    const out = c.createGain(), t = c.currentTime + .01
    out.connect(c.destination)
    out.gain.value = level
    if (found) for (const [i, hz] of [1568, 2093, 2637].entries()) {
      const o = c.createOscillator(), g = c.createGain(), at = t + i * .075
      o.type = 'triangle'
      o.frequency.value = hz
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(.075, at + .006)
      g.gain.exponentialRampToValueAtTime(.0001, at + .34)
      o.connect(g).connect(out)
      o.start(at)
      o.stop(at + .36)
    } else {
      if (!noise) {
        noise = c.createBuffer(1, c.sampleRate * .3, c.sampleRate)
        const d = noise.getChannelData(0)
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      }
      for (const [at, hz, long] of [[0, 1500, .13], [.21, 950, .17], [.47, 1900, .11]]) {
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
        s.buffer = noise
        f.type = 'bandpass'
        f.frequency.value = hz
        f.Q.value = .8
        g.gain.setValueAtTime(0, t + at)
        g.gain.linearRampToValueAtTime(.13, t + at + .025)
        g.gain.exponentialRampToValueAtTime(.0001, t + at + long)
        s.connect(f).connect(g).connect(out)
        s.start(t + at)
        s.stop(t + at + long)
      }
    }
    setTimeout(() => out.disconnect(), 1200)
  }
  // On the side of the thing that looks at the visitor.
  function face(n) {
    const to = (v, c, s) => Math.max(c - s, Math.min(c + s, v))
    return { x: to(player.x, n.x, n.size[0] * .7), y: n.y, z: to(player.z, n.z, n.size[2] * .7) }
  }
  function search(n) {
    if (!ready() || !gesture('bow')) return
    player.dir = Math.atan2(n.x - player.x, n.z - player.z)
    job = { n, at: now, from: face(n), asked: false }
    sound(false)
  }
  function scolded(level, late) {
    const rank = p => p.keeper ? 2 : p.clerk ? 1 : 0, crowd = people().filter(p => !p.hidden).sort((a, b) => rank(b) - rank(a) || Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))
    const p = crowd[0], lines = manner(room), text = level > 1 ? lines[2] : pick(lines.slice(0, 2)), where = room
    setTimeout(() => {
      if (room !== where) return
      if (!p) return toast(level > 1 ? 'だれかに見られている……。しばらく、やめておこう' : 'だれかの視線を感じる……')
      if (visit) home()
      const way = towards(p)
      visit = { p, text, level, way, at: 0, back: false, said: 0, from: { x: p.x, z: p.z, dir: p.dir, stand: p.stand }, long: way.reduce((n, q, i) => n + (i ? Math.hypot(q.x - way[i - 1].x, q.z - way[i - 1].z) : 0), 0) }
      if (way.length > 1) p.stand = 0
    }, late ? 900 : 200)
  }
  // Whoever is on their feet hurries over and stops beside the visitor, where both can be seen.
  // Somebody who sits, or stands behind a counter without a way out, calls from there.
  function towards(p) {
    if (p.seat || p.life?.seat) return []
    const view = Math.atan2(player.x - camera.position.x, player.z - camera.position.z), g = floor()
    const spots = [1.1, -1.1, 1.6, -1.6, .6, -.6].map(a => ({ x: player.x + Math.sin(view + a) * 1.35, z: player.z + Math.cos(view + a) * 1.35 })).filter(s => g.can(s.x, s.z, .29))
      .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))
    for (const s of spots.slice(0, 3)) {
      if (Math.hypot(s.x - p.x, s.z - p.z) < .5) return []
      const way = g.route(p, s), end = way.at(-1)
      if (end && Math.hypot(end.x - s.x, end.z - s.z) < .3 && Math.hypot(way[0].x - p.x, way[0].z - p.z) < 1) return [{ x: p.x, z: p.z }, ...way]
    }
    return []
  }
  function home() {
    if (visit.way.length > 1) Object.assign(visit.p, visit.from, { action: 'idle' })
    visit = null
  }
  function accompany(dt) {
    const { p, way, long } = visit, walking = way.length > 1
    p.wait = Math.max(p.wait || 0, now + 1)
    if (!visit.said || visit.back) {
      visit.at = Math.max(0, Math.min(long, visit.at + dt * (visit.back ? -2.2 : Math.max(4.4, long / 2.2))))
      if (walking) {
        let left = visit.at, i = 1
        for (; i < way.length - 1; i++) { const d = Math.hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z); if (left <= d) break; left -= d }
        const a = way[i - 1], b = way[i], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, k = Math.min(1, left / d)
        Object.assign(p, { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, action: 'walk', dir: Math.atan2(b.x - a.x, b.z - a.z) + (visit.back ? Math.PI : 0) })
      }
      if (visit.back) return visit.at || home()
      if (visit.at < long) return
      visit.said = now
      if (!p.seat && !p.life?.seat) { p.action = 'idle'; p.dir = Math.atan2(player.x - p.x, player.z - p.z) }
      if (player.action === 'idle' && !player.seat) player.dir = Math.atan2(p.x - player.x, p.z - player.z)
      p.nextGesture = 0
      perform(p, visit.level > 1 ? 'shake' : 'surprise', now)
      Object.assign(p, { message: visit.text.replace('　', ''), until: now + 4.4 })
      toast(p.name + '「' + visit.text + '」', true)
    } else if (now - visit.said > 4.4) { if (walking) visit.back = true; else visit = null }
  }
  function answer(n, from, got) {
    if (!got) return
    if (got.shut) return toast('……いまは、やめておこう')
    if (got.poi || got.medals || got.thing) {
      glint.position.set(from.x, from.y + .15, from.z)
      glint.t = now
      sound(true)
    }
    if (got.poi) hand(from, got.poi)
    toast(got.thing ? nameOf(got.thing) + 'を見つけた'
      : got.medals ? 'メダルが' + got.medals + '枚、出てきた'
      : got.poi ? (got.poi >= 30 ? 'だれかのへそくりだ！' : 'お金が落ちていた') + '　＋' + got.poi + 'ポイ'
      : pick(got.again ? again : empty[n.kind]))
    if (got.scold) scolded(got.scold, true)
  }
  return {
    enter(id) { if (id !== room) { if (visit) { visit.p.message = ''; home() } room = id; here = inRoom(id); job = null } },
    get busy() { return !!job },
    // What a tap means: true when it was one for a corner within reach. `limit` is how far away
    // the first other thing under the finger is; `under` asks for what is below seats and machines.
    tap(ray, limit = Infinity, under = false) {
      if (!ready()) return false
      let best = null, far = Infinity
      const eye = Math.hypot(camera.position.x - player.x, camera.position.z - player.z)
      for (const n of here) {
        if (low(n.kind) !== under || !near(n)) continue
        box.min.set(n.x - n.size[0], n.y - n.size[1], n.z - n.size[2])
        box.max.set(n.x + n.size[0], n.y + n.size[1], n.z + n.size[2])
        if (box.containsPoint(ray.origin) || !ray.intersectBox(box, hit)) continue
        const d = ray.origin.distanceTo(hit)
        // A tall thing between the eye and the visitor is only a veil at that moment.
        if (n.size[1] > .6 && Math.hypot(camera.position.x - n.x, camera.position.z - n.z) < eye) continue
        // Under a bench means under it, not through the seat.
        if (under ? hit.y > n.y + n.size[1] - .03 : d > limit) continue
        if (d < far) { far = d; best = n }
      }
      if (best) search(best)
      return !!best
    },
    // The same for the keyboard, for what is right in front of the visitor.
    look() {
      if (!ready()) return
      const n = here.filter(n => gap(n, player) < .95 && Math.cos(Math.atan2(n.x - player.x, n.z - player.z) - player.dir) > .55).sort((a, b) => gap(a, player) - gap(b, player))[0]
      if (n) search(n)
    },
    tick(time) {
      const dt = Math.min(.1, Math.max(0, time - now))
      now = time
      if (visit) accompany(dt)
      const age = job ? time - job.at : -1
      for (const [i, p] of puffs.entries()) {
        const t = (age - i * .09) / .62
        p.s.visible = t > 0 && t < 1
        if (!p.s.visible) continue
        p.s.position.set(job.from.x + Math.cos(p.a) * .3 * t, job.from.y + .05 + t * .34, job.from.z + Math.sin(p.a) * .3 * t)
        p.s.scale.setScalar(.16 + .3 * t)
        p.s.material.opacity = .5 * (1 - t)
      }
      const g = (time - (glint.t ?? -9)) / .9
      glint.visible = g > 0 && g < 1
      if (glint.visible) glint.scale.setScalar(.75 * Math.sin(g * Math.PI))
      if (!job) return
      if (age > wait && !job.asked) {
        const { n, from } = job, mine = job
        job.asked = true
        wallet().ask({ k: 'rummage', i: n.i }).then(got => { if (job === mine) answer(n, from, got) }).finally(() => { if (job === mine) job = null })
      }
      // Without an answer the visitor is not kept waiting for ever.
      if (age > 6) job = null
    },
  }
}
