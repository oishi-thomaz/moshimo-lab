import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #183 リトル・ダンサー（映画・イギリス・2000年・111分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/ritorudansa（定額制：U-NEXT・Cinefil Wow Plus Amazon Channel。Amazon Video・Apple TV Store はレンタル）で
//   2026/12/03確認。Filmarks 4.2・レビュー55,395件 filmarks.com/movies/2458）
// 確かめた事実（2026/12/03）：
//   ・Filmarks filmarks.com/movies/2458 ：スティーブン・ダルドリー監督のデビュー作となるヒューマン・ドラマ。イギリスの炭鉱町でボクシングを習っていた少年が、
//     練習場の隣で開かれたバレエ教室に魅せられバレエダンサーを目指す、少年の性差を越えた夢を描く。上映日 2001年01月27日・製作国 イギリス・上映時間 111分
//   ・ja.wikipedia.org リトル・ダンサー ：2000年のイギリスの青春ドラマ映画。1984年のイギリス北部の炭鉱町・ダラムを舞台に、1人の少年が当時、女性のためのものとされていたバレエに夢中になり、
//     性差を超えてプロのバレエダンサーを目指す。ストーリー：炭鉱夫である父と兄、軽度の認知症を患う祖母と一緒に暮らしている。母は幼い頃に亡くなっていた。
//     父と兄は炭鉱ストライキに参加していた。父はボクシングの熱烈なファンで、近所のジムにビリーを通わせているが、ビリーは殴り合うというボクシングの特性に馴染むことができなかった。
//     ボクシングジムの隅でバレエ教室が開かれることになり、密かに参加。コーチはビリーにバレエの才能を見いだす。内緒のバレエ教室通いを知った父は激怒し、親子には亀裂が走る
// 構成（ヒント6段）：1 ボクシングジムで、少年はグローブを下ろした・殴り合いが、どうしても好きになれない → 2 母を亡くし、父と兄と祖母の4人ぐらし・父と兄は、炭鉱で働く男たち
//   → 3 不況の炭鉱の町・大人たちは、長いストライキの最中 → 4 先生が、少年の才能に気づいた・でも、内緒の習い事に父は激怒
//   → 5 2000年の、イギリス映画・1984年、北部の炭鉱町が舞台 → 6 決め手：グローブをはずして、つま先で立つ・女の子に混じって、バレエダンサーを目指す
// 結末・オーディションの結果・その後の家族のことは言わない。人物・町の名前は出さない。俳優の顔・ポスター・ロゴ・有名な場面の構図（塀の路地を踊りながら走る・舞台で跳ぶ）は使わない。
//   人は汎用の3D、看板やプラカードは文字のない無地
const S = quizStage({ bg: '#5a6470', floor: '#3a3c40', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(18310);

const BOY = { skin: '#f4d3b5', hair: '#8a5a3a', shirt: '#e8e4dc', pants: '#3a3e4a', scale: 0.82 };
const DAD = { skin: '#e8b98f', hair: '#4a3a2e', shirt: '#4a4a44', pants: '#2a2a2e' };
const BRO = { skin: '#f1c9a5', hair: '#3a2a20', shirt: '#5a4a3a', pants: '#2a2e3a' };
const GRAN = { skin: '#f4d8c0', hair: '#d8d8d4', shirt: '#8a6a8a', pants: '#5a4a5a', long: true, skirt: true };
const TEACH = { skin: '#f1c9a5', hair: '#b86a3a', shirt: '#3a3a44', pants: '#2a2a30', long: true };
const GIRL = (c) => ({ skin: '#f4d3b5', hair: c, shirt: '#f4f4f0', pants: '#f4f4f0', long: true, skirt: true, scale: 0.8 });
const MINERS = [{ skin: '#e8b98f', hair: '#2a2018', shirt: '#3a3a3e', pants: '#2a2a2e' }, { skin: '#f1c9a5', hair: '#6a4a2a', shirt: '#4a4a3a', pants: '#2a2a2e' }, { skin: '#d9a57c', hair: '#1a1a1e', shirt: '#2a3a4a', pants: '#2a2a2e' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function gloves(p) { p.userData.arms.forEach(a => { const g = box(0.2, 0.2, 0.22, mat('#c82a2a')); g.position.y = -0.64; a.add(g); a.userData.glove = g; }); }
function hall(x, wallC, floorC) { const fl = box(14, 0.04, 12, mat(floorC)); fl.position.set(x, 0.03, -3); qs.add(fl); const wl = box(14, 6, 0.2, mat(wallC)); wl.position.set(x, 3, -8.5); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 6, 12, mat(wallC)); sw.position.set(x + s * 7, 3, -3); qs.add(sw); }
  for (let i = 0; i < 4; i++) { const w = box(1.6, 1.4, 0.05, gl('#b8c4cc')); w.position.set(x - 4.5 + i * 3, 4.0, -8.38); qs.add(w); } }

// ---------- 1段目. 古いボクシングジム（x=20）。リングの中で、グローブを下ろす少年。揺れるサンドバッグ ----------
const AX = 20;
hall(AX, '#7a6a5a', '#5a4a3a');
{ const ring = box(5, 0.5, 5, mat('#3a4a6a')); ring.position.set(AX, 0.25, -4.5); qs.add(ring);
  for (const [x, z] of [[-2.4, -2.1], [2.4, -2.1], [-2.4, -6.9], [2.4, -6.9]]) { const p = box(0.14, 1.6, 0.14, mat('#c8c8c8')); p.position.set(AX + x, 1.3, z); qs.add(p); }
  for (let h = 0; h < 3; h++) { const y = 1.0 + h * 0.3; for (const [w, d, x, z] of [[4.8, 0.04, 0, -2.1], [4.8, 0.04, 0, -6.9], [0.04, 4.8, -2.4, -4.5], [0.04, 4.8, 2.4, -4.5]]) { const r = box(w, 0.04, d, mat(['#c83a3a', '#e8e8e8', '#3a5ac8'][h])); r.position.set(AX + x, y, z); qs.add(r); } } }
const BAG1 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.2, 14), mat('#6a2a2a')); b.position.y = -0.9; BAG1.add(b); const c = box(0.02, 0.3, 0.02, mat('#2a2a2a')); c.position.y = -0.15; BAG1.add(c); } BAG1.position.set(AX - 4.2, 3.0, -3.4); qs.add(BAG1);
const BOY1 = person(BOY, AX - 0.5, -4.2, 0.5, 0.5); gloves(BOY1);
const OPP1 = person({ ...BRO, scale: 0.85 }, AX + 0.8, -5.0, -2.4, 0.5); gloves(OPP1);
const COACH1 = person(DAD, AX + 3.2, -2.0, -0.8);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tGlove = tag('ボクシングジムで、少年はグローブを下ろした', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tGlove);
const tHate = tag('殴り合いが、どうしても好きになれない', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tHate);

