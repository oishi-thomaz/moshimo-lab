import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #165 シビル・ウォー／キャプテン・アメリカ（映画・アメリカ・2016年製作・148分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/captain-america-civil-war（Disney Plus で見放題）で2026/11/30確認。
//   Filmarks 4.1・レビュー147,972件 filmarks.com/movies/60409）
// 確かめた事実（2026/11/30）：
//   ・映画.com eiga.com/movie/83467 ：2016年製作／148分／アメリカ。マーベルコミック原作「キャプテン・アメリカ」シリーズの第3作。
//     2人のヒーローの対立を描く。アベンジャーズの戦いは全世界へと広がるが、その人的・物的被害の大きさから、アベンジャーズは国際的な
//     政府組織の管理下に置かれ、無許可での活動を禁じられる。一般市民を危機にさらしてしまったことへの自責の念から、もう一人のヒーローは
//     その指示に従うが、「自らの行動は、自らの責任でする」という持論の主人公は反発。2人の意見はすれ違い、一触即発の緊張感が高まっていく。
//     おなじみの面々に、新たなヒーローも続々参戦
// 構成（ヒント6段）：1 ヒーローたちの戦いで街に大きな被害が出た・「ヒーローは管理されるべきだ」と世界が言う → 2 主人公は自分の責任で戦いたいヒーロー・だから国の管理には反対
//   → 3 国際会議のぴりぴりした空気・ヒーローの仲間たちは2つに割れていく → 4 相手は市民を危険にさらしたことを悔やむ天才発明家・かつての仲間どうしがぶつかり合う
//   → 5 2016年のアメリカ映画・あるヒーローのシリーズの3作目、新しいヒーローも続々参戦 → 6 決め手：丸い盾のヒーロー vs 鉄のスーツのヒーロー・タイトルの意味は「内戦」
// 結末・戦いの決着・黒幕は言わない。ヒーローや人物の名前は答えまで出さない。俳優の顔・ポスター・ロゴ・コスチュームの模様（盾の星など）は使わない。
// 有名な場面の構図（空港での総力戦など）はなぞらない。人は汎用の3D
const S = quizStage({ bg: '#1a1e28', floor: '#3a3a3e', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16510);

const HERO = { skin: '#f1c9a5', hair: '#c8a060', shirt: '#2a3a6a', pants: '#2a2e3a', scale: 1.08 };
const RIVAL = { skin: '#e8c09a', hair: '#2a1a10', shirt: '#4a4a52', pants: '#2a2a30', tie: true };
const CROWD = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#7a3a3a', pants: '#2a2a30' }, { skin: '#e0b08a', hair: '#1a1410', shirt: '#3a5a7a', pants: '#3a3a40', long: true, skirt: true }, { skin: '#c8956a', hair: '#1a1410', shirt: '#5a5a3a', pants: '#2a3248' }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#4a6a4a', pants: '#2a2a30', long: true, skirt: true }];
const SUITS = [{ skin: '#f1c9a5', hair: '#8a8a8a', shirt: '#2a2a30', pants: '#2a2a30', tie: true }, { skin: '#c8956a', hair: '#1a1410', shirt: '#2a2a30', pants: '#2a2a30', tie: true }, { skin: '#e8c09a', hair: '#3a2418', shirt: '#2a2a30', pants: '#2a2a30', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }

// ---------- 1段目. 壊れた街（x=0）。崩れたビル、立ちのぼる煙、がれき → 手作りのプラカードを掲げる市民 ----------
{ const rd = box(16, 0.04, 20, mat('#3a3a3e')); rd.position.set(0, 0.03, -8); qs.add(rd);
  for (let i = 0; i < 6; i++) { const h = 4 + R() * 5; const b = box(3, h, 3, mat('#8a8a94')); b.position.set(-7 + i * 2.8, h / 2, -14 - (i % 2) * 2); b.rotation.z = (i === 2 ? 0.25 : i === 4 ? -0.18 : 0); qs.add(b);
    for (let k = 0; k < 5; k++) if (R() > 0.5) { const w = box(0.5, 0.6, 0.05, gl('#1a1a1e')); w.position.set(-7.8 + i * 2.8 + (k % 3) * 0.8, 1 + k * 0.9, -12.45 - (i % 2) * 2); qs.add(w); } } }
const RUBBLE1 = []; for (let i = 0; i < 24; i++) { const s = 0.3 + R() * 0.7; const b = box(s, s * 0.6, s, mat(['#6a6a70', '#8a8278', '#4a4a50'][i % 3])); b.position.set(-4 + R() * 8, s * 0.3, -6 - R() * 6); b.rotation.set(R(), R() * 3, R()); qs.add(b); RUBBLE1.push(b); }
const SMOKE1 = []; for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.6 + R() * 0.4, 10, 8), gl('#6a6a70', 0.3)); qs.add(s); SMOKE1.push(s); }
const FLAME1 = []; for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.25 + R() * 0.2, 0.8 + R() * 0.6, 8), gl(i % 2 ? '#ff9a3a' : '#ffd060')); f.position.set(-1.6 + i * 0.8, 0.4, -7.5 - (i % 2) * 0.6); qs.add(f); FLAME1.push(f); }
const FIRE1 = new THREE.PointLight('#ff8a3a', 3, 22); FIRE1.position.set(1, 1.2, -9); qs.add(FIRE1);
const CROWD1 = CROWD.map((o, i) => person(o, -1.8 + i * 1.2, -3.6 - (i % 2) * 0.5, Math.PI));
const SIGN1 = CROWD1.map((p, i) => { const g = new THREE.Group(); const st = box(0.04, 0.9, 0.04, mat('#8a6a4a')); st.position.y = -0.45; g.add(st); const bd = box(0.7, 0.45, 0.03, mat('#f4f0e8')); g.add(bd); const x = box(0.36, 0.08, 0.035, mat('#d83a3a')); x.rotation.z = 0.7; g.add(x); const x2 = x.clone(); x2.rotation.z = -0.7; g.add(x2); qs.add(g); return g; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tRuin = tag('ヒーローたちの戦いで、街に大きな被害', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRuin);
const tCtrl = tag('「ヒーローは管理されるべきだ」と世界が言う', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tCtrl);

// ---------- 2段目. 静かな部屋（x=50）。机の上の分厚い書類とペン、それを押しもどす主人公 ----------
const AX = 50;
{ const fl = box(10, 0.04, 8, mat('#4a4a50')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat('#5a5e68')); wl.position.set(AX, 2, -7.6); qs.add(wl);
  for (let i = 0; i < 3; i++) { const w = box(1.4, 2.0, 0.05, gl('#a8c0d8')); w.position.set(AX - 3 + i * 3, 2.2, -7.42); qs.add(w); }
  const L = new THREE.PointLight('#e8f0ff', 2.0, 12); L.position.set(AX, 3.4, -3); qs.add(L); }
const DESK2 = box(2.0, 0.08, 1.0, mat('#3a3028')); DESK2.position.set(AX, 0.76, -4.6); qs.add(DESK2);
{ const lg = box(1.9, 0.72, 0.9, mat('#2a2420')); lg.position.set(AX, 0.36, -4.6); qs.add(lg); }
const DOC2 = new THREE.Group(); for (let i = 0; i < 6; i++) { const p = box(0.5, 0.02, 0.66, mat(i === 5 ? '#ffffff' : '#e8e4d8')); p.position.y = i * 0.025; p.rotation.y = (i % 2 ? 0.03 : -0.03); DOC2.add(p); }
{ const sl = box(0.3, 0.005, 0.04, mat('#2a2a30')); sl.position.set(0.05, 0.16, 0.2); DOC2.add(sl); }
DOC2.position.set(AX, 0.81, -4.5); qs.add(DOC2);
const PEN2 = box(0.02, 0.02, 0.26, mat('#1a1a1e')); PEN2.position.set(AX + 0.38, 0.82, -4.4); PEN2.rotation.y = 0.4; qs.add(PEN2);
const HERO2 = person(HERO, AX, -3.7, Math.PI);
const tSelf = tag('主人公は、自分の責任で戦いたいヒーロー', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tSelf);
const tNo = tag('だから、国の管理には反対', { size: 52, w: 760, bg: '#e24050', sx: 1.8 }); qs.add(tNo);

// ---------- 3段目. 国際会議の場（x=100）。旗が並ぶ広間、床に光の線 → 左右に分かれていく仲間たち ----------
const BX = 100;
{ const fl = box(14, 0.04, 12, mat('#5a4a3a')); fl.position.set(BX, 0.03, -5); qs.add(fl); const wl = box(14, 6, 0.3, mat('#d8d0c0')); wl.position.set(BX, 3, -10.6); qs.add(wl);
  for (let i = 0; i < 9; i++) { const pole = box(0.05, 2.6, 0.05, mat('#c8b070')); pole.position.set(BX - 5 + i * 1.25, 1.3, -10.0); qs.add(pole); const fg = box(0.7, 0.45, 0.02, mat(['#c83a3a', '#3a5ac8', '#e8c83a', '#3a9a5a', '#f4f4f4', '#8a3ac8'][i % 6])); fg.position.set(BX - 4.65 + i * 1.25, 2.3, -10.0); qs.add(fg); }
  const L = new THREE.PointLight('#fff0d8', 2.2, 16); L.position.set(BX, 4.5, -5); qs.add(L); }
const LINE3 = box(0.08, 0.02, 8, gl('#e24050')); LINE3.position.set(BX, 0.06, -5); qs.add(LINE3);
const TEAM3 = [HERO, RIVAL, ...CROWD, CROWD[0]].map((o, i) => person(o, BX - 2.5 + i * 0.85, -5.6 - (i % 2) * 0.6, Math.PI));
const tTense = tag('国際会議の、ぴりぴりした空気', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tTense);
const tSplit = tag('ヒーローの仲間たちは、2つに割れていく', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tSplit);

// ---------- 4段目. 夜の長い廊下（x=150）。向かい合って立つ主人公と、スーツの天才発明家 ----------
const CX = 150;
{ const fl = box(4, 0.04, 30, mat('#2a2c34')); fl.position.set(CX, 0.03, -10); qs.add(fl);
  for (const s of [-1, 1]) { const wl = box(0.2, 3.6, 30, mat('#3a3e4a')); wl.position.set(CX + s * 2, 1.8, -10); qs.add(wl); }
  for (let i = 0; i < 6; i++) { const lp = box(1.2, 0.05, 0.3, gl('#d8e8ff')); lp.position.set(CX, 3.5, -2 - i * 4); qs.add(lp); } }
const HERO4 = person(HERO, CX - 0.7, -5, Math.PI / 2);
const RIVAL4 = person(RIVAL, CX + 0.7, -5, -Math.PI / 2);
const SPARK4 = tag('！', { size: 90, w: 140, h: 140, bg: '#e24050', sx: 0.32 }); qs.add(SPARK4);
const tGenius = tag('相手は、市民を危険にさらして悔やむ天才発明家', { size: 34, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tGenius);
const tClash = tag('かつての仲間どうしが、ぶつかり合う', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tClash);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶカチンコと「3」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#6a8aba' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#8ab0ff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const CLAP5 = new THREE.Group(); { const b = box(0.9, 0.6, 0.04, mat('#1a1a1a')); CLAP5.add(b); const tp = new THREE.Group(); tp.position.set(-0.45, 0.32, 0); const st = box(0.9, 0.12, 0.04, mat('#f0f0f0')); st.position.x = 0.45; tp.add(st);
  for (let i = 0; i < 4; i++) { const k = box(0.1, 0.12, 0.045, mat('#1a1a1a')); k.position.set(0.1 + i * 0.22, 0, 0); k.rotation.z = 0.5; tp.add(k); } CLAP5.add(tp); CLAP5.userData.top = tp;
  for (let i = 0; i < 3; i++) { const ln = box(0.7, 0.02, 0.05, mat('#e8e8e8')); ln.position.set(0, 0.12 - i * 0.16, 0.01); CLAP5.add(ln); } }
CLAP5.position.set(DX + 0.9, 2.25, -3.4); qs.add(CLAP5);
const N3 = tag('3', { size: 110, w: 160, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.5 }); qs.add(N3);
const t2016 = tag('2016年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2016);
const tThird = tag('ヒーローのシリーズ3作目、新顔も続々参戦', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tThird);

// ---------- 6段目. がらんとした格納庫（x=250）。床に立てた丸い盾と、赤と金の鉄のスーツが向かい合う。間に火花 ----------
const EX = 250;
{ const fl = box(16, 0.04, 14, mat('#4a4a50')); fl.position.set(EX, 0.03, -6); qs.add(fl); const wl = box(16, 7, 0.3, mat('#3a3e46')); wl.position.set(EX, 3.5, -12.6); qs.add(wl);
  for (let i = 0; i < 5; i++) { const b = box(0.2, 7, 0.2, mat('#2a2e36')); b.position.set(EX - 6 + i * 3, 3.5, -12.3); qs.add(b); }
  const L = new THREE.PointLight('#ffffff', 2.4, 16); L.position.set(EX, 5, -4); qs.add(L); }
const SHIELD6 = new THREE.Group(); { const cols = ['#9aa0a8', '#c8ccd4']; cols.forEach((c, i) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.75 - i * 0.17, 0.75 - i * 0.17, 0.06 + i * 0.01, 32), mat(c)); r.rotation.x = Math.PI / 2; r.position.z = i * 0.01; SHIELD6.add(r); }); }
SHIELD6.position.set(EX - 0.95, 0.8, -6); SHIELD6.rotation.y = 0.9; qs.add(SHIELD6);
const SUIT6 = new THREE.Group(); { const R_ = '#b8282a', G = '#d8b040';
  for (const s of [-1, 1]) { const lg = box(0.24, 0.86, 0.26, mat(R_)); lg.position.set(s * 0.15, 0.43, 0); SUIT6.add(lg); const ar = box(0.18, 0.62, 0.2, mat(R_)); ar.position.set(s * 0.42, 1.2, 0); SUIT6.add(ar); const gd = box(0.2, 0.2, 0.22, mat(G)); gd.position.set(s * 0.42, 1.0, 0.01); SUIT6.add(gd); }
  const tr = box(0.62, 0.7, 0.34, mat(R_)); tr.position.y = 1.2; SUIT6.add(tr); const hd = box(0.42, 0.46, 0.42, mat(R_)); hd.position.y = 1.82; SUIT6.add(hd); const fc = box(0.3, 0.32, 0.02, mat(G)); fc.position.set(0, 1.8, 0.22); SUIT6.add(fc);
  for (const s of [-1, 1]) { const e = box(0.09, 0.03, 0.01, gl('#e8f8ff')); e.position.set(s * 0.07, 1.86, 0.235); SUIT6.add(e); } }
