// GIKONET BBS, read on the board of the hackers' den. What stands here is true today: the favors the
// residents ask for, what the shops look for, where somebody saw a cartridge. New posts every day,
// the same for everybody. `threadsOf` works it out without a page.
import { festival } from './almanac.js'
import { carts, count, dayOf, files, owns, placeOf } from './den-plan.js'
import { favors, open as asked, titles } from './favors.js'
import { buyers, callIt, hash, thing, wanted } from './market.js'

const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')
const who = ['名無しさん＠海ぞい', '名無しさん＠北通り', '名無しさん＠噴水前', '名無しさん＠地下街', '名無しさん＠高台', '夜ふかしの名無し', '通りすがりのネコ', '名無しさん＠南通り']
const talk = [
  '噴水のところで踊ってた人、だれ？ めちゃくちゃ上手だった', 'きょうもクラブの屋上がまぶしい。いいぞもっとやれ', '灯台のてっぺんから見ると、海の向こうに街があるんだよな。だれか行ったことある？',
  '学校の屋上でお弁当たべてたら、ネコが3匹来た', '観覧車、夕方に乗ると空がすごい', '時計台の鐘の音、録音してる人いない？', '北通りの電車って、どこまで行くんだろう', '小川のほうは静かでいいぞ。風車の音がする',
  '南通りのたこ焼き、焼きたてに当たった。勝ち', '砂浜を朝いちばんに歩くと、いいものが落ちてる', '写真館の人、写真の話になると止まらない', '囲炉裏で魚を焼いてる人がいて、いい匂いだった', '沖のほうに潜ったら、でかいのが横を通った。声が出た',
  'カラオケで夜明かしした。のどが終わった', 'ゲームセンターの音が耳から離れない', '天文堂、流れ星の夜は早めに行ったほうがいい', '神社の盤で負けた。だれか敵を取ってくれ', '高台のラジオ、いい曲流れてた', '路地を1本まちがえたら、知らない店に着いた', 'バーのマスター、口がかたい',
  '橋の電飾、色が増えた？', 'きのう校庭でハードルを全部倒してきた。すまん', '花屋の前を通ると、急いでてもゆっくりになる', '屋台のかき氷、頭がキーンとした（毎回）',
]
const odd = [
  ['このアジト、外から見たより中がせまくない？', '……気のせいだろ', 'そういえば、だれも読まない本が1冊あるな'],
  ['井戸のそばで足音を聞いた', 'ネコだろ', 'ネコは、あんなに重くない'],
  ['夜の海で光ってるの、あれ何？', '船の灯りか、灯台か', '……もっと近い'],
  ['ネコに話しかけたら、ついて来いって顔された', 'ついて行った？', 'ついて行ったやつだけが知ってる'],
  ['ここの床、たまに下から風が来る', '古い建物だからな', '下って、地面だぞ'],
  ['月に放送局があるって本当？', '受信したことはある', 'ネコの声だった'],
]
const pick = (list, n, ...key) => list.map((v, i) => [hash(...key, i), v]).sort((a, b) => a[0] - b[0]).slice(0, n).map(v => v[1])
const two = n => String(n).padStart(2, '0')

