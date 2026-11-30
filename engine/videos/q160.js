import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #160 約束のネバーランド（アニメ・日本・2019年1月11日〜・第1期 全12話。Hulu・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/yue-shu-nonebarando（シーズン1・12話：Hulu, FOD で見放題）で2026/11/30確認。
//   Filmarks 4.0・レビュー42,601件 filmarks.com/animes/24/42）
// 確かめた事実（2026/11/30）：
//   ・Filmarks のあらすじ：突然終わりを告げた、ハウスの幸せな日常。大好きだったママ……。日常に潜んでいたあらゆる意図を解き明かしていく。
//     鬼vs子ども、命をかけた脱獄計画が始まる
//   ・ja.wikipedia.org 約束のネバーランド：原作は『週刊少年ジャンプ』の漫画。アニメ第1期 2019年1月11日〜3月29日・全12話。孤児院では、院のシスターで
//     「ママ」と慕われる女性のもとで、血縁関係のない兄弟姉妹たちが幸せに暮らしていた。特殊な勉強とテストで育てられ、6歳から12歳までの間に
//     里親の元へと送り出されると教えられていた。里親が見つかり外の世界に出ることになった子が人形を置き忘れたため、主人公たちはそれを届けに
//     近づくことを禁じられていた「門」へ行く。主人公は11歳の女の子で、毎日のテストで度々フルスコアを出す
// 構成（ヒント6段）：1 仲よしの子が里親のもとへ旅立つ・でも大事な人形を忘れていった → 2 主人公は孤児院でくらす11歳の女の子・毎日のテストは何度も満点
//   → 3 血のつながらないたくさんの兄弟・やさしいママのもとで幸せな毎日 → 4 人形を届けに行ってはいけない門へ・そこで見てはいけないものを見てしまう
//   → 5 2019年に放送された日本のアニメ・原作は週刊少年ジャンプのまんが → 6 決め手：子どもたちは鬼から逃げられるのか・命がけの脱獄計画がはじまる
// 門で見たものの中身・ママの正体・その後の展開は言わない。登場人物の名前・施設の名前は出さない。アニメの絵・キャラクターの見た目・ロゴは使わない。
// 鬼は6段目まで出さない（6段目も影だけ）。人は汎用の3D
const S = quizStage({ bg: '#cfe0ec', floor: '#7a9a6a', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16010);

const HERO = { skin: '#f4d3b5', hair: '#b86a30', shirt: '#f4f4f0', pants: '#f4f4f0', skirt: true };
const KIDS = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#f4f4f0', pants: '#f4f4f0' }, { skin: '#e8c09a', hair: '#6a4a2a', shirt: '#f4f4f0', pants: '#f4f4f0', long: true, skirt: true }, { skin: '#c8956a', hair: '#1a1410', shirt: '#f4f4f0', pants: '#f4f4f0' }, { skin: '#f4d3b5', hair: '#d8c8a0', shirt: '#f4f4f0', pants: '#f4f4f0' }, { skin: '#f1c9a5', hair: '#3a2418', shirt: '#f4f4f0', pants: '#f4f4f0', long: true, skirt: true }, { skin: '#e0b08a', hair: '#8a4a2a', shirt: '#f4f4f0', pants: '#f4f4f0' }];
const LEAVER = { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#f4f4f0', pants: '#f4f4f0', long: true, skirt: true, scale: 0.8 };
const MAMA = { skin: '#f1c9a5', hair: '#3a2a20', shirt: '#2a2a34', pants: '#2a2a34', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function doll() { const g = new THREE.Group(); const b = box(0.14, 0.18, 0.1, mat('#e8d8c8')); b.position.y = 0.09; g.add(b); const h = box(0.14, 0.13, 0.12, mat('#e8d8c8')); h.position.y = 0.25; g.add(h);
  for (const s of [-1, 1]) { const e = box(0.035, 0.16, 0.035, mat('#e8d8c8')); e.position.set(s * 0.04, 0.38, 0); g.add(e); } const bw = box(0.1, 0.04, 0.03, mat('#3a7ac8')); bw.position.set(0, 0.18, 0.06); g.add(bw); return g; }
function house(x, z) { const b = box(12, 6, 5, mat('#f4f0e8')); b.position.set(x, 3, z); qs.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.6, 4), mat('#5a6a8a')); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.42); rf.position.set(x, 7.3, z); qs.add(rf);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const w = box(1.0, 1.3, 0.06, mat('#8ab0c8')); w.position.set(x - 4 + c * 2, 1.6 + r * 2.6, z + 2.52); qs.add(w); }
  const dr = box(1.4, 2.2, 0.06, mat('#6a4a30')); dr.position.set(x, 1.1, z + 2.53); qs.add(dr); }

