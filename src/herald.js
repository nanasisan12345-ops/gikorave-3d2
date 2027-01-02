// What the keeper can say to the whole town and do with it, in numbers: for the town (worker/herald.js), for
// the page of everybody (bulletin.js) and for the computer in the keeper's room (keep-town.js).
import { patterns } from './almanac.js'

const minute = 60000
// A notice in both languages, and for how many minutes whoever comes later still gets to see it.
export const noteKinds = ['plain', 'urgent'], noteSpans = [10, 60, 360, 1440], noteMost = 3, noteLimit = 120, noteLimitEn = 300
// What is new: how long a title and a line may be, how many lines, and how many changes to the list.
export const titleLimit = 60, titleLimitEn = 140, lineLimit = 120, lineLimitEn = 300, linesInNews = 8, newsMost = 60
// The weather and the hour of the town, in minutes; 0 is until it is taken back.
export const skySpans = [30, 60, 180, 720, 0]
// Fireworks over the sea: how many, and seconds until the first. One follows the other.
export const fireCounts = [1, 3, 8, 20], fireWaits = [30, 180, 600], fireGap = 8000, mixed = -1
// Closing for a while, in minutes. There is always an end, so that nobody can lock up the town for good.
export const shutWaits = [1, 5, 15], shutSpans = [30, 60, 180, 360]

export const fireEnd = fire => fire.at + (fire.shapes.length - 1) * fireGap + 13000
// The same shape of answer as the fireworks of every evening (almanac.js), for those the keeper lets off.
export function volley(now, fire) {
  if (!fire?.shapes?.length || !Number.isFinite(now) || now < fire.at - 40000 || now > fireEnd(fire)) return null
  const k = Math.min(fire.shapes.length - 1, Math.max(0, Math.floor((now - fire.at) / fireGap))), shape = fire.shapes[k]
  // Nine apart, so that the round ones are not all of the same kind.
  return { n: 1e7 + Math.floor(fire.at / 1000) % 1e6 * 200 + k * 9, t: (now - fire.at - k * fireGap) / 1000, shape, pattern: patterns[shape] }
}
// What there is to see over the sea when both are due: the one that is burning, else the keeper's.
const bursting = e => !!e && e.t >= 0 && e.t <= 7.5
export const either = (usual, own) => own && usual ? bursting(usual) && !bursting(own) ? usual : own : own ?? usual
