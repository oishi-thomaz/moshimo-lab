import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #175 新世紀エヴァンゲリオン（アニメ・日本・1995年10月4日〜1996年3月27日・全26話。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/neon-genesis-evangelion（シーズン1・26エピソード。サブスクリプション：Netflix・Disney Plus・U-NEXT・
//   Amazon Prime Video ほか。終了の表示なし）で2026/12/02確認。Filmarks 4.3・レビュー30,031件 filmarks.com/animes/40/63）
// 確かめた事実（2026/12/02）：
//   ・アニメハック anime.eiga.com/program/102473 ：西暦2015年。第3新東京市に、さまざまな特殊能力を持つ“使徒”が襲来した。主人公・碇シンジは、
//     人類が“使徒”に対抗する唯一の手段である人型決戦兵器エヴァンゲリオンの操縦者に抜擢されてしまう
//   ・ザテレビジョン thetv.jp/program/0000005004 ：庵野秀明原作、監督を務めるオリジナルSFアニメ。“セカンドインパクト”という大災害から15年後、
//     14歳の少年・碇シンジは、特務機関“NERV”の総司令である父・碇ゲンドウから呼び出される。そしてシンジは、汎用人型決戦兵器“エヴァンゲリオン”初号機の
//     パイロットとして謎の敵“使徒”と戦うことを命じられる。1995年10月4日-1996年3月27日／テレビ東京。全26話
// 構成（ヒント6段）：1 ある日、巨大な謎の敵が街にやってきた・人類が立ち向かう手段は、たったひとつ → 2 主人公は、14歳の少年・父から、とつぜん呼び出される
//   → 3 大災害から、15年後の世界・街の地下には、秘密の組織 → 4 組織のトップは、少年の父・命じられたのは、巨大な兵器に乗って戦うこと
//   → 5 1995年放送の、日本のテレビアニメ・全26話のSF、原作と監督は庵野秀明 → 6 決め手：謎の敵の名前は、使徒・少年が乗るのは、人型兵器の初号機
// 結末・敵や兵器の正体は言わない。登場人物の名前・組織名・街の名前は出さない。アニメの絵・キャラクターの見た目・ロボットや敵の有名なデザイン（角のある紫の機体・
//   赤い玉の敵・正八面体の敵・組織のピラミッドの建物・司令官の手を組むポーズ）・ロゴは使わない。人とロボットと敵は汎用の3D
const S = quizStage({ bg: '#9ec4dc', floor: '#6a7a6a', fogNear: 40, fogFar: 170 });
const qs = S.scene;
const R = rng(17510);

const BOY = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#f2f2ee', pants: '#2a2e3a' };
const DAD = { skin: '#e0b08a', hair: '#1a1410', shirt: '#24262c', pants: '#1e2026', scale: 1.08 };
const STAFF = [{ skin: '#f4d3b5', hair: '#4a3426', shirt: '#c8b890', pants: '#4a4a52', long: true, skirt: true }, { skin: '#e8b98f', hair: '#1a1a22', shirt: '#c8b890', pants: '#4a4a52' }, { skin: '#f1c9a5', hair: '#6a4a2a', shirt: '#c8b890', pants: '#4a4a52' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function bldg(x, z, w, h, d, c) { const b = box(w, h, d, mat(c)); b.position.set(x, h / 2, z); qs.add(b);
  for (let y = 1.5; y < h - 0.8; y += 1.6) { const s = box(w * 0.86, 0.35, 0.04, mat('#3a4656')); s.position.set(x, y, z + d / 2 + 0.02); qs.add(s); } return b; }
function mountain(x, z, r, h, c = '#5a7a5a') { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(c)); m.position.set(x, h / 2, z); qs.add(m); return m; }

// 汎用の巨大な敵（顔も玉もない、黒っぽい細長い巨人）
function giant() { const g = new THREE.Group(); const m = mat('#2c3036'); const body = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 10, 8), m); body.position.y = 13; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8), m); head.scale.y = 1.4; head.position.y = 19.5; g.add(head);
  const legs = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 1.2, 8, 0); const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.6, 8, 8), m); lg.position.y = -4; l.add(lg); g.add(l); legs.push(l); }
  const arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 2.0, 17, 0); const am = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.35, 10, 8), m); am.position.y = -5; a.add(am); a.rotation.z = s * 0.2; g.add(a); arms.push(a); }
  g.userData = { legs, arms }; qs.add(g); return g; }
