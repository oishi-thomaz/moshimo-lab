# make-moshimo：もしもラボの台本と動画（today.mjs に ■ make-moshimo が出たとき。Opus のサブエージェント）

today.mjs の行が、今日やることを決めている（台本の返事を動画にする／動画にした台本の done を送る／台本の候補を8本出す）。出ていないことはやらない。
2026/11/03〜 台本は承認制（ゆうとの決定）。承認されていない台本は動画にしない。

## 1. 台本
a. 返事を取り込む：moshimo-analytics の data/state.json の scripts を見る（today.mjs の 台本の返事を動画にする の行がその番号）。status が ok（この台本でOK）と fix（直してOK。feedback の指示どおりに直す）で done がないものを、今回ぜんぶ動画にする（下の 2.）。plan/scripts.md の状態を 承認済み（fix は 承認済み（修正あり）と指示を書き写す）にし、動画にしたら 制作済み NNNN にする。skip は 見送り にする。動画にした台本は reports/outbox/scripts-done-YYYY-MM-DD.json に {"done": ["S11", ...]} を書いて `node tools/run.mjs scripts <ファイル>`。
b. 台本の候補を出す（today.mjs に 台本の候補を8本出す が出たとき。在庫＝投稿サーバーの承認待ちと承認済み＋書き出し前の回＋承認済みでまだ動画にしてない台本 が10本（5日分。2026/12/26〜 1日2本）を下回っていて、返事待ちがない）：先に plan/STRATEGY.md の 000000 と plan/RULES.md の 9（5秒の関門）を読み、`node tools/tiktok-stats-ingest.mjs`（moshimo-analytics で。引数なし＝見るだけ）で直近の5秒の継続率と稼いでいる回を見る。題材は ① 体の代償 4本・② 会社とお金の仕組み 2〜3本・③ お金の足し算 1〜2本。当たった回の別の切り口を必ず1本入れる。15本ぶん考えて、9 の自己採点で全部 はい の8本だけ出す（8本に届かなければ、届いた本数だけ出す。埋めない）。数字は書く前に WebSearch で一次資料（論文・官公庁・公式）を確かめ、note に出典と計算式を書く。今までの題名（plan/scripts.md の ### と engine/videos）と同じ題を出さない。見本は plan/scripts.md の 2026/12/26 第24弾。ゆうとの返事は毎朝8:00なので、候補 → 返事 → 動画 → 書き出し → 承認 → 投稿 と3日ほどかかる。切れる前に出す。弾の頭に 作る順 を書き、動画にするときはその順で plan/queue.txt に入れる。
c. plan/scripts.md に 返事待ち で足して commit・push し、moshimo-analytics の reports/outbox/scripts-YYYY-MM-DD.json に {"add": [{"id": "S11", "title": "もしも〇〇が消えたら？", "pillar": "社会の消えたら", "lines": ["1行目", ...], "ask": "質問", "note": "根拠を1行"}, ...]} を書いて commit・push、`node tools/run.mjs scripts <ファイル>` で SNS司令室の 承認待ち に出す。続けて reports/outbox/scripts-YYYY-MM-DD-notice.json に {"message": "もしもラボの台本の候補を◯本、承認待ちに入れた。この台本でOK・直してOK・見送り を押して。"} を書いて `node tools/run.mjs notice <ファイル>`（1通）。
d. 返事が来るまで、承認されていない台本は動画にしない。
動画にした台本の done を送る だけが出ているとき（前の回が途中で止まった）：plan/scripts.md の 制作済み NNNN を確かめて、reports/outbox/scripts-done-YYYY-MM-DD.json に {"done": [...]} を書いて `node tools/run.mjs scripts <ファイル>` だけやる。

### 作り直しの台本（S304・S305 など。柱に 〇〇 の作り直し と書いてあるもの）
元の番号の背景・人物（engine/real/<元の番号>/）を写して使い、新しい番号で作る。変えるのは台本どおりの冒頭・声・字幕・図解だけ。Blender の撮り直しは足りない絵だけにする。

## 2. 動画にする
題名の次の2行（0〜約5秒）の絵は、言葉と同じ結末をその場で見せる（数字を大きく出す・困る人を大きく映す）。人物が固まるだけの絵で始めない。
2026/12/12〜 ゆうとの決定：動画は全部リアル版（Blender の背景＋いつもの人物）で作る。docs/REAL.md を最後まで読んで、その 1本の作り方 のとおりに作る（engine/real/<番号>/ と engine/videos/<番号>.js。見本は 0692r）。今の作り（three.js だけ）で新しい回は作らない。在庫に残っている今の作りの回は作り直さずにそのまま出す（v2 への作り直しもしない）。1日2本（2026/12/26〜。plan/STRATEGY.md の 000000 の ①②③）。
作るのは 1.a で取り込んだ承認済みの台本だけ（台本の文はそのまま使う。fix は指示どおりに直してから）。moshimo-analytics の notes/insights.md・最新の analysis/YYYY-MM-DD.md の 傾向・data/tiktok-studio.jsonl を読んで、伸びている型・避ける型を反映する。plan/STRATEGY.md（最優先。特に 000000）→ docs/PRODUCTION.md（最後まで。2. 構成 の v2 の形）→ plan/RULES.md の順に読んで完全に従う。何を作るかは PRODUCTION.md の決め方（1日2本（STRATEGY.md の 000000）、挑戦は週3本まで（挑戦の回は META に trial: true）→ 柱は series ごとに no 順）。新しい回は全部 META に v2: true と hookLine と series。0秒目＝サムネ・0.6秒以内に異変・いつもの日常なし・10〜12秒ごとに次を見たくなる一言・61〜65秒。queue には A・B・C が同じ型で2本続かないように差し込む（1日4本）。リアル版の回は、書き出し前に残っている今の作りの回より前に入れる（2026/12/12 ゆうと：12/14 の書き出しからリアル版。今の作りの回はそのあとに順に出す）。数字は必ず WebSearch・WebFetch で一次資料まで確かめ、確かめられない数字は使わない。1本ごとに静止画（0・0.4・1・2・3秒を含む15枚）を書き出して全部目で見て、0秒目がサムネとして成り立つか・0.6秒までに異変があるか・隠れ・文字のかぶり・はみ出し・暗すぎ・エラーがないかを確かめてから commit。新しい部屋・小物・人物の見た目は engine/real/lib に足して、docs/REAL.md の 3・4 の一覧に書き足す。避けるもの：実在の国が消える話・戦争・実在の人物（政治家・有名人・ネットミームの元の人も）・実在ブランドの見た目・生々しいグロ・食事や水を極端に削るお題。
1本できるごとに commit・push する（途中で止まっても、できた分は次の朝 5:20 に書き出される）。全部できたら、在庫（plan/queue.txt の書き出し前の本数）を最後の返答に書く。
最後の返答：作った番号・タイトル・シリーズの区分と hookLine、台本の候補を出したならその番号。
