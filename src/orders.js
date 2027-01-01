import { styles as bowls } from './gyudon.js'
import { monaDrinks, monaMenu } from './mona-menu.js'
import { cinemaMenu } from './cinema-menu.js'
// The wire format uses stable serving styles. Dish names stay in the menu.
export const menus={
  青果店:[['りんご','apple'],['みかん','orange']],
  珈琲豆:[['浅煎りブレンド','coffee'],['深煎りミルク珈琲','latte']],
  カステラ:[['蜂蜜カステラ','sponge'],['抹茶カステラ','matcha']],
  和菓子:[['いちご大福','mochi'],['三色だんご','dango']],
  風見亭:[['焼き鮭定食','salmon'],['親子丼','egg']],
  '喫茶☆銀河':[['星空ソーダ','blue'],['銀河プリン','pudding']],
  宵待:[['琥珀ジンジャー','lemon'],['ショコラケーキ','choco']],
  洋食ハトヤ:[['ハンバーグ','steak'],['エビフライ','shrimp']],
  レモンソーダ:[['はちみつレモン','lemon'],['ミントレモン','mint']],
  月見堂:[['月見団子','moon'],['みたらし団子','mitarashi']],
  ラムネ:[['ビー玉ラムネ','ramune'],['いちごラムネ','pink']],
  海風荘:[['朝のおにぎり','rice'],['湯上がり牛乳','milk']],
  うどん:[['きつねうどん','udon'],['月見うどん','tsukimi'],['天ぷらうどん','tempura']],
  夜ふかし:[['ホットココア','coffee'],['深夜のトースト','toast']],
  ミズイロ:[['海色パフェ','parfait'],['クリームソーダ','cream']],
  茶房:[['お抹茶','tea'],['桜もち','sakura']],
  夕月堂:[['焼きたてどら焼き','dora'],['栗どら焼き','chestnut']],
  夕映え:[['夕焼けスカッシュ','sunset'],['オレンジタルト','tart']],
  たこ焼き:[['ソースたこ焼き','tako'],['ねぎ塩たこ焼き','negi']],
  波音カフェ:[['季節のいちごタルト','berry'],['波音ブレンド','latte']],
  海の家:[['いちごのかき氷','ice'],['やきそば','soba']],
  浜手ベーカリー:[['塩バタートースト','toast'],['はちみつ角カステラ','sponge']],
  モザイククレープ:[['いちごクレープ','berry'],['チョコクレープ','choco']],
  港のジェラート:[['ミルクジェラート','cream'],['果実のパルフェ','parfait']],
  波止場スタンド:[['港のブレンド','coffee'],['瀬戸内レモネード','lemon']],
  吉野家:[['牛丼','beef'],['ねぎ玉牛丼','egg']],
  コンビニ:[['おにぎり','rice'],['牛乳','milk']],
  宴会場:[['おにぎり','rice'],['エビフライ','shrimp']],
  '地下街居酒屋名無し':[['焼きおにぎり','toast'],['枝豆','beans']],
  '地下街バー774':[['ライムソーダ','mint'],['港の夕焼け','sunset']],
  バー:[['レモンジンジャー','lemon'],['夜空ソーダ','blue']],
  BARギコ:[['ギコスカッシュ','blue'],['メロンクリーム','cream']],
  秘密のバー:[['夜更けのミント','mint'],['ピーチフィズ','pink']],
  ホテルのレストラン:[['薪窯のマルゲリータ','pizza'],['牛ほほ肉の赤ワイン煮','steak'],['海老の香草パン粉焼き','shrimp'],['レモンのタルト','tart'],['食後の珈琲','coffee']],
  ホテルのバー:[['夕なぎのソーダ','sunset'],['ミントレモネード','mint'],['チョコレートケーキ','choco']],
  やきそば屋台:[['ソースやきそば','soba'],['目玉焼きのせ','sobaegg']],
  わたあめ屋台:[['白いわたあめ','cloud'],['いちごわたあめ','cloudpink']],
  たいやき屋台:[['つぶあん','taiyaki'],['カスタード','taiyaki']],
  じゃがバター屋台:[['じゃがバター','potato'],['塩じゃがバター','potato']],
  かき氷屋台:[['レモン','icelemon'],['メロン','icemelon'],['ブルーハワイ','iceblue'],['ぶどう','icegrape'],['いちご','ice']],
  たこやき屋台:[['ソースたこやき','tako'],['ねぎだこ','negi']],
  冷やしきゅうり屋台:[['冷やしきゅうり','cucumber'],['チョコバナナ','banana'],['冷えたラムネ','ramune']],
}
menus.BARギコ下階=menus.BARギコ
menus.もなちゃと=monaMenu
menus.星空シネマ=cinemaMenu
// Poured at the counter of a bar: name, style, what is in it, strength from 1 to 3.
export const cellar={
  '地下街居酒屋名無し':[['生ビール','beer','よく冷えたジョッキで',1],['梅酒ロック','umeshu','丸い氷をひとつ',2],['熱燗','sake','とっくりでどうぞ',2]],
  '地下街バー774':[['ハイボール','highball','ウイスキーと炭酸、レモン',1],['モヒート','mojito','ラム、ミント、ライム',1],['モスコミュール','mule','ウォッカ、ジンジャー、ライム',2]],
  バー:[['テキーラ・サンライズ','sunrise','テキーラ、オレンジ、ざくろ',1],['オールドファッションド','oldfash','ウイスキー、砂糖、ビターズ',3],['ドライ・マティーニ','martini','ジン、ベルモット、オリーブ',3]],
  BARギコ:[['生ビール','beer','よく冷えたジョッキで',1],['ハイボール','highball','ウイスキーと炭酸、レモン',1],['マルガリータ','margarita','テキーラ、ライム、塩のふち',2]],
  ホテルのバー:[['マルガリータ','margarita','テキーラ、ライム、塩のふち',2],['テキーラ・サンライズ','sunrise','テキーラ、オレンジ、ざくろ',1],['オールドファッションド','oldfash','ウイスキー、砂糖、ビターズ',3],['ドライ・マティーニ','martini','ジン、ベルモット、オリーブ',3]],
  秘密のバー:[['モヒート','mojito','ラム、ミント、ライム',1],['ドライ・マティーニ','martini','ジン、ベルモット、オリーブ',3],['ないしょの一杯','secret','何が入っているかは、ないしょ',3]],
}
cellar.BARギコ下階=cellar.BARギコ
export const water=['お水','water','','']
const spirits=[...Object.values(cellar).flat(),water].map(item=>item[1])
// Not sold anywhere: grilled at the hearth, whole, as a slice, or black.
const grilled=['yaki','yakimi','koge']
const styles=new Set([...Object.values(menus).flat().map(item=>item[1]),...spirits,...grilled,...bowls])
const drinks=new Set([...'lemon blue mint sunset ramune pink cream coffee latte milk tea cola'.split(' '),...spirits,...monaDrinks.map(item=>item[1])])
export function validOrder(kind,left){
  return styles.has(kind)&&Number.isInteger(left)&&left>=0&&left<=3
}
// Indoors, on the beach and round the festival stalls a dish stays in the hand.
export const servedIn=room=>room.startsWith('door')||room==='sea'||room==='jinja'
export function visibleOrder(room,swim,kind,left){
  if(swim || !validOrder(kind,left))return false
  if(servedIn(room))return true
  return menus.レモンソーダ.some(item=>item[1]===kind)
}
export function serve(p,[name,kind]){
  p.meal={name,kind,left:3,verb:drinks.has(kind)?'飲む':'食べる'}
  p.biteAt=-Infinity
}
export function bite(p,t){
  if(!p.meal?.left||t-p.biteAt<1)return false
  p.meal.left--
  p.biteAt=t
  return true
}
export function finished(p,t){
  return p.meal?.left===0&&t-p.biteAt>=1
}
