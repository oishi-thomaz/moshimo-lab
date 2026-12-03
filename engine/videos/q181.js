import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #181 Dr.STONE（アニメ・日本・第1期 2019年7月5日〜12月13日・全24話。Netflix・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/dokutasuton（定額制：Netflix・Amazon Prime Video・Disney Plus・Hulu・FOD ほか4シーズン、U-NEXT 1シーズン）で
//   2026/12/03確認。Filmarks 4.1・レビュー31,536件 filmarks.com/animes/362/538 ＝第1期）
// 確かめた事実（2026/12/03）：
//   ・Filmarks のあらすじ：全人類が、謎の現象により一瞬で石化して数千年--。超人的な頭脳を持つ、根っからの科学少年・千空が目覚めた。
//     文明が滅んだ石の世界(ストーンワールド)を前に、千空は、科学の力で世界を取り戻すことを決意。時を同じくしてよみがえった、体力自慢の幼馴染・大木大樹はじめ、仲間たちと、ゼロから…
//   ・ja.wikipedia.org Dr.STONE ：原作 稲垣理一郎・作画 Boichi の漫画。『週刊少年ジャンプ』（集英社）で2017年から2022年まで連載。
//     テレビアニメ 第1期：2019年7月5日放送開始・全24話。石化から復活した大樹の目前には樹木が生い茂り、風化した景色が広がっていた
//   ・Wikipedia（英）Dr. Stone season 1 ：A mysterious light petrifies humanity（謎の光で人類が石化）。第1期は 2019年7月〜12月・24話
// 構成（ヒント6段）：1 ある日、まぶしい光が世界を包んだ・人はみんな、一瞬で石になった → 2 数千年後、ひとりの少年が目を覚ます・文明は、跡形もなく消えていた
//   → 3 街は森にのまれ、石像だらけ・電気も道具も、何ひとつない → 4 目覚めた幼なじみは、体力自慢・ふたりで、世界を取り戻すと誓う
//   → 5 2019年放送の、日本のアニメ・原作は、少年ジャンプの漫画 → 6 決め手：武器は、腕力でも魔法でもなく科学・石の世界で、文明をゼロから作り直す
// 結末・石化の原因・後半の敵や仲間のことは言わない。登場人物の名前は出さない。アニメの絵・キャラクターの見た目（髪型・服）・ロゴ・決めゼリフは使わない。
//   人は汎用の3D、小物は色や模様のない汎用の形
const S = quizStage({ bg: '#8ab8e0', floor: '#5a7a4a', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(18110);

const BOY = { skin: '#f1c9a5', hair: '#c8d0a0', shirt: '#e8e0c8', pants: '#8a7a5a' };
const BIG = { skin: '#d9a57c', hair: '#2a2018', shirt: '#e8e0c8', pants: '#8a7a5a', scale: 1.22 };
const TOWN = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#c84a3a', pants: '#2a2e3a' }, { skin: '#d9a57c', hair: '#1a1a22', shirt: '#3a7a5a', pants: '#3a3a44', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#d8c060', pants: '#2a2e3a' }, { skin: '#c89070', hair: '#1a1410', shirt: '#4a6aa0', pants: '#2a2e3a', tie: true }, { skin: '#f1c9a5', hair: '#8a5a3a', shirt: '#e88aa8', pants: '#4a4a5a', long: true, skirt: true }];
const STONE = (o, c = '#9a9a94') => ({ ...o, skin: c, hair: c, shirt: c, pants: c, tie: false });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function tree(x, z, s = 1) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 2.4 * s, 8), mat('#5a4030')); tr.position.y = 1.2 * s; g.add(tr);
  const lf = new THREE.Mesh(new THREE.SphereGeometry(1.2 * s, 10, 8), mat(R() > 0.5 ? '#3a7a3a' : '#4a8a3a')); lf.position.y = 2.9 * s; lf.scale.y = 0.85; g.add(lf); g.position.set(x, 0, z); qs.add(g); return g; }
function sky(x, c) { const s = new THREE.Mesh(new THREE.PlaneGeometry(56, 60), new THREE.MeshBasicMaterial({ color: c, fog: false })); s.position.set(x, 20, -60); qs.add(s); return s; }
function posePair(a, b) { a.rotation.copy(b.rotation); a.position.copy(b.position); a.userData.legs.forEach((l, i) => l.rotation.x = b.userData.legs[i].rotation.x); a.userData.arms.forEach((l, i) => { l.rotation.x = b.userData.arms[i].rotation.x; l.rotation.z = b.userData.arms[i].rotation.z; }); }

