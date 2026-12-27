// The song book of the karaoke box: karaoke films with the words in the picture, which their makers
// allow on other pages. Every one stays on YouTube and is only ever played by the official player;
// neither sound, picture nor words are kept here. In December 2026 each of them was tried in that
// player (TJ, KY, KaraFun and Sing King do not allow it, so none of theirs is listed).
// A line: id | title | singer | reading of the title | length
const makers = { uta: 'カラオケ歌っちゃ王', stingray: 'Stingray Karaoke', zoom: 'Zoom Karaoke', magic: 'MAGICSING' }
export const genres = [
  { key: 'pop', name: 'J-POP', lang: 'ja', by: 'uta', songs: `
MM-H6JlXDvw|Lemon|米津玄師|れもん|4:23
6Vn18qp2u0k|打上花火|DAOKO×米津玄師|うちあげはなび|4:49
j81-t5rNlj8|さよーならまたいつか！|米津玄師|さよーならまたいつか|3:30
1ZWHwwtxB3s|夜に駆ける|YOASOBI|よるにかける|4:29
mz0PE0bRYww|チェリー|スピッツ|ちぇりー|4:27
I5t3xAkalRI|ロビンソン|スピッツ|ろびんそん|4:24
YnEhSGBTNUY|楓|スピッツ|かえで|5:24
oPUdKnFKgi4|ありがとう|いきものがかり|ありがとう|6:04
HL9PpCn4TQo|SAKURA|いきものがかり|さくら|6:02
4_8dnBEqU8Y|YELL|いきものがかり|えーる|5:55
Tz9QrntHSD0|ハナミズキ|一青窈|はなみずき|5:27
H8MlgZohuhg|TSUNAMI|サザンオールスターズ|つなみ|5:22
-wNb77Rr4Z4|真夏の果実|サザンオールスターズ|まなつのかじつ|4:40
-PoNMQx8WEs|栄光の架橋|ゆず|えいこうのかけはし|5:21
2JLrbIXpsYQ|夏色|ゆず|なついろ|3:25
zduP-6somBM|マリーゴールド|あいみょん|まりーごーるど|5:10
trYpN6MUS_4|Pretender|Official髭男dism|ぷりてんだー|5:29
FP_Rw0_EkNU|高嶺の花子さん|back number|たかねのはなこさん|4:55
jBz1IaO2d90|ハッピーエンド|back number|はっぴーえんど|5:20
clC6jy_fBEw|未来予想図II|DREAMS COME TRUE|みらいよそうずつー|7:25
RcrJWXf54Es|First Love|宇多田ヒカル|ふぁーすとらぶ|4:20
8s7wX7Loc_8|愛をこめて花束を|Superfly|あいをこめてはなたばを|4:59
Gkue9ycJWIs|365日の紙飛行機|AKB48|さんびゃくろくじゅうごにちのかみひこうき|4:47
FH3VAK4nLN4|愛唄|GReeeeN|あいうた|4:01
aEaK6XJHCJ0|キセキ|GReeeeN|きせき|4:42
Kq_QDS4ALxk|世界に一つだけの花|SMAP|せかいにひとつだけのはな|4:43
IcV5p_ByA1M|One Love|嵐|わんらぶ|4:47
Nj7KZfGYTKQ|LOVEマシーン|モーニング娘。|らぶましーん|5:15
pzTyzMFtPZw|恋愛レボリューション21|モーニング娘。|れんあいれぼりゅーしょんにじゅういち|4:52
cug9hZTvq0k|CHE.R.RY|YUI|ちぇりー|3:38
9e_0NwEfISw|うっせぇわ|Ado|うっせぇわ|3:32
apIit4cxQjo|死ぬのがいいわ|藤井風|しぬのがいいわ|3:14
g9dQOYYKUWg|何なんw|藤井風|なんなん|5:24
Y_gG5iOltec|ドライフラワー|優里|どらいふらわー|4:49
F9aJx1VS5fU|ビリミリオン|優里|びりみりおん|3:59
RTEb7-7MD1A|晩餐歌|tuki.|ばんさんか|3:40
OZCPkvNMbIc|恋|星野源|こい|4:12
BoWTxsuVjdE|雪の華|中島美嘉|ゆきのはな|5:43
NLfTbtHIVPI|Everything|MISIA|えぶりしんぐ|6:49
WCyR_7ykQvc|ひまわりの約束|秦基博|ひまわりのやくそく|5:12
g0Reau3jHdU|奏(かなで)|スキマスイッチ|かなで|5:32
L_Z3Tgh9cmc|全力少年|スキマスイッチ|ぜんりょくしょうねん|4:34
p5LbN9oZTrY|蕾|コブクロ|つぼみ|6:04
vam8STJqui4|CAN YOU CELEBRATE?|安室奈美恵|きゃんゆーせれぶれいと|6:19
Yi83zggNVhc|未来へ|Kiroro|みらいへ|5:29
j8Ale7KvI8s|涙そうそう|夏川りみ|なだそうそう|4:23
GvASC11VtpI|島人ぬ宝|BEGIN|しまんちゅぬたから|5:20
RQVQR-qgzVo|春よ、来い|松任谷由実|はるよこい|4:45
JTki0nq6FDI|女々しくて|ゴールデンボンバー|めめしくて|4:14
JZkBEmi4Zt8|告白|Ayumu Imazu|こくはく|3:20
Z0_czf0fVOw|What is Love? -Japanese ver.-|TWICE|わっといずらぶ|3:36
HV1ZyQau3DU|Make you happy|NiziU|めいくゆーはっぴー|3:11` },
  { key: 'rock', name: 'ロック・バンド', lang: 'ja', by: 'uta', songs: `
2RyqHrxn1q0|小さな恋のうた|MONGOL800|ちいさなこいのうた|3:54
CguhCQzYgRY|リンダ リンダ|THE BLUE HEARTS|りんだりんだ|3:21
sLeqFIJkKT0|TRAIN TRAIN|THE BLUE HEARTS|とれいんとれいん|3:54
c7LwkLfXCe8|情熱の薔薇|THE BLUE HEARTS|じょうねつのばら|2:56
ZJC2Bd0xdak|青と夏|Mrs. GREEN APPLE|あおとなつ|4:33
u63Qik2QqJ4|ライラック|Mrs. GREEN APPLE|らいらっく|4:51
ypbsN94m-XY|僕のこと|Mrs. GREEN APPLE|ぼくのこと|5:31
2QIdkrVNM4s|天体観測|BUMP OF CHICKEN|てんたいかんそく|4:25
bzjkzDgrHeE|アゲハ蝶|ポルノグラフィティ|あげはちょう|4:43
ZPOjZAZhiwA|サウダージ|ポルノグラフィティ|さうだーじ|4:24
CtCf-nY2mLg|HONEY|L'Arc～en～Ciel|はにー|3:57
KSX-dSinue4|紅|X JAPAN|くれない|5:52
pQgQYXEpUMM|白日|King Gnu|はくじつ|4:43
-SfzSPVvK8I|怪獣の花唄|Vaundy|かいじゅうのはなうた|3:50
Hs6OvNYqXFE|前前前世 (movie ver.)|RADWIMPS|ぜんぜんぜんせ|4:42
a8z4TYX5IlY|スパークル [original ver.]|RADWIMPS|すぱーくる|6:50
8RHyERwsT-0|3月9日|レミオロメン|さんがつここのか|4:40
_tH-JD6ouqQ|粉雪|レミオロメン|こなゆき|5:23
7qrv7XYFiNo|負けないで|ZARD|まけないで|3:51
VXmo-0A2DeI|ultra soul|B'z|うるとらそうる|3:43
UcmDiQO_2zM|HANABI|Mr.Children|はなび|5:45
LALwBXsiR1I|ガッツだぜ!!|ウルフルズ|がっつだぜ|4:02
W0ImFv2r1BE|夜の踊り子|サカナクション|よるのおどりこ|5:00` },
  { key: 'anime', name: 'アニメ・映画', lang: 'ja', by: 'uta', songs: `
OACeSvKy6po|アイドル|YOASOBI|あいどる|3:41
ay0pbKL7_FM|怪物|YOASOBI|かいぶつ|3:31
rYWfThy6WCA|残酷な天使のテーゼ|高橋洋子|ざんこくなてんしのてーぜ|4:23
CcH-Rj8iSCM|魂のルフラン|高橋洋子|たましいのるふらん|5:27
7KUZZlrIrM0|紅蓮華|LiSA|ぐれんげ|4:00
NJDNfpX5pxA|炎|LiSA|ほむら|4:35
s3D41SLFrLg|リライト|ASIAN KUNG-FU GENERATION|りらいと|3:49
sCKvXHYa6ak|新時代|Ado|しんじだい|3:52
5MQGm6rysl0|私は最強|Ado|わたしはさいきょう|4:21
P58CUeBCrJ4|Bling-Bang-Bang-Born|Creepy Nuts|ぶりんばんばんぼーん|2:59
jHqS-swsziU|オトノケ|Creepy Nuts|おとのけ|3:16
S8vl69sdSao|廻廻奇譚|Eve|かいかいきたん|3:41
pF_2tI83A3o|KICK BACK|米津玄師|きっくばっく|3:22
EBV2MpvNiuE|IRIS OUT|米津玄師|あいりすあうと|2:31
ISn24XRHcTY|SPECIALZ|King Gnu|すぺしゃるず|4:06
pBY-4dDzpXQ|世界が終るまでは…|WANDS|せかいがおわるまでは|5:20
cykx29nz0N0|運命のルーレット廻して|ZARD|うんめいのるーれっとまわして|5:03
77HUpTM1Yn4|銀河鉄道999|ゴダイゴ|ぎんがてつどうすりーないん|3:32
8IDnr4HWI1k|創聖のアクエリオン|AKINO|そうせいのあくえりおん|4:47
sovYyCKw4Nw|ライオン|May'n/中島愛|らいおん|5:05
BGkmOiNb6F4|God knows...|平野綾|ごっどのうず|4:41
VMDNlDHcUJ0|ハレ晴レユカイ|平野綾 ほか|はれはれゆかい|3:42
TaLFfLeZcLc|となりのトトロ|井上あずみ|となりのととろ|4:23` },
  { key: 'vocaloid', name: 'ボカロ', lang: 'ja', by: 'uta', songs: `
_44thQJVxqk|千本桜|黒うさP feat.初音ミク|せんぼんざくら|4:07
Csdqi-54hbY|ワールドイズマイン|supercell|わーるどいずまいん|4:20
FN2mXGmWUsU|メルト|supercell|めると|4:20
62FcEgkD_k0|ワールズエンド・ダンスホール|wowaka feat.初音ミク、巡音ルカ|わーるずえんどだんすほーる|3:32
C5Q6Ib7gQ94|ハッピーシンセサイザ|EasyPop|はっぴーしんせさいざ|3:59
5HzM4WsXW2s|少女レイ|みきとP feat.初音ミク|しょうじょれい|4:47
VGhAraNMj1M|ロミオとシンデレラ|doriko feat.初音ミク|ろみおとしんでれら|4:41
YZSVrzu81MU|モニタリング|DECO*27|もにたりんぐ|3:08` },
  { key: 'showa', name: '昭和・歌謡曲', lang: 'ja', by: 'uta', songs: `
K8sD3q6lOYE|糸|中島みゆき|いと|5:11
u7o-zc7xJRg|時代|中島みゆき|じだい|4:17
qEeJDQNFNeA|地上の星|中島みゆき|ちじょうのほし|5:14
srJNYtG087Q|赤いスイートピー|松田聖子|あかいすいーとぴー|3:44
3bF0yrYocaw|青い珊瑚礁|松田聖子|あおいさんごしょう|3:38
t_Y2hnDOw7I|SWEET MEMORIES|松田聖子|すいーとめもりーず|4:33
ciqnTEeX-ho|DESIRE -情熱-|中森明菜|でざいあじょうねつ|4:31
QeZKeI2Kzeo|飾りじゃないのよ涙は|中森明菜|かざりじゃないのよなみだは|4:16
16PAjUZfnu4|秋桜|山口百恵|こすもす|3:44
IVRkUtg6rUg|さよならの向う側|山口百恵|さよならのむこうがわ|6:17
xMO_Ybit3jM|いい日旅立ち|山口百恵|いいひたびだち|4:22
RrrA9E5IIko|少年時代|井上陽水|しょうねんじだい|3:23
PSsehqwvSeA|ワインレッドの心|安全地帯|わいんれっどのこころ|4:11
ABLvFCj05-w|I LOVE YOU|尾崎豊|あいらぶゆー|4:25
zi9A1zkda-8|乾杯|長渕剛|かんぱい|5:35
8-1ExfkgA2Q|時の流れに身をまかせ|テレサ・テン|ときのながれにみをまかせ|4:13
krgqpdfzJVg|昴|谷村新司|すばる|4:40
tFM75J15Zhg|サライ|加山雄三、谷村新司|さらい|6:28
2Q23muU7sXI|木綿のハンカチーフ|太田裕美|もめんのはんかちーふ|3:50
YwCgA2j-QZQ|マツケンサンバII|松平健|まつけんさんばつー|4:57` },
  { key: 'enka', name: '演歌', lang: 'ja', by: 'uta', songs: `
350QsASKyT8|川の流れのように|美空ひばり|かわのながれのように|4:59
glO9AwtTipQ|愛燦燦|美空ひばり|あいさんさん|5:11
_K5MZAuVyi0|お祭りマンボ|美空ひばり|おまつりまんぼ|3:27
5NbL8sOdq6A|津軽海峡・冬景色|石川さゆり|つがるかいきょうふゆげしき|3:53
XBwRdVI3cG0|天城越え|石川さゆり|あまぎごえ|4:51
31Nen10yjAc|まつり|北島三郎|まつり|4:29
TMcr6oMq7OA|北の漁場|北島三郎|きたのりょうば|4:43
4qy5L125VUo|千曲川|五木ひろし|ちくまがわ|4:06
9WpTiq__Ig8|よこはま・たそがれ|五木ひろし|よこはまたそがれ|3:37
Y6bX2w3MlfY|居酒屋|五木ひろし、木の実ナナ|いざかや|3:55
3Y2VeLQSrLE|雪國|吉幾三|ゆきぐに|4:31
lbt6XlHCLug|酒よ|吉幾三|さけよ|4:12
rwa78DftteA|氷雨|日野美歌|ひさめ|4:30` },
  { key: 'kids', name: 'こども・合唱', lang: 'ja', by: 'uta', songs: `
YXiAwkn2fvk|さんぽ|井上あずみ、杉並児童合唱団|さんぽ|2:48
OyZvQeVX9Hw|アンパンマンのマーチ|ドリーミング|あんぱんまんのまーち|2:49
ksijBwOabPE|ドラえもんのうた|山野さと子|どらえもんのうた|3:01
hj2O-_lT4SE|夢をかなえてドラえもん|mao|ゆめをかなえてどらえもん|4:05
v8vOW64KuVQ|手のひらを太陽に|大和田りつこ|てのひらをたいように|2:19
Jgoo55O-8ig|どんぐりころころ|童謡|どんぐりころころ|0:53
QnURXkFXWJs|旅立ちの日に|平松混声合唱団|たびだちのひに|4:33` },
  { key: 'english', name: '洋楽', lang: 'en', by: 'stingray', songs: `
SswjdoAAJb8|Let It Be|The Beatles|れっといっとびー|4:18
Pex4LTVjFow|Hey Jude|The Beatles|へいじゅーど|7:26
oSppTWQq-Ac|Dancing Queen|ABBA|だんしんぐくいーん|3:55
iCt0fQlUw3c|Mamma Mia|ABBA|まんまみーあ|3:42
KNcY61AZYt0|Top Of The World|Carpenters|とっぷおぶざわーるど|2:59
bpOCVr4vMvo|Rolling In The Deep|Adele|ろーりんぐいんざでぃーぷ|4:02
A_p82uiUXPo|Easy On Me|Adele|いーじーおんみー|3:43
BOiXo1kdlIE|Perfect|Ed Sheeran|ぱーふぇくと|4:30
YiPE3U3QN1I|Shake It Off|Taylor Swift|しぇいくいっとおふ|3:48
hzScwAhJY7s|Livin' On A Prayer|Bon Jovi|りびんおんあぷれいやー|4:19
H9jyacXmVTQ|Don't Stop Believin'|Journey|どんとすとっぷびりーびん|4:27
6BXivcr9uvE|I Will Always Love You|Whitney Houston|おーるうぇいずらぶゆー|4:42
JJ9ctQw87YY|Can't Help Falling In Love|Elvis Presley|すきにならずにいられない|3:05
W97xBEq0-JA|Poker Face|Lady Gaga|ぽーかーふぇいす|4:03
v8h9WHY7-PU|Always Remember Us This Way|Lady Gaga|おーるうぇいずりめんばーあす|3:35
ct9E1ol-Z_s|Die With A Smile|Lady Gaga & Bruno Mars|だいうぃずあすまいる|4:20
pHl5ZicBPxI|Marry You|Bruno Mars|まりーゆー|3:53
MgP36HZE3Gs|Uptown Funk|Mark Ronson feat. Bruno Mars|あっぷたうんふぁんく|4:39
m1IuB25aLsY|Every Breath You Take|The Police|みつめていたい|4:22
pnJRZU4oAi8|Total Eclipse of the Heart|Bonnie Tyler|とーたるいくりぷす|5:37
yvEcMrstp80|Bohemian Rhapsody|Queen|ぼへみあんらぷそでぃ|6:05|zoom
5yebPm09eM0|Don't Stop Me Now|Queen|どんとすとっぷみーなう|3:49|zoom
hRqZLfkMThg|Yesterday Once More|Carpenters|いえすたでいわんすもあ|4:20|zoom
sQ6LePZ5cOY|Don't Look Back In Anger|Oasis|どんとるっくばっくいんあんがー|4:52|zoom
LA6VwQ0HXdE|Wonderwall|Oasis|わんだーうぉーる|3:57|zoom
Ve5tKGh1t8o|Stand By Me|Ben E. King|すたんどばいみー|3:07|zoom
TS6dkfcz1P4|Let It Go|Idina Menzel|れっといっとごー|3:48|zoom
z9NGyQPiz4k|Let Her Go|Passenger|れっとはーごー|4:23|zoom` },
  { key: 'korean', name: '韓国の歌', lang: 'ko', by: 'magic', songs: `
UPEk4_Ul2Yk|봄날 (Spring Day)|BTS|すぷりんぐでい ぽむなる 春の日|4:48
q3gSNIgVJuM|DNA|BTS|でぃーえぬえー|3:57
15Y_TQcCtSw|Butterfly|BTS|ばたふらい|4:22
9CICr2iTmYM|Body to Body|BTS|ぼでぃとぅぼでぃ|3:18|stingray
sn6xBXEJ4pE|밤편지 (夜の手紙)|IU|よるのてがみ ぱむぴょんじ|4:35
Jlwx_nuRXWU|옛사랑 (昔の恋)|IU|むかしのこい いぇっさらん|4:28
V63DCchOMiw|뱅뱅뱅 (BANG BANG BANG)|BIGBANG|ばんばんばん|4:01
wiTFaW-QqVk|봄여름가을겨울 (Still Life)|BIGBANG|すてぃるらいふ はるなつあきふゆ|3:26
LnJzd-iukqs|FOREVER 1|少女時代|ふぉーえばーわん|3:33
iBhpEvXTBYk|Whiplash|aespa|うぃっぷらっしゅ|3:12
jaB84jRXSTo|ATTITUDE|IVE|あてぃちゅーど|3:27
4z9XQ1iCYRo|Supernatural|NewJeans|すーぱーなちゅらる|3:15|uta
x8N9Xx_l6lo|여름아 부탁해 (夏よ、お願い)|BOL4|なつよおねがい よるま|3:58
pMBrAJ2NM20|외딴섬 로맨틱 (離れ島ロマンティック)|JANNABI|はなれじまろまんてぃっく|3:50
2DMGukMgBR0|부탁 (お願い)|LISA|おねがい ぷたく|3:45
svkRxGOsf-M|이제 나만 믿어요 (もう僕だけを信じて)|イム・ヨンウン|ぼくだけをしんじて|4:07
QU6xMpVauEU|너무 아픈 사랑은 사랑이 아니었음을|キム・グァンソク|つらすぎるあいは|4:36
dO2_iOtqWRI|바람이 불어오는 곳 (風の吹いてくる所)|キム・グァンソク|かぜのふいてくるところ|3:38` },
]

