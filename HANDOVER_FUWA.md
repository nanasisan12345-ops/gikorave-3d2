# ギコシーサイド｜2026-12-18 の修正

## 1. 目的と現在の段階
遊歩道、観覧車、灯台航路、海辺の景観、ストリートピアノの修正。実装・公開・動作確認は完了。前の2区切り（43fd535・5d698a9）はいずれも GitHub Pages の公開HTMLがビルドと一致した。

## 2. 完了したこと
観覧車を陸寄りの柵内に移動し乗り場とゴンドラを改修。モニュメント脇・裏通り・店前を拡張し、水面の切り抜きと階段の重なりを修正。カメラ付近の遮蔽物・プレート・目的地表示を調整。灯台の案内・会話・帰港・時刻を分離。 Blenderで汐風丸・ヨット、町の外縁の和風家屋、集合住宅、ビルを制作。遠景モデルと近景モデルを切り替え、足元の地面・道と海岸の丘を接続。カモメ3羽、両桟橋で停泊中だけ出るタラップを追加。
ピアノの蓋を鍵盤と反対側に開く形に変更し、椅子・演奏姿勢・音符を調整。昼80秒、夕凪80秒、夜96秒の楽譜を追加した。録音されたピアノ単音のみを鳴らし、音源はサイト内に置いた。開始時の曲IDと開始時刻を共有し、途中参加でも進行に合わせて再生。演奏中は曲名、残り時間、音の届く半径14mを表示する。乗船時の視点は船首に追従し、船が曲がるときにも客室で乗客が隠れないようにした。既存の無料Workerを更新。プラン、決済設定、旧版は変更なし。

## 3. 変更したファイル
- 動線・描画・操作は src/{actors,ai/neighbors,art,attractions,avatar,camera,coast,harbor,island,main,nameplates,passengers,seaside,sky,skyline,town,wheel}.js、src/index.html、src/style.css。
- モデルは tools/blender/{scenery,skyline,seaside,waterfront}.py、tools/model.mjs、assets 直下の blend・glb。
- 演奏と同期は src/{gestures,piano-pieces,piano-score,seaside-visit,street-piano,town-chat}.js、worker/{attractions,town}.js、assets/piano、tools/{build,serve}.mjs。
- tests/{town,piano}.test.js、README.md、docs/preview/harbor、本書。

## 4. 実行したテストと結果
- Blender 5.3.1 でモデルを生成。pnpm test 219件成功、pnpm build、git diff --check 成功。
- Edge の PC と縦画面（390×844）で昼、夕方、夜、霧のスクリーンショットを確認。砂浜からモニュメント脇、カフェ、ピアノ、観覧車、階段広場、船着き場をつなぐ13地点をマウスとタッチで連続移動。
- 一人用では時刻を早送りして観覧車一周と途中下車、船で灯台に上陸、灯台守との会話、展望台、写真保存、迎えの船で帰港。ローカルWorkerで2人乗船と途中参加、乗船中のチャット、ジェスチャー、写真、灯台での下船・再乗船から2人の帰港までを確認。
- ローカルWorkerで同じゴンドラの別席と高度を3画面、演奏の排他・開始時刻・曲IDを途中参加含む4画面、展望台の2人を途中参加者から確認。全13単音をデコードし、OfflineAudioContextで全曲を書き出して冒頭を試聴。距離による減衰、消音、手動停止、自動終了を確認。
- 最終実装 [517a802](https://github.com/nanasisan12345-ops/gikorave-3d2/commit/517a8025cdd88dc2ea42a1de16c97752fe0c9fb7) の [Pages 公開](https://github.com/nanasisan12345-ops/gikorave-3d2/actions/runs/50240282444) が成功。公開HTMLの内容と全13単音のSHA-256が手元と一致し、音源クレジットもHTTP 200。[公開版の縦画面](docs/preview/harbor/published-pier.jpg)で入室、ルーラ、乗船ボタンと出航案内を確認して退室した。

## 5. 未完了のことと次にやる順番
未完了なし。公開後も既存の無料枠と旧版を維持。

## 6. 詰まっている点・判断が必要な点
汐風丸の指定参考WebP 2点は作業環境で見つからなかったため、白い船体・ガラス張りのキャビン・展望デッキ等の文章指定に沿って制作。スマホは実機ではなくEdgeの画面・タッチエミュレーション。

## 7. 未コミットの変更
未コミットの変更なし。最後の区切りは本書と公開版の画面記録のみ。

完了
