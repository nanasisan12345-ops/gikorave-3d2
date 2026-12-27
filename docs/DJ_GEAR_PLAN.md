# 本格DJ機材の案（2026-12-28。Aの4台構成に決定。5段目まで作り、2026-12-28 に公開済み）

利用者の希望　「AlphaTheta XDJ-AZみたいな本格DJ機材を再現したいんだけど」。続けて CDJ-3000X 4台と DJM-A9 1台の画像を送り、「こういう構成でもいいけど」。さらに「実機を再現してリアルblenderで作ってほしい」。

決定　「4台で作る / CDJ-3000X 4台とDJM-A9をBlenderで作り、画像を見せて止まる」。

追加の希望　下の操作パネルを見て「ここの画面も元の機材と同じように操作したい」。機材の画像を添えて「元の機材」。→ 2段目の中心にする。

**目標（2026-12-28）　「元ネタの機材を完全再現したい」。全部の機能と、どの段で作るかは `DJ_GEAR_FUNCTIONS.md` の一覧にまとめた。下の段取りより、一覧のほうがくわしい。**

守ること　実機に無いボタンは置かない（効果音・サンプラーは入れない）。質感はリアル寄り。ロゴと製品名は写さない。

## 2つの構成
| | A　CDJ-3000X 4台と DJM-A9（すすめる案） | B　XDJ-AZ 1台 |
|---|---|---|
| 形 | 1曲に1台。真ん中に4チャンネルのミキサー | 円盤2つと4チャンネルのミキサーが一体。デッキ1と3、2と4を切り替える |
| 実物の幅×奥行×高さ | CDJ 344.6×490.4×130.1mm、ミキサー 407.4×458.3×107.9mm | 895×504.1×133.4mm |
| 1.15倍で並べた幅 | 約2.05m（いまの台は幅2.16m、奥行0.68m。小物は移す） | 約1.03m |
| 頭出しのボタン | A〜H の8つが、画面の下に横一列（CDJ-3000 のページで確認） | 円盤の下に光るゴムのパッド8つ。頭出し・ループ・拍とばしを切り替える |

すすめる理由　クラブの定番の並びで見栄えがし、4曲を重ねられる。画面で操作する所は、4台を一度に出すとスマホに入らない。左右1台ずつを大きく出し、XDJ-AZ と同じ「1と3」「2と4」の切り替えで選ぶ（これは画面の都合で、CDJ にそのボタンは無い）。

## いまのブースとの差
- 回す物　レコード2台 → 画面と円盤の付いたプレーヤー4台。
- 曲を重ねる数　2 → 4。
- 頭出し　4つ → 8つ。
- ループ　長さを変える形 → 4拍・8拍のボタンと、始まりと終わりを手で決める形。
- 新しく足す　拍とばし（1/2〜64拍）、キーを合わせる、キーを上げ下げする。キー合わせには、18曲の調を測ることが要る。
- 音色のつまみ　いまはフィルターだけ → ダブエコー・ノイズ・スイープ・フィルター・スペース・クラッシュの6種類（DJM-A9 の説明書で確認。ボタンで1つ選び、チャンネルごとの COLOR と、共通の PARAMETER で動かす）。
- BEAT FX　14種類のうち、ピッチ・スリップロール・ビニールブレーキが無くなり、メビウス・トリプレットフィルター・トリプレットロールが入る。X-PAD は横に長い帯。
- おまかせ、つなぐ、全員に同じ音が聞こえるしくみ、交代の決まりは残す。

