# 2026-12-24　街の店35軒の外観を作り分け、元ネタのある店は元ネタの外観へ

状態　2026-12-24に利用者が「実装したら公開して」と指示。確認後に公開する。

目的　利用者の指示「他の街のお店の外観で画一的なのがあったら差別化して」「元ネタがあるものはその元ネタの外観で」への対応。商店街・広場・開発局通り・南の路地の35軒は、3種類の外壁を使い回していた。

結果
- 元ネタ（ギコっぽいぽい）に外観の絵がある店は、その外観を立体で作り直した。めがね、喫茶☆銀河（cafe de giko の店構えを当てはめた）、交番、開発局。北通りの既公開分のうち、ハッカーのアジト（紫の屋根）、バー（窓のないれんがの箱と貯水タンク）、BARギコ（灰色の箱と下りる階段）、吉野家（折れた橙色の帯）も同じ方針で差し替えた。元ネタの画像は取り込んでいない。
- 元ネタに外観の無い31軒は、店の中身と実際の店構えをもとに1軒ずつ別の形にした。形と色の組が35軒とも違うことをテストで確かめている。
- 裏側が通りや砂浜から見える5軒（レコード、ラムネ、海風荘、日用品店、和菓子）は、裏にも窓や壁画を付けた。

動線　建物の位置、扉の数と順番、入口の場所は変えていない。歩く高さで壁の線から前へ出る物は、当たり判定のある置物（各店1つ）だけ。南の路地と開発局には置物を出していない。庇を貫いていた電柱1本（月見堂の前）と、軒に当たる街灯1本（ハッカーのアジトの横）を約50cm動かした。雨宿りの住人は、実際に庇の下になる場所だけを選ぶ（src/outings.js）。

構成　モデルは tools/blender/townshops.py（続きは townshops_b.py、共通の部品は shopkit.py）と assets/front-*.glb（townshops.blend）。文字・看板・当たり判定・明かりは src/townshops.js。src/houses.js の house() は、扉の登録と乱数の回数（後の配置をずらさないため）を受け持つ。

検証　自動テスト263件成功（tests/townshops.test.js の2件を追加）。PC とスマホ縦相当で35軒の入退室、スマホ縦相当で北通り8軒の入退室に成功。昼と夜の見え方と、めりこみを確認。描画の呼び出しは483回から456回、三角形は約92万から約88万に減った。公開用ファイルは約12.6MB。スマホ実機の動作は未確認。

前回の公開（小川と井戸、木、北通りの8軒）は完了している。本番 Worker のバージョンは e3d39475-4fbc-48fb-bf83-7ba83b81d2f6。

# 2026-12-24　北通りの店8軒の外観を作り分け

状態　2026-12-24に利用者が公開を承認。小川と井戸（下の項）と一緒に公開する。

目的　利用者の指摘「ここらへんのお店の外観が全部同じだから差別化したい」への対応。3種類の外壁を8軒で使い回していた。

結果　入った先の部屋の内装に合わせ、1軒ずつ別の建物を Blender で作成。
- 宴会場　瓦屋根の木造2階建て。丸く張り出した玄関屋根、出格子、紅白幕の手すり、提灯。
- 四畳半　木造モルタルの下宿。鉄の外階段、物干し、郵便受け、洗濯機、トタン屋根。
- ハッカーのアジト　コンクリートの箱。半開きのシャッター、積んだ画面、室外機、屋上のアンテナ。
- バー　れんがとアーチ窓、赤い扉、縞の日よけ、屋根窓、突き出し看板。
- BARギコ　白と緑の丸い角の建物。猫の顔が付いた塔の看板、窓の奥のカウンター。
- コンビニ　平屋のガラス張り。奥行き約1.7mの売り場、屋上のおにぎり看板。
- 吉野家　橙色の帯と大きな丼の立体看板。奥のカウンター、のれん、縦の看板。店名の文字は以前と同じで、実在のロゴは使っていない。
- もなちゃと　白い箱と黒い壁。虹の入口、色付きの吹き出し、線画。

動線　建物の位置、扉の番号、入口の場所は変えていない。歩く高さで壁の線から前へ出る物は、当たり判定のある置物（各店1つ）だけ。扉のすぐ前まで寄ると「入る」のボタンが消える以前からの不具合も直した（src/town.js の doorAt、扉ごとの reach）。

構成　モデルは tools/blender/shopfronts.py と assets/front-*.glb（shopfronts.blend）、文字と当たり判定は src/shopfronts.js、並びは src/north.js。以前の外壁 nagaya・copper・corner は編集用に残し、ゲームには入れていない。

検証　自動テスト261件成功（tests/shopfronts.test.js を追加）。PC とスマホ縦相当で、8軒とも扉の前まで歩いて入室し、外へ戻れた。昼、夜、早朝の見え方を確認。通りの物との新しいめりこみなし。公開用ファイルは約10.1MB。スマホ実機の動作は未確認。
# 2026-12-24　街と森の木を樹種ごとに作り分け

状態　2026-12-24に利用者が公開を承認。小川と井戸（下の項）と一緒に公開する。

目的　利用者の指摘「木が全部同じような木」「街の中の木とか背景の木も同じような木が多い」への対応。

結果
- 16種類を Blender で骨格から作成。桜3（傘形、立ち、枝垂れ）、ケヤキ、イチョウ、モミジ、クヌギ、シラカバ、シダレヤナギ、クスノキ、アカマツ2、スギ2、ヒノキ、モミ。
- 植え替えた場所　小川の周りと丘、神社と祭屋台の森、広場、西の商店街、高台の足元、校庭、外周の町並みの庭木、北と南の砂丘の松。隣り合う木が同じ種類にならないよう順番に並べた。校庭の桜4本のうち1本はイチョウにした。
- 季節の色、落葉、風、雪は今までの共通の仕組みのまま。葉の塊ごとに分けて、落葉のとき塊がその場で縮む。落葉樹は葉の中に細い枝を作り、冬も木に見える。
- 街路樹の幹の位置と当たり判定は変えていない。葉の広がりは今までの範囲に収め、看板と日よけに掛からない。神社の神木と竹、海辺のヤシは変えていない。

構成　モデルは tools/blender/trees.py と assets/tree-*.glb（trees.blend）、植え付けは src/woods.js、街路樹は src/props.js の tree。

検証　自動テスト260件成功（tests/woods.test.js の2件を追加）。春夏秋冬の昼と、スマホ縦相当の冬の昼夜を確認。めりこみの計算で、建物との新しい重なりなし。高台から海を見た画面で、木が眺めを遮らないことを確認。街全体の三角形は約80万から約100万に増えた（描画の呼び出し回数は同じ）。スマホ実機の動作は未確認。
# 2026-12-24　小川と井戸の試作（元ネタの7か所・第1段階）

状態　2026-12-24に利用者が公開を承認。歩ける範囲を足したため、Worker を先に再配置してから公開する（無料のまま）。

目的　ギコっぽいぽいの river、idoA、idoB を、鰻道の北の森に屋外の場所として作る。

