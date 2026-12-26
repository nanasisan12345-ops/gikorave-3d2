// The regulars of the card tables and of ネコジャラ: seven for each. They say what goes on in them, never what is in
// their hand.
import { avatarIndex } from './characters.js'

const dress = (clothes, color, hat = 0, face = 0, neck = 0) => [hat, face, neck, clothes, 0, 0, 0, color]
export const regulars = [
  ['ギンジ', 'tanuki', dress(0, 0, 3)], ['おトメ', 'rice', dress(0, 1, 0, 1)], ['ハッチ', 'pup', dress(2, 3)], ['カンナ', 'blush', dress(1, 4)], ['ゴロー', 'bear', dress(0, 2, 1)], ['スイ', 'frog', dress(0, 1, 0)], ['ミヤコ', 'moon', dress(2, 0)],
  ['ジロー', 'stripe', dress(2, 2)], ['ぽんず', 'penguin', dress(0, 5, 0, 0, 1)], ['チェリー', 'apple', dress(0, 4, 0, 1)], ['クロマメ', 'dj', dress(1, 0)], ['ノエル', 'noel', dress(0, 1, 0, 0, 3)], ['テン', 'fox', dress(0, 3, 2)], ['そら豆', 'sprout', dress(0, 2)],
  ['トメ吉', 'sparrow', dress(0, 1)], ['リン', 'lens', dress(1, 4)], ['ダイゴ', 'round', dress(2, 1)], ['カエデ', 'hook', dress(0, 3)], ['おハル', 'doze', dress(0, 0)], ['マサ', 'breeze', dress(2, 5, 1)], ['コムギ', 'bunny', dress(0, 2)],
].map(([name, type, outfit]) => ({ name, avatar: avatarIndex(type), outfit }))

const any = list => list[Math.floor(Math.random() * list.length)]
const lines = {
  revolution: ['革命だ！', 'ひっくり返すよ！', 'かくめい〜！'], shocked: ['ええっ！', 'うそでしょ…', '作戦が…！', 'まじか〜'],
  eight: ['8切り！', 'はい、流すよ'], bind: ['しばったよ', 'そろえたよ'], joker: ['ジョーカー！', 'とっておき！'], spade: ['スペ3返し！', '待ってました！'], back: ['イレブンバック！'],
  done: ['あがり！', 'やったー！', 'おさき〜！'], foul: ['しまった、反則…', 'あー、忘れてた！'], fall: ['都落ち…', 'そんなぁ…'],
  skipped: ['とばされた〜', 'えー、わたしの番…', 'むむっ'], drawn: ['2枚も〜', 'ひどい！', 'むきー！'], drawn4: ['よ、4枚…', 'それはないよ〜', '泣きそう'], turned: ['逆まわりだ', 'もどってきた！'],
  forgot: ['あっ、言い忘れた…', 'UNOって言うの忘れた！'], luck: ['いいの引いた', 'おっ'], close: ['あぶない、あと1枚だ', '止めなきゃ！'],
  won: ['やったー！', 'きょうは調子いいぞ！', 'わーい！'], lost: ['くやしい〜！', 'つぎは勝つ！', 'もう一回！', 'とほほ…'], mid: ['おつかれさま！', 'いい勝負だった', 'まずまずかな'],
  reach: ['リーチ！', 'あと1枚！', 'きたきた、リーチ！'], pon: ['ポン！', 'それ、もらうよ', 'ポン、いただき！'], wary: ['むむ、あぶないな…', 'なにを待ってるんだろう', 'リーチか〜'],
  given: ['しまった、出しちゃった！', 'うわ、それかぁ…', 'やられた〜'], even: ['引き分けか〜', 'もうちょっとだったのに', '山がなくなった'], near: ['おしい！', 'こっちもあと1枚だった…'],
  hello: ['よろしく！', 'おてやわらかに', 'まけないよ！'],
}
const happy = new Set(['reach', 'revolution', 'done', 'won', 'spade', 'joker'])
// Who says what about the last step: [seat, words, gesture]. Only for chairs with a resident.
export function moods(t, state) {
  const { game: g, last, seats, order, phase } = state, say = [], npc = s => seats[s]?.npc !== undefined
  const add = (s, kind, chance = 1) => { if (npc(s) && Math.random() < chance && !say.some(o => o[0] === s)) say.push([s, any(lines[kind]), happy.has(kind) ? 'cheer' : undefined]) }
  const other = (s, kind, chance) => { const list = seats.map((_, i) => i).filter(i => i !== s && npc(i) && (g.count[i] ?? 0)); if (list.length) add(any(list), kind, chance) }
  if (!g || !last) return say
  if (t === 2) {
    if (last.k === 'deal') other(-1, 'hello', .9)
    else if (g.over?.k === 'out') seats.forEach((_, i) => add(i, g.over.waiting[i] ? 'near' : 'even', .7))
    else if (g.over) {
      add(g.over.s, 'won')
      if (g.over.from !== undefined) add(g.over.from, 'given')
      other(g.over.s, 'lost', .8)
    } else if (last.k === 'pon') add(last.s, 'pon')
    else if (last.reach) { add(last.s, 'reach'); other(last.s, 'wary', .7) }
    return say
  }
  if (phase === 'over' && order) {
    add(order[0], 'won')
    add(order.at(-1), 'lost')
    if (order.length > 3) add(order[1 + Math.floor(Math.random() * (order.length - 2))], 'mid', .7)
    return say
  }
  const { s } = last, tags = g.tags ?? [], has = w => tags.includes(w)
  if (last.k === 'deal') { other(-1, 'hello', .9); return say }
  if (t) {
    if (last.k === 'forgot') add(s, 'forgot')
    for (const { s: hit, n } of g.drawn ?? []) if (hit !== s) add(hit, n > 2 ? 'drawn4' : 'drawn')
    if (has('スキップ')) add((s + g.dir + g.count.length) % g.count.length, 'skipped', .8)
    if (has('リバース')) other(s, 'turned', .4)
    if (last.k === 'uno') other(s, 'close', .6)
    if (last.k === 'draw' && g.drew) add(s, 'luck', .3)
    return say
  }
  if (has('都落ち')) add(g.fallen, 'fall')
  if (has('反則上がり')) add(s, 'foul')
  if (has('上がり')) add(s, 'done')
  if (has('革命')) { add(s, 'revolution'); other(s, 'shocked') }
  if (has('スペ3返し')) { add(s, 'spade'); other(s, 'shocked', .6) }
  if (has('8切り')) add(s, 'eight', .5)
  if (has('縛り')) add(s, 'bind', .6)
  if (has('11バック')) add(s, 'back', .6)
  if (last.k === 'play' && g.field?.rank === 13) add(s, 'joker', .7)
  return say
}
