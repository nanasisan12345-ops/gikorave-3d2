// Who hears a message meant for one place only. Shared by the page and the Worker.
// Outdoors this follows the zones of the town, except that the north street and the school
// yard are one place although the arcade's zone reaches into them, and that the south street is
// a place of its own, and so is the garden of the hotel.
import { isHotel } from './hotel-plan.js'
export const sayLimit = 160
const names = {
  street: '開発局通り', plaza: '噴水広場', north: '北通り・学校', south: '南通り', stairs: '高台の階段', hill: '高台',
  sea: '海岸・ギコシーサイド', club: 'Neon Club', arcade: '西の商店街', jinja: '神社のまわり', island: '灯台の島', hotel: 'ギコシーサイドホテル',
}
export const areaOf = (room, x, z) =>
  (room === 'plaza' || room === 'arcade') && z < -31 && x < 10 ? 'north' : room === 'street' && z > 46 ? 'south' : room === 'sea' && isHotel(x, z) ? 'hotel' : room
export const areaName = (area) => names[area]
// The same for somebody known to the server, which may not have a position yet.
export const placeOf = (m) => m.room && areaOf(m.room, m.pose?.x, m.pose?.z)