// How the names of singers written in kanji or Latin letters are read.
const readings = {
  米津玄師: 'よねづけんし', 'DAOKO×米津玄師': 'だをこ よねづけんし', YOASOBI: 'よあそび', 一青窈: 'ひととよう', あいみょん: 'あいみょん', 'Official髭男dism': 'おふぃしゃるひげだんでぃずむ ヒゲダン',
  'back number': 'ばっくなんばー', 'DREAMS COME TRUE': 'どりーむずかむとぅるー ドリカム', 宇多田ヒカル: 'うただひかる', Superfly: 'すーぱーふらい', AKB48: 'えーけーびー', GReeeeN: 'ぐりーん', SMAP: 'すまっぷ', 嵐: 'あらし', 'モーニング娘。': 'もーにんぐむすめ',
  YUI: 'ゆい', Ado: 'あど', 藤井風: 'ふじいかぜ', 優里: 'ゆうり', 'tuki.': 'つき', 星野源: 'ほしのげん', 中島美嘉: 'なかしまみか', MISIA: 'みーしゃ', 秦基博: 'はたもとひろ', 安室奈美恵: 'あむろなみえ', Kiroro: 'きろろ', 夏川りみ: 'なつかわりみ', BEGIN: 'びぎん', 松任谷由実: 'まつとうやゆみ ユーミン',
  'Ayumu Imazu': 'あゆむいまづ', TWICE: 'とぅわいす', NiziU: 'にじゅー', MONGOL800: 'もんごるはっぴゃく モンパチ', 'THE BLUE HEARTS': 'ざぶるーはーつ', 'Mrs. GREEN APPLE': 'みせすぐりーんあっぷる', 'BUMP OF CHICKEN': 'ばんぷおぶちきん', "L'Arc～en～Ciel": 'らるくあんしえる', 'X JAPAN': 'えっくすじゃぱん', 'King Gnu': 'きんぐぬー', Vaundy: 'ばうんでぃ',
  RADWIMPS: 'らっどうぃんぷす', ZARD: 'ざーど', "B'z": 'びーず', 'Mr.Children': 'みすたーちるどれん ミスチル', 高橋洋子: 'たかはしようこ', LiSA: 'りさ', 'ASIAN KUNG-FU GENERATION': 'あじあんかんふーじぇねれーしょん アジカン', 'Creepy Nuts': 'くりーぴーなっつ', Eve: 'いぶ', WANDS: 'わんず', AKINO: 'あきの', "May'n/中島愛": 'めいん なかじまめぐみ', '平野綾': 'ひらのあや', '平野綾 ほか': 'ひらのあや', 井上あずみ: 'いのうえあずみ', '井上あずみ、杉並児童合唱団': 'いのうえあずみ',
  '黒うさP feat.初音ミク': 'くろうさぴー はつねみく', supercell: 'すーぱーせる はつねみく', 'wowaka feat.初音ミク、巡音ルカ': 'をわか はつねみく めぐりねるか', EasyPop: 'いーじーぽっぷ', 'みきとP feat.初音ミク': 'みきとぴー はつねみく', 'doriko feat.初音ミク': 'どりこ はつねみく', 'DECO*27': 'でこにーな',
  中島みゆき: 'なかじまみゆき', 松田聖子: 'まつだせいこ', 中森明菜: 'なかもりあきな', 山口百恵: 'やまぐちももえ', 井上陽水: 'いのうえようすい', 安全地帯: 'あんぜんちたい', 尾崎豊: 'おざきゆたか', 長渕剛: 'ながぶちつよし', 谷村新司: 'たにむらしんじ', '加山雄三、谷村新司': 'かやまゆうぞう たにむらしんじ', 太田裕美: 'おおたひろみ', 松平健: 'まつだいらけん',
  美空ひばり: 'みそらひばり', 石川さゆり: 'いしかわさゆり', 北島三郎: 'きたじまさぶろう', 五木ひろし: 'いつきひろし', '五木ひろし、木の実ナナ': 'いつきひろし きのみなな', 吉幾三: 'よしいくぞう', 日野美歌: 'ひのみか', 山野さと子: 'やまのさとこ', mao: 'まお', 大和田りつこ: 'おおわだりつこ', 童謡: 'どうよう', 平松混声合唱団: 'ひらまつこんせいがっしょうだん',
  'The Beatles': 'びーとるず', ABBA: 'あば', Carpenters: 'かーぺんたーず', Adele: 'あでる', 'Ed Sheeran': 'えどしーらん', 'Taylor Swift': 'ていらーすうぃふと', 'Bon Jovi': 'ぼんじょび', Journey: 'じゃーにー', 'Whitney Houston': 'ほいっとにーひゅーすとん', 'Elvis Presley': 'えるびすぷれすりー', 'Lady Gaga': 'れでぃーがが', 'Lady Gaga & Bruno Mars': 'れでぃーがが ぶるーのまーず', 'Bruno Mars': 'ぶるーのまーず', 'Mark Ronson feat. Bruno Mars': 'まーくろんそん ぶるーのまーず', 'The Police': 'ぽりす', 'Bonnie Tyler': 'ぼにーたいらー', Queen: 'くいーん', Oasis: 'おあしす', 'Ben E. King': 'べんいーきんぐ', 'Idina Menzel': 'いでぃなめんぜる アナと雪の女王', Passenger: 'ぱっせんじゃー',
  BTS: 'びーてぃーえす 방탄소년단', IU: 'あいゆー 아이유', BIGBANG: 'びっぐばん 빅뱅', 少女時代: 'しょうじょじだい 소녀시대', aespa: 'えすぱ 에스파', IVE: 'あいぶ 아이브', NewJeans: 'にゅーじーんず 뉴진스', BOL4: 'ぼるぱるがんさちゅんぎ 볼빨간사춘기', JANNABI: 'じゃんなび 잔나비', LISA: 'りさ 리사', 'イム・ヨンウン': 'いむよんうん 임영웅', 'キム・グァンソク': 'きむぐぁんそく 김광석',
}
const seconds = s => s.split(':').reduce((a, b) => a * 60 + +b, 0)
export const library = genres.flatMap(g => g.songs.trim().split('\n').map(line => {
  const [film, title, singer, reading, long, by = g.by] = line.split('|')
  return { film, title, singer, reading, long: seconds(long), genre: g.key, lang: g.lang, by: makers[by] }
}))

