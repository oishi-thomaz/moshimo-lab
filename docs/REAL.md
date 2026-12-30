# もしもラボ リアル版の作り方（2026/12/12〜 全部この作り）

2026/12/12 ゆうとの決定：これからこれでいこう（見本 0692r：もしもカスハラ客に、出禁のハンコが押せたら？）。
2026/12/14 の書き出しから、新しく動画にする回は全部この作り。もう作ってある今の作り（three.js だけ）の回は、作り直さずにそのまま出す。

## 何が変わるか
- 背景：Blender（Cycles）で作った写真みたいな1枚。場面ごとに1枚（1本で3〜6枚）。カメラの寄り・横移動は三次元の中でなく、写真をゆっくり寄せて見せる（shot()）。
- 人物：いつものもしもラボの箱の人形（three.js の makePerson と同じ形）を Blender で作り直し、背景と同じ光と影で描いた透過PNG。ポーズごとに1枚撮って、コマ送り・弾み・伸び縮みで動かす。
- 吹き出し・図解・地図・人の数のグラフ：今までどおり HTML（#gfx）。
- 字幕・ナレーション・BGM・題名・最後のカード・META：今までと同じ（runStory・build.sh はそのまま）。
- やめたこと（2026/12/12 までに試して、ゆうとが却下）：ピクサー風に作った人物、MakeHuman の体、Blender Studio のキャラ（Rain・Snow など）。顔や頭身を変えない。人物はいつもの箱の人形のまま。

## ファイル
| 場所 | 中身 |
|---|---|
| engine/real/lib/kit.py | Blender の土台（reset・mat・noisy・fabric・wood・glass・emit・imgmat・cube・cyl・sphere・plane・lathe・area・point・world・camera・render） |
| engine/real/lib/props.py | よく使う小物（emit_img 光る画像・window_glass 店のガラス・products_shelf 商品棚・frame 細い枠） |
| engine/real/lib/blocky.py | 人物（Person）。形はいつもの makePerson |
| engine/real/lib/spr.py | 人物を撮る土台（stage・shoot・walk・go） |
| engine/real/lib/spritemeta.py | 撮った人物を同じ枠で切り抜いて meta.json を書く |
| engine/real/<番号>/real.json | {"scenes": [背景の名前...], "ref": "基準の立ち姿の人物", "copy": [エンジンにも渡す画像]} |
| engine/real/<番号>/tex.py | 看板・マークなどの画像（Pillow。なくてもよい） |
| engine/real/<番号>/scenes.py | 背景（scenes.py -- <名前> <samples> <scale>） |
| engine/real/<番号>/sprites.py | 人物（sprites.py -- <samples> <scale> [名前...]） |
| engine/real.js | 重ねて動かす共通部品（shot・swap・chr・plate・screenRect・makeGfx・bub・hearts・wrap・loadReal と動きの部品） |
| engine/videos/<番号>.js | その回の場面（見本 engine/videos/0692r.js） |
| tools/real-assets.sh | 素材を作る（--preview で荒く速く） |
| engine/assets/real<番号>/ | できた素材。git には入れない（重いので）。Actions が作る |

