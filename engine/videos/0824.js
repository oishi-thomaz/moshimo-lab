import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、冬の昼に20分 日なたぼっこしたら？（台本 S235・リアル版）
// 背景 engine/real/0824/scenes.py（窓ぎわのオフィス・机の島・公園のベンチ・休みの日の家）、人物 sprites.py

const GOLD = '#ffd27a', SUN = '#ffc04a';
const DIR = '../assets/real0824/';
const BG = ['officeW', 'officeD', 'park', 'dinM'];
const SP = ['w_stand', 'w_sun1', 'w_sun2', 'w_screen', 'w_think', 'w_happy', 'w_cwalk1', 'w_cwalk2', 'w_cwalk3', 'w_cwalk4', 'w_csit1', 'w_csit2', 'w_cstand', 'w_curtain'];

makeGfx({
  bubs: { hidamari: ['…日なた、いいな', '#fff', '#464c5c'], hiru: ['12時。外へ', '#2a1a00', '#ffd27a'], matidoi: ['この20分が いちばん', '#fff', '#c8642a'],
    kaaten: ['今日も 晴れ', '#2a1a00', '#ffd27a'], nani: ['体の中で 何が？', '#fff', '#464c5c'], gochi: ['窓の外の 20分', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .beam{position:absolute;left:-300px;top:-200px;width:900px;height:2600px;transform:rotate(-28deg);transform-origin:0 0;opacity:0;
  background:linear-gradient(90deg,rgba(255,220,150,0) 0%,rgba(255,205,110,.55) 35%,rgba(255,225,150,.7) 55%,rgba(255,205,110,.45) 75%,rgba(255,220,150,0) 100%);mix-blend-mode:screen}
#gfx .vd{position:absolute;left:50%;top:420px;width:380px;height:380px;margin-left:-190px;border-radius:50%;background:radial-gradient(#fff6c8,#ffc04a 60%,#e08a20);opacity:0;
  display:flex;align-items:center;justify-content:center;color:#5a3000;font-size:120px;font-weight:900;box-shadow:0 0 80px rgba(255,190,80,.7)}
#gfx .rows{position:absolute;left:70px;right:70px;top:300px;opacity:0}
#gfx .row{position:relative;height:160px;margin-bottom:24px}
#gfx .row .lab{position:absolute;left:0;top:0;color:#fff;font-size:40px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .row .bar{position:absolute;left:0;top:58px;height:70px;border-radius:0 18px 18px 0;background:#ffc04a;box-shadow:0 8px 20px rgba(0,0,0,.35)}
#gfx .row .val{position:absolute;top:56px;color:#fff;font-size:60px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6);white-space:nowrap}
`,
  html: `<div class="beam" id="beam"></div><div class="vd" id="vd">D</div><div class="rows" id="rows">
<div class="row" id="r0"><div class="lab">7月・正午（つくば）</div><div class="bar"></div><div class="val"></div></div>
<div class="row" id="r1"><div class="lab">12月・正午（つくば）</div><div class="bar"></div><div class="val"></div></div>
<div class="row" id="r2"><div class="lab">12月・正午（札幌）</div><div class="bar"></div><div class="val"></div></div>
<div class="row" id="r3"><div class="lab">12月・午後3時（つくば）</div><div class="bar"></div><div class="val"></div></div></div>`,
  ids: ['beam', 'vd', 'rows'],
});
const ROWS = [[3.5, '3.5分'], [22.4, '22.4分'], [76.4, '約76分'], [271.3, '271分']];
function rows(t, n, k = 1) { // n 本目まで出す。棒は 271分で端まで届かないので、その行だけ はみ出しの矢印
  $g('rows').style.opacity = k;
  ROWS.forEach(([v, s], i) => {
    const r = $g('r' + i), on = i < n; r.style.opacity = on ? 1 : 0.15;
    const w = Math.max(14, 760 * v / 271.3) * (on ? easeOut(clamp((t - 0.15 * i) / 0.7)) : 0);
    r.children[1].style.width = w + 'px'; r.children[2].style.left = (Math.min(w, 560) + 20) + 'px'; r.children[2].textContent = on ? s : '';
  });
}
function beam(t, k = 1) { const e = $g('beam'); e.style.opacity = k * (0.85 + 0.15 * Math.sin(t * 1.3)); }

// ---------- 置き場所 ----------
const TP = 0.35;
const SIT = { x: 520, y: 1465, h: 680 };
function shot0(t) {
  shot('officeW', t, 3.0, 1.05, 1.08, 0, 0, 0.2, 0.25);
  beam(t, t < TP ? 0 : clamp((t - TP) / 0.15));
  chr(t < TP ? 'w_stand' : 'w_sun1', { x: 560, y: 1720, h: 920, sy: breathe(t) });
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sHidamari(t, d) {  // パソコンの画面がふっと暗くなり、会社員が窓の外の日だまりを見つめる
  if (t < d * 0.45) { shot('officeD', t, d * 0.45, 1.0, 1.04); chr('w_screen', { x: 560, y: 1740, h: 920, sy: breathe(t) }); }
  else { shot('officeW', t - d * 0.45, d * 0.55, 1.0, 1.05); beam(t); chr('w_sun2', { x: 560, y: 1720, h: 920, sy: breathe(t) }); bub('hidamari', 560, 640, t, d * 0.5); }
  return S;
}
function sDay1(t, d) {      // 1日目。12時、コートを着て、会社の前のベンチへ
  shot('park', t, d, 1.0, 1.05);
  const k = clamp(t / (d * 0.7));
  if (k < 1) chr(frames(t, ['w_cwalk1', 'w_cwalk2', 'w_cwalk3', 'w_cwalk4']), { x: lerp(1000, 640, k), y: lerp(1720, 1500, k), h: lerp(900, 720, k), lift: bob(t, 3.2, 8) });
  else chr('w_csit2', SIT);
  bub('hiru', 560, 700, t, 0.3);
  setHud('冬の昼に 日なたぼっこ', '1日目', 1);
  return S;
}
function sWeek1(t, d) {     // 1週間後。昼の20分が、いちばん待ち遠しい時間になる
  shot('park', t, d, 1.03, 1.08, 0, 0, 0, 0.1);
  chr(frames(t, ['w_csit1', 'w_csit1', 'w_csit2'], 0.6), Object.assign({ sy: breathe(t, 0.5) }, SIT));
  hearts(t, 0.6, 520, 900);
  bub('matidoi', 540, 760, t, d * 0.4);
  setHud('冬の昼に 日なたぼっこ', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {     // 2週間後。休みの日も、昼前にカーテンを開けて外に出る
  shot('dinM', t, d, 1.0, 1.05, 0, -0.2, 0, 0.05);
  beam(t, 0.7);
  chr(t < d * 0.5 ? 'w_curtain' : 'w_cstand', Object.assign({ x: 330, y: 1500, h: 780 }, hop(t, d * 0.5, 0.4, 30)));
  bub('kaaten', 360, 680, t, d * 0.5);
  setHud('冬の昼に 日なたぼっこ', '2週間後', 1);
  return S;
}
function sNani(t, d) {      // でも、冬の日なたで、体の中では何が起きているのか
  shot('officeW', t, d, 1.0, 1.06, 0, 0, 0, 0.1);
  chr('w_think', { x: 560, y: 1720, h: 920, sy: breathe(t) });
  bub('nani', 560, 650, t, 0.4);
  return S;
}
function sVitD(t, d) {      // 日光が肌に当たると、体の中でビタミンDがつくられる
  shot('park', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  const e = $g('vd'); e.style.opacity = fade(t, 0.1, 99, 0.25); e.style.transform = `scale(${0.6 + 0.4 * pop(t, 0.1, 0.5) + 0.03 * Math.sin(t * 5)})`;
  setHud('日光で 肌の中に', 'ビタミンD', 1);
  return S;
}
function sRyou(t, d) {      // 顔と両手の甲だけで、研究で決めた量（5.5μg）をつくるには
  shot('park', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  rows(t, 0, fade(t, 0.1, 99, 0.3));
  setTop('顔と両手の甲で つくる量', '5.5μg', fade(t, 0.3, d, 0.25), SUN);
  setHud('国立環境研究所（晴れの日の計算）', '2013年', 1);
  return S;
}
const sRow = (n, top) => (t, d) => {
  shot('park', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  rows(t, n);
  setHud('国立環境研究所（晴れの日の計算）', '必要な時間', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.3, d, 0.25), top[2]);
  return S;
};
function sKekka(t, d) {     // 結果：冬の日なたぼっこは、昼の20分を逃すと、夕方まで粘っても足りなかった
  shot('park', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr(t < d * 0.5 ? 'w_csit1' : 'w_csit2', Object.assign({ sy: breathe(t, 0.5) }, SIT));
  setTop('結果：昼の20分を逃すと', '夕方では足りない', fade(t, 0.3, d, 0.25), GOLD);
  setHud('12月・晴れの日', '国立環境研究所', 1);
  return S;
}
function sGochi(t, d) {     // 冬の昼休みのいちばんのごちそうは、ランチじゃなく、窓の外の20分の光だった
  shot('officeW', t, d, 1.0, 1.08, 0, 0, 0, 0.2);
  beam(t);
  chr(frames(t, ['w_sun1', 'w_sun2'], 0.9), { x: 560, y: 1720, h: 920, sy: breathe(t) });
  if (t > d * 0.45) bub('gochi', 560, 640, t, d * 0.45);
  return S;
}
function sAsk(t, d) { shot('officeW', t, d, 1.05, 1.08, 0, 0, 0.2, 0.25); beam(t); chr('w_sun1', { x: 560, y: 1720, h: 920, sy: breathe(t) }); return S; }

const NARR = {
  '画面': 'がめん', '暗くなり': 'くらくなり', '会社員': 'かいしゃいん', '窓': 'まど', '外': 'そと', '日だまり': 'ひだまり', '見つめる': 'みつめる', '1日目': 'いちにちめ', '12時': 'じゅうにじ', '着て': 'きて', '会社': 'かいしゃ',
  '前': 'まえ', '1週間後': 'いっしゅうかんご', '昼': 'ひる', '20分': 'にじゅっぷん', '待ち遠しい': 'まちどおしい', '時間': 'じかん', '2週間後': 'にしゅうかんご', '休みの日': 'やすみのひ', '昼前': 'ひるまえ', '開けて': 'あけて',
  '出る': 'でる', '冬': 'ふゆ', '日なた': 'ひなた', '体': 'からだ', '中': 'なか', '何': 'なに', '起きている': 'おきている', '日光': 'にっこう', '肌': 'はだ', '当たる': 'あたる', '顔': 'かお', '両手': 'りょうて', '甲': 'こう',
  '研究': 'けんきゅう', '決めた': 'きめた', '量': 'りょう', '7月': 'しちがつ', '正午': 'しょうご', '3.5分': 'さんてんごふん', '12月': 'じゅうにがつ', '22.4分': 'にじゅうにてんよんぷん', '札幌': 'さっぽろ', '約76分': 'やく、ななじゅうろっぷん',
  '同じ': 'おなじ', '午後3時': 'ごごさんじ', '271分': 'にひゃくななじゅういっぷん', '結果：': '結果、', '結果': 'けっか', '日なたぼっこ': 'ひなたぼっこ', '逃す': 'のがす', '夕方': 'ゆうがた', '粘っても': 'ねばっても', '足りなかった': 'たりなかった',
  '昼休み': 'ひるやすみ', '光': 'ひかり', '今日': 'きょう', '浴びた': 'あびた', '何分': 'なんぷん',
};
const P = planTimes([
  ['パソコンの画面がふっと暗くなり、', (t, d) => sHidamari(t, 2 * d)],
  ['会社員が、窓の外の<br>日だまりを見つめる。', (t, d) => sHidamari(t + d, 2 * d)],
  ['1日目。12時、コートを着て、<br>会社の前のベンチへ。', sDay1],
  ['1週間後。昼の20分が、<br>いちばん待ち遠しい時間になる。', sWeek1],
  ['2週間後。休みの日も、昼前に<br>カーテンを開けて外に出る。', sWeek2],
  ['でも、冬の日なたで、<br>体の中では何が起きているのか。', sNani],
  ['日光が肌に当たると、体の中で<br>ビタミンDがつくられる。', sVitD],
  ['顔と両手の甲だけで、研究で<br>決めた量（5.5μg）をつくるには、', sRyou],
  ['7月のつくばの正午なら、3.5分。', sRow(1, ['7月・正午', '3.5分', SUN])],
  ['12月の正午だと、22.4分。', sRow(2, ['12月・正午', '22.4分', SUN])],
  ['札幌なら、約76分。', sRow(3, ['12月・正午（札幌）', '約76分', '#ff9a5a'])],
  ['同じ12月でも、<br>午後3時なら271分。', sRow(4, ['12月・午後3時', '271分', '#ff6a6a'])],
  ['冬は、昼しかチャンスがない。', sRow(4)],
  ['結果：冬の日なたぼっこは、<br>昼の20分を逃すと、', (t, d) => sKekka(t, 2 * d)],
  ['夕方まで粘っても<br>足りなかった。', (t, d) => sKekka(t + d, 2 * d)],
  ['冬の昼休みのいちばんの<br>ごちそうは、ランチじゃなく、', (t, d) => sGochi(t, 2 * d)],
  ['窓の外の、<br>20分の光だった。', (t, d) => sGochi(t + d, 2 * d)],
  ['今日、外の光を<br>何分浴びた？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0824',
    v2: true,
    hookLine: '冬の昼休み、窓から差しこむ光の帯に、会社員の顔と手の甲がポンと入る。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、冬の昼に20分 日なたぼっこしたら？',
    titleHtml: 'もしも1か月、<br>冬の昼に20分<br>日なたぼっこ<br>したら？',
    mood: 'hopeful', seed: 824, hits: [TP, P.at(11, 0.3)], risers: [P.at(5)], impacts: [P.at(9, 0.4), P.at(10, 0.4), P.at(11, 0.6)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(0, 0.2), 'poof'], [P.at(5, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '今日、外の光を何分浴びた？',
    caption: 'もしも1か月、冬の昼に20分 日なたぼっこしたら？\n\n冬の昼休み、窓から差しこむ光の帯に、顔と手の甲がポンと入る。\n1日目。12時、コートを着て、会社の前のベンチへ。\n1週間後。昼の20分が、いちばん待ち遠しい時間になる。\n2週間後。休みの日も、昼前にカーテンを開けて外に出る。\n\n日光が肌に当たると、体の中でビタミンDがつくられる。\n顔と両手の甲だけで、研究で決めた量（5.5μg）をつくるには（晴れの日の計算）\n7月のつくばの正午なら、3.5分。\n12月の正午だと、22.4分。札幌なら、約76分。\n同じ12月でも、午後3時なら271分。冬は、昼しかチャンスがない。\n\n結果：冬の日なたぼっこは、昼の20分を逃すと、夕方まで粘っても足りなかった。\n冬の昼休みのいちばんのごちそうは、ランチじゃなく、窓の外の20分の光だった。\n\n昼休みもデスクから動かない同僚に送って。\n\n今日、外の光を何分浴びた？ コメントで教えて。\n\n※雲のない晴れの日の計算です。日焼けしやすい人は無理をしないで。人物は架空です\n出典：国立環境研究所 地球環境研究センター 研究成果（2013年・東京家政大学と共同）：5.5μgのビタミンD3を顔と両手の甲（600cm²）で日光だけでつくるのに必要な時間 つくば7月12時 3.5分・12月12時 22.4分・12月15時 271分・札幌12月12時 約76分',
    hashtags: ['もしもラボ', 'もしも', '日なたぼっこ', 'ビタミンD', '人体の限界'],
    endStats: [['12月・正午（つくば）', '22.4分', '顔と両手の甲・晴れの日'], ['12月・正午（札幌）', '約76分', '国立環境研究所'], ['12月・午後3時', '271分', '冬は昼しかない']],
    sources: '出典：国立環境研究所 地球環境研究センター（2013年）<br>（晴れの日の計算）<br>※人物は架空です',
  },
}));