// ---------- 1段目. 昼の街の交差点（x=20）。歩く人々 → 光の輪が広がり、全員が灰色の石に ----------
const AX = 20;
{ const fl = box(30, 0.04, 30, mat('#7a7a80')); fl.position.set(AX, 0.02, -6); qs.add(fl); sky(AX, '#8ab8e0');
  for (let i = 0; i < 6; i++) { const h = 8 + R() * 10; const b = box(4, h, 4, mat(['#b8b0a0', '#a0a8b8', '#c8b898'][i % 3])); b.position.set(AX - 12 + i * 4.8, h / 2, -16 - (i % 2) * 3); qs.add(b);
    for (let y = 1.4; y < h - 0.6; y += 1.4) { const w = box(3.2, 0.5, 0.04, gl('#cfe0f0')); w.position.set(AX - 12 + i * 4.8, y, -13.96 - (i % 2) * 3); qs.add(w); } }
  for (let i = 0; i < 7; i++) { const st = box(0.6, 0.03, 3, gl('#f0f0f0')); st.position.set(AX - 3.6 + i * 1.2, 0.05, -4); qs.add(st); } }
const WALK1 = [], STONE1 = [];
for (let i = 0; i < 9; i++) { const o = TOWN[i % 5]; const x = AX - 4 + (i % 5) * 2 + R() * 0.5, z = -2 - Math.floor(i / 5) * 3 - R(); const ry = i % 2 ? Math.PI / 2 : -Math.PI / 2;
  const p = person(o, x, z, ry); p.userData.x0 = x; p.userData.dir = i % 2 ? 1 : -1; WALK1.push(p); const s = person(STONE(o), x, z, ry); s.visible = false; STONE1.push(s); }
