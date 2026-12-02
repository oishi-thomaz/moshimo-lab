import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #179 オッドタクシー（アニメ・日本・2021年4月6日〜6月29日・全13話。Hulu・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/otsudotakushi（シーズン1：Netflix・Hulu・U-NEXT・FOD ほかで見放題）で2026/12/02確認。
//   Filmarks 4.2・レビュー53,394件 filmarks.com/animes/2366/3033）
// 確かめた事実（2026/12/02）：
//   ・アニメハック anime.eiga.com/program/109169 のあらすじ：お客さん、どちらまで？見慣れた街のはずなのに、この街は少しなにかが違う気がする。
//     平凡な毎日を送るタクシー運転手・小戸川。身寄りはなく、他人とあまり関わらない、少し偏屈で無口な変わり者。趣味は寝る前に聞く落語と仕事中に聞くラジオ。
//     彼が運ぶのは、どこかクセのある客ばかり。バズりたくてしょうがない大学生、何かを隠す看護師、いまいち売れない芸人コンビ、街のゴロツキ、売出し中のアイドル…
//     何でも無いはずの人々の会話は、やがて失踪した1人の少女へと繋がっていく
//   ・ja.wikipedia.org オッドタクシー ：P.I.C.S.とOLMの共同制作によるテレビアニメ。2021年4月から6月までテレビ東京ほかにて放送（2021年4月6日 - 6月29日・全13話）。
//     現代の東京らしき街が舞台だが、登場するキャラクターは全員擬人化した動物の姿をしている。漫画家の此元和津也が本作で初めてオリジナルテレビアニメの脚本を務める。
//     主人公は個人タクシー運転手のセイウチ。41歳
// 構成（ヒント6段）：1 夜の街を走る、1台のタクシー・乗ってくるのは、クセのある客ばかり → 2 主人公は、無口で偏屈な運転手・身寄りはなく、人とあまり関わらない
//   → 3 見慣れた街なのに、何かが少し違う・楽しみは、寝る前の落語と仕事中のラジオ → 4 バズりたい大学生、何かを隠す看護師・何でもない会話が、失踪した少女につながる
//   → 5 2021年放送の、日本のテレビアニメ・全13話、脚本は漫画家の此元和津也 → 6 決め手：登場人物は、みんな動物の姿・主人公は、41歳のセイウチの運転手
// 結末・事件の真相・最終回で明かされること・犯人は言わない。登場人物の名前・グループ名は出さない。アニメの絵・キャラクターの見た目（動物のデザイン）・ロゴは使わない。
//   人は汎用の3D（動物の姿は字幕だけで伝える）
const S = quizStage({ bg: '#12162a', floor: '#2a2c34', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(17910);

const DRIVER = { skin: '#d8b090', hair: '#3a3a3a', shirt: '#4a5a4a', pants: '#2a2e2a', bald: true, scale: 1.1 };
const STUDENT = { skin: '#f1c9a5', hair: '#c88a3a', shirt: '#e86a3a', pants: '#2a3a6a' };
const NURSE = { skin: '#f4d3b5', hair: '#2a2018', shirt: '#f4f4f0', pants: '#f4f4f0', long: true, skirt: true };
const PASS = [{ skin: '#e0b08a', hair: '#1a1a22', shirt: '#3a3a44', pants: '#2a2a30', tie: true }, { skin: '#f4d3b5', hair: '#d84a8a', shirt: '#e8a0c8', pants: '#3a3a44', long: true, skirt: true }, { skin: '#c89070', hair: '#1a1410', shirt: '#5a3a2a', pants: '#2a2a30' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function shop(x, z, w, h, c, ry = 0) { const g = new THREE.Group(); const b = box(w, h, 3, mat(c)); b.position.y = h / 2; g.add(b);
  for (let y = 1.0; y < h - 0.6; y += 1.2) for (let i = 0; i < 3; i++) if (R() > 0.3) { const wn = box(w / 5, 0.5, 0.04, gl(R() > 0.5 ? '#ffd88a' : '#9ad0f0')); wn.position.set(-w / 3 + i * w / 3, y, 1.53); g.add(wn); }
  const sg = box(w * 0.7, 0.5, 0.06, gl(['#e2384a', '#3ac8a0', '#f0c040', '#8a5ae0'][Math.floor(R() * 4)])); sg.position.set(0, 2.6, 1.56); g.add(sg);
  g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function taxi(c = '#e8c040') { const g = new THREE.Group(); const b = box(1.7, 0.6, 3.8, mat(c)); b.position.y = 0.55; g.add(b); const cab = box(1.5, 0.55, 1.9, mat(c)); cab.position.set(0, 1.12, -0.1); g.add(cab);
  const wsf = box(1.4, 0.45, 0.04, gl('#2a3a4a')); wsf.position.set(0, 1.12, 0.86); g.add(wsf); const sign = box(0.5, 0.22, 0.2, gl('#fff4c8')); sign.position.set(0, 1.5, -0.1); g.add(sign);
  for (const sx of [-1, 1]) for (const sz of [-1.2, 1.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 12), mat('#1a1a1a')); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.82, 0.32, sz); g.add(w); }
  for (const sx of [-1, 1]) { const hl = box(0.3, 0.14, 0.04, gl('#fff8d8')); hl.position.set(sx * 0.55, 0.6, 1.92); g.add(hl); } qs.add(g); return g; }

// ---------- 1段目. 夜の大通り（x=20）。ネオンの街を走る黄色いタクシー → 歩道で手をあげる客たち ----------
const AX = 20;
{ const fl = box(30, 0.04, 80, mat('#22242c')); fl.position.set(AX, 0.02, -20); qs.add(fl); const rd = box(7, 0.05, 80, mat('#2e3038')); rd.position.set(AX, 0.04, -20); qs.add(rd);
  for (let i = 0; i < 12; i++) { const ln = box(0.2, 0.06, 1.4, mat('#d8d4c8')); ln.position.set(AX, 0.06, 6 - i * 5); qs.add(ln); } }
for (let i = 0; i < 9; i++) { shop(AX - 7, 4 - i * 6, 5, 4 + R() * 6, ['#3a3448', '#2e3a48', '#483a3a'][i % 3], Math.PI / 2); shop(AX + 7, 4 - i * 6, 5, 4 + R() * 6, ['#2e3a48', '#3a3448', '#3a4838'][i % 3], -Math.PI / 2); }
const TAXI1 = taxi();
const HAIL1 = PASS.map((o, i) => person(o, AX + 4.2, -6 - i * 2.2, -Math.PI / 2));
const LAMPS1 = []; for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#ffb070', 2.2, 10); l.position.set(AX + (i % 2 ? 3 : -3), 4, 2 - i * 9); qs.add(l); LAMPS1.push(l); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tTaxi = tag('夜の街を走る、1台のタクシー', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tTaxi);
const tOdd = tag('乗ってくるのは、クセのある客ばかり', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tOdd);

// ---------- 2段目. タクシーの車内（x=70）。後ろの席から見た運転手、光るメーター、窓の外を流れる街の灯り ----------
const BX = 70;
const CAB2 = new THREE.Group(); { const fl = box(1.8, 0.05, 3.2, mat('#2a2a2e')); fl.position.y = 0.3; CAB2.add(fl);
  const dash = box(1.7, 0.5, 0.5, mat('#1e1e22')); dash.position.set(0, 1.0, 1.4); CAB2.add(dash); const ws = box(1.6, 0.7, 0.04, gl('#1a2238')); ws.position.set(0, 1.6, 1.62); CAB2.add(ws);
  const roof = box(1.8, 0.06, 3.2, mat('#3a3a40')); roof.position.y = 2.05; CAB2.add(roof); for (const sx of [-1, 1]) { const win = box(0.04, 0.6, 2.6, gl('#141a2c')); win.position.set(sx * 0.9, 1.55, 0); CAB2.add(win); const dr = box(0.04, 0.9, 3.0, mat('#3a3a40')); dr.position.set(sx * 0.9, 0.8, 0); CAB2.add(dr); }
  const seatF = box(0.6, 0.25, 0.6, mat('#4a4a52')); seatF.position.set(-0.4, 0.55, 0.6); CAB2.add(seatF); const seatF2 = box(0.6, 0.25, 0.6, mat('#4a4a52')); seatF2.position.set(0.4, 0.55, 0.6); CAB2.add(seatF2);
  const seatB = box(1.6, 0.4, 0.6, mat('#4a4a52')); seatB.position.set(0, 0.6, -1.0); CAB2.add(seatB); }
CAB2.position.set(BX, 0, 0); qs.add(CAB2);
const METER2 = box(0.2, 0.08, 0.04, gl('#3aff8a')); METER2.position.set(BX + 0.15, 1.3, 1.16); qs.add(METER2);
const RADIO2 = box(0.2, 0.07, 0.04, gl('#ffb040')); RADIO2.position.set(BX + 0.15, 1.16, 1.16); qs.add(RADIO2);
const DRV2 = person({ ...DRIVER, scale: 1.0 }, BX - 0.4, 0.6, 0, 0); sit(DRV2, -0.12); DRV2.userData.arms.forEach(a => a.rotation.x = -1.1);
const WHEEL2 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 20), mat('#1a1a1a')); WHEEL2.position.set(BX - 0.4, 1.25, 1.05); WHEEL2.rotation.x = -0.4; qs.add(WHEEL2);
const STREAK2 = []; for (let i = 0; i < 14; i++) { const s = box(0.02, 0.06 + R() * 0.15, 0.4 + R() * 0.6, gl(['#ffd88a', '#e2384a', '#3ac8f0', '#f0c040'][i % 4])); qs.add(s); STREAK2.push(s); }
const tQuiet = tag('主人公は、無口で偏屈な運転手', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tQuiet);
const tAlone = tag('身寄りはなく、人とあまり関わらない', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tAlone);

// ---------- 3段目. 窓から見た夜の街（x=120）→ 小さな部屋、ふとんの横で光る小さなラジオ ----------
const CX = 120;
{ const fl = box(6, 0.04, 6, mat('#5a4a3a')); fl.position.set(CX, 0.03, -1); qs.add(fl); const wl = box(6, 4, 0.2, mat('#3a3a48')); wl.position.set(CX, 2, -4); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 4, 6, mat('#343442')); sw.position.set(CX + s * 3, 2, -1); qs.add(sw); } const ce = box(6, 0.2, 6, mat('#1a1a20')); ce.position.set(CX, 3.0, -1); qs.add(ce);
  const futon = box(1.2, 0.18, 2.2, mat('#e8e0d0')); futon.position.set(CX - 0.8, 0.12, -2.4); qs.add(futon); const blk = box(1.2, 0.12, 1.4, mat('#4a6a9a')); blk.position.set(CX - 0.8, 0.26, -2.0); qs.add(blk); const pil = box(0.6, 0.14, 0.35, mat('#ffffff')); pil.position.set(CX - 0.8, 0.28, -3.25); qs.add(pil); }