SUIT6.position.set(EX + 0.95, 0, -6); SUIT6.rotation.y = -0.9; qs.add(SUIT6);
const SPK6 = []; for (let i = 0; i < 16; i++) { const s = box(0.04, 0.04, 0.2, gl('#ffd070')); qs.add(s); SPK6.push(s); }
const tVs = tag('丸い盾のヒーロー vs 鉄のスーツのヒーロー', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tVs);
const tWar = tag('タイトルの意味は「内戦」', { size: 52, w: 760, bg: '#e6b450', color: '#14161c', sx: 1.8 }); qs.add(tWar);

// ---------- shots ----------
const ALL = [tRuin, tCtrl, tSelf, tNo, tTense, tSplit, tGenius, tClash, t2016, tThird, tVs, tWar, Q1, N3, SPARK4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotCity(t, quiz = 0) { // 1段目 0〜9：ヒーローたちの戦いで、街に大きな被害。「ヒーローは管理されるべきだ」と世界が言う（0秒目がサムネ）
  base(); S.aim(0, -10); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 1.0; S.darken(0.75, '#7a3a1c');
  SMOKE1.forEach((s, i) => { const k = ((t * 0.12 + i / SMOKE1.length) % 1); s.position.set(-3 + (i % 5) * 1.6 + Math.sin(t * 0.3 + i) * 0.4, 2 + k * 7, -13 - (i % 3)); s.scale.setScalar(0.6 + k * 1.4); s.material.opacity = 0.35 * (1 - k); });
  FLAME1.forEach((f, i) => { f.scale.set(0.6, 0.5 + Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.35, 0.6); });
  FIRE1.intensity = 3 + Math.sin(t * 9) * 0.8 + Math.sin(t * 13) * 0.5;
  const sg = !quiz && t > 4.6; CROWD1.forEach((p, i) => { p.visible = sg; p.userData.arms[1].rotation.x = -2.6; p.updateMatrixWorld(); p.userData.arms[1].localToWorld(SIGN1[i].position.set(0, -0.9, 0)); SIGN1[i].position.y += 0.2; SIGN1[i].rotation.y = 0; SIGN1[i].visible = sg; SIGN1[i].position.y += Math.abs(Math.sin(t * 3 + i)) * 0.1; });
  Q1.position.set(0.4, 2.0, -5.2); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (!sg) look(lerp(-0.8, 0.0, u), lerp(1.6, 1.8, u), lerp(0.6, 0.0, u), 0, 2.6, -12, 62);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(lerp(0.4, 0.2, v), lerp(1.7, 1.7, v), lerp(-0.4, -0.8, v), 0, 1.6, -4.4, 60); }
  pin(tRuin, 1.05); pin(tCtrl, 1.05);
  if (!quiz) { tRuin.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tRuin.visible = false; tCtrl.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotDesk(t) { // 2段目 9〜17：主人公は、自分の責任で戦いたいヒーロー。だから、国の管理には反対
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.2, '#06080c');
  const no = t > 4.3; const k = ease(clamp((t - 4.5) / 0.8));
  HERO2.userData.arms[0].rotation.x = no ? lerp(0, -1.2, k) : 0; DOC2.position.z = -4.5 - (no ? k * 0.35 : 0); DOC2.rotation.y = no ? k * 0.25 : 0;
  HERO2.userData.head.rotation.x = no ? 0 : 0.35;
  const u = ease(t / 8);
  if (!no) look(AX + lerp(1.3, 1.1, u), lerp(2.1, 2.0, u), lerp(-6.6, -6.7, u), AX, 1.25, -4.2, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(-0.6, -0.5, v), lerp(1.8, 1.8, v), lerp(-6.0, -6.2, v), AX, 1.5, -3.8, 56); }
  pin(tSelf, 1.05); pin(tNo, 1.05);
  tSelf.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSelf.visible = false; tNo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHall(t) { // 3段目 17〜25：国際会議の、ぴりぴりした空気。ヒーローの仲間たちは、2つに割れていく
  base(); S.aim(BX, -5); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
  const sp = t > 4.3; const k = ease(clamp((t - 4.3) / 2.6));
  TEAM3.forEach((p, i) => { const side = (i % 2 === 0) ? -1 : 1; const x0 = BX - 2.5 + i * 0.85; p.position.x = lerp(x0, BX + side * (1.4 + (i >> 1) * 0.7), sp ? k : 0); p.rotation.y = sp ? Math.PI + side * -0.6 * k : Math.PI; if (sp && k < 1) poseWalk(p, t * 5 + i, 0.5); });
  LINE3.material.opacity = 1; LINE3.visible = sp; LINE3.scale.z = sp ? ease(clamp((t - 4.4) / 0.6)) : 0;
  const u = ease(t / 8);
  look(BX + lerp(-0.4, 0.4, u), lerp(2.6, 3.0, u), lerp(1.4, 1.0, u), BX, 1.2, -6, 60);
  pin(tTense, 1.05); pin(tSplit, 1.05);
  tTense.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTense.visible = false; tSplit.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHall2(t) { // 4段目 25〜33：相手は、市民を危険にさらして悔やむ天才発明家。かつての仲間どうしが、ぶつかり合う
  base(); S.aim(CX, -5); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.4; S.darken(0.5, '#04060a');
  const cl = t > 4.3; const k = ease(clamp((t - 4.3) / 0.8));
  HERO4.position.x = CX - 0.7 + (cl ? k * 0.15 : 0); RIVAL4.position.x = CX + 0.7 - (cl ? k * 0.15 : 0);
  RIVAL4.userData.head.rotation.x = cl ? 0 : 0.35; HERO4.userData.arms[1].rotation.x = cl ? -0.5 : 0; RIVAL4.userData.arms[0].rotation.x = cl ? -0.5 : 0;
  SPARK4.position.set(CX, 2.15, -5); SPARK4.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 8);
  if (!cl) look(CX + lerp(-0.9, -0.7, u), lerp(1.7, 1.7, u), lerp(-3.2, -3.4, u), CX + 0.7, 1.6, -5, 52);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0, 0, v), lerp(1.6, 1.7, v), lerp(-1.4, -1.8, v), CX, 1.5, -5, 58); }
  pin(tGenius, 1.05); pin(tClash, 1.05);
  tGenius.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGenius.visible = false; tClash.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2016年の、アメリカ映画。ヒーローのシリーズ3作目、新顔も続々参戦
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.6, 0.35, 0.45 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  CLAP5.visible = t <= 4.3; CLAP5.rotation.y = -0.3 + Math.sin(t) * 0.2; CLAP5.userData.top.rotation.z = Math.max(0, Math.sin(t * 3)) * 0.4;
  N3.position.set(DX + 0.9, 2.2, -3.4); N3.userData.pop((t - 4.5) / 0.3);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2016, 1.05); pin(tThird, 1.05);
  t2016.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2016.visible = false; tThird.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotVs(t) { // 6段目 42〜49（決め手）：丸い盾のヒーロー vs 鉄のスーツのヒーロー。タイトルの意味は「内戦」
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.6; S.darken(0.3, '#0a0a14');
  SHIELD6.rotation.z = Math.sin(t * 1.5) * 0.05; SUIT6.position.y = Math.sin(t * 2) * 0.03;
  SPK6.forEach((s, i) => { const ph = ((t * 1.4 + i / SPK6.length) % 1); const a = i * 2.39; s.position.set(EX + Math.cos(a) * ph * 1.2, 1.1 + Math.sin(a) * ph * 0.9, -6 + Math.sin(a * 2) * 0.3); s.rotation.set(a, a * 2, 0); s.visible = t > 0.8; s.scale.setScalar(1 - ph); });
  const u = ease(t / 7);
  look(EX + lerp(-0.3, 0.3, u), lerp(1.6, 1.6, u), lerp(-0.2, -0.8, u), EX, 1.1, -6, 62);
  pin(tVs, 1.05); pin(tWar, 1.05);
  if (t < 3.6) tVs.userData.pop((t - 0.3) / 0.35); else tWar.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（壊れた街に戻る）
  shotCity(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCity(t, 0) },
  { a: 9, b: 17, f: shotDesk },
  { a: 17, b: 25, f: shotHall },
  { a: 25, b: 33, f: shotHall2 },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotVs },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, 'ヒーローたちの戦いで、<br>街に大きな被害が出た。'],
  [5.6, 9.0, '「ヒーローは管理されるべきだ」<br>と世界が言う。'],
  [9.2, 13.2, '主人公は、自分の責任で<br>戦いたいヒーロー。'],
  [13.2, 17.0, 'だから、<br>国の管理には反対。'],
  [17.2, 21.0, '国際会議の、<br>ぴりぴりした空気。'],
  [21.0, 25.0, 'ヒーローの仲間たちは、<br>2つに割れていく。'],
  [25.2, 29.0, '相手は、市民を危険にさらして<br>悔やむ天才発明家。'],
  [29.0, 33.0, 'かつての仲間どうしが、<br>ぶつかり合う。'],
  [33.2, 37.4, '2016年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'ヒーローのシリーズ3作目。<br>新顔も続々参戦。'],
  [42.2, 45.4, '丸い盾のヒーロー vs<br>鉄のスーツのヒーロー。'],
  [45.4, 49.0, 'タイトルの意味は、<br>「内戦」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、シビル・ウォー／<br>キャプテン・アメリカ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q165', v2: true, answer: 'シビル・ウォー／キャプテン・アメリカ',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 16510,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.4], [5.6, 'bubble'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'シビル・ウォー／キャプテン・アメリカ': 'シビルウォー、キャプテンアメリカ', 'シビル・ウォー／': 'シビルウォー', 'キャプテン・アメリカ': 'キャプテンアメリカ', '戦いで': 'たたかいで', '街': 'まち', '大きな被害': 'おおきなひがい', '出た': 'でた', '管理': 'かんり', '世界': 'せかい', '言う': 'いう', '主人公': 'しゅじんこう', '自分の責任': 'じぶんのせきにん', '戦いたい': 'たたかいたい', '国の': 'くにの', '反対': 'はんたい', '国際会議': 'こくさいかいぎ', '空気': 'くうき', '仲間': 'なかま', '2つに割れていく': 'ふたつにわれていく', '相手': 'あいて', '市民': 'しみん', '危険': 'きけん', '悔やむ': 'くやむ', '天才発明家': 'てんさいはつめいか', 'ぶつかり合う': 'ぶつかりあう', '2016年': 'にせんじゅうろくねん', 'アメリカ映画': 'アメリカえいが', '3作目': 'さんさくめ', '新顔': 'しんがお', '続々参戦': 'ぞくぞくさんせん', '丸い盾': 'まるいたて', 'vs': 'たい', '鉄のスーツ': 'てつのスーツ', '意味': 'いみ', '内戦': 'ないせん', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nヒーローたちの戦いで、街に大きな被害が出た。「ヒーローは管理されるべきだ」と世界が言う。主人公は、自分の責任で戦いたいヒーロー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画', 'マーベル'],
  },
});
applyQuizCards({ answer: 'シビル・ウォー<span style="display:block;font-size:64px;margin-top:10px">／キャプテン・アメリカ</span>', info: 'Disney+｜映画・148分', answerSize: 104 });