const BIRD1 = new THREE.Group(); { const b = box(0.3, 0.12, 0.16, mat('#2a2a2a')); BIRD1.add(b); for (const s of [-1, 1]) { const w = box(0.34, 0.03, 0.14, mat('#2a2a2a')); w.position.x = s * 0.3; w.rotation.z = s * 0.3; BIRD1.add(w); } } qs.add(BIRD1);
const RING1 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 48), gl('#c8ffb0', 0.8)); RING1.rotation.x = Math.PI / 2; qs.add(RING1);
const FLASH1 = new THREE.PointLight('#d8ffc8', 0, 40); qs.add(FLASH1);
const ORB1 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: '#d8ffb8', fog: false, transparent: true, opacity: 0.95 })); qs.add(ORB1);
const HALO1 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: '#8aff7a', fog: false, transparent: true, opacity: 0.35 })); qs.add(HALO1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tLight = tag('ある日、まぶしい光が世界を包んだ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLight);
const tStone = tag('人はみんな、一瞬で石になった', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tStone);

// ---------- 2段目. 森の中（x=80）。苔むした石像にひびが入り、殻が割れて少年が出てくる ----------
const BX = 80;
{ const fl = box(40, 0.04, 40, mat('#4a6a3a')); fl.position.set(BX, 0.02, -8); qs.add(fl); sky(BX, '#a8d0e8');
  for (let i = 0; i < 22; i++) { const a = R() * Math.PI * 2, r = 4 + R() * 12; const z = -6 + Math.sin(a) * r; if (z > -2) continue; tree(BX + Math.cos(a) * r, z, 0.9 + R() * 0.8); } }
const SHELL2 = person(STONE(BOY, '#8a8e84'), BX, -4, 0.2);
const MOSS2 = []; for (let i = 0; i < 6; i++) { const m = box(0.16, 0.12, 0.1, mat('#4a7a3a')); m.position.set(BX - 0.15 + R() * 0.3, 0.4 + R() * 1.3, -3.84); qs.add(m); MOSS2.push(m); }
const CRACK2 = []; for (let i = 0; i < 5; i++) { const c = box(0.02, 0.28, 0.01, gl('#1a1a1a')); c.position.set(BX - 0.12 + i * 0.06, 1.55 + (i % 2) * 0.1, -3.79); c.rotation.z = (i % 2 ? 0.5 : -0.4); qs.add(c); CRACK2.push(c); }
const BOY2 = person(BOY, BX, -4, 0.2); BOY2.visible = false;
const BITS2 = []; for (let i = 0; i < 16; i++) { const b = box(0.1 + R() * 0.1, 0.06, 0.1 + R() * 0.1, mat('#8a8e84')); b.userData.v = new THREE.Vector3(R() - 0.5, R() * 0.6, R() - 0.5).multiplyScalar(2); qs.add(b); BITS2.push(b); }
const tWake = tag('数千年後、ひとりの少年が目を覚ます', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWake);
const tGone = tag('文明は、跡形もなく消えていた', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tGone);

// ---------- 3段目. 森にのまれた街（x=140）。崩れたビルに草木、立ったままの石像たち ----------
const CX = 140;
{ const fl = box(40, 0.04, 40, mat('#5a7a4a')); fl.position.set(CX, 0.02, -10); qs.add(fl); sky(CX, '#b8d8e8');
  for (let i = 0; i < 6; i++) { const h = 5 + R() * 9; const x = CX - 13 + i * 5.2, z = -18 - (i % 2) * 4; const b = box(3.6, h, 3.6, mat('#8a8a82')); b.position.set(x, h / 2, z); b.rotation.z = (R() - 0.5) * 0.12; qs.add(b);
    for (let k = 0; k < 7; k++) { const v = box(0.7 + R(), 0.5 + R() * 1.4, 0.3, mat('#3a7a3a')); v.position.set(x - 1.6 + R() * 3.2, R() * h, z + 1.85); qs.add(v); } tree(x + 2.4, z + 3, 1.2); }
  for (let i = 0; i < 10; i++) tree(CX - 14 + R() * 28, -6 - R() * 8, 0.8 + R() * 0.6); }
const STAT3 = []; for (let i = 0; i < 6; i++) { const p = person(STONE(TOWN[i % 5], '#8e928a'), CX - 3.4 + i * 1.4, -4 - (i % 2) * 1.6, (R() - 0.5) * 1.2); p.userData.arms[i % 2].rotation.x = -0.6 - R() * 0.8; STAT3.push(p);
  const m = box(0.5, 0.12, 0.3, mat('#4a7a3a')); m.position.set(p.position.x, 1.9, p.position.z); qs.add(m); }
const POLE3 = new THREE.Group(); { const pl = box(0.16, 4.6, 0.16, mat('#6a6a64')); pl.position.y = 2.3; POLE3.add(pl); const arm = box(1.2, 0.1, 0.1, mat('#6a6a64')); arm.position.set(0.5, 4.4, 0); POLE3.add(arm); const v = box(0.3, 2.6, 0.3, mat('#3a7a3a')); v.position.y = 1.3; POLE3.add(v); } POLE3.position.set(CX + 3, 0, -2.6); POLE3.rotation.z = 0.12; qs.add(POLE3);
const tForest = tag('街は森にのまれ、石像だらけ', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tForest);
const tNothing = tag('電気も道具も、何ひとつない', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tNothing);

// ---------- 4段目. 森の空き地（x=200）。大きな体の幼なじみが丸太を担ぐ → 夜のたき火を囲むふたり ----------
const DX = 200;
{ const fl = box(30, 0.04, 30, mat('#4a6a3a')); fl.position.set(DX, 0.02, -8); qs.add(fl); sky(DX, '#a8d0e8');
  for (let i = 0; i < 16; i++) { const a = R() * Math.PI * 2, r = 6 + R() * 8; const z = -6 + Math.sin(a) * r; if (z > -1) continue; tree(DX + Math.cos(a) * r, z, 1 + R() * 0.6); } }
const BIG4 = person(BIG, DX + 0.9, -4, -0.3);
const LOG4 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.2, 10), mat('#7a5a3a')); LOG4.rotation.z = Math.PI / 2; qs.add(LOG4);
const BOY4 = person(BOY, DX - 0.9, -4, 0.3);
const FIRE4 = new THREE.Group(); { for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), mat('#5a3a2a')); l.rotation.z = Math.PI / 2; l.rotation.y = i * 0.8; l.position.y = 0.08; FIRE4.add(l); }
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 8), gl('#ffa040')); f.position.y = 0.4; FIRE4.add(f); } FIRE4.position.set(DX, 0, -2.6); qs.add(FIRE4);
const FL4 = new THREE.PointLight('#ffa050', 0, 8); FL4.position.set(DX, 1, -2.6); qs.add(FL4);
const tBig = tag('目覚めた幼なじみは、体力自慢', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tBig);
const tVow = tag('ふたりで、世界を取り戻すと誓う', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tVow);

