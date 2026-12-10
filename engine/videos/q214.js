import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #214 ごめんね青春！（ドラマ・日本・2014年10月12日〜12月21日 TBS系 日曜劇場。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/gomenneqing-chun（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄（Prime Video・U-NEXT・Hulu・Netflix ほか 見放題）で2026/12/10確認。
//   Filmarks 4.2・レビュー31,585件 filmarks.com/dramas/864/1993）
// 確かめた事実（2026/12/10）：
//   ・ja.wikipedia.org ごめんね青春! ：2014年10月12日〜12月21日、TBS系 日曜劇場。脚本 宮藤官九郎、主演 錦戸亮。静岡県三島市の高校が舞台。
//     主人公の教師・原平助の青春時代の罪の告白と赦しをメインテーマに、ギャグと恋愛模様を織り交ぜた学園コメディ。宮藤の前年の大ヒット作『あまちゃん』以後初のドラマ。
//     「地元」に縛られて生きる主人公の教師が勤める仏教系男子校が、近くのカトリック系女子校と合併し共学化することになり、その前の合同の文化祭を成功させるために邁進する。
//     男子校は偏差値44、わずか100メートルの距離で隣接する女子校は偏差値60の進学校。14年前の礼拝堂焼失事件以来、犬猿の仲。
//     合併は決定したが反対の声は根強く、お試しで両校合同の共学クラスを半年間運営する
// 構成（ヒント6段）：1 ある高校の先生には、誰にも言えない秘密がある・14年前、となりの学校で火事があった → 2 主人公は、地元からはなれられない先生・勤めるのは、成績イマイチな男子校
//   → 3 100メートル先には、まじめな女子校・ふたつの学校は、ずっと犬猿の仲 → 4 その2校が、合併することに・お試しで、男女いっしょのクラスが始まる
//   → 5 2014年の、日本のドラマ・あまちゃんの脚本家が書いた、学園コメディ → 6 決め手：男子校は仏教、女子校はカトリック・目標は、合同の文化祭を成功させること
// 秘密の中身・火事の真相・恋の行方・結末は言わない。人物・学校・町の名前は字幕・札・小物に出さない（看板・校章は文字なしの無地）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と学校は汎用の3D
const S = quizStage({ bg: '#1a2232', floor: '#3a3e48', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21410);

const TEACH = { skin: '#f0c8a8', hair: '#1a1410', shirt: '#3a4a6a', pants: '#2a2e3a' };
const BOY = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d3b5'][i % 3], hair: '#1a1410', shirt: '#5a3a7a', pants: '#3a2a4a', scale: 0.95 });
const GIRL = (i) => ({ skin: ['#f4d3b5', '#f0c8a8', '#e8c0a0'][i % 3], hair: ['#1a1410', '#3a2a20'][i % 2], shirt: '#1e2a4a', pants: '#1e2a4a', long: true, skirt: true, scale: 0.92 });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function collar(p) { const c = box(0.3, 0.1, 0.04, mat('#ffffff')); c.position.set(0, 1.44, 0.14); p.add(c); }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function school(x, z, col, roofCol, w = 10) { const g = new THREE.Group(); const b = box(w, 5, 4, mat(col)); b.position.y = 2.5; g.add(b);
  const rf = box(w + 0.4, 0.3, 4.4, mat(roofCol)); rf.position.y = 5.15; g.add(rf);
  for (let r = 0; r < 2; r++) for (let c = 0; c < Math.floor(w / 1.6); c++) { const wn = box(0.9, 0.9, 0.04, gl('#cfe4f4')); wn.position.set(-w / 2 + 1 + c * 1.6, 1.6 + r * 2, 2.02); g.add(wn); }
  const tw = box(1.8, 7, 1.8, mat(col)); tw.position.set(0, 3.5, 0.6); g.add(tw); const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20), mat('#f4f0e6')); ck.rotation.x = Math.PI / 2; ck.position.set(0, 5.8, 1.52); g.add(ck);
  g.position.set(x, 0, z); qs.add(g); return g; }
