// How many are where: for the list of places. Several places of that list share one room of the server,
// so out of doors the position decides; whoever has just arrived and has none yet counts for the first of them.
import { destinationOf, destinations, harbor } from './town.js'

const first = room => destinations.find(d => d.id === room)
// `people` are { id, room, at }, `hosts` the ids of those who are on the air.
export function headcount(people, hosts) {
  const count = new Map(), air = new Set(hosts)
  const add = (key, id) => {
    const n = count.get(key) ?? { players: 0, live: 0 }
    n.players++
    if (air.has(id)) n.live++
    count.set(key, n)
  }
  for (const { id, room, at } of people) {
    if (!room) continue
    if (room.startsWith('door')) add(room, id)
    // The island is reached from the harbour and has no line of its own.
    else if (room === 'island') add(harbor, id)
    else add(at && destinationOf({ ...at, room }) || first(room), id)
  }
  return { of: key => count.get(key) ?? { players: 0, live: 0 }, rooms: [...count.keys()].filter(k => typeof k === 'string') }
}
