// One keeper behind each festival counter, day and night. Like the beach
// sellers they stay out of the roaming NPC simulation and are not sent online.
import { actor } from './actors.js'
import { avatarIndex } from './characters.js'
import { perform } from './gestures.js'
import { festival } from './shrine-plan.js'

// Hat 5 and shirt 3 are the twisted headband and happi coat, drawn for staff only.
// Offsets keep each face clear of the tall goods on the counter, by day and by night.
export const keepers = [
  { name: 'たすけ', type: 'tanuki', color: 0, day: .62, night: .62 },
  { name: 'いろは', type: 'blush', color: 3, day: .5, night: .72 },
  { name: 'こまち', type: 'bunny', color: 5, day: .08, night: .02 },
  { name: 'だいち', type: 'pup', color: 1, day: .6, night: .62 },
  { name: 'みのり', type: 'penguin', color: 2, day: .62, night: .74 },
]

export function stallStaff(fair, stalls) {
  const people = keepers.map((k, i) => actor(k.name, avatarIndex(k.type), festival.bays[i] + k.day, festival.counter - festival.step.back,
    { npc: true, stall: i, stand: festival.step.h + .005, phase: i * 1.7, outfit: [5, 0, 0, 3, 0, 0, 0, k.color] }))
  const near = new Set()
  let meal = null
  return {
    people,
    // The counter that this person is serving right now.
    counter: p => stalls.find(s => s.x === festival.bays[p.stall]),
    tick(time, player) {
      const bought = player.meal && player.meal !== meal
      meal = player.meal
      for (const p of people) {
        const k = keepers[p.stall]
        p.x = festival.bays[p.stall] + (fair.night ? k.night : k.day)
        const dx = player.x - festival.bays[p.stall], dz = player.z - festival.counter - 1.25, away = Math.hypot(dx, dz)
        if (away > 4) near.delete(p)
        if (player.room !== p.room) continue
        if (bought && away < 1.4) perform(p, 'bow', time)
        else if (away < 2 && !near.has(p) && perform(p, 'wave', time)) near.add(p)
      }
    },
  }
}