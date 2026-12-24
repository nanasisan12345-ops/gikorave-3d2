import { radioTracks } from './catalog.js'
import { tracks } from './music.js'
import { songs, fetching } from './jukebox-songs.js'
import { rooms } from './room-list.js'

// Every place with its own music has a programme here, and so the same song at the same
// moment for everybody in it. In the bar, fetching the record belongs to every song.
export const venues = { hill: radioTracks, club: tracks, bar: songs.map(s => ({ ...s, durationMs: s.durationMs + fetching })) }
export const lead = { bar: fetching }
// Where the next song may be chosen.
const homes = { hill: ['hill', 'door17'], club: ['club'], bar: [rooms[12].id] }
const duration = new Map(Object.values(venues).flat().map(t => [t.src, t.durationMs]))
export const endsAt = song => song.start + duration.get(song.id)

// A round is always one copy of each track. A clock alone can therefore find
// the playing round, even after a long sleep or a cold start without a server.
function shuffle(venue, round) {
  const ids = venues[venue].map(t => t.src)
  let seed = Math.imul(round, 0x9e3779b1) ^ ({ hill: 0x75ba451d, bar: 0x2c9d11f3 }[venue] ?? 0x181fa90c)
  for (let i = ids.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((seed / 4294967296) * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids
}

function order(venue, round, previous) {
  const ids = shuffle(venue, round)
  const last = ids.length - 1
  // Keep the first song stable so adjacent rounds can be computed separately.
  if (last > 1 && ids[last] === shuffle(venue, round + 1)[0])
    [ids[last], ids[last - 1]] = [ids[last - 1], ids[last]]
  // A manual selection can also end a round.
  if (last > 0 && ids[0] === previous) [ids[0], ids[1]] = [ids[1], ids[0]]
  return ids
}

export function validProgram(venue, state) {
  const list = venues[venue]
  const allowed = id => list.some(t => t.src === id)
  return Number.isSafeInteger(state?.round) && Number.isSafeInteger(state.start) &&
    allowed(state.id) && Array.isArray(state.queue) && state.queue.length <= list.length * 3 &&
    state.queue.every(allowed) && (state.history == null || (Array.isArray(state.history) &&
      state.history.length <= list.length * 2 && state.history.every(allowed)))
}

// The Worker owns the actual queue. Only manual changes need storage writes.
// Browsers can advance the same queue without timers running on the Worker.
export function programAt(venue, now, state, command) {
  const list = venues[venue]
  const cycle = list.reduce((sum, t) => sum + t.durationMs, 0)
  const limit = list.length * 2
  let round = Math.floor(now / cycle), start = round * cycle
  let queue, history
  if (validProgram(venue, state) && state.start <= now) {
    ;({ round, start } = state)
    queue = [state.id, ...state.queue]
    history = [...(state.history ?? (list.some(t => t.src === state.previous) ? [state.previous] : []))]
  } else {
    queue = order(venue, round)
    history = order(venue, round - 1)
  }
  function advance() {
    const last = queue.shift()
    history.push(last)
    if (queue.length) return
    // Fast-forward whole rounds while retaining enough history for "back".
    const skip = Math.max(0, Math.floor((now - start) / cycle) - 2)
    start += skip * cycle
    round += 1 + skip
    queue = order(venue, round, skip ? undefined : last)
  }
  while (start + duration.get(queue[0]) <= now) {
    start += duration.get(queue[0])
    advance()
  }
  if (command) {
    if (command.op === 'next') {
      start = now
      advance()
    } else if (venue !== 'hill' && command.op === 'select' && list.some(t => t.src === command.id)) {
      if (command.id !== queue[0]) {
        history.push(queue.shift())
        const at = queue.indexOf(command.id)
        if (at >= 0) queue.splice(at, 1)
        queue.unshift(command.id)
      }
      start = now
    } else if (venue !== 'hill' && command.op === 'previous' && history.length && queue.length <= limit + list.length) {
      queue.unshift(history.pop())
      start = now
    } else return null
  }
  const id = queue.shift()
  const next = queue[0] ?? order(venue, round + 1, id)[0]
  return { id, start, next, round, queue, history: history.slice(-limit) }
}

export function snapshot(venue, now, state) {
  const { id, start, next, round, queue, history } = programAt(venue, now, state)
  return { id, start, next, round, queue, previous: history.at(-1) }
}

export const canChoose = (room, venue) => Object.hasOwn(homes, venue) && homes[venue].includes(room)
