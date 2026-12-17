import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #254 ハリー・ポッターと不死鳥の騎士団（映画・イギリス・アメリカ・2007年／日本公開2007年7月20日・138分。Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/harry-potter-and-the-order-of-the-phoenix（定額：Amazon Prime Video・HBO Max on U-Next）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/16673（Prime Video・Hulu 見放題）で2026/12/17確認。
//   Filmarks 4.0・レビュー248,081件 filmarks.com/movies/16673（上映日 2007年7月20日・138分・イギリス／アメリカ））
// 確かめた事実（2026/12/17）：
//   ・ja.wikipedia.org ハリー・ポッターと不死鳥の騎士団 (映画)：2007年のファンタジー映画。ハリー・ポッター映画シリーズの第5作。ホグワーツでのハリーの5年目を描く。
//     ハリーが校外で魔法を使ったことで懲戒尋問にかけられ退学の危機にさらされるが無罪放免となる（最初の20分）。新任のドローレス・アンブリッジ教授（オフィスはピンク）。
//     ダンブルドア軍団の授業は「必要の部屋」。
//   ・ja.wikipedia.org ハリー・ポッターと不死鳥の騎士団（原作の第5巻）：夏休み、路地を歩いていたハリーと従兄のダドリーは、突如として現れた吸魂鬼に襲われる。
//     魔法省は未成年の魔法使用を理由に退学させようとし、懲戒尋問で決定。アンブリッジの授業は本を読ませ、実技をまったく扱わない。
//     学生たちで実技を学び、その教師役をハリーが務めるダンブルドア軍団（DA）が結成される。アンブリッジは教育令を次々に出し、魔法省の力を背景に権力を振るう
// 構成（ヒント6段）：1 夏休み、いとこと歩く路地で・冷たい影におそわれる → 2 主人公は、15歳の少年・身を守っただけなのに、裁判にかけられる
//   → 3 戻った学校に、新しい先生・本を読ませるだけで、練習はさせない → 4 生徒たちは、ひそかに集まる・彼が先生になって、身を守る練習
//   → 5 2007年の、イギリスとアメリカの映画・大人気ファンタジーシリーズの、5作目 → 6 決め手：練習会の名前は、校長の名前の軍団・タイトルの鳥は、炎から生まれ変わる鳥
// 結末（だれがどうなるか・最後の戦い・予言の中身）は言わない。人物・学校・組織の名前は字幕・札・小物に出さない（本・書類・壁は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（丸い法廷の真ん中の椅子・壁に並ぶ教育令の額・守護霊の動物）は使わない。人と建物は汎用の3D
const S = quizStage({ bg: '#1a1e2e', floor: '#3a3a40', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(25410);

const HARRY = { skin: '#f0cfb4', hair: '#1a1410', shirt: '#5a5a64', pants: '#3a3e4a' };
const COUSIN = { skin: '#f0cfb4', hair: '#c8a060', shirt: '#8a8a94', pants: '#4a4a54' };
const ROBE = { skin: '#f0cfb4', hair: '#1a1410', shirt: '#1e1e26', pants: '#1e1e26' };
const PINK = { skin: '#f0d0b8', hair: '#a87a4a', shirt: '#f0a0c0', pants: '#e890b0', skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function hold(p, obj, arm = 1, off = [0, -0.62, 0.12]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }
function stick() { const s = box(0.03, 0.03, 0.36, mat('#5a3a24')); qs.add(s); return s; }

// ---------- 1段目. 夏の夜の路地（x=20）。並んで歩く少年といとこ。街灯が消え、地面が白く凍り、黒い影が降りてくる ----------
const AX = 20;
{ const rd = box(6, 0.04, 40, mat('#4a4a50')); rd.position.set(AX, 0.03, -10); qs.add(rd);
  for (const s of [-1, 1]) { const w = box(0.4, 3.4, 40, mat('#6a5a4a')); w.position.set(AX + s * 3.2, 1.7, -10); qs.add(w); for (let i = 0; i < 6; i++) { const h = box(3, 4, 3, mat(['#8a7a6a', '#7a6a5e'][i % 2])); h.position.set(AX + s * 5.2, 2, -2 - i * 5); qs.add(h); } } }
const LAMPS1 = [-2, -9, -16].map(z => { const p = box(0.12, 3.6, 0.12, mat('#2a2a2e')); p.position.set(AX + 2.6, 1.8, z); qs.add(p); const b = box(0.4, 0.16, 0.3, gl('#ffe0a0')); b.position.set(AX + 2.6, 3.6, z); qs.add(b); const l = new THREE.PointLight('#ffd8a0', 2, 7); l.position.set(AX + 2.4, 3.2, z); qs.add(l); return { b, l }; });
const BOY1 = person(HARRY, AX - 0.5, -5, Math.PI); const COU1 = person(COUSIN, AX + 0.6, -5.2, Math.PI); COU1.scale.set(1.25, 1.05, 1.25);
const FROST1 = []; for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.4 + R() * 0.6, 12), gl('#e8f4ff', 0.8)); f.rotation.x = -Math.PI / 2; f.position.set(AX + (R() - 0.5) * 5, 0.06, -7 - R() * 8); f.userData.d = -f.position.z; qs.add(f); FROST1.push(f); }
const SHADES1 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.6, 10, 1, true), gl('#020204', 0.95)); c.rotation.x = Math.PI; g.add(c); const h = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), gl('#020204', 0.95)); h.position.y = 1.2; g.add(h); qs.add(g); SHADES1.push(g); }
const BLAST1 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), gl('#d8ecff', 0.7)); qs.add(BLAST1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tAlley = tag('夏休み、いとこと歩く路地で', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tAlley);
const tShade = tag('冷たい影におそわれる', { size: 48, w: 860, bg: '#e24050', sx: 1.9 }); qs.add(tShade);

// ---------- 2段目. 天井の高い石の部屋（x=100）。高い机に並ぶ大人たちの前に、ひとり立つ少年 → 木づちと、赤い「？」 ----------
const BX = 100;
room(BX, 14, 10, '#2a2a30', '#3a3a42', -7);
{ const bench = box(8, 2.2, 1.4, mat('#3a2a20')); bench.position.set(BX, 1.1, -5.4); qs.add(bench); const top = box(8.2, 0.1, 1.6, mat('#5a4030')); top.position.set(BX, 2.25, -5.4); qs.add(top);
  for (let i = 0; i < 6; i++) { const c = box(0.6, 5, 0.6, mat('#3a3a44')); c.position.set(BX - 6 + i * 2.4, 2.5, -6.6); qs.add(c); } }
const JUDGES2 = [-2.4, -0.8, 0.8, 2.4].map((x, i) => { const p = person({ ...ROBE, hair: ['#5a5a5a', '#2a2018', '#8a6a4a', '#3a3030'][i], shirt: '#3a1a2a', pants: '#3a1a2a', long: i === 2 }, BX + x, -5.9, 0, 1.2); return p; });
const BOY2 = person(HARRY, BX, -2.4, Math.PI);
const GAVEL2 = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 12), mat('#6a4a2a')); h.rotation.z = Math.PI / 2; GAVEL2.add(h); const hd = box(0.05, 0.5, 0.05, mat('#6a4a2a')); hd.position.y = -0.25; GAVEL2.add(hd); } qs.add(GAVEL2);
const N15 = tag('15', { size: 100, w: 220, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.75 }); qs.add(N15);
const tBoy = tag('主人公は、15歳の少年', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tBoy);
const tTrial = tag('身を守っただけなのに、裁判にかけられる', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tTrial);

