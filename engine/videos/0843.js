import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, shake, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の大人が、算数のテストを受けたら？（台本 S266・リアル版）
// 背景 engine/real/0843/scenes.py（居酒屋の座敷・夜のダイニング）、人物 sprites.py（会社員の男女・白髪の部長・家のパパ・高校生の娘）
// 8÷2(2+2) は書き方があいまいな式なので、どちらが正解とは言わない。算数が苦手な人を笑わない。お酒のブランドは出さない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0843/';
const BG = ['party', 'dining'];
const SP = ['a_stand', 'a_jug', 'a_one', 'a_think', 'a_happy', 'a_calc', 'b_jug', 'b_16', 'b_happy', 'c_jug', 'c_confused', 'd_point', 'k_point'];
const EQ = '8÷2(2+2)＝？';

makeGfx({
  bubs: { one: ['1 でしょ！', '#2a1a00', '#ffd27a'], sixteen: ['いや 16！', '#fff', '#c84a4a'], hmm: ['…どっち？', '#fff', '#464c5c'],
    d1: ['答えは 1！', '#2a1a00', '#ffd27a'], k16: ['16 だって！', '#fff', '#c84a4a'], nani: ['大人の算数って？', '#fff', '#464c5c'],
    warikan: ['割り勘 一瞬！', '#2a1a00', '#ffd27a'], kakko: ['カッコの せい', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .sheet{position:absolute;width:230px;height:128px;margin-left:-115px;border-radius:8px;background:#fbfaf4;box-shadow:0 10px 24px rgba(0,0,0,.35);opacity:0;text-align:center;color:#20242c;font-weight:900}
#gfx .sheet i{display:block;font-style:normal;font-size:20px;color:#c84a4a;padding-top:8px;border-bottom:3px solid #c84a4a;margin:0 26px}
#gfx .sheet b{display:block;font-size:36px;line-height:80px;white-space:nowrap}
#gfx .eq{position:absolute;left:50%;top:640px;width:760px;margin-left:-380px;padding:20px 0;border-radius:28px;background:#fbfaf4;color:#20242c;text-align:center;font:900 92px/1.2 "Noto Sans CJK JP",sans-serif;box-shadow:0 18px 40px rgba(0,0,0,.45);opacity:0}
#gfx .eq span{display:inline-block}
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:24px}
#gfx .bars .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:62px;font-size:60px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .low{position:absolute;left:50%;top:300px;width:940px;margin-left:-470px;display:flex;justify-content:space-between;opacity:0;color:#fff;font-weight:900;text-align:center}
#gfx .low .box{width:440px}
#gfx .low .g{display:grid;grid-template-columns:repeat(10,1fr);gap:6px;margin-bottom:16px}
#gfx .low .g i{display:block;height:38px;border-radius:19px 19px 6px 6px;background:#5a5e6a}
#gfx .low .t{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .low .v{font-size:84px;line-height:1.1;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `${[0, 1, 2].map(i => `<div class="sheet" id="sh${i}"><i>算数テスト</i><b>${EQ}</b></div>`).join('')}
<div class="eq" id="eq">${EQ}</div>
<div class="bars" id="bars">${[0, 1, 2].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>
<div class="low" id="low">${['日本', 'OECD平均'].map((l, j) => `<div class="box" id="lb${j}"><div class="g">${'<i></i>'.repeat(100)}</div><div class="t">${l}</div><div class="v" id="lv${j}"></div></div>`).join('')}</div>`,
  ids: ['sh0', 'sh1', 'sh2', 'eq', 'bars', 'low'],
});
// 答案用紙が バン、バン、バン と配られる（x・y は座卓の上）
const SPOTS = [[230, 1020], [540, 1030], [850, 1020]];
function sheets(t, t0 = 0, gap = 0.12) {
  SPOTS.forEach(([x, y], i) => {
    const e = $g('sh' + i), u = clamp((t - t0 - i * gap) / 0.16);
    e.style.opacity = u > 0 ? 1 : 0; e.style.left = x + 'px'; e.style.top = (y - (1 - u) * 260) + 'px';
    e.style.transform = `rotate(${[-6, 2, 7][i]}deg) scale(${1 + (1 - easeBack(u)) * 0.2})`;
  });
}
function eq(t, t0 = 0.1) {
  const e = $g('eq'); e.style.opacity = fade(t, t0, 99, 0.2); e.style.transform = `scale(${0.6 + 0.4 * easeBack(clamp((t - t0) / 0.35))})`;
}
// 数的思考力の平均点（200点から先を伸ばす）
function bars(t, rows) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = easeOut(clamp((t - 0.15 - i * 0.3) / 0.8));
    const w = 30 + (v - 200) / 100 * 650 * u;
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 760) + 'px'; r.children[2].textContent = u > 0.95 ? v + '点' : '';
  });
  for (let i = rows.length; i < 3; i++) $g('r' + i).style.display = 'none';
}
// レベル1以下の大人（100人なら）
function low(t, n) {
  $g('low').style.opacity = fade(t, 0.05, 99, 0.25);
  [10, 25].forEach((v, j) => {
    const on = j < n, k = on ? clamp((t - 0.2) / 0.8) : 0;
    $g('lb' + j).style.opacity = on ? 1 : 0.25;
    const c = $g('lb' + j).firstChild.children;
    for (let i = 0; i < 100; i++) c[i].style.background = i < v * k ? RED : '#5a5e6a';
    $g('lv' + j).textContent = on && k >= 1 ? v + '%' : '';
    $g('lv' + j).style.color = j ? RED : GOLD;
  });
}

// ---------- 置き場所（座卓の向こうに座っている。座卓より下は隠す） ----------
const TB = 1035;
const SA = { x: 230, y: 1460, h: 720, clip: TB }, SB = { x: 540, y: 1430, h: 690, clip: TB }, SC = { x: 850, y: 1460, h: 720, clip: TB };
function zashiki(t, a, b, c, o = {}) {
  chr(a, Object.assign({ sy: breathe(t) }, SA, o.a || {}));
  chr(b, Object.assign({ sy: breathe(t + 0.4) }, SB, o.b || {}));
  chr(c, Object.assign({ sy: breathe(t + 0.8) }, SC, o.c || {}));
}
const TP = 0.25;
function shot0(t) {
  shot('party', t, 3.0, 1.05, 1.08, 0, 0, 1, 1);
  zashiki(t, 'a_jug', 'b_jug', 'c_jug', t > TP ? { a: { sy: 1 }, b: { sy: 1 }, c: { sy: 1 } } : {});
  sheets(t, TP, 0.11);
  el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.2 : 0;
  return S;
}
function sSplit(t, d) {       // ジョッキを持ったまま固まる大人たち。答えは 1 と 16 で、まっぷたつに割れる
  shot('party', t, d, 1.03, 1.08, 0, 0, 0.1, 0.15);
  const t0 = d * 0.5;
  if (t < t0) zashiki(t, 'a_jug', 'b_jug', 'c_jug');
  else zashiki(t, 'a_one', 'b_16', 'c_confused', { a: hop(t, t0, 0.3, 20), b: hop(t, t0 + 0.15, 0.3, 20) });
  sheets(t, -9);
  if (t > t0) { bub('one', 230, 640, t, t0); bub('sixteen', 560, 610, t, t0 + 0.15); bub('hmm', 860, 640, t, t0 + 0.4); }
  return S;
}
function sNet(t, d) {         // ネットの本音から。8÷2(2+2)＝？ で大もめ
  shot('party', t, d, 1.0, 1.05, 0, 0, 0.05, 0.1, 0.55);
  zashiki(t, 'a_one', 'b_16', 'c_confused', { a: { dark: 0.6 }, b: { dark: 0.6 }, c: { dark: 0.6 } });
  eq(t);
  setHud('ネットの本音（ガールズちゃんねる）', '12月', 1);
  return S;
}
function sDay1(t, d) {        // 1日目。家族のグループで、答えをめぐって親子げんか
  shot('dining', t, d, 1.0, 1.05);
  chr('k_point', { x: 250, y: 1500, h: 760, clip: 1200, sy: breathe(t), lift: Math.abs(Math.sin(t * 5)) * 8 });
  chr('d_point', { x: 830, y: 1520, h: 820, clip: 1200, sy: breathe(t + 0.3), lift: Math.abs(Math.sin(t * 5 + 1.5)) * 8 });
  bub('k16', 270, 720, t, 0.3); bub('d1', 820, 680, t, d * 0.35);
  setHud('日本中の大人が 算数のテスト', '1日目', 1);
  return S;
}
function sQ(t, d) {           // でも、日本の大人の算数の力は、どれくらいなのか
  shot('party', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('a_think', { x: 540, y: 1780, h: 960, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 540, 760, t, 0.3);
  return S;
}
const DIM = (t) => shot('party', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sSurvey = (t, d) => {   // 16〜65歳の大人の力を、31の国と地域でくらべた調査がある
  DIM(t);
  setTop('16〜65歳の大人を くらべた', '31の国と地域', fade(t, 0.3, 99, 0.25), '#fff');
  setHud('OECD 成人スキル調査', '2023年', 1);
  return S;
};
const sBars = (rows, top) => (t, d) => {
  DIM(t); bars(t, rows);
  setHud('数的思考力の平均点（OECD 成人スキル調査）', '2023年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.6, d, 0.25), top[2]);
  return S;
};
const JP = ['日本', 291, GOLD], OE = ['OECD平均', 263, '#8a90a0'], FI = ['フィンランド', 294, BLUE];
const sLow = (n, top) => (t, d) => {
  DIM(t); low(t, n);
  setHud('数的思考力が いちばん下（レベル1以下）の大人', '2023年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.6, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。居酒屋の割り勘が、電卓なしで一瞬で終わる
  shot('party', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08);
  const t0 = d * 0.35;
  zashiki(t, t < t0 ? 'a_calc' : 'a_happy', 'b_happy', 'c_jug', { a: hop(t, t0, 0.3, 20) });
  if (t > t0) bub('warikan', 240, 640, t, t0);
  setHud('日本中の大人が 算数のテスト', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：日本の大人の算数は、世界のトップクラスだった
  shot('party', t, d, 1.0, 1.06, 0, 0, 0.05, 0.1);
  zashiki(t, 'a_happy', 'b_happy', 'c_jug');
  setTop('結果：日本の大人の算数は', '世界のトップクラス', fade(t, 0.3, d, 0.25), GOLD);
  setHud('数的思考力 291点（OECD平均 263点）', '2023年', 1);
  return S;
}
function sTwist(t, d) {       // なのに大もめしたのは、算数の力じゃなく、カッコの書き方のせいだった
  shot('party', t, d, 1.02, 1.06, 0, 0, 0.05, 0.1, 0.6);
  zashiki(t, 'a_one', 'b_16', 'c_confused', { a: { dark: 0.6 }, b: { dark: 0.6 }, c: { dark: 0.6 } });
  eq(t);
  const k = clamp((t - d * 0.5) / 0.4);
  if (k > 0) { $g('eq').innerHTML = `8÷2<span style="color:${k > 0.5 ? '#c84a4a' : '#20242c'}">(2+2)</span>＝？`; bub('kakko', 540, 610, t, d * 0.5); }
  else $g('eq').textContent = EQ;
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('party', t, d, 1.05, 1.08, 0, 0, 1, 1);
  zashiki(t, 'a_jug', 'b_jug', 'c_jug');
  return S;
}

const NARR = {
  '8÷2(2+2)＝？': 'はち わる に かっこ に たす に',
  '8÷2(2+2)': 'はち わる に かっこ に たす に',
  'ジョッキ': 'ジョッキ', '持った': 'もった', '固まる': 'かたまる', '大人': 'おとな', '答え': 'こたえ', '1 と 16': 'いちと、じゅうろく', '割れる': 'われる', '本音': 'ほんね', '大もめ': 'おおもめ',
  '1日目': 'いちにちめ', '家族': 'かぞく', '親子': 'おやこ', '日本': 'にほん', '算数': 'さんすう', '力': 'ちから', '16〜65歳': 'じゅうろくさいからろくじゅうごさい', '31の国': 'さんじゅういちのくに',
  '地域': 'ちいき', '調査': 'ちょうさ', '数的思考力': 'すうてきしこうりょく', '291点': 'にひゃくきゅうじゅういってん', 'OECD平均': 'オーイーシーディーへいきん', '263点': 'にひゃくろくじゅうさんてん',
  '大きく': 'おおきく', '上回った': 'うわまわった', '上': 'うえ', '294点': 'にひゃくきゅうじゅうよんてん', '差': 'さ', '3点': 'さんてん', '下': 'した', 'レベル1以下': 'レベルいちいか', '10%': 'じゅっパーセント',
  '25%': 'にじゅうごパーセント', '4人に1人': 'よにんにひとり', '1か月後': 'いっかげつご', '居酒屋': 'いざかや', '割り勘': 'わりかん', '電卓': 'でんたく', '一瞬': 'いっしゅん', '終わる': 'おわる',
  '結果：': '結果、', '結果': 'けっか', '世界': 'せかい', '書き方': 'かきかた',
};
const P = planTimes([
  ['ジョッキを持ったまま<br>固まる大人たち。', (t, d) => sSplit(t, 2 * d)],
  ['答えは 1 と 16 で、<br>まっぷたつに割れる。', (t, d) => sSplit(t + d, 2 * d)],
  ['ネットの本音から。', (t, d) => sNet(t, 2 * d)],
  ['8÷2(2+2)＝？ で大もめ<br>（ガールズちゃんねる 12月）。', (t, d) => sNet(t + d, 2 * d)],
  ['1日目。家族のグループで、<br>答えをめぐって親子げんか。', sDay1],
  ['でも、日本の大人の算数の力は、<br>どれくらいなのか。', sQ],
  ['16〜65歳の大人の力を、<br>31の国と地域でくらべた', (t, d) => sSurvey(t, 2 * d)],
  ['調査がある（2023年<br>OECD 成人スキル調査）。', (t, d) => sSurvey(t + d, 2 * d)],
  ['日本の大人の 数的思考力 は、<br>291点。', (t, d) => sBars([JP, OE], null)(t, 2 * d)],
  ['OECD平均の263点を<br>大きく上回った。', (t, d) => sBars([JP, OE], ['OECD平均より', '+28点', GOLD])(t + d, 2 * d)],
  ['いちばん上のフィンランドは<br>294点。', (t, d) => sBars([FI, JP, OE], null)(t, 2 * d)],
  ['日本との差は、<br>わずか3点。', (t, d) => sBars([FI, JP, OE], ['フィンランドとの差', 'わずか3点', BLUE])(t + d, 2 * d)],
  ['いちばん下のレベル1以下の<br>大人は、日本では10%。', sLow(1, ['日本', '10%', GOLD])],
  ['OECD平均では25%。<br>4人に1人。', sLow(2, ['OECD平均', '25%', RED])],
  ['1か月後。居酒屋の割り勘が、<br>電卓なしで一瞬で終わる。', sMonth],
  ['結果：日本の大人の算数は、', (t, d) => sKekka(t, 2 * d)],
  ['世界のトップクラスだった。', (t, d) => sKekka(t + d, 2 * d)],
  ['なのに大もめしたのは、<br>算数の力じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['カッコの書き方の<br>せいだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['8÷2(2+2)、<br>あなたの答えは？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0843',
    v2: true,
    hookLine: '居酒屋のテーブルに、8÷2(2+2)＝？ の答案用紙が、全員の前にバン、バン、バンと配られる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の大人が、算数のテストを受けたら？',
    titleHtml: 'もしも日本中の<br>大人が、算数の<br>テストを受けたら？',
    mood: 'mystery', seed: 843, hits: [TP, P.at(8, 0.3)], risers: [P.at(5)], impacts: [P.at(8, 0.6), P.at(11, 0.5), P.at(13, 0.6), P.at(15, 0.3)],
    sfx: [[TP, 'whoosh'], [TP + 0.11, 'whoosh'], [TP + 0.22, 'whoosh'], [P.at(1, 0.4), 'alarm'], [P.at(5, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '8÷2(2+2)、あなたの答えは？',
    caption: 'もしも日本中の大人が、算数のテストを受けたら？\n\n居酒屋のテーブルに、8÷2(2+2)＝？ の答案用紙が、全員の前にバン、バン、バンと配られる。\nジョッキを持ったまま固まる大人たち。答えは 1 と 16 で、まっぷたつに割れる。\nネットの本音から。8÷2(2+2)＝？ で大もめ（ガールズちゃんねる 12月）。\n1日目。家族のグループで、答えをめぐって親子げんか。\n\n16〜65歳の大人の力を、31の国と地域でくらべた調査がある（2023年 OECD 成人スキル調査）。\n日本の大人の 数的思考力 は、291点。OECD平均の263点を大きく上回った。\nいちばん上のフィンランドは294点。日本との差は、わずか3点。\nいちばん下のレベル1以下の大人は、日本では10%。OECD平均では25%。4人に1人。\n\n結果：日本の大人の算数は、世界のトップクラスだった。\nなのに大もめしたのは、算数の力じゃなく、カッコの書き方のせいだった。\n\n家族で 8÷2(2+2) でもめた人に送って。\n\n8÷2(2+2)、あなたの答えは？ コメントで教えて。\n\n※もしもの話です。8÷2(2+2) は、カッコの前の掛け算を先にするかどうかで答えが分かれる、書き方があいまいな式です。人物・お店は架空です\n出典：OECD 成人スキル調査（PIAAC）2023（16〜65歳・31の国と地域。数的思考力の平均 日本291点・フィンランド294点・OECD平均263点、レベル1以下 日本10%・OECD平均25%。アイルランド中央統計局 PIAAC 2023 International Comparison の表で確認）',
    hashtags: ['もしもラボ', 'もしも', '算数', '大人の学力', '大人の本音'],
    endStats: [['日本の大人の 数的思考力', '291点', 'OECD平均 263点'], ['レベル1以下の大人', '10%', 'OECD平均は25%'], ['いちばん上 フィンランド', '294点', '日本との差 3点']],
    sources: '出典：OECD 成人スキル調査 2023<br>※人物・お店は架空です',
  },
}));
