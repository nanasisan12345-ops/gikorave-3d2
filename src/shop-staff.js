// Shopkeepers for the counters that nobody stood behind: the harbour stalls and
// the shops with a floor plan of their own. Like the festival keepers they stay
// out of the roaming NPC simulation, use no language model and are not sent online.
import { T } from './art.js'
import { actor } from './actors.js'
import { avatarIndex } from './characters.js'
import { perform } from './gestures.js'
import { footHeight } from './town.js'
import { mall } from './quarter.js'
import { keeperAt } from './tackle-plan.js'
import { clerk } from './bowling-plan.js'
import { dirOf, staff as hosts, toRoom } from './hotel-ground-plan.js'
import { facing, toTown } from './hotel-plan.js'

const half = Math.PI / 2
const dress = (clothes, color, hat = 0, face = 0, neck = 0) => [hat, face, neck, clothes, 0, 0, 0, color]
// In the hotel everybody wears the same dark blue.
const host = (name, type, who, outfit, line, step) => ({ name, type, ...toRoom(hosts[who].u, hosts[who].v), dir: dirOf(hosts[who].a), step, outfit, line })
// By room index. Coordinates are those of the plan; each spot is inside the counter,
// or beside the wall where the shop has none, clear of every seat and way through.
// `step` is the height of the box they stand on to look over a high counter.
export const crews = {
  1: [{ name: 'ふじ', type: 'moon', x: 9.85, z: 8.2, dir: -half, outfit: dress(1, 5), line: 'お膳はまだまだありますよ。ゆっくりしていってくださいね。' }],
  8: [{ name: 'のぞみ', type: 'sprout', x: 2.6, z: -4.5, dir: 0, step: .32, outfit: dress(1, 1, 1), line: 'いらっしゃいませ！ 揚げたて、いま並べたところです。' }],
  9: [{ name: 'てつ', type: 'tanuki', x: 1.75, z: -3.75, dir: 0, outfit: dress(1, 6), line: 'へい、らっしゃい！ 好きな座布団にどうぞ。' }],
  10: [{ name: 'ジン', type: 'lens', x: -2.15, z: -.4, dir: half, step: .28, outfit: dress(2, 6, 0, 0, 1), line: '今夜はライムソーダがおすすめだよ。ダーツの相手もするよ。' }],
  12: [{ name: 'クロエ', type: 'dj', x: .95, z: -2.6, dir: 0, step: .47, outfit: dress(2, 0, 0, 0, 1), line: 'いらっしゃい。音楽はジュークボックスでどうぞ。' }],
  13: [
    { name: 'ミドリ', type: 'frog', x: -4.3, z: -1.7, dir: -half, step: .34, outfit: dress(1, 2), line: 'まいど！ 一杯どう？' },
    { name: 'カイ', type: 'hook', x: 1.15, z: .62, dir: 0, step: .38, outfit: dress(2, 6, 0, 0, 1), line: 'カウンター、空いてるよ。' },
  ],
  14: [{ name: 'レン', type: 'stripe', x: -4.05, z: 4.95, dir: half, step: .42, outfit: dress(2, 2, 0, 0, 1), line: '下の階は静かでいいでしょ。' }],
  16: [{ name: 'ヨル', type: 'doze', x: -.7, z: -4.0, dir: 0, step: .53, outfit: dress(2, 4, 0, 1), line: '……よく見つけたね。何にする？' }],
  17: [{ name: 'ぽぷり', type: 'sparrow', x: .55, z: -1.0, dir: 0, step: .45, outfit: dress(1, 4), line: '「入室しました」！ ゆっくりマターリしていってね。' }],
  19: [
    { name: 'たける', type: 'pup', x: -3.04, z: .1, dir: 0, outfit: dress(1, 3, 1), line: 'いらっしゃいませ！ 並でよろしいですか？' },
    { name: 'よし', type: 'round', x: .6, z: -4.05, dir: 0, step: .46, outfit: dress(1, 0, 1), line: '牛丼、すぐ出せます！' },
  ],
  // The bank is served by two familiar faces from the shops and offices of the town.
  33: [
    { name: '文', type: 'holly', x: -3.75, z: -3.75, dir: 0, step: .36, outfit: dress(2, 1, 0, 0, 1), line: 'いらっしゃいませ。番号札をとって、おかけになってお待ちくださいね。' },
    { name: 'ほたる', type: 'bunny', x: 1.95, z: -3.7, dir: 0, step: .1, outfit: dress(2, 1), line: 'こんにちは。ゆっくりご相談くださいね。' },
  ],
  40: [{ name: 'ピンキー', type: 'blush', x: clerk.x, z: clerk.z, dir: -half, step: .30, outfit: dress(2, 4, 1), line: 'いらっしゃいませ、しおさいボウルへ！ あいているレーンの前で「投げる」を押してくださいね。' }],
  41: [
    host('しおり', 'white', 'desk', dress(2, 1, 0, 0, 1), 'いらっしゃいませ。お食事は左手のレストラン、お酒は奥のバーへどうぞ。お部屋の鍵は、こちらでお渡しいたします。', .24),
    host('ルカ', 'stripe', 'waiter', dress(2, 1, 0, 0, 1), 'お好きなお席へどうぞ。窓の外は、夕方がいちばんきれいですよ。'),
    host('マルコ', 'round', 'cook', dress(1, 1, 0, 0, 2), '薪の火は、ごきげんをうかがいながら使うんですよ。ピッツァ、いま焼けます。', .3),
    host('レイ', 'lens', 'barkeeper', dress(2, 1, 0, 0, 1), 'こんばんは。暖炉のそばも、カウンターも、夜どおし開いています。', .3),
  ],
  32: [{ name: 'ぴこ', type: 'penguin', x: 2.45, z: -4.55, dir: 0, outfit: dress(2, 3, 1), line: 'メダル落としは、上の皿が前へ出たときがねらい目ですよ！', hush: 'その小判ですか？ さあ、当店ではちょっと……。ただ、店を出て向かって右のお店に行かれる方が多いですね' }],
}
// Outside. The stalls have a deep bay behind the counter; the window shops have
// somebody at the pier between their windows.
const bay = .5, aside = .36, level = (x, z, floor) => floor - footHeight(x, z)
export const pitches = [
  { name: 'こむぎ', type: 'sparrow', stall: '浜手ベーカリー', x: mall.street - bay, z: -13.15 - aside, up: .14, outfit: dress(1, 3) },
  { name: 'いちか', type: 'apple', stall: 'モザイククレープ', x: mall.street - bay, z: -10.65 - aside, up: .12, outfit: dress(1, 5) },
  { name: 'ソラ', type: 'breeze', stall: '港のジェラート', x: mall.street - bay, z: -8.15 - aside, up: .12, outfit: dress(1, 1) },
  { name: 'みなと', type: 'bear', stall: '波止場スタンド', x: mall.x1 - .1 - bay, z: -8.09 - aside, quay: true, outfit: dress(1, 0) },
  { name: 'はんな', type: 'fox', x: mall.x1 + .52, z: -11.88, outfit: dress(1, 2), line: '帆布のかばんと港の硝子、どちらも手づくりです。ゆっくり見ていってね。' },
  { name: 'うみか', type: 'snow', x: mall.sea[0] - .5, z: -11.35, dir: -half, outfit: dress(2, 1), line: 'この海図、灯台の島まで描いてあるんですよ。' },
  { name: 'みちる', type: 'moon', x: -20.06, z: 33.56, dir: -half, step: .34, outfit: dress(2, 1), line: 'いらっしゃいませ。今日の3本を、上映表の時刻に毎時くり返し上映しています。途中からでも、みんなと同じ場面が見られますよ。' },
  { name: 'トーマ', type: 'hook', ...toTown(hosts.doorman.u, hosts.doorman.v), dir: facing(half - hosts.doorman.a), outfit: dress(2, 1, 1, 0, 1), line: 'ギコシーサイドホテルへようこそ。回転扉の中がロビー、奥がレストランとバーでございます。' },
  { name: 'しげ', type: 'rice', counter: '海づり屋', x: keeperAt.x, z: keeperAt.z, dir: half, outfit: dress(2, 1, 2) },
]

