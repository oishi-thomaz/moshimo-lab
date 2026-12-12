import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { poseClear } from '../scenes/office.js';
import { planTimes, addKnees, fitReset, poseWallSit, poseRun, makeStairs } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも1か月、週2回だけ筋トレしたら？（台本 S220・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。ソファで寝転ぶ会社員の上に、週2回・30分 の札がドンと落ちる。
// 数字（一次資料で確認・2026/12/12）：Momma H ほか Br J Sports Med 2022;56(13):755-763（東北大学ほか。前向きコホート研究16本のメタ解析。
//  筋トレは全死因死亡・心血管病・がん・糖尿病・肺がんのリスク10〜17%低下と関連、全死因・心血管病・がんは週30〜60分で最大約10〜20%低下のJ字）。
//  観察研究のまとめと画面に出す。たくさんやるほど良いとは言わない。台の高さはイメージ（数字はラベルだけ）

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8d8e8', ground: '#8a8a90' });
const ME = addKnees(makeMan({ shirt: '#3a6ab2', pants: '#2b3346', hair: '#1d1a19' })); S.add(ME);
// ---------- A：リビング（原点） ----------
room({ x: 0, w: 8, d: 6, h: 2.8, wall: '#efe6d6', floor: '#b48a5e' });
const SOFA = new THREE.Group(); { const b = box(2.4, 0.45, 0.9, mat('#5a6a8a')); b.position.y = 0.3; SOFA.add(b); const bk = box(2.4, 0.6, 0.2, mat('#4a5a7a')); bk.position.set(0, 0.75, -0.4); SOFA.add(bk); for (const x of [-1.2, 1.2]) { const a = box(0.2, 0.55, 0.9, mat('#4a5a7a')); a.position.set(x, 0.45, 0); SOFA.add(a); } } SOFA.position.set(0, 0, -2.3); S.add(SOFA);
const TV = box(1.4, 0.8, 0.08, mat('#22252c')); TV.position.set(2.6, 1.2, -2.9); S.add(TV);
const MAT = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.9), mat('#6ab08a', { depthWrite: false })); MAT.rotation.x = -Math.PI / 2; MAT.position.set(0, 0.012, -0.6); MAT.renderOrder = -0.7; S.add(MAT);
const FUDA = label('週2回・30分', { w: 768, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.1 }); S.add(FUDA);
const don = label('ドン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.4 }); S.add(don);
const spark = makeSparkles(80, 0.04, 0xffe08a); S.add(spark.points); spark.init([[0, 1.2, -2.2]], 0.6, 0.4);
const shu = label('シュッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.4 }); S.add(shu);
const ude = label('腕立て 15分', { w: 640, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.8 }); S.add(ude);
const squat = label('スクワット 15分', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,110,180,.97)', sx: 0.95 }); S.add(squat);
const plus = label('回数 少しだけ増えた', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.1 }); S.add(plus);
const imi = label('週1時間で 意味ある？', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(imi);
const WEEK = ['月', '火', '水', '木', '金', '土', '日'].map((d, i) => { const l = label(d, { w: 256, size: 110, color: i === 0 || i === 3 ? '#fff' : '#6a6a72', bg: i === 0 || i === 3 ? 'rgba(214,30,40,.97)' : 'rgba(240,240,244,.97)', sx: 0.3 }); S.add(l); return l; });
const futsuka = label('週2回 30分だけ', { w: 900, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(futsuka);
// ---------- B：駅の階段とエレベーター（x=60） ----------
const BX = 60;
flat(20, 12, '#9a9aa2', BX, 0); const W2 = box(12, 6, 0.2, mat('#d8d8dc')); W2.position.set(BX, 3, -4.6); S.add(W2);
const ST = makeStairs({ n: 14, w: 2.4 }); ST.position.set(BX - 1.2, 0, 0); S.add(ST);
const ELEV = new THREE.Group(); { const f = box(1.8, 2.6, 0.2, mat('#b8bcc4')); f.position.y = 1.3; ELEV.add(f); for (const x of [-0.38, 0.38]) { const d = box(0.74, 2.2, 0.05, mat('#d8dce2')); d.position.set(x, 1.1, 0.12); ELEV.add(d); } } ELEV.position.set(BX + 2.6, 0, -2.0); S.add(ELEV);
const ELEVL = label('エレベーター', { w: 768, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); ELEVL.position.set(BX + 2.6, 2.9, -1.8); S.add(ELEVL);
const nikai = label('2階まで 息が上がらない', { w: 1100, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.35 }); S.add(nikai);
const kaidan = label('階段が 先', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.62 }); S.add(kaidan);
// ---------- C：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const PAPERS = []; for (let i = 0; i < 16; i++) { const p = box(0.7, 0.04, 0.95, mat(i % 2 ? '#f4f4f0' : '#e8e8e2')); p.position.set(DX + (i % 2 ? 0.03 : -0.03), 0.3 + i * 0.06, 0); p.rotation.y = (i % 3 - 1) * 0.06; S.add(p); PAPERS.push(p); }
const juuroku = label('研究 16本を まとめて分析', { w: 1100, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.4 }); S.add(juuroku);
makeDataStage(S, { x: DX + 40 });
const PA = makePeds(S, { x: DX + 40, names: ['しない人', '筋トレする人'], gap: 2.4, w: 1.3, d: 0.8, nameSize: 0.85, valSize: 1.0 });
const sanjuu = label('週30〜60分が いちばん', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.2 }); S.add(sanjuu);
const shinzou = label('心臓・血管の病気、がんも ↓', { w: 1100, size: 92, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.4 }); S.add(shinzou);
const image = label('台の高さは イメージ', { w: 768, size: 90, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.8 }); S.add(image);

const LABELS = [FUDA, don, shu, ude, squat, plus, imi, ...WEEK, futsuka, nikai, kaidan, juuroku, sanjuu, shinzou, image];
function reset() {
  poseClear(ME); fitReset(ME); ME.position.set(0, -50, 0); ME.visible = false;
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; MAT.visible = false; MAT.scale.set(1, 1, 1); PAPERS.forEach(p => p.visible = false); PA.hide();
  S.background.set('#c8d8e8'); S.fog.color.set('#c8d8e8'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function lieSofa(t) { ME.visible = true; ME.rotation.set(0, 0, Math.PI / 2); ME.position.set(1.0, 0.62, -2.25); ME.userData.arms[0].rotation.set(0, 0, 2.6); ME.userData.head.rotation.y = 0.0; }
function pushup(t, x, z, sp = 3) { ME.visible = true; const a = 1.06 + (Math.sin(t * sp) * 0.5 + 0.5) * 0.16; ME.rotation.set(a, 0, 0); ME.position.set(x, 0.02, z); ME.userData.arms.forEach(r => r.rotation.set(-a, 0, 0)); ME.userData.legs.forEach(l => l.rotation.x = 0); ME.userData.head.rotation.x = -0.5; }
function squatP(t, x, z, sp = 3) { ME.visible = true; ME.rotation.set(0, 0, 0); ME.position.set(x, 0, z); ME.userData.y0 = 0; const k = 0.15 + (Math.sin(t * sp) * 0.5 + 0.5) * 0.8; poseWallSit(ME, k, 0, t); ME.rotation.x = 0.35 * k; ME.userData.arms.forEach(a => a.rotation.set(-1.5 * k - 0.1, 0, 0)); }
function lCam(u = 0) { look(lerp(0.6, 0.4, u), 2.2, lerp(3.0, 2.7, u), 0.3, 1.15, -2.2, 52); }
function shot0(t) { // 0秒＝サムネ：ソファで寝転ぶ会社員の上に、週2回・30分 の札がドンと落ちる
  reset(); lift(0); lieSofa(t);
  const k = easeOut(clamp((t - 0.05) / (TP - 0.05))); FUDA.visible = true; FUDA.position.set(0.3, lerp(2.05, 1.35, k), -2.0); FUDA.userData.size(1.0);
  if (t > TP) { say(don, t, TP, 1.2, 1.75, -1.9, 0.36); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; ME.position.y += Math.max(0, 0.06 - (t - TP) * 0.3); }
  lCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sJump(t, d) { // 会社員が飛び起きる。床にヨガマットがシュッと広がる
  reset(); lift(200); const k = clamp((t - 0.1) / 0.5);
  if (k < 1) { lieSofa(t); ME.rotation.z = Math.PI / 2 * (1 - ease(k)); ME.position.y = 0.62 * (1 - k) + 0.3 * Math.sin(k * Math.PI); } else { ME.visible = true; ME.position.set(1.0, 0, -1.6); ME.rotation.set(0, -0.4, 0); }
  const m = ease(clamp((t - d * 0.4) / 0.5)); MAT.visible = m > 0; MAT.scale.set(1, Math.max(0.01, m), 1); MAT.position.z = -0.6 + 0.95 * (1 - m);
  if (t > d * 0.4) say(shu, t, d * 0.4, -0.6, 1.0, -0.6, 0.36);
  look(0.2, 2.6, 3.4, 0.3, 0.8, -1.2, 52); return S;
}
function matCam(u = 0) { look(lerp(3.4, 3.1, u), 2.0, lerp(4.4, 4.1, u), 0, 1.15, -0.8, 50); }
function sDay1(t, d) { // 1日目（月曜）。腕立てとスクワットを、15分ずつ
  reset(); lift(240); MAT.visible = true;
  if (t < d * 0.5) { pushup(t, 0, -1.3); say(ude, t, 0.2, 0, 1.5, -0.8, 0.75); } else { squatP(t, 0, -0.6); say(squat, t, d * 0.5, 0, 1.95, -0.6, 0.9); }
  setHud('週2回だけ 筋トレ', '1日目（月曜）', 1); matCam(ease(clamp(t / d))); return S;
}
function sDay4(t, d) { // 4日目（木曜）。2回目。スクワットの回数が、少しだけ増える
  reset(); lift(240); MAT.visible = true; squatP(t, 0, -0.6, 3.6); if (t > d * 0.45) say(plus, t, d * 0.45, 0, 1.95, -0.6, 1.05);
  setHud('週2回だけ 筋トレ', '4日目（木曜）', 1); matCam(0.5); return S;
}
function sWeek2(t, d) { // 2週間後。階段の2階までなら、息が上がらない
  reset(); lift(200); S.background.set('#d8d8dc'); const s = clamp(t / d) * 11; const [y, z] = ST.userData.at(s + 1); ME.visible = true; ME.position.set(BX - 1.2, y, z); ME.rotation.y = Math.PI; ME.userData.y0 = y; poseRun(ME, t * 7, 0.5); ME.rotation.y = Math.PI;
  if (t > d * 0.45) say(nikai, t, d * 0.45, BX - 1.2, y + 2.6, z, 1.3);
  setHud('週2回だけ 筋トレ', '2週間後', 1);
  look(BX + 2.4, y + 2.4, z + 5.4, BX - 1.2, y + 0.9, z - 0.6, 52); return S;
}
function sImi(t, d) { // でも、週たった1時間で、意味はあるのか
  reset(); lift(240); MAT.visible = true; ME.visible = true; ME.position.set(0, 0, -0.6); ME.rotation.y = 0.3; ME.userData.head.rotation.x = -0.1;
  if (t > 0.3) say(imi, t, 0.3, 0, 2.1, -0.6, 1.15); matCam(0.6); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sPapers(t, d) { // 筋トレと寿命の研究16本を、まとめて分析した論文がある（2022年・東北大学ほか）
  reset(); lift(240); dataBg(); PAPERS.forEach((p, i) => p.visible = t > 0.2 + i * 0.07); if (t > 1.4) say(juuroku, t, 1.4, DX, 1.9, 0.4, 1.35);
  setHud('メタ解析（東北大学ほか）', '2022年', 1); setTop('まとめて分析した 筋トレと寿命の研究', Math.min(16, Math.floor(Math.max(0, t - 0.2) / 0.07)) + '本', fade(t, 0.3, d, 0.25), BLUE);
  look(DX, 1.5, 4.4, DX, 0.8, 0, 50); return S;
}
function pedCam() { look(DX + 40, 1.6, 8.4, DX + 40, 1.1, 0, 50); }
function sLow(t, d) { // 筋トレをする人は、しない人より、亡くなるリスクが10〜17%低かった
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#8a92a2', t: (t - 0.2) / 0.5 }); PA.set(1, 1.7, { color: '#4ab06a', val: '10〜17%↓', t: (t - 0.6) / 0.6 }); say(image, t, 0.2, DX + 40, 2.9, 0.3, 0.75);
  setHud('観察研究のまとめ', 'BJSM 2022', 1); if (t > d * 0.5) setTop('筋トレをする人の 亡くなるリスク', '10〜17%低い', fade(t, d * 0.5, d, 0.25), GREEN);
  pedCam(); return S;
}
function sBest(t, d) { // いちばん下がっていたのは、週30〜60分のところ。約10〜20%
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#8a92a2' }); PA.set(1, 1.7, { color: '#4ab06a', val: '10〜17%↓' }); say(sanjuu, t, 0.3, DX + 40, 2.9, 0.3, 1.15);
  setHud('観察研究のまとめ', 'J字の関係', 1); if (t > d * 0.45) setTop('週30〜60分で いちばん下がる', '約10〜20%', fade(t, d * 0.45, d, 0.25), GREEN);
  pedCam(); return S;
}
function sAlso(t, d) { // 心臓や血管の病気、がんのリスクも、同じように下がっていた
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#8a92a2' }); PA.set(1, 1.7, { color: '#4ab06a' }); say(shinzou, t, 0.3, DX + 40, 2.75, 0.3, 1.4);
  setHud('週30〜60分の筋トレ', '観察研究', 1); pedCam(); return S;
}
function sMonth(t, d) { // 1か月後。会社員が、エレベーターより先に階段を選ぶ
  reset(); lift(200); S.background.set('#d8d8dc'); const k = clamp(t / (d * 0.6)); ME.visible = true; ME.userData.y0 = 0;
  if (k < 1) { ME.position.set(lerp(BX + 2.4, BX - 1.2, ease(k)), 0, 1.6); ME.rotation.y = -Math.PI / 2 - 0.4 * k; poseRun(ME, t * 6, 0.35); } else { const [y, z] = ST.userData.at((t - d * 0.6) * 2.5); ME.position.set(BX - 1.2, y, z); ME.rotation.y = Math.PI; ME.userData.y0 = y; poseRun(ME, t * 6, 0.4); ME.rotation.y = Math.PI; }
  if (t > d * 0.5) say(kaidan, t, d * 0.5, BX - 1.2, 2.6, 0.4, 0.6);
  setHud('週2回だけ 筋トレ', '1か月後', 1);
  look(BX + 3.2, 2.6, 6.4, BX + 0.4, 1.3, -0.4, 50); return S;
}
function sKekka(t, d) { // 結果：週30〜60分の筋トレで、亡くなるリスクは約10〜20%低かった
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#8a92a2' }); PA.set(1, 1.7, { color: '#4ab06a', val: '約10〜20%↓' });
  setTop('結果：週30〜60分の筋トレで 亡くなるリスク', '約10〜20%低い', fade(t, 0.3, d, 0.25), GOLD); setHud('観察研究のまとめ', 'BJSM 2022', 1); pedCam(); return S;
}
function sFutsuka(t, d) { // 筋トレは、毎日がんばるものじゃなく、週2回、30分だけやるものだった
  reset(); lift(240); MAT.visible = true; squatP(t, 0, -0.6, 2.4);
  WEEK.forEach((l, i) => say(l, t, 0.2 + i * 0.08, -1.2 + i * 0.4, 2.3, -0.9, 0.26)); if (t > d * 0.55) say(futsuka, t, d * 0.55, 0, 1.85, -0.6, 1.05);
  matCam(0.4); return S;
}
function sAsk(t) { reset(); lift(150); lieSofa(t); FUDA.visible = true; FUDA.position.set(0.3, 1.35, -2.0); FUDA.userData.size(1.0); lCam(0.4); return S; }

const NARR = {
  '会社員': 'かいしゃいん', '飛び起きる': 'とびおきる', '床': 'ゆか', '広がる': 'ひろがる', '1日目': 'いちにちめ', '月曜': 'げつよう', '腕立て': 'うでたて', '15分': 'じゅうごふん',
  '4日目': 'よっかめ', '木曜': 'もくよう', '2回目': 'にかいめ', '回数': 'かいすう', '少し': 'すこし', '増える': 'ふえる', '2週間後': 'にしゅうかんご', '階段': 'かいだん', '2階': 'にかい', '息': 'いき',
  '上がらない': 'あがらない', '週': 'しゅう', '1時間': 'いちじかん', '意味': 'いみ', '筋トレ': 'きんとれ', '寿命': 'じゅみょう', '研究16本': 'けんきゅうじゅうろっぽん', '分析': 'ぶんせき', '論文': 'ろんぶん',
  '東北大学': 'とうほくだいがく', '人': 'ひと', '亡くなる': 'なくなる', '10〜17%': 'じゅうからじゅうななパーセント', '低かった': 'ひくかった', '下がって': 'さがって', '週30〜60分': 'しゅうさんじゅっぷんからろくじゅっぷん',
  '約10〜20%': 'やくじゅうからにじゅっパーセント', '心臓': 'しんぞう', '血管': 'けっかん', '病気': 'びょうき', '同じ': 'おなじ', '1か月後': 'いっかげつご', '先': 'さき', '選ぶ': 'えらぶ', '結果：': '結果、', '結果': 'けっか',
  '毎日': 'まいにち', '週2回': 'しゅうにかい', '30分': 'さんじゅっぷん', '最後': 'さいご',
};
const P = planTimes([
  ['会社員が飛び起きる。', (t, d) => sJump(t, d + 2.6)],
  ['床にヨガマットが<br>シュッと広がる。', (t, d) => sJump(t + 2.6, d + 2.6)],
  ['1日目（月曜）。腕立てと<br>スクワットを、15分ずつ。', sDay1],
  ['4日目（木曜）。2回目。<br>スクワットの回数が、', (t, d) => sDay4(t, 2 * d)],
  ['少しだけ増える。', (t, d) => sDay4(t + d, 2 * d)],
  ['2週間後。階段の2階までなら、<br>息が上がらない。', sWeek2],
  ['でも、週たった1時間で、<br>意味はあるのか。', sImi],
  ['筋トレと寿命の研究16本を、<br>まとめて分析した論文がある。', sPapers],
  ['筋トレをする人は、<br>しない人より、', (t, d) => sLow(t, 2 * d)],
  ['亡くなるリスクが<br>10〜17%低かった。', (t, d) => sLow(t + d, 2 * d)],
  ['いちばん下がっていたのは、<br>週30〜60分のところ。', (t, d) => sBest(t, 2 * d)],
  ['約10〜20%。', (t, d) => sBest(t + d, 2 * d)],
  ['心臓や血管の病気、<br>がんのリスクも、', (t, d) => sAlso(t, 2 * d)],
  ['同じように下がっていた。', (t, d) => sAlso(t + d, 2 * d)],
  ['1か月後。会社員が、', (t, d) => sMonth(t, 2 * d)],
  ['エレベーターより先に<br>階段を選ぶ。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：週30〜60分の筋トレで、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクは<br>約10〜20%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['筋トレは、<br>毎日がんばるものじゃなく、', (t, d) => sFutsuka(t, 2 * d)],
  ['週2回、30分だけ<br>やるものだった。', (t, d) => sFutsuka(t + d, 2 * d)],
  ['最後に筋トレしたの、いつ？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0814',
    v2: true,
    tt: 'main',
    hookLine: 'ソファで寝転ぶ会社員の上に、週2回・30分 の札がドンと落ちる。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、週2回だけ筋トレしたら？',
    titleHtml: 'もしも1か月、<br>週2回だけ<br>筋トレしたら？',
    mood: 'hopeful', seed: 814, hits: [TP, P.at(8, 0.1)], risers: [P.at(5)], impacts: [P.at(8, 0.3), P.at(9, 0.5), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.3), 'whoosh'], [P.at(5, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '最後に筋トレしたの、いつ？',
    caption: 'もしも1か月、週2回だけ筋トレしたら？\n\nソファで寝転ぶ会社員の上に、週2回・30分 の札がドンと落ちる。\n1日目（月曜）。腕立てとスクワットを、15分ずつ。\n4日目（木曜）。2回目。スクワットの回数が、少しだけ増える。\n2週間後。階段の2階までなら、息が上がらない。\n\n筋トレと寿命の研究16本を、まとめて分析した論文（2022年・東北大学ほか）。\n筋トレをする人は、しない人より、亡くなるリスクが10〜17%低かった。\nいちばん下がっていたのは、週30〜60分のところ。約10〜20%。\n心臓や血管の病気、がんのリスクも、同じように下がっていた。\n\n結果：週30〜60分の筋トレで、亡くなるリスクは約10〜20%低かった。\n筋トレは、毎日がんばるものじゃなく、週2回、30分だけやるものだった。\n\n運動が続かない友だちに送って。週2回なら一緒にできる。\n\n最後に筋トレしたの、いつ？ コメントで教えて。\n\n※観察研究のまとめです。たくさんやるほど良いわけではありません。\n出典：Momma H ほか Br J Sports Med 2022;56(13):755-763（東北大学ほか・16本のメタ解析）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '筋トレ', '健康', '人体の限界'],
    endStats: [['まとめた研究', '16本', '東北大学ほか・2022年'], ['筋トレする人の 亡くなるリスク', '10〜17%低い', 'しない人と比べて'], ['いちばん下がるのは', '週30〜60分', '約10〜20%低い']],
    sources: '出典：Momma H ほか Br J Sports Med 2022<br>（16本のメタ解析・観察研究）<br>※人物は架空です',
  },
});