// ---------- 3段目. 石の教室（x=180）。ピンクの服の先生の前で、本だけを読む生徒たち → 次々に押されていくはんこと、積み上がる書類 ----------
const CX = 180;
room(CX, 12, 9, '#5a5048', '#4a4038', -6);
{ for (const s of [-1, 1]) { const w = box(0.05, 1.8, 1.0, gl('#a8b8d0')); w.position.set(CX + s * 5.88, 2.8, -2.4); qs.add(w); } const bd = box(4, 1.6, 0.1, mat('#2a3a2e')); bd.position.set(CX, 2.6, -5.85); qs.add(bd); }
const TEACH3 = person(PINK, CX, -5.0, 0);
const DESKS3 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = CX - 2.4 + c * 2.4, z = -3.0 + r * 1.8; const d = box(1.4, 0.08, 0.7, mat('#6a4a30')); d.position.set(x, 0.78, z); qs.add(d);
  const p = person({ ...ROBE, hair: ['#1a1410', '#c84a24', '#6a4a2a', '#c8a060'][(r * 3 + c) % 4], long: (r + c) % 2 === 1 }, x, z + 0.5, Math.PI); sit(p, -0.32); p.userData.head.rotation.x = 0.5;
  const bk = box(0.5, 0.05, 0.36, mat(['#7a2a2a', '#2a4a7a', '#2a6a3a'][c])); bk.position.set(x, 0.84, z + 0.05); qs.add(bk); DESKS3.push(p); }
