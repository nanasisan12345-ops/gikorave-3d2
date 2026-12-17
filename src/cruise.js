// One server timestamp defines the whole voyage, including for late arrivals.
// Fill diagonally first so two passengers remain visible from the side at the lighthouse.
export const seats = [[.58, 1], [-.58, -.64], [-.58, 1], [.58, -.64]]
export const boarding = 14000, crossing = 56000, stop = 36000
export const duration = 2 * crossing + stop

export function timetable(dep, now) {
  const t = now - dep
  if (!dep || t >= duration) return { phase: 'port', remaining: 0 }
  if (t < 0) return { phase: 'boarding', remaining: -t }
  if (t < crossing) return { phase: 'out', remaining: crossing - t }
  if (t < crossing + stop) return { phase: 'island', remaining: crossing + stop - t }
  return { phase: 'back', remaining: duration - t }
}

export function aboard(ticket, dep, now) {
  return !!ticket && ticket.dep === dep && Number.isInteger(ticket.seat) &&
    !!seats[ticket.seat] && timetable(dep, now).phase !== 'port'
}

export function atPier({ room, x, z }) {
  if (room === 'island') return Math.abs(x - 55) <= 2 && z > -17.6 && z <= -13.6
  return room === 'sea' && x >= 38 && x <= 42 && Math.abs(z - 11) <= 2.9
}

export function landing(seat, island) {
  const dx = seat % 2 ? .71 : -.71, dz = seat < 2 ? -.74 : .74
  return island ? { room: 'island', x: 55 + dx, z: -15.55 + dz, dir: Math.PI } :
    { room: 'sea', x: 40 + dx, z: 11 + dz, dir: -Math.PI / 2 }
}

// A longer arc on the way out. Both curves have matching tangents at
// the docks, so the bow never has to spin in place.
const port = [44.32, 11], island = [55, -11.3]
const outward = [port, [44.32, 23], [74, 20], [75, -11.3], island]
const home = [island, [44.32, -11.3], [44.32, -2], port]
export function sail(dep, now) {
  const { phase, remaining } = timetable(dep, now)
  if (phase === 'island') return { x: island[0], z: island[1], yaw: -Math.PI / 2, speed: 0 }
  if (phase !== 'out' && phase !== 'back') return { x: port[0], z: port[1], yaw: 0, speed: 0 }
  const t = 1 - remaining / crossing
  const u = t * t * (3 - 2 * t)
  const points = (phase === 'out' ? outward : home).map(p => [...p])
  for (let n = points.length - 1; n > 1; n--)
    for (let i = 0; i < n; i++)
      for (let a = 0; a < 2; a++) points[i][a] += u * (points[i + 1][a] - points[i][a])
  const [[x, z], [bx, bz]] = points
  return { x: x + (bx - x) * u, z: z + (bz - z) * u,
    yaw: Math.atan2(bx - x, bz - z), speed: 4 * t * (1 - t) }
}