// ---------- 1段目. 白い大きな家の前（x=0）。手をふる子どもたち、門へ歩いていく小さな女の子、芝生に残された人形 ----------
house(0, -14);
for (let i = 0; i < 10; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 8), mat('#3a6a3a')); t.position.set(-14 + i * 3.1, 2, -20 - R() * 3); qs.add(t); }
const WAVE1 = KIDS.slice(0, 5).map((o, i) => person(o, -2.0 + i * 1.0, -7.5 - (i % 2) * 0.4, 0));
const LEAVE1 = person(LEAVER, 0.4, -4.4, Math.PI);
const CASE1 = box(0.35, 0.3, 0.15, mat('#8a5a3a')); CASE1.position.set(0, -0.6, 0); LEAVE1.userData.arms[0].add(CASE1);
const DOLL1 = doll(); DOLL1.position.set(-0.8, 0.03, -3.0); DOLL1.rotation.y = 0.5; DOLL1.scale.setScalar(1.3); qs.add(DOLL1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#8e5bd0', sx: 0.5 }); qs.add(Q1);
const tLeave = tag('仲よしの子が、里親のもとへ旅立つ', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tLeave);
const tDoll = tag('でも、大事な人形を忘れていった', { size: 46, w: 860, bg: '#8e5bd0', sx: 1.95 }); qs.add(tDoll);

// ---------- 2段目. 明るい勉強部屋（x=50）。机にならんでテストを受ける子どもたち、主人公の答案に並ぶ赤い丸 ----------
const AX = 50;
{ const fl = box(12, 0.04, 10, mat('#c8b090')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#f4f0e8')); wl.position.set(AX, 2, -9); qs.add(wl);
  for (let i = 0; i < 4; i++) { const w = box(1.4, 1.8, 0.06, gl('#e8f4ff')); w.position.set(AX - 4.5 + i * 3, 2.2, -8.83); qs.add(w); }
  const L = new THREE.PointLight('#fff4e0', 2.0, 14); L.position.set(AX, 3.6, -3); qs.add(L); }
const DESK2 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const d = box(0.9, 0.05, 0.6, mat('#e8d8b8')); d.position.set(AX - 2 + c * 2, 0.72, -3.2 - r * 2.2); qs.add(d);
  const lg = box(0.8, 0.7, 0.05, mat('#b8a888')); lg.position.set(AX - 2 + c * 2, 0.36, -3.45 - r * 2.2); qs.add(lg); const pp = box(0.4, 0.01, 0.5, mat('#ffffff')); pp.position.set(AX - 2 + c * 2, 0.755, -3.2 - r * 2.2); qs.add(pp); DESK2.push(pp); }
const KIDS2 = DESK2.map((d, i) => { const p = person(i === 1 ? HERO : KIDS[i % 6], d.position.x, d.position.z + 0.6, Math.PI); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.32; return p; });
const MARK2 = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.045, 16), gl('#e03030')); m.rotation.x = -Math.PI / 2; m.position.set(AX - 0.1 + (i % 2) * 0.12, 0.77, -3.4 + i * 0.09); qs.add(m); MARK2.push(m); }
const FULL2 = tag('満点', { size: 64, w: 220, h: 120, bg: '#e03030', sx: 0.4 }); qs.add(FULL2);
const tHero = tag('主人公は、孤児院でくらす11歳の女の子', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tHero);
const tTest = tag('毎日のテストは、何度も満点', { size: 48, w: 820, bg: '#8e5bd0', sx: 1.85 }); qs.add(tTest);

