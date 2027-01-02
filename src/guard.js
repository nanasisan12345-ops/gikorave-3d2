// What the keeper can do about somebody who disturbs the others, in numbers: for the town (worker/guard.js)
// and for the computer in the keeper's room (keep-watch.js).
const minute = 60000, hour = 60 * minute
export const day = 24 * hour
// In minutes; 0 is until it is lifted.
export const muteSpans = [10, 60, 1440, 0], banSpans = [60, 1440, 10080, 43200, 0]
// Whoever is sent out may come back after this. A page that was opened before there was any of this tries
// again by itself twice within a few seconds, and must not get in that way.
export const kickFor = minute
// A note for oneself, lines of the record, and how many can be stopped at the same time.
export const memoMost = 60, logMost = 300, marksMost = 200
// For how long a line to the internet still counts as that of somebody who was banned: it goes to others.
export const lineFor = 7 * day, linesMost = 5, devicesMost = 8
// Somebody who has just left can still be dealt with. Only in memory, and only for so long.
export const leftFor = hour, leftMost = 20
export const reportFor = day, reportsKept = 100

export const spanText = n => !n ? '解除するまで' : n < 60 ? n + '分' : n < 1440 ? n / 60 + '時間' : n / 1440 + '日'
// How long it still is, never less than it says.
export function restText(ms) {
  const n = Math.max(1, Math.ceil(ms / minute))
  return n < 60 ? n + '分' : n < 2880 ? Math.ceil(n / 60) + '時間' : Math.ceil(n / 1440) + '日'
}
// What whoever was turned away is told.
export const turnedAway = ({ act, rest }) => act === 'shut' ? '街はメンテナンス中です。' + (rest ? 'あと' + restText(rest) + 'で終わる予定です。' : '') : act === 'kick' ? '管理人が、あなたを退出させました。1分たつと、また入れます。'
  : rest ? '管理人が、あなたの入室を止めています。あと' + restText(rest) + 'で入れます。' : '管理人が、あなたの入室を止めています。'
