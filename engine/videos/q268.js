import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #268 劇場版ハイキュー!! ゴミ捨て場の決戦（アニメ映画・日本・2024年2月16日公開・85分。Netflix・FOD・U-NEXT・Prime Video・Hulu・Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/ju-chang-ban-haikiyu-gomishe-techang-nojue-zhan（定額：Amazon Prime Video・Disney Plus・FOD・Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/111800/vod（FOD・Hulu・Netflix・U-NEXT・Prime Video ほか 見放題）で2026/12/20確認。
//   Filmarks 4.2・レビュー70,810件 filmarks.com/movies/111800）
// 確かめた事実（2026/12/20）：
//   ・Filmarks の作品ページのあらすじ：小学生の時に、春高バレーのテレビ中継で見た“小さな巨人”に憧れ、烏野高校バレー部に入部した日向翔陽。
//     だがそこには中学最初で最後の公式戦で惨敗した相手・影山飛雄の姿が！？反目しあうも、日向の抜群の運動能力と影山の正確なトスは、奇跡のようなクイック攻撃、
//     通称“変人速攻”を生み、烏野復活の力となる。東京の音駒高校との合同合宿で、日向は因縁のライバルとなる孤爪研磨と出会う
//     （上映日 2024年02月16日・日本・85分・アニメ・原作 古舘春一）
//   ・ja.wikipedia.org 劇場版ハイキュー!! ゴミ捨て場の決戦：春高バレーの全国大会で、烏野高校が因縁のライバル・音駒高校と公式戦で初めて対戦。
//     両校の対戦は以前から「ゴミ捨て場の決戦」と呼ばれてきた。名前の由来は、烏（カラス）と猫（ネコ）というチーム名の組み合わせ。
//     ja.wikipedia.org ハイキュー!!：古舘春一による高校バレーボールを題材にした漫画。週刊少年ジャンプで2012年〜2020年に連載
// 構成（ヒント6段）：1 体育館に、ボールの音が響く・小さな体が、ネットより高く跳ぶ → 2 主人公は、背の低い高校生・相棒のトスで、誰より速く打ちこむ
//   → 3 全国大会の、大きな会場・満員の客席が、息をのむ → 4 合宿で出会った、東京のライバル校・ついに、公式戦でぶつかる
//   → 5 2024年の、日本のアニメ映画・人気漫画の、高校バレーの物語 → 6 決め手：カラスのチームと、ネコのチーム・この対決の呼び名は「ゴミ捨て場の…」
// 試合の結果・結末は言わない。人物の名前・学校名・実在の会場名は出さない。ユニフォームは文字・番号なし。
//   アニメの絵・ポスター・ロゴ・キャラクターの見た目・有名な場面の構図は使わない。人は汎用の3D、カラスとネコは汎用の形
const S = quizStage({ bg: '#1e2028', floor: '#c89a5a', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(26810);

const SHORT = { skin: '#f0c8a8', hair: '#4a3020', shirt: '#2a3a6a', pants: '#2a3a6a', scale: 0.9 };
const SETTER = { skin: '#f0c8a8', hair: '#2a2018', shirt: '#2a3a6a', pants: '#2a3a6a' };
const MATE = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#2a2018', '#5a3a2a', '#1a1410'][i % 3], shirt: '#2a3a6a', pants: '#2a3a6a' });
const RIVAL = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#1a1410', '#3a2a1a', '#5a3a2a'][i % 3], shirt: '#3a8a5a', pants: '#2a4a3a' });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function court(x, z = -4, w = 9, d = 18) { const c = box(w, 0.03, d, mat('#d8a868')); c.position.set(x, 0.03, z); qs.add(c);
  const lines = [[w, 0.06, 0, -d / 2], [w, 0.06, 0, d / 2], [w, 0.06, 0, 0], [w, 0.06, 0, -3], [w, 0.06, 0, 3]]; lines.forEach(([lw, lh, lx, lz]) => { const l = box(lw, 0.01, lh, mat('#f4f4f4')); l.position.set(x + lx, 0.05, z + lz); qs.add(l); });
  for (const s of [-1, 1]) { const l = box(0.06, 0.01, d, mat('#f4f4f4')); l.position.set(x + s * w / 2, 0.05, z); qs.add(l); }
  const net = box(w + 1, 1.0, 0.03, gl('#f4f4f4', 0.55)); net.position.set(x, 2.0, z); qs.add(net); const band = box(w + 1, 0.08, 0.05, mat('#f4f4f4')); band.position.set(x, 2.5, z); qs.add(band);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 10), mat('#8a8a90')); p.position.set(x + s * (w / 2 + 0.5), 1.3, z); qs.add(p); } }
