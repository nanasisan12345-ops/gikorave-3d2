# ギコシーサイド｜引き継ぎ

## 1. 目的と現在の段階
海岸沿いに小規模な港を作る。階段広場とカフェテラスまで実装。全体は未完成。[展望台の作業記録](https://github.com/nanasisan12345-ops/gikorave-3d2/blob/d1f1d94/HANDOVER_FUWA.md)。

## 2. 完了したこと
灯台展望台 d1f1d94 の公開版は HTTP 200、ビルド一致。砂浜とL字桟橋を維持し、北側を舗装して2店舗、階段3席、テラス2席、待合、イルミネーション、案内役、海岸の配信1枠を追加。Blender 5.3で船体・帆を作成。乗船時は配信終了。

## 3. 変更したファイル
src/seaside.js、harbor.js、coast.js、town.js、main.js、sky.js、weather.js、inside.js、actors.js、ai/neighbors.js、dialogue.js、live-rooms.js、room-broadcast.js、worker/{live,ferry}.js、tools/{blender/seaside.py,build.mjs}、assets/{launch.glb,sails.glb,seaside.blend}、tests/{town,live,cruise}.test.js、README.md、本書。

## 4. 実行したテストと結果
pnpm test 210件成功、pnpm build と差分検査成功。PCとスマホ縦画面でWebGL表示を確認。舗装のシェーダー重複を修正。全73席の経路・着席・退出と2店舗の入口を検査。

## 5. 未完了のことと次にやる順番
観覧車、モニュメント、ストリートピアノ、灯台展望台のジェスチャー、複数人と途中入室、撮影・公開確認。

## 6. 詰まっている点・判断が必要な点
指定された追加WebPは手元になく、添付画像と文章を使用。名称はギコシーサイドに決定済み。

## 7. 未コミットの変更
この区切りの分は本書と同時にコミット。対象外の変更なし。
