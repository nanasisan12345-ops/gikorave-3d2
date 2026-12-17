# 傘と町の歩きやすさ　縦長画面での確認

2026年12月17日　[町を開く](https://nanasisan12345-ops.github.io/gikorave-3d2/)　｜　[歩行と着席の使い方](WALK-SEATS.md)

PCのEdgeで画面を390×844に設定し、タッチ入力を有効にして確認した。画像を押すと原寸で見られる。スマホ実機の動作や複数端末での同時通行は未確認。

## しずくの傘

| 修正前 | 修正後 | 横向き | 背面 |
| --- | --- | --- | --- |
| ![以前の柄](preview/walk/old-close.jpg) | ![持ち手を握るしずく](preview/walk/fixed-close.jpg) | ![横から見た肘と手](preview/walk/fixed-side.jpg) | ![背中側の柄](preview/walk/fixed-back.jpg) |

傘の布、柄、曲がった持ち手を一体にして、持ち上げた手に合わせた。しずく、むぎ、こなつ、ミオが同じ処理を使う。雨宿りをする住人は従来どおり軒下へ向かう。

[歩行](preview/walk/fixed-walk.jpg)　｜　[会話](preview/walk/fixed-talk.jpg)　｜　[あかりの雨宿り](preview/walk/fixed-eaves.jpg)　｜　[プレイヤーの描画確認](preview/walk/player.jpg)

プレイヤーの画像はテスト用に傘を有効にして撮影した。プレイヤー用の新しい装備操作は追加していない。

## 西の商店街

| 自販機の修正前 | 街灯を移動 | 路地の修正前 | 店先を整理した路地 |
| --- | --- | --- | --- |
| ![街灯が中央にある](preview/walk/before-vendor.jpg) | ![商品とボタンが見える](preview/walk/vendor.jpg) | ![植木鉢が通路を狭めている](preview/walk/before-lane.jpg) | ![東へ抜ける道](preview/walk/alley-east.jpg) |

[自販機の操作画面](preview/walk/soda.jpg)　｜　[西へ戻る](preview/walk/alley-west.jpg)　｜　[NPCとすれ違う](preview/walk/passing.jpg)

店の列を1m奥へ移し、鉢と提灯を壁際に寄せた。路地の約26mを両方向に各1タップで通過。NPCを途中に置いた場合も、タップと移動キーで通れた。壁には沿って進み、丸い街灯や鉢をかすめたときは接線方向に滑る。

| はなや | たこ焼き | 時計堂 |
| --- | --- | --- |
| ![はなやの入口](preview/walk/flower.jpg) | ![たこ焼きの入口](preview/walk/food.jpg) | ![時計堂の入口](preview/walk/clock.jpg) |

3店とも入口の脇から「入る」を押して入店し、同じ店の前へ戻れた。町全体では入口35か所、自販機5台、案内板10基を対象に、立ち位置と通行の余地を自動検査した。写真館の電柱、ラムネ店前の対局台と席、高台の案内板と樹木なども調整した。噴水広場の伝言板は元の位置のまま。

## 噴水広場と砂浜

| 修正前 | 海への出口 | 通路の全景 | 海向きのベンチ |
| --- | --- | --- | --- |
| ![狭かったベンチの間](preview/walk/before-sea.jpg) | ![通路の左右にベンチ](preview/walk/toward-beach.jpg) | ![上から見た通路](preview/walk/ramp.jpg) | ![ベンチに着席](preview/walk/seated.jpg) |

ベンチの間隔を内側の端から端まで1.12mから3.60mに広げた。左右の街灯と電飾を通路の外に寄せた。どちらのベンチもタップで座って立てる。しずくとこはくの着席先も更新し、片側に住人がいるときの相席をテストした。

| 広場から下る | 砂浜に到着 | 浜から見た入口 | 広場へ上る | 噴水に到着 |
| --- | --- | --- | --- | --- |
| ![下り](preview/walk/outbound.jpg) | ![砂浜](preview/walk/sand.jpg) | ![砂浜から望む広場](preview/walk/from-sea.jpg) | ![上り](preview/walk/inbound.jpg) | ![噴水の前](preview/walk/return.jpg) |

## 確認方法

- Edgeの一人用モードで検証。比較撮影にはブラウザ内だけで位置・向き・天気をそろえた場面がある。移動・入退店・着席はゲームの操作を使った。公開画面では座標指定も行わず、ルーラで海岸に行き、視点を回して広場へ歩き、同じ道を浜まで戻った。
- `pnpm test` は195件すべて成功。5分相当のNPC巡回中にダンサーがブース前を占める状況も再現し、DJモコへの訪問先として少し離れた空き場所を探せるようにした。通常時の位置と会話距離は維持。
- `pnpm build` と `git diff --check` に成功。GitHub Pagesで[傘](https://github.com/nanasisan12345-ops/gikorave-3d2/actions/runs/50001964933)、[商店街](https://github.com/nanasisan12345-ops/gikorave-3d2/actions/runs/50003556792)、[海への通路](https://github.com/nanasisan12345-ops/gikorave-3d2/actions/runs/50003992765)を順に公開し、公開HTMLと手元のビルドの一致を確認。