// ---------- 5段目. 夜の部屋（x=260）。テレビの光、机に積んだ無地の分厚い漫画雑誌 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#6a5040')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#d8ccb8')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  const sw = box(0.2, 5, 8, mat('#c8bca8')); sw.position.set(EX - 5, 2.5, -2); qs.add(sw); const sw2 = box(0.2, 5, 8, mat('#c8bca8')); sw2.position.set(EX + 5, 2.5, -2); qs.add(sw2);
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb); const desk = box(1.6, 0.75, 0.8, mat('#8a6a4a')); desk.position.set(EX + 2, 0.375, -4.6); qs.add(desk); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const MAGS5 = []; for (let i = 0; i < 6; i++) { const m = box(0.7, 0.16, 0.95, mat(['#e8c040', '#e24a3a', '#4a8ae0', '#f0f0e8'][i % 4])); m.position.set(EX + 2 + (R() - 0.5) * 0.08, 0.83 + i * 0.165, -4.6); m.rotation.y = (R() - 0.5) * 0.2; qs.add(m); MAGS5.push(m); }
const VIEW5 = person(BOY, EX - 3.2, -1.4, Math.PI * 0.8); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const N19 = tag('2019', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N19);
const t2019 = tag('2019年放送の、日本のアニメ', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2019);
const tJump = tag('原作は、少年ジャンプの漫画', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tJump);

// ---------- 6段目. 手作りの実験小屋（x=320）。並んだフラスコとビーカー、光る試験管 → ともる手作りの電球 ----------
const FX = 320;
{ const fl = box(12, 0.04, 10, mat('#7a6048')); fl.position.set(FX, 0.03, -3); qs.add(fl); const wl = box(12, 5, 0.3, mat('#8a6a48')); wl.position.set(FX, 2.5, -6.2); qs.add(wl);
  for (let i = 0; i < 6; i++) { const pl = box(0.2, 5, 0.2, mat('#6a4a30')); pl.position.set(FX - 5 + i * 2, 2.5, -6.0); qs.add(pl); }
  const tb = box(4, 0.12, 1.4, mat('#9a7a50')); tb.position.set(FX, 0.95, -3.6); qs.add(tb); for (const s of [-1, 1]) { const lg = box(0.12, 0.95, 1.2, mat('#7a5a3a')); lg.position.set(FX + s * 1.8, 0.47, -3.6); qs.add(lg); } }
const GLASS6 = []; for (let i = 0; i < 6; i++) { const c = ['#8ae0c0', '#e0c06a', '#c08ae0', '#8ac0f0', '#f08a8a', '#c0f08a'][i]; const g = new THREE.Group();
  const bd = new THREE.Mesh(i % 2 ? new THREE.CylinderGeometry(0.16, 0.16, 0.42, 14) : new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.75, emissive: c, emissiveIntensity: 0.25 })); bd.position.y = 0.2; g.add(bd);
  if (i % 2 === 0) { const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 8), mat('#e0eef0')); nk.position.y = 0.48; g.add(nk); }
  g.position.set(FX - 1.5 + i * 0.6, 1.01, -3.7 + (i % 2) * 0.3); qs.add(g); GLASS6.push(g); }
const TUBE6 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 10), gl('#8affc0')); qs.add(TUBE6);
const BOY6 = person(BOY, FX - 0.2, -2.6, 0.1);
const BULB6 = new THREE.Group(); { const g = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff4b0', transparent: true, opacity: 0.95 })); BULB6.add(g); const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 10), mat('#8a8a80')); bs.position.y = 0.3; BULB6.add(bs);
  const wire = box(0.02, 1.4, 0.02, mat('#2a2a2a')); wire.position.y = 1.1; BULB6.add(wire); } BULB6.position.set(FX, 2.6, -3.4); qs.add(BULB6);
const BL6 = new THREE.PointLight('#fff0b0', 0, 10); BL6.position.set(FX, 2.5, -3.2); qs.add(BL6);
const tSci = tag('武器は、腕力でも魔法でもなく科学', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tSci);
const tRebuild = tag('石の世界で、文明をゼロから作り直す', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tRebuild);

