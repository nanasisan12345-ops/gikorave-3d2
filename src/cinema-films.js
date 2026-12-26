// What 星空シネマ shows. Every film stays on YouTube, on the channel of its makers or of the
// festival that presents it, and is only ever played by the official player: nothing is
// downloaded or kept here. On 2026-12-26 each one was checked for embedding, for playing in
// Japan and for having no age limit.
// Three films a day, one after the other, at the same minutes of every hour. Everybody works out the same
// programme from the date, so whoever comes late sees the scene the others see.
const film = (id, title, original, by, long, art, note = 'せりふなし') => ({ id, title, original, by, long, art, note })
const ja = '日本語字幕'

// Three lists, so that a day has something warm, something wide and something funny.
export const lists = [
  [
    film('35i4zTky9pI', '見つけた恋', 'Lost & Found', 'Short of the Week', 459, 'heart'),
    film('kQjtK32mGJQ', 'おなじ色', 'Alike', 'Pepe School Land', 481, 'music'),
    film('3XA0bB79oGc', 'おくりもの', 'The Present', 'Filmakademie Baden-Württemberg', 259, 'paw', 'せりふ少なめ'),
    film('qEaoaRpRRzo', '雨のあと', 'After the Rain', 'Omeleto', 535, 'paw'),
    film('5L4DQfVIcdg', 'コインロケット', 'Coin Operated', 'Two Ghosts', 315, 'space'),
    film('YDXOioU_OKM', 'つくる人', 'The Maker', 'Zealous Creative', 330, 'music'),
    film('LOMbySJTKpg', 'ゼロ', 'Zero', 'Zealous Creative', 752, 'heart', ja),
    film('SzZmWRBjSAQ', 'おめでとう、ありがとう。', 'おめでとう、ありがとう。', '映画脳 filmo cerbo', 368, 'leaf', '日本の作品'),
    film('rDIhk-uEImg', '凧', 'The Kite', 'Short of the Week', 792, 'leaf'),
    film('rU8H5T8zZZM', 'こころのままに', 'Follow Your Heart', 'Omeleto', 441, 'heart'),
  ],
  [
    film('uWCGK4nneeU', '海をつくる人', 'The OceanMaker', 'DUST', 569, 'sea'),
    film('WhWc3b3KhnY', '春', 'Spring', 'Blender Studio', 464, 'leaf'),
    film('eRsGyueVLvQ', 'シンテル', 'Sintel', 'Blender', 888, 'moon', ja),
    film('aa20c4RZm08', '動かすもの', 'What Makes Them Tick', 'DUST', 402, 'robot'),
    film('ugPJi8kMK8Q', '北から来たくま', 'Migrants', 'Short of the Week', 503, 'sea'),
    film('R6MlUcmOul8', '鋼の涙', 'Tears of Steel', 'Blender', 734, 'robot', ja),
    film('hMrtfAykFDs', '星と星のあいだ', 'Space Between Stars', 'DUST', 597, 'space'),
    film('mN0zPOpADL4', '理髪店の潜入捜査', 'Agent 327: Operation Barbershop', 'Blender Studio', 232, 'moon', ja),
    film('PVGeM40dABA', 'コーヒーラン', 'Coffee Run', 'Blender Studio', 185, 'food'),
    film('Zh3Yz3PiXZw', '2たす2は？', 'Alternative Math', 'Ideaman', 547, 'music', ja),
  ],
  [
    film('cSGZyRBpMBE', '宇宙の宅配便', 'Johnny Express', 'Alfred Imageworks', 327, 'space', 'せりふ少なめ'),
    film('38y_1EWIE9I', 'クッキーをめぐって', 'Snack Attack', 'Eduardo Verastegui', 281, 'food', 'せりふ少なめ'),
    film('dNJdJIwCF_Y', 'できたてワカモレ', 'Fresh Guacamole', 'PES', 101, 'food'),
    film('GTUruS-lnEo', '病院へ行こう', "Off to the Vet (Simon's Cat)", "Simon's Cat", 771, 'paw', 'せりふ少なめ'),
    film('uhQu4HqT7y8', 'たこの恋', 'Oktapodi', 'GOBELINS Paris', 144, 'sea'),
    film('aqz-KE-bpKQ', '大きなうさぎのバニー', 'Big Buck Bunny', 'Blender', 635, 'paw'),
    film('4I_H11VjNjg', 'おそうじ完了', 'Clean Cut', 'DUST', 280, 'robot', 'せりふ少なめ'),
    film('MXaKWm0vj8o', 'フレンチロースト', 'French Roast', 'Premium Films', 477, 'food', 'せりふ少なめ'),
    film('u9lj-c29dxI', '飛んでみよう！', 'Wing It!', 'Blender Studio', 238, 'space', 'せりふ少なめ'),
    film('qBjLW5_dGAM', '西部のスパゲッティ', 'Western Spaghetti', 'PES', 101, 'food'),
  ],
]
export const films = lists.flat()
// Shown in the place of a film that YouTube no longer plays.
export const spares = [
  film('9JBNmGlEdLY', 'たまごの反乱', 'Scrambled', 'CGMeetup', 388, 'food'),
  film('JQgy1f-78As', 'ねこと、が', 'Cat and Moth', 'CGMeetup', 440, 'paw'),
  film('2REkk9SCRn0', 'ときめき', 'In a Heartbeat', 'In a Heartbeat', 246, 'heart'),
  film('SkVqJ1SGeL0', 'ラマと柵とペンギン', 'Caminandes 3: Llamigos', 'Blender', 150, 'leaf'),
  film('0-aaUwiacxY', 'ロボと海辺のくじら', 'Lobo', 'Premium Films', 382, 'robot'),
  film('EWEl8-PHhMI', 'ふしぎなサンドイッチ', 'Submarine Sandwich', 'PES', 115, 'food'),
]

