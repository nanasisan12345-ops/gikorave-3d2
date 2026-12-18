# ギコシーサイド｜作業の区切り

## 1. 目的と現在の段階
最新の依頼に従い、現状を先に公開する。実装は反映済み、総合確認は一部未完了。前回の階段広場・テラス [f4f8890](https://github.com/nanasisan12345-ops/gikorave-3d2/blob/f4f8890/HANDOVER_FUWA.md) の Pages は HTTP 200 でビルド一致。旧版には触れていない。

## 2. 完了したこと
ギコシーサイドの赤レンガ2店舗、船体・帆、二段の波と星の文字、花を飾ったグランドピアノはBlenderで制作。観覧車と灯台はThree.js製。観覧車は8台、各2席、1周64秒。演奏は12秒で先着1名、付近で環境音量に合わせて再生。NPC奏が時々演奏する。展望台のジェスチャーと写真モードを追加。既存Workerの予約と途中参加対応も更新。

## 3. 変更したファイル
src/{attractions,wheel,seaside,seaside-visit,street-piano,harbor,town,main,visitors,town-chat,gestures,photo}.js、src/style.css、worker/{town,attractions}.js、tools/{build,model}.mjs、tools/blender/{seaside,waterfront}.py、assetsのblend・glb、tests/town.test.js、docs/preview/harbor、README.md、本書。

## 4. 実行したテストと結果
pnpm test 210件成功、pnpm build、git diff --check 成功。PCとスマホ縦画面で一人用の観覧車乗降と写真、灯台往復、灯台守との会話、展望台のジェスチャーと写真保存を確認（時刻を進めてテスト）。ローカルWorkerへ3接続し、同じゴンドラの別席・途中入室時の座標計算、ピアノ同時要求の排他と途中参加、灯台展望台の2人分の位置情報を確認。高台の夜景等は docs/preview/harbor 参照。

## 5. 未完了のことと次にやる順番
この区切りをpushしてPagesを確認。未完了の確認は、最終版で全施設の昼夕夜・徒歩とタップ移動、複数のWebGL画面での同時目視、ピアノの聞こえ方とNPC演奏。前回の全73席経路テストは継続して成功。

## 6. 詰まっている点・判断が必要な点
追加の参考画像は受領済み。観覧車の乗客視点では視界を確保するため周囲の支柱・他のゴンドラを隠す。追加の外部サービス・プラン変更なし。

## 7. 未コミットの変更
今回分は本書を含め同時にコミット。対象外の変更なし。
