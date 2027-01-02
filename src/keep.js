// What the page and the Worker agree on about the room of the keeper: its name on the wire, how long
// somebody may be invited for, and how many.
export const keepRoom = 'doorkeep'
export const guestMinutes = [10, 30, 60]
export const offerFor = 120000
export const staffMost = 10, guestsMost = 6, insideMost = 16
// Somebody in the town can be asked to come somewhere; nobody is moved against their will.
export const callFor = 120000
// Places worth looking at again, kept for everybody who may come in: where one looks (x, y, z), from which
// side and how far away. `room` is a room behind a door, or 'out' for the streets.
export const viewsMost = 24, viewName = 12, out = 'out'
const within = (v, a, b) => Number.isFinite(v) && v >= a && v <= b, short = v => Math.round(v * 100) / 100
export function readView(v) {
  if (!v || !(v.room === out || /^door\d{1,3}$/.test(v.room))) return null
  if (!within(v.x, -130, 130) || !within(v.y, -5, 60) || !within(v.z, -130, 130) || !within(v.yaw, -7, 7) || !within(v.pitch, -1.6, 1.6) || !within(v.far, 1, 200)) return null
  return { room: v.room, x: short(v.x), y: short(v.y), z: short(v.z), yaw: short(v.yaw), pitch: short(v.pitch), far: short(v.far) }
}
export function readSpot(v) {
  if (!v || !/^(street|plaza|stairs|hill|sea|island|jinja|club|arcade|door\d{1,3})$/.test(v.room) || !within(v.x, -80, 80) || !within(v.z, -110, 120)) return null
  return { room: v.room, x: short(v.x), z: short(v.z) }
}
// Not a place of the town: no list of places may name it or count who is there.
export const isKeep = room => room === keepRoom