結果
- 場所　鰻道の北側の竹垣に幅3mの出入口。その先に約37×25mの草地。東岸に砂の道、中央に小川、西岸に高さ1.5mの草の丘。
- 小川　北から南西へ蛇行して流れる。川底は岸より低く、橋の下手前に小さな落ち込みと白い流れ。水には入れず、渡れるのは板橋（幅2.1m）だけ。
- 席16　角材の腰掛け3、水辺の石1、井戸Aの折り畳み椅子12。どれも座れて立てる。元ネタの井戸Bの席データは椅子の絵がないため置いていない。
- 井戸A　石の丸井戸、椅子12脚、縁の細長い草。井戸B　同じ井戸と花壇3つ。
- 四季　街の季節（設定か日本の暦）に合わせて地面を描き替え、草花を入れ替える。春は桜とたんぽぽ、夏は夜の蛍、秋は紅葉と秋桜とすすき、冬は雪と葉の落ちた木。元ネタの8つの時期は、街の4つの季節にまとめた。
- ルーラに「小川と井戸」、地名表示に「小川」「井戸A」「井戸B」。会話の部屋は神社と共通。

元ネタとの違い　橋は元ネタでは板1枚だが、2人がすれ違えるよう3枚並べて幅2.1mにした。井戸の大きさは元ネタの3×3マスに合わせた外径約2.5mで、実物より大きい。元ネタの隅の小物「nothing_to_see_here」は置いていない。

構成　配置・高さ・歩ける範囲は src/brook-plan.js（Worker とテストも読む）、造形と季節は src/brook.js、モデル18個は tools/blender/brook.py と assets/brook.blend。席とルーラの行き先は番号を守るため最後に足した。

検証　自動テスト258件成功（1件追加）、ビルド成功。Edge の PC とスマホ縦相当で、ルーラ、橋を渡る、4種の席に座って立つ、四季と夏の夜の見え方を確認。鰻道からの歩行、丘、水際で止まることは PC で確認。手元の Worker で2人の位置と着席が互いに届くことを確認。めりこみの計算で見つけた、壁際の杉と家の重なりは直した。スマホ実機と本番での複数人接続は未確認。画像は Build/survey-20261224/shisaku-15-ogawa-*.jpg（Git管理外）。

次の段階　サイロと風車（小川の西）。橋の先の道をそのまま西へ延ばせる。
# 2026-12-24　元ネタの7か所の調査と配置案

状態　利用者が案を承認。第1段階から順に、試作、確認、公開の順で進める。作業用ブランチ prototype/original-places。

目的　利用者の指示で、元ネタにあって街に無い場所（サイロ、井戸、小川、競技場、カラオケボックス、バス停、屋根の上）を作る。

元ネタの内容（出典 iccanobif/gikopoi2 の 40c6d85、public/rooms と src/backend/rooms。画像とパスは取り込まない）
- river　草の丘、蛇行する小川、板橋、角材の腰掛け（3席と水辺1席）、木2本、砂の道。8つの時期で景色が変わる（桜、春、梅雨、蛍、夏、秋桜、紅葉、雪）。つながりは囲炉裏と電車。
- idoA / idoB　草地の中央に石の丸い井戸。A は折り畳み椅子12脚と縁の草、B は花畑3つで席なし。
- silo　夜空の下の円いサイロの屋上（12×12マス）、はしご、黒いグランドピアノ、1席、大きな風車。つながりは高台。
- kyougijou　赤いトラックと数字のレーン、ハードル、手前の縁石、芝生のサッカーのコート、電光の時計、8列×4席。つながりはBARギコ前。
- karaoke_box　紫の暗い部屋、市松の床、L字の赤いソファー9席、机と端末、画面、棚と飲み物、スピーカー。つながりはBARギコ前。
- busstop　赤い縞の屋根、ベンチ4席、標識、ごみ箱、車止め3本、点字ブロック。つながりは学校と海岸と電車。
- yane　囲炉裏の階段を上がった屋根裏の間、はしご、茅葺きの屋根、軒の小窓と縁（4席）、蓄音機。四季で変わる。つながりは囲炉裏と屋根裏。

配置と順番の案
- 第1段階　小川、井戸A、井戸B。鰻道の北の森（x -65〜-39、z -73〜-52）に、鰻道の北側から入る。
- 第2段階　サイロと風車。小川の西（x -73.5、z -62、直径約10m）。登れる屋上とピアノ。
- 第3段階　カラオケボックス（北通りの西側、宴会場と体育館の間の幅約4.3mの空きに細い建物）、バス停（学校の門の東）、屋根の上（囲炉裏の階段から入る部屋。屋根裏ともつなぐ）。
- 第4段階　競技場。神社の南西の森（x -79〜-44、z -15.5〜-3）。祭屋台の西の端から南へ道を延ばす。

注意　学校の東は校舎の棟でふさがり、その先は海なので使わない。Worker は |x| が80を超える位置を受け付けず、z が -80 より北は室内用の座標。屋外の場所の番号と部屋の番号は最後に足す。新しい場所と部屋を足す段階では Worker の再配置（無料のまま）が要る。

図は Build/survey-20261224/nanakasho-1-an.jpg（Git管理外）。

# 2026-12-24　祭屋台の店員

状態　利用者が画像を確認し、公開を承認。作業用ブランチ prototype/matsuri-staff から main へ反映。

目的　公開版を見た利用者の指摘「屋台の店員がいない」への対応。元ネタには店員がいないが、店として不自然なので足した。

結果
- 屋台5つに1人ずつ、昼夜とも同じ5人が立つ（たすけ、いろは、こまち、だいち、みのり）。品替えに合わせ、棚や機械に顔が隠れない位置へ移る。
- 店番専用のねじり鉢巻と法被。着せ替えの一覧には無い番号（帽子5、服3）なので、利用者は選べず通信にも載らない。
- 近づくと手を振り、注文するとおじぎをする。店員をタップすると屋台の前まで歩き、もう一度タップすると注文や遊びが開く。
- カウンターの内側に高さ0.2mの踏み台（当たり判定つき）を置き、その上に立つ。裏の通路は約1.5mから約1.1mになったが、端から端までまっすぐ歩ける。

変更ファイル　src/matsuri-staff.js（新規） src/main.js src/matsuri.js src/shrine-plan.js src/outfit-art.js tests/town.test.js

検証　自動テスト257件成功（店員の位置と身ぶりの確認を既存の1件に追加）、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、昼夜全10店の店員タップからの注文と遊び、7店の注文と食べ終わりを確認。裏の通路の歩行は PC で確認。めりこみの計算でも新しい重なりなし。店員は各自の画面で動き、サーバーへ送る形式は変えていないので Worker の再配置は不要。スマホ実機は未確認。画像は Build/survey-20261224/shisaku-14-tenin.jpg（Git管理外）。

次の予定　利用者の指示で、元ネタにあって街に無い場所（サイロ、井戸、小川、競技場、カラオケボックス、バス停、屋根の上）。まず元ネタの部屋を調べ、置き場所と順番の案を見せてから作る。

# 2026-12-24　祭屋台の試作

状態　利用者が昼夜の画像を確認し、公開（Worker の更新を含む）を承認。作業用ブランチ prototype/matsuri から main へ反映。Worker は先に 56155fd1-34cb-4d04-9736-8481f3801c0e へ更新した。