const WIN3 = box(2.0, 1.4, 0.04, gl('#1a2238')); WIN3.position.set(CX + 1.2, 1.8, -3.88); qs.add(WIN3);
for (let i = 0; i < 12; i++) { const l = box(0.08, 0.08, 0.02, gl(['#ffd88a', '#e2384a', '#3ac8f0'][i % 3])); l.position.set(CX + 0.35 + R() * 1.7, 1.2 + R() * 1.1, -3.85); qs.add(l); }
const RADIO3 = new THREE.Group(); { const b = box(0.42, 0.26, 0.16, mat('#8a5a3a')); RADIO3.add(b); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), mat('#2a2a2a')); sp.position.set(-0.09, 0, 0.085); RADIO3.add(sp); const dl = box(0.12, 0.06, 0.01, gl('#ffb040')); dl.position.set(0.11, 0.04, 0.085); RADIO3.add(dl); const ant = box(0.01, 0.35, 0.01, mat('#aaaaaa')); ant.position.set(0.16, 0.3, 0); ant.rotation.z = -0.4; RADIO3.add(ant); }
RADIO3.position.set(CX + 0.05, 0.14, -3.0); qs.add(RADIO3);
const NOTES3 = []; for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(new THREE.TorusGeometry(0.05 + i * 0.04, 0.008, 6, 20), gl('#ffd88a', 0.6)); n.rotation.y = 0; qs.add(n); NOTES3.push(n); }
const DRV3 = person({ ...DRIVER, shirt: '#8a8a9a' }, CX - 0.8, -2.2, 0, 0.05); DRV3.rotation.x = -Math.PI / 2; DRV3.position.set(CX - 0.8, 0.42, -1.6);
const L3 = new THREE.PointLight('#ffc080', 2.0, 5); L3.position.set(CX, 1.0, -2.4); qs.add(L3);
const tOff = tag('見慣れた街なのに、何かが少し違う', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tOff);
const tRakugo = tag('楽しみは、寝る前の落語と仕事中のラジオ', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRakugo);

