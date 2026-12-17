import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、真っ暗な部屋で寝たら？（台本 S247・リアル版）
// 背景 engine/real/0830/scenes.py（洋室の寝室：テレビと豆電球つけっぱなし・真っ暗・朝・コンセントを抜いた夜）、人物 sprites.py

const GOLD = '#ffd27a', RED = '#ff8a7a', BLUE = '#9cc8ff';
const DIR = '../assets/real0830/';
const BG = ['tv', 'dark', 'morning', 'unplug'];
const SP = ['m_stand', 'm_phone', 'm_flip', 'm_awake1', 'm_awake2', 'm_clip', 'm_stretch', 'm_plug', 'm_sleep', 'm_think', 'm_happy'];

makeGfx({
  bubs: { pachin: ['パチン', '#2a1a00', '#ffd27a'], pata: ['パタン', '#fff', '#3a4a6a'], nemure: ['…落ち着かない', '#fff', '#3a4a6a'], sukima: ['すき間 ゼロ', '#2a1a00', '#ffd27a'],
    saki: ['目覚ましより 先！', '#2a1a00', '#ffd27a'], karada: ['体まで 変わる？', '#fff', '#464c5c'], nuita: ['抜いた', '#2a1a00', '#ffd27a'], yubi: ['指1本', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .study{position:absolute;left:50%;top:330px;width:820px;margin-left:-410px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .study .grid{display:grid;grid-template-columns:repeat(10,1fr);gap:10px;width:640px;margin:0 auto 26px}
#gfx .study .grid i{display:block;height:46px;border-radius:23px 23px 8px 8px;background:#ffb0c8;opacity:0;transform:scale(.4)}
#gfx .study b{display:block;font-size:104px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .study span{font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars{position:absolute;left:80px;right:80px;top:340px;opacity:0}
#gfx .bars .row{position:relative;height:190px;margin-bottom:40px}
#gfx .bars .lab{color:#fff;font-size:44px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:64px;height:96px;border-radius:0 20px 20px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:66px;color:#fff;font-size:78px;font-weight:900;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="study" id="study"><div class="grid" id="grid">${'<i></i>'.repeat(40)}</div><b id="stN">約4万4,000人</b><span>アメリカの女性を 約6年 追いかけた</span></div>
<div class="bars" id="bars"><div class="row"><div class="lab" id="lab0">真っ暗で 寝る人</div><div class="bar" id="bar0" style="background:#6a7a9a"></div><div class="val" id="val0"></div></div>
<div class="row"><div class="lab" id="lab1">テレビか明かりを つけたまま</div><div class="bar" id="bar1" style="background:#ff8a7a"></div><div class="val" id="val1"></div></div></div>`,
  ids: ['study', 'bars'],
});
function study(t) {
  $g('study').style.opacity = fade(t, 0.05, 99, 0.25);
  const cells = $g('grid').children;
  for (let i = 0; i < cells.length; i++) { const u = easeOut(clamp((t - 0.1 - i * 0.03) / 0.3)); cells[i].style.opacity = u; cells[i].style.transform = `scale(${0.4 + 0.6 * u})`; }
  $g('stN').textContent = '約' + (Math.round(43722 * easeOut(clamp((t - 0.2) / 1.2)) / 1000) / 10).toFixed(1).replace('.0', '') + '万人';
  if (t > 1.4) $g('stN').textContent = '約4万4,000人';
}
// 真っ暗＝1 として、明かりつけっぱなしは何倍のリスクか（RR）
function bars(t, rr, word) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  const W = 720, base = W / 1.6;
  const u = easeOut(clamp((t - 0.2) / 1.0));
  $g('bar0').style.width = base + 'px'; $g('val0').style.left = (base + 18) + 'px'; $g('val0').textContent = '';
  const w1 = base * lerp(1, rr, u);
  $g('bar1').style.width = w1 + 'px'; $g('val1').style.left = Math.min(w1 + 18, 640) + 'px';
  $g('val1').textContent = '+' + Math.round((rr - 1) * 100 * u) + '%';
  $g('lab0').textContent = '真っ暗で 寝る人'; $g('lab1').textContent = 'テレビか明かりを つけたまま';
}

// ---------- 置き場所 ----------
const TP = 0.35;
const BED = { x: 870, y: 1450, h: 680, clip: 1165 };   // ベッドで上半身を起こしている
const ST = { x: 420, y: 1690, h: 900 };
function shot0(t) {
  swap('tv', 'dark', t, TP, 0.08, 3.0, 1.0, 1.03, 0.3, 0.35, 0.05, 0.08);
  const dk = t < TP ? 1 : 0.75;
  chr('m_phone', Object.assign({ sy: breathe(t), dark: dk, tint: t >= TP ? '#a8c4ff' : null }, BED));
  if (t > TP) bub('pachin', 260, 1000, t, TP);
  return S;
}
function sPhone(t, d) {    // 布団の中でスマホを握っていた会社員の顔だけが、青白く浮かぶ。スマホもパタンと裏返る
  shot('dark', t, d, 1.03, 1.1, 0.35, 0.5, 0.08, 0.12);
  const t0 = d * 0.66;
  chr(t < t0 ? 'm_phone' : 'm_flip', Object.assign({ sy: breathe(t), tint: t < t0 ? '#a8c4ff' : '#7f8ab0' }, BED, t >= t0 ? hop(t, t0, 0.25, 12) : {}));
  if (t > t0) bub('pata', 760, 560, t, t0);
  return S;
}
function sDay1(t, d) {     // 1日目。真っ暗が落ち着かなくて、なかなか寝つけない
  shot('dark', t, d, 1.04, 1.08, 0.35, 0.4, 0.08, 0.1);
  chr(frames(t, ['m_awake1', 'm_awake2'], 0.7), Object.assign({ sy: breathe(t, 1.4), tint: '#8f9ac0' }, BED));
  bub('nemure', 760, 560, t, d * 0.35);
  setHud('真っ暗な部屋で寝る', '1日目', 1);
  return S;
}
function sWeek1(t, d) {    // 1週間後。カーテンのすき間を、洗濯ばさみでとめる
  shot('dark', t, d, 1.0, 1.05, 0, 0, 0, 0);
  chr('m_clip', { x: 545, y: 1500, h: 760, sy: breathe(t), lift: Math.max(0, Math.sin(t * 5)) * 6, tint: '#8f9ac0' });
  bub('sukima', 545, 560, t, d * 0.5);
  setHud('真っ暗な部屋で寝る', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {    // 2週間後。朝、目覚ましより先に目が開く
  shot('morning', t, d, 1.0, 1.05, 0.3, 0.35, 0.05, 0.08);
  const t0 = d * 0.3;
  chr(t < t0 ? 'm_sleep' : 'm_stretch', Object.assign({ sy: breathe(t) }, BED, t >= t0 ? hop(t, t0, 0.35, 18) : {}));
  if (t > t0) bub('saki', 760, 560, t, t0 + 0.1);
  setHud('真っ暗な部屋で寝る', '2週間後', 1);
  return S;
}
function sQ(t, d) {        // でも、寝るときの明かりで、体まで変わるのか
  shot('tv', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.55, clamp(t / d)));
  chr('m_think', Object.assign({ sy: breathe(t), dark: lerp(1, 0.6, clamp(t / d)) }, ST));
  bub('karada', 420, 680, t, 0.3);
  return S;
}
function sStudy(t, d) {    // アメリカで、女性 約4万4,000人を、約6年追いかけた研究がある（2019年）
  shot('dark', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  study(t);
  setHud('観察研究（アメリカの女性）', '2019年', 1);
  return S;
}
function sTVdim(t, d) {    // 寝るとき、テレビか明かりをつけたままの人は
  shot('tv', t, d, 1.0, 1.06, 0.3, 0.35, 0.05, 0.08, 0.8);
  chr('m_sleep', Object.assign({ sy: breathe(t, 0.5), tint: '#a8c4ff' }, BED));
  setHud('観察研究（アメリカの女性）', '2019年', 1);
  return S;
}
const sBar = (rr, word, top) => (t, d) => {
  shot('tv', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  bars(t, rr, word);
  setHud('観察研究（アメリカの女性 約4万4,000人）', '2019年', 1);
  setTop(top[0], top[1], fade(t, 0.5, d, 0.25), RED);
  return S;
};
function sMonth(t, d) {    // 1か月後。会社員の寝室のテレビのコンセントが、抜いてある
  shot('unplug', t, d, 1.0, 1.05, 0, 0, 0, 0.05);
  const t0 = d * 0.45;
  chr(t < t0 ? 'm_stand' : 'm_plug', Object.assign({ sy: breathe(t), tint: '#9aa6cc' }, ST, t >= t0 ? hop(t, t0, 0.35, 22) : {}));
  if (t > t0) bub('nuita', 300, 680, t, t0 + 0.1);
  setHud('真っ暗な部屋で寝る', '1か月後', 1);
  return S;
}
function sKekka(t, d) {    // 結果：明かりをつけたまま寝る人は、肥満になるリスクが33%高かった
  shot('morning', t, d, 1.0, 1.06, 0.3, 0.35, 0.05, 0.08);
  chr('m_happy', Object.assign({ sy: breathe(t) }, BED));
  setTop('結果：肥満になるリスク', '33%高かった', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究（アメリカの女性）', '2019年', 1);
  return S;
}
function sTwist(t, d) {    // やせる近道は、夜のジムじゃなく、寝る前に明かりを消す、指1本だった
  const t0 = d * 0.5;
  swap('tv', 'dark', t, t0, 0.08, d, 1.02, 1.08, 0.3, 0.35, 0.05, 0.08);
  chr(t < t0 ? 'm_phone' : 'm_sleep', Object.assign({ sy: breathe(t, 0.6), tint: '#a8c4ff' }, BED));
  if (t > t0) bub('yubi', 760, 560, t, t0 + 0.1);
  el.flash.style.opacity = t > t0 && t < t0 + 0.08 ? 0.25 : 0;
  return S;
}
function sAsk(t, d) {      // 冒頭に似せる（真っ暗の寝室）
  shot('dark', t, d, 1.03, 1.06, 0.3, 0.35, 0.05, 0.08);
  chr('m_sleep', Object.assign({ sy: breathe(t, 0.5), tint: '#a8c4ff' }, BED));
  return S;
}

const NARR = {
  '布団': 'ふとん', '握っていた': 'にぎっていた', '会社員': 'かいしゃいん', '顔': 'かお', '青白く': 'あおじろく', '浮かぶ': 'うかぶ', '裏返る': 'うらがえる', '1日目': 'いちにちめ', '真っ暗': 'まっくら',
  '落ち着かなくて': 'おちつかなくて', '寝つけない': 'ねつけない', '1週間後': 'いっしゅうかんご', '洗濯ばさみ': 'せんたくばさみ', '2週間後': 'にしゅうかんご', '朝': 'あさ', '目覚まし': 'めざまし',
  '先に': 'さきに', '目が開く': 'めがあく', '寝る': 'ねる', '明かり': 'あかり', '体': 'からだ', '変わる': 'かわる', '女性': 'じょせい', '約4万4,000人': 'やく、よんまんよんせんにん', '約6年': 'やくろくねん',
  '追いかけた': 'おいかけた', '研究': 'けんきゅう', '5kg以上': 'ごキロいじょう', '太る': 'ふとる', '17%': 'じゅうななパーセント', '新しく': 'あたらしく', '肥満': 'ひまん', '33%': 'さんじゅうさんパーセント',
  '1か月後': 'いっかげつご', '寝室': 'しんしつ', '抜いてある': 'ぬいてある', '結果：': '結果、', '結果': 'けっか', '近道': 'ちかみち', '夜': 'よる', '消す': 'けす', '指1本': 'ゆびいっぽん', '豆電球': 'まめでんきゅう', '消す派': 'けすは', 'つける派': 'つけるは',
};
const P = planTimes([
  ['布団の中でスマホを<br>握っていた会社員の', (t, d) => sPhone(t, 3 * d)],
  ['顔だけが、青白く浮かぶ。', (t, d) => sPhone(t + d, 3 * d)],
  ['スマホもパタンと裏返る。', (t, d) => sPhone(t + 2 * d, 3 * d)],
  ['1日目。真っ暗が<br>落ち着かなくて、', (t, d) => sDay1(t, 2 * d)],
  ['なかなか寝つけない。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。カーテンのすき間を、<br>洗濯ばさみでとめる。', sWeek1],
  ['2週間後。朝、目覚ましより<br>先に目が開く。', sWeek2],
  ['でも、寝るときの明かりで、<br>体まで変わるのか。', sQ],
  ['アメリカで、<br>女性 約4万4,000人を、', (t, d) => sStudy(t, 2 * d)],
  ['約6年追いかけた<br>研究がある。', (t, d) => sStudy(t + d, 2 * d)],
  ['寝るとき、テレビか明かりを<br>つけたままの人は', sTVdim],
  ['真っ暗で寝る人より、<br>5kg以上太るリスクが', (t, d) => sBar(1.17, '5kg以上太る', ['5kg以上太るリスク', '17%高い'])(t, 2 * d)],
  ['17%高かった。', (t, d) => sBar(1.17, '5kg以上太る', ['5kg以上太るリスク', '17%高い'])(t + d, 2 * d)],
  ['新しく肥満になるリスクは、<br>33%高かった。', sBar(1.33, '肥満になる', ['肥満になるリスク', '33%高い'])],
  ['1か月後。会社員の寝室の<br>テレビのコンセントが、', (t, d) => sMonth(t, 2 * d)],
  ['抜いてある。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：明かりをつけたまま<br>寝る人は、', (t, d) => sKekka(t, 2 * d)],
  ['肥満になるリスクが<br>33%高かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['やせる近道は、<br>夜のジムじゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['寝る前に明かりを消す、<br>指1本だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['寝るとき、豆電球<br>つける派？ 消す派？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0830',
    v2: true,
    hookLine: '夜の寝室で、つけっぱなしのテレビと豆電球が、パチンと一斉に消えて真っ暗になる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、真っ暗な部屋で寝たら？',
    titleHtml: 'もしも1か月、<br>真っ暗な部屋で<br>寝たら？',
    mood: 'calm', seed: 830, hits: [TP, P.at(13, 0.3)], risers: [P.at(7)], impacts: [P.at(12, 0.2), P.at(13, 0.6), P.at(17, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(2, 0.3), 'poof'], [P.at(7, 0.3), 'meter', 0.4], [P.at(15, 0.1), 'bubble']],
    narr: NARR,
    ask: '寝るとき、豆電球つける派？ 消す派？',
    caption: 'もしも1か月、真っ暗な部屋で寝たら？\n\n夜の寝室で、つけっぱなしのテレビと豆電球が、パチンと一斉に消えて真っ暗になる。\n布団の中でスマホを握っていた会社員の顔だけが、青白く浮かぶ。スマホもパタンと裏返る。\n1日目。真っ暗が落ち着かなくて、なかなか寝つけない。\n1週間後。カーテンのすき間を、洗濯ばさみでとめる。\n2週間後。朝、目覚ましより先に目が開く。\n\nアメリカで、女性 約4万4,000人を、約6年追いかけた研究がある（2019年・観察研究）。\n寝るとき、テレビか明かりをつけたままの人は、真っ暗で寝る人より、5kg以上太るリスクが17%高かった。\n新しく肥満になるリスクは、33%高かった。\n\n結果：明かりをつけたまま寝る人は、肥満になるリスクが33%高かった。\nやせる近道は、夜のジムじゃなく、寝る前に明かりを消す、指1本だった。\n\nテレビをつけたまま寝落ちする人に送って。\n\n寝るとき、豆電球つける派？ 消す派？ コメントで教えて。\n\n※もしもの話です。アメリカの女性を追いかけた観察研究で、明かりが原因で太ると決まったわけではありません。人物は架空です\n出典：Park YM ほか JAMA Internal Medicine 2019;179(8):1061-1071（Sister Study 女性43,722人・平均5.7年。寝室でテレビか明かりをつけたまま寝る人は明かりなしに比べ 5kg以上の体重増 RR1.17・新たな肥満 RR1.33）',
    hashtags: ['もしもラボ', 'もしも', '睡眠', '豆電球', '人体の限界'],
    endStats: [['5kg以上太るリスク', '17%高い', '明かりをつけたまま寝る人'], ['肥満になるリスク', '33%高い', '真っ暗で寝る人と比べて'], ['追いかけた人', '約4万4,000人', 'アメリカの女性・約6年']],
    sources: '出典：Park YM ほか JAMA Intern Med 2019（観察研究）<br>※人物は架空です',
  },
}));
