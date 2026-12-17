import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、1日3回 1分だけ本気で動いたら？（台本 S250・リアル版）
// 背景 engine/real/0839/scenes.py（駅の階段とエスカレーター・昼の歩道・夕方の公園）、人物 sprites.py（スーツの会社員・子ども）
// 階段は手すりを持って上がる。駆け込み乗車はしない。持病のある人・高齢の人は無理しない を出す

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0';
const DIR = '../assets/real0839/';
const BG = ['stairs', 'street', 'park'];
const SP = ['m_stand', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_up1', 'm_up2', 'm_pant', 'm_bag1', 'm_bag2', 'm_bag3', 'm_bag4', 'm_run1', 'm_run2', 'm_happy', 'm_think', 'k_run1', 'k_run2', 'k_happy'];

makeGfx({
  bubs: { dash: ['1段とばし！', '#2a1a00', '#ffd27a'], ikki: ['ハァ…ハァ…', '#fff', '#3a5a8a'], kai1: ['1回目', '#2a1a00', '#ffd27a'], kai2: ['これで 2回目', '#2a1a00', '#ffd27a'],
    kai3: ['これで 3回目', '#2a1a00', '#ffd27a'], imi: ['1分で 意味ある？', '#fff', '#464c5c'], kaidan: ['階段が 当たり前', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .timer{position:absolute;left:800px;top:790px;width:300px;margin-left:-150px;padding:6px 0;border-radius:26px;background:#141418;border:6px solid #3a3a44;text-align:center;color:#7ff0a0;font:900 76px/1.1 monospace;opacity:0;box-shadow:0 14px 30px rgba(0,0,0,.4)}
#gfx .study{position:absolute;left:50%;top:330px;width:860px;margin-left:-430px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .study b{display:block;font-size:120px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .study span{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .strip{position:relative;height:120px;margin:28px 20px 10px;border-radius:20px;background:rgba(255,255,255,.15)}
#gfx .strip i{position:absolute;bottom:0;width:30px;margin-left:-15px;border-radius:10px 10px 0 0;background:#ff8a7a}
#gfx .strip em{position:absolute;bottom:-44px;font-style:normal;font-size:28px;transform:translateX(-50%)}
#gfx .bars{position:absolute;left:80px;right:80px;top:320px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:20px}
#gfx .bars .lab{font-size:42px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:58px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .band{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.45) 0 12px,rgba(255,255,255,.15) 12px 24px);border-radius:0 18px 18px 0}
#gfx .bars .val{position:absolute;top:60px;font-size:58px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="timer" id="timer">0:00</div>
<div class="study" id="study"><b id="stB">約2万5,000人</b><span id="stS">運動をしない人に 手首の計測器</span>
<div class="strip" id="strip">${[7.5, 12.5, 18].map((h, i) => `<i style="left:${(h - 6) / 18 * 100}%" id="sp${i}"></i><em style="left:${(h - 6) / 18 * 100}%">${['朝', '昼', '夕方'][i]}</em>`).join('')}</div></div>
<div class="bars" id="bars">${[0, 1, 2].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"><div class="band"></div></div><div class="val"></div></div>`).join('')}</div>`,
  ids: ['timer', 'study', 'bars'],
});
function timer(t, t0, t1) {   // t0〜t1 で 0:00 → 1:00 まで進んで止まる
  $g('timer').style.opacity = 1;
  const s = Math.round(60 * clamp((t - t0) / (t1 - t0)));
  $g('timer').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  $g('timer').style.color = s >= 60 ? '#ffd27a' : '#7ff0a0';
}
function study(t, strip) {
  $g('study').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('strip').style.display = strip ? 'block' : 'none';
  for (let i = 0; i < 3; i++) $g('sp' + i).style.height = 100 * easeOut(clamp((t - 0.3 - i * 0.3) / 0.4)) + 'px';
  $g('stB').textContent = strip ? '1〜2分の 息が上がる動き' : '約2万5,000人';
  $g('stS').textContent = strip ? '毎日の暮らしの中の 回数を数えた' : '運動をしない人に 手首の計測器';
}
// 0回の人＝100 として（lo〜hi の幅）
function bars(t, rows) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, lo, hi, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = i === 0 ? 1 : easeOut(clamp((t - 0.2 - (i - 1) * 0.4) / 0.9));
    const w = 720 * lerp(1, hi, u);
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    const band = r.children[1].firstChild; band.style.left = (lo / hi * 100) + '%'; band.style.right = 0; band.style.opacity = lo < hi ? u : 0;
    r.children[2].style.left = Math.min(w + 16, 680) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
  for (let i = rows.length; i < 3; i++) $g('r' + i).style.display = 'none';
}

// ---------- 置き場所（階段：下から上へ、奥ほど上・小さく） ----------
const TP = 0.3;
function climb(t, t0, t1) {   // 階段をかけ上がる位置
  const k = ease(clamp((t - t0) / (t1 - t0)));
  return { x: lerp(560, 470, k), y: lerp(1880, 960, k), h: lerp(940, 420, k) };
}
function shot0(t) {
  shot('stairs', t, 3.0, 1.0, 1.03, 0, 0, 0.05, 0.08);
  if (t < TP) chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.25), Object.assign({ lift: bob(t, 1.2, 4) }, climb(0, 0, 1)));
  else chr(frames(t, ['m_up1', 'm_up2'], 0.12), Object.assign({ lift: bob(t, 4, 14) }, climb(t, TP, 3.2)));
  if (t > TP) bub('dash', 540, 1500, t, TP, 2.4);
  timer(t, TP, TP + 3.0);
  return S;
}
function sPant(t, d) {        // 上で息を切らす会社員。手首のタイマーが 1:00 でピタッと止まる
  shot('stairs', t, d, 1.05, 1.1, 0, 0, -0.6, -0.7);
  const t0 = d * 0.3;
  if (t < t0) chr(frames(t, ['m_up1', 'm_up2'], 0.12), Object.assign({ lift: bob(t, 4, 10) }, climb(t, -2.4, t0)));
  else chr('m_pant', Object.assign({ sy: breathe(t, 2.2) * (1 + 0.02 * Math.sin(t * 12)) }, climb(1, 0, 1)));
  if (t > t0) bub('ikki', 470, 480 + 50, t, t0);
  timer(t, -d, t0);
  return S;
}
function sDay1(t, d) {        // 1日目。朝の駅の階段で、1回目。息が上がる
  shot('stairs', t, d, 1.0, 1.04);
  const t0 = d * 0.7;
  if (t < t0) chr(frames(t, ['m_up1', 'm_up2'], 0.13), Object.assign({ lift: bob(t, 4, 12) }, climb(t, 0, t0)));
  else chr('m_pant', Object.assign({ sy: breathe(t, 2.2) }, climb(1, 0, 1)));
  bub('kai1', 720, 900, t, 0.3);
  setHud('1日3回 1分の本気（持病のある人・高齢の人は無理しない）', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。昼の買い物袋を、早足で運ぶ。これで2回目
  shot('street', t, d, 1.0, 1.05);
  const k = clamp(t / d);
  chr(frames(t, ['m_bag1', 'm_bag2', 'm_bag3', 'm_bag4'], 0.1), { x: lerp(280, 700, k), y: lerp(1820, 1600, k), h: lerp(960, 820, k), lift: bob(t, 5, 10) });
  bub('kai2', lerp(280, 700, k), 760, t, d * 0.3);
  setHud('1日3回 1分の本気', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {       // 2週間後。夕方、子どもと全力の追いかけっこ。これで3回目
  shot('park', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.85);
  const k = clamp(t / d);
  chr(frames(t, ['k_run1', 'k_run2'], 0.12), { x: lerp(420, 860, k), y: lerp(1760, 1660, k), h: 860, lift: bob(t, 4, 14) });
  chr(frames(t + 0.06, ['m_run1', 'm_run2'], 0.12), { x: lerp(120, 600, k), y: lerp(1780, 1700, k), h: 820, lift: bob(t, 4, 16) });
  bub('kai3', 540, 740, t, d * 0.3);
  setHud('1日3回 1分の本気', '2週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、1分ずつで、本当に意味があるのか
  shot('stairs', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 540, y: 1800, h: 940, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('imi', 540, 800, t, 0.3);
  return S;
}
const sStudy = (strip) => (t, d) => {
  shot('street', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  study(t, strip);
  setHud('観察研究（イギリス）', '2022年', 1);
  return S;
};
const ZERO = ['0回の人', 1, 1, '#8a90a0', '基準'];
const sBars = (rows, top) => (t, d) => {
  shot('street', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  bars(t, rows);
  setHud('観察研究（イギリス 運動をしない約2万5,000人）', '2022年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。会社員が、エスカレーターの横の階段を、当たり前に選んでいる
  shot('stairs', t, d, 1.0, 1.05);
  const t0 = d * 0.15;
  if (t < t0) chr('m_stand', climb(0, 0, 1));
  else chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.16), Object.assign({ lift: bob(t, 3, 8) }, climb(t - t0, 0, d * 1.4)));
  bub('kaidan', 540, 700, t, d * 0.35);
  setHud('1日3回 1分の本気', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：1日3回、1分ずつ本気で動く人は、亡くなるリスクが約4割低かった
  shot('park', t, d, 1.0, 1.05);
  chr('m_happy', { x: 400, y: 1760, h: 940, sy: breathe(t) });
  chr('k_happy', { x: 760, y: 1720, h: 880, sy: breathe(t + 0.4) });
  setTop('結果：亡くなるリスク', '約4割低い', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究（イギリス）', '2022年', 1);
  return S;
}
function sTwist(t, d) {       // 運動ぎらいのいちばんの近道は、ジムの入会じゃなく、毎日の1分の全力だった
  shot('stairs', t, d, 1.02, 1.06);
  chr(frames(t, ['m_up1', 'm_up2'], 0.12), Object.assign({ lift: bob(t, 4, 12) }, climb(t, 0, d * 1.2)));
  timer(t, 0, d * 0.9);
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる（階段の下）
  shot('stairs', t, d, 1.0, 1.03, 0, 0, 0.05, 0.08);
  chr(frames(t, ['m_up1', 'm_up2'], 0.12), Object.assign({ lift: bob(t, 4, 12) }, climb(t, 0, d * 1.5)));
  return S;
}

const SB1 = sBars([ZERO, ['1日3回の人', 0.6, 0.62, '#7ff0a0', '38〜40%低い']], ['亡くなるリスク', '38〜40%低い', GREEN]);
const NARR = {
  '上': 'うえ', '息': 'いき', '切らす': 'きらす', '会社員': 'かいしゃいん', '手首': 'てくび', '1:00': 'いっぷん', '止まる': 'とまる', '1日目': 'いちにちめ', '朝': 'あさ', '駅': 'えき', '階段': 'かいだん',
  '1回目': 'いっかいめ', '上がる': 'あがる', '1週間後': 'いっしゅうかんご', '昼': 'ひる', '買い物袋': 'かいものぶくろ', '早足': 'はやあし', '運ぶ': 'はこぶ', '2回目': 'にかいめ', '2週間後': 'にしゅうかんご',
  '夕方': 'ゆうがた', '子ども': 'こども', '全力': 'ぜんりょく', '追いかけっこ': 'おいかけっこ', '3回目': 'さんかいめ', '1分': 'いっぷん', '本当': 'ほんとう', '意味': 'いみ', '運動': 'うんどう',
  '約2万5,000人': 'やくにまんごせんにん', '計測器': 'けいそくき', '研究': 'けんきゅう', '毎日': 'まいにち', '暮らし': 'くらし', '中': 'なか', '1〜2分': 'いちからにふん', '動いた': 'うごいた', '回数': 'かいすう',
  '数えた': 'かぞえた', '1日3回': 'いちにちさんかい', '人': 'ひと', '0回': 'ゼロかい', '亡くなる': 'なくなる', '38〜40%': 'さんじゅうはちからよんじゅっパーセント', '低かった': 'ひくかった', '心臓': 'しんぞう',
  '血管': 'けっかん', '病気': 'びょうき', '48〜49%': 'よんじゅうはちからよんじゅうきゅうパーセント', '1か月後': 'いっかげつご', '横': 'よこ', '当たり前': 'あたりまえ', '選んでいる': 'えらんでいる',
  '結果：': '結果、', '結果': 'けっか', '本気': 'ほんき', '動く': 'うごく', '約4割': 'やくよんわり', '運動ぎらい': 'うんどうぎらい', '近道': 'ちかみち', '入会': 'にゅうかい', '今日': 'きょう',
};
const P = planTimes([
  ['上で息を切らす会社員。', (t, d) => sPant(t, 2 * d)],
  ['手首のタイマーが<br>1:00 でピタッと止まる。', (t, d) => sPant(t + d, 2 * d)],
  ['1日目。朝の駅の階段で、<br>1回目。息が上がる。', sDay1],
  ['1週間後。昼の買い物袋を、<br>早足で運ぶ。これで2回目。', sWeek1],
  ['2週間後。夕方、子どもと全力の<br>追いかけっこ。これで3回目。', sWeek2],
  ['でも、1分ずつで、<br>本当に意味があるのか。', sQ],
  ['イギリスで、運動をしない<br>約2万5,000人に、', (t, d) => sStudy(false)(t, 2 * d)],
  ['手首の計測器を<br>つけた研究がある。', (t, d) => sStudy(false)(t + d, 2 * d)],
  ['毎日の暮らしの中で、<br>1〜2分だけ', (t, d) => sStudy(true)(t, 2 * d)],
  ['息が上がるほど<br>動いた回数を数えた。', (t, d) => sStudy(true)(t + d, 2 * d)],
  ['1日3回の人は、<br>0回の人より、', (t, d) => SB1(t, 2 * d)],
  ['亡くなるリスクが<br>38〜40%低かった。', (t, d) => SB1(t + d, 2 * d)],
  ['心臓や血管の病気で亡くなる<br>リスクは、48〜49%低かった。', sBars([ZERO, ['1日3回の人', 0.6, 0.62, '#7ff0a0', '38〜40%低い'], ['心臓や血管の病気', 0.51, 0.52, '#ffd27a', '48〜49%低い']], ['心臓や血管の病気', '48〜49%低い', GOLD])],
  ['1か月後。会社員が、<br>エスカレーターの横の階段を、', (t, d) => sMonth(t, 2 * d)],
  ['当たり前に選んでいる。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：1日3回、1分ずつ<br>本気で動く人は、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>約4割低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['運動ぎらいのいちばんの近道は、<br>ジムの入会じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['毎日の1分の<br>全力だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['今日、息が上がるほど<br>動いた？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0839',
    v2: true,
    hookLine: '駅の階段の下で、のろのろ歩いていた会社員が、急に1段とばしでかけ上がる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、1日3回 1分だけ本気で動いたら？',
    titleHtml: 'もしも1か月、<br>1日3回 1分だけ<br>本気で動いたら？',
    mood: 'hopeful', seed: 839, hits: [TP, P.at(11, 0.3)], risers: [P.at(5)], impacts: [P.at(11, 0.6), P.at(12, 0.8), P.at(16, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'whoosh'], [P.at(1, 0.5), 'alarm'], [P.at(5, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '今日、息が上がるほど動いた？',
    caption: 'もしも1か月、1日3回 1分だけ本気で動いたら？\n\n駅の階段の下で、のろのろ歩いていた会社員が、急に1段とばしでかけ上がる。\n上で息を切らす会社員。手首のタイマーが 1:00 でピタッと止まる。\n1日目。朝の駅の階段で、1回目。息が上がる。\n1週間後。昼の買い物袋を、早足で運ぶ。これで2回目。\n2週間後。夕方、子どもと全力の追いかけっこ。これで3回目。\n\nイギリスで、運動をしない約2万5,000人に、手首の計測器をつけた研究がある（2022年・観察研究）。\n毎日の暮らしの中で、1〜2分だけ息が上がるほど動いた回数を数えた。\n1日3回の人は、0回の人より、亡くなるリスクが38〜40%低かった。\n心臓や血管の病気で亡くなるリスクは、48〜49%低かった。\n\n結果：1日3回、1分ずつ本気で動く人は、亡くなるリスクが約4割低かった。\n運動ぎらいのいちばんの近道は、ジムの入会じゃなく、毎日の1分の全力だった。\n\n運動する時間がないって言う友だちに送って。\n\n今日、息が上がるほど動いた？ コメントで教えて。\n\n※もしもの話です。観察研究です。持病のある人・高齢の人は無理をしないでください。階段は手すりを持って、駆け込み乗車はしないでください。人物は架空です\n出典：Stamatakis E ほか Nature Medicine 2022;28:2521-2529（UK Biobank で運動習慣のない25,241人・平均6.9年。日常の1〜2分の激しめの動き（VILPA）が1日3回の人は、0回の人より全死亡が38〜40%・心血管死亡が48〜49%低い）',
    hashtags: ['もしもラボ', 'もしも', '運動不足', '階段', '人体の限界'],
    endStats: [['亡くなるリスク', '38〜40%低い', '1日3回 1〜2分の本気'], ['心臓や血管の病気', '48〜49%低い', '0回の人と比べて'], ['追いかけた人', '約2万5,000人', 'イギリス・運動をしない人']],
    sources: '出典：Stamatakis ほか Nature Medicine 2022（観察研究）<br>※無理はしないでください。人物は架空です',
  },
}));
