import { height } from './town.js'

function inSight(player, person, ground) {
  const eye = (p) => ({ x: p.x, y: height(p.x, p.z) + 1, z: p.z })
  return ground.obstruct(eye(player), eye(person), 0.02) >= 0.99
}

// Place nearby footsteps relative to the camera. Don't hear the next room or
// someone walking on the other side of a building.
export function nearbyStep(player, person, yaw, ground) {
  if (person.hidden || person.room !== player.room || player.room === 'club') return
  const dx = person.x - player.x,
    dz = person.z - player.z
  const distance = Math.hypot(dx, dz)
  if (distance >= 5 || !inSight(player, person, ground)) return
  const across = dx * Math.cos(yaw) - dz * Math.sin(yaw)
  return {
    level: 0.58 * (1 - distance / 5) ** 1.5,
    pan: (0.86 * across) / Math.max(1, distance),
  }
}

// One passerby at a time can pause and wave on entering arm's reach. A person
// who stays next to the player won't greet them on a timer.
export function createGreetings() {
  const near = new Set()
  const last = new Map()
  let next = 0
  return (time, player, people, ground) => {
    for (const person of people) {
      const dx = player.x - person.x,
        dz = player.z - person.z
      const distance = Math.hypot(dx, dz)
      if (person.hidden || person.room !== player.room || distance > 5) {
        near.delete(person)
        person.waveStart = null
        continue
      }
      if (distance > 3.3 || near.has(person)) continue
      if (
        person.action === 'dance' ||
        person.action === 'sit' ||
        person.life?.inConversation ||
        person.until > time ||
        person.clerk ||
        person.room === 'club' ||
        player.action === 'dance'
      )
        continue
      if (time < next || time - (last.get(person) ?? -Infinity) < 65) {
        near.add(person)
        continue
      }
      if (!inSight(player, person, ground)) continue
      near.add(person)
      last.set(person, time)
      next = time + 12
      person.dir = Math.atan2(dx, dz)
      person.action = 'idle'
      person.waveStart = time + 0.18
      person.wait = Math.max(person.wait || 0, time + 1.55)
    }
  }
}
