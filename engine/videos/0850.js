import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、バターをオリーブオイルに変えたら？（台本 S261・リアル版）
// 背景 engine/real/0850/scenes.py（朝の食卓の食パン：バター → オリーブオイル・サラダ・台所）、人物 sprites.py（紺のセーターの会社員）
// 観察研究なので 観察研究 と出す。量をふやす話にしない（入れかえる）。オイルのブランドは出さない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0850/';
const BG = ['butter', 'oil', 'salad', 'kitchen'];
const SP = ['m_stand', 'm_bread', 'm_bite', 'm_wow', 'm_salt', 'm_fork', 'm_think', 'm_happy'];

makeGfx({
  bubs: { torori: ['とろり', '#2a1a00', '#ffd27a'], un: ['…うまっ！', '#2a1a00', '#ffd27a'], paratto: ['塩を ひとふり', '#2a1a00', '#ffd27a'], lemon: ['オイルと塩とレモン', '#2a1a00', '#ffd27a'],
    nani: ['油を変えるだけで？', '#fff', '#464c5c'], bin: ['オリーブオイル', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .glow{position:absolute;width:300px;height:160px;margin:-80px 0 0 -150px;border-radius:50%;background:radial-gradient(rgba(255,200,60,.7),rgba(255,200,60,0) 70%);opacity:0;mix-blend-mode:screen}
#gfx .study{position:absolute;left:50%;top:360px;width:900px;margin-left:-450px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .study b{display:block;font-size:124px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .study span{display:block;font-size:46px;margin-top:10px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .spoon{position:absolute;left:50%;top:330px;width:900px;margin-left:-450px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .spoon i{display:inline-block;width:200px;height:90px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:linear-gradient(#e8e8ea,#b8b8c0);position:relative;overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .spoon i:after{content:"";position:absolute;left:0;top:0;bottom:0;width:50%;background:#f0b828}
#gfx .spoon b{display:block;font-size:96px;line-height:1.1;margin-top:20px;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .spoon span{display:block;font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:24px}
#gfx .bars .lab{font-size:42px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:62px;font-size:58px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="glow" id="glow"></div>
<div class="study" id="study"><b>約9万2,000人</b><span>食事を 28年 追いかけた</span></div>
<div class="spoon" id="spoon"><i></i><b>約7g</b><span>大さじ半分より 多く</span></div>
<div class="bars" id="bars">${[0, 1, 2].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>`,
  ids: ['glow', 'study', 'spoon', 'bars'],
});
function glow(t, x, y, k) { const e = $g('glow'); e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.opacity = k * (0.8 + 0.2 * Math.sin(t * 5)); e.style.transform = `scale(${0.6 + 0.4 * k})`; }
// ほとんどとらない人＝100 として
function bars(t, rows) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = i === 0 ? 1 : easeOut(clamp((t - 0.2 - (i - 1) * 0.35) / 0.8));
    const w = 700 * lerp(1, v, u);
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 700) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
  for (let i = rows.length; i < 3; i++) $g('r' + i).style.display = 'none';
}

// ---------- 置き場所（食卓の向こうに立つ。食卓より下は隠す） ----------
const TP = 0.3;
const BEHIND = { x: 560, y: 1400, h: 900, clip: 900 };
function shot0(t) {   // 食パンに寄る（バターがポンと消えて、オイルがとろり）
  swap('butter', 'oil', t, TP, 0.1, 3.0, 1.3, 1.34, 0, 0, 0, 0.02);
  glow(t, 520, 1130, clamp((t - TP) / 0.4) * clamp(1 - (t - 2.2) / 0.6));
  if (t > TP + 0.1) bub('torori', 520, 1000, t, TP + 0.1, 2.6);
  el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.18 : 0;
  return S;
}
function sBite(t, d) {        // パンを持った会社員が、ひと口かじって、目を丸くする
  shot('oil', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08);
  const t0 = d * 0.3, t1 = d * 0.6;
  chr(t < t0 ? 'm_bread' : t < t1 ? 'm_bite' : 'm_wow', Object.assign({ sy: breathe(t) }, BEHIND, t >= t1 ? hop(t, t1, 0.3, 16) : {}));
  if (t > t1) bub('un', 560, 600, t, t1);
  return S;
}
function sDay1(t, d) {        // 1日目。パンに、オイルと塩をひとふり
  shot('oil', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08);
  chr('m_salt', Object.assign({ sy: breathe(t), lift: Math.abs(Math.sin(t * 10)) * 4 }, BEHIND));
  bub('paratto', 560, 600, t, d * 0.3);
  setHud('バターを オリーブオイルに', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。サラダも、オイルと塩とレモンだけ
  shot('salad', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08);
  chr('m_fork', Object.assign({ sy: breathe(t) }, BEHIND));
  bub('lemon', 560, 600, t, d * 0.3);
  setHud('バターを オリーブオイルに', '1週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、油を変えるだけで、何が変わるのか
  shot('kitchen', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 420, y: 1780, h: 940, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 420, 760, t, 0.3);
  return S;
}
const DIM = () => shot('oil', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
function sStudy(t, d) {
  DIM(); $g('study').style.opacity = fade(t, 0.05, 99, 0.25);
  setHud('観察研究（ハーバード大学など アメリカ）', '2022年', 1);
  return S;
}
function sSpoon(t, d) {
  DIM(); $g('spoon').style.opacity = fade(t, 0.05, 99, 0.25);
  setHud('オリーブオイルを 1日', '約7gより多く', 1);
  return S;
}
const NONE = ['ほとんどとらない人', 1, '#8a90a0', '基準'];
const sBars = (rows, top, hud) => (t, d) => {
  DIM(); bars(t, rows);
  setHud(hud || '観察研究（オリーブオイルを 1日約7gより多くとる人）', '2022年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
const ALL = ['亡くなるリスク', 0.81, GREEN, '19%低い'], CVD = ['心臓や血管の病気で 亡くなる', 0.81, GOLD, '19%低い'];
function sMonth(t, d) {       // 1か月後。会社員の台所に、オリーブオイルの瓶が1本立っている
  shot('kitchen', t, d, 1.0, 1.08, -0.3, -0.5, 0, -0.1);
  bub('bin', 270, 760, t, d * 0.3);
  setHud('バターを オリーブオイルに', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：オリーブオイルをとる人は、亡くなるリスクが19%低かった
  shot('oil', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08);
  chr('m_happy', Object.assign({ sy: breathe(t) }, BEHIND));
  setTop('結果：オリーブオイルで 亡くなるリスク', '19%低い', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究（アメリカ 約9万2,000人・28年）', '2022年', 1);
  return S;
}
function sTwist(t, d) {       // 体にいい油は、量をふやすことじゃなく、いつもの油と入れかえることだった
  const t0 = d * 0.5;
  swap('butter', 'oil', t, t0, 0.12, d, 1.3, 1.34, 0, 0, -0.9, -0.9);
  glow(t, 520, 860, clamp((t - t0) / 0.4));
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('oil', t, d, 1.3, 1.33, 0, 0, -0.9, -0.9);
  glow(t, 520, 860, 0.7);
  return S;
}

const NARR = {
  '持った': 'もった', '会社員': 'かいしゃいん', 'ひと口': 'ひとくち', '目': 'め', '丸く': 'まるく', '1日目': 'いちにちめ', '塩': 'しお', '1週間後': 'いっしゅうかんご', '油': 'あぶら', '変える': 'かえる',
  '何': 'なに', '変わる': 'かわる', '約9万2,000人': 'やくきゅうまんにせんにん', '食事': 'しょくじ', '28年': 'にじゅうはちねん', '追いかけた': 'おいかけた', '研究': 'けんきゅう', '1日': 'いちにち', '大さじ半分': 'おおさじはんぶん',
  '約7g': 'やくななグラム', '多く': 'おおく', '人': 'ひと', '亡くなる': 'なくなる', '19%': 'じゅうきゅうパーセント', '低かった': 'ひくかった', '心臓': 'しんぞう', '血管': 'けっかん', '病気': 'びょうき',
  '1日10g': 'いちにちじゅうグラム', '置きかえた': 'おきかえた', '計算': 'けいさん', '8〜34%': 'はちからさんじゅうよんパーセント', '1か月後': 'いっかげつご', '台所': 'だいどころ', '瓶': 'びん', '1本': 'いっぽん',
  '立って': 'たって', '結果：': '結果、', '結果': 'けっか', '体': 'からだ', '量': 'りょう', '入れかえる': 'いれかえる', '派': 'は',
};
const P = planTimes([
  ['パンを持った会社員が、<br>ひと口かじって、目を丸くする。', sBite],
  ['1日目。パンに、<br>オイルと塩をひとふり。', sDay1],
  ['1週間後。サラダも、<br>オイルと塩とレモンだけ。', sWeek1],
  ['でも、油を変えるだけで、<br>何が変わるのか。', sQ],
  ['アメリカで、約9万2,000人の<br>食事を、28年追いかけた', (t, d) => sStudy(t, 2 * d)],
  ['研究がある（ハーバード大学など<br>2022年）。', (t, d) => sStudy(t + d, 2 * d)],
  ['オリーブオイルを1日<br>大さじ半分（約7g）より', (t, d) => sSpoon(t, 2 * d)],
  ['多くとる人は', (t, d) => sSpoon(t + d, 2 * d)],
  ['ほとんどとらない人より、<br>亡くなるリスクが19%低かった。', sBars([NONE, ALL], ['亡くなるリスク', '19%低い', GREEN])],
  ['心臓や血管の病気で亡くなる<br>リスクも、19%低かった。', sBars([NONE, ALL, CVD], ['心臓や血管の病気', '19%低い', GOLD])],
  ['バター・マーガリン・マヨネーズの<br>1日10gを、', (t, d) => sBars([['バターなど 1日10g', 1, '#c8b070', '基準'], ['オリーブオイルに置きかえ', 0.79, GREEN, '8〜34%低い']], null, '観察研究（置きかえた計算）')(t, 2 * d)],
  ['オリーブオイルに置きかえた<br>計算では、8〜34%低かった。', (t, d) => sBars([['バターなど 1日10g', 1, '#c8b070', '基準'], ['オリーブオイルに置きかえ', 0.79, GREEN, '8〜34%低い']], ['置きかえた計算', '8〜34%低い', GREEN], '観察研究（置きかえた計算）')(t + d, 2 * d)],
  ['1か月後。会社員の台所に、<br>オリーブオイルの瓶が', (t, d) => sMonth(t, 2 * d)],
  ['1本立っている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：オリーブオイルをとる人は、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>19%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['体にいい油は、量を<br>ふやすことじゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['いつもの油と<br>入れかえることだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['パンには、<br>バター派？ オイル派？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0850',
    v2: true,
    hookLine: '朝の食パンの上で、四角いバターがポンと消えて、金色のオリーブオイルがとろりと広がる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、バターをオリーブオイルに変えたら？',
    titleHtml: 'もしも1か月、<br>バターを<br>オリーブオイルに<br>変えたら？',
    mood: 'calm', seed: 850, hits: [TP, P.at(8, 0.3)], risers: [P.at(3)], impacts: [P.at(8, 0.8), P.at(9, 0.8), P.at(11, 0.5), P.at(15, 0.3)],
    sfx: [[TP, 'poof'], [TP + 0.1, 'bubble'], [P.at(0, 0.5), 'whoosh'], [P.at(3, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: 'パンには、バター派？ オイル派？',
    caption: 'もしも1か月、バターをオリーブオイルに変えたら？\n\n朝の食パンの上で、四角いバターがポンと消えて、金色のオリーブオイルがとろりと広がる。\nパンを持った会社員が、ひと口かじって、目を丸くする。\n1日目。パンに、オイルと塩をひとふり。\n1週間後。サラダも、オイルと塩とレモンだけ。\n\nアメリカで、約9万2,000人の食事を、28年追いかけた研究がある（ハーバード大学など 2022年・観察研究）。\nオリーブオイルを1日 大さじ半分（約7g）より多くとる人は、ほとんどとらない人より、亡くなるリスクが19%低かった。\n心臓や血管の病気で亡くなるリスクも、19%低かった。\nバター・マーガリン・マヨネーズの1日10gを、オリーブオイルに置きかえた計算では、8〜34%低かった。\n\n結果：オリーブオイルをとる人は、亡くなるリスクが19%低かった。\n体にいい油は、量をふやすことじゃなく、いつもの油と入れかえることだった。\n\n朝はバタートースト派の家族に送って。\n\nパンには、バター派？ オイル派？ コメントで教えて。\n\n※もしもの話です。観察研究で、オリーブオイルをとれば長生きするわけではありません。油は量をふやさず、いつもの油と入れかえてください。人物は架空です\n出典：Guasch-Ferré M ほか J Am Coll Cardiol 2022;79(2):101-112（Nurses\' Health Study 女性60,582人・Health Professionals Follow-up Study 男性31,801人・1990〜2018年の28年。1日0.5大さじ（7g）超は、ほとんどとらない人に比べ全死亡・心血管死亡のハザード比0.81。マーガリン・バター・マヨネーズ・乳脂肪10g/日をオリーブオイルに置きかえると8〜34%低い）',
    hashtags: ['もしもラボ', 'もしも', 'オリーブオイル', '朝ごはん', '人体の限界'],
    endStats: [['亡くなるリスク', '19%低い', 'オリーブオイル 1日約7gより多く'], ['置きかえた計算', '8〜34%低い', 'バターなど1日10g'], ['追いかけた人', '約9万2,000人', 'アメリカ・28年']],
    sources: '出典：Guasch-Ferré ほか J Am Coll Cardiol 2022（観察研究）<br>※人物は架空です',
  },
}));