// 汎用の人型ロボット（灰色の箱の組み合わせ。角なし・目は横長の光）
function robot() { const g = new THREE.Group(); const m = mat('#6a7080'), d = mat('#4a505c');
  const torso = box(3.2, 4.2, 2.0, m); torso.position.y = 9.6; g.add(torso); const chest = box(2.4, 1.6, 0.2, d); chest.position.set(0, 10.4, 1.05); g.add(chest);
  const hip = box(2.6, 1.0, 1.8, d); hip.position.y = 7.0; g.add(hip);
  for (const s of [-1, 1]) { const l = box(1.1, 6.4, 1.3, m); l.position.set(s * 0.8, 3.3, 0); g.add(l); const ft = box(1.3, 0.5, 2.0, d); ft.position.set(s * 0.8, 0.25, 0.3); g.add(ft);
    const sh = box(1.4, 1.2, 1.6, d); sh.position.set(s * 2.3, 11.2, 0); g.add(sh); const a = box(0.9, 5.0, 1.0, m); a.position.set(s * 2.3, 8.2, 0); g.add(a); }
  const head = box(1.4, 1.5, 1.4, m); head.position.y = 12.6; g.add(head); const eye = box(1.1, 0.22, 0.06, gl('#ffd860')); eye.position.set(0, 12.8, 0.72); g.add(eye);
  g.userData.eye = eye; qs.add(g); return g; }

// ---------- 1段目. 昼の街（x=20）。ビルの谷間の向こうに、巨大な影が歩いてくる → 迎え撃つのは、ひとつの兵器だけ ----------
const AX = 20;
{ const fl = box(60, 0.04, 80, mat('#7a8088')); fl.position.set(AX, 0.02, -20); qs.add(fl); const rd = box(6, 0.05, 80, mat('#4a4e56')); rd.position.set(AX, 0.04, -20); qs.add(rd);
  for (let i = 0; i < 8; i++) { const ln = box(0.25, 0.06, 1.6, mat('#e8e4d8')); ln.position.set(AX, 0.06, 4 - i * 5); qs.add(ln); } }
for (let i = 0; i < 7; i++) { bldg(AX - 7 - R() * 2, 2 - i * 7, 5, 6 + R() * 9, 5, ['#c8ccd2', '#b0b8c2', '#d6d2c8'][i % 3]); bldg(AX + 7 + R() * 2, 2 - i * 7, 5, 6 + R() * 9, 5, ['#b8c0c8', '#d0ccc4', '#c0c6ce'][i % 3]); }
for (let i = 0; i < 5; i++) mountain(AX - 40 + i * 20, -110 - (i % 2) * 10, 22, 28 + R() * 10, '#6a8a6a');
const GIANT1 = giant(); GIANT1.position.set(AX + 1, 0, -60); GIANT1.scale.setScalar(1.25);
const CAR1 = new THREE.Group(); { const b = box(1.8, 0.7, 3.6, mat('#c84a3a')); b.position.y = 0.6; CAR1.add(b); const c = box(1.5, 0.6, 1.8, mat('#2a3040')); c.position.set(0, 1.2, -0.2); CAR1.add(c); } CAR1.position.set(AX - 1.4, 0, 2); qs.add(CAR1);
const BOY1 = person(BOY, AX - 1.3, 3.4, Math.PI);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCome = tag('巨大な謎の敵が、街にやってきた', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tCome);
const tOnly = tag('立ち向かう手段は、たったひとつ', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tOnly);
const ROBOT1 = robot(); ROBOT1.position.set(AX - 2, -24, -30); ROBOT1.rotation.y = 0.4;

