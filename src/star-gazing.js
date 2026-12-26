// What one can do in 天文堂: look through the telescope, put the lamps out and look up at the dome,
// and ask the chart about tonight. The room is src/star-room.js.
import { T } from './art.js'
import { SlotSound } from './slot-sound.js'
import { domeRoom, running, showTime, skyAt } from './dome-show.js'
import { best, clockText, compass, heightWord, horizon, moon, moonName, night, planet, planets } from './ephemeris.js'
import { chartPage, fillPage } from './star-chart.js'
import { constellations } from './star-atlas.js'
import { homes, tonight } from './tonight.js'
import { clouds, starSky } from './star-sky.js'
import { dome } from './star-room.js'

const rad = Math.PI / 180, { min, max, sin, cos, exp, log, tan, atan, atan2, asin, hypot, PI } = Math
const clamp = (v, a, b) => max(a, min(b, v)), ease = t => t * t * (3 - 2 * t)
class Hush extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off'; this.out.gain.value = this.level() }
  play(notes, gap = .16, loud = .1) { this.out.gain.value = this.level(); const t = this.c.currentTime; notes.forEach((n, i) => this.vibes(n, t + .03 + i * gap, loud, 1.6)) }
}
const facts = {
  水星: '太陽にいちばん近い惑星。空が暗くなりきる前の、低い空にだけ見えます。',
  金星: '「宵の明星」「明けの明星」。望遠鏡では、月のように欠けて見えます。',
  火星: '赤さびの砂におおわれた星。白いのは極の氷。地球に近づくのは2年2か月ごと。',
  木星: 'しま模様は雲の流れ。「－」で引いてみると、左右に4つの衛星が並んでいます。',
  土星: '輪は氷のかけらの集まり。15年ごとに真横を向いて、見えなくなります。',
  天王星: '青緑にかすむ、遠い星。横だおしのまま回っています。',
  海王星: 'いちばん外側の惑星。肉眼では見えません。',
  すばる: '生まれて1億年ほどの若い星の集まり。青白く光るもやは、そばのガスです。',
  オリオン大星雲: '星が生まれている雲。三つ星の下に、肉眼でもぼんやり見えます。',
  アンドロメダ銀河: '250万光年むこうの、となりの銀河。肉眼で見える、いちばん遠いもの。',
  プレセペ星団: 'かに座のまんなかの星の群れ。双眼鏡でもよく見えます。',
  '球状星団 M13': '数十万個の星が、ボールのように集まっています。',
  アルビレオ: 'はくちょうのくちばし。金色と青色の、きれいな二重星です。',
}
const spot = { アルビレオ: { ra: 292.684, dec: 27.962 } }

