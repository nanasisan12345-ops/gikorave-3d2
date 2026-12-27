# 本格DJ機材の案（2026-12-28。Aの4台構成に決定。1段目の見た目の試作、未公開）

利用者の希望　「AlphaTheta XDJ-AZみたいな本格DJ機材を再現したいんだけど」。続けて CDJ-3000X 4台と DJM-A9 1台の画像を送り、「こういう構成でもいいけど」。さらに「実機を再現してリアルblenderで作ってほしい」。

決定　「4台で作る / CDJ-3000X 4台とDJM-A9をBlenderで作り、画像を見せて止まる」。

追加の希望　下の操作パネルを見て「ここの画面も元の機材と同じように操作したい」。機材の画像を添えて「元の機材」。→ 2段目の中心にする。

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
2. 2台を、実機と同じ手順で演奏できるようにする。
   - **利用者の決定（2026-12-28）　ミキサーを大きく映した画像（`docs/preview/dj-gear-mixer.jpg`）を見て「こっちの画面で小さいつまみとかも全部さわりたい」。** 演奏の画面は、この大きさで機材を映す形を中心にする。今の下のパネルは置き換えて無くす。
   - 映す所は、左の CDJ、ミキサー、右の CDJ を切り替える。全体を見る画面にも戻れる。スマホ縦ではミキサーをさらに左右や上下に寄せて、指で押せる大きさにする。
   - 面にある物は、小さいつまみ・切り替え・ボタンまで全部、押す・回す・動かすことができるようにする。位置と大きさは `assets/dj/gear.json` を使い、当たりの範囲は見た目より広めにとる。隣と重なる所は近いほうを選ぶ。
   - 音に関わらない所（マイク、USB、Bluetooth、MIDI、MULTI I/O）も手で動き、灯りが変わる。音は変わらない。チャンネル3と4は、つまみは2段目で動き、音が出るのは3段目から。
   - 卓の機材を直接さわれるようにする。ボタンを押す、つまみを回す、フェーダーを動かす、円盤を回す。
   - 下の操作パネルを作り替える。機材は小さく見えるので、選んだ CDJ かミキサーを大きく出し、実機と同じ並びにする。
   - CDJ　CUE と PLAY/PAUSE、頭出し A〜H、ループの IN・OUT・RELOOP と4拍・8拍、拍とばし、SYNC と MASTER、テンポのフェーダーと幅の切り替え、画面の波形、曲選び、逆再生（向きのレバー）、スリップ（裏で曲が進み、離すと元の流れに戻る）。
   - ミキサー　TRIM、HI・MID・LOW、COLOR、縦とクロスのフェーダー、A・THRU・B、ヘッドホンの CUE と MIX、BEAT FX の一式。
   - 「おまかせ」と「つなぐ」は実機に無い。残すなら機材の面には置かず、機材の外の手助けとして分ける（2段目の案で利用者に決めてもらう）。
3. 4台に増やす。サーバーの記録の形が変わるので、Worker の再配置が要る。
4. 音色のつまみ6種類、BEAT FX の入れ替え、キー。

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
