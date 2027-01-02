import { isPiano } from './attractions.js'
// Stable wire names. Only the start is sent, never a stream of animation frames.
export const gestures = {
  wave: ['手を振る', '👋'], bow: ['おじぎ', '🙇'], clap: ['拍手', '👏'],
  cheer: ['応援', '📣'], hop: ['跳ねる', '✨'], laugh: ['笑う', '😆'],
  surprise: ['驚く', '！'], nod: ['うなずく', '○'], shake: ['首を横に振る', '×'],
  sleepy: ['眠そう', '☾'], heart: ['ハート', '♥'], good: ['親指を立てる', '👍'],
  pet: ['なでる', '🐾'], peace: ['ピース', '✌'],
}
export const cooldown = 1.5
export const validGesture = id => typeof id === 'string' && Object.hasOwn(gestures, id)

export function perform(p, id, time) {
  if (!validGesture(id) || p.action === 'walk' || p.action === 'dance' ||
      p.seat?.slot.recline || time < p.nextGesture) return false
  p.gesture = { id, start: time }
  p.nextGesture = time + cooldown
  return true
}

export function reaction(p, time, beat) {
  if (p.action === 'walk' || p.action === 'dance') {
    p.gesture = null
    return
  }
  if (p.gesture && time >= p.gesture.start + 1.48) p.gesture = null
  const id = p.gesture?.id || (isPiano(p.activity?.kind) ? 'piano' : p.seat?.slot.kind === '画架のいす' && p.seat.weight > .95 ? 'brush' : p.applause)
  if (!id) return
  const age = p.gesture ? time - p.gesture.start : beat / 2
  if (age < 0) return
  const weight = p.gesture ? Math.min(1, age / .19, (1.48 - age) / .23) : 1
  const phase = p.gesture ? age * 4 * Math.PI : beat * Math.PI
  const wave = Math.sin(phase), pulse = (.5 - .5 * Math.cos(phase * 2)) * weight
  const arc = Math.sin(age * Math.PI / 1.48) * weight
  const r = { id, weight, wave, pulse, lift: 0, lean: 0, tilt: 0, dx: 0, dy: 0 }
  if (id === 'piano') {
    r.mark=Math.sin(time*4)>0?'♪':'♫'
    r.wave=Math.sin(time*12.566)
    r.tilt=.038*Math.sin(time*6.283)
    r.dy=1.6*r.wave
  }
  if (id === 'brush') r.wave = Math.sin(time * 2.3) * (Math.sin(time * .41) > -.55 ? 1 : .1) // now and then a pause to look
  if (p.applause) r.lean = .046 * wave
  switch (id) {
    case 'pet': r.dy = weight * (19 + 2*wave); r.tilt = weight * .176; r.face = 'smile'; break
    case 'peace': r.face = 'smile'; r.tilt = -.1 * weight; r.mark = '✌'; break
    case 'bow': r.dy = arc * 23; r.tilt = arc * .13; r.face = 'eyes'; break
    case 'cheer': r.lean = wave * .08 * weight; r.lift = .055 * pulse; break
    case 'hop': r.lift = (.5 - .5 * Math.cos(phase)) * weight * (p.applause ? .17 : .36); break
    case 'laugh': r.dy = 7 * pulse; r.face = 'smile'; r.lean = wave * .08 * weight; break
    case 'surprise': r.lift = Math.max(0, 1 - age * 1.8) * weight * .33; r.mark = '！'; break
    case 'nod': r.dy = (1 - Math.cos(phase)) * weight * 7; break
    case 'shake': r.dx = wave * weight * 12; r.tilt = wave * weight * .09; break
    case 'sleepy': r.face = 'eyes'; r.dy = arc * 10; r.tilt = arc * -.21; r.mark = 'Z'; break
    case 'heart': r.face = 'smile'; r.mark = '♥'; break
    case 'good': r.mark = '👍'; break
  }
  return r
}

