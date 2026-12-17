import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の夫婦の家事が、ぴったり半分になったら？（台本 S251・リアル版）
// 背景 engine/real/0837/scenes.py（年末の夕方のリビング：洗い物の山・片づいた・お風呂の明かり／夜のダイニング）、人物 sprites.py（パパ・ママ）

const GOLD = '#ffd27a', RED = '#ff8a7a', BLUE = '#9cc8ff', PINK = '#ffa0b8';
const DIR = '../assets/real0837/';
const BG = ['mess', 'clean', 'bath', 'kitchen'];
const SP = ['p_stand', 'p_sofa', 'p_freeze', 'p_search', 'p_write', 'p_wipe', 'p_baby', 'p_happy', 'p_think', 'm_stand', 'm_chop', 'm_sit', 'm_happy', 'm_relax', 'prop_basket'];

makeGfx({
  bubs: { don: ['ドン', '#2a1a00', '#ffd27a'], hisashiburi: ['ひさしぶりに 座った…', '#fff', '#c8607a'], kensaku: ['洗濯機 回し方', '#fff', '#3a5a8a'], renraku: ['連絡帳、初めて', '#2a1a00', '#ffd27a'],
    mado: ['窓ふきも 半分', '#2a1a00', '#ffd27a'], dore: ['どれくらい かたよってる？', '#fff', '#464c5c'], neochi: ['寝落ち', '#fff', '#3a5a8a'], yubune: ['ひさしぶりの 湯船', '#fff', '#c8607a'] },
  css: `
#gfx .hrs{position:absolute;left:80px;right:80px;top:320px;opacity:0;color:#fff;font-weight:900}
#gfx .hrs h3{margin:0 0 16px;font-size:44px;text-align:center;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .hrs .row{position:relative;height:160px;margin-bottom:20px}
#gfx .hrs .lab{font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .hrs .bar{position:absolute;left:0;top:62px;height:86px;border-radius:0 20px 20px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .hrs .val{position:absolute;top:62px;font-size:68px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .hrs .mid{position:absolute;top:-10px;bottom:0;border-left:5px dashed rgba(255,255,255,.8)}
`,
  html: `<div class="hrs" id="hrs"><h3 id="hh"></h3><div class="mid" id="mid"></div>
<div class="row"><div class="lab">パパ</div><div class="bar" id="b0" style="background:#9cc8ff"></div><div class="val" id="v0"></div></div>
<div class="row"><div class="lab">ママ</div><div class="bar" id="b1" style="background:#ffa0b8"></div><div class="val" id="v1"></div></div></div>`,
  ids: ['hrs'],
});
const hm = m => Math.floor(m / 60) + '時間' + String(Math.round(m % 60)).padStart(2, '0') + '分';
// a, b は分。to が数値なら そこへ半分ずつ寄せる
function hrs(t, head, a, b, n, to) {
  $g('hrs').style.opacity = fade(t, 0.05, 99, 0.25); $g('hh').textContent = head;
  const PX = 900 / 480;   // 8時間＝900px
  const k = to ? easeOut(clamp((t - 0.3) / 1.2)) : 0;
  [a, b].forEach((m0, i) => {
    const on = i < n, u = on ? easeOut(clamp((t - 0.15 - (i === n - 1 ? 0 : -9)) / 0.8)) : 0;
    const m = lerp(m0, to || m0, k) * u, w = m * PX;
    $g('b' + i).style.width = w + 'px'; $g('v' + i).style.left = Math.min(w + 16, 640) + 'px'; $g('v' + i).textContent = on ? hm(m) : '';
    $g('b' + i).parentNode.style.opacity = on ? 1 : 0.15;
  });
  $g('mid').style.display = to ? 'block' : 'none'; $g('mid').style.left = ((to || 0) * PX) + 'px'; $g('mid').style.opacity = k;
}

