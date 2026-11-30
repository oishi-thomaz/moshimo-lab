import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #157 花ざかりの君たちへ～イケメン♂パラダイス～（ドラマ・日本・2007年7月3日〜・全12話。Netflix・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/for-you-in-full-blossom（2007年・見放題は Netflix）と Netflix の作品ページ
//   netflix.com/jp/title/82116128（日本で配信中）、Filmarks の動画配信欄（FOD 見放題。2026年10月更新）で2026/11/30確認。
//   Filmarks 4.2・レビュー34,458件 filmarks.com/dramas/2160/3791（エピソード一覧 12話）
// 確かめた事実（2026/11/30）：
//   ・Filmarks のあらすじ：アメリカ帰りの帰国子女は、中学生時代に将来を有望視されていた走り高跳びの選手に一目ぼれ。しかし彼はある事件をきっかけに
//     跳ぶことをやめていた。彼をもう一度跳ばせたい一心で、髪の毛をばっさり切り、男子生徒になりすまして彼の通う全寮制男子校に編入を決意。
//     しかも彼と同室で生活することに。サッカー部員とも親しくなり3人は親友に。女だとバレずに生活できるのか？ 究極の学園青春ラブコメディー
//   ・Filmarks：公開日 2007年07月03日・日本・原作 中条比紗也
//   ・Netflix の紹介：憧れの選手に近づきたい女子高生が、男子になりすまして全寮制男子校に編入。いつ秘密がバレてしまうかも分からない
// 構成（ヒント6段）：1 ある日、女の子が長い髪をばっさり・何か、大きな決心をしたみたい → 2 主人公はアメリカ帰りの女子高生・一目ぼれした走り高跳びの選手がいる
//   → 3 全寮制の学校に転校・寮の毎日はにぎやかすぎる → 4 あこがれの彼とまさかの同じ部屋・でもある秘密は絶対に言えない
//   → 5 2007年の日本の学園ドラマ・人気まんがが原作 → 6 決め手：女子だとバレずに男子校で生活・イケメンだらけの寮でドタバタ青春
// 男装・男子校（決め手）は6段目まで言わない。登場人物の名前・学校名は出さない。俳優の顔・ポスター・ロゴは使わない。人は汎用の3D
const S = quizStage({ bg: '#dfe8f0', floor: '#a8b0a0', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(15710);

const GIRL = { skin: '#f4d3b5', hair: '#2a1a14', shirt: '#f4e8f0', pants: '#5a6a9a', long: true, skirt: true };
const GIRLB = { skin: '#f4d3b5', hair: '#2a1a14', shirt: '#f4f4f0', pants: '#2a3248' };
const JUMP = { skin: '#e8c09a', hair: '#1a1410', shirt: '#2a4a8a', pants: '#2a4a8a' };
const JUMPS = { skin: '#e8c09a', hair: '#1a1410', shirt: '#f4f4f0', pants: '#2a3248' };
const BOYS = [{ skin: '#f1c9a5', hair: '#8a5a2a', shirt: '#f4f4f0', pants: '#2a3248' }, { skin: '#e0b08a', hair: '#1a1410', shirt: '#e8a040', pants: '#2a3248' }, { skin: '#f4d3b5', hair: '#c8a060', shirt: '#f4f4f0', pants: '#2a3248' }, { skin: '#e8c09a', hair: '#3a2418', shirt: '#4a8a5a', pants: '#2a3248' }, { skin: '#f1c9a5', hair: '#5a3a1e', shirt: '#f4f4f0', pants: '#2a3248' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function room(x, wall = '#f0e8dc', floor = '#c8a880') { const fl = box(10, 0.04, 8, mat(floor)); fl.position.set(x, 0.02, -3); qs.add(fl);
  const wl = box(10, 4, 0.3, mat(wall)); wl.position.set(x, 2, -6); qs.add(wl); const sw = box(0.3, 4, 8, mat(wall)); sw.position.set(x - 4, 2, -3); qs.add(sw); }
function bed(x, z, c = '#8ab0d8') { const g = new THREE.Group(); const f = box(1.0, 0.4, 2.0, mat('#a07850')); f.position.y = 0.2; g.add(f); const m = box(0.95, 0.15, 1.9, mat('#f4f4f0')); m.position.y = 0.47; g.add(m);
  const c2 = box(0.97, 0.06, 1.3, mat(c)); c2.position.set(0, 0.57, 0.3); g.add(c2); const pl = box(0.6, 0.12, 0.35, mat('#ffffff')); pl.position.set(0, 0.6, -0.7); g.add(pl); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 朝の部屋（x=0）。大きな鏡の前に、長い髪の女の子とハサミ。床に落ちる髪 → 短い髪になる ----------
room(0, '#f4e4ec', '#c8a880');
{ const mf = box(1.4, 2.4, 0.1, mat('#e8d8b0')); mf.position.set(0.2, 1.4, -5.8); qs.add(mf);
  const bd = box(1.6, 0.5, 2.2, mat('#f0c8d8')); bd.position.set(-2.6, 0.25, -3.6); qs.add(bd);
  const L = new THREE.PointLight('#fff0e0', 2.4, 10); L.position.set(0.8, 3.0, -2.0); qs.add(L); }
const MIR1 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: '#cfe0ec' })); MIR1.position.set(0.2, 1.4, -5.74); qs.add(MIR1);
const GIRL1 = person(GIRL, 0.2, -3.6, Math.PI);
const GIRL1B = person({ ...GIRL, long: false }, 0.2, -3.6, Math.PI);
const SCI1 = new THREE.Group(); for (const s of [-1, 1]) { const b = box(0.04, 0.32, 0.02, mat('#c8ccd4')); b.position.y = 0.16; b.rotation.z = s * 0.25; SCI1.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12), mat('#e04060')); r.position.set(s * 0.05, -0.04, 0); SCI1.add(r); }
SCI1.position.set(0, -0.62, 0.05); GIRL1.userData.arms[1].add(SCI1);
const LOCK1 = []; for (let i = 0; i < 10; i++) { const l = box(0.04, 0.02, 0.35, mat('#2a1a14')); l.position.set(0.2 + (R() - 0.5) * 0.9, 0.05, -3.4 + (R() - 0.5) * 0.7); l.rotation.y = R() * 3; qs.add(l); LOCK1.push(l); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#3480e6', sx: 0.5 }); qs.add(Q1);
const tCut = tag('ある日、女の子が長い髪をばっさり', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tCut);
const tResolve = tag('何か、大きな決心をしたみたい', { size: 48, w: 820, bg: '#3480e6', sx: 1.85 }); qs.add(tResolve);

// ---------- 2段目. 夕方の競技場（x=50）。走り高跳びのバーとマット、くり返し跳ぶ男の子、フェンスの外から見つめる女の子 ----------
const AX = 50;
{ const gr = box(30, 0.04, 24, mat('#5a8a4a')); gr.position.set(AX, 0.03, -8); qs.add(gr);
  const tr = box(30, 0.05, 3, mat('#c85a3a')); tr.position.set(AX, 0.04, -14); qs.add(tr);
  const mt = box(3.0, 0.6, 2.0, mat('#3a6ac8')); mt.position.set(AX + 1.8, 0.3, -6.6); qs.add(mt);
  for (const s of [-1, 1]) { const po = box(0.08, 2.2, 0.08, mat('#e8e8e8')); po.position.set(AX + 1.8 + s * 1.6, 1.1, -5.4); qs.add(po); }
  for (let i = 0; i < 14; i++) { const f = box(0.05, 1.2, 0.05, mat('#8a8a90')); f.position.set(AX - 6 + i * 0.9, 0.6, -1.2); qs.add(f); }
  const rail = box(12, 0.05, 0.05, mat('#8a8a90')); rail.position.set(AX - 0.2, 1.2, -1.2); qs.add(rail);
  const L = new THREE.PointLight('#ffc890', 2.6, 20); L.position.set(AX + 2, 6, -2); qs.add(L); }
const BAR2 = box(3.3, 0.05, 0.05, mat('#f0d040')); BAR2.position.set(AX + 1.8, 1.9, -5.4); qs.add(BAR2);
const JUMP2 = person(JUMP, AX - 2, -5.4, Math.PI / 2);
const GIRL2 = person(GIRL, AX - 1.2, -0.4, Math.PI);
const HEART2 = tag('♥', { size: 90, w: 130, h: 130, bg: 'rgba(0,0,0,0)', color: '#e84a7a', sx: 0.4 }); qs.add(HEART2);
const tGirl = tag('主人公は、アメリカ帰りの女子高生', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tGirl);
const tCrush = tag('一目ぼれした、走り高跳びの選手がいる', { size: 42, w: 940, bg: '#3480e6', sx: 2.05 }); qs.add(tCrush);

// ---------- 3段目. 丘の上の学校（x=100）。大きな寮の建物、門、まくら投げで大さわぎの窓 ----------
const BX = 100;
{ const gr = box(40, 0.04, 30, mat('#7aa86a')); gr.position.set(BX, 0.03, -10); qs.add(gr);
  const bd = box(14, 6, 4, mat('#e8dcc8')); bd.position.set(BX, 3, -16); qs.add(bd); const rf = box(14.4, 0.4, 4.4, mat('#8a4a3a')); rf.position.set(BX, 6.2, -16); qs.add(rf);
  const pth = box(2.4, 0.05, 12, mat('#c8b890')); pth.position.set(BX, 0.05, -8); qs.add(pth);
  for (const s of [-1, 1]) { const gp = box(0.5, 2.4, 0.5, mat('#7a6a5a')); gp.position.set(BX + s * 1.6, 1.2, -3); qs.add(gp); }
  const gt = box(3.7, 0.3, 0.3, mat('#5a4a3a')); gt.position.set(BX, 2.5, -3); qs.add(gt);
  for (let i = 0; i < 8; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), mat('#4a7a3a')); t.position.set(BX + (i < 4 ? -9 - i * 2.4 : 9 + (i - 4) * 2.4), 2.2, -10 - (i % 2) * 3); qs.add(t); } }
