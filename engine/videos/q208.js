import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #208 ズートピア２（アニメ映画・アメリカ・2025年・108分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/zootopia-2（定額：Disney Plus）と Filmarks の作品ページの配信欄（ディズニープラス 見放題）で2026/12/08確認。
//   Filmarks 4.1・レビュー123,295件 filmarks.com/movies/118138（日本の上映日 2025年12月5日・アメリカ・108分））
// 確かめた事実（2026/12/08）：
//   ・JustWatch の作品紹介（配給の紹介文）：ズートピアに現れた謎の爬虫類。哺乳類の楽園は大混乱に陥り、ジュディ・ホップスとニック・ワイルドの刑事コンビは、
//     その爬虫類を追う曲がりくねった捜査の道を辿ることになる
//   ・eiga.com eiga.com/movie/103173/ ：『ズートピア』の続編。前向きで夢をあきらめないウサギのジュディと、皮肉屋だが頼れるキツネのニックが再びバディを組む。
//     街に突如現れた指名手配のヘビを追って潜入捜査を行い、ズートピアの暗い過去にまつわる大きな謎に迫る中で、2人の絆が試される。製作 2025年・アメリカ・108分
//   ・animeanime.jp/article/2025/12/24/94692.html ：警察官となった2人が、指名手配中のヘビを追って街の新しいエリアに潜入捜査する
//   ・前作『ズートピア』は日本公開 2016年4月23日（Filmarks filmarks.com/movies/60103 の上映日。q027）。9年ぶりの続編
// 構成（ヒント6段）：1 平和な街に、謎のヘビが現れた・街じゅうが、大混乱 → 2 追いかけるのは、警察官のコンビ・まじめな相棒と、皮肉屋の相棒
//   → 3 見たことのない地区へ、潜入捜査・この街には、隠された過去がある → 4 捜査を進めるほど、すれ違うふたり・ふたりの絆が、試される
//   → 5 2025年の、アメリカのアニメ映画・大ヒット作の、9年ぶりの続編 → 6 決め手：動物たちが、人間みたいに暮らす街・ウサギとキツネの、警察官コンビ
// 謎の中身・ヘビの正体や目的・結末・新しい登場キャラクターは言わない。キャラクター名は出さない。映画の絵・キャラクターのデザイン・ポスター・ロゴ・有名な場面の構図は使わない。
// 1〜5段目の人は汎用の3D の人、6段目の動物は箱を組んだだけの汎用の形
const S = quizStage({ bg: '#9ac8ec', floor: '#8a9a8a', fogNear: 40, fogFar: 160 });
const qs = S.scene;
const R = rng(20810);

const COP_A = { skin: '#f4d3b5', hair: '#6b4a33', shirt: '#2a4a8a', pants: '#1f2a4a', long: true, scale: 0.85 };
const COP_B = { skin: '#e8b98f', hair: '#c86a2a', shirt: '#3f8f6b', pants: '#3b3f4a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function cap(p, c = '#1f2a4a') { const k = box(0.44, 0.1, 0.46, mat(c)); k.position.set(0, 0.52, 0.02); p.userData.head.add(k); const b = box(0.44, 0.03, 0.16, mat(c)); b.position.set(0, 0.47, 0.28); p.userData.head.add(b); }
// 汎用のヘビ（緑の球をつないだもの）
function snake(n = 16, r = 0.16, color = '#4a9a4a') { const g = new THREE.Group(); const segs = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * (1 - i / n * 0.5), 12, 10), mat(i % 3 ? color : '#3a7a3a')); g.add(s); segs.push(s); }
  for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 8, 6), gl('#f4e040')); e.position.set(k * r * 0.45, r * 0.5, r * 0.75); segs[0].add(e); }
  g.userData.update = (t, sp = 1) => segs.forEach((s, i) => s.position.set(Math.sin(t * 3 * sp - i * 0.55) * 0.35, r * 0.9, -i * r * 1.3));
  return g; }
function city(cx, cz, n, rows = 2) { for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const h = 4 + R() * 12; const b = box(3 + R() * 2, h, 3, mat(['#e8d8c0', '#c8e0f0', '#f0c8b0', '#d8e8c8', '#e0d0f0'][Math.floor(R() * 5)])); b.position.set(cx - n * 2.3 + i * 4.6, h / 2, cz - r * 8); qs.add(b);
  for (let k = 0; k < Math.floor(h / 2.2); k++) { const w = box(2.2, 0.5, 0.04, gl('#5a7aa0')); w.position.set(b.position.x, 1.4 + k * 2.0, cz - r * 8 + 1.52); qs.add(w); } } }

