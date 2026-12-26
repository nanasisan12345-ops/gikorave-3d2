// Fishing off the pier and the lighthouse rocks: cast, wait for the float, strike, and reel in
// without breaking the line. The town decides which fish it is; how well it goes is up to here.
import { SlotSound } from './slot-sound.js'
import { anglers } from './fish-view.js'
import { baits, big, canFish, creelMost, fishOf, isFeeding, rodOf, rods, work } from './fish.js'
import { bestShop, dayOf } from './market.js'

class ShoreSound extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off'; this.out.gain.value = this.level() }
  get t() { this.out.gain.value = this.level(); return this.c.currentTime }
  cast() { const t = this.t; this.hiss(t + .28, .34, .13, 'bandpass', 1500, .7); for (let i = 0; i < 9; i++) this.tone(2300, t + .4 + i * .045, .02, .03, { type: 'square' }) }
  plop() { const t = this.t; this.tone(420, t, .12, .20, { slide: 160 }); this.hiss(t, .16, .10, 'bandpass', 1100, .8) }
  nibble() { const t = this.t; this.tone(620, t, .05, .08, { slide: 430 }) }
  bite() { const t = this.t; this.hiss(t, .30, .22, 'bandpass', 800, .7); [0, .11].forEach(d => this.tone(988, t + d, .10, .13, { type: 'triangle' })) }
  click(high) { const t = this.t; this.tone(high ? 2900 : 2100, t, .018, .05, { type: 'square' }) }
  creak() { const t = this.t; this.tone(190, t, .16, .07, { type: 'sawtooth', slide: 250 }) }
  snap() { const t = this.t; this.tone(1500, t, .09, .22, { type: 'triangle', slide: 240 }); this.hiss(t, .06, .16, 'highpass', 3000) }
  away() { const t = this.t; [440, 370, 294].forEach((f, i) => this.tone(f, t + i * .13, .18, .10, { type: 'triangle' })) }
  splash() { const t = this.t; this.hiss(t, .55, .24, 'bandpass', 900, .5); this.hiss(t + .05, .4, .10, 'highpass', 3600) }
  cheer(great) { const t = this.t; (great ? [72, 76, 79, 84, 88, 91] : [72, 76, 79, 84]).forEach((n, i) => this.vibes(n, t + .12 + i * .09, .13, .8)) }
}

const round = n => Math.round(n * 100) / 100
const place = p => canFish({ ...p, x: round(p.x), z: round(p.z) })

