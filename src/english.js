// The English of the town: Japanese on the left exactly as it stands on the page. Covers the entry screen,
// the buttons, help, the settings, and the names of the places; the rest is in english-town.js and
// english-games.js, which are read in only for those who want English. Things that are meant to be found out
// without a hint are left out on purpose.
const words = {
  /* ------------------------------------------------------------ entry */
  '海辺の町　/　みんなと遊ぶ': 'A seaside town　/　Play together',
  'AAキャラ': 'AA', '季節・小物': 'Seasonal', 'どうぶつ': 'Animals', '管理人': 'Keeper',
  '正面': 'Front', '右向き': 'Right', '後ろ': 'Back', '左向き': 'Left',
  '着せ替え': 'Outfit', '帽子・めがね・服': 'Hats & glasses',
  '同じ場所の配信を自動受信する': 'Automatically receive streams in the same place',
  '直接接続では互いにIPアドレスが伝わる場合があります。中継は相手にIPを伝えにくくしますが、最初に直接接続を試します。': 'With a direct connection, you and the other person may see each other\'s IP address. A relay makes that less likely, but a direct connection is tried first.',
  'ニックネーム': 'Nickname', '名前をこの端末に覚えておく': 'Remember my name on this device', '覚えておく': 'Remember', 'ゲスト': 'Guest', '街に入る': 'Enter the town',
  '16歳未満の方は入室できません': 'You must be 16 or older to enter',
  '名前・姿・位置・チャットの発言を共有します。NPCとの会話は自分だけに表示されます。': 'Your name, look, position and chat messages are shared. Conversations with NPCs are visible only to you.',
  'ドラッグで見回す　・　ホイールでズーム': 'Drag to look around　・　Scroll to zoom',
  '更新情報': 'What\'s new', '言語 / Language': 'Language / 言語', 'くわしいヘルプ': 'Full Help page',
  'アバターの種類': 'Kinds of avatar', 'アバターを選ぶ': 'Choose an avatar', '左に回す': 'Turn left', '右に回す': 'Turn right',
  'アバターのプレビュー。左右にドラッグして回転': 'Avatar preview. Drag left or right to turn',
  '海辺の街。ドラッグで視点を回転': 'The seaside town. Drag to turn the view',
  'しろ耳': 'White Ears', 'ほほ紅': 'Rosy Cheeks', 'まる': 'Round', 'たれ耳': 'Floppy Ears', '雪うさぎ': 'Snow Bunny', 'みつくま': 'Honey Bear', 'すずめ': 'Sparrow', 'こだぬき': 'Little Tanuki', 'こぎつね': 'Little Fox', '雨がえる': 'Tree Frog', '波ペンギン': 'Wave Penguin', '夜ねこ': 'Night Cat', 'かぎ尾': 'Crook Tail', 'ねむ耳': 'Sleepy Ears', 'すまし': 'Prim', 'さんかく': 'Triangle', 'ふたば': 'Sprout', 'しま耳': 'Striped Ears', '風まき': 'Windswept', 'つき耳': 'Moon Ears', 'りんご耳': 'Apple Ears', '雪ぼうし': 'Snow Cap', '冬うさぎ': 'Winter Bunny', '冬めがね': 'Winter Glasses',
  '着せ替えを保存しました': 'Outfit saved', '保存できないため、今回はこの姿で遊べます': 'Could not be saved. You can wear it this time',

  /* ------------------------------------------------------- top and bottom */
  'ルーラ': 'Warp', 'ステージ一覧': 'List of places', 'ステージ一覧（M）': 'List of places (M)', '時間帯を変える': 'Change the time of day',
  '夜': 'Night', '昼': 'Day', '朝': 'Morning', '早朝': 'Early morning', '夕方': 'Evening', '設定': 'Settings', '全画面表示': 'Full screen', '退室': 'Leave', '街を出る': 'Leave town', '閉じる': 'Close',
  'おさいふ': 'Purse', 'ポイ': 'Poi', 'メダル': 'Medals', '酔いぐあい': 'How tipsy you are',
  '日本時間・押すと次の時間帯へ': 'Japan time. Press for the next time of day', '手動・押すと次の時間帯へ': 'Manual. Press for the next time of day', '自動・押すと次の時間帯へ': 'Automatic. Press for the next time of day', '端末の時刻・押すと次の時間帯へ': 'Device time. Press for the next time of day',
  '座る': 'Sit', '立つ': 'Stand up', '起きる': 'Get up', '寝そべる': 'Lie down', '満席': 'Full', '入浴': 'Take a bath', '上がる': 'Get out', 'ピアノを弾く': 'Play the piano',
  '座る・立つ（C）': 'Sit / stand (C)', '座る（C）': 'Sit (C)', '立つ（C）': 'Stand up (C)', '寝そべる（C）': 'Lie down (C)', '起きる（C）': 'Get up (C)', '満席（C）': 'Full (C)',
  '踊る': 'Dance', '踊る・止める（Space）': 'Dance / stop (Space)', '踊りを変更（V）': 'Change the dance (V)', '操作方法': 'How to play', '操作方法（H）': 'How to play (H)',
  'ジェスチャー': 'Gestures', 'ジェスチャー（G）': 'Gestures (G)', '写真モード': 'Photo mode', '写真モード（P）': 'Photo mode (P)', '景色を撮影': 'Take a picture of the view',
  'ステップ': 'Step', 'スイング': 'Swing', 'ジャンプ': 'Jump', '盆踊り': 'Bon dance', 'パラパラ': 'Para Para', 'ブレイクダンス': 'Breakdance', 'シャッフル': 'Shuffle', 'ロボット': 'Robot',
  '手を振る': 'Wave', 'おじぎ': 'Bow', '拍手': 'Clap', '応援': 'Cheer', '跳ねる': 'Hop', '笑う': 'Laugh', '驚く': 'Surprise', 'うなずく': 'Nod', '首を横に振る': 'Shake head', '眠そう': 'Sleepy', 'ハート': 'Heart', '親指を立てる': 'Thumbs up', 'なでる': 'Pet', 'ピース': 'Peace sign', 'G で開く・歩くと中断します': 'Press G to open. Walking interrupts a gesture',
  '飲み物': 'Drinks', 'お願い': 'Errands', '町の人のお願い': 'Errands for the residents', 'ポイを渡す': 'Hand over Poi', 'ふだんの姿に戻る': 'Change back to my usual look', '管理人の姿になる': 'Wear the keeper\'s suit',
  'WASD / 矢印・クリックで移動　　NPCをクリックで会話　　Shift 早歩き　　ドラッグで回転　　ホイールでズーム': 'WASD / arrows / click to move　　Click an NPC to talk　　Shift to hurry　　Drag to turn　　Scroll to zoom',
  '街並み': 'Town', '港': 'Harbor', '海の向こう': 'Across the sea', '縮小': 'Zoom out', '拡大': 'Zoom in', '戻る': 'Back', '調整': 'Adjust', '撮影': 'Shoot', '全画面で見る': 'View full screen', '展望台の眺め': 'View from the lookout',
  '座席から見る': 'View from the seat', 'ボードを返す': 'Return the board', '浮き輪を返す': 'Return the float', 'ベル': 'Bell', 'ベル（B）': 'Bell (B)', '降りる': 'Get off', '自転車を降りる（X）': 'Get off the bicycle (X)', 'ことわる': 'Decline', '浜へ戻る': 'Back to the beach', '砂浜へ戻る': 'Back to the beach', '桟橋へ戻る': 'Back to the pier', '灯台に上陸する': 'Land at the lighthouse', 'すぐ港へ戻る': 'Return to the harbor now',

  /* ---------------------------------------------------------------- chat */
  '街全体': 'Whole town', 'この場所': 'Here', 'NPC AIの設定': 'NPC AI settings', 'チャットを折りたたむ': 'Fold the chat', 'チャットを開く': 'Open the chat',
  '未参加': 'Not connected', '参加する': 'Join', '接続中…': 'Connecting…', '再接続': 'Reconnect', '街のみんなに話す': 'Talk to everybody in town', 'ここにいる人に話す': 'Talk to the people here', 'この場所の人への発言': 'Message to the people here', '街全体への発言': 'Message to the whole town', '街チャットへの発言': 'Message to the town chat',
  '街に送信': 'Send to the town', '送信': 'Send', 'メッセージ': 'Message', 'Enter で話す': 'Press Enter to talk', '考え中…　キャンセル': 'Thinking…　Cancel',
  '街全体に届きます。発言者名から通報できます。': 'Everybody in town can read this. Press a name to report a message.', '場所を移ると、移った先の人に届きます。': 'When you move, your messages go to the people in the new place.',
  '接続を再開できます。': 'You can connect again.', '満員です。': 'The town is full.', '名前を変更してください。': 'Please choose another name.', '送信制限のため退出しました。': 'You were disconnected for sending too much.', '接続できないため一人用に戻りました。': 'Could not connect. You are playing alone now.', 'オフラインのため一人用に戻りました。': 'You are offline. You are playing alone now.',
  'ニックネーム変更': 'Change nickname', '非表示': 'Hide', '表示する': 'Show', '少し待ってから送信してください': 'Please wait a moment before sending',
  'いったん退室して、入室画面でニックネームを変更しますか？\n配信・受信とチャット接続は終了します。': 'Leave now and change your nickname on the entry screen?\nStreams and the chat connection will end.',
  '街を出て入室画面に戻りますか？\n配信・受信とチャット接続は終了します。': 'Leave the town and go back to the entry screen?\nStreams and the chat connection will end.',
  'この発言と送信者名を管理者に通報しますか？（最大24時間保存）': 'Report this message and its sender to the administrator? (Kept for up to 24 hours)',
  'この発言を通報': 'Report this message',

  /* --------------------------------------------------------------- music */
  '自分の音楽を再生・停止': 'Play or stop the music for yourself', '再生': 'Play', '前の曲': 'Previous song', '次の曲': 'Next song', '会場を前の曲に戻す': 'Previous song for everybody', '会場を次の曲に進める': 'Next song for everybody', '会場の曲を選ぶ': 'Choose the song for everybody', 'ダンス曲': 'Dance song', '音楽の音量': 'Music volume',
  '高台ラヂヲ': 'Hilltop Radio', '本体をタップで再生': 'Tap the radio to play', 'ラジオを再生': 'Play the radio', 'ラジオの音量': 'Radio volume', '自分のラジオを再生・停止': 'Play or stop the radio for yourself', '次の曲を再生': 'Play the next song', '選曲共有': 'Shared songs', '一人用': 'Just for you', 'レコード棚': 'Record shelf', '◉ レコード棚': '◉ Record shelf', 'YouTubeで選曲': 'Choose on YouTube', '放送する': 'Broadcast', '▶ 放送する': '▶ Broadcast', '一緒に聴く': 'Listen together',
  'ラヂヲ局でみんなと聴く': 'Listen together at the radio station', 'YouTubeの動画URLを貼り付け': 'Paste the URL of a YouTube video', '再生が始まると局内に選曲を共有します。放送者が退出すると放送は終了します。': 'Your choice is shared with everybody in the station once it plays. The broadcast ends when its host leaves.', '局内のみんなに曲を共有します。退出すると放送は終了します。': 'The song is shared with everybody in the station. The broadcast ends when you leave.', '再生にはYouTubeの公式プレーヤーを使います。': 'Played with the official YouTube player.', '放送に合わせる': 'Sync with the broadcast', 'ゲストが選んだ動画を再生します。': 'Plays the video that a guest has chosen.', 'YouTubeで確認 ↗': 'Open on YouTube ↗', '高台ラヂヲを次の曲に進める': 'Next song on Hilltop Radio', '前の棚': 'Previous shelf', '次の棚': 'Next shelf', 'ラヂヲ局の選曲と共同視聴': 'Songs at the radio station', 'レコードの音量': 'Record volume', 'ジャケットから選曲': 'Choose by the cover',
  '3Dを表示できませんでした。WebGL 2対応ブラウザで開いてください。': 'The 3D view could not be shown. Please use a browser with WebGL 2.',

  /* ----------------------------------------------------------- streaming */
  '配信': 'Stream', 'ライブ配信': 'Live streams', '音声配信開始': 'Start audio stream', 'カメラ＋音声配信開始': 'Start camera + audio', 'ミュート': 'Mute', 'ミュート解除': 'Unmute', '配信終了': 'End stream', '配信を自動受信する': 'Receive streams automatically', '全体ミュート': 'Mute all', '全体ミュート解除': 'Unmute all', '再生する': 'Play', '配信音量': 'Stream volume', '配信チャンネル': 'Stream channel', '街の伝言板': 'Town notice board', '接続診断': 'Connection details', '接続情報はありません': 'No connection details',
  '直接接続では相手にIPアドレスが伝わる場合があります。場所を移ると配信・受信は終了します。': 'With a direct connection, the other person may see your IP address. Streams end when you move to another place.',
  '受信': 'Receive', '移動': 'Move', '音声のみ': 'Audio only', 'マイクをミュート': 'Mute the microphone', 'あなたの声': 'Your voice', '自分の声の大きさ': 'How loud your voice is', 'マイクはミュート中です': 'Your microphone is muted', 'いまは音が入っていません': 'No sound right now', '音が入っていません。マイクを確認してください': 'No sound is coming in. Please check your microphone', '音が大きすぎます。少し離れてください': 'Too loud. Please move back a little', 'マイクを戻す': 'Unmute the microphone', '空きがありません': 'No free channel', '配信準備中…': 'Preparing the stream…', 'マイクの許可を確認中…': 'Waiting for permission to use the microphone…', '配信が終了しました': 'The stream has ended', '配信を終了しました': 'Stream ended', '自動受信中・': 'Receiving automatically・', '受信停止': 'Stop receiving', '再受信': 'Receive again', '受信停止中': 'Stopped', 'ミュート中': 'Muted', '接続中': 'Connecting', '配信中': 'Live', '準備中': 'Preparing', 'ここでは配信できません': 'You cannot stream here', 'そのチャンネルは使用中です': 'That channel is in use', '視聴人数が上限に達しました': 'The stream is full', '聞こえる範囲の外です': 'Outside the area where it is heard', '移動または切断のため配信・受信を終了しました': 'Streams ended because you moved or lost the connection', 'あなた': 'You',

  'ここでは配信できません。近くの配信場所': 'You cannot stream here. Places nearby:', '灯台（港から船で）→': 'Lighthouse (by boat) →', '別の場所': 'Somewhere else', '失敗': 'Failed', '中継準備中': 'Preparing a relay', '配信の受信に失敗': 'Could not receive a stream',
  'ラジオを停止': 'Stop the radio', '土曜二十時の高台': 'The Hill on a Saturday night', '選曲': 'Choose a song', 'お気に入り': 'Favorites', 'DJブース': 'DJ booth', 'オセロ盤': 'Othello board', '将棋盤': 'Shogi board', '持ち駒': 'Pieces in hand', '成りますか': 'Promote?', '画面をタップすると操作に戻ります': 'Tap the screen to get the controls back', 'PNGで保存': 'Save as PNG',

  /* --------------------------------------------------------------- purse */
  '銀青の硬貨': 'Silver-blue coin', '木のトークン': 'Wooden token', '貝がら': 'Shell', '魚かごと、海の図鑑': 'Fish basket and sea guide', '近くの人にポイを手渡す': 'Hand Poi to somebody nearby', '近くの人にポイを贈る': 'Give Poi to somebody nearby', 'また明日': 'See you tomorrow', '贈り物の記録': 'Gifts you have given', 'ポイがもらえること': 'Ways to earn Poi',
  '別の端末でも同じおさいふを使うには、南通りの「しおかぜ銀行」3番の窓口へどうぞ。': 'To use this purse on another device, go to counter 3 of Shiokaze Bank on South Street.', 'ポイは街のお金。ゲームセンターでメダルに替えて遊べます。お金を押すと裏返ります。': 'Poi is the money of the town. Change it into medals at the Game Center to play. Press the money to turn it over.',
  '回数は毎日0時に戻ります。ほかに、町の人のお願いや写真館の依頼、釣った魚・砂浜で拾ったものを売ってももらえます。': 'Counts reset every day at midnight Japan time. You also get Poi for errands, photo orders, and for selling fish and what you find on the beach.',
  '将棋でNPCに勝つ': 'Beat an NPC at shogi', 'オセロでNPCに勝つ': 'Beat an NPC at Othello', 'バー774のダーツ': 'Darts at Bar 774', '音ゲー「GIKO BEAT」': 'Rhythm game GIKO BEAT', 'ハードルを全部跳ぶ': 'Clear every hurdle', 'カラオケで手拍子': 'Clap along at karaoke', '射的で景品を倒す': 'Hit a prize at the shooting gallery', 'スーパーボールすくい': 'Scoop bouncy balls', 'お店の手伝い': 'Help out in a shop', '桟橋のストリートピアノ': 'Street piano on the pier', '大貧民で2位まで': 'Top two at Daihinmin', 'UNOで2位まで': 'Top two at UNO', 'ネコジャラで上がる': 'Win a hand of Neko-jara', 'アジトのハッキング': 'Hacking at the Hackers\' Den',

  /* -------------------------------------------------------------- places */
  '室内と地下街': 'Indoors & underground', 'オセロ': 'Othello', '将棋': 'Shogi', '現在地': 'You are here',
  '開発局通り': 'Development Street', '局舎・西の商店街・海へ続く並木道': 'The bureau, the western arcade, and a tree-lined road to the sea',
  '噴水広場': 'Fountain Square', '時計塔と噴水を囲む待ち合わせ場所': 'The place to meet, around the clock tower and the fountain',
  '高台の階段': 'Hill Steps', '石段と海風の小径': 'Stone steps in the sea breeze', '高台': 'The Hill', '展望台と望遠鏡': 'A lookout with a telescope', '展望台と望遠鏡　高台ラヂヲ': 'A lookout with a telescope　Hilltop Radio',
  '海岸': 'The Beach', '浜を南へ歩くとギコシーサイドの桟橋': 'Walk south along the sand to the Giko Seaside pier', '広場の西のダンスフロア': 'The dance floor west of the square', '広場の西のダンスフロア　演奏中': 'The dance floor west of the square　Music on', '広場の西のダンスフロア　ダンス可': 'The dance floor west of the square　Dancing welcome',
  '西の商店街': 'Western Arcade', 'ラヂヲ局の入口・レコードと音楽の通り': 'The radio station, records and music', '神社': 'Shrine', '鰻道の先、竹林と鳥居の奥の境内': 'Beyond Eel Lane, past the bamboo and the torii gate',
  'ギコシーサイド': 'Giko Seaside', 'はね橋を渡って灯台へ・赤レンガ倉庫とギコモザイク': 'Cross the drawbridge to the boat for the lighthouse. Red-brick warehouses and Giko Mosaic',
  '祭屋台': 'Festival Stalls', '神社の西どなり。昼と夜で屋台が変わる縁日': 'Next to the shrine. The stalls change between day and night', '小川と井戸': 'Brook & Wells', '鰻道の北。板橋と草の丘、丸い井戸がふたつ': 'North of Eel Lane. Plank bridges, a grassy hill and two round wells',
  'サイロ': 'Silo', '小川の西。らせん階段で屋上のピアノへ、うしろに風車': 'West of the brook. Spiral stairs lead to a piano on the roof, with a windmill behind', '競技場': 'Stadium', '神社の南西の森。ハードルのならぶトラックと芝のコート': 'In the woods southwest of the shrine. A hurdle track and a grass pitch',
  '南通り': 'South Street', '西の商店街の南。銀行、緑の店、西の端にボウリング場、東の端に海': 'South of the arcade. The bank, the green shop, bowling at the west end and the sea at the east end',
  '北通り': 'North Street', '北通り・学校': 'North Street & school', 'ギコ学校 校庭': 'Giko School yard', 'バーの屋上': 'Bar rooftop', '海岸・ギコシーサイド': 'Beach & Giko Seaside', '神社のまわり': 'Around the shrine', '灯台の島': 'Lighthouse Island', '灯台': 'Lighthouse',
  '噴水広場の北、喫茶☆銀河と宵待の間から北通りへ。正面の校門を抜けると校庭、その奥が学校です。地下街へは西の商店街の階段から。ゲームセンターは、たこ焼き屋の並ぶ南の路地の西の突き当たりです。その手前のアーチを抜けると南通り、正面が銀行、右へ行った突き当たりがボウリング場です。その南の並木道の先、岬にギコシーサイドホテルがあります。客室へは、ホテルの1階のエレベーターで。': 'North of Fountain Square, pass between Café Ginga and Yoimachi to reach North Street. The school gate is straight ahead. Take the stairs in the Western Arcade to go underground. The Game Center is at the west end of the south alley with the takoyaki shop. Go through the arch just before it to South Street: the bank is straight ahead, and bowling is at the far right end. Follow the avenue south of it to the Giko Seaside Hotel on the point. Elevators on its ground floor go up to the guest rooms.',
  '囲炉裏': 'Hearth Room', '宴会場': 'Banquet Hall', '開発局': 'Development Bureau', '学校 教室': 'School: classroom', '学校 国際科教室': 'School: international class', '学校 体育館': 'School: gym', '学校 パソコンルーム': 'School: computer room', '学校 廊下': 'School: corridor', 'コンビニ': 'Convenience Store', '居酒屋 名無し': 'Izakaya Nanashi', '地下街 居酒屋 名無し': 'Underground: Izakaya Nanashi', '地下街 バー774': 'Underground: Bar 774', '電車': 'Train', 'バー': 'Bar', 'BARギコ': 'Bar Giko', 'BARギコ 下階': 'Bar Giko, downstairs', 'ハッカーのアジト': 'Hackers\' Den', '秘密のバー': 'Secret Bar', 'もなちゃと': 'Mona Chat', '屋根裏': 'Attic', '吉野家': 'Yoshinoya', '四畳半': 'Tiny Tatami Room', 'ラヂヲ局': 'Radio Station', 'ラヂオ局 楽屋': 'Radio Station: green room', 'ラヂヲ局 第1スタジオ': 'Radio Station: Studio 1', 'ラヂヲ局 第2スタジオ BEAT GIKO': 'Radio Station: Studio 2 BEAT GIKO', 'ラヂヲ局 第3スタジオ G-SQUID': 'Radio Station: Studio 3 G-SQUID', 'ラヂヲ局 舞台裏': 'Radio Station: backstage', '忘れられた開発局': 'Forgotten Bureau', '地下街': 'Underground Arcade', 'ゲームセンター': 'Game Center', 'カラオケボックス': 'Karaoke Box', '屋根の上': 'On the Roof', 'ゲームコーナー': 'Game Corner', '銀行': 'Bank', '星空シネマ 1番 星の劇場': 'Starlight Cinema 1: Star Theater', '星空シネマ 2番 オービット': 'Starlight Cinema 2: Orbit', '星空シネマ 3番 ソファシアター': 'Starlight Cinema 3: Sofa Theater', '星空シネマ 4番 名画座 ゆうなぎ': 'Starlight Cinema 4: Yunagi Classics', '星空シネマ 5番 黒猫館': 'Starlight Cinema 5: Black Cat House', 'しおさいボウル': 'Shiosai Bowl',
  '月見堂': 'Tsukimido', 'ラムネ': 'Ramune', '海風荘': 'Umikaze Inn', '写真館': 'Photo Studio', '洋食ハトヤ': 'Hatoya Diner', 'めがね': 'Eyewear Shop', '喫茶☆銀河': 'Café Ginga', '宵待': 'Yoimachi', '交番': 'Police Box', '花屋': 'Flower Shop', '夕月堂': 'Yuzukido', '金魚屋': 'Goldfish Shop', '茶房': 'Tea House', '日和湯': 'Hiyori Bathhouse', '天文堂': 'Tenmondo Planetarium', 'ミズイロ': 'Mizuiro', '夜ふかし': 'Yofukashi', 'うどん': 'Udon Shop', '理髪店': 'Barber', '白波': 'Shiranami', 'カステラ': 'Castella Shop', '古書店': 'Used Books', '日用品店': 'General Store', '和菓子': 'Japanese Sweets', '珈琲豆': 'Coffee Beans', '星空シネマ': 'Starlight Cinema', '青果店': 'Greengrocer', '風見亭': 'Kazamitei', '時計堂': 'Clock Shop', 'たこ焼き': 'Takoyaki Shop', '緑の店': 'Green Shop', '夕映え': 'Yubae', 'レコード': 'Record Shop', '銀行とATM': 'Bank & ATM',
  '屋外の14地点。歩いて移動することもできます。': '14 places outdoors. You can also walk to all of them.',
  '移動すると入室します。同じ場所の配信を自動受信する設定では、直接接続で相手にIPアドレスが伝わる場合があります。入室前に設定を変更できます。': 'Choosing a place enters the town. If streams in the same place are received automatically, a direct connection may show your IP address to the other person. You can change this before entering.',

  /* ------------------------------------------------------------- actions */
  '外に出る': 'Go outside', '自転車に乗る': 'Ride a bicycle', 'タンデムに乗る': 'Ride the tandem', '後ろに乗せてもらう': 'Ask for a ride on the back', '自転車を返す': 'Return the bicycle', 'オセロで遊ぶ': 'Play Othello', '将棋を指す': 'Play shogi', '伝言板を読む': 'Read the notice board', '猫をなでる': 'Pet the cat', '展望台へ上がる': 'Go up to the lookout', '1階へ降りる': 'Go down to the ground floor', '地下街へ降りる': 'Go underground', '階段を上がる': 'Go up the stairs', '階段を下りる': 'Go down the stairs', '地上へ戻る': 'Back to the street', '海に入る': 'Go into the sea', '波に乗る': 'Catch the wave', '波乗りをやめる': 'Stop surfing', '潜る': 'Dive', '浮上する': 'Surface', '望遠鏡をのぞく': 'Look through the telescope', '湯船に入る': 'Get into the bath', '湯船から上がる': 'Get out of the bath', '記念撮影・ポーズ': 'Pose for a photo', 'スタジオ棟へ': 'To the studio wing', 'ゲームカセットを拾う': 'Pick up the game cartridge', '拾う': 'Pick up', '釣りをする': 'Go fishing', '海の家 ・ 貸出と返却': 'Beach house ・ Rent & return', '自販機を使う': 'Use the vending machine', '飲み物を受け取る': 'Take the drink', 'ポイを受け取る': 'Take the Poi', 'ATMを使う': 'Use the ATM', '番号札をとる': 'Take a number', 'メダル両替': 'Get medals', 'ネコポイ777で遊ぶ': 'Play Neko Poi 777', 'ゲームコーナーへ': 'To the Game Corner', 'カジノへ戻る': 'Back to the casino', 'ネコメダルで遊ぶ': 'Play Neko Medal', 'パチンコで遊ぶ': 'Play pachinko', 'GIKO BEAT で遊ぶ': 'Play GIKO BEAT', 'DJブースへ': 'To the DJ booth', 'まるぬいキャッチで遊ぶ': 'Play the crane game', '自分の景品ロッカーを見る': 'Open my prize locker', 'ネコジャラの席につく': 'Sit down for Neko-jara', 'ダーツで遊ぶ': 'Play darts', '受付で聞く': 'Ask at the counter', '上映表を見る': 'See what is showing', '曲をえらぶ': 'Choose a song', 'マイクで歌う': 'Sing with the microphone', 'ジュークボックスで曲を選ぶ': 'Choose a song on the jukebox', 'バスの時刻表を見る': 'Read the bus timetable', '手を清める': 'Purify your hands', 'お参りする': 'Pray at the shrine', 'おみくじを引く': 'Draw a fortune', '海づり屋（竿とエサ）': 'Fishing shop (rods & bait)', '魚を売る': 'Sell fish', '拾ったものを売る': 'Sell your finds', '小物を売る': 'Sell crafts', '位置について（かけっこ）': 'On your marks (hurdle race)', '自販機にもう少し近づいてください': 'Move a little closer to the vending machine', '画面にお絵描き': 'Draw on the screen', '校庭に出る': 'Go out to the school yard', 'はしごで屋上へ': 'Climb to the roof', '頼まれものを受け取る': 'Collect what you were asked for', 'お願いを聞く': 'Hear a request', '小さなお願い': 'A small request', '引き受ける': 'Accept', '遠慮する': 'No, thank you',

  /* ------------------------------------------------------------ messages */
  '自転車をここに置きました。しばらくのあいだ、また乗れます': 'Your bicycle stays here for a while. You can ride it again', '自転車を返しました': 'Bicycle returned', '自転車は、さっきの場所に置いてあります': 'Your bicycle is where you left it', 'ここからは歩いて進みます。自転車は、しばらくここにあります': 'From here you walk. Your bicycle stays here for a while', 'この自転車には、いま乗れません': 'You cannot ride this bicycle right now', '置いた人のための時間です。少したつと、だれでも乗れます': 'It is being kept for its rider. In a while anybody can take it', '酔っているときは自転車に乗れません': 'You cannot ride while tipsy', '先に、いまの遊びや道具を終えてください': 'Finish what you are doing first', 'Shift で速く　B でベル　X で降ります': 'Shift to go faster　B for the bell　X to get off', '後ろに1人乗れます。近くの人から頼まれたら「乗せる」で応えよう': 'One person can ride on the back. Say yes when somebody nearby asks',
  '先に観覧車やピアノの利用を終えてください': 'Leave the Ferris wheel or the piano first', '先に船を降りてください': 'Get off the boat first', '今は近くに立てる場所がありません': 'There is no room to stand nearby', '錨の印の先から船に乗り、灯台で降りてください': 'Board the boat by the anchor sign and get off at the lighthouse', '灯台に到着。桟橋から乗船、ルーラでも帰港できます': 'You are at the lighthouse. Return by boat from the pier, or by Warp', '灯台に上陸。桟橋から船で港へ戻れます': 'You landed at the lighthouse. Take the boat back from the pier', 'もう少し近づいてください': 'Move a little closer', '時刻を手動に切り替えました': 'The time of day is now set by hand', 'ブラウザの全画面操作をお使いください': 'Please use your browser\'s full screen function', 'この席は使用中です': 'This seat is taken', 'この席は使われています': 'This seat is taken', '泳いでいる間は座れません': 'You cannot sit while swimming', 'ドラッグで見回す・カメラで撮影': 'Drag to look around. Use the camera to take a picture', '先に乗り物や演奏を終えてください': 'Finish your ride or performance first', '入口が見つかりません': 'The entrance was not found', 'ほかの人が遊んでいます。となりの台へどうぞ': 'Somebody is playing here. Try the next machine', 'ボードは海の家の前の広い浜から出そう': 'Launch the board from the wide beach by the beach house', '南の浜から海に入ろう': 'Enter the sea from the south beach', '名前を押すと話せます': 'Press a name to talk', 'ここへは移動できません': 'You cannot go there', 'そこへは移動できません': 'You cannot go there', '歩ける場所を選んでください': 'Choose a place where you can walk', 'そこへは進めません。通路を選んでください': 'You cannot get there. Choose a path', '建物の手前の道を選んでください': 'Choose the road in front of the building', '浜まで乗れた！': 'You rode all the way to the beach!', '席まで進めません。少し近づいてから押してください': 'You cannot reach the seat. Move closer and press again', 'いま、おさいふにつながっていません': 'Your purse is not connected right now', 'いま街とつながっていないので、拾えません': 'You cannot pick this up while disconnected from the town',

  /* ---------------------------------------------------------------- help */
  'WASD / 矢印 / クリック': 'WASD / arrows / click', '泳ぐ': 'Swim', '海をタップ、または水際で「海に入る」。矢印・タップで泳ぐ': 'Tap the sea, or press "Go into the sea" at the shore. Swim with the arrows or by tapping', '潜る・浮上': 'Dive / surface', '道具を返して E またはボタン。沖のブイが遊泳範囲': 'Return any gear, then E or the button. Stay inside the buoys', 'サーフィン': 'Surf', '海の家で借り、南の浜で海へ。白波で E、左右で舵取り': 'Rent a board at the beach house and enter from the south beach. E on a white wave, left and right to steer', '話しかける': 'Talk', '海辺では名前、街ではNPCか名前をクリック': 'Click an NPC or a name; by the sea, click the name', '建物を出入り': 'Enter / leave buildings', '扉の前で E': 'E at a door', '早歩き': 'Hurry', 'Shift ＋ 移動': 'Shift + move', '自転車': 'Bicycle',
  '噴水広場の駐輪場で E またはボタン。B でベル、X で降りる。降りた場所にしばらく残り、また乗れる': 'E or the button at the rack in Fountain Square. B for the bell, X to get off. It stays where you left it for a while', '視点を回す': 'Turn the view', 'ドラッグ / Q・R': 'Drag / Q, R', '見え方を変える（1人称・固定）': 'Change the view (first person, fixed)', '設定の「画面」': 'Settings, Display', '見え方': 'View', 'ふつう（後ろからついていく）': 'Normal (follows from behind)', '1人称（自分の目の高さ）': 'First person (your own eyes)', '固定（画面は動かず、キャラだけ動く）': 'Fixed (only the character moves)', '変わるのは自分の画面だけです。自転車や泳ぎ、写真、ゲームの台などでは、その間だけ「ふつう」になります。': 'Only your own screen changes. On a bicycle, while swimming, taking photos, at the games and so on, the normal view comes back for that while.', 'ズーム': 'Zoom', 'ホイール': 'Mouse wheel', '発言 / 閉じる': 'Chat / close', '近くの席に座る・立つ': 'Sit nearby / stand up', '踊る・止める': 'Dance / stop', 'ダンス切替': 'Change dance', 'G → 1〜9・0・-・=': 'G → 1–9, 0, -, =', '自販機・猫・お願い': 'Vending machines, cats, errands', '近づいて E': 'Go near and press E', '伝言板・オセロ': 'Notice board, Othello', '近づいて E / ルーラ': 'Go near and press E / Warp', '飲み物・スタンプ帳': 'Drinks, stamp book', 'G のメニュー上部': 'Top of the G menu', 'ルーラ / 操作方法': 'Warp / how to play',
  'ベンチや椅子を押すと近づいて座ります。席の近くで「座る」も使えます。海岸のパラソルの下では「寝そべる」でひと休み。移動すると自動で立ちます。スマホでは、画面の左半分をなぞると歩き、右半分をなぞると見回します。地面のタップでも移動でき、2本指で拡大・縮小。噴水の西で音楽を再生できます。': 'Press a bench or a chair to walk over and sit down, or use "Sit" near one. Under the parasols on the beach you can lie down. You stand up again when you move. On a phone, slide a finger on the left half of the screen to walk and on the right half to look around. You can also tap the ground to walk, and zoom with two fingers. You can play music west of the fountain.',

  /* ------------------------------------------------------------ settings */
  '同じ場所の配信に接続します。直接接続では相手にIPアドレスが伝わる場合があります。': 'Connects to streams in the same place. With a direct connection, the other person may see your IP address.', '環境音の音量': 'Ambient sound volume', 'ピアノ音源': 'Piano samples:', '海岸で波音を流す': 'Sound of waves at the beach', '噴水の近くで水音を流す': 'Sound of water near the fountain', '時計塔の鐘・夕方のチャイム': 'Clock tower bells and evening chime', '街の時間': 'Time in town', '日本時間に合わせる': 'Japan time', '手動': 'Manual', '自動（20分で1日）': 'Automatic (a day in 20 minutes)', '端末の時刻に合わせる': 'Device time', '右上の時間帯を押すと手動に戻ります。': 'Pressing the time of day at the top right switches to manual.', '時計塔は常に日本時間です。': 'The clock tower always shows Japan time.', '天気と季節': 'Weather & seasons', '天気': 'Weather', '季節': 'Season', '雨・雪・花びらの量': 'Amount of rain, snow and petals', 'オフ': 'Off', '標準': 'Normal', '多め': 'Plenty', '短い': 'Short', '長い': 'Long',
  '明るいうちに雨から晴れに変えると北の空に虹が出ます。晴れた夜は偶数分の始まりに北の空へ流れ星が現れます。': 'Change from rain to sunshine in daylight and a rainbow appears in the north. On clear nights a shooting star crosses the northern sky at the start of every even minute.',
  '東京駅付近の気象データを15分ごとに更新。手動は自分の画面だけに反映します。': 'Weather near Tokyo Station, updated every 15 minutes. Manual weather changes only your own screen.', '出典': 'Source:', '）を街の表示用に加工': '), adapted for the town',
  '晴れ': 'Sunny', '曇り': 'Cloudy', '雨': 'Rain', '雪': 'Snow', '霧': 'Fog', '強風': 'Windy', '春': 'Spring', '夏': 'Summer', '秋': 'Autumn', '冬': 'Winter', '端末の日付に合わせる': 'Follow the date of this device',
  '表示距離': 'Viewing distance', 'カメラからの距離です。配信の聞こえる範囲は変わりません。': 'Measured from the camera. How far streams can be heard does not change.', 'スマホなどでは長くすると動作が重くなる場合があります。': 'Long distances may be slow on phones.', 'NPCが見える距離': 'NPCs', 'プレイヤーが見える距離': 'Players', '名前プレートが見える距離': 'Name tags', '吹き出しが見える距離': 'Speech bubbles', '高台からクラブの人を遠くまで表示（54m）': 'See people in the club from the hill (54 m)', '動作が重いときは距離を自動調整': 'Shorten distances automatically when it is slow', '標準に戻す': 'Reset',
  '東京の天気に合わせる': 'Follow the weather in Tokyo', '日本の暦': 'Japanese calendar', '会話モデルを選ぶ': 'Choose a model', '省メモリ　Qwen3 1.7B　約1 GB': 'Saves memory　Qwen3 1.7B　about 1 GB', '高品質　Qwen3 4B　約2.3 GB': 'Better quality　Qwen3 4B　about 2.3 GB', '1.7Bに切り替える': 'Switch to 1.7B', '直近のAI診断を表示': 'Show the latest AI details', '名前や会話の内容は含みません。端末内のみで、自動送信しません。': 'Holds no names or conversations. It stays on your device and is never sent automatically.', '話す': 'Talk', '選択モデルのキャッシュを削除': 'Delete the chosen model from this browser', '旧軽量モデルの保存データを削除': 'Delete the data of the old small model', '全般': 'General', '画面': 'Display', '音': 'Sound', '時間と天気': 'Weather', 'チャット': 'Chat', '設定の種類': 'Kinds of settings', 'チャットの自動翻訳': 'Translate the chat',
  'ほかの人の発言の下に、いま表示している言語の訳を添えます（日本語と英語）。訳はAIが作るので、まちがうことがあります。だれかが翻訳を使っているときは、発言の文がCloudflareのAIに送られます。': "Puts a translation into the language you are using below what others say (Japanese and English). It is made by AI and can be wrong. While somebody is using the translation, messages are sent to Cloudflare's AI.",
  '今日の自動翻訳はここまでです。日本時間の朝9時にまた使えます。': 'That was all the translation for today. It is back at 9 a.m. Japan time.',
  '左をなぞると歩く': 'Slide here to walk', '右をなぞると見回す': 'Slide here to look', 'スティックで歩く': 'Walk with a stick', 'スティックを大きく倒す': 'Push the stick all the way', '画面の左半分をなぞると歩き、大きく倒すと早歩き。右半分をなぞると見回します。オフにすると、歩くのは地面のタップだけになります。': 'Slide on the left half of the screen to walk, and push all the way to hurry. Slide on the right half to look around. When off, you walk only by tapping the ground.',
  '画質': 'Picture quality', 'きれい': 'High', 'ふつう': 'Medium', '軽い': 'Light', '動きが重いときは「ふつう」か「軽い」にしてください。「軽い」では太陽と月の影を描きません。': 'If the town is slow, choose Medium or Light. Light draws no shadows of the sun and the moon.', '動きが重いときは、設定の「画面」で画質を下げられます': 'If the town is slow, you can lower the picture quality under Display in Settings', '街のデータを読み込めませんでした。通信を確かめて、ページを再読み込みしてください。': 'Could not load the town. Check your connection and reload the page.', '操作ガイド': 'Show key hints', 'NPCの表示': 'Show NPCs', '非表示にしたNPCの発言も隠れます。': 'What hidden NPCs say is hidden too.', 'NPCとの会話はほかの人には見えません。AIを無効にしても通常の会話で遊べます。': 'Others cannot see your conversations with NPCs. You can talk with them even when AI is off.',
  '取得できません。自動で再試行します。': 'Not available. Trying again automatically.', '取得できません': 'Not available', 'カメラからの距離です。配信の聞こえる範囲は変わりません。スマホなどでは長くすると動作が重くなる場合があります。': 'Measured from the camera. How far streams can be heard does not change. Long distances may be slow on phones.', '無効': 'Off', '有効': 'On', 'AIモデル': 'AI model', 'AI診断': 'AI details', '会いたいNPC': 'NPC to visit', '診断をコピー': 'Copy details',
  '省メモリの1.7Bを推奨します。GPUメモリに余裕があれば高品質の4Bも選べます。': 'The 1.7B model that saves memory is recommended. With plenty of GPU memory you can also choose the better 4B.', 'モデルを選び、初回の容量を確認してください。': 'Choose a model and check how much is downloaded the first time.', '会話は端末内で処理します。天気には都市の座標だけ、Wikipediaには短い検索語だけを送ります。AIは間違えることがあります。': 'Conversations stay on your device. Only the coordinates of a city are sent for the weather, and only a short title to Wikipedia. AI can be wrong.', '次回も会話を覚える': 'Remember conversations next time', '会話の記憶を消す': 'Forget conversations',
  '同じブラウザとニックネームで再会すると、好きなものや遊んだ場所、曲、踊りを思い出します。対象語だけを最長30日保存。名前や会話文は残しません。オフで今の人の記憶を消去します。': 'In the same browser and with the same nickname, residents remember what you like, where you played, songs and dances. Only those words are kept, for up to 30 days, never names or conversations. Turning this off forgets them.',
  'NPCを選んで「様子を見に行く」と、友達との雑談が聞けます。話しかけるときは名前をクリック。「何してる？」「誰と仲良し？」と聞いてみてください。': 'Choose an NPC and go to see how they are, and you can listen to them chat with friends. Click a name to talk.', '様子を見に行く': 'Go and see',
  'NPC AI　チャット': 'NPC AI chat', 'NPC AIを有効にする': 'Turn on NPC AI', '無効にする': 'Turn off', '中止': 'Cancel', '有効にするまでダウンロードしません。': 'Nothing is downloaded until you turn it on.', 'PC・WebGPU 向け。初回はモデルを公式配布先から取得し、このブラウザに保存します。AIは毎回オフで起動します。': 'For PCs with WebGPU. The first time, the model is downloaded from its official source and kept in this browser. AI is always off at the start.',

  /* -------------------------------------------------------- notice board */
  '予定・募集': 'Plans & invitations', '管理人へ': 'To the keeper', '貼る': 'Post', '伝言を書く（80文字まで）': 'Write a note (up to 80 characters)', '24時間で消えます。1人3枚、投稿間隔は1分。URL・連絡先・個人情報は書かないでください。': 'Notes disappear after 24 hours. Three per person, one minute apart. No URLs, contact details or personal information.', '管理人より': 'From the keeper', '返事を書く': 'Reply', '返事を直す': 'Edit reply', '返事を消す': 'Delete reply', '返事を送る': 'Send reply', 'やめる': 'Cancel', '通報': 'Report', '取り下げる': 'Take down', '不具合': 'Bug', '要望': 'Request', '不具合　あなたの書きこみ': 'Bug　Yours', '要望　あなたの書きこみ': 'Request　Yours', '送る': 'Send', '書き直す': 'Edit', '消す': 'Delete', '種類': 'Kind', '管理人への報告・要望': 'Report or request to the keeper', '困ったことや、ほしいもの': 'What went wrong, or what you would like', 'まだ書きこみはありません。': 'Nothing here yet.', '読みこんでいます…': 'Loading…', '一人用では使えません。街に接続すると、読んだり書いたりできます。': 'Connect to the town to read and write.',
  '街のみんなが読めます。時間がたっても消えません。消せるのは書いた本人と管理人だけです。1人5件まで。URL・連絡先・個人情報は書かないでください。': 'Everybody in town can read this. It stays until you or the keeper delete it. Up to five per person. No URLs, contact details or personal information.', '管理人の返事': 'The keeper\'s reply', 'この書きこみへの返事（みんなが読めます）': 'Reply to this (everybody can read it)', '管理人への欄に書きました': 'Posted to the keeper', '書き直しました': 'Edited', '消しました': 'Deleted', '返事を書きました': 'Reply posted', '送信中…': 'Sending…', '街に接続してからご利用ください': 'Please connect to the town first', '内容を書いてください': 'Please write something', '次に書けるまで1分空けてください': 'Please wait a minute before writing again',
  'この書きこみを消しますか？ 元には戻せません。': 'Delete this? It cannot be undone.', 'この返事を消しますか？': 'Delete this reply?',
}
const place = s => words[s] ?? lines.get(s) ?? s
// What is put together from a name or a number.
const shapes = [
  [/^(\d+)人$/, n => n + (n === '1' ? ' person' : ' people')],
  [/^(\d+)人・配信中 (\d+)人$/, (n, l) => n + (n === '1' ? ' person' : ' people') + ' ・ ' + l + ' live'],
  [/^(現在地　)?(\d+)人(?:・配信中 (\d+)人)?　NPC (\d+)$/, (here, n, l, npc) => (here ? 'You are here　' : '') + n + (n === '1' ? ' person' : ' people') + (l ? ' ・ ' + l + ' live' : '') + '　NPC ' + npc],
  [/^通りに面したお店の中：(\d+)人(?:・配信中 (\d+)人)?$/, (n, l) => 'In the shops along the streets: ' + n + (n === '1' ? ' person' : ' people') + (l ? ' ・ ' + l + ' live' : '')],
  [/^(\d+)席$/, n => n + (n === '1' ? ' seat' : ' seats')],
  [/^(.+) に入る$/, n => 'Enter ' + place(n)], [/^(.+) へ$/, n => 'To ' + place(n)], [/^(.+) さんを乗せる$/, n => 'Give ' + n + ' a ride'],
  [/^ベンチに座る$/, () => 'Sit on the bench'], [/^(?:.+)に座る$/, () => 'Sit here'], [/^(?:.+)に座る（C）$/, () => 'Sit here (C)'],
  [/^参加者 (\d+)人$/, n => n + ' online'], [/^ここにいる人 (\d+)人$/, n => n + ' here'], [/^街全体 (\d+)$/, n => 'Whole town ' + n], [/^この場所 (\d+)$/, n => 'Here ' + n],
  [/^(.+)にいる人だけに届きます$/, n => 'Only people at ' + place(n) + ' can read this'], [/^(.+) で参加中$/, n => 'You are here as ' + resident(n)], [/^(.+) が参加しました$/, n => resident(n) + ' joined'], [/^(.+) が退出しました$/, n => n + ' left'], [/^再接続しています（(\d)\/2）$/, n => 'Reconnecting (' + n + '/2)'],
  [/^ライブ配信 (.*)$/, n => 'Live streams ' + n], [/^海の花火まで (\d+)秒　見る$/, n => 'Fireworks in ' + n + ' s　Watch'],
  [/^屋外の(\d+)地点。歩いて移動することもできます。$/, n => n + ' places outdoors. You can also walk to all of them.'],
  [/^(\d+)m$/, n => n + ' m'], [/^(\d+)m　(標準|短い|長い)$/, (n, s) => n + ' m　' + place(s)],
  [/^ようこそ！ はじめての方に(\d+)ポイをプレゼント。左上の「ポイ」でおさいふが見られます$/, n => 'Welcome! Here are ' + n + ' Poi to start with. Press "Poi" at the top left to see your purse'],
  [/^東京の天気：(\S+) (-?\d+)℃（(.+)更新）(・前回値)?$/, (w, d, t, old) => 'Tokyo: ' + place(w) + ', ' + d + ' °C (updated ' + t + (old ? ', earlier reading)' : ')')],
  [/^東京の天気：(.+)$/, s => 'Tokyo weather: ' + (s === '取得中…' ? 'loading…' : s === '前回の天気を表示中' ? 'showing the last reading' : 'not available')],
  [/^(街の伝言板　予定・募集) (\d+)件$/, (_, n) => 'Town notice board　' + n + (n === '1' ? ' note' : ' notes')], [/^(オセロ|将棋)　NPC対戦・相手募集$/, g => place(g) + '　Play an NPC or find an opponent'],
  [/^(音声のみ|カメラ＋音声)　(\d+)\/(\d+)人視聴(?:　(移動|配信中|別の場所|ギコシーサイドから船で))?$/, (k, n, most, s) => (k === '音声のみ' ? 'Audio' : 'Video') + '　' + n + '/' + most + ' listening' + (s ? '　' + (s === '移動' ? 'Go' : s === '配信中' ? 'Live' : s === '別の場所' ? 'Elsewhere' : 'By boat from Giko Seaside') : '')],
  [/^(.+)　(\d)ch　(.+)$/, (p, n, who) => place(p) + '　' + n + 'ch　' + who],
  [/^(.+)　空き (\d)\/(\d)枠$/, (p, n, all) => place(p) + '　' + n + ' of ' + all + ' channels free'], [/^(.+)　空きがありません$/, p => place(p) + '　no free channel'], [/^(\d+)件受信中$/, n => 'Receiving ' + n], [/^(\d)ch (配信中|準備中)$/, (n, s) => n + 'ch ' + place(s)],
  [/^あと(\d+)回$/, n => n + ' left'], [/^(\d+)〜(\d+)ポイ$/, (a, b) => a + '–' + b + ' Poi'], [/^(\d+)ポイ$/, n => n + ' Poi'], [/^(\d+)ポイ札$/, n => n + ' Poi note'],
  [/^(\d+)ポイ(札)?(?:　(.+?))?　(\d+)枚。押すと裏返ります$/, (n, note, kind, many) => n + ' Poi' + (note ? ' note' : '') + (kind ? ', ' + place(kind) : '') + ': ' + many + '. Press to turn over'], [/^NPC AI　無効$/, () => 'NPC AI　Off'], [/^NPC AI　有効$/, () => 'NPC AI　On'],
]
// ---- The long lists of everything else (english-town.js, english-games.js), which are read in later on.
// In them # is a number or a clock, * something with an English of its own, @ a name that stays as it is,
// unless it is that of a resident.
const jp = /[ぁ-んァ-ヶ一-龠]/, plain = s => s.replace(/[\s　]+/g, c => c.includes('　') ? '　' : ' ').trim(), close = s => s.replace(/　/g, ' ')
const lines = new Map(), forms = [], people = new Map()
export function learn(text) {
  let who = false
  for (const row of text.split('\n')) {
    if (row.startsWith('//')) { who = row.endsWith(' people'); continue }
    const cut = row.indexOf(' | ')
    if (cut < 0) continue
    const ja = close(plain(row.slice(0, cut))).replace(/ ?# ?/g, '#'), en = row.slice(cut + 3).trim()
    if (who) people.set(ja, en)
    if (!/[#*@]/.test(ja)) { if (!lines.has(ja)) lines.set(ja, en); continue }
    forms.push({ en, first: ja[0], kinds: ja.match(/[#*@]/g), fixed: ja.replace(/[#*@]/g, '').length, core: ja.split(/[#*@ ]/).sort((a, b) => b.length - a.length)[0],
      shape: new RegExp('^' + ja.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ 　]').replace(/[#*@]/g, c => c === '#' ? '[ 　]?([+−-]?[\\d,.:]+)[ 　]?' : c === '@' ? '([^。　]+?)' : '([^　]+?)') + '$') })
  }
  // The most particular comes first.
  forms.sort((a, b) => b.fixed - a.fixed)
  known.clear()
}
// A single one of something.
const one = s => s.replace(/(^|[^\d.,:/-])1 ((?:treasure )?(?:medals|balls|points|people|players|spins|sips|cards|songs|bells|squares|darts|rounds|days|pictures|crafts|strikes|crabs|chests))\b/g, (_, a, w) => a + '1 ' + (w === 'people' ? 'person' : w.slice(0, -1)))
// A move or a square of the shogi board: 7-6, with the letters used for the pieces abroad.
const letters = { 玉: 'K', 飛: 'R', 角: 'B', 金: 'G', 銀: 'S', 桂: 'N', 香: 'L', 歩: 'P', と: '+P', 龍: '+R', 馬: '+B', 打: '*', 成: '+' }
const board = s => { const m = /^([▲△]?)([１-９])([一二三四五六七八九])([玉飛角金銀桂香歩と龍馬打成]*)$/.exec(s); return m && m[1] + [...m[4]].map(c => letters[c]).join('') + (m[4] && ' ') + '１２３４５６７８９'.indexOf(m[2]).toString().replace(/./, d => +d + 1) + '-' + ('一二三四五六七八九'.indexOf(m[3]) + 1) }
const name = s => people.get(s) ?? board(s) ?? s
// The name of somebody that stands alone.
export const resident = text => { const [, who, you] = /^([^]*?)(（あなた）)?$/.exec(text); return (people.get(who) ?? who) + (you ? ' (you)' : '') }
const marks = '★♪✓✉→▶●☆📷☗☖'
// Whole, as a form with something put into it, or piece by piece. undefined: some of it is not known.
function put(text, depth = 0) {
  const s = plain(text), exact = lines.get(close(s)) ?? words[s]
  if (exact !== undefined) return exact
  if (!jp.test(s)) return s.replace(/。/g, '.').replace(/！/g, '!').replace(/？/g, '?').replace(/（/g, '(').replace(/）/g, ')').replace(/：/g, ': ').replace(/＋/g, '+')
  const square = board(s)
  if (square) return square
  if (depth > 5) return undefined
  const head = [...s][0], marked = marks.includes(head)
  for (const { shape, en, kinds, first, core } of forms) {
    if (marked && first !== head[0] || !s.includes(core)) continue
    const m = shape.exec(s)
    if (!m) continue
    const parts = m.slice(1).map((v, i) => kinds[i] === '*' ? put(v, depth + 1) : kinds[i] === '@' ? name(v) : v)
    if (parts.every(v => v !== undefined)) return one(en.replace(/\$(\d)/g, (_, n) => parts[n - 1]))
  }
  // As much as possible in front of a wide space: a name belongs to what it follows.
  let wide = s.length
  while ((wide = s.lastIndexOf('　', wide - 1)) > 0) {
    const b = put(s.slice(wide + 1), depth + 1), a = b === undefined ? b : put(s.slice(0, wide), depth + 1)
    if (a !== undefined) return a + '　' + b
  }
  if (marked) { const rest = put(s.slice(head.length), depth + 1); return rest === undefined ? rest : head + ' ' + rest }
  for (const [by, glue] of [[/(?<=[。！？!?…♪])(?![。！？!?…」』）)♪])\s*/, ' '], [/(?=（)/, ' '], [/ ?[・／] ?/, ' ・ '], [/、/, ', '], [/ /, ' ']]) {
    const list = s.split(by).filter(Boolean)
    if (list.length < 2) continue
    const said = list.map(v => put(v, depth + 1))
    if (said.every(v => v !== undefined)) return said.join(glue)
  }
  const quote = /^[「『](.+)[」』]$/.exec(s)
  if (quote) { const v = put(quote[1], depth + 1); return v && '“' + v + '”' }
  if (/[。！]$/.test(s)) { const v = put(s.slice(0, -1), depth + 1); return v && v + (s.endsWith('。') ? '.' : '!') }
  return undefined
}
const known = new Map()
export function english(text) {
  const found = known.get(text)
  if (found !== undefined) return found
  const [, before, core, after] = /^([\s　]*)([^]*?)((?:　E|[　 ]→)?(?: [▾▴])?[\s　]*)$/.exec(text)
  let out = core && /[ぁ-んァ-ヶ一-龠]/.test(core) ? words[core] ?? lines.get(close(core)) : undefined
  if (out === undefined && core) for (const [shape, say] of shapes) { const m = shape.exec(core); if (m) { out = say(...m.slice(1)); break } }
  if (out === undefined && lines.size && core && jp.test(core)) out = put(core)
  const said = out === undefined ? text : before + out + after
  // Clocks and counters would fill it without end.
  if (known.size > 3000) known.clear()
  known.set(text, said)
  return said
}
export const list = words
