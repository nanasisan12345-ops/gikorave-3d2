// The bench of the harbour shop: choose what to make, then lay the finds on the pale shapes of the
// mat and turn them until they fit. The closer they lie, the better the piece.
import { T } from './art.js'
import { craftModel, facing } from './craft-view.js'
import { craftMost, crafts, lacks, starsFor } from './crafts.js'
import { bestShop, dayOf } from './market.js'
import { portraits } from './portraits.js'
import { richUnion } from './rich.js'
import { driftOf } from './shells.js'
import { SlotSound } from './slot-sound.js'

// The mat shows a little more than the board: cords and stands reach beyond the finds.
const mat = { w: 240, h: 175, x: 20, y: 12.5 }
// Balls look the same whichever way they lie.
const round = new Set(['float', 'urchin'])
const eyeOf = high => ({ eye: [0, 0, 12], fov: 2 * Math.atan(high / 2 / 12) * 180 / Math.PI, fit: false })
const turned = r => ((r + 180) % 360 + 360) % 360 - 180

class BenchSound extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off' }
  get t() { this.out.gain.value = this.level(); return this.c.currentTime }
  pick() { this.tone(520, this.t, .05, .05, { type: 'triangle', slide: 700 }) }
  lay(near) { const t = this.t; this.hiss(t, .05, .10, 'bandpass', 1900, 1.2); this.tone(near ? 392 : 240, t, .06, .07, { type: 'triangle', slide: 180 }); if (near) this.vibes(84, t + .03, .10, .5) }
  done(n) { const t = this.t; [72, 76, 79, 84, 88].slice(0, n + 2).forEach((k, i) => this.vibes(k, t + i * .09, .13, .9)) }
}
export function craftRoom({ panel, modal, toast, wallet, renderer, audio, volume, books, keeper }) {
  const $ = id => document.getElementById(id), stars = n => '★'.repeat(n) + '☆'.repeat(3 - n)
  let sound = null, stop = null
  const say = () => { const c = audio(); return c ? sound?.c === c ? sound : sound = new BenchSound(c, volume) : null }
  const pictures = ids => { ids.forEach(craftModel); return portraits(renderer, ids.map(id => 'made-' + id), { w: 260, h: 200, turn: [.08, -.22, 0] }) }
  const sprites = ids => { ids.forEach(id => richUnion('flat-' + id, [['drift-' + id, facing(id)]])); return portraits(renderer, ids.map(id => 'flat-' + id), { w: 200, h: 200, ...eyeOf(1.1) }) }
  modal.addEventListener('close', () => { stop?.(); stop = null })

  function list() {
    stop?.()
    const w = wallet(), looks = pictures(crafts.map(c => c.id)), bits = sprites([...new Set(crafts.flatMap(c => Object.keys(c.parts)))]), full = w.crafts.length >= craftMost, day = dayOf(w.now())
    panel('小物工房', `${w.online ? '' : '<p class="handNote">いま街とつながっていないので、小物を作れません。</p>'}<p>${keeper()}「浜で拾ったものを持ってきてくれたら、道具とひもは自由に使っていいですよ」</p>
      ${full ? `<p class="handNote">作った小物が${craftMost}こになりました。どこかのお店で売ってから、また作りましょう。</p>` : ''}<div id="craftList"></div><button id="craftOwn" class="streetChoice">作った小物を見る（${w.crafts.length}こ）</button>`)
    $('craftOwn').onclick = books.crafts
    const can = c => !lacks(c, w.basket).length
    for (const c of [...crafts].sort((a, b) => can(b) - can(a))) {
      const card = document.createElement('article'), shop = bestShop('craft', c.id, 3, day), b = document.createElement('button')
      card.className = 'craftCard' + (can(c) ? '' : ' lack')
      card.innerHTML = `<img src="${looks['made-' + c.id]}" alt=""><div><b>${c.name}</b><small>${c.about}</small><p>${Object.entries(c.parts).map(([id, n]) => { const have = w.basket[id] ?? 0; return `<span${have < n ? ' class="no"' : ''}><img src="${bits['flat-' + id]}" alt="">${driftOf(id).name}<em>${Math.min(have, 99)}/${n}</em></span>` }).join('')}</p>${shop ? `<small>★3なら、きょうは${shop.shop}で${shop.poi}ポイ</small>` : ''}</div>`
      b.textContent = can(c) ? '作る' : '材料が足りません'
      b.disabled = !can(c) || full || !w.online
      b.onclick = () => lay(c)
      card.append(b)
      $('craftList').append(card)
    }
  }

  function lay(c) {
    stop?.()
    const bits = sprites(Object.keys(c.parts)), trim = portraits(renderer, ['craft-' + c.id], { w: 960, h: 700, ...eyeOf(mat.h / 100) })['craft-' + c.id]
    panel(c.name, `<p id="layTip">材料を、白い影の上に重ねよう。向きは <b>↺ ↻</b> で合わせます。</p>
      <div id="layMat"><img id="layTrim" src="${trim}" alt=""></div>
      <div id="layKeys"><button id="turnL" aria-label="左にまわす">↺</button><button id="turnR" aria-label="右にまわす">↻</button><button id="layDone" class="main" disabled>できあがり</button></div><button id="layBack" class="streetChoice">ほかの小物にする</button>`)
    const box = $('layMat'), spots = c.board.map(([id, x, y, s, r]) => ({ id, x, y, s, r, by: null })), draw = (el, p) => {
      el.style.cssText = `width:${p.s * 110 / mat.w}%;left:${(p.x + mat.x) * 100 / mat.w}%;top:${(p.y + mat.y) * 100 / mat.h}%;transform:translate(-50%,-50%) rotate(${p.r}deg)`
    }
    for (const s of spots) {
      s.ghost = Object.assign(document.createElement('img'), { src: bits['flat-' + s.id], className: 'layGhost', alt: '' })
      draw(s.ghost, s)
      box.append(s.ghost)
    }
    // The pieces begin scattered over the mat, each a little askew.
    const pieces = spots.map((s, i) => {
      const el = Object.assign(document.createElement('img'), { src: bits['flat-' + s.id], className: 'layBit', alt: driftOf(s.id).name, draggable: false })
      const n = spots.length, p = { el, id: s.id, s: s.s, x: -2 + (i + .5) * 204 / n, y: i % 2 ? 148 : 6, r: round.has(s.id) ? 0 : s.r + (Math.random() < .5 ? -1 : 1) * (28 + Math.random() * 42), at: null }
      box.append(el)
      draw(el, p)
      return p
    })
    let held = null, picked = null, grip = null, turning = 0, frame = 0, last = 0, ended = false
    const off = (p, s) => Math.hypot(p.x - s.x, p.y - s.y) + (round.has(p.id) ? 0 : Math.abs(turned(p.r - s.r)) * Math.PI / 180 * p.s * .3)
    const near = p => spots.filter(s => s.id === p.id && (!s.by || s.by === p)).map(s => [Math.hypot(p.x - s.x, p.y - s.y), s]).sort((a, b) => a[0] - b[0])[0]
    function pick(p) {
      picked = p
      for (const q of pieces) q.el.classList.toggle('on', q === p)
      if (p) box.append(p.el)
    }
    function settle(p, sounds = true) {
      const n = near(p), s = n?.[0] < 24 ? n[1] : null
      if (p.at && p.at !== s) p.at.by = null
      p.at = s
      if (s) {
        s.by = p
        // A light magnet: what is nearly right gets halfway there by itself.
        if (n[0] < 9) { p.x += (s.x - p.x) * .55; p.y += (s.y - p.y) * .55 }
        const d = turned(p.r - s.r)
        if (Math.abs(d) < 12) p.r -= d * .55
        draw(p.el, p)
      }
      const good = s && off(p, s) < 3.2
      p.el.classList.toggle('fits', !!good)
      for (const s of spots) s.ghost.classList.toggle('full', !!s.by && off(s.by, s) < 3.2)
      if (sounds) say()?.lay(good)
      const all = pieces.every(p => p.at)
      $('layDone').disabled = !all
      $('layTip').innerHTML = all ? `いまの出来は <b>${stars(starsFor(mean()))}</b>${starsFor(mean()) < 3 ? '　もう少し合わせると、もっと良くなります。' : '　ぴったりです！'}` : good ? '<b>ぴったり！</b>　つぎの材料をどうぞ。' : s ? '向きと位置を、もう少しだけ合わせてみよう。' : '材料を、白い影の上に重ねよう。向きは <b>↺ ↻</b> で合わせます。'
    }
    const mean = () => pieces.reduce((n, p) => n + (p.at ? off(p, p.at) : 40), 0) / pieces.length
    const spot = e => { const r = box.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * mat.w - mat.x, (e.clientY - r.top) / r.height * mat.h - mat.y] }
    box.onpointerdown = e => {
      e.preventDefault()
      const [x, y] = spot(e)
      // The nearest piece under the finger, small ones with some room around them.
      const hit = pieces.map(p => [Math.hypot(p.x - x, p.y - y), p]).filter(([d, p]) => d < Math.max(17, p.s * .5)).sort((a, b) => a[0] - b[0])[0]?.[1]
      if (!hit) return
      pick(hit)
      held = hit
      grip = [hit.x - x, hit.y - y]
      box.setPointerCapture(e.pointerId)
      say()?.pick()
    }
    box.onpointermove = e => {
      if (!held) return
      const [x, y] = spot(e)
      held.x = Math.max(-14, Math.min(214, x + grip[0]))
      held.y = Math.max(-8, Math.min(158, y + grip[1]))
      draw(held.el, held)
    }
    box.onpointerup = box.onpointercancel = () => { const p = held; held = null; if (p) settle(p) }
    function spin(now) {
      if (!turning) return
      picked.r += turning * Math.min(50, now - last) * .085
      last = now
      draw(picked.el, picked)
      frame = requestAnimationFrame(spin)
    }
    const turn = d => { if (!picked) return toast('まわしたい材料を、先に選んでください'); if (turning) return; turning = d; picked.r += d * 2; last = performance.now(); frame = requestAnimationFrame(spin) }
    const rest = () => { if (!turning) return; turning = 0; cancelAnimationFrame(frame); draw(picked.el, picked); settle(picked, false) }
    for (const [id, d] of [['turnL', -1], ['turnR', 1]]) {
      const b = $(id)
      b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); turn(d) }
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = rest
      b.oncontextmenu = e => e.preventDefault()
      b.onclick = e => { if (!e.detail) { turn(d); rest() } }
    }
    let wheel = 0
    box.onwheel = e => { if (!picked) return; e.preventDefault(); picked.r += Math.sign(e.deltaY) * 4; draw(picked.el, picked); clearTimeout(wheel); wheel = setTimeout(() => ended || settle(picked, false), 180) }
    const down = e => { const d = { KeyQ: -1, ArrowLeft: -1, KeyE: 1, ArrowRight: 1 }[e.code]; if (!d) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) turn(d) }, up = e => { if (['KeyQ', 'KeyE', 'ArrowLeft', 'ArrowRight'].includes(e.code)) rest() }
    addEventListener('keydown', down, true)
    addEventListener('keyup', up, true)
    stop = () => { ended = true; rest(); clearTimeout(wheel); removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); stop = null }
    pick(pieces[0])
    $('layBack').onclick = list
    $('layDone').onclick = () => {
      const n = starsFor(mean()), got = wallet().run({ k: 'craft', id: c.id, stars: n })
      if (!got) return toast('いまは作れませんでした。少し待ってから、もう一度どうぞ')
      stop()
      say()?.done(n)
      done(c, n)
    }
  }

  function done(c, n) {
    const w = wallet(), look = pictures([c.id])['made-' + c.id], shop = bestShop('craft', c.id, n, dayOf(w.now())), again = !lacks(c, w.basket).length && w.crafts.length < craftMost
    panel('できあがり！', `<div class="madeCard s${n}"><img src="${look}" alt=""><b>${c.name}</b><em>${stars(n)}</em></div><p>${['', '手づくりの味があります。', 'きれいにできました。', 'お店にならべたいくらいの出来です！'][n]}${shop ? `<br>きょうは、<b>${shop.shop}</b>で${shop.poi}ポイで買ってもらえます。` : ''}</p>${again ? '<button id="madeAgain" class="streetChoice main">もうひとつ作る</button>' : ''}<button id="madeList" class="streetChoice">ほかの小物を見る</button>`)
    if (again) $('madeAgain').onclick = () => lay(c)
    $('madeList').onclick = list
  }
  return { open: list }
}
