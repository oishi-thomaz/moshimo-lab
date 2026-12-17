import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の中学受験が、一斉に消えたら？（台本 S254・リアル版）
// 背景 engine/real/0832/scenes.py（夜10時の塾の前：迎えの車あり／なし・夜の家のダイニング・冬の公園）、人物 sprites.py（小6の2人・パパ・ママ）

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0';
const DIR = '../assets/real0832/';
const BG = ['juku1', 'juku0', 'dining', 'park'];
const SP = ['k_stand', 'k_tired', 'k_happy', 'k_walk1', 'k_walk2', 'k_kick', 'g_stand', 'g_tired', 'g_happy', 'g_walk1', 'g_walk2', 'g_kick',
  'p_stand', 'p_look', 'p_happy', 'p_think', 'm_stand', 'm_look', 'm_happy', 'm_think', 'prop_ball'];

makeGfx({
  bubs: { pon: ['ポン', '#2a1a00', '#ffd27a'], e: ['…え、車は？', '#fff', '#464c5c'], yuru: ['ゆる中受に した', '#2a1a00', '#ffd27a'], tv: ['同じテレビ', '#2a1a00', '#ffd27a'],
    dore: ['私立って どれくらい？', '#fff', '#464c5c'], soccer: ['小6、サッカー中', '#2a1a00', '#ffd27a'], shobu: ['家族の 3年勝負', '#fff', '#a03a3a'] },
  css: `
#gfx .tile{position:absolute;left:50%;top:330px;width:860px;margin-left:-430px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .tile .s{font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .tile b{display:block;font-size:120px;line-height:1.15;white-space:nowrap;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .tile .d{display:inline-block;margin-top:14px;font-size:48px;padding:8px 28px;border-radius:30px}
#gfx .ppl{position:absolute;left:50%;top:360px;width:900px;margin-left:-450px;display:flex;justify-content:center;gap:8px;opacity:0}
#gfx .ppl i{display:block;width:60px;height:150px;border-radius:30px 30px 10px 10px;background:rgba(255,255,255,.55)}
#gfx .ppl i.on{background:#ffd27a;box-shadow:0 0 30px #ffd27a}
#gfx .ppl2{position:absolute;left:0;right:0;top:560px;text-align:center;color:#fff;font-weight:900;font-size:96px;opacity:0;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .money{position:absolute;left:80px;right:80px;top:340px;opacity:0}
#gfx .money .row{position:relative;height:180px;margin-bottom:30px}
#gfx .money .lab{color:#fff;font-size:46px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .money .bar{position:absolute;left:0;top:66px;height:92px;border-radius:0 20px 20px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .money .val{position:absolute;top:66px;color:#fff;font-size:70px;font-weight:900;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="tile" id="tile"><div class="s" id="tS"></div><b id="tB"></b><div class="d" id="tD"></div></div>
<div class="ppl" id="ppl">${'<i></i>'.repeat(11)}<i class="on"></i></div><div class="ppl2" id="ppl2">約12人に1人</div>
<div class="money" id="money"><div class="row"><div class="lab">公立の中学</div><div class="bar" id="mb0" style="background:#7fb0e0"></div><div class="val" id="mv0"></div></div>
<div class="row"><div class="lab">私立の中学</div><div class="bar" id="mb1" style="background:#ff8a7a"></div><div class="val" id="mv1"></div></div></div>`,
  ids: ['tile', 'ppl', 'ppl2', 'money'],
});
const fmt = n => Math.round(n).toLocaleString('en-US');
function tile(t, s, num, unit, d, dcol) {   // 数字がカウントアップする札
  $g('tile').style.opacity = fade(t, 0.05, 99, 0.25);
  const u = easeOut(clamp((t - 0.15) / 1.1));
  $g('tS').textContent = s; $g('tB').textContent = typeof num === 'string' ? num : fmt(num * u) + unit;
  if (u >= 1 && typeof num !== 'string') $g('tB').textContent = fmt(num) + unit;
  const e = $g('tD'); e.textContent = d || ''; e.style.display = d ? 'inline-block' : 'none'; e.style.background = dcol || 'rgba(0,0,0,.4)';
  e.style.opacity = clamp((t - 1.0) / 0.3);
}
function ppl(t) {
  $g('ppl').style.opacity = fade(t, 0.05, 99, 0.25); $g('ppl2').style.opacity = clamp((t - 0.6) / 0.3);
  const c = $g('ppl').children; for (let i = 0; i < c.length; i++) c[i].style.transform = `scale(${0.4 + 0.6 * easeOut(clamp((t - 0.05 * i) / 0.3))})`;
}
function money(t) {
  $g('money').style.opacity = fade(t, 0.05, 99, 0.25);
  const W = 520, u = easeOut(clamp((t - 0.2) / 1.0));
  [[542450, '約54万円'], [1560359, '約156万円']].forEach(([v, s], i) => {
    const w = W * v / 1560359 * (i === 0 ? u : easeOut(clamp((t - 0.6) / 1.0)));
    $g('mb' + i).style.width = w + 'px'; $g('mv' + i).style.left = Math.min(w + 18, 600) + 'px'; $g('mv' + i).textContent = w > 4 ? s : '';
  });
}

