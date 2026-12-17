# ふわへの引き継ぎ — gikorave-3d2

2026-12-17　｜　main　｜　[公開版](https://nanasisan12345-ops.github.io/gikorave-3d2/)　｜　[前回](https://github.com/nanasisan12345-ops/gikorave-3d2/blob/a9adff0/HANDOVER_FUWA.md)

## 1. 目的と現在の段階

L字の桟橋と遊覧船、灯台への上陸、灯台守との会話と島の配信を実装し、猫をなでる腕の伸びも直す。実装済み。公開確認は未完成で、第5項に記載。

## 2. 完了したこと

砂浜とビーチチェア10席を維持。港側から展望ベンチへ曲がる1本の桟橋にして、ラムネとミオの経路を調整。海岸で遠すぎる座席が地面のタップを遮る問題を修正。汐風丸の4席と港・灯台の往復を実装。既存の町サーバーが座席と発船時刻を管理し、途中参加者にも共有する。島の桟橋、灯台1階、小屋、灯台守の会話、迎船と即時帰港、配信1枠を追加。既存Workerのデプロイ済み。猫をなでる動作は見えている肩を起点に、上腕と前腕の長さを固定して手を振る形へ変更。腕を胸の反対側から伸ばさず、なでている間だけ猫が手元へ一歩寄る。歩き始めると元の距離に戻す。PCの「ごろごろ…」表示を移動して手元が見えるようにした。

## 3. 変更したファイル

src/ 配下の town.js、harbor.js、coast.js、sky.js、main.js、actors.js、ai/neighbors.js、tests/town.test.js、README.md、HANDOVER_FUWA.md。追加で src/ の cruise.js、passengers.js、island.js、landmarks.js、ai/players.js、dialogue.js、live-rooms.js、room-broadcast.js、match-ui.js、photo.js、style.css、town-chat.js、visitors.js、worker/ の town.js、ferry.js、live.js、tests/ の ai、cruise、live 各テスト、docs/MULTIPLAYER.md と docs/preview/harbor/ の確認画像4枚。猫は src/avatar.js、src/gestures.js、src/outings.js、src/main.js、src/style.css、tests/gestures.test.js、tests/town.test.js と docs/preview/pet-before.jpg、pet-after.jpg。

## 4. 実行したテストと結果

PCのEdgeで1080×690のクリックと390×844のタップを検証。比較用に位置と向きをそろえ、砂浜から先端への往復に成功。実機の発熱や性能は未確認。桟橋はPagesで往復確認。pnpm test 204件、pnpm build、git diff --check 成功。PCとスマホ相当の両方で時計を進めて乗船・上陸・灯台守との会話・灯台1階への出入り・帰港を確認。ローカルWorkerにEdgeの2画面で実時間の往復、街チャット・ジェスチャー・写真PNG、3画面目の途中入室と座席、仮想マイクとカメラの直接配信・受信、再乗船時の終了を確認。灯台公開版はHTTP 200、ビルド一致。実サーバーで運航時刻を受け取り、ルーラから歩いて乗船ボタン（縦46px）を確認。公開HTMLの一人用で時計を進めて往復と会話も確認。猫の修正後はpnpm test全206件、pnpm build、git diff --check 成功。雪ぼうしの左右・正面・背面と歩行中断をPC、縦長画面で確認。

## 5. 未完了のことと次の順番

猫の修正をpush後、Pages配信ファイルの一致とスマホ相当での動作を確認し、引き継ぎを完了にする。

## 6. 詰まっている点・判断が必要な点

無料枠で既存のWorkerを利用。灯台の同時配信は1枠。支払い設定、プラン、旧版に変更なし。

## 7. 未コミットの変更

この区切りの変更は本書と同時にコミット。作業開始時に未コミットの変更はなし。別件の個室・港の旧試案はstashに保持。次回も区切りごとに本書の7項目を更新し、秘密情報を含めずコミットしてpushする。