// ---------- 1段目. 昼の広場（x=20）。噴水のある広場の真ん中に緑のヘビ。人々が逃げまどう ----------
const AX = 20;
{ const fl = box(30, 0.04, 30, mat('#d8d0c0')); fl.position.set(AX, 0.03, -8); qs.add(fl); city(AX, -18, 7);
  const fn = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.6, 24), mat('#c8c4bc')); fn.position.set(AX - 3.5, 0.3, -10); qs.add(fn);
  const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.1, 24), gl('#7ac0e8')); wt.position.set(AX - 3.5, 0.6, -10); qs.add(wt); }
const SN1 = snake(); SN1.position.set(AX, 0, -6); qs.add(SN1);
const CROWD1 = []; for (let i = 0; i < 9; i++) { const a = Math.PI * 0.75 + i / 8 * Math.PI * 1.5; const p = person({ skin: ['#f1c9a5', '#e8b98f', '#d9a57c', '#f5d3b5'][i % 4], hair: ['#1d1a19', '#4a3426', '#6b4a33'][i % 3], shirt: ['#e05a4f', '#f2c14e', '#8e6bbf', '#4fa3d1', '#d97a3a', '#c94f7c'][i % 6], pants: '#3b3f4a', long: i % 2 === 0, skirt: i % 4 === 0 }, AX + Math.cos(a) * 2.6, -6 + Math.sin(a) * 2.6, 0); p.userData.a = a; CROWD1.push(p); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(Q1);
const tSnake = tag('平和な街に、謎のヘビが現れた', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSnake);
const tPanic = tag('街じゅうが、大混乱', { size: 50, w: 760, bg: '#e24050', sx: 1.75 }); qs.add(tPanic);

// ---------- 2段目. 大通り（x=80）。警察官のコンビが走って追いかける。小柄でまじめな方と、背の高い皮肉屋 ----------
const BX = 80;
{ const fl = box(14, 0.04, 60, mat('#6a6e76')); fl.position.set(BX, 0.03, -20); qs.add(fl);
  for (let i = 0; i < 8; i++) { const ln = box(0.2, 0.02, 2, gl('#f4f0e0')); ln.position.set(BX, 0.06, -2 - i * 6); qs.add(ln); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const h = 5 + R() * 10; const b = box(4, h, 5, mat(['#e8d8c0', '#c8e0f0', '#f0c8b0', '#d8e8c8'][i % 4])); b.position.set(BX + s * 9, h / 2, -2 - i * 6.5); qs.add(b); } }
const A2 = person(COP_A, BX - 0.6, -4, Math.PI); cap(A2);
const B2 = person(COP_B, BX + 0.6, -4, Math.PI); cap(B2, '#2a3a2a');
const SN2 = snake(); SN2.position.set(BX, 0, -14); SN2.rotation.y = Math.PI; qs.add(SN2);
const tDuo = tag('追いかけるのは、警察官のコンビ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDuo);
const tPair = tag('まじめな相棒と、皮肉屋の相棒', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tPair);

// ---------- 3段目. 薄暗い知らない地区（x=140）。霧の路地、緑の光。ふたりが身をかがめて進む → 古い壁に、はがれかけた紙 ----------
const CX = 140;
{ const fl = box(12, 0.04, 30, mat('#3a4038')); fl.position.set(CX, 0.03, -10); qs.add(fl);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const h = 4 + R() * 4; const b = box(3, h, 4.5, mat(['#4a5a48', '#3a4a40', '#5a5a4a'][i % 3])); b.position.set(CX + s * 3.6, h / 2, -2 - i * 5); qs.add(b);
    const lt = box(0.05, 0.6, 0.8, gl('#8af08a')); lt.position.set(CX + s * 2.08, 2.2, -2 - i * 5); qs.add(lt); } }
const A3 = person(COP_A, CX - 0.4, -4, Math.PI); cap(A3);
const B3 = person(COP_B, CX + 0.4, -4.6, Math.PI); cap(B3, '#2a3a2a');
const MIST3 = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1.2 + R(), 10, 8), gl('#b8d0b8', 0.12)); m.position.set(CX + (R() - 0.5) * 4, 0.4, -6 - i * 2); qs.add(m); MIST3.push(m); }
const PAPER3 = box(1.0, 1.3, 0.02, mat('#d8c8a0')); PAPER3.position.set(CX + 2.07, 1.6, -9); PAPER3.rotation.y = -Math.PI / 2; qs.add(PAPER3);
const QP3 = tag('？', { size: 90, w: 140, h: 140, bg: '#3a2a1a', color: '#e6b450', sx: 0.36 }); qs.add(QP3);
const LIGHT3 = new THREE.PointLight('#8af08a', 2.0, 10); LIGHT3.position.set(CX, 3, -6); qs.add(LIGHT3);
const tUnder = tag('見たことのない地区へ、潜入捜査', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tUnder);
const tPast = tag('この街には、隠された過去がある', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tPast);

