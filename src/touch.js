// Fingers on the picture of the town. The left half walks: a stick appears where the finger lies. The right half
// looks around, two fingers come closer or go back, and a tap is a tap as ever. Where one cannot walk by oneself
// the whole picture looks around.
// Pushed right over the rim (`hurry`) one walks fast, until the finger is clearly back inside (`calm`).
export const slop = 10, reach = 46, rest = 9, hurry = 58, calm = 44, pair = 220, wide = 50 * Math.PI / 180
const angle = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

// do: { walks(), closer(), look(dx, dy), zoom(ratio), tap(x, y) }. walks: may the stick be used now? closer: may two fingers zoom now?
export function createFingers(act) {
  const fingers = new Map()
  // `turn` counts how often the stick was pointed somewhere else: then the walk goes by the picture again (steering.js).
  const stick = { on: false, x: 0, y: 0, at: [0, 0], turn: 0, run: false }
  let faced = null
  const those = role => [...fingers.values()].filter(f => f.role === role)
  const gap = ([a, b]) => Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))
  const loose = () => { Object.assign(stick, { on: false, x: 0, y: 0, run: false }); faced = null }
  const push = f => {
    let dx = f.x - f.x0, dy = f.y - f.y0
    const d = Math.hypot(dx, dy)
    // The foot of the stick comes along with a finger that goes far, so that turning back is felt at once.
    if (d > reach * 1.5) { f.x0 += dx * (1 - reach * 1.5 / d); f.y0 += dy * (1 - reach * 1.5 / d); dx = f.x - f.x0; dy = f.y - f.y0 }
    stick.on = true
    stick.at = [f.x0, f.y0]
    stick.run = d > (stick.run ? calm : hurry)
    if (d < rest) return Object.assign(stick, { x: 0, y: 0 })
    stick.x = dx / Math.hypot(dx, dy)
    stick.y = dy / Math.hypot(dx, dy)
    const a = Math.atan2(stick.y, stick.x)
    if (faced === null || angle(a, faced) > wide) { faced = a; stick.turn++ }
  }
  const end = f => {
    fingers.delete(f.id)
    if (f.role === 'stick') loose()
    // The finger that stays after two of them does nothing more until it is lifted.
    if (f.role === 'pinch') for (const o of those('pinch')) o.role = 'idle'
  }
  return {
    stick,
    get busy() { return fingers.size > 0 },
    down(id, x, y, now, width) {
      const f = { id, x, y, x0: x, y0: y, since: now, left: x < width / 2, role: 'wait' }, others = [...fingers.values()].filter(o => o.role !== 'idle')
      fingers.set(id, f)
      if (!others.length) return
      const [o] = others
      if (others.length > 1) f.role = 'idle'
      else if (o.role === 'stick') f.role = f.left ? 'idle' : 'wait'
      else if (o.role === 'look' && f.left && act.walks()) f.role = 'wait'
      else if (o.role === 'wait' && now - o.since > pair && o.left !== f.left && act.walks()) f.role = 'wait'
      else if (act.closer()) o.role = f.role = 'pinch'
      else f.role = 'idle'
    },
    move(id, x, y) {
      const f = fingers.get(id)
      if (!f) return
      const before = f.role === 'pinch' ? gap(those('pinch')) : 0, dx = x - f.x, dy = y - f.y
      f.x = x
      f.y = y
      if (f.role === 'pinch') act.zoom(before / gap(those('pinch')))
      else if (f.role === 'look') act.look(dx, dy)
      else if (f.role === 'wait' && Math.hypot(x - f.x0, y - f.y0) > slop) f.role = f.left && act.walks() ? 'stick' : 'look'
      if (f.role === 'stick') push(f)
    },
    up(id) {
      const f = fingers.get(id)
      if (!f) return
      const alone = !those('stick').length && !those('pinch').length
      end(f)
      if (f.role === 'wait' && alone) act.tap(f.x, f.y)
    },
    cancel(id) { const f = fingers.get(id); if (f) end(f) },
    // Something else begins: whatever the fingers were doing is over, until they are put down again.
    still() { for (const f of fingers.values()) f.role = 'idle'; loose() },
    // Through a passage the stick stays in the hand.
    keep() { return those('stick')[0]?.id },
    resume(id) { const f = fingers.get(id); if (f) { f.role = 'stick'; push(f) } },
    // A finger that lies still on the left shows the foot of the stick before it is pushed.
    shown(now) {
      if (stick.on) return { at: stick.at, x: stick.x, y: stick.y, run: stick.run, push: Math.min(1, Math.hypot(...those('stick').map(f => [f.x - f.x0, f.y - f.y0])[0] ?? [0, 0]) / reach) }
      const f = those('wait').find(f => f.left && now - f.since > 160)
      return f && act.walks() ? { at: [f.x0, f.y0], x: 0, y: 0, push: 0 } : null
    },
  }
}

// What one sees of it, whether one wants it, and the word about it on the first visit.
const choice = 'gikorave.stick.v1', told = 'gikorave.stick.told'
const read = k => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, v) } catch {} }
export function stickOnScreen(root) {
  const foot = document.createElement('div'), knob = document.createElement('i'), hint = document.createElement('div')
  foot.id = 'stick'
  hint.id = 'stickHint'
  foot.hidden = hint.hidden = true
  foot.setAttribute('aria-hidden', 'true')
  foot.append(knob)
  for (const text of ['左をなぞると歩く', '右をなぞると見回す']) hint.append(Object.assign(document.createElement('b'), { textContent: text }))
  root.append(foot, hint)
  let on = read(choice) !== 'off', until = read(told) ? 0 : null
  return {
    get on() { return on },
    choose(next) { on = next; write(choice, next ? 'on' : 'off'); hint.hidden = true; until = 0 },
    // now in milliseconds; walks: one can walk by oneself at this moment.
    draw(seen, now, walks) {
      foot.hidden = !seen
      if (seen) {
        foot.classList.toggle('run', !!seen.run)
        foot.style.transform = `translate(${seen.at[0]}px,${seen.at[1]}px)`
        knob.style.transform = `translate(${seen.x * seen.push * reach}px,${seen.y * seen.push * reach}px)`
      }
      if (until === 0) return
      if (until === null && on && walks) { until = now + 9000; write(told, '1') }
      const show = until !== null && now < until && walks
      if (hint.hidden === show) hint.hidden = !show
      if (until !== null && now >= until) until = 0
    },
  }
}