function ball() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), mat('#f4e050')); g.add(b);
  const s = new THREE.Mesh(new THREE.TorusGeometry(0.141, 0.02, 6, 24), mat('#2a5ab0')); g.add(s); const s2 = s.clone(); s2.rotation.y = Math.PI / 2; g.add(s2); qs.add(g); return g; }
function jump(p, k) { const h = Math.sin(clamp(k) * Math.PI) * 1.1; p.position.y = h; p.userData.arms.forEach((a, i) => a.rotation.x = -2.8 + (i ? 0.4 : 0) * clamp(k * 2)); p.userData.legs.forEach((l, i) => l.rotation.x = h > 0.1 ? (i ? -0.5 : 0.3) : 0); }
function crow() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), mat('#1a1a22')); b.scale.set(1.2, 0.9, 0.9); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat('#1a1a22')); h.position.set(0.45, 0.32, 0); g.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 8), mat('#3a3a40')); bk.rotation.z = -Math.PI / 2; bk.position.set(0.72, 0.3, 0); g.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat('#f4f4f4')); e.position.set(0.58, 0.38, s * 0.13); g.add(e); const w = box(0.6, 0.06, 0.3, mat('#22222a')); w.position.set(-0.05, 0.1, s * 0.4); w.rotation.x = s * 0.4; g.add(w); g.userData['w' + s] = w; }
  const tl = box(0.4, 0.06, 0.24, mat('#1a1a22')); tl.position.set(-0.6, 0.05, 0); g.add(tl); qs.add(g); return g; }
function cat() { const g = new THREE.Group(); const b = box(0.9, 0.5, 0.42, mat('#c8503a')); b.position.y = 0.45; g.add(b);
  const h = box(0.44, 0.4, 0.4, mat('#c8503a')); h.position.set(0.55, 0.78, 0); g.add(h);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 4), mat('#c8503a')); ear.position.set(0.55, 1.05, s * 0.12); g.add(ear); const e = box(0.02, 0.07, 0.05, mat('#14141a')); e.position.set(0.78, 0.82, s * 0.09); g.add(e); }
  for (const x of [-0.3, 0.3]) for (const s of [-1, 1]) { const l = box(0.1, 0.24, 0.1, mat('#c8503a')); l.position.set(x, 0.12, s * 0.14); g.add(l); }
  const tl = box(0.08, 0.5, 0.08, mat('#c8503a')); tl.position.set(-0.5, 0.75, 0); tl.rotation.z = 0.4; g.add(tl); g.userData.tail = tl; qs.add(g); return g; }

// ---------- 1段目. 誰もいない夕方の体育館（x=20）。床で弾むボール → 小さな選手が、ネットより高く跳ぶ ----------
const AX = 20;
{ const wall = box(16, 8, 0.3, mat('#d8ccb0')); wall.position.set(AX, 4, -13); qs.add(wall);
  for (let i = 0; i < 5; i++) { const w = box(2, 1.4, 0.05, gl('#ffc890')); w.position.set(AX - 6 + i * 3, 6, -12.83); qs.add(w); }
  for (const s of [-1, 1]) { const sw = box(0.3, 8, 26, mat('#cfc2a4')); sw.position.set(AX + s * 8, 4, 0); qs.add(sw); } }
