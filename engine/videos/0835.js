import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の家から、マイカーが消えたら？（台本 S255・リアル版）
// 背景 engine/real/0835/scenes.py（郊外の家の駐車場：ミニバンあり／なし・東京の歩道・地方の駅前のバス停）、人物 sprites.py（子どもを抱っこしたママ・バス停の人）

const GOLD = '#ffd27a', RED = '#ff8a7a', BLUE = '#9cc8ff';
const DIR = '../assets/real0835/';
const BG = ['house1', 'house0', 'city', 'bus'];
const SP = ['m_stand', 'm_hold', 'm_sweat', 'm_happy', 'm_think', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'o_stand', 'o_wait', 'w_stand', 'w_wait', 's_stand', 's_wait', 'prop_seat'];

makeGfx({
  bubs: { pon: ['ポン', '#2a1a00', '#ffd27a'], e: ['…車は？', '#fff', '#464c5c'], hissu: ['都内でも 車は必須？', '#fff', '#a03a3a'], komaranai: ['電車で 行ける', '#2a1a00', '#ffd27a'],
    ikenai: ['保育園も スーパーも 病院も…', '#fff', '#a03a3a'], retsu: ['次のバスは 1時間後', '#fff', '#464c5c'], ashi: ['1家に1台の 足', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .cars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .cars .row{position:relative;height:150px;margin-bottom:26px}
#gfx .cars .lab{font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .cars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .cars .val{position:absolute;top:58px;font-size:66px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .cars .one{position:absolute;top:0;bottom:-20px;border-left:5px dashed rgba(255,255,255,.8)}
#gfx .cars .one span{position:absolute;left:8px;top:-44px;font-size:30px;white-space:nowrap}
#gfx .grid{position:absolute;left:50%;top:330px;width:760px;margin-left:-380px;display:grid;grid-template-columns:repeat(8,1fr);gap:12px;opacity:0}
#gfx .grid i{display:block;height:74px;border-radius:12px;background:rgba(255,255,255,.2)}
#gfx .grid i.on{background:#ffd27a}
#gfx .gridt{position:absolute;left:0;right:0;top:860px;text-align:center;color:#fff;font-weight:900;font-size:80px;opacity:0;text-shadow:0 4px 14px rgba(0,0,0,.6)}
`,
  html: `<div class="cars" id="cars"><div class="one" id="one"><span>1世帯に1台</span></div>
<div class="row" id="r0"><div class="lab">全国</div><div class="bar" style="background:#9cc8ff"></div><div class="val"></div></div>
<div class="row" id="r1"><div class="lab">いちばん少ない 東京</div><div class="bar" style="background:#ff8a7a"></div><div class="val"></div></div>
<div class="row" id="r2"><div class="lab">いちばん多い 福井</div><div class="bar" style="background:#7ff0a0"></div><div class="val"></div></div></div>
<div class="grid" id="grid">${[...Array(47)].map((_, i) => `<i id="g${i}"></i>`).join('')}</div><div class="gridt" id="gridt">47のうち 39県</div>`,
  ids: ['cars', 'grid', 'gridt'],
});
const CV = [1.001, 0.401, 1.654];
function cars(t, n) {
  $g('cars').style.opacity = fade(t, 0.05, 99, 0.25);
  const W = 520, X = v => W * v / 1.0;   // 1台＝520px
  $g('one').style.left = X(1) + 'px';
  CV.forEach((v, i) => {
    const r = $g('r' + i), on = i < n, u = on ? easeOut(clamp((t - (i === n - 1 ? 0.15 : -9)) / 0.8)) : 0;
    r.style.opacity = on ? 1 : 0.15;
    const w = Math.min(X(v) * u, 850); r.children[1].style.width = w + 'px';
    r.children[2].style.left = Math.min(w + 16, 700) + 'px'; r.children[2].textContent = on ? (v * u).toFixed(3) + '台' : '';
    if (i === 2 && on) { r.children[2].style.left = Math.min(w - 260, 600) + 'px'; }
  });
}
function grid(t) {
  $g('grid').style.opacity = fade(t, 0.05, 99, 0.25); $g('gridt').style.opacity = clamp((t - 1.0) / 0.3);
  const k = Math.floor(39 * easeOut(clamp((t - 0.15) / 1.0)));
  for (let i = 0; i < 47; i++) $g('g' + i).className = i < k ? 'on' : '';
}

// ---------- 置き場所 ----------
const TP = 0.35;
const SEAT = { x: 500, y: 1450, h: 900 };
function shot0(t) {
  swap('house1', 'house0', t, TP, 0.06, 3.0, 1.0, 1.03, 0, 0, 0.1, 0.12);
  if (t > TP) chr('prop_seat', Object.assign({}, SEAT, { sy: pop(t, TP, 0.3) }));
  chr('m_hold', { x: 880, y: 1560, h: 700, sy: breathe(t) });
  if (t > TP) bub('pon', 500, 1050, t, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sFreeze(t, d) {     // 子どもを抱っこしたママが、玄関で固まる。両手には、ぱんぱんの買い物袋
  shot('house0', t, d, 1.03, 1.08, 0.2, 0.4, 0.12, 0.16);
  chr('prop_seat', SEAT);
  chr('m_hold', { x: 860, y: 1560, h: 760, sx: 1 + 0.004 * Math.sin(t * 40) });
  bub('e', 800, 680, t, d * 0.3);
  return S;
}
function sHonne(t, d) {      // ネットの本音から。都内でも、子どもがいたら車は必須？
  shot('house0', t, d, 1.0, 1.04, 0, 0, 0.1, 0.12, 0.85);
  chr('m_think', { x: 540, y: 1700, h: 900, sy: breathe(t) });
  bub('hissu', 540, 700, t, d * 0.3);
  return S;
}
function sTokyo(t, d) {      // 1日目。東京の家は、ほとんど困らない
  shot('city', t, d, 1.0, 1.05);
  const k = clamp(t / d);
  chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.16), { x: lerp(320, 640, k), y: lerp(1820, 1600, k), h: lerp(960, 820, k), lift: bob(t, 3, 8) });
  bub('komaranai', lerp(320, 640, k), 760, t, d * 0.3);
  setHud('マイカーが 消えた', '1日目 東京', 1);
  return S;
}
function sChiho(t, d) {      // 地方の家は、保育園にも、スーパーにも、病院にも行けない
  shot('house0', t, d, 1.02, 1.07, 0, 0.2, 0.1, 0.14);
  chr('prop_seat', SEAT);
  chr('m_sweat', { x: 800, y: 1620, h: 840, sy: breathe(t, 1.2) });
  bub('ikenai', 540, 700, t, d * 0.25);
  setHud('マイカーが 消えた', '1日目 地方', 1);
  return S;
}
const sCars = (n, top) => (t, d) => {
  shot('house1', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  cars(t, n);
  setHud('自動車検査登録情報協会（自家用乗用車）', '2026年3月末', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sGrid(t, d) {
  shot('house1', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  grid(t);
  setHud('自動車検査登録情報協会', '2026年3月末', 1);
  setTop('1世帯に1台以上', '39県', fade(t, 0.5, d, 0.25), GOLD);
  return S;
}
const LINE = [['o_wait', 300, 1520, 640], ['w_wait', 420, 1580, 700], ['s_wait', 540, 1650, 760], ['o_stand', 660, 1730, 820], ['w_stand', 790, 1810, 880]];
function busLine(t) { LINE.forEach(([n, x, y, h], i) => chr(n, { x, y, h, sy: breathe(t + i * 0.4) })); }
function sMonth(t, d) {      // 1か月後。地方の駅前のバス停に、見たことのない長い列ができる
  shot('bus', t, d, 1.0, 1.05);
  busLine(t);
  bub('retsu', 420, 760, t, d * 0.4);
  setHud('マイカーが 消えた', '1か月後', 1);
  return S;
}
function sKekka(t, d) {      // 結果：日本の39県では、車は ぜいたく品じゃなく、1家に1台以上の 足だった
  shot('house1', t, d, 1.0, 1.05, 0, 0, 0.1, 0.12);
  chr('m_happy', { x: 840, y: 1600, h: 800, sy: breathe(t) });
  setTop('結果：1家に1台以上', '39県', fade(t, 0.3, d, 0.25), GOLD);
  setHud('自動車検査登録情報協会', '2026年3月末', 1);
  if (t > d * 0.5) bub('ashi', 500, 900, t, d * 0.5);
  return S;
}
function sTwist(t, d) {      // 都会の 車はいらない は正しい。でもそれは、東京の話でしかなかった
  if (t < d * 0.5) { shot('city', t, d * 0.5, 1.0, 1.04); chr('m_happy', { x: 540, y: 1760, h: 920, sy: breathe(t) }); }
  else { shot('bus', t - d * 0.5, d * 0.5, 1.02, 1.06); busLine(t); }
  return S;
}
function sAsk(t, d) {        // 冒頭に似せる（車の消えた駐車場）
  shot('house0', t, d, 1.02, 1.05, 0, 0, 0.1, 0.12);
  chr('prop_seat', SEAT);
  chr('m_hold', { x: 860, y: 1560, h: 760, sy: breathe(t) });
  return S;
}

const NARR = {
  '子ども': 'こども', '抱っこした': 'だっこした', '玄関': 'げんかん', '固まる': 'かたまる', '両手': 'りょうて', '買い物袋': 'かいものぶくろ', '本音': 'ほんね', '都内': 'とない', '車': 'くるま', '必須': 'ひっす',
  '1日目': 'いちにちめ', '東京': 'とうきょう', '家': 'いえ', '困らない': 'こまらない', '地方': 'ちほう', '保育園': 'ほいくえん', '病院': 'びょういん', '行けない': 'いけない', '日本': 'にほん',
  '自家用車': 'じかようしゃ', '1世帯': 'いっせたい', '1.001台': 'いってんゼロゼロいちだい', '13年連続': 'じゅうさんねんれんぞく', '30年ぶり': 'さんじゅうねんぶり', '少なさ': 'すくなさ',
  '0.401台': 'れいてんよんゼロいちだい', '約2.5世帯に1台': 'やくにてんごせたいにいちだい', '福井': 'ふくい', '1.654台': 'いってんろくごよんだい', '約4倍': 'やくよんばい', '1台以上': 'いちだいいじょう',
  '47都道府県': 'よんじゅうななとどうふけん', '39県': 'さんじゅうきゅうけん', '1か月後': 'いっかげつご', '駅前': 'えきまえ', '見たことのない': 'みたことのない', '長い': 'ながい', '列': 'れつ',
  '結果：': '結果、', '結果': 'けっか', 'ぜいたく品': 'ぜいたくひん', '1家に1台以上': 'ひといえにいちだいいじょう', '足': 'あし', '都会': 'とかい', '正しい': 'ただしい', '話': 'はなし', '何台': 'なんだい',
};
const P = planTimes([
  ['子どもを抱っこしたママが、<br>玄関で固まる。', (t, d) => sFreeze(t, 2 * d)],
  ['両手には、<br>ぱんぱんの買い物袋。', (t, d) => sFreeze(t + d, 2 * d)],
  ['ネットの本音から。都内でも、<br>子どもがいたら車は必須？', sHonne],
  ['1日目。東京の家は、<br>ほとんど困らない。', sTokyo],
  ['地方の家は、<br>保育園にも、スーパーにも、', (t, d) => sChiho(t, 2 * d)],
  ['病院にも行けない。', (t, d) => sChiho(t + d, 2 * d)],
  ['日本の自家用車は、<br>1世帯あたり1.001台。', sCars(1, ['1世帯あたり', '1.001台', BLUE])],
  ['13年連続でへって、<br>30年ぶりの少なさ。', sCars(1, ['13年連続でへって', '30年ぶりの少なさ', RED])],
  ['いちばん少ない東京は、0.401台。<br>約2.5世帯に1台。', sCars(2, ['東京', '約2.5世帯に1台', RED])],
  ['いちばん多い福井は、1.654台。<br>東京の約4倍。', sCars(3, ['福井は 東京の', '約4倍（単純計算）', GOLD])],
  ['1世帯に1台以上あるのは、<br>47都道府県のうち39県。', sGrid],
  ['1か月後。地方の駅前のバス停に、<br>見たことのない長い列ができる。', sMonth],
  ['結果：日本の39県では、<br>車は ぜいたく品じゃなく、', (t, d) => sKekka(t, 2 * d)],
  ['1家に1台以上の<br>足だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['都会の 車はいらない は正しい。', (t, d) => sTwist(t, 2 * d)],
  ['でもそれは、<br>東京の話でしかなかった。', (t, d) => sTwist(t + d, 2 * d)],
  ['あなたの家、<br>車は何台？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0835',
    v2: true,
    hookLine: '郊外の家の駐車場から、ミニバンがポンと消えて、チャイルドシートだけが地面に残る。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の家から、マイカーが消えたら？',
    titleHtml: 'もしも<br>日本中の家から、<br>マイカーが<br>消えたら？',
    mood: 'tension', seed: 835, hits: [TP, P.at(9, 0.3)], risers: [P.at(4)], impacts: [P.at(6, 0.6), P.at(8, 0.6), P.at(9, 0.6), P.at(10, 0.6)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(4, 0.3), 'alarm'], [P.at(11, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: 'あなたの家、車は何台？',
    caption: 'もしも日本中の家から、マイカーが消えたら？\n\n郊外の家の駐車場から、ミニバンがポンと消えて、チャイルドシートだけが地面に残る。\n子どもを抱っこしたママが、玄関で固まる。両手には、ぱんぱんの買い物袋。\nネットの本音から。都内でも、子どもがいたら車は必須？（ガールズちゃんねる 12月）\n1日目。東京の家は、ほとんど困らない。地方の家は、保育園にも、スーパーにも、病院にも行けない。\n\n日本の自家用車は、1世帯あたり1.001台（2026年3月末 自動車検査登録情報協会）。\n13年連続でへって、30年ぶりの少なさ。\nいちばん少ない東京は、0.401台。約2.5世帯に1台。\nいちばん多い福井は、1.654台。東京の約4倍。\n1世帯に1台以上あるのは、47都道府県のうち39県。\n\n結果：日本の39県では、車は ぜいたく品じゃなく、1家に1台以上の 足だった。\n都会の 車はいらない は正しい。でもそれは、東京の話でしかなかった。\n\n車いらない派の都会の友だちに送って。\n\nあなたの家、車は何台？ コメントで教えて。\n\n※もしもの話です。車・家・人物は架空です。約2.5世帯に1台・約4倍は単純計算\n出典：自動車検査登録情報協会 令和8年 自家用乗用車の世帯当たり普及台数（全国1.001台・13年連続の減少・平成8年以来30年ぶりの水準。福井1.654台・東京0.401台。1台以上は39県）',
    hashtags: ['もしもラボ', 'もしも', 'マイカー', '車社会', '大人の本音'],
    endStats: [['1世帯あたりの車', '1.001台', '全国・2026年3月末'], ['いちばん少ない 東京', '0.401台', '約2.5世帯に1台'], ['1世帯に1台以上', '39県', '47都道府県のうち']],
    sources: '出典：自動車検査登録情報協会（2026年）<br>※車・家・人物は架空です',
  },
}));