const PSX = CX + 30;
room(PSX, 8, 6, '#3a2a30', '#4a3a3a', -4);
{ const tb = box(3, 0.9, 1.8, mat('#5a3a2a')); tb.position.set(PSX, 0.45, -2.2); qs.add(tb); }
const STACK3 = []; for (let i = 0; i < 14; i++) { const p = box(0.7, 0.03, 0.9, mat('#f4ecdc')); p.position.set(PSX - 0.5 + (R() - 0.5) * 0.06, 0.92 + i * 0.035, -2.2 + (R() - 0.5) * 0.06); p.rotation.y = (R() - 0.5) * 0.15; qs.add(p); const sm = box(0.18, 0.005, 0.18, gl('#e24070')); sm.position.set(0.18, 0.02, 0.25); p.add(sm); STACK3.push(p); }
const STAMP3 = new THREE.Group(); { const b = box(0.24, 0.08, 0.24, mat('#e890b0')); STAMP3.add(b); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.3, 10), mat('#c8a0b0')); h.position.y = 0.19; STAMP3.add(h); const k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat('#e890b0')); k.position.y = 0.38; STAMP3.add(k); } qs.add(STAMP3);
const tNew = tag('戻った学校に、新しい先生', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tNew);
const tBook = tag('本を読ませるだけで、練習はさせない', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tBook);

// ---------- 4段目. 夜の廊下の壁にあらわれた扉（x=260）→ クッションの広い部屋で、組になって光を飛ばし合う生徒たちと、教える少年 ----------
const DX = 260;
room(DX, 10, 6, '#4a4248', '#3a3438', -4);
const DOOR4 = box(1.4, 2.4, 0.1, mat('#5a3a24')); DOOR4.position.set(DX, 1.2, -3.85); qs.add(DOOR4);
const GLOWD4 = box(1.5, 2.5, 0.05, gl('#ffd890', 0.0)); GLOWD4.position.set(DX, 1.2, -3.88); qs.add(GLOWD4);
const SNEAK4 = [0, 1, 2].map(i => person({ ...ROBE, hair: ['#1a1410', '#c84a24', '#6a4a2a'][i], long: i === 1 }, DX - 1.2 + i * 1.2, -1.6, Math.PI));
const RMX = DX + 30;
room(RMX, 14, 10, '#5a4a40', '#6a3a3a', -7);
{ for (let i = 0; i < 8; i++) { const c = box(1.2, 0.3, 1.2, mat(['#c84a4a', '#c8a04a', '#4a6ac8'][i % 3])); c.position.set(RMX - 5 + (i % 4) * 3.2, 0.15, -6 + Math.floor(i / 4) * 0.4); qs.add(c); }
  for (let i = 0; i < 5; i++) { const l = new THREE.PointLight('#ffd8a0', 1.2, 6); l.position.set(RMX - 5 + i * 2.5, 4, -4); qs.add(l); } }
