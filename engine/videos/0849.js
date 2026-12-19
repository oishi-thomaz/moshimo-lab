import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の親が、元気なうちに終活したら？（台本 S268・リアル版）
// 背景 engine/real/0849/scenes.py（お正月の実家のこたつ：荷物 → 段ボール・郊外の一戸建て・帰りの電車）、人物 sprites.py（娘・白髪の父）
// 相続税・制度の話はしない。お墓・お葬式・死の場面は出さない。親を責めない。電車の会社のロゴは出さない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0849/';
const BG = ['mess', 'neat', 'house', 'train'];
const SP = ['d_stand', 'd_mikan', 'd_phone', 'd_think', 'd_memo', 'd_smile', 'f_open', 'f_close', 'f_smile'];

makeGfx({
  bubs: { engi: ['縁起でも…', '#fff', '#3a4a6a'], kyoyu: ['通帳と保険は ここ', '#2a1a00', '#ffd27a'], nani: ['話さないままだと…？', '#fff', '#464c5c'], memo: ['正月に 話せてよかった', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .note{position:absolute;left:560px;top:1060px;width:300px;height:200px;margin-left:-150px;border-radius:10px;background:#3a5a8a;box-shadow:0 16px 34px rgba(0,0,0,.4);opacity:0;text-align:center;color:#fff}
#gfx .note b{display:block;margin:44px 24px 0;padding:14px 0;border-radius:8px;background:#fbfaf2;color:#2a3a5a;font:900 46px/1.1 "Noto Sans CJK JP",sans-serif}
#gfx .big{position:absolute;left:50%;top:360px;width:960px;margin-left:-480px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .big b{display:block;font-size:130px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .big span{display:block;font-size:46px;margin-top:12px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .grid{position:absolute;left:50%;top:300px;width:640px;margin-left:-320px;opacity:0}
#gfx .grid .g{display:grid;grid-template-columns:repeat(10,1fr);gap:8px}
#gfx .grid .g i{display:block;height:54px;background:#5a5e6a;clip-path:polygon(50% 0,100% 40%,100% 100%,0 100%,0 40%)}
#gfx .grid .lg{margin-top:18px;text-align:center;color:#fff;font-size:38px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:24px}
#gfx .bars .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:62px;font-size:58px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="note" id="note"><b>終活ノート</b></div>
<div class="big" id="big"><b id="bigB"></b><span id="bigS"></span></div>
<div class="grid" id="grid"><div class="g" id="gg">${'<i></i>'.repeat(100)}</div><div class="lg" id="glg"></div></div>
<div class="bars" id="bars">${[0, 1].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>`,
  ids: ['note', 'big', 'grid', 'bars'],
});
// こたつの上に 終活ノートがドンと置かれる
function note(t, t0) {
  const e = $g('note'), u = clamp((t - t0) / 0.18);
  e.style.opacity = u > 0 ? 1 : 0;
  e.style.transform = `translateY(${(1 - u) * -300}px) rotate(${-6 + u * 2}deg) scale(${1 + (1 - easeBack(u)) * 0.15},${u >= 1 ? 1 - 0.06 * Math.max(0, 1 - (t - t0 - 0.18) / 0.15) : 1})`;
}
function big(t, b, s) { $g('big').style.opacity = fade(t, 0.05, 99, 0.25); $g('bigB').textContent = b; $g('bigS').textContent = s; }
// 空き家100軒：相続 57.9%
function grid(t, n, col, lab) {
  $g('grid').style.opacity = fade(t, 0.05, 99, 0.25);
  const c = $g('gg').children, k = Math.round(n * clamp((t - 0.2) / 0.8));
  for (let i = 0; i < 100; i++) c[i].style.background = i < k ? col : '#5a5e6a';
  $g('glg').innerHTML = lab;
}
function bars(t, rows) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = easeOut(clamp((t - 0.15 - i * 0.35) / 0.8));
    const w = 20 + v * 560 * u;
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 680) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
}

// ---------- 置き場所（こたつの向こうに座っている。こたつ布団より下は隠す） ----------
const KT = 1240;
const DAU = { x: 330, y: 1620, h: 820, clip: KT }, DAD = { x: 790, y: 1620, h: 840, clip: KT };
const TP = 0.3;
function shot0(t) {
  swap('mess', 'neat', t, TP + 0.1, 0.12, 3.0, 1.0, 1.03, 0, 0, 0.05, 0.08);
  chr(t < TP + 0.3 ? 'd_smile' : 'd_mikan', Object.assign({ sy: breathe(t) }, DAU));
  chr(t < TP + 0.3 ? 'f_smile' : 'f_open', Object.assign({ sy: breathe(t + 0.4) }, DAD));
  note(t, TP);
  el.flash.style.opacity = t > TP + 0.1 && t < TP + 0.17 ? 0.2 : 0;
  return S;
}
function sFreeze(t, d) {      // みかんを持ったまま固まる娘。向かいの父は 縁起でもない と言いかけて、口を閉じる
  shot('neat', t, d, 1.02, 1.06, 0.1, 0.15, 0.08, 0.12);
  chr('d_mikan', DAU);
  const t0 = d * 0.62;
  chr(t < t0 ? 'f_open' : 'f_close', Object.assign({ sy: breathe(t) }, DAD));
  if (t > d * 0.45 && t < t0 + 0.6) bub('engi', 800, 760, t, d * 0.45, t0 + 0.6);
  return S;
}
function sNet(t, d) {         // ネットの本音から。終活を嫌がる親
  shot('neat', t, d, 1.0, 1.04, 0, 0, 0.05, 0.08, 0.6);
  chr('d_mikan', Object.assign({ dark: 0.6 }, DAU)); chr('f_close', Object.assign({ dark: 0.6 }, DAD));
  setHud('ネットの本音（ガールズちゃんねる）', '12月', 1);
  return S;
}
function sDay1(t, d) {        // 1日目。実家の通帳と保険の置き場所が、家族のグループに共有される
  shot('neat', t, d, 1.0, 1.05);
  chr('d_phone', Object.assign({ sy: breathe(t) }, DAU));
  chr('f_smile', Object.assign({ sy: breathe(t + 0.4) }, DAD));
  bub('kyoyu', 360, 760, t, d * 0.3);
  setHud('日本中の親が 元気なうちに終活', '1日目', 1);
  return S;
}
function sQ(t, d) {           // でも、話し合わないまま親がいなくなると、何が起きるのか
  shot('house', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('d_think', { x: 540, y: 1780, h: 940, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 540, 760, t, 0.3);
  return S;
}
const DIM = () => shot('house', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sBig = (b, s, hud, yr, top) => (t, d) => {
  DIM(); big(t, b, s); setHud(hud, yr, 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
const sGrid = (n, col, lab, hud, top) => (t, d) => {
  DIM(); grid(t, n, col, lab); setHud(hud, '2024年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.6, d, 0.25), top[2]);
  return S;
};
const AK = '空き家所有者実態調査（相続した空き家）';
const sBars = (top) => (t, d) => {
  DIM(); bars(t, [['相続の前に 対策あり', 1, '#8a90a0', '基準'], ['対策なし', 1.53, RED, '約1.5倍']].map(([a, v, c, x]) => [a, v / 1.6, c, x]));
  setHud('そのまま空き家で持ち続ける割合', '2024年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.6, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。帰りの電車で、娘が 実家の話し合いメモ を読み返している
  shot('train', t, d, 1.0, 1.05);
  chr('d_memo', { x: 540, y: 1760, h: 940, sy: breathe(t), lift: Math.sin(t * 9) * 2 });
  bub('memo', 540, 780, t, d * 0.35);
  setHud('日本中の親が 元気なうちに終活', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：相続した空き家の約8割は、親と何も決めないまま引き継がれていた
  shot('house', t, d, 1.0, 1.05);
  setTop('結果：何も決めないまま 引き継がれた', '約8割', fade(t, 0.3, d, 0.25), GOLD);
  chr('d_think', { x: 540, y: 1780, h: 940, sy: breathe(t) });
  setHud('相続前に対策なし 77.0%', '2024年', 1);
  return S;
}
function sTwist(t, d) {       // 実家を空き家にしていたのは、縁起でもない の一言だった
  shot('mess', t, d, 1.02, 1.06, 0.1, 0.15, 0.08, 0.12, 0.85);
  chr('d_smile', DAU);
  chr('f_open', Object.assign({ sy: breathe(t) }, DAD));
  bub('engi', 800, 760, t, d * 0.4);
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('neat', t, d, 1.0, 1.03, 0, 0, 0.05, 0.08);
  chr('d_mikan', DAU); chr('f_smile', Object.assign({ sy: breathe(t) }, DAD));
  return S;
}

const NARR = {
  '持った': 'もった', '固まる': 'かたまる', '娘': 'むすめ', '向かい': 'むかい', '父': 'ちち', '縁起': 'えんぎ', '言いかけて': 'いいかけて', '口': 'くち', '閉じる': 'とじる', '本音': 'ほんね', '終活': 'しゅうかつ',
  '嫌がる': 'いやがる', '親': 'おや', '1日目': 'いちにちめ', '実家': 'じっか', '通帳': 'つうちょう', '保険': 'ほけん', '置き場所': 'おきばしょ', '家族': 'かぞく', '共有': 'きょうゆう', '話し合わない': 'はなしあわない',
  '何が起きる': 'なにがおきる', '日本': 'にほん', '空き家': 'あきや', '900万戸': 'きゅうひゃくまんこ', '空き家率': 'あきやりつ', '13.8%': 'じゅうさんてんはちパーセント', '過去最多': 'かこさいた',
  '30年': 'さんじゅうねん', '約2倍': 'やくにばい', '持つ': 'もつ', '1位': 'いちい', '相続': 'そうぞく', '57.9%': 'ごじゅうななてんきゅうパーセント', '前': 'まえ', '何か': 'なにか', '対策': 'たいさく', '家': 'いえ',
  '23.0%': 'にじゅうさんパーセント', '持ち続ける': 'もちつづける', '割合': 'わりあい', '約1.5倍': 'やくいってんごばい', '1か月後': 'いっかげつご', '帰り': 'かえり', '電車': 'でんしゃ', '話し合い': 'はなしあい',
  '読み返して': 'よみかえして', '結果：': '結果、', '結果': 'けっか', '約8割': 'やくはちわり', '何も': 'なにも', '決めない': 'きめない', '引き継がれて': 'ひきつがれて', '一言': 'ひとこと', '話': 'はなし',
};
const P = planTimes([
  ['みかんを持ったまま固まる娘。', (t, d) => sFreeze(t, 2 * d)],
  ['向かいの父は 縁起でもない と<br>言いかけて、口を閉じる。', (t, d) => sFreeze(t + d, 2 * d)],
  ['ネットの本音から。<br>終活を嫌がる親', (t, d) => sNet(t, 2 * d)],
  ['（ガールズちゃんねる 12月）。', (t, d) => sNet(t + d, 2 * d)],
  ['1日目。実家の通帳と保険の<br>置き場所が、', (t, d) => sDay1(t, 2 * d)],
  ['家族のグループに共有される。', (t, d) => sDay1(t + d, 2 * d)],
  ['でも、話し合わないまま<br>親がいなくなると、', (t, d) => sQ(t, 2 * d)],
  ['何が起きるのか。', (t, d) => sQ(t + d, 2 * d)],
  ['日本の空き家は900万戸。<br>空き家率13.8%で、過去最多', (t, d) => sBig('900万戸', '日本の空き家（空き家率13.8%）', '住宅・土地統計調査', '2023年', ['空き家', '過去最多', GOLD])(t, 2 * d)],
  ['（2023年 住宅・土地統計調査）。', (t, d) => sBig('900万戸', '日本の空き家（空き家率13.8%）', '住宅・土地統計調査', '2023年', ['空き家', '過去最多', GOLD])(t + d, 2 * d)],
  ['30年で、約2倍にふえた。', sBig('約2倍', '1993年 → 2023年の30年で', '住宅・土地統計調査', '2023年', null)],
  ['空き家を持つことになった<br>きっかけの1位は、', (t, d) => sGrid(0, GOLD, '空き家100軒なら', AK, null)(t, 2 * d)],
  ['相続。57.9%（2024年<br>空き家所有者実態調査）。', (t, d) => sGrid(58, GOLD, `<span style="color:${GOLD}">相続した空き家 57.9%</span>`, '空き家所有者実態調査', ['空き家を持ったきっかけ1位', '相続 57.9%', GOLD])(t + d, 2 * d)],
  ['相続の前に、何か対策を<br>していた家は、23.0%だけ。', sGrid(23, GREEN, `<span style="color:${GREEN}">相続の前に 対策していた 23.0%</span>`, AK, ['相続の前に 対策していた', '23.0%だけ', GREEN])],
  ['対策をしなかった家は、<br>そのまま空き家で', (t, d) => sBars(null)(t, 2 * d)],
  ['持ち続ける割合が、約1.5倍。', (t, d) => sBars(['そのまま空き家で持ち続ける', '約1.5倍', RED])(t + d, 2 * d)],
  ['1か月後。帰りの電車で、娘が<br>実家の話し合いメモを', (t, d) => sMonth(t, 2 * d)],
  ['読み返している。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：相続した空き家の<br>約8割は、', (t, d) => sKekka(t, 2 * d)],
  ['親と何も決めないまま<br>引き継がれていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['実家を空き家にしていたのは、', (t, d) => sTwist(t, 2 * d)],
  ['縁起でもない の一言だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['親と、実家の話を<br>したことある？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0849',
    v2: true,
    hookLine: 'お正月の実家のこたつの上に、終活ノートがドンと置かれ、押し入れの荷物が一瞬で段ボールに片づく。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中の親が、元気なうちに終活したら？',
    titleHtml: 'もしも日本中の<br>親が、元気なうちに<br>終活したら？',
    mood: 'emotional', seed: 849, hits: [TP, P.at(8, 0.3)], risers: [P.at(6)], impacts: [P.at(8, 0.6), P.at(12, 0.6), P.at(13, 0.5), P.at(15, 0.5), P.at(18, 0.3)],
    sfx: [[TP, 'whoosh'], [TP + 0.1, 'poof'], [P.at(2, 0.3), 'whoosh'], [P.at(6, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '親と、実家の話をしたことある？',
    caption: 'もしも日本中の親が、元気なうちに終活したら？\n\nお正月の実家のこたつの上に、終活ノートがドンと置かれ、押し入れの荷物が一瞬で段ボールに片づく。\nみかんを持ったまま固まる娘。向かいの父は 縁起でもない と言いかけて、口を閉じる。\nネットの本音から。終活を嫌がる親（ガールズちゃんねる 12月）。\n1日目。実家の通帳と保険の置き場所が、家族のグループに共有される。\n\n日本の空き家は900万戸。空き家率13.8%で、過去最多（2023年 住宅・土地統計調査）。30年で、約2倍にふえた。\n空き家を持つことになったきっかけの1位は、相続。57.9%（2024年 空き家所有者実態調査）。\n相続の前に、何か対策をしていた家は、23.0%だけ。\n対策をしなかった家は、そのまま空き家で持ち続ける割合が、約1.5倍。\n\n結果：相続した空き家の約8割は、親と何も決めないまま引き継がれていた。\n実家を空き家にしていたのは、縁起でもない の一言だった。\n\n年末に帰省する兄弟に 正月に話そ って送って。\n\n親と、実家の話をしたことある？ コメントで教えて。\n\n※もしもの話です。約8割は、相続前に対策をしなかった 77.0% の言い換えです。人物は架空です\n出典：総務省統計局 令和5年住宅・土地統計調査 住宅数概数集計（空き家900万戸・空き家率13.8%・1993年から30年で約2倍）／国土交通省 令和6年空き家所有者実態調査 結果のポイント（取得方法 相続57.9%・相続前に対策あり23.0%（なし77.0%）・対策なしは空き家として所有され続けている割合が約1.5倍）',
    hashtags: ['もしもラボ', 'もしも', '終活', '実家', '大人の本音'],
    endStats: [['何も決めないまま 引き継いだ', '約8割', '相続した空き家（2024年）'], ['日本の空き家', '900万戸', '2023年・過去最多'], ['空き家のきっかけ1位', '相続 57.9%', '2024年']],
    sources: '出典：総務省 住宅・土地統計調査（2023年）・国土交通省 空き家所有者実態調査（2024年）<br>※人物は架空です',
  },
}));