// `now`: the clock of the town, `send`: to the server, `seated`: is the visitor in one of the chairs.
export function stargazing({ player, renderer, panel, modal, toast, send, now, audio, volume, halt, busy }) {
  const ui = document.createElement('div'), button = document.createElement('button')
  ui.id = 'starUi'
  ui.hidden = true
  ui.innerHTML = '<div id="eyepiece"></div><div id="starCard" class="glass"></div>'
  document.getElementById('game').append(ui)
  button.id = 'starHere'
  button.className = 'glass'
  button.hidden = true
  document.getElementById('nearActions').append(button)
  const card = ui.lastChild, ring = ui.firstChild, touch = matchMedia('(hover:none)').matches
  let room = null, mode = '', show = null, online = false, lens = null, sound = null, sat = false, seconds = 0, dusk = 0, duskFor = 0
  const say = () => { const c = audio(); return c ? sound?.c === c ? sound : sound = new Hush(c, volume) : null }
  const dark = () => running(show, now())

  /* ------- the telescope: a sky of its own, seen from its middle */
  let scene = null, sky = null
  const glass = new T.PerspectiveCamera(30, 1, .01, 20), look = { a: 0, e: 0, f: 20 }, from = { ...look }, to = { ...look }
  let targets = [], aimed = null, moved = 1, shift = [0, 0], disc = [0, 0, 100]
  function build() {
    scene = new T.Scene()
    sky = starSky({ faint: touch ? 3200 : 5200 })
    scene.add(sky.group)
  }
  // What can be seen tonight, and when: now, if it is dark and up, or at its best hour.
  function choices() {
    const t = now(), n = night(t), list = [], plan = tonight(t), nightNow = t > n.from && t < n.to
    const add = (name, get, fov, about, kind) => {
      const up = horizon(get(t), t)
      if (nightNow && up.alt > 11) return list.push({ name, get, fov, about, kind, at: t, live: true })
      const b = best(get, n.from - (kind === 'planet' ? 25 * 60e3 : 0), n.to + (kind === 'planet' ? 25 * 60e3 : 0), kind === 'planet' ? 4 : 11)
      list.push({ name, get, fov, about, kind, at: b?.at ?? null })
    }
    const m = moon(t)
    add('月', moon, .74, `きょうは「${moonName(m.phase)}」。光のとどく境目ほど、クレーターの影が長くのびます。`, 'moon')
    for (const p of ['木星', '土星', '火星', '金星', '水星', '天王星', '海王星']) { const b = planet(p, t); add(p, x => planet(p, x), p === '木星' ? .030 : p === '土星' ? b.size * 3.6 : max(.0042, b.size * 2.4), facts[p], 'planet') }
    for (const [name, c] of Object.entries(clouds)) add(name, () => c, c.wide * 1.02, facts[name], 'cloud')
    add('アルビレオ', () => spot.アルビレオ, .085, facts.アルビレオ, 'pair')
    for (const p of plan.picks) add(p.name, () => p, wide(p.name) * 1.25, p.about, 'figure')
    return list
  }
  const wide = name => { const c = homes.find(h => h.name === name); return clamp(2 * max(...Object.values(c.stars).map(s => hypot((s[0] - c.ra + 540) % 360 - 180, 0) * cos(s[1] * rad) ** 1 > 90 ? 0 : hypot(((s[0] - c.ra + 540) % 360 - 180) * cos(c.dec * rad), s[1] - c.dec))), 9, 46) }
  function aim(t, quick = false) {
    aimed = t
    halo()
    sky.choose(t.kind === 'planet' ? t.name : null)
    sky.set(t.at)
    const p = horizon(t.get(t.at), t.at)
    Object.assign(from, look)
    Object.assign(to, { a: p.az, e: p.alt, f: t.fov })
    from.a = p.az + ((from.a - p.az + 540) % 360 - 180)
    moved = quick ? 1 : 0
    if (quick) Object.assign(look, to)
    if (room) room.aim = { az: p.az, alt: p.alt }
    sky.shared.focus.value = t.kind === 'figure' ? constellations.findIndex(c => c.name === t.name) : -1
    drawScope(p)
  }
  function halo() {
    for (const b of card.querySelectorAll('[data-target]')) {
      const on = targets[+b.dataset.target] === aimed, strip = b.parentNode
      b.setAttribute('aria-pressed', String(on))
      if (on) strip.scrollLeft = b.offsetLeft - strip.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2
    }
  }
  function drawScope(p) {
    if (!card.querySelector('#scopeSay')) {
      card.innerHTML = '<div id="starTargets" role="group" aria-label="見るもの"></div><div id="scopeSay" aria-live="polite"></div><div class="starKeys"><button data-act="out" aria-label="縮小">－</button><button data-act="in" aria-label="拡大">＋</button><button data-act="end">望遠鏡からはなれる</button></div>'
      const strip = card.querySelector('#starTargets')
      targets.forEach((t, i) => {
        const b = document.createElement('button')
        b.dataset.target = i
        b.textContent = t.name
        b.disabled = t.at == null
        if (b.disabled) b.title = '今夜は見えません'
        b.onclick = () => { aim(t); say()?.play([76, 83], .09, .05) }
        strip.append(b)
      })
      card.querySelector('[data-act=out]').onclick = () => zoom(1.5)
      card.querySelector('[data-act=in]').onclick = () => zoom(1 / 1.5)
      card.querySelector('[data-act=end]').onclick = close
      halo()
    }
    card.querySelector('#scopeSay').innerHTML = `<b>${aimed.name}</b><em>${aimed.live ? 'いまの空' : hourOf(aimed.at) + clockText(aimed.at) + ' の空'}　${p.alt > 72 ? '' : compass(p.az) + 'の'}${heightWord(p.alt)}</em><small>${aimed.about}</small>`
  }
  const hourOf = at => { const h = Math.floor(at / 3600e3 + 9) % 24; return h > 11 ? '今夜 ' : h > 3 ? '明け方 ' : '夜中 ' }
  function zoom(k) { to.f = clamp(to.f * k, aimed?.kind === 'planet' ? .0035 : .02, 58); if (moved >= 1) { Object.assign(from, look); moved = .55 } }
  function openScope() {
    if (busy()) return
    halt()
    if (!scene) build()
    targets = choices()
    const first = targets.find(t => t.at != null)
    if (!first) return toast('今夜は、よく見えるものがありません')
    mode = 'scope'
    card.innerHTML = ''
    Object.assign(look, { a: 180, e: 40, f: 40 })
    aim(targets.find(t => t.name === '月' && t.live) ?? targets.filter(t => t.live)[0] ?? first)
  }

  /* ------- under the dome */
  const above = new T.PerspectiveCamera(75, 1, .1, 60), gaze = { a: PI, e: 1.0, f: 78, k: 0 }, want = { ...gaze }
  let subject = null, lines = true, names = true
  const list = () => {
    const s = room.sky, up = (ra, dec, low = 9) => horizon({ ra, dec }, s.when).alt > low, out = [], plan = tonight(now())
    for (const p of plan.picks) if (up(p.ra, p.dec, 14)) out.push({ name: p.name, about: p.about, ra: p.ra, dec: p.dec, home: constellations.findIndex(c => c.name === p.name), f: 1 })
    const moon_ = s.bodies.月
    if (moon_ && up(moon_.ra, moon_.dec)) out.push({ name: '月', body: '月', about: 'きょうは「' + moonName(moon_.phase) + '」。' })
    for (const n of planets.slice(0, 5)) if (up(s.bodies[n].ra, s.bodies[n].dec)) out.push({ name: n, body: n, about: facts[n] })
    if (plan.main && up(plan.main.ra, plan.main.dec)) out.push({ name: plan.main.name, ra: plan.main.ra, dec: plan.main.dec, about: '流れ星は、このあたりから四方へ飛び出すように見えます。', f: 1.2 })
    for (const c of homes) if (!out.some(o => o.name === c.name) && up(c.ra, c.dec, 26)) out.push({ name: c.name, about: c.about, ra: c.ra, dec: c.dec, home: constellations.findIndex(x => x.name === c.name), f: 1 })
    return out
  }
  function drawGaze() {
    const s = subject, t = room.sky.when, p = s && horizon(s.body ? room.sky.bodies[s.body] : s, t)
    card.innerHTML = `<div id="scopeSay" aria-live="polite"><b>${s ? s.name : '今夜の星空'}</b><em>${clockText(t)} ごろの空${p ? '　' + (p.alt > 72 ? '' : compass(p.az) + 'の') + heightWord(p.alt) : ''}</em><small>${s ? s.about : '10分で、日暮れから夜中すぎまで空がまわります。流れ星も、ときどき。'}</small></div>
      <div class="starKeys"><button data-act="back">前の星</button><button data-act="next" class="main">次の星</button><button data-act="lines" aria-pressed="${lines}">線</button><button data-act="names" aria-pressed="${names}">名前</button><button data-act="end">やめる</button></div>`
    const on = (k, f) => { card.querySelector(`[data-act=${k}]`).onclick = f }
    on('back', () => step(-1)); on('next', () => step(1)); on('end', close)
    on('lines', () => { lines = !lines; drawGaze() }); on('names', () => { names = !names; drawGaze() })
  }
  function step(d) {
    const all = list()
    if (!all.length) return
    const i = subject ? all.findIndex(s => s.name === subject.name) : d > 0 ? -1 : 0
    subject = all[(i + d + all.length) % all.length]
    face()
    say()?.play([79, 86], .1, .05)
    drawGaze()
  }
  // Where a thing of the sky stands on the dome, from the eye.
  const spotOn = new T.Vector3()
  function face() {
    const b = subject.body ? room.sky.bodies[subject.body] : subject, v = room.sky.aim(b.ra, b.dec, spotOn), { eye } = room
    const x = v.x * dome.r - eye.x, y = dome.y + v.y * dome.h - eye.y, z = v.z * dome.r - 90 - eye.z
    want.a += atan2(sin(atan2(x, z) - want.a), cos(atan2(x, z) - want.a))
    want.e = clamp(atan2(y, hypot(x, z)), .1, 1.5)
    want.f = subject.home != null ? clamp(wide(subject.name) * 1.7, 40, 66) : 56
    want.free = false
  }
  function lookUp() {
    if (!room || busy() || !dark()) return
    halt()
    mode = 'gaze'
    subject = null
    lens = null
    Object.assign(want, { a: PI, e: 1.02, f: 80, free: true })
    drawGaze()
  }
  function close() {
    if (mode === 'scope') sat = !!player.seat
    mode = ''
    card.innerHTML = ''
  }
  const skyNow = () => {
    const t = now()
    if (duskFor !== Math.floor(show.at / 3600e3)) { duskFor = Math.floor(show.at / 3600e3); dusk = night(show.at).from }
    return skyAt(show, t, dusk)
  }
  function lamps() {
    const on = !dark()
    if (online && send({ on })) return
    // Alone: only here.
    set(on ? { at: now(), until: now() + showTime } : null)
  }
  function set(next) {
    const was = dark()
    show = next
    const is = dark()
    if (is === was || !room) return
    say()?.play(is ? [84, 79, 76, 72, 67] : [67, 72, 76, 79], is ? .30 : .13, .07)
    if (!is && mode === 'gaze') close()
  }

  button.onclick = () => mode ? close() : lookUp()
  const api = {
    // For the frame of the page: a camera, and a scene of its own for the telescope.
    get camera() { return mode === 'scope' ? glass : gaze.k > .002 && room ? above : null },
    get scene() { return mode === 'scope' ? scene : null },
    looking: () => !!mode, dark, close, lookUp, openScope, lamps, step,
    get mode() { return mode }, get target() { return aimed?.name ?? null }, get subject() { return subject?.name ?? null }, get targets() { return targets }, get look() { return look }, get skyTime() { return room?.sky.when },
    aim: name => { const t = targets.find(t => t.name === name); if (t?.at) aim(t, true); return !!t?.at },
    chart() { panel('今夜の星', chartPage(now())); fillPage(modal, now()) },
    enter(state) {
      room = state
      for (const l of state.links) {
        l.use = { dome: lamps, scope: openScope, chart: () => api.chart() }[l.gadget]
        l.label = { dome: '', scope: '望遠鏡をのぞく', chart: '星図を調べる' }[l.gadget]
      }
      state.links[0].label = dark() ? '明かりをつける' : '明かりを落とす'
      sat = false
    },
    leave() { close(); room = null; gaze.k = 0; button.hidden = true; ui.hidden = true; document.body.classList.remove('atStars') },
    connect(ok) { online = ok; if (!ok) show = null },
    disconnect() { online = false },
    receive(m) {
      const { show: s } = m
      if (s && !(Number.isFinite(s.at) && Number.isFinite(s.until) && s.until - s.at <= showTime + 1000)) return
      set(s ?? null)
      if (m.by && room && m.by !== player.name) toast(m.by + (s ? ' が明かりを落としました' : ' が明かりをつけました'))
    },
    drag(dx, dy) {
      const k = (mode === 'scope' ? look.f / disc[2] : gaze.f / innerHeight)
      if (mode === 'scope') { moved = 1; look.a -= dx * k / max(.2, cos(look.e * rad)); look.e = clamp(look.e + dy * k, 2, 89.5); Object.assign(to, { a: look.a, e: look.e }) }
      else { want.a += dx * k * rad; want.e = clamp(want.e + dy * k * rad, .1, 1.55); gaze.a = want.a; gaze.e = want.e; want.free = true }
    },
    wheel(dy) { if (mode === 'scope') zoom(exp(dy * .0014)); else want.f = clamp(want.f * exp(dy * .001), 30, 90) },
    key(e) {
      if (!room) return false
      if (!mode) {
        if (e.code !== 'KeyF' || !dark()) return false
        if (!e.repeat) lookUp()
      } else if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'KeyF') { if (!e.repeat) close() }
      else if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) mode === 'gaze' ? step(1) : turnOn(1) }
      else if (e.code === 'Equal' || e.code === 'NumpadAdd') zoomBy(-1)
      else if (e.code === 'Minus' || e.code === 'NumpadSubtract') zoomBy(1)
      else return !/^(Arrow|Key[WASD]$|Tab)/.test(e.code)
      e.preventDefault()
      return true
    },
    // Held keys turn the view.
    steer(x, y, dt) { if (x || y) api.drag(-x * dt * innerHeight * .75, y * dt * innerHeight * .75) },
    tick(time, dt, { base, playing }) {
      if (!room) return false
      const t = now(), down = dark()
      seconds = t / 1000
      if (show && !down) { show = null; if (mode === 'gaze') close() }
      room.dark = down
      room.seconds = seconds
      room.date ??= t
      if (Math.floor(room.date / 3600e3) !== Math.floor(t / 3600e3)) room.date = t
      if (down) { room.sky.set(skyNow()); room.radiant = tonight(t).main }
      const label = down ? '明かりをつける' : '明かりを落とす'
      const renamed = room.links[0].label !== label
      room.links[0].label = label
      const ratio = renderer.getPixelRatio() * clamp(innerHeight / 760, .85, 1.5)
      room.sky.tick(time, innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio(), ratio)
      room.sky.shared.focus.value = mode === 'gaze' && subject?.home != null ? subject.home : -1
      room.sky.shared.lines.value += ((lines ? 1 : 0) - room.sky.shared.lines.value) * (1 - exp(-dt * 6))
      room.sky.shared.names.value += ((names ? mode === 'gaze' ? 1 : .8 : 0) - room.sky.shared.names.value) * (1 - exp(-dt * 6))
      // Whoever lies back in a chair in the dark looks up.
      const lying = !!player.seat && player.action === 'sit'
      if (lying && !sat && down && room.lit < .75 && !mode && !busy()) { sat = true; lookUp() }
      if (!lying) sat = false
      if (mode === 'gaze' && player.action === 'walk') close()
      if (busy() && mode === 'gaze' && modal.open) close()

      const w = innerWidth, h = innerHeight
      if (mode === 'scope') {
        moved = min(1, moved + dt / 1.5)
        if (moved < 1) {
          const k = ease(moved), far = hypot(((to.a - from.a) * cos(to.e * rad)), to.e - from.e), out = max(0, log(clamp(far * .9, .01, 34)) - (log(from.f) + log(to.f)) / 2)
          look.a = from.a + (to.a - from.a) * k
          look.e = from.e + (to.e - from.e) * k
          look.f = exp(log(from.f) + (log(to.f) - log(from.f)) * k + out * sin(PI * k) * .85)
        } else look.f = to.f
        const at = card.getBoundingClientRect(), beside = at.left > w * .45, foot = beside ? h : at.top || h * .75, size = beside ? min(at.left - 44, h - 44) : min(w - 26, foot - 40), cx = beside ? at.left / 2 : w / 2, cy = foot / 2
        if (hypot(disc[0] - cx, disc[1] - cy) + Math.abs(disc[2] - size) > .5) {
          disc = [cx, cy, size]
          ring.style.setProperty('--x', cx + 'px'); ring.style.setProperty('--y', cy + 'px'); ring.style.setProperty('--r', size / 2 + 'px')
        }
        glass.aspect = w / h
        glass.fov = 2 * atan(tan(min(look.f, 100) / 2 * rad) * h / size) / rad
        glass.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h)
        glass.near = .01
        // The air is never quite still.
        const stir = look.f * .0011
        glass.rotation.set((look.e + stir * sin(time * 5.1) * sin(time * 1.7)) * rad, -(look.a + stir * sin(time * 4.3) * sin(time * 1.3)) * rad, 0, 'YXZ')
        glass.updateProjectionMatrix()
        glass.updateMatrixWorld(true)
        const s = sky.shared
        s.near.value = (1 + clamp(log(40 / look.f) / log(2) * .26, 0, 1.7)) * (aimed?.kind === 'pair' ? 1 + 1.3 * ease(moved) : 1)
        s.lines.value = aimed?.kind === 'figure' ? clamp((look.f - 4) / 5, 0, 1) : clamp((look.f - 8) / 10, 0, .8)
        s.names.value = clamp((look.f - 6) / 8, 0, 1)
        sky.cover.uniforms.strength.value = clamp(look.f / 9, .12, 1)
        sky.tick(time, w * renderer.getPixelRatio(), h * renderer.getPixelRatio(), ratio)
        sky.meteor(seconds, room.radiant ?? tonight(t).main, 9)
      }
      gaze.k += ((mode === 'gaze' ? 1 : 0) - gaze.k) * (1 - exp(-dt * 4.2))
      if (mode === 'gaze' || gaze.k > .002) {
        if (mode === 'gaze' && subject && !want.free) face()
        const e = 1 - exp(-dt * 3)
        gaze.a += (want.a - gaze.a) * e; gaze.e += (want.e - gaze.e) * e; gaze.f += (want.f - gaze.f) * e
        const k = ease(gaze.k), q = above.userData.q ??= new T.Quaternion(), foot = mode === 'gaze' ? card.getBoundingClientRect().height + 20 : 0
        above.aspect = w / h
        above.position.lerpVectors(base.position, room.eye, k)
        q.setFromEuler(new T.Euler(gaze.e, gaze.a + PI, 0, 'YXZ'))
        above.quaternion.slerpQuaternions(base.quaternion, q, k)
        above.fov = base.fov + ((above.aspect < 1 ? min(94, gaze.f * 1.22) : gaze.f) - base.fov) * k
        above.setViewOffset(w, h, 0, foot * .4 * k, w, h)
        above.updateProjectionMatrix()
      }
      const open = !!mode && playing
      if (ui.hidden === open) ui.hidden = !open
      ring.hidden = mode !== 'scope'
      card.classList.toggle('scope', mode === 'scope')
      document.body.classList.toggle('atStars', open)
      const can = down && !mode && playing, text = touch ? '見上げる' : '見上げる　F'
      if (button.hidden === can) button.hidden = !can
      if (button.textContent !== text) button.textContent = text
      return renamed
    },
  }
  const zoomBy = s => mode === 'scope' ? zoom(s > 0 ? 1.4 : 1 / 1.4) : api.wheel(s * 160)
  const turnOn = d => { const open = targets.filter(t => t.at != null), i = open.indexOf(aimed); aim(open[(i + d + open.length) % open.length]) }
  return api
}
export { domeRoom }