const PAIRS4 = []; for (let i = 0; i < 6; i++) { const x = RMX - 3 + (i % 3) * 3, z = -4.6 + Math.floor(i / 3) * 1.8; const a = person({ ...ROBE, hair: ['#1a1410', '#c84a24', '#6a4a2a', '#c8a060', '#3a2a20', '#8a3a1a'][i], long: i % 2 === 0 }, x - 0.7, z, Math.PI / 2); const b = person({ ...ROBE, hair: ['#c8a060', '#1a1410', '#3a2a20', '#c84a24', '#6a4a2a', '#1a1410'][i], long: i % 2 === 1 }, x + 0.7, z, -Math.PI / 2);
  const sa = stick(), sb = stick(); const spark = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), gl(['#ff6a4a', '#6ad0ff', '#ffe060'][i % 3])); qs.add(spark); PAIRS4.push({ a, b, sa, sb, spark, x, z }); }
const BOY4 = person(HARRY, RMX, -1.2, Math.PI); const BS4 = stick();
const tMeet = tag('生徒たちは、ひそかに集まる', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tMeet);
const tTeach = tag('彼が先生になって、身を守る練習', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tTeach);

// ---------- 5段目. 2007（x=340）。夜の部屋のテレビ → 棚に並ぶ文字のない5冊の本、5冊目が光る ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#8ab0e0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N07 = tag('2007', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N07);
const BKX = EX + 30;
room(BKX, 8, 6, '#3a2a22', '#2a2018', -4);
{ const sh = box(4.4, 0.12, 1.0, mat('#6a4a30')); sh.position.set(BKX, 1.0, -3.3); qs.add(sh); }
const BOOKS5 = ['#7a2a2a', '#2a6a3a', '#2a4a7a', '#6a2a6a', '#c8902a'].map((c, i) => { const b = box(0.5, 1.4 + i * 0.08, 0.9, mat(c)); b.position.set(BKX - 1.4 + i * 0.7, 1.06 + (1.4 + i * 0.08) / 2, -3.3); qs.add(b); return b; });
const N5 = tag('5', { size: 110, w: 170, h: 170, bg: '#e24050', sx: 0.62 }); qs.add(N5);
const L5b = new THREE.PointLight('#ffd890', 0, 4); L5b.position.set(BKX + 1.4, 2.4, -2.4); qs.add(L5b);
const t2007 = tag('2007年の、イギリスとアメリカの映画', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(t2007);
const t5th = tag('大人気ファンタジーシリーズの、5作目', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(t5th);

// ---------- 6段目. 決め手（x=420）。机の上の1枚の紙に、次々と書きこまれる名前（文字は線だけ） → 炎の中から羽ばたく、赤と金の鳥 ----------
const FX = 420;
room(FX, 8, 6, '#3a3240', '#2e2834', -4);
{ const tb = box(3, 0.9, 1.8, mat('#5a3a2a')); tb.position.set(FX, 0.45, -2.2); qs.add(tb); }
const SHEET6 = box(1.2, 0.02, 1.6, mat('#f0e4c8')); SHEET6.position.set(FX, 0.92, -2.2); qs.add(SHEET6);
const NAMES6 = []; for (let i = 0; i < 12; i++) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const s = box(0.08 + R() * 0.1, 0.004, 0.02, gl('#2a2a3a')); s.position.set(-0.3 + k * 0.17, 0, (R() - 0.5) * 0.03); s.rotation.y = (R() - 0.5) * 0.6; g.add(s); } g.position.set(FX - 0.1, 0.935, -2.85 + i * 0.11); qs.add(g); NAMES6.push(g); }
const QUILL6 = new THREE.Group(); { const f = box(0.04, 0.5, 0.12, mat('#f4f4f4')); f.position.y = 0.25; f.rotation.z = 0.3; QUILL6.add(f); } qs.add(QUILL6);
const L6 = new THREE.PointLight('#ffe0b0', 2.4, 6); L6.position.set(FX, 2.6, -1.2); qs.add(L6);
const PHX = FX + 30;
room(PHX, 10, 8, '#140a0a', '#1a1010', -5);
const FIRE6 = []; for (let i = 0; i < 24; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.9, 6), gl(['#ff6a1a', '#ffb02a', '#ff3a1a'][i % 3], 0.85)); f.userData.s = [R(), R()]; f.position.set(PHX + (R() - 0.5) * 1.6, 0.4, -2.6 + (R() - 0.5) * 1.0); qs.add(f); FIRE6.push(f); }
const BIRD6 = new THREE.Group(); { const red = mat('#d8301a'), gold = mat('#f0b030'); const b = box(0.4, 0.5, 0.9, red); BIRD6.add(b); const h = box(0.3, 0.3, 0.3, red); h.position.set(0, 0.3, 0.55); BIRD6.add(h); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 4), gold); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.28, 0.8); BIRD6.add(bk);
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); const f = box(1.4, 0.06, 0.6, red); f.position.x = s * 0.7; w.add(f); const tip = box(0.6, 0.05, 0.4, gold); tip.position.set(s * 1.5, 0, -0.1); w.add(tip); w.position.set(s * 0.2, 0.1, 0); BIRD6.add(w); return w; }); BIRD6.userData.wings = wings;
  for (let i = 0; i < 3; i++) { const t = box(0.12, 0.04, 1.2, i === 1 ? gold : red); t.position.set((i - 1) * 0.14, -0.1, -0.9); t.rotation.y = (i - 1) * 0.2; BIRD6.add(t); } }
