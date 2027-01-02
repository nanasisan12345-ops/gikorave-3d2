// What is new in the town, newest first. The one place for it: the tour page, the entry screen and the
// town itself all show this list. Write both languages, and nothing that is meant to be discovered.
export const updates = [
  { date: '2027-01-03', ja: ['ホテルの202 船長室の、ドアと寝台を直しました', [
    '見えていなかった入口の木のドアが、丸い窓と一緒に見えるようになりました',
    '寝台の丸い開口のまわりにも、消えていた木の板が戻りました',
  ]], en: ['Fixed the door and the berth in 202 Captain\'s Cabin', [
    'The wooden door with its round window was missing. Now you can see it',
    'The wooden front around the rounded opening of the berth is back, too',
  ]] },
  { date: '2027-01-03', ja: ['ホテルの客室を、引いて見たときの景色を直しました', [
    '客室でカメラを大きく引くと、灰色の板が出て、となりの部屋や上の階を隠していたのを直しました',
    'テラスでは、カメラが天井より上へ抜けないようにしました',
  ]], en: ['Fixed the view of the hotel guest rooms from far out', [
    'Zooming far out in a guest room showed grey boards that hid the next room and the floor above. They are gone',
    'On the terrace, the camera no longer goes up through the ceiling',
  ]] },
  { date: '2027-01-03', ja: ['配信中に自分の声の大きさが見えて、名前も覚えておけるようになりました', [
    '音声配信をしている間、自分の声の大きさがゲージで出ます。見えるのは配信している本人だけです',
    '声が大きすぎるときや、ミュート中、音が入っていないときは、ゲージの下の言葉で分かります',
    '次に来たときは、ニックネームが最初から入っています。覚えておくのは、お使いの端末の中だけです',
    'ほかの人と一緒に使う端末では、ニックネームの上の「覚えておく」をオフにすると、覚えた名前が消えます',
  ]], en: ['See how loud you are while live, and keep your nickname', [
    'While you stream, a gauge shows how loud your voice is. Only you can see it',
    'The words below it tell you when you are too loud, muted, or when no sound is coming in',
    'Your nickname is already filled in the next time you come. It is kept only on your own device',
    'On a shared device, turn off "Remember" above the nickname and the saved name is erased',
  ]] },
  { date: '2027-01-03', ja: ['見え方を「ふつう・1人称・固定」から選べるようになりました', [
    '設定の「画面」の「見え方」で選びます。最初は今までどおりの「ふつう」で、選んだ見え方は次に来たときも続きます',
    '「1人称」は、自分の目の高さから街を見ます',
    '「固定」は、画面が動かず、キャラだけが動きます。街では、歩いて次の場所に入ると画面が切り替わります',
    '自転車や泳ぎ、写真、ゲームの台などでは、その間だけ「ふつう」になります',
  ]], en: ['Choose your view: normal, first person or fixed', [
    'Pick it under View in Settings, Display. It starts as the normal view you know, and your choice is kept for your next visit',
    'First person shows the town from your own eye level',
    'In the fixed view the picture stands still and only your character moves. In the streets the picture changes when you walk into the next place',
    'On a bicycle, while swimming, taking photos or playing at a game table, the normal view comes back for that while',
  ]] },
  { date: '2027-01-02', ja: ['スマホのスティックで、早歩きができるようになりました', [
    'スティックを丸いふちの外まで大きく倒すと、早歩きになります。早歩きの間は、ふちが金色に光ります',
    'ボタンやチャットの上で2本指を広げると、画面全体が拡大されてしまうのを直しました。景色の拡大・縮小は今までどおりです',
  ]], en: ['You can hurry with the stick on a phone', [
    'Push the stick past its round edge to hurry. The edge glows gold while you do',
    'Fixed: spreading two fingers over the buttons or the chat enlarged the whole screen. Zooming the view works as before',
  ]] },
  { date: '2027-01-02', ja: ['スマホで歩きやすくなりました', [
    '画面の左半分をなぞると、指を置いた所にスティックが出て、倒した向きへ歩きます',
    '右半分をなぞると見回せます。歩きながらでも使えます',
    '2本指で拡大・縮小できます。地面のタップでも、今までどおり歩けます',
    'スティックは、設定の「全般」でオフにできます',
  ]], en: ['Walking is easier on a phone', [
    'Slide a finger on the left half of the screen: a stick appears where you put it, and you walk the way you push it',
    'Slide on the right half to look around, also while walking',
    'Zoom with two fingers. You can still tap the ground to walk there',
    'The stick can be turned off under General in Settings',
  ]] },
  { date: '2027-01-02', ja: ['ホテルの客室から、建物のほかの部分も見えるようになりました', [
    'テラスに出ると部屋だけが浮いて見えたのを直しました。となりの部屋や、上下の階も見えます',
    '501のテラスからは、ホテルの塔も見えます',
  ]], en: ['From a hotel room you now see the rest of the building', [
    'Fixed: out on the terrace, a room looked as if it were floating in the air. The rooms next door and the floors above and below are now there',
    'From the terrace of 501 you also see the tower of the hotel',
  ]] },
  { date: '2027-01-02', ja: ['配信の声が、どこにいても同じ大きさで聞こえるようになりました', [
    '近づくと急に大きくなったり、片方の耳だけから聞こえたりしなくなりました。声は両耳の真ん中から聞こえます',
    '部屋や高台、灯台の島では、全体に同じ大きさで届きます',
    '噴水広場、北通り、ギコシーサイド、浜、ホテルのまわりでは、それぞれの中だけで聞こえます',
    '耳元で話しているような低い響きと息の音をおさえました。カラオケの歌はそのままです',
  ]], en: ['Streams are equally loud wherever you stand', [
    'A voice no longer gets suddenly louder as you come near, or sits in one ear only. It comes from the middle, in both ears',
    'In rooms, on the hill and on the lighthouse island it is equally loud everywhere',
    'Fountain Square, the north street, Giko Seaside, the beach and the hotel grounds are each heard only inside themselves',
    'The boom and the breath of a voice close to your ear are softened. Singing at karaoke stays as it was',
  ]] },
  { date: '2027-01-02', ja: ['管理人からのお知らせが、画面に出るようになりました', [
    'お知らせは画面の上に出て、チャットの欄にも残ります。緊急のお知らせは、閉じるまで消えません',
    '街の天気や時間が変わったり、海の花火がいつもと違う時間に上がったりすることがあります。設定で自分で選んだ天気と時間は変わりません',
    'メンテナンスの前には、残り時間が画面に出ます。メンテナンス中も、一人で街を歩けます',
    '配信が止まったのに、自分の画面では続いて見えることがあったのを直しました',
  ]], en: ['Notices from the keeper now show on your screen', [
    'A notice appears at the top and stays in the chat. An urgent one remains until you close it',
    'The weather and the time of day in the town may change, and fireworks may go up over the sea at other times than usual. Weather and time you chose yourself in the settings stay as they are',
    'Before maintenance you see how much time is left. You can still walk about the town on your own meanwhile',
    'Fixed: a stream that had stopped could still look as if it were running on your own screen',
  ]] },
  { date: '2027-01-02', ja: ['プール横のベッドで、カメラがなめらかに動くようになりました', [
    'ギコシーサイドホテルのプール横の屋根付きベッドと寝いすで、寝そべって見回すとカメラが飛んでいたのを直しました',
    '屋根付きベッドでは、寝そべった人が柱やカーテンに隠れない向きから映ります',
    'プールの屋根やパラソルのそばを歩くときも、カメラが飛びにくくなりました',
  ]], en: ['A smooth camera at the beds by the pool', [
    'On the covered beds and the loungers by the pool of Giko Seaside Hotel, the camera no longer jumps while you lie there and look around',
    'On the covered beds you are now shown from a side where no post or curtain hides you',
    'Walking past the roofs and parasols by the pool, the camera jumps far less',
  ]] },
  { date: '2027-01-02', ja: ['ホテルのテラスの花と緑を植え直しました', [
    'ギコシーサイドホテルの外から見ると、葉が壁や柱、手すりのガラスを突き抜けていたのを直しました',
    'テラスの花とつるは、植え込みの縁を越えて壁の前に垂れ、風に合わせてゆれます',
  ]], en: ['New flowers and greenery on the hotel terraces', [
    'Seen from outside Giko Seaside Hotel, leaves no longer stick through the walls, the columns and the glass of the railings',
    'Flowers and vines now spill over the edge of their planters, hang in front of the wall and sway with the wind',
  ]] },
  { date: '2027-01-02', ja: ['ホテルの夜がきれいになりました', [
    '灯台や高台から見ても、ギコシーサイドホテルの窓とテラスに灯りがともって見えます',
    '塔と緑の丸屋根、庭のヤシをライトアップしました。灯りは海にも映ります',
  ]], en: ['The hotel shines at night', [
    'From the lighthouse and the hill you can now see lights in the windows and on the terraces of Giko Seaside Hotel',
    'The tower, its green dome and the palms in the garden are lit from below, and the lights are mirrored in the sea',
  ]] },
  { date: '2027-01-02', ja: ['ホテルの中のカメラを直しました', [
    'ホテルの1階と客室で、カメラを回すと壁の外へ出て黒い所が見えてしまう不具合を直しました',
    'カメラを回している途中で、急に飛ばなくなりました',
    '1階の窓の外が真っ黒に見えることがある不具合を直しました',
  ]], en: ['The camera inside the hotel is fixed', [
    'On the ground floor and in the guest rooms, turning the camera no longer takes it outside the walls, where only black was to be seen',
    'The camera no longer jumps while you turn it',
    'The windows of the ground floor no longer show plain black now and then',
  ]] },
  { date: '2027-01-02', ja: ['ホテルのプールで泳げるようになりました', [
    'ギコシーサイドホテルのプールに入れます。プールサイドで「プールに入る」を押してください。浮き輪でも入れます',
    'プールの水を作り直しました。底のタイルに光の網がゆれ、夜は水の中から灯りがともります',
    'ホテルの窓とテラスから見えるのは、いま動いている街です。波、船、花火も見えて、下をのぞき込めます',
    'カウンター席で体がカウンターにめり込む所、床を押すと外に出てしまう所、テラスの寝いすの枕の向きを直しました',
  ]], en: ['You can now swim in the hotel pool', [
    'The pool of Giko Seaside Hotel is open. Press "Get into the pool" at the edge. Swim rings are welcome',
    'The water has been made anew: light ripples over the tiles, and lamps glow under the surface after dark',
    'The windows and terraces of the hotel now show the town as it moves: waves, boats and fireworks. You can look straight down, too',
    'Fixed: sinking into the counter at the counter seats, leaving the hotel by tapping the floor, and the terrace loungers that had their cushion at the wrong end',
  ]] },
  { date: '2027-01-02', ja: ['ギコシーサイドホテル、客室4室がオープン', [
    '海のホテルの名前が「ギコシーサイドホテル」に決まりました',
    '202 船長室、204 海辺の和室、301 絵かきの部屋、501 夕なぎスイートに入れます。どのお部屋も無料です',
    '1階の受付で鍵を受け取って、エレベーターで上がってください',
    '窓の外は本物の街の景色で、昼・夕方・夜で変わります。501号室のテラスには丸いお風呂があります',
  ]], en: ['Giko Seaside Hotel opens four rooms', [
    'The Hotel by the Sea now has a name: Giko Seaside Hotel',
    'Visit 202 Captain\'s Cabin, 204 Seaside Tatami Room, 301 Painter\'s Room and 501 Evening Calm Suite. Every room is free',
    'Get a key at the front desk on the ground floor, then take the elevator',
    'The windows show the real town by day, at dusk and at night. Room 501 has a round bath on its terrace',
  ]] },
  { date: '2027-01-02', ja: ['街を軽くしました', [
    '見た目はそのままで、使うメモリーを大きく減らしました。スマホでゲームセンターに入ると落ちる問題への対策です',
    '設定の「画面」で、画質を「きれい・ふつう・軽い」から選べます',
  ]], en: ['A lighter town', [
    'The town looks the same but needs far less memory. This is meant to stop phones from crashing in the Game Center',
    'Choose the picture quality under Display in Settings: High, Medium or Light',
  ]] },
  { date: '2027-01-02', ja: ['チャットの自動翻訳と、新しい設定画面', [
    '日本語と英語の発言に、自動で訳が付きます。設定の「チャット」でオフにできます',
    '設定画面を「全般・画面・音・時間と天気・チャット」のタブに分けました',
  ]], en: ['Chat translation, and new settings', [
    'Messages in Japanese and English are translated automatically. You can turn this off under Chat in Settings',
    'The settings now have tabs: General, Display, Sound, Weather and Chat',
  ]] },
  { date: '2027-01-02', ja: ['海のホテルを歩きやすく', [
    '入口の前を広場にしました。南通りからまっすぐ入れます',
    'プールのまわり、飛び石、レストランとラウンジの通路を広げました',
    'ホテルのいすは、近くまで歩いてからもう一度押すと座ります',
    'エレベーターの前でカメラを回すと画面が白くなる不具合を直しました',
  ]], en: ['More room at the Hotel by the Sea', [
    'An open forecourt now leads straight from South Street to the entrance',
    'Wider ways around the pool, over the stepping stones, and through the restaurant and the lounge',
    'In the hotel, the first tap walks you to a seat and a second tap sits you down',
    'Fixed the screen turning white when the camera moved in front of the lifts',
  ]] },
  { date: '2027-01-02', ja: ['海のホテル、1階が開業', [
    '南の岬に、テラスとプールのある「海のホテル」が建ちました',
    '1階のロビー・海のレストラン・暖炉のラウンジ・バーに入れます',
    'レストランとバーでは、席に座って注文できます',
    '庭の寝いすやソファーでも休めます。2階から上の客室は準備中です',
  ]], en: ['Hotel by the Sea opens its ground floor', [
    'A hotel with terraces and a pool now stands on the south cape',
    'Walk into the lobby, the seaside restaurant, the fireplace lounge and the bar',
    'Take a seat in the restaurant or the bar and order',
    'Rest on the loungers and sofas in the garden. The guest rooms above are still being prepared',
  ]] },
  { date: '2027-01-02', ja: ['街をもっと遊びやすく', [
    'English表示に切り替えられるようになりました（入室画面・設定・ヘルプ）',
    'お知らせ・お店・自販機・ゲームの画面も、Englishで読めます',
    'ルーラと室内の一覧に、いまいる人の数と配信中の人の数が出ます',
    '自転車は、降りた場所にしばらく置いておけます。またそこから乗れます',
    'チャットは160文字まで書けます',
    '伝言板の「管理人へ」に、管理人からの返事が付くようになりました',
    'カメラの動きをなめらかにしました',
    '音楽の鳴る部屋に入ると、曲の出だしがくり返す不具合を直しました',
    '場所によって、落ちているゲームカセットを拾えない不具合を直しました',
    'カメラ映像の配信はお休みにして、音声だけの配信にしました',
  ]], en: ['A town that is easier to enjoy', [
    'You can switch to English on the entry screen, in Settings and in Help',
    'Notices, shops, vending machines and games can be read in English too',
    'The Warp and indoor lists show how many people are in each place, and how many are live',
    'Get off your bicycle anywhere: it stays there for a while, ready to ride again',
    'Chat messages can be up to 160 characters long',
    'The keeper of the town can now reply to reports and requests on the notice board',
    'The camera moves more smoothly',
    'Fixed: the start of a song repeated when you entered a room with music',
    'Fixed: some game cartridges could not be picked up',
    'Video streaming is taking a break. You can still stream audio',
  ]] },
  { date: '2026-12-30', ja: ['紹介ページとヘルプ', ['街の紹介ページと、言葉で探せるヘルプを作りました']],
    en: ['Tour page and Help', ['A page that introduces the town, and a Help page you can search']] },
  { date: '2026-12-28', ja: ['ゲームコーナーのDJブース', ['曲をつないで、その場のみんなに聞かせられます。初めてなら「おまかせ」で', '本物そっくりのプレーヤー4台とミキサー。つまみもボタンも動きます', '自転車の駐輪場を、噴水広場の1か所にまとめました']],
    en: ['DJ booth in the Game Corner', ['Mix songs for everybody in the room. New to it? Let Auto do the mixing', 'Four players and a mixer modeled on real gear, with working knobs and buttons', 'The bicycle rack is now in one place, at Fountain Square']] },
  { date: '2026-12-27', ja: ['冬の大きな更新', ['自転車と、2人でこぐタンデム自転車', '南通りに、ボウリング場「しおさいボウル」', 'カラオケボックスで本当に歌えるように（予約・歌詞・マイク・拍手）', '星空シネマが5部屋・107本に', '天文堂に望遠鏡とプラネタリウムと今夜の星図', 'ハッカーのアジトに、掲示板・監視カメラ・レトロゲーム', 'パチンコが3つの違う機種に。ネコジャラに役とネココイン', '灯台の展望台から、海の向こうの港町が見えるように', 'お正月の飾りと神社の大絵馬、新しい帽子とめがね', '伝言板に「管理人へ」の欄']],
    en: ['The big winter update', ['Bicycles, and a tandem for two', 'Shiosai Bowl, a bowling alley on South Street', 'Karaoke you can really sing: a queue, lyrics, the microphone and applause', 'Starlight Cinema now has 5 screens and 107 films', 'A telescope, a planetarium and tonight\'s star chart at Tenmondo', 'A bulletin board, security cameras and retro games in the Hackers\' Den', 'Three different pachinko machines, and winning hands and Neko Coins in Neko-jara', 'A port town across the sea, seen from the lighthouse gallery', 'New Year decorations, a great votive tablet at the shrine, new hats and glasses', 'A "To the keeper" page on the notice board']] },
  { date: '2026-12-26', ja: ['海と食卓とカードゲーム', ['釣りと貝殻拾い。ビーチも南へ広がりました', '沖縄のように透きとおった海と、海の中の生き物', '釣った魚を囲炉裏で焼いて食べられます', '大貧民・UNO・ネコジャラ', '頼まれごと・写真館の注文・ピアノのチップ・小物づくりでポイを稼げるように', 'もなちゃとの大きな吹き出しとお絵描き、吉野家の常連さん', '映画館「星空シネマ」が開館']],
    en: ['Sea, supper and card games', ['Fishing and beachcombing, on a beach that now stretches further south', 'A sea as clear as Okinawa\'s, full of life', 'Grill your catch at the hearth', 'Daihinmin, UNO and Neko-jara', 'Earn Poi with errands, photo orders, piano tips and crafts', 'Big speech bubbles and a shared drawing screen in Mona Chat, and a regular at Yoshinoya', 'Starlight Cinema opens']] },
  { date: '2026-12-25', ja: ['夜の街と南通り', ['神社で将棋（住人とも、人とも指せます）', 'ルーレット・ブラックジャック・メダル落とし・パチンコ・クレーンゲーム', '音楽ゲーム「GIKO BEAT」と、バー774のダーツ', '南通りのしおかぜ銀行とコンビニATM。ポイを近くの人へ手渡し', '夜の灯りと花火を作り直し、高台の下に抜け道', '曲を選べるジュークボックスとバーの屋上、お酒と酔い', 'チャットを「街全体」と「この場所」に分けました']],
    en: ['The town at night, and South Street', ['Shogi at the shrine, against residents or other visitors', 'Roulette, blackjack, a medal pusher, pachinko and a crane game', 'The rhythm game GIKO BEAT, and darts at Bar 774', 'Shiokaze Bank on South Street, a convenience store ATM, and handing Poi to people nearby', 'New night lights and fireworks, and a brick passage under the hill', 'A jukebox, a rooftop over the bar, and drinks that make you tipsy', 'Chat is now split into "Whole town" and "Here"']] },
  { date: '2026-12-24', ja: ['街がぐっと広く', ['神社・祭屋台・小川と井戸・サイロと風車・競技場', 'ゲームセンターとスロット「ネコポイ777」、街のお金「ポイ」', 'カラオケボックス、バス停、屋根の上', 'お店35軒を、1軒ずつ違う建物に。部屋の中も作り直し', 'ギコシーサイドを、はね橋と赤レンガ倉庫のある港町に']],
    en: ['A much bigger town', ['The shrine, festival stalls, a brook and wells, a silo with a windmill, and a stadium', 'The Game Center with the slot machine Neko Poi 777, and Poi, the money of the town', 'The Karaoke Box, a bus stop and the rooftops', 'Each of the 35 shops has a building of its own, and the rooms were rebuilt', 'Giko Seaside became a harbor with a drawbridge and red-brick warehouses']] },
  { date: '2026-12-23', ja: ['歩いてつながる街', ['北通りと学校、地下の駅へ歩いて行けるように', 'ビーチを広げ、サーフィンと沖での素もぐりを追加', 'お店の中を作り直し、金魚が泳ぐように']],
    en: ['A town you can walk through', ['Walk to North Street, the school and the underground station', 'A wider beach, with surfing and diving in open water', 'Shop interiors were rebuilt, and the goldfish swim']] },
  { date: '2026-12-22', ja: ['お店と部屋と海', ['28軒のお店に入れるように。28の部屋と地下街もつながりました', '海で泳ぐ・潜る。みんなで見る海の花火', '着せ替えが24種類のアバター全部に合うように', '高台ラヂヲに6曲追加']],
    en: ['Shops, rooms and the sea', ['28 shops to enter, 28 connected rooms and an underground arcade', 'Swim and dive, and watch fireworks over the sea together', 'Outfits fit all 24 avatars', 'Six new songs on Hilltop Radio']] },
  { date: '2026-12-18', ja: ['ギコシーサイド開業', ['観覧車・ストリートピアノ・海辺の遊歩道', '灯台での記念撮影、遊覧船とカモメ']],
    en: ['Giko Seaside opens', ['A Ferris wheel, a street piano and a promenade by the sea', 'Photos at the lighthouse, sightseeing boats and gulls']] },
  { date: '2026-12-17', ja: ['港と灯台', ['みんなで船に乗って灯台の島へ。展望台にも上がれます', '汐見の港と、L字の桟橋']],
    en: ['Harbor and lighthouse', ['Sail to Lighthouse Island together, and go up to the gallery', 'A fishing harbor and an L-shaped pier']] },
  { date: '2026-12-16', ja: ['みんなと過ごす街へ', ['オセロ、伝言板、写真モード、着せ替え、12のしぐさ', '自販機・届けもの・街の猫', '東京の天気と連動。季節の木々と、雨上がりの虹', '高台ラヂヲとNeon Clubの音楽が全員で同じに']],
    en: ['A town to share', ['Othello, notice boards, photo mode, outfits and 12 gestures', 'Vending machines, deliveries and street cats', 'Weather linked to Tokyo, seasonal trees, and a rainbow after the rain', 'Hilltop Radio and Neon Club play the same music for everybody']] },
  { date: '2026-12-15', ja: ['歩きやすく、聴きやすく', ['道とカメラと名前の見え方を直しました', '高台ラヂヲに8曲追加']],
    en: ['Easier to walk, better to hear', ['Clearer paths, camera and name tags', 'Eight new songs on Hilltop Radio']] },
  { date: '2026-12-14', ja: ['音楽と、街のチャット', ['高台ラヂヲとラヂヲ局、Neon Clubの新しい舞台', '街のチャットとライブ配信が始まりました', '朝・昼・夕・夜の移り変わりと、季節と天気']],
    en: ['Music and town chat', ['Hilltop Radio, the radio station and a new stage for Neon Club', 'Town chat and live streams begin', 'Morning, day, evening and night, with seasons and weather']] },
  { date: '2026-12-13', ja: ['街ができました', ['海辺の小さな街と住人たち、ダンスフロア', '24種類のアバターと、座れるベンチや寝そべれるビーチチェア']],
    en: ['The town is born', ['A small seaside town with its residents and a dance floor', '24 avatars, benches to sit on and beach chairs to lie down on']] },
]
const escape = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const dayText = (date, lang) => {
  const [y, m, d] = date.split('-').map(Number)
  return lang === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + d + ', ' + y : y + '年' + m + '月' + d + '日'
}
// The number of one of these, counted from the oldest: it stays when a newer one is put before it.
export const builtIn = i => 'b' + (updates.length - i)
// The list with what the keeper added to it, wrote anew or took out (worker/herald.js).
export function withNews(changes = []) {
  const by = new Map(changes.map(c => [c.id, c])), old = updates.map((u, i) => by.get(builtIn(i)) ?? { ...u, id: builtIn(i) })
  return [...changes.filter(c => !/^b\d+$/.test(c.id)).reverse(), ...old].filter(u => !u.gone).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0)
}
// Only what is a list of this kind, whatever was answered.
const isText = v => Array.isArray(v) && typeof v[0] === 'string' && Array.isArray(v[1]) && v[1].every(l => typeof l === 'string')
export const readNews = list => (Array.isArray(list) ? list : []).filter(n => typeof n?.id === 'string' && (n.gone === true || /^\d{4}-\d\d-\d\d$/.test(n.date) && isText(n.ja) && (n.en === undefined || isText(n.en))))
export const updatesHtml = (lang, from = 0, to, list = withNews()) => '<div class="updates" data-own>' + list.slice(from, to).map(u => {
  const [title, lines] = u[lang] ?? u.ja
  return '<article data-id="' + escape(u.id) + '"><time datetime="' + u.date + '">' + dayText(u.date, lang) + '</time><h3>' + escape(title) + '</h3><ul>' + lines.map(l => '<li>' + escape(l) + '</li>').join('') + '</ul></article>'
}).join('') + '</div>'