// ---------- 4段目. 後ろの席に乗る客（x=70 の車内を使い回し）→ 夜の電柱に貼られた、顔の見えない尋ね人の紙 ----------
const STU4 = person(STUDENT, BX - 0.4, -1.0, 0, 0.25); const CL4 = new THREE.PointLight('#ffe0b0', 2.0, 4); CL4.position.set(BX, 1.85, 0.2); qs.add(CL4); sit(STU4, -0.08);
const NUR4 = person(NURSE, BX + 0.4, -1.0, 0, 0.25); sit(NUR4, -0.08);
const PHONE4 = box(0.08, 0.15, 0.015, gl('#9ad0f0')); qs.add(PHONE4);
const PX = 170;
{ const fl = box(12, 0.04, 12, mat('#22242c')); fl.position.set(PX, 0.02, -2); qs.add(fl); const wl = box(12, 6, 0.2, mat('#2a2a34')); wl.position.set(PX, 3, -5); qs.add(wl);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 6, 12), mat('#8a8a86')); pole.position.set(PX, 3, -4.6); qs.add(pole); }
const POSTER4 = new THREE.Group(); { const p = box(0.7, 0.95, 0.02, mat('#f4f0e4')); POSTER4.add(p); const ph = box(0.4, 0.45, 0.01, mat('#c8c4bc')); ph.position.set(0, 0.16, 0.015); POSTER4.add(ph);
  const hd = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), mat('#5a5a5a')); hd.position.set(0, 0.24, 0.022); POSTER4.add(hd); const sh = box(0.26, 0.12, 0.01, mat('#5a5a5a')); sh.position.set(0, 0.05, 0.022); POSTER4.add(sh);
  for (let i = 0; i < 4; i++) { const l = box(0.5 - (i % 2) * 0.12, 0.03, 0.01, mat('#8a8a8a')); l.position.set(0, -0.15 - i * 0.07, 0.016); POSTER4.add(l); } }
