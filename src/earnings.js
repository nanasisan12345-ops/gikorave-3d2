// What a visitor can earn by playing and working, and how often on one day. A day begins
// at midnight in Japan. Amounts and limits that may be tuned are all here.
// `most` is the best one result can bring; the town server pays nothing above it.
import { targets } from './den-plan.js'
export const works = {
  shogi: { name: '将棋でNPCに勝つ', pay: '5〜20', most: 20, times: 3 },
  othello: { name: 'オセロでNPCに勝つ', pay: '5〜15', most: 15, times: 3 },
  darts: { name: 'バー774のダーツ', pay: '3〜15', most: 15, times: 3 },
  beat: { name: '音ゲー「GIKO BEAT」', pay: '3〜15', most: 15, times: 3 },
  hurdles: { name: 'ハードルを全部跳ぶ', pay: '5〜10', most: 10, times: 3 },
  karaoke: { name: 'カラオケで手拍子', pay: '3〜10', most: 10, times: 3 },
  shooting: { name: '射的で景品を倒す', pay: '2〜10', most: 10, times: 2 },
  scooping: { name: 'スーパーボールすくい', pay: '1〜10', most: 10, times: 2 },
  helping: { name: 'お店の手伝い', pay: '3〜10', most: 10, times: 3 },
  piano: { name: '桟橋のストリートピアノ', pay: '2〜15', most: 15, times: 3 },
  // Paid by the town itself when a game ends there; a page cannot report these.
  daihinmin: { name: '大貧民で2位まで', pay: '4〜12', most: 12, times: 3, town: true },
  uno: { name: 'UNOで2位まで', pay: '4〜12', most: 12, times: 3, town: true },
  nekojara: { name: 'ネコジャラで上がる', pay: '8〜10', most: 10, times: 3, town: true },
  bowling: { name: 'しおさいボウル', pay: '2〜15', most: 15, times: 3, town: true },
  // Paid by its own action, which also hands out a file.
  crack: { name: 'アジトのハッキング', pay: '4〜12', most: 12, times: 3, town: true },
}
// What brings medals for the game hall instead, given by the town at the end of a match.
export const medalWorks = { nekomatch: { name: 'ネコジャラの順位', each: [40, 20, 10, 5], times: 3 } }
export const medals = { nekomatch: ({ place, n, rounds }) => n === 4 && [1, 2, 3, 4].includes(rounds) ? (medalWorks.nekomatch.each[place] ?? 0) * rounds : 0 }
// More for the winner the more there were at the table.
const cards = ({ place, n }) => n >= 4 && n <= 8 ? [n + 4, 4][place] ?? 0 : 0
export const today = (now = Date.now()) => new Date(now + 9 * 3600000).toISOString().slice(0, 10)
export const amount = {
  // Stronger opponents pay more.
  shogi: level => [5, 10, 20][level] ?? 20,
  othello: level => [5, 10, 15][level] ?? 15,
  // Points of eight rounds alone, or a game won against the barman.
  darts: ({ points, won, level }) => won ? [5, 10, 15][level] ?? 0 : points >= 600 ? 10 : points >= 450 ? 6 : points >= 300 ? 3 : 0,
  // Harder charts pay more; a song without a single miss a little on top.
  beat: ({ rank, level, full }) => { const n = { S: 6, A: 5, B: 4, C: 3 }[rank] ?? 0; return n && n + level * 3 + (full ? 3 : 0) },
  hurdles: ({ clear, met, nice }) => met < 6 || clear < met ? 0 : nice === met ? 10 : 5,
  karaoke: points => points >= 90 ? 10 : points >= 70 ? 6 : points >= 40 ? 3 : 0,
  shooting: hits => Math.min(10, hits * 2),
  scooping: balls => Math.min(10, balls),
  helping: right => [0, 3, 6, 10][right] ?? 0,
  daihinmin: cards, uno: cards,
  // Ten frames, or three; with closed gutters it is practice.
  bowling: ({ score, length, bumpers }) => { const n = length === 10 ? [60, 100, 130, 160, 200].filter(v => score >= v).length : score >= 60 ? 2 : score >= 25 ? 1 : 0, pay = [0, 3, 6, 9, 12, 15][n]; return bumpers ? Math.min(3, pay) : length === 10 ? pay : [0, 2, 5][n] },
  crack: level => targets[level]?.pay ?? 0,
  // A little more with a リーチ, because the hand can no longer be changed after it.
  nekojara: ({ place, n, reach }) => place === 0 && n === 4 ? 8 + (reach === true ? 2 : 0) : 0,
  // Eight phrases a piece: who stays to listen gives a little, and more for every good ending.
  piano: ({ heard, nice }) => heard < 3 || !(nice <= heard) ? 0 : Math.floor(heard / 2) + nice + (nice === 8 ? 3 : 0),
}
const counts = (wallet, now) => {
  const { date, done } = wallet.days
  return date === today(now) && done && typeof done === 'object' ? done : {}
}
export function left(wallet, work, now) {
  const n = counts(wallet, now)[work]
  return Math.max(0, (works[work] ?? medalWorks[work]).times - (Number.isSafeInteger(n) && n > 0 ? n : 0))
}
// Pays for one result. Nothing earned does not use up a turn of the day.
export function pay(wallet, work, result, now) {
  const poi = amount[work](result), rest = left(wallet, work, now)
  if (!Number.isSafeInteger(poi) || poi <= 0 || poi > works[work].most) return { poi: 0, left: rest }
  if (!rest) return { poi: 0, left: 0, full: true }
  wallet.keep('days', { date: today(now), done: { ...counts(wallet, now), [work]: works[work].times - rest + 1 } })
  return { poi: wallet.earn(poi), left: rest - 1 }
}
export function payMedals(wallet, work, result, now) {
  const many = medals[work](result), rest = left(wallet, work, now)
  if (!many) return { medals: 0, left: rest }
  if (!rest) return { medals: 0, left: 0, full: true }
  wallet.keep('days', { date: today(now), done: { ...counts(wallet, now), [work]: medalWorks[work].times - rest + 1 } })
  wallet.play(0, many)
  return { medals: many, left: rest - 1 }
}
export const words = r => r.off ? 'つながっていないので、ポイはもらえませんでした' : r.poi ? 'お礼に ' + r.poi + 'ポイもらった' + (r.left ? '（きょうはあと' + r.left + '回）' : '（きょうの分はここまで）') : r.full ? 'きょうの分のポイは、もうもらいました' : ''