court(AX, -4);
const BALL1 = ball();
const HERO1 = person(SHORT, AX - 0.6, -2.4, Math.PI);
const L1 = new THREE.PointLight('#ffb070', 2.6, 18); L1.position.set(AX, 6, -8); qs.add(L1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tGym = tag('体育館に、ボールの音が響く', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tGym);
const tJump = tag('小さな体が、ネットより高く跳ぶ', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tJump);

// ---------- 2段目. 背比べ（x=100）：大きな選手たちの中で、ひとりだけ小さい → 速いトスから、目にもとまらぬ速さで打ちこむ ----------
const BX = 100;
{ const wall = box(14, 8, 0.3, mat('#d8ccb0')); wall.position.set(BX, 4, -6); qs.add(wall); const fl = box(14, 0.03, 12, mat('#d8a868')); fl.position.set(BX, 0.03, -1); qs.add(fl); }
const LINE2 = [0, 1, 2, 3].map(i => person(MATE(i), BX - 2.4 + i * 1.6 + (i > 1 ? 0.6 : 0), -3.6, 0)); LINE2.forEach(p => p.scale.setScalar(1.12));
const HERO2 = person(SHORT, BX + 0.4, -3.6, 0);
const ARR2 = tag('↓', { size: 90, w: 120, h: 140, bg: 'rgba(0,0,0,0)', color: '#e6b450', sx: 0.36 }); qs.add(ARR2);
const QX = BX + 30;
court(QX, -4);
const SET2 = person(SETTER, QX - 0.8, -3.0, Math.PI);
const HERO2B = person(SHORT, QX + 1.0, -2.6, Math.PI);
const BALL2 = ball();
const BLOCK2 = [0, 1].map(i => person(RIVAL(i + 1), QX + 0.6 + i * 1.0, -5.2, 0));
const TRAIL2 = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), gl('#f4e050', 0.5)); qs.add(s); TRAIL2.push(s); }
const tShort = tag('主人公は、背の低い高校生', { size: 44, w: 920, bg: '#14161c', sx: 1.95 }); qs.add(tShort);
const tFast = tag('相棒のトスで、誰より速く打ちこむ', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tFast);