// ---------- 2段目. 夏の無人駅（x=70）。ホームのベンチの少年、手には1通の手紙。そして電話 ----------
const BX = 70;
{ const fl = box(30, 0.04, 30, mat('#8a9a7a')); fl.position.set(BX, 0.02, -8); qs.add(fl);
  const plat = box(14, 0.9, 4, mat('#b8b2a4')); plat.position.set(BX, 0.45, -3); qs.add(plat); const edge = box(14, 0.06, 0.3, mat('#e8d060')); edge.position.set(BX, 0.93, -1.2); qs.add(edge);
  for (const s of [-1, 1]) { const rl = box(14, 0.12, 0.12, mat('#6a6a6a')); rl.position.set(BX, 0.1, 0.4 + s * 0.6); qs.add(rl); }
  const roof = box(10, 0.2, 3.4, mat('#8a6a4a')); roof.position.set(BX, 4.2, -3.4); qs.add(roof); for (const s of [-1, 1]) { const p = box(0.2, 3.3, 0.2, mat('#6a5040')); p.position.set(BX + s * 4, 2.5, -4.6); qs.add(p); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#8ec8f0', fog: false })); sky.position.set(BX, 14, -60); qs.add(sky);
  for (let i = 0; i < 3; i++) { const cl = new THREE.Mesh(new THREE.SphereGeometry(3 + i, 10, 8), gl('#ffffff')); cl.scale.y = 0.5; cl.position.set(BX - 12 + i * 11, 18 + i, -55); qs.add(cl); } }
for (let i = 0; i < 4; i++) mountain(BX - 24 + i * 16, -40, 12, 14 + R() * 6, '#5a8a5a');
const BENCH2 = box(2.2, 0.12, 0.6, mat('#7a5a3a')); BENCH2.position.set(BX, 1.4, -3.8); qs.add(BENCH2);
const BOY2 = person(BOY, BX, -3.9, 0, 0.9); BOY2.userData.legs.forEach(l => l.rotation.x = -1.5); BOY2.position.y = 0.9 - 0.42 + 0.06;
const LETTER2 = new THREE.Group(); { const e = box(0.42, 0.28, 0.02, mat('#f4efe2')); LETTER2.add(e); const st = box(0.08, 0.1, 0.01, mat('#c84a3a')); st.position.set(0.15, 0.07, 0.015); LETTER2.add(st); } qs.add(LETTER2);
const BAG2 = box(0.6, 0.4, 0.3, mat('#3a4a6a')); BAG2.position.set(BX + 0.9, 1.65, -3.8); qs.add(BAG2);
const tBoy = tag('主人公は、14歳の少年', { size: 52, w: 740, bg: '#14161c', sx: 1.75 }); qs.add(tBoy);
const tCall = tag('父から、とつぜん呼び出される', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tCall);

// ---------- 3段目. 水に沈んだビルの海辺（x=120）→ 地下の巨大な空洞（x=120, y=-40） ----------
const CX = 120;
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat('#4a8ab0')); sea.rotation.x = -Math.PI / 2; sea.position.set(CX, 0.3, -30); qs.add(sea);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({ color: '#f0c890', fog: false })); sky.position.set(CX, 14, -70); qs.add(sky);
  const shore = box(30, 0.6, 8, mat('#c8b890')); shore.position.set(CX, 0.3, 2); qs.add(shore); }