// ---------- 4段目. 夜の屋上（x=200）。背中合わせのふたり → 少し離れて、別々の方を向く ----------
const DX = 200;
{ const fl = box(10, 0.04, 10, mat('#5a5e68')); fl.position.set(DX, 0.03, -4); qs.add(fl); city(DX, -16, 6, 2);
  const fence = box(10, 0.8, 0.06, mat('#8a8e98')); fence.position.set(DX, 0.4, -8.9); qs.add(fence); }
const A4 = person(COP_A, DX - 0.3, -4.5, -0.4); cap(A4);
const B4 = person(COP_B, DX + 0.3, -4.5, 0.4); cap(B4, '#2a3a2a');
const MOON4 = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4f0d8', fog: false })); MOON4.position.set(DX + 4, 12, -40); qs.add(MOON4);
const tApart = tag('捜査を進めるほど、すれ違うふたり', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tApart);
const tBond = tag('ふたりの絆が、試される', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tBond);

// ---------- 5段目. 夜の映画館（x=260）。スクリーンに年号 → 2つのカチンコ、間に「9年」 ----------
const EX = 260;
{ const fl = box(14, 0.04, 14, mat('#2a1e24')); fl.position.set(EX, 0.03, -4); qs.add(fl);
  const scr = box(8, 4.4, 0.1, gl('#d8dce4')); scr.position.set(EX, 3.4, -10); qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const st = box(0.6, 0.8, 0.6, mat('#7a2a34')); st.position.set(EX - 3.5 + c * 1.0, 0.4, -3 + r * 1.3); qs.add(st); } }
function clap(x) { const g = new THREE.Group(); const b = box(1.0, 0.7, 0.06, mat('#1a1a1e')); g.add(b); const top = box(1.0, 0.16, 0.07, mat('#f4f4f4')); top.position.y = 0.44; top.rotation.z = 0.2; g.add(top);
  for (let i = 0; i < 4; i++) { const st = box(0.1, 0.17, 0.08, mat('#1a1a1e')); st.position.set(-0.36 + i * 0.24, 0.45 + (-0.36 + i * 0.24) * 0.2, 0.01); st.rotation.z = 0.6; g.add(st); }
  g.position.set(x, 3.2, -9.4); qs.add(g); return g; }
