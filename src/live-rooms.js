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
  // Two microphones for a duet. They come out of the loudspeakers, as loud in every corner.
  { id: 'door90', name: 'カラオケボックス', door: 'カラオケボックス', speakers: true },
].map((v) => ({ ...v, channels: channelCounts[v.name] }))
export const venue = (id) => venues.find((v) => v.id === id)
// Pictures are resting for now: they need more of the free relay than the town has, and nobody can look
// after what is shown. Everything for them is still there; `true` brings them back, here and in the Worker.
export const videoAllowed = false
export const viewerLimit = (video) => video ? 5 : 20
export const audioRate = 64000
export const videoRate = 640000
export const listenRadius = 10
export const leaveRadius = 14

// A smoothstep to silence, with a quiet buffer beyond it before disconnecting.
export function acoustics(dx, dz, cameraRight, blocked, count = 1) {
  const distance = Math.hypot(dx, dz)
  const t = Math.max(0, Math.min(1, (distance - 2) / 10))
  const gain = (1 - t * t * (3 - 2 * t)) * (blocked ? 0.32 : 1) / Math.sqrt(Math.max(1, count))
  const pan = Math.max(-1, Math.min(1, (dx * cameraRight.x + dz * cameraRight.z) / Math.max(2, distance)))
  return { gain, pan, cutoff: blocked ? 1150 : 18000 }
}
