import { japanTime, localPeriod } from './daycycle.js'

// IDs travel with the reservation, so a listener's preview clock never
// changes the pianist's piece. Dawn uses the daytime arrangement.
export const pieces = {
  day:   {title:'昼のギコシーサイド', bpm:96, beats:4, bars:32},
  dusk:  {title:'夕凪のギコシーサイド', bpm:72, beats:3, bars:32},
  night: {title:'夜のギコシーサイド', bpm:60, beats:3, bars:32},
}
export function trackFor(mode) {
  return mode===0?'night':mode===1?'dusk':'day'
}
export function pieceAt(start,track) {
  return typeof track==='string' && Object.hasOwn(pieces,track)
    ? track : trackFor(localPeriod(japanTime(start).hour))
}
export function duration({start,track}) {
  const p=pieces[pieceAt(start,track)]
  return p.bars*p.beats*60000/p.bpm
}
export const samples=['A2','C3','Ds3','Fs3','A3','C4','Ds4','Fs4','A4','C5','Ds5','Fs5','A5']
