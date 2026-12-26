// What the residents ask for today: something to fetch from a shop, something to go and look at,
// something from the sea or made by hand. The same for everybody, worked out from the day. The town
// server uses the same list and knows where one has to stand. Favors are kept by their number in
// this list: new ones go to the end.
import { hash } from './market.js'

// fetch: `room` is the name of the shop on the server. look: stand within `r` of `at`; the answer is
// the first of `says`. bring: `n` pieces of `id`, a fish, a find or something made (`any`: whatever).
export const favors = [
  { who: 'ハル', kind: 'fetch', room: 'door31', shop: 'たこ焼き屋', item: 'ほかほかのたこ焼き', poi: 18, ask: '踊りっぱなしで、おなかぺこぺこ！ 南の通りのたこ焼き屋さんで、頼んだぶんを受け取ってきてくれる？', thanks: 'これこれ！ よーし、もう一曲おどれる！' },
  { who: 'ユズ', kind: 'fetch', room: 'door34', shop: 'レコード屋', item: '取り置きのレコード', poi: 10, ask: 'レコード屋さんに、取り置きしてもらった一枚があるんだ。取ってきてくれたら助かる！', thanks: 'ありがとう！ 今夜、モコにかけてもらおう。' },
  { who: 'リズ', kind: 'fetch', room: 'door20', shop: '理髪店', item: '舞台用の赤いリボン', poi: 12, ask: '理髪店に、舞台用のリボンを忘れちゃった。受け取ってきてくれない？', thanks: 'これがないと決まらないの。ありがとう！' },
  { who: 'まめ', kind: 'fetch', room: 'door6', shop: 'めがね屋', item: '直しためがね', poi: 20, ask: '北通りのめがね屋さんに、直しに出しためがねがあるんだ。遠くが見えなくて、取りに行けなくて……。', thanks: '見える、見えるよ！ 噴水までまっすぐだ！' },
  { who: 'ちどり', kind: 'fetch', room: 'door22', shop: 'カステラ屋', item: '焼きたてのカステラ', poi: 20, ask: 'お茶の時間にするんだ。カステラ屋さんで、焼きたてを受け取ってきてもらえる？', thanks: 'まだあったかい！ いい匂いだね。' },
  { who: '灯台守', kind: 'fetch', room: 'door26', shop: '珈琲豆の店', item: '挽きたての珈琲豆', poi: 28, ask: '島には店がなくてね。町の珈琲豆屋に頼んだ豆を、受け取ってきてくれるかい？', thanks: 'おお、いい香りだ。これで夜の番も眠くならないよ。' },
  { who: 'むぎ', kind: 'fetch', room: 'door23', shop: '古書店', item: '取り置きの絵本', poi: 14, ask: '古書店に、海の絵本を取り置いてもらってるの。受け取ってきてくれる？', thanks: 'わあ、この本！ 高台で読もうっと。' },
  { who: 'つき', kind: 'fetch', room: 'door27', shop: '星空シネマ', item: '今日の上映表', poi: 20, ask: '星空シネマで、今日の上映表をもらってきてくれる？ 次の映画に間に合うように行きたいんだ。', thanks: 'これで、いい場面を見のがさないね。' },
  { who: 'こなつ', kind: 'fetch', room: 'door36', shop: '港の雑貨店', item: '港の絵はがき', poi: 24, ask: '遠くの友だちに手紙を書くんだ。港の雑貨店で、頼んでおいた絵はがきを受け取ってきて！', thanks: 'きれいな海！ きっと喜ぶよ。' },
  { who: 'ミオ', kind: 'fetch', room: 'door10', shop: '花屋', item: '小さな花束', poi: 24, ask: '花屋さんに、小さな花束をお願いしてあるの。海まで持ってきてくれる？', thanks: '波の音によく合う色だね。ありがとう。' },

  { who: 'こなつ', kind: 'look', at: { x: 34, z: -1 }, r: 6, spot: '観覧車のりば', poi: 24, ask: 'ギコシーサイドの観覧車、ゴンドラがいくつあるか数えてきて！ 友だちに教えたいんだ。', quiz: 'ゴンドラ、いくつあった？', says: ['8つ', '6つ', '12こ'], thanks: '8つか！ 全部ちがう色かなあ。' },
  { who: 'こはく', kind: 'look', at: { x: -62.5, z: -58.5 }, r: 9, spot: 'サイロの前', poi: 26, ask: '小川の西のサイロのうしろに、風車が立ってるんだって。羽が何枚か、見てきてくれない？', quiz: '風車の羽、何枚だった？', says: ['3枚', '4枚', '6枚'], thanks: '3枚であんなに回るんだ。すごいなあ。' },
  { who: 'つき', kind: 'look', at: { x: 55, z: -20 }, r: 7.5, spot: '灯台の島', poi: 26, ask: '灯台って、近くで見ると何色のしまもようなのかな。島まで行って見てきてくれる？', quiz: '灯台のしま、何色だった？', says: ['赤と白', '青と白', '緑と白'], thanks: '赤と白か。霧の日でも目立ちそうだね。' },
  { who: 'ユズ', kind: 'look', at: { x: -12, z: -60 }, r: 13, spot: 'ギコ学校の前', poi: 18, ask: '北の通りの奥の学校、屋根がきれいなんだって。何色だったか、見てきてよ。', quiz: '学校の屋根、何色だった？', says: ['赤', '青', '緑'], thanks: '赤い屋根かあ。遠くからでもわかりそう！' },
  { who: 'あかり', kind: 'look', at: { x: 19.6, z: 3.4 }, r: 4, spot: '高台', poi: 14, ask: '高台で待ち合わせなんだけど、望遠鏡は何台あるのかな。見てきてくれる？', quiz: '望遠鏡、何台あった？', says: ['2台', '1台', '4台'], thanks: '2台あるなら、並んでのぞけるね。' },
  { who: 'すず', kind: 'look', at: { x: -10, z: -10 }, r: 8, spot: 'Neon Clubの前', poi: 12, ask: '写真に撮りたいんだけど、クラブの屋上でまるく光ってるの、あれ何だろう？ 見てきて！', quiz: '屋上の、まるいもの。何だった？', says: ['ミラーボール', '大きな時計', '風見どり'], thanks: 'ミラーボール！ 夜に撮ったら、きれいだろうな。' },
  { who: '紺', kind: 'look', at: { x: -16, z: 42.6 }, r: 6, spot: 'たこ焼き屋の前', poi: 14, ask: '地図に絵を入れたいんだ。たこ焼き屋の看板のタコ、頭に何か巻いてたよね。見てきてくれる？', quiz: 'タコは頭に、何を巻いてた？', says: ['はちまき', 'マフラー', '花かざり'], thanks: 'はちまき、と。よし、描けた！' },

  { who: 'いと', kind: 'bring', what: 'drift', id: 'sakura', n: 2, poi: 24, ask: '桜貝を2枚、探してるの。砂浜で見つけたら、ゆずってくれない？', thanks: 'きれいな桜色……。大事にするね。' },
  { who: 'しずく', kind: 'bring', what: 'drift', id: 'green', n: 2, poi: 16, ask: '緑のシーグラスを2つ、持ってない？ 窓辺に並べたいな。', thanks: '光にすかすと、海の中みたい。' },
  { who: 'こはく', kind: 'bring', what: 'drift', id: 'wood', n: 3, poi: 14, ask: '工作に使う流木を3本、集めてるんだ。浜で見つけたら持ってきて！', thanks: 'いい形！ 何を作るかは、できてからのお楽しみ。' },
  { who: 'なぎ', kind: 'bring', what: 'drift', id: 'scallop', n: 2, poi: 16, ask: 'ホタテの貝がらを2枚、さがしてるの。貝の図鑑を作ってるんだ。', thanks: '大きさくらべができる！ ありがとう。' },
  { who: 'ラムネ', kind: 'bring', what: 'fish', id: 'aji', n: 1, poi: 18, ask: 'おなかがすいちゃった……。アジを1ぴき、釣ってきてくれない？', thanks: 'ぴちぴちだ！ いただきまーす！' },
  { who: 'ミント', kind: 'bring', what: 'fish', id: 'iwashi', n: 1, poi: 15, ask: '踊ったあとは、イワシがいちばん！ 1ぴき分けてもらえない？', thanks: 'カルシウム満点！ これで朝まで踊れるよ。' },
  { who: 'ちどり', kind: 'bring', what: 'craft', any: true, n: 1, poi: 40, ask: '海のもので作った小物がほしいな。どんなのでもいいよ。港の雑貨店の工房で作れるんだって。', thanks: 'これ、手づくりなの？ すてき！ 毎日つけるね。' },
  { who: 'ハル', kind: 'bring', what: 'craft', id: 'bracelet', n: 1, poi: 34, ask: '踊るときに、しゃらしゃら鳴る貝がらのブレスレットがほしい！ 作れる？', thanks: '見て、いい音！ 踊りたくなってきた！' },
  { who: 'まめ', kind: 'bring', what: 'craft', id: 'chime', n: 1, poi: 42, ask: 'うちの軒先に、貝の風鈴をつるしたいんだ。ひとつ作ってもらえないかな？', thanks: 'からころ鳴るね。夏が楽しみだ。' },
]
export const titles = { fetch: 'おつかい', look: '見てきて', bring: 'ゆずって' }
export const perDay = 5
export const dayOf = now => Math.floor((now + 9 * 3600000) / 86400000)