function desk(x, z) { const t = box(0.7, 0.05, 0.5, mat('#c8a070')); t.position.set(x, 0.7, z); qs.add(t); const l = box(0.6, 0.66, 0.06, mat('#8a8a90')); l.position.set(x, 0.35, z - 0.2); qs.add(l); }

// ---------- 1段目. 夜の職員室（x=20）。ひとり残る先生が古い写真を見つめる → 記憶の中の、オレンジに燃える建物 ----------
const AX = 20;
room(AX, 10, 8, '#d8d0c0', '#8a7a6a', -6);
{ for (let i = 0; i < 3; i++) { const d = box(1.6, 0.06, 0.9, mat('#8a8a94')); d.position.set(AX - 3 + i * 3, 0.76, -3.6); qs.add(d); const l = box(1.5, 0.7, 0.06, mat('#6a6a70')); l.position.set(AX - 3 + i * 3, 0.38, -4.0); qs.add(l); }
  for (let i = 0; i < 3; i++) { const w = box(1.6, 1.6, 0.04, gl('#1a2440')); w.position.set(AX - 3 + i * 3, 2.6, -5.88); qs.add(w); }
  const shelf = box(2.4, 2.2, 0.5, mat('#9a8a70')); shelf.position.set(AX + 3.6, 1.1, -5.5); qs.add(shelf); }
const T1 = person(TEACH, AX, -2.9, Math.PI); sit(T1);
const PHOTO1 = new THREE.Group(); { const fr = box(0.36, 0.28, 0.02, mat('#f4f0e6')); PHOTO1.add(fr); const im = box(0.3, 0.2, 0.01, mat('#8a9a8a')); im.position.z = 0.012; PHOTO1.add(im); } qs.add(PHOTO1);
const DLAMP1 = new THREE.PointLight('#ffe0a0', 3, 5); DLAMP1.position.set(AX - 0.4, 1.6, -3.3); qs.add(DLAMP1);
const FIREX = AX + 30;
{ const g = box(30, 0.04, 20, mat('#2a2a30')); g.position.set(FIREX, 0.02, -6); qs.add(g);
  const b = box(5, 4, 4, mat('#3a3030')); b.position.set(FIREX, 2, -8); qs.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.4, 4), mat('#2a2222')); rf.rotation.y = Math.PI / 4; rf.position.set(FIREX, 5.2, -8); qs.add(rf);
  for (let i = 0; i < 3; i++) { const w = box(0.9, 1.6, 0.04, gl('#ff9a40')); w.position.set(FIREX - 1.6 + i * 1.6, 2.2, -5.98); qs.add(w); } }
const FLAMES1 = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 8), gl(i % 2 ? '#ff8a30' : '#ffc040', 0.85)); f.userData = { x: FIREX - 2.4 + i * 0.6, p: R() * 6 }; qs.add(f); FLAMES1.push(f); }
const FL1 = new THREE.PointLight('#ff8a30', 6, 18); FL1.position.set(FIREX, 4, -4); qs.add(FL1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tSecret = tag('ある高校の先生には、誰にも言えない秘密がある', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tSecret);
const tFire = tag('14年前、となりの学校で火事があった', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tFire);

// ---------- 2段目. 小さな駅のホーム（x=100）。電車が出ていくのを見送る先生 → にぎやかな男子校の教室、紙ひこうき ----------
const BX = 100;
{ const g = box(40, 0.04, 20, mat('#5a6a4a')); g.position.set(BX, 0.02, -6); qs.add(g); const pf = box(16, 0.9, 3, mat('#a8a49c')); pf.position.set(BX, 0.45, -3.5); qs.add(pf);
  const edge = box(16, 0.04, 0.2, mat('#e8d040')); edge.position.set(BX, 0.92, -4.8); qs.add(edge);
  for (const s of [-1, 1]) { const r = box(40, 0.1, 0.1, mat('#6a6a70')); r.position.set(BX, 0.1, -6.2 + s * 0.6); qs.add(r); }
  const rf = box(5, 0.1, 2.4, mat('#7a8a9a')); rf.position.set(BX, 3.4, -3.2); qs.add(rf); for (const s of [-1, 1]) { const pl = box(0.12, 2.5, 0.12, mat('#7a8a9a')); pl.position.set(BX + s * 2.2, 2.15, -2.6); qs.add(pl); }
  const bench = box(1.6, 0.1, 0.5, mat('#4a7aa8')); bench.position.set(BX - 1, 1.35, -2.6); qs.add(bench);
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(5 + R() * 3, 5 + R() * 3, 6), mat(['#5a7a5a', '#6a8a6a', '#4a6a5a'][i % 3])); m.position.set(BX - 18 + i * 9, 2.5, -20); qs.add(m); } }
const TRAIN2 = new THREE.Group(); { for (let i = 0; i < 2; i++) { const c = box(7, 2.6, 2.4, mat('#e8e4dc')); c.position.set(i * 7.3, 1.6, 0); TRAIN2.add(c); const st = box(7, 0.4, 2.42, mat('#3a7a5a')); st.position.set(i * 7.3, 1.0, 0); TRAIN2.add(st);
    for (let k = 0; k < 4; k++) { const w = box(1.0, 0.8, 0.04, gl('#9ab8d0')); w.position.set(i * 7.3 - 2.4 + k * 1.6, 2.2, 1.22); TRAIN2.add(w); } } } qs.add(TRAIN2);