// ---------- 3段目. 食堂の長いテーブル（x=100）。たくさんの子どもたちと、やさしくほほえむ大人の女性 ----------
const BX = 100;
{ const fl = box(14, 0.04, 10, mat('#c8a880')); fl.position.set(BX, 0.03, -4); qs.add(fl); const wl = box(14, 4, 0.3, mat('#f4ece0')); wl.position.set(BX, 2, -9); qs.add(wl);
  const tb = box(1.4, 0.08, 7, mat('#f8f4ec')); tb.position.set(BX, 0.74, -4.5); qs.add(tb);
  for (let i = 0; i < 10; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.04, 14), mat('#ffffff')); pl.position.set(BX + (i % 2 ? 0.45 : -0.45), 0.8, -1.6 - Math.floor(i / 2) * 1.3); qs.add(pl); }
  const L = new THREE.PointLight('#ffe8c0', 2.6, 14); L.position.set(BX, 3.6, -4); qs.add(L); }
const KIDS3 = []; for (let i = 0; i < 10; i++) { const p = person(KIDS[i % 6], BX + (i % 2 ? 1.05 : -1.05), -1.6 - Math.floor(i / 2) * 1.3, i % 2 ? -Math.PI / 2 : Math.PI / 2); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.32; p.scale.setScalar(0.85); KIDS3.push(p); }
const MAMA3 = person(MAMA, BX, -8.2, 0);
const tFamily = tag('血のつながらない、たくさんの兄弟', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tFamily);
const tHappy = tag('やさしいママのもとで、幸せな毎日', { size: 44, w: 900, bg: '#8e5bd0', sx: 2.0 }); qs.add(tHappy);

// ---------- 4段目. 夜の門（x=150）。高い門と赤い光、人形を抱えて近づく主人公 → 門の前で立ちつくす ----------
const CX = 150;
{ const gr = box(30, 0.04, 30, mat('#1e2a1e')); gr.position.set(CX, 0.03, -10); qs.add(gr);
  for (const s of [-1, 1]) { const p = box(1.0, 6, 1.0, mat('#3a3a40')); p.position.set(CX + s * 3, 3, -12); qs.add(p); const wl = box(10, 5, 0.6, mat('#2e2e34')); wl.position.set(CX + s * 8.5, 2.5, -12); qs.add(wl); }
  for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4, 8), mat('#16261a')); t.position.set(CX - 12 + i * 2.2, 2, -4 - (i % 3) * 1.4 + (i % 2 ? 0 : -1)); if (Math.abs(t.position.x - CX) > 3) qs.add(t); } }
const GATE4 = new THREE.Group(); for (let k = 0; k < 11; k++) { const b = box(0.12, 5, 0.12, mat('#2a2a2e')); b.position.set(-2.5 + k * 0.5, 2.5, 0); GATE4.add(b); } GATE4.position.set(CX, 0, -12); qs.add(GATE4);
const RED4 = new THREE.PointLight('#ff3a2a', 0, 14); RED4.position.set(CX, 2.5, -15); qs.add(RED4);
const GLOWB4 = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), gl('#ff3a2a', 0.0)); GLOWB4.position.set(CX, 2.5, -13.5); qs.add(GLOWB4);
const HERO4 = person(HERO, CX, -5, Math.PI);
const DOLL4 = doll(); DOLL4.position.set(0, -0.62, 0.12); DOLL4.rotation.x = Math.PI; HERO4.userData.arms[0].add(DOLL4);
const tGate = tag('人形を届けに、行ってはいけない門へ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGate);
const tSaw = tag('そこで、見てはいけないものを見てしまう', { size: 40, w: 980, bg: '#8e5bd0', sx: 2.1 }); qs.add(tSaw);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶまんが雑誌 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#8a6aba' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#b08aff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const MAG5 = new THREE.Group(); { const cv = box(0.7, 1.0, 0.2, mat('#e8c030')); MAG5.add(cv); const pg = box(0.66, 0.96, 0.18, mat('#f8f4e8')); pg.position.set(0.03, 0, 0.02); MAG5.add(pg);
  const st = box(0.5, 0.18, 0.01, mat('#d83030')); st.position.set(0, 0.32, -0.105); MAG5.add(st); }