// ---------- 2段目. 狭い台所（x=80）。食卓を囲む父・兄・祖母・少年。空いた椅子と写真立て ----------
const BX = 80;
{ const fl = box(9, 0.04, 8, mat('#6a5a4a')); fl.position.set(BX, 0.03, -2.5); qs.add(fl); const wl = box(9, 4, 0.2, mat('#c8b89a')); wl.position.set(BX, 2, -6.4); qs.add(wl);
  const sw = box(0.2, 4, 8, mat('#baa88a')); sw.position.set(BX - 4.5, 2, -2.5); qs.add(sw); const sw2 = box(0.2, 4, 8, mat('#baa88a')); sw2.position.set(BX + 4.5, 2, -2.5); qs.add(sw2);
  const tb = box(2.4, 0.1, 1.4, mat('#8a6a4a')); tb.position.set(BX, 0.8, -3.6); qs.add(tb); for (const [x, z] of [[-1.1, -3.0], [1.1, -3.0], [-1.1, -4.2], [1.1, -4.2]]) { const l = box(0.08, 0.8, 0.08, mat('#6a4a30')); l.position.set(BX + x, 0.4, z); qs.add(l); }
  const shelf = box(1.8, 0.08, 0.4, mat('#7a5a3a')); shelf.position.set(BX + 2.2, 1.8, -6.1); qs.add(shelf); const win = box(1.4, 1.1, 0.05, gl('#a8b4bc')); win.position.set(BX - 1.8, 2.3, -6.28); qs.add(win);
  for (let i = 0; i < 4; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.12, 10), mat('#e8e4dc')); cup.position.set(BX - 0.8 + i * 0.5, 0.91, -3.6 + (i % 2 ? 0.3 : -0.3)); qs.add(cup); } }