目的　ギコっぽいぽいの matsuri を、神社の西どなりの屋外の場所として街に作る。神社まわりの第2段階。

結果
- 場所　境内の西の竹垣に幅2.35mの出入口を開け、その先に約17×10mの土の広場。床は境内と同じ高さ。屋台5つは北側に一列で南向き。
- 昼　やきそば、くじ、わたあめ、たいやき、じゃがバター。
- 夜　スーパーボールすくい、射的、かき氷、たこやき、冷やしきゅうりとチョコバナナ。広場の南の草地に灯籠の山車が出る。
- 昼と夜は、画面の時刻に合わせて切り替わる。元ネタは行事として切り替わるが、街の時刻に合わせた。夕方の境目で行き来しないよう、切り替えの明るさに幅を持たせた。
- 裏の通路　台の後ろに幅約1.5mの通路。両端から入れて、端から端までまっすぐ歩ける。元ネタと同じで店員はいない。
- 注文　7店。わたあめ、たいやき、じゃがバター、かき氷5味、きゅうり、チョコバナナの手持ちの絵を追加。広場と境内では食べ物を持ったまま歩ける。
- 遊び　くじ、射的（動く照準に合わせて5発。倒した景品は棚の模型も消える）、スーパーボールすくい（紙が弱って破れるまで）。結果は自分の画面だけ。
- 縁台3脚6席。ルーラと地名表示に「祭屋台」を追加。

構成　配置・高さ・歩ける範囲は src/shrine-plan.js の festival、造形と昼夜の切り替えは src/matsuri.js、注文と遊びは src/matsuri-play.js、モデルは tools/blender/matsuri.py。神社と共通の色と補助関数は tools/blender/garden.py に分けた（神社のモデル25個は作り直しても完全に同じ）。席と扉は番号を守るため最後に足した。

注意　場所の区分は神社と同じ jinja なので、位置と会話は今の Worker でも通る。食べ物を持つ姿をほかの人に見せる判定（src/orders.js の visibleOrder）と新しい品の種類は Worker も使うため、公開するときは Worker を先に更新する。料金の設定は変えない。x は Worker の上限の -80 より西へ出さない。

検証　自動テスト257件成功、ビルド成功。Edge の PC とスマホ縦相当で、昼夜の見え方、ルーラ、全7店の注文と食べ終わり、遊び3種、着席を確認。境内からの歩行と裏の通路は PC、出入口を通るタップ移動はスマホ縦相当で確認。ローカル Worker で、2人の位置・着席・食べ物の表示、途中参加、check-live、check-town を確認。部品どうしのめりこみを計算で点検。公開ファイルは約0.8MB増えて約9.0MB。スマホ実機と本番での複数人の同時接続は未確認。画像は Build/survey-20261224/shisaku-13-matsuri-*.jpg（Git管理外）。

次の候補　利用者の「ゆくゆく」の要望（すぐ作る指示ではない）として、神社の境内の盤での将棋と、地下街バー774の壁のダーツ盤でのダーツ。ほかに祭囃子、元ネタにあって街に無い場所、部屋での配信、店の外観の作り分け。

# 2026-12-24　神社まわりのめりこみの修正

状態　利用者が変更前後の画像を確認し、公開を承認。作業用ブランチ prototype/shrine-overlap から main へ反映。

目的　公開版をスマホで見た利用者の指摘「めりこんでる」（鰻道ののぼりと竹垣）への対応。同じ不具合を神社まわり全体で点検した。

結果　別々に置いた部品の三角形どうしの交差を計算で洗い出し、次を離した。
- のぼり2本　布を細くし、柱を道側へ約0.2m寄せて竹垣から離した。奥ののぼりと重なっていた行灯は東へ約2.5m移した。布と行灯の柱に当たり判定を付けた。
- 行灯4本　竹垣に刺さっていた腕をやめ、垣の手前に立つ細い柱にした。
- 狐の像と竹杭を鳥居の柱から離した。御神木は葉を細くして社殿の屋根から離した。笹は授与所の屋根から、壁の布は塀の笠木から離した。
- 竹の株を、建物の壁、塀の瓦、鳥居の笠木から離した。
- 残した重なりは、垣や塀の角の継ぎ目、土から生える竹の根元、塀の瓦に触れる竹の葉先。

変更ファイル　src/shrine.js tools/blender/shrine.py assets/shrine-banner.glb assets/shrine-tree.glb assets/shrine.blend

検証　自動テスト255件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で見え方を、スマホ縦相当で歩行、タップ移動、着席、お参り、囲炉裏の出入りを確認。席と扉の番号、歩ける範囲は変えていないので Worker の再配置は不要。スマホ実機は未確認。画像は Build/survey-20261224/shisaku-12-merikomi*.jpg（Git管理外）。

次の候補　祭屋台。利用者の要望として、神社の境内の盤でゆくゆくは将棋の対局ができるようにする（すぐ作る指示ではない。広場のリバーシの対局の仕組みが土台になりそう）。

# 2026-12-24　神社まわりの試作（鰻道・神社入り口・神社）

状態　利用者が比較画像を確認し、公開（Worker の更新を含む）を承認。作業用ブランチ prototype/shrine から main へ反映。

目的　ギコっぽいぽいの long_st・jinja_st・jinja を、つながった屋外の場所として街に作る。祭屋台（matsuri）は次の段階。

結果
- 鰻道　北通りの西の突き当たりから西へ約27m、幅3.6m。進む向きの左（南）に瓦の笠木の板塀と引き戸の家。引き戸の家を「囲炉裏」の入口にした。元ネタに合わせ、案の平面図で北側に描いた家は南側へ変えた。
- 宴会場　鰻道の口になった場所から、囲炉裏のあった約7m北へ移した。部屋の中と扉の順番は変えていない。
- 神社入り口　市松の石畳、石の腰掛け4席、竹林、狐の像、鳥居、石段6段。
- 神社　約13×18m、床は0.9m高い。社殿、鈴、賽銭箱、狛犬、手水、おみくじ、授与所、絵馬掛け、御神木、碁盤と腰掛け3席、敷物1席、竹陰の石縁9席。
- 操作　お参り（鈴が揺れて鳴り、礼・拍手・礼）、おみくじ（結果は自分の画面だけ）、手水。サーバーへは既存の身ぶりだけを送る。
- ルーラの行き先に「神社」を追加。北通りの案内板2枚に神社の向きを加えた。
- 街の北西の背景のビルと道路を外し、林にした。ビルは林の奥へ下げた。

構成　配置・高さ・歩ける範囲は src/shrine-plan.js（Worker も使う）、造形は src/shrine.js、操作は src/shrine-visit.js、モデルは tools/blender/shrine.py。細かい部品は別のまとまりにして、北通りと神社まわりにいるときだけ描く。新しい席と扉は番号を守るため最後に足した。

注意　屋外の場所を増やしたら、worker/live.js の場所の一覧にも足し、Worker を再配置する。一覧に無い場所にいる人は、ほかの人から見えない（tests/live.test.js で確認）。今回は jinja を足した。料金の設定は変えていない。x は Worker の上限の -80 より西へ出さない。境内の部屋での配信（元ネタは4枠）は未対応。