// `view` hands the camera over: [yaw, pitch, zoom] to read and to set.
export function fishing({ root, player, wallet, toast, books, busy, audio, volume, view, halt, poles = () => [], clear = () => 1 }) {
  const box = document.createElement('div'), button = document.createElement('button')
  box.id = 'fishing'
  box.hidden = true
  box.innerHTML = '<div id="reelGauge" hidden><i class="strain"><b></b></i><i class="reeled"><b></b></i></div><button id="reel" hidden><b></b><small></small></button><div id="catchCard" class="glass" hidden></div>'
  document.body.append(box)
  button.id = 'fishHere'
  button.className = 'glass'
  button.hidden = true
  document.getElementById('nearActions').append(button)
  const gauge = box.querySelector('#reelGauge'), [strainBar, reeledBar] = gauge.querySelectorAll('b'), reel = box.querySelector('#reel'), [word, hint] = reel.children, card = box.querySelector('#catchCard')
  const dock = document.getElementById('dock'), drawing = anglers(root), touch = matchMedia('(hover:none)').matches
  let line = null, spot = null, at = null, chosen = 0, held = false, t = 0, foot = 0, shown = '', was = null, turning = null, sound = null, round_ = 0, last = 0, lean = 0, way = 0, low = 0
  const say = () => { const c = audio(); return c ? sound?.c === c ? sound : sound = new ShoreSound(c, volume) : null }
  const level = () => wallet().rod
  const left = i => baits[i].poi ? wallet().bait[baits[i].id] ?? 0 : Infinity
  const set = (mode, more = {}) => { line = { ...line, mode, since: last, level: level(), nibble: 0, close: 0, ...more }; t = 0 }

  /* ------- the card above the dock */
  const chip = (b, i) => `<button data-bait="${i}"${i === chosen ? ' class="on"' : ''}${left(i) ? '' : ' data-none'}>${b.name}<small>${left(i) === Infinity ? 'いくらでも' : 'のこり' + left(i)}</small></button>`
  function draw(head, keys) {
    if (!left(chosen)) chosen = 0
    card.innerHTML = head + `<div class="baitRow">${baits.map(chip).join('')}</div><div class="catchKeys">${keys.map(([label, , main], i) => `<button data-key="${i}"${main ? ' class="main"' : ''}>${label}</button>`).join('')}</div>`
    for (const b of card.querySelectorAll('[data-bait]')) b.onclick = () => {
      const i = +b.dataset.bait
      if (!left(i)) return toast(baits[i].name + 'は、桟橋の「海づり屋」で買えます', true)
      chosen = i
      for (const o of card.querySelectorAll('[data-bait]')) o.classList.toggle('on', o === b)
    }
    for (const b of card.querySelectorAll('[data-key]')) b.onclick = keys[+b.dataset.key][1]
    card.hidden = false
  }
  const space = touch ? '' : '　Space'
  function ready(text) {
    set('ready', { id: null })
    player.rod = rodOf('wait', level())
    draw(`<p class="catchSay">${text ?? rods[level()].name + 'で釣ります。エサをえらんで投げよう。' + (isFeeding(wallet().now()) ? '<b>いまは魚がよく食べる時間！</b>' : '') + (wallet().fed > wallet().now() ? '<b>おなかぽかぽか、あと' + Math.ceil((wallet().fed - wallet().now()) / 60000) + '分は食いつきがいい！</b>' : '')}</p>`,
      [['投げる' + space, cast, true], ['魚かご・図鑑', () => books.creel()], ['やめる', stop]])
  }
  function caught(got) {
    const f = fishOf(got.id), shop = bestShop('fish', got.id, got.cm, dayOf(wallet().now())), full = wallet().creel.length >= creelMost
    set('hold', { id: got.id, cm: got.cm })
    // Shows it to the camera, over the railing.
    const [yaw] = view.get()
    player.dir = yaw + (Math.sin(spot.dir - yaw) < 0 ? -1.05 : 1.05)
    player.rod = rodOf('hold', level(), got.id)
    say()?.splash()
    say()?.cheer(f.rare || got.first || big(got))
    draw(`<div class="catchHead"><img src="${books.picture('fish', got.id)}" alt=""><div>${got.first ? '<em class="new">はじめて！</em>' : got.best ? '<em>自己ベスト！</em>' : f.rare ? '<em>めずらしい！</em>' : big(got) ? '<em>大物！</em>' : ''}<b>${f.name}</b><span>${got.cm}cm</span><small>${shop ? 'きょうは「' + shop.shop + '」で' + shop.poi + 'ポイ' : ''}</small></div></div>${full ? '<p class="catchSay">魚かごがいっぱいになりました。</p>' : ''}`,
      [['もう一度' + space, cast, true], ['逃がす', () => { wallet().run({ k: 'letgo', no: got.no }); ready(f.name + 'を海へ返しました。') }], ['おわる', stop]])
  }
  function lost(text, snapped) {
    wallet().ask({ k: 'land', ok: false })
    say()?.[snapped ? 'snap' : 'away']()
    ready(text)
  }

  /* ------- one cast */
  function cast() {
    if (!line || !['ready', 'hold'].includes(line.mode)) return
    const w = wallet()
    if (!w.online) return toast('いま街とつながっていないので、釣りができません')
    if (w.creel.length >= creelMost) return ready('魚かごがいっぱいです。お店で売るか、逃がしてあげよう。')
    if (!left(chosen)) chosen = 0
    player.dir = spot.dir
    player.rod = rodOf('wait', level())
    card.hidden = true
    held = false
    set('cast', { id: null, got: null, misses: 0, fell: false })
    say()?.cast()
    const mine = ++round_
    w.ask({ k: 'cast', b: chosen }).then(got => {
      if (mine !== round_ || !line) return
      if (!got) return ready('うまく投げられなかった。もう一度どうぞ。')
      line.got = got
    })
  }
  const nibbles = until => Array.from({ length: Math.floor(Math.random() * 3) }, () => .8 + Math.random() * Math.max(.1, until - 1.6)).sort((a, b) => a - b)
  const wait = until => set('wait', { until, nibbles: nibbles(until), pull: line.got.pull, misses: line.misses })
  function press() {
    if (!line) return
    if (line.mode === 'ready' || line.mode === 'hold') return cast()
    held = true
    if (line.mode === 'wait' && t > .4) {
      line.until = Math.max(line.until, t + 1.1)
      toast('まだまだ。ウキが沈んだら！', true)
    } else if (line.mode === 'bite') {
      set('fight', { strain: .3, done: 0, near: 0, slack: 0, whole: work(line.pull, level()), run: false, turnAt: 1.3 + Math.random() * .8, ticked: 0 })
      gauge.hidden = false
    }
  }
  function fight(dt) {
    const l = line, good = [0, .1, .18][l.level]
    l.turnAt -= dt
    if (l.turnAt <= 0) {
      l.run = !l.run
      l.ran = 0
      l.turnAt = l.run ? .75 + .11 * l.pull + Math.random() * .3 : 1.5 + Math.random() * 1.1
    }
    l.ran = (l.ran ?? 0) + dt
    // A moment to let go before the line feels it.
    const hard = l.run && l.ran > .28
    if (held) l.strain += dt * (hard ? .42 + .11 * l.pull - good * 1.5 : l.strain < .5 ? .6 : .05 + .012 * l.pull)
    else l.strain -= dt * (l.run ? .32 : .7)
    l.strain = Math.max(0, l.strain)
    l.done = Math.max(0, l.done + dt * (held ? l.run ? .45 : 1 : l.run ? -.05 * l.pull : -.08))
    l.near = Math.min(1, l.done / l.whole)
    l.slack = l.strain < .03 ? l.slack + dt : 0
    if (held && t - l.ticked > (l.run ? .16 : .075)) { l.ticked = t; l.run ? say()?.creak() : say()?.click(l.near > .7) }
    if (l.strain >= 1) return lost('張りすぎて、糸が切れてしまった……。魚が暴れたら、指をはなしてゆるめよう。', true)
    if (l.slack > 3.2) return lost('糸がゆるんで、逃げられた……。おとなしいうちに巻こう。')
    if (l.near >= 1) {
      set('landing', { near: 1, strain: .6 })
      const mine = round_
      wallet().ask({ k: 'land', ok: true }).then(got => {
        if (mine !== round_ || !line) return
        got ? caught(got) : ready('あと少しのところで、逃げられた……。')
      })
    }
  }

  /* ------- beginning and end */
  function start() {
    if (line || !spot || busy()) return
    if (!wallet().online) return toast('いま街とつながっていないので、釣りができません')
    halt()
    player.gesture = null
    player.action = 'idle'
    player.dir = spot.dir
    at = { x: player.x, z: player.z, room: player.room }
    was = view.get()
    const [yaw] = was, back = spot.dir + Math.PI, near = a => yaw + Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw))
    // From the side without a lamp in the picture; when both are as good, the nearer one.
    const tall = innerWidth < innerHeight, posts = poles().filter(o => Math.hypot(o.x - player.x, o.z - player.z) < 9)
    const blocked = a => {
      let n = 0
      for (const o of posts) for (const far of [1.5, 3.5, 5.5]) n += Math.max(0, 2.4 - Math.hypot(player.x + Math.sin(a) * far - o.x, player.z + Math.cos(a) * far - o.z))
      return n * 3 + Math.abs(a - yaw) * .3 + (1 - clear(a, tall ? 8.7 : 6.4)) * 14
    }
    const cost = o => blocked(o.a) + (Math.abs(o.turn) - 1) * 1.5
    const goal = [1, 1.25, 1.5, 1.75].flatMap(turn => [-turn, turn]).map(turn => ({ turn, a: near(back + turn) })).sort((a, b) => cost(a) - cost(b))[0].a
    turning = { from: was, to: [goal, .47, tall ? 8.7 : 6.4], t: 0 }
    line = {}
    ready()
    foot = 0
  }
  function stop() {
    if (!line) return
    if (line.got && ['wait', 'bite', 'fight', 'cast'].includes(line.mode)) wallet().ask({ k: 'land', ok: false })
    round_++
    line = null
    held = false
    player.rod = undefined
    box.hidden = true
    if (was) turning = { from: view.get(), to: [view.get()[0], was[1], was[2]], t: 0 }
    was = null
  }
  button.onclick = () => line ? stop() : start()
  reel.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); try { reel.setPointerCapture(e.pointerId) } catch {} press() }
  reel.onpointerup = reel.onpointercancel = reel.onlostpointercapture = () => { held = false }
  reel.oncontextmenu = e => e.preventDefault()
  // A screen reader or a switch presses without a pointer.
  reel.onclick = e => { if (!e.detail) { press(); setTimeout(() => { held = false }, 700) } }
  addEventListener('blur', () => { held = false })
  addEventListener('keyup', e => { if (e.code === 'Space') held = false })

  const words = { wait: ['まってる…', 'ウキが沈んだら押す'], bite: ['いまだ！', touch ? 'すぐに押す！' : 'Space を押す！'], reel: ['巻く！', '押しつづける'], run: ['ゆるめて！', '指をはなす'], landing: ['もうすこし…', ''] }
  return {
    active: () => !!line,
    // While something pulls at the line nobody walks away by accident.
    held: () => !!line && ['bite', 'fight', 'landing'].includes(line.mode),
    near: () => !!spot || !!line,
    start, stop, press,
    get line() { return line },
    // Looks between the visitor and the float, and a little lower: the buttons cover the lower part.
    camera(cam) {
      if (lean < .002) return
      cam.position.x += Math.sin(way) * 1.35 * lean
      cam.position.z += Math.cos(way) * 1.35 * lean
      const tall = innerWidth < innerHeight
      cam.translateY(-((tall ? 1.5 : .72) + (tall ? 1.05 : .3) * low) * lean)
      cam.updateMatrixWorld()
    },
    get anglers() { return drawing.count },
    // Returns true when the key was meant for the rod.
    key(e) {
      if (e.code === 'KeyF' && (line || spot)) { if (!e.repeat) line ? stop() : start() }
      else if (line && e.code === 'Space') { if (!e.repeat) press() }
      else if (line && e.code === 'Escape') stop()
      else return false
      e.preventDefault()
      return true
    },
    tick(time, dt, { playing, inside, camera, night, others }) {
      last = time
      dt = Math.min(dt, .1)
      const free = playing && !inside && !busy()
      // Not from under the branches of a tree, where nobody sees the angler.
      spot = line ? spot : free ? place(player) : null
      if (spot && !line && poles().some(o => o.radius > .3 && Math.hypot(o.x - player.x, o.z - player.z) < 1.2)) spot = null
      const show = !!spot || !!line, label = line ? '釣りをやめる' : '釣りをする' + (touch ? '' : '　F')
      if (button.hidden === show) button.hidden = !show
      if (show && button.textContent !== label) button.textContent = label
      if (line && (!playing || inside || player.room !== at.room || Math.hypot(player.x - at.x, player.z - at.z) > .12 || player.seat || player.swim || player.ticket)) stop()
      lean += ((line ? 1 : 0) - lean) * (1 - Math.exp(-dt * 5))
      low += ((line?.mode === 'hold' ? 1 : 0) - low) * (1 - Math.exp(-dt * 5))
      if (line && spot) way = spot.dir
      if (turning) {
        turning.t = Math.min(1, turning.t + dt / .75)
        const k = turning.t * turning.t * (3 - 2 * turning.t)
        view.set(turning.from.map((a, i) => a + (turning.to[i] - a) * k))
        if (turning.t === 1) turning = null
      }
      if (line && !busy()) {
        t += dt
        if (player.action !== 'idle') player.action = 'idle'
        if (line.mode === 'cast' && t > .87 && !line.fell) { line.fell = true; say()?.plop() }
        if (line.mode === 'cast' && t > 1.1 && line.got) wait(line.got.wait / 1000)
        else if (line.mode === 'cast' && t > 12) ready('街からの返事がありません。もう一度どうぞ。')
        else if (line.mode === 'wait') {
          const n = line.nibbles.find(n => t > n && t < n + .34)
          if (n && !line.nibble) say()?.nibble()
          line.nibble = n ? Math.sin((t - n) / .34 * Math.PI) : 0
          line.close = Math.max(0, Math.min(1, 1 - (line.until - t) / 3.4))
          if (t >= line.until) { set('bite', { pull: line.pull, misses: line.misses, got: line.got }); say()?.bite(); navigator.vibrate?.(90) }
        } else if (line.mode === 'bite' && t > 1.5) {
          // It comes back twice, then the bait is gone.
          if (++line.misses > 2) lost('エサだけ取られてしまった……。ウキが沈んだら、すぐに押そう。')
          else { toast('はなれた……。もう一度来るかも', true); wait(2 + Math.random() * 2.4) }
        } else if (line.mode === 'fight') {
          fight(dt)
          player.rod = line ? rodOf(line.mode === 'fight' || line.mode === 'landing' ? 'fight' : 'wait', level()) : undefined
        }
      }
      const mode = line?.mode, pressing = ['wait', 'bite', 'fight', 'landing', 'cast'].includes(mode)
      box.hidden = !line || busy()
      if (line && !box.hidden) {
        reel.hidden = !pressing || mode === 'cast'
        gauge.hidden = mode !== 'fight'
        if (pressing) card.hidden = true
        const kind = mode === 'fight' ? line.run ? 'run' : 'reel' : mode, text = kind + touch
        if (words[kind] && text !== shown) {
          shown = text
          reel.className = kind
          word.textContent = words[kind][0]
          hint.textContent = words[kind][1]
        }
        if (!gauge.hidden) {
          strainBar.style.width = Math.round(line.strain * 100) + '%'
          strainBar.className = line.strain > .78 ? 'red' : line.strain > .12 ? '' : 'loose'
          reeledBar.style.width = Math.round(line.near * 100) + '%'
        }
        // On a wide screen the middle between the chat and the buttons is free.
        const height = innerWidth >= 1150 ? 24 : innerHeight - dock.getBoundingClientRect().top + 12
        if (Math.abs(height - foot) > 1) box.style.bottom = (foot = height) + 'px'
      }
      // The drawing knows no landing: the fish is still on the line then.
      drawing.tick(time, dt, camera, night, player, !inside && line?.mode ? mode === 'landing' ? { ...line, mode: 'fight' } : line : null, inside ? [] : others)
    },
  }
}