// ---------- shots ----------
const ALL = [tLight, tStone, tWake, tGone, tForest, tNothing, tBig, tVow, t2019, tJump, tSci, tRebuild, Q1, N19];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotFlash(t, quiz = 0) { // 1段目 0〜9：ある日、まぶしい光が世界を包んだ。人はみんな、一瞬で石になった（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0);
  const k = quiz ? 8.0 : t; const hit = k > 4.4;
  const fr = Math.min(k, 4.4);
  WALK1.forEach((p, i) => { p.position.x = p.userData.x0 + p.userData.dir * fr * 0.5; poseWalk(p, fr * 6 + i, 0.8); if (hit && i % 3 === 0) p.userData.head.rotation.x = -0.4; p.visible = !hit; posePair(STONE1[i], p); STONE1[i].visible = hit; });
  BIRD1.position.set(AX - 2 + fr * 0.8, 4.2 + Math.sin(fr * 3) * 0.2, -5); BIRD1.children.forEach((w, i) => { if (i) w.rotation.z = (i === 1 ? 1 : -1) * (hit ? 0.1 : Math.sin(fr * 14) * 0.6); }); BIRD1.children[0].material.color.set(hit ? '#9a9a94' : '#2a2a2a');
  ORB1.visible = HALO1.visible = !hit; const os = 0.5 + ease(clamp(k / 4.4)) * 1.4; ORB1.position.set(AX + 0.4, 6.9, -13); HALO1.position.copy(ORB1.position); ORB1.scale.setScalar(os); HALO1.scale.setScalar(os * (1.6 + Math.sin(k * 7) * 0.15));
  if (!hit) WALK1.forEach((p, i) => { if (i % 2 === 0 && k > 1.0) { p.userData.head.rotation.x = -0.5; } });
  const rk = clamp((k - 3.6) / 1.6); RING1.visible = !quiz && k > 3.6 && k < 6.0; RING1.scale.setScalar(0.5 + rk * 26); RING1.position.set(AX, 1.4, -6); RING1.material.opacity = 0.85 * (1 - clamp((k - 5.2) / 0.8));
  FLASH1.position.set(AX, 6, -6); FLASH1.intensity = !quiz && k > 3.6 && k < 5.4 ? 6 * Math.sin(clamp((k - 3.6) / 1.8) * Math.PI) : 0;
  const glow = !quiz ? Math.max(0, 1 - Math.abs(k - 4.4) / 1.0) : 0; S.hemi.intensity = 1.25 + glow * 1.2;
  if (hit) S.darken(0.12, '#4a5a4a');
  const u = ease(clamp(t / 9)); look(AX + lerp(-1.6, -0.6, u), lerp(2.4, 2.8, u), lerp(5.8, 4.8, u), AX, 1.2, -5, 58);
  if (quiz) look(AX - 0.4, 2.6, 5.0, AX, 1.2, -5, 58);
  Q1.position.set(AX, 3.6, -3); Q1.userData.pop(0);
  pin(tLight, 1.05); pin(tStone, 1.05);
  if (!quiz) { tLight.userData.pop((t - 1.4) / 0.35); if (t > 4.4) tLight.visible = false; tStone.userData.pop((t - 4.8) / 0.35); }
  return qs;
}
function shotWake(t) { // 2段目 9〜17：数千年後、ひとりの少年が目を覚ます。文明は、跡形もなく消えていた
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.2;
  const out = t > 3.2;
  CRACK2.forEach((c, i) => c.visible = !out && t > 0.8 + i * 0.4);
  SHELL2.visible = !out; MOSS2.forEach(m => m.visible = !out);
  BOY2.visible = out; BOY2.userData.arms.forEach(a => a.rotation.z = out ? (a.position.x > 0 ? -1 : 1) * lerp(0.2, 1.0, ease(clamp((t - 3.2) / 1.0))) : 0);
  BITS2.forEach(b => { b.visible = out; const u = clamp(t - 3.2, 0, 1.2); b.position.set(BX + b.userData.v.x * u, Math.max(0.04, 1.2 + b.userData.v.y * u - u * u * 2.5), -4 + b.userData.v.z * u); });
  if (!out || t < 4.3) { const u = ease(clamp(t / 4.3)); look(BX + lerp(1.4, 1.0, u), lerp(1.6, 1.5, u), lerp(-0.2, -1.0, u), BX, 1.3, -4, 52); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); BOY2.rotation.y = lerp(0.2, Math.PI + 0.3, ease(clamp((t - 4.3) / 1.4))); look(BX + lerp(0.8, 1.6, v), lerp(1.8, 2.6, v), lerp(1.6, 3.4, v), BX, 1.6, -9, 60); }
  pin(tWake, 1.05); pin(tGone, 1.05);
  tWake.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWake.visible = false; tGone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRuins(t) { // 3段目 17〜25：街は森にのまれ、石像だらけ。電気も道具も、何ひとつない
  base(); S.aim(CX, -8); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.1;
  const u = ease(t / 8);
  if (t < 4.3) look(CX + lerp(-4.2, -3.0, u), lerp(1.6, 1.8, u), lerp(1.6, 1.0, u), CX + 0.6, 1.4, -5, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(2.4, 1.4, v), lerp(3.2, 4.0, v), lerp(3.6, 3.0, v), CX - 1, 2.8, -16, 60); }
  pin(tForest, 1.05); pin(tNothing, 1.05);
  tForest.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tForest.visible = false; tNothing.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFriend(t) { // 4段目 25〜33：目覚めた幼なじみは、体力自慢。ふたりで、世界を取り戻すと誓う
  base(); S.aim(DX, -5); lift(0);
  const night = t > 4.3;
  if (!night) { S.hemi.intensity = 1.2; S.key.intensity = 1.2; BIG4.position.set(DX + 0.9, 0, -4 + t * 0.25); BIG4.rotation.y = -0.3; poseWalk(BIG4, t * 5, 0.5); BIG4.userData.arms.forEach(a => { a.rotation.x = -2.9; a.rotation.z = 0; });
    LOG4.visible = true; LOG4.position.set(DX + 0.9, 2.55, -4 + t * 0.25); LOG4.rotation.set(0, -0.3, Math.PI / 2); BOY4.position.set(DX - 0.9, 0, -3.4); BOY4.rotation.y = 0.6; FIRE4.visible = false; FL4.intensity = 0;
    const u = ease(t / 4.3); look(DX + lerp(-0.6, -0.2, u), lerp(1.8, 1.7, u), lerp(2.6, 2.0, u), DX + 0.4, 1.6, -4, 60); }
  else { S.hemi.intensity = 0.25; S.key.intensity = 0.1; S.darken(0.85, '#060a14'); LOG4.visible = false; FIRE4.visible = true; FL4.intensity = 2.6 + Math.sin(t * 13) * 0.4;
    FIRE4.children[4].scale.y = 1 + Math.sin(t * 11) * 0.15;
    BIG4.position.set(DX + 1.0, 0, -3.0); BIG4.rotation.y = -1.3; poseWalk(BIG4, 0, 0); BIG4.userData.arms.forEach(a => { a.rotation.x = 0; a.rotation.z = 0; }); BIG4.userData.arms[1].rotation.x = -2.6;
    BOY4.position.set(DX - 1.0, 0, -3.0); BOY4.rotation.y = 1.3; BOY4.userData.arms[0].rotation.x = -2.6;
    const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-0.3, 0.3, v), lerp(1.3, 1.4, v), lerp(1.2, 0.8, v), DX, 1.2, -3.0, 58); }
  pin(tBig, 1.05); pin(tVow, 1.05);
  tBig.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBig.visible = false; tVow.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoom(t) { // 5段目 33〜42：2019年放送の、日本のアニメ。原作は、少年ジャンプの漫画
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.55 + Math.sin(t * 1.3) * 0.08, 0.7, 0.55 + Math.sin(t * 3.1) * 0.08);
  N19.position.set(EX - 1.2, 1.3, -4.6); N19.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N19.visible = false;
  const mags = t > 4.3;
  if (!mags) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(0.8, 1.2, v), lerp(2.0, 1.9, v), lerp(-1.6, -2.4, v), EX + 2, 1.1, -4.6, 54); }
  pin(t2019, 1.05); pin(tJump, 1.05);
  t2019.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2019.visible = false; tJump.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLab(t) { // 6段目 42〜49（決め手）：武器は、腕力でも魔法でもなく科学。石の世界で、文明をゼロから作り直す
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.4; S.darken(0.6, '#0a0604');
  const lit = t > 3.4;
  BOY6.userData.arms[1].rotation.x = -1.6; TUBE6.position.set(FX - 0.2 + 0.3, 1.55, -2.1); TUBE6.rotation.z = 0.3 + Math.sin(t * 3) * 0.1;
  TUBE6.material.color.setHSL(0.38, 0.9, 0.55 + Math.sin(t * 6) * 0.15);
  GLASS6.forEach((g, i) => g.children[0].material.emissiveIntensity = 0.25 + Math.max(0, Math.sin(t * 4 + i)) * 0.3);
  BL6.intensity = lit ? 3.2 * ease(clamp((t - 3.4) / 0.4)) : 0; BULB6.children[0].material.color.set(lit ? '#fff4b0' : '#5a5a50');
  if (lit) S.darken(0.2, '#0a0604');
  if (!lit) { const u = ease(t / 3.4); look(FX + lerp(0.8, 0.5, u), lerp(1.7, 1.6, u), lerp(0.6, -0.1, u), FX - 0.2, 1.3, -3.0, 58); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(-0.4, 0.2, v), lerp(1.6, 1.7, v), lerp(1.6, 1.0, v), FX, 1.8, -3.4, 60); }
  pin(tSci, 1.05); pin(tRebuild, 1.05);
  if (!lit) tSci.userData.pop((t - 0.3) / 0.35); else tRebuild.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（石になった街に戻る）
  shotFlash(8.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotFlash(t, 0) },
  { a: 9, b: 17, f: shotWake },
  { a: 17, b: 25, f: shotRuins },
  { a: 25, b: 33, f: shotFriend },
  { a: 33, b: 42, f: shotRoom },
  { a: 42, b: 49, f: shotLab },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'ある日、まぶしい光が<br>世界を包んだ。'],
  [4.6, 9.0, '人はみんな、<br>一瞬で石になった。'],
  [9.2, 13.2, '数千年後、<br>ひとりの少年が目を覚ます。'],
  [13.2, 17.0, '文明は、<br>跡形もなく消えていた。'],
  [17.2, 21.0, '街は森にのまれ、<br>石像だらけ。'],
  [21.0, 25.0, '電気も道具も、<br>何ひとつない。'],
  [25.2, 29.0, '目覚めた幼なじみは、<br>体力自慢。'],
  [29.0, 33.0, 'ふたりで、<br>世界を取り戻すと誓う。'],
  [33.2, 37.4, '2019年放送の、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は、<br>少年ジャンプの漫画。'],
  [42.2, 45.6, '武器は、腕力でも<br>魔法でもなく科学。'],
  [45.6, 49.0, '石の世界で、文明を<br>ゼロから作り直す。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ドクターストーン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q181', v2: true, answer: 'Dr.STONE',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'hopeful', seed: 18110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.4, 9.4, 12.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [3.8, 'drone', 0.5], [4.4, 'poof', 0.7], [9.0, 'whoosh'], [12.4, 'poof', 0.5], [17.0, 'whoosh'], [21.2, 'bubble'], [25.0, 'whoosh'], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [42.6, 'bubble'], [45.4, 'meter', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ドクターストーン': 'ドクターストーン', 'ある日': 'あるひ', 'まぶしい光': 'まぶしいひかり', '世界を包んだ': 'せかいをつつんだ', '人はみんな': 'ひとはみんな', '一瞬で石になった': 'いっしゅんでいしになった', '数千年後': 'すうせんねんご', '少年': 'しょうねん', '目を覚ます': 'めをさます', '文明': 'ぶんめい', '跡形もなく': 'あとかたもなく', '消えていた': 'きえていた', '街は森に': 'まちはもりに', '石像': 'せきぞう', '電気': 'でんき', '道具': 'どうぐ', '何ひとつ': 'なにひとつ', '目覚めた': 'めざめた', '幼なじみ': 'おさななじみ', '体力自慢': 'たいりょくじまん', '世界を取り戻す': 'せかいをとりもどす', '誓う': 'ちかう', '2019年放送': 'にせんじゅうきゅうねんほうそう', '日本のアニメ': 'にほんのアニメ', '原作': 'げんさく', '少年ジャンプ': 'しょうねんジャンプ', '漫画': 'まんが', '武器': 'ぶき', '腕力': 'わんりょく', '魔法': 'まほう', '科学': 'かがく', '石の世界': 'いしのせかい', '作り直す': 'つくりなおす', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\nある日、まぶしい光が世界を包んだ。人はみんな、一瞬で石になった。数千年後、ひとりの少年が目を覚ます。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'PrimeVideo', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: 'Dr.STONE', info: 'Netflix・Prime Video｜日本のアニメ', answerSize: 140 });
