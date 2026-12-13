# gikorave-3d2

ギコっぽいぽいの世界をThree.jsで3D再現する個人プロジェクトです。ブラウザで海岸の町を歩き回り、AA風の住人たちと出会い、室内に入り、ダンスフロアで音楽に合わせて踊れます。

## 公開URL

[https://nanasisan12345-ops.github.io/gikorave-3d2/](https://nanasisan12345-ops.github.io/gikorave-3d2/)

## 現在の状態

開発中です。現在は一人で遊ぶ形で、将来的にはブラウザから他の人も入れる形を目指しています。

## 技術

- Three.js
- JavaScript

## ローカル開発

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm dev
```

## 旧版について

旧版の `gikorave-3d` は、比較用に残しています。

## NPC AIと街の住人

街とクラブの19人、建物内の4人にそれぞれの趣味、友達、過ごし方がある。PCで街に入ったら、発言ログ横の「NPC AI」を開いて初回容量を確認し、「NPC AIを有効にする」を押す。住人を選んで「様子を見に行く」で近くの雑談を聞いたり、名前を押して直接話したりできる。初期状態は無効で、通常会話はそのまま遊べる。[試し方とデータの扱い](docs/NPC-AI.md)を参照。

## 散歩と操作

- [アバター24種類と海岸の休み方](docs/AVATARS.md)。「季節・小物」にはりんご耳とサンタ帽の3種類がいます。プレビューを左右にドラッグして向きを変えられます。選択した姿はブラウザに保存されます。
- 海岸のパラソルの下では、椅子の足元か外側から「寝そべる」または C で休憩。「起きる」か移動操作で砂浜に戻れます。
- WASD・矢印キー・地面のクリックで移動、Shiftで早歩き。ドラッグまたはQとRでカメラを回し、ホイールでズーム。タップとスワイプにも対応。
- 名前またはNPCを押して会話相手を選び、Enterで発言、Escで入力を解除。Eは扉の出入り、Cは座る・立つ、Mはルーラ、Hはヘルプ。名前は12文字まで、発言は80文字まで、送信間隔は1.8秒以上。UIから住人を非表示にできる。
- ベンチの前やテーブル席の横に近づき、金色のボタンかCで着席。座ったまま視点を回したり、隣の住人の名前を押して話しかけたりできます。「立つ」、C、移動操作で立ち上がります。
- [開発局通り](docs/preview/street.jpg)から北へ進むと[噴水広場](docs/preview/plaza.jpg)。西の商店街と南の交差点を通る周回路がある。右手の[石段](docs/preview/steps.jpg)を上ると[高台](docs/preview/hill.jpg)。広場と交差点から坂道で[海岸](docs/preview/sea.jpg)へ行ける。
- [Neon Club](docs/preview/club.jpg)では自作曲 TIDAL BREAK を再生。Spaceで踊り、Vでステップ、スイング、ジャンプ、盆踊りを切り替える。音量と停止は画面の右上。ブラウザの再生制限があるときは再生ボタンを押す。
- 現段階は屋外6地点、建物入口35か所、内装5パターン、アバター24種。室内は用途ごとに共用。[歩行・着席の変更と町の点検記録](docs/WALK-SEATS.md)に比較画像を掲載。高台の配信UIは未接続。全54地点の完成、複数人の同期、管理者機能は今後の段階。
- [旧Unityの調査と判断](docs/audit/README.md) ・ [参照ステージの調査表](docs/audit/STAGES.md) ・ [画面集](docs/preview/)

## ビルドと公開

初回は pnpm install --frozen-lockfile、pnpm test、pnpm build、pnpm dev の順で実行する。Node.js 22以降を想定。ビルド時に音源を生成し、ゲームのHTMLと別にAI用ワーカーを作る。通常の一人用は dist/index.html の直接起動も可能。AIを試すときは開発サーバーまたは公開URLを使う。main への push で [GitHub Actions](.github/workflows/pages.yml) が dist を GitHub Pages へ公開する。旧版の配布先は使用しない。