検証　自動テスト255件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、北通りから社殿までの歩行、タップ移動、ルーラ、お参り、おみくじ、手水、4種類の席、囲炉裏の出入り、昼夜の見え方を確認。描画は境内で PC 最大約760回・スマホ縦 最大約320回（商店街の方を向いたとき）。公開ファイルは約0.5MB増えて約8.4MB。ローカル Worker で、境内と鰻道の2人の位置・着席・お辞儀、途中参加の表示を確認。スマホ実機と、本番での複数人の同時接続は未確認。画像は Build/survey-20261224/shisaku-11-jinja-*.jpg（Git管理外）。

次の候補　祭屋台。元ネタにあって街に無い場所（サイロ、井戸、小川、競技場、カラオケボックス、バス停、屋根の上）、部屋での配信、店の外観の作り分け。ギコシーサイドは利用者の判断で完成扱い。

# 2026-12-24　ギコシーサイドの到着位置

状態　利用者が変更前後の画像を確認し、公開を承認。作業用ブランチ prototype/harbor-arrival から main へ反映。

目的　ルーラでギコシーサイドへ飛んだ直後、入口の看板が画面の上端で切れていた。看板がカメラとキャラクターの間に入っていたため。

結果　看板は動かさず、到着位置を海側へ0.9m進め（x 29.2→30.1）、最初のカメラの距離を6.88→4.95にした。値は town.js の harbor にまとめた。3m進める案は、はね橋の坂に乗り、橋の枠が画面をふさぐので見送った。はね橋の外側の名札は、文字が模型の板の裏に隠れて無地だったので前へ出した。

変更ファイル　src/{town,main,harborland}.js tests/town.test.js

検証　自動テスト252件成功。Edge の PC とスマホ縦相当で到着直後の画面と、前後左右へ歩けることを確認。スマホ実機は未確認。比較画像は Build/survey-20261224/shisaku-10-touchaku.jpg（Git管理外）。

# 2026-12-24　街のずれ・せまい動線・文字・NPCの浮きの修正

状態　利用者が変更前後の画像を確認し、公開を承認。作業用ブランチ prototype/town-fixes から main へ反映。

目的　公開版をスマホで見た利用者の指摘への対応。「時計台がズレてる」「せまい動線」「高台からギコモザイクへの動線がせまい」「文字がうまく表示されない、真ん中に来ない」「ラジオ局のNPCが浮いてる」。同じ種類の不具合を街と全店で点検した。

結果　通路は人の中心が動ける幅で示す。
- ずれ　時計台を宵待の真上へ。重なりやちらつきのあった鉢、案内板、街灯、植え込み、石畳、電飾の柱を離した。浜辺のネットに当たり判定を付けた。
- 動線　高台とモザイクの連絡階段は約1.1m→約2.3m。雑貨店の入口は約1.3m→約2m。倉庫の路地の出口、カフェ前、岸壁の街灯・鉢・ベンチ・テラス席も通り道から外した。最も狭い所は約0.8m→約1.4m。
- 文字　モザイク2階の看板が軒に隠れていたので軒先の前へ出した。看板の字は書体ごとに実際の字の中心を測り、板の縦横比に合わせて中央へ置く（art.js の centred と label）。
- NPC　全37店の店員が0.3〜0.9m浮いていた。床に立つ店員は床へ下ろした。高いカウンターの奥の店員11人には踏み台を置いた（furnish.js の footboard）。ラヂヲ局のひびきはカウンター手前から奥の台の上へ戻し、台は0.89m→0.62m。

注意　platformHeight は、店員の足元に同じ高さの台が実在するときだけ設定する（テストで確認）。席と扉の番号は変えていないので Worker の再配置は不要。Neon Club の看板と背景は、centred(raw=true) と label(ratio=false) で従来の描き方のままにしている。

変更ファイル　src/ の33ファイル（中心は art, shop-signs, quarter, harborland, seaside, coast, landmarks, furnish, inside, avatar, main）、tools/blender/harborland.py、assets/mall.glb、assets/harborland.blend、tests/town.test.js

検証　自動テスト251件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、街・港・部屋の看板、階段と路地の歩行、着席、注文、入退店、ピアノ、船、観覧車を確認。NPCは全店・全部屋・屋外で足元と床の隙間を実測した。iPhone 実機と複数人の同時接続は未確認。文字は iPhone に近い条件を再現して見ただけなので、実機での確認が必要。比較画像は Build/survey-20261224/shisaku-9-*.jpg（Git管理外）。

次の候補　店の外観の作り分け。ギコシーサイドは利用者の判断で完成扱いとし、追加の候補は出さない。

# 2026-12-24　ギコシーサイドの手直し（狭い通路・段差の席・モザイクの高さ）

状態　利用者が変更前後の画像を確認し、公開を承認。作業用ブランチ prototype/harborland-wide から main へ反映。

目的　公開版をスマホで歩いた利用者の感想への対応。「2階がせまくて歩きにくい」「カフェ前もせまい」「段差に座る意味が無くなった」「モザイクが高台より高く、高台の価値と花火の眺めが悪くなる」。

結果　人の中心が動ける幅で示す。
- 2階の通り　狭い所で約1.9m→約4.7m。真ん中にあった家を海側の端へ寄せ、柱を取り払った。外階段は約0.8m→約1.5m、高台との連絡階段は約0.6m→約1.1m。
- カフェの南　約1.2m→約4.5m。観覧車の横　約2.1m→約3.5m。倉庫の路地　約1.2m→約2.1m。階段席とテラス席を通路から外した。倉庫の路地のベンチは岸壁の海側へ移した。
- 海辺の階段　北の岸壁へ移し、元のとおり海向きに戻した。座ると灯台と海が正面に見える。花火の観覧客の行き先も合わせた。
- モザイクの高さ　最高約8.6m→約5.35m。2階の床は3.0m→2.7m。高台（床4.5m、手すり約5.45m）がいちばん高い。
- 高台を上げる案は見送った。町側の階段は勾配0.5で、経路探索が通れる上限は約0.56。約0.5mしか上げられない。

変更ファイル　src/{quarter,harborland,seaside,coast,fireworks}.js tools/blender/harborland.py assets/mall.glb assets/harborland.blend tests/town.test.js SHOP_REFERENCES.md

注意　席の順番と数（86）は変えていない。位置だけ動かしたので、Worker の再配置は不要。通路の幅とモザイクの高さの上限は自動テストで守っている。

検証　自動テスト250件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、外階段・2階の通り・連絡階段・カフェ前の歩行、新しい位置の席への着席、観覧車・ピアノ・船の利用を確認。屋台2店の注文と2店の入退店はスマホ縦で確認。花火は時計を進めて、高台から変更前後を同じ位置で見比べた。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/shisaku-8-*.jpg（Git管理外）。

次の候補　ガス燈通り、旧神戸港信号所、高浜岸壁のクルーズ船、店の外観の作り分け。

# 2026-12-24　ギコシーサイド（モザイク・煉瓦倉庫・はねっこ広場）

状態　利用者が試作を確認し、公開を承認。作業用ブランチ prototype/harborland から main へ反映。