const WIN3 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const w = box(1.2, 1.1, 0.06, gl('#f8e8b0')); w.position.set(BX - 5.5 + c * 2.2, 1.7 + r * 2.4, -13.97); qs.add(w); WIN3.push(w); }
const PIL3 = []; for (let i = 0; i < 5; i++) { const p = box(0.4, 0.15, 0.3, mat('#ffffff')); qs.add(p); PIL3.push(p); }
const NEW3 = person(GIRLB, BX, -4.2, Math.PI);
const BAG3 = box(0.4, 0.5, 0.25, mat('#5a3a2a')); BAG3.position.set(0, -0.6, 0.1); NEW3.userData.arms[0].add(BAG3);
const tDorm = tag('全寮制の学校に、転校する', { size: 50, w: 760, bg: '#14161c', sx: 1.8 }); qs.add(tDorm);
const tLoud = tag('寮の毎日は、にぎやかすぎる', { size: 50, w: 760, bg: '#3480e6', sx: 1.8 }); qs.add(tLoud);

// ---------- 4段目. 寮の二人部屋（x=150）。並んだ2つのベッド、かばんを置く主人公と、窓ぎわの彼。胸の前で手をにぎる ----------
const CX = 150;
room(CX, '#e8e0d0', '#a88a6a');
{ const wn = box(1.8, 1.4, 0.05, gl('#cfe6f8')); wn.position.set(CX + 1.2, 2.1, -5.83); qs.add(wn);
  const L = new THREE.PointLight('#fff0d8', 2.4, 10); L.position.set(CX, 3.2, -2.2); qs.add(L); }
