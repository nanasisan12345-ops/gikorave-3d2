# 音源の受け渡しと公開

採用するMP3とSunoのジャケット画像を1曲につき1つずつ、同じ受け渡しフォルダに入れる。例えば `Mirror Ball Soda.mp3` と `Mirror Ball Soda.jpg` のように曲名が分かるファイル名のままでよい。これらのフォルダに入れた音源はGitの管理対象から外してあり、ビルドでも配信しない。

| 種類 | 受け渡し | 公開用の配置先 | 登録先 |
| --- | --- | --- | --- |
| Disco House | `music-inbox/Disco House/` | `assets/music/disco-house/laser-番号.mp3` | [会場の曲目](../assets/music/playlist.json) |
| Trance | `music-inbox/Trance/` | `assets/music/trance/forest-番号.mp3` | [会場の曲目](../assets/music/playlist.json) |
| 高台 | `music-inbox/高台/` | `assets/radio/曲名.mp3` | [高台の曲目](../assets/radio/playlist.json) |

## 取り込み

1. 所有者の受け渡し完了後、タイトルとバージョンを確認する。番号は指定された対応表に合わせる。欠番は詰めず、届いた曲だけを登録する。
2. 再エンコードせずコピーし、コピー前後のファイルのハッシュが一致することを確認する。元ファイルは再生確認後も所有者の許可を得るまで残す。
3. 会場ではジャンル別の配列に `file`、表示名の `label`、数値の `bpm` を登録する。高台では `file` と `label` を登録する。会場のダンス、照明、床の光は再生時間とBPMをもとに動く。
4. MP3の登録後に `node tools/import-covers.mjs` で曲名とジャケットの対応を確認する。未一致や重複候補は個別に確認する。`node tools/import-covers.mjs --apply` は内容を照合してMP3と同じベース名で画像をコピーする。高台の画像は `assets/radio/jackets/` に置き、`assets/radio/playlist.json` の `cover` に `jackets/曲名.jpg` のように相対パスを登録する。会場の画像は従来どおりMP3の隣に置く。画像形式はJPEG、PNG、WebP、AVIF。元画像や既存の異なる画像は上書きしない。
5. `pnpm test` と `pnpm build` で登録と実ファイルを照合する。`pnpm dev` で会場と高台の再生、曲送り、レコード棚を確認する。
6. [ラヂヲ局](STATION.md)の選曲リストはアプリと専用Workerで共有する。両方を更新し、公開版の再生も確認する。