目的　ギコシーサイドを、参考にしている神戸ハーバーランドの並びに近づける。6か所の案から利用者が最初の3か所を選んだ。

結果　観覧車、ピアノ、灯台行きの船、灯台の島、砂浜、GIKO SEASIDE の看板は位置も使い方もそのまま残した。
- モザイク　海を向いた3階建て。外階段か高台の連絡階段で2階の通りへ上がり、店の間と海側デッキを歩ける。屋台4店で注文でき、新しい席は路地を含めて11。
- 煉瓦倉庫　波音カフェと港の雑貨店を、路地をはさむ低い2棟へ移した。店内は変えていない。
- はねっこ広場　岸壁に水路を切り、歩いて渡れるはね橋を架けた。海辺の階段席は水路の奥へ移した。

変更ファイル　src/{quarter,harborland}.js（新規） src/{coast,harbor,lookout,main,orders,seaside,shop-signs,sky,town}.js tools/model.mjs tools/blender/harborland.py（新規） assets/{shed-sea,shed-land,haneko-bridge,haneko-boat,mall,mall-table,mall-stool}.glb assets/harborland.blend tests/town.test.js SHOP_REFERENCES.md

注意　席と店の番号は通信に載るため、新しいものは必ず最後に足す（main.js で upperStreet と stalls を最後に呼ぶ）。高さの計算 raised は手元の表示だけに使い、Worker の再配置は不要。古い店のモデル cafe.glb・goods.glb と waterfront.py は残してあるが、読み込んでいない。

検証　自動テスト250件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、橋、外階段、連絡階段の歩行、水路と手すりでの停止、新しい席4か所の着席、屋台2店の注文、2店の入退店、観覧車、ピアノ、船の利用を確認。夜の景色も両方で確認。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/shisaku-7-*.jpg（Git管理外）。

残る点　船着き場から町側を見ると PC で描画回数が約812回（変更前の海辺は最大約653回）。スマホ縦では同じ場所で約349回。公開ファイルは約6.2MBから約8.0MBになる。スマホの軽量化は完成後に行う。GIKO SEASIDE の看板は高台からはモザイクの陰になる。

次の候補　ガス燈通り、旧神戸港信号所、高浜岸壁のクルーズ船、店の外観の作り分け。

# 2026-12-24　元ネタの部屋 第6弾（囲炉裏・宴会場・開発局・忘れられた開発局・ハッカーのアジト・屋根裏）

状態　利用者が試作を確認し、公開を承認。作業用ブランチ prototype/origin-last-rooms から main へ反映。

目的　残っていた元ネタの部屋6つを、元ネタの間取りと家具で立体化する。これで元ネタの画像がある部屋の作り直しが一通り終わる。

結果　6部屋を Blender 製の設備で作り直した。寸法は、囲炉裏13×12→13×9、宴会場24×18→21×18、開発局15×14→8.6×13.8、アジト16×14→8.7×13.6、屋根裏13×12→10×9、忘れられた開発局13×12→8.4×10.4。広げていないので Worker の再配置は不要。席は宴会場88→90、屋根裏2→6、ほかは同じ。囲炉裏は火が揺れ、階段で屋根裏へ上がれる（囲炉裏と屋根裏を新しくつないだ）。宴会場は舞台に上がれ、右の二階席にも座れる（下の廊下の席から座る方式で、階段は飾り）。屋根裏は網のハンモックに座れ、丸窓の景色が季節で変わる。二階席とハンモックは座った時のカメラを専用に決めた。

変更ファイル　src/{origin-inn,origin-offices}.js（新規） src/{origin-parts,origin-taverns,origin-rooms,room-list,main}.js tools/model.mjs tools/blender/{seating,irori,enkai,bureau,hacker,loft}.py（新規） assets/{irori,enkai,bureau,hacker,loft}-*.glb assets/{irori,enkai,bureau,hacker,loft}.blend tests/town.test.js SHOP_REFERENCES.md

検証　自動テスト249件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、6部屋の着席と立ち上がり、10か所の扉、舞台への歩行を確認。夜は PC で確認。全29室の表示はスマホ縦相当でエラーなし。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/shisaku-6-*.jpg（Git管理外）。

残る点　家具のモデルが62点増え、公開ファイルは約5.4MBから約6.4MBになった。スマホの軽量化は完成後に行う。

次の候補　ギコシーサイドの神戸ハーバーランド化、店の外観の作り分け。

# 2026-12-24　元ネタの部屋 第5弾（ラヂヲ局5部屋・学校5部屋・校庭）

状態　利用者が作業中に公開を指示。作業用ブランチ prototype/origin-radio-school から main へ反映。比較画像は公開作業の直前に提示しており、画像を見たうえでの感想はまだ聞いていない。

目的　ラヂヲ局の残りと学校を元ネタの間取りと家具で立体化し、これまで無かった校庭を作る。

結果　10部屋を Blender 製の設備で作り直した。広げた部屋は無いので Worker の再配置は不要。町の北側に、学校前の通り、校門、砂の校庭、L字の校舎、体育館を作った。校庭はブランコ（座ると揺れる）、ジャングルジムの上、みかん箱、砂場、動物の遊具、ベンチに座れる。猫の時計は実時刻を示す。昇降口は廊下へ、体育館の扉は体育館へつながる。影の範囲と北側の遠景も校庭に合わせて広げた。

変更ファイル　src/{origin-radio,origin-school,schoolyard}.js（新規） src/{origin-parts,origin-halls,origin-taverns,origin-rooms,room-list,north,town,main,sky,skyline}.js tools/{model,build}.mjs tools/blender/{radio,school,schoolyard}.py（新規） tools/blender/campus.py（旧校舎と旧体育館の書き出しを削除） assets/{radio,school,yard}-*.glb assets/{academy,gymhall,catclock}.glb assets/{radio,school,schoolyard}.blend tests/town.test.js SHOP_REFERENCES.md

検証　自動テスト249件成功、ビルドと差分検査成功。Edge の PC で10部屋の着席と立ち上がり、24か所の扉を確認。PC とスマホ縦相当で校門から校庭への歩行、遊具7か所の着席、昇降口と体育館への入室を確認。夜の校庭は PC で確認。全29室の表示はスマホ縦相当でエラーなし。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/shisaku-5-*.jpg（Git管理外）。

残る点　校舎側から町を振り返ると描画回数が約890回になる。北通りから南を見ても約710回あり、町側の負荷が主な原因。スマホの軽量化は完成後に行う。

次の候補　残りの元ネタ部屋（囲炉裏、宴会場、開発局、忘れられた開発局、ハッカーのアジト、屋根裏など）、ギコシーサイドの神戸ハーバーランド化、店の外観の作り分け。

# 2026-12-24　元ネタの部屋 第4弾（居酒屋 名無し・秘密のバー）

状態　利用者が試作を確認し、公開を承認。作業用ブランチ prototype/origin-taverns から main へ反映。

目的　BARギコ 下階と地下街からつながる2部屋を、元ネタの間取りと家具で立体化する。

