// Shelves, jars, pots and drawers of the town that can be looked into. Nothing in the town
// points to them. Shared with the town server, which knows them by their number: a number never
// changes, so new ones go to the end and one that is gone stays as `null`. Numbers only.
import { rooms } from './room-list.js'

// How large the thing is, as halves of its box (along x, y, z) around the point that is listed.
export const kinds = {
  shelf: { size: [1, .95, 1] }, books: { size: [.95, .95, .95] }, cubby: { size: [.9, .7, .9] },
  drawer: { size: [.5, .55, .5] }, pot: { size: [.45, .5, .45] }, jar: { size: [.4, .42, .4] },
  bucket: { size: [.32, .34, .32] }, basket: { size: [.45, .45, .45] }, crate: { size: [.5, .5, .5] },
  bin: { size: [.5, .5, .5] }, machine: { size: [.6, .5, .6] }, lantern: { size: [.4, .8, .4] },
  // Low: under a seat that is still a seat, under a machine that is still played.
  bench: { size: [.3, .17, .9] }, benchX: { size: [.9, .17, .3] }, under: { size: [.6, .15, .6] },
}
const shop = n => 'door' + n, room = n => rooms[n].id
// Where, the point, what. Indoors the coordinates are those of the room (see shopfloor: z around -90).
export const nooks = [
  // Shops of the first streets, by the number of their door.
  [shop(1), 4.14, 1.3, -95.67, 'shelf'], [shop(2), 4.05, 1.4, -95.4, 'shelf'], [shop(3), 4.35, 1.3, -95.67, 'shelf'], [shop(3), 5.75, .42, -91.7, 'pot'],
  [shop(4), 5.13, 1.3, -95.67, 'books'], [shop(4), 5.75, .42, -91.7, 'pot'], [shop(6), -5.7, 1.2, -92.7, 'shelf'], [shop(6), -2.75, .5, -85.2, 'drawer'],
  [shop(7), -4.65, .42, -86.3, 'pot'], [shop(8), -6.05, 1.2, -87.12, 'books'], [shop(8), 5.75, .42, -91.7, 'pot'], [shop(9), -2.75, .5, -85.2, 'drawer'],
  [shop(10), 5.75, .42, -91.7, 'pot'], [shop(10), -3.5, 1.1, -87.7, 'pot'], [shop(11), 4.11, 1.3, -95.67, 'shelf'], [shop(11), -2.75, .5, -85, 'pot'],
  [shop(13), 4.2, 1.3, -95.5, 'shelf'], [shop(13), 5.7, .4, -91.9, 'pot'], [shop(14), 2.24, .3, -86.6, 'basket'], [shop(14), -5.4, .9, -87.28, 'cubby'],
  [shop(15), 5, 1.3, -95.5, 'books'], [shop(15), 5.8, .42, -91.75, 'pot'], [shop(16), -2.75, .5, -85, 'pot'], [shop(17), 4.29, .8, -95, 'books'], [shop(17), -5, .45, -85, 'pot'],
  [shop(18), .06, 1.2, -95.5, 'books'], [shop(18), 5.75, .45, -91.9, 'pot'], [shop(20), -2.1, .5, -94.5, 'drawer'], [shop(21), -2.75, .5, -85, 'pot'], [shop(22), -2.75, .5, -85, 'pot'],
  [shop(23), -2.4, 1.2, -89.07, 'books'], [shop(23), 2.6, 1.05, -88.8, 'crate'], [shop(24), -4.09, 1.2, -87.4, 'shelf'], [shop(24), 4.05, 1.3, -95.67, 'shelf'],
  // Rooms with a plan of their own.
  [room(0), 3.4, .42, -93.75, 'jar'], [room(0), -3, .5, -93.7, 'drawer'], [room(1), -8.68, .25, -92.9, 'jar'], [room(2), 3.79, .7, -88.6, 'drawer'], [room(2), -3, 1.2, -97.6, 'shelf'],
  [room(3), -.05, .8, -83.9, 'cubby'], [room(4), 7.45, .9, -91.27, 'books'], [room(5), 7.8, .6, -93.4, 'basket'], [room(7), 3.6, .5, -89.81, 'drawer'], [room(7), 1.28, .8, -96.8, 'shelf'],
  [room(8), -.6, .7, -88.2, 'shelf'], [room(9), 3.56, 1.3, -95.2, 'shelf'], [room(9), 4.2, .5, -86.89, 'drawer'], [room(9), 3.6, .2, -93, 'jar'],
  [room(15), 3.5, .55, -94, 'machine'], [room(15), 3.62, .55, -83.65, 'crate'], [room(16), -6.9, 1.2, -89.8, 'books'], [room(17), -3.7, .35, -88.2, 'crate'], [room(17), -2.1, .35, -86.4, 'drawer'],
  [room(18), -4.4, .3, -89.1, 'jar'], [room(18), 1.42, .9, -85.4, 'books'], [room(20), .3, .5, -93.1, 'drawer'], [room(20), .1, 1.95, -93.4, 'books'], [room(20), -3.4, .55, -88.83, 'drawer'],
  [room(22), 6.5, .7, -89.4, 'cubby'], [room(26), -2.4, .6, -90.2, 'crate'], [room(27), -3.1, .4, -95, 'crate'], [room(27), 3.04, .5, -94.7, 'drawer'],
  [room(28), -5.1, .6, -92.1, 'machine'], [room(29), 2.05, .15, -94.5, 'under'], [room(30), -4.5, .4, -91.79, 'crate'], [room(31), -6.6, .7, -85.45, 'drawer'],
  [room(32), -6.2, .4, -83.3, 'pot'], [room(32), -.6, .15, -90.98, 'under'], [room(33), 4.73, 1.1, -95.4, 'books'],
  // In the open air.
  ['town', -4.1, .4, 7.3, 'bin'], ['town', 5.5, .34, 19.1, 'jar'], ['town', -34.7, .35, 39.7, 'pot'], ['town', -34.7, .34, 32.6, 'crate'], ['town', -34.7, .27, 25.35, 'bucket'],
  ['town', -34.7, .35, 5.7, 'bucket'], ['town', -5.05, .45, 33.5, 'pot'], ['town', -6.6, .9, 31.15, 'books'], ['town', -5.1, .3, 27.45, 'crate'], ['town', 7.5, .97, 27.72, 'shelf'],
  ['town', -27.95, .3, 45.1, 'jar'], ['town', -13.1, .4, -6.24, 'machine'], ['town', -1.54, .45, -78.1, 'pot'], ['town', -43, .4, -45.7, 'bucket'], ['town', -27.65, .4, -43.8, 'pot'],
  ['town', -20.92, .38, -43.75, 'crate'], ['town', 3.3, .5, -37.65, 'bin'], ['town', 3.3, .45, -44.57, 'crate'], ['town', 3.2, .4, -51.38, 'crate'], ['town', 25.6, -.1, -15.1, 'pot'],
  ['town', -10.1, .25, -63.35, 'bucket'], ['town', 4.1, .4, -68.85, 'crate'], ['town', 35.1, .2, -24.37, 'pot'], ['town', -27.7, .5, 59.38, 'pot'],
  ['town', -33.4, .18, -16.45, 'bench'], ['town', -22.4, .18, 17.7, 'bench'], ['town', 7.4, .18, -10.95, 'bench'], ['town', 16.7, .18, -18.6, 'bench'], ['town', -27.05, .18, -63.3, 'benchX'], ['town', 8.2, .18, 64.2, 'bench'],
  ['town', -52.1, 1.5, -31.4, 'lantern'], ['town', -56.1, 1.5, -34.6, 'lantern'],
].map((n, i) => n && { i, room: n[0], x: n[1], y: n[2], z: n[3], kind: n[4] === 'benchX' ? 'bench' : n[4], size: kinds[n[4]].size })

export const inRoom = id => nooks.filter(n => n?.room === (String(id).startsWith('door') ? id : 'town'))
// From the nearest side of the thing, on the floor.
export const gap = (n, p) => Math.hypot(Math.max(0, Math.abs(p.x - n.x) - n.size[0]), Math.max(0, Math.abs(p.z - n.z) - n.size[2]))
export const low = kind => kind === 'bench' || kind === 'under'
export const reach = 1.25