const CL5 = [clap(EX - 2.4), clap(EX + 2.4)];
const N25 = tag('2025', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 2.6 }); qs.add(N25);
const Y9 = tag('9年', { size: 110, w: 300, h: 170, bg: '#e24050', sx: 1.6 }); qs.add(Y9);
const t2025 = tag('2025年の、アメリカのアニメ映画', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(t2025);
const tSeq = tag('大ヒット作の、9年ぶりの続編', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tSeq);

// ---------- 6段目. 決め手（x=320）。大きさのばらばらな建物の街。箱を組んだウサギとキツネが警察の帽子で並ぶ。まわりにも動物たち ----------
const FX = 320;
{ const fl = box(30, 0.04, 30, mat('#d8d0c0')); fl.position.set(FX, 0.03, -8); qs.add(fl);
  for (let i = 0; i < 10; i++) { const h = [1.2, 9, 3, 14, 0.8, 6, 18, 2, 11, 4][i]; const w = h < 2 ? 0.8 : 3; const b = box(w, h, w, mat(['#e8d8c0', '#c8e0f0', '#f0c8b0', '#d8e8c8', '#e0d0f0'][i % 5])); b.position.set(FX - 12 + i * 2.7, h / 2, -14 - (i % 2) * 3); qs.add(b); } }
function animal({ body, ears, earLen = 0.5, tail = 0, nose = '#2a2a2a', s = 1 }) { const g = new THREE.Group();
  const bd = box(0.5, 0.7, 0.4, mat(body)); bd.position.y = 0.75; g.add(bd); for (const k of [-1, 1]) { const lg = box(0.16, 0.42, 0.18, mat(body)); lg.position.set(k * 0.13, 0.21, 0); g.add(lg); }
  const hd = box(0.46, 0.42, 0.42, mat(body)); hd.position.y = 1.32; g.add(hd); const sn = box(0.18, 0.14, 0.16, mat(body)); sn.position.set(0, 1.24, 0.27); g.add(sn); const ns = box(0.08, 0.06, 0.04, mat(nose)); ns.position.set(0, 1.28, 0.36); g.add(ns);
  for (const k of [-1, 1]) { const e = box(0.06, 0.08, 0.02, mat('#14161c')); e.position.set(k * 0.11, 1.38, 0.215); g.add(e); const ea = box(0.12, earLen, 0.06, mat(ears)); ea.position.set(k * 0.14, 1.53 + earLen / 2, 0); ea.rotation.z = -k * (tail ? 0.25 : 0.06); g.add(ea); }
  if (tail) { const tl = box(0.2, 0.2, 0.7, mat(body)); tl.position.set(0, 0.6, -0.5); tl.rotation.x = 0.5; g.add(tl); const tp = box(0.2, 0.2, 0.2, mat('#f4f0e8')); tp.position.set(0, 0.42, -0.82); g.add(tp); }
  const hat = box(0.5, 0.1, 0.48, mat('#1f2a4a')); hat.position.y = 1.58; g.add(hat);
  g.scale.setScalar(s); qs.add(g); return g; }
const BUN6 = animal({ body: '#b8b4b0', ears: '#d8b8b8', earLen: 0.62, s: 0.9 }); BUN6.position.set(FX - 0.55, 0, -4);
const FOX6 = animal({ body: '#d86a2a', ears: '#d86a2a', earLen: 0.3, tail: 1, s: 1.25 }); FOX6.position.set(FX + 0.6, 0, -4);
const ZOO6 = [{ body: '#8a6a4a', ears: '#8a6a4a', earLen: 0.2, s: 2.6, x: -4.2, z: -9 }, { body: '#e8d8a0', ears: '#e8d8a0', earLen: 0.25, s: 2.0, x: 3.8, z: -8.5 }, { body: '#9a9a9a', ears: '#9a9a9a', earLen: 0.4, s: 0.5, x: -1.8, z: -6 }, { body: '#c8a070', ears: '#c8a070', earLen: 0.2, s: 1.6, x: 2.4, z: -10 }]
  .map(o => { const a = animal(o); a.position.set(FX + o.x, 0, o.z); a.children[a.children.length - 1].visible = false; return a; });
const tAnimals = tag('動物たちが、人間みたいに暮らす街', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tAnimals);
const tCops = tag('ウサギとキツネの、警察官コンビ', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tCops);

// ---------- shots ----------
const ALL = [tSnake, tPanic, tDuo, tPair, tUnder, tPast, tApart, tBond, t2025, tSeq, tAnimals, tCops, Q1, QP3, N25, Y9];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; LIGHT3.intensity = 0; }

