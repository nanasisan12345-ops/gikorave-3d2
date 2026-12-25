// The password that lets another device open the same purse: five of these words. Easy to write
// down and to say, and with 256 words and few tries a day nobody comes upon one by chance.
const list = `あさひ あじさい あひる あめだま あられ いかだ いちご いなほ いるか いわし うきわ うさぎ うちわ うみべ うめぼし うろこ
えいが えくぼ えのぐ えほん えんぴつ おかし おにぎり おふろ おまつり おみくじ おりがみ おんがく かえる かかし かがみ かざぐるま
かざみどり かだん かぶとむし かぼちゃ かまくら かみなり かもめ からかさ かるた かんてら がくふ きつね きのこ きびだんご きりん きんぎょ
くじら くまで くらげ くるみ くろねこ ぐんて けしごむ けむり げた こあら こいのぼり こうえん こおり こおろぎ こけし こたつ
こだま こねこ こはく こぶね こま こもれび さかな さくら さざなみ さつまいも さとう さんぽ ざくろ しいたけ しおかぜ しおひがり
しじみ したじき しばいぬ しまうま しゃしん しろくま じてんしゃ すいか すいとう すすき すずめ すずらん すなはま すみれ せっけん せみ
せんこう せんたく せんぷうき そうめん そらまめ そろばん たいやき たいよう たいこ たけうま たけのこ たこあげ たぬき たまご たんぽぽ だいこん
だるま ちくわ ちょうちん ちりとり つくし つばさ つばめ つぼみ つみき つらら つりざお てがみ てぶくろ てまり でんしゃ でんわ
とうだい とうふ とけい とびら とまと とんぼ どんぐり どうぶつ ながぐつ なぎさ なすび なつやすみ なでしこ なのはな なみのり ならく
にじいろ にしん にわとり にんじん にんぎょう ぬいぐるみ ぬりえ ねぎ ねこ ねずみ ねむりねこ のうさぎ のきした のはら のれん のりまき
はがき はくちょう はしご はちみつ はっぱ はなび はなみ はまぐり はりねずみ ばいおりん ばけつ ひかり ひこうき ひつじ ひなた ひまわり
ひやしんす ひょうたん びーだま びわ ふうせん ふうりん ふえ ふくろう ふじさん ふなで ふでばこ ふろしき ぶどう ぶらんこ へいわ へちま
べんとう ほうき ほうせき ほしぞら ほたてがい ほたるぶくろ ほっきょく ほとけのざ ぼうし まきがい まくら まつかさ まつぼっくり まどべ まめまき まんげつ
みかづき みかん みずうみ みずたま みずでっぽう みちくさ みつばち みどり みなと みのむし むぎわら むささび むらさき めいろ めがね めだか
めんこ もぐら もくれん もなか もみじ ももいろ もんしろ やかん やぎ やじろべえ やどかり やまびこ やまぶき ゆうひ ゆうやけ ゆきだるま
ゆきだま ゆげ ゆのみ ゆびわ ゆりかご ようせい よあけ よぞら よつば らくだ らっぱ らむね りす りぼん りんご れもん`.split(/\s+/)
export const words = list
export const spoken = 5
export function phrase(random = n => crypto.getRandomValues(new Uint32Array(1))[0] % n) {
  return Array.from({ length: spoken }, () => words[random(words.length)]).join('・')
}
// As it is typed on another device: with or without marks between the words, in either kana.
export const plain = text => String(text).normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[^ぁ-ゖー]/g, '')