export function threadsOf({ now, favors: saved, den, weather, season }) {
  const day = dayOf(now), clock = new Date(now + 9 * 3600000), hour = clock.getUTCHours(), stamp = (i, n) => { const m = Math.max(0, Math.floor((hour * 60 + clock.getUTCMinutes()) * (i + .5) / (n + .5))); return `${clock.getUTCMonth() + 1}/${clock.getUTCDate()} ${two(Math.floor(m / 60))}:${two(m % 60)}` }
  const name = (i, k) => who[Math.floor(hash(day, k, i) * who.length)], posts = (k, list) => list.map((p, i) => ({ by: name(i, k), at: stamp(i, list.length), ...(typeof p === 'string' ? { text: p } : p) }))
  const { on, list } = asked(saved, now), state = i => ['', '引き受け中', '届けるだけ', '済み'][on[i] ?? 0]
  const lost = carts.map((c, i) => i).filter(i => carts[i].spots && !owns(den, i)), n = lost.length
  const show = [19, 20, 21, 22, 23].includes(hour), soon = festival(Math.ceil(now / 600000) * 600000)
  const buys = buyers.map((b, i) => [b, wanted(i, day)[0]])
  const odds = odd[Math.floor(hash(day, 'odd') * odd.length)]
  return [
    { id: 'talk', name: `【雑談】きょうの街　その${day % 900 + 100}`, posts: posts('talk', pick(talk, 7, day, 'talk')) },
    { id: 'favor', name: '【依頼】だれか手を貸して', posts: list.map((i, k) => { const f = favors[i]; return { by: f.who, at: stamp(k, list.length), text: f.ask, note: `${titles[f.kind]}　お礼 ${f.poi}ポイ${state(i) ? '　【' + state(i) + '】' : ''}` } }).concat([{ by: '管理bot', at: stamp(list.length - 1, list.length), text: '引き受ける人は、本人に直接会って話してください。' }]) },
    { id: 'cart', name: '【落とし物】ゲームのカセットを見た人', posts: posts('cart', n ? [{ by: 'アジトの主', text: `引っ越しのときに、レトロゲームのカセットを街じゅうに落とした。あと${n}本。拾った人は、アジトのゲーム機でそのまま遊んでいい。` }, ...lost.map(i => ({ text: carts[i].hints[placeOf(i, day)] + 'で、それらしいのを見た', note: '日がかわると、別の場所に動いているらしい' })).map((p, i) => i ? { text: p.text } : p)] : [{ by: 'アジトの主', text: '街に落としたカセットは、全部もどってきた。拾ってくれた人、ありがとう。好きなだけ遊んでいってくれ。' }, '全部か。おつかれさま', '……全部、ね']) },
    { id: 'news', name: '【速報】天気・花火・買い取り', posts: posts('news', [
      { by: '管理bot', text: `ただいまの街は${season}、${weather}。` },
      { by: '管理bot', text: show ? `海の花火は、10分ごと。次は「${soon?.pattern ?? '大輪'}」。高台か海岸からどうぞ。` : '海の花火は、夜7時から11時台まで、10分ごとに上がります。' },
      ...pick(buys, 4, day, 'buy').map(([b, id]) => `${callIt(b)}が、きょうは${thing(b, id).name}を2倍で買い取るって`),
    ]) },
    { id: 'odd', name: '【うわさ】この街、何かある', posts: posts('odd', odds) },
    { id: 'files', name: `【保管庫】持ちこまれたファイル（${count(den.files)}／${files.length}）`, posts: files.map((f, i) => [f, i]).filter(([, i]) => den.files >> i & 1).map(([f]) => ({ by: 'あなた', at: '保管中', text: f[1], note: f[0] })).concat(den.files ? [] : [{ by: '管理bot', at: '--', text: 'まだ何もありません。ファイルは、となりの端末から見つけてきてください。' }]) },
  ]
}

export function bbs({ panel, info }) {
  const $ = id => document.getElementById(id)
  function list() {
    const t = threadsOf(info())
    panel('GIKONET BBS', `<div class="bbs"><p class="bbHead">ギコネットへようこそ　いま見ている人：全員</p><ol>${t.map((t, i) => `<li><button data-i="${i}">${i + 1}: ${esc(t.name)} (${t.posts.length})</button></li>`).join('')}</ol></div>`)
    for (const b of $('contents').querySelectorAll('[data-i]')) b.onclick = () => read(+b.dataset.i)
  }
  function read(i) {
    const all = threadsOf(info()), t = all[i]
    panel('GIKONET BBS', `<div class="bbs"><h4>${esc(t.name)}</h4><dl>${t.posts.map((p, n) => `<dt>${n + 1} ：<b>${esc(p.by)}</b>：${esc(p.at)}</dt><dd>${esc(p.text)}${p.note ? `<small>${esc(p.note)}</small>` : ''}</dd>`).join('')}</dl><nav><button data-back>一覧にもどる</button><button data-next>つぎのスレッド</button></nav></div>`)
    $('contents').querySelector('[data-back]').onclick = list
    $('contents').querySelector('[data-next]').onclick = () => read((i + 1) % all.length)
  }
  return { list, read }
}