const FAM2 = [person(DAD, BX - 1.4, -3.6, Math.PI / 2), person(BRO, BX - 0.3, -4.6, 0), person(GRAN, BX + 1.4, -3.6, -Math.PI / 2), person(BOY, BX - 0.3, -2.5, Math.PI)];
FAM2.forEach((p, i) => { sit(p, i === 3 ? -0.3 : -0.4); p.userData.arms.forEach(a => a.rotation.x = -1.2); });
const CHAIR2 = new THREE.Group(); { const s = box(0.5, 0.06, 0.5, mat('#7a5a3a')); s.position.y = 0.48; CHAIR2.add(s); const b = box(0.5, 0.6, 0.06, mat('#7a5a3a')); b.position.set(0, 0.8, -0.24); CHAIR2.add(b); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const l = box(0.05, 0.48, 0.05, mat('#6a4a30')); l.position.set(x, 0.24, z); CHAIR2.add(l); } }
CHAIR2.position.set(BX + 0.8, 0, -2.5); CHAIR2.rotation.y = Math.PI; qs.add(CHAIR2);
const PHOTO2 = new THREE.Group(); { const f = box(0.36, 0.46, 0.04, mat('#d8c8a0')); PHOTO2.add(f); const pic = box(0.28, 0.36, 0.01, mat('#8a9aa8')); pic.position.z = 0.025; PHOTO2.add(pic); const h = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), mat('#5a4a3a')); h.position.set(0, 0.05, 0.035); PHOTO2.add(h); } PHOTO2.position.set(BX + 2.2, 2.08, -6.0); qs.add(PHOTO2);
const tMom = tag('母を亡くし、父と兄と祖母の4人ぐらし', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMom);
const tMine = tag('父と兄は、炭鉱で働く男たち', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tMine);

// ---------- 3段目. 灰色の空の炭鉱町（x=140）。並ぶレンガの長屋、奥にやぐらの車輪 → 無地のプラカードを持って並ぶ男たち ----------
const CX = 140;
{ const fl = box(40, 0.04, 40, mat('#4a4a4c')); fl.position.set(CX, 0.02, -10); qs.add(fl); const sky = new THREE.Mesh(new THREE.PlaneGeometry(56, 40), new THREE.MeshBasicMaterial({ color: '#8a9098', fog: false })); sky.position.set(CX, 16, -60); qs.add(sky);
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const h = box(2.4, 3.2, 4, mat(i % 2 ? '#7a4a3a' : '#8a5440')); h.position.set(CX + s * 6, 1.6, 2 - i * 4.2); qs.add(h); const rf = box(2.6, 0.3, 4.2, mat('#3a3a40')); rf.position.set(CX + s * 6, 3.3, 2 - i * 4.2); qs.add(rf);
    const ch = box(0.4, 0.8, 0.4, mat('#6a3a2a')); ch.position.set(CX + s * 6, 3.8, 2.8 - i * 4.2); qs.add(ch); const dr = box(0.05, 1.4, 0.7, mat('#2a3a4a')); dr.position.set(CX + s * 4.78, 0.7, 2 - i * 4.2); qs.add(dr); } }
