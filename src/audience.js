import { walk } from './ai/life.js'
import { roomAt } from './town.js'

// Two arcs on the floor edge. The middle two metres stay open to the plaza.
export const sidelines = [
  [-15.43, -12.07], [-15.33, -15.9], [-14.62, -10.53],
  [-14.52, -17.55], [-16.44, -18.14], [-16.95, -9.53],
].map(([x, z]) => ({ x, z }))
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const shy = ['しずく', 'すず']
const keen = ['ちどり', 'こはく', 'むぎ', 'いと']
const cheer = ['いいね！', 'その調子！', 'すてき！', '決まった！']
const free = (q, people, except) => people.every(p => p === except || p.hidden || distance(p, q) > .98)

const dancing = p => p.room === 'club' && p.action === 'dance' && !p.hidden
// `on`: whom they came to see. The club is the usual place; the piano on the pier has spots of its own.
export function audience(ground, residents, { spots = sidelines, on = dancing, reach = 19, pace = 1, extra = 2, dance = true, taken = () => false } = {}) {
  let joy = -1
  const group = new Map()
  let performance = false, nextLine = 0, count = 0, solo, since
  function back(p, entry) {
    entry.mode = 'return'
    p.applause = null
    entry.path = ground.route(p, entry.origin)
  }
  function step(dt, time, players, paused = false) {
    const dancers = players.filter(on)
    const people = residents.concat(players)
    if (!dancers.length) performance = false
    if (dancers.length && !performance && !paused && !group.size) {
      performance = true
      solo = null
      since = time
      const lead = dancers[0]
      const available = spots.filter(q => ground.can(q.x, q.z) && free(q, people))
      const candidates = residents.filter(p => !p.hidden && !p.clerk && !p.visitor && !p.dj &&
        !p.life?.inConversation && !p.life?.seat && !p.seat && !p.outing && !p.photo?.responding &&
        !['紺', 'まめ'].includes(p.name) && ['idle', 'walk'].includes(p.action) && !taken(p) &&
        distance(p, lead) < reach && p.room !== 'inside')
      candidates.sort((a, b) => distance(a, lead) - distance(b, lead))
      for (const p of candidates) {
        if (group.size >= Math.min(5, dancers.length + extra) || !available.length) break
        const index = shy.includes(p.name) ? available.length - 1 : 0
        const target = available[index]
        const path = ground.route(p, target)
        if (!path.length) continue
        available.splice(index, 1)
        group.set(p, { origin: { x: p.x, z: p.z }, action: p.action, dir: p.dir, target, path, mode: 'in' })
      }
      nextLine = time + 6
    }
    for (const [p, entry] of group) {
      if (paused && !p.hidden) continue
      if (p.hidden) {
        Object.assign(p, entry.origin, { room: roomAt(entry.origin.x, entry.origin.z), action: 'idle', applause: null })
        group.delete(p)
        continue
      }
      // The performance spans song changes, including a manual skip or clock correction.
      if (entry.mode !== 'return' && entry.mode !== 'finish' && !dancers.length) {
        p.action = 'idle'
        p.applause = 'clap'
        entry.mode = 'finish'
        entry.until = time + 1.45
      }
      if (entry.mode === 'finish') {
        if (time >= entry.until) back(p, entry)
        continue
      }
      if (entry.mode === 'in' && !free(entry.target, people, p)) {
        const alternative = spots.find(q => free(q, people, p) &&
          ![...group.values()].some(member => member.target === q))
        if (!alternative) back(p, entry)
        else {
          entry.target = alternative
          entry.path = ground.route(p, alternative)
        }
      }
      const returning = entry.mode === 'return'
      if (entry.path.length) {
        p.applause = null
        const moved = walk(p, entry.path, ground, dt * pace * (returning ? 2.2 : shy.includes(p.name) ? 2.05 : 2.7))
        if (moved) continue
        if (moved === 0) entry.path.length = 0
      }
      if (returning) {
        p.action = entry.action
        p.dir = entry.dir
        group.delete(p)
        continue
      }
      if (distance(p, entry.target) > .15) {
        back(p, entry)
        continue
      }
      const lead = dancers[0]
      p.action = 'idle'
      p.dir = Math.atan2(lead.x - p.x, lead.z - p.z)
      const phase = Math.floor((time + p.phase) / 3) % 3
      p.applause = time < joy ? (p.phase % 2 < 1 && !shy.includes(p.name) ? 'hop' : 'clap') : !dance ? phase === 1 && !shy.includes(p.name) ? 'cheer' : null : shy.includes(p.name) ? 'clap' : phase === 1 ? 'cheer' :
        phase === 2 && keen.includes(p.name) ? 'hop' : 'clap'
      if (dance && time - since >= 20 && time - since < 28 && group.size >= 3 && keen.includes(p.name)) {
        solo ??= p
        if (p === solo) {
          p.action = 'dance'
          p.applause = null
        }
      }
      if (time >= nextLine && !(p.until > time) && !shy.includes(p.name)) {
        p.message = cheer[count++ % cheer.length]
        p.until = time + 1.9
        nextLine = time + 11
      }
    }
  }
  return { step, cheer: time => { joy = time + 2.2 }, get members() { return [...group.entries()].filter(([, e]) => e.mode !== 'return').map(([p]) => p) }, has: p => group.has(p), get size() { return group.size } }
}
