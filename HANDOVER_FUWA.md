# 2026-12-22 版の指示書 ｜ gikorave-3d2

## 1. 目的と段階
添付の最新版指示書全文と webp 59 枚を確認。Neon Club の看板と内装を保存しつつ町を拡張。全体は未完成。今回の区切りは 着せ替えとオセロ。

## 2〜4. 実装済みの内容、変更したファイル、テスト結果
### 着せ替えとオセロ
24種の個別寸法、雨がえるの目の前後関係、元の線色、こぎつねの首飾りと比率を修正。Blender で盤と石を再出力し、対局用の平行投影では手前の物を透かさず、チャットを自動で畳み、退出時に戻す。

対象ファイル　assets/reversi-stone.glb assets/reversi.blend assets/reversi.glb src/art.js src/avatar.js src/closet.js src/details.js src/fit.js src/match-ui.js src/outfit-art.js src/outfit.js src/studio-tools.css tools/blender/reversi.py tests/fit.test.js

確認　pnpm test 221件通過、build 成功。Edge 1120×720 / 390×844 で各キャラを正面・横・背面で描画。こぎつねの初期プレビュー一致、雨がえる、対局とチャット開閉を確認。

## 5. 次の作業
店舗28店、室内28室と地下街、海辺・花火・潜水・町の夜、公開照合。

## 6. 注意点・判断
なし

## 7. 未コミット
この記録を同じコミットに含め、対象の未コミットはなし。未完成部分は上記のとおり。