bed(CX - 1.8, -4.4, '#8ab0d8'); bed(CX + 2.6, -4.4, '#d8a8a8');
const HERO4 = person(GIRLB, CX - 0.6, -2.6, -0.5);
const JUMP4 = person(JUMPS, CX + 1.4, -4.6, -0.3);
const LOCKED4 = tag('！', { size: 90, w: 130, h: 130, bg: '#e24050', sx: 0.4 }); qs.add(LOCKED4);
const tSame = tag('あこがれの彼と、まさかの同じ部屋', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tSame);
const tSecret = tag('でも、ある秘密は絶対に言えない', { size: 46, w: 860, bg: '#3480e6', sx: 1.95 }); qs.add(tSecret);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶ本（まんが） ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#6a9ad8' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#8ab8ff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const BOOK5 = new THREE.Group(); { const cv = box(0.7, 0.95, 0.12, mat('#e86a9a')); BOOK5.add(cv); const pg = box(0.66, 0.9, 0.1, mat('#fffaf0')); pg.position.set(0.03, 0, 0.02); BOOK5.add(pg);
  for (let i = 0; i < 3; i++) { const fr = box(0.5, 0.22, 0.01, mat('#3a3a3a')); fr.position.set(0.03, 0.28 - i * 0.28, 0.075); BOOK5.add(fr); const in2 = box(0.46, 0.18, 0.012, mat('#ffffff')); in2.position.set(0.03, 0.28 - i * 0.28, 0.078); BOOK5.add(in2); } }