const TOWER3 = new THREE.Group(); { const m = mat('#3a3a3e'); for (const s of [-1, 1]) { const l = box(0.3, 12, 0.3, m); l.position.set(s * 1.4, 6, 0); l.rotation.z = s * 0.1; TOWER3.add(l); } const top = box(3.4, 0.3, 0.6, m); top.position.y = 11.6; TOWER3.add(top); } TOWER3.position.set(CX, 0, -34); qs.add(TOWER3);
const WHEEL3 = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 6, 24), mat('#2a2a2e')); WHEEL3.position.set(CX, 12.6, -34); qs.add(WHEEL3);
const PICK3 = []; for (let i = 0; i < 6; i++) { const p = person(MINERS[i % 3], CX - 2.5 + i * 1.0, -6 - (i % 2) * 0.6, 0); p.userData.arms[1].rotation.x = -2.8; const sg = box(0.7, 0.5, 0.04, mat(['#e8e4d8', '#e8d070', '#e8e4d8'][i % 3])); sg.position.set(0.32, 2.75, 0.1); p.add(sg); PICK3.push(p); }
const tTown = tag('不況の炭鉱の町', { size: 52, w: 640, bg: '#14161c', sx: 1.6 }); qs.add(tTown);
const tStrike = tag('大人たちは、長いストライキの最中', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tStrike);

// ---------- 4段目. ジムの隅の明るい部屋（x=200）。手をたたく先生と少年 → 戸口で腕を振り上げる父 ----------
const DX = 200;
hall(DX, '#b8a890', '#8a7458');
const PIANO4 = box(1.4, 1.1, 0.6, mat('#2a1e1a')); PIANO4.position.set(DX - 4.6, 0.55, -7.6); qs.add(PIANO4);
const TEACH4 = person(TEACH, DX - 1.6, -5, 0.4);
const BOY4 = person(BOY, DX + 0.6, -4.4, -0.6);
const KIDS4 = ['#2a2018', '#c8a060', '#6a3a2a'].map((c, i) => person(GIRL(c), DX - 4.2 + i * 0.9, -6.8, 0.3));
const DOOR4 = box(1.4, 2.6, 0.1, gl('#e8e0c8')); DOOR4.position.set(DX + 4.6, 1.3, -8.35); qs.add(DOOR4);
const DAD4 = person(DAD, DX + 4.6, -7.9, Math.PI + 0.6);
const tTalent = tag('先生が、少年の才能に気づいた', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tTalent);
const tAngry = tag('でも、内緒の習い事に父は激怒', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tAngry);