## 作る順番（段ごとに画像を見せて止まる）
1. 見た目の試作。Blender で CDJ と DJM-A9 の形を作り、台に並べる。操作はまだ今のまま。
2. 2台を、実機と同じ手順で演奏できるようにする。記録の形が変わるので、サーバー（Worker）の再配置が要る。
   - **利用者の決定（2026-12-28）　ミキサーの画像（`docs/preview/dj-gear-mixer.jpg`。確認用にカメラを寄せて撮った物で、ゲームの画面ではない）を見て「こっちの画面で小さいつまみとかも全部さわりたい」。続けて「この大きさの画面じゃないよ」。** 決まっているのは、下のパネルではなく機材のほうで、小さいつまみまで全部さわれること。**映し方も決定（利用者「さわるときは大きくする」）。ふだんは4台全体を映し、さわるときはその CDJ かミキサーを大きく映す。**
   - 作り方の案　機材を押すと、そこへカメラが寄る。となりの機材へ移る、全体に戻る、もできるようにする。寄せる大きさは、確認用の画像と同じとは限らない（「この大きさの画面じゃないよ」）。試作の画像を見せて決める。スマホ縦は指で押せる大きさまで寄せる。
   - 面にある物は、小さいつまみ・切り替え・ボタンまで全部、押す・回す・動かすことができるようにする。位置と大きさは `assets/dj/gear.json` を使い、当たりの範囲は見た目より広めにとる。隣と重なる所は近いほうを選ぶ。
   - 音に関わらない所（マイク、USB、Bluetooth、MIDI、MULTI I/O）も手で動き、灯りが変わる。音は変わらない。チャンネル3と4は、つまみは2段目で動き、音が出るのは3段目から。
   - 卓の機材を直接さわれるようにする。ボタンを押す、つまみを回す、フェーダーを動かす、円盤を回す。
   - 下の操作パネルを作り替える。並びは実機と同じにする。パネルを残すか、機材に置き換えて無くすかは未定。試作を見せるときに確かめる。
   - CDJ　CUE と PLAY/PAUSE、頭出し A〜H、ループの IN・OUT・RELOOP と4拍・8拍、拍とばし、SYNC と MASTER、テンポのフェーダーと幅の切り替え、画面の波形、曲選び、逆再生（向きのレバー）、スリップ（裏で曲が進み、離すと元の流れに戻る）。
   - ミキサー　TRIM、HI・MID・LOW、COLOR、縦とクロスのフェーダー、A・THRU・B、ヘッドホンの CUE と MIX、BEAT FX の一式。
   - 「おまかせ」と「つなぐ」は実機に無い。残すなら機材の面には置かず、機材の外の手助けとして分ける（2段目の案で利用者に決めてもらう）。
3. 4台に増やす。親の交代、INST. DOUBLES、CH SELECT も。Worker の再配置が要る。
4. 音色のつまみ6種類、BEAT FX の入れ替えと TIME・TAP、キー、MASTER TEMPO。
5. 曲選びの画面（タグ、検索、しぼりこみ、履歴）、Touch Cue、UTILITY と SHORTCUT、ブース。

## DJM-A9 の面の並び（説明書9ページの図と各節で確認）
- 左の列　上から USB、マイク（音量2、EQ、TALKOVER、マイク用の効果、リバーブ、ON）。
- 2列目　CENTER LOCK、音色の効果のボタン6つ（2列×3段）、PARAMETER。その下にヘッドホンA（LINK CUE、MONO SPLIT、MIX、LEVEL、差し込み口）。
- 真ん中　4チャンネル。上から 入力の切り替え、TRIM、HI、MID、LOW、COLOR、CUE A と B、縦のフェーダー、A・THRU・B の切り替え。TRIM から LOW の横に音量の灯り。一番下にクロスフェーダー。
- 右から2列目　MASTER の音量と灯り、ブース、ヘッドホンB、フェーダーの曲がり方の切り替え。
- 右の列　MULTI I/O、カラーの画面、横長の X-PAD、BEAT の左右、TAP・QUANTIZE、周波数の LOW・MID・HI、効果を選ぶつまみ、CH SELECT（ボタン8つ）、TIME、LEVEL/DEPTH、大きな ON/OFF。
- BEAT FX の14種類　DELAY、ECHO、PING PONG、SPIRAL、HELIX、REVERB、FLANGER、PHASER、FILTER、TRIPLET FILTER、TRANS、ROLL、TRIPLET ROLL、MOBIUS。

形は全部作り、全部さわれるようにする。音が変わるのは音に関わる所だけで、マイク、USB、MULTI I/O、Bluetooth、MIDI は動きと灯りだけにする。

## 確かめていないこと
- CDJ の側面と背面の細かい形。上の面のボタンの位置は、CDJ-3000X の説明書13ページの図で確かめて合わせた。
- 4曲を同時に鳴らしたときの重さ。
- XDJ-AZ の説明書は公式のリンクが開けず、読めていない。Bを選ぶなら先に確かめる。