// ---------- 3段目. 大きな会場（x=180）：何面ものコートと、満員の客席 → 客席の前列、息をのむ観客 ----------
const CX = 180;
{ const fl = box(40, 0.03, 30, mat('#3a6aa8')); fl.position.set(CX, 0.02, -8); qs.add(fl);
  for (let i = 0; i < 3; i++) court(CX - 11 + i * 11, -8, 8, 16);
  for (let r = 0; r < 6; r++) { const st = box(44, 0.6, 1.4, mat('#5a5a68')); st.position.set(CX, 0.6 + r * 0.7, -20 - r * 1.3); qs.add(st); }
  const roof = box(44, 0.4, 36, mat('#2a2a34')); roof.position.set(CX, 14, -10); qs.add(roof);
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), gl('#fff8e0')); l.position.set(CX - 16 + i * 4.6, 13.4, -10); qs.add(l); } }
const CROWD3 = []; for (let r = 0; r < 6; r++) for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), mat(['#e86a4a', '#4a7ac8', '#f4f4f4', '#2a2a30', '#e8c04a', '#c8303a'][Math.floor(R() * 6)])); c.position.set(CX - 20 + i * 1.6 + R() * 0.4, 1.25 + r * 0.7, -20 - r * 1.3); qs.add(c); CROWD3.push(c); }
const FANS3 = [0, 1, 2, 3, 4].map(i => { const p = person({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#1a1410', '#5a3a2a', '#2a2018'][i % 3], shirt: ['#e86a4a', '#4a7ac8', '#f4f4f4', '#e8c04a', '#5aa86a'][i], pants: '#3a3a44', long: i % 2 === 1 }, CX - 2 + i * 1.0, -19.2, 0, 0.9); return p; });
const tArena = tag('全国大会の、大きな会場', { size: 46, w: 900, bg: '#14161c', sx: 1.9 }); qs.add(tArena);
const tHold = tag('満員の客席が、息をのむ', { size: 46, w: 900, bg: '#e24050', sx: 1.9 }); qs.add(tHold);

// ---------- 4段目. 夏の合宿（x=260）：校舎の前で、紺の服と緑の服のチームが向かい合う → 大会のコート（x=290）、ネット越しににらみ合う ----------
const DX = 260;
{ const g = box(24, 0.04, 16, mat('#7aa85a')); g.position.set(DX, 0.02, -5); qs.add(g); const sch = box(14, 6, 3, mat('#e8e4d8')); sch.position.set(DX, 3, -12); qs.add(sch);
  for (let i = 0; i < 10; i++) { const w = box(0.9, 0.8, 0.05, gl('#a8c8e8')); w.position.set(DX - 5.6 + i * 1.25, 2 + (i % 2) * 2, -10.47); qs.add(w); } }
const BLK4 = [0, 1, 2].map(i => person(i === 1 ? SHORT : MATE(i), DX - 1.6 - i * 0.9, -4 + i * 0.6, Math.PI / 2));
const RED4 = [0, 1, 2].map(i => person(RIVAL(i), DX + 1.6 + i * 0.9, -4 + i * 0.6, -Math.PI / 2));
const SUN4 = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), gl('#fff0a0')); SUN4.position.set(DX + 6, 10, -20); qs.add(SUN4);
const VX = DX + 30;
court(VX, -4);
const BLK4B = [0, 1, 2].map(i => person(i === 1 ? SHORT : MATE(i), VX - 1.8 + i * 1.8, -2.6, Math.PI));
const RED4B = [0, 1, 2].map(i => person(RIVAL(i), VX - 1.8 + i * 1.8, -5.4, 0));
const SPARK4 = tag('⚡', { size: 90, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: '#ffe060', sx: 0.45 }); qs.add(SPARK4);
const tCamp = tag('合宿で出会った、東京のライバル校', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCamp);
const tFinally = tag('ついに、公式戦でぶつかる', { size: 46, w: 900, bg: '#e24050', sx: 1.9 }); qs.add(tFinally);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2024 → 本棚（x=370）、ずらりと並ぶ漫画（表紙は無地）とバレーボール ----------
const EX = 340;
{ const fl = box(10, 0.04, 8, mat('#6a5040')); fl.position.set(EX, 0.03, -1.4); qs.add(fl); const wall = box(10, 5, 0.2, mat('#d8ccb8')); wall.position.set(EX, 2.5, -5.4); qs.add(wall);
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#6a8aa8', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N24 = tag('2024', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N24);
const MX = EX + 30;
{ const fl = box(10, 0.04, 8, mat('#8a6a4a')); fl.position.set(MX, 0.03, -2); qs.add(fl); const wall = box(10, 5, 0.2, mat('#e8dcc4')); wall.position.set(MX, 2.5, -5.4); qs.add(wall);
  for (let r = 0; r < 3; r++) { const sh = box(5.4, 0.08, 0.6, mat('#7a5a3a')); sh.position.set(MX, 0.7 + r * 0.9, -4.9); qs.add(sh);
    for (let i = 0; i < 24; i++) { const b = box(0.2, 0.62, 0.4, mat(['#e87a2a', '#1e1e24', '#f4f4f4', '#2a5ab0'][(i + r) % 4])); b.position.set(MX - 2.5 + i * 0.215, 1.05 + r * 0.9, -4.9); qs.add(b); } } }
const BALL5 = ball(); BALL5.scale.setScalar(2.2); BALL5.position.set(MX + 0.9, 0.35, -3.2);
const tYear = tag('2024年の、日本のアニメ映画', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tYear);
const tManga = tag('人気漫画の、高校バレーの物語', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tManga);

// ---------- 6段目. 決め手（x=420）。ゴミ置き場の前で、カラスとネコがにらみ合う → マス2つ（x=450）：カラス × ネコ ----------
const FX = 420;
{ const fl = box(12, 0.04, 8, mat('#6a6a70')); fl.position.set(FX, 0.02, -2); qs.add(fl); const wall = box(12, 6, 0.2, mat('#8a8a84')); wall.position.set(FX, 3, -4.6); qs.add(wall);
  const fence = box(4, 1.6, 0.06, gl('#3a5a3a', 0.6)); fence.position.set(FX, 0.8, -3.6); qs.add(fence);
  for (let i = 0; i < 4; i++) { const bg = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), mat(['#d8dce0', '#c8ccd0'][i % 2])); bg.scale.y = 0.8; bg.position.set(FX - 1.2 + i * 0.8, 0.34, -3.9); qs.add(bg); } }
const CROW6 = crow(); CROW6.position.set(FX - 1.3, 0.5, -2.4); CROW6.rotation.y = 0;
const CAT6 = cat(); CAT6.position.set(FX + 1.5, 0, -2.4); CAT6.rotation.y = Math.PI;
const VS6 = tag('VS', { size: 80, w: 200, h: 130, bg: '#e24050', sx: 0.6 }); qs.add(VS6);
const TX = FX + 30;
{ const wall = box(12, 8, 0.2, mat('#5a5a66')); wall.position.set(TX, 4, -3.2); qs.add(wall); }
const TILES6 = [0, 1].map(i => { const g = new THREE.Group(); const t = box(1.8, 1.3, 0.14, mat(i === 0 ? '#3a3a4a' : '#c8303a')); g.add(t);
  const lb = tag(i === 0 ? 'カラス' : 'ネコ', { size: 60, w: 300, h: 120, bg: 'rgba(0,0,0,0)', color: '#ffffff', sx: 1.3 }); lb.position.set(0, 0, 0.12); lb.userData.pop(1); g.add(lb);
  g.position.set(TX - 1.05 + i * 2.1, 2.0, -3); qs.add(g); return g; });
const tTeams = tag('カラスのチームと、ネコのチーム', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tTeams);
const tTitle = tag('この対決の呼び名は「ゴミ捨て場の…」', { size: 35, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tGym, tJump, tShort, tFast, tArena, tHold, tCamp, tFinally, tYear, tManga, tTeams, tTitle, Q1, ARR2, SPARK4, N24, VS6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotGym(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.2, '#2a1a0a');
  const k = quiz ? 6.2 : t;
  if (k < 4.4) { HERO1.visible = true; HERO1.position.set(AX - 0.6, 0, -2.4); HERO1.userData.arms.forEach(a => a.rotation.x = -0.2); HERO1.userData.legs.forEach(l => l.rotation.x = 0);
    const b = (k * 1.6) % 1; BALL1.position.set(AX + 0.6 + k * 0.1, 0.16 + Math.abs(Math.sin(b * Math.PI)) * 1.4 * Math.exp(-k * 0.2), -2.2); BALL1.rotation.x = k * 3;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(3.2, 2.6, u), lerp(1.6, 1.4, u), lerp(1.6, 0.8, u), AX, 0.9, -2.6, 58); }
  else { const c = k - 4.4; const jk = clamp((c - 0.6) / 1.3); jump(HERO1, jk); HERO1.position.x = AX - 0.6 + jk * 0.3;
    BALL1.position.set(AX - 0.2, 2.6 + Math.sin(clamp(c / 1.9) * Math.PI) * 0.6 - (c > 1.9 ? (c - 1.9) * 2 : 0), -3.0); BALL1.rotation.x = c * 4;
    const v = ease(clamp(c / 4.6)); look(AX + lerp(1.0, 1.4, v), lerp(0.6, 0.7, v), lerp(1.2, 0.8, v), AX - 0.4, 2.2, -3.4, 60); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tGym, 1.05); pin(tJump, 1.05);
  if (!quiz) { tGym.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tGym.visible = false; tJump.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotFast(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    HERO2.userData.head.rotation.x = -0.15; HERO2.userData.arms.forEach(a => a.rotation.x = Math.sin(t * 3) * 0.1);
    ARR2.position.set(BX + 0.4, 2.6 + Math.sin(t * 5) * 0.08, -3.4); ARR2.userData.pop((t - 1.2) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(0.2, 0.4, u), lerp(1.6, 1.5, u), lerp(2.6, 1.8, u), BX + 0.2, 1.4, -3.6, 58); }
  else { const c = t - 4.3; S.aim(QX, -4); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    SET2.userData.arms.forEach(a => a.rotation.x = c < 0.9 ? -2.9 : -2.2); SET2.position.y = c < 0.9 ? 0 : 0;
    const jk = clamp((c - 0.5) / 1.1); jump(HERO2B, jk); HERO2B.position.x = QX + 1.0 - jk * 0.6;
    let bp; if (c < 0.9) bp = new THREE.Vector3(QX - 0.8, lerp(1.0, 2.6, c / 0.9), -3.0);
    else if (c < 1.15) { const f = (c - 0.9) / 0.25; bp = new THREE.Vector3(lerp(QX - 0.8, QX + 0.4, f), 2.6 + Math.sin(f * Math.PI) * 0.2, -3.0); }
    else { const f = clamp((c - 1.15) / 0.35); bp = new THREE.Vector3(lerp(QX + 0.4, QX + 0.9, f), lerp(2.6, 0.2, f), lerp(-3.0, -7.0, f)); }
    BALL2.position.copy(bp); BALL2.rotation.x = c * 8;
    TRAIL2.forEach((s, i) => { s.visible = c > 1.15 && c < 2.0; s.position.copy(bp).add(new THREE.Vector3(-0.08 * i, 0.4 * i * 0.15, 0.6 * i * 0.15)); s.material.opacity = 0.5 * (1 - i / 6); });
    BLOCK2.forEach((p, i) => { const bk = clamp((c - 1.0) / 1.0); p.position.y = Math.sin(bk * Math.PI) * 0.7; p.userData.arms.forEach(a => a.rotation.x = -2.9); });
    const v = ease(clamp(c / 3.7)); look(QX + lerp(-3.4, -3.0, v), lerp(2.2, 2.4, v), lerp(0.8, 0.2, v), QX + 0.2, 2.0, -3.6, 58); }
  pin(tShort, 1.05); pin(tFast, 1.05);
  tShort.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tShort.visible = false; tFast.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotArena(t) { // 3段目 17〜25
  base(); lift(0); S.aim(CX, -8); S.hemi.intensity = 1.1; S.key.intensity = 0.8; S.darken(0.6, '#0a0c14');
  CROWD3.forEach((c, i) => { c.position.y = 1.25 + Math.floor(i / 26) * 0.7 + (t < 4.3 ? Math.abs(Math.sin(t * 6 + i)) * 0.08 : 0); });
  if (t < 4.3) { const u = ease(t / 4.3); look(CX + lerp(-10, -4, u), lerp(8, 7, u), lerp(10, 8, u), CX, 1.5, -10, 62); }
  else { const c = t - 4.3; FANS3.forEach((p, i) => { p.userData.arms.forEach(a => { a.rotation.x = -0.6; a.rotation.z = 0; }); p.userData.head.rotation.x = -0.1; p.userData.arms[i % 2].rotation.x = -1.3; });
    const v = ease(clamp(c / 3.7)); look(CX + lerp(0.6, 0.2, v), lerp(2.3, 2.2, v), lerp(-15.4, -16.0, v), CX, 1.9, -19.2, 58); }
  pin(tArena, 1.05); pin(tHold, 1.05);
  tArena.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tArena.visible = false; tHold.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRival(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 1.25; S.key.intensity = 1.2; qs.background.set('#9ac8f0'); qs.fog.color.set('#9ac8f0');
    BLK4.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t + i) * 0.1; }); RED4.forEach((p, i) => { p.userData.arms[0].rotation.x = i === 0 ? -0.5 : 0; });
    BLK4[0].userData.arms[1].rotation.x = -0.8; RED4[0].userData.arms[1].rotation.x = -0.8;
    const u = ease(t / 4.3); look(DX + lerp(-0.6, 0.0, u), lerp(1.8, 1.7, u), lerp(2.8, 2.2, u), DX, 1.3, -4, 60); }
  else { const c = t - 4.3; S.aim(VX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.3, '#1a1008');
    SPARK4.position.set(VX, 2.9, -4); SPARK4.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 3.7)); look(VX + lerp(7.4, 6.8, v), lerp(3.6, 3.4, v), -4.0, VX, 1.3, -4, 54); }
  pin(tCamp, 1.05); pin(tFinally, 1.05);
  tCamp.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tCamp.visible = false; tFinally.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N24.position.set(EX, 1.3, -4.6); N24.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(MX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.2, '#1a1008');
    BALL5.rotation.y = c * 0.8;
    const v = ease(clamp(c / 4.7)); look(MX + lerp(1.6, 0.8, v), lerp(2.0, 1.9, v), lerp(0.6, 0.0, v), MX, 1.4, -4.6, 58); }
  pin(tYear, 1.05); pin(tManga, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tManga.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.3, '#1a1a20');
    CROW6.userData['w-1'].rotation.x = -0.4 - Math.abs(Math.sin(t * 8)) * 0.5; CROW6.userData['w1'].rotation.x = 0.4 + Math.abs(Math.sin(t * 8)) * 0.5;
    CAT6.userData.tail.rotation.z = 0.4 + Math.sin(t * 4) * 0.3;
    VS6.position.set(FX + 0.1, 1.6, -2.4); VS6.userData.pop((t - 1.0) / 0.3);
    look(FX, 1.5, lerp(2.8, 2.4, ease(t / 3.4)), FX, 0.8, -2.6, 60); }
  else { const c = t - 3.4; S.aim(TX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#06060a');
    TILES6.forEach((tl, i) => { tl.visible = c > 0.2 + i * 0.3; tl.rotation.y = Math.max(0, 1 - (c - 0.2 - i * 0.3) * 4) * 1.5; });
    look(TX, 1.6, lerp(4.6, 4.0, ease(clamp(c / 3.6))), TX, 1.6, -3, 62); }
  pin(tTeams, 1.05); pin(tTitle, 1.05);
  if (!late) tTeams.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（体育館に戻る）
  shotGym(6.2, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotGym(t, 0) },
  { a: 9, b: 17, f: shotFast },
  { a: 17, b: 25, f: shotArena },
  { a: 25, b: 33, f: shotRival },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '体育館に、<br>ボールの音が響く。'],
  [4.6, 9.0, '小さな体が、<br>ネットより高く跳ぶ。'],
  [9.2, 13.2, '主人公は、<br>背の低い高校生。'],
  [13.2, 17.0, '相棒のトスで、<br>誰より速く打ちこむ。'],
  [17.2, 21.0, '全国大会の、<br>大きな会場。'],
  [21.0, 25.0, '満員の客席が、<br>息をのむ。'],
  [25.2, 29.0, '合宿で出会った、<br>東京のライバル校。'],
  [29.0, 33.0, 'ついに、<br>公式戦でぶつかる。'],
  [33.2, 37.4, '2024年の、<br>日本のアニメ映画。'],
  [37.4, 41.8, '人気漫画の、<br>高校バレーの物語。'],
  [42.2, 45.6, 'カラスのチームと、<br>ネコのチーム。'],
  [45.6, 49.0, 'この対決の呼び名は、<br>ゴミ捨て場の…'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ハイキュー!!<br>ゴミ捨て場の決戦。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q268', v2: true, answer: '劇場版ハイキュー!! ゴミ捨て場の決戦',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 26810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'bubble'], [1.2, 'bubble'], [1.8, 'bubble'], [2.4, 'bubble'], [5.6, 'whoosh'], [9.0, 'whoosh'], [10.4, 'bubble'], [13.4, 'whoosh'], [14.8, 'poof'], [17.0, 'whoosh'], [17.4, 'drone', 0.4], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [30.2, 'buzz', 0.3], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [42.4, 'caw', 0.4], [43.4, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '劇場版ハイキュー!! ゴミ捨て場の決戦': 'げきじょうばんハイキュー、ゴミすてばのけっせん', '劇場版ハイキュー!!': 'げきじょうばんハイキュー', 'ハイキュー!!': 'ハイキュー', 'ゴミ捨て場の決戦': 'ゴミすてばのけっせん', 'ゴミ捨て場の…': 'ゴミすてばの', '体育館': 'たいいくかん', 'ボールの音が響く': 'ボールのおとがひびく', '小さな体': 'ちいさなからだ', 'ネットより高く跳ぶ': 'ネットよりたかくとぶ', '主人公': 'しゅじんこう', '背の低い高校生': 'せのひくいこうこうせい', '相棒のトス': 'あいぼうのトス', '誰より速く打ちこむ': 'だれよりはやくうちこむ', '全国大会': 'ぜんこくたいかい', '大きな会場': 'おおきなかいじょう', '満員の客席': 'まんいんのきゃくせき', '息をのむ': 'いきをのむ', '合宿で出会った': 'がっしゅくででああった', '東京のライバル校': 'とうきょうのライバルこう', '公式戦': 'こうしきせん', '2024年': 'にせんにじゅうよねん', '日本のアニメ映画': 'にほんのアニメえいが', '人気漫画': 'にんきまんが', '高校バレーの物語': 'こうこうバレーのものがたり', '対決の呼び名': 'たいけつのよびな', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n体育館に、ボールの音が響く。小さな体が、ネットより高く跳ぶ。主人公は、背の低い高校生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'FOD', 'アニメ映画', '日本のアニメ'],
  },
});
applyQuizCards({ answer: '劇場版ハイキュー!!<span style="display:block;font-size:84px;margin-top:14px">ゴミ捨て場の決戦</span>', info: 'Netflix・FOD｜アニメ映画・85分', answerSize: 92 });
