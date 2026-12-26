// Grilling at the hearth: pick a fish from the creel, put it by the fire, turn it when it is brown and
// take it before it is black. Whoever sits round the fire can be given a helping.
import { T } from './art.js'
import { SlotSound } from './slot-sound.js'
import { hearthEye, skewers } from './hearth-view.js'
import { atHearth, dishOf, forgotten, gradeNames, heat, limits, nameOf, placeAt, places, readRoast, stage, tasteOf } from './roast.js'

class EmberSound extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off'; this.out.gain.value = this.level() }
  get t() { this.out.gain.value = this.level(); return this.c.currentTime }
  crack() { const t = this.t; for (let i = 0; i < 1 + Math.random() * 3; i++) this.hiss(t + Math.random() * .2, .02 + Math.random() * .03, .05 + Math.random() * .07, 'bandpass', 1400 + Math.random() * 2600, 1.4) }
  fry(much) { this.hiss(this.t, .55, .035 + .075 * much, 'highpass', 4200 + Math.random() * 900) }
  drip() { const t = this.t; this.hiss(t, .30, .12, 'bandpass', 3000, .7); this.hiss(t + .02, .5, .05, 'highpass', 5200) }
  stab() { const t = this.t; this.hiss(t, .12, .16, 'lowpass', 700); this.tone(170, t, .09, .12, { type: 'triangle', slide: 90 }) }
  turn() { const t = this.t; this.tone(330, t, .06, .08, { type: 'triangle', slide: 210 }); this.stab(); this.hiss(t + .28, .5, .12, 'highpass', 4600) }
  done(g) { const t = this.t; (g === 2 ? [72, 76, 79, 84, 88] : g ? [72, 76, 79] : [55, 51, 48]).forEach((n, i) => this.vibes(n, t + .1 + i * .1, .13, .9)) }
}
const looks = ['なま', 'なま', 'うすい焼き色', 'こんがり', '濃い焼き色', 'まっ黒']
const says = ['火のそばに立てました。じっくり待とう。', 'じりじり……。中は、まだなま。', '色がついてきた。', 'いい色！　いい匂い！', 'こうばしい……。そろそろ焦げそう！', 'けむりがもくもく！　焦げた！']