## 1段目で作った物
- `tools/blender/djgear.py`（`dj.py` から呼ぶ）→ `assets/dj-player.glb`、`dj-jog.glb`、`dj-mixer.glb`、`dj-knob.glb`、`dj-fader.glb`、`dj-switch.glb`。編集用は `assets/dj-booth.blend`。ボタンやつまみの位置は `assets/dj/gear.json` に mm で出し、ゲームとモデルで同じ数を使う。
- `src/dj-gear.js`　面の文字、ランプ、CDJ の液晶。`src/dj-unit.js`　4台とミキサーを並べ、いまの演奏の状態を映す。
- いまの左のデッキが内側の左、右のデッキが内側の右のプレーヤー。外側の2台は、まだ曲が入らない。
- 台を壁から45cm前へ出し、DJの立つ場所を広げた（台の真ん中から壁まで 1.3m → 1.75m）。

## 出典
- CDJ-3000X の説明書　[配布の写し](https://www.allfordj.ru/upload/iblock/2f5/rj1ljugu3d217lmafrfb3rw9m1il3rgx/rukovodstvo_polzovatelya_alphatheta_cdj_3000x.pdf)　13〜16ページ。CDJ-3000 の説明書　[配布の写し](https://cdn01.4wall.com/cms/rentals/files/f6835e4eabc543.pdf)　14〜16ページ。図は写さず、並びと名前だけを参考にした。
- [XDJ-AZ 公式](https://alphatheta.com/en/product/all-in-one-dj-system/xdj-az/black/)　寸法、4チャンネル、10.1インチの画面、円盤206mm、パッド8つ、効果の名前。
- [CDJ-3000X 公式](https://alphatheta.com/en/product/dj-player/cdj-3000x/black/)　寸法、10.1インチの画面。
- [CDJ-3000 公式](https://www.pioneerdj.com/en/product/player/cdj-3000/black/overview/)　頭出し8つ、4拍と8拍のループ、拍とばし、キー、円盤の真ん中の画面（位置とジャケット）。
- [DJM-A9 公式](https://www.pioneerdj.com/en/product/mixer/djm-a9/black/overview/)　寸法、4チャンネル。[発表記事](https://www.pioneerdj.com/en/news/2023/djm-a9-4-channel-professional-dj-mixer/)　新しい効果3種類（検索結果の抜粋で確認）。
- XDJ-AZ のデッキの切り替え　[販売店などの紹介](https://www.bhphotovideo.com/c/product/1852923-REG/alphatheta_xdj_az_professional_4_channel_all_in_one.html)（検索結果の抜粋で確認）。
- DJM-A9 の説明書　[配布の写し](https://cdn01.4wall.com/cms/rentals/files/f6835eb526b3d2.pdf)　9、24〜26、31〜32、34、38〜41、45〜56、89ページ。図は写さず、並びと名前だけを参考にする。
- CDJ-3000X の操作の一覧　[VirtualDJ の説明](https://virtualdj.com/manuals/hardware/alphatheta/cdj3000x/controls.html)。ステムやサンプラーはソフト側の機能なので入れない。

## 2段目の試作（2026-12-28）
- ふだんは4台とミキサーの全体。機材を押すと、その1台が画面いっぱいに映る。下の並び（全体・3・1・ミキサー・2・4・−・＋）で行き来する。ホイールか2本指でも大きさを変えられ、何もない所を動かすと位置がずれる。スマホの横向きは、はじめから1.7倍。
- 全部のボタン・つまみ・フェーダー・スイッチ・画面・円盤が反応する。小さいつまみは、近くを押してもいちばん近い物を取る（`src/dj-touch.js`）。
- 今の音のしくみで動く物　PLAY、CUE（押している間だけ鳴る）、HOT CUE 8つと消し方、LOOP IN/OUT と端の直し、4/8 BEAT LOOP の半分と2倍、RELOOP/EXIT、BEAT JUMP と拍の数、SEARCH、TRACK SEARCH、MEMORY・CALL・DELETE、QUANTIZE、SLIP（こする・輪）、JOG MODE、円盤の外側、TEMPO の4つの幅と RESET、画面の曲の一覧と全体の波形、2チャンネルの HI・MID・LOW・COLOR（フィルター）・フェーダー、クロスフェーダー、BEAT FX、ヘッドホンの CUE・MIX・LEVEL・MONO SPLIT、CENTER LOCK。
- 動くだけで、画面に「音はこれから」と出る物　TRIM、MASTER LEVEL、EQ CURVE、フェーダーの曲がり方、CROSSFADER ASSIGN、逆再生のレバー、VINYL SPEED ADJUST、JOG FEEL、PAUSE の落ち方、GATE CUE など。記録の形を増やすので、サーバーの再配置と一緒に入れる。3・4番のチャンネルと外側の2台は3段目。
- 決めてもらうこと　大きく映したときの大きさ。下の操作パネルを残すか。「おまかせ」「つなぐ」を残すか。
- 画像　`docs/preview/dj-near-*.jpg`

## 2段目の音のしくみ（2026-12-28 に公開済み）
- 利用者の決定　大きく映す大きさは「今の大きさ（1台が画面に収まる大きさのまま）」。「実機に無い『おまかせ』『つなぐ』はいれてほしい」→ 機材を大きく映している間も、下の並びから押せる。まだ返事が無いのは、下の操作パネルを残すか。
- 音まで動くようにした物　TRIM、MASTER LEVEL と CLIP、EQ CURVE、縦とクロスのフェーダーの曲がり方、ASSIGN、FILTER の入と切、REV と SLIP REV、PAUSE の止まり方（VINYL は音が落ち、CDJ は断続的に鳴る）、VINYL SPEED ADJUST、JOG FEEL、SLIP の一時停止と HOT CUE、GATE CUE、画面の BEAT LOOP と BEAT JUMP、SHORTCUT（拍の数、Vinyl Speed Adjust、Gate Cue）、Emergency Loop、曲の終わりの光の輪の点滅。
- 記録の形　`src/dj-mix.js` の初めの説明。新しいつまみは `n`、切り替えは `s`、曲の記録には止まる時間 `ms` と、逆向きの速さが増えた。開いたままの古いページは、新しい記録を読み飛ばす。**公開は Worker が先。** 古いサーバーは新しい記録を受け付けない。
- 確かめたこと　操作39項目を PC・スマホ縦・スマホ横の大きさで。手元のサーバーと2人で、聴く人の位置とつまみが同じになること。3人目が後から入っても同じになること。本物のスマホと、耳での聞こえ方はまだ。
- 画像　`docs/preview/dj-stage2-*.jpg`

## 3段目　4台を同時に（2026-12-28 に公開済み）
- 利用者の決定　「3段目へ進む。プレーヤー3・4も鳴らし、4台を同時に演奏できるようにします。公開はまだしません」。
- 動くようにした物　プレーヤー3・4の全部のボタンと画面、チャンネル3・4の TRIM・EQ・COLOR・フェーダー・ASSIGN・CUE、入力の切り替え、MASTER の受け渡し、INST. DOUBLES（SYNC の長押し）、CH SELECT の8つ、MASTER をヘッドホンで聴く CUE、画面の PHASE METER、円盤の真ん中の SLIP・VINYL・SYNC・MASTER と頭出し点の印。
- MASTER　親のテンポを動かすと、SYNC 中の曲が全部ついてくる。親でない曲のテンポのフェーダーは、SYNC の間は効かない（説明書どおり）。親が止まると、鳴っているほかの曲へ自動で移る。
- 記録の形　外側の2台は `D` と `H`。1・2の `d` と `h` と分けたので、開いたままの古いページは読み飛ばして1・2だけを鳴らし続ける（公開中のページの計算に、4台分の記録を入れて確かめた）。つまみは15番から、切り替えは6番から後ろに足した。**公開は Worker が先。**
- 確かめたこと　操作34項目を PC・スマホ縦・スマホ横の大きさで。手元のサーバーと2人で、4台の位置・つまみ・親が同じになること。後から来た人も同じになること。DJ が降りても4曲が続くこと。4曲とリバーブの計算は、このPCで1コアの約3%。全テスト729件。
- まだ確かめていないこと　本物のスマホ（4曲を同時に開くと、曲だけで約100MB使う見込み）、耳での聞こえ方、本番の Worker。
- 画像　`docs/preview/dj-stage3-*.jpg`

## 4段目　音色の効果・BEAT FX・キー（2026-12-28 に公開済み）
- 利用者の決定　「4段目へ進む。音色の効果6種類、BEAT FX の入れ替え、キー、MASTER TEMPO を作ります。公開はまだしません」。
- 動くようにした物　SOUND COLOR FX の SPACE・DUB ECHO・SWEEP・NOISE・CRUSH・FILTER と PARAMETER、BEAT FX の14種類と拍の段、TIME、TAP、AUTO/TAP、QUANTIZE、X-PAD の REVERB と MOBIUS、MASTER TEMPO、KEY SYNC、KEY SHIFT、画面と曲の一覧の調（MASTER と合う調は緑）。
- 曲の調　`tools/dj/key.mjs` で18曲を測り、`assets/dj/songs.json` の `key` に入れた。別の計算でも測り、18曲とも同じ答えになった。
- 記録の形　キーは新しい `k`。BEAT FX の `x` は長くなった（公開中のページは `x` をまだ知らないので、そのまま変えられた）。`s` の5番は、色の効果の番号（0〜6）。つまみは27番（PARAMETER）を足した。**公開は Worker が先。**
- 重さ　MASTER TEMPO・色の効果・MOBIUS を4曲同時にかけて、このPCで1コアの約8%。
- 確かめたこと　操作32項目を PC・スマホ縦・スマホ横の大きさで。手元のサーバーと2人で、キー・色の効果・BEAT FX が同じになること、後から来た人も同じになること。でたらめな操作420回でも音が止まらないこと。本物の2曲で、効果ごとの音量の増え方（強くかけても平均で約+6dBまで）。全テスト741件。
- 直した不具合　REVERB の X-PAD をさわると音が止まることがあった（この段で作った物の中だけの不具合）。
- まだ確かめていないこと　耳での聞こえ方、本物のスマホ、本番の Worker。
- 画像　`docs/preview/dj-stage4-*.jpg`

## 5段目　曲選びの画面・Touch Cue・UTILITY・BOOTH（2026-12-28 に公開済み）
- 利用者の決定　「5段目へ進む。曲選びの画面、Touch Cue、UTILITY、BOOTHを作ります。公開はまだしません」。
- 動くようにした物　SOURCE、BROWSE（並べ替え・試し聴きの波形・文字の大きさ）、TAG LIST、PLAYLIST と Bank、SEARCH、TRACK FILTER、HISTORY、INFO と星、USB の STOP、Touch Cue と Touch Preview、GRID ADJUST と拡大、UTILITY・SHORTCUT・My Settings、Play Mode の CONTINUE、画面の休み、ミキサーの UTILITY（BALANCE・MONO・ATT.・PEAK LIMITER・明るさ・BEAT FX の初めの値）、BOOTH LEVEL と EQ。パソコンのキーボードでも検索の文字を打てる。
- 作り　`src/dj-library.js`（曲の整理と覚える物）、`src/dj-pages.js`（画面の絵とさわる場所）、`src/dj-utility.js`（設定の表）。働きは `src/dj-hands.js`。
- 記録の形　拍の線は新しい `g`。`s` は13〜19番（ATT. ×4、MONO、全体の ATT.、PEAK LIMITER）、つまみは28番（BALANCE）を後ろに足した。**公開は Worker が先。**
- 確かめたこと　操作68項目を PC の大きさで、66項目をスマホ縦・スマホ横の大きさで。手元のサーバーと2人で、拍の線・ATT.・MONO・BALANCE が同じになること、BOOTH と Touch Cue が聴く人に届かないこと、後から来た人も同じになること、降りると元に戻ること。前の段の確認も通し直した。全テスト754件。
- 直した不具合　CONTINUE で次の曲が入っても走り出さないことがあった（この段で作った物の中だけの不具合。記録の時刻が1ミリ秒の端数で前後していた）。
- 公開　2026-12-28、利用者「公開する」。Worker（ef47e3b8）が先、ページが後。本番の Worker の点検用の部屋で、公開ページから新しい記録（4台分・効果・キー・拍の線・出力の設定）が聴く人と後から来た人に届くことを確かめた。点検用の部屋にも公開ページの住所からしか入れないので、手元のページでは試せない。
- まだ確かめていないこと　耳での聞こえ方、本物のスマホ。機材の側面と背面、画面の細かい並びの、公式の写真との見比べ。
- 画像　`docs/preview/dj-stage5-*.jpg`
