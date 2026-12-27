// What there is to find and to win in the hackers' den. Numbers and words only: the town server uses
// this file too. Cartridges and files are kept by their number in these lists, so new ones go to
// the end.
import { hash } from './market.js'

export const denRoom = 'door75', cellarRoom = 'door94'
// How long the case stays open after somebody has pulled the book, and the least time between two pulls.
export const openFor = 45000, pullRest = 2600, alarmFor = 7000, alarmRest = 10000

// The games of the old machine. `own`: it has been there from the start. `spots`: where in the town
// the cartridge may lie, one of them each day. `hidden`: only below. `color` is that of its label.
export const carts = [
  { id: 'dash', name: 'ネコ丸ダッシュ', kind: '横スクロールアクション', color: '#f0a13a', own: true },
  { id: 'bricks', name: 'レンガくずし', kind: 'ブロックくずし', color: '#d8574a', own: true },
  { id: 'space', name: '宇宙ねこ出撃', kind: 'シューティング', color: '#5a78e0', spots: [[19.4, 4.8], [37.9, 27], [-14.2, -61.4]], hints: ['海と花火がよく見える高いところ', 'ギコシーサイドの、海ぞいの道', '北の通りのいちばん奥、学校の前'] },
  { id: 'sushi', name: 'すし積み', kind: '落ちものパズル', color: '#4fae7a', spots: [[-29.3, 42.1], [-68, -29.7], [1.4, -51.4]], hints: ['たこ焼き屋のある路地の、西のほう', '神社のとなりの、屋台が並ぶあたり', '北の通りの、駅の近く'] },
  { id: 'maze', name: 'ねずみ迷路', kind: '迷路アクション', color: '#a765d8', spots: [[-57.8, -60.8], [-31.4, 9.6], [-49.5, -34]], hints: ['小川の西、風車の見えるあたり', '西の商店街の、まんなかより南', '神社の境内の、すみっこ'] },
  { id: 'cross', name: 'ネコ横断', kind: 'よけるアクション', color: '#e0c23a', spots: [[8.7, 40.1], [19.2, -19.9], [-1.4, -21.6]], hints: ['和菓子屋と青果店のあいだ、海が見える行き止まり', '海岸の、北のほうの砂の上', '噴水広場の、北がわのすみ'] },
  { id: 'moon', name: '月までジャンプ', kind: '？？？', color: '#e8e2ff', hidden: true },
]
export const dayOf = now => Math.floor((now + 9 * 3600000) / 86400000)
// Where a cartridge lies on that day: a number of `spots`.
export const placeOf = (i, day) => Math.floor(hash(day, 'cart', i) * carts[i].spots.length) % carts[i].spots.length
export const spotOf = (i, day) => { const [x, z] = carts[i].spots[placeOf(i, day)]; return { x, z } }

export const files = [
  ['町内カメラ台帳', '設置台数、10台。設置した人の名前の欄には、ぜんぶ「ネコ」と書いてある。'],
  ['街灯の点検記録', '異常なし。ただし噴水のそばの一本だけ、毎晩すこし早くつく。だれかを待っているらしい。'],
  ['灯台の日誌', '晴れた夜は、海の向こうにも灯りが見える。あちらからも、きっとこちらが見えている。'],
  ['街の猫の記録', 'よく見かけるのは4匹。毎日なでてもらった猫は、たまにお返しをくれるという。'],
  ['電波塔の受信ログ', '放送が終わったあとも、聞いている機械がひとつある。場所は、街の北西。……ここだ。'],
  ['天文堂の予約表', '流れ星の夜だけ、なぜか一席ぶん多い。だれも座っていないのに、毎年おなじ席。'],
  ['時計台の設計図', '歯車が1つ多い。はずしても、時計は正しく動く。はずすと、なぜか鐘が鳴らない。'],
  ['井戸の調査報告', '丸い井戸が、ふたつ。片方だけ、底に落とした石の音がかえってこなかった。'],
  ['アジトの電気代', '見えている部屋のぶんの、倍ちかい。メーターは正しい。では、残りはどこで使っている？'],
  ['アジトの蔵書一覧', '並んでいる本の数と、一覧の数が、どうしても1冊ちがう。その1冊だけ、題名がない。'],
  ['釣り人の手帳', '「大物は、時間を選ぶ」。その先のページは、海水でにじんで読めない。'],
  ['消えた配達記録', '月曜の朝だけ、宛先が「月」になっている荷物がある。中身の欄は「ネコ缶 1」。'],
]
// The cartridges and files somebody has are one number each, a bit for every one of them.
const all = (1 << carts.length) - 1, every = (1 << files.length) - 1
const bits = (v, top) => Number.isSafeInteger(v) && v > 0 ? v & top : 0
export const denOf = v => ({ carts: bits(v?.carts, all), files: bits(v?.files, every), chest: Number.isSafeInteger(v?.chest) && v.chest > 0 ? v.chest : 0 })
export const owns = (den, i) => !!carts[i]?.own || !!(den.carts >> i & 1)
export const count = n => { let k = 0; for (; n; n >>= 1) k += n & 1; return k }

// The chest below: a good deal once, a little every day after.
export const chestFirst = 60, chestDaily = [3, 10]
export const chestStand = { x: -2.6, z: -88.85 }, cartStand = { x: -.6, z: -89.45 }
// The targets for the terminal, from easy to hard.
export const targets = [
  { name: '街角の電光掲示板', note: 'かんたん。守りは うすい', pay: 4, time: 75, code: 3, grid: 4, hits: 2 },
  { name: '月面放送局の倉庫', note: 'ふつう。見張りが いる', pay: 8, time: 70, code: 4, grid: 5, hits: 3 },
  { name: '謎のサーバー NEKO-9', note: 'むずかしい。だれが置いたのか 不明', pay: 12, time: 62, code: 5, grid: 5, hits: 4 },
]
// Nobody gets through three locks faster than this.
export const crackAtLeast = 12000
