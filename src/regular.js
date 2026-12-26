// イワオ sits at 吉野家 whenever somebody comes in, eats, and has views on how one orders. He is a figure of
// the page like the shopkeepers: no language model, nothing sent online. What others order is known
// from their dish, so he reacts to that on every screen in the shop.
import { actor } from './actors.js'
import { bite, serve } from './orders.js'
import { bowlOf, compose, isMaster } from './gyudon.js'
import { perform } from './gestures.js'
import { sitDown, stepSeat } from './seating.js'
import { drawEyes, regularLook } from './regular-look.js'
import { behind, emptied, greet, mutter, secret, struck, topics, verdict } from './regular-lines.js'

export const shop = 19, place = { x: 1.95, z: 2.94 }
const key = 'gikorave.regular.v1', usual = compose({ size: 1, more: 1, egg: 1 })
const any = list => list[Math.floor(Math.random() * list.length)]

export function regular({ player, panel, modal, toast, drawFigure, nearby, day = () => 0, storage = globalThis.localStorage }) {
  const p = Object.assign(actor(regularLook.name, 2, 0, -90, { npc: true, hidden: true, phase: 3.1 }), { keeper: true, look: 'regular' })
  let known = false, now = 0, queue = [], murmur = 0, chew = 0, warned = 0, stood = 0, refill = 0, mine = null, met = false, band = null
  const others = new Map()
  try { known = storage?.getItem(key) === '1' } catch { /* He forgets with the page. */ }
  const say = (text, gesture) => { Object.assign(p, { message: text, until: now + 1.6 + text.length * .09 }); if (gesture) perform(p, gesture, now) }
  const face = q => q ? Math.atan2(q.x - p.x, q.z - p.z) : p.seat.slot.dir
  function cutIn() {
    band?.remove()
    band = document.createElement('div')
    band.id = 'regularEyes'
    band.setAttribute('aria-hidden', 'true')
    const c = document.createElement('canvas')
    c.width = 1200; c.height = 210
    drawEyes(c.getContext('2d'), c.width, c.height)
    band.append(c)
    document.body.append(band)
    const b = band
    setTimeout(() => b.remove(), 2300)
  }
  // Somebody ordered: `self` for the one at this screen.
  function heard(kind, self) {
    const b = bowlOf(kind)
    // Two may order at once: what he has begun to say to the one at this screen comes first.
    if (!b || !self && queue.some(q => q[4])) return
    if (!isMaster(kind)) { queue = [[now + 1, verdict(b), undefined, undefined, self]]; return }
    queue = struck.map(([t, text, gesture], i) => [now + t, text, gesture, self && i === 2 ? cutIn : null, self])
    p.until = 0
    chew = now + 11
  }
  function finished() {
    queue = [[now + 3, known ? emptied.again : emptied.first, 'nod', () => {
      if (!known) setTimeout(() => toast('イワオに顔をおぼえられた', true), 1500)
      known = true
      try { storage?.setItem(key, '1') } catch { /* Kept until the page is left. */ }
    }]]
  }
  /* ------- talking to him */
  function talk() {
    met = true
    queue = []
    p.until = 0
    const first = any(known ? greet.friend : greet.stranger)
    const show = (text, buttons, heat = 0) => {
      panel('イワオ', '<div id="regular"><canvas width="384" height="320"></canvas><p></p></div><div class="roomGrid"></div>')
      const c = document.querySelector('#regular canvas'), pic = document.createElement('canvas')
      pic.width = 384; pic.height = 448
      drawFigure(pic.getContext('2d'), 'regular', 0, false, heat > 0)
      c.getContext('2d').drawImage(pic, 0, 0, 384, 320, 0, 0, 384, 320)
      document.querySelector('#regular').dataset.heat = heat
      document.querySelector('#regular p').textContent = text
      for (const [label, run] of buttons) { const b = document.createElement('button'); b.textContent = label; b.onclick = run; modal.querySelector('.roomGrid').append(b) }
      say(text)
    }
    const story = (beats, i = 0) => {
      const [text, answer] = beats[i], last = i === beats.length - 1
      show(text, [[answer, () => last ? list('……ほかに、聞きたいことは。') : story(beats, i + 1)]], text.includes('！') ? 2 : 1)
    }
    const list = text => show(text, [...topics, ...known ? [secret] : []].map(t => [t.name, () => story(t.beats ?? t.days[day() % t.days.length])]).concat([['席にもどる', () => modal.close()]]))
    list(first)
  }
  return {
    person: p, talk,
    // For the seats: he does not get up for anybody.
    seated: () => p.hidden ? [] : [p],
    look: () => ({ known, queue: queue.length, message: p.message, meal: p.meal, others: others.size }),
    enter(index, ground, time) {
      now = time
      others.clear()
      queue = []
      mine = player.meal
      met = false
      p.hidden = index !== shop
      p.meal = p.gesture = p.seat = null
      p.until = 0
      if (p.hidden) return
      const slot = ground.seats.filter(s => s.kind === 'スツール').sort((a, b) => Math.hypot(a.x - place.x, a.z + 90 - place.z) - Math.hypot(b.x - place.x, b.z + 90 - place.z))[0]
      sitDown(p, slot)
      stepSeat(p, 1)
      serve(p, usual)
      chew = now + 5
      murmur = now + 14
      warned = refill = stood = 0
      if (known) queue = [[now + 1.6, any(greet.friend), 'nod']]
    },
    leave() { p.hidden = true; p.seat = null; p.meal = null; band?.remove() },
    tick(time, dt) {
      now = time
      if (p.hidden) return
      // What everybody at the counter eats.
      if (player.meal !== mine) {
        if (player.meal) heard(player.meal.kind, true)
        else if (mine && isMaster(mine.kind) && mine.left === 0) finished()
        mine = player.meal
      }
      for (const o of nearby()) {
        const kind = o.meal?.kind ?? null
        if (others.has(o) && kind && others.get(o) !== kind) heard(kind, false)
        others.set(o, kind)
      }
      while (queue.length && queue[0][0] <= time) { const [, text, gesture, act] = queue.shift(); say(text, gesture); act?.() }
      const away = Math.hypot(player.x - p.x, player.z - p.z), dir = p.seat.slot.dir, busy = queue.length > 0 || p.until > time, chatting = modal.open && !!document.querySelector('#regular')
      // Nobody stands behind him.
      const back = away < 1.15 && !player.seat && Math.cos(Math.atan2(player.x - p.x, player.z - p.z) - dir) < -.35
      stood = back ? stood + dt : 0
      if (stood > 1.1 && time > warned && !busy && !chatting) { say(any(behind)); warned = time + 26 }
      const turned = chatting || back && time < warned - 22 || queue.length > 0 && bowlOf(player.meal?.kind ?? '')
      p.dir = turned ? face(player) : dir
      if (!busy && !chatting && time > murmur) { if (away < 7) say(any(mutter)); murmur = time + 22 + Math.random() * 16 }
      if (busy || chatting) { chew = Math.max(chew, time + 2.5); return }
      if (p.meal?.left && time > chew) { bite(p, time); chew = time + 6 + Math.random() * 5; if (!p.meal.left) refill = time + 9 }
      else if (p.meal && !p.meal.left && time > refill) { serve(p, usual); chew = time + 6 }
    },
    greeted: () => met,
  }
}
