// Fish on skewers round the fire of the hearth room: which ones can be grilled, how fast each side
// browns, and what comes out of it. The town server decides with these rules; no drawing here.
import { fish, fishOf } from './fish.js'

export const hearthRoom = 'door60'
// Twelve skewers stand in the ash, one before each cushion: three on every side of the fire.
export const places = 12
export const placeAt = i => {
  const a = Math.floor(i / 3) * Math.PI / 2, across = (i % 3 - 1) * .4, out = 1
  return { x: out * Math.sin(a) + across * Math.cos(a), z: out * Math.cos(a) - across * Math.sin(a), dir: a }
}
export const atHearth = p => !!p && p.room === hearthRoom && !p.swim && Math.hypot(p.x, p.z + 90) < 3.7

// What nobody grills, and why.
const never = {
  fugu: '毒があるから、しろうとが焼いてはいけない',
  butterfly: 'きれいすぎて、焼く気になれない',
  seahorse: '目が合った。焼くのはやめておこう',
}
export const refusal = id => never[id] ?? ''
// Longer ones do not stand by the fire in one piece: a slice of them does.
const cutOver = 40, whole = ['ika']
export const isCut = f => f.id === 'tako' || f.cm > cutOver && !whole.includes(f.id)
// One fish makes so many helpings for the others round the fire.
export const helpings = f => isCut(f) ? Math.max(3, Math.min(6, Math.round(f.cm / 15))) : f.cm > 25 ? 3 : 2

// Seconds one side has to look at the fire. The side turned away warms through a little as well.
export const sideTime = f => isCut(f) ? 13.5 : f.id === 'ika' ? 10 : 8.5 + Math.min(f.cm, cutOver) * .15
const away = .1
export const heat = (r, now) => {
  const t = Math.max(0, now - r.at) / 1000 / sideTime(r)
  return r.v.map((v, i) => v + t * (i === r.face ? 1 : away))
}
export const limits = { raw: .7, good: .88, brown: 1.35, burnt: 1.7 }
export const stage = v => v < .35 ? 0 : v < limits.raw ? 1 : v < limits.good ? 2 : v < limits.brown ? 3 : v < limits.burnt ? 4 : 5
// null: still raw inside. 0 burnt, 1 good, 2 perfect.
export const grade = ([a, b]) => Math.max(a, b) >= limits.burnt ? 0 : Math.min(a, b) < limits.raw ? null : [a, b].every(v => v >= limits.good && v < limits.brown) ? 2 : 1
export const gradeNames = ['まっ黒こげ', 'こんがり', '極上の焼きかげん']
// Forgotten by the fire: after this long there is nothing left of it to look at.
export const forgotten = 180000

// A warm meal helps with the next fishing: for so many minutes they bite sooner.
export const fedFor = (f, g) => g ? ((g === 2 ? 10 : 5) + (fishOf(f.id).base >= 9 ? 5 : 0)) * 60000 : 0
export const fedMost = 30 * 60000
// What is in the hand afterwards.
export const dishOf = (f, g) => g ? isCut(f) ? 'yakimi' : 'yaki' : 'koge'
export const nameOf = f => fishOf(f.id).name + (isCut(f) ? f.id === 'tako' ? 'の足の串焼き' : 'の切り身の串焼き' : 'の串焼き')

// What the others see of it, in numbers only.
export const outside = r => ({ f: fish.findIndex(o => o.id === r.id), cm: r.cm, at: r.at, face: r.face, v: r.v.map(v => Math.round(v * 1000) / 1000), s: r.s })
export const readRoast = o => o && fish[o.f] ? { id: fish[o.f].id, cm: o.cm, at: o.at, face: o.face, v: o.v, s: o.s } : null

const says = {
  iwashi: 'あぶらがじゅわっと。頭から、しっぽまで', aji: '身がふっくら。やっぱりアジはこれ', saba: '皮がぱりぱり。ごはんがほしい', kisu: '白い身が、ほろりとほどける', bera: '見た目は派手でも、味はやさしい',
  kasago: 'ほおの身まで、おいしい', mebaru: 'ほくほくの白身。しみじみ、うまい', hagi: '身がしまって、かむほど甘い', karei: 'ひれのふちが、かりっと香ばしい', tako: 'かむほど味がしみ出す', tachi: '銀の皮がぷちっとはじけて、中はとろり',
  ika: 'しょうゆがほしくなる、いい匂い', kurodai: '磯の香りが、ふわっと', suzuki: '皮がぱりっ、身はふわっ', hirame: 'なんてぜいたくな串焼き', madai: 'めでたい味がする', buri: 'あぶらが火に落ちて、いい音', kue: '一生に一度の味かもしれない',
}
export const tasteOf = (id, g) => g === 2 ? says[id] ?? 'おいしい' : g ? 'こうばしくて、おいしい' : 'にがい……。でも、これも思い出'
