// What visitors do at the shrine. Everything here stays on this device; other
// people only see the ordinary bow and clap.
import { spots } from './shrine.js'
export const ranks = [
  ['大吉', '風向きは追い風。思いついた散歩道へ。'],
  ['中吉', '寄り道がいちばんの近道になりそう。'],
  ['小吉', '小さな良いことが、角をひとつ曲がった先に。'],
  ['吉', 'いつもの席で、いつもの話を。それが吉。'],
  ['末吉', 'ゆっくり温まる運勢。お茶でも飲んで待とう。'],
  ['凶', 'これより下はなし。竹のそばに置いて帰ろう。'],
]
const details = [
  ['待ち人', ['遅れて来る', '噴水の前で会える', '猫が連れてくる', 'もう隣にいる']],
  ['失せ物', ['ポケットの中', '砂浜にあり', '思い出したころ出る', '高い所を探せ']],
  ['旅', ['海の方角よし', '路地裏に発見あり', '船旅よし', '近場がよし']],
  ['食べ物', ['うどんが吉', '甘いもの吉', '温かい飲み物吉', '半分こが吉']],
]
// One draw. The six ranks are weighted so that good slips are common.
export function draw(random = Math.random) {
  const weights = [18, 20, 20, 22, 14, 6]
  let n = random() * 100, i = 0
  while (i < weights.length - 1 && n >= weights[i]) n -= weights[i++]
  return { rank: ranks[i][0], line: ranks[i][1],
    details: details.map(([name, list]) => [name, list[Math.min(list.length - 1, Math.floor(random() * list.length))]]) }
}

export function shrineVisit({ player, panel, toast, gesture, shrine, chime, later = setTimeout }) {
  const near = p => Math.hypot(player.x - p.x, player.z - p.z) < p.radius + .5 && player.action !== 'walk'
  const slip = () => {
    const s = draw()
    panel('おみくじ', '<div class="fortune"><strong>' + s.rank + '</strong><p>' + s.line + '</p><dl>' +
      s.details.map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join('') +
      '</dl></div><button id="fortuneAgain">もう一度引く</button><small>結果はこの画面だけに出ます。</small>')
    document.getElementById('fortuneAgain').onclick = slip
  }
  return [
    { ...spots.basin, name: '手水舎', label: '手を清める', use() {
      player.dir = -Math.PI / 2
      if (gesture('nod')) toast('ひしゃくの水で手を清めました')
    } },
    { ...spots.offering, name: '賽銭箱', label: 'お参りする', use() {
      player.dir = 0
      if (!gesture('bow')) return toast('少し間を空けてからお参りしましょう')
      shrine.ring()
      chime()
      toast('チャリン……ガラガラ。二礼二拍手一礼')
      // Bow, clap, bow. Walking away simply ends it.
      later(() => near(spots.offering) && gesture('clap'), 1650)
      later(() => near(spots.offering) && gesture('bow'), 3300)
    } },
    { ...spots.fortune, name: 'おみくじ', label: 'おみくじを引く', use: slip },
  ]
}