// `sit`: takes a free cushion, `books`: the sheets of the creel, `cheer`: a gesture everybody sees.
export function hearth({ scene, player, wallet, online, toast, books, busy, audio, volume, serve, sit, halt, modal, cheer = () => {} }) {
  const box = document.createElement('div'), button = document.createElement('button')
  box.id = 'hearth'
  box.hidden = true
  box.innerHTML = '<div id="hearthCard" class="glass"></div>'
  document.body.append(box)
  button.id = 'grillHere'
  button.className = 'glass'
  button.hidden = true
  document.getElementById('nearActions').append(button)
  const card = box.firstChild, dock = document.getElementById('dock'), root = new T.Group(), drawing = skewers(root), eye = hearthEye(), touch = matchMedia('(hover:none)').matches
  let roast = null, watching = false, mode = '', shown = '', offer = null, waiting = false, sound = null, near = false, foot = 0, crackAt = 0, fryAt = 0, dripAt = 0, helped = 0
  scene.add(root)
  const say = () => { const c = audio(); return c ? sound?.c === c ? sound : sound = new EmberSound(c, volume) : null }
  const pose = () => ({ room: player.room === 'inside' ? 'door60' : player.room, x: player.x, z: player.z })
  const guests = () => online.nearby().filter(p => !p.hidden && atHearth({ room: 'door60', x: p.x, z: p.z }))
  const space = touch ? '' : '　Space'

  function draw(html, keys) {
    card.innerHTML = html + `<div class="catchKeys">${keys.map(([label, , kind], i) => `<button data-key="${i}"${kind ? ` class="${kind}"` : ''}>${label}</button>`).join('')}</div>`
    for (const b of card.querySelectorAll('[data-key]')) b.onclick = keys[+b.dataset.key][1]
  }
  function close() {
    mode = ''
    watching = false
    shown = ''
  }

  /* ------- choosing */
  function open() {
    if (busy()) return
    if (roast) { watching = true; mode = 'cook'; shown = ''; return }
    if (!wallet().online) return toast('いま街とつながっていないので、魚を焼けません')
    if (!player.seat && !sit()) return toast('座布団がいっぱいです。空いたら座れます')
    halt()
    close()
    books.grill(start)
  }
  function start(f) {
    modal.close()
    if (waiting) return
    const taken = new Set(guests().map(p => p.roast?.s)), free = Array.from({ length: places }, (_, i) => i).filter(i => !taken.has(i))
    const gap = i => { const p = placeAt(i); return Math.hypot(p.x * 2.2 - player.x, p.z * 2.2 - player.z - 90) + (i === 5 || i === 6 ? 1.2 : 0) }
    // The one before the own cushion; rather beside the stew pot than behind it.
    const s = free.sort((a, b) => gap(a) - gap(b))[0]
    if (s === undefined) return toast('火のまわりがいっぱいです')
    ask({ k: 'skewer', no: f.no, s }, got => {
      if (!got?.roast) return toast('いまは焼けませんでした')
      roast = got.roast
      watching = true
      mode = 'cook'
      shown = ''
      say()?.stab()
    })
  }
  function ask(op, then) {
    if (waiting) return
    waiting = true
    wallet().ask(op).then(got => { waiting = false; then(got) })
  }

  /* ------- by the fire */
  function turn() {
    if (mode !== 'cook' || !roast) return
    ask({ k: 'turn' }, got => {
      if (!got?.roast) return over()
      roast = got.roast
      shown = ''
      say()?.turn()
    })
  }
  function pull(share) {
    if (mode !== 'cook' || !roast) return
    ask({ k: 'pull', share: share || undefined }, got => {
      if (!got) return over()
      if (got.raw) return toast('中がまだなまだ。もう少し焼こう', true)
      const was = roast
      roast = null
      if (player.meal) toast(player.meal.name + 'は、わきに置きました')
      serve(player, [nameOf(got), dishOf(got, got.grade)])
      say()?.done(got.grade)
      if (got.grade === 2) cheer()
      result(got, was, share && got.grade ? 'share' : '')
    })
  }
  function back() {
    ask({ k: 'unskewer' }, () => { roast = null; close(); toast('魚かごに戻しました') })
  }
  function over() {
    roast = null
    close()
    toast('火のそばの魚は、もうありませんでした')
  }
  const left = () => Math.ceil((wallet().fed - wallet().now()) / 60000)
  const warm = () => `<p class="catchSay warm">おなかが、ぽかぽか。<b>あと${left()}分</b>、釣りで魚が早く食いつきます。</p>`
  function result(got, was, share) {
    mode = 'done'
    watching = false
    helped = 0
    draw(`<div class="catchHead"><img src="${books.grilled(got)}" alt=""><div>${got.better ? '<em class="new">はじめての極上！</em>' : ''}<b>${nameOf(got)}</b><span class="grade g${got.grade}">${gradeNames[got.grade]}</span><small>「${tasteOf(got.id, got.grade)}」</small></div></div>
      ${got.grade ? warm() : '<p class="catchSay">こげると、おなかは温まりません。煙が増えたら、火からおろそう。</p>'}${share ? '<p class="catchSay" id="helpings">まわりの人に、おすそわけを出しました。</p>' : ''}`,
      [['もう1ぴき焼く' + space, again, 'main'], ['おわる', close]])
  }
  function again() { close(); open() }

  /* ------- what others share */
  function invite() {
    mode = 'invite'
    const f = { id: offer.fish, cm: offer.cm }
    draw(`<div class="catchHead"><img src="${books.grilled({ ...f, grade: offer.grade })}" alt=""><div><em>おすそわけ</em><b>${nameOf(f)}</b><span class="grade g${offer.grade}">${gradeNames[offer.grade]}</span><small class="who"></small></div></div>`,
      [['いただきます', () => {
        const { id, name } = offer
        offer = null
        ask({ k: 'taste', from: id }, got => {
          close()
          if (!got) return toast('もう、なくなっていました')
          serve(player, [nameOf(got), dishOf(got, got.grade)])
          say()?.done(1)
          toast(name + 'の' + nameOf(got) + 'をいただきます。ぽかぽかで、あと' + left() + '分は釣りの調子がいい！')
        })
      }, 'main'], ['えんりょする', () => { offer = null; close() }]])
    card.querySelector('.who').textContent = offer.name + ' さんから'
  }

  button.onclick = () => watching ? close() : open()
  return {
    active: () => !!mode,
    near: () => near,
    get roast() { return roast },
    get camera() { return eye.on ? eye.camera : null },
    get drawn() { return drawing.count },
    open, turn, pull,
    key(e) {
      if (!near) return false
      if (e.code === 'KeyF') { if (!e.repeat) button.onclick() }
      else if (mode && e.code === 'Space') { if (!e.repeat) mode === 'cook' ? turn() : card.querySelector('.main')?.click() }
      else if (mode && e.code === 'Escape') close()
      else return false
      e.preventDefault()
      return true
    },
    message(m) {
      if (m.act === 'plate') {
        if (!near) return true
        offer = { id: m.id, fish: m.fish, cm: m.cm, grade: m.grade, name: m.name || 'ゲスト', until: Date.now() + m.wait }
        toast(offer.name + ' が ' + nameOf({ id: m.fish, cm: m.cm }) + 'を分けてくれます', true)
        return true
      }
      if (m.act === 'tasted') {
        helped++
        const line = document.getElementById('helpings')
        if (!line || box.hidden) toast((m.name || 'ゲスト') + ' が、おすそわけを食べました')
        if (line) line.textContent = (m.name || 'ゲスト') + ' が食べました（' + helped + '人目）。' + (m.left ? 'あと' + m.left + '人分あります。' : '')
        return true
      }
      return false
    },
    tick(time, dt, { playing, here, base }) {
      const p = pose(), now = wallet()?.now() ?? Date.now()
      near = playing && here && atHearth(p)
      if (roast && (!near || now - roast.since > forgotten)) { roast = null; if (mode === 'cook') close() }
      if (!near && mode) close()
      if (offer && Date.now() > offer.until) { offer = null; if (mode === 'invite') close() }
      const quiet = busy()
      if (near && !mode && offer && !quiet) invite()
      if (player.action === 'walk' || player.action === 'dance') watching = false
      const show = near, label = watching ? '火からはなれて見る' : roast ? '焼いている魚を見る' : '囲炉裏で魚を焼く' + (touch ? '' : '　F')
      if (button.hidden === show) button.hidden = !show
      if (show && button.textContent !== label) button.textContent = label
      if (mode === 'cook' && !watching) close()

      if (mode === 'cook' && roast) {
        const v = heat(roast, now), a = stage(v[roast.face]), b = stage(v[1 - roast.face]), ripe = Math.min(...v) >= limits.raw, others = ripe && guests().length > 0
        const key = [a, b, others, v[roast.face] < .35 && v[1 - roast.face] < .35].join()
        if (key !== shown) {
          shown = key
          draw(`<p class="catchSay" aria-live="polite">${a < 1 && b > 1 ? '裏がえしました。こっちの面も、じっくり。' : says[a]}${a > 2 && b < 2 ? '<b>　裏がえそう！</b>' : ''}</p><div class="sides"><span class="s${a}"><small>火のほう</small>${looks[a]}</span><span class="s${b}"><small>うら</small>${looks[b]}</span></div>`,
            [['裏がえす' + space, turn, ripe ? '' : 'main'], ['おろして食べる', () => pull(), ripe ? 'main' : ''], ...others ? [['みんなで分ける', () => pull(true)]] : [], ...v[0] < .35 && v[1] < .35 ? [['やめる', back]] : []])
        }
        if (time > fryAt && a > 0) { fryAt = time + .42; say()?.fry(Math.min(1, v[roast.face] / 1.3)) }
        if (time > dripAt && a > 1) { dripAt = time + 1.6 + Math.random() * 2; say()?.drip() }
      }
      if (near && !quiet && time > crackAt) { crackAt = time + .4 + Math.random() * 1.3; if (roast || guests().some(g => g.roast)) say()?.crack() }
      box.hidden = !mode || quiet
      if (!box.hidden) {
        const height = innerWidth >= 1150 ? 24 : innerHeight - dock.getBoundingClientRect().top + 12
        if (Math.abs(height - foot) > 1) box.style.bottom = (foot = height) + 'px'
      }
      root.visible = playing && here
      drawing.tick(time, now, root.visible ? [...roast ? [roast] : [], ...online.nearby().filter(o => !o.hidden && o.roast).map(o => readRoast(o.roast)).filter(r => r && now - r.at < forgotten && r.s !== roast?.s)] : [])
      if (here && playing) eye.tick(dt, watching && !quiet ? roast : null, base, time)
      else eye.stop()
    },
  }
}