結果　2部屋を Blender 製の設備で作り直した。居酒屋は13×12→9×9の八畳で、席8→9（元ネタにある酒瓶の横の1席を追加）。秘密のバーは16×14→15×14で席24のまま。広げていないので Worker の再配置は不要。居酒屋は床の間、障子、配膳口があり、入口側の格子戸から地下街へ出る。秘密のバーはカウンターの右端から内側へ入れ、左の壁の本棚が BARギコ 下階への扉。

変更ファイル　src/origin-taverns.js（新規） src/origin-bars.js（共通関数の公開のみ） src/origin-rooms.js src/room-list.js tools/model.mjs tools/blender/{zashiki,hideout}.py assets/{zashiki,hideout}-*.glb assets/{zashiki,hideout}.blend tests/town.test.js SHOP_REFERENCES.md

検証　自動テスト246件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、着席と立ち上がり、2か所の扉を確認。注文はスマホ縦、夜は PC で確認。全29室の表示にエラーなし。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/shisaku-4-*.jpg（Git管理外）。

次の候補　残りの元ネタ部屋（ラヂヲ局の他の部屋、学校、囲炉裏、宴会場、開発局など）、ギコシーサイドの神戸ハーバーランド化、店の外観の作り分け。

# 2026-12-24　元ネタの部屋 第3弾（バー・BARギコ・BARギコ 下階）

状態　利用者が試作を確認し、公開を承認。作業用ブランチ prototype/origin-bars から main へ反映。

目的　見た目がよく似ていた3部屋を、元ネタの間取りと家具で作り分ける。

結果　3部屋を Blender 製の設備で作り直した。バーは16×14→13.5×13.5で席19のまま、BARギコは19×16→19×15.75で席41のまま、BARギコ 下階は23×18→20.8×18で席58のまま。広げていないので Worker の再配置は不要。バーはカウンターの内側に入れる。BARギコはL字に折れた店で、右奥の階段が出口、右の扉が下階。下階は柱と輪のカウンターがあり、奥の猫印の扉が秘密のバーへ続く。

変更ファイル　src/origin-bars.js（新規） src/origin-halls.js src/origin-rooms.js src/room-list.js tools/model.mjs tools/blender/{barware,taproom,gikobar}.py assets/{taproom,gikobar}-*.glb assets/{taproom,gikobar}.blend tests/town.test.js SHOP_REFERENCES.md

検証　自動テスト245件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、カウンター席とテーブル席の着席と立ち上がり、全5か所の扉、スマホ縦で3部屋の注文を確認。夜は PC で確認。全29室の表示にエラーなし。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/shisaku-3-*.jpg（Git管理外）。

次の候補　残りの元ネタ部屋（居酒屋、秘密のバー、ラヂヲ局の他の部屋、学校など）、ギコシーサイドの神戸ハーバーランド化、店の外観の作り分け。

# 2026-12-24　元ネタの部屋 第2弾（バー774・もなちゃと・G-SQUID）

状態　利用者が試作を確認し、公開を承認。作業用ブランチ prototype/origin-halls から main へ反映。

目的　第1弾と同じ作り方で、元ネタの間取りと家具を立体化する。

結果　3部屋を Blender 製の設備で作り直した。バー774は13×12→9×12で席11のまま、もなちゃとは10×10→10×8.75で席6のまま、G-SQUIDは17×16→11.7×15.6で席24→18。広げていないので Worker の再配置は不要。G-SQUIDは舞台に右前の段から上がれ、ドラムとピアノの席に座れる。室内に段差のある床（ground.dais）を追加し、アバター、タップ、行き先の輪、カメラ、席の選択に反映。側壁の扉に向くとカメラが壁の外へ出る不具合を直した。半透明の部品はカメラのすぐ前で消える。

変更ファイル　src/origin-halls.js src/origin-parts.js（新規、共通部品を origin-rooms.js から分離） src/origin-rooms.js src/station-steps.js src/avatar.js src/seat-click.js src/main.js src/art.js src/room-list.js tools/model.mjs tools/blender/{interior,cellar,monachat,squid}.py assets/{cellar,monachat,squid}-*.glb assets/{cellar,monachat,squid}.blend tests/town.test.js SHOP_REFERENCES.md

検証　自動テスト244件成功、ビルドと差分検査成功。Edge の PC とスマホ縦相当で、着席、隣室への扉、舞台の上り下り、バーの注文を確認。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/shisaku-2-*.jpg（Git管理外）。

次の候補　残りの元ネタ部屋（居酒屋、秘密のバー、ラヂヲ局の他の部屋、学校など）、ギコシーサイドの神戸ハーバーランド化、店の外観の作り分け。

# 2026-12-24　元ネタの部屋（コンビニ・吉野家・四畳半）と電車の入室画面

状態　利用者が試作を確認し、公開を承認。作業用ブランチ prototype/origin-rooms から main へ反映。

目的　元ネタのある部屋を、ギコっぽいぽいと同じ間取りと家具で立体化する。最初の3部屋。

結果　3部屋を Blender 製の設備と商品で作り直した。コンビニは幅16→13、四畳半は9×10→8×8で席4→9。吉野家は17×15・26席のまま。部屋は狭くなる方向だけなので Worker の再配置は不要。窓の外は時刻で変わる。電車は入室直後にカメラが南端の壁の裏へ出ていたため、壁の内側に制限し、開始位置を改札寄りへ移した。

変更ファイル　src/origin-rooms.js（新規） src/memory-rooms.js src/room-list.js src/main.js src/shop-fitout.js tools/model.mjs tools/build.mjs tools/blender/{interior,konbini,gyudon,yojouhan}.py assets/{konbini,gyudon,yojouhan,goods}-*.glb assets/{konbini,gyudon,yojouhan}.blend tests/town.test.js SHOP_REFERENCES.md

検証　自動テスト243件成功。Edge の PC とスマホ縦相当で、入店、歩行、着席、注文画面、退室、昼夜を確認。スマホ実機と複数人の同時接続は未確認。比較画像は Build/survey-20261224/（Git管理外）。

元ネタとの違い　コンビニのトイレは前室までで、便座の席1つは省略。店員は未配置。

次の候補　残りの元ネタ部屋、ギコシーサイドの神戸ハーバーランド化、店の外観の作り分け。スマホの軽量化は完成後。

# 一括修正 2026-12-22（順番に実施）

直前の指示書は afb2031 で完了。今回の作業前に公開HTML一致、227件成功、ローカル2画面で22時40分の魚、22時50分の音符、23時のGIKO、カウントダウンと終了を確認。表示時間の変更なし。Neon Club内装・看板と入室ロゴは変更対象外。

### 第1段階
喫茶☆銀河、日和湯を比較試作後に28店へ展開。実在事例はSHOP_REFERENCES.md。視差と天気、家具、店内の動線、立体的な金魚を追加。

変更ファイル　src/furnish.js src/inside.js src/main.js src/merchant.js src/shop-fitout.js src/aquarium.js SHOP_REFERENCES.md tests/town.test.js

検証　227件成功、ビルドと差分検査成功。Edge PC・スマホ縦相当で28店の入口、近接、歩行・着席、金魚の動きと窓の昼・雨夜を確認。