// ---------- 置き場所 ----------
const TP = 0.35;
const LINE = [['k_tired', 170, 1700, 780, 0], ['g_tired', 330, 1740, 800, 1], ['k_tired', 500, 1780, 820, 0], ['g_tired', 680, 1820, 840, 1], ['k_tired', 860, 1860, 860, 0]];
function kids(t, gone) {
  LINE.forEach(([n, x, y, h, fl], i) => {
    const u = gone == null ? 0 : clamp((t - gone - i * 0.03) / 0.18);
    if (u >= 1) return;
    chr(n, { x, y: y - u * 80, h: h * (1 - 0.5 * u), flip: !!fl, op: 1 - u, sy: breathe(t + i * 0.4) });
  });
}
function shot0(t) {
  swap('juku1', 'juku0', t, TP, 0.08, 3.0, 1.0, 1.03, 0, 0, 0.1, 0.12);
  kids(t, TP);
  if (t > TP) bub('pon', 540, 1250, t, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sParents(t, d) {   // 迎えの車の中で、パパとママが、ぽかんと顔を見合わせる（車が消えて道に座ったまま）
  shot('juku0', t, d, 1.03, 1.08, 0, 0, 0.12, 0.16);
  const t0 = d * 0.35;
  chr(t < t0 ? 'p_stand' : 'p_look', { x: 330, y: 1720, h: 860, sy: breathe(t) });
  chr(t < t0 ? 'm_stand' : 'm_look', { x: 750, y: 1720, h: 820, flip: true, sy: breathe(t + 0.4) });
  if (t > t0) bub('e', 540, 800, t, t0 + 0.1);
  return S;
}
function sHonne(t, d) {     // ネットの本音から。ガチの中受をやめて、ゆる中受にした
  shot('juku0', t, d, 1.0, 1.04, 0, 0, 0.1, 0.12, 0.85);
  chr('m_think', { x: 540, y: 1740, h: 880, sy: breathe(t) });
  bub('yuru', 540, 760, t, d * 0.3);
  return S;
}
function sDay1(t, d) {      // 1日目。小6の夜9時に、家族で同じテレビを見ている
  shot('dining', t, d, 1.0, 1.05);
  chr('p_happy', { x: 250, y: 1740, h: 860, sy: breathe(t) });
  chr('k_happy', { x: 540, y: 1760, h: 860, sy: breathe(t + 0.3), lift: Math.max(0, Math.sin(t * 4)) * 10 });
  chr('m_happy', { x: 830, y: 1740, h: 820, flip: true, sy: breathe(t + 0.6) });
  bub('tv', 540, 820, t, d * 0.35);
  setHud('中学受験が 消えた', '1日目', 1);
  return S;
}
function sQ(t, d) {         // でも、そもそも私立の中学に通う子は、どれくらいいるのか
  shot('dining', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('p_think', { x: 540, y: 1740, h: 880, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('dore', 540, 760, t, 0.3);
  return S;
}
const sTile = (s, num, unit, dd, dcol, hud, top) => (t, d) => {
  shot('juku0', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  tile(t, s, num, unit, dd, dcol);
  setHud(hud[0], hud[1], 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2] || RED);
  return S;
};
function sPpl(t, d) {
  shot('juku0', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  ppl(t);
  setHud('文部科学省 学校基本調査', '2025年', 1);
  setTop('中学生のうち 私立', '8.0%', fade(t, 0.5, d, 0.25), GOLD);
  return S;
}
const sMoney = (top) => (t, d) => {
  shot('dining', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  money(t);
  setHud('文部科学省 子供の学習費調査（1年の学習費総額）', '2023年度', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), RED);
  return S;
};
function sMonth(t, d) {     // 1か月後。塾の前に、迎えの車の列がない。公園で、小6がサッカーをしている
  if (t < d * 0.4) { shot('juku0', t, d * 0.4, 1.0, 1.04, 0, 0, 0.1, 0.12); setHud('中学受験が 消えた', '1か月後', 1); return S; }
  const tt = t - d * 0.4;
  shot('park', tt, d * 0.6, 1.0, 1.05);
  const kick = (tt % 1.4) / 1.4;
  chr(kick < 0.5 ? 'k_kick' : 'k_stand', { x: 360, y: 1760, h: 900, sy: breathe(t) });
  chr(frames(tt, ['g_walk1', 'g_walk2'], 0.18), { x: 780, y: 1700, h: 860, flip: true, lift: bob(tt, 3, 8) });
  const bx = kick < 0.5 ? 430 : lerp(430, 700, ease((kick - 0.5) / 0.5));
  chr('prop_ball', { x: bx, y: 1770 - Math.sin(clamp((kick - 0.5) / 0.5) * Math.PI) * 120, h: 900 });
  bub('soccer', 540, 760, t, d * 0.45);
  setHud('中学受験が 消えた', '1か月後', 1);
  return S;
}
function sKekka(t, d) {     // 結果：子どもが減っても、私立の中学に行く子は、ふえ続けていた
  shot('juku1', t, d, 1.0, 1.05, 0, 0, 0.1, 0.12);
  kids(t, null);
  setTop('結果：私立の中学生は', '+1,179人', fade(t, 0.3, d, 0.25), GOLD);
  setHud('文部科学省 学校基本調査', '2025年', 1);
  return S;
}
function sTwist(t, d) {     // 中学受験は、子どもの勉強じゃなく、家族みんなの3年がかりの大勝負だった
  shot('juku1', t, d, 1.04, 1.09, 0, 0, 0.12, 0.15);
  chr('p_think', { x: 300, y: 1760, h: 880, sy: breathe(t) });
  chr('k_tired', { x: 540, y: 1800, h: 860, sy: breathe(t + 0.3) });
  chr('m_think', { x: 780, y: 1760, h: 840, flip: true, sy: breathe(t + 0.6) });
  bub('shobu', 540, 800, t, d * 0.5);
  return S;
}
function sAsk(t, d) {       // 冒頭に似せる
  shot('juku1', t, d, 1.02, 1.05, 0, 0, 0.1, 0.12);
  kids(t, null);
  return S;
}

const NARR = {
  '迎え': 'むかえ', '車': 'くるま', '中': 'なか', '顔': 'かお', '見合わせる': 'みあわせる', '本音': 'ほんね', '中受': 'ちゅうじゅ', 'ゆる中受': 'ゆるちゅうじゅ', '1日目': 'いちにちめ', '小6': 'しょうろく',
  '夜9時': 'よるくじ', '家族': 'かぞく', '同じ': 'おなじ', '見ている': 'みている', '私立': 'しりつ', '中学': 'ちゅうがく', '通う子': 'かようこ', '全国': 'ぜんこく', '中学生': 'ちゅうがくせい',
  '310万5,297人': 'さんびゃくじゅうまん、ごせんにひゃくきゅうじゅうななにん', '前の年': 'まえのとし', '約3万6,000人': 'やくさんまんろくせんにん', '過去最少': 'かこさいしょう',
  '1,179人': 'せんひゃくななじゅうきゅうにん', '24万9,161人': 'にじゅうよんまん、きゅうせんひゃくろくじゅういちにん', '約12人に1人': 'やくじゅうににんにひとり', '1年': 'いちねん', '公立': 'こうりつ',
  '約54万円': 'やくごじゅうよんまんえん', '約156万円': 'やくひゃくごじゅうろくまんえん', '3年間': 'さんねんかん', '約305万円': 'やくさんびゃくごまんえん', '差': 'さ', '1か月後': 'いっかげつご', '塾': 'じゅく',
  '列': 'れつ', '公園': 'こうえん', '結果：': '結果、', '結果': 'けっか', '子ども': 'こども', '減っても': 'へっても', '行く子': 'いくこ', '中学受験': 'ちゅうがくじゅけん', '勉強': 'べんきょう',
  '3年がかり': 'さんねんがかり', '大勝負': 'おおしょうぶ',
};
const P = planTimes([
  ['迎えの車の中で、パパとママが、<br>ぽかんと顔を見合わせる。', sParents],
  ['ネットの本音から。<br>ガチの中受をやめて、', (t, d) => sHonne(t, 2 * d)],
  ['ゆる中受にした。', (t, d) => sHonne(t + d, 2 * d)],
  ['1日目。小6の夜9時に、<br>家族で同じテレビを見ている。', sDay1],
  ['でも、そもそも私立の中学に<br>通う子は、どれくらいいるのか。', sQ],
  ['全国の中学生は、<br>310万5,297人。', (t, d) => sTile('全国の中学生', 3105297, '人', '', '', ['文部科学省 学校基本調査', '2025年'])(t, 2 * d)],
  ['前の年より約3万6,000人へって、<br>過去最少。', (t, d) => sTile('全国の中学生', 3105297, '人', '前の年より 約3万6,000人へって 過去最少', 'rgba(160,40,40,.75)', ['文部科学省 学校基本調査', '2025年'])(t + d, 2 * d)],
  ['なのに、私立の中学生は、<br>1,179人ふえて、24万9,161人。', sTile('私立の中学生', 249161, '人', '前の年より +1,179人', 'rgba(40,140,80,.8)', ['文部科学省 学校基本調査', '2025年'])],
  ['中学生の約12人に1人<br>（8.0%）が、私立。', sPpl],
  ['1年にかかるお金は、<br>公立 約54万円、私立 約156万円。', sMoney(null)],
  ['3年間だと、<br>約305万円の差（単純計算）。', sTile('3年間の学習費の差（単純計算）', '約305万円', '', '1年 約102万円 × 3年', 'rgba(160,40,40,.75)', ['文部科学省 子供の学習費調査', '2023年度'], ['3年間の差', '約305万円'])],
  ['1か月後。塾の前に、<br>迎えの車の列がない。', (t, d) => sMonth(t, 2 * d)],
  ['公園で、小6が<br>サッカーをしている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：子どもが減っても、<br>私立の中学に行く子は、', (t, d) => sKekka(t, 2 * d)],
  ['ふえ続けていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['中学受験は、子どもの<br>勉強じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['家族みんなの<br>3年がかりの大勝負だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['中学受験、させたい？<br>させたくない？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0832',
    v2: true,
    hookLine: '夜10時の塾の前で、迎えの車の列と、リュックの小学生の行列が、ポンと消えて街灯だけが残る。',
    series: '大人の本音',
    hookType: 'H2',
    cat: 'お金・教育',
    title: 'もしも日本中の中学受験が、一斉に消えたら？',
    titleHtml: 'もしも<br>日本中の中学受験が、<br>一斉に消えたら？',
    mood: 'tension', seed: 832, hits: [TP, P.at(7, 0.3)], risers: [P.at(4)], impacts: [P.at(5, 0.6), P.at(7, 0.6), P.at(9, 0.6), P.at(10, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(4, 0.3), 'meter', 0.4], [P.at(12, 0.2), 'bubble']],
    narr: NARR,
    ask: '中学受験、させたい？ させたくない？',
    caption: 'もしも日本中の中学受験が、一斉に消えたら？\n\n夜10時の塾の前で、迎えの車の列と、リュックの小学生の行列が、ポンと消えて街灯だけが残る。\n迎えの車の中で、パパとママが、ぽかんと顔を見合わせる。\nネットの本音から。ガチの中受をやめて、ゆる中受にした（ガールズちゃんねる 12月）。\n1日目。小6の夜9時に、家族で同じテレビを見ている。\n\n全国の中学生は、310万5,297人。前の年より約3万6,000人へって、過去最少（2025年 学校基本調査）。\nなのに、私立の中学生は、1,179人ふえて、24万9,161人。\n中学生の約12人に1人（8.0%）が、私立。\n1年にかかるお金は、公立 約54万円、私立 約156万円（2023年度 子供の学習費調査）。\n3年間だと、約305万円の差（単純計算）。\n\n結果：子どもが減っても、私立の中学に行く子は、ふえ続けていた。\n中学受験は、子どもの勉強じゃなく、家族みんなの3年がかりの大勝負だった。\n\n中学受験で悩んでるママ友に送って。\n\n中学受験、させたい？ させたくない？ コメントで教えて。\n\n※もしもの話です。中学受験をする家も、しない家も、どちらも応援しています。塾・人物は架空です\n出典：文部科学省 令和7年度学校基本統計（中学校 在学者3,105,297人・前年度−35,835人・うち私立249,161人・前年度+1,179人。8.0%は単純計算）／文部科学省 令和5年度子供の学習費調査（学習費総額 公立中学校542,450円・私立中学校1,560,359円。3年間の差 約305万円は単純計算）',
    hashtags: ['もしもラボ', 'もしも', '中学受験', '中受', '大人の本音'],
    endStats: [['私立の中学生', '24万9,161人', '前の年より +1,179人'], ['中学生の私立', '約12人に1人', '8.0%（2025年）'], ['3年間の学習費の差', '約305万円', '公立と私立（単純計算）']],
    sources: '出典：文部科学省 学校基本統計（2025年）・子供の学習費調査（2023年度）<br>※塾・人物は架空です',
  },
}));
