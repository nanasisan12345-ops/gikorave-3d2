# ふわへの引き継ぎ — gikorave-3d2

更新日 2026-12-17（日本時間）　｜　ブランチ `main`　｜　最終実装コミット `3499573`

[GitHub](https://github.com/nanasisan12345-ops/gikorave-3d2) ・ [公開版](https://nanasisan12345-ops.github.io/gikorave-3d2/) ・ [操作方法と比較画像](docs/STAGE4.md)

## 1. 目的と現在の段階

第4段階の目的は、噴水広場と高台の伝言板で予定を共有し、開発局通りの盤でNPCやほかのプレイヤーとオセロを遊べるようにすること。実装、テスト、GitHubへのpush、公開版の確認まで終了した。

## 2. 完了したこと

| コミット | 内容 |
| --- | --- |
| `36069d9` | Blenderで緑の8×8盤と両面の石を制作。既存の机と対局席に配置した。 |
| `c39c33c` | 伝言板2か所、予定・募集一覧、24時間の期限、投稿制限、取り下げ、非表示、通報を実装した。 |
| `abdd0d2` | NPC3人との対戦、戦績保存、対人戦の募集・招待・観戦・再戦、サーバー側の着手判定、対局用カメラを実装した。 |
| `3499573` | ラヂヲ局への接続が拒否されても、対局後に元の室内へ戻れるよう修正した。 |

GitHub Pagesと既存のCloudflare Workerに反映済み。入室後は「ルーラ」から両機能を開ける。旧版の `gikorave-3d` とその公開先は変更していない。

## 3. 変更したファイル

第4段階の差分は `git diff --name-only 497ff1d..3499573` で確認できる。

- 盤とモデル　`assets/reversi.blend`、`assets/reversi.glb`、`assets/reversi-stone.glb`、`tools/blender/reversi.py`、`src/board-view.js`、`src/houses.js`
- オセロ　`src/reversi.js`、`src/match-ui.js`、`src/match.css`、`src/avatar.js`、`worker/matches.js`
- 伝言板　`src/notices.js`、`src/notice-board.js`、`src/studio-tools.css`、`worker/notices.js`
- 街との連携とビルド　`src/main.js`、`src/index.html`、`src/town-chat.js`、`src/station.js`、`worker/town.js`、`tools/build.mjs`
- テスト　`tests/notices.test.js`、`tests/reversi.test.js`、`tests/town.test.js`
- 記録　`README.md`、`docs/STAGE4.md`、`docs/preview/stage4/` の比較・確認画像5枚。今回追加したのは `HANDOVER_FUWA.md` のみ。

## 4. 実行したテストと結果

- 引き継ぎ作成時に `pnpm test` を再実行し、189件すべて合格。`pnpm build` も成功。
- 第4段階の公開確認では通常の街と分けたテスト用ルームで、伝言の投稿、別ブラウザへの反映、非表示、取り下げ、URLの拒否を確認した。
- 2人対戦と途中参加の観戦、チャット、切断時の席の解放を確認した。60手の対局は両ブラウザで黒19枚・白45枚と一致。再戦で先手が交代し、NPC戦の戦績は再読み込み後も残った。
- 盤の直接クリック、接近してEキー、ルーラからの開始、高台とラヂヲ局への復帰を確認した。Edgeでスマホ相当の画面とタッチ操作も確認した。

## 5. 未完了のことと次の順番

今回の依頼に未実装の項目はない。追加で実機確認する場合は、①PCからスマホを招待、②縦画面でチャットを開いて着手、③終局後の再戦と元の場所への復帰、の順で確認する。スマホ実機での性能は未測定。

## 6. 詰まっている点・判断が必要な点

作業を止めている問題はない。対人戦は街に1卓で、切断時に対局を終了する。NPC戦績は同じブラウザとニックネームでのみ参照できる。伝言の個人情報フィルターはすべての表記を判別できない。

## 7. 未コミットの変更と引き継ぎ方法

引き継ぎ作成前の作業ツリーはクリーン。第4段階に未コミットの変更や未完成のままpushした変更はない。別件の港・個室の試案はPCのGit stashにのみ退避されており、GitHubにはない。今回は復元も変更もしていない。

次の作業では、開始時に `AGENTS.md` とGitHubの最新状態を確認する。区切りごとにこの7項目を更新し、変更と一緒にコミットしてpushする。途中の状態をpushする場合は「未完成」と記し、残りの作業と再開順を書く。秘密情報は記録しない。全作業が終わったら末尾に「完了」と書く。

完了
