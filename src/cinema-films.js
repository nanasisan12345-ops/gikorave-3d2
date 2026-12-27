// What the five rooms of 星空シネマ show. Every film stays on YouTube, on the channel of its makers
// or of the festival that presents it, and is only ever played by the official player: nothing is
// downloaded or kept here. In December 2026 each one was checked for embedding, for playing in
// Japan and for having no age limit.
// Three films a day in every room, one after the other, at the same minutes of every hour. Everybody works
// out the same programme from the date, so whoever comes late sees the scene the others see.
const film = (id, title, original, by, long, art, note = 'せりふなし') => ({ id, title, original, by, long, art, note })
const ja = '日本語字幕', own = '日本語'

// The order within a room is not free: any three neighbours of one day fill an hour without
// running over (tests/cinema.test.js). `late`: how many minutes past the hour a room opens its round.
export const houses = [
  { key: 'star', name: '星の劇場', genre: '感動・ドラマ', late: 0, films: [
    film('k6kCwj0Sk4s', 'きつねとねずみ', 'The Short Story of a Fox and a Mouse', 'ESMA Movies', 381, 'paw'),
    film('35i4zTky9pI', '見つけた恋', 'Lost & Found', 'Short of the Week', 459, 'heart'),
    film('rU8H5T8zZZM', 'こころのままに', 'Follow Your Heart', 'Omeleto', 441, 'heart'),
    film('ugPJi8kMK8Q', '北から来たくま', 'Migrants', 'Short of the Week', 503, 'sea'),
    film('3XA0bB79oGc', 'おくりもの', 'The Present', 'Filmakademie Baden-Württemberg', 259, 'paw', 'せりふ少なめ'),
    film('RtU8nBnpFVE', 'つばさ', 'Wings', 'Gothfrog', 352, 'bird'),
    film('5qKYrajRNwo', 'かご', 'Tokri', 'Short of the Week', 854, 'leaf'),
    film('5L4DQfVIcdg', 'コインロケット', 'Coin Operated', 'Two Ghosts', 315, 'space'),
    film('efGqe1j3RNk', 'ねじまき', 'WiNDUP', 'Unity', 595, 'clock'),
    film('2GbxFIVQv8c', '静かな子', 'The Silent Child', 'NITV Shorts', 1204, 'heart', ja),
    film('XoAdwRk7ANo', '虹のはなし', 'About Rainbows', 'GOBELINS Paris', 425, 'sun'),
    film('RXLsZxV0q6g', '静かな部屋で', 'In A Quiet Room', 'Compact Deli', 704, 'door', ja),
    film('YDXOioU_OKM', 'つくる人', 'The Maker', 'Zealous Creative', 330, 'music'),
    film('LOMbySJTKpg', 'ゼロ', 'Zero', 'Zealous Creative', 752, 'heart', ja),
    film('4c1YY7G-wHE', '春分', 'Equinox', 'ESMA Movies', 368, 'leaf'),
    film('O515YeHQhYE', 'ニコロ', 'Niccolo', 'GOBELINS Paris', 336, 'heart'),
    film('qEaoaRpRRzo', '雨のあと', 'After the Rain', 'Omeleto', 535, 'paw'),
    film('kQjtK32mGJQ', 'おなじ色', 'Alike', 'Pepe School Land', 481, 'music'),
    film('X0hyTmlsBUI', 'おりがみ', 'Origami', 'Kei Kanamori', 175, 'bird'),
    film('CUNqgmWPEWE', 'さんご', 'Corail', 'ESMA Movies', 387, 'sea'),
    film('rDIhk-uEImg', '凧', 'The Kite', 'Short of the Week', 792, 'leaf'),
    film('p0TfK3W5hFw', '貝がら', 'Coquille', 'ESMA Movies', 361, 'sea'),
  ] },
  { key: 'orbit', name: 'オービット', genre: 'SF・冒険', late: 5, films: [
    film('uWCGK4nneeU', '海をつくる人', 'The OceanMaker', 'DUST', 569, 'sea'),
    film('mN0zPOpADL4', '理髪店の潜入捜査', 'Agent 327: Operation Barbershop', 'Blender Studio', 232, 'moon', ja),
    film('aa20c4RZm08', '動かすもの', 'What Makes Them Tick', 'DUST', 402, 'robot'),
    film('PbvDZX_YaMo', '元・宇宙人', 'Ex. E.T.', 'TheCGBros', 505, 'planet'),
    film('zIpf5nzUrn0', 'ダンス★ダンス★エボリューション', 'Dance ★ Dance ★ Evolution', 'GOBELINS Paris', 476, 'music', ja),
    film('eRsGyueVLvQ', 'シンテル', 'Sintel', 'Blender', 888, 'moon', ja),
    film('pdeKOxxi1Bc', '創世', 'Genesis', 'CGMeetup', 517, 'planet'),
    film('WhWc3b3KhnY', '春', 'Spring', 'Blender Studio', 464, 'leaf'),
    film('t8LD0iUYv80', '光より速く', 'FTL', 'DUST', 883, 'space', ja),
    film('nTpR1QayngU', '未知の惑星', 'Planet Unknown', 'Shawn Wang', 555, 'planet'),
    film('hMrtfAykFDs', '星と星のあいだ', 'Space Between Stars', 'DUST', 597, 'space'),
    film('R6MlUcmOul8', '鋼の涙', 'Tears of Steel', 'Blender', 734, 'robot', ja),
    film('nU7UGxCGpGQ', '白いうさぎ', 'White Hare', 'TheCGBros', 1135, 'paw'),
    film('XbGd0-vqBEo', '抹茶の山', 'Matcha Mountain', 'GOBELINS Paris', 354, 'leaf'),
    film('Ehjl0cFRAKA', '夜明け', 'Dawn', 'ESMA Movies', 326, 'sun'),
    film('vDjcWlCT8rg', '継ぎ目', 'Seam', 'DUST', 1137, 'robot', ja),
    film('1BIkCm43JwM', 'ノーエー', 'No-A', 'DUST', 287, 'robot'),
    film('aQoq6-cpyp8', 'だいじな部品', 'Critical Component', 'DUST', 389, 'bolt'),
  ] },
  { key: 'sofa', name: 'ソファシアター', genre: 'コメディ', late: 10, films: [
    film('Zh3Yz3PiXZw', '2たす2は？', 'Alternative Math', 'Ideaman', 547, 'music', ja),
    film('dNJdJIwCF_Y', 'できたてワカモレ', 'Fresh Guacamole', 'PES', 101, 'food'),
    film('zON0wDD7VJY', '願いをかなえる係', 'The Wishgranter', 'CGMeetup', 288, 'heart'),
    film('u9lj-c29dxI', '飛んでみよう！', 'Wing It!', 'Blender Studio', 238, 'space', 'せりふ少なめ'),
    film('q8HpPiUd850', '湖の怪物', 'Creature From the Lake', 'CGMeetup', 310, 'sea'),
    film('ikpiT3d6DgU', 'しっぽがない', 'Tailless', 'ESMA Movies', 368, 'paw'),
    film('MXaKWm0vj8o', 'フレンチロースト', 'French Roast', 'Premium Films', 477, 'food', 'せりふ少なめ'),
    film('R98zvsAu6dA', '日焼け止め', 'Indice 50', 'CGMeetup', 351, 'sun'),
    film('qBjLW5_dGAM', '西部のスパゲッティ', 'Western Spaghetti', 'PES', 101, 'food'),
    film('u7ZOiaYwq40', '庭の小人の逆襲', 'Forever', 'École des Nouvelles Images', 388, 'leaf'),
    film('aqz-KE-bpKQ', '大きなうさぎのバニー', 'Big Buck Bunny', 'Blender', 635, 'paw'),
    film('4I_H11VjNjg', 'おそうじ完了', 'Clean Cut', 'DUST', 280, 'robot', 'せりふ少なめ'),
    film('GTUruS-lnEo', '病院へ行こう', 'Off to the Vet (Simon\'s Cat)', 'Simon\'s Cat', 771, 'paw', 'せりふ少なめ'),
    film('WM29lLkgmoc', '原子力にわとり', 'Atomic Chicken', 'École des Nouvelles Images', 305, 'bird'),
    film('38y_1EWIE9I', 'クッキーをめぐって', 'Snack Attack', 'Eduardo Verastegui', 281, 'food', 'せりふ少なめ'),
    film('C__fp8UeA2Q', 'パンの赤ちゃん', 'パンの赤ちゃん', 'CHOCOLATE ANIMATIONS', 244, 'food', own),
    film('CIKEdG4mZxI', 'コースの外', 'Hors Piste', 'École des Nouvelles Images', 355, 'leaf'),
    film('cSGZyRBpMBE', '宇宙の宅配便', 'Johnny Express', 'Alfred Imageworks', 327, 'space', 'せりふ少なめ'),
    film('hv9c_HuK9Gg', '死神の失敗', 'Dji. Death Fails', 'TheCGBros', 239, 'candle'),
    film('9eg-tXpYluE', 'クワッ！', 'Quack !', 'ESMA Movies', 392, 'bird'),
    film('QgEdtbqjPPU', 'フラミンゴ警報', 'Code Rose', 'École des Nouvelles Images', 308, 'bird'),
    film('d-lMflQsN9M', 'ドカン！', 'BOOM', 'École des Nouvelles Images', 401, 'bolt'),
    film('JkMCMlVdUT8', '氷と唐辛子', 'Ice Pepper', 'CGMeetup', 386, 'food'),
    film('PVGeM40dABA', 'コーヒーラン', 'Coffee Run', 'Blender Studio', 185, 'food'),
    film('4nU_QcjVu9A', '猛暑', 'Heatwave', 'Short of the Week', 434, 'sun'),
    film('uhQu4HqT7y8', 'たこの恋', 'Oktapodi', 'GOBELINS Paris', 144, 'sea'),
    film('BnlQ7bVUDjc', 'きつい、まゆ', 'Sweet Cocoon', 'CGMeetup', 358, 'leaf'),
  ] },
  { key: 'yunagi', name: '名画座 ゆうなぎ', genre: '日本の作品', late: 15, films: [
    film('M6rb6kknj3A', '就活狂想曲', '就活狂想曲', 'youmahotube', 447, 'letter', own),
    film('tIAkRnvEOU4', 'バリアフルライフ', 'バリアフルライフ', '立川市動画チャンネル', 1301, 'sun', own),
    film('JCh5_-Sme9A', '彼方の声', '彼方の声', 'Short Shorts Film Festival & Asia', 1316, 'music', own),
    film('KfrwOGYp1Ic', '鯨を夢む', '鯨を夢む', 'Shuzuku', 506, 'sea', own),
    film('_NJlOMojqn4', 'The Supermission', 'The Supermission', 'ホッピーチャンネル', 729, 'letter', own),
    film('9CwgjP_8CIk', '忘れたフリをして', '忘れたフリをして', '船場センタービル', 802, 'clock', own),
    film('EtO-iZ7hesc', 'いただきます', 'いただきます', '短編映画「いただきます」', 1500, 'food', own),
    film('LkEA2DGgB60', '狐の嫁入り（ムスビノホコラ）', '狐の嫁入り（ムスビノホコラ）', 'ムスビノホコラ', 835, 'lantern', own),
    film('Jz5YaeF9-z8', 'おうち旅めしのススメ。', 'おうち旅めしのススメ。', 'T山TV', 249, 'glass', own),
    film('GADHXM1YVQI', '願いのカクテル', '願いのカクテル', 'ホッピーチャンネル', 1059, 'glass', own),
    film('E-uxHGaxbzk', 'The IZAKAYA DIALOGUE', 'The IZAKAYA DIALOGUE', 'ホッピーチャンネル', 1512, 'lantern', own),
    film('CSO0uylMaI8', 'なんか、アツい夏。', 'なんか、アツい夏。', 'Deep Moon LAB.', 497, 'sun', own),
    film('zRDiiUZwH4s', '日の出を知らない街', '日の出を知らない街', 'Short Shorts Film Festival & Asia', 1157, 'sun', own),
    film('iT-GVi3YLuc', '五時のメロディ', '五時のメロディ', 'クルーズ名古屋（名古屋市）', 1499, 'music', own),
    film('AYJrRakUyvg', 'ミルキー☆ハイウェイ', 'ミルキー☆ハイウェイ', 'Yo☆Hey', 220, 'space', own),
    film('yqBxEdK5Gkg', 'からっぽ', 'からっぽ', 'AOMORI SHORT FILM PROJECT', 1409, 'moon', own),
    film('W1NtnGiXQVo', '逢いたくて', '逢いたくて', 'ONETOP FILM', 1263, 'heart', own),
    film('SzZmWRBjSAQ', 'おめでとう、ありがとう。', 'おめでとう、ありがとう。', '映画脳 filmo cerbo', 368, 'leaf', own),
    film('zxr43uSpmpI', '宇宙飛行士からの手紙', '宇宙飛行士からの手紙', 'ホッピーチャンネル', 1438, 'letter', own),
    film('fRfKRjFX6Xw', '犬島犬子', '犬島犬子', 'ホッピーチャンネル', 1310, 'paw', own),
  ] },
  { key: 'kuroneko', name: '黒猫館', genre: 'ホラー', late: 20, films: [
    film('XIma6yfrEGE', 'こわがりのネコ', 'Scaredy Cat', 'CGMeetup', 248, 'blackcat'),
    film('pqzTpseVWZk', '雨よ、去れ', 'Rain Rain Go Away', 'null_film', 794, 'ghost', ja),
    film('q7DRviMc2u0', 'ひとりでがんばれ', 'You\'re on Your Own, Kid', 'Deformed Lunchbox', 596, 'ghost', ja),
    film('z46FXh9UpbE', '隣人', '隣人', 'メタルマスター・フィルムズ', 601, 'door', own),
    film('6nuizpngxy8', '現実を受け入れるべく夢を見る', '現実を受け入れるべく夢を見る', 'GEMSTONE Creative Label', 262, 'moon', own),
    film('NVoMCF508o8', 'さまよう心臓', 'さまよう心臓', 'Toshiko Hata', 593, 'heart', own),
    film('IAqz4CjlZYQ', 'のこされたもの', 'のこされたもの', '高上 雄太', 1364, 'candle', own),
    film('K_dBw7Npsq8', '41号室', 'Apartment 41', 'Veemsen Lama', 398, 'door', ja),
    film('jLvlOtIfUmY', '消えない', '消えない', 'kouichitv', 718, 'candle', own),
    film('Aw0uORumRts', 'アルマ', 'Alma', 'Rodrigo Blaas', 330, 'eye'),
    film('bX8GaZ3O4-Q', 'ガーデンパーティー', 'Garden Party', 'Short of the Week', 442, 'moon'),
    film('KmeZKfaDF3A', '犯人', '犯人', 'Studio HAiGO', 512, 'eye', own),
    film('rSWm6WQBSzM', 'いる', 'いる', 'Studio HOLO 1', 222, 'eye', own),
    film('GNWRr2nUmvg', 'こわい話', 'Horror Story', 'CGMeetup', 257, 'ghost'),
    film('iZ0yu6B1070', '階段', '階段', 'Studio HOLO 1', 513, 'stairs', own),
    film('Z4JyxxLyKKQ', '足音', '足音', 'Studio HOLO 1', 333, 'stairs', own),
    film('MN6xYmBjY8g', 'ろうか', 'ろうか', 'けーすけの会議室', 210, 'door', own),
    film('omsgfpbUrmA', '観覧車', 'La Noria', 'ALTER', 780, 'wheel'),
    film('zVvK3F3FtNQ', 'デリバリー', 'デリバリー', 'Studio HOLO 1', 894, 'door', own),
    film('cy4gJdZPZ0o', '祖母の部屋', '祖母の部屋', 'GEMSTONE Creative Label', 299, 'door', own),
  ] },
]
export const films = houses.flatMap(h => h.films)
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
// A room that opens its round some minutes past the hour also changes its films that much later.
export const dayIn = (now, h = 0) => dayOf(now - houses[h].late * minute)
// The next three of the list every day; round and round.
export function bill(day, h = 0) {
  const list = houses[h].films, at = mod(day * 3, list.length)
  return [0, 1, 2].map(k => list[(at + k) % list.length])
}
// When they begin: minutes past the start of every round, always on a multiple of five, with at least half
// a minute to change seats. The three take turns as long as another one ends within the hour.
const tables = new Map()
export function slots(day, h = 0) {
  const key = day * houses.length + h
  if (tables.has(key)) return tables.get(key)
  const today = bill(day, h), after = (m, j) => Math.ceil((m * 60 + today[j].long + 30) / 300) * 5
  // One after the other as far as it goes. The round begins with the first one again, so another way is
  // looked for when that one would be the last one, too; `strict` false: any end is good.
  const fill = (list, m, strict) => {
    const prev = list.at(-1)?.k ?? 2, fit = [1, 2, 3].map(j => (prev + j) % 3).filter(j => (list.length || !j) && (!strict || j !== prev) && m * 60 + today[j].long + 30 <= 3600)
    if (m >= 60 || !fit.length) return !strict || prev && [0, 1, 2].every(k => list.some(s => s.k === k)) && m > 45 ? list : null
    for (const k of fit) { const whole = fill([...list, { m, k }], after(m, k), strict); if (whole) return whole }
    return null
  }
  const list = fill([], 0, true) ?? fill([], 0, false)
  tables.set(key, list)
  return list
}
// The minutes past the hour at which one of them begins.
export const minutesOf = (day, k, h = 0) => slots(day, h).filter(s => s.k === k).map(s => (s.m + houses[h].late) % 60).sort((a, b) => a - b).map(m => String(m).padStart(2, '0')).join('・')
// broken: ids that did not play here. The next spare takes the place, the same one for everybody.
export function stand(item, broken, day = 0, slot = 0) {
  if (!broken?.has(item.id)) return item
  for (let i = 0; i < spares.length; i++) {
    const other = spares[mod(day * 3 + slot + i, spares.length)]
    if (!broken.has(other.id)) return other
  }
  return null
}
// Everything a screen, a board or the player needs to know at a moment, for one room.
export function programme(now, broken, h = 0) {
  const late = houses[h].late * minute, top = Math.floor((now - late) / hour) * hour + late, past = (now - top) / minute, day = dayIn(top, h), list = slots(day, h)
  const i = list.findLastIndex(s => past >= s.m), from = top + list[i].m * minute, slot = list[i].k, last = i + 1 >= list.length
  const next = last ? top + hour : top + list[i + 1].m * minute, day2 = dayIn(next, h), slot2 = last ? slots(day2, h)[0].k : list[i + 1].k
  const on = stand(bill(day, h)[slot], broken, day, slot)
  return {
    slot, from, film: on, at: (now - from) / 1000, playing: !!on && now < Math.min(next, from + on.long * 1000),
    next: { slot: slot2, from: next, film: stand(bill(day2, h)[slot2], broken, day2, slot2), wait: (next - now) / 1000 },
  }
}
export const clockText = ms => new Date(ms + 9 * hour).toISOString().slice(11, 16)
export const spell = s => { const t = Math.max(0, Math.ceil(s)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }
export const lengthText = f => Math.max(1, Math.round(f.long / 60)) + '分'