MAG5.position.set(DX + 0.6, 1.95, -3.4); qs.add(MAG5);
const t2019 = tag('2019年に放送された、日本のアニメ', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2019);
const tJump = tag('原作は、週刊少年ジャンプのまんが', { size: 44, w: 900, bg: '#8e5bd0', sx: 2.0 }); qs.add(tJump);

// ---------- 6段目. 夜の森（x=250）。高い壁の向こうに光る大きな目の影、手をつないで走る子どもたち ----------
const EX = 250;
{ const gr = box(30, 0.04, 30, mat('#16201a')); gr.position.set(EX, 0.03, -10); qs.add(gr);
  const wl = box(24, 4.5, 0.6, mat('#3a3a40')); wl.position.set(EX, 2.25, -16); qs.add(wl);
  for (let i = 0; i < 14; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4.4, 8), mat('#1a2e1e')); t.position.set(EX - 13 + i * 2, 2.2, -10 - (i % 3) * 1.6); qs.add(t); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), new THREE.MeshBasicMaterial({ color: '#f0e8c8', fog: false })); moon.position.set(EX + 8, 16, -50); qs.add(moon);
  const L = new THREE.PointLight('#a8b8e0', 2.0, 18); L.position.set(EX, 6, -4); qs.add(L); }
const ONI6 = new THREE.Group(); { const hd = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), mat('#0a0a10')); ONI6.add(hd);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), gl('#ff4a3a')); e.position.set(s * 1.1, 0.4, 2.7); ONI6.add(e); }
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 8), mat('#0a0a10')); h.position.set(s * 1.3, 2.9, 0); h.rotation.z = -s * 0.3; ONI6.add(h); } }
ONI6.position.set(EX + 1, 5.6, -20); qs.add(ONI6);
const RUN6 = [HERO, ...KIDS.slice(0, 4)].map((o, i) => person(o, EX - 2 + i * 1.0, -5 - (i % 2) * 0.6, 0));
const tOni = tag('子どもたちは、鬼から逃げられるのか', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tOni);
const tEscape = tag('命がけの、脱獄計画がはじまる', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(tEscape);

// ---------- shots ----------
const ALL = [tLeave, tDoll, tHero, tTest, tFamily, tHappy, tGate, tSaw, t2019, tJump, tOni, tEscape, Q1, FULL2];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotLeave(t, quiz = 0) { // 1段目 0〜9：仲よしの子が、里親のもとへ旅立つ。でも、大事な人形を忘れていった（0秒目がサムネ）
  base(); S.aim(0, -6); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const k = quiz ? 0.3 : clamp(t / 9); LEAVE1.position.z = -4.4 + k * 2.4; if (!quiz) poseWalk(LEAVE1, t * 5, 0.5); LEAVE1.rotation.y = 0;
  WAVE1.forEach((p, i) => { p.userData.arms[1].rotation.x = -2.6; p.userData.arms[1].rotation.z = Math.sin(t * 6 + i) * 0.4; });
  Q1.position.set(1.5, 2.1, -5.0); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const dl = !quiz && t > 4.6;
  const u = ease(t / 9);
  if (!dl) look(lerp(1.4, 1.0, u), lerp(1.6, 1.7, u), lerp(1.8, 1.2, u), -0.2, 1.4, -6.5, 62);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(-0.8 + lerp(0.9, 0.7, v), lerp(0.8, 0.7, v), -3.0 + lerp(1.6, 1.3, v), -0.8, 0.3, -3.6, 60); }
  pin(tLeave, 1.05); pin(tDoll, 1.05);
  if (!quiz) { tLeave.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tLeave.visible = false; tDoll.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotTest(t) { // 2段目 9〜17：主人公は、孤児院でくらす11歳の女の子。毎日のテストは、何度も満点
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
  KIDS2.forEach((p, i) => { p.userData.head.rotation.x = 0.5; p.userData.arms[1].rotation.x = -0.9 + Math.sin(t * 6 + i) * 0.08; });
  const mk = t > 4.3; KIDS2.forEach((p, i) => p.visible = !(mk && i >= 3)); MARK2.forEach((m, i) => m.visible = mk && t > 4.4 + i * 0.25);
  FULL2.position.set(AX + 0.4, 1.55, -3.3); FULL2.userData.pop((t - 5.8) / 0.3);
  const u = ease(t / 8);
  if (!mk) look(AX + lerp(-0.6, 0.6, u), lerp(2.2, 2.1, u), lerp(-8.0, -7.8, u), AX, 0.9, -3.2, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(0.25, 0.1, v), lerp(2.7, 2.6, v), lerp(-4.9, -4.7, v), AX, 1.0, -3.0, 62); }
  pin(tHero, 1.05); pin(tTest, 1.05);
  tHero.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHero.visible = false; tTest.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDining(t) { // 3段目 17〜25：血のつながらない、たくさんの兄弟。やさしいママのもとで、幸せな毎日
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
  KIDS3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 2 + i) * 0.3; p.userData.arms[i % 2].rotation.x = -0.8 + Math.sin(t * 5 + i) * 0.2; });
  MAMA3.userData.arms.forEach((a, i) => { a.rotation.x = -0.5; a.rotation.z = i ? -0.5 : 0.5; });
  const u = ease(t / 8);
  if (t < 4.3) look(BX + lerp(0.6, 0.2, u), lerp(2.6, 2.4, u), lerp(1.6, 0.8, u), BX, 0.8, -4.6, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.2, 0.0, v), lerp(1.8, 1.8, v), lerp(-4.4, -5.0, v), BX, 1.6, -8.2, 60); }
  pin(tFamily, 1.05); pin(tHappy, 1.05);
  tFamily.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFamily.visible = false; tHappy.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGate(t) { // 4段目 25〜33：人形を届けに、行ってはいけない門へ。そこで、見てはいけないものを見てしまう
  base(); S.aim(CX, -8); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.8, '#04060a');
  const k = ease(clamp(t / 4.3)); HERO4.position.z = -5 - k * 4.4; if (t < 4.3) poseWalk(HERO4, t * 5, 0.5); else { HERO4.userData.legs.forEach(l => l.rotation.x = 0); HERO4.userData.arms[1].rotation.x = -0.4; }
  const sw = t > 4.3; RED4.intensity = sw ? 5 + Math.sin(t * 6) * 1.5 : 0.6; GLOWB4.material.opacity = sw ? 0.25 + Math.sin(t * 5) * 0.06 : 0.04;
  const u = ease(t / 8);
  if (!sw) look(CX + lerp(0.8, 0.5, u), lerp(1.5, 1.6, u), lerp(-1.6, -4.4, u), CX, 2.2, -12, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); HERO4.rotation.y = Math.PI; look(CX + lerp(1.4, 1.1, v), lerp(1.5, 1.4, v), lerp(-7.2, -7.6, v), CX, 1.6, -11, 60); }
  pin(tGate, 1.05); pin(tSaw, 1.05);
  tGate.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGate.visible = false; tSaw.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2019年に放送された、日本のアニメ。原作は、週刊少年ジャンプのまんが
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.72, 0.3, 0.45 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  MAG5.visible = t > 4.3; MAG5.rotation.y = -0.3 + Math.sin(t) * 0.25;
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2019, 1.05); pin(tJump, 1.05);
  t2019.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2019.visible = false; tJump.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRun(t) { // 6段目 42〜49（決め手）：子どもたちは、鬼から逃げられるのか。命がけの、脱獄計画がはじまる
  base(); S.aim(EX, -8); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.25; S.darken(0.8, '#020408');
  ONI6.position.y = 5.6 + Math.sin(t * 0.8) * 0.3; ONI6.rotation.y = Math.sin(t * 0.5) * 0.3;
  RUN6.forEach((p, i) => { p.position.z = -5 - (i % 2) * 0.6 + t * 0.6; poseWalk(p, t * 10 + i, 1.1); });
  const u = ease(t / 7);
  look(EX + lerp(0.6, 0.2, u), lerp(1.6, 2.0, u), lerp(1.8, 2.8, u), EX, 3.0, -12, 64);
  pin(tOni, 1.05); pin(tEscape, 1.05);
  if (t < 3.6) tOni.userData.pop((t - 0.3) / 0.35); else tEscape.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（白い家の前に戻る）
  shotLeave(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotLeave(t, 0) },
  { a: 9, b: 17, f: shotTest },
  { a: 17, b: 25, f: shotDining },
  { a: 25, b: 33, f: shotGate },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotRun },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '仲よしの子が、<br>里親のもとへ旅立つ。'],
  [5.6, 9.0, 'でも、大事な人形を<br>忘れていった。'],
  [9.2, 13.2, '主人公は、孤児院でくらす<br>11歳の女の子。'],
  [13.2, 17.0, '毎日のテストは、<br>何度も満点。'],
  [17.2, 21.0, '血のつながらない、<br>たくさんの兄弟。'],
  [21.0, 25.0, 'やさしいママのもとで、<br>幸せな毎日。'],
  [25.2, 29.0, '人形を届けに、<br>行ってはいけない門へ。'],
  [29.0, 33.0, 'そこで、見てはいけない<br>ものを見てしまう。'],
  [33.2, 37.4, '2019年に放送された、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は、週刊少年<br>ジャンプのまんが。'],
  [42.2, 45.4, '子どもたちは、<br>鬼から逃げられるのか。'],
  [45.4, 49.0, '命がけの、<br>脱獄計画がはじまる。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>約束のネバーランド。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q160', v2: true, answer: '約束のネバーランド',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'tension', seed: 16010,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 5.6, 9.4, 13.2, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [5.6, 'bubble'], [9.0, 'whoosh'], [14.6, 'bubble'], [17.0, 'whoosh'], [21.0, 'bubble'], [25.0, 'whoosh'], [29.0, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '約束のネバーランド': 'やくそくのネバーランド', '2019年': 'にせんじゅうきゅうねん', '仲よし': 'なかよし', '子': 'こ', '里親': 'さとおや', '旅立つ': 'たびだつ', '大事な': 'だいじな', '人形': 'にんぎょう', '忘れていった': 'わすれていった', '主人公': 'しゅじんこう', '孤児院': 'こじいん', '11歳': 'じゅういっさい', '女の子': 'おんなのこ', '毎日': 'まいにち', '何度も': 'なんども', '満点': 'まんてん', '血のつながらない': 'ちのつながらない', '兄弟': 'きょうだい', '幸せ': 'しあわせ', '届けに': 'とどけに', '行っては': 'いっては', '門': 'もん', '見てはいけない': 'みてはいけない', '見てしまう': 'みてしまう', '放送': 'ほうそう', '日本': 'にほん', '原作': 'げんさく', '週刊少年ジャンプ': 'しゅうかんしょうねんジャンプ', '子ども': 'こども', '鬼': 'おに', '逃げられる': 'にげられる', '命がけ': 'いのちがけ', '脱獄計画': 'だつごくけいかく', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n仲よしの子が、里親のもとへ旅立つ。でも、大事な人形を忘れていった。主人公は、孤児院でくらす11歳の女の子。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'FOD', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: '約束の<br>ネバーランド', info: 'Hulu・FOD｜日本のアニメ・全12話', answerSize: 112 });
