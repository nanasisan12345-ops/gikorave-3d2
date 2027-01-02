// The English of everything one does in the town: notices, shops, purse, fishing, errands, the shrine.
// One line each, Japanese | English. # stands for a number, * for something that has an English of its own,
// @ for a name, which stays as it is. Read in only when the town is shown in English (language.js).
// Nothing here says more than the Japanese does; what is meant to be stumbled upon is left out.
export default String.raw`
// ------------------------------------------------------------ talking with AI (settings)
日本時間 | Japan time
端末の時刻 | Time of this device
手動 | By hand
自動 | Automatic
雷雨 | Thunderstorm
強い雨 | Heavy rain
小雨 | Light rain
強風 | Strong wind
白波まで #秒 | Wave in $1 s
お願いを聞く | Hear the request
見てきたことを話す | Tell what you saw
頼まれものを渡す | Hand it over
床の扉から地下街へ | Down the hatch to the underground arcade
はしごで屋上へ | Up the ladder to the rooftop
はしごで屋根の上へ | Up the ladder to the roof
はしごを降りる | Climb down the ladder
階段で屋根の上 へ | Up the stairs to the roof
舞台裏 | Backstage
舞台裏 へ | Go backstage
屋根の上 へ | To the roof
屋根裏 へ | To the attic
廊下 へ | To the corridor
体育館 へ | To the gym
教室 へ | To the classroom
国際科教室 へ | To the international class
パソコンルーム へ | To the computer room
楽屋 へ | To the green room
地下街 へ | To the underground arcade
ラヂヲ局 へ | To the radio station
桟橋 | Pier
遊歩道 | Promenade
楽屋 | Green room
第1スタジオ | Studio 1
第2スタジオ | Studio 2
第3スタジオ | Studio 3
国際科教室 | International class
教室 | Classroom
体育館 | Gym
パソコンルーム | Computer room
廊下 | Corridor
昇降口 | School entrance
ダウンロード中 | Downloading
通常セリフ | Usual lines
未対応 | Not supported
削除中 | Deleting
通信を確認してください。 | Please check your connection.
通常のウィンドウで開くか、ブラウザの空き容量をご確認ください。 | Open the page in a normal window, or check the free space of your browser.
1.7Bへの切り替えをお試しください。 | Please try the 1.7B model.
他のタブを閉じてから再起動できます。 | Close other tabs, then you can start it again.
通常セリフに戻しました。 | Back to the usual lines.
一度だけAIを再起動します。 | The AI restarts once.
選択中のモデルのキャッシュを削除しました。 | The stored data of this model was deleted.
近くのNPCに話しかけたり、NPC同士の雑談を聞いたりできます。 | Talk to NPCs nearby, or listen to them chatting with each other.
WebGPUが停止しました | WebGPU has stopped
GPUメモリ不足の可能性があります | The GPU may be out of memory
ブラウザのメモリ不足の可能性があります | The browser may be out of memory
AIワーカーが応答しません | The AI does not respond
返事の生成が時間切れになりました | The reply took too long
読み込みが時間切れになりました | Loading took too long
ブラウザの保存容量が足りません | The browser has not enough free space
モデル配布元と通信できません | The source of the model cannot be reached
モデルを準備できませんでした | The model could not be prepared
保存データを削除できませんでした | The stored data could not be deleted
返事を生成できませんでした | No reply could be made
この端末では1.7Bを推奨します。 | The 1.7B model is recommended for this device.
重い場合は通常セリフのまま遊べます。 | If it is too heavy, just play with the usual lines.
端末の性能を確認できない場合は1.7Bを推奨します。 | If you are not sure about your device, the 1.7B model is recommended.
// ------------------------------------------------------------ people
ゲスト | Guest
空席 | Free
ルナ | Luna
ボブ | Bob
ギンジ | Ginji
おトメ | Otome
ハッチ | Hatch
カンナ | Kanna
ゴロー | Goro
ジロー | Jiro
ぽんず | Ponzu
チェリー | Cherry
クロマメ | Kuromame
ノエル | Noel
トメ吉 | Tomekichi
リン | Rin
ダイゴ | Daigo
カエデ | Kaede
おハル | Oharu
マサ | Masa
たすけ | Tasuke
いろは | Iroha
こまち | Komachi
だいち | Daichi
みのり | Minori
最初に座った人 | Whoever sat down first
むぎ | Mugi
しずく | Shizuku
紺 | Kon
まめ | Mame
ちどり | Chidori
灯台守 | Lighthouse keeper
あかり | Akari
こはく | Kohaku
すず | Suzu
つき | Tsuki
なぎ | Nagi
ハル | Haru
ユズ | Yuzu
リズ | Liz
ミント | Mint
DJ モコ | DJ Moko
モコ | Moko
いと | Ito
こなつ | Konatsu
ミオ | Mio
ほたる | Hotaru
奏 | Kanade
しお | Shio
ゆず | Yuzu
文 | Fumi
ひびき | Hibiki
巡 | Jun
マスター | Master
ふじ | Fuji
のぞみ | Nozomi
てつ | Tetsu
ジン | Jin
クロエ | Chloe
ミドリ | Midori
カイ | Kai
レン | Ren
ヨル | Yoru
ぽぷり | Popuri
たける | Takeru
よし | Yoshi
ピンキー | Pinky
ぴこ | Piko
こむぎ | Komugi
いちか | Ichika
ソラ | Sora
みなと | Minato
はんな | Hanna
うみか | Umika
みちる | Michiru
しげ | Shige
イワオ | Iwao
店員 | Staff
ドーラ | Dora
ピンゾウ | Pinzo
マキ | Maki
ロール | Roll
サチ | Sachi
ゲン | Gen
スパイク | Spike
おキク | Okiku
ヒロ | Hiro
チャック | Chuck
ナギ | Nagi
タツ | Tatsu
ココ | Coco
ボブ | Bob
ハナエ | Hanae
ジュン | Jun
// ------------------------------------------------------------ joined texts
*後のお預かり *枚 | Savings after the $1: $2 medals
街のみんなが読めます。 | Everybody in town can read this.
時間がたっても消えません。 | It does not disappear with time.
消せるのは書いた本人と管理人だけです。 | Only the writer and the keeper can delete it.
#人#件まで。 | Up to $2 for each person.
URL・連絡先・個人情報は書かないでください。 | Please do not write links, contacts or personal information.
お礼 | Reward
*後のお預かり *ポイ | Savings after the $1: $2 Poi
お預け入れ | deposit
お引き出し | withdrawal
きょうは、 | Today you can sell it at 
で#ポイで買ってもらえます。 | for $1 Poi.
売ると、きょうは#ポイ | Today it sells for $1 Poi
#こ売れました。 | Sold: $1
#ひき売れました。 | Sold: $1
「街のアルバム」に、*が入りました。 | $1 is now in the town album.
近くにいる人に、ポイを手渡せます。 | You can hand Poi to somebody near you.
近くにいる人に、ポイを贈れます。 | You can give Poi to somebody near you.
音楽の音量 | Music volume
環境音の音量 | Volume of the surroundings
海岸で波音を流す | Waves at the beach
噴水の近くで水音を流す | Water near the fountain
時計塔の鐘・夕方のチャイム | Clock tower bell and evening chime
操作ガイド | Guide to the controls
玉#個から | From $1 balls
小判 | Koban
*を受け取った | You received: $1
大#枚 | $1 large
中#枚 | $1 medium
小#枚 | $1 small
（のこり#玉は預かり） | ($1 balls are kept for you)
菊 | Chrysanthemum
錦冠 | Golden crown
芯入り牡丹 | Double peony
カラー | Color
白黒 | Black and white
*「*」 | $1: “$2”
約 | about
席 | seat
時刻表 | Timetable
バス | Bus
椅子 | Chair
湯船 | Bath
座布団 | Cushion
ハンモック | Hammock
スツール | Stool
カフェテラス | Café terrace
灯台展望台 | Lighthouse lookout
更衣室 | Changing room
海の家 | Beach house
貸出 ・ 返却 | Rent ・ Return
ハードル | Hurdles
ギコ競技場 | Giko Stadium
波音カフェ | Wave Sound Café
待合の長椅子 | Waiting bench
ご相談 | Questions
通帳・合言葉 | Passbook & password
棚 # / # | Shelf $1 / $2
万 | × 10,000
@「*」 | $1: “$2”
「*」 | “$1”
（*） | ($1)
あと#回 | $1 left
あと#分 | $1 min left
あと#秒 | $1 s left
きょうはあと#回 | $1 more today
きょうはあと #回 | $1 more today
きょうの分はここまで | that was the last for today
はじめて | your first
#枚 | $1
#個 | $1
#こ | $1
#回 | $1 times
#分 | $1 min
#秒 | $1 s
#時間 | $1 h
#点 | $1 points
#位 | No. $1
1位！ | 1st place!
#位のメダル | Medals for No. $1
約#m | about $1 m
約#分 | about $1 min
#番 | No. $1
#人 | $1 people
#件 | $1
#ポイ | $1 Poi
#万#ポイ | $10,000 + $2 Poi
#万ポイ | $10,000 Poi
＋#ポイ | +$1 Poi
#ポイもらった | You received $1 Poi
お礼に #ポイもらった | You received $1 Poi as thanks
#ポイもらった！ | You received $1 Poi!
お礼 #ポイ | Thanks: $1 Poi
もう一度 | Again
もう一度遊ぶ | Play again
おわる | Finish
つづける | Continue
もどる | Back
やめる | Stop
はじめる | Start
はじめから | From the beginning
遊び方 | How to play
なし | None
あり | Yes
// ------------------------------------------------------------ general notices
@ が食べました（#人目）。 | $1 had some ($2 so far).
あと#人分あります。 | Enough for $1 more.
ネコジャラの順位 | Place in Neko-jara
@ さんが入室しました | $1 came in
@ さんが退室しました | $1 left
おかえり、* | Welcome back: $1
@ と会話中 × | Talking with $1　×
端末内AI・会話 @ 秒 | On-device AI ・ talk　$1 s
端末内AI・生成 @ 秒 | On-device AI ・ writing　$1 s
東京のデータ時刻 @ | Tokyo, measured $1
雲量 #% 風速 #m/s 突風 #m/s | Clouds $1%　Wind $2 m/s　Gusts $3 m/s
視程 @ | Visibility $1
・前回値 | , earlier reading
海の花火 *を見る | Watch the fireworks: $1
一晩中 | All night
日が暮れてから @ ごろまで | From dusk until about $1
@ ごろから明け方まで | From about $1 until dawn
#月#日 | $1/$2
#から | from $1
のこり# | $1 left
つぎ# | Next $1
あと# | $1 to go
毎時#分から | At $1 minutes past every hour
ベンチまであと少し | Almost at the bench
#ひき売れました。 | Sold $1.
#ひき買ってもらえます。 | They buy $1.
ゴンドラ | Gondola
#cm | $1 cm
×# | × $1
メダルとポイはもらえません | without medals or Poi
いま街とつながっていないので、拾えません | You are not connected to the town, so you cannot pick it up
いま街とつながっていないので、釣りができません | You are not connected to the town, so you cannot fish
いま街とつながっていないので、打てません | You are not connected to the town, so you cannot play
いま街とつながっていないので、魚を焼けません | You are not connected to the town, so you cannot grill fish
いま街とつながっていないので、お願いは聞けません。 | You are not connected to the town, so nobody can ask you for anything.
いま街とつながっていないので、ポイをもらったり使ったりできません。 | You are not connected to the town, so you cannot receive or spend Poi.
いま街とつながっていないので、売ったり買ったりできません。 | You are not connected to the town, so you cannot buy or sell.
いま街とつながっていないので、小物を作れません。 | You are not connected to the town, so you cannot make crafts.
いま街とつながっていないので、受けたり渡したりできません。 | You are not connected to the town, so you cannot take or hand in requests.
街への接続が必要です | You need to be connected to the town
街につながっていません。 | Not connected to the town.
街につながっていないため、送れませんでした | Not connected to the town, so it could not be sent
街との接続が切れました | The connection to the town was lost
街とのつながりが切れたので、いったん止めました | Stopped for now, because the connection to the town was lost
街からの返事がありません。もう一度どうぞ。 | No answer from the town. Please try again.
街からの返事がありません。もう一度投げてください | No answer from the town. Please throw again
少し間を空けてください | Please wait a moment
カウンターの前に来てね | Come up to the counter
屋台の前に来てね | Come up to the stall
奏がピアノを演奏中です♪ | Kanade is playing the piano ♪
同じ場所でもう少し近づいてください | Come a little closer, in the same place
先に展望台から降りてください | Please come down from the lookout first
#レーン 位置について… | Lane $1: on your marks…
走り出したら、ハードルの手前でジャンプ！ | Once you are running, jump just before each hurdle!
踊りや寝そべりを終えてから使えます | Stop dancing or lying down first
踊りや寝そべりを終えてから飲めます | Stop dancing or lying down before you drink
踊りや寝そべりを終えてからどうぞ | Please stop dancing or lying down first
ほかの人が遊んでいます。となりの台へどうぞ | Somebody is playing here. Please take the next machine
これまでの @ポイを、街のおさいふに移しました | Your $1 Poi from before are now in your town purse
いま、おさいふにつながっていません | Your purse is not connected right now
席が遠いので、もう少し近づいてください | That seat is too far away. Move a little closer
席までの通り道が見つかりません | There is no way to that seat
つながっていないので、ポイはもらえませんでした | You were not connected, so there are no Poi
きょうの分のポイは、もうもらいました | You have already received today's Poi
// ------------------------------------------------------------ sea and swimming
浮き輪 | Swim ring
ボード | Board
サーフボード | Surfboard
*を返却しました | $1 returned
沖へパドル中 ・ 左右で向きを調整 | Paddling out ・ Steer with left and right
浮き輪で海さんぽ | Drifting along in a swim ring
タップ・矢印で泳ぐ Eで潜る | Swim by tapping or with the arrows. E to dive
次の白波で乗ろう | Take the next white wave
もう一度、波を待とう | Wait for another wave
沖へ漕ぐ | Paddle out
今！ 波に乗る | Now! Catch the wave
白波まで #秒 | White wave in $1 s
貸出中 | rented
浜に戻って返却 | return it on the beach
道具はロッカーへ | your gear is in the locker
「灯台に上陸する」で桟橋へ | Press "Land at the lighthouse" to get to the pier
ブイ・岸・桟橋を避けて泳ごう | Keep clear of the buoys, the shore and the pier
海の花火 | Fireworks by the sea
海の花火を見る | Watch the fireworks
海の家 貸出・返却 | Beach house: rent & return
借りているもの | You have rented
保管中 | in the locker
このボードで海へ | Into the sea with this board
*を返す | Return the $1
ロッカーから取り出す | Take it out of the locker
ロッカーに一時保管 | Leave it in the locker
サーフボードを借りて海へ | Rent a surfboard and go surfing
ボードを手に持って歩く | Carry a board around
浮き輪を借りる | Rent a swim ring
海から戻ったら、浜の「返す」ボタンで返却できます。 | Back from the sea, return it with the "Return" button on the beach.
シャワー | Shower
ボードを借りました。南の浜で海に入ろう | Board rented. Enter the sea at the south beach
浮き輪を借りました | Swim ring rented
返却しました | Returned
シャワーで砂を流しました | You washed off the sand
道具を預けました | Your gear is in the locker now
道具を取り出しました | You took your gear out
ロッカーは空です | The locker is empty
バレー ・ サーブ | Volleyball ・ Serve
// ------------------------------------------------------------ bicycle, boat, bus, wheel
後ろの席を降りました | You got off the back seat
返事を待っています | Waiting for an answer
@ さんに、後ろに乗ってよいか聞いています | Asking $1 for a ride on the back
@ さんが、後ろに乗りたいそうです | $1 would like to ride on the back
@ さんの後ろに乗りました。「降りる」か X で降ります | You are riding behind $1. Press "Get off" or X to get off
後ろの席には、もう人が乗っています | Somebody is already on the back seat
いまは後ろに乗れませんでした | You could not get on the back right now
@ さんが後ろに乗りました。2人だと速い！ | $1 got on the back. Two are faster!
@ さんが後ろの席を降りました | $1 got off the back seat
@ さんは、もう近くにいません | $1 is no longer nearby
前の人が自転車を返しました | The rider returned the bicycle
返事がありませんでした | There was no answer
桟橋から迎えの船を呼べます | You can call the boat from the pier
最初の乗船から14秒後に出航 | Leaves 14 s after the first person boards
出航まで #秒 | Leaves in $1 s
灯台からの出航まで #秒 | Leaves the lighthouse in $1 s
灯台到着まで #秒 | At the lighthouse in $1 s
迎えを呼べるまで #秒 | You can call the boat in $1 s
帰港まで #秒 | Back at the harbor in $1 s
船に連絡中… | Calling the boat…
船を降りる（灯台） | Get off (lighthouse)
船を降りる（港へ） | Get off (harbor)
船に乗る・灯台行き | Board ・ to the lighthouse
船に乗る・港行き | Board ・ to the harbor
迎えの船を呼ぶ | Call the boat
灯台守と話す | Talk to the lighthouse keeper
灯台に上陸する | Land at the lighthouse
バスで * に着きました | You arrived at $1 by bus
* バスのりば | Bus stop: $1
ギコ学校前 | Giko School
のりたいバスをえらんでください。 | Choose the bus you want to take.
#番 *行き | No. $1 to $2
* 行き | To $1
海沿いのみち経由 | via the seaside road
神社の森経由 | via the shrine woods
電車のりかえ | change to the train
バス停 | Bus stop
あと#秒で乗車・取消 | Boarding in $1 s ・ Cancel
観覧車を降りる | Leave the Ferris wheel
演奏を終える | Stop playing
観覧車に乗る | Ride the Ferris wheel
観覧車 | Ferris wheel
遊覧船 | Boat trip
ロングシート | Bench seat
二階席 | Upper deck
改札を通ってホームへ | Through the gates to the platform
地上へ上がる | Up to the street
階段を降りてホームへ | Down the stairs to the platform
階段を上がって地下街へ | Up the stairs to the underground arcade
ロビーへ戻る | Back to the lobby
全体を見る | See it all
次の時間帯へ | next time of day
再生ボタンで放送を聴く | Press play to listen to the broadcast
設定で音楽が消音中 | Music is muted in Settings
読み込み中… | Loading…
再生中 | Playing
@ • 再生中 | $1 • Playing
@ • 消音中 | $1 • Muted
消音中 | Muted
停止 | Stop
止める | Stop
演奏中 | Playing
ダンス可 | Dancing possible
// ------------------------------------------------------------ vending machine and drinks
街角の自販機 | Corner vending machine
好きな飲み物をどうぞ。当たりが出たらもう1本！ | Take any drink you like. Win and you get another one!
歩いていても、座っていても時々ひと口。ジェスチャーから人に渡せます。 | You take a sip now and then, walking or sitting. You can give it to somebody from the gestures.
おつり口 | Coin return
下のすきま | Gap underneath
空っぽだ | Empty
ほこりしかない | Nothing but dust
おつりが残っていた | Somebody left their change
奥で何か光っている……取れた | Something shines back there… got it
空いろソーダ | Sky soda
夕焼けピーチ | Sunset peach
木もれび茶 | Dappled-light tea
少し待ってからどうぞ | Please wait a moment
★ 当たり！ もう1本ついてきた！ | ★ You win! Another can came out!
* を手に取った | You took a $1
@ から飲み物です。ジェスチャーで受け取れます | $1 offers you a drink. Accept it from the gestures
@ に渡しました | Given to $1
@ から * を受け取りました | You received a $2 from $1
飲み物 | Drink
飲み物のおすそわけ | A drink for you
@ から * を受け取る | Accept a $2 from $1
* を受け取る | Accept the $1
遠慮する | No, thank you
開発局通りの赤い自販機をタップしてみよう。 | Try tapping the red vending machine in Development Street.
あと # 口 | $1 sips left
当たりのもう1本あり | you have another one
ひと口飲む | Take a sip
いま飲んでいます | You are drinking right now
飲み終える | Finish it
近くの人に渡す | Give it to somebody nearby
同じ場所で手が空いている人に、20秒間だけ受け取りの案内を送ります。 | Offers it for 20 seconds to somebody here whose hands are free.
@ に渡す | Give to $1
受け取りを待っています | Waiting for them to accept
当たりのもう1本を開けた！ | You opened the other can!
ごちそうさま！ | That was good!
飲み物を受け取る | Accept the drink
// ------------------------------------------------------------ deliveries between residents
町の人のお願い | Requests from residents
人から人への届けもの | Deliveries between residents
届けもの | Delivery
@「あっ、*からの届け物？」 | $1: “Oh, something from $2?”
@「*に、*を届けてくれる？ お礼に#ポイあげるね」 | $1: “Could you take $3 to $2? I'll give you $4 Poi.”
手渡す | Hand over
引き受ける | Accept
届けてくれて、ありがとう！ | Thank you for bringing it!
よろしくね！ | Thank you!
きょうはたくさんありがとう！ | Thank you so much for today!
届け先 | Deliver to
届け先 * | Deliver to $1
* ・ *の中 | $1 ・ in $2
*の中 | in $1
*（今はお休み） | $1 (resting now)
町 | Town
近くに来たら、声をかけてみよう。いま頼みたい人 | Talk to them when you are near. Who needs something now:
きょうは、もうみんな届いたようです。 | Everything has been delivered for today.
届けるもの *（*から） | To deliver: $1 (from $2)
お願いを取り消す | Cancel the request
集めたスタンプ @ | Stamps collected: $1
✉ *へ届ける | ✉ Deliver to $1
行き先 | Destination
お願い | Requests
小さなお願い | A small request
*のお願いを聞く | Listen to $1
*に見てきたことを話す | Tell $1 what you saw
*に頼まれものを渡す | Give $1 what they asked for
よく見る | Look closely
写真の入った封筒 | an envelope with photos
✉ 町の郵便屋さん | ✉ Town letter carrier
星座の絵はがき | a postcard with constellations
☆ 星を運ぶ人 | ☆ Star bearer
桜色の貝がら | a cherry-pink shell
🐚 潮風の使い | 🐚 Sea-breeze messenger
焼きたてのクッキー | fresh cookies
🍪 おやつ配達人 | 🍪 Snack courier
手描きの町の地図 | a hand-drawn map of the town
🗺 道案内の相棒 | 🗺 Pathfinder's companion
現像したばかりの写真 | freshly developed photos
📷 思い出の運び手 | 📷 Bearer of memories
// ------------------------------------------------------------ favors
きょうの頼みごと # / # | Today's favors $1 / $2
おつかい | Errand
見てきて | Go and see
ゆずって | Spare one
すんだ | Done
*で、*を受け取ってきて | Pick up $2 at $1
*の様子を見てきて | Go and have a look: $1
*をゆずって | Wanted: $1
→ * | → $1
✉ * | ✉ $1
ほか#件 | $1 more
*に話しかける | Talk to $1
*に話す | Tell $1
*に渡す | Give it to $1
*で受け取る | Pick it up at $1
*を見に行く | Go and see: $1
*を手に入れる | Get $1
いまは渡せませんでした | You could not hand it over right now
あれ、そうだっけ？ でも、見てきてくれてありがとう | Hm, is that so? Thanks for having a look anyway
いまは引き受けられませんでした | You could not accept it right now
引き受けた！ | Accepted!
左上の札から、いつでも見られます | see the tag at the top left any time
いまは受け取れませんでした | You could not take it right now
*を受け取った！ | You received $1!
*に届けよう | Bring it to $1
よく見た！ | You had a good look!
おぼえて、*に話しに行こう | Remember it and tell $1
頼まれものを受け取る | Pick up what was asked for
あっ、受け取ってきてくれたの？ | Oh, did you pick it up for me?
それ、*？ | Is that $1?
*を渡す | Hand over $1
*　# こ | $1 × $2
*を#つ | $2 × $1
手づくりの小物 | something handmade
ありがとう！ | Thank you!
たこ焼き屋 | Takoyaki shop
レコード屋 | Record shop
めがね屋 | Glasses shop
カステラ屋 | Castella shop
珈琲豆の店 | Coffee bean shop
花屋 | Flower shop
古書店 | Old bookshop
理髪店 | Barber
ほかほかのたこ焼き | hot takoyaki
取り置きのレコード | the record put aside
舞台用の赤いリボン | the red ribbon for the stage
直しためがね | the mended glasses
焼きたてのカステラ | fresh castella
挽きたての珈琲豆 | freshly ground coffee
取り置きの絵本 | the picture book put aside
今日の上映表 | today's film schedule
港の絵はがき | harbor postcards
小さな花束 | a small bouquet
踊りっぱなしで、おなかぺこぺこ！ 南の通りのたこ焼き屋さんで、頼んだぶんを受け取ってきてくれる？ | I've been dancing all day and I'm starving! Could you pick up my order at the takoyaki shop in the south street?
これこれ！ よーし、もう一曲おどれる！ | That's it! Now I can dance to another song!
レコード屋さんに、取り置きしてもらった一枚があるんだ。取ってきてくれたら助かる！ | The record shop has put one aside for me. It would help a lot if you fetched it!
ありがとう！ 今夜、モコにかけてもらおう。 | Thanks! I'll ask Moko to play it tonight.
理髪店に、舞台用のリボンを忘れちゃった。受け取ってきてくれない？ | I left my stage ribbon at the barber's. Could you get it for me?
これがないと決まらないの。ありがとう！ | I'm not ready without it. Thank you!
北通りのめがね屋さんに、直しに出しためがねがあるんだ。遠くが見えなくて、取りに行けなくて……。 | My glasses are being mended at the glasses shop in the north street. I can't see far enough to go and get them…
見える、見えるよ！ 噴水までまっすぐだ！ | I can see! Straight on to the fountain!
お茶の時間にするんだ。カステラ屋さんで、焼きたてを受け取ってきてもらえる？ | It's time for tea. Could you pick up a fresh one at the castella shop?
まだあったかい！ いい匂いだね。 | Still warm! It smells lovely.
島には店がなくてね。町の珈琲豆屋に頼んだ豆を、受け取ってきてくれるかい？ | There's no shop on the island. Would you fetch the beans I ordered at the coffee shop in town?
おお、いい香りだ。これで夜の番も眠くならないよ。 | Ah, what a smell. That will keep me awake at night.
古書店に、海の絵本を取り置いてもらってるの。受け取ってきてくれる？ | The old bookshop has put aside a picture book about the sea. Could you get it?
わあ、この本！ 高台で読もうっと。 | Oh, this one! I'll read it on the hill.
星空シネマで、今日の上映表をもらってきてくれる？ 次の映画に間に合うように行きたいんだ。 | Could you get me today's schedule from the Starlight Cinema? I want to be in time for the next film.
これで、いい場面を見のがさないね。 | Now I won't miss the good parts.
遠くの友だちに手紙を書くんだ。港の雑貨店で、頼んでおいた絵はがきを受け取ってきて！ | I'm writing to a friend far away. Please pick up the postcards I ordered at the harbor general store!
きれいな海！ きっと喜ぶよ。 | What a beautiful sea! They'll love it.
花屋さんに、小さな花束をお願いしてあるの。海まで持ってきてくれる？ | I ordered a small bouquet at the flower shop. Could you bring it to the sea?
波の音によく合う色だね。ありがとう。 | Colors that go well with the sound of the waves. Thank you.
観覧車のりば | Ferris wheel station
サイロの前 | In front of the silo
ギコ学校の前 | In front of Giko School
Neon Clubの前 | In front of Neon Club
たこ焼き屋の前 | In front of the takoyaki shop
ギコシーサイドの観覧車、ゴンドラがいくつあるか数えてきて！ 友だちに教えたいんだ。 | Count the gondolas of the Ferris wheel at Giko Seaside for me! I want to tell a friend.
ゴンドラ、いくつあった？ | How many gondolas were there?
8つ | 8
6つ | 6
12こ | 12
8つか！ 全部ちがう色かなあ。 | Eight! I wonder whether they are all different colors.
小川の西のサイロのうしろに、風車が立ってるんだって。羽が何枚か、見てきてくれない？ | They say there's a windmill behind the silo west of the brook. Could you see how many blades it has?
風車の羽、何枚だった？ | How many blades did it have?
3枚 | 3
4枚 | 4
6枚 | 6
3枚であんなに回るんだ。すごいなあ。 | It turns like that with three. Amazing.
灯台って、近くで見ると何色のしまもようなのかな。島まで行って見てきてくれる？ | What color are the stripes of the lighthouse up close? Could you go to the island and see?
灯台のしま、何色だった？ | What color were the stripes?
赤と白 | Red and white
青と白 | Blue and white
緑と白 | Green and white
赤と白か。霧の日でも目立ちそうだね。 | Red and white. You could see that even in fog.
北の通りの奥の学校、屋根がきれいなんだって。何色だったか、見てきてよ。 | The school at the end of the north street is said to have a pretty roof. Go and see what color it is.
学校の屋根、何色だった？ | What color was the roof?
赤い屋根かあ。遠くからでもわかりそう！ | A red roof! You could spot that from far away.
高台で待ち合わせなんだけど、望遠鏡は何台あるのかな。見てきてくれる？ | I'm meeting somebody on the hill. How many telescopes are there? Could you check?
望遠鏡、何台あった？ | How many telescopes were there?
2台 | 2
1台 | 1
4台 | 4
2台あるなら、並んでのぞけるね。 | With two we can look side by side.
写真に撮りたいんだけど、クラブの屋上でまるく光ってるの、あれ何だろう？ 見てきて！ | I want to take a picture, but what is that round shining thing on the roof of the club? Go and see!
屋上の、まるいもの。何だった？ | The round thing on the roof, what was it?
ミラーボール | A mirror ball
大きな時計 | A big clock
風見どり | A weathercock
ミラーボール！ 夜に撮ったら、きれいだろうな。 | A mirror ball! That must look lovely at night.
地図に絵を入れたいんだ。たこ焼き屋の看板のタコ、頭に何か巻いてたよね。見てきてくれる？ | I want to draw it on my map. The octopus on the takoyaki sign wears something round its head, doesn't it? Could you look?
タコは頭に、何を巻いてた？ | What did the octopus wear round its head?
はちまき | A headband
マフラー | Scarf
花かざり | A wreath of flowers
はちまき、と。よし、描けた！ | A headband. There, done!
桜貝を2枚、探してるの。砂浜で見つけたら、ゆずってくれない？ | I'm looking for two cherry shells. If you find them on the beach, could I have them?
きれいな桜色……。大事にするね。 | What a lovely pink… I'll take good care of them.
緑のシーグラスを2つ、持ってない？ 窓辺に並べたいな。 | Do you have two pieces of green sea glass? I'd like to put them on my windowsill.
光にすかすと、海の中みたい。 | Hold it up to the light and it's like being in the sea.
工作に使う流木を3本、集めてるんだ。浜で見つけたら持ってきて！ | I'm collecting three pieces of driftwood to make something. Bring them if you find any!
いい形！ 何を作るかは、できてからのお楽しみ。 | Great shapes! What I'm making is a surprise.
ホタテの貝がらを2枚、さがしてるの。貝の図鑑を作ってるんだ。 | I'm looking for two scallop shells. I'm making a book of shells.
大きさくらべができる！ ありがとう。 | Now I can compare the sizes! Thank you.
おなかがすいちゃった……。アジを1ぴき、釣ってきてくれない？ | I'm hungry… Could you catch me a horse mackerel?
ぴちぴちだ！ いただきまーす！ | So fresh! Let's eat!
踊ったあとは、イワシがいちばん！ 1ぴき分けてもらえない？ | Nothing beats a sardine after dancing! Could you spare one?
カルシウム満点！ これで朝まで踊れるよ。 | Full of calcium! Now I can dance till morning.
海のもので作った小物がほしいな。どんなのでもいいよ。港の雑貨店の工房で作れるんだって。 | I'd like something made from things of the sea. Anything will do. They say you can make it in the workshop of the harbor general store.
これ、手づくりなの？ すてき！ 毎日つけるね。 | Did you make this? Lovely! I'll wear it every day.
踊るときに、しゃらしゃら鳴る貝がらのブレスレットがほしい！ 作れる？ | I want a shell bracelet that jingles when I dance! Can you make one?
見て、いい音！ 踊りたくなってきた！ | Listen, what a sound! Now I want to dance!
うちの軒先に、貝の風鈴をつるしたいんだ。ひとつ作ってもらえないかな？ | I want to hang a shell wind chime under my eaves. Could you make me one?
からころ鳴るね。夏が楽しみだ。 | How it tinkles. I can't wait for summer.
// ------------------------------------------------------------ purse
管理人のおさいふです。ポイは、使っても渡しても減りません。 | The keeper's purse. Poi never run out, whether you spend them or give them away.
しおかぜ銀行のお預かり | In Shiokaze Bank:
メダル #枚 | $1 medals
メダル # 枚 | $1 medals
別の端末でも同じおさいふを使うには、南通りの「しおかぜ銀行」3番の窓口へどうぞ。 | To use the same purse on another device, go to counter 3 of Shiokaze Bank in South Street.
ポイは街のお金。ゲームセンターでメダルに替えて遊べます。 | Poi are the money of the town. Change them into medals at the Game Center and play.
ポイは街のお金。ゲームセンターでメダルに替えて遊べます。お金を押すと裏返ります。 | Poi are the money of the town. Change them into medals at the Game Center and play. Press the money to turn it over.
回数は毎日0時に戻ります。ほかに、町の人のお願いや写真館の依頼、釣った魚・砂浜で拾ったものを売ってももらえます。 | The counts start again at midnight (Japan time). You also earn Poi with requests from residents and the photo studio, and by selling fish and things from the beach.
ポイがもらえること | Ways to earn Poi
また明日 | tomorrow
魚かごと、海の図鑑 | Catch and sea guide
近くの人にポイを贈る | Give Poi to somebody nearby
近くの人にポイを手渡す | Hand Poi to somebody nearby
贈り物の記録 | Record of gifts
管理人の姿と、金色の名前になりました | You now have the keeper's look and a golden name
ふだんの姿になりました。名前の色も、みんなと同じです | You are back in your usual look, and your name has the same color as everybody's
ふだんの姿に戻る | Back to my usual look
管理人の姿になる | Put on the keeper's look
受け取る | Accept
きょうメダルを受け取れるのは、ここまでです | You have received all the medals for today
このおさいふは、別の端末で切り離されました | This purse was disconnected from another device
このおさいふは、別の端末で切り離されました。前のおさいふに戻します | This purse was disconnected from another device. Your previous purse is back
きょうのおさいふは、ここまでです。朝9時からまた使えます | The purse is closed for today. It opens again at 9:00 in the morning (Japan time)
別の画面で同じおさいふを開いたので、こちらではポイとメダルを使えません | The same purse was opened on another screen, so Poi and medals cannot be used here
いまは新しいおさいふを作れません。あしたまた来てください | No new purse can be made right now. Please come back tomorrow
大 | Large
中 | Medium
小 | Small
// ------------------------------------------------------------ handing over
ここにお金をのせます | Put the money here
管理人からの贈り物 | A gift from the keeper
ポイを手渡す | Hand over Poi
近くにいる人に、ポイを贈れます。相手が受け取るまで、ポイは動きません。 | You can give Poi to somebody nearby. Nothing moves until they accept.
近くにいる人に、ポイを手渡せます。相手が受け取るまで、ポイは動きません。 | You can hand Poi to somebody nearby. Nothing moves until they accept.
@ に贈る | Give to $1
いま、近くに人がいません。渡したい人のそばまで行ってから、もう一度ひらいてください。 | Nobody is near. Go up to the person and open this again.
手渡せるのは | You can hand over up to
まで | .
まで。はじめの50ポイと、前から持っていた分は、自分で使えますが手渡しはできません | . The first 50 Poi and those you had before are for yourself and cannot be handed over
にいくら渡しますか？ | : how much?
#ポイをのせる | Add $1 Poi
やりなおす | Start over
つぎへ | Next
一度に贈れるのは | At one time you can give up to
まで。1日の決まりはありません | . There is no daily limit
にいくら贈りますか？ | : how much?
贈り物 | Gift
訂正 | Correct
日時 | Time
相手 | To
まだ贈り物はありません | No gifts yet
新しいものから30件まで。あなただけが見られます。 | The latest 30. Only you can see this.
この内容で贈りますか？ | Give this?
この内容で渡しますか？ | Hand this over?
渡したポイは、相手が受け取ったあとは取り消せません。 | Once they have accepted, it cannot be undone.
相手には「管理人からの贈り物」と表示されます。 | They will see "A gift from the keeper".
ふだんの姿なので、相手には管理人からだと表示されません。 | You are in your usual look, so they will not see that it is from the keeper.
に #ポイ | : $1 Poi
に #万ポイ | : $10,000 Poi
に #万#ポイ | : $10,000 + $2 Poi
贈る | Give
渡す | Hand over
手渡し | Handing over
が受け取るのを待っています… | : waiting for them to accept…
（管理人）から #ポイ | (keeper) gives you $1 Poi
（管理人）から #万ポイ | (keeper) gives you $10,000 Poi
が #ポイを差し出しています | offers you $1 Poi
断る | Decline
@ は受け取りませんでした | $1 did not accept
管理人の @ から、贈り物が届いています | The keeper $1 has a gift for you
@ がポイを差し出しています | $1 offers you Poi
手渡しは取りやめになりました | The offer was withdrawn
@ に #ポイ贈りました | You gave $2 Poi to $1
@ に #ポイ渡しました | You handed $2 Poi to $1
管理人の @ から #ポイもらった | You received $2 Poi from the keeper $1
@ から #ポイもらった | You received $2 Poi from $1
@から #ポイ。押すと受け取るかどうかを選べます | $2 Poi from $1. Press to accept or decline
ポイを受け取る | Accept Poi
ポイを渡す | Hand over Poi
// ------------------------------------------------------------ things from the beach
しろい二枚貝 | White clam
まき貝 | Spiral shell
流木 | Driftwood
ホタテの貝がら | Scallop shell
緑のシーグラス | Green sea glass
ヒトデ | Starfish
サクラガイ | Cherry shell
ウニのから | Sea urchin shell
青いシーグラス | Blue sea glass
タカラガイ | Cowrie
赤いシーグラス | Red sea glass
ガラスの浮き玉 | Glass float
オウムガイ | Nautilus
真珠の入った貝 | Shell with a pearl
ゲームカセット「*」を拾った！ | You picked up the game cartridge “$1”!
ゲームカセット「*」を拾った！ ハッカーのアジトのゲーム機で遊べます | You picked up the game cartridge “$1”! Play it on the console in the Hackers' Den
ハッカーのアジトのゲーム機で遊べます | Play it on the console in the Hackers' Den
*を拾った！ | You found: $1!
*を拾う | Pick up: $1
*で#ポイ | $2 Poi at $1
「*」で#ポイ | $2 Poi at “$1”
海のコレクション | Sea collection
魚かご | Catch
拾ったもの | Finds
小物 | Crafts
魚の図鑑 | Fish guide
浜の図鑑 | Beach guide
釣った魚は、魚を買ってくれるお店のカウンターで売れます。囲炉裏で焼いて食べることもできます。 | Sell your fish at the counters of shops that buy them. You can also grill them over the hearth.
まだからっぽです。ギコシーサイドの桟橋の先か、灯台の島の岩場で釣りができます。 | Still empty. You can fish at the end of the pier at Giko Seaside or from the rocks of Lighthouse Island.
大物 | Big one
きょうは*で#ポイ | Today $2 Poi at $1
きょうは*で1こ#ポイ | Today $2 Poi each at $1
きょうは*がいちばん高いです | $1 pays best today
逃がす | Let it go
*を海へ返しました | $1 is back in the sea
*を海へ返しました。 | $1 is back in the sea.
港の雑貨店・花屋・白波で売れます。港の雑貨店の工房で、小物を作ることもできます。 | Sell them at the harbor general store, the flower shop or Shiranami. You can also make crafts in the workshop of the general store.
まだからっぽです。ギコシーサイドの砂浜を歩くと、貝がらやシーグラスが見つかります。 | Still empty. Walk along the beach of Giko Seaside to find shells and sea glass.
写真館・ミズイロ・波音カフェで売れます。ほしがっている町の人もいます。 | Sell them at the photo studio, Mizuiro or Wave Sound Café. Some residents want them too.
まだ作っていません。浜で拾ったものを持って、港の雑貨店の工房へ行くと作れます。 | None yet. Take your finds to the workshop of the harbor general store to make some.
コンプリート！ | Complete!
# / #種類 | $1 of $2 kinds
# / #種類 数字は、いままででいちばん大きかった長さです。 | $1 of $2 kinds　The number is the longest you have caught.
#ひき | $1
竿とエサ、場所と時間で、釣れる魚が変わります。 | What you catch depends on rod, bait, place and time.
# / #種類 いままでに拾った数です。 | $1 of $2 kinds　The number you have found so far.
砂浜には、しばらくすると別のものが打ち上がります。 | After a while, other things are washed up on the beach.
魚の買い取り | Selling fish
小物の買い取り | Selling crafts
浜の拾いものの買い取り | Selling beach finds
きょう欲しいもの | Wanted today
2倍 | double
きょう2倍 | double today
きょうは、あと#ひき買ってもらえます。 | They buy $1 more today.
きょうは、あと#こ買ってもらえます。 | They buy $1 more today.
きょうの分は、もういっぱいです。また明日どうぞ。 | They have enough for today. Please come back tomorrow.
いまは売れませんでした | You could not sell it right now
#ひき売れました。 | Sold $1.
#こ売れました。 | Sold $1.
魚かごはからっぽです。桟橋の先か、灯台の島の岩場で釣ってこよう。 | You have no fish. Catch some at the end of the pier or from the rocks of Lighthouse Island.
いまは小物を持っていません。港の雑貨店の工房で、浜の拾いものから作れます。 | You have no crafts. Make them from beach finds in the workshop of the harbor general store.
まだ何も拾っていません。砂浜を歩いてみよう。 | You have not found anything yet. Take a walk on the beach.
高い順に#ひき、まとめて売る #ポイ | Sell the $1 best at once　$2 Poi
*なら#ポイ | $2 Poi at $1
売る | Sell
1こ#ポイ | $1 Poi each
この店では買っていないもの | Not bought here
ポイが足りないか、これ以上は持てません | Not enough Poi, or you cannot carry more
きれいな子なら、水槽に迎えたいな | A pretty one would be welcome in my tank
定食にする魚を、いつも探しています | We always need fish for our set meals
フライやムニエルに合う魚をください | We'd like fish for frying or meunière
酒に合うやつなら、いい値をつけるよ | If it goes with sake, I'll pay well
貝の飾りやおみやげにします | We turn them into decorations and souvenirs
花と一緒に飾れるものを探しています | I'm looking for things to go with flowers
海の匂いがするものなら、うちの壁に飾るよ | If it smells of the sea, it goes on our wall
手づくりの写真立てなら、すぐ使わせてもらうよ | A handmade photo frame? I'd use it right away
海の色のものを、窓辺にならべたいんです | I'd like things in the color of the sea for my window
テラスに似合うものを、探しています | We're looking for something that suits our terrace
// ------------------------------------------------------------ fishing
海づり屋 | Sea Fishing Shop
竿は貸すよ。桟橋の先まで行って、海に向かって投げるんだ | I'll lend you a rod. Go to the end of the pier and cast towards the sea
きょう、お店が欲しがっている魚 | Fish the shops want today
その店に持っていくと2倍 | Double the price at that shop
竿 | Rods
エサ | Bait
いま使用中 | in use
買う | Buy
*を手に入れた！ | You got: $1!
#こ #ポイ | $1 for $2 Poi
ただ | free
*を#こ買いました。 | You bought $2 × $1.
のこり# | $1 left
のこり # | $1 left
いくらでも | unlimited
魚かごと図鑑を見る | See catch and guide
マイワシ | Sardine
マアジ | Horse mackerel
マサバ | Chub mackerel
シロギス | Japanese whiting
ベラ | Wrasse
カサゴ | Scorpionfish
メバル | Rockfish
クサフグ | Grass puffer
カワハギ | Filefish
トゲチョウチョウウオ | Threadfin butterflyfish
タツノオトシゴ | Seahorse
マコガレイ | Marbled flounder
マダコ | Octopus
タチウオ | Cutlassfish
アオリイカ | Bigfin reef squid
クロダイ | Black sea bream
スズキ | Japanese sea bass
ヒラメ | Olive flounder
マダイ | Red sea bream
ブリ | Yellowtail
クエ | Longtooth grouper
貸し竿 | Rental rod
海づり桟橋の貸し竿。小さな魚ならこれで十分 | The rod of the fishing pier. Good enough for small fish
投げ竿 | Casting rod
カレイやスズキ、イカやタコも釣れるようになる | Also lands flounder, sea bass, squid and octopus
磯竿 | Rock-fishing rod
マダイやブリのような大物にも負けない | Strong enough for big ones like sea bream and yellowtail
練りエサ | Dough bait
いくらでも使える。小魚むけ | Never runs out. For small fish
ゴカイ | Ragworm
砂地の魚と、岩場の小魚が好き | For fish on sand and small fish among rocks
エビ | Shrimp
岩場の魚とタイが好き | For rock fish and sea bream
小アジ | Small mackerel
大きな魚とイカが好き | For big fish and squid
*は、桟橋の「海づり屋」で買えます | $1: sold at the Sea Fishing Shop on the pier
*で釣ります。エサをえらんで投げよう。 | Fishing with: $1. Choose a bait and cast.
いまは魚がよく食べる時間！ | The fish are biting well now!
おなかぽかぽか、あと#分は食いつきがいい！ | You are nice and warm: fish bite faster for $1 more min!
投げる | Cast
投げる（*） | Cast ($1)
魚かご・図鑑 | Catch & guide
はじめて！ | A first!
自己ベスト！ | Personal best!
めずらしい！ | Rare!
大物！ | A big one!
きょうは「*」で#ポイ | Today $2 Poi at “$1”
魚かごがいっぱいになりました。 | Your basket is full now.
魚かごがいっぱいです。お店で売るか、逃がしてあげよう。 | Your basket is full. Sell some fish or let them go.
うまく投げられなかった。もう一度どうぞ。 | That cast went wrong. Try again.
まだまだ。ウキが沈んだら！ | Not yet. Wait until the float sinks!
張りすぎて、糸が切れてしまった……。魚が暴れたら、指をはなしてゆるめよう。 | Too much pull: the line broke… When the fish struggles, let go for a moment.
糸がゆるんで、逃げられた……。おとなしいうちに巻こう。 | The line went slack and it got away… Reel in while the fish is calm.
あと少しのところで、逃げられた……。 | It got away at the last moment…
まってる… | Waiting…
ウキが沈んだら押す | Press when the float sinks
いまだ！ | Now!
すぐに押す！ | Press at once!
Space を押す！ | Press Space!
巻く！ | Reel in!
押しつづける | Keep pressing
ゆるめて！ | Let go!
指をはなす | Lift your finger
もうすこし… | Almost…
釣りをやめる | Stop fishing
エサだけ取られてしまった……。ウキが沈んだら、すぐに押そう。 | Only the bait is gone… Press as soon as the float sinks.
はなれた……。もう一度来るかも | It let go… It may come back
// ------------------------------------------------------------ the hearth
囲炉裏で焼く | Grill over the hearth
囲炉裏で魚を焼く | Grill fish over the hearth
魚かごから1ぴき選んで、串に刺します。火のほうがこんがりしたら裏がえして、両面がこんがりしたら、おろして食べよう。 | Choose a fish to put on a skewer. Turn it when the side to the fire is golden; when both sides are, take it off and eat.
魚かごはからっぽです。ギコシーサイドの桟橋の先か、灯台の島の岩場で釣った魚を、ここで焼いて食べられます。 | You have no fish. You can grill here what you catch at the pier of Giko Seaside or from the rocks of Lighthouse Island.
おなかがぽかぽか。 | You feel nice and warm.
おなかが、ぽかぽか。 | You feel nice and warm.
、釣りで魚が早く食いつきます。 | : fish bite faster.
#cm*　#人におすそわけできる | $1 cm $2　Enough to share with $3
#人におすそわけできる | Enough to share with $1
切り身を串に | a fillet on a skewer
売ると、きょうは#ポイ | Sold today: $1 Poi
これまでの最高：* | Best so far: $1
焼く | Grill
なま | Raw
うすい焼き色 | Lightly colored
こんがり | Golden
濃い焼き色 | Dark
まっ黒 | Black
火のそばに立てました。じっくり待とう。 | It stands by the fire. Take your time.
じりじり……。中は、まだなま。 | Sizzling… Still raw inside.
色がついてきた。 | It is taking on color.
いい色！ いい匂い！ | What a color! What a smell!
こうばしい……。そろそろ焦げそう！ | Smells toasty… It will burn soon!
けむりがもくもく！ 焦げた！ | Smoke everywhere! It burned!
座布団がいっぱいです。空いたら座れます | All cushions are taken. Wait until one is free
火のまわりがいっぱいです | There is no room around the fire
いまは焼けませんでした | You could not grill it right now
中がまだなまだ。もう少し焼こう | Still raw inside. Give it a little longer
*は、わきに置きました | You put aside: $1
魚かごに戻しました | Back in your basket
火のそばの魚は、もうありませんでした | The fish by the fire was gone
はじめての極上！ | Your first perfect one!
こげると、おなかは温まりません。煙が増えたら、火からおろそう。 | Burnt fish does not warm you. Take it off when the smoke gets thicker.
まわりの人に、おすそわけを出しました。 | You offered some to the people around you.
もう1ぴき焼く | Grill another
おすそわけ | A share for you
いただきます | Yes, please
もう、なくなっていました | It was all gone
@の*をいただきます。ぽかぽかで、あと#分は釣りの調子がいい！ | You are eating $2 from $1. Nice and warm: fishing goes well for $3 more min!
えんりょする | No, thank you
@さんから | From $1
@ が *を分けてくれます | $1 shares with you: $2
@ が、おすそわけを食べました | $1 ate a share
火からはなれて見る | Step back from the fire
焼いている魚を見る | Look after the fish
裏がえしました。こっちの面も、じっくり。 | Turned. Take your time on this side too.
裏がえそう！ | Turn it!
火のほう | To the fire
うら | Back
裏がえす | Turn
おろして食べる | Take off and eat
みんなで分ける | Share with everybody
毒があるから、しろうとが焼いてはいけない | It is poisonous: not for amateurs to cook
きれいすぎて、焼く気になれない | Too pretty to grill
目が合った。焼くのはやめておこう | It looked at you. Better not
まっ黒こげ | Burnt to a crisp
極上の焼きかげん | Grilled to perfection
*の足の串焼き | $1 leg skewer
*の切り身の串焼き | $1 fillet skewer
*の串焼き | $1 skewer
あぶらがじゅわっと。頭から、しっぽまで | Juicy, from head to tail
身がふっくら。やっぱりアジはこれ | Plump and tender. This is how it should be
皮がぱりぱり。ごはんがほしい | Crispy skin. If only there were rice
白い身が、ほろりとほどける | The white flesh falls apart gently
見た目は派手でも、味はやさしい | Gaudy to look at, gentle in taste
ほおの身まで、おいしい | Good right up to the cheeks
ほくほくの白身。しみじみ、うまい | Flaky white flesh. Simply good
身がしまって、かむほど甘い | Firm, and sweeter with every bite
ひれのふちが、かりっと香ばしい | The edges of the fins are crisp and toasty
かむほど味がしみ出す | More taste with every bite
銀の皮がぷちっとはじけて、中はとろり | The silver skin pops, and it melts inside
しょうゆがほしくなる、いい匂い | Smells so good you want soy sauce
磯の香りが、ふわっと | A breath of the sea
皮がぱりっ、身はふわっ | Crisp skin, fluffy inside
なんてぜいたくな串焼き | What a luxurious skewer
めでたい味がする | Tastes like a celebration
あぶらが火に落ちて、いい音 | Fat drips into the fire with a lovely sound
一生に一度の味かもしれない | Perhaps a once-in-a-lifetime taste
おいしい | Delicious
こうばしくて、おいしい | Toasty and delicious
にがい……。でも、これも思い出 | Bitter… but a memory all the same
// ------------------------------------------------------------ crafts
小物工房 | Craft workshop
貝がらのブレスレット | Shell bracelet
編んだひもに、小さな貝をならべて | Small shells on a braided string
さくら貝のイヤリング | Cherry shell earrings
左右の色をそろえるのがコツ | The trick is to match the colors
流木の写真立て | Driftwood photo frame
流木を四角に組んで、ヒトデをひとつ | A square of driftwood and one starfish
貝の風鈴 | Shell wind chime
風が吹くと、からころ鳴る | Tinkles in the wind
ウニのからのランプ | Sea urchin lamp
小さな穴から、光がこぼれる | Light spills from the tiny holes
シーグラスのランプ | Sea glass lamp
重ねて貼ると、色がにじむ | Laid over each other, the colors run together
赤いしずくのペンダント | Red drop pendant
赤いシーグラスを主役に | Starring a piece of red sea glass
浮き玉のモビール | Glass float mobile
ゆらゆら回る、窓辺の海 | A sea for the window, slowly turning
作った小物が#こになりました。どこかのお店で売ってから、また作りましょう。 | You have $1 crafts. Sell some before you make more.
浜で拾ったものを持ってきてくれたら、道具とひもは自由に使っていいですよ | Bring what you found on the beach, and you may use the tools and string as you like
作った小物を見る（#こ） | See your crafts ($1)
★3なら、きょうは*で#ポイ | With ★3: $2 Poi at $1 today
作る | Make
材料が足りません | Not enough materials
材料を、白い影の上に重ねよう。向きは | Put the pieces onto the white shadows. Turn them with
で合わせます。 | .
できあがり | Done
ほかの小物にする | Make something else
左にまわす | Turn left
右にまわす | Turn right
もう少し合わせると、もっと良くなります。 | A little closer and it will be even better.
ぴったりです！ | A perfect fit!
いまの出来は | So far:
ぴったり！ | Perfect!
つぎの材料をどうぞ。 | Next piece, please.
向きと位置を、もう少しだけ合わせてみよう。 | Adjust the direction and the place a little more.
まわしたい材料を、先に選んでください | Choose the piece you want to turn first
いまは作れませんでした。少し待ってから、もう一度どうぞ | It could not be made right now. Please try again in a moment
できあがり！ | Done!
手づくりの味があります。 | It has a handmade charm.
きれいにできました。 | Nicely made.
お店にならべたいくらいの出来です！ | Good enough for a shop window!
きょうは、*で#ポイで買ってもらえます。 | $1 buys it for $2 Poi today.
もうひとつ作る | Make another
ほかの小物を見る | See other crafts
// ------------------------------------------------------------ shops
鏡で身支度 | Check yourself in the mirror
ボードを彩る | Paint a board
立ち読み | Browse a book
タオルを染める | Dye a towel
道を聞く | Ask the way
視力ゲーム | Eyesight game
試聴する | Listen to a record
ぜんまいを巻く | Wind the clock
記念撮影 | Take a souvenir photo
今夜の星を調べる | Look up tonight's stars
えさをあげる | Feed the fish
鉢を育てる | Grow a plant
花束を作る | Make a bouquet
絵はがきを作る | Make a postcard
灯台守のポケットには、小さな貝が一つ。耳に当てると、夜の港の音がします。 | The lighthouse keeper had a small shell in his pocket. Hold it to your ear and you hear the harbor at night.
波の間に、ときどきピアノの音。今夜は一つ、音が足りません。 | Between the waves, now and then, a piano. Tonight one note is missing.
灯台守は口笛で、最後の音を吹きました。海の向こうで誰かが手を振りました。 | The keeper whistled the last note. Across the sea, somebody waved.
手に持っているものを先にどうぞ | Finish what you are holding first
*、お待たせしました！ | Here you are: $1!
*、ごちそうさま！ | $1: that was good!
きょうはこのへんで | That's enough for today
だいぶ飲んでますね。次はお水にしておきましょう | You've had quite a few. Let's make the next one water
お水をもらう | Have some water
やめておく | No, thank you
* のメニュー | $1 ・ Menu
*のメニュー | $1 ・ Menu
メニュー | Menu
お酒 | Alcohol
お酒は二十歳になってから。 | In Japan, alcohol is for those aged 20 and over.
お酒のほか | Soft drinks & food
酔いざましに | To sober up
強さ # | Strength $1
大きさ | Size
具とつゆ | Onions & sauce
ギョク（生玉子） | Raw egg
並 | Regular
大盛り | Large
特盛り | Extra large
ねぎだく | Extra onions
つゆだく | Extra sauce
ねぎだくつゆだく | Extra onions and sauce
ギョク | raw egg
「*」 | “$1”
「*で」 | “$1, please”
* をたのむ | Order: $1
もなちゃと のカウンター | Mona Chat ・ Counter
ドリンク | Drinks
ケーキ | Cakes
注文したら、席に座ってゆっくりどうぞ。 | Once you have ordered, take a seat and enjoy.
お好きな一品をどうぞ。 | Choose whatever you like.
注文後は、手元のボタンでひと口ずつ。 | Then take it bite by bite with the button in front of you.
お店を手伝う | Help in the shop
注文をおぼえて渡す仕事。ポイがもらえるのは、きょうあと#回 | Remember the orders and hand them out. $1 more times with pay today
*を注文 | Order: $1
* を注文 | Order: $1
*で注文 | Order at $1
食べる | Eat
飲む | Drink
カチッ。奥の柱時計が動き始めた！ | Click. The clock in the back has started!
振り子を止めた | You stopped the pendulum
振り子を止める | Stop the pendulum
えさをあげる水槽を選んでね | Choose a tank to feed
*が水面に集まってきた！ | $1 come up to the surface!
和金 | Wakin
琉金 | Ryukin
出目金 | Telescope eyes
らんちゅう | Ranchu
更紗和金 | Sarasa wakin
『向こう岸のワルツ』 | “The Waltz from the Other Shore”
前の頁 | Previous page
次の頁 | Next page
本を閉じる | Close the book
本を返す | Put it back
右 | Right
左 | Left
上 | Up
下 | Down
輪の切れ目はどっち？ | Where is the gap in the ring?
全問正解！ | All correct!
惜しい！ 切れ目は* | So close! The gap was: $1
試聴台 | Listening station
自分だけに聞こえます。 | Only you can hear it.
土の中に種がひとつ | A seed in the soil
芽が出た！ | It has sprouted!
つぼみがついた | There is a bud
花が咲いた！ | It is in flower!
水をやる | Water it
日に当てる | Put it in the sun
霧を吹く | Spray it
飾る | Put it on show
好きな色を３本選んでね | Choose three colors you like
作り直す | Start over
包む | Wrap it
紅 | Crimson
黄 | Yellow
紫 | Purple
花束をリボンで包みました | The bouquet is tied with a ribbon
珊瑚 | Coral
砂浜 | Sand
青磁 | Celadon
藤色 | Wisteria
作っています… | Making it…
*のお手伝い | Helping at $1
お客さんとお盆 | Customer and tray
#人目 / 3 | Customer $1 / 3
おねがいします」 おぼえてね。 | please.” Remember it.
「*、おねがいします」 おぼえてね。 | “$1, please.” Remember it.
「*、おねがいします」 | “$1, please.”
*、おねがいします | $1, please
おぼえてね。 | Remember it.
おぼえた！ | Got it!
お盆にのせて、「わたす」を押してください。 | Put it on the tray and press "Serve".
お盆をからにする | Clear the tray
わたす | Serve
あれ、*って言ったんだけど…… | Hm, I said $1…
次のお客さん | Next customer
おしまい | Finish
3人中#人の注文が合っていました。 | $1 of 3 orders were right.
店の人「助かったよ、ありがとう！」 | Staff: “That was a great help, thank you!”
店の人「お疲れさま。また頼むね」 | Staff: “Well done. Come again.”
店の人「はじめはみんなそうだよ。またおいで」 | Staff: “Everybody starts like that. Come again.”
お店に戻る | Back to the shop
港の雑貨店 | Harbor General Store
地下街居酒屋名無し | Izakaya Nanashi
地下街バー774 | Bar 774
居酒屋名無し | Izakaya Nanashi
浜手ベーカリー | Hamate Bakery
モザイククレープ | Mosaic Crêpes
港のジェラート | Harbor Gelato
波止場スタンド | Wharf Stand
吉野家 | Yoshinoya
もなちゃと | Mona Chat
白波 | Shiranami
やきそば屋台 | Yakisoba stall
わたあめ屋台 | Cotton candy stall
たいやき屋台 | Taiyaki stall
じゃがバター屋台 | Buttered potato stall
かき氷屋台 | Shaved ice stall
たこやき屋台 | Takoyaki stall
冷やしきゅうり屋台 | Chilled cucumber stall
BARギコ下階 | Bar Giko, lower floor
// ------------------------------------------------------------ food and drink
レモンソーダ | Lemon soda
りんご | Apple
みかん | Mandarin
浅煎りブレンド | Light roast blend
深煎りミルク珈琲 | Dark roast with milk
蜂蜜カステラ | Honey castella
抹茶カステラ | Matcha castella
いちご大福 | Strawberry daifuku
三色だんご | Three-color dango
焼き鮭定食 | Grilled salmon set
親子丼 | Chicken and egg bowl
星空ソーダ | Starry sky soda
銀河プリン | Galaxy pudding
琥珀ジンジャー | Amber ginger
ショコラケーキ | Chocolate cake
ハンバーグ | Hamburg steak
エビフライ | Fried shrimp
はちみつレモン | Honey lemon
ミントレモン | Mint lemon
月見団子 | Moon-viewing dango
みたらし団子 | Mitarashi dango
ビー玉ラムネ | Marble ramune
いちごラムネ | Strawberry ramune
朝のおにぎり | Morning onigiri
湯上がり牛乳 | After-bath milk
きつねうどん | Kitsune udon
月見うどん | Tsukimi udon
天ぷらうどん | Tempura udon
ホットココア | Hot cocoa
深夜のトースト | Midnight toast
海色パフェ | Sea-blue parfait
クリームソーダ | Ice cream soda
お抹茶 | Matcha
桜もち | Sakura mochi
焼きたてどら焼き | Fresh dorayaki
栗どら焼き | Chestnut dorayaki
夕焼けスカッシュ | Sunset squash
オレンジタルト | Orange tart
ソースたこ焼き | Takoyaki with sauce
ねぎ塩たこ焼き | Takoyaki with leek and salt
季節のいちごタルト | Seasonal strawberry tart
波音ブレンド | Wave sound blend
いちごのかき氷 | Strawberry shaved ice
やきそば | Yakisoba
かき氷 | Shaved ice
塩バタートースト | Salted butter toast
はちみつ角カステラ | Honey castella cubes
いちごクレープ | Strawberry crêpe
チョコクレープ | Chocolate crêpe
ミルクジェラート | Milk gelato
果実のパルフェ | Fruit parfait
港のブレンド | Harbor blend
瀬戸内レモネード | Setouchi lemonade
牛丼 | Beef bowl
ねぎ玉牛丼 | Beef bowl with leek and egg
おにぎり | Onigiri
牛乳 | Milk
焼きおにぎり | Grilled onigiri
枝豆 | Edamame
ライムソーダ | Lime soda
港の夕焼け | Harbor sunset
レモンジンジャー | Lemon ginger
夜空ソーダ | Night sky soda
ギコスカッシュ | Giko squash
メロンクリーム | Melon cream
夜更けのミント | Late-night mint
ピーチフィズ | Peach fizz
ソースやきそば | Yakisoba with sauce
目玉焼きのせ | Yakisoba with a fried egg
白いわたあめ | White cotton candy
いちごわたあめ | Strawberry cotton candy
わたあめ | Cotton candy
つぶあん | Sweet red bean
カスタード | Custard
たいやき | Taiyaki
じゃがバター | Buttered potato
塩じゃがバター | Salted buttered potato
レモン | Lemon
メロン | Melon
ブルーハワイ | Blue Hawaii
ぶどう | Grape
いちご | Strawberry
たこやき | Takoyaki
ソースたこやき | Takoyaki with sauce
ねぎだこ | Takoyaki with leek
冷やしきゅうり | Chilled cucumber
チョコバナナ | Chocolate banana
冷やしきゅうり・チョコバナナ | Chilled cucumber & chocolate banana
冷えたラムネ | Cold ramune
生ビール | Draft beer
よく冷えたジョッキで | In an ice-cold mug
梅酒ロック | Plum wine on the rocks
丸い氷をひとつ | With one round ice cube
熱燗 | Hot sake
とっくりでどうぞ | Served in a flask
ハイボール | Highball
ウイスキーと炭酸、レモン | Whisky, soda, lemon
モヒート | Mojito
ラム、ミント、ライム | Rum, mint, lime
モスコミュール | Moscow Mule
ウォッカ、ジンジャー、ライム | Vodka, ginger, lime
テキーラ・サンライズ | Tequila Sunrise
テキーラ、オレンジ、ざくろ | Tequila, orange, pomegranate
オールドファッションド | Old Fashioned
ウイスキー、砂糖、ビターズ | Whisky, sugar, bitters
ドライ・マティーニ | Dry Martini
ジン、ベルモット、オリーブ | Gin, vermouth, olive
マルガリータ | Margarita
テキーラ、ライム、塩のふち | Tequila, lime, salted rim
ないしょの一杯 | A secret glass
何が入っているかは、ないしょ | What is in it stays a secret
お水 | Water
マターリメロンソーダ | Laid-back melon soda
バニラアイスとさくらんぼ | Vanilla ice cream and a cherry
殺伐レッドソーダ | Savage red soda
赤いベリーと、ぴりっとミント | Red berries and sharp mint
離席中のレモネード | Away-from-keyboard lemonade
もどるまで、氷がとけません | The ice will not melt until you are back
夜更かしぶどうソーダ | Up-too-late grape soda
ふわふわの泡をのせて | Topped with fluffy foam
吹き出しケーキ | Speech bubble cake
いちごクリーム。言いたいことは、たべてから | Strawberry cream. Say it after you have eaten
虹のロールケーキ | Rainbow roll cake
六色のクリームをくるくると | Six colors of cream, rolled up
OKチーズケーキ | OK cheesecake
四角くて、押したくなる | Square, and you want to press it
カーソルのレモンタルト | Cursor lemon tart
矢印がのっています | With an arrow on top
ポップコーン | Popcorn
キャラメルポップコーン | Caramel popcorn
コーラ | Cola
メロンソーダ | Melon soda
いちごソーダ | Strawberry soda
アイスコーヒー | Iced coffee
ポテトもり | French fries
酔いがさめた | You are sober again
ほろ酔い。からだがぽかぽかしてきた | A little tipsy. You feel nice and warm
酔いがまわってきた。足もとに気をつけて | It is going to your head. Mind your step
飲みすぎたみたい……。お水をもらおう | That was too much… Better get some water
しらふ | Sober
ほろ酔い | Tipsy
酔っている | Drunk
飲みすぎ | Too much
あと#分くらいでさめます。バーでお水を飲むと早くさめます。 | Sober again in about $1 min. Water at the bar helps.
酔ったときの画面の揺れ | Screen sway when tipsy
ふつう | Normal
ひかえめ | Slight
// ------------------------------------------------------------ outfit
リセット | Reset
ランダム | Random
保存 | Save
着せ替えを保存しました | Outfit saved
保存できないため、今回はこの姿で遊べます | It could not be saved, but you can play in it this time
帽子 | Hat
キャップ | Cap
麦わら帽子 | Straw hat
ニット帽 | Beanie
サンタ帽 | Santa hat
顔まわり | Face
丸めがね | Round glasses
サングラス | Sunglasses
ヘッドホン | Headphones
首もと | Neck
リボン | Ribbon
スカーフ | Neckerchief
服 | Clothes
エプロン | Apron
ベスト | Vest
体 | Body
元の色 | Original
白 | White
クリーム | Cream
桜 | Cherry pink
空 | Sky blue
藤 | Wisteria
線 | Lines
黒 | Black
こげ茶 | Dark brown
藍 | Indigo
深緑 | Dark green
ほっぺ | Cheeks
元のまま | Original
桃 | Peach
あんず | Apricot
ラベンダー | Lavender
小物の色 | Color of extras
朱 | Vermilion
海 | Sea blue
若葉 | Fresh green
山吹 | Golden yellow
すみれ | Violet
墨 | Ink black
// ------------------------------------------------------------ bank
しおかぜ銀行 | Shiokaze Bank
手持ち | In your purse
お預かり | In the bank
いま、銀行とつながっていません。少し待ってから、もう一度どうぞ | The bank cannot be reached right now. Please try again in a moment
いらっしゃいませ | Welcome
いらっしゃいませ。ご希望のお取引を押してください | Welcome. Please choose what you would like to do
お預け入れ | Deposit
お引き出し | Withdraw
通帳を見る | See your passbook
お預け入れですね。いくらになさいますか？ | A deposit. How much would you like to put in?
お引き出しですね。いくらになさいますか？ | A withdrawal. How much would you like to take out?
全部 | All
確認 | Check
*をお預かりします。よろしいですか？ | Deposit $1. Is that right?
*をお出しします。よろしいですか？ | Withdraw $1. Is that right?
#ポイをお預かりします。よろしいですか？ | Deposit $1 Poi. Is that right?
#ポイをお出しします。よろしいですか？ | Withdraw $1 Poi. Is that right?
後のお預かり * | In the bank afterwards: $1
預ける | Deposit
引き出す | Withdraw
申し訳ございません。いまのお取引は確かめられませんでした | We are sorry. This transaction could not be confirmed
お取引を確かめられませんでした。下の残高をごらんください | The transaction could not be confirmed. Please see the balance below
はじめにもどる | Back to the start
ありがとうございました | Thank you very much
ご利用明細 | Receipt
お預かり残高 | Balance
ご利用ありがとうございました | Thank you for using our bank
通帳でございます | Here is your passbook
入 | In
出 | Out
まだお取引はありません | No transactions yet
お取引 | Transaction
引き継ぎの合言葉 | Transfer password
合言葉のことですね。どうなさいますか？ | About your password. What would you like to do?
合言葉を作ると、別の端末でも同じおさいふをお使いになれます | With a password you can use the same purse on another device
この合言葉を知っている人は、だれでもこのおさいふを使えます。人には教えないでください。 | Anybody who knows this password can use this purse. Do not tell anybody.
合言葉は作ってありますが、この端末には控えがありません。わからなくなったときは、新しく作りなおせます。 | There is a password, but no copy on this device. If you have lost it, you can make a new one.
ポイ・メダル・お預かりが、そのまま別の端末でも使えます。ゲームの続きと最高記録は、端末ごとに残ります。 | Poi, medals and deposits are the same on the other device. Saved games and high scores stay on each device.
いま | Now
#台 | $1
の端末で、このおさいふを使っています。 | device(s) use this purse.
合言葉を写しとる | Copy the password
合言葉を作る | Make a password
新しい合言葉にする | New password
新しい合言葉にすると、前の合言葉は使えなくなります。もうつながっている端末は、そのまま使えます。 | With a new password the old one stops working. Devices already connected stay connected.
新しくする | Renew
ほかの端末を切り離す | Disconnect other devices
ほかの端末では、このおさいふを使えなくなります。合言葉も新しくなります。 | Other devices can no longer use this purse. The password changes too.
切り離す | Disconnect
別の端末の合言葉を入れる | Enter the password from another device
この端末の前のおさいふに戻す | Go back to this device's previous purse
いまのおさいふは、合言葉があればまた使えます。先に合言葉を書きとめておいてください。 | You can use the current purse again with its password. Write the password down first.
前のおさいふに戻す | Go back to the previous purse
前のおさいふに戻しました | Your previous purse is back
よろしいですか？ | Are you sure?
いまは合言葉を作れません | A password cannot be made right now
こちらが新しい合言葉です。書きとめておいてください | This is your new password. Please write it down
別の端末でこの銀行に来て、3番の窓口で「別の端末の合言葉を入れる」を選んでください。 | On the other device, come to this bank and choose "Enter the password from another device" at counter 3.
写しとる | Copy
合言葉を写しとりました。大事な所にしまってください | Password copied. Keep it in a safe place
写しとれませんでした。紙に書きとめてください | It could not be copied. Please write it down on paper
合言葉をこちらにお書きください | Please enter the password here
合言葉 | Password
つなぐと、この端末でも合言葉のおさいふを使います。いまこの端末にあるおさいふ（#ポイ・メダル #枚）は混ざらずに残り、あとで戻せます。 | This device will then use the purse of that password. The purse you have here now ($1 Poi, $2 medals) is kept apart, and you can go back to it later.
ことば・ことば・ことば・ことば・ことば | word・word・word・word・word
つなぐ | Connect
管理人さんでしたか。いつもありがとうございます | Oh, it is the keeper. Thank you as always
ポイは、使っても渡しても減りません。近くの人に贈るときは、左上の「ポイ」からどうぞ。 | Your Poi never run out. To give some to somebody nearby, use "Poi" at the top left.
いまはつなげられませんでした | It could not be connected right now
つながりました。こちらのおさいふをお使いください | Connected. You can use this purse now
はじめての方でも大丈夫ですよ | No problem if it is your first time
お預け入れ・お引き出し | Deposits & withdrawals
お引き出し・お預け入れ | Withdrawals & deposits
1番と2番の窓口か、ATMでどうぞ。ATMはコンビニにもあります。手数料はいただきません。 | At counters 1 and 2, or at the ATM. There is an ATM in the convenience store too. No fees.
別の端末で使うとき | On another device
3番の窓口で合言葉をお作りください。別の端末で入れると、同じおさいふが開きます。 | Make a password at counter 3. Enter it on the other device and the same purse opens.
2つの端末で同時に開いたとき | Open on two devices at once
あとから開いたほうで使えます。 | It works on the one opened last.
3番の窓口へ | To counter 3
3番窓口 通帳・合言葉 | Counter 3　Passbook & password
通帳と合言葉の窓口です | This is the counter for passbooks and passwords
1番窓口 お預け入れ | Counter 1　Deposits
2番窓口 お引き出し | Counter 2　Withdrawals
4番窓口 ご相談 | Counter 4　Questions
番号札は#番です。椅子にかけてお待ちください | Your number is $1. Please take a seat
番号札は #番です。椅子にかけてお待ちください | Your number is $1. Please take a seat
預け入れの窓口 | Deposit counter
引き出しの窓口 | Withdrawal counter
通帳・合言葉の窓口 | Passbook & password counter
ご相談の窓口 | Questions
番号札をとる | Take a number
預け入れ | Deposit
引き出し | Withdrawal
// ------------------------------------------------------------ festival stalls and shrine
くじ | Lottery
くじを引く | Draw a lot
もう一度引く | Draw again
*「*」が当たりました | $1: you won “$2”
*が当たりました | You won: $1
#等 | Prize $1
町いちばんの大きなぬいぐるみ | The biggest stuffed toy in town
赤いリボンの大箱 | Big box with a red ribbon
青いリボンの箱 | Box with a blue ribbon
組み立て灯台 | Lighthouse kit
緑のリボンの箱 | Box with a green ribbon
ねじまき船 | Wind-up boat
紙ふうせん | Paper balloon
けん玉 | Kendama
竹とんぼ | Bamboo-copter
スーパーボール | Bouncy ball
ビー玉 | Marble
シャボン玉 | Soap bubbles
おはじき | Glass counters
くまのぬいぐるみ | Teddy bear
うさぎの人形 | Rabbit doll
白い猫の人形 | White cat doll
キャラメル | Caramels
ボードゲーム | Board game
ハートの置物 | Heart ornament
結果はこの画面だけに出ます。 | Only you see the result.
射的 | Shooting gallery
射的で遊ぶ | Play the shooting gallery
コルク弾は5つ。ねらいが景品に重なったら撃ってください。 | You have five corks. Shoot when the sight is on a prize.
撃つ | Shoot
残り#発 | $1 left
残り #発 | $1 left
*を倒した！ | You knocked over: $1!
かすった。惜しい！ | It grazed it. So close!
はずれ。 | Missed.
景品：* | Prizes: $1
今回は景品なし。また挑戦してください。 | No prize this time. Please try again.
流れてくる玉を押すとすくえます。ポイの紙が破れるまで。 | Press a ball to scoop it up, until the paper of your scoop tears.
スーパーボールすくい | Bouncy ball scooping
スーパーボールすくいで遊ぶ | Scoop bouncy balls
全部すくいました！ | You scooped them all!
紙が破れました。すくえた数は#個。 | The paper tore. You scooped $1.
#個目をすくった！ | That makes $1!
水をすくった。紙が少し弱くなった。 | Only water. The paper is a little weaker now.
新しいポイで遊ぶ | Play with a new scoop
おみくじ | Fortune slip
大吉 | Great luck
風向きは追い風。思いついた散歩道へ。 | The wind is behind you. Take the path that comes to mind.
中吉 | Middling luck
寄り道がいちばんの近道になりそう。 | A detour may be the shortest way.
小吉 | Small luck
小さな良いことが、角をひとつ曲がった先に。 | Something small and good waits around the corner.
吉 | Luck
いつもの席で、いつもの話を。それが吉。 | Your usual seat, your usual talk. That is luck.
末吉 | Luck to come
ゆっくり温まる運勢。お茶でも飲んで待とう。 | Your fortune warms up slowly. Have some tea and wait.
凶 | Bad luck
これより下はなし。竹のそばに置いて帰ろう。 | It cannot get worse. Leave it by the bamboo and go home.
待ち人 | Person awaited
遅れて来る | Comes late
噴水の前で会える | You will meet at the fountain
猫が連れてくる | A cat brings them
もう隣にいる | Already beside you
失せ物 | Lost thing
ポケットの中 | In your pocket
砂浜にあり | On the beach
思い出したころ出る | Turns up when you remember it
高い所を探せ | Look somewhere high
旅 | Travel
海の方角よし | Towards the sea is good
路地裏に発見あり | A discovery in a back alley
船旅よし | A boat trip is good
近場がよし | Stay close by
食べ物 | Food
うどんが吉 | Udon brings luck
甘いもの吉 | Sweets bring luck
温かい飲み物吉 | Warm drinks bring luck
半分こが吉 | Sharing brings luck
手水舎 | Purification basin
ひしゃくの水で手を清めました | You cleansed your hands with water from the ladle
賽銭箱 | Offering box
少し間を空けてからお参りしましょう | Wait a little before you pray again
チャリン……ガラガラ。二礼二拍手一礼 | Clink… rattle. Two bows, two claps, one bow
おみくじを引く | Draw a fortune slip
手を清める | Cleanse your hands
お参りする | Pray
// ------------------------------------------------------------ hurdles, piano, jukebox, cinema
スタート | Start
ゴール | Finish
フライングです！ もう一度スタート位置へどうぞ | False start! Please go back to the line
ドン！ | Go!
よーい… | Set…
ゴール！#秒 | Finish! $1 s
全部ナイスジャンプ！ | All of them perfect jumps!
全部クリア！ | All cleared!
#台クリア | $1 cleared
自己ベスト | Personal best
ベストは#秒 | Best: $1 s
ナイス！ | Nice!
クリア | Cleared
おっと！ | Oops!
ハードルの手前で押す | Press just before the hurdle
ハードルの手前で押す（Space） | Press just before the hurdle (Space)
つぎの見せ場まで | Next highlight in
決めの和音 | The big chord
すてき！ | Lovely!
おしい！ | So close!
まだまだ… | Not yet…
輪が重なったら押す | Press when the rings meet
輪が重なったら押す（Space） | Press when the rings meet (Space)
きょうのチップは、もう3回もらいました | You have already received three tips today
ブラボー！ 完璧な演奏！ | Bravo! A perfect performance!
すてきな演奏でした！ | That was lovely!
聴いてくれて、ありがとう！ | Thank you for listening!
帽子に #ポイのチップ | A tip of $1 Poi in the hat
昼のギコシーサイド | Giko Seaside by Day
夕凪のギコシーサイド | Giko Seaside in the Evening Calm
夜のギコシーサイド | Giko Seaside by Night
ジュークボックス | Jukebox
音を止めています | Muted
準備中… | Getting ready…
音を出す | Sound on
音を止める | Sound off
街の音量が0になっています。設定で上げると聞こえます。 | The town volume is at 0. Turn it up in Settings.
お店にいるみんなに、同じ曲が流れます。 | Everybody in the shop hears the same song.
音を止めるのは自分だけです。屋上では小さく聞こえます。 | Sound off is only for you. On the roof it can be heard softly.
イワオに顔をおぼえられた | Iwao remembers your face now
……ほかに、聞きたいことは。 | …Anything else you want to ask?
席にもどる | Back to your seat
イワオに話しかける | Talk to Iwao
時刻に合わせる | Back in time
見るのをやめる | Stop watching
つながりが切れました。もうすぐ、つなぎ直します… | The connection was lost. Reconnecting shortly…
うまく再生できません。「時刻に合わせる」で、もう一度つなぎます | It does not play properly. Press "Back in time" to connect again
YouTubeを読み込んでいます… | Loading YouTube…
日本語字幕 | Japanese subtitles
画面の中の▶を押すと始まります | Press ▶ in the picture to start
画面の中の▶を押してください | Please press ▶ in the picture
止めているあいだも、映画は進みます | The film goes on while you pause
画面を広げてからどうぞ | Please make the window larger first
映画を見る 上映中 | Watch the film　Now showing
映画を見る | Watch a film
映画を見る *から | Watch a film　from $1
つぎは | Next
本日はお休みです | Closed today
本日の上映表 | Today's schedule
5つの部屋で同時に上映しています。作品は毎日替わります。 | Five rooms show films at the same time. The program changes every day.
上映中 | Now showing
入る | Enter
広告のあと、いまの場面から始まります | After the advertisement it goes on from the current scene
星の劇場 | Star Theater
#番 *へ | To screen $1: $2
#番 * | Screen $1: $2
感動・ドラマ | Touching stories & drama
オービット | Orbit
SF・冒険 | Science fiction & adventure
ソファシアター | Sofa Theater
コメディ | Comedy
名画座 ゆうなぎ | Yunagi Classics
日本の作品 | Japanese films
黒猫館 | Black Cat House
ホラー | Horror
せりふなし | No dialogue
せりふなし・@ | No dialogue ・ $1
せりふ少なめ・@ | Little dialogue ・ $1
日本語字幕・@ | Japanese subtitles ・ $1
日本語・@ | Japanese ・ $1
#分・せりふなし・@ | $1 min ・ No dialogue ・ $2
#分・せりふ少なめ・@ | $1 min ・ Little dialogue ・ $2
#分・日本語字幕・@ | $1 min ・ Japanese subtitles ・ $2
#分・日本語・@ | $1 min ・ Japanese ・ $2
せりふ少なめ | Little dialogue
日本語 | Japanese
// ------------------------------------------------------------ the photo studio and the camera
写真館の依頼 | Requests of the photo studio
街の写真がほしいというお客さんがいるんです。撮ってきてもらえませんか？ | Some customers want pictures of the town. Could you take them for us?
撮れたら、ここへ持ってきてくださいね。 | Bring them here when you have them.
きょうの注文は、これでぜんぶです。また明日どうぞ。 | That is all for today. Please come back tomorrow.
うん、写ってますね。お客さんに渡しておきます。 | Yes, it is all there. I'll pass it on to the customer.
いい写真ですね！ お客さんもよろこびます。 | A good picture! The customer will be pleased.
これはすばらしい！ 飾っておきたいくらいです。 | This is wonderful! I'd like to hang it up here.
きょうの注文を引き受ける（3件） | Accept today's requests (3)
助かります！ 撮影は、画面の下のカメラからどうぞ。 | That helps! Use the camera at the bottom of the screen.
撮りなおすと、もっと高くなります | A better picture pays more
最高の1枚！ | The best there is!
「街のアルバム」に、*が入りました。 | New in the "Town Album": $1.
街の景色が、ぜんぶそろいました！ | You have all the sights of the town!
写真館に渡した写真の、いちばんいい1枚が残ります。 | The best picture you handed in of each sight is kept.
街のアルバム # / # | Town Album $1 / $2
写真は、この端末にだけ保存されます。 | Pictures are stored only on this device.
*を撮る | Photograph: $1
ほか#枚 | $1 more
📷 *を撮る | 📷 Photograph: $1
📷 写真館へ持っていく | 📷 Take it to the photo studio
→ 写真館へ持っていく | → Take it to the photo studio
→ カメラで撮る | → Take it with the camera
〜#ポイ | up to $1 Poi
依頼の写真 | Requested picture
依頼の写真を撮る | Take a requested picture
自分も入る | Put me in
自分は出る | Leave me out
手前のものにかくれています | Something is in front of it
町のだれかも入れよう | Get a resident into the picture too
時刻を「*」にして撮ろう | Set the time to "$1"
うまく写りませんでした。もう一度撮ってみよう | That did not come out well. Try again
すばらしい写真！ | A wonderful picture!
写真館へ持っていこう | Take it to the photo studio
撮れた！ | Got it!
写真館へ持っていくか、撮りなおそう | Take it to the photo studio, or try a better one
前に撮った写真のほうが、よく撮れています | The one you took before is better
時計塔 | Clock tower
噴水 | Fountain
電波塔 | Radio tower
クラブのミラーボール | Mirror ball of the club
神社の鳥居 | Shrine gate
風車 | Windmill
灯台 | Lighthouse
ギコ学校 | Giko School
はねっこ橋 | Hanekko Bridge
ギコモザイク | Giko Mosaic
南通りのアーチ | South Street arch
高台・桟橋・灯台の島から | From the hill, the pier or Lighthouse Island
ギコシーサイドのどこからでも | From anywhere at Giko Seaside
噴水広場の南がわから | From the south side of Fountain Square
広場のまわりから | From around the square
西の商店街や、高台から | From the Western Arcade or the hill
噴水広場や、レコード屋の前から | From Fountain Square or in front of the record shop
鰻道の先、参道から | From the shrine path beyond Eel Lane
小川の草の丘から | From the grassy hill by the brook
校門の前や、校庭から | From the school gate or the yard
ギコシーサイドの海岸通りから | From the shore road of Giko Seaside
海がわのデッキや、桟橋から | From the deck towards the sea or the pier
西の商店街の南の抜け道から | From the southern passage of the Western Arcade
夕方の色で | In evening colors
夜の明かりで | With the lights of the night
だれかと一緒に | Together with somebody
近すぎます | Too close
遠すぎます | Too far away
全体を入れよう | Get all of it in
もっと大きく写そう（近づくか、拡大） | Make it bigger (go closer or zoom in)
まん中か、三分の一の線に合わせよう | Place it in the middle or on a line of thirds
いい構図！ | A good composition!
カメラ | Camera
ポーズ | Pose
保存設定 | Saving
ドラッグで回転、2本指で移動・拡大 | Drag to turn, two fingers to move and zoom
画角 | Angle of view
距離 | Distance
左右 | Left / right
高さ | Height
元の構図に戻す | Reset the view
被写体 | Subject
この人を中心にする | Center on this person
そのまま | As it is
表情 | Expression
自然 | Natural
にっこり | Smile
目を閉じる | Eyes closed
吹き出し | Speech bubble
はい、チーズ！ | Say cheese!
またね！ | See you!
わーい！ | Yay!
〜 休憩中 〜 | ~ Taking a break ~
カメラ目線 | Look at the camera
ポーズと吹き出しは自分の画面だけに映ります。 | Pose and bubble show only on your own screen.
高解像度 | High resolution
名前プレート | Name tags
街のUIを表示 | Show the town's controls
ロゴ | Logo
日付 | Date
場所 | Place
PNGにはチャットや配信画面、操作ボタンは写りません。 | Chat, streams and buttons do not appear in the PNG.
自分・@ | Me ・ $1
プレイヤー・@ | Player ・ $1
撮影できませんでした。高解像度をオフにしてお試しください。 | The picture could not be taken. Try with high resolution off.
PNG画像を作成しました | PNG picture saved
// ------------------------------------------------------------ records on the radio
レコードを読み込んでいます… | Loading the record…
YouTube 共同視聴 | Watch YouTube together
YouTubeに接続できませんでした。 | YouTube could not be reached.
● レコード放送中 参加する | ● A record is on the air　Join
● YouTube 放送中 参加する | ● YouTube is on the air　Join
▶ YouTubeで選曲 | ▶ Choose on YouTube
接続待ち | Waiting for a connection
放送中 | On the air
共同視聴 | Watching together
放送を終了 | End the broadcast
抜ける | Leave
別の人が放送を始めました。 | Somebody else has started a broadcast.
通常の動画を選んでください。 | Please choose a normal video.
数秒待ってから選曲してください。 | Please wait a few seconds before choosing.
新しい曲が届きました。 | A new song has come in.
放送が終わりました。 | The broadcast has ended.
局内で放送中です。 | On the air in the station.
局内に共有中。放送の時計は一時停止中も進みます。 | Shared in the station. The broadcast goes on while you pause.
参加すると放送中の位置から再生します。 | Join to hear it from where it is now.
ラヂヲ局で「@」を放送中です | The radio station is playing “$1”
ラヂヲ局に接続中… | Connecting to the radio station…
ラヂヲ局に接続できません。閉じてもう一度お試しください。 | The radio station cannot be reached. Close this and try again.
接続が切れました。再接続中… | The connection was lost. Reconnecting…
満員です。時間をおいて開き直してください。 | It is full. Please open it again later.
接続できません。閉じてもう一度お試しください。 | No connection. Close this and try again.
放送位置に合わせました。 | Back in time with the broadcast.
再生が終わりました。 | It has finished.
もう一度再生してください。 | Please press play again.
同じ曲を聴いています。 | Listening to the same song.
放送を開始しています… | Starting the broadcast…
画面を広げてから再生してください。 | Please make the window larger before playing.
再生画面を開けませんでした。もう一度お試しください。 | The player could not be opened. Please try again.
動画内の▶を押すと再生します。 | Press ▶ in the video to play.
動画内の▶を押して再生してください。 | Please press ▶ in the video to play.
埋め込みが許可されていない動画です。 | This video may not be shown on other pages.
この動画は再生できません。YouTube エラー # | This video cannot be played. YouTube error $1
一時停止中も放送は進みます。 | The broadcast goes on while you pause.
同じ曲を視聴中です。 | Watching the same video.
局内に共有中です。 | Shared in the station.
ライブ配信には対応していません。 | Live streams are not supported.
再生できる通常動画を選んでください。 | Please choose a normal video that can be played.
放送が終わると選曲できます。 | You can choose a song when the broadcast has ended.
YouTubeの動画URLを1つ入力してください。 | Please enter the URL of one YouTube video.
再開するときは「放送に合わせる」を押してください。 | Press "Join the broadcast" to go on.
自動再生が制限されています。再生ボタンを押してください。 | Automatic playback is blocked. Please press play.
曲の読み込みがタイムアウトしました。通信を確認してください。 | The song took too long to load. Please check your connection.
通信が途切れました。曲をもう一度再生してください。 | The connection was interrupted. Please play the song again.
曲ファイルをデコードできません。別の曲を試してください。 | This song cannot be decoded. Please try another.
曲ファイルを読み込めません。別の曲を試してください。 | This song cannot be loaded. Please try another.
再生が中断されました。もう一度再生してください。 | Playback was interrupted. Please play it again.
自動再生が制限されています。画面をタップするか、キーを押してください。 | Automatic playback is blocked. Tap the screen or press a key.
音源を準備中 | Loading samples
音源を再読込待ち | Waiting to load samples again
// ------------------------------------------------------------ streaming, chat, notices
マイクとカメラの使用が許可されていません。アドレスバー左のサイト設定で許可し、ページを再読み込みしてください。 | Microphone and camera are not allowed. Allow them in the site settings left of the address bar and reload the page.
マイクの使用が許可されていません。アドレスバー左のサイト設定で許可し、ページを再読み込みしてください。 | The microphone is not allowed. Allow it in the site settings left of the address bar and reload the page.
カメラまたはマイクが見つかりません。両方の接続を確認してください。 | No camera or microphone was found. Please check both.
音声だけなら「音声配信開始」を押してください。 | For sound only, press "Start audio stream".
マイクが見つかりません。接続と端末の入力設定を確認してください。 | No microphone was found. Please check the connection and the input settings of your device.
マイクとカメラを起動できません。使用中のアプリを閉じ、ブラウザの入力機器を確認してください。 | Microphone and camera cannot be started. Close other apps that use them and check the input devices of your browser.
マイクを起動できません。使用中のアプリを閉じ、ブラウザの入力機器を確認してください。 | The microphone cannot be started. Close other apps that use it and check the input devices of your browser.
マイク機器が配信の設定に対応していません。別の入力機器を選んでください。 | This microphone does not support streaming. Please choose another input device.
機器が配信の設定に対応していません。別の入力機器を選んでください。 | This device does not support streaming. Please choose another input device.
マイクの取得に失敗しました。ブラウザと端末の権限を確認してください。 | The microphone could not be used. Please check the permissions of your browser and device.
マイクとカメラの取得に失敗しました。ブラウザと端末の権限を確認してください。 | Microphone and camera could not be used. Please check the permissions of your browser and device.
不明 | unknown
再接続中 | Reconnecting
中継接続 | Relay
直接接続 | Direct
中継準備中（最長約2分） | Preparing the relay (up to about 2 min)
近くの配信映像 | Stream nearby
聞こえる範囲：* | Heard in: $1
#/#人視聴 | $1/$2 listening
自動受信中・* | Receiving automatically: $1
浜 | Beach
ホテルのまわり | Hotel grounds
位置を同期中です。少し待ってお試しください | Your position is being updated. Please try again in a moment
接続が集中しています。しばらく待ってください | There are many connections right now. Please wait a while
直接接続と中継接続に失敗しました | Both the direct and the relay connection failed
直接接続できず、無料中継は未設定です | No direct connection, and the free relay is not set up
無料中継の利用状況を確認できません | The use of the free relay cannot be checked
無料中継の認証に失敗しました | The free relay refused the connection
無料中継の一時認証を取得できません | No pass for the free relay could be obtained
無料中継の有効期限を確認できません | The pass for the free relay cannot be checked
無料中継の上限を確認できません | The limit of the free relay cannot be checked
無料枠の保護のため中継を停止しました | The relay was stopped to stay within the free limits
中継が満員です | The relay is full
中継の有効期限が切れました。再受信できます | The relay has expired. You can receive the stream again
通信形式が一致しません。ページを更新してください | The versions do not match. Please reload the page
WebRTCに対応していません | WebRTC is not supported
接続時間切れ | The connection timed out
通信が途切れました | The connection was interrupted
経路を確立できません | No route could be found
接続の準備に失敗しました | The connection could not be prepared
配信には HTTPS とカメラ・マイクに対応したブラウザが必要です | Streaming needs HTTPS and a browser that supports microphones
カメラとマイクの許可を確認中… | Checking permissions…
マイクの許可を確認中… | Checking permission for the microphone…
入力が停止したため配信を終了しました | The input stopped, so the stream has ended
配信サーバーから応答がありません | The streaming server does not answer
マイクを切りました | Microphone off
改行なしで#文字以内にしてください | Up to $1 characters, without line breaks
#文字以内にしてください | Up to $1 characters, please
URL・連絡先・個人情報は書けません | No URLs, contact details or personal information, please
言葉を見直してください | Please check your wording
種類を選んでください | Please choose a kind
ひとこと | A word
配信予定 | Stream plans
イベント | Event
対局募集 | Looking for a game
街 の 伝 言 板 | TOWN NOTICE BOARD
一人用では投稿できません。街に接続してください。 | Connect to the town to post.
すべての場所の予定と募集 | Plans and invitations from everywhere
#枚 すべての場所の予定と募集 | $1　Plans and invitations from everywhere
まだ伝言はありません。 | No notes yet.
予定はまだありません。場所を選ぶと伝言を貼れます。 | No plans yet. Choose a place to post a note.
@ に掲載（日本時間）・ 残り#時間 | Posted $1 (Japan time) ・ $2 h left
@ に掲載（日本時間）・ 残り#分 | Posted $1 (Japan time) ・ $2 min left
伝言の種類 | Kind of note
伝言 | Note
伝言を貼りました | Note posted
通報して非表示にしました | Reported and hidden
伝言を取り下げました | Note taken down
この伝言を通報して非表示にしますか？ | Report this note and hide it?
あなたの書きこみ | Yours
書き直しあり | edited
この書きこみは消されました | This has been deleted
いったん退室して、入室画面でニックネームを変更しますか？ | Leave and change your nickname on the entry screen?
街を出て入室画面に戻りますか？ | Leave the town and go back to the entry screen?
配信・受信とチャット接続は終了します。 | Streams and chat will be disconnected.
いったん退室して、入室画面でニックネームを変更しますか？ 配信・受信とチャット接続は終了します。 | Leave and change your nickname on the entry screen? Streams and chat will be disconnected.
ここにいる人 | People here
参加者 | People in town
お店の中 | inside a shop
@ と会話中 × | Talking with $1　×
@ が考え中です。待つかキャンセルしてください。 | $1 is thinking. Please wait or cancel.
手動（自分の画面だけ） | By hand (only on your screen)
取得中… | loading…
昼間 | Day
夜間 | Night
。自動で再試行します。 | . Trying again automatically.
下の選択で手動に切り替えられます。 | Choose below to set it by hand.
// ------------------------------------------------------------ drawing in the lounge
くろ | Black
あか | Red
だいだい | Orange
きいろ | Yellow
みどり | Green
あお | Blue
むらさき | Purple
もも | Pink
消しゴム | Eraser
ほそい | Thin
ふとい | Thick
いま画面に出ている絵 #枚 | $1 pictures on the screen
いま画面に出ている絵 | Pictures on the screen now
いま画面に出ている絵はありません | There are no pictures on the screen now
通報して隠す | Report and hide
この絵を通報して、画面から隠しますか？ | Report this picture and hide it from the screen?
もなちゃとの画面にお絵描き | Draw on the Mona Chat screen
お絵描きの紙 | Drawing paper
のこりのインク | Ink left
ひとつ戻す | Undo
ぜんぶ消す | Clear all
画面に出す | Put it on the screen
絵は同じ部屋の人に見えます。1人1枚、20分で消えます。 | People in this room can see it. One per person, gone after 20 minutes.
いまは街につながっていないので、自分の画面にだけ出ます。 | You are not connected, so only you can see it.
インクを使いきりました。 | You have used up your ink.
送っています… | Sending…
画面に出しました！ | It is on the screen!
@さんの絵が画面に出ました | A picture by $1 is on the screen
// ------------------------------------------------------------ farmhouse, studio, cameras
GIKONET BBSを見る | Read GIKONET BBS
ハッキングする | Start hacking
監視カメラを見る | Watch the town cameras
レトロゲームで遊ぶ | Play retro games
はしごでバーへ降りる | Down the ladder to the bar
はしごでバーへ上がる | Up the ladder to the bar
レーン 位置について… 走り出したら、ハードルの手前でジャンプ！ | Lane: on your marks… Once you are running, jump just before each hurdle!
#レーン 位置について… 走り出したら、ハードルの手前でジャンプ！ | Lane $1: on your marks…　Once you are running, jump just before each hurdle!
海中さんぽ | A walk under the sea
蓄音機をとめました | The gramophone has stopped
レコードが回りはじめました | The record is turning
囲炉裏 へ降りる | Down to the hearth
はしごで屋根の上へ | Up the ladder to the roof
はしごを降りる | Down the ladder
蓄音機をかける | Play the gramophone
縁側 | Veranda
夕日ごよみ | Sunset calendar
春 かすみ | Spring: haze
夏 入道雲 | Summer: thunderheads
秋 いわし雲 | Autumn: mackerel sky
冬 むらさき | Winter: purple
自動 | Auto
前のカメラ | Previous camera
次のカメラ | Next camera
北の通り | North Street
南の通り | South Street
クラブ前 | In front of the club
ベンチ | Bench
カジノへ | To the casino
*の席につく | Sit down at the table: $1
*の椅子 | Chair: $1
#番レーンで投げる | Bowl on lane $1
「靴もボールも無料です。あいているレーンの、ボールの台の前へどうぞ」 | “Shoes and balls are free. Please go to the ball stand of any free lane.”
小物を作る | Make crafts
// ------------------------------------------------------------ the hotel by the sea
ギコシーサイドホテル | Giko Seaside Hotel
ギコシーサイドホテル 1階 | Giko Seaside Hotel: ground floor
ギコシーサイドホテル テラスの扉 | Giko Seaside Hotel: terrace door
ギコシーサイドホテル 庭の扉 | Giko Seaside Hotel: garden door
202 船長室 | 202 Captain's Cabin
204 海辺の和室 | 204 Seaside Tatami Room
301 絵かきの部屋 | 301 Painter's Room
501 夕なぎスイート | 501 Evening Calm Suite
作り付けの寝台と海図の机。濃い木と紺の部屋。 | A built-in berth and a chart table, in dark wood and navy.
窓に沿って曲がる縁側と、藍のこたつ。 | A veranda that curves along the windows, and an indigo kotatsu.
大きな格子の窓と、描きかけの浜の絵。 | A great latticed window and an unfinished painting of the beach.
2部屋ぶんの広さ。居間、寝室、テラスの丸い湯。 | As large as two rooms: living room, bedroom and a round bath on the terrace.
部屋の鍵を受け取る | Get a room key
部屋の鍵 | Room keys
どのお部屋も無料です。鍵を受け取ると、エレベーターで先頭に出ます。 | Every room is free. The room whose key you take comes first in the elevator.
鍵を返す | Return the key
鍵を返しました | Key returned
*の鍵を受け取りました | You have the key to $1
エレベーター | Elevator
エレベーターへ | To the elevator
1階へ降りる | Down to the ground floor
#階 | Floor $1
ロビー | Lobby
受付・レストラン・バー・庭 | Reception, restaurant, bar, garden
ほかのお部屋は、いま準備中です | The other rooms are still being prepared
灯りを消す | Turn off the lights
灯りをつける | Turn on the lights
寝台の幕を閉める | Close the berth curtain
寝台の幕を開ける | Open the berth curtain
障子を閉める | Close the paper doors
障子を開ける | Open the paper doors
船長の椅子 | Captain's chair
窓辺の長いす | Window bench
寝いす | Lounger
寝床 | Futon
ベッド | Bed
こたつ | Kotatsu
縁側のいす | Veranda chair
丸いいす | Round chair
画架のいす | Stool at the easel
まるいソファー | Curved sofa
食卓のいす | Dining chair
専用の湯 | Private bath
ホテルの中へ | Into the hotel
テラスに出る | Go out to the terrace
庭とプールに出る | Go out to the garden and the pool
プールに入る | Get into the pool
プールから上がる | Get out of the pool
タップ・矢印で泳ぐ | Swim by tapping or with the arrows
浮き輪でぷかぷか | Floating in a swim ring
ボードは海で使ってください | Please use the surfboard in the sea
エレベーターを呼ぶ | Call the elevator
ホテルのレストラン | Hotel Restaurant
ホテルのバー | Hotel Bar
薪窯のマルゲリータ | Wood-fired Margherita
牛ほほ肉の赤ワイン煮 | Beef cheeks in red wine
海老の香草パン粉焼き | Shrimp in herb crumbs
レモンのタルト | Lemon tart
食後の珈琲 | After-dinner coffee
夕なぎのソーダ | Evening Calm Soda
ミントレモネード | Mint lemonade
チョコレートケーキ | Chocolate cake
マルガリータ | Margarita
テキーラ、ライム、塩のふち | Tequila, lime, a rim of salt
テキーラ・サンライズ | Tequila Sunrise
テキーラ、オレンジ、ざくろ | Tequila, orange, pomegranate
オールドファッションド | Old Fashioned
ウイスキー、砂糖、ビターズ | Whiskey, sugar, bitters
しおり | Shiori
ルカ | Luca
マルコ | Marco
レイ | Rei
トーマ | Toma
いらっしゃいませ。お食事は左手のレストラン、お酒は奥のバーへどうぞ。お部屋の鍵は、こちらでお渡しいたします。 | Welcome. The restaurant is on your left, and the bar is at the far end. I have the keys to the rooms right here.
お好きなお席へどうぞ。窓の外は、夕方がいちばんきれいですよ。 | Please take any seat you like. The view from the window is at its best in the evening.
薪の火は、ごきげんをうかがいながら使うんですよ。ピッツァ、いま焼けます。 | A wood fire has moods, and you have to humor it. The pizza will be ready in a moment.
こんばんは。暖炉のそばも、カウンターも、夜どおし開いています。 | Good evening. The fireside and the counter are open all night long.
ギコシーサイドホテルへようこそ。回転扉の中がロビー、奥がレストランとバーでございます。 | Welcome to the Giko Seaside Hotel. The lobby is through the revolving door, with the restaurant and the bar beyond it.
ソファー | Sofa
窓辺のいす | Window seat
丸いボックス席 | Round booth
ひじかけいす | Armchair
火のそばのソファー | Sofa by the fire
カウンター席 | Counter seat
バーの席 | Bar seat
// ------------------------------------------------------------ the room of the keeper, for those who may come in
管理人の部屋 | The keeper's room
この行は、入ってよい人にだけ見えています | Only those who may come in can see this line
部屋の用意をしています… | Getting the room ready…
部屋を読み込めませんでした。電波のよい所で、もう一度どうぞ | The room could not be loaded. Please try again where the signal is better
部屋に入れませんでした | You could not get into the room
いま部屋がいっぱいです。あとでもう一度どうぞ | The room is full right now. Please try again later
いま、街につながっていません | You are not connected to the town right now
街へ戻る | Back to the town
街に戻りました | You are back in the town
ロフトへ上がる | Up to the loft
下へ降りる | Down the stairs
管理人の椅子 | Keeper's chair
管理人の椅子に座る | Sit in the keeper's chair
いまは姿を隠しています。行き先を選ぶと、部屋を出て、街のみんなに姿が見えるようになります。 | You are out of sight now. Choose a place, and you leave the room and everybody in town can see you again.
姿を隠しています。街の会話は読むだけです | You are out of sight. You can only read what the town says
ここから先は、街の会話を読むだけです。 | From here on you can only read what the town says.
@ が部屋に入りました | $1 came into the room
@ が部屋を出ました | $1 left the room
別の画面で同じ部屋を開いたので、ここの接続を切りました。 | The same room was opened on another screen, so this one was disconnected.
この部屋では、ポイの手渡しはできません | Poi cannot be handed over in this room
この部屋からは書けません。街に戻ってからどうぞ | You cannot write from this room. Please go back to the town first
管理人のPC | The keeper's computer
管理人のPCを使う | Use the keeper's computer
招待した人も、あなたも、この部屋にいるあいだは街の人から見えません。 | While you are in this room, neither you nor those you invite can be seen from the town.
部屋に招待する | Invite somebody
任命した人 | People you appointed
新しく任命する | Appoint somebody
部屋にいます | In the room
接続が切れています | Connection lost
残り #分 | $1 min left
終わりにする | End it
招待 | Invite
いま、街にはほかの人がいません。 | There is nobody else in town right now.
任命ずみ | Appointed
合言葉を渡したあと、まだ使われていません | The password has not been used yet
まだいません。合言葉を渡した人だけが、あなたと同じように部屋に入れます。 | Nobody yet. Only those you give a password to can come into the room as you do.
を、どのくらい招待しますか？ | : invite for how long?
相手が受けたときから数えます。招待された人は、部屋と窓の景色を楽しめますが、PCは使えません。途中で終わりにすることもできます。 | It counts from the moment they accept. Guests can enjoy the room and the view, but cannot use the computer. You can end it at any time.
だれに渡しますか | Who is it for?
名前（12文字まで。あなた用の控え） | Name (up to 12 letters, for your own notes)
任命した人は、あなたと同じように姿を見せずに部屋へ入り、人を招待できます。合言葉を出したり取り消したりできるのは、あなただけです。 | Whoever you appoint can come into the room unseen as you do, and invite people. Only you can give out passwords and take them back.
合言葉ができました | The password is ready
に渡す合言葉 | : their password
1人・1回だけ使えます | Works once, for one person
この合言葉を、本人だけに伝えます。 | Tell this password to that person only.
本人が、しおかぜ銀行の3番窓口で「合言葉」→「別の端末の合言葉を入れる」に入れます。 | At counter 3 of Shiokaze Bank they choose "Password", then "Enter the password from another device".
本人のルーラのいちばん上に「管理人の部屋」が出ます。 | "The keeper's room" then appears at the top of their list of places.
合言葉を写しとりました | Password copied
写しとれませんでした。書きとめてください | It could not be copied. Please write it down
この画面を閉じると、合言葉はもう見られません。なくしたときは、取り消して作り直してください。 | Once you close this, the password cannot be seen again. If it is lost, take it back and make a new one.
任命を取り消しますか？ | Take the appointment back?
の任命 | : their appointment
取り消すと、次から部屋に入れません。いま部屋にいるときは、すぐ街に戻ります。 | They can no longer come into the room. If they are in it now, they go back to the town at once.
管理人の部屋に招待されています | You are invited to the keeper's room
#分のあいだ、街の上にある部屋で過ごせます。 | For $1 minutes you can stay in a room high above the town.
部屋にいるあいだ、街の人からは、あなたが街を出たように見えます。時間が来ると、街に戻ります。 | While you are there, it looks to the town as if you had left. When the time is up, you go back to the town.
受ける | Accept
時間が来ると、街に戻ります。先に戻ることもできます。戻ると、この招待は終わります。 | When the time is up, you go back to the town. You can also go earlier; that ends the invitation.
もう少しいる | Stay a little longer
招待は取りやめになりました | The invitation was withdrawn
@ は、招待を受けませんでした | $1 did not accept the invitation
時間になったので、街に戻りました | Time is up. You are back in the town
招待が終わったので、街に戻りました | The invitation has ended. You are back in the town
任命が取り消されたので、街に戻りました | Your appointment was taken back. You are back in the town
合言葉を出せるのは、管理人だけです | Only the keeper can give out passwords
だれに渡す合言葉か、12文字までで書いてください | Please write who the password is for, in up to 12 letters
任命できるのは#人までです | You can appoint up to $1 people
その人は、いま街にいません | That person is not in town right now
この人の返事を待っています | Still waiting for their answer
一度に招待できるのは#人までです | You can invite up to $1 people at a time
いまは招待できません | You cannot invite anybody right now
いまは保存できません。すこし待ってください | It cannot be saved right now. Please wait a moment
このおさいふは、もう任命されています | This purse has already been appointed
これは、ほかの人に渡すための合言葉です | This password is meant for somebody else
管理人さんから、お話をうかがっております。お待ちしていました | The keeper has told us about you. We have been expecting you
このおさいふで、管理人の部屋に入れるようになりました。「ルーラ」のいちばん上からどうぞ。ルーラのその行は、あなたの画面にだけ出ます。 | This purse now lets you into the keeper's room. It is at the top of the list of places, and only you can see that line.
おさいふの中身は、そのままです。この合言葉は、もう使えません。 | What is in your purse stays as it is. This password no longer works.
街にいる人 #人 | In town: $1
さっきまでいた人 | Just left
1時間だけ覚えています。 | They are remembered for one hour only.
#分前に退出 | Left $1 min ago
#時間前に退出 | Left $1 h ago
入室から #分 | here for $1 min
入室から #時間 | here for $1 h
入室から #日 | here for $1 d
場所を確認しています | Finding out where
名前か場所でさがす | Search by name or place
見つかりませんでした。 | Nobody found.
いまは街にいません | Not in town now
ミュート | Mute
ミュート中 | Muted
確認待ち | To be checked
配信中 | On the air
街にいます | In town
制限中 | Stopped
招待・任命 | Invite & appoint
人 | People
通報 | Reports
記録 | Record
退出 | Send out
解除 | Lift
解除するまで | Until lifted
#日 | $1 d
あと#時間 | $1 h left
あと#日 | $1 d left
通報された発言 | The reported message
送ろうとした発言 | What they wanted to say
BANした人と同じ回線です： | Same line to the internet as somebody banned:
家族や、同じ携帯会社の別の人かもしれません。発言は、まだだれにも届いていません。 | It may be a relative, or somebody else with the same phone company. Nobody has received what they said yet.
発言を許可する | Let them speak
ミュート中です。解除するまで続きます。 | Muted until you lift it.
ミュート中です。あと#分で終わります。 | Muted for $1 more min.
ミュート中です。あと#時間で終わります。 | Muted for $1 more h.
ミュート中です。あと#日で終わります。 | Muted for $1 more d.
ミュートする | Mute
を、ミュートしますか？ | : mute?
チャット・伝言板・絵・配信が使えなくなります。歩いたり遊んだりはできます。本人にも知らせます。 | No chat, notice boards, drawings or streams. They can still walk about and play. They are told so.
退出させる | Send out
を、退出させますか？ | : send out?
すぐに街の外へ出します。1分たつと、また入れます。 | They leave the town at once, and can come back after one minute.
BANする | Ban
を、BANしますか？ | : ban?
すぐに街の外へ出し、期間が終わるまで入れません。名前を変えても、同じ端末か同じおさいふなら入れません。同じ回線から来た別の人は、発言だけ確認待ちになります。 | They leave the town at once and cannot come in until the time is over, not even under another name, with the same device or the same purse. Others on the same line can come in, but what they say waits for you.
メモ（本人には見えません） | Note (they cannot see it)
なくてもかまいません | Optional
通報は24時間で消えます。 | Reports disappear after 24 hours.
「管理人へ」を開く | Open "To the keeper"
伝言板 | Notice board
もなちゃとの絵 | Drawing at Mona Chat
（絵） | (a drawing)
通報した人： | Reported by:
片づける | Clear away
この人を選ぶ | Select this person
通報はありません。 | No reports.
止めている人はいません。 | Nobody is stopped.
新しい順に300件まで残ります。消すことはできません。 | Newest first, up to 300 lines. They cannot be erased.
まだ記録はありません。 | Nothing has been recorded yet.
ミュートを解除 | Unmuted
BANを解除 | Ban lifted
発言を許可 | Allowed to speak
通報を片づけ | Report cleared
合言葉を作成 | Password made
合言葉を使用 | Password used
任命を取り消し | Appointment ended
招待を終了 | Invitation ended
「管理人へ」に返事 | Answered a note
「管理人へ」の返事を消去 | Answer taken back
「管理人へ」を削除 | Note deleted
絵を削除 | Drawing deleted
通報 #件 | Reports: $1
確認待ち #人 | To check: $1
通報が #件あります。机のPCで見られます | Reports: $1. See the computer on the desk
@ が通報されました | $1 was reported
@ の発言を止めて、確認を待っています | What $1 says is waiting for you
@ が「管理人へ」に書きました | $1 wrote to the keeper
いま、管理人が発言を止めています。 | The keeper has muted you.
いま、管理人が発言を止めています。あと#分で話せるようになります | The keeper has muted you. You can talk again in $1 min
いま、管理人が発言を止めています。あと#時間で話せるようになります | The keeper has muted you. You can talk again in $1 h
いま、管理人が発言を止めています。あと#日で話せるようになります | The keeper has muted you. You can talk again in $1 d
また話せるようになりました | You can talk again
発言は、管理人の確認待ちです。確認がすむと話せるようになります | The keeper has to look at what you say first. After that you can talk
確認がすみました。話せるようになりました | All is well. You can talk now
管理人が、あなたを退出させました。1分たつと、また入れます。 | The keeper has sent you out. You can come back after one minute.
管理人が、あなたの入室を止めています。 | The keeper does not let you in.
管理人が、あなたの入室を止めています。あと#分で入れます。 | The keeper does not let you in. You can come back in $1 min.
管理人が、あなたの入室を止めています。あと#時間で入れます。 | The keeper does not let you in. You can come back in $1 h.
管理人が、あなたの入室を止めています。あと#日で入れます。 | The keeper does not let you in. You can come back in $1 d.
その人は、もう見つかりません | That person cannot be found any more
管理人には使えません | This cannot be used on the keeper
任命した人には使えません。先に任命を取り消してください | This cannot be used on somebody appointed. End the appointment first
モニターを見る | Look at the monitors
窓から街を見る | Look at the town from the window
街の上から | From above the town
街 | Town
部屋 | Rooms
保存した位置 | Saved views
この位置を保存 | Save this view
ここへ飛ぶ | Fly here
そばへ飛ぶ | Fly to them
呼び寄せ | Call them
くわしく | More
追う | Follow
追うのをやめる | Stop following
消す | Delete
外にいる人 #人 | Outdoors: $1
ここにいる人 #人 | Here: $1
移動しています… | On the move…
名前のない部屋 | A room without a name
ドラッグで回す・ホイールで近づく・矢印キーで動く | Drag to turn, wheel to come closer, arrow keys to move
1本指で回す・2本指で近づく、動かす | One finger turns, two fingers zoom and move
まだありません。見たい場所を映して「この位置を保存」を押すと、ここに並びます。 | Nothing yet. Look at a place and press "Save this view" to keep it here.
この部屋は映せません | This room cannot be shown
@ は、街を出ました | $1 has left the town
ここへ飛びますか？ | Fly here?
 のそばへ飛びます | : fly to them
部屋を出ます。街のみんなに、あなたの姿が見えるようになります。 | You leave this room. Everybody in the town will be able to see you.
飛ぶ | Fly
場所を確認しています。すこし待ってください | Finding out where they are. Please wait a moment
いま街がいっぱいなので、出られません | The town is full right now, so you cannot go out
 を、どこへ呼びますか？ | : call them where?
いま見ている場所 | The place you are looking at
相手の画面に「来てほしい」と出ます。行くかどうかは、本人が選びます。 | They are asked on their screen to come. Whether they do is up to them.
管理人が呼んでいます | The keeper is calling you
ここに来てほしいそうです | The keeper would like you to come here
管理人のいる所 | Where the keeper is
いまは行けない | Not now
行く | Go
名前 | Name
保存する | Save
#文字まで | Up to $1 letters
この位置を消しますか？ | Delete this view?
@ を呼びました。返事を待っています | $1 has been called. Waiting for an answer
@ から、返事がありませんでした | No answer from $1
@ が来てくれます | $1 is coming
@ は、いまは行けないそうです | $1 cannot come now
この位置は保存できません | This view cannot be saved
名前を#文字までで書いてください | Please give it a name of up to $1 letters
保存できるのは#か所までです。使わないものを消してください | Only $1 views can be saved. Please delete one you do not need
そこへは呼べません | They cannot be called there
先に、いまの遊びを終えてください | Please finish what you are playing first
入口が見つかりません | The entrance cannot be found
この部屋にいる人と同じ端末です | It is the same device as somebody in this room
止めておけるのは#人までです。使わないものを解除してください | You can stop up to $1 people. Please lift the ones you do not need
// ------------------------------------------------------------ what the keeper says to everybody, and the town itself
お知らせ | Notice
緊急 | Urgent
緊急のお知らせ | Urgent notice
メンテナンス | Maintenance
入り直す | Come in again
あと#分でメンテナンスに入ります。始まると、いったん街の外に出ます。 | Maintenance starts in $1 min. Everybody leaves the town for a while then.
街はメンテナンス中です。 | The town is closed for maintenance.
街はメンテナンス中です。あと#分で終わる予定です。 | The town is closed for maintenance. It should be over in $1 min.
街はメンテナンス中です。あと#時間で終わる予定です。 | The town is closed for maintenance. It should be over in $1 h.
街はメンテナンス中です。あと#分で終わる予定です。いまは一人で歩けます。 | The town is closed for maintenance. It should be over in $1 min. You can walk about on your own for now.
街はメンテナンス中です。あと#時間で終わる予定です。いまは一人で歩けます。 | The town is closed for maintenance. It should be over in $1 h. You can walk about on your own for now.
メンテナンスが終わりました。街に入れます。 | Maintenance is over. You can come into the town.
街の天気：*（管理人が変えています） | Weather of the town: $1 (set by the keeper)
いまは、管理人が街の時間を変えています（*） | The keeper has changed the time of day in the town ($1)
街の時間・押すと次の時間帯へ | Time of the town. Press for the next time of day
配信が止まりました | The stream has stopped
管理人が、あなたの配信を終わらせました | The keeper has ended your stream
知らせ | Notices
お知らせを出す | Put up a notice
いま出ているお知らせはありません。 | No notice is up right now.
更新情報を足す | Add to "What's new"
更新情報を直す | Edit "What's new"
直す | Edit
戻す | Bring back
足した | Added
直した | Edited
消してある | Hidden
英語の下書きを作る | Draft the English
英語の下書きを作っています… | Drafting the English…
英語の下書きができました。読み直してから出してください | The English draft is ready. Look it over before you put it up
先に日本語を書いてください | Write the Japanese first
日本語（#文字まで） | Japanese (up to $1 characters)
英語（空のままでも出せます） | English (may be left empty)
出し方 | How it is shown
「ふつう」は画面の上に十数秒出て消えます。「緊急」は、読んだ人が閉じるまで残ります。どちらもチャットの欄にも残ります。 | "Normal" is shown at the top for a little over ten seconds. "Urgent" stays until each reader closes it. Both are kept in the chat too.
あとから来た人にも見せる時間 | How long newcomers still see it
見え方を確かめる | See how it looks
これで出しますか？ | Put it up like this?
英語が空なので、英語で見ている人にも日本語で出ます。 | There is no English, so English readers will see the Japanese too.
書き直す | Change it
街のみんなに出す | Show it to everybody
題 | Title
中身（1行に1つ、#行まで） | Contents (one per line, up to $1 lines)
英語の題（空のままでも出せます） | English title (may be left empty)
英語の中身 | English contents
保存して見せる | Save and show
題を書いてください | Write a title
この更新情報を消す | Delete this entry
入室画面・設定・紹介ページの「更新情報」に出ます。ほかの人に出るまで、1分ほどかかることがあります。 | Shown under "What's new" on the entry screen, in the settings and on the front page. It can take about a minute until others see it.
この更新情報を消しますか？ | Delete this entry?
あとから「戻す」で元に戻せます。 | You can bring it back later.
消すと、元には戻せません。 | It cannot be brought back.
更新情報を保存しました | "What's new" was saved
天気と時間 | Weather and time
東京の天気と日本時間のまま | Tokyo weather and Japan time
元に戻す | Back to normal
変える | Change
戻すまで | Until you end it
あと#分で打ち上げ | Starts in $1 min
打ち上げ中 | On now
#発 | $1 shells
毎晩19時から、10分ごとに上がっています | Every evening from 19:00, every 10 minutes
取りやめる | Call it off
打ち上げる | Let them off
配信中の人 | On the air
カメラ＋音声 | Camera and sound
#人が視聴中 | $1 watching
いま配信している人はいません | Nobody is streaming right now
あと#分で始まります | Starts in $1 min
メンテナンス中です | Closed right now
あと#分で自動で終わります | Ends by itself in $1 min
あと#時間で自動で終わります | Ends by itself in $1 h
街は開いています | The town is open
街を開ける | Open the town
街を閉める | Close the town
天気と時間を変える | Change the weather and the time
天気 | Weather
時間 | Time
いつまで | Until when
東京のまま | As in Tokyo
街のみんなの空が変わります。設定で天気や時間を自分で選んでいる人には効きません。時計塔は日本時間のままです。 | The sky changes for everybody, except for those who have chosen their own weather or time in the settings. The clock tower keeps Japan time.
街に反映する | Apply to the town
天気か時間を選んでください | Choose a weather or a time
海の花火を打ち上げる | Fireworks over the sea
形 | Shape
形をまぜる | Mixed
大輪 | Great ring
ハート | Heart
音符 | Note
数 | Number
いつ | When
#秒後 | In $1 s
#分後 | In $1 min
#時間後 | In $1 h
街のみんなにお知らせも出す | Put up a notice for everybody too
8秒に1発ずつ上がります。浜と高台と灯台の島から見えます。 | One every 8 seconds. They can be seen from the beach, the hill and Lighthouse Island.
配信を止めますか？ | End this stream?
 の配信 | 's stream
本人にも知らせます。本人は、もう一度配信を始められます。続けて止めたいときは「ミュート」を使ってください。 | They are told so, and can start again. To keep them from it, use "Mute".
街を閉めますか？ | Close the town?
始まると、街にいる人は外に出て、新しく入れなくなります。その間も一人では歩けます。あなたと任命した人は、街にも部屋にも入れます。 | When it starts, everybody leaves the town and nobody can come in. They can still walk about on their own. You and those you appointed can enter both the town and this room.
いつから | From when
長くてもここまで | At most this long
始まるまで、街のみんなの画面に残り時間が出ます。時間が来ると自動で開きます。早く終わったら、いつでも開けられます。 | Until then everybody sees how much time is left. The town opens by itself when the time is over, and you can open it earlier at any moment.
閉める | Close
お知らせを出した | Notice put up
お知らせを消した | Notice taken down
更新情報を足した | "What's new" added
更新情報を直した | "What's new" edited
更新情報を消した | "What's new" deleted
更新情報を戻した | "What's new" brought back
天気と時間を変更 | Weather and time changed
天気と時間を元に戻した | Weather and time back to normal
花火を打ち上げ | Fireworks
花火を取りやめ | Fireworks called off
配信を止めた | Stream ended
街を閉めた | Town closed
街を開けた | Town opened
内容を確認して#文字以内で書いてください | Check the text: up to $1 characters
英語の文を確認してください | Check the English text
一度に出せるお知らせは#件までです。前のものを消してください | Up to $1 notices at a time. Take one down first
もう花火の予定があります。取りやめてから選び直してください | Fireworks are planned already. Call them off first
もうメンテナンスの予定があります。取りやめてから選び直してください | Maintenance is planned already. Call it off first
その人は、いま配信していません | They are not streaming right now
この更新情報は、もうありません | That entry is gone
日付を確認してください | Check the date
題は#文字、1行は#文字、行は#行までで書いてください | Title up to $1 characters, each line up to $2, up to $3 lines
足したり直したりできるのは#件までです | Up to $1 entries can be added or edited
いまは自動翻訳を使えません。英語は自分でも書けます | Automatic translation is not available now. You can write the English yourself
今日の自動翻訳はここまでです。英語は自分でも書けます | That is all the automatic translation for today. You can write the English yourself
英語の下書きを作れませんでした。英語は自分でも書けます | The English could not be drafted. You can write it yourself
`
