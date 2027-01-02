# 店内造形の参考記録

現地の写真から、配置・素材・スケールを検討した。写真・ロゴ・既存のメニューはゲームに取り込まない。窓の外は町に合わせた簡略模型と空の層で視差を作る。

## 喫茶☆銀河
- [茶亭 羽當](https://baristyle.hatenablog.com/entry/2015/06/21/131646)　カウンターに沿うカップ棚、手元の器と背面棚の高さの差。
- [喫茶ソワレ](https://tabiyomi.yomiuri-ryokou.co.jp/article/000198.html)　青い光と濃色の木枠、向かい合う低いソファの区画。
- [珈琲道場 侍](https://tvablog.tv-asahi.co.jp/reading/logirl/8363/)　暖色の角灯、小さな札、木のテーブルと器の大きさ。
- [コニカミノルタのプラネタリウム](https://www.atpress.ne.jp/news/290131)　星を引き立てる暗い頭上と足元の間接照明。

## 日和湯
- [黄金湯・滝野川稲荷湯・狛江湯](https://discoverjapan-web.com/article/123170)　黄金湯の低い木の受付、稲荷湯の高窓と洗い場の鏡・桶、狛江湯の細かいタイルと水際の色の変化。
- [押上温泉 大黒湯](https://www.daikokuyu.com/guide.html)　脱衣棚と飲料ケースの位置関係、浴槽の縁、浴場壁画、明るい高窓。

## 業種ごとの観察
- [TOWER VINYL SHIBUYA](https://deeptokyo.jp/spot/shopping_style/4716/)　壁面はジャケットを正面に、島什器は低くして盤をめくる形に。
- [本場讃岐うどん KAI](https://www.arxiadesign.com/project_3708.html)　明るい窓に沿うカウンターと反対側の木の食卓、その間の一本の通路。
- [和菓子 いちの](https://www.takeichi.co.jp/shop/works/bakery-sweet/367/)　白い壁と木の浅い陳列台、商品ごとの札と余白。
- [時計修理工房スタジオフェニックス](https://www.tokeiphoenix.jp/)　時計の機構を見せる木枠、文字盤と修理道具を並べた作業面。
- [シアタートラム](https://setagaya-pt.jp/guide/tram/)　客席から舞台に集中できる暗い壁、天井の照明列。

## 地下鉄と車内
- [東京メトロ17000系](https://www.tokyometro.jp/corporate/enterprise/passenger_rail/cars/working/yur-fuk_17000/index.html)と[車内写真](https://www.tokyometro.jp/news/images_h/metroNews210221_07.pdf#page=2)を参考に、長椅子、袖仕切り、荷棚、吊り手、ドア上の案内を配置。
- [駅のバリアフリー案内](https://www.tokyometro.jp/safety/barrierfree/pdf/barrierfree.pdf#page=6)を参考に、改札の通路、ホーム端の点字ブロックと乗車口を区別。
- Blenderの編集元は assets/subway.blend と assets/shop.blend。tools/blender/subway.py と tools/blender/shop.py で再生成できる。看板・路線名はゲーム内の架空のもの。

## 北通りとギコ学校
- [府中市の学校改築事例](https://www.city.fuchu.tokyo.jp/kosodate/kyoiku/shochugakko/gakkousiseturoukyuukataisaku/second/3sho-6sho-kansei.html)。校舎と体育館を分け、連続した窓、昇降口、木の引き戸、廊下の採光を参考にした。教室名や時計塔は町に合わせたオリジナル。
- [江戸東京たてもの園・東ゾーン](https://www.tatemonoen.jp/restore/intro/east.php)。小さな店の軒、格子、看板建築を参考に、通り沿いの間口と屋根を作り分けた。
- 編集用ファイルは assets/campus.blend と assets/classroom.blend。再生成には tools/blender/campus.py と tools/blender/classroom.py を使う。

## 駅の階段と改札
- [東京メトロの駅リニューアル事例](https://www.tokyometro.jp/corporate/newsletter/metroNews20150223_52.pdf#page=2)。壁と柱の仕上げをホームと改札でそろえ、緑の帯と黄色い出口案内を配置した。案内図はゲーム内の位置関係を示す。券売機と係員扉は装飾。
- assets/station.blend と tools/blender/station.py。段の数、高さ、奥行きを変更するときは src/station-steps.js の歩行判定とタップ判定も合わせる。

## 元ネタの部屋の作り直し（試作 コンビニ・吉野家・四畳半）
- 間取り、家具の並び、色はギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms) の konbini・yoshinoya・yojouhan と、同じ版の src/backend/rooms の席と扉の位置を参考にした。元の画像は取り込まず、すべて Blender で作り直した。
- コンビニ　Wikimedia Commons の [Interior of Lawson 01](https://commons.wikimedia.org/wiki/File:Interior_of_Lawson_01.jpg) と [Interior of FamilyMart 01](https://commons.wikimedia.org/wiki/File:Interior_of_FamilyMart_01.jpg)。値札レール付きの棚、壁面の冷蔵ケース、天井の直管照明、レジ上の案内板を参考にした。
- 牛丼店　[Yoshinoya interior 005](https://commons.wikimedia.org/wiki/File:Yoshinoya_interior_005.jpg) と [U字カウンターを扱った東洋経済の記事](https://toyokeizai.net/articles/-/170427)。客席から見える厨房、カウンター内側の配膳通路、足掛けを参考にした。店のロゴは再現していない。
- 四畳半　北名古屋市昭和日常博物館の [茶の間の展示 52](https://commons.wikimedia.org/wiki/File:Kitanagoya_City_Museum_of_History_and_Folklore(The_Showa_Era_Lifestyle_Museum)_20230310_52.jpg)。真壁の柱、低い家具の並びを参考にした。畳は[江戸間の寸法](https://smtrc.jp/useful/glossary/detail/n/3752)の縦横比で、中央に半畳を置く四畳半の敷き方。
- 元ネタにない追加　四辺目の壁（コンビニの窓と雑誌棚・ガラス面、吉野家の窓とガラス面、四畳半の押し入れ）、レジ上の案内板、換気フード、吉野家の厨房機器と時計、座布団、天井と照明。
- 編集元は assets/konbini.blend、gyudon.blend、yojouhan.blend。tools/blender の同名スクリプトと共通部品 interior.py で再生成する。部屋の組み立ては src/origin-rooms.js。

## 映画館「星空シネマ」（旧・星見座）

小さな町の木造の映画館を参考にした。どの建物も写していない。看板・ポスター・スクリーンの絵はこの街のための自作。寸法はどのページにも載っていなかったので、街の縮尺で決めた。
- シネマネコ（東京・青梅）　昭和初期の木造の建物を直した63席の映画館。木の小屋組みを見せた客席、小さな売店。 https://www.cinematoday.jp/interview/A0007980 、 https://www.timeout.jp/tokyo/ja/news/newopen-cinema-neko-ome-041521
- 高田世界館（新潟・上越）　1911年築の木造2階建ての映画館。舞台を縁取る額縁と幕、洋風の正面。 https://ja.wikipedia.org/wiki/高田世界館 、 https://takadasekaikan.com/
- 利用者の参考画像「星空シネマ_リニューアル案」　紺・赤・金、星と月の看板、チケット売り場、上映表、赤い絨毯、電球。

## 元ネタの部屋の作り直し（試作 バー774・もなちゃと・G-SQUID）
- 間取り、家具の並び、色はギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms) の bar774・monachat・radio_room3 と、同じ版の src/backend/rooms の席と扉の位置を参考にした。元の画像は取り込まず、すべて Blender で作り直した。
- バー774　カウンターの高さは東京都ユニークベニューの備品資料 [11606](https://uniquevenues-en.metro.tokyo.lg.jp/decoration_pdf/11606.pdf)（バーカウンター 高さ1000〜1080mm）、丸椅子の座面は[カウンターチェアの商品寸法](https://item.rakuten.co.jp/double-oo/25-384/)（座面約70cm）を目安にした。酒瓶のラベルは実在の銘柄を使わず無地と線だけにした。
- G-SQUID　舞台の並びは Wikimedia Commons の [The Hideout の演奏写真](https://commons.wikimedia.org/wiki/File:LAKE_playing_at_The_Hideout_in_Chicago,_Illinois,_USA_(2025-04-20).jpg) と照合した。中央奥のドラム、両脇の音響機材、前列のマイク、背面の看板。舞台の高さは資料が見つからず、アバターの縮尺に合わせて45cm・3段とした。
- もなちゃと　実在の部屋ではないため、元ネタの絵だけを参考にした。壁の線画は写さず、太陽・猫・家並みのオリジナルの絵にした。
- 元ネタにない追加　バー774のダーツ盤・黒板・吊り照明と入口の扉、もなちゃとの左の壁と屋根裏へのはしご、G-SQUIDの左の壁と防音扉・公演ポスター・舞台右前の段・客席の照明。
- 編集元は assets/cellar.blend、monachat.blend、squid.blend。tools/blender の同名スクリプトで再生成する。部屋の組み立ては src/origin-halls.js、共通部品は src/origin-parts.js。舞台の床高さと段の判定は src/station-steps.js の daisLevel。

## 元ネタの部屋の作り直し（試作 バー・BARギコ・BARギコ 下階）
- 間取り、家具の並び、色はギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms) の bar・bar_giko・bar_giko2 と、同じ版の src/backend/rooms の席と扉の位置を参考にした。元の画像は取り込まず、すべて Blender で作り直した。
- バー　えんじ色の艶のあるカウンターとからし色の丸い座面の組み合わせは、改装事例 [Capital City Diner（Dezeen）](https://www.dezeen.com/2025/03/29/parts-and-labor-design-capital-city-diner-albany/) の写真と説明で確かめた。金属の足、艶のある幕板も同じ事例を参考にした。
- カウンターの高さは東京都ユニークベニューの備品資料 [11606](https://uniquevenues-en.metro.tokyo.lg.jp/decoration_pdf/11606.pdf)（高さ1000〜1080mm）、丸椅子の座面は[カウンターチェアの商品寸法](https://item.rakuten.co.jp/double-oo/25-384/)（座面約70cm）を目安にした。カウンターの奥行きと椅子の間隔は [Foyr のバー平面図の解説](https://foyr.com/learn/bar-floor-plan/) などの一般的な寸法より、アバターの大きさに合わせて広くした。
- BARギコ両階　S字の脚、黒い天板、赤い座面、壁の掘り込み棚は元ネタの絵だけを参考にした。実在の店には合わせていない。
- 元ネタにない追加　バーのジュークボックス・壁の絵・腰壁・右の扉の丸窓・カウンター内の流し、BARギコの左の窓・吊り照明・看板・品書き・従業員用の扉、下階の輪のカウンター中央の酒瓶台・壁の絵・腰壁、各部屋の入口側の壁と天井。
- バーのはしごは屋上へ、カウンター内の床の扉は地下街の左端へつながる（どちらも元ネタと同じ。2026-12-25）。見えるだけで使えないのは、BARギコの従業員用の扉。
- 編集元は assets/taproom.blend（バー）、gikobar.blend（BARギコ両階）。tools/blender の同名スクリプトで再生成する。酒瓶と皿は barware.py を共用。部屋の組み立ては src/origin-bars.js。

## 元ネタの部屋の作り直し（居酒屋 名無し・秘密のバー）
- 間取り、家具の並び、色はギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms) の izakaya774・admin_bar と、同じ版の src/backend/rooms の席と扉の位置を参考にした。元の画像は取り込まず、すべて Blender で作り直した。
- 居酒屋の床の間　床柱に皮の付いた丸太や磨き丸太を使う例は [JAANUS の床柱](https://projects.mcah.columbia.edu/jaanus/node/601)、掛け軸と花を飾り、床柱と床框で構成することは [床の間の解説](https://ja.wikid.org/%E5%BA%8A%E3%81%AE%E9%96%93) で確かめた。寸法の資料は見つからず、アバターの縮尺に合わせた。
- 居酒屋の暖簾　入口に暖簾を掛ける扱いは [麻布十番 あさごや（TECTURE MAG）](https://mag.tecture.jp/?p=94356) の説明を参考にした。
- 秘密のバーの扉　本棚に見せかけた扉は、製作会社の[本棚型の隠し扉の事例](https://hiddenpassageway.com/bookcase-door)を参考にした。
- 元ネタとの違い　居酒屋の右奥の暗い開口は配膳口とし、奥に厨房の棚を作った。転がった酒瓶の銘柄は実在のものを使わず「名無し」にした。秘密のバーの出口は元ネタでは左手前の角にあるが、入室時に見えるよう左の壁の中ほどへ移した。
- 元ネタにない追加　居酒屋の瓶棚・提灯・短冊・下足箱・天井の灯り・料理・入口の格子戸、秘密のバーの鏡板の壁・蓄音機・壁の灯りと絵・緞帳・天井。
- 編集元は assets/zashiki.blend（居酒屋）、hideout.blend（秘密のバー）。tools/blender の同名スクリプトで再生成する。椅子はバーの taproom-barstool・taproom-stool を共用。部屋の組み立ては src/origin-taverns.js。

## 元ネタの部屋の作り直し（ラヂヲ局・学校）と校庭の新設
- 間取り、家具の並び、色はギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms) の radio・radio_gakuya・radio_room1・radio_room2・radio_backstage・school・school_international・taiikukan・school_pc・school_rouka・school_ground・school_st と、同じ版の src/backend/rooms の席と扉の位置を参考にした。元の画像は取り込まず、すべて Blender で作り直した。
- 第1スタジオ　[TOKYO FM渋谷スペイン坂スタジオ](https://mikan.co.jp/?p=1343) の説明（本文を確認）にある、ガラス越しに見えるスタジオと、白いスタジオの背後の黒い調整ブースという構成を参考に、右の壁へ調整ブースの窓を作った。
- 検索結果の要約だけを見たもの（本文は未確認。寸法の根拠にはしていない）　[東北放送新社屋](https://www2.panasonic.biz/jp/solution/office/works/tbc-c-site.html)、[ドイツの私設ラジオ局](https://inspiration.detail.de/en/article/studio-of-a-private-radio-station-2243)、[武蔵野市の普通教室資料](https://www.city.musashino.lg.jp/_res/projects/default_project/_page_/001/024/352/hutuu.pdf)、[文部科学省の学校施設資料](https://www.mext.go.jp/b_menu/shingi/chousa/shisetu/001/toushin/05092001/all.pdf)、[調布市の体育館設計図](https://www.city.chofu.lg.jp/documents/14402/202500196sekkeizu.pdf)、[世田谷区の学校施設資料](https://www.city.setagaya.lg.jp/documents/31591/siryou3.pdf)、[国土交通省の遊具の安全指針](https://www.mlit.go.jp/common/001047051.pdf)、森のホール21 小ホールの楽屋備品とレイアウト図。PDF はこの環境で開けなかった。
- 寸法　部屋と遊具の大きさ、間隔はアバターの縮尺と動線に合わせて決めた。実際の遊具の安全基準に合わせたものではない。
- 元ネタにない追加　ロビーの番組表と自動扉、楽屋の衣装ラックと出演順、第1スタジオの調整ブースと吸音パネル、舞台裏の機材箱とはしご、教室の窓・ロッカー・掲示、廊下の下足箱と消火栓、体育館の得点板と放送室と器具庫の用具、校庭のトラック・朝礼台・水飲み場・旗・桜・ベンチ・体育館への渡り廊下、各部屋の入口側の壁と天井。
- 元ネタとの違い　校庭と学校前の通りは、別々の画面ではなく町の北側へ続く一つの場所にした。
- 編集元は assets/radio.blend、school.blend、schoolyard.blend。tools/blender の同名スクリプトで再生成する。校舎（academy.glb）と体育館の外観（gymhall.glb）も schoolyard.py が作る。組み立ては src/origin-radio.js、src/origin-school.js、src/schoolyard.js。

## 元ネタの部屋の作り直し（囲炉裏・宴会場・開発局・忘れられた開発局・ハッカーのアジト・屋根裏）
- 間取り、家具の並び、色はギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms) の irori・enkai・admin・admin_old・nerd_office・yaneura と、同じ版の src/backend/rooms の席と扉の位置を参考にした。元の画像は取り込まず、すべて Blender で作り直した。
- 囲炉裏　床を正方形に切って木の縁で囲むこと、自在鉤を梁から吊るして鍋や鉄瓶の高さを変えることは [JAANUS の囲炉裏](https://projects.mcah.columbia.edu/jaanus/node/3759) で確かめた。平均は90cm角とあるが、元ネタと同じく12人で囲めるようアバターの縮尺で大きくした。
- 開発局　段違いの2枚の棚板を短い束でつなぎ、上の棚の端に筆返しを付け、下を引き戸の地袋にする構成は [JAANUS の違い棚](https://projects.mcah.columbia.edu/jaanus/record/chigaidana) と [地袋](https://projects.mcah.columbia.edu/jaanus/record/jibukuro) で確かめた。
- 屋根裏　梁を見せる天井、板の床、巾木は [古民家の屋根裏改修の記事](https://nlab.itmedia.co.jp/cont/articles/3728956/)（1ページ目のみ確認）を参考にした。
- 検索結果の要約だけを見たもの（本文は未確認。寸法の根拠にはしていない）　[花巻温泉の宴会場資料](https://www.hanamakionsen.co.jp/files/images/pamphlet/pamph-conference.pdf)、[京都府の梁を見せた住宅の事例](https://www.pref.kyoto.jp/modelforest/woody/documents/kawabata_yurika.pdf)、[57north](https://www.57north.org.uk/our-space)、[Noisebridge](https://magazine.raspberrypi.com/articles/noisebridge-space-of-the-month)、[Circuit Cellar の作業場](https://circuitcellar.com/workspaces/)。宴会場の舞台の寸法は資料が見つからず、アバターの縮尺に合わせた。
- 元ネタとの違い　宴会場の額は別の文面「大漁祝賀会」、水着のポスターは飲み物のポスターにした。アジトの缶と開発局の掛け軸も、実在の銘柄や元の文面を使わない。宴会場の二階は2026-12-25に、階段から歩いて上がれるようにした（下の「宴会場の2階席」）。
- 元ネタにない追加　囲炉裏の蓑と笠・水がめ・薪・干し柿・雨戸・天井の丸太、宴会場の二階席への階段・品書き・格天井・松の襖、開発局の縁側の先の生け垣と左側の壁（机・予定表・掲示板は2026-12-24に外した）、忘れられた開発局のふさいだ窓・段ボール箱・裸電球・クモの巣・外した畳の下の床組み、アジトの工具板・配線図・心得・玄関扉、屋根裏の双六・星図・本棚・はしご口2か所・季節で変わる丸窓の景色、各部屋の入口側の壁と天井。
- 編集元は assets/irori.blend、enkai.blend、bureau.blend（開発局2部屋）、hacker.blend、loft.blend。tools/blender の同名スクリプトで再生成する。座布団・スリッパ・小皿は seating.py を共用。部屋の組み立ては src/origin-inn.js（囲炉裏・宴会場・屋根裏）と src/origin-offices.js（開発局2部屋・アジト）。

## ギコシーサイド（神戸ハーバーランドを参考にしたモザイク・煉瓦倉庫・はねっこ広場）
- 写真を画面で見て形を確かめたもの（Wikimedia Commons。画像は取り込まず、すべて Blender とコードで作り直した）
  - はねっこ橋　[Hanekko-bashi.jpg](https://commons.wikimedia.org/wiki/File:Hanekko-bashi.jpg)、[Hanekko-bashi2.JPG](https://commons.wikimedia.org/wiki/File:Hanekko-bashi2.JPG)。白い鋼の門型の柱、上に渡した釣合い桁、桁から橋桁へ下がる鎖、低い白い手すりを参考にした。
  - 煉瓦倉庫　[Rengasoko-restaurant-gai000.jpg](https://commons.wikimedia.org/wiki/File:Rengasoko-restaurant-gai000.jpg)、[001](https://commons.wikimedia.org/wiki/File:Rengasoko-restaurant-gai001.jpg)、[002](https://commons.wikimedia.org/wiki/File:Rengasoko-restaurant-gai002.jpg)、[神戸煉瓦倉庫K-wave.jpg](https://commons.wikimedia.org/wiki/File:神戸煉瓦倉庫K-wave.jpg)。低く長い2棟、灰色の金属板の寄棟屋根、間の路地の緑の鉄骨とクリーム色の日よけ、緑のアーチ扉、石やコンクリートの基礎、鉢とベンチを参考にした。
  - モザイク　Commons の「MOSAIC, Kobe Harborland - panoramio」(1)〜(8)、「Kobe Harbor land - panoramio - kcomiida」(6)(9)(10)、「Harborland (Port of Kobe)」20141008-5・-6、20150920-3。2階の海側デッキ、外階段、色違いの漆喰の家、深い軒、木のバルコニー、通りをまたぐ格子の渡り廊下、テラコッタの舗装を参考にした。
- 検索結果の要約だけを見たもの（本文は未確認。寸法の根拠にはしていない）　はねっこ橋の長さ21m・幅4.3m（[神戸新聞](https://www.kobe-np.co.jp/news/sougou/202210/0015697204.shtml)）、[るるぶ](https://rurubu.jp/andmore/spot/80029592)、煉瓦倉庫（[ハピエル](https://happyell.co.jp/spot/kobe-brickwarehouse)、[ニッポン旅マガジン](https://tabi-mag.jp/hg0404/)）、モザイク（[ニッポン旅マガジン](https://tabi-mag.jp/hg0044/)、[まっぷる](https://www.mapple.net/article/15925/)）。図面は見つけていない。
- 寸法　岸壁の空きと観覧車・ピアノ・船着き場の位置、アバターの縮尺に合わせて決めた。実物の寸法の縮小ではない。橋は歩けるよう下りた状態で固定し、跳ね上がる動きは付けていない。
- 実物との違い　3か所の並びと向きは町の形に合わせた。店名と品物は架空。モザイクの通りは1本だけにし、高台の広場とも階段でつないだ。公開後の感想を受けて、2階の家は3階建てから低い平屋に変え、屋根を高台の手すりより低くした。通りをまたぐ渡り廊下は、つるを絡ませた格子の棚に変えた。
- 入れない場所　2階の「海図と帆船」と、1階の「海図と帆船」「帆布かばん」「港の硝子」は棚を見せるだけの店先。注文できるのは浜手ベーカリー、モザイククレープ、港のジェラート、波止場スタンドの4店。
- 編集元は assets/harborland.blend。tools/blender/harborland.py で再生成する。配置と高さは src/quarter.js、煉瓦壁・水路・当たり判定・席・看板は src/harborland.js。

## 神社まわり（鰻道・神社入り口・神社）
- 並び、色、席と扉の位置はギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms) の long_st・jinja_st・jinja と、同じ版の src/backend/rooms を参考にした。元の画像は取り込まず、すべて Blender とコードで作り直した。
- 鳥居　[JAANUS の明神鳥居](https://aisf.or.jp/~jaanus/deta/m/myoujintorii.htm)。反った笠木と島木、柱の外へ出る貫、くさび、額束、内側へ傾く柱、足元の台石を参考にした。色は元ネタの朱と黒。
- 境内　[北野天満神社](https://tabi-mag.jp/hg0029/)。石段を上がった先の境内と拝殿の関係を参考にした。
- 寸法　社殿の図面は見つけていない。元ネタのマス目とアバターの縮尺から決めた。実物の寸法の縮小ではない。
- 元ネタとの違い　鰻道は33マスのうち約22マス分に縮めた。塀の続きは、進む向きの左側だけでなく右側にも竹垣を足した。社殿は左右対称にした。石碑の文字は「鎮守の森」「参道」に変えた。
- 元ネタにない追加　石灯籠4基、鰻道の行灯、境内の両脇の竹垣、周りの杉林、奥の「鰻道」ののぼり、囲炉裏の看板。
- 編集元は assets/shrine.blend。tools/blender/shrine.py で再生成する。

## 祭屋台
- 並び、色、品物、昼と夜の違いはギコっぽいぽいの公開リポジトリ [iccanobif/gikopoi2](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms/matsuri) の matsuri と、同じ版の src/backend/rooms/matsuri.ts を参考にした。元の画像は取り込まず、すべて Blender とコードで作り直した。
- 屋台　[イベント21 お祭り屋台](https://event21.co.jp/mat925_yatai.htm)の写真と寸法（屋根 幅2.7×奥行2.3×高さ2.3m、作業台 幅1.82×奥行0.85×高さ0.63m、のれん 正面2.7m・両脇1.8m・丈0.6m）。横へ回り込むのれん、裾の金色の房、幕を結ぶひも、金属の枠の台を参考にした。
- 射的　[イベント21 射的セット](https://event21.co.jp/mat_010.htm)。3段の棚の段差と奥行き、撃つ台と景品の間を2〜3m空けること。ゲームの棚は台から約2m。
- 灯籠の山車　[日立連合ねぶた委員会 ねぶたができるまで](https://www.hitachi.co.jp/about/corporate/area/tohoku/nebuta/about/making/index.html)。角材の柱と針金の枠、枠に沿って貼る紙、中の電球、台車に載せる作り。
- 検索結果の要約だけを見たもの（寸法の根拠にはしていない）　[福岡市の屋台の規格](https://www.city.fukuoka.lg.jp/keizai/yatai/shisei/documents/01_rule.pdf)。縁日の「三寸」の骨組みの図面は見つけていない。
- 実物・元ネタとの違い　屋台の奥行きは、裏を人が歩けるよう約3.5mに伸ばした。山車は実物のねぶたより小さく、幅約5.6m・高さ約3.9m。わたあめの袋の絵は、元ネタのものを写さず顔文字に変えた。
- 元ネタにない追加　やきそばの幕の文字、天幕、裸電球、縁台、入口の門柱と「祭屋台」の札、周りの低い縄の柵、遊びの中身。
- 編集元は assets/matsuri.blend。tools/blender/matsuri.py で再生成する。

## 小川と井戸（ギコっぽいぽい river / idoA / idoB）
- [gikopoi2 の rooms](https://github.com/iccanobif/gikopoi2/tree/40c6d8583e9f527a62ec4e6bd2a630a308dffecb/public/rooms)　直接確認。蛇行する小川、板橋、角材の腰掛け、木2本、砂の道、四季の色。丸井戸、椅子12脚、花畑3つ。画像とパスは取り込まず、形を Blender で作り直した。
- 実物の井戸と木橋の図面は、寸法を直接確認できていない。金沢城の石組みの井戸側（八角形、外径119cm、内径103cm）は[調査報告](https://sitereports.nabunken.go.jp/en/article/122837/pdf_page)の検索要約だけで、本文は開けなかった。鎌倉市の[公園基本設計の資料](https://www.city.kamakura.kanagawa.jp/koen/documents/dai-kihonsekkei03sekkei_01genryu_2.pdf)（木橋と自然石の落差工）も本文を読み取れていない。
- そのため井戸と橋の寸法は、元ネタのマス数と、街で2人がすれ違える幅から決めた。

## 街と森の木
- [新潟市の緑化資料](https://www.city.niigata.lg.jp/kurashi/park/shisaku/koukyoushisetu.files/midori_koukyou_2_5.pdf)　検索要約のみ。樹形の分け方（円錐形、卵形、枝垂形、不整形など）と、ヒノキ、シダレヤナギ、松の当てはめ。
- [世田谷区の樹木資料](https://www.city.setagaya.lg.jp/documents/4728/29589_6.pdf)　検索要約のみ。アカマツの赤褐色の幹と傘状の樹形。
- [積水ハウスのシダレヤナギの資料](https://www.sekisuihouse.co.jp/planting/shidareyanagi_book.pdf)　検索要約のみ。枝垂れる枝葉を水辺に置くこと。
- スギ、ケヤキ、イチョウ、シラカバなどの形は、一般的な樹形の知識で作った。

## 北通りの店8軒の外観
- 宴会場　[文化遺産オンライン 旧割烹有明 表棟](https://online.bunka.go.jp/heritages/region/15/15103)　本文を確認。二階建の料亭で、正面に起り（丸く膨らんだ屋根）付きの玄関が張り出す構成を参考にした。出格子と格子の2階は名張市の清風亭についての検索要約のみ（三重県の登録文化財の資料と思われるが、該当のファイルは特定していない）。
- 店ごとに正面を作り込む考え方　[江戸東京たてもの園 東ゾーン](https://www.tatemonoen.jp/english/restore/intro/east.php)　本文を確認。花市生花店と武居三省堂の看板建築、村上精華堂の人造石と柱の正面。各店の寸法や図面は載っていない。
- 店の種類が外から伝わる工夫　[マネーフォワードの外装の解説](https://biz.moneyforward.com/restaurant/basic/3885/)　検索要約のみ。ガラス面から店内を見せる、のれん、提灯。
- 仙台市の店先の看板の資料は、本文を読み取れなかったため使っていない。バー、BARギコ、コンビニ、吉野家、四畳半、アジトの外観は、実在の店の図面や写真に合わせたものではなく、部屋の内装と一般的な店構えの知識で作った。
- もなちゃと　実在の建物ではない。部屋の中の虹、吹き出し、線画、画面を外観に使った。
- 街の縮尺　間口6.4m、扉の高さ約2.3m。隣の店との間隔は以前のまま。

## 街の店35軒と北通り4軒の外観

元ネタの外観　[gikopoi2](https://github.com/iccanobif/gikopoi2) の 40c6d85 にある部屋の絵と配置を見て、立体で作り直した。画像やパスは取り込んでいない。
- admin_st　開発局。切妻の小さな家、欠けた瓦と草、赤い扉、ひびの入った窓、オリーブ色の雨戸、ブロック塀の貼り紙。
- bar_giko_square　ハッカーのアジト（紫の屋根の家）、BARギコ（灰色の箱、下りる階段、光る立て看板）、吉野家（橙色の折れた帯、全面ガラス）。
- bar_st　バー。れんがの箱、屋上の貯水タンク、黄色く光る看板、えんじの庇。
- cafe_st　喫茶☆銀河。青緑の壁、橙色の折れ戸、市松の軒、えんじの日よけ。元ネタの店には部屋が無いため、街の喫茶店に当てはめた。
- meganeya　めがね。紫の壁、めがねの大看板。
- koban　交番。平屋、赤い灯、掲示板、開いた入口。

実際の建物　本文を確認した資料。
- [江戸東京たてもの園 東ゾーン](https://www.tatemonoen.jp/restore/intro/east.php)　子宝湯の唐破風、武居三省堂のタイル貼り、花市生花店、植村邸と丸二商店の銅板、大和屋本店の3階建ての出桁。日和湯、古書店、日用品店、うどんの参考。
- [江戸東京たてもの園 西ゾーン（英語）](https://www.tatemonoen.jp/english/restore/intro/west.php)　常盤台写真場の2階北側のすりガラス。写真館の参考。
- [看板建築](https://ja.wikipedia.org/wiki/%E7%9C%8B%E6%9D%BF%E5%BB%BA%E7%AF%89)　平らな正面に銅板やタイルを貼る造り。

検索結果の要約だけを見た資料（本文は未確認）。
- 東京型の銭湯　[東京都](https://www.toshiseibi.metro.tokyo.lg.jp/ryokuchi_keikan/kekan_kese/keikan/machinami_09/miryokuhasshin/tokyo-sento)、[さんたつ](https://san-tatsu.jp/collects/132537/)
- 川越の蔵造り　[サライ](https://serai.jp/house/220025)、[国土交通省](https://www.mlit.go.jp/common/000147126.pdf)
- 長崎の洋館　[文化庁](https://www.bunka.go.jp/seisaku/bunkazai/shokai/hozonchiku/pdf/94428201_115.pdf)、[旧オルト住宅](https://tabi-mag.jp/ns0008/)

それ以外の店（夜ふかし、たこ焼き、時計堂など）は、店の中身から形を考えた創作で、特定の建物を写していない。

## 地下街の2軒（2026-12-24）

元ネタ　[gikopoi2](https://github.com/iccanobif/gikopoi2)（40c6d85）の basement。赤いれんがの地下通路、紫ののれんと行灯の居酒屋、アーチの黒い扉と紫のネオンの BAR774。画像は取り込まず、立体で作り直した。

検索結果の要約だけを見た資料（本文は未確認）。
- [ぬる燗 佐藤 渋谷ヒカリエ店](https://mag.tecture.jp/project/20200518-nurukan-sato-shibuya-hikarie/)　共用通路に面した居酒屋で、布で視線をやわらげる造り。
- [麻布十番 あさごや](https://mag.tecture.jp/project/20231201-asagoya/)　のれんの使い分け。
- [地下貯蔵庫を改装したラムバー](https://frameweb.com/article/from-basement-to-rum-bar-this-historic-cellar-was-repurposed-as-a-vibrant-social-space)　地下のれんが空間のバー。

酒樽、ガラスブロックの窓、グラスのネオンは創作。

## サイロと風車（2026-12-24）

元ネタ　[gikopoi2](https://github.com/iccanobif/gikopoi2)（40c6d85）の silo。青灰色の円筒、白い縁の平らな屋上、上部の帯、壁のはしご、黒いグランドピアノ、右後ろの3枚羽根の風車。画像は取り込まず、立体で作り直した。

検索結果の要約だけを見た資料（本文は未確認）。
- [2つのサイロをつなぐ外付けらせん階段（Spiral UK）](https://spiral.uk.com/?p=2737)　曲がった壁に合わせた踊り場。外周の階段の参考。
- [川崎市　屋外タンクの資料](https://www.city.kawasaki.jp/840/cmsfiles/contents/0000021/21273/g15.pdf)　円筒タンクの回り階段と踊り場の手すり。
- [1920年代のサイロを改装した催事場](https://thespaces.com/a-1920s-grain-silo-is-repurposed-as-a-palatial-event-space)　眺めのよい屋上テラス。
- [国土交通省　風力用語集](https://www.mlit.go.jp/kowan/kaihatuka/wind_hp/top/huuryoku_yougo.html)　羽根、ハブ、塔の上の箱（ナセル）の役割。

寸法は町の縮尺に合わせて決めたもので、実在の建物の寸法ではない。

## ゲームセンターとネコポイ777（2026-12-24）

元ネタは無い。利用者の指示と参考画像2枚（猫のカジノの筐体、肉球メダルと黒猫チップ）をもとに、立体で作り直した。画像は取り込んでいない。

検索結果の要約だけを見た資料（本文は未確認）。
- [スロットマシンの寸法（Dimensions）](https://dimensions.com/element/casino-slot-machines)　高さ約188cm、奥行約76cm、通路92cm以上。筐体と通路の比率の参考。
- [US7985139](https://patents.google.com/patent/US7985139)、[傾いた画面の筐体（AGT）](https://www.agtslots.com/us/cabinets/astar-slant)　操作卓、受け皿、上の飾りの並び。
- [豆球の看板とじゅうたん（文春オンライン）](https://bunshun.jp/articles/-/53286)　日本の遊技場の看板と床。
- [映画館の建築（Wikipedia）](https://www.wikipedia.org/wiki/Movie_palace)、[歴史的な劇場の庇看板（Atlas Obscura）](https://assets.atlasobscura.com/articles/historic-movie-theater-marquees)　縦の帯の正面と、張り出した庇の看板。
- [カジノ建築と装飾の歴史（Resident）](https://resident.com/resource-guide/2025/10/01/from-gilded-halls-to-neon-dreams-the-history-of-casino-architecture-and-décor)　柱、格天井、金の縁取り。
- [カジノの柄じゅうたん（Casino.org）](https://www.casino.org/news/vegas-myths-busted-the-first-carpeted-casino-in-las-vegas/)　1930年代の幾何学模様の床。

猫の耳、三毛の番人、しっぽのレバー、肉球の柄、黒猫の両替係は創作。寸法は町の縮尺に合わせた。

## カラオケボックス、バス停、屋根の上、競技場
元ネタは iccanobif/gikopoi2（40c6d85）の karaoke、busstop、yane、kyougijou。配置と色を手本にし、画像と線は取り込まず作り直した。
- [カラオケ個室の配置例](https://singa.com/blog/karaoke-room-floor-plans)と[設計の要点](https://singa.com/blog/karaoke-room-design-tips)　画面に向くコの字の席、中央の机、画面脇の機器。
- [Building of Music（相坂研介設計アトリエ）](https://www.archdaily.com/993691/building-of-music-kensuke-aisaka)　音楽の建物の正面の扱い。
- [国土交通省 バス停の資料](https://www.mlit.go.jp/sogoseisaku/barrierfree/content/001913511.pdf)　上屋、ベンチ、標識、点字ブロックの位置と歩道の空き。
- [JAANUS（コロンビア大学）](https://projects.mcah.columbia.edu/jaanus/node/3207)と[白川郷（文化庁）](https://online.bunka.go.jp/suisensyo/shirakawago/MAINTEXT/outline4-j.html)　茅葺きの小屋組、縄の結び、棟の納まり。
- [明石公園のトラック](https://japanrunningnews.blogspot.com/2022/05/akashi-parks-track-may-lose.html)と[西オーストラリア州の競技場寸法](https://dlgsc.wa.gov.au/sport-and-recreation/sports-dimensions-guide/athletics-track-events)　レーン幅1.22m、線の引き方。
- [佐賀県](https://www.pref.saga.lg.jp/kiji00392183/3_92183_10_03_sankou.pdf)、[広島広域公園](https://www.city.hiroshima.lg.jp/living/park-green/1005983/1026355/1018218.html)、[郡山市](https://www.city.koriyama.lg.jp/uploaded/attachment/66743.pdf)の競技場資料　トラックと芝の並び、柵、照明。
- 編集元は assets/karaoke.blend、karaoke-front.blend、busstop.blend、yane.blend、stadium.blend。

## 神社の将棋盤（2026-12-25）
- [将棋盤](https://ja.wikipedia.org/wiki/将棋盤)　脚付きの盤は縦1尺2寸、横1尺1寸。盤の縦横の比、くちなしの実の形の脚、星4つに反映。町の体格と丸椅子に合わせて大きくしている。
- [将棋の駒](https://ja.wikipedia.org/wiki/将棋の駒)　先のとがった五角形。手元が厚く先が薄いくさび形で、駒の種類ごとに大きさを変えた。
- [脚付き盤と駒台のセット](https://wowma.jp/item/655046174)　盤と駒台の高さの関係。
- [千日手](https://ja.wikipedia.org/wiki/千日手)、[日本将棋連盟のよくある質問](https://www.shogi.or.jp/faq/rules/)、[反則の一覧](https://bunshun.jp/articles/-/11565?page=2)　規則。

## バーの屋上とジュークボックス（2026-12-25）
- バーの屋上は、利用者が示した元ネタの画面（れんがの建物、屋上の給水塔、出入口、低い箱）を手本にした。画像は取り込まず作り直した。
- [Wurlitzer 1015（Radiomuseum）](https://www.radiomuseum.org/r/wurlitzer_1015jukebo.html)　1945〜47年の機種。24曲から選び、機構がレコードを取り出して盤に載せてから鳴る順番に反映。
- [The Wurlitzer 1015（American Heritage）](https://www.americanheritage.com/wurlitzer-1015)　弧を描く樹脂の光る管、泡の上がる管、赤い樹脂とクロームの縁取り、音符の飾り。
- 曲の題名札、前面の円盤、寸法は町に合わせた創作。編集元は assets/jukebox.blend、shopfronts.blend。店先の動く部品は assets/lively.blend。

## カジノとゲームコーナー（2026-12-25）
- ルーレット　[輪のしくみ](https://www.casino.org/blog/roulette-wheel-how-it-works/)、[台の並び](https://www.casino.org/blog/the-roulette-table-explained/)、[Roulette（Wikipedia）](https://en.wikipedia.org/wiki/Roulette)。0が1つの輪の数字の順番、赤黒の並び、賭ける場所と配当に反映。
- ブラックジャック　[台の図](https://healy.econ.ohio-state.edu/blackjack/table/index.html)、[ニュージャージー州の台の規則](https://www.law.cornell.edu/regulations/new-jersey/N-J-A-C-13-69E-1-10)。半円の台、賭ける輪、札箱と捨て札入れの位置に反映。
- メダル落とし　[特許 JP5718881B2](https://patents.google.com/patent/JP5718881B2/ja)、[特許 JP3667741B2](https://patentimages.storage.googleapis.com/29/0f/fb/2a65e835273983/JP3667741B2.pdf)、[Medal game（Wikipedia）](https://en.wikipedia.org/wiki/Medal_game)。前後に動く棚、落とし口、抽選の輪の考え方だけを参考にし、形は創作。
- メダルの形　[遊技用メダルの製造例（IAAPA Expo Europe 出展品）](https://connectplus.iaapa.org/event/iaapa-expo-europe-2026/product/UHJvZHVjdF8xNTA3OTMy)、[25mmのパチスロ用メダル（eBay の出品）](https://www.ebay.com/itm/267477837745)。直径25mm前後、縁の模様・材質・表面仕上げに種類があることを参考にした（検索結果の概要で確認。製造元の仕様書は見つかっていない）。刻印は肉球と猫で、実物の図柄は使っていない。厚みはゲーム内の重なりの計算に合わせ、実物より厚い。
- 店内の分け方　[遊技場の配置の解説](https://grouppinnacle.com/amusement-game-floor-strategies/)、[ゲームセンター（ニコニコ大百科）](https://dic.nicovideo.jp/a/ゲームセンター)。竣工写真と寸法の資料は見つからなかったので、通路の幅は町の体格に合わせて決めた。
- 編集元は assets/tables.blend、game-corner.blend、den.blend。

## 動く店先と港の売店（2026-12-25）
- レコード、鳩時計、はさみ、風見鶏、天文台、吹き出し、箸の形は、前に作った店の外観と同じ。動かすために部品を分けた。動き方は創作で、特定の実物には合わせていない。編集元は assets/lively.blend、townshops.blend、shopfronts.blend。
- 港の売店は、店員が立てる奥行き（1.2m）に広げた。編集元は assets/harborland.blend。

## ネコの宝島と Neon Club の裏の壁画（2026-12-25）
- 島の地図、猫、宝箱、壁画は創作で、実在の作品や台は写していない。竣工写真や図面に当たる資料は無い。
- 壁画の大きさと厚みは、町の建物の裏の壁（柱の間 10.9m×5.4m、へこみ約12cm）に合わせた。編集元は assets/treasure-islands.blend、club-mural.blend。

## 電波塔とヨットの夜の明かり（2026-12-25）
- 電波塔　利用者が送った東京タワーの夜景写真（夜景FANの透かし入り）。骨組みに散らばるピンクと紫の電球、展望台のふちの青白い電球、金色の先端、下部の赤い鉄骨を参考にした。写真は取り込んでいない。
- ヨット　左舷が赤、右舷が緑の灯火の決まりだけを使い、電球の飾り方は創作。

## 灯台の塔と、はねっこ橋の夜の明かり（2026-12-25）
- 灯台　利用者が送った、オレンジ色に照らされた灯台の夜景写真（場所と撮影者は不明）。壁の色と、灯室だけが白く光る見え方を参考にした。写真は取り込んでいない。
- はねっこ橋　電球の並べ方と色の流れは創作。橋の形は前のまま（assets/harborland.blend）。

## 高台の下の抜け道と、階段下の壁（2026-12-25）
- 参考　北吸隧道（京都府舞鶴市、明治37年、レンガ造り、全長110m、登録有形文化財。いまは自転車と歩行者の道）。https://tabi-mag.jp/ky0408/ 。レンガのアーチに石の迫石と帯石を合わせる坑門の組み立てを参考にした。ピラスターと笠石、イギリス積みの細部は写していない。
- 寸法は町の縮尺と高台の高さ（床まで約5.1m）から決めたもので、実物の寸法ではない。
- 階段下のくぼみの中身は創作。編集元は assets/passage.blend、harborland.blend。

## パチンコ「ネコ夏祭り」（2026-12-25）
- 釘の名前と役割、風車、道釘　[なな徹の解説](https://nana-press.com/post/55226)、[ちょんぼりすた](https://chonborista.com/user/128760/)、[DMMぱちタウン](https://p-town.dmm.com/writers/nanami/4015)。釘の並び、ヘソ、風車、ワープ、ステージ、アタッカーの位置関係に反映。
- 玉　[警察庁の通知](https://www.npa.go.jp/laws/notification/seian/hoan/hoan20260723.pdf)。直径11mmの鋼の玉。盤の寸法は、遊技領域を直径約380mmの円とする[特許公報](https://patentimages.storage.googleapis.com/22/58/80/6eb1fc2199e08e/JP4314545B2.pdf)から決めた。
- 当たりの割合の参考　[甘デジの解説](https://p-town.dmm.com/specials/2371)。実機は約1/77〜1/99。ゲームでは勝ちやすくするため、それより当たりやすい。
- 実在の機種の図柄、名前、盤面は写していない。編集元は assets/pachinko.blend（小判の見本ケース、盆とそろばんも同じ）。竣工写真に当たる資料は無い。

## パチンコ3台の作り分け（2026-12-27）
- 機種の種類（甘デジ・ライトミドル・ミドル）と、当たりやすさ・出玉の違い　DMMぱちタウン https://p-town.dmm.com/specials/2223 、https://p-town.dmm.com/specials/2371 、https://p-town.dmm.com/specials/2580 、https://p-town.dmm.com/specials/2220 。3台の性格の順番（よく当たって軽い、中くらい、めったに当たらず重い）に反映。割合そのものは、実機よりずっと当たりやすくしてある。
- 予告の色と信頼度、疑似連、役物、ST と確変、右打ち　なな徹 https://nana-press.com/post/1557348 、https://nana-press.com/post/1554362 、DMMぱちタウン https://p-town.dmm.com/free_pages/5987 、機種の解析ページ https://1geki.jp/pachinko/e_ultraman2400_80/23/ 。
- どれも検索結果の要約で確かめただけで、本文は読んでいない。実在の機種の名前、図柄、盤面、曲は写していない。夏祭り・洋菓子店・忍びの3つのテーマと絵は独自に作った。編集元は assets/pachinko.blend と tools/blender/pachinko.py。

## パチンコ「ネコ夏祭り」の音

- 開発者インタビュー（ななプレス、ハイハイシオサイ編）　https://nana-press.com/post/15043/2 　そろえた図柄で曲が変わること、当たりが続くと曲が変わることを参考にした。曲そのものはすべて新しく作った。

## バー774のダーツ
- [WDF 公認の的の寸法](https://site.dartswdf.com/rules/approved-by-wdf/)　直径451mm、中心の丸12.7mm、その外の輪31.8mm、トリプルの外側107.4mm、ダブルの外側170mm、針金の間8mm。的の区画はこの比率で作った。
- [DartCounter の設置の説明](https://dartcounter.net/darts-manual/dartboard-height-distance)　中心の高さ173cm、的の表面から投げる線まで237cm（壁からではない）。ゲームでも同じ長さにした。
- [DARTSLIVE カウントアップ](https://dartslive.com/beginner/en/countup)、[佐賀市の資料](https://www.city.saga.lg.jp/material/files/group/62/42081_20140919110853.pdf)　3本ずつ8回で合計を競う。ブルを内外とも50点にするのはソフトダーツの数え方に合わせた。
- 上の寸法と決まりは検索結果の抜粋で確かめた。規則書の本文は読んでいない。開き戸の木箱、黒板、照明、マットの足あとは独自の形で、実在の商品・銘柄は写していない。

## 音ゲー「GIKO BEAT」（2026-12-25）
- 利用者から受け取った完成イメージ1枚。角ばった黒い筐体、水色と桃色のネオン管、奥から来る4レーン、ドーム型のボタン4つ、光るスピーカー網、右のDJ卓を立体で作り直した。画像そのものはゲームに入れていない。
- [DJMAX TECHNIKA 3 の仕様](https://www.bmigaming.com/Discontinued/dj-max-technika-video-game.htm)　高さ89インチ、幅39.5インチ、奥行54インチ。大人が立って遊ぶ台の高さの目安。GIKO BEAT は町の体格に合わせて幅を広げ、奥行を浅くした（幅1.8、高さ約2.75、奥行約1.2）。
- [beatmania IIDX 20周年モデル](https://highwaygames.com/arcade-machines/19602.html)　幅1580・奥行1520・高さ2385mm、43インチ画面。大きな画面と看板、手元の鍵盤の割合。
- [CDJ-3000 の仕様](https://www.pioneerdj.com/en-us/product/player/cdj-3000/white/specifications/)　幅329・奥行453・高さ118mm、ジョグ直径206mm。DJ卓の左右のプレーヤーの比率。
- [AudioContext: outputLatency](https://developer.mozilla.org/docs/Web/API/AudioContext/outputLatency)　音を送ってから聞こえるまでの時間。機器で変わるため、画面で合わせ直せるようにした。
- 編集元は assets/giko-beat.blend。tools/blender/beat.py で作り直せる。

## DJブース（2026-12-28）
- [Technics SL-1200MK7 の仕様](https://technics.com/ca/products/dj-series/sl-1200mk7.html)　幅453・高さ169・奥行353mm。レコードプレーヤー2台の大きさと、台・腕・テンポのつまみ・スタートボタンの配置。
- [Pioneer DJ DJM-900NXS2 の仕様](https://www.pioneerdj.com/en/product/mixer/archive/djm-900nxs2/black/specifications/)　幅333・奥行414.2・高さ107.9mm。ミキサーの大きさ。つまみは2チャンネル分に減らした。
- 町の見え方に合わせて1.15倍で作った。ロゴと製品名は写していない。レコードをのせる円盤の直径と、卓の高さは公式の数字を確かめていない。
- BEAT FX　[DJM-900NXS2 の公式説明書](https://images.static-thomann.de/pics/atg/atgdata/document/manual/380319.pdf)（7〜8、13、15〜17ページ）と[製品ページ](https://www.pioneerdj.com/en/product/mixer/archive/djm-900nxs2/black/overview/)。効果14種類の名前と働き、拍の選び方、X-PAD はさわっている間だけかかること、低・中・高の音域ボタン、ON の点滅。TIME のつまみは入れていない。X-PAD の目盛りは、効果によって使いやすい値に変えた。
- CDJ-3000X 4台と DJM-A9（2026-12-28 の作り直し）　寸法は公式ページ、上の面の並びは説明書の図（CDJ-3000X 13〜16ページ、CDJ-3000 14〜16ページ、DJM-A9 9・24〜56ページ）。リンクは `docs/DJ_GEAR_PLAN.md` の出典。縮尺は実物の1.15倍。ロゴと製品名は入れず、図も写していない。4段目（音色の効果、BEAT FX、キー）は、DJM-A9 の説明書38〜56、81〜82ページと、CDJ-3000X の説明書71、96〜97ページの働きと値の範囲を参考にし、音の計算は自分で作った。5段目（曲選びの画面、Touch Cue、UTILITY、BOOTH）は、CDJ-3000X の説明書20〜28、56〜70、98〜112ページと、DJM-A9 の説明書74〜81ページの働きと項目の名前を参考にし、画面の絵は自分で描いた。選曲つまみの島の形（台の端を切り欠いて上に出る、ボタンの内側が輪に沿う）は、CDJ-3000X の説明書13ページの図から測り直した。
- 画面に出るボタン（光るABCDボタン、緑の再生ボタン、目盛り付きのつまみ、溝のあるフェーダー）は、特定の1台ではなく、DJ機材によくある形に寄せた。
- 編集元は assets/dj-booth.blend。tools/blender/dj.py で作り直せる。

## バーのお酒（2026-12-25）
- 材料、グラス、飾り、作る順は国際バーテンダー協会（IBA）の公式の作り方による。[テキーラ・サンライズ](https://iba-world.com/iba-cocktail/tequila-sunrise/)（グレナデンを最後に入れて混ぜない）、[モヒート](https://iba-world.com/iba-cocktail/mojito/)、[ドライ・マティーニ](https://iba-world.com/iba-cocktail/dry-martini/)、[マルガリータ](https://iba-world.com/iba-cocktail/margarita/)（塩は縁の半分）、[モスコミュール](https://iba-world.com/iba-cocktail/moscow-mule/)、[オールドファッションド](https://iba-world.com/iba-cocktail/old-fashioned/)。
- ハイボール　サントリーの[工場の案内](https://www.suntory.co.jp/factory/blog-d/000131.html)、[研究の紹介](https://www.suntory.co.jp/company/research/flavour/highball.html)。氷を詰め、ウイスキーの後に冷えたソーダを静かに注ぐ。検索結果の抜粋で確かめた。割る比率は確かめていない。
- 熱燗　[Sake set](https://en.wikipedia.org/wiki/Sake_set)。徳利は胴がふくらみ首が細い。猪口は小さい。
- 大きさは町の体格に合わせて1.35倍。瓶のラベルは肉球の独自の柄で、実在の銘柄は写していない。「ないしょの一杯」は創作。編集元は assets/drinks.blend。

## ポイの通貨（2026-12-25）
- 利用者から受け取ったデザイン画2枚。貝がらの1ポイ、木の5ポイ、銀青の10ポイ、桃色の50ポイ札、青と金の100ポイ札という方向だけを使い、絵はこの街の噴水広場・祭屋台・灯台・観覧車を撮った形から描き起こした。画像そのものはゲームに入れていない。
- 札　日本銀行の[千円券の説明](https://www.boj.or.jp/note_tfjgs/note/valid/issue.htm)と[偽造防止の技術](https://www.boj.or.jp/note_tfjgs/note/security/gizod.htm)、財務省の[発表資料](https://www.mof.go.jp/policy/currency/bill/20190409.html)。縁の細かい線、すかしの丸い余白、印章の置き方の参考。実在の札の図柄・文字・番号は写していない。大きさの比は15対8で、本物の千円券（150×76mm）とは少し違う。
- 硬貨　財務省の[硬貨の一覧](https://www.mof.go.jp/policy/currency/coin/general_coin/list.htm)。直径が額ごとに少しずつ違うこと。町では見つけやすいよう約18cmに広げた。
- 貝がら　[ホタテガイ類の形](https://en.wikipedia.com/wiki/Scallop)、[Pecten属](https://en.wikipedia.com/wiki/Pecten_(genus))、[部分の名前](https://naturalhistory.museumwales.ac.uk/britishbivalves/Morphology.php)。扇形、放射の肋、付け根の両側の耳。
- 編集元は assets/poi.blend と assets/poi/master-*.webp。tools/blender/poi.py と tools/poi/render.mjs で作り直せる。

## 宴会場の2階席（2026-12-25）
- [八千代座](https://bunkazai-map.colour-field.jp/cultural-property/B/I/02208/00)　2階桟敷席の前方三方に朱漆塗の欄干がめぐる。検索結果の抜粋で確かめた。階段・踊り場・通路の手すりを朱色にした。もとからある席の前の低い手すりは元ネタの色のまま。
- [枡席](https://ja.wikipedia.org/wiki/枡席)　江戸期の芝居小屋で、土間の両脇に畳敷きの桟敷、その上に場内を囲む畳敷きの上桟敷があった。席を畳に、うしろの通路を板張りにした。
- 階段の一段は高さ21.2cm・奥行30.8cm。建築基準法施行令第23条の「その他」（22cm以下・21cm以上）を目安にした。値は検索結果の抜粋で見たもので、条文そのものは確かめていない。
- 元ネタとの違い　元ネタの2階席は背景の絵で、歩いて行けない。階段・踊り場・通路・丸窓・行灯は創作。編集元は assets/enkai.blend。

## コンビニのATM（2026-12-25）
- [NEC　セブン銀行の新型ATM](https://jpn.nec.com/ad/onlinetv/sevenbank.html)、[CIO　セブン銀行の事例](https://www.cio.com/article/1255934/seven_bank.html)　2つの画面を1つの本体にまとめたつくりと、大きな操作画面。寸法は資料で確かめられなかったので、街の人の背丈に合わせた。形・色・画面の絵・名前はこの街のもので、実在の機械のロゴや画面は写していない。

## クレーンゲーム「まるぬいキャッチ」（2026-12-25）

- [Wahlap TRI-GRAB](https://www.wahlap.com/jp/product-detail/6811cd7c30f5f878ec1dc10a.html)　3本爪の台。幅1.15・奥行0.97・高さ2.285メートル、レバー1本とボタン、下りる途中で止める機能。台の大きさと操作の参考。
- [アームの構造の資料](https://patents.google.com/patent/JP3096470U/ja)　台車・巻き上げ・爪の開き閉じのつくり。
- 制限時間、落とし口の位置、補充の決まりは資料で確かめられず、この街で決めた。名前・色・絵・景品はこの街のもの。

## 銀行（2026-12-25、南通りの「しおかぜ銀行」）
参考にした所　木の格子を背にした窓口、高い台と椅子のある低い台、入口わきの小さなATMコーナー、彫りの深い縦の窓。名前・看板・配置はこの街のもの。
- [大垣共立銀行 ぎふ県庁支店](https://www.pref.gifu.lg.jp/uploaded/attachment/392005.pdf)　写真で確かめた。ガラスの自動扉、木の格子を背にした窓口、立って使うハイカウンターと、仕切りと椅子2脚のあるローカウンター、相談用の机、待合の椅子。
- [十六銀行 天白支店](https://www.takenaka.co.jp/design/takenaka_design_works/032/book/pageindices/index30.html)　2階建て・延べ590平方メートル。1階にロビー、ATMコーナー、営業室、応接室。
- [静岡銀行 大船支店](https://www.mitsubishielectric.co.jp/ldm/lighting/case/2023_0901_02.html)　ATMコーナーは入口にある窓のない小さな場所。
- [福岡銀行 南小倉支店](https://jia-award.jia.or.jp/kenchikusen/2024/best-architecture/2964/)　通り沿いの簡素な外観、彫りの深い壁面。

## 南通りにこれから建てる店と海のホテル（2026-12-25、計画の調査だけ。ページの文章で確かめた）
- [Okume VISON（三重県多気町、2021年、スキーマ建築計画）](https://schemata.jp/okume/)　鮮魚の店。内と外の境をなくし、台と椅子を外まで出す。台の高さを変えて歩かせる。
- [旧今津郵便局（滋賀県高島市、1936年、ヴォーリズ）](https://tabi-mag.jp/sg0404/)　正面の切妻、半円アーチの入口、私書箱と区分棚。
- [郵便名柄館（奈良県御所市）](https://aumo.jp/articles/63496)　桃色の外壁、裏の庭。元は大正期の郵便局。
- [永楽屋（東京都中央区）](https://www.city.chuo.lg.jp/a0052/bunkakankou/bunka/kyodoshiryokan/kindai_kentikubutu_tyousa/kindai32.html)　洋品店。モルタルの看板建築、2階の窓の柱飾り、ショーウィンドウ。
- [珉亭（東京都世田谷区、1964年創業）](https://san-tatsu.jp/articles/263307/)　外も中も赤でそろえた中華の店。のれん、カウンター、2階の座敷。
- [木漏れ日の診療所（奈良県桜井市、2020年、小舎ノ工房）](https://mag.tecture.jp/project/20220725-komorebi-no-shinryosho/)　深い軒、屋根を開けた中庭、丸い開口からの木漏れ日。
- [熱海のホテル（竹中工務店の作品集）](https://www.takenaka.co.jp/design/takenaka_design_works/047/book/pageindices/index26.html)　海へ向けて扇形にずらした露天風呂、海側のテラスに続く居間。
- 釣具店とおもちゃ屋は、使える建物の資料がまだ見つかっていない。作る前に調べ直す。

## ギコシーサイドの釣りと「海づり屋」、南の浜（2026-12-25）
- [平磯海づり公園（るるぶKids）](https://kids.rurubu.jp/article/239644/)、[神戸新聞](https://www.kobe-np.co.jp/news/kobe/202108/0014592372.shtml)、[DAIWAの施設案内](https://www.daiwa.com/jp/partner/fishingmap/fishingfacility/list/hiraisoumizurikoen_1)　手すりのある釣り場、貸し竿とエサの売り場がある神戸の海づり施設。屋台の品ぞろえの参考。
- [須磨の釣り](https://tsurihack.com/451)と[神戸周辺の魚](https://tsurihack.com/1130/2)　アジ・サバ・イワシ・カレイ・スズキなど、釣れる魚の種類の参考。
- [神戸市・釣りのできる緑地](https://www.city.kobe.lg.jp/a42810/business/kowanjigyo/kobekukonishiryokuchi-tsuri.html)　岸壁は決められた場所だけで釣れる。街でも桟橋の先と島の岩場だけにし、船着き場は除いた。
- [ビーチコーミング（BE-PAL）](https://www.bepal.net/archives/118259)　貝がら、シーグラス、流木など、浜で拾える物の参考。
- 上の6つのうち、ページ全体を読んだものはなく、検索結果の要約で確かめた。値段・大きさの分布・出やすさは街のポイに合わせて決めたもので、実物の数字ではない。
- 編集用ファイルは assets/fishing.blend と assets/tackle.blend。再生成には tools/blender/fishing.py と tools/blender/tackle.py を使う。

## 沖縄のような透明な海と、海の中の生き物（2026-12-26）
- [国土交通省 多言語解説文 ケラマブルー](https://www.mlit.go.jp/tagengo-db/R2-00932.html)、[サンゴ礁の生態系と海の色](https://www.mlit.go.jp/tagengo-db/R2-00929.html)　慶良間の海の色と、サンゴ礁のようす。
- [環境省 慶良間諸島国立公園](https://www.env.go.jp/nature/nationalparks/list/kerama-shoto/index.html)、[環境省の広報誌](https://www.env.go.jp/guide/info/ecojin_backnumber/issues/19-04/19-04d/tokusyu/5.html)　条件が良ければ50m先まで見えるという透明度（検索結果の要約で確かめた）。
- [沖縄のダイビングの記事（VELTRA）](https://www.veltra.com/jp/guide/domestic/spot-domestic/1894/)　潜ると会える生き物。
- Wikipedia日本語版の[カクレクマノミ](https://ja.wikipedia.org/wiki/カクレクマノミ)、[チンアナゴ](https://ja.wikipedia.org/wiki/チンアナゴ)、[ツノダシ](https://ja.wikipedia.org/wiki/ツノダシ)、[アオウミガメ](https://ja.wikipedia.org/wiki/アオウミガメ)　模様・数・くせ。クマノミの白帯3本、ツノダシの糸のような背びれ、チンアナゴの巣穴、ウミガメの甲羅の並び。
- 岩の並び、深さ、群れの数は街の大きさに合わせて決めたもので、実際の海の測量ではない。
- 編集用ファイルは assets/reef.blend。再生成には tools/blender/reef.py を使う。

## 囲炉裏の魚の串焼き（2026-12-26）
- [Irori Fireplace（japanesewiki）](https://www.japanesewiki.com/building/Irori%20Fireplace%20(open%20hearth).html)　串に刺した魚を、火のまわりの灰に立てて焼くこと。
- [BE-PALの串打ちの記事](https://www.bepal.net/archives/2388)　小さい魚は体を波打たせ、尾を反らせて串を打つこと、火のまわりに等間隔に並べること。街の魚も軽く波打たせた。
- [BE-PALの川魚の塩焼きの記事](https://www.bepal.net/archives/470024)と[Hondaの鮎の塩焼き](https://www.honda.co.jp/fishing/picture-book/ayu/recipe/index.html)　火から離してじっくり焼くこと。
- [BE-PALの切り身の記事](https://www.bepal.net/archives/361009)　大きな魚は切り身にして串を打つこと。40cmを超える魚を切り身にした。
- 焼く秒数は遊びやすさで決めたもので、実際の時間ではない。頭を上にするのも見た目で選んだ（向きの確かな資料は見つからなかった）。
- 編集用ファイルは assets/hearth.blend（串・切り身・たこの足）と assets/irori.blend。再生成には tools/blender/hearth.py と irori.py を使う。

## 大貧民とUNOのテーブル（2026-12-26）
どれも検索結果の要約で確かめたもので、ページ全体は読んでいない。
- [PokerNewsの卓の作り方](https://www.pokernews.com/news/2018/02/building-your-own-poker-table-30052.htm)、[PokerListingsの卓の作り方](https://www.pokerlistings.com/how-to-build-your-own-poker-table-for-under-300-guide-images-and-plans)　革の縁の下にフォームを入れること、布とその下の詰め物。
- [Wikipedia英語版 Poker table](https://en.wikipedia.org/wiki/Poker_table)、[Poker Chip Forumの製作記](https://pokerchipforum.com/threads/irishs-main-table-build.58753/post-1141002)　縁の幅、縁と布のあいだの木の帯。
- [1stDibsの伸長式のゲームテーブル](https://www.1stdibs.com/furniture/tables/card-tables-tea-tables/danish-teak-felt-table-extendable-reversible-dining-games-hundevad/id-f_47228942)、[Wayfairの伸長式テーブル](https://www.wayfair.com/Gracie-Oakss-Drinnon-Collection-X13124024.html)　真ん中に継ぎ板を足して長くすること。人数が増えると街の卓も同じように伸びる。
- 寸法は街の人の大きさと通路に合わせて決めた。カードは読みやすさのため実物より大きい。UNOの絵とテーブルは自作で、市販品のロゴや絵柄は使っていない。
- 編集用ファイルは assets/card-tables.blend。再生成には tools/blender/cards.py を使う。

## ネコジャラのテーブル（2026-12-26）
どれも検索結果の要約で確かめたもので、ページ全体は読んでいない。
- [楽天市場の全自動麻雀卓 AMOS JPDG](https://item.rakuten.co.jp/amos/jpdg/)、[エディオンの全自動麻雀卓](https://www.edion.com/detail.html?p_cd=00086393904)　卓の大きさ（およそ89cm角、高さ76cm）と牌の大きさ（28×21×16.5mm）、縁と中央の丸い盤。
- [Wikipedia英語版 Ponjan](https://en.wikipedia.org/wiki/Ponjan)　同じ絵を3枚ずつ3組そろえる遊び方。
- 卓は街の人の大きさに合わせて約1m角、牌は読みやすさのため実物より大きい。牌の絵と名前は自作で、市販品の絵柄・ロゴ・商品名は使っていない。
- 編集用ファイルは assets/neko-table.blend と assets/game-corner.blend。再生成には tools/blender/neko.py と corner.py を使う（corner.py はメダル落としのモデルも書き出すので、その分は元に戻す）。

役の種類の参考（2026-12-27、利用者の参考画像）：https://boku-boardgame.net/wp-content/uploads/2023/11/donjara-role-1.webp 。色のそろい方と決まった絵の組み合わせで強さが変わる、という考え方だけを参考にし、名前・絵・組み合わせは街のものにした。コインとお札の絵も街のオリジナル。

## 海の向こうの街（2026-12-27）
どれも検索結果の要約で確かめたもので、ページ全体は読んでいない。
- [神戸新聞の明石海峡大橋の記事](https://www.kobe-np.co.jp/rentoku/akashibridge/201803/0011126577.shtml)、[ニッポン旅マガジン](https://tabi-mag.jp/hg0227/)、[ANAの旅行記事](https://www.ana.co.jp/travelandlife/article/002083/)　2本の主塔とケーブルの形、中央が長く両端が短い割合、ケーブルの照明が曜日や季節で色を変えること。
- [神戸市の夜間景観](https://www.city.kobe.lg.jp/a30028/shise/kekaku/jutakutoshikyoku/scene/11_night/00_index.html)、[ウォーカープラスの神戸の夜景](https://www.walkerplus.com/article/125028/)　山と海にはさまれた港町の並び（海ぎわの明かり、高い建物、斜面の家、後ろの山）。
- 実在の街の写しではない。建物の形と並びは自作で、橋は遠くから形が分かるように短く、塔を高くしてある。
- 編集用ファイルは assets/far-town.blend。再生成には tools/blender/fartown.py を使う。

## 天文堂の星と道具（2026-12-27）
- [JPL 惑星の軌道要素](https://ssd.jpl.nasa.gov/planets/approx_pos.html)　惑星の位置の計算。
- [星表の写し](https://gist.github.com/mbostock/c7e85d2b47d11982db38)　星座の星の位置と明るさ（Yale Bright Star Catalog 由来と説明されている）。
- [国立天文台 主な流星群](https://www.nao.ac.jp/astro/basic/major-meteor-shower.html)、[IMO 流星暦2027](https://imo.net/files/meteor-shower/cal2027.pdf)　流星群の時期と放射点。
- 投影機の形　[Wikipedia英語版 Planetarium projector](https://en.wikipedia.org/wiki/Planetarium_projector)、[名古屋市科学館の資料](https://www.ncsm.city.nagoya.jp/study/astro/PlanetariumHandbook2021.pdf)。検索結果の要約だけで確かめた。
- 望遠鏡の形　[ぐんま天文台の説明書](https://www.astron.pref.gunma.jp/teachers/telescope_manual.pdf)、[ビクセンのカタログ](https://www.vixen.co.jp/vixen_cms/wp-content/uploads/catalog/2020a_astro_catalog.pdf)。検索結果の要約だけで確かめた。
- 道具の形と飾り、月と惑星の絵、星雲と星団の絵は自作。写真は使っていない。
- 編集用ファイルは assets/star-room.blend。再生成には tools/blender/starroom.py を使う。

## ハッカーのアジトの道具（2026-12-27）
- 外観と内装の方向は、利用者から渡された参考画像2枚と、元ネタ（ギコっぽいぽい）の部屋の配置。画像は取り込んでいない。
- サーバー棚の幅・高さ・段の割り付け　[サンワサプライ 24U ラック](https://www.sanwa.co.jp/group_search/products_list?id=2148)、[Pure Storage 19インチラックの解説](https://www.purestorage.com/jp/knowledge/definitive-guide-to-19-inch-server-rack-sizes.html)。
- 本棚の隠し扉　[Fine Homebuilding](https://www.finehomebuilding.com/project-guides/windows-doors/the-secrets-behind-hidden-doors)。実物は蝶番の開き戸が多い。街では狭い部屋で人にぶつからないよう、横へ動く形にした。
- 屋根の上のアンテナとケーブルの引き込み　[ダイヤモンドアンテナのカタログ](https://www.diamond-ant.co.jp/pdf/catalog_b_1908.pdf)、[太田第一高校の記録](https://www.ota1-h.ibk.ed.jp/wysiwyg/file/download/13/2782)。
- 上の資料は、形を作ったあとに検索結果の要約で確かめたもので、ページ全体は読んでいない。寸法はどれも街の縮尺に合わせて変えてある。
- 編集用ファイルは assets/hackerden.blend、assets/hacker.blend、assets/shopfronts.blend。再生成には tools/blender/hackerden.py、hacker.py、shopfronts.py を使う。

## 星空シネマの5部屋（2026-12-27）
- 部屋ごとに内装を変える作り　[アップリンク吉祥寺（るるぶ&more.）](https://rurubu.jp/andmore/article/23154)、[WWDJAPAN](https://www.wwdjapan.com/516192)。
- 大きなスクリーンの部屋　[グランドシネマサンシャイン池袋（PHILE WEB）](https://www.phileweb.com/news/d-av/201907/18/47971.html)。
- 昔ながらの映画館　[高田世界館（新潟県観光協会）](https://niigata-kankou.or.jp/blog/1183)、[ドラぷら](https://www.driveplaza.com/trip/michinohosomichi/ver136/02.html)。
- 星空の天井の劇場　[Atmospheric theatre](https://en.wikipedia.org/wiki/Atmospheric_theatre)、[Movie palace](https://en.wikipedia.org/wiki/Movie_palace)。
- 古い劇場の赤い客席　[Hackney Empire（Time Out London）](https://www.timeout.com/london/theatre/ranked-londons-11-most-beautiful-theatres)。
- どれも検索結果の要約だけで確かめたもので、ページ全体は読んでいない。どの建物も写していない。寸法は街の縮尺で決めた（src/cinema-plan.js）。
- マナー映像のネコ・係員・ほっかむりのネコは、この街のための自作。実在の啓発映像の登場人物の姿は使っていない。
- 編集用ファイルは assets/cinema-star.blend、cinema-orbit.blend、cinema-sofa.blend、cinema-yunagi.blend、cinema-kuroneko.blend、cinema-lobby.blend、manners.blend。再生成には tools/blender/cinema_star.py などの同じ名前のスクリプト、cinema_lobby.py、popcorn.py、manners.py、光の焼き付けの litroom.py を使う。

## 本当に歌えるカラオケ（2026-12-27）
- 流れ（検索・予約・歌詞・履歴）は、利用者の手元のアプリ「JOY Karaoke」を読んで参考にした。コードと画面は写していない。
- YouTube の決まり　[埋め込みプレーヤーのAPI](https://developers.google.com/youtube/iframe_api_reference)、[プレーヤーの設定](https://developers.google.com/youtube/player_parameters)、[開発者向けの方針](https://developers.google.com/youtube/terms/developer-policies)、[最低限の機能](https://developers.google.com/youtube/terms/required-minimum-functionality)、[検索の枠](https://developers.google.com/youtube/v3/determine_quota_cost)。
- 選曲リストの動画の配信元　カラオケ歌っちゃ王、Stingray Karaoke、Zoom Karaoke、MAGICSING。1本ずつ公式の埋め込みプレーヤーで始まることを確かめた。埋め込みを禁じている所（Sing King、KaraFun、TJ、KY など）の動画は使っていない。
- アリランの譜面　[John Chambers の abc 集](https://abcnotation.com/tunePage?a=trillian.mit.edu/~jc/music/abc/Korea/Arirang_G/0000)。Amazing Grace とアリランは古くから伝わる歌。伴奏はどちらもこの街で合成している。
- 部屋の画面とタブレットの編集用ファイルは assets/karaoke.blend。再生成は tools/blender/karaoke.py。

## しおさいボウル（2026-12-27）
- ピン　高さ15インチ、いちばん太い所4.75〜4.766インチ、重さ3ポンド6〜10オンス　[Bowling pin](https://en.wikipedia.org/wiki/Bowling_pin)、[BowlVersity](https://bowlingball.com/BowlVersity/bowling-pins)、[US8602906](https://patents.google.com/patent/US8602906)。
- 球　直径8.5〜8.595インチ　[Bowling ball](https://en.wikipedia.org/wiki/Bowling_ball)。
- レーンの寸法、曲がり方、ほかのボウリングゲームの操作の順番、屋上の大きなピンは [docs/BOWLING_PLAN.md](docs/BOWLING_PLAN.md) の「調べたもの」。
- 店内の席・ボールの戻る台・受付　[Brunswick の席](https://brunswickbowling.com/bowling-centers/equipment-parts-supplies/center-operations/furniture/bowlers-area)、[Brunswick の施設計画](https://brunswickbowling.com/bowling-investment)、[Avondale Bowl](https://hospitalitydesign.com/news/f-b/avondale-bowl-chicago/)、[White Hutchinson](https://whitehutchinson.com/leisure/bowling.shtml)。
- どれも検索結果の要約だけで確かめたもので、ページ全体は読んでいない。どの店も写していない。建物は南通りの区画に合わせて考えた。
- 編集用ファイルは assets/bowling.blend（店内）と assets/bowlfront.blend（建物）。再生成は tools/blender/bowling.py と bowlfront.py。

## 自転車とタンデム（2026-12-27）
- タンデムの全長と、前後の車輪の間の長さの出典は [docs/BICYCLE_PLAN.md](docs/BICYCLE_PLAN.md) の「調べたもの」。どれも検索結果の要約だけで確かめた。チェーンケースと両立スタンドの寸法は見つからず、全体の釣り合いで決めた。
- 26型の全長と幅　[警察庁の型式認定の資料](https://www.npa.go.jp/bureau/traffic/bicycle/katashiki/pdf/R8.7.13.pdf)（1850×590mm、1680×600mm）。サドルの高さと前かご　[ビックカメラ](https://www.biccamera.com/bc/item/13426390)（最低765mm、かご 370×300×225mm）。
- 26インチ・36本スポーク、泥よけ、後ろの荷台　[Pure Cycles](https://www.purecycles.com/products/city-step-through-26-8-speed-21260)、[sixthreezero](https://www.sixthreezero.com/products/sixthreezero-easy-boarding-mens-7-speed-bicycle-matte-black-2)。
- 前輪を差し込む駐輪ラック　[シーディアイ DIC-Z（イプロス）](https://www.ipros.com/product/detail/2000586496)。駐輪場の広さ　[国土交通省のガイドライン](https://www.mlit.go.jp/toshi/content/001880113.pdf)。
- タンデムのしくみ（左の長い鎖で前後のクランクをつなぎ、右の鎖で後輪を回す。前の軸をずらして鎖を張る）　[Sheldon Brown](https://www.sheldonbrown.com/synchain.html)、[Park Tool](https://www.parktool.com/en-int/blog/repair-help/chain-tension-for-tandem-front-end)。
- タンデムの形（後ろが低くまたげる、泥よけ、前の人のサドルの柱から伸びる後ろのハンドル）　[Schwinn Twinn](https://www.shopabunda.com/products/schwinn-twinn)、[Sun Biscayne](https://schellers.com/product/sun-bicycles-biscayne-tandem-cb-65204-1.htm)、[KHS Aero Duo](https://khsbicycles.com/bikes/2025-khs-models/aero-duo-2025/)、[Electra Super Deluxe Tandem 7i](https://electra.trekbikes.com/us/en_US/bikes/electra-bikes/cruiser-bikes/tandem/super-deluxe-tandem-7i/p/24579)。検索結果の要約だけで確かめた。前後のサドルの間の長さは見つからず、アバターの頭が重ならない長さに決めた。
- どの製品も写していない。編集用ファイルは assets/bicycle.blend、再生成は tools/blender/bicycle.py。

## お正月の飾り（2026-12-27、門松・しめ飾り・鏡餅）
- 門松の高さ・竹の太さ・縄の巻き方　[長岡銘竹](https://nagaokameichiku.shop-pro.jp/?pid=191549979)（5尺で約150cm、葉牡丹と南天入り）、[竹材専科](https://www.takezaisenka.jp/products/detail.php?product_id=128)（根元の直径9〜11cm、棕櫚縄は奇数巻き）、[横山竹材店](https://www.yokotake.co.jp/pages/kadomatsu001.htm)（60〜180cm）、[福岡市の作り方](https://www.city.fukuoka.lg.jp/higashiku/k-shinko/miryokuibento/higashikunomiryoku/documents/kadumatsutsukurikata.pdf)。
- 門松の写真　[Kadomatsu-dec-2009f](https://commons.wikimedia.org/wiki/File:Kadomatsu-dec-2009f.jpg)（縄の帯、白と紫の葉牡丹、南天、こも）、[Kadomatsu 2025 at Ganko Namba](https://commons.wikimedia.org/wiki/File:Kadomatsu_2025_at_Ganko_Namba.jpg)（店先に置いた姿）。
- 鏡餅の写真　[Kagamimochi gorgeous version](https://commons.wikimedia.org/wiki/File:Kagamimochi_gorgeous_version.jpg)（扇・橙・裏白・水引・四方紅）。三方と餅の釣り合い　[樹脂製三升の鏡餅](https://item.rakuten.co.jp/kumada/10001430/)（底幅26cm・高さ10cm、三方1尺）、飾り方　[macaroni](https://macaro-ni.jp/38459?page=2)、[All About](https://allabout.co.jp/gm/gc/404098/)。
- しめ飾りの部材と大きさ　[玉飾り](https://item.rakuten.co.jp/okazari/w-55/)（5寸玉70〜80cm、7寸玉100×50cm）、[キナリノ](https://kinarino.jp/cat6/33550)。
- 飾る時期　[ウェザーニュース](https://weathernews.jp/news/202512/250066/)、[お正月の飾りのQ&A](https://www.rakuten.co.jp/yushoudo/contents/shougastuqa/)（28日までに飾る。29日と31日は避ける。松の内は関東で1月7日まで）。
- 写真は形を見るためだけに使い、写していない。店のページは検索結果の要約で確かめた。広場の鏡餅は実物よりずっと大きく（高さ約2.3m）、街の目印として考えた。
- 大絵馬の大きさ　[丹生官省符神社の「未」の大絵馬](https://www.kanaloco.jp/news/culture/article-1326547.html)（高さ約2.1m、幅約3.2m。検索結果の要約で確認）を街の縮尺に合わせた。形と飾り方は、利用者が見せた令和六年の龍の大絵馬の写真（五角形の板、日の丸、墨の文字、朱の印、太い木の足）。絵は写しておらず、十二支の絵・筆文字・印は2026-12-27に ChatGPT で描いたもの（[プロンプト](docs/EMA_PROMPT.md)）。日の丸は外した。
- 編集用ファイルは assets/new-year.blend、再生成は tools/blender/new_year.py。

## 海のホテルの外観・階・部屋の案（2026-12-29の調査。外観・庭・プールを `tools/blender/hotel.py`、1階の館内を `tools/blender/hotel_ground.py`、客室の先の4室を `tools/blender/hotel_stay.py` で制作。残りの客室はこれから）
参考にした所　段々に下がるテラスと縁の植え込み、大きな車寄せから海の見えるロビーへ入る順番、建物が映る水面、低い位置の暖かい灯り、1階のレストランと最上階のスイート・展望の湯。どれか1軒の形や名前は写していない。次のページは文章まで読んだ。
- [Solaz Resort（メキシコ、Sordo Madaleno）](https://www.dezeen.com/2019/05/18/solaz-resort-sordo-madaleno-los-cabos/)　斜面に沿って下がるテラス、ずらして積んだ棟、石と木、床から天井までの引き戸、黒い水面。写真も見た。
- [Grand Park Hotel Rovinj（クロアチア、3LHD）](https://www.dezeen.com/2019/12/01/3lhd-grand-park-hotel-rovinj-croatia/)、[設計者のページ](https://www.3lhd.com/en/project/grand-park-hotel-rovinj/)　階ごとに下がる植え込みのテラス、吹き抜けのロビー、1階の飲食、上の階のスパ。
- [同じホテルの照明（SIMES）](https://blog.simes.it/en/how-to-illuminate-seafront-beach-hotel)　色温度3000K、まぶしくない低い灯り、壁に埋めた足元灯。
- [Four Seasons Naples Beach Club](https://press.fourseasons.com/naplesbeachclub/trending-now/design-details/)　車寄せから、海を額縁のように見せる高いロビーへ。プールを見下ろすレストランのテラス、丸い湯のある最上階のスイート。
- [ホテル ラ・スイート神戸ハーバーランド](https://www.l-s.jp/)　全室が海向きのテラス付き。上の階ほど格の高い部屋。
- [熱海パールスターホテル（ことりっぷ）](https://co-trip.jp/article/640083)　1階ロビーラウンジ、中の階にレストラン、上の階に露天風呂付きの客室、最上階に展望の露天風呂。
- [熱海のホテル（竹中工務店の作品集）](https://www.takenaka.co.jp/design/takenaka_design_works/047/book/pageindices/index26.html)　扇形にずらして重ねた露天の立ち湯、海側のテラスへ続く居間。
- [Hotel Mar Adentro（Architectural Record）](https://www.architecturalrecord.com/articles/12824-hotel-mar-adentro)　海を望む大きな水鏡。
- [ホテル設計の手引き（Archgyan）](https://archgyan.com/how-to-design-a-hotel/)　車寄せの高さ4.3m以上、客室の幅4.5〜5.5m、プールは眺めのいちばん良い所。
- 検索結果の要約だけで確かめたもの　[Andaz Miami Beach の照明](https://issuu.com/designinglighting/docs/dec_2025/40)（2700Kの間接照明）、[Sheraton Grand Mirage](https://traveler.marriott.com/?p=15867)（車寄せから海が見える）。
- 客室ごとの家具は、部屋を作る前にもう一度、写真で調べる。
- 1階の館内（2026-12-29の調査。次のページは文章を読み、写真も見た）
  - [Bayerischer Hof のラウンジ（ミュンヘン、Jouin Manku）](https://www.dezeen.com/2014/03/23/nature-inspired-hotel-lounge-jouin-manku-organic-fireplace/)　天井から下がるじょうご形の煙突、楕円の石の暖炉、火を囲む曲線の長いす、うすい緑の壁。暖炉のラウンジの組み立ての参考。
  - [BLUE OCEAN STEAK（沖縄、LSDdesign）](https://mag.tecture.jp/project/20220124-blue-ocean-steak/)　どの席からも海が見えるように壁をなくし、調理場を客席へ開く。調理場の周りのソファ席、曲線の壁と家具。
  - [FUSAKI BEACH RESORT（石垣島）](https://www.tecture.jp/projects/6469)　写真で見た、長い台ごしに料理人が見える調理場、青いタイルの壁、上から照らす棚。
  - [St. Regis Longboat Key（フロリダ、HBA）](https://hba.com/projects/st-regis-longboat-key/)　着いた客の目を海へ導くシャンデリアと天井、輪の模様の敷物、丸みのある白い椅子と真鍮の小机。
- 文章だけを読んだもの　[ザ・リッツ・カールトン沖縄のロビーラウンジ](https://precious.jp/articles/-/63361)（琉球ガラスの天井の灯り、海の色の濃淡）、[Dorsett Gold Coast](https://hoteldesigns.net/industry-news/sneak-peak-inside-dorsett-gold-coast/)（波のように光るシャンデリア、受付の後ろの木の格子、バーで天井を低くする）。
- 検索結果の要約だけで確かめたもの　[KALOS OCEAN](https://mag.tecture.jp/?p=58498)（真鍮の天井に海の光を映す）、[席の間隔](https://dimensions.com/element/banquette-seating-clearances)（机どうしは30〜60cm空ける）、[台と机の寸法](https://cdn.shopify.com/s/files/1/1426/5736/files/RFP-Space-Planning.pdf)。
- 入口の広場（2027-01-02。検索結果の要約だけで確かめ、ページと図面は開いていない。寸法は街の縮尺から決めた）
  - [ホテルの入口の作り方（Yellowstone Landscape）](https://www.yellowstonelandscape.com/blog/the-ultimate-guide-to-hotel-entrance-design)　遠くから見える車寄せを正面の主役にする。
  - [Swan & Dolphin の造園](https://www.wdwinfo.com/walt-disney-world/the-swan-dolphin-resorts-landscaping-breaking-new-ground-part-two/)　ヤシと両側の緑で縁どった、改まった到着の道。
  - [The Standard Pattaya の庭](https://worldlandscapearchitect.com/a-coastal-retreat-at-the-standard-pattaya-na-jomtien/)　海辺のホテルの、ヤシの並ぶ入口。
- 客室の先の4室（2027-01-02の調査。202・204・301・501の家具と色の案）
  - 写真を見たもの
    - [Kimpton Era（ニューヨーク、INC）](https://www.dezeen.com/2026/10/03/kimpton-era-hotel-new-york-city-inc/)　客船の船室に見立て、寝台・机・物入れを木の壁と一体で作る。202 の作り付けの寝台の参考。
    - [Thompson Washington DC（Parts and Labor）](https://www.dezeen.com/2020/01/16/thompson-washington-dc-hotel-parts-labor-design/)　丸い角の木の家具、真鍮の壁の灯り、紺の差し色。202 の色の参考。
    - [Porthmeor Studios（英国セント・アイヴス）](https://www.ribaj.com/intelligence/porthmeor-studios/)　海へ向いた画家の仕事場。白く塗った板壁、細かい格子の大きな窓。301 の壁と窓の参考。
    - [Bella Vista 尾道のスイート（中村拓志&NAP）](https://www.nakam.info/en/works/bellavista-spa-marina-onomichi-maisonette-spa-suite/)　海へ向けた湯、木の縦格子、石の床。501 の湯と格子の参考。
    - [Amanemu の Nagi Suite](https://www.aman.com/resorts/amanemu/accommodation/nagi-suite)　寝台と居間が1つながりで、海側のテラスに専用の湯（全体99㎡、テラス27㎡）。501 の間取りの参考。
  - 文章だけを読んだもの　[Betto by SeaSide Satake（京丹後）](https://sites.google.com/ty-fuji.info/top/works/seaside-satake)（縁のない畳、葦の障子、海を切り取る大きな窓）、[三木屋の改修（城崎、ケース・リアル）](https://mag.tecture.jp/project/20200408-mikiya/)（古い造りを残した直し方）。204 の参考。
- どの写真も写していない。間取り、模様、色は、このホテルの外観と街の縮尺に合わせて決めた。
- 完成予想の絵は tools/blender/hotel_design.py、階の図は tools/blender/hotel_floors.html から作り直せる。どちらもゲームのモデルではない。絵の後ろの街は、ゲームの画面から取り出した形が別に要る（省くとホテルだけになる）。

## ホテルのライトアップ（2027-01-02、夜景のための調査）

検索結果の要約だけを読んだもの。本文と写真は確かめておらず、写真も図面も写していない。

- [Designing Lighting 2024年8月号](https://issuu.com/designinglighting/docs/dl_aug_2024/s/56699171)　バルコニーごとに床へ埋めた灯りで暖かく見せ、器具は庇で隠す。
- [DIALux の景観と外壁の例](https://community.dialux.com/project-showroom/post/landscape-and-facade-lighting-DabcXCWy4eSV5r9)　ヤシは根元から上向きに、外壁はなめるように照らす。
- [Westin Anaheim](https://lightaz.com/led-project-details/westin-anaheim?p=3025)　色温度3000K。
- [ホテル青島サンクマール](https://www2.panasonic.biz/jp/works/led/building/detail/id/675190000/)、[マリッサリゾート](https://www2.panasonic.biz/jp/works/led/building/detail/id/663330000/)　海沿いのホテルのヤシと外壁の投光。

使った所　テラスの灯りを植木の陰に隠す、塔の柱を下から照らす、ヤシを根元から照らす、全体を電球色にそろえる。

## ホテルのテラスの植え込み（2027-01-02、植物の突き抜けを直すための調査）

検索結果の要約だけを読んだもの。本文と写真は確かめておらず、写真も図面も写していない。

- [PARKROYAL on Pickering](https://www.dezeen.com/?p=369876)　各階の張り出しに植え込みを作り込み、上の階から下の階へ水を送る。
- [Chicland Hotel（Vo Trong Nghia）](https://www.dezeen.com/2020/01/13/chicland-co-trong-nghia-hotel-vietnam-architecture/)　コンクリートのバルコニーを熱帯の植物が覆う。
- [Kensington Hotel Saipan の改修](https://landscapearchitect.com/landscape-articles/abandoned-hotel-revitalized)　客室ごとのバルコニーの植え込みにブーゲンビリア。
- [Shangri-La Garden Wing](https://watg.com/project/shangri-la-garden-wing-singapore)　段々の低い棟の正面に垂れる植物。

使った所　土から立ち上がり、縁を越えて壁の前へ垂れるつる。ブーゲンビリアのような濃い桃色の花と緑のつるを混ぜ、立つ草と低い茂みを間に置く。

## ホテルのプールの水（2027-01-02、作り直しのための調査）

- 海へあふれる縁　[Watershapes の記事](https://watershapes.com/?p=38399)（本文を読んだ）。縁は水平な堰の壁、その下に受けの溝。海側の縁を水面のすぐ下に置き、薄い水の膜が外の壁を落ちる形にした。
- タイルと水の色　[Aquablu Mosaics](https://www.aquablumosaics.com/blogs/news/pool-tiles-the-color-of-pool-water)、[Ezarri](https://www.ezarri.com/us/what-colour-will-my-pools-water-have)（検索の要約だけを読んだ）。浅い所は透明に見え、深いほど色が出る。明るいタイル1色にして、濃淡は水の深さで付けた。
- 沖縄のリゾートの例　[OZmall](https://www.ozmall.co.jp/travel/stay/pool/feature/39119/)、[星のや沖縄の記事](https://koubo.jp/article/60487)（検索の要約だけを読んだ）。夕空を映す静かな水面。
- 水の深さ、階段、手すりの寸法は資料に無かったので、街の人の大きさから決めた。写真は写していない。

## 管理人の部屋（2027-01-02、宇宙船の船室の試作のための調査）

主な見本は、利用者が渡した参考画像2枚。画像そのものは入れていない。

- 丸窓と窓枠　[ESA　ISS の Cupola](https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Node-3_Cupola/Cupola)。上の丸窓は直径80cm、まわりに台形の窓6枚、全体の高さ1.5m、最大の径 約2.96m。ボルトで留めた厚い枠と手すりを参考にした。ゲームの円窓は、街を見下ろすために直径3.6mまで大きくした。
- 船室の作り　NASA の ISS 個室の資料（[1](https://ntrs.nasa.gov/api/citations/20130011142/downloads/20130011142.pdf)、[2](https://ntrs.nasa.gov/api/citations/20100017014/downloads/20100017014.pdf)）。アルミの枠と板、キルトの内張り、布の覆いが付いた照明。一般の明かりは108ルクス、読書は323ルクス。壁の板割りと、暗い部屋に手元の明かりを足す考え方に使った。
- 金属の階段　[OSHA 1910.25](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.25)。船の階段は勾配50〜70度、段差17〜30cm、踏み面10cm以上、幅46cm以上。この範囲で作り、`tests/keeper-room.test.js` で勾配を見張る。
- 掛け布団　[箱型の仕切りの特許](https://patents.justia.com/patent/20180035831)、[Boll & Branch の選び方](https://www.bollandbranch.com/blogs/content/how-to-choose-a-duvet-insert/)（どちらも検索の要約だけを読んだ）。表と裏を縫い合わせた区切りでつぶれ、箱が大きいほどふくらむ。約39cmの区切りにした。
- 配線とホース　[ISS の Destiny](https://en.wikipedia.org/wiki/Destiny_(ISS_module))、[Unity](https://en.wikipedia.org/wiki/Unity_(ISS_module))（検索の要約だけを読んだ）。棚の根元の差し込み口へ配管と配線をつなぐ。壁の差し込み口と、束ねた配線の考え方に使った。