// Hiragana and katakana, wide and narrow letters, capitals, spaces and marks make no difference.
export const plain = s => String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[^\p{L}\p{N}ー]/gu, '')
const keys = new Map()
const key = s => {
  if (!keys.has(s)) keys.set(s, [s.title, s.reading, s.singer, readings[s.singer] ?? ''].map(plain))
  return keys.get(s)
}
// Every word has to be found; what begins with it comes before what only holds it.
export function search(text, from = library) {
  const words = String(text).split(/[\s　]+/).map(plain).filter(Boolean)
  if (!words.length) return [...from]
  const found = []
  for (const [i, s] of from.entries()) {
    const k = key(s)
    let rank = 0
    if (words.every(w => {
      const at = k.findIndex(t => t.startsWith(w)), held = at < 0 ? k.findIndex(t => t.includes(w)) : -1
      rank += at >= 0 ? at : held >= 0 ? 6 + held : 0
      return at >= 0 || held >= 0
    })) found.push([rank, i, s])
  }
  return found.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(f => f[2])
}

// The number of a film in an address somebody pasted, or null.
export function filmId(text) {
  const s = String(text).trim()
  if (/^[\w-]{11}$/.test(s)) return s
  let u
  try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s) } catch { return null }
  const host = u.hostname.replace(/^(www|m|music)\./, ''), path = u.pathname.split('/').filter(Boolean)
  const id = host === 'youtu.be' ? path[0] : host === 'youtube.com' || host === 'youtube-nocookie.com' ? (path[0] === 'watch' ? u.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(path[0]) ? path[1] : null) : null
  return id && /^[\w-]{11}$/.test(id) ? id : null
}
// Where to look for a song that is not in the book.
export const seek = text => 'https://www.youtube.com/results?search_query=' + encodeURIComponent((String(text).trim() || '歌詞付き') + ' カラオケ')