// The original AA shoulder, elbow and wrist coordinates are retained throughout
// the fade. Legs and the seated projection are independent.
export function gestureArms(p, r, side, back) {
  if (!r) return
  const { weight, pulse, wave, id } = r
  const bend = (i, elbowX, elbowY, x, y) => {
    const dest = [elbowX, elbowY, x, y]
    for (let j = 0; j < 4; j++) p[i+j+2] += weight * (dest[j] - p[i+j+2])
  }
  if (id === 'piano') {
    bend(0,side?109:49,151,side?151:62,136+4*wave)
    bend(6,138,152,side?162:128,136-4*wave)
  } else if (id === 'brush') {
    // The hand with the brush goes to and fro before the canvas.
    if (side) bend(0, 128, 140, 150 + 5 * wave, 122 + 9 * wave)
    else bend(6, 148, 142, 146 + 9 * wave, 118 + 6 * wave)
  } else if (id === 'wave' || id === 'good' || id === 'peace') {
    bend(0, 28, 132, 23 + (id === 'wave' ? 8 * wave : 0), id === 'good' ? 112 : 89)
  } else if (id === 'clap' || id === 'heart' || id === 'laugh') {
    const gap = id === 'clap' ? 9 + 34 * (1 - pulse) : 11
    const mid = side ? 135 : 95
    const y = (back ? 127 : 132) + (id === 'laugh' ? 14 : 0)
    const elbow = back ? 22 * (1 - pulse) : 0
    bend(0, side ? 102 : 46 - elbow, 161, mid - gap, y)
    bend(6, 144 + elbow, 160, mid + gap, y)
  } else if (id === 'cheer' || id === 'surprise' || id === 'hop') {
    const y = id === 'surprise' ? 100 : id === 'hop' ? 119 : 105 - pulse * 22
    bend(0, 27, 132, 19, y)
    bend(6, 164, 132, 172, y)
  } else if (id === 'pet') {
    // The profile is mirrored by the mesh. Roll the visible shoulder
    // forward, then rotate two short segments relative to that shoulder.
    const sign = side ? 1 : r.direction || 1
    const i = side || sign < 0 ? 0 : 6
    if (side) p[i] += (113 - p[i]) * weight
    p[i + 1] += 6 * weight
    const a = .98 + .19 * wave, b = 1.29 + .29 * wave
    const ex = p[i] + sign * 16 * Math.sin(a), ey = p[i + 1] + 16 * Math.cos(a)
    bend(i, ex, ey, ex + sign * 16 * Math.sin(b), ey + 16 * Math.cos(b))
  } else if (id === 'bow') {
    bend(0, 48, 156, 84, 160)
    bend(6, 142, 156, 108, 160)
  }
}

// Stage only a local photo pose. The visitor's simulated position stays on the
// original patrol, and the walk-in vanishes when the photo session ends.
export function photoFriends(people, player, ground, yaw, random = Math.random) {
  const d = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
  const friends = people.filter(p => p.npc && !p.dj && !p.hidden && !p.outing && !p.applause &&
    !p.clerk && !p.life?.seat && !p.life?.inConversation && ['idle','walk'].includes(p.action) &&
    d(p,player) < 7).sort((a,b) => d(a,player)-d(b,player)).slice(0,2)
  for (const [i,p] of friends.entries()) {
    Object.assign(p.photo,{ front:true, pose:i ? 'wave' : 'peace', responding:true })
  }
  if (!friends.length || random() >= .22) return
  const p = friends[0]
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const side = (p.x-player.x)*c-(p.z-player.z)*s > 0 ? 1.16 : -1.16
  const goal = { x:player.x+side*c+.38*s, z:player.z-side*s+.38*c }
  if (d(p,goal) < .6 || d(p,goal) > 6 || !ground.can(goal.x,goal.z) ||
      people.some(other => other !== p && d(other,goal)<1)) return
  const path = ground.route(p,goal)
  if (path.length && path.length <= 14 && path.every(q => d(q,player) > .88))
    p.photo.visitor = { x:p.x, z:p.z, path }
}

export function gestureMenu(panel, choose) {
  panel('ジェスチャー', '<div id="reactions">' +
    Object.entries(gestures).map(([id, [name, symbol]], i) =>
      '<button data-gesture="' + id + '"><span aria-hidden="true">' + symbol +
      '</span>' + name + '<kbd>' + ('1234567890-='[i] || '') + '</kbd></button>').join('') +
    '</div><small>G で開く・歩くと中断します</small>')
  const box = document.getElementById('reactions')
  box.onclick = e => {
    const id = e.target.closest('button')?.dataset.gesture
    if (id) choose(id)
  }
  box.closest('dialog').onkeydown = e => {
    if (!box.isConnected || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
    const index = '1234567890-='.indexOf(e.key)
    if (index >= 0) {
      e.preventDefault()
      box.children[index].click()
    }
  }
}