function shotPlaza(t, quiz = 0) { // 1段目 0〜9：平和な街に、謎のヘビが現れた。街じゅうが、大混乱（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.4;
  const k = quiz ? 3.0 : t;
  SN1.userData.update(k); SN1.rotation.y = Math.sin(k * 0.5) * 0.6;
  const run = clamp((k - 4.6) / 0.4);
  CROWD1.forEach((p, i) => { const a = p.userData.a; const d = 2.6 + run * (k - 4.6) * 1.6; p.position.set(AX + Math.cos(a) * d, 0, -6 + Math.sin(a) * d);
    p.rotation.y = run > 0 ? Math.atan2(Math.cos(a), Math.sin(a)) : Math.atan2(-Math.cos(a), -Math.sin(a)); poseWalk(p, k * 10 + i, run); if (run > 0) p.userData.arms.forEach(ar => ar.rotation.x = -2.6); else p.userData.arms.forEach(ar => ar.rotation.x = 0); });
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(0.9, 0.6, u), lerp(1.9, 1.7, u), lerp(-0.6, -1.4, u), AX, 0.5, -6.8, 56); }
  else { const v = ease(clamp((k - 4.6) / 4.4)); look(AX + lerp(1.0, 1.4, v), lerp(6.0, 7.5, v), lerp(2.6, 3.6, v), AX, 0.2, -7, 56); }
  Q1.position.set(AX, 1.1, -6.4); if (k < 4.6) Q1.userData.pop(1); else Q1.visible = false;
  pin(tSnake, 1.05); pin(tPanic, 1.05);
  if (!quiz) { tSnake.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tSnake.visible = false; tPanic.userData.pop((t - 4.8) / 0.35); }
  return qs;
}
function shotChase(t) { // 2段目 9〜17：追いかけるのは、警察官のコンビ。まじめな相棒と、皮肉屋の相棒
  base(); S.aim(BX, -8); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.4;
  const late = t > 4.3;
  const z = -4 - t * 1.2;
  A2.position.z = z; B2.position.z = z - 0.2; poseWalk(A2, t * 11, 1.2); poseWalk(B2, t * 9, 1.0);
  SN2.position.z = z - 9; SN2.userData.update(t, 1.6);
  if (late) { A2.userData.head.rotation.y = 0.5; B2.userData.head.rotation.y = -0.4; B2.userData.arms[1].rotation.x = -0.4; }
  if (!late) look(BX + 2.6, 1.6, z + 4.2, BX, 1.1, z - 3, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.6, 0.4, v), lerp(1.3, 1.3, v), z - 3.4, BX, 1.2, z, 56); }
  pin(tDuo, 1.05); pin(tPair, 1.05);
  tDuo.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDuo.visible = false; tPair.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDistrict(t) { // 3段目 17〜25：見たことのない地区へ、潜入捜査。この街には、隠された過去がある
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#0a140e'); LIGHT3.intensity = 2.0;
  const late = t > 4.3;
  [A3, B3].forEach((p, i) => { p.position.z = -4 - i * 0.6 - Math.min(t, 4.3) * 0.5; p.userData.legs.forEach(l => l.rotation.x = 0); poseWalk(p, t * 4, late ? 0 : 0.5); p.userData.head.rotation.x = 0.2; });
  MIST3.forEach((m, i) => m.position.x = CX + Math.sin(t * 0.3 + i) * 1.6);
  QP3.position.set(CX + 1.9, 2.5, -9); if (late) QP3.userData.pop((t - 4.8) / 0.3); else QP3.visible = false;
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(0.5, 0.3, u), lerp(1.6, 1.5, u), lerp(-0.2, -1.4, u), CX, 1.2, -8, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(-1.0, -0.9, v), lerp(1.7, 1.7, v), lerp(-7.2, -7.5, v), CX + 2.0, 1.8, -9.2, 56); }
  pin(tUnder, 1.05); pin(tPast, 1.05);
  tUnder.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tUnder.visible = false; tPast.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoof(t) { // 4段目 25〜33：捜査を進めるほど、すれ違うふたり。ふたりの絆が、試される
  base(); S.aim(DX, -4); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.8, '#0a1030');
  const late = t > 4.3;
  const sep = ease(clamp((t - 0.6) / 3));
  A4.position.x = DX - 0.3 - sep * 0.5; B4.position.x = DX + 0.3 + sep * 0.5; A4.rotation.y = Math.PI * 0.75; B4.rotation.y = -Math.PI * 0.75;
  if (late) { A4.rotation.y = 0.4; A4.userData.head.rotation.y = 0.6; B4.userData.head.rotation.y = -0.2; }
  const u = ease(t / 8); look(DX + lerp(0.3, 0.1, u), lerp(1.6, 1.6, u), lerp(-0.6, -1.2, u), DX, 1.3, -4.5, 56);
  pin(tApart, 1.05); pin(tBond, 1.05);
  tApart.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tApart.visible = false; tBond.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2025年の、アメリカのアニメ映画。大ヒット作の、9年ぶりの続編
  base(); S.aim(EX, -5); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.4; S.darken(0.6, '#0a0e1e');
  const late = t > 4.3;
  N25.position.set(EX, 3.5, -9.6); N25.userData.pop((t - 0.9) / 0.3); if (late) N25.visible = false;
  CL5.forEach(c => c.visible = late); Y9.position.set(EX, 3.2, -9.3); if (late) Y9.userData.pop((t - 4.8) / 0.3); else Y9.visible = false;
  const u = ease(t / 9); look(EX + lerp(-0.5, 0.5, u), lerp(2.8, 3.0, u), lerp(-3.0, -4.4, u), EX, 3.4, -9.6, 58);
  pin(t2025, 1.05); pin(tSeq, 1.05);
  t2025.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2025.visible = false; tSeq.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：動物たちが、人間みたいに暮らす街。ウサギとキツネの、警察官コンビ
  base(); S.aim(FX, -6); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.4;
  const late = t > 3.4;
  ZOO6.forEach((a, i) => { a.position.x = FX + [-4.2, 3.8, -1.8, 2.4][i] + Math.sin(t * 0.8 + i) * 0.6; a.rotation.y = Math.sin(t * 0.8 + i) > 0 ? 1.2 : -1.2; });
  BUN6.rotation.y = Math.sin(t * 2) * 0.1; FOX6.rotation.y = -0.2;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(1.2, 0.8, u), lerp(5.0, 4.0, u), lerp(4.0, 3.0, u), FX, 2.0, -8, 60); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.3, 0.1, v), lerp(1.4, 1.3, v), lerp(-1.2, -1.6, v), FX, 1.3, -4, 56); }
  pin(tAnimals, 1.05); pin(tCops, 1.05);
  if (!late) tAnimals.userData.pop((t - 0.3) / 0.35); else tCops.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（広場に戻る）
  shotPlaza(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotPlaza(t, 0) },
  { a: 9, b: 17, f: shotChase },
  { a: 17, b: 25, f: shotDistrict },
  { a: 25, b: 33, f: shotRoof },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '平和な街に、<br>謎のヘビが現れた。'],
  [5.0, 9.0, '街じゅうが、<br>大混乱。'],
  [9.2, 13.2, '追いかけるのは、<br>警察官のコンビ。'],
  [13.2, 17.0, 'まじめな相棒と、<br>皮肉屋の相棒。'],
  [17.2, 21.0, '見たことのない地区へ、<br>潜入捜査。'],
  [21.0, 25.0, 'この街には、<br>隠された過去がある。'],
  [25.2, 29.0, '捜査を進めるほど、<br>すれ違うふたり。'],
  [29.0, 33.0, 'ふたりの絆が、<br>試される。'],
  [33.2, 37.4, '2025年の、<br>アメリカのアニメ映画。'],
  [37.4, 41.8, '大ヒット作の、<br>9年ぶりの続編。'],
  [42.2, 45.6, '動物たちが、<br>人間みたいに暮らす街。'],
  [45.6, 49.0, 'ウサギとキツネの、<br>警察官コンビ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ズートピア2。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q208', v2: true, answer: 'ズートピア２',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 20810,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'skitter', 0.4], [5.0, 'alarm', 0.3], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'drone', 0.3], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ズートピア2': 'ズートピアツー', '平和な街': 'へいわなまち', '謎のヘビ': 'なぞのヘビ', '現れた': 'あらわれた', '街じゅう': 'まちじゅう', '大混乱': 'だいこんらん', '追いかける': 'おいかける', '警察官': 'けいさつかん', '相棒': 'あいぼう', '皮肉屋': 'ひにくや', '見たことのない地区': 'みたことのないちく', '潜入捜査': 'せんにゅうそうさ', 'この街': 'このまち', '隠された過去': 'かくされたかこ', '捜査を進める': 'そうさをすすめる', 'すれ違う': 'すれちがう', '絆': 'きずな', '試される': 'ためされる', '2025年': 'にせんにじゅうごねん', 'アメリカのアニメ映画': 'アメリカのアニメえいが', '大ヒット作': 'だいヒットさく', '9年ぶり': 'きゅうねんぶり', '続編': 'ぞくへん', '動物たち': 'どうぶつたち', '人間みたいに暮らす街': 'にんげんみたいにくらすまち', 'ウサギとキツネ': 'ウサギとキツネ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n平和な街に、謎のヘビが現れた。街じゅうが、大混乱。追いかけるのは、警察官のコンビ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'ディズニー', '映画好き', 'アニメ映画'],
  },
});
applyQuizCards({ answer: 'ズートピア２', info: 'Disney+｜映画・108分', answerSize: 130 });