BOOK5.position.set(DX + 0.6, 1.95, -3.4); qs.add(BOOK5);
const t2007 = tag('2007年の、日本の学園ドラマ', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2007);
const tManga = tag('人気まんがが、原作', { size: 54, w: 620, bg: '#3480e6', sx: 1.55 }); qs.add(tManga);

// ---------- 6段目. 寮の廊下（x=250）。ずらりと並ぶ男子たち、その中に紛れこんだ主人公と、ピンクの花びら ----------
const EX = 250;
{ const fl = box(6, 0.04, 20, mat('#b89a74')); fl.position.set(EX, 0.03, -8); qs.add(fl);
  for (const s of [-1, 1]) { const wl = box(0.2, 3.4, 20, mat('#eae0d0')); wl.position.set(EX + s * 3, 1.7, -8); qs.add(wl);
    for (let i = 0; i < 5; i++) { const d = box(0.06, 2.0, 0.9, mat('#8a6a4a')); d.position.set(EX + s * 2.88, 1.0, -2 - i * 3.4); qs.add(d); } }
  const L = new THREE.PointLight('#fff0d8', 3, 16); L.position.set(EX, 3, -4); qs.add(L); }
const BOYS6 = BOYS.map((o, i) => person(o, EX + (i % 2 ? 1.5 : -1.5), -3.0 - i * 1.3, i % 2 ? -1.2 : 1.2));
const HERO6 = person(GIRLB, EX, -2.2, 0);
const PETAL6 = []; for (let i = 0; i < 26; i++) { const p = box(0.08, 0.01, 0.06, gl(i % 2 ? '#ffb8d0' : '#ffd8e6')); qs.add(p); PETAL6.push(p); }
const tBoys = tag('女子だとバレずに、男子校で生活', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tBoys);
const tIke = tag('イケメンだらけの寮で、ドタバタ青春', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tIke);