const SUNK3 = []; for (let i = 0; i < 7; i++) { const h = 3 + R() * 7; const b = box(3 + R() * 2, h, 3, mat(['#8a9098', '#9aa0a6', '#7a8088'][i % 3])); b.position.set(CX - 18 + i * 6, h / 2 - 1.2, -14 - (i % 3) * 8); b.rotation.z = (R() - 0.5) * 0.25; qs.add(b); SUNK3.push(b); }
const BOY3 = person(BOY, CX - 0.6, 1.5, Math.PI * 0.95, 0.6);
const CAVE = new THREE.Group(); { const fl = box(40, 0.2, 40, mat('#2a3038')); fl.position.y = 0; CAVE.add(fl); const ceil = new THREE.Mesh(new THREE.SphereGeometry(30, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1a2028', side: THREE.BackSide })); ceil.scale.y = 0.6; CAVE.add(ceil);
  for (let i = 0; i < 24; i++) { const l = box(0.4, 0.4, 0.4, gl('#ffe8a0')); const a = i / 24 * Math.PI * 2; l.position.set(Math.cos(a) * 16, 12 + (i % 2) * 2, Math.sin(a) * 16); CAVE.add(l); }
  for (let i = 0; i < 6; i++) { const t = box(2.4, 10 + R() * 6, 2.4, mat('#4a5664')); t.position.set(-10 + i * 4, 6, -12); CAVE.add(t); for (let y = 2; y < 14; y += 1.4) { const w = box(2.0, 0.3, 0.04, gl('#9ad0f0')); w.position.set(-10 + i * 4, y, -10.78); CAVE.add(w); } } }
CAVE.position.set(CX, -60, 0); qs.add(CAVE);
const STAFF3 = STAFF.map((o, i) => person(o, CX - 1.5 + i * 1.5, -6.5, 0, -60));
const tWorld = tag('大災害から、15年後の世界', { size: 50, w: 800, bg: '#14161c', sx: 1.8 }); qs.add(tWorld);
const tUnder = tag('街の地下には、秘密の組織', { size: 50, w: 800, bg: '#e24050', sx: 1.8 }); qs.add(tUnder);

// ---------- 4段目. 暗い格納庫（x=170）。高い窓の向こうに立つ黒い服の男、見上げる少年 → 液体にひたった巨大な顔 ----------
const DX = 170;
{ const fl = box(30, 0.04, 30, mat('#2a2e34')); fl.position.set(DX, 0.02, -8); qs.add(fl); const wl = box(30, 40, 0.4, mat('#22262c')); wl.position.set(DX, 20, -16); qs.add(wl); for (const s of [-1, 1]) { const sw = box(0.4, 40, 30, mat('#1e2228')); sw.position.set(DX + s * 12, 20, -4); qs.add(sw); } const cl = box(30, 0.4, 30, mat('#181a1e')); cl.position.set(DX, 16, -4); qs.add(cl);
  const pool = box(16, 0.1, 9, mat('#c87a3a')); pool.position.set(DX, 0.06, -10); qs.add(pool);
  const bridge = box(10, 0.3, 1.6, mat('#5a5e66')); bridge.position.set(DX, 1.2, -4.6); qs.add(bridge); for (const s of [-1, 1]) { const rl = box(10, 0.08, 0.08, mat('#8a8e96')); rl.position.set(DX, 2.1, -4.6 + s * 0.75); qs.add(rl); }
  const booth = box(6, 3, 0.2, gl('#9ac0e0', 0.22)); booth.position.set(DX + 4, 9, -8.6); qs.add(booth); const bf = box(6.4, 0.3, 2.4, mat('#3a3e46')); bf.position.set(DX + 4, 7.4, -9.6); qs.add(bf); }
const ROBO4 = robot(); ROBO4.position.set(DX - 1.5, -7.4, -11.5); ROBO4.scale.setScalar(0.9);
const BOY4 = person(BOY, DX - 1.0, -4.6, Math.PI * 0.85, 1.35);
const DAD4 = person(DAD, DX + 4, -9.6, -0.2, 7.55); const BL4 = new THREE.PointLight('#ffe0b0', 6, 7); BL4.position.set(DX + 4, 10, -7.4); qs.add(BL4);
const tDad = tag('組織のトップは、少年の父', { size: 50, w: 800, bg: '#14161c', sx: 1.8 }); qs.add(tDad);
const tOrder = tag('命じたのは、巨大な兵器に乗って戦うこと', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tOrder);

// ---------- 5段目. 夜の子ども部屋のブラウン管テレビ（x=220） ----------
const EX = 220;
{ const fl = box(8, 0.04, 7, mat('#5a4a3a')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(8, 9, 0.2, mat('#3a4050')); wl.position.set(EX, 4.5, -5.2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 3.6, 7, mat('#343a48')); sw.position.set(EX + s * 4, 1.8, -2); qs.add(sw); }
  const rug = box(3, 0.02, 2, mat('#8a3a3a')); rug.position.set(EX, 0.05, -1.4); qs.add(rug); }
const TV5 = box(1.6, 1.3, 1.2, mat('#2a2a2e')); TV5.position.set(EX, 1.25, -4.4); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.95), new THREE.MeshBasicMaterial({ color: '#5aa0d8' })); SCR5.position.set(EX - 0.05, 1.3, -3.79); qs.add(SCR5);
const STAND5 = box(2.0, 0.6, 1.0, mat('#6a4a32')); STAND5.position.set(EX, 0.3, -4.4); qs.add(STAND5);
const L5 = new THREE.PointLight('#8ac0ff', 3, 8); L5.position.set(EX, 1.4, -3.0); qs.add(L5);
const KIDS5 = [person({ skin: '#f1c9a5', hair: '#2a2018', shirt: '#3a6ab0', pants: '#2a2e3a' }, EX - 1.0, -1.6, Math.PI), person({ skin: '#f4d3b5', hair: '#4a3020', shirt: '#d0a040', pants: '#2a2e3a' }, EX + 1.0, -1.6, Math.PI)];
KIDS5.forEach(k => { k.userData.legs.forEach(l => l.rotation.x = -1.5); k.position.y = -0.42; });
const N1995 = tag('1995', { size: 96, w: 300, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N1995);
const t1995 = tag('1995年放送の、日本のテレビアニメ', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t1995);
const t26 = tag('全26話のSF、原作と監督は庵野秀明', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(t26);

// ---------- 6段目. 夕方の街（x=270）。ビルの間に立ち上がる人型兵器、向かい合う巨大な敵 ----------
const FX = 270;
{ const fl = box(70, 0.04, 80, mat('#6a6a70')); fl.position.set(FX, 0.02, -20); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ color: '#f0a070', fog: false })); sky.position.set(FX, 20, -90); qs.add(sky); }
for (let i = 0; i < 6; i++) { bldg(FX - 12 - R() * 4, 4 - i * 8, 5, 5 + R() * 8, 5, '#8a8e98'); bldg(FX + 12 + R() * 4, 4 - i * 8, 5, 5 + R() * 8, 5, '#9a9aa2'); }
for (let i = 0; i < 5; i++) mountain(FX - 40 + i * 20, -80, 18, 24 + R() * 8, '#5a6a5a');
const ROBO6 = robot(); ROBO6.position.set(FX - 3, 0, -14); ROBO6.rotation.y = 0.5;
const GIANT6 = giant(); GIANT6.position.set(FX + 6, 0, -34); GIANT6.rotation.y = -0.4;
const POD6 = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.2, 16), mat('#d8d8dc')); c.rotation.z = Math.PI / 2; POD6.add(c); const w = box(1.0, 0.5, 0.04, gl('#9ad0f0')); w.position.set(0, 0.1, 0.7); POD6.add(w); } POD6.position.set(FX - 3, 10.4, -12.9); POD6.visible = false; qs.add(POD6);
const tName = tag('謎の敵の名前は、使徒', { size: 52, w: 740, bg: '#14161c', sx: 1.75 }); qs.add(tName);
const tUnit = tag('少年が乗るのは、人型兵器の初号機', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tUnit);