// ground: the town, where the two keepers in the open take up a little room.
export function shopStaff(ground) {
  const near = new Set()
  const outdoors = pitches.map((s, i) => {
    const y = s.stall ? level(s.x, s.z, footHeight(s.quay ? mall.x1 + 1 : mall.street + 1, s.z)) + .1 + (s.up ?? 0) : s.step ?? 0
    // The one in the ticket booth stands within the walls of the house.
    if (!s.stall && !s.step) ground.round(s.x, s.z, .26, 1.2)
    return Object.assign(actor(s.name, avatarIndex(s.type), s.x, s.z, { npc: true, dir: s.dir ?? half, phase: i * 1.9, outfit: s.outfit, stand: y, line: s.line }), { keeper: true, shop: s.stall ?? s.counter })
  })
  // Four figures serve every room; only one room is ever open.
  const indoors = [0, 1, 2, 3].map(i => Object.assign(actor('店員', 0, 0, -90, { npc: true, hidden: true, room: 'inside', phase: i * 2.3 }), { keeper: true, indoor: true }))
  const wood = new T.MeshLambertMaterial({ color: '#8a5a36' })
  let meal = null
  return {
    people: [...outdoors, ...indoors],
    enter(index, floor, group) {
      const crew = crews[index] ?? []
      indoors.forEach((p, i) => {
        const s = crew[i]
        near.delete(p)
        p.gesture = null
        p.hidden = !s
        if (s) Object.assign(p, { name: s.name, avatar: avatarIndex(s.type), x: s.x, z: s.z - 90, dir: s.dir, outfit: s.outfit, line: s.line, hush: s.hush, stand: s.step ?? 0, action: 'idle' })
      })
      // The room is kept between visits: its keepers take up their space once.
      if (!floor.staffed) for (const s of crew) {
        floor.round(s.x, s.z - 90, .27, 1.2, 0)
        if (!s.step) continue
        const box = new T.Mesh(new T.BoxGeometry(.74, s.step, .5), wood)
        box.position.set(s.x, s.step / 2, s.z - 90)
        box.rotation.y = s.dir
        group.add(box)
      }
      floor.staffed = true
    },
    leave() {
      for (const p of indoors) p.hidden = true
    },
    // A bow for an order, a wave for somebody who comes close.
    tick(time, player) {
      const bought = player.meal && player.meal !== meal
      meal = player.meal
      for (const p of [...outdoors, ...indoors]) {
        const away = p.hidden ? Infinity : Math.hypot(player.x - p.x, player.z - p.z)
        if (away > 6) near.delete(p)
        if (away > 5 && !(bought && p.indoor && !p.hidden)) continue
        if (bought) perform(p, 'bow', time)
        else if (away < 3.6 && !near.has(p) && perform(p, 'wave', time)) near.add(p)
      }
    },
  }
}
