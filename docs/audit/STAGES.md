# ステージ調査　｜　2026年12月12日

[公式サイトの公開バージョン](https://gikopoipoi.net/api/version)と[公開ソース](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb)はともに758。[登録表](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms.ts)は固定45＋季節等で構成が変わる9の計54地点。海辺の町34、ギコっぽいぽい15、ＢＡＲギコの町5。[通常一覧](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/main.ts#L2288-L2293)から外れるのは「忘れられた開発局」「転落死しました！」の2地点。「秘密のバー」は通常一覧の対象。labyrinth は登録なし。

[日本語名](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/langs/ja.json5#L199-L255)と各部屋の背景・小物・扉定義を照合。色は12月の構成を基準にした目視メモ。公式の部屋へログインして検証した記録ではない。図版や立体モデルは取り込まない。井戸Ｂは参照先に plants.svg がないため、背景と他の小物から判断した。

## 最初に理解したい動線

- 通常の入口は開発局通り。左はバー通り、右は階段、下はカフェ通り。局の扉と遮断機は別の行き先。通りに初期位置が4か所ある。
- 石段は下の左が開発局通り、右がカフェ通り。上ではどちらも高台へ続く。高台側の右出口はサイロ行きで、戻りは対称ではない。
- 噴水広場へは開発局通り → カフェ通り → 学校通り → バス停 → 電車 → 噴水広場。海岸はバス停の左。高台から浜が見えても直結はしない。
- 3Dの初期試作では中間の未整備部分を短い散策路に集約し、眺望と坂道を先に検証する。下記は参照先の調査結果で、試作の実装状況とは別。
- 旧開発局は忘れられた開発局、BAD END は転落死しました！、吉野屋は吉野家。追加は交番ともなちゃと。旧UnityのNeon ClubとPsy Roomはこの一覧に含まれない。開発局の内装など順序指定のない部分は8に仮置き。

座席は定義された座標数、枠は配信設定数。部屋名から該当の定義へ移動できる。

## 1　最初の街並み

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[開発局通り](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/admin_st.ts)|瓦屋根と塀、対局卓、遮断機、街灯、マンホール|灰白の道路と朱の差し色。待ち合わせの路地|バー通り、開発局、ラヂヲ局、カフェ通り、高台の階段、秘密のバー、地下街、忘れられた開発局|5 / 0|
|[噴水広場](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/bar_giko_square.ts)|中央噴水、交番、店舗、ベンチ、背の高い街灯|橙の煉瓦に淡い水色。人の往来が多い広場|電車、ＢＡＲギコ、吉野家、もなちゃと、コンビニ、ハッカーのアジト、競技場、四畳半、眼鏡屋、カラオケボックス、交番|7 / 3|
|[高台](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/takadai.ts)|瓦屋根の休憩所、望遠鏡、焚火、電話ボックスと地蔵|緑の斜面から金色の浜と青い海を見渡す|高台の階段、サイロ|5 / 2|
|[高台の階段](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/kaidan.ts)|樹間を抜ける二筋の石段。上下に分岐|木陰の深緑と白い石。登るほど空が開ける|開発局通り、カフェ通り、高台|0 / 0|
|[海岸](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/seashore.ts)|白波と水平線、並んだ低い座席|黄砂と浅葱色。遮るものが少ない浜辺|バス停|12 / 0|

## 2　ダンス会場

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[ラヂヲ局 第2スタジオ BEAT GIKO](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/radio_room2.ts)|発光床が二面、ターンテーブル、壁際の席|群青とレモン色。小さなダンススタジオ|ラヂヲ局 舞台裏、ラヂヲ局|8 / 1|
|[宴会場](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/enkai.ts)|紅白幕の木舞台、膳と座布団の列、障子|畳色とえんじ。余興を囲む大広間|カフェ通り|90 / 3|

## 3　酒場街

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[ＢＡＲギコ](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/bar_giko.ts)|長い折れカウンター、瓶棚、赤い丸椅子に黒い卓|薄灰と深緑。卓ごとに談笑できる|噴水広場、ＢＡＲギコ 下階|53 / 3|
|[ＢＡＲギコ 下階](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/bar_giko2.ts)|中央柱と島状のカウンター、外周の卓|緑と黒の天板に赤い腰掛け。奥行きのある下階|ＢＡＲギコ|58 / 1|
|[バー](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/bar.ts)|コの字の酒棚、卓上灯、小卓、はしごと床口|赤茶と琥珀の小さな灯り|バー通り、地下街|19 / 2|
|[秘密のバー](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/admin_bar.ts)|一直線のカウンター、二つの丸卓、酒瓶|葡萄色と焦茶。人目を避けた小部屋|開発局通り|24 / 2|
|[バー通り](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/bar_st.ts)|煉瓦の店、赤い自販機、青いベンチ、屋上タンク|赤褐色と空色。角で休める路地|バー、学校通り、鰻道、屋台、開発局通り、地下街|10 / 0|
|[地下街](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/basement.ts)|煉瓦の壁、複数のはしご、のれんと店先の灯り|赤錆と紫。小さな地下の飲食街|バー、バー通り、地下街 居酒屋 名無し、地下街 バー774、開発局通り、学校通り、カフェ通り|0 / 0|
|[地下街 居酒屋 名無し](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/izakaya774.ts)|座卓と酒器、床の間の掛け軸、障子|若草色と梅紫。畳の小宴席|地下街|9 / 3|
|[地下街 バー774](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/bar774.ts)|露出配管、長いカウンター、青いスツール|銀灰と黒。工業的な地下バー|地下街|11 / 0|

## 4　社寺と憩いの場

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[神社](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/jinja.ts)|社殿、参道、石灯籠、絵馬、対局卓と竹|朱、土、竹の緑。静かな境内|神社入り口、祭屋台|13 / 4|
|[神社入り口](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/jinja_st.ts)|鳥居、狐像、石碑、道を覆う竹|朱と緑。街から境内に入る境目|神社、鰻道|4 / 0|
|[サイロ](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/silo.ts)|円筒屋上、ピアノ、遠くの風車|星明かりの紺と白。孤立した眺望点|転落死しました！、高台|1 / 2|
|[囲炉裏](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/irori.ts)|自在鉤の鍋、角炉、行灯、座布団と階段|暗い板間に橙の火。近くで話す場所|小川、屋根|12 / 1|
|[井戸Ａ](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/idoA.ts)|水を囲む石の輪、草むらと丸椅子|明るい黄緑と水色。草の庭|カフェ通り|12 / 1|
|[井戸Ｂ](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/idoB.ts)|石の井戸、花壇と四方の席|黄緑に色とりどりの花。花の庭|カフェ通り|12 / 0|

## 5　放送局

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[ラヂヲ局](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/radio.ts)|番号付きの赤い扉、ポスターと待合席|乳白色と赤。収録室を選ぶ前室|開発局通り、ラヂヲ局 第1スタジオ、ラヂヲ局 楽屋、ラヂヲ局 第2スタジオ BEAT GIKO、ラヂヲ局 第3スタジオ G-SQUID|12 / 0|
|[ラヂヲ局 第1スタジオ](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/radio_room1.ts)|案内パネルと規則正しく並ぶ丸椅子|白い壁と淡い灰色。簡素な公開収録室|ラヂヲ局|26 / 2|
|[ラヂヲ局 第3スタジオ G-SQUID](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/radio_room3.ts)|木舞台、ドラム、ピアノ、マイク、スピーカー|深紅と黒。生演奏のライブハウス|ラヂヲ局、ラヂヲ局 舞台裏|18 / 3|
|[ラヂヲ局 楽屋](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/radio_gakuya.ts)|鏡台、黒板、畳と長机、座布団|生成りと緑。出演前の控室|ラヂヲ局 舞台裏、ラヂヲ局|15 / 0|
|[ラヂヲ局 舞台裏](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/radio_backstage.ts)|狭い連絡通路、両端の小像、床の矢印|灰一色に白い目印。演者の近道|ラヂヲ局 楽屋、ラヂヲ局 第2スタジオ BEAT GIKO、ラヂヲ局 第3スタジオ G-SQUID|0 / 0|

## 6　学校と競技場

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[学校 教室](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/school.ts)|緑の黒板と独立した机・椅子|木と白壁。小さなホームルーム|学校 廊下|9 / 0|
|[学校 国際科教室](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/school_international.ts)|白板、旗、地図、花瓶と窓|明灰と青い窓。交流教室|学校 廊下|12 / 3|
|[学校 パソコンルーム](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/school_pc.ts)|パソコンの列、背面の白板と空調|薄黄の机と青い窓。機器が整列する教室|学校 廊下|12 / 1|
|[学校 廊下](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/school_rouka.ts)|教室札、引き戸、掲示、購買部|アイボリーに青い案内。校内の分岐|学校 国際科教室、学校 教室、学校 校庭、学校通り、学校 パソコンルーム|0 / 0|
|[学校 校庭](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/school_ground.ts)|ブランコ、ジャングルジム、砂場、小屋|赤屋根と淡い砂。遊具を囲む庭|学校 廊下、学校 体育館、バス停|11 / 0|
|[学校 体育館](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/taiikukan.ts)|木床のコート、緞帳、舞台、バスケットゴール|焦茶と金の舞台灯。客席も取れる大空間|学校 校庭|22 / 3|
|[学校通り](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/school_st.ts)|横断歩道、校門、塀、街灯とマンホール|灰白に黄色の縁石。学校前の交差点|バス停、学校 廊下、バー通り、カフェ通り、地下街|0 / 0|
|[競技場](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/kyougijou.ts)|競走レーン、芝、ベンチと計時表示|赤いトラックと緑のフィールド。広い屋外|噴水広場|32 / 3|

## 7　暮らしと商店

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[四畳半](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/yojouhan.ts)|こたつ、古いテレビ、冷蔵庫と本棚|薄緑の畳と茶の家具。冬はこたつ布団|噴水広場|9 / 2|
|[カラオケボックス](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/karaoke_box.ts)|モニター、マイク、選曲端末、ソファ|暗紫と小さな色光。内向きの個室|噴水広場|9 / 3|
|[コンビニ](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/konbini.ts)|レジ、陳列棚、冷凍ケースと飲料棚|赤と白に多色の商品。季節の売場|噴水広場|1 / 1|
|[カフェ通り](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/cafe_st.ts)|日よけ、テラス卓、市松の舗装と水路|えんじと白に水色。開放的な歩行者空間|井戸Ａ、井戸Ｂ、高台の階段、開発局通り、学校通り、宴会場、地下街|21 / 0|
|[屋台](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/yatai.ts)|木の屋台、赤提灯、のれん、丸椅子と電柱|木肌と朱。通り角の一軒|バー通り|6 / 0|
|[祭屋台](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/matsuri.ts)|提灯の列、縁日の露店、景品と鉄板|多色の幕。夏は夜、それ以外は昼|神社|0 / 2|
|[吉野家](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/yoshinoya.ts)|向かい合う長いカウンター、赤い椅子、短冊|橙と白の牛丼店。新版での仮称は「まちの丼屋」|噴水広場|26 / 1|
|[電車](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/densha.ts)|ロングシート、つり革、複数の乗降扉|薄灰に赤い座面。横長の車内|バス停、噴水広場、小川|24 / 1|
|[眼鏡屋](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/meganeya.ts)|眼鏡のガラスケース、レジ、吊り照明|紫の外壁と明るい橙。小さな専門店|噴水広場|1 / 2|
|[ハッカーのアジト](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/nerd_office.ts)|端末、無線機、機器棚、会議卓と座布団|薄茶と灰。機材に囲まれる作業場|噴水広場|13 / 1|

## 8　接続地点ほか

|部屋|目印|色と雰囲気|出て行ける場所|座席 / 枠|
|---|---|---|---|---|
|[鰻道](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/long_st.ts)|長い石畳、瓦塀、引き戸、竹と縦看板|灰と木肌。神社までの細長い道|バー通り、神社入り口|1 / 0|
|[小川](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/river.ts)|小橋、木立、ベンチ、浅い流れ|冬は白と淡い青。桜や蛍など季節差あり|電車、囲炉裏|4 / 0|
|[バス停](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/busstop.ts)|赤い上屋、標識、ベンチ、点字ブロック|赤と黄色。浜と市街の乗り換え点|学校 校庭、学校通り、電車、海岸|4 / 0|
|[屋根](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/yane.ts)|急な屋根と開口部、はしご、注連縄|紫の空と暗褐色。夜の隠れ場所|囲炉裏、屋根裏|4 / 2|
|[屋根裏](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/yaneura.ts)|丸窓、玩具の棚、網、わら座と段板|薄暗い茶色に窓の光。小さな収納空間|屋根|6 / 2|
|[転落死しました！](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/badend.ts)|黒地に赤い終端表示。通常出口なし|特殊な到達演出。新版では復帰操作が必要|なし|0 / 0|
|[開発局](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/admin.ts)|畳の二間、長卓と丸卓、座布団、障子|薄緑と紫。集まって相談する座敷|開発局通り|16 / 3|
|[忘れられた開発局](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/admin_old.ts)|一間の畳、丸卓、小さな棚と座布団|白壁と若草。簡素な隠し部屋|開発局通り|8 / 1|
|[もなちゃと](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/monachat.ts)|長い白い棚、赤い席と色光|濃緑と白。薄暗い小部屋|噴水広場|6 / 3|
|[交番](https://github.com/iccanobif/gikopoi2/blob/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/src/backend/rooms/koban.ts)|受付台、折り畳み椅子、事務机と無線機|灰と青緑。通りを見守る詰所|噴水広場|4 / 2|

## 出入口の対応

原作の格子座標で「出発 → 到着」を記載。3Dの座標や画面上の上下とは異なる。別室へ出る127件を照合し、すべての到着先の存在を確認。同室内の移動24件と出口でない12件は下表から除外した。＊は到着点が同じ扉に直接戻らない経路。

|出発地点|座標と行き先|
|---|---|
|開発局通り|(0,2) → バー通り (9,2)<br>(2,4) → 開発局 (10,0)<br>(7,4) → ラヂヲ局 (1,0)<br>(7,0) → カフェ通り (8,11)<br>(9,2) → 高台の階段 (0,0)<br>(0,8) → 秘密のバー (6,0)＊<br>(2,0) → 地下街 (8,3)<br>(9,7) → 地下街 (9,3)<br>(2,7) → 忘れられた開発局 (6,0)＊|
|噴水広場|(11,21) → 電車 (0,7)<br>(17,17) → ＢＡＲギコ (7,19)<br>(4,15) → 吉野家 (11,7)<br>(0,12) → もなちゃと (6,6)<br>(23,11) → コンビニ (0,6)<br>(5,17) → ハッカーのアジト (9,0)<br>(9,0) → 競技場 (8,2)<br>(18,4) → 四畳半 (5,5)<br>(12,0) → 眼鏡屋 (14,15)<br>(19,15) → カラオケボックス (0,0)<br>(4,7) → 交番 (5,0)|
|高台|(1,0) → 高台の階段 (0,10)<br>(5,0) → サイロ (11,5)|
|高台の階段|(0,0) → 開発局通り (9,2)<br>(4,0) → カフェ通り (10,10)<br>(0,10) → 高台 (1,0)<br>(4,10) → 高台 (5,0)＊|
|海岸|(8,9) → バス停 (0,2)|
|ラヂヲ局 第2スタジオ BEAT GIKO|(0,1) → ラヂヲ局 舞台裏 (2,4)<br>(10,4) → ラヂヲ局 (0,8)|
|宴会場|(20,8) → カフェ通り (4,2)|
|ＢＡＲギコ|(7,19) → 噴水広場 (17,17)<br>(13,19) → ＢＡＲギコ 下階 (0,15)|
|ＢＡＲギコ 下階|(0,15) → ＢＡＲギコ (13,19)|
|バー|(8,4) → バー通り (4,5)<br>(0,0) → バー通り (0,8)＊<br>(3,7) → 地下街 (0,2)|
|秘密のバー|(11,0) → 開発局通り (2,4)＊|
|バー通り|(4,5) → バー (8,4)<br>(7,0) → 学校通り (3,7)<br>(7,8) → 鰻道 (1,0)<br>(9,8) → 屋台 (7,0)<br>(9,2) → 開発局通り (0,2)<br>(8,4) → 地下街 (1,3)|
|地下街|(0,2) → バー (3,7)<br>(1,3) → バー通り (8,4)<br>(3,3) → 地下街 居酒屋 名無し (5,0)<br>(6,3) → 地下街 バー774 (4,0)<br>(8,3) → 開発局通り (2,0)<br>(9,3) → 開発局通り (9,7)<br>(1,0) → 学校通り (4,1)<br>(8,0) → カフェ通り (3,5)|
|地下街 居酒屋 名無し|(5,0) → 地下街 (3,3)|
|地下街 バー774|(4,0) → 地下街 (6,3)|
|神社|(14,4) → 神社入り口 (0,2)<br>(13,10) → 祭屋台 (17,0)|
|神社入り口|(0,2) → 神社 (14,4)<br>(8,2) → 鰻道 (0,30)|
|サイロ|(6,0) → 転落死しました！ (-100,-100)＊<br>(11,5) → 高台 (5,0)|
|囲炉裏|(0,10) → 小川 (7,0)<br>(3,0) → 屋根 (1,0)|
|井戸Ａ|(0,0) → カフェ通り (10,6)|
|井戸Ｂ|(0,7) → カフェ通り (10,1)|
|ラヂヲ局|(1,0) → 開発局通り (7,4)<br>(0,2) → ラヂヲ局 第1スタジオ (6,6)<br>(0,6) → ラヂヲ局 楽屋 (8,5)<br>(0,8) → ラヂヲ局 第2スタジオ BEAT GIKO (10,4)<br>(2,9) → ラヂヲ局 第3スタジオ G-SQUID (10,0)|
|ラヂヲ局 第1スタジオ|(6,6) → ラヂヲ局 (0,2)|
|ラヂヲ局 第3スタジオ G-SQUID|(10,0) → ラヂヲ局 (2,9)<br>(0,1) → ラヂヲ局 舞台裏 (2,7)|
|ラヂヲ局 楽屋|(0,5) → ラヂヲ局 舞台裏 (2,1)<br>(8,5) → ラヂヲ局 (0,6)|
|ラヂヲ局 舞台裏|(2,1) → ラヂヲ局 楽屋 (0,5)<br>(2,4) → ラヂヲ局 第2スタジオ BEAT GIKO (0,1)<br>(2,7) → ラヂヲ局 第3スタジオ G-SQUID (0,1)|
|学校 教室|(7,2) → 学校 廊下 (0,5)|
|学校 国際科教室|(8,1) → 学校 廊下 (0,2)|
|学校 パソコンルーム|(0,1) → 学校 廊下 (4,1)|
|学校 廊下|(0,2) → 学校 国際科教室 (8,1)<br>(0,5) → 学校 教室 (7,2)<br>(1,0) → 学校 校庭 (4,8)<br>(4,4) → 学校通り (0,5)<br>(4,1) → 学校 パソコンルーム (0,1)|
|学校 校庭|(4,8) → 学校 廊下 (1,0)<br>(0,5) → 学校 体育館 (10,10)<br>(5,0) → バス停 (6,4)|
|学校 体育館|(10,10) → 学校 校庭 (0,5)|
|学校通り|(0,2) → バス停 (7,2)<br>(0,5) → 学校 廊下 (4,4)<br>(3,7) → バー通り (7,0)<br>(5,2) → カフェ通り (0,8)<br>(4,1) → 地下街 (1,0)|
|競技場|(8,2) → 噴水広場 (9,0)|
|四畳半|(5,5) → 噴水広場 (18,4)|
|カラオケボックス|(0,0) → 噴水広場 (19,15)|
|コンビニ|(0,6) → 噴水広場 (23,11)|
|カフェ通り|(10,6) → 井戸Ａ (0,0)<br>(10,1) → 井戸Ｂ (0,7)<br>(10,10) → 高台の階段 (4,0)<br>(8,11) → 開発局通り (7,0)<br>(0,8) → 学校通り (5,2)<br>(4,2) → 宴会場 (20,8)<br>(3,5) → 地下街 (8,0)|
|屋台|(7,0) → バー通り (9,8)|
|祭屋台|(17,0) → 神社 (13,10)|
|吉野家|(11,7) → 噴水広場 (4,15)|
|電車|(0,12) → バス停 (3,0)<br>(0,7) → 噴水広場 (11,21)<br>(0,2) → 小川 (8,5)|
|眼鏡屋|(14,15) → 噴水広場 (12,0)|
|ハッカーのアジト|(9,0) → 噴水広場 (5,17)|
|鰻道|(1,0) → バー通り (7,8)<br>(0,30) → 神社入り口 (8,2)|
|小川|(8,5) → 電車 (0,2)<br>(7,0) → 囲炉裏 (0,10)|
|バス停|(6,4) → 学校 校庭 (5,0)<br>(7,2) → 学校通り (0,2)<br>(3,0) → 電車 (0,12)<br>(0,2) → 海岸 (8,9)|
|屋根|(1,0) → 囲炉裏 (3,0)<br>(0,3) → 屋根裏 (3,0)|
|屋根裏|(3,0) → 屋根 (0,3)|
|転落死しました！|出口なし|
|開発局|(10,0) → 開発局通り (2,4)|
|忘れられた開発局|(6,0) → 開発局通り (2,4)＊|
|もなちゃと|(6,6) → 噴水広場 (0,12)|
|交番|(5,0) → 噴水広場 (4,7)|