### 第2段階
第1段階 ee0d470 のPages公開・配信HTML一致を確認。舗装に開口を作り、上下各9段と踊り場、固定手すり、点字ブロック、昼夜・天気連動の地上模型を追加。踊り場でシーンを替え、入力と行き先を継続。第4段階の追加対応は海風荘等の平板な扉、日和湯の玄関・脱衣所・浴場の区分と入浴、金魚屋〜茶房〜日和湯の街灯裏の歩行、花の多品種化と「はなや」の別業態化、たこ焼き店とうどん店の客席・料理の区別。質問で判明した金魚の札と種類、ミズイロとラムネの共通化も確認。

変更ファイル　src/main.js src/memory-rooms.js src/metro.js src/avatar.js src/plaza.js src/sky.js src/streetscape.js tests/town.test.js

検証　228件成功、ビルド・差分検査成功。PCとスマホ縦相当で上下の歩行、クリック・タップ、中段停止、正面・側面・昼夜の出口を撮影。ローカルWorkerの2人で両側の段の高さが足元の揺れの範囲で一致。

### 第3段階
第2段階 7669ae8 は公開HTML一致、公開版の階段を確認。浜を広げ海の家を浜へ移動。元の場所は日用品店。貸出、波乗り、浮き輪、サーブ、貝、潜水と海中生物を追加。既存Workerへ配信 f1c1b619。

変更ファイル　src/avatar.js src/beach.js src/coast.js src/main.js src/reef.js src/sky.js src/streetscape.js src/swimming.js src/town.js src/visitors.js worker/town.js tests/almanac.test.js tests/town.test.js

検証　229件成功、ビルドと差分検査成功。PCとスマホ縦で昼夜、貸出、波乗り・再挑戦・帰浜、浮き輪、海面タップ、潜水・沖・浮上、貝殻、サーブを確認。ローカル3画面でボード・向き・途中参加・潜水を検証。幅540px未満または平均44ms超で描画数を減らし、76ms超でさらに削減。

### 第4段階
第3段階 6f1ec54 のPages公開・配信HTML一致を確認。12月22日分の一括修正は第4段階まで実装完了。名前の投影、座席・カメラ・NPC、観覧車・ピアノ、店頭・屋内、案内、海と遠景、道路・高台・噴水・猫など18項目を調整。砂浜の端と海の家の位置を再調整し、貸出・保管・返却と泳いで灯台へ上陸する操作を追加。
追加依頼の改札・ホーム・停車中の地下鉄と店舗備品はBlenderで制作。38店舗の差別化、日和湯の入浴、金魚5種、花屋と緑の店、食事、店ごとの操作を追加。店舗内の小さな遊びは個人用。食事と車内座席は同期。Workerの既存設定を維持して更新。

変更ファイル　HANDOVER_FUWA.md SHOP_REFERENCES.md assets/sails.glb assets/seaside.blend src/aquarium.js src/art.js src/attractions.js src/avatar.js src/beach.js src/camera.js src/coast.js src/drinks.js src/furnish.js src/gestures.js src/harbor.js src/houses.js src/index.html src/inside.js src/main.js src/memory-rooms.js src/merchant.js src/outings.js src/plaza.js src/props.js src/reef.js src/room-list.js src/seaside-visit.js src/seaside.js src/season-walk.js src/seat-click.js src/shop-fitout.js src/shop-signs.js src/sky.js src/skyline.js src/street-view.js src/streetscape.js src/style.css src/swimming.js src/visitors.js src/wheel.js tests/almanac.test.js tests/town.test.js tools/blender/seaside.py tools/build.mjs worker/town.js assets/barber.glb assets/bellows.glb assets/chochin.glb assets/horn.glb assets/kissacup.glb assets/kyusu.glb assets/longcase.glb assets/pendant.glb assets/rail-bay.glb assets/rail-gate.glb assets/rail-leaves.glb assets/rail-portal.glb assets/refractor.glb assets/rose.glb assets/shop.blend assets/subway.blend assets/udon.glb src/orders.js src/serving.js src/shop-play.js src/special-interiors.js src/subway.js tests/orders.test.js tools/blender/shop.py tools/blender/subway.py

検証　pnpm test 236件成功、ビルドと差分検査成功。PCとスマホ縦相当で店内、食べ進み、金魚の給餌、地下街からホーム・車内の着席と帰路、入浴、観覧車・ピアノ・座席、移動中の頭上ラベル、街灯脇、海の家と灯台上陸を確認。ローカルWorkerで途中入室を含む食事と車内着席の同期を確認。旧版・Neon Clubの内装と看板・入室ロゴは変更していない。

### 追加修正　北通り・学校・観覧車・店員・地下鉄
第4段階 e7a93df のPages公開と配信HTML一致を確認。街を拡張して学校・商店などへ徒歩で行けるようにし、ルーラでの移動後も各施設の前へ出るよう変更。喫茶☆銀河と宵待の間から北へ。国際科教室・教室・パソコンルームは廊下の左右、体育館は渡り廊下と校庭から入れる。開発局とラヂヲ局は既存施設から奥へ進める。
観覧車は乗車中も全8台と車輪・支柱を表示し、全景と座席視点を切替可能。レモンソーダは屋台のまま注文、広場で飲める。海の家と屋台はカウンター内に店員を置き、タップでメニューへ。タップした指を離した瞬間の二重注文を防止。
ホーム端と地下街の無地の壁を駅名標・案内図・券売機などに変更。改札の間を通って9段を昇降し、最後の段を通過した時点で相手側に移動。Workerは室内の階段範囲と屋外の飲料表示に対応。既存設定を維持し c81723de に更新。Blender 5.3の制作データと参照事例は SHOP_REFERENCES.md に記録。

変更ファイル　HANDOVER_FUWA.md AGENTS.md SHOP_REFERENCES.md assets/academy.glb assets/basket.glb assets/campus.blend assets/classroom.blend assets/copper.glb assets/corner.glb assets/cubbies.glb assets/gymhall.glb assets/nagaya.glb assets/pupildesk.glb assets/rail-access.glb assets/rail-machine.glb assets/rail-stair.glb assets/schoolslide.glb assets/schoolwindow.glb assets/station.blend src/avatar.js src/beach.js src/furnish.js src/harbor.js src/index.html src/inside.js src/landmarks.js src/main.js src/memory-rooms.js src/merchant.js src/metro.js src/neon.js src/north.js src/orders.js src/plaza.js src/room-list.js src/shop-fitout.js src/shop-play.js src/sky.js src/skyline.js src/station-steps.js src/streetscape.js src/subway.js src/town.js src/wheel.js tests/orders.test.js tests/town.test.js tools/blender/campus.py tools/blender/classroom.py tools/blender/station.py tools/build.mjs worker/town.js

検証　pnpm test 239件成功、pnpm build と git diff --check 成功。全29室の出口、北通りの各入口の徒歩往復、学校の引き戸のタップ、店員から注文、ボード貸出・返却、観覧車全景と窓からの眺め、ホーム両端・改札・9段の往復を確認。EdgeでPCとスマホ縦相当を撮影し、ローカルWorkerの2画面で広場の飲み物、廊下・教室、段の途中の同期を確認。画像はローカルの Build/ordered1222/。