## 1本の作り方（make-moshimo のサブエージェント）
0. 用意（1回だけ）：`python3.13 -m venv /home/claude/bvenv && /home/claude/bvenv/bin/pip install -q bpy==5.3.1 pillow numpy`（python3.13 がなければ `uv venv -p 3.13 /home/claude/bvenv` で作って `uv pip install -p /home/claude/bvenv/bin/python bpy==5.3.1 pillow numpy`）。
1. 台本から場面を割る：0秒目（サムネ）・異変・各段・結果・最後の質問。背景は3〜6枚に収める（同じ背景を寄りと引き・暗くして図解の下地に使い回す）。人物はポーズ15〜30枚。
2. `cp -r engine/real/0692r engine/real/<番号>`。real.json の scenes と ref を書き換える。
3. 背景（scenes.py）：場所ごとに関数を1つ。使える部屋は 0692r の store（コンビニの中・F＝店員側から客側を見る／C＝客側からレジを見る）・storefront（店の外観）・home（和室・こたつ・夕方の窓）。新しい場所はこれを手本に作る。
   - 2026/12/14 に足した部屋（engine/real/lib/rooms.py。from rooms import *）：dining(light=morning/night, table_props=rice/nabe/none, cam=wide/table/fridge/low)（ダイニングキッチンと食卓）・open_fridge(n)（開いた冷蔵庫の中）・bedroom()（和室に布団・障子の朝の光）・office(mode=window/floor/dim)（島の机とモニター・左に窓）・street(green, k)（ビルの谷間の歩道。green で木と芝生）・park(season, view=bench/path)（公園のベンチ）・station(mode=gate/platform)（改札・ホーム）・onsen(mode=noren/bath/lounge, sign_tex)（温泉ののれん・内湯・休憩所）・site()（工事現場の鉄骨と足場）・new_room(lit)（家具のない新しい部屋）・party()（座敷の宴会）。小物 rice_bowl・soup_bowl・donabe。窓や障子の枠は _bars（光る面の手前に四辺だけ。面全体の板を前に置くと光が隠れる）。kit の cube は頂点に位置が焼き込まれるので、回すときは作ったあとに rotation_euler を触らず rot= で渡す。
   - 2026/12/17 に足した部屋（engine/real/lib/rooms2.py。from rooms2 import *）：night_town(lit_from)（夜のマンション群の窓の明かり。-99＝全部つく・0＝左半分が消えた・99＝全部消えた）・yoshitsu(mode=tv/dark/read/morning/noon/unplug)（洋室の寝室：ベッド・テレビ・豆電球・カーテン。ベッドの人は chr の clip で掛け布団から上だけ見せる）・stairs()（駅の階段とエスカレーター）・living(mode=mess/clean/bath)（夜のリビング：ソファ・洗い物の山・洗濯かご）・train_car()（通勤電車の車内・ロングシート・つり革）・juku_night(cars)（夜の塾の前と迎えの車。看板は REAL_TEX の juku_sign.png）・carport(car, view=house/busstop)（郊外の一戸建てと駐車場のミニバン／田舎の駅前のバス停）・kyutoshitsu()（会社の給湯室）。
   - 2026/12/19 に足した部屋（engine/real/lib/rooms3.py。from rooms3 import *）：hospital(mode=hall/room)（病院の産科の廊下：左にベンチ・右に引き戸と札／陣痛室：手すりつきのベッド・モニターの台・カーテン）・gym(light=morning/evening)（市民体育館のバドミントンのコート：木の床・白い線・ネット・高い窓）・jikka(mode=mess/neat)（お正月の実家の和室：こたつとみかん・障子の昼の光・左に押し入れ。mess は荷物があふれ、neat は段ボールに詰めて積んである、plain はふすまを閉めたふつうの和室）。
   - 2026/12/22 に足した部屋（engine/real/lib/rooms4.py。from rooms4 import *）：ekimae_xmas()（クリスマス前の夕方の駅前・長いベンチ・イルミネーション）・kotatsu_room(tv=on/off/mark/None, n_mikan, light=night/day, cam=wide/close)（こたつの居間。mark は壁に四角い跡だけ）・oneroom(mode=dark/ring/night/day)（一人暮らしのワンルーム。ring はスマホの着信で明るい）・roka()（マンションの廊下の玄関ドア）・truck(full)（配送トラックの荷台・夕方）・hikidashi(kusuri)（会社の机の引き出しを上から）・cafe()（窓ぎわの横長テーブル）・classroom(view=seats/board, board=画像)（高校の教室）・gakko_roka()（学校の廊下）・sento(on)（夕方の商店街の銭湯／空き地）・asagohan(stage=0〜3)（朝の食卓の寄り）・yushoku(what=karaage/fish/cans)（夜の食卓の寄り）・kandana(n)（台所の棚のサバ缶）。小物 onigiri・tamagoyaki・yunomi・sara・mikan・kago・fish_plate・karaage_plate・saba_can・danboru。空は _yuyake()（冬の夕方）。
   - 2026/12/25 に足した部屋（engine/real/lib/rooms5.py。from rooms5 import *）：kotatsu_kane(lay)（こたつの上に札束の山。0 で何もない）・satsuyama(x, y, z, nx, ny, lay)（札束の山だけ）・eigakan(mode=full/few/empty, light=on/dark)（スクリーン側から見た映画館の300席。客席の人もここで作る。dark はほぼ真っ黒になるので、暗くするときは on を shot() の暗さで落とす）・yakiniku(mode=mori/kara/sukoshi/nashi)（焼肉の食べ放題の席。nashi は皿なし）・niku_plate(full)・enmon()（桜と幼稚園の門）・kaigi()（会議室・横長の机とホワイトボード）・elevator()・toshokan()（図書館の読書机と本棚）・teishoku(view=regi/zen)（定食屋のレジ／から揚げ定食の寄り）・genkan()（家の中から見た夕方の玄関）。fbox() は何百個も並べるときの速い箱。
   - 2026/12/26 に足した部屋（engine/real/lib/rooms6.py。from rooms6 import *）：shacho()（社長室：木の壁・大きな机・革のイス・街の窓・本棚。机の向こうの人は clip 1165）・kitsuen()（会社の裏の喫煙所：コンクリートの壁・立つ灰皿・換気の箱）・nomiya()（夜の飲み屋の通り：赤ちょうちんとのれん。店名なし）・reizo_kashi()（菓子パン・スナック・ソーセージ・カップでいっぱいの冷蔵庫。文字なし）・kenyama(n, r, h)（はずれ券の山。tsukamu で撮って重ねる。見本 0877）。
   - 2026/12/30 に足した部屋（engine/real/lib/rooms7.py。from rooms7 import *）：hotel(mode=night/day)（ビジネスホテルの部屋。正面にベッド・左右のスタンド。ベッドに座る人は x 540・clip 1070）・koshitsu()（高い店の個室：漆の机・格子の灯り。酒なし。机の向こうの人は clip 1100、右の開いた戸の外に立つ人は x 880・y 1200・h 500）・satsu_ie()（札束の家。tsukamu で撮って重ねる。見本 0888）。
   - カメラの高さは 1.4〜1.6m、レンズ 28〜32mm（人物の撮り方とそろえる。人物は高さ1.2mから見下ろさずに撮っている）。人物が立つ床が画面の下 1/3 に入るように。
   - 光は明るすぎない：天井の照明 emission 8、area は 160 と 60 くらい、外の光 1.6、world 0.3〜0.6。AgX。白飛び・真っ黒がないか確かめる。
   - ガラスは window_glass（屈折のガラスは黒くなる）。店の中に見せる商品は emit_img の画像を壁より手前に貼る。
   - 看板や店名は架空（もしもマート など）。実在の店・会社・ブランドのロゴや色の組み合わせを使わない。
