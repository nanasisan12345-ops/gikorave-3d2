// What the page and the Worker agree on about the room of the keeper: its name on the wire, how long
// somebody may be invited for, and how many.
export const keepRoom = 'doorkeep'
export const guestMinutes = [10, 30, 60]
export const offerFor = 120000
export const staffMost = 10, guestsMost = 6, insideMost = 16
// Not a place of the town: no list of places may name it or count who is there.
export const isKeep = room => room === keepRoom