// Two errands to a shop, one thing to look at, one thing to bring, and one more of any kind; never
// two from the same person.
let drawn = null
export function todays(day) {
  if (drawn?.day === day) return drawn.list
  const out = []
  const draw = kind => {
    const free = favors.map((f, i) => i).filter(i => (!kind || favors[i].kind === kind) && !out.some(o => favors[o].who === favors[i].who))
    // What was asked for yesterday rests.
    const last = i => hash(day - 1, 'favor', i), best = free.sort((a, b) => hash(day, 'favor', b) - .3 * last(b) - hash(day, 'favor', a) + .3 * last(a))[0]
    out.push(best)
  }
  for (const kind of ['fetch', 'look', 'bring', 'fetch', null]) draw(kind)
  drawn = { day, list: out }
  return out
}

// In the purse: { day, on: { number: step } }. Step 1: taken on. 2: fetched or seen. 3: done.
export const steps = saved => Object.fromEntries(Object.entries(saved?.on ?? {}).filter(([i, s]) => favors[i] && [1, 2, 3].includes(s)).slice(0, 12))
// What is open today: the list of the day, and before it whatever was begun and not finished yet.
export function open(saved, now) {
  const day = dayOf(now), on = steps(saved), list = todays(day)
  if (saved?.day !== day) for (const i of Object.keys(on)) if (on[i] === 3) delete on[i]
  return { day, on, list: [...Object.keys(on).map(Number).filter(i => !list.includes(i)), ...list] }
}
// Whether somebody stands where this favor leads them.
export function atSpot(f, pose) {
  if (!pose || pose.swim) return false
  if (f.kind === 'fetch') return pose.room === f.room
  return f.kind === 'look' && !String(pose.room).startsWith('door') && pose.room !== 'inside' && Math.hypot(pose.x - f.at.x, pose.z - f.at.z) < f.r
}
// What is taken along for a "bring": numbers of fish or made things, or a count of finds.
export function has(f, money) {
  if (f.what === 'drift') return (money.basket[f.id] ?? 0) >= f.n
  const all = f.what === 'fish' ? money.creel : money.crafts
  return all.filter(o => f.any || o.id === f.id).length >= f.n
}