4. 人物（sprites.py）：Person(名前, skin, shirt, pants, hair, long, skirt, bald, tie, belly, apron, mustache, mouth, scale)。話の中身に合わせて、服・髪・年齢の見た目を毎回決める（例：会社員はシャツ＋ネクタイ・中年は belly と白髪・子どもは scale 0.7・店員は apron）。足りない見た目（メガネ・帽子・スーツの上着・制服など）は blocky.py に足してよい（前の回の素材は作り直されないので、今までの形は変えないこと）。
   - 小物：add_crown（王冠）・add_mark（おでこのマーク画像）・add_sweat（汗）・show(名前, True/False)。
   - 2026/12/14 に足した：eyes_closed(True)（目をつぶる）・add_item(キー, [(w,h,d,'#色',(x,y,z)),...], arm=0/1 か head=True)（手に持つ物・頭の物を箱で組む。'shoe:#色' のように質感も指定可）・add_helmet(色)（工事のヘルメット）・add_tattoo(画像, arm)（腕のタトゥー）。名前が prop_ で始まる撮影は小物あつかいで、足もとの基準がその絵の下のまん中になる（spritemeta）。小物は大きく作って撮り、chr の h で小さく出す。
   - pose(arms, legs, head, yaw, mouth)：three.js のラジアンのまま。arms[0] が画面の左側（キャラの右手）。腕の x がマイナスで前・上、arms[1] の z がプラスで外へ開く。yaw は体の向き（0 が正面、π×0.88 で後ろ姿）。歩きは walk(位相) で4枚。口パクは mouth True/False の2枚。
   - 1本のファイルの中で stage() → Person を作る → pose → shoot('名前') をくり返す。名前は 役_ポーズ（oji_yell1 など）。ref には基準の立ち姿を1つ。
   - 2026/12/22 に足した：engine/real/lib/cast.py（from cast import *）。cast(key, 見た目, {名前: ポーズ}, items=, warm=) で人物を短く書く（POSE に stand・talk・phone・call・think・happy・guts・odoroki・sigh・smile・back、aruki() で歩き4枚、SIT で座った足、MEGANE・CAP・box_item などの小物）。prop('prop_x', 部品, shadow=False) は空中に浮く小物（影なし）。spritemeta は足もとの影が枠で四角く切れないように端を薄くする。
   - 2026/12/25 に足した：engine/real/lib/animals.py（from animals import *）。dobutsu(key, 'inu'/'neko', 色, {名前: dict(pose=tatsu/osuwari/kou/tobi, yaw=, eyes=, mouth=, tilt=)}) で箱の犬と猫（名前は prop_<key>_<名前>。1.8倍で撮るので h は人の背の高さ÷1.8）。rooms5 の tsukamu(f, 倍率) で、部屋の小物（札束・肉の皿・土鍋など）を prop_ の透過PNGとして撮れる（stage() → tsukamu → kage(False) → shoot。見本 0864・0866）。机の上の物を人の手前に重ねたいとき・ポンと入れ替えたいときに使う。