### 公開版確認後の微調整　地下街の踊り場
a6b20cf は Pages 実行 51273204042 成功、HTTP 200、ビルドと一致。PC・スマホ縦相当で教室から校庭、昇降口、廊下、コンビニから北通り、地下街から西の商店街を確認。途中の天井が頭上に重なるため、上りのカメラを天井下から地上へ滑らかに上げ、照明を両端へ移した。下りでキャラクターの足先が段に隠れる現象も軽減。

変更ファイル　src/metro.js src/main.js src/avatar.js tests/town.test.js HANDOVER_FUWA.md

検証　自動テスト240件、ビルドと差分検査が成功。上りと下りの20地点をPCとスマホ縦で撮影し、ボタンで地下街→地上→地下街の往復を確認。確認画像は Build/ordered1222/stairViewpc.jpg と stairViewphone.jpg。サーバーの追加変更なし。

### 西の商店街から地下街へ下りる階段の見通し（完了）

前回の 7e6774b は Pages 51477909361 成功、公開 HTML 一致、PC・スマホ縦相当で地上と地下の往復を確認。

目的と結果　入口から見えていた発光板7枚と背景の壁を撤去。地下街の床、誘導用点字ブロック、既存の Blender 製の改札・券売機と案内図を階段の先にも表示。地上側の表示は入口付近だけに制限し、当たり判定は追加せず、舗装・水面の重なりと踊り場のカメラも調整。

変更ファイル　src/main.js src/memory-rooms.js src/metro.js src/plaza.js src/sky.js src/subway.js tests/town.test.js HANDOVER_FUWA.md

検証　自動テスト241件成功、ビルド・差分検査成功。PCとスマホ縦相当で各10地点を撮影し、地下街→西の商店街→地下街のボタン移動を確認。画像は Build/ordered1222/hallLatestpc.jpg と hallLatestphone.jpg。残りは同時コミットの push 後の Pages 公開確認のみ。判断待ち・対象外の未コミット変更・Worker 変更はなし。

## 次の作業・判断・未コミット
実装完了。変更を同時コミットし、push後にPages本番を確認。実機での性能測定は未実施。電車は停車中の交流スペース、券売機と係員専用扉は装飾。Neon Clubの内装・看板、入室ロゴ、旧版の公開先は変更なし。未解決のブロッカーや対象外の未コミット変更なし。

## 前回分 2026-12-22 版の指示書 ｜ gikorave-3d2

## 1. 目的と段階
添付の最新版指示書全文と webp 59 枚を確認。Neon Club の看板と内装を保存しつつ町を拡張。最終段階の夜の港、花火、海中と町の演出まで実装。

## 2〜4. 実装済みの内容、変更したファイル、テスト結果
### 着せ替えとオセロ
24種の個別寸法、雨がえるの目の前後関係、元の線色、こぎつねの首飾りと比率を修正。Blender で盤と石を再出力し、対局用の平行投影では手前の物を透かさず、チャットを自動で畳み、退出時に戻す。

対象ファイル　assets/reversi-stone.glb assets/reversi.blend assets/reversi.glb src/art.js src/avatar.js src/closet.js src/details.js src/fit.js src/match-ui.js src/outfit-art.js src/outfit.js src/studio-tools.css tools/blender/reversi.py tests/fit.test.js

確認　pnpm test 221件通過、build 成功。Edge 1120×720 / 390×844 で各キャラを正面・横・背面で描画。こぎつねの初期プレビュー一致、雨がえる、対局とチャット開閉を確認。

### 店舗28店
店舗ごとの看板、手描き風の窓・風景と3D什器を追加。既存ラヂヲ局の配信・選曲棚は維持。src/neon.js の変更は独立したレモンソーダ屋台用の import と屋台看板のみ。既存の部屋番号は維持。

対象ファイル　src/houses.js src/inside.js src/main.js src/neon.js src/seaside.js src/furnish.js src/merchant.js src/shop-signs.js tests/life.test.js tests/town.test.js

確認　222件通過、build 成功。Edgeで28店舗を巡回しスクリーンショットを確認。縦画面で銀河・波音等も確認。

### 室内28室と地下街
ルーラの室内一覧、西の商店街の階段、地下街の地上出口と店の扉を追加。大部屋を含め座席と室内IDを固定し、既存店舗と同名でも別室にした。

対象ファイル　src/main.js src/town.js src/room-list.js src/memory-rooms.js src/style.css src/furnish.js tests/town.test.js worker/town.js

確認　223件通過、build成功。全席・全出入口の経路検査。PCで29室を撮影、縦画面で宴会場・地下街などを撮影。地上と地下、2店、電車を往復。

### 夜の港と海中
日本時間19時〜23時50分の10分おきに共通時計で8種を順に打ち上げ、25秒前から鑑賞案内を表示。高台の望遠鏡、灯台展望台、船上、観覧車からの視点、海面の反射、距離で変わる音と観客を追加。月の位置は保ち、満ち欠けを時刻から近似。雲、流れ星、水平線、浅瀬、ヨット、小船、観覧車と灯台の光、記念撮影、遠景の建物、夜の猫や買い物袋、噴水の反射を調整。

砂浜南側と桟橋先の「海中さんぽ」から入水。潜水と浮上は画面ボタンか E、移動はタップまたは方向キー。海中を群れ単位で描画し端末負荷で表示量を下げる。水泳状態は既存の位置通知を拡張。Worker は既存設定を保持して更新。

対象ファイル　src/almanac.js src/avatar.js src/coast.js src/fireworks.js src/gallery.js src/harbor.js src/index.html src/landmarks.js src/main.js src/match-ui.js src/photo.js src/plaza.js src/reef.js src/sky.js src/skyline.js src/street-view.js src/streetscape.js src/style.css src/swimming.js src/visitors.js src/wheel.js tests/almanac.test.js tests/town.test.js worker/town.js

確認　pnpm test 227件成功、pnpm build 成功、git diff --check 成功。Edge PC・スマホ相当で砂浜と桟橋の入水、浮上、帰還、移動、ルーラ、夜景、花火8種、鑑賞地点、望遠鏡、写真ポーズを確認。新月・上弦・満月・下弦を固定日時で確認。ローカルのWorkerと3画面で2人の潜水と途中入室時の状態を確認。Neon Clubの内装・看板に差分なし。

## 5. 次の作業
未完了の項目なし。実装4件（8f7ee9a、2d8ea3a、800c65c、3b64bb5）をmainにpushし、各回のPages反映を確認。最終実装のGitHub Actions 51069782037成功。公開URL https://nanasisan12345-ops.github.io/gikorave-3d2/ がHTTP 200で公開HTMLがローカルビルドと一致。公開ページでPC・スマホ縦相当とも入室、29の行き先、地下街、宴会場、港への移動とWebGL表示を確認。公開画面は一人用、通信の検証はローカルWorkerで実施。確認用画像127枚はローカルの Build/screenshots-20261222/ に保存（Git管理外）。

## 6. 注意点・判断
ブロッカーなし。参考画像に合わせ既存のローポリ表現と衝突判定を使用。スマホは縦画面エミュレーション。店と室内の座標や名称は既存の街に合わせた。外部の有料サービス追加・プラン変更なし。

## 7. 未コミット
公開確認の記録を最後にコミット。対象外の変更、未コミットの変更ともになし。

完了
