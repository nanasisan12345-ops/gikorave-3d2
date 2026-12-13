# 海を見下ろす高台

「ルーラ」から「高台」へ移動し、右上の「夜」を押すと夕方になる。もう一度押すと昼になる。PCの比較画像は同じ位置、同じ画角で撮影した。空、灯台、船と海面は海岸からも見える。

| 時間帯 | 変更前 | 変更後 |
| --- | --- | --- |
| 夕方 | ![変更前の夕方](preview/hill-before-sunset.jpg) | ![夕日と海面の反射](preview/hill.jpg) |
| 夜 | ![変更前の夜](preview/hill-before-night.jpg) | ![月明かりと足元の灯り](preview/hill-night.jpg) |

[昼の高台](preview/hill-day.jpg) ・ [縦画面での表示](preview/hill-mobile.jpg)

## 色と配置

- デッキは木目に青緑と真鍮色を合わせた。双眼鏡、ラヂヲ、花箱にも同じ配色を使い、中央の方位盤の上は歩いたり踊ったりできるよう空けた。
- 灯台は夕日から離して左に置いた。夕方はオレンジ色、夜は青白い反射が光源の下に伸びる。日中と夕方は海鳥が滑空する。
- 縦長の画面で高台へ移動すると、操作ボタンが足に重なりにくい距離までカメラを引く。ベンチには近づいて「ベンチに座る」で座れる。双眼鏡は装飾で、ラヂヲの配信機能は未接続。

## モデルの更新

双眼鏡は Blender 5.3.1 で作成した。通常のビルドはリポジトリ内の [glTF バイナリ](../assets/lookout.glb) を使うので Blender は不要。モデルを編集する場合だけ、ルートで次のコマンドを実行する。

```sh
blender -b --factory-startup --python-exit-code 1 --python tools/lookout.py
pnpm build
pnpm test
```

プレビューは `node_modules/local-qa/lookout-preview.png` に保存される。ビルド時に Three.js の GLTFLoader で形状と配色を読み取り、頂点座標をミリ単位に丸めて HTML に埋め込む。表示時は他の小物と一緒に描画し、外部モデルの追加通信は発生しない。