const T2 = person(TEACH, BX - 0.4, -3.4, 0); T2.position.y = 0.9;
const CLX = BX + 30;
room(CLX, 10, 9, '#e8e0cc', '#a08060', -6);
{ const bd = box(4.4, 1.6, 0.06, mat('#2a4a3a')); bd.position.set(CLX, 2.2, -5.86); qs.add(bd); }
const BOYS2 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = CLX - 2.2 + c * 2.2, z = -3.6 + r * 1.8; desk(x, z - 0.4); const p = person(BOY(r * 3 + c), x, z, Math.PI); sit(p, -0.4); p.userData.ph = R() * 6; BOYS2.push(p); }
const PLANES2 = []; for (let i = 0; i < 3; i++) { const pl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 3), mat('#ffffff')); pl.rotation.x = Math.PI / 2; pl.userData.p = i * 0.9; qs.add(pl); PLANES2.push(pl); }
const T2B = person(TEACH, CLX + 2.4, -4.8, -0.5);
const tLocal = tag('主人公は、地元からはなれられない先生', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tLocal);
const tBoys = tag('勤めるのは、成績イマイチな男子校', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tBoys);

// ---------- 3段目. 2つの校舎（x=160）。左に男子校、100m 先に女子校、きちんと歩く女子生徒 → 校門でにらみ合う2つのグループ ----------
const CX = 160;
{ const g = box(60, 0.04, 30, mat('#7a8a6a')); g.position.set(CX + 6, 0.02, -8); qs.add(g); const road = box(60, 0.06, 3, mat('#8a8a8e')); road.position.set(CX + 6, 0.05, -2); qs.add(road); }
school(CX - 3, -8, '#c8c0b0', '#6a5a4a', 8);
school(CX + 1, -30, '#f0ece4', '#3a4a7a', 10);
const ARROW3 = new THREE.Group(); { const ln = box(18, 0.1, 0.1, mat('#e6b450')); ARROW3.add(ln); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 3), mat('#e6b450')); h.rotation.z = -s * Math.PI / 2; h.position.x = s * 9; ARROW3.add(h); } } ARROW3.rotation.y = Math.PI / 2; ARROW3.scale.x = 1.1; ARROW3.position.set(CX + 3.4, 0.4, -18); qs.add(ARROW3);
const M100 = tag('100m', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 2.6 }); qs.add(M100);
const GIRLS3 = [0, 1, 2].map(i => { const p = person(GIRL(i), CX + 4, -25, 0); collar(p); return p; });
const GATEX = CX + 60;
{ const g = box(30, 0.04, 20, mat('#9a9a90')); g.position.set(GATEX, 0.02, -6); qs.add(g); for (const s of [-1, 1]) { const pl = box(0.8, 2.4, 0.8, mat('#b8b0a0')); pl.position.set(GATEX + s * 3.6, 1.2, -6.5); qs.add(pl); }
  const wall = box(20, 1.6, 0.4, mat('#c8c0b0')); wall.position.set(GATEX, 0.8, -8); qs.add(wall); }