// ---------- 置き場所 ----------
const TP = 0.35;
const SOFA = { x: 380, y: 1420, h: 700 };      // ソファに座る
function basket(t, t0) {
  if (t < t0) return;
  const u = clamp((t - t0) / 0.25);
  chr('prop_basket', Object.assign({ x: 620, y: lerp(900, 1560, ease(u)), h: 760 }, u >= 1 ? hop(t, t0 + 0.25, 0.2, 0) : {}));
}
function shot0(t) {
  shot('mess', t, 3.0, 1.14, 1.16, 0, 0, 1, 1);
  chr(t < TP + 0.25 ? 'p_sofa' : 'p_freeze', Object.assign({ sy: breathe(t) }, SOFA));
  chr('m_chop', { x: 840, y: 1640, h: 820, flip: true, sy: breathe(t + 0.4) });
  basket(t, TP);
  if (t > TP + 0.25) bub('don', 620, 1250, t, TP + 0.25);
  el.flash.style.opacity = t > TP + 0.25 && t < TP + 0.33 ? 0.25 : 0;
  return S;
}
function sFreeze(t, d) {     // スマホを見ていたパパが固まる。ママは、持っていた菜箸を置いて、ひさしぶりに座る
  shot('mess', t, d, 1.16, 1.2, 0, 0, 1, 1);
  chr('p_freeze', Object.assign({ sx: 1 + 0.004 * Math.sin(t * 40) }, SOFA));
  chr('prop_basket', { x: 620, y: 1560, h: 760 });
  const t0 = d * 0.5;
  if (t < t0) chr('m_chop', { x: 840, y: 1640, h: 820, flip: true, sy: breathe(t) });
  else { chr('m_sit', Object.assign({ x: 170, y: 1420, h: 680, flip: true, sy: breathe(t, 0.5) }, hop(t, t0, 0.25, 10))); bub('hisashiburi', 260, 800, t, t0 + 0.2); }
  return S;
}
function sDay1(t, d) {       // 1日目。パパ、洗濯機の回し方を検索する
  shot('mess', t, d, 1.0, 1.05);
  chr('prop_basket', { x: 620, y: 1560, h: 760 });
  chr('p_search', { x: 400, y: 1720, h: 920, sy: breathe(t, 1.3) });
  bub('kensaku', 400, 740, t, d * 0.3);
  setHud('家事が ぴったり半分', '1日目', 1);
  return S;
}
function sWeek1(t, d) {      // 1週間後。パパ、保育園の連絡帳を初めて書く。大掃除の窓ふきも、半分
  if (t < d * 0.5) {
    shot('kitchen', t, d * 0.5, 1.0, 1.05);
    chr('p_write', { x: 540, y: 1720, h: 900, sy: breathe(t) });
    bub('renraku', 540, 760, t, 0.4);
  } else {
    const tt = t - d * 0.5;
    shot('clean', tt, d * 0.5, 1.0, 1.05, -0.3, -0.3, 0, 0);
    chr('p_wipe', { x: 300, y: 1700, h: 900, lift: Math.abs(Math.sin(tt * 6)) * 8 });
    chr('m_happy', { x: 760, y: 1700, h: 860, flip: true, sy: breathe(tt) });
    bub('mado', 540, 760, tt, 0.3);
  }
  setHud('家事が ぴったり半分', '1週間後', 1);
  return S;
}
function sQ(t, d) {          // でも、今の家事は、どれくらいかたよっているのか
  shot('mess', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_stand', { x: 540, y: 1720, h: 880, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('dore', 540, 760, t, 0.3);
  return S;
}
const sHrs = (head, a, b, n, to, top, hud) => (t, d) => {
  shot('mess', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  hrs(t, head, a, b, n, to);
  setHud(hud || '総務省 社会生活基本調査（6歳未満の子どもがいる夫婦）', '2021年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sKuni(t, d) {
  shot('kitchen', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.6);
  setHud('総務省 社会生活基本調査', '2021年', 1);
  return S;
}
function sMonth(t, d) {      // 1か月後。パパの腕で、子どもが寝落ちしている。ママは、ひさしぶりに湯船につかっている
  shot('bath', t, d, 1.0, 1.05);
  chr('p_baby', { x: 400, y: 1720, h: 920, sy: breathe(t, 0.5) });
  bub('neochi', 400, 740, t, d * 0.15);
  if (t > d * 0.5) bub('yubune', 820, 900, t, d * 0.5);
  setHud('家事が ぴったり半分', '1か月後', 1);
  return S;
}
function sKekka(t, d) {      // 結果：半分にすると、ママの家事と育児は、毎日 約2時間47分へった（単純計算）
  shot('clean', t, d, 1.0, 1.05);
  chr('p_happy', { x: 320, y: 1720, h: 900, sy: breathe(t) });
  chr('m_relax', { x: 760, y: 1700, h: 860, flip: true, sy: breathe(t + 0.4) });
  setTop('結果：ママの家事と育児は 毎日', '約2時間47分へった', fade(t, 0.3, d, 0.25), GOLD);
  setHud('448分 − 281分（単純計算）', '2021年', 1);
  return S;
}
function sTwist(t, d) {      // 足りなかったのは、新しい時短家電じゃなく、もう1人の、2時間47分だった
  if (t < d * 0.45) { shot('mess', t, d * 0.45, 1.0, 1.04); chr('m_chop', { x: 540, y: 1700, h: 880, sy: breathe(t) }); }
  else { shot('clean', t - d * 0.45, d * 0.55, 1.02, 1.07); chr('p_baby', { x: 400, y: 1720, h: 920, sy: breathe(t, 0.5) }); chr('m_sit', { x: 170, y: 1420, h: 680, flip: true, sy: breathe(t, 0.5) }); }
  return S;
}
function sAsk(t, d) {        // 冒頭に似せる（年末のリビング）
  shot('mess', t, d, 1.14, 1.16, 0, 0, 1, 1);
  chr('p_freeze', SOFA);
  chr('prop_basket', { x: 620, y: 1560, h: 760 });
  chr('m_sit', { x: 170, y: 1420, h: 680, flip: true, sy: breathe(t, 0.5) });
  return S;
}

const NARR = {
  '見ていた': 'みていた', '固まる': 'かたまる', '持っていた': 'もっていた', '菜箸': 'さいばし', '置いて': 'おいて', '座る': 'すわる', '1日目': 'いちにちめ', '洗濯機': 'せんたくき', '回し方': 'まわしかた',
  '検索する': 'けんさくする', '1週間後': 'いっしゅうかんご', '保育園': 'ほいくえん', '連絡帳': 'れんらくちょう', '初めて': 'はじめて', '書く': 'かく', '大掃除': 'おおそうじ', '窓ふき': 'まどふき', '半分': 'はんぶん',
  '今': 'いま', '家事': 'かじ', '6歳未満': 'ろくさいみまん', '子ども': 'こども', '家': 'いえ', '1日': 'いちにち', '育児': 'いくじ', '時間': 'じかん', '国': 'くに', '調べている': 'しらべている',
  '1時間54分': 'いちじかんごじゅうよんぷん', '7時間28分': 'しちじかんにじゅうはっぷん', '共働き': 'ともばたらき', '1時間55分': 'いちじかんごじゅうごふん', '6時間33分': 'ろくじかんさんじゅうさんぷん',
  '2人': 'ふたり', '約4時間41分': 'やくよじかんよんじゅういっぷん', '単純計算': 'たんじゅんけいさん', '1か月後': 'いっかげつご', '腕': 'うで', '寝落ち': 'ねおち', '湯船': 'ゆぶね', '結果：': '結果、', '結果': 'けっか',
  '毎日': 'まいにち', '約2時間47分': 'やくにじかんよんじゅうななふん', '足りなかった': 'たりなかった', '新しい': 'あたらしい', '時短家電': 'じたんかでん', '1人': 'ひとり', '2時間47分': 'にじかんよんじゅうななふん', '何対何': 'なんたいなん',
};
const P = planTimes([
  ['スマホを見ていた<br>パパが固まる。', (t, d) => sFreeze(t, 2 * d)],
  ['ママは、持っていた菜箸を<br>置いて、ひさしぶりに座る。', (t, d) => sFreeze(t + d, 2 * d)],
  ['1日目。パパ、洗濯機の<br>回し方を検索する。', sDay1],
  ['1週間後。パパ、保育園の<br>連絡帳を初めて書く。', (t, d) => sWeek1(t, 2 * d)],
  ['大掃除の窓ふきも、半分。', (t, d) => sWeek1(t + d, 2 * d)],
  ['でも、今の家事は、<br>どれくらいかたよっているのか。', sQ],
  ['6歳未満の子どもがいる家で、<br>1日の家事と育児の時間を、', (t, d) => sKuni(t, 2 * d)],
  ['国が調べている。', (t, d) => sKuni(t + d, 2 * d)],
  ['パパは、1時間54分。', sHrs('1日の家事と育児（週全体の平均）', 114, 448, 1, null, ['パパ', '1時間54分', BLUE])],
  ['ママは、7時間28分。', sHrs('1日の家事と育児（週全体の平均）', 114, 448, 2, null, ['ママ', '7時間28分', PINK])],
  ['共働きの家でも、パパ1時間55分、<br>ママ6時間33分。', sHrs('共働きの家', 115, 393, 2, null, null, '総務省 社会生活基本調査（共働きの夫婦）')],
  ['ぴったり半分にすると、2人とも、<br>1日 約4時間41分（単純計算）。', sHrs('ぴったり半分にすると（単純計算）', 114, 448, 2, 281, ['2人とも 1日', '約4時間41分', GOLD])],
  ['1か月後。パパの腕で、<br>子どもが寝落ちしている。', (t, d) => sMonth(t, 2 * d)],
  ['ママは、ひさしぶりに<br>湯船につかっている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：半分にすると、<br>ママの家事と育児は、', (t, d) => sKekka(t, 2 * d)],
  ['毎日 約2時間47分へった<br>（単純計算）。', (t, d) => sKekka(t + d, 2 * d)],
  ['足りなかったのは、<br>新しい時短家電じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['もう1人の、<br>2時間47分だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['あなたの家、<br>家事は何対何？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0837',
    v2: true,
    hookLine: '年末の夕方の台所で、山積みの洗い物と洗濯かごが、真ん中でスパッと2つに割れて、半分がソファのパパの前にドンと落ちる。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中の夫婦の家事が、ぴったり半分になったら？',
    titleHtml: 'もしも日本中の<br>夫婦の家事が、<br>ぴったり<br>半分になったら？',
    mood: 'hopeful', seed: 837, hits: [TP + 0.25, P.at(9, 0.3)], risers: [P.at(5)], impacts: [P.at(8, 0.5), P.at(9, 0.5), P.at(11, 0.8), P.at(15, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP + 0.25, 'poof'], [P.at(5, 0.3), 'meter', 0.4], [P.at(12, 0.2), 'bubble']],
    narr: NARR,
    ask: 'あなたの家、家事は何対何？',
    caption: 'もしも日本中の夫婦の家事が、ぴったり半分になったら？\n\n年末の夕方の台所で、山積みの洗い物と洗濯かごが、真ん中でスパッと2つに割れて、半分がソファのパパの前にドンと落ちる。\nスマホを見ていたパパが固まる。ママは、持っていた菜箸を置いて、ひさしぶりに座る。\n1日目。パパ、洗濯機の回し方を検索する。\n1週間後。パパ、保育園の連絡帳を初めて書く。大掃除の窓ふきも、半分。\n\n6歳未満の子どもがいる家で、1日の家事と育児の時間を、国が調べている（2021年 社会生活基本調査）。\nパパは、1時間54分。ママは、7時間28分。\n共働きの家でも、パパ1時間55分、ママ6時間33分。\nぴったり半分にすると、2人とも、1日 約4時間41分（単純計算）。\n\n結果：半分にすると、ママの家事と育児は、毎日 約2時間47分へった（単純計算）。\n足りなかったのは、新しい時短家電じゃなく、もう1人の、2時間47分だった。\n\n夫婦で家事の分担を話したい人に送って。\n\nあなたの家、家事は何対何？ コメントで教えて。\n\n※もしもの話です。家事も育児もがんばっているパパ・ママを応援しています。人物は架空です\n出典：総務省統計局 統計Today No.190（令和3年社会生活基本調査。6歳未満の子供を持つ夫婦と子供の世帯・週全体平均の家事関連時間 夫1時間54分・妻7時間28分、共働き世帯 夫1時間55分・妻6時間33分）。約4時間41分は (114+448)÷2、約2時間47分は 448−281 の単純計算',
    hashtags: ['もしもラボ', 'もしも', '家事分担', '共働き', '男と女のもしも'],
    endStats: [['パパの家事と育児', '1時間54分', '6歳未満の子どもがいる家・2021年'], ['ママの家事と育児', '7時間28分', '1日・週全体の平均'], ['半分にすると ママは', '約2時間47分へる', '単純計算']],
    sources: '出典：総務省 社会生活基本調査（2021年）<br>※人物は架空です',
  },
}));