qs.add(BIRD6);
const L6b = new THREE.PointLight('#ff9a3a', 3, 8); L6b.position.set(PHX, 1.6, -1.6); qs.add(L6b);
const tArmy = tag('練習会の名前は、校長の名前の軍団', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tArmy);
const tBird = tag('タイトルの鳥は、炎から生まれ変わる鳥', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tBird);

// ---------- shots ----------
const ALL = [tAlley, tShade, tBoy, tTrial, tNew, tBook, tMeet, tTeach, t2007, t5th, tArmy, tBird, Q1, N15, N07, N5];
function base() { S.reset(); ALL.forEach(x => x.visible = false); L5b.intensity = 0; }

function shotAlley(t, quiz = 0) { // 1段目 0〜9：夏休み、いとこと歩く路地で、冷たい影におそわれる（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  S.aim(AX, -6); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.3, '#06080e');
  const cold = clamp((k - 0.2) / 3.0);
  LAMPS1.forEach((L, i) => { const off = cold > 0.3 + i * 0.2 && Math.sin(k * 30 + i) > -0.3; L.l.intensity = off ? 0 : 2; L.b.material.color.set(off ? '#3a3a30' : '#ffe0a0'); });
  FROST1.forEach(f => { f.visible = f.userData.d < 7 + cold * 10; });
  BOY1.position.z = -5 + Math.min(k, 2) * 0.3; COU1.position.z = -5.2 + Math.min(k, 2) * 0.3; if (k < 2) { poseWalk(BOY1, k * 5, 0.7); poseWalk(COU1, k * 5 + 1, 0.7); }
  BOY1.userData.head.rotation.x = k > 2 ? -0.3 : 0; COU1.userData.arms.forEach(a => a.rotation.x = k > 2.4 ? -1.4 : 0);
  SHADES1.forEach((g, i) => { const d = clamp((k - 0.6 - i * 0.4) / 3); g.position.set(AX - 1.6 + i * 1.6, 4.0 - d * 1.4 + Math.sin(k * 2 + i) * 0.1, -9 + d * 1.6); g.visible = k > -0.1 + i * 0.3 || quiz; });
  BLAST1.visible = k > 6.2 && !quiz; BLAST1.position.set(AX - 0.5, 1.4, -4.4); BLAST1.scale.setScalar(0.3 + clamp((k - 6.2) / 0.8) * 4); BLAST1.material.opacity = 0.7 * (1 - clamp((k - 6.6) / 1.2));
  if (k > 6.6 && !quiz) SHADES1.forEach((g, i) => { g.position.y += (k - 6.6) * 3; g.position.z -= (k - 6.6) * 3; });
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(0.4, 0.2, u), lerp(1.7, 1.6, u), lerp(0.4, -0.6, u), AX, 2.0, -7, 60); }
  else { const c = k - 4.6; BOY1.userData.arms[0].rotation.x = -1.6 * ease(clamp((c - 1.0) / 0.4)); const v = ease(clamp(c / 4.4)); look(AX + lerp(-1.6, -1.4, v), lerp(1.4, 1.3, v), lerp(-8.4, -8.0, v), AX, 1.6, -4.6, 60); }
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tAlley, 1.05); pin(tShade, 1.05);
  if (!quiz) { tAlley.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tAlley.visible = false; tShade.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotTrial(t) { // 2段目 9〜17：主人公は、15歳の少年。身を守っただけなのに、裁判にかけられる
  base(); lift(0);
  S.aim(BX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.5; S.darken(0.6, '#06060a');
  if (t < 4.3) { JUDGES2.forEach(j => j.visible = false); GAVEL2.visible = false; BOY2.rotation.y = 0; BOY2.position.set(BX, 0, -2.6);
    N15.position.set(BX + 0.72, 1.85, -2.6); N15.userData.pop((t - 1.2) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(0.3, 0.2, u), lerp(1.7, 1.65, u), lerp(1.0, 0.2, u), BX + 0.2, 1.5, -2.6, 56); }
  else { const c = t - 4.3; JUDGES2.forEach(j => j.visible = true); BOY2.rotation.y = Math.PI; BOY2.position.set(BX, 0, -2.4);
    GAVEL2.visible = true; GAVEL2.position.set(BX + 0.4, 2.55 + Math.max(0, Math.sin(c * 5)) * 0.2, -5.0); GAVEL2.rotation.z = Math.sin(c * 5) * 0.3;
    JUDGES2.forEach((j, i) => { j.userData.head.rotation.x = 0.25; j.userData.arms[0].rotation.x = i === 1 ? -1.6 : 0; });
    const v = ease(clamp(c / 3.7)); look(BX + lerp(1.6, 1.3, v), lerp(1.9, 1.85, v), lerp(1.4, 0.6, v), BX, 2.0, -4.2, 60); }
  pin(tBoy, 1.05); pin(tTrial, 1.05);
  tBoy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoy.visible = false; tTrial.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotClass(t) { // 3段目 17〜25：戻った学校に、新しい先生。本を読ませるだけで、練習はさせない
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
    TEACH3.userData.arms[1].rotation.x = -0.6 - Math.sin(t * 2) * 0.1; TEACH3.userData.head.rotation.y = Math.sin(t * 1.2) * 0.3;
    const u = ease(t / 4.3); look(CX + 1.2, lerp(2.6, 2.5, u), lerp(0.9, 0.4, u), CX - 0.2, 1.4, -4.8, 60); }
  else { const c = t - 4.3; S.aim(PSX, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.5;
    const n = Math.min(STACK3.length, Math.floor(c * 3.6) + 1); STACK3.forEach((p, i) => p.visible = i < n);
    const ph = (c * 3.6) % 1; STAMP3.position.set(PSX - 0.32, 0.98 + n * 0.035 + Math.abs(Math.sin(ph * Math.PI)) * 0.3, -1.95);
    const v = ease(clamp(c / 3.7)); look(PSX + lerp(1.2, 1.0, v), lerp(2.0, 1.9, v), lerp(0.6, 0.2, v), PSX - 0.4, 1.2, -2.2, 54); }
  pin(tNew, 1.05); pin(tBook, 1.05);
  tNew.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNew.visible = false; tBook.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDA(t) { // 4段目 25〜33：生徒たちは、ひそかに集まる。彼が先生になって、身を守る練習
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -2); S.hemi.intensity = 0.35; S.key.intensity = 0.3; S.darken(0.8, '#06060a');
    const o = clamp((t - 1.2) / 1.2); GLOWD4.material.opacity = 0.6 * o; DOOR4.position.x = DX - o * 0.6;
    SNEAK4.forEach((p, i) => { const w = clamp((t - 2.0 - i * 0.3) / 2); p.position.set(DX - 1.2 + i * 1.2 - (i - 1) * w * 1.0, 0, -1.6 - w * 1.6); poseWalk(p, t * 4 + i, w > 0 && w < 1 ? 0.5 : 0); });
    const u = ease(t / 4.3); look(DX + lerp(0.4, 0.2, u), lerp(2.8, 2.6, u), lerp(3.6, 3.0, u), DX, 1.2, -3, 58); }
  else { const c = t - 4.3; S.aim(RMX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.7;
    PAIRS4.forEach(({ a, b, sa, sb, spark, x, z }, i) => { a.userData.arms[1].rotation.x = -1.4; b.userData.arms[0].rotation.x = -1.4; hold(a, sa, 1, [0, -0.7, 0.1]); hold(b, sb, 0, [0, -0.7, 0.1]); sa.rotation.y = Math.PI / 2; sb.rotation.y = Math.PI / 2;
      const u = (c * 1.3 + i * 0.37) % 1; spark.position.set(x - 0.45 + u * 0.9, 1.35, z); });
    BOY4.userData.arms[1].rotation.x = -1.8 + Math.sin(c * 3) * 0.2; hold(BOY4, BS4, 1, [0, -0.7, 0.1]); BS4.rotation.set(0.5, 0, 0);
    const v = ease(clamp(c / 3.7)); look(RMX + lerp(0.6, 0.4, v), lerp(2.6, 2.4, v), lerp(2.0, 1.2, v), RMX, 1.2, -3.6, 62); }
  pin(tMeet, 1.05); pin(tTeach, 1.05);
  tMeet.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMeet.visible = false; tTeach.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2007年の、イギリスとアメリカの映画。大人気ファンタジーシリーズの、5作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.5, 0.65 + Math.sin(t * 3.1) * 0.05);
    N07.position.set(EX, 1.3, -4.6); N07.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(BKX, -2); S.hemi.intensity = 0.45; S.key.intensity = 0.35; S.darken(0.6, '#08060a'); L5b.intensity = c > 1.4 ? 3 : 0;
    BOOKS5.forEach((b, i) => b.visible = c > 0.15 + i * 0.25); BOOKS5[4].position.z = -3.3 + (c > 1.4 ? 0.3 * ease(clamp((c - 1.4) / 0.4)) : 0);
    N5.position.set(BKX + 1.4, 2.85, -2.7); N5.userData.pop((c - 1.7) / 0.3);
    const v = ease(clamp(c / 4.7)); look(BKX + lerp(0.4, 0.2, v), lerp(2.2, 2.1, v), lerp(3.2, 2.6, v), BKX + 0.1, 2.0, -3.3, 58); }
  pin(t2007, 1.05); pin(t5th, 1.05);
  t2007.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2007.visible = false; t5th.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPhoenix(t) { // 6段目 42〜49（決め手）：練習会の名前は、校長の名前の軍団。タイトルの鳥は、炎から生まれ変わる鳥
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#06060a');
    const n = Math.floor(clamp((t - 0.3) / 2.8) * 12); NAMES6.forEach((g, i) => g.visible = i < n);
    QUILL6.position.set(FX + 0.15 + Math.sin(t * 12) * 0.08, 0.95, -2.85 + n * 0.11); QUILL6.rotation.z = -0.4;
    const u = ease(t / 3.4); look(FX + lerp(0.3, 0.2, u), lerp(2.6, 2.4, u), lerp(-0.6, -1.0, u), FX, 0.92, -2.2, 56); }
  else { const c = t - 3.4; S.aim(PHX, -2); S.hemi.intensity = 0.2; S.key.intensity = 0.1; S.darken(0.9, '#060202');
    FIRE6.forEach((f, i) => { const [a, b] = f.userData.s; f.scale.set(1, 0.7 + Math.abs(Math.sin(c * 6 + a * 6)) * 0.8, 1); f.position.y = 0.4 + Math.sin(c * 4 + b * 6) * 0.05; });
    const r = ease(clamp(c / 2.4)); BIRD6.position.set(PHX, 0.6 + r * 2.0, -2.6); BIRD6.rotation.set(-0.5 + r * 0.3, 0, 0); BIRD6.scale.setScalar(0.3 + r * 0.9);
    BIRD6.userData.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(c * 7) * 0.6);
    const v = ease(clamp(c / 3.6)); look(PHX + lerp(0.3, 0.2, v), lerp(1.8, 2.2, v), lerp(2.6, 2.0, v), PHX, 1.9, -2.6, 58); }
  pin(tArmy, 1.05); pin(tBird, 1.05);
  if (!late) tArmy.userData.pop((t - 0.3) / 0.35); else tBird.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の路地に戻る）
  shotAlley(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotAlley(t, 0) },
  { a: 9, b: 17, f: shotTrial },
  { a: 17, b: 25, f: shotClass },
  { a: 25, b: 33, f: shotDA },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotPhoenix },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '夏休み、<br>いとこと歩く路地で、'],
  [4.6, 9.0, '冷たい影に<br>おそわれる。'],
  [9.2, 13.2, '主人公は、<br>15歳の少年。'],
  [13.2, 17.0, '身を守っただけなのに、<br>裁判にかけられる。'],
  [17.2, 21.0, '戻った学校に、<br>新しい先生。'],
  [21.0, 25.0, '本を読ませるだけで、<br>練習はさせない。'],
  [25.2, 29.0, '生徒たちは、<br>ひそかに集まる。'],
  [29.0, 33.0, '彼が先生になって、<br>身を守る練習。'],
  [33.2, 37.4, '2007年の、<br>イギリスとアメリカの映画。'],
  [37.4, 41.8, '大人気ファンタジーシリーズの、<br>5作目。'],
  [42.2, 45.6, '練習会の名前は、<br>校長の名前の軍団。'],
  [45.6, 49.0, 'タイトルの鳥は、<br>炎から生まれ変わる鳥。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ハリー・ポッターと<br>不死鳥の騎士団。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q254', v2: true, answer: 'ハリー・ポッターと不死鳥の騎士団',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 25410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 6.2, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [1.4, 'howl', 0.4], [4.8, 'whoosh'], [6.2, 'poof', 0.7], [9.0, 'whoosh'], [10.4, 'bubble'], [13.4, 'whoosh'], [14.0, 'meter', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.4, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [39.2, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'poof', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ハリー・ポッター': 'ハリーポッター', '不死鳥の騎士団': 'ふしちょうのきしだん', '夏休み': 'なつやすみ', 'いとこと歩く路地': 'いとことあるくろじ', '冷たい影': 'つめたいかげ', '主人公': 'しゅじんこう', '15歳の少年': 'じゅうごさいのしょうねん', '身を守っただけ': 'みをまもっただけ', '裁判にかけられる': 'さいばんにかけられる', '戻った学校': 'もどったがっこう', '新しい先生': 'あたらしいせんせい', '本を読ませるだけ': 'ほんをよませるだけ', '練習': 'れんしゅう', '生徒たち': 'せいとたち', 'ひそかに集まる': 'ひそかにあつまる', '彼が先生': 'かれがせんせい', '身を守る': 'みをまもる', '2007年': 'にせんななねん', 'イギリスとアメリカの映画': 'イギリスとアメリカのえいが', '大人気': 'だいにんき', '5作目': 'ごさくめ', '練習会の名前': 'れんしゅうかいのなまえ', '校長の名前の軍団': 'こうちょうのなまえのぐんだん', 'タイトルの鳥': 'タイトルのとり', '炎から生まれ変わる鳥': 'ほのおからうまれかわるとり', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夏休み、いとこと歩く路地で、冷たい影におそわれる。主人公は、15歳の少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', '映画好き', '洋画', 'ファンタジー'],
  },
});
applyQuizCards({ answer: 'ハリー・ポッターと<span style="display:block;font-size:96px;margin-top:12px">不死鳥の騎士団</span>', info: 'Prime Video｜映画・138分', answerSize: 92 });