const BOYS3 = [0, 1, 2].map(i => person(BOY(i), GATEX - 1.1 - i * 0.25, -5.6 + i * 0.9, Math.PI / 2));
const GIRLS3B = [0, 1, 2].map(i => { const p = person(GIRL(i + 1), GATEX + 1.1 + i * 0.25, -5.6 + i * 0.9, -Math.PI / 2); collar(p); return p; });
const BOLT3 = tag('バチバチ', { size: 50, w: 280, h: 120, bg: 'rgba(20,22,28,.85)', color: '#ffe040', sx: 0.68 }); qs.add(BOLT3);
const t100 = tag('100メートル先には、まじめな女子校', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(t100);
const tFeud = tag('ふたつの学校は、ずっと犬猿の仲', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFeud);

// ---------- 4段目. 会議室（x=260）。机の上で2つの無地の旗が1つに重なる → 男女いっしょの教室、ぎこちない席 ----------
const DX = 260;
room(DX, 10, 8, '#d8d4c8', '#7a6a5a', -6);
{ const tb = box(5, 0.08, 1.6, mat('#6a4a3a')); tb.position.set(DX, 0.78, -3.4); qs.add(tb); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.1, 0.76, 0.1, mat('#4a3a2a')); l.position.set(DX + a * 2.3, 0.38, -3.4 + b * 0.6); qs.add(l); } }
const FLAGS4 = [['#5a3a7a', -1], ['#1e2a4a', 1]].map(([c, s]) => { const g = new THREE.Group(); const pole = box(0.04, 1.0, 0.04, mat('#c8c0a8')); pole.position.y = 0.5; g.add(pole);
  const fl = box(0.6, 0.4, 0.02, mat(c)); fl.position.set(0.32, 0.8, 0); g.add(fl); const em = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), mat('#f4f0e6')); em.position.set(0.32, 0.8, 0.012); g.add(em); g.userData.s = s; qs.add(g); return g; });
const BOSS4 = [person({ skin: '#e8c0a0', hair: '#8a8a8a', shirt: '#3a3a40', pants: '#2a2a30', tie: true }, DX - 1.6, -4.6, 0), person({ skin: '#f0d0b8', hair: '#6a6a6a', shirt: '#2a2a3a', pants: '#2a2a3a', long: true, skirt: true }, DX + 1.6, -4.6, 0)];
const MIXX = DX + 30;
room(MIXX, 10, 9, '#e8e0cc', '#a08060', -6);
{ const bd = box(4.4, 1.6, 0.06, mat('#2a4a3a')); bd.position.set(MIXX, 2.2, -5.86); qs.add(bd); }
const MIX4 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = MIXX - 3 + c * 2, z = -3.6 + r * 1.8; desk(x, z - 0.4); const isB = c < 2; const p = person(isB ? BOY(r + c) : GIRL(r + c), x, z, Math.PI); if (!isB) collar(p); sit(p, -0.4); p.userData.b = isB; MIX4.push(p); }
const SWEAT4 = tag('…！', { size: 56, w: 180, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.45 }); qs.add(SWEAT4);
const tMerge = tag('その2校が、合併することに', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tMerge);
const tTrial = tag('お試しで、男女いっしょのクラスが始まる', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tTrial);

// ---------- 5段目. 夜の部屋（x=330）テレビ 2014 → 原稿用紙の束と、笑う顔のマーク ----------
const EX = 330;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#c87a5a', pants: '#5a5a6a', long: true }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N14 = tag('2014', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N14);
const PAPX = EX + 30;
room(PAPX, 8, 7, '#e8dcc0', '#8a6a4a', -5);
{ const dk = box(3, 0.08, 1.4, mat('#7a5a3a')); dk.position.set(PAPX, 0.8, -3.6); qs.add(dk); }
const PAPERS5 = []; for (let i = 0; i < 10; i++) { const p = box(0.8, 0.02, 1.0, mat(i % 2 ? '#fffaf0' : '#f4ecd8')); p.position.set(PAPX - 0.6 + (R() - 0.5) * 0.2, 0.86 + i * 0.03, -3.6); p.rotation.y = (R() - 0.5) * 0.3; qs.add(p); PAPERS5.push(p); }
const SMILES5 = [0, 1, 2].map(i => { const t = tag(['ははは', 'くすっ', 'あはは'][i], { size: 46, w: 240, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.55 }); qs.add(t); return t; });
const t2014 = tag('2014年の、日本のドラマ', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2014);
const tAma = tag('あまちゃんの脚本家が書いた、学園コメディ', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tAma);