// ---------- 5段目. 夕暮れの映写室（x=260）。回るフィルムのリールと、光の帯、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2220')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#1e1816')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  const pj = box(1.0, 0.7, 1.6, mat('#3a3a40')); pj.position.set(EX - 2.4, 1.35, -2.6); qs.add(pj); const st = box(0.8, 1.0, 1.0, mat('#2a2a30')); st.position.set(EX - 2.4, 0.5, -2.6); qs.add(st); }
const REELS5 = [-0.5, 0.5].map(dz => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 20), mat('#8a8a90')); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI / 2; r.position.set(EX - 2.4, 2.25, -2.6 + dz); qs.add(r); return r; });
const BEAM5 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); BEAM5.rotation.z = Math.PI / 2; BEAM5.position.set(EX + 0.6, 1.5, -2.6); qs.add(BEAM5);
const DUST5 = []; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 4, 3), gl('#fff4d8')); qs.add(d); DUST5.push(d); }
const N00 = tag('2000', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N00);
const N84 = tag('1984', { size: 110, w: 420, h: 170, bg: '#5a6a8a', color: '#ffffff', sx: 1.4 }); qs.add(N84);
const t2000 = tag('2000年の、イギリス映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2000);
const t1984 = tag('1984年、北部の炭鉱町が舞台', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(t1984);

// ---------- 6段目. ジムの床（x=320）。床に置かれた赤いグローブ → つま先立ちで両腕を上げる少年、後ろに白い服の女の子たち ----------
const FX = 320;
hall(FX, '#9a8a74', '#7a6448');
const GLOVES6 = [-1, 1].map(s => { const g = box(0.24, 0.2, 0.3, mat('#c82a2a')); g.position.set(FX - 0.6 + s * 0.2, 0.13, -2.6); g.rotation.y = s * 0.4; qs.add(g); return g; });
const BOY6 = person(BOY, FX, -4.2, 0);
const KIDS6 = ['#2a2018', '#c8a060', '#6a3a2a', '#3a2a20'].map((c, i) => person(GIRL(c), FX - 2.2 + i * 1.4 + (i > 1 ? 0.6 : 0), -6.4, 0));
const BARRE6 = box(6, 0.06, 0.06, mat('#c8b08a')); BARRE6.position.set(FX, 1.0, -8.2); qs.add(BARRE6);
const L6 = new THREE.PointLight('#fff0d0', 2.2, 9); L6.position.set(FX, 3.6, -3); qs.add(L6);
const tToe = tag('グローブをはずして、つま先で立つ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tToe);
const tBallet = tag('女の子に混じって、バレエダンサーを目指す', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tBallet);

// ---------- shots ----------
const ALL = [tGlove, tHate, tMom, tMine, tTown, tStrike, tTalent, tAngry, t2000, t1984, tToe, tBallet, Q1, N00, N84];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotGym(t, quiz = 0) { // 1段目 0〜9：ボクシングジムで、少年はグローブを下ろした。殴り合いが、どうしても好きになれない（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 1.0;
  const k = quiz ? 6 : t; const down = k > 3.6;
  BAG1.rotation.z = Math.sin(k * 2.2) * 0.25;
  const jab = Math.max(0, Math.sin(k * 5)) * (down ? 0.3 : 1);
  OPP1.userData.arms[0].rotation.x = -1.4 - jab * 0.2; OPP1.userData.arms[1].rotation.x = -1.4 + (jab > 0.6 ? -0.3 : 0.3);
  BOY1.userData.arms.forEach(a => a.rotation.x = down ? lerp(-1.4, -0.1, ease(clamp((k - 3.6) / 0.8))) : -1.4 + Math.sin(k * 6) * 0.08);
  BOY1.userData.head.rotation.x = down ? 0.35 : 0; BOY1.position.x = AX - 0.5 - (down ? 0 : jab * 0.08);
  COACH1.userData.arms[1].rotation.x = down ? -2.4 : -0.3;
  const u = ease(clamp(t / 9));
  if (quiz) look(AX - 2.6, 2.0, 0.6, AX, 1.3, -4.6, 56);
  else if (!down) look(AX + lerp(-2.8, -2.4, u), lerp(2.0, 1.9, u), lerp(0.6, 0.2, u), AX, 1.3, -4.6, 56);
  else { const v = ease(clamp((t - 3.6) / 5.4)); look(AX + lerp(-2.4, -2.2, v), lerp(1.7, 1.6, v), lerp(-1.4, -1.9, v), AX - 0.3, 1.1, -4.4, 54); }
  Q1.position.set(AX - 0.4, 2.7, -4.2); Q1.userData.pop(0);
  pin(tGlove, 1.05); pin(tHate, 1.05);
  if (!quiz) { tGlove.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tGlove.visible = false; tHate.userData.pop((t - 4.8) / 0.35); }
  return qs;
}
function shotKitchen(t) { // 2段目 9〜17：母を亡くし、父と兄と祖母の4人ぐらし。父と兄は、炭鉱で働く男たち
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
  FAM2.forEach((p, i) => p.userData.arms[0].rotation.x = -1.2 + Math.sin(t * 2 + i) * 0.15);
  const u = ease(t / 4.3);
  if (t < 4.3) look(BX + lerp(2.6, 2.2, u), lerp(2.4, 2.3, u), lerp(0.8, 0.4, u), BX, 1.0, -3.8, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.6, 0.8, v), lerp(1.7, 1.8, v), lerp(-3.6, -4.0, v), BX + 2.2, 1.9, -6.0, 50); }
  pin(tMom, 1.05); pin(tMine, 1.05);
  tMom.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMom.visible = false; tMine.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25：不況の炭鉱の町。大人たちは、長いストライキの最中
  base(); S.aim(CX, -8); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.5;
  WHEEL3.rotation.z = t * 0.3;
  PICK3.forEach((p, i) => { p.userData.arms[1].rotation.x = -2.8 + Math.sin(t * 2 + i) * 0.1; p.visible = t > 4.0; });
  const u = ease(t / 4.3);
  if (t < 4.3) look(CX + lerp(-1.0, -0.6, u), lerp(1.7, 1.9, u), lerp(4.0, 2.6, u), CX, 4.0, -30, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.6, 0.2, v), lerp(1.9, 2.0, v), lerp(-1.0, -1.6, v), CX, 1.7, -6.2, 60); }
  pin(tTown, 1.05); pin(tStrike, 1.05);
  tTown.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTown.visible = false; tStrike.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTalent(t) { // 4段目 25〜33：先生が、少年の才能に気づいた。でも、内緒の習い事に父は激怒
  base(); S.aim(DX, -5); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
  const dad = t > 4.3;
  TEACH4.userData.arms.forEach((a, i) => { a.rotation.x = -1.2; a.rotation.z = (i ? -1 : 1) * (0.25 + Math.abs(Math.sin(t * 7)) * 0.25); });
  BOY4.userData.arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * (dad ? 0.1 : 1.2 + Math.sin(t * 2) * 0.1));
  BOY4.rotation.y = dad ? 1.2 : -0.6 + Math.sin(t * 1.2) * 0.4;
  DAD4.visible = dad; DAD4.userData.arms[1].rotation.x = -2.6 + Math.sin(t * 6) * 0.25; DAD4.userData.arms[0].rotation.x = -0.4;
  const u = ease(t / 4.3);
  if (!dad) look(DX + lerp(-1.0, -0.6, u), lerp(1.8, 1.7, u), lerp(0.6, 0.0, u), DX - 0.5, 1.1, -5, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(0.8, 1.2, v), lerp(1.6, 1.7, v), lerp(-2.0, -2.6, v), DX + 3.6, 1.4, -7.6, 58); }
  pin(tTalent, 1.05); pin(tAngry, 1.05);
  tTalent.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTalent.visible = false; tAngry.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2000年の、イギリス映画。1984年、北部の炭鉱町が舞台
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#04030a');
  REELS5.forEach(r => r.rotation.y = t * 2);
  DUST5.forEach((d, i) => { const u = ((t * 0.3 + i * 0.13) % 1); d.position.set(EX - 1.6 + u * 4.4, 1.5 + Math.sin(i * 2.1) * 0.6 * u, -2.6 + Math.cos(i * 1.7) * 0.6 * u); });
  const late = t > 4.3;
  N00.position.set(EX + 1.2, 2.2, -3.4); N00.userData.pop((t - 0.9) / 0.3); if (late) N00.visible = false;
  N84.position.set(EX + 1.2, 2.2, -3.4); N84.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.4, 0.4, u), lerp(2.0, 1.9, u), lerp(2.6, 2.0, u), EX, 1.8, -3.0, 60);
  pin(t2000, 1.05); pin(t1984, 1.05);
  t2000.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2000.visible = false; t1984.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotToe(t) { // 6段目 42〜49（決め手）：グローブをはずして、つま先で立つ。女の子に混じって、バレエダンサーを目指す
  base(); S.aim(FX, -4); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
  const rise = ease(clamp((t - 1.2) / 1.0));
  BOY6.position.y = rise * 0.12; BOY6.userData.legs.forEach(l => l.rotation.x = 0); BOY6.userData.legs[1].rotation.z = 0;
  BOY6.userData.arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? -1 : 1) * lerp(0.1, 2.7, rise); });
  BOY6.rotation.y = t > 3.4 ? Math.sin((t - 3.4) * 1.5) * 0.35 : 0;
  KIDS6.forEach((p, i) => { p.userData.arms.forEach((a, j) => a.rotation.z = (j ? -1 : 1) * (t > 3.4 ? 2.6 : 0.6)); p.position.y = t > 3.4 ? 0.1 : 0; p.visible = t > 3.4; });
  if (t < 3.4) { const u = ease(t / 3.4); look(FX + lerp(0.5, 0.3, u), lerp(1.1, 1.3, u), lerp(-0.2, -0.6, u), FX - 0.1, lerp(0.7, 1.0, u), -4.2, 58); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(1.8, 1.2, v), lerp(1.7, 1.8, v), lerp(0.6, 0.0, v), FX, 1.0, -5.2, 58); }
  pin(tToe, 1.05); pin(tBallet, 1.05);
  if (t < 3.4) tToe.userData.pop((t - 0.3) / 0.35); else tBallet.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（ジムに戻る）
  shotGym(6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotGym(t, 0) },
  { a: 9, b: 17, f: shotKitchen },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotTalent },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotToe },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, 'ボクシングジムで、<br>少年はグローブを下ろした。'],
  [5.0, 9.0, '殴り合いが、<br>どうしても好きになれない。'],
  [9.2, 13.2, '母を亡くし、<br>父と兄と祖母の4人ぐらし。'],
  [13.2, 17.0, '父と兄は、<br>炭鉱で働く男たち。'],
  [17.2, 21.0, '不況の、<br>炭鉱の町。'],
  [21.0, 25.0, '大人たちは、<br>長いストライキの最中。'],
  [25.2, 29.0, '先生が、<br>少年の才能に気づいた。'],
  [29.0, 33.0, 'でも、内緒の習い事に<br>父は激怒。'],
  [33.2, 37.4, '2000年の、<br>イギリス映画。'],
  [37.4, 41.8, '1984年、<br>北部の炭鉱町が舞台。'],
  [42.2, 45.6, 'グローブをはずして、<br>つま先で立つ。'],
  [45.6, 49.0, '女の子に混じって、<br>バレエダンサーを目指す。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>リトル・ダンサー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q183', v2: true, answer: 'リトル・ダンサー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 18310,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 3.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [3.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [43.4, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'リトル・ダンサー': 'リトル・ダンサー', 'ボクシングジム': 'ボクシングジム', '少年': 'しょうねん', 'グローブ': 'グローブ', '下ろした': 'おろした', '殴り合い': 'なぐりあい', '好きになれない': 'すきになれない', '母を亡くし': 'ははをなくし', '父と兄と祖母': 'ちちとあにとそぼ', '4人ぐらし': 'よにんぐらし', '父と兄': 'ちちとあに', '炭鉱で働く男': 'たんこうではたらくおとこ', '不況': 'ふきょう', '炭鉱の町': 'たんこうのまち', '大人': 'おとな', '長い': 'ながい', '最中': 'さいちゅう', '先生': 'せんせい', '才能': 'さいのう', '気づいた': 'きづいた', '内緒の習い事': 'ないしょのならいごと', '父は激怒': 'ちちはげきど', '2000年': 'にせんねん', 'イギリス映画': 'イギリスえいが', '1984年': 'せんきゅうひゃくはちじゅうよねん', '北部の炭鉱町': 'ほくぶのたんこうまち', '舞台': 'ぶたい', 'つま先で立つ': 'つまさきでたつ', '女の子に混じって': 'おんなのこにまじって', '目指す': 'めざす', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nボクシングジムで、少年はグローブを下ろした。殴り合いが、どうしても好きになれない。母を亡くし、父と兄と祖母の4人ぐらし。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', '映画好き', '名作映画', '洋画'],
  },
});
applyQuizCards({ answer: 'リトル・ダンサー', info: 'U-NEXT｜イギリス映画・111分', answerSize: 104 });