// ---------- shots ----------
const ALL = [tCome, tOnly, tBoy, tCall, tWorld, tUnder, tDad, tOrder, t1995, t26, tName, tUnit, Q1, N1995];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotCity(t, quiz = 0) { // 1段目 0〜9：巨大な謎の敵が、街にやってきた。立ち向かう手段は、たったひとつ（0秒目がサムネ）
  base(); S.aim(AX, -10); lift(0); S.hemi.intensity = 1.15; S.key.intensity = 1.1;
  const k = quiz ? 2.0 : t; const late = !quiz && t > 4.6;
  GIANT1.position.z = -62 + k * 1.6; const ph = k * 1.6; GIANT1.userData.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + i * Math.PI) * 0.25); GIANT1.userData.arms.forEach((a, i) => a.rotation.x = Math.sin(ph + i * Math.PI) * 0.2);
  BOY1.userData.head.rotation.x = -0.25; BOY1.userData.arms.forEach(a => a.rotation.x = -0.2);
  ROBOT1.position.y = late ? lerp(-24, 0, ease(clamp((t - 4.8) / 3.0))) : -24; ROBOT1.position.set(AX - 2.5, ROBOT1.position.y, -24);
  Q1.position.set(AX + 0.9, 2.5, 3.0); Q1.userData.pop(0);
  const u = ease(t / 9);
  if (!late) look(AX + lerp(0.9, 0.8, u), lerp(0.7, 0.8, u), lerp(7.8, 7.0, u), AX + 1.2, 9.5, -30, 62);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(4.0, 4.6, v), lerp(1.2, 1.6, v), lerp(4.0, 3.4, v), AX - 2.5, lerp(5, 9, v), -24, 64); }
  pin(tCome, 1.05); pin(tOnly, 1.05);
  if (!quiz) { tCome.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCome.visible = false; tOnly.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotStation(t) { // 2段目 9〜17：主人公は、14歳の少年。父から、とつぜん呼び出される
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
  BOY2.updateMatrixWorld(); BOY2.userData.arms[1].rotation.x = -1.0; BOY2.userData.arms[0].rotation.x = -1.0; BOY2.userData.head.rotation.x = 0.35;
  BOY2.userData.arms[1].localToWorld(LETTER2.position.set(-0.12, -0.66, 0.12)); LETTER2.rotation.set(-0.9, 0, 0);
  const u = ease(t / 8);
  if (t < 4.3) look(BX + lerp(-0.6, -0.4, u), lerp(2.4, 2.3, u), lerp(0.4, -0.2, u), BX, 1.9, -3.9, 54);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.5, 0.3, v), lerp(2.3, 2.2, v), lerp(-0.6, -1.0, v), BX, 1.8, -3.8, 50); BOY2.userData.head.rotation.x = 0.55; }
  pin(tBoy, 0.95); pin(tCall, 0.95);
  tBoy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoy.visible = false; tCall.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSea(t) { // 3段目 17〜25：大災害から、15年後の世界。街の地下には、秘密の組織
  base(); lift(0);
  const down = t > 4.3;
  if (!down) { S.aim(CX, -10); S.hemi.intensity = 1.1; S.key.intensity = 0.9; const u = ease(t / 4.3); look(CX + lerp(-2.0, -1.0, u), lerp(2.4, 2.8, u), lerp(5.6, 5.0, u), CX + 1, 2.2, -16, 60); }
  else { S.aim(CX, -60); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.7, '#0a0e14'); const v = ease(clamp((t - 4.3) / 3.7));
    STAFF3.forEach((p, i) => poseWalk(p, t * 6 + i, 0.6)); STAFF3.forEach((p, i) => p.position.z = -6.5 + (t - 4.3) * 0.6);
    look(CX + lerp(-3.0, -2.0, v), lerp(-55.5, -56.5, v), lerp(4.0, 2.0, v), CX, -52, -10, 64); }
  pin(tWorld, 1.05); pin(tUnder, 1.05);
  tWorld.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWorld.visible = false; tUnder.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHangar(t) { // 4段目 25〜33：組織のトップは、少年の父。命じたのは、巨大な兵器に乗って戦うこと
  base(); S.aim(DX, -8); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.75, '#08090c');
  const order = t > 4.3;
  ROBO4.userData.eye.material.color.set(order ? '#ffd860' : '#3a3a30');
  BOY4.userData.head.rotation.x = order ? 0.0 : -0.5; BOY4.rotation.y = order ? Math.PI * 1.1 : Math.PI * 0.85;
  const u = ease(t / 8);
  if (!order) look(DX + lerp(1.6, 2.0, u), lerp(6.4, 6.8, u), lerp(-3.6, -4.2, u), DX + 4, 8.6, -9.6, 54);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-5.0, -4.6, v), lerp(3.6, 3.4, v), lerp(0.6, 0.0, v), DX - 1.4, 2.4, -9.6, 62); }
  pin(tDad, 1.05); pin(tOrder, 1.05);
  tDad.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDad.visible = false; tOrder.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：1995年放送の、日本のテレビアニメ。全26話のSF、原作と監督は庵野秀明
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#020204');
  SCR5.material.color.setHSL(0.58, 0.55, 0.5 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  N1995.position.set(EX, 2.55, -3.6); N1995.userData.pop((t - 1.6) / 0.3); if (t > 4.3) N1995.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.3, 0.3, u), 2.0, lerp(1.6, 0.9, u), EX, 1.4, -4.4, 60);
  pin(t1995, 1.05); pin(t26, 1.05);
  t1995.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1995.visible = false; t26.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFace(t) { // 6段目 42〜49（決め手）：謎の敵の名前は、使徒。少年が乗るのは、人型兵器の初号機
  base(); S.aim(FX, -20); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const two = t > 3.6;
  GIANT6.userData.arms.forEach((a, i) => a.rotation.x = -0.4 + Math.sin(t * 1.2 + i) * 0.15); ROBO6.userData.eye.material.color.set('#ffd860');
  POD6.visible = two;
  const u = ease(t / 3.6);
  if (!two) look(FX + lerp(-6, -5, u), lerp(2.0, 2.4, u), lerp(10, 8, u), FX + 6, 15, -34, 58);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(FX + lerp(-6.5, -6.0, v), lerp(8.0, 9.0, v), lerp(-4.0, -5.0, v), FX - 3, 10.0, -13.2, 56); }
  pin(tName, 1.05); pin(tUnit, 1.05);
  if (!two) tName.userData.pop((t - 0.3) / 0.35); else tUnit.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（街に戻る）
  shotCity(2.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCity(t, 0) },
  { a: 9, b: 17, f: shotStation },
  { a: 17, b: 25, f: shotSea },
  { a: 25, b: 33, f: shotHangar },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotFace },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, 'ある日、巨大な謎の敵が<br>街にやってきた。'],
  [5.6, 9.0, '人類が立ち向かう手段は、<br>たったひとつ。'],
  [9.2, 13.2, '主人公は、<br>14歳の少年。'],
  [13.2, 17.0, '父から、<br>とつぜん呼び出される。'],
  [17.2, 21.0, '大災害から、<br>15年後の世界。'],
  [21.0, 25.0, '街の地下には、<br>秘密の組織。'],
  [25.2, 29.0, '組織のトップは、<br>少年の父。'],
  [29.0, 33.0, '命じたのは、巨大な兵器に<br>乗って戦うこと。'],
  [33.2, 37.4, '1995年放送の、<br>日本のテレビアニメ。'],
  [37.4, 41.8, '全26話のSF。<br>原作と監督は、庵野秀明。'],
  [42.2, 45.4, '謎の敵の名前は、<br>使徒。'],
  [45.4, 49.0, '少年が乗るのは、<br>人型兵器の初号機。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>新世紀エヴァンゲリオン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q175', v2: true, answer: '新世紀エヴァンゲリオン',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'tension', seed: 17510,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.4], [5.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '新世紀エヴァンゲリオン': 'しんせいき、エヴァンゲリオン', 'ある日': 'あるひ', '巨大な': 'きょだいな', '謎の敵': 'なぞのてき', '街に': 'まちに', '人類': 'じんるい', '立ち向かう': 'たちむかう', '手段': 'しゅだん', '主人公': 'しゅじんこう', '14歳': 'じゅうよんさい', '少年': 'しょうねん', '父から': 'ちちから', '呼び出される': 'よびだされる', '大災害': 'だいさいがい', '15年後': 'じゅうごねんご', '世界': 'せかい', '地下': 'ちか', '秘密': 'ひみつ', '組織': 'そしき', '少年の父': 'しょうねんのちち', '命じた': 'めいじた', '兵器': 'へいき', '乗って': 'のって', '戦う': 'たたかう', '1995年': 'せんきゅうひゃくきゅうじゅうごねん', '放送': 'ほうそう', '日本': 'にほん', '全26話': 'ぜんにじゅうろくわ', '原作': 'げんさく', '監督': 'かんとく', '庵野秀明': 'あんのひであき', '使徒': 'しと', '人型兵器': 'ひとがたへいき', '初号機': 'しょごうき', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\nある日、巨大な謎の敵が街にやってきた。人類が立ち向かう手段は、たったひとつ。主人公は、14歳の少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: '新世紀<br>エヴァンゲリオン', info: 'Netflix・U-NEXT｜日本のアニメ・全26話', answerSize: 104 });