// ---------- 6段目. 決め手（x=400）。お寺の門と、十字架のある白い礼拝堂が並ぶ → 旗と屋台の文化祭、男女の生徒がいっしょに準備 ----------
const FX = 400;
{ const g = box(40, 0.04, 20, mat('#8a8a80')); g.position.set(FX, 0.02, -6); qs.add(g);
  const gx = FX - 2.0; for (const s of [-1, 1]) { const pl = box(0.4, 3.2, 0.4, mat('#8a3a2a')); pl.position.set(gx + s * 1.4, 1.6, -7); qs.add(pl); }
  const rf = box(4.2, 0.3, 1.4, mat('#3a3a3a')); rf.position.set(gx, 3.4, -7); qs.add(rf); const rf2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.6, 1.0, 4, 1), mat('#3a3a3a')); rf2.rotation.y = Math.PI / 4; rf2.scale.z = 0.4; rf2.position.set(gx, 4.0, -7); qs.add(rf2);
  const cx2 = FX + 2.2; const ch = box(3, 3.6, 3, mat('#f4f0ea')); ch.position.set(cx2, 1.8, -8); qs.add(ch); const cr = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.8, 4), mat('#6a7a9a')); cr.rotation.y = Math.PI / 4; cr.position.set(cx2, 4.5, -8); qs.add(cr);
  const cv = box(0.12, 1.0, 0.12, mat('#e6b450')); cv.position.set(cx2, 5.9, -8); qs.add(cv); const chz = box(0.6, 0.12, 0.12, mat('#e6b450')); chz.position.set(cx2, 6.1, -8); qs.add(chz);
  const dr = box(1.0, 1.8, 0.06, mat('#8a6a4a')); dr.position.set(cx2, 0.9, -6.48); qs.add(dr); }
const FESTX = FX + 30;
{ const g = box(30, 0.04, 20, mat('#a89a80')); g.position.set(FESTX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 3; i++) { const st = box(2.2, 1.0, 1.2, mat('#e8dcc8')); st.position.set(FESTX - 3.4 + i * 3.4, 0.5, -6.4); qs.add(st); const tp = box(2.5, 0.1, 1.5, mat(['#e24050', '#3a8ac8', '#e6b450'][i])); tp.position.set(FESTX - 3.4 + i * 3.4, 2.3, -6.4); qs.add(tp);
    for (const s of [-1, 1]) { const pl = box(0.08, 2.3, 0.08, mat('#8a6a4a')); pl.position.set(FESTX - 3.4 + i * 3.4 + s * 1.1, 1.15, -5.9); qs.add(pl); } }
  for (let i = 0; i < 16; i++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), mat(['#e24050', '#3a8ac8', '#e6b450', '#4aa86a'][i % 4])); fl.rotation.z = Math.PI; fl.position.set(FESTX - 5 + i * 0.66, 3.3 - Math.sin(i / 15 * Math.PI) * 0.4, -5.2); qs.add(fl); } }
const FEST6 = [0, 1, 2, 3].map(i => { const isB = i % 2 === 0; const p = person(isB ? BOY(i) : GIRL(i), FESTX - 2.2 + i * 1.4, -3.8 + (i % 2) * 0.3, 0); if (!isB) collar(p); p.userData.ph = i; return p; });
const BANNER6 = box(2.6, 0.6, 0.04, mat('#f4f0e6')); BANNER6.position.set(FESTX, 2.7, -4.6); qs.add(BANNER6);
const tFaith = tag('男子校は仏教、女子校はカトリック', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tFaith);
const tFest = tag('目標は、合同の文化祭を成功させること', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tFest);