// The clock of the town; main.js puts the shared one here.
export const clock = { now: () => Date.now() }
export const minute = 60000, hour = 60 * minute
const mod = (a, n) => ((a % n) + n) % n
// Days change at midnight in Japan, for everybody.
export const dayOf = now => Math.floor((now + 9 * hour) / (24 * hour))
// Ten days of three new films. In the next ten days the same films meet in other company.
export function bill(day) {
  const n = lists[0].length, at = mod(day, n), round = Math.floor(day / n)
  return lists.map((list, k) => list[mod(at + k * round, n)])
}
// When they begin: minutes past every hour, always on a multiple of five, with at least half a
// minute to change seats. The three take turns as long as another one ends within the hour.
const tables = new Map()
export function slots(day) {
  if (tables.has(day)) return tables.get(day)
  const today = bill(day), list = []
  for (let m = 0, k = 0; m < 60;) {
    const next = [0, 1, 2].map(j => (k + j) % 3).find(j => m * 60 + today[j].long + 30 <= 3600)
    if (next == null) break
    list.push({ m, k: next })
    m = Math.ceil((m * 60 + today[next].long + 30) / 300) * 5
    k = (next + 1) % 3
  }
  tables.set(day, list)
  return list
}
export const minutesOf = (day, k) => slots(day).filter(s => s.k === k).map(s => String(s.m).padStart(2, '0')).join('・')
// broken: ids that did not play here. The next spare takes the place, the same one for everybody.
export function stand(item, broken, day = 0, slot = 0) {
  if (!broken?.has(item.id)) return item
  for (let i = 0; i < spares.length; i++) {
    const other = spares[mod(day * 3 + slot + i, spares.length)]
    if (!broken.has(other.id)) return other
  }
  return null
}
// Everything a screen, a board or the player needs to know at a moment.
export function programme(now, broken) {
  const top = Math.floor(now / hour) * hour, past = (now - top) / minute, day = dayOf(top), list = slots(day)
  const i = list.findLastIndex(s => past >= s.m), from = top + list[i].m * minute, slot = list[i].k, last = i + 1 >= list.length
  const next = last ? top + hour : top + list[i + 1].m * minute, day2 = dayOf(next), slot2 = last ? slots(day2)[0].k : list[i + 1].k
  const on = stand(bill(day)[slot], broken, day, slot)
  return {
    slot, from, film: on, at: (now - from) / 1000, playing: !!on && now < Math.min(next, from + on.long * 1000),
    next: { slot: slot2, from: next, film: stand(bill(day2)[slot2], broken, day2, slot2), wait: (next - now) / 1000 },
  }
}
export const clockText = ms => new Date(ms + 9 * hour).toISOString().slice(11, 16)
export const spell = s => { const t = Math.max(0, Math.ceil(s)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }
export const lengthText = f => Math.max(1, Math.round(f.long / 60)) + '分'