POSTER4.position.set(PX, 1.8, -4.42); qs.add(POSTER4);
const L4 = new THREE.SpotLight('#fff0c8', 8, 9, 0.5, 0.5, 1); L4.position.set(PX + 0.5, 4.5, -2.5); L4.target.position.set(PX, 1.8, -4.4); qs.add(L4); qs.add(L4.target);
const tFolks = tag('バズりたい大学生、何かを隠す看護師', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tFolks);
const tGirl = tag('何でもない会話が、失踪した少女につながる', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tGirl);

// ---------- 5段目. 夜の居間のテレビ（x=220） ----------
const EX = 220;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(8, 8, 0.2, mat('#2e2a34')); wl.position.set(EX, 4, -5.2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 8, 7, mat('#2a2630')); sw.position.set(EX + s * 4, 4, -2); qs.add(sw); } const ce = box(8, 0.2, 7, mat('#141418')); ce.position.set(EX, 4.5, -2);  qs.add(ce);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a2a')); sofa.position.set(EX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(EX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#d8b040' })); SCR5.position.set(EX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(EX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#ffd070', 3, 8); L5.position.set(EX, 1.6, -3.8); qs.add(L5);
const N13 = tag('13', { size: 96, w: 200, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.6 }); qs.add(N13);
const t2021 = tag('2021年放送の、日本のテレビアニメ', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2021);
const tWriter = tag('全13話、脚本は漫画家の此元和津也', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tWriter);

// ---------- 6段目. 雨上がりの夜のタクシー乗り場（x=270）。並ぶ客たち → 止まっている黄色いタクシーと大きな運転手の影 ----------
const FX = 270;
{ const fl = box(30, 0.04, 30, mat('#2a2c34')); fl.position.set(FX, 0.02, -6); qs.add(fl);
  for (let i = 0; i < 5; i++) shop(FX - 10 + i * 5, -14, 4.6, 4 + R() * 5, ['#3a3448', '#2e3a48', '#483a3a'][i % 3]);
  const sh = box(5, 0.1, 1.6, mat('#5a5a62')); sh.position.set(FX + 2.2, 2.6, -3.6); qs.add(sh); for (const sx of [0, 4.4]) { const p = box(0.1, 2.6, 0.1, mat('#5a5a62')); p.position.set(FX + sx, 1.3, -3.0); qs.add(p); } }
const LINE6 = [STUDENT, NURSE, ...PASS].map((o, i) => person(o, FX + 0.6 + i * 0.75, -3.6, -Math.PI / 2));
const TAXI6 = taxi(); TAXI6.position.set(FX - 2.2, 0, -1.6); TAXI6.rotation.y = 0.15;
const L6 = new THREE.PointLight('#ffd890', 3, 12); L6.position.set(FX, 4, 0); qs.add(L6);
const tAnimals = tag('登場人物は、みんな動物の姿', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tAnimals);
const tWalrus = tag('主人公は、41歳のセイウチの運転手', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tWalrus);

// ---------- shots ----------
const ALL = [tTaxi, tOdd, tQuiet, tAlone, tOff, tRakugo, tFolks, tGirl, t2021, tWriter, tAnimals, tWalrus, Q1, N13];
function base() { S.reset(); ALL.forEach(x => x.visible = false); DRV2.visible = true; STU4.visible = false; NUR4.visible = false; PHONE4.visible = false; }

function shotStreet(t, quiz = 0) { // 1段目 0〜9：夜の街を走る、1台のタクシー。乗ってくるのは、クセのある客ばかり（0秒目がサムネ）
  base(); S.aim(AX, -10); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.6; S.darken(0.3, '#05060c');
  const k = quiz ? 2.0 : t; const hail = !quiz && t > 4.6;
  const tz = hail ? lerp(-2, -6, ease(clamp((t - 4.6) / 2.0))) : 6 - k * 1.8; TAXI1.position.set(AX + (hail ? lerp(1.6, 3.0, ease(clamp((t - 4.6) / 2))) : 1.6), 0, tz); TAXI1.rotation.y = Math.PI + (hail ? 0.15 : 0);
  HAIL1.forEach((p, i) => { p.userData.arms[0].rotation.x = hail && i === 0 ? -2.8 : 0; p.userData.arms[0].rotation.z = 0; });
  Q1.position.set(AX + 1.6, 2.6, tz); Q1.userData.pop(0);
  const u = ease(t / 4.6);
  if (!hail) look(AX + lerp(-1.4, -1.0, u), lerp(1.5, 1.6, u), tz - 5.8, AX + 1.6, 1.0, tz, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(0.4, 0.8, v), lerp(1.7, 1.8, v), lerp(-12, -12.5, v), AX + 3.2, 1.2, -5, 58); }
  pin(tTaxi, 1.0); pin(tOdd, 1.0);
  if (!quiz) { tTaxi.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tTaxi.visible = false; tOdd.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function streaks(t, speed = 6) { STREAK2.forEach((s, i) => { const sx = i % 2 ? 1 : -1; s.position.set(BX + sx * 1.3, 1.3 + (i % 5) * 0.12, 2 - ((t * speed + i * 0.7) % 6)); }); }
function shotCab(t) { // 2段目 9〜17：主人公は、無口で偏屈な運転手。身寄りはなく、人とあまり関わらない
  base(); S.aim(BX, 0); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.2; S.darken(0.8, '#04050a'); streaks(t);
  METER2.material.color.setHSL(0.4, 1, 0.45 + Math.sin(t * 4) * 0.05); DRV2.userData.head.rotation.y = 0;
  const u = ease(t / 8);
  if (t < 4.3) look(BX + lerp(0.35, 0.25, u), lerp(1.6, 1.55, u), lerp(-1.1, -0.8, u), BX - 0.3, 1.3, 1.2, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.6, 0.55, v), lerp(1.55, 1.5, v), lerp(1.3, 1.25, v), BX - 0.4, 1.5, 0.5, 64); DRV2.userData.head.rotation.y = 0.35; }
  pin(tQuiet, 0.6, 2.6); pin(tAlone, 0.6, 2.6);
  tQuiet.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tQuiet.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoom(t) { // 3段目 17〜25：見慣れた街なのに、何かが少し違う。楽しみは、寝る前の落語と仕事中のラジオ
  base(); S.aim(CX, -2); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.8, '#04050a');
  NOTES3.forEach((n, i) => { const k = (t * 0.5 + i / 4) % 1; n.position.set(RADIO3.position.x - 0.1, RADIO3.position.y + 0.1 + k * 0.4, RADIO3.position.z + 0.12 + k * 0.4); n.scale.setScalar(1 + k * 2); n.material.opacity = 0.6 * (1 - k); });
  const u = ease(t / 4.3);
  if (t < 4.3) look(CX + lerp(0.4, 0.6, u), lerp(1.7, 1.75, u), lerp(-1.0, -1.6, u), CX + 1.2, 1.8, -3.9, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.9, 0.7, v), lerp(1.1, 1.0, v), lerp(-0.6, -1.0, v), CX - 0.3, 0.3, -2.8, 58); }
  pin(tOff, 1.0); pin(tRakugo, 1.0);
  tOff.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tOff.visible = false; tRakugo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFolks(t) { // 4段目 25〜33：バズりたい大学生、何かを隠す看護師。何でもない会話が、失踪した少女につながる
  base(); lift(0); const poster = t > 4.3;
  if (!poster) { S.aim(BX, 0); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.75, '#04050a'); streaks(t, 5);
    STU4.visible = true; NUR4.visible = true; PHONE4.visible = true; DRV2.visible = false; STU4.userData.arms[1].rotation.x = -1.6; STU4.updateMatrixWorld(); STU4.userData.arms[1].localToWorld(PHONE4.position.set(0, -0.68, 0.08)); PHONE4.rotation.set(-0.6, 0, 0);
    NUR4.userData.head.rotation.y = -0.5 + Math.sin(t * 1.2) * 0.1; STU4.userData.head.rotation.x = 0.35; NUR4.userData.arms.forEach(a => a.rotation.x = -0.6);
    const u = ease(t / 4.3); look(BX + lerp(-0.1, 0.1, u), lerp(1.5, 1.45, u), lerp(1.3, 1.2, u), BX, 1.05, -1.0, 66); }
  else { S.aim(PX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#04050a'); const v = ease(clamp((t - 4.3) / 3.7));
    look(PX + lerp(0.6, 0.3, v), lerp(1.9, 1.85, v), lerp(-1.4, -2.2, v), PX, 1.75, -4.4, 54); }
  pin(tFolks, 1.0); pin(tGirl, 1.0);
  tFolks.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFolks.visible = false; tGirl.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2021年放送の、日本のテレビアニメ。全13話、脚本は漫画家の此元和津也
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#020204');
  SCR5.material.color.setHSL(0.12, 0.6, 0.5 + Math.sin(t * 3.1) * 0.06); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  N13.position.set(EX, 2.75, -4.4); N13.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.3, 0.3, u), 1.9, lerp(1.8, 0.8, u), EX, 2.0, -4.8, 62);
  pin(t2021, 1.0); pin(tWriter, 1.0);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; tWriter.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStand(t) { // 6段目 42〜49（決め手）：登場人物は、みんな動物の姿。主人公は、41歳のセイウチの運転手
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.4, '#04050a');
  const two = t > 3.6;
  LINE6.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 0.8 + i) * 0.2; });
  const u = ease(t / 3.6);
  if (!two) look(FX + lerp(2.4, 2.2, u), lerp(1.7, 1.65, u), lerp(1.8, 1.2, u), FX + 2.2, 1.3, -3.6, 58);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(FX + lerp(-0.4, -0.6, v), lerp(1.6, 1.5, v), lerp(3.6, 3.0, v), FX - 2.2, 0.9, -1.6, 56); }
  pin(tAnimals, 1.0); pin(tWalrus, 1.0);
  if (!two) tAnimals.userData.pop((t - 0.3) / 0.35); else tWalrus.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（夜の大通りに戻る）
  shotStreet(2.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotStreet(t, 0) },
  { a: 9, b: 17, f: shotCab },
  { a: 17, b: 25, f: shotRoom },
  { a: 25, b: 33, f: shotFolks },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotStand },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '夜の街を走る、<br>1台のタクシー。'],
  [5.6, 9.0, '乗ってくるのは、<br>クセのある客ばかり。'],
  [9.2, 13.2, '主人公は、<br>無口で偏屈な運転手。'],
  [13.2, 17.0, '身寄りはなく、<br>人とあまり関わらない。'],
  [17.2, 21.0, '見慣れた街なのに、<br>何かが少し違う。'],
  [21.0, 25.0, '楽しみは、寝る前の落語と<br>仕事中のラジオ。'],
  [25.2, 29.0, 'バズりたい大学生。<br>何かを隠す看護師。'],
  [29.0, 33.0, '何でもない会話が、<br>失踪した少女につながる。'],
  [33.2, 37.4, '2021年放送の、<br>日本のテレビアニメ。'],
  [37.4, 41.8, '全13話。脚本は、<br>漫画家の此元和津也。'],
  [42.2, 45.4, '登場人物は、<br>みんな動物の姿。'],
  [45.4, 49.0, '主人公は、41歳の<br>セイウチの運転手。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>オッドタクシー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q179', v2: true, answer: 'オッドタクシー',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 17910,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.4], [5.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'オッドタクシー': 'オッドタクシー', '夜の街': 'よるのまち', '走る': 'はしる', '1台': 'いちだい', '乗って': 'のって', '客': 'きゃく', '主人公': 'しゅじんこう', '無口': 'むくち', '偏屈': 'へんくつ', '運転手': 'うんてんしゅ', '身寄り': 'みより', '人と': 'ひとと', '関わらない': 'かかわらない', '見慣れた': 'みなれた', '何か': 'なにか', '少し': 'すこし', '違う': 'ちがう', '楽しみ': 'たのしみ', '寝る前': 'ねるまえ', '落語': 'らくご', '仕事中': 'しごとちゅう', '大学生': 'だいがくせい', '隠す': 'かくす', '看護師': 'かんごし', '何でもない': 'なんでもない', '会話': 'かいわ', '失踪': 'しっそう', '少女': 'しょうじょ', '2021年放送': 'にせんにじゅういちねんほうそう', '日本': 'にほん', '全13話': 'ぜんじゅうさんわ', '脚本': 'きゃくほん', '漫画家': 'まんがか', '此元和津也': 'このもとかづや', '登場人物': 'とうじょうじんぶつ', '動物': 'どうぶつ', '姿': 'すがた', '41歳': 'よんじゅういっさい', 'セイウチ': 'セイウチ', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n夜の街を走る、1台のタクシー。乗ってくるのは、クセのある客ばかり。主人公は、無口で偏屈な運転手。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'FOD', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: 'オッドタクシー', info: 'Hulu・FOD｜日本のアニメ・全13話', answerSize: 120 });
