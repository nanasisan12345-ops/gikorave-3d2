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
  やきそば屋台:[['ソースやきそば','soba'],['目玉焼きのせ','sobaegg']],
  わたあめ屋台:[['白いわたあめ','cloud'],['いちごわたあめ','cloudpink']],
  たいやき屋台:[['つぶあん','taiyaki'],['カスタード','taiyaki']],
  じゃがバター屋台:[['じゃがバター','potato'],['塩じゃがバター','potato']],
  かき氷屋台:[['レモン','icelemon'],['メロン','icemelon'],['ブルーハワイ','iceblue'],['ぶどう','icegrape'],['いちご','ice']],
  たこやき屋台:[['ソースたこやき','tako'],['ねぎだこ','negi']],
  冷やしきゅうり屋台:[['冷やしきゅうり','cucumber'],['チョコバナナ','banana'],['冷えたラムネ','ramune']],
}
menus.BARギコ下階=menus.BARギコ
const styles=new Set(Object.values(menus).flat().map(item=>item[1]))
const drinks=new Set('lemon blue mint sunset ramune pink cream coffee latte milk tea'.split(' '))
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
