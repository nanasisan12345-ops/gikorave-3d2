import { areaOf } from './chat-area.js'
import { fromWire, wharf } from './town.js'

// Only explicit room bindings open channels. The indoor ids follow world.doors,
// or room-list.js from door60 on,
// and are checked against the actual map in the town tests.
export const channelCounts = {
  高台: 2, 噴水広場: 3, 'ラヂヲ局 第1スタジオ': 2, 'ラヂヲ局 第2スタジオ BEAT GIKO': 1,
  'ラヂヲ局 第3スタジオ G-SQUID': 3, BARギコ: 3, 'BARギコ 下階': 1, 神社: 4, 開発局: 3, 宴会場: 3,
  '地下街 居酒屋 名無し': 3, サイロ: 2, バー: 2, 秘密のバー: 2, 四畳半: 2, 屋根裏: 2,
  井戸A: 1, 囲炉裏: 1, '学校 パソコンルーム': 1, コンビニ: 1, 電車: 1, ハッカーのアジト: 1,
  吉野家: 1, 忘れられた開発局: 1, 灯台: 1, ギコシーサイド: 1, カラオケボックス: 2,
}
export const venues = [
  { id: 'hill', name: '高台' },
  { id: 'plaza', name: '噴水広場' },
  { id: 'sea', name: 'ギコシーサイド' },
  { id: 'island', name: '灯台' },
  { id: 'door62', name: '開発局', door: '開発局' },
  { id: 'door17', name: 'ラヂヲ局 第1スタジオ', door: 'ラヂヲ局' },
  // Two microphones for a duet, out of the loudspeakers: music, which is left as it is.
  { id: 'door90', name: 'カラオケボックス', door: 'カラオケボックス', speakers: true },
].map((v) => ({ ...v, channels: channelCounts[v.name] }))
export const venue = (id) => venues.find((v) => v.id === id)
// Pictures are resting for now: they need more of the free relay than the town has, and nobody can look
// after what is shown. Everything for them is still there; `true` brings them back, here and in the Worker.
export const videoAllowed = false
export const viewerLimit = (video) => video ? 5 : 20
export const audioRate = 64000
export const videoRate = 640000
// A broadcast is as loud in every corner of its place as beside whoever speaks, and from no side: a
// voice that comes nearer, or sits in one ear, is unpleasant. A room is one place. In the open it
// ends where the square or the quay does.
const areaNames = { plaza: '噴水広場', north: '北通り', harbor: 'ギコシーサイド', beach: '浜', hotel: 'ホテルのまわり' }
export function streamArea(room, { x, z }) {
  const area = areaOf(room, x, z)
  return area === 'sea' ? x < wharf.shore ? 'beach' : 'harbor' : area
}
export const streamAreaName = (room, p) => areaNames[streamArea(room, p)] ?? venue(room)?.name
// A step over the edge and back does not cost the connection: it is only silent out there.
export const edge = 3
const steps = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
const around = (room, p, margin) => (margin ? steps : steps.slice(0, 1)).map(([x, z]) => streamArea(room, { x: p.x + x * margin, z: p.z + z * margin }))
export const hears = (room, host, ear, margin = 0) => around(room, ear, margin).includes(streamArea(room, host))
// For the server, which knows both only from a moment ago.
export function mayHear(room, host, ear) {
  const at = p => around(room, fromWire({ ...p, room }), edge + 2), places = at(host)
  return at(ear).some(a => places.includes(a))
}
