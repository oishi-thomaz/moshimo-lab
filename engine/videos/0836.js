import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、寝る前に30分 本を読んだら？（台本 S249・リアル版）
// 背景 engine/real/0836/scenes.py（暗い寝室・枕もとのスタンド・朝の寝室・夜のダイニング）、人物 sprites.py

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0';
const DIR = '../assets/real0836/';
const BG = ['dark', 'read', 'morning', 'dining'];
const SP = ['m_stand', 'm_phone', 'm_thumb', 'm_book', 'm_doze', 'm_eager', 'm_two', 'm_think', 'm_happy', 'prop_charge'];

makeGfx({
  bubs: { patan: ['パタン', '#2a1a00', '#ffd27a'], swipe: ['…スワイプできない', '#fff', '#464c5c'], peraa: ['ペラッ', '#2a1a00', '#ffd27a'], zzz: ['3ページで …zzz', '#fff', '#3a4a6a'],
    tsuzuki: ['続きが 気になる', '#2a1a00', '#ffd27a'], nisatsu: ['2冊目 どれにしよ', '#2a1a00', '#ffd27a'], nani: ['読むだけで 変わる？', '#fff', '#464c5c'], hikkoshi: ['充電は リビングで', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .study{position:absolute;left:50%;top:330px;width:860px;margin-left:-430px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .study .grid{display:grid;grid-template-columns:repeat(12,1fr);gap:8px;width:660px;margin:0 auto 24px}
#gfx .study .grid i{display:block;height:40px;border-radius:20px 20px 6px 6px;background:#c8b8e8;opacity:0}
#gfx .study b{display:block;font-size:110px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .study span{font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars{position:absolute;left:80px;right:80px;top:320px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:20px}
#gfx .bars .lab{font-size:42px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:58px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:60px;font-size:60px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="study" id="study"><div class="grid" id="grid">${'<i></i>'.repeat(48)}</div><b>3,635人</b><span>50歳以上を 最長12年 追いかけた</span></div>
<div class="bars" id="bars">${[0, 1, 2].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>`,
  ids: ['study', 'bars'],
});
function study(t) {
  $g('study').style.opacity = fade(t, 0.05, 99, 0.25);
  const c = $g('grid').children; for (let i = 0; i < c.length; i++) c[i].style.opacity = easeOut(clamp((t - 0.1 - i * 0.02) / 0.3));
}
// 読まない人を 100 として、亡くなるリスク
function bars(t, rows) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = i === 0 ? 1 : easeOut(clamp((t - 0.2 - (i - 1) * 0.4) / 0.9));
    const w = 720 * lerp(1, v, u);
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 700) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
  for (let i = rows.length; i < 3; i++) $g('r' + i).style.display = 'none';
}

// ---------- 置き場所 ----------
const TP = 0.35;
const BED = { x: 870, y: 1450, h: 680, clip: 1165 };
function shot0(t) {
  swap('dark', 'read', t, TP, 0.1, 3.0, 1.0, 1.03, 0.3, 0.35, 0.05, 0.08);
  chr(t < TP ? 'm_phone' : 'm_thumb', Object.assign({ sy: breathe(t), tint: t < TP ? '#a8c4ff' : null }, BED, t >= TP ? hop(t, TP, 0.3, 14) : {}));
  if (t > TP) bub('patan', 620, 980, t, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sThumb(t, d) {      // 会社員の親指が、スワイプの形のまま固まる。ページが1枚めくれる
  shot('read', t, d, 1.03, 1.08, 0.35, 0.45, 0.08, 0.12);
  const t0 = d * 0.6;
  chr(t < t0 ? 'm_thumb' : 'm_book', Object.assign({ sy: breathe(t), sx: t < t0 ? 1 + 0.004 * Math.sin(t * 40) : 1 }, BED));
  if (t < t0) bub('swipe', 760, 560, t, 0.3, t0); else bub('peraa', 760, 560, t, t0);
  return S;
}
function sDay1(t, d) {       // 1日目。3ページで、まぶたが落ちる
  shot('read', t, d, 1.02, 1.06, 0.3, 0.35, 0.05, 0.08);
  const t0 = d * 0.45;
  chr(t < t0 ? 'm_book' : 'm_doze', Object.assign({ sy: breathe(t, 0.6) }, BED));
  if (t > t0) bub('zzz', 760, 560, t, t0);
  setHud('寝る前に30分 本を読む', '1日目', 1);
  return S;
}
function sWeek1(t, d) {      // 1週間後。続きが気になって、寝る前が待ち遠しい
  shot('read', t, d, 1.0, 1.05, 0.3, 0.35, 0.05, 0.08);
  chr('m_eager', Object.assign({ sy: breathe(t) }, BED, hop(t, d * 0.3, 0.3, 14)));
  bub('tsuzuki', 760, 560, t, d * 0.35);
  setHud('寝る前に30分 本を読む', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {      // 2週間後。1冊読み終わって、2冊目を選ぶ
  shot('morning', t, d, 1.0, 1.05);
  chr('m_two', { x: 460, y: 1700, h: 900, sy: breathe(t) });
  bub('nisatsu', 460, 720, t, d * 0.35);
  setHud('寝る前に30分 本を読む', '2週間後', 1);
  return S;
}
function sQ(t, d) {          // でも、本を読むだけで、何が変わるのか
  shot('read', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 460, y: 1700, h: 900, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 460, 720, t, 0.3);
  return S;
}
function sStudy(t, d) {      // アメリカで、50歳以上の3,635人を、12年追いかけた研究がある
  shot('read', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  study(t);
  setHud('観察研究（イェール大学）', '2016年', 1);
  return S;
}
const NO = ['本を読まない人', 1, '#8a90a0', '基準'];
const sBars = (rows, top) => (t, d) => {
  shot('read', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  bars(t, rows);
  setHud('観察研究（アメリカ 50歳以上 3,635人）', '2016年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {      // 1か月後。会社員のスマホの充電器が、寝室からリビングに引っ越している
  shot('dining', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr('prop_charge', { x: 520, y: 1110, h: 600 });
  bub('hikkoshi', 520, 860, t, d * 0.35);
  setHud('寝る前に30分 本を読む', '1か月後', 1);
  return S;
}
function sKekka(t, d) {      // 結果：本を読む人は、読まない人より、亡くなるリスクが20%低かった
  shot('read', t, d, 1.0, 1.06, 0.3, 0.35, 0.05, 0.08);
  chr('m_happy', Object.assign({ sy: breathe(t) }, BED));
  setTop('結果：亡くなるリスク', '20%低い', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究（イェール大学）', '2016年', 1);
  return S;
}
function sTwist(t, d) {      // 寝る前の30分で、いちばん得をしていたのは、ショート動画じゃなく、1冊の本だった
  const t0 = d * 0.5;
  swap('dark', 'read', t, t0, 0.1, d, 1.02, 1.07, 0.3, 0.35, 0.05, 0.08);
  chr(t < t0 ? 'm_phone' : 'm_book', Object.assign({ sy: breathe(t), tint: t < t0 ? '#a8c4ff' : null }, BED));
  return S;
}
function sAsk(t, d) {        // 冒頭に似せる
  shot('read', t, d, 1.02, 1.05, 0.3, 0.35, 0.05, 0.08);
  chr('m_book', Object.assign({ sy: breathe(t) }, BED));
  return S;
}

const NARR = {
  '会社員': 'かいしゃいん', '親指': 'おやゆび', '形': 'かたち', '固まる': 'かたまる', '1枚': 'いちまい', '1日目': 'いちにちめ', '3ページ': 'さんページ', '落ちる': 'おちる', '1週間後': 'いっしゅうかんご',
  '続き': 'つづき', '気になって': 'きになって', '寝る前': 'ねるまえ', '待ち遠しい': 'まちどおしい', '2週間後': 'にしゅうかんご', '1冊': 'いっさつ', '読み終わって': 'よみおわって', '2冊目': 'にさつめ', '選ぶ': 'えらぶ',
  '本': 'ほん', '読む': 'よむ', '何': 'なに', '変わる': 'かわる', '50歳以上': 'ごじゅっさいいじょう', '3,635人': 'さんぜんろっぴゃくさんじゅうごにん', '12年': 'じゅうにねん', '追いかけた': 'おいかけた', '研究': 'けんきゅう',
  '人': 'ひと', '読まない': 'よまない', '亡くなる': 'なくなる', '20%': 'にじゅっパーセント', '低かった': 'ひくかった', '週に3時間半以上': 'しゅうにさんじかんはんいじょう', '1日30分': 'いちにちさんじゅっぷん',
  '23%': 'にじゅうさんパーセント', '新聞': 'しんぶん', '雑誌': 'ざっし', '差': 'さ', '大きかった': 'おおきかった', '1か月後': 'いっかげつご', '充電器': 'じゅうでんき', '寝室': 'しんしつ', '引っ越している': 'ひっこしている',
  '結果：': '結果、', '結果': 'けっか', '30分': 'さんじゅっぷん', '得': 'とく', '動画': 'どうが', '最後': 'さいご', '読み終わった': 'よみおわった',
};
const P = planTimes([
  ['会社員の親指が、スワイプの<br>形のまま固まる。', (t, d) => sThumb(t, 2 * d)],
  ['ページが1枚めくれる。', (t, d) => sThumb(t + d, 2 * d)],
  ['1日目。3ページで、<br>まぶたが落ちる。', sDay1],
  ['1週間後。続きが気になって、<br>寝る前が待ち遠しい。', sWeek1],
  ['2週間後。1冊読み終わって、<br>2冊目を選ぶ。', sWeek2],
  ['でも、本を読むだけで、<br>何が変わるのか。', sQ],
  ['アメリカで、50歳以上の<br>3,635人を、', (t, d) => sStudy(t, 2 * d)],
  ['12年追いかけた<br>研究がある。', (t, d) => sStudy(t + d, 2 * d)],
  ['本を読む人は、読まない人より、<br>亡くなるリスクが20%低かった。', sBars([NO, ['本を読む人', 0.8, '#7ff0a0', '20%低い']], ['亡くなるリスク', '20%低い', GREEN])],
  ['週に3時間半以上（1日30分）<br>読む人は、23%低かった。', sBars([NO, ['本を読む人', 0.8, '#7ff0a0', '20%低い'], ['週に3時間半以上 読む人', 0.77, '#ffd27a', '23%低い']], ['1日30分 読む人', '23%低い', GOLD])],
  ['新聞や雑誌を読む人より、<br>本を読む人のほうが、', (t, d) => sBars([['新聞や雑誌を よく読む人', 0.89, '#9cc8ff', '11%低い'], ['本を よく読む人', 0.77, '#ffd27a', '23%低い']], null)(t, 2 * d)],
  ['差が大きかった。', (t, d) => sBars([['新聞や雑誌を よく読む人', 0.89, '#9cc8ff', '11%低い'], ['本を よく読む人', 0.77, '#ffd27a', '23%低い']], ['差が大きいのは', '本', GOLD])(t + d, 2 * d)],
  ['1か月後。会社員の<br>スマホの充電器が、', (t, d) => sMonth(t, 2 * d)],
  ['寝室からリビングに<br>引っ越している。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：本を読む人は、<br>読まない人より、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>20%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['寝る前の30分で、<br>いちばん得をしていたのは、', (t, d) => sTwist(t, 2 * d)],
  ['ショート動画じゃなく、<br>1冊の本だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['最後に本を1冊<br>読み終わったの、いつ？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0836',
    v2: true,
    hookLine: '夜の布団で、顔を照らしていたスマホが、パタンと1冊の文庫本に変わる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、寝る前に30分 本を読んだら？',
    titleHtml: 'もしも1か月、<br>寝る前に30分<br>本を読んだら？',
    mood: 'calm', seed: 836, hits: [TP, P.at(8, 0.3)], risers: [P.at(5)], impacts: [P.at(8, 0.8), P.at(9, 0.8), P.at(15, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.1), 'whoosh'], [P.at(5, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '最後に本を1冊読み終わったの、いつ？',
    caption: 'もしも1か月、寝る前に30分 本を読んだら？\n\n夜の布団で、顔を照らしていたスマホが、パタンと1冊の文庫本に変わる。\n会社員の親指が、スワイプの形のまま固まる。ページが1枚めくれる。\n1日目。3ページで、まぶたが落ちる。\n1週間後。続きが気になって、寝る前が待ち遠しい。\n2週間後。1冊読み終わって、2冊目を選ぶ。\n\nアメリカで、50歳以上の3,635人を、12年追いかけた研究がある（イェール大学 2016年・観察研究）。\n本を読む人は、読まない人より、亡くなるリスクが20%低かった。\n週に3時間半以上（1日30分）読む人は、23%低かった。\n新聞や雑誌を読む人より、本を読む人のほうが、差が大きかった。\n\n結果：本を読む人は、読まない人より、亡くなるリスクが20%低かった。\n寝る前の30分で、いちばん得をしていたのは、ショート動画じゃなく、1冊の本だった。\n\n寝る前にずっとスマホを見てる友だちに送って。\n\n最後に本を1冊読み終わったの、いつ？ コメントで教えて。\n\n※もしもの話です。観察研究で、本を読めば必ず長生きするわけではありません。人物は架空です\n出典：Bavishi A, Slade MD, Levy BR. A chapter a day: Association of book reading with longevity. Social Science & Medicine 2016;164:44-48（Health and Retirement Study 50歳以上3,635人・最長12年。本を読む人の死亡のハザード比0.80（調整後）、週3.5時間以上0.77。新聞・雑誌をよく読む人は0.89）',
    hashtags: ['もしもラボ', 'もしも', '読書', '寝る前', '人体の限界'],
    endStats: [['亡くなるリスク', '20%低い', '本を読む人'], ['1日30分 読む人', '23%低い', '週に3時間半以上'], ['追いかけた人', '3,635人', 'アメリカ 50歳以上・最長12年']],
    sources: '出典：Bavishi ほか Soc Sci Med 2016（観察研究）<br>※人物は架空です',
  },
}));
