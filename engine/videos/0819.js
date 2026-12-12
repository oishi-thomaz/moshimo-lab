import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeDataStage, makeStudyCrowd } from '../scenes/datakit.js';

// もしも1か月、毎日だれかとハグしたら？（台本 S221・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。玄関で靴をはく夫婦の間に、ハグ の札がポンと出る。
// 数字（一次資料で確認・2026/12/12）：Cohen S ほか Psychological Science 2015;26(2):135-147（健康な大人404人。14日間の夜の電話でハグと対人の衝突を聞き、
//  風邪ウイルスに曝露して隔離観察。ハグが衝突による感染リスクの上昇を和らげ、感染した人ではハグが多いほど症状が軽い）。
//  ハグで風邪をひかない とは言わない。相手がいやがるハグはしない を画面に出す。症状の重さは数字を出さない（人の様子はイメージ）

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff', PINK = '#ff9ac0';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#d8e4f0', ground: '#8a8a90' });
// ---------- A：玄関（原点） ----------
room({ x: 0, w: 6, d: 5, h: 2.8, wall: '#efe6d6', floor: '#b48a5e' });
const DOOR = new THREE.Group(); { const d = box(1.0, 2.1, 0.08, mat('#6a4a34')); d.position.set(0.5, 1.05, 0); DOOR.add(d); const k = box(0.06, 0.06, 0.08, mat('#d8b860')); k.position.set(0.85, 1.0, 0.06); DOOR.add(k); } DOOR.position.set(-0.5, 0.15, -2.4); S.add(DOOR);
const STEP = box(6, 0.15, 1.4, mat('#9a8a78')); STEP.position.set(0, 0.075, -1.7); S.add(STEP);
const DOORLIGHT = box(0.98, 2.08, 0.02, new THREE.MeshBasicMaterial({ color: '#fff4d8' })); DOORLIGHT.position.set(0, 1.2, -2.44); S.add(DOORLIGHT);
const HUS = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(HUS);
const WIFE = makeWoman({ shirt: '#c87a9a', hair: '#3a2620' }); S.add(WIFE);
const KID = makeWoman({ shirt: '#f2c14e', hair: '#2a1a14', scale: 0.58 }); S.add(KID);
const HUG = label('ハグ', { w: 384, size: 130, color: '#fff', bg: 'rgba(240,110,160,.98)', sx: 0.55 }); S.add(HUG);
const pon = label('ポン', { w: 384, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.36 }); S.add(pon);
const spark = makeSparkles(80, 0.035, 0xffd0e0); S.add(spark.points); spark.init([[0, 1.75, -1.1]], 0.3, 0.4);
const fu = label('肩の力が ふっと抜ける', { w: 1000, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.15 }); S.add(fu);
const tere = label('照れて 笑う', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(tere);
const watashimo = label('私も', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.45 }); S.add(watashimo);
const kenka = label('けんかした日も', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(kenka);
const honto = label('ハグで 体に何か変わる？', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(honto);
const gobyou = label('玄関の 5秒', { w: 640, size: 120, color: '#fff', bg: 'rgba(240,110,160,.98)', sx: 0.8 }); S.add(gobyou);
const iyagaru = label('相手がいやがるハグは しない', { w: 1200, size: 86, color: '#2a1a00', bg: 'rgba(255,255,255,.95)', sx: 1.4 }); S.add(iyagaru);
const hearts = [0, 1, 2].map(() => { const l = label('♡', { w: 192, h: 192, size: 130, color: '#ff5a8a', sx: 0.2 }); S.add(l); return l; });
// ---------- B：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const CROWD = makeStudyCrowd(S, { x: DX, z: -3, n: 40, cols: 10, dx: 0.6, dz: 0.65, seed: 221 });
const virus = label('風邪のウイルス', { w: 768, size: 100, color: '#fff', bg: 'rgba(120,180,90,.97)', sx: 0.95 }); S.add(virus);
const VIR = []; for (let i = 0; i < 20; i++) { const v = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshBasicMaterial({ color: '#8ad84a' })); S.add(v); VIR.push(v); }
makeDataStage(S, { x: DX + 40 });
const DAYS = []; for (let i = 0; i < 14; i++) { const l = label(String(i + 1), { w: 192, h: 192, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.36 }); l.position.set(DX + 40 - 1.75 + (i % 7) * 0.58, 2.5 - Math.floor(i / 7) * 0.62, 0); S.add(l); DAYS.push(l); }
const CHECK = DAYS.map((d, i) => { const l = label('♡', { w: 192, h: 192, size: 120, color: '#ff5a8a', sx: 0.24 }); l.position.set(d.position.x + 0.15, d.position.y - 0.15, 0.05); S.add(l); return l; });
const denwa = label('毎晩 電話で きょうハグされた？', { w: 1300, size: 86, color: '#fff', bg: 'rgba(60,90,140,.97)', sx: 1.6 }); S.add(denwa);
makeDataStage(S, { x: DX + 80 });
const SICK = [makeMan({ shirt: '#8a92a2', hair: '#1d1a19' }), makeMan({ shirt: '#e88aa8', hair: '#1d1a19' })]; SICK.forEach(p => S.add(p));
const heat = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff5a3a', transparent: true, opacity: 0.45, depthWrite: false })); S.add(m); return m; });
const SL = [label('ハグ 少ない', { w: 640, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }), label('ハグ 多い', { w: 640, size: 96, color: '#fff', bg: 'rgba(240,110,160,.98)', sx: 0.75 })]; SL.forEach(l => S.add(l));
const omome = label('症状 重め', { w: 512, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.62 }); S.add(omome);
const karume = label('症状 軽め', { w: 512, size: 100, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 0.62 }); S.add(karume);
const image = label('人の様子は イメージ', { w: 768, size: 86, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.8 }); S.add(image);
const kenka2 = label('けんかが多くても ハグが多い人は', { w: 1300, size: 86, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.55 }); S.add(kenka2);
const agari = label('風邪のリスクが 上がりにくい', { w: 1200, size: 92, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 1.45 }); S.add(agari);

const LABELS = [HUG, pon, fu, tere, watashimo, kenka, honto, gobyou, iyagaru, ...hearts, virus, ...DAYS, ...CHECK, denwa, ...SL, omome, karume, image, kenka2, agari];
const PEOPLE = [HUS, WIFE, KID, ...SICK];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; CROWD.set(0); VIR.forEach(v => v.visible = false); heat.forEach(h => h.visible = false);
  S.background.set('#d8e4f0'); S.fog.color.set('#d8e4f0'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 夫婦：k 0 = 向かい合って立つ（間があく）… 1 = ハグ
function couple(t, k = 0, shoe = 0) { const g = 0.75 - 0.42 * ease(clamp(k));
  HUS.visible = true; HUS.position.set(-g / 2 - 0.05, 0.15, -1.3); HUS.rotation.y = Math.PI / 2; WIFE.visible = true; WIFE.position.set(g / 2 + 0.05, 0.15, -1.3); WIFE.rotation.y = -Math.PI / 2;
  const a = clamp(k); [HUS, WIFE].forEach(p => { p.userData.arms[0].rotation.set(-1.2 * a, 0, 0.6 * a); p.userData.arms[1].rotation.set(-1.2 * a, 0, -0.6 * a); p.userData.head.rotation.y = 0.0; });
  if (shoe) { HUS.rotation.x = 0.35 * shoe; HUS.userData.arms.forEach(r => r.rotation.x = -1.0 * shoe); HUS.userData.head.rotation.x = 0.4 * shoe; } }
function gCam(u = 0) { look(lerp(0.4, 0.3, u), 2.3, lerp(4.1, 3.8, u), 0, 2.0, -1.4, 52); }
function shot0(t) { // 0秒＝サムネ：玄関で靴をはく夫婦の間に、ハグ の札がポンと出る
  reset(); lift(0); couple(t, 0, t < TP ? 1 : 0.6); if (t > TP) { say(HUG, t, TP, 0, 1.85, -1.2, 0.75); say(pon, t, TP + 0.1, 0.42, 2.0, -1.1, 0.3); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; } else say(HUG, t, -1, 0, 1.75, -1.2, 0.01);
  gCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sGikochi(t, d) { // ぎこちなく腕を回す。夫の肩の力が、ふっと抜ける
  reset(); lift(240); couple(t, clamp(t / (d * 0.5)) * 0.9 + (t > d * 0.5 ? 0.1 : 0)); if (t > d * 0.5) { HUS.position.y = 0.15 - 0.03; say(fu, t, d * 0.55, 0, 2.15, -1.2, 1.1); }
  look(0.5, 2.0, 3.2, 0, 1.4, -1.3, 52); return S;
}
function sDay1(t, d) { // 1日目。行ってきますのハグ。お互い照れて笑う
  reset(); lift(240); couple(t, 1); if (t > d * 0.45) { say(tere, t, d * 0.45, 0, 2.15, -1.2, 0.72); hearts.forEach((h, i) => say(h, t, d * 0.5 + i * 0.15, -0.4 + i * 0.4, 1.95 + (i % 2) * 0.1, -1.1, 0.2)); }
  setHud('毎日 ハグ', '1日目', 1); look(0.5, 2.0, 3.4, 0, 1.4, -1.3, 52); return S;
}
function sKid(t, d) { // 1週間後。子どもが 私も と割りこんでくる
  reset(); lift(240); couple(t, 0.8); KID.visible = true; const k = ease(clamp(t / (d * 0.5))); KID.position.set(lerp(1.2, 0.05, k), 0.15, lerp(-0.4, -1.05, k)); KID.rotation.y = Math.PI; KID.userData.arms.forEach(a => a.rotation.set(-2.4 * k, 0, 0));
  if (t > d * 0.4) say(watashimo, t, d * 0.4, 0.35, 1.45, -0.9, 0.42); setHud('毎日 ハグ', '1週間後', 1); look(0.5, 2.0, 3.4, 0, 1.2, -1.2, 52); return S;
}
function sKenka(t, d) { // 2週間後。けんかした日も、ハグだけはする
  reset(); lift(240); couple(t, clamp((t - d * 0.4) / 0.8)); HUS.userData.head.rotation.y = t < d * 0.4 ? 0.6 : 0; WIFE.userData.head.rotation.y = t < d * 0.4 ? -0.6 : 0;
  say(kenka, t, 0.2, 0, 2.2, -1.2, 0.85); setHud('毎日 ハグ', '2週間後', 1); look(0.5, 2.0, 3.4, 0, 1.4, -1.3, 52); return S;
}
function sHonto(t, d) { // でも、ハグで、体に何か変わるのか
  reset(); lift(240); couple(t, 1); if (t > 0.3) say(honto, t, 0.3, 0, 2.2, -1.2, 1.15); gCam(0.6); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sJikken(t, d) { // アメリカで、健康な大人404人に、わざと風邪のウイルスをうつした実験がある（2015年）
  reset(); lift(160); dataBg(); CROWD.set(clamp((t - 0.1) / 1.2), t); if (t > d * 0.5) { say(virus, t, d * 0.5, DX, 2.6, -2.0, 0.9); VIR.forEach((v, i) => { v.visible = true; v.position.set(DX - 3 + (i % 10) * 0.65 + Math.sin(t * 2 + i) * 0.1, 2.0 + Math.floor(i / 10) * 0.4 + Math.cos(t * 3 + i) * 0.08, -3 + (i % 3) * 0.3); }); }
  setTop('健康な大人（アメリカ）', Math.round(404 * easeOut(clamp((t - 0.3) / 1.2))) + '人', fade(t, 0.3, d, 0.25), BLUE); setHud('実験', '2015年', 1);
  const u = ease(clamp(t / d)); look(DX + lerp(0.4, 0, u), lerp(4.6, 4.2, u), lerp(6.8, 6.0, u), DX, 0.9, -4.0, 50); return S;
}
function sDays(t, d) { // 14日間、毎晩、その日ハグされたかを聞いてから、ウイルスをうつした
  reset(); lift(260); dataBg(); DAYS.forEach((l, i) => { const t0 = 0.2 + i * (d * 0.6 / 14); if (t > t0) { say(l, t, t0, l.position.x, l.position.y, 0, 0.36); say(CHECK[i], t, t0 + 0.1, CHECK[i].position.x, CHECK[i].position.y, 0.05, 0.22); } });
  say(denwa, t, 0.3, DX + 40, 3.3, 0, 1.55); setHud('14日間', '毎晩の電話', 1);
  look(DX + 40, 2.3, 7.2, DX + 40, 2.3, 0, 50); return S;
}
function sick(t, both = true) { SICK.forEach((p, i) => { p.visible = true; p.position.set(DX + 80 + (i ? 1.1 : -1.1), 0, 0); p.rotation.y = (i ? -0.3 : 0.3); if (i === 0) { p.rotation.x = 0.25; p.userData.head.rotation.x = 0.3; p.userData.arms.forEach(a => a.rotation.set(-0.6, 0, 0)); } heat[i].visible = true; heat[i].position.set(p.position.x, 1.8, 0.15); heat[i].scale.setScalar(i ? 0.6 : 1.3 + Math.sin(t * 6) * 0.05); heat[i].material.opacity = i ? 0.2 : 0.45; say(SL[i], t, -1, p.position.x, 2.85, 0.1, 0.72); }); }
function sKarui(t, d) { // 風邪をひいた人のうち、ハグが多い人ほど、症状が軽かった
  reset(); lift(240); dataBg(); sick(t); if (t > d * 0.35) { say(omome, t, d * 0.35, DX + 80 - 1.1, 2.35, 0.4, 0.6); say(karume, t, d * 0.45, DX + 80 + 1.1, 2.35, 0.4, 0.6); } say(image, t, 0.2, DX + 80, 3.35, 0.1, 0.75);
  setHud('風邪をひいた人のうち', '観察', 1); if (t > d * 0.5) setTop('ハグが多い人ほど', '症状が軽かった', fade(t, d * 0.5, d, 0.25), PINK);
  look(DX + 80, 1.7, 7.4, DX + 80, 1.5, 0, 50); return S;
}
function sKenka2(t, d) { // けんかが多くても、よくハグされていた人は、風邪をひくリスクが上がりにくかった
  reset(); lift(240); dataBg(); sick(t); SICK[0].visible = false; heat[0].visible = false; SL[0].visible = false; SICK[1].position.x = DX + 80; heat[1].position.x = DX + 80; SL[1].position.x = DX + 80; say(kenka2, t, 0.2, DX + 80, 3.35, 0.2, 1.5); if (t > d * 0.45) say(agari, t, d * 0.45, DX + 80 + 0.3, 2.35, 0.4, 1.4);
  setHud('けんか × ハグ', '観察', 1); look(DX + 80, 1.7, 7.4, DX + 80, 1.5, 0, 50); return S;
}
function sMonth(t, d) { // 1か月後。冬の朝、玄関でハグしてから、ドアを開ける
  reset(); lift(240); const k = t < d * 0.55 ? 1 : 1 - clamp((t - d * 0.55) / 0.6); couple(t, k); if (t > d * 0.6) DOOR.rotation.y = -1.0 * clamp((t - d * 0.6) / 0.8); else DOOR.rotation.y = 0;
  say(iyagaru, t, 0.3, 0, 2.35, -1.6, 1.35); setHud('毎日 ハグ', '1か月後', 1); look(0.7, 2.1, 3.8, 0, 1.4, -1.6, 52); return S;
}
function sKekka(t, d) { // 結果：ハグが多い人ほど、風邪をひいても症状が軽かった
  reset(); lift(240); dataBg(); sick(t); say(omome, t, -1, DX + 80 - 1.1, 2.35, 0.4, 0.6); say(karume, t, -1, DX + 80 + 1.1, 2.35, 0.4, 0.6);
  setTop('結果：ハグが多い人ほど 風邪をひいても', '症状が軽かった', fade(t, 0.3, d, 0.25), GOLD); setHud('Psychological Science', '2015年', 1);
  look(DX + 80, 1.7, 7.4, DX + 80, 1.5, 0, 50); return S;
}
function sGobyou(t, d) { // 冬の風邪対策は、マスクと手洗いと、玄関の5秒だった
  reset(); lift(240); DOOR.rotation.y = 0; couple(t, 1); if (t > d * 0.55) say(gobyou, t, d * 0.55, 0, 2.15, -1.2, 0.8); gCam(0.5); return S;
}
function sAsk(t) { reset(); lift(150); DOOR.rotation.y = 0; couple(t, 1); say(HUG, t, -1, 0, 1.95, -1.2, 0.5); gCam(0.4); return S; }

const NARR = {
  '腕': 'うで', '回す': 'まわす', '夫': 'おっと', '肩': 'かた', '力': 'ちから', '抜ける': 'ぬける', '1日目': 'いちにちめ', '行って': 'いって', 'お互い': 'おたがい', '照れて': 'てれて', '笑う': 'わらう',
  '1週間後': 'いっしゅうかんご', '子ども': 'こども', '私も': 'わたしも', '割りこんで': 'わりこんで', '2週間後': 'にしゅうかんご', '日': 'ひ', '体': 'からだ', '何か': 'なにか', '変わる': 'かわる',
  '健康': 'けんこう', '大人404人': 'おとなよんひゃくよにん', '風邪': 'かぜ', '実験': 'じっけん', '14日間': 'じゅうよっかかん', '毎晩': 'まいばん', '聞いて': 'きいて', '人': 'ひと', '多い': 'おおい',
  '症状': 'しょうじょう', '軽かった': 'かるかった', '多くても': 'おおくても', '上がりにくかった': 'あがりにくかった', '1か月後': 'いっかげつご', '冬': 'ふゆ', '朝': 'あさ', '玄関': 'げんかん', '開ける': 'あける',
  '結果：': '結果、', '結果': 'けっか', '対策': 'たいさく', '手洗い': 'てあらい', '5秒': 'ごびょう', '最後': 'さいご',
};
const P = planTimes([
  ['ぎこちなく腕を回す。', (t, d) => sGikochi(t, d + 2.8)],
  ['夫の肩の力が、ふっと抜ける。', (t, d) => sGikochi(t + 2.8, d + 2.8)],
  ['1日目。行ってきますのハグ。<br>お互い照れて笑う。', sDay1],
  ['1週間後。子どもが<br>私も と割りこんでくる。', sKid],
  ['2週間後。けんかした日も、<br>ハグだけはする。', sKenka],
  ['でも、ハグで、<br>体に何か変わるのか。', sHonto],
  ['アメリカで、健康な大人404人に、', (t, d) => sJikken(t, d + 3.4)],
  ['わざと風邪のウイルスをうつした<br>実験がある。（2015年）', (t, d) => sJikken(t + 3.4, d + 3.4)],
  ['14日間、毎晩、その日<br>ハグされたかを聞いてから、', (t, d) => sDays(t, d + 2.4)],
  ['ウイルスをうつした。', (t, d) => sDays(t + 2.4, d + 2.4)],
  ['風邪をひいた人のうち、<br>ハグが多い人ほど、', (t, d) => sKarui(t, d + 2.0)],
  ['症状が軽かった。', (t, d) => sKarui(t + 2.0, d + 2.0)],
  ['けんかが多くても、<br>よくハグされていた人は、', (t, d) => sKenka2(t, 2 * d)],
  ['風邪をひくリスクが<br>上がりにくかった。', (t, d) => sKenka2(t + d, 2 * d)],
  ['1か月後。冬の朝、<br>玄関でハグしてから、', (t, d) => sMonth(t, d + 1.8)],
  ['ドアを開ける。', (t, d) => sMonth(t + 1.8, d + 1.8)],
  ['結果：ハグが多い人ほど、<br>風邪をひいても症状が軽かった。', sKekka],
  ['冬の風邪対策は、<br>マスクと手洗いと、', (t, d) => sGobyou(t, 2 * d)],
  ['玄関の5秒だった。', (t, d) => sGobyou(t + d, 2 * d)],
  ['最後にハグしたの、いつ？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0819',
    v2: true,
    tt: 'main',
    hookLine: '玄関で靴をはく夫婦の間に、ハグ の札がポンと出る。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎日だれかとハグしたら？',
    titleHtml: 'もしも1か月、<br>毎日だれかと<br>ハグしたら？',
    mood: 'hopeful', seed: 819, hits: [TP, P.at(6, 0.1)], risers: [P.at(5)], impacts: [P.at(6, 0.4), P.at(10, 0.5), P.at(14, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(2, 0.6), 'bubble'], [P.at(5, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '最後にハグしたの、いつ？',
    caption: 'もしも1か月、毎日だれかとハグしたら？\n\n玄関で靴をはく夫婦の間に、ハグ の札がポンと出る。\n1日目。行ってきますのハグ。お互い照れて笑う。\n1週間後。子どもが 私も と割りこんでくる。\n2週間後。けんかした日も、ハグだけはする。\n\nアメリカで、健康な大人404人に、わざと風邪のウイルスをうつした実験（2015年）。\n14日間、毎晩、その日ハグされたかを聞いてから、ウイルスをうつした。\n風邪をひいた人のうち、ハグが多い人ほど、症状が軽かった。\nけんかが多くても、よくハグされていた人は、風邪をひくリスクが上がりにくかった。\n\n結果：ハグが多い人ほど、風邪をひいても症状が軽かった。\n冬の風邪対策は、マスクと手洗いと、玄関の5秒だった。\n\nパートナー・家族に、そのまま送って。\n\n最後にハグしたの、いつ？ コメントで教えて。\n\n※ハグで風邪をひかなくなるわけではありません。相手がいやがるハグはしないで。\n出典：Cohen S ほか Psychological Science 2015;26(2):135-147（健康な大人404人）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', 'ハグ', '風邪', '人体の限界'],
    endStats: [['実験に参加した人', '404人', '健康な大人・アメリカ'], ['毎晩 聞いたこと', 'きょうハグされた？', '14日間'], ['ハグが多い人ほど', '症状が軽い', '風邪をひいた人のうち']],
    sources: '出典：Cohen S ほか Psychological Science 2015<br>※人物は架空です',
  },
});
