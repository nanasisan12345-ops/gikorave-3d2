# 2026-12-22 版の指示書 ｜ gikorave-3d2

## 1. 目的と段階
添付の最新版指示書全文と webp 59 枚を確認。Neon Club の看板と内装を保存しつつ町を拡張。全体は未完成。今回の区切りは 室内28室と地下街。

## 2〜4. 実装済みの内容、変更したファイル、テスト結果
### 着せ替えとオセロ
24種の個別寸法、雨がえるの目の前後関係、元の線色、こぎつねの首飾りと比率を修正。Blender で盤と石を再出力し、対局用の平行投影では手前の物を透かさず、チャットを自動で畳み、退出時に戻す。

対象ファイル　assets/reversi-stone.glb assets/reversi.blend assets/reversi.glb src/art.js src/avatar.js src/closet.js src/details.js src/fit.js src/match-ui.js src/outfit-art.js src/outfit.js src/studio-tools.css tools/blender/reversi.py tests/fit.test.js

確認　pnpm test 221件通過、build 成功。Edge 1120×720 / 390×844 で各キャラを正面・横・背面で描画。こぎつねの初期プレビュー一致、雨がえる、対局とチャット開閉を確認。

### 店舗28店
店舗ごとの看板、手描き風の窓・風景と3D什器を追加。既存ラヂヲ局の配信・選曲棚は維持。src/neon.js の変更は独立したレモンソーダ屋台用の import と屋台看板のみ。既存の部屋番号は維持。

対象ファイル　src/houses.js src/inside.js src/main.js src/neon.js src/seaside.js src/furnish.js src/merchant.js src/shop-signs.js tests/life.test.js tests/town.test.js

確認　222件通過、build 成功。Edgeで28店舗を巡回しスクリーンショットを確認。縦画面で銀河・波音等も確認。

### 室内28室と地下街
ルーラの室内一覧、西の商店街の階段、地下街の地上出口と店の扉を追加。大部屋を含め座席と室内IDを固定し、既存店舗と同名でも別室にした。

対象ファイル　src/main.js src/town.js src/room-list.js src/memory-rooms.js src/style.css src/furnish.js tests/town.test.js worker/town.js

確認　223件通過、build成功。全席・全出入口の経路検査。PCで29室を撮影、縦画面で宴会場・地下街などを撮影。地上と地下、2店、電車を往復。

## 5. 次の作業
夜の港と花火、海中、町の夜、同期・公開照合。

## 6. 注意点・判断
なし

## 7. 未コミット
この記録を同じコミットに含め、対象の未コミットはなし。未完成部分は上記のとおり。