// ---------- shots ----------
const ALL = [tSecret, tFire, tLocal, tBoys, t100, tFeud, tMerge, tTrial, t2014, tAma, tFaith, tFest, Q1, M100, BOLT3, SWEAT4, N14, ...SMILES5];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotNight(t, quiz = 0) { // 1段目 0〜9：ある高校の先生には、誰にも言えない秘密がある。14年前、となりの学校で火事があった（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.7, '#06080e');
    T1.userData.arms.forEach(a => a.rotation.x = -1.2); T1.userData.head.rotation.x = 0.45;
    PHOTO1.position.set(AX, 1.15, -3.45); PHOTO1.rotation.x = -0.7;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(1.4, 1.0, u), lerp(1.75, 1.65, u), lerp(-5.5, -5.2, u), AX, 1.2, -2.9, 58);
    Q1.position.set(AX - 0.55, 1.5, -3.0); Q1.userData.pop(quiz ? 0 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(FIREX, -7); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.8, '#1a0a04');
    FLAMES1.forEach((f, i) => { const h = 0.8 + Math.abs(Math.sin(c * 5 + f.userData.p)) * 0.8; f.scale.set(1, h, 1); f.position.set(f.userData.x, 4.2 + h * 0.6, -8 + Math.sin(i) * 0.6); });
    FL1.intensity = 5 + Math.sin(c * 9) * 1.5;
    const v = ease(clamp(c / 4.6)); look(FIREX + lerp(-1.6, -1.0, v), lerp(2.0, 2.2, v), lerp(4.6, 3.6, v), FIREX, 3.4, -8, 60); }
  pin(tSecret, 1.05); pin(tFire, 1.05);
  if (!quiz) { tSecret.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tSecret.visible = false; tFire.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotTown(t) { // 2段目 9〜17：主人公は、地元からはなれられない先生。勤めるのは、成績イマイチな男子校
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
    TRAIN2.position.set(BX - 4 + t * 3.2, 0, -6.2); T2.rotation.y = -0.35 + Math.min(t, 3) * 0.2; T2.userData.head.rotation.y = 0.2;
    const u = ease(t / 4.3); look(BX + lerp(-1.6, -1.2, u), lerp(2.5, 2.4, u), lerp(-0.2, -0.6, u), BX - 0.2, 1.9, -3.8, 56); }
  else { const c = t - 4.3; S.aim(CLX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    BOYS2.forEach((p, i) => { p.userData.arms[i % 2].rotation.x = -1.6 - Math.abs(Math.sin(c * 5 + p.userData.ph)) * 1.2; p.userData.head.rotation.y = Math.sin(c * 3 + p.userData.ph) * 0.4; });
    PLANES2.forEach((pl, i) => { const u = (c * 0.5 + pl.userData.p) % 1; pl.position.set(CLX - 2 + u * 4, 1.8 + Math.sin(u * Math.PI) * 1.0, -3 + i * 0.6); pl.rotation.z = Math.sin(u * 6) * 0.3; });
    T2B.userData.arms[0].rotation.z = 0.4; T2B.userData.head.rotation.z = Math.sin(c * 2) * 0.12;
    const v = ease(clamp(c / 3.7)); look(CLX + lerp(-0.8, -0.4, v), lerp(3.0, 2.9, v), lerp(-5.7, -5.6, v), CLX, 0.8, -2.4, 66); }
  pin(tLocal, 1.05); pin(tBoys, 1.05);
  tLocal.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLocal.visible = false; tBoys.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTwo(t) { // 3段目 17〜25：100メートル先には、まじめな女子校。ふたつの学校は、ずっと犬猿の仲
  base(); lift(0);
  if (t < 4.3) { S.aim(CX + 3, -6); S.hemi.intensity = 1.25; S.key.intensity = 1.2;
    GIRLS3.forEach((p, i) => { p.position.set(CX + 3.2 + i * 0.9, 0, -26 + t * 0.7 + (i % 2) * 0.5); poseWalk(p, t * 5 + i * 0.2, 0.6); });
    M100.position.set(CX + 3.6, 2.6, -18); M100.userData.pop((t - 0.9) / 0.3);
    const u = ease(t / 4.3); look(CX + lerp(8.6, 8.0, u), lerp(6.0, 5.6, u), lerp(4.0, 2.6, u), CX + 1.6, 2.0, -18, 60); }
  else { const c = t - 4.3; S.aim(GATEX, -5); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
    BOYS3.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -0.3); p.userData.head.rotation.x = -0.1; p.position.x = GATEX - 1.1 - i * 0.25 + Math.sin(c * 8) * 0.02; });
    GIRLS3B.forEach((p, i) => { p.userData.arms.forEach(a => { a.rotation.z = 0; }); p.userData.head.rotation.y = 0.15; });
    BOLT3.position.set(GATEX, 2.25, -5.0); BOLT3.userData.pop((c - 0.6) / 0.3);
    const v = ease(clamp(c / 3.7)); look(GATEX + lerp(0.3, 0.0, v), lerp(2.1, 2.0, v), lerp(1.6, 1.0, v), GATEX, 1.3, -4.8, 60); }
  pin(t100, 1.05); pin(tFeud, 1.05);
  t100.userData.pop((t - 0.5) / 0.35); if (t > 4.0) t100.visible = false; tFeud.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMerge(t) { // 4段目 25〜33：その2校が、合併することに。お試しで、男女いっしょのクラスが始まる
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 1.15; S.key.intensity = 1.0;
    const m = ease(clamp((t - 1.0) / 1.6)); FLAGS4.forEach(g => { g.position.set(DX + g.userData.s * lerp(1.2, 0.12, m), 0.82, -3.3); });
    BOSS4.forEach((p, i) => { p.userData.arms[1 - i].rotation.x = -1.0 * m; p.userData.head.rotation.x = 0.3; });
    const u = ease(t / 4.3); look(DX + lerp(0.2, 0.0, u), lerp(2.4, 2.2, u), lerp(-0.2, -0.8, u), DX, 1.1, -3.4, 56); }
  else { const c = t - 4.3; S.aim(MIXX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    MIX4.forEach((p, i) => { p.userData.head.rotation.y = (p.userData.b ? 1 : -1) * (c > 1.2 ? 0.5 : 0) * (i % 4 === 1 || i % 4 === 2 ? 1 : 0.3); p.userData.arms.forEach(a => a.rotation.x = -0.9); });
    SWEAT4.position.set(MIXX - 0.2, 1.9, -3.4); SWEAT4.userData.pop((c - 1.4) / 0.3);
    const v = ease(clamp(c / 3.7)); look(MIXX + lerp(0.4, 0.0, v), lerp(3.0, 2.9, v), lerp(-5.7, -5.6, v), MIXX, 0.8, -2.6, 68); }
  pin(tMerge, 1.05); pin(tTrial, 1.05);
  tMerge.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMerge.visible = false; tTrial.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2014年の、日本のドラマ。あまちゃんの脚本家が書いた、学園コメディ
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.08 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N14.position.set(EX, 1.3, -4.6); N14.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(PAPX, -3); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
    SMILES5.forEach((s, i) => { s.position.set(PAPX - 0.35 + i * 0.35, 1.3 + (i % 2) * 0.25, -3.4); s.userData.pop((c - 0.5 - i * 0.5) / 0.3); });
    const v = ease(clamp(c / 4.7)); look(PAPX + lerp(0.4, 0.3, v), lerp(2.4, 2.2, v), lerp(-0.6, -1.0, v), PAPX, 1.1, -3.6, 56); }
  pin(t2014, 1.05); pin(tAma, 1.05);
  t2014.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2014.visible = false; tAma.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFaith(t) { // 6段目 42〜49（決め手）：男子校は仏教、女子校はカトリック。目標は、合同の文化祭を成功させること
  base(); lift(0);
  const fest = t > 3.4;
  if (!fest) { S.aim(FX, -7); S.hemi.intensity = 1.2; S.key.intensity = 1.1; S.darken(0.15, '#e8a070');
    const u = ease(t / 3.4); look(FX + lerp(-0.4, 0.3, u), lerp(2.8, 3.0, u), lerp(8.6, 7.6, u), FX, 3.0, -7.5, 62); }
  else { const c = t - 3.4; S.aim(FESTX, -5); S.hemi.intensity = 1.25; S.key.intensity = 1.1;
    FEST6.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -1.3 - Math.sin(c * 4 + i) * 0.2); });
    BANNER6.position.y = 2.7 + Math.sin(c * 3) * 0.03;
    const v = ease(clamp(c / 3.6)); look(FESTX + lerp(0.6, 0.2, v), lerp(2.4, 2.3, v), lerp(2.4, 1.8, v), FESTX, 1.6, -4.4, 60); }
  pin(tFaith, 1.05); pin(tFest, 1.05);
  if (!fest) tFaith.userData.pop((t - 0.3) / 0.35); else tFest.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：このドラマ、わかった？（夜の職員室に戻る）
  shotNight(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotNight(t, 0) },
  { a: 9, b: 17, f: shotTown },
  { a: 17, b: 25, f: shotTwo },
  { a: 25, b: 33, f: shotMerge },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotFaith },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'ある高校の先生には、<br>誰にも言えない秘密がある。'],
  [4.6, 9.0, '14年前、となりの学校で<br>火事があった。'],
  [9.2, 13.2, '主人公は、地元から<br>はなれられない先生。'],
  [13.2, 17.0, '勤めるのは、<br>成績イマイチな男子校。'],
  [17.2, 21.0, '100メートル先には、<br>まじめな女子校。'],
  [21.0, 25.0, 'ふたつの学校は、<br>ずっと犬猿の仲。'],
  [25.2, 29.0, 'その2校が、<br>合併することに。'],
  [29.0, 33.0, 'お試しで、男女いっしょの<br>クラスが始まる。'],
  [33.2, 37.4, '2014年の、<br>日本のドラマ。'],
  [37.4, 41.8, 'あまちゃんの脚本家が書いた、<br>学園コメディ。'],
  [42.2, 45.6, '男子校は仏教、<br>女子校はカトリック。'],
  [45.6, 49.0, '目標は、合同の文化祭を<br>成功させること。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ごめんね青春！'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q214', v2: true, answer: 'ごめんね青春！',
    title: 'このドラマのタイトルは？',
    titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 21410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'bubble'], [4.4, 'whoosh'], [5.0, 'drone', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'bubble'], [17.0, 'whoosh'], [18.0, 'meter', 0.4], [21.4, 'whoosh'], [21.8, 'buzz', 0.4], [25.0, 'whoosh'], [27.0, 'poof', 0.5], [29.4, 'whoosh'], [30.6, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [38.2, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ごめんね青春！': 'ごめんね、せいしゅん', 'ある高校の先生': 'あるこうこうのせんせい', '誰にも言えない': 'だれにもいえない', '秘密がある': 'ひみつがある', '14年前': 'じゅうよねんまえ', 'となりの学校': 'となりのがっこう', '火事があった': 'かじがあった', '主人公': 'しゅじんこう', '地元から': 'じもとから', 'はなれられない先生': 'はなれられないせんせい', '勤める': 'つとめる', '成績イマイチな男子校': 'せいせきイマイチなだんしこう', '100メートル先': 'ひゃくメートルさき', 'まじめな女子校': 'まじめなじょしこう', 'ふたつの学校': 'ふたつのがっこう', '犬猿の仲': 'けんえんのなか', 'その2校': 'そのにこう', '合併する': 'がっぺいする', 'お試し': 'おためし', '男女いっしょ': 'だんじょいっしょ', '始まる': 'はじまる', '2014年': 'にせんじゅうよねん', '日本のドラマ': 'にほんのドラマ', 'あまちゃん': 'あまちゃん', '脚本家': 'きゃくほんか', '書いた': 'かいた', '学園コメディ': 'がくえんコメディ', '男子校は仏教': 'だんしこうはぶっきょう', '女子校はカトリック': 'じょしこうはカトリック', '目標': 'もくひょう', '合同の文化祭': 'ごうどうのぶんかさい', '成功させる': 'せいこうさせる', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\nある高校の先生には、誰にも言えない秘密がある。主人公は、地元からはなれられない先生。勤めるのは、成績イマイチな男子校。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '日本のドラマ', 'ドラマ好き'],
  },
});
applyQuizCards({ answer: 'ごめんね青春！', info: 'Netflix・U-NEXT｜日本のドラマ', answerSize: 116 });