// ---------- shots ----------
const ALL = [tCut, tResolve, tGirl, tCrush, tDorm, tLoud, tSame, tSecret, t2007, tManga, tBoys, tIke, Q1, HEART2, LOCKED4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotMirror(t, quiz = 0) { // 1段目 0〜9：ある日、女の子が長い髪をばっさり。何か、大きな決心をしたみたい（0秒目がサムネ）
  base(); S.aim(0, -3); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const cut = !quiz && t > 4.6; GIRL1.visible = !cut; GIRL1B.visible = cut;
  GIRL1.userData.arms[1].rotation.x = -2.6 + Math.sin(t * 6) * 0.15; GIRL1.userData.arms[1].rotation.z = 0.3;
  LOCK1.forEach((l, i) => l.visible = quiz ? i < 3 : t > 2 + i * 0.25);
  GIRL1B.userData.head.rotation.y = Math.sin(t * 0.8) * 0.2; GIRL1B.userData.arms[0].rotation.x = cut ? -0.4 : 0;
  Q1.position.set(-1.0, 2.6, -4.4); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  look(lerp(1.4, 1.0, u), lerp(1.7, 1.6, u), lerp(0.4, -0.4, u), 0.2, 1.5, -4.4, 62);
  pin(tCut, 1.05); pin(tResolve, 1.05);
  if (!quiz) { tCut.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tCut.visible = false; tResolve.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotJump(t) { // 2段目 9〜17：主人公は、アメリカ帰りの女子高生。一目ぼれした、走り高跳びの選手がいる
  base(); S.aim(AX, -5); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.15, '#c87a40');
  const c = (t % 2.6) / 2.6; // 助走して背面跳び
  if (c < 0.5) { JUMP2.position.set(AX - 2 + c * 2 * 2.6, 0, -5.4 + c * 0.3); JUMP2.rotation.set(0, Math.PI / 2, 0); poseWalk(JUMP2, t * 14, 1.2); }
  else { const k = (c - 0.5) / 0.5; JUMP2.position.set(AX + 0.6 + k * 2.4, Math.sin(k * Math.PI) * 1.4, -5.4); JUMP2.rotation.set(0, Math.PI / 2, -Math.PI / 2 * Math.sin(k * Math.PI)); }
  GIRL2.userData.arms.forEach(a => a.rotation.x = -0.6);
  HEART2.position.set(AX - 0.4, 2.05 + Math.sin(t * 3) * 0.05, -0.6); HEART2.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 8);
  look(AX + lerp(-2.6, -2.2, u), lerp(1.9, 2.0, u), lerp(2.6, 2.0, u), AX + 0.6, 1.0, -5.0, 62);
  pin(tGirl, 1.05); pin(tCrush, 1.05);
  tGirl.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGirl.visible = false; tCrush.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSchool(t) { // 3段目 17〜25：全寮制の学校に、転校する。寮の毎日は、にぎやかすぎる
  base(); S.aim(BX, -8); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  NEW3.position.z = -4.2 - ease(clamp(t / 4)) * 1.6; if (t < 4) poseWalk(NEW3, t * 6, 0.7);
  const loud = t > 4.3; WIN3.forEach((w, i) => w.material.color.set(loud && (Math.floor(t * 4) + i) % 3 === 0 ? '#ffd060' : '#f8e8b0'));
  PIL3.forEach((p, i) => { p.visible = loud; const k = ((t * 0.9 + i / 5) % 1); p.position.set(BX - 4 + i * 2, 4.4 + Math.sin(k * Math.PI) * 1.6, -13.6 + k * 0.8); p.rotation.set(t * 3 + i, t * 2, 0); });
  const u = ease(t / 8);
  if (!loud) look(BX + lerp(0.3, 0.1, u), lerp(1.6, 1.8, u), lerp(1.6, 0.6, u), BX, 2.6, -12, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-0.6, -0.2, v), lerp(3.2, 3.6, v), lerp(-6.2, -7.0, v), BX, 3.8, -14, 64); }
  pin(tDorm, 1.05); pin(tLoud, 1.05);
  tDorm.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDorm.visible = false; tLoud.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoom(t) { // 4段目 25〜33：あこがれの彼と、まさかの同じ部屋。でも、ある秘密は絶対に言えない
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const sc = t > 4.3;
  HERO4.userData.head.rotation.y = sc ? 0 : 0.6; HERO4.rotation.y = sc ? 0.2 : -0.5;
  HERO4.userData.arms.forEach((a, i) => { a.rotation.x = sc ? -1.3 : 0; a.rotation.z = sc ? (i ? -0.5 : 0.5) : 0; });
  JUMP4.userData.head.rotation.y = Math.sin(t * 0.7) * 0.3;
  LOCKED4.position.set(CX - 1.25, 1.75, -2.4); LOCKED4.userData.pop((t - 4.8) / 0.3);
  const u = ease(t / 8);
  if (!sc) look(CX + lerp(-1.6, -1.2, u), lerp(1.8, 1.9, u), lerp(1.6, 1.0, u), CX + 0.6, 1.1, -4.0, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.6, 0.4, v), lerp(1.7, 1.7, v), lerp(0.6, 0.2, v), CX - 0.6, 1.4, -2.6, 58); }
  pin(tSame, 1.05); pin(tSecret, 1.05);
  tSame.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSame.visible = false; tSecret.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2007年の、日本の学園ドラマ。人気まんがが、原作
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.6, 0.45, 0.55 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  BOOK5.visible = t > 4.3; BOOK5.rotation.y = -0.3 + Math.sin(t) * 0.25;
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2007, 1.05); pin(tManga, 1.05);
  t2007.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2007.visible = false; tManga.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHall(t) { // 6段目 42〜49（決め手）：女子だとバレずに、男子校で生活。イケメンだらけの寮で、ドタバタ青春
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  BOYS6.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 1.2 + i) * 0.4; p.userData.arms[0].rotation.x = Math.sin(t * 2 + i) * 0.3; });
  HERO6.userData.head.rotation.y = Math.sin(t * 2.2) * 0.5; HERO6.position.z = -2.2 - t * 0.25; poseWalk(HERO6, t * 5, 0.4);
  PETAL6.forEach((p, i) => { const k = ((t * 0.25 + i / 26) % 1); p.position.set(EX - 2 + ((i * 37) % 40) / 10, 3.2 - k * 3.2, -1.5 - ((i * 13) % 50) / 10); p.rotation.set(t * 2 + i, t + i, 0); });
  const u = ease(t / 7);
  look(EX + lerp(0.3, -0.2, u), lerp(1.7, 1.8, u), lerp(1.6, 0.8, u), EX, 1.3, -6.0, 62);
  pin(tBoys, 1.05); pin(tIke, 1.05);
  if (t < 3.6) tBoys.userData.pop((t - 0.3) / 0.35); else tIke.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：このドラマ、わかった？（朝の部屋に戻る）
  shotMirror(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotMirror(t, 0) },
  { a: 9, b: 17, f: shotJump },
  { a: 17, b: 25, f: shotSchool },
  { a: 25, b: 33, f: shotRoom },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotHall },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, 'ある日、女の子が<br>長い髪をばっさり。'],
  [5.6, 9.0, '何か、大きな<br>決心をしたみたい。'],
  [9.2, 13.2, '主人公は、<br>アメリカ帰りの女子高生。'],
  [13.2, 17.0, '一目ぼれした、<br>走り高跳びの選手がいる。'],
  [17.2, 21.0, '全寮制の学校に、<br>転校する。'],
  [21.0, 25.0, '寮の毎日は、<br>にぎやかすぎる。'],
  [25.2, 29.0, 'あこがれの彼と、<br>まさかの同じ部屋。'],
  [29.0, 33.0, 'でも、ある秘密は<br>絶対に言えない。'],
  [33.2, 37.4, '2007年の、<br>日本の学園ドラマ。'],
  [37.4, 41.8, '人気まんがが、<br>原作。'],
  [42.2, 45.4, '女子だとバレずに、<br>男子校で生活。'],
  [45.4, 49.0, 'イケメンだらけの寮で、<br>ドタバタ青春。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>花ざかりの君たちへ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q157', v2: true, answer: '花ざかりの君たちへ～イケメン♂パラダイス～',
    title: 'このドラマのタイトルは？',
    titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 15710,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.2, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [4.6, 'bubble'], [9.0, 'whoosh'], [13.6, 'bubble'], [17.0, 'whoosh'], [21.0, 'bubble'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '花ざかりの君たちへ': 'はなざかりのきみたちへ', '2007年': 'にせんななねん', 'ある日': 'あるひ', '女の子': 'おんなのこ', '長い髪': 'ながいかみ', '何か': 'なにか', '大きな': 'おおきな', '決心': 'けっしん', '主人公': 'しゅじんこう', 'アメリカ帰り': 'アメリカがえり', '女子高生': 'じょしこうせい', '一目ぼれ': 'ひとめぼれ', '走り高跳び': 'はしりたかとび', '選手': 'せんしゅ', '全寮制': 'ぜんりょうせい', '学校': 'がっこう', '転校': 'てんこう', '寮': 'りょう', '毎日': 'まいにち', '彼': 'かれ', '同じ部屋': 'おなじへや', '秘密': 'ひみつ', '絶対': 'ぜったい', '言えない': 'いえない', '日本': 'にほん', '学園': 'がくえん', '人気': 'にんき', '原作': 'げんさく', '女子': 'じょし', '男子校': 'だんしこう', '生活': 'せいかつ', '青春': 'せいしゅん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\nある日、女の子が長い髪をばっさり。何か、大きな決心をしたみたい。主人公は、アメリカ帰りの女子高生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'FOD', 'ドラマ好き', '日本のドラマ'],
  },
});
applyQuizCards({ answer: '花ざかりの君たちへ<span style="display:block;font-size:52px;margin-top:12px">～イケメン♂パラダイス～</span>', info: 'Netflix・FOD｜日本のドラマ・全12話', answerSize: 88 });