5. 素材を荒く作る：`bash tools/real-assets.sh <番号> --preview`（2コアで7〜8分）。場面を1つ直すときは `--only storeC,oji_yell1`。
6. エンジン（engine/videos/<番号>.js）：0692r.js をコピーして場面を書き換える。
   - 背景：shot(名前, t, 長さ, 寄り0, 寄り1, x0, x1, y0, y1, 暗さ)。溶かすときは swap。
   - 人物：chr(名前, {x, y（足もとの画面座標）, h（背の高さpx）, clip（カウンターの向こうなど、それより下を隠す線）, flip, lift, sx, sy, rot, op, dark})。奥の人ほど y を上・h を小さく。足もとが床に乗って見えるか必ず見る。
   - 動き：breathe（息）・bob（歩きの弾み）・hop（ぴょん）・pop（ぽんと出る）・shake・frames（コマ送り）。止まった人形に見せない。どの場面も人物が何かしている。
   - 吹き出しと図解：makeGfx({bubs, css, html, ids})・bub(キー, x, y, t, 出る秒, 消える秒)・hearts。数字は setTop、出典は setHud（story.js のまま）。
   - 背景の中の板（出禁の扉の灰色など）は plate() と screenRect()。毎フレーム消すものは onFrame で。
   - 場面は wrap(f) で包む。素材は loadReal(DIR, BG, SP, {キー: 'ファイル'}) で読んでから runStory。META は今までどおり（v2: true・hookLine・series・titleHtml・ask・caption・hashtags・endStats・sources）。
   - 2026/12/22 に足した：engine/realkit.js。K.big（大きな数字）・grid（人か四角を100個）・bars・cols・two（左右でくらべる）・line（折れ線）・paper（紙がバン）・chat（スマホのメッセージ）・steam（湯気）と、film({dir, bg, sp, bubs, shot0, plan, narr, send, note, src, meta}) で字幕の時間割・小数と%の読みがな・キャプションまでまとめて作る（見本 0852〜0863）。K.four（研究の4つの組のカード。2026/12/25）も使える。K.gauge（針のメーター。0〜1）と、K.grid の170人まで（per: 16）は 2026/12/30（見本 0882・0885）。題名が長い回は film に start: 4.4 のように最初の字幕の秒を渡す（題名を読み切るため）。K.batt（電池。頭の疲れ・体力）・K.rain（小銭が降る）・K.sheet（足し算の紙。行を足していって合計を赤で出す）は 2026/12/26（見本 0872・0873・0880）。0〜2.8秒は題名の下にシリーズの札が出る（2行の題で y 590、3行で y 710 あたり）ので、HTML の絵は 2行なら 660、3行なら 780 より下に置く。0秒目は、異変がもう始まっている絵にする（途中から始めるには出る秒をマイナスにする）。字幕は1行14.6字まで（英数字は0.62字で数える。超えると3行になる）。
7. 確かめる：静止画15枚（0・0.4・1・2・3秒を含む）を書き出して全部目で見る。いつもの確認（0秒目がサムネになる・0.6秒までに異変・文字のかぶり・はみ出し・暗すぎ）に加えて：人物の足が浮いていない／床にめり込んでいない、人物と背景の光の向きと明るさが合っている、人物の大きさが遠近と合っている、カウンターや机で切った線が自然。`bash tools/flicker.sh <番号>` も通す。
8. commit・push：engine/real/<番号>/ と engine/videos/<番号>.js（素材は入れない）。push すると Actions の real-assets が本番の画質で素材を作って cache に入れる（1本15〜25分）。書き出し（daily-render）はその cache を使う。cache がなければ書き出しの中で作る。

## 本番の画質
背景 40 samples・1080×1920 の 1.1倍、人物 48 samples・1080×1620。確認用（--preview）は背景 8 samples・0.35倍、人物 8 samples・0.4倍（同じ js のまま大きさだけ違う）。

## 気をつけること
- 背景の写真と人物の光をそろえる（人物は上からの柔らかい光＋前から少し＋後ろの縁取り。夜・夕方の部屋は stage(warm=True)）。
- 実在の人物・ブランドの見た目は使わない（RULES.md の 5）。看板の文字は架空の名前。
- 1本で背景6枚・人物30枚くらいまで（Actions の時間）。
- engine/real/<番号>/ を変えると、その回の素材は作り直しになる（Actions の cache の鍵がその回のファイルだけで決まる）。lib を変えても前の回は作り直されない。
