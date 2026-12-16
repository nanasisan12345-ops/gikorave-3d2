# Neon Club

「ルーラ」から Neon Club に移動するとステージの正面に着く。ホイールで引くと、屋上のミラーボールとネオンの輪が見える。画面右上で選曲、Space で踊る・止める、V でダンスを切り替える。

| 視点 | 変更前 | 変更後 |
| --- | --- | --- |
| フロア | ![従来のステージ](preview/club-before.jpg) | ![夕景の看板とミラーボール](preview/club.jpg) |
| 広場 | ![変更前の広場](preview/club-square-before.jpg) | ![ネオン塔と両脇の電飾](preview/club-square.jpg) |

[スマホ幅での表示](preview/club-phone.jpg) ・ [レモンソーダの屋台](preview/club-cart.jpg)

- Disco House と Trance の登録曲を一巡ごとにシャッフルする。[選曲共有](MUSIC.md) の表示中は曲名や矢印で全員の曲が切り替わる。広場からステージに近づくと音楽が大きくなる。離れて聞こえなくなっても曲は進み、戻ると続きが聞こえる。手動で停止すると再生を選ぶまで鳴らない。
- ステージのバーはクラブの音楽を19の周波数帯に分けて左右対称に表示する。低音の強さと拍に合わせて床の光やネオン塔の明るさが変わる。音声解析が使えない場合は拍に合わせて動く。
- 広場の電飾を左右に分け、フロアが見えるようにした。ステージ右側の屋台は景観用。
- 大型スピーカーは Blender 5.3.1 で制作。モデルを再生成するときだけ、リポジトリのルートで `blender -b --factory-startup --python-exit-code 1 --python tools/speaker.py` を実行する。通常のビルドでは [speaker.glb](../assets/speaker.glb) を Three.js で読み込んで HTML に埋め込む。
