import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の満員電車が、一晩で消えたら？（台本 S252・リアル版）
// 背景 engine/real/0831/scenes.py（通勤電車の車内・朝のホーム・家のリビング）、人物 sprites.py（通勤の4人）

const GOLD = '#ffd27a', RED = '#ff8a7a';
const DIR = '../assets/real0831/';
const BG = ['car', 'platform', 'home'];
const SP = ['m_stand', 'm_squish', 'm_sit', 'm_ruckf', 'm_ruck', 'm_read', 'm_happy', 'm_think', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4',
  'f_stand', 'f_squish', 'f_sit', 's_stand', 's_squish', 's_sit', 'o_stand', 'o_squish', 'o_sit'];

makeGfx({
  bubs: { pon: ['ポン', '#2a1a00', '#ffd27a'], suton: ['すとん', '#fff', '#3a5a8a'], raku: ['背中のままで いい', '#2a1a00', '#ffd27a'], hon: ['本が 開ける', '#2a1a00', '#ffd27a'],
    nanpa: ['今は 何%？', '#fff', '#464c5c'], hashiranai: ['走らなくて いい', '#2a1a00', '#ffd27a'], ie: ['家で 働いた年', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .meter{position:absolute;left:90px;right:90px;top:380px;height:420px;opacity:0}
#gfx .meter .track{position:absolute;left:0;right:0;top:150px;height:80px;border-radius:40px;background:rgba(255,255,255,.18);overflow:hidden}
#gfx .meter .fill{position:absolute;left:0;top:0;bottom:0;border-radius:40px;background:linear-gradient(90deg,#7fd0a0,#ffd27a 55%,#ff6a5a)}
#gfx .meter .mk{position:absolute;top:126px;width:6px;height:128px;background:#fff;margin-left:-3px;opacity:.9}
#gfx .meter .ml{position:absolute;top:262px;color:#fff;font-size:34px;font-weight:900;white-space:nowrap;transform:translateX(-50%);text-shadow:0 3px 10px rgba(0,0,0,.7)}
#gfx .meter .big{position:absolute;left:0;right:0;top:0;text-align:center;color:#fff;font-size:120px;font-weight:900;line-height:1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .hist{position:absolute;left:110px;right:110px;top:300px;height:620px;opacity:0}
#gfx .hist .col{position:absolute;bottom:80px;width:200px;margin-left:-100px;border-radius:18px 18px 0 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .hist .v{position:absolute;width:260px;margin-left:-130px;text-align:center;color:#fff;font-size:64px;font-weight:900;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .hist .y{position:absolute;bottom:20px;width:260px;margin-left:-130px;text-align:center;color:#fff;font-size:38px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .hist .line180{position:absolute;left:0;right:0;border-top:5px dashed rgba(255,255,255,.75)}
#gfx .hist .line180 span{position:absolute;right:0;top:-48px;color:#fff;font-size:32px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
`,
  html: `<div class="meter" id="meter"><div class="big" id="mBig">0%</div><div class="track"><div class="fill" id="mFill"></div></div>
<div class="mk" style="left:40%"></div><div class="ml" style="left:40%">100%＝定員</div><div class="mk" style="left:72%"></div><div class="ml" style="left:72%">180%</div></div>
<div class="hist" id="hist"><div class="line180" id="l180"><span>180%（肩がふれあう）</span></div>
<div class="col" id="c0" style="left:17%;background:#ff7a6a"></div><div class="v" id="v0" style="left:17%"></div><div class="y" id="y0" style="left:17%">1975年度</div>
<div class="col" id="c1" style="left:50%;background:#7fd0a0"></div><div class="v" id="v1" style="left:50%"></div><div class="y" id="y1" style="left:50%">2020年度</div>
<div class="col" id="c2" style="left:83%;background:#ffd27a"></div><div class="v" id="v2" style="left:83%"></div><div class="y" id="y2" style="left:83%">2025年度</div></div>`,
  ids: ['meter', 'hist'],
});
// 0〜250% のメーター
function meter(t, v) {
  $g('meter').style.opacity = fade(t, 0.05, 99, 0.25);
  const u = easeOut(clamp((t - 0.15) / 1.1)), x = v * u;
  $g('mFill').style.width = (x / 250 * 100) + '%';
  $g('mBig').textContent = Math.round(x) + '%';
}
const HV = [221, 107, 143];
function hist(t, n) {
  $g('hist').style.opacity = fade(t, 0.05, 99, 0.25);
  const H = 460 / 250;
  $g('l180').style.bottom = (80 + 180 * H) + 'px';
  HV.forEach((v, i) => {
    const on = i < n, u = on ? easeOut(clamp((t - (i === n - 1 ? 0.15 : -9)) / 0.8)) : 0;
    $g('c' + i).style.height = (v * H * u) + 'px'; $g('c' + i).style.opacity = on ? 1 : 0;
    $g('y' + i).style.opacity = on ? 1 : 0; $g('v' + i).style.bottom = (90 + v * H * u) + 'px'; $g('v' + i).textContent = on ? Math.round(v * u) + '%' : '';
  });
}

// ---------- 置き場所（車内：奥ほど上・小さく） ----------
const TP = 0.35;
const CROWD = [
  ['f_squish', 330, 1390, 560, 0], ['o_squish', 700, 1400, 570, 1], ['s_squish', 520, 1460, 640, 0], ['f_squish', 840, 1520, 700, 1],
  ['o_squish', 200, 1560, 740, 0], ['s_squish', 640, 1640, 820, 1], ['f_squish', 380, 1760, 900, 1], ['o_squish', 900, 1820, 960, 0],
];
function crowd(t, gone) {   // gone 秒にポンとはじける
  CROWD.forEach(([n, x, y, h, fl], i) => {
    const u = gone == null ? 0 : clamp((t - gone - i * 0.02) / 0.18);
    if (u >= 1) return;
    chr(n, { x: x + (x - 540) * u * 0.6, y: y - u * 120, h: h * (1 - u * 0.5), flip: !!fl, op: 1 - u, sy: breathe(t + i * 0.3) });
  });
}
const MAIN = { x: 560, y: 1880, h: 1040 };
const SEAT = { x: 900, y: 1760, h: 840 };   // 右の座席
function shot0(t) {
  shot('car', t, 3.0, 1.0, 1.03, 0, 0, 0.05, 0.08);
  crowd(t, TP);
  chr('m_squish', Object.assign({ sy: breathe(t), sx: t < TP ? 0.92 : 1 }, MAIN));
  if (t > TP) bub('pon', 540, 1050, t, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sSquish(t, d) {    // ドアに顔を押しつけられていた会社員が
  shot('car', t, d, 1.03, 1.06, 0, 0, 0.08, 0.1);
  chr('m_squish', Object.assign({ sy: breathe(t), sx: 1 + 0.01 * Math.sin(t * 6) }, MAIN));
  return S;
}
function sSit(t, d) {       // ぽかんとしたまま、座席にすとんと座る
  shot('car', t, d, 1.0, 1.04, 0, 0.1, 0, 0.04);
  const t0 = d * 0.45;
  if (t < t0) { const k = ease(clamp(t / t0)); chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4']), { x: lerp(560, 880, k), y: lerp(1880, 1700, k), h: lerp(1040, 900, k), lift: bob(t, 3, 8) }); }
  else chr('m_sit', Object.assign({ sy: breathe(t) }, SEAT, hop(t, t0, 0.25, 16)));
  if (t > t0) bub('suton', 800, 820, t, t0 + 0.1);
  return S;
}
function sDay1(t, d) {      // 1日目。リュックを前に抱えなくていい
  shot('car', t, d, 1.0, 1.05);
  const t0 = d * 0.4;
  chr(t < t0 ? 'm_ruckf' : 'm_ruck', Object.assign({ sy: breathe(t) }, { x: 540, y: 1760, h: 940 }, t >= t0 ? hop(t, t0, 0.3, 18) : {}));
  if (t > t0) bub('raku', 540, 720, t, t0 + 0.1);
  setHud('満員電車が 消えた', '1日目', 1);
  return S;
}
function sWeek1(t, d) {     // 1週間後。電車の中で、本が開ける
  shot('car', t, d, 1.02, 1.07, 0.1, 0.2, 0.03, 0.06);
  chr('m_read', Object.assign({ sy: breathe(t, 0.5) }, SEAT));
  chr('f_sit', { x: 240, y: 1500, h: 700, flip: true, sy: breathe(t + 0.5, 0.5) });
  bub('hon', 780, 820, t, d * 0.35);
  setHud('満員電車が 消えた', '1週間後', 1);
  return S;
}
function sQ(t, d) {         // でも、今の朝の電車は、どれくらい混んでいるのか
  shot('platform', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 480, y: 1700, h: 900, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nanpa', 480, 680, t, 0.3);
  return S;
}
function sKuni(t, d) {      // 国が毎年、朝のいちばん混む1時間を調べている（2025年度 国土交通省）
  shot('platform', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.55);
  crowd(t + 2, null);
  setHud('国土交通省 都市鉄道の混雑率調査', '2025年度', 1);
  return S;
}
const sMeter = (v, top, hud) => (t, d) => {
  shot('car', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  meter(t, v);
  setHud(hud, '2025年度', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), RED);
  return S;
};
function s180(t, d) {       // 180%で、肩がふれあい、圧迫感がある（国の目安）
  shot('car', t, d, 1.02, 1.06, 0, 0, 0.05, 0.08, 0.8);
  crowd(t, null);
  chr('m_squish', Object.assign({ sy: breathe(t) }, MAIN));
  setHud('混雑率180%の目安（国土交通省）', '肩がふれあう', 1);
  return S;
}
const sHist = (n) => (t, d) => {
  shot('platform', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  hist(t, n);
  setHud('東京圏 31区間の平均 混雑率', '国土交通省', 1);
  return S;
};
function sMonth(t, d) {     // 1か月後。朝のホームで、ドアに向かって走る人がいない
  shot('platform', t, d, 1.0, 1.05);
  const k = clamp(t / d);
  chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.2), { x: lerp(560, 600, k), y: lerp(1820, 1500, k), h: lerp(980, 700, k), lift: bob(t, 2.5, 5) });
  chr('f_stand', { x: 260, y: 1430, h: 600, sy: breathe(t) });
  bub('hashiranai', 600, 720, t, d * 0.4);
  setHud('満員電車が 消えた', '1か月後', 1);
  return S;
}
function sKekka(t, d) {     // 結果：東京の朝の電車は、今も 定員の1.4倍の人を運んでいた
  shot('car', t, d, 1.02, 1.06, 0, 0, 0.05, 0.08);
  crowd(t, null);
  chr('m_squish', Object.assign({ sy: breathe(t) }, MAIN));
  setTop('結果：今も定員の', '1.4倍（143%）', fade(t, 0.4, d, 0.25), GOLD);
  setHud('東京圏 31区間の平均 混雑率', '2025年度', 1);
  return S;
}
function sTwist(t, d) {     // 満員電車が一度だけ消えたのは、新しい線路ができた年じゃなく、みんなが家で働いた年だった
  if (t < d * 0.45) { shot('car', t, d * 0.45, 1.0, 1.04); chr('m_sit', Object.assign({ sy: breathe(t) }, SEAT)); }
  else { shot('home', t - d * 0.45, d * 0.55, 1.0, 1.05); chr('m_happy', { x: 700, y: 1740, h: 920, sy: breathe(t) }); bub('ie', 700, 720, t, d * 0.5); }
  return S;
}
function sAsk(t, d) {       // 冒頭に似せる（満員の車内）
  shot('car', t, d, 1.02, 1.05, 0, 0, 0.05, 0.08);
  crowd(t, null);
  chr('m_squish', Object.assign({ sy: breathe(t) }, MAIN));
  return S;
}

const NARR = {
  '顔': 'かお', '押しつけられていた': 'おしつけられていた', '会社員': 'かいしゃいん', '座席': 'ざせき', '座る': 'すわる', '1日目': 'いちにちめ', '前に': 'まえに', '抱えなくていい': 'かかえなくていい',
  '1週間後': 'いっしゅうかんご', '電車': 'でんしゃ', '中': 'なか', '本': 'ほん', '開ける': 'ひらける', '今': 'いま', '朝': 'あさ', '混んでいる': 'こんでいる', '国': 'くに', '毎年': 'まいとし',
  '混む1時間': 'こむいちじかん', '調べている': 'しらべている', '東京圏': 'とうきょうけん', '主な31区間': 'おもなさんじゅういちくかん', '平均': 'へいきん', '143%': 'ひゃくよんじゅうさんパーセント',
  '前の年': 'まえのとし', '4ポイント': 'よんポイント', '上がった': 'あがった', '区間': 'くかん', '176%': 'ひゃくななじゅうろくパーセント', '180%': 'ひゃくはちじゅうパーセント', '肩': 'かた',
  '圧迫感': 'あっぱくかん', '1975年度': 'せんきゅうひゃくななじゅうごねんど', '221%': 'にひゃくにじゅういちパーセント', '2020年度': 'にせんにじゅうねんど', '107%': 'ひゃくななパーセント', '下がった': 'さがった',
  '1か月後': 'いっかげつご', '走る人': 'はしるひと', '結果：': '結果、', '結果': 'けっか', '東京': 'とうきょう', '定員': 'ていいん', '1.4倍': 'いってんよんばい', '運んでいた': 'はこんでいた',
  '満員電車': 'まんいんでんしゃ', '一度': 'いちど', '消えた': 'きえた', '新しい': 'あたらしい', '線路': 'せんろ', '年': 'とし', '家': 'いえ', '働いた': 'はたらいた', '何%': 'なんパーセント',
};
const P = planTimes([
  ['ドアに顔を押しつけられていた<br>会社員が、', sSquish],
  ['ぽかんとしたまま、<br>座席にすとんと座る。', sSit],
  ['1日目。リュックを<br>前に抱えなくていい。', sDay1],
  ['1週間後。電車の中で、<br>本が開ける。', sWeek1],
  ['でも、今の朝の電車は、<br>どれくらい混んでいるのか。', sQ],
  ['国が毎年、朝のいちばん<br>混む1時間を調べている。', sKuni],
  ['東京圏の主な31区間の<br>平均は、143%。', (t, d) => sMeter(143, ['東京圏 31区間の平均', '143%'], '国土交通省（朝のいちばん混む1時間）')(t, 2 * d)],
  ['前の年より<br>4ポイント上がった。', (t, d) => sMeter(143, ['前の年（139%）より', '+4ポイント'], '国土交通省（朝のいちばん混む1時間）')(t + d, 2 * d)],
  ['いちばん混む区間は、176%。', sMeter(176, ['いちばん混む区間', '176%'], '国土交通省（最も混む区間）')],
  ['180%で、肩がふれあい、<br>圧迫感がある。', s180],
  ['1975年度の東京圏は、221%。', sHist(1)],
  ['コロナの2020年度は、<br>107%まで下がった。', (t, d) => sHist(2)(t, d)],
  ['1か月後。朝のホームで、<br>ドアに向かって走る人がいない。', sMonth],
  ['結果：東京の朝の電車は、今も<br>定員の1.4倍の人を運んでいた。', sKekka],
  ['満員電車が一度だけ<br>消えたのは、', (t, d) => sTwist(t, 3 * d)],
  ['新しい線路ができた年じゃなく、<br>みんなが家で働いた年だった。', (t, d) => sTwist(t + d, 1.5 * d)],
  ['あなたの朝の電車、<br>何%くらい？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0831',
    v2: true,
    hookLine: '朝8時のホームで、ドアからはみ出した人の山がポンとはじけて、車内に空いた座席だけが並ぶ。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の満員電車が、一晩で消えたら？',
    titleHtml: 'もしも<br>日本中の満員電車が、<br>一晩で消えたら？',
    mood: 'tension', seed: 831, hits: [TP, P.at(8, 0.3)], risers: [P.at(4)], impacts: [P.at(6, 0.6), P.at(8, 0.6), P.at(10, 0.5), P.at(13, 0.5)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.5), 'bubble'], [P.at(4, 0.3), 'meter', 0.4], [P.at(9, 0.2), 'alarm']],
    narr: NARR,
    ask: 'あなたの朝の電車、何%くらい？',
    caption: 'もしも日本中の満員電車が、一晩で消えたら？\n\n朝8時のホームで、ドアからはみ出した人の山がポンとはじけて、車内に空いた座席だけが並ぶ。\nドアに顔を押しつけられていた会社員が、ぽかんとしたまま、座席にすとんと座る。\n1日目。リュックを前に抱えなくていい。\n1週間後。電車の中で、本が開ける。\n\n国が毎年、朝のいちばん混む1時間を調べている（2025年度 国土交通省）。\n東京圏の主な31区間の平均は、143%。前の年より4ポイント上がった。\nいちばん混む区間は、176%。\n180%で、肩がふれあい、圧迫感がある（国の目安）。\n1975年度の東京圏は、221%。コロナの2020年度は、107%まで下がった。\n\n結果：東京の朝の電車は、今も 定員の1.4倍の人を運んでいた。\n満員電車が一度だけ消えたのは、新しい線路ができた年じゃなく、みんなが家で働いた年だった。\n\n毎朝 満員電車で通ってる友だちに送って。\n\nあなたの朝の電車、何%くらい？ コメントで教えて。\n\n※もしもの話です。混雑率は朝のいちばん混む1時間の平均。電車・駅・人物は架空です\n出典：国土交通省 都市鉄道の混雑率調査結果（令和7年度実績）東京圏の主要31区間の平均混雑率143%（令和6年度139%）・最混雑区間の最高176%・混雑率の目安180%・東京圏の推移 昭和50年度221%・令和2年度107%',
    hashtags: ['もしもラボ', 'もしも', '満員電車', '通勤', '社会の消えたら'],
    endStats: [['東京圏 31区間の平均', '143%', '2025年度・朝のいちばん混む1時間'], ['いちばん混む区間', '176%', '国土交通省'], ['1975年度 → 2020年度', '221% → 107%', '東京圏の平均']],
    sources: '出典：国土交通省 都市鉄道の混雑率調査結果（令和7年度実績）<br>※電車・駅・人物は架空です',
  },
}));
