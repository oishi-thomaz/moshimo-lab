import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #198 スター・ウォーズ エピソード4／新たなる希望（映画・アメリカ・1977年・121分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/star-wars（定額：Disney Plus）で2026/12/06確認。Filmarks 3.9・レビュー136,512件 filmarks.com/movies/20956）
// 確かめた事実（2026/12/06）：
//   ・Filmarks filmarks.com/movies/20956 ：アメリカ・121分。砂漠の惑星でルークは、長年隠れ住んでいたオビ=ワンと出会い反乱軍の戦いに加わる。
//     帝国軍に捕らわれたレイア姫を救出するため、オビ=ワンは若きルークをジェダイへ導いていく
//   ・ja.wikipedia.org スター・ウォーズ エピソード4/新たなる希望 ：1977年公開のアメリカのスペースオペラ・SF映画。スター・ウォーズシリーズの第1作目。
//     2体のドロイドは砂漠の惑星で売りに出され、農場手伝いの青年ルークに購入される。R2 は姫の救援メッセージを再生してしまい、夜中に抜け出す。
//     帝国軍が完成させた巨大宇宙要塞。ジェダイの騎士だった老人から父の形見のライトセーバーを渡され、力の源フォースについて聞く。
//     2026年11月12日、ディズニーは劇場公開50周年を記念してオリジナル版を2027年2月19日から映画館で公開すると発表
// 構成（ヒント6段）：1 砂漠の星で、2体のロボットが売られる・1体が、秘密のメッセージを隠していた → 2 買ったのは、農場を手伝う青年・ある夜、ロボットが姿を消す
//   → 3 星々を支配する、巨大な帝国・完成したばかりの、巨大な要塞 → 4 年老いた騎士と出会い、旅に出る・とらわれた姫を、救い出せ
//   → 5 1977年の、アメリカ映画・世界中で続く、大人気シリーズの1作目 → 6 決め手：光る剣と、目に見えない「力」・宇宙を舞台にした、壮大な戦い
// 結末・戦いの勝ち負け・登場人物の生死や正体は言わない。人物・星・組織の名前は出さない。俳優の顔・ポスター・ロゴ・キャラクターやロボットや宇宙船や要塞の
//   デザイン・有名な場面の構図（2つの太陽の夕日・オープニングの文字・黒いマスク）は使わない。人とロボットと船は汎用の3D
const S = quizStage({ bg: '#1a1a2a', floor: '#c8a870', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(19810);

const HERO = { skin: '#f1c9a5', hair: '#c89a5a', shirt: '#e8e0cc', pants: '#d8ccb0' };
const SAGE = { skin: '#e8c4a4', hair: '#d8d8dc', shirt: '#7a5a3a', pants: '#6a4a2a' };
const PRIN = { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#e8eef8', pants: '#e8eef8', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function robe(p, c) { const r = box(0.56, 0.9, 0.36, mat(c)); r.position.y = 0.55; p.add(r); const h = box(0.5, 0.46, 0.46, mat(c)); h.position.set(0, 1.82, -0.04); p.add(h); }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function botTall() { const g = new THREE.Group(); const m = mat('#8a8e96');
  const b = box(0.46, 0.6, 0.34, m); b.position.y = 1.05; g.add(b); const h = box(0.3, 0.28, 0.28, m); h.position.y = 1.52; g.add(h);
  for (const s of [-1, 1]) { const e = box(0.06, 0.04, 0.02, gl('#5ae0ff')); e.position.set(s * 0.07, 1.55, 0.15); g.add(e); const l = box(0.14, 0.76, 0.16, m); l.position.set(s * 0.12, 0.38, 0); g.add(l); const a = box(0.1, 0.5, 0.12, m); a.position.set(s * 0.3, 1.05, 0); g.add(a); }
  const ant = box(0.02, 0.24, 0.02, mat('#3a3a40')); ant.position.set(0.1, 1.78, 0); g.add(ant); return g; }
function botSmall() { const g = new THREE.Group(); const m = mat('#c8a050');
  const b = box(0.46, 0.5, 0.42, m); b.position.y = 0.42; g.add(b); const top = box(0.36, 0.14, 0.32, mat('#6a6e76')); top.position.y = 0.74; g.add(top);
  const eye = box(0.1, 0.08, 0.02, gl('#ff4a3a')); eye.position.set(0, 0.74, 0.17); g.add(eye); g.userData.eye = eye;
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 14), mat('#2a2a2e')); w.rotation.z = Math.PI / 2; w.position.set(s * 0.26, 0.12, 0); g.add(w); }
  return g; }
function ship(c = '#9a9ea8', s = 1) { const g = new THREE.Group(); const b = box(3 * s, 0.6 * s, 1.0 * s, mat(c)); g.add(b); const t = box(1.0 * s, 0.4 * s, 0.6 * s, mat('#6a6e76')); t.position.set(-0.4 * s, 0.45 * s, 0); g.add(t);
  for (const z of [-0.3, 0.3]) { const e = box(0.1, 0.24 * s, 0.24 * s, gl('#7ab8ff')); e.position.set(-1.52 * s, 0, z * s); g.add(e); } return g; }

// ---------- 1段目. 砂漠の星（x=20）。地平線の上に太陽ひとつ。売り物の2体のロボット → 小さい方が、青い光を出す ----------
const AX = 20;
{ const fl = box(80, 0.04, 60, mat('#d8b880')); fl.position.set(AX, 0.03, -20); qs.add(fl);
  for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(6 + R() * 6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(['#d0ac70', '#c8a068', '#dcb880'][i % 3])); d.scale.y = 0.25; d.position.set(AX - 40 + i * 11, 0, -40 - R() * 10); qs.add(d); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(200, 80), new THREE.MeshBasicMaterial({ color: '#f0c890', fog: false })); sky.position.set(AX, 20, -90); qs.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false })); sun.position.set(AX + 18, 26, -88); qs.add(sun);
  const tent = box(3, 0.1, 2.4, mat('#a87a4a')); tent.position.set(AX, 2.2, -4); qs.add(tent); for (const x of [-1.4, 1.4]) for (const z of [-5.1, -2.9]) { const p = box(0.08, 2.2, 0.08, mat('#6a4a2a')); p.position.set(AX + x, 1.1, z); qs.add(p); }
  for (let i = 0; i < 4; i++) { const c = box(0.6, 0.5, 0.6, mat('#8a7050')); c.position.set(AX - 1.0 + i * 0.7, 0.25, -4.8); qs.add(c); } }
const TALL1 = botTall(); TALL1.position.set(AX - 0.5, 0, -3.6); TALL1.rotation.y = 0.2; qs.add(TALL1);
const SMALL1 = botSmall(); SMALL1.position.set(AX + 0.5, 0, -3.4); SMALL1.rotation.y = -0.2; qs.add(SMALL1);
const SELLER1 = person({ skin: '#c89a74', hair: '#3a2a20', shirt: '#6a5a4a', pants: '#5a4a3a' }, AX + 1.9, -4.0, -0.5); robe(SELLER1, '#6a5038');
const HOLO1 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#7ad8ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); HOLO1.rotation.x = Math.PI; qs.add(HOLO1);
const ENV1 = box(0.3, 0.2, 0.02, gl('#cfeeff', 0.8)); qs.add(ENV1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tSold = tag('砂漠の星で、2体のロボットが売られる', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSold);
const tMsg = tag('1体が、秘密のメッセージを隠していた', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tMsg);

// ---------- 2段目. 農場の作業場（x=80）。青年がロボットを磨く → 夜の砂漠を、ロボットがひとりで進んでいく ----------
const BX = 80;
{ const fl = box(10, 0.04, 8, mat('#c8a878')); fl.position.set(BX, 0.03, -2.5); qs.add(fl);
  const wl = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 4, 24, 1, true, Math.PI * 0.75, Math.PI * 1.5), new THREE.MeshStandardMaterial({ color: '#e8dcc0', side: THREE.DoubleSide })); wl.position.set(BX, 2, -2); qs.add(wl);
  const bench = box(2, 0.8, 0.7, mat('#8a6a4a')); bench.position.set(BX + 2.2, 0.4, -5.2); qs.add(bench);
  for (let i = 0; i < 5; i++) { const t = box(0.06, 0.4, 0.04, mat('#6a6e76')); t.position.set(BX + 1.6 + i * 0.3, 1.0, -5.4); qs.add(t); } }
const HERO2 = person(HERO, BX - 0.4, -3.0, Math.PI / 2); HERO2.userData.arms.forEach(a => a.rotation.x = -1.1);
const SMALL2 = botSmall(); SMALL2.position.set(BX + 0.4, 0, -3.0); SMALL2.rotation.y = -Math.PI / 2; qs.add(SMALL2);
const NIGHT2 = new THREE.Group(); NIGHT2.position.set(BX + 40, 0, 0); qs.add(NIGHT2);
{ const fl = box(40, 0.04, 40, mat('#5a5070')); fl.position.set(0, 0.04, -14); NIGHT2.add(fl);
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(5 + R() * 4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#4a4262')); d.scale.y = 0.25; d.position.set(-20 + i * 8, 0, -26 - R() * 6); NIGHT2.add(d); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false })); moon.position.set(-6, 14, -60); NIGHT2.add(moon); }
const SMALL2B = botSmall(); qs.add(SMALL2B);
const tBuy = tag('買ったのは、農場を手伝う青年', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tBuy);
const tGone = tag('ある夜、ロボットが姿を消す', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tGone);

// ---------- 3段目. 宇宙（x=140）。並んで進む灰色の艦隊 → 闇に浮かぶ、とてつもなく大きな要塞 ----------
const CX = 140;
const SPACE3 = new THREE.Group(); SPACE3.position.set(CX, 120, 0); qs.add(SPACE3);
const STARS = []; for (let i = 0; i < 260; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.05 + R() * 0.05, 4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); st.position.set((R() - 0.5) * 120, (R() - 0.5) * 70, -50 - R() * 10); SPACE3.add(st); }
const FLEET3 = []; for (let i = 0; i < 6; i++) { const sp = ship('#8a8e98', 1.4); sp.position.set(-6 + (i % 3) * 5, -2 + Math.floor(i / 3) * 3 + R(), -14 - (i % 3) * 4); SPACE3.add(sp); FLEET3.push(sp); }
const FORT3 = new THREE.Group(); { const core = new THREE.Mesh(new THREE.OctahedronGeometry(9, 0), new THREE.MeshStandardMaterial({ color: '#4a4e58', metalness: 0.4, roughness: 0.6, flatShading: true })); FORT3.add(core);
  for (let i = 0; i < 40; i++) { const b = box(1 + R() * 2, 0.5 + R(), 1 + R() * 2, mat('#5a5e68')); const a = R() * Math.PI * 2, e = (R() - 0.5) * 2; b.position.set(Math.cos(a) * 6 * (1 - Math.abs(e) * 0.4), e * 6, Math.sin(a) * 6 * (1 - Math.abs(e) * 0.4)); FORT3.add(b); }
  for (let i = 0; i < 30; i++) { const l = box(0.3, 0.12, 0.1, gl('#ffd890')); const a = R() * Math.PI * 2; l.position.set(Math.cos(a) * 7, (R() - 0.5) * 6, Math.sin(a) * 7); l.lookAt(0, l.position.y, 0); FORT3.add(l); } }
FORT3.position.set(CX + 80, 120, -30); qs.add(FORT3);
const tEmpire = tag('星々を支配する、巨大な帝国', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tEmpire);
const tFort = tag('完成したばかりの、巨大な要塞', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFort);

// ---------- 4段目. 岩の谷（x=200）。茶色い衣の老人と、青年が向き合う → 赤い光の格子の向こうに、とらわれた姫 ----------
const DX = 200;
{ const fl = box(20, 0.04, 16, mat('#c8a070')); fl.position.set(DX, 0.03, -5); qs.add(fl);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = box(3 + R() * 2, 4 + R() * 4, 3, mat(['#a07850', '#b08860', '#906a44'][i % 3])); r.position.set(DX + s * (4 + R()), 2.5, -2 - i * 3.4); r.rotation.y = R(); qs.add(r); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#f0c890', fog: false })); sky.position.set(DX, 14, -40); qs.add(sky); }
const SAGE4 = person(SAGE, DX - 0.6, -4.0, 0.7); robe(SAGE4, '#7a5a3a');
const HERO4 = person(HERO, DX + 0.7, -3.6, -0.9);
const CELL4 = new THREE.Group(); CELL4.position.set(DX + 40, 0, 0); qs.add(CELL4);
{ const fl = box(8, 0.04, 8, mat('#2a2c34')); fl.position.set(0, 0.03, -3); CELL4.add(fl); const wl = box(8, 4, 0.2, mat('#3a3e48')); wl.position.set(0, 2, -6); CELL4.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 4, 4, mat('#3a3e48')); sw.position.set(s * 2, 2, -4); CELL4.add(sw); }
  const bunk = box(1.6, 0.4, 0.7, mat('#5a5e68')); bunk.position.set(0.6, 0.5, -5.4); CELL4.add(bunk);
  for (let i = 0; i < 6; i++) { const bar = box(0.04, 3.4, 0.04, gl('#ff4a4a', 0.8)); bar.position.set(-1.5 + i * 0.6, 1.8, -2.0); CELL4.add(bar); } }
const PRIN4 = person(PRIN, DX + 40 - 0.3, -4.2, 0.1);
const RED4 = new THREE.PointLight('#ff4a4a', 1.6, 5); RED4.position.set(DX + 40, 2, -1.6); qs.add(RED4);
const tSage = tag('年老いた騎士と出会い、旅に出る', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tSage);
const tSave = tag('とらわれた姫を、救い出せ', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tSave);

// ---------- 5段目. 宇宙（x=260）。小さな船の群れが飛び交う。金色の年号 ----------
const EX = 260;
const SPACE5 = new THREE.Group(); SPACE5.position.set(EX, 120, 0); qs.add(SPACE5);
for (let i = 0; i < 220; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.05 + R() * 0.05, 4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); st.position.set((R() - 0.5) * 100, (R() - 0.5) * 60, -45 - R() * 10); SPACE5.add(st); }
const PLANET5 = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), mat('#3a6aa8')); PLANET5.position.set(EX - 14, 108, -40); qs.add(PLANET5);
const FIGHT5 = []; for (let i = 0; i < 6; i++) { const sp = ship(i % 2 ? '#c8ccd4' : '#8a8e98', 0.45); SPACE5.add(sp); FIGHT5.push([sp, R() * 6, (R() - 0.5) * 4, -8 - R() * 6]); }
const BEAMS5 = []; for (let i = 0; i < 8; i++) { const b = box(1.2, 0.05, 0.05, gl(i % 2 ? '#ff4a4a' : '#5aff7a')); SPACE5.add(b); BEAMS5.push([b, R() * 3, (R() - 0.5) * 5, -8 - R() * 5, R() * 10]); }
const N77 = tag('1977', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 4.2 }); qs.add(N77);
const t1977 = tag('1977年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t1977);
const tSeries = tag('世界中で続く、大人気シリーズの1作目', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tSeries);

// ---------- 6段目. 暗い部屋（x=320）。老人の手の中で、光の刃が伸びる → 青年の前で、小さな石がふわりと浮く ----------
const FX = 320;
{ const fl = box(10, 0.04, 8, mat('#3a3028')); fl.position.set(FX, 0.03, -2.5); qs.add(fl); const wl = box(10, 4, 0.2, mat('#4a3e34')); wl.position.set(FX, 2, -6.4); qs.add(wl);
  const tb = box(1.6, 0.7, 0.9, mat('#6a5a44')); tb.position.set(FX + 1.4, 0.35, -3.6); qs.add(tb); }
const HILT6 = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 12), mat('#b8bcc4')); HILT6.add(h); const g = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 12), mat('#2a2a2e')); g.position.y = 0.1; HILT6.add(g); }
const BLADE6 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 12), gl('#bfe8ff')); const AURA6 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 12), gl('#3aa0ff', 0.45)); HILT6.add(BLADE6); HILT6.add(AURA6);
const SAGE6 = person(SAGE, FX - 0.5, -3.4, 0.4); robe(SAGE6, '#7a5a3a');
HILT6.position.set(0, -0.66, 0.06); HILT6.rotation.x = 1.0 + 0.5; SAGE6.userData.arms[0].add(HILT6);
const BL6 = new THREE.PointLight('#5ab4ff', 0, 5); BL6.position.set(FX + 0.2, 1.8, -2.6); qs.add(BL6);
const HERO6 = person(HERO, FX + 1.4, -4.6, 0.2); HERO6.userData.arms[1].rotation.x = -1.4;
const STONE6 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), mat('#8a7a6a')); qs.add(STONE6);
const tSaber = tag('光る剣と、目に見えない「力」', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSaber);
const tWar = tag('宇宙を舞台にした、壮大な戦い', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tWar);

// ---------- shots ----------
const ALL = [tSold, tMsg, tBuy, tGone, tEmpire, tFort, tSage, tSave, t1977, tSeries, tSaber, tWar, Q1, N77];
function base() { S.reset(); ALL.forEach(x => x.visible = false); HOLO1.visible = false; ENV1.visible = false; if (S.floor) S.floor.visible = true; }

function shotDesert(t, quiz = 0) { // 1段目 0〜9：砂漠の星で、2体のロボットが売られる。1体が、秘密のメッセージを隠していた（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.4; S.darken(0.15, '#f0c890');
  const k = quiz ? 7 : t;
  const on = k > 4.8;
  SMALL1.userData.eye.material.color.set(Math.sin(k * 8) > 0 ? '#ff4a3a' : '#ffd0a0');
  HOLO1.visible = on; HOLO1.position.set(AX + 0.5, 1.25, -3.25); HOLO1.scale.set(1, clamp((k - 4.8) / 0.5), 1);
  ENV1.visible = on; ENV1.position.set(AX + 0.5, 1.45 + Math.sin(k * 3) * 0.04, -3.25); ENV1.rotation.y = k * 1.5;
  SELLER1.userData.arms[1].rotation.x = -1.0 + Math.sin(k * 2) * 0.2;
  if (quiz) look(AX + 0.2, 1.4, 0.6, AX + 0.2, 1.0, -3.6, 58);
  else { const u = ease(clamp(k / 9)); look(AX + lerp(-0.6, 0.4, u), lerp(1.5, 1.3, u), lerp(1.4, 0.2, u), AX + lerp(0, 0.4, u), 1.0, -3.6, 58); }
  Q1.position.set(AX + 0.5, 2.05, -3.4); Q1.userData.pop(1);
  pin(tSold, 1.05); pin(tMsg, 1.05);
  if (!quiz) { tSold.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tSold.visible = false; tMsg.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotFarm(t) { // 2段目 9〜17：買ったのは、農場を手伝う青年。ある夜、ロボットが姿を消す
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(BX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.1; const u = ease(t / 4.3);
    HERO2.userData.arms.forEach((a, i) => a.rotation.x = -1.1 + Math.sin(t * 6 + i) * 0.15);
    look(BX + lerp(-0.2, 0, u), lerp(1.6, 1.5, u), lerp(0.4, -0.2, u), BX, 0.9, -3.2, 58); }
  else { S.aim(BX + 40, -8); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.6, '#0a0a1e'); const v = clamp((t - 4.3) / 3.7);
    SMALL2B.position.set(BX + 40 + 0.4, 0, lerp(-3, -8, v)); SMALL2B.rotation.y = Math.PI; SMALL2B.userData.eye.material.color.set('#ff4a3a');
    look(BX + 40 + lerp(-1.6, -1.2, ease(v)), 1.4, 1.2, BX + 40 + 0.4, 0.8, SMALL2B.position.z - 2, 58); }
  pin(tBuy, 1.05); pin(tGone, 1.05);
  tBuy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBuy.visible = false; tGone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSpace(t) { // 3段目 17〜25：星々を支配する、巨大な帝国。完成したばかりの、巨大な要塞
  base(); if (S.floor) S.floor.visible = false; lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.8; S.darken(1, '#05060e');
  const late = t > 4.3;
  if (!late) { S.aim(CX, -14); FLEET3.forEach((sp, i) => sp.position.x = -6 + (i % 3) * 5 + t * 1.2); const u = ease(t / 4.3); look(CX + lerp(-8, -6, u), 121, lerp(2, 0, u), CX + 2, 120, -16, 60); }
  else { S.aim(CX + 80, -30); FORT3.rotation.y = t * 0.05; const v = ease(clamp((t - 4.3) / 3.7)); look(CX + 80 + lerp(-2, 0, v), 120, lerp(6, 2, v), CX + 80, 120, -30, 60); }
  pin(tEmpire, 1.05); pin(tFort, 1.05);
  tEmpire.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tEmpire.visible = false; tFort.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSage(t) { // 4段目 25〜33：年老いた騎士と出会い、旅に出る。とらわれた姫を、救い出せ
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.3; S.darken(0.15, '#f0c890'); const u = ease(t / 4.3);
    SAGE4.userData.arms[0].rotation.x = -0.7; HERO4.userData.head.rotation.x = -0.05;
    look(DX + lerp(0.2, 0.1, u), lerp(1.7, 1.6, u), lerp(0.6, -0.4, u), DX, 1.4, -3.9, 58); }
  else { S.aim(DX + 40, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#08080e'); const v = ease(clamp((t - 4.3) / 3.7));
    PRIN4.userData.head.rotation.x = 0.2; PRIN4.userData.arms.forEach(a => a.rotation.x = -0.3);
    look(DX + 40 + lerp(0.3, 0.1, v), lerp(1.7, 1.65, v), lerp(0.8, 0.0, v), DX + 40 - 0.2, 1.4, -4, 56); }
  pin(tSage, 1.05); pin(tSave, 1.05);
  tSage.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSage.visible = false; tSave.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：1977年の、アメリカ映画。世界中で続く、大人気シリーズの1作目
  base(); if (S.floor) S.floor.visible = false; S.aim(EX, -10); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.9; S.darken(1, '#05060e');
  FIGHT5.forEach(([sp, o, y, z], i) => { sp.position.set(((t * 4 + o * 3) % 16) - 8, y + Math.sin(t * 2 + i) * 0.4, z); sp.rotation.z = Math.sin(t * 3 + i) * 0.3; });
  BEAMS5.forEach(([b, o, y, z, p]) => { b.position.set(((t * 14 + p * 3) % 24) - 12, y, z); });
  const late = t > 4.3;
  N77.position.set(EX, 120.6, -6); N77.userData.pop((t - 0.9) / 0.3); if (late) N77.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-1, 1, u), 120, lerp(3, 2, u), EX, 120, -10, 58);
  pin(t1977, 1.05); pin(tSeries, 1.05);
  t1977.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1977.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSaber(t) { // 6段目 42〜49（決め手）：光る剣と、目に見えない「力」。宇宙を舞台にした、壮大な戦い
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.6, '#04050a');
  const late = t > 3.4;
  const len = ease(clamp((t - 0.6) / 0.5)) * 1.1; BLADE6.scale.y = Math.max(0.001, len); BLADE6.position.y = 0.14 + len / 2; AURA6.scale.y = Math.max(0.001, len); AURA6.position.y = 0.14 + len / 2; BL6.intensity = len * 2.2;
  SAGE6.userData.arms[0].rotation.x = -1.0;
  const lift6 = ease(clamp((t - 4.0) / 1.4)); STONE6.position.set(FX + 0.9, 0.75 + lift6 * 0.5 + Math.sin(t * 3) * 0.03 * lift6, -3.7); STONE6.rotation.y = t;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.4, 0.2, u), lerp(1.6, 1.6, u), lerp(-0.2, -0.8, u), FX - 0.1, 1.5, -3.2, 56); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(1.0, 0.9, v), lerp(1.6, 1.5, v), lerp(-1.2, -1.8, v), FX + 1.3, 1.3, -4.2, 56); }
  pin(tSaber, 1.05); pin(tWar, 1.05);
  if (!late) tSaber.userData.pop((t - 0.3) / 0.35); else tWar.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（砂漠に戻る）
  shotDesert(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotDesert(t, 0) },
  { a: 9, b: 17, f: shotFarm },
  { a: 17, b: 25, f: shotSpace },
  { a: 25, b: 33, f: shotSage },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotSaber },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '砂漠の星で、<br>2体のロボットが売られる。'],
  [5.0, 9.0, '1体が、秘密のメッセージを<br>隠していた。'],
  [9.2, 13.2, '買ったのは、<br>農場を手伝う青年。'],
  [13.2, 17.0, 'ある夜、<br>ロボットが姿を消す。'],
  [17.2, 21.0, '星々を支配する、<br>巨大な帝国。'],
  [21.0, 25.0, '完成したばかりの、<br>巨大な要塞。'],
  [25.2, 29.0, '年老いた騎士と出会い、<br>旅に出る。'],
  [29.0, 33.0, 'とらわれた姫を、<br>救い出せ。'],
  [33.2, 37.4, '1977年の、<br>アメリカ映画。'],
  [37.4, 41.8, '世界中で続く、<br>大人気シリーズの1作目。'],
  [42.2, 45.6, '光る剣と、<br>目に見えない「力」。'],
  [45.6, 49.0, '宇宙を舞台にした、<br>壮大な戦い。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>スター・ウォーズ 新たなる希望。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q198', v2: true, answer: 'スター・ウォーズ エピソード4／新たなる希望',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 19810,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [42.6, 'drone', 0.5], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'スター・ウォーズ 新たなる希望': 'スター・ウォーズ、あらたなるきぼう', '砂漠の星': 'さばくのほし', '2体のロボット': 'にたいのロボット', '売られる': 'うられる', '1体が': 'いったいが', '秘密のメッセージ': 'ひみつのメッセージ', '隠していた': 'かくしていた', '買ったのは': 'かったのは', '農場を手伝う青年': 'のうじょうをてつだうせいねん', 'ある夜': 'あるよる', '姿を消す': 'すがたをけす', '星々を支配する': 'ほしぼしをしはいする', '巨大な帝国': 'きょだいなていこく', '完成したばかり': 'かんせいしたばかり', '巨大な要塞': 'きょだいなようさい', '年老いた騎士': 'としおいたきし', '出会い': 'であい', '旅に出る': 'たびにでる', 'とらわれた姫': 'とらわれたひめ', '救い出せ': 'すくいだせ', '1977年': 'せんきゅうひゃくななじゅうななねん', 'アメリカ映画': 'アメリカえいが', '世界中で続く': 'せかいじゅうでつづく', '大人気シリーズの1作目': 'だいにんきシリーズのいっさくめ', '光る剣': 'ひかるけん', '目に見えない': 'めにみえない', '「力」': 'ちから', '宇宙を舞台にした': 'うちゅうをぶたいにした', '壮大な戦い': 'そうだいなたたかい', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n砂漠の星で、2体のロボットが売られる。1体が、秘密のメッセージを隠していた。買ったのは、農場を手伝う青年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画', 'SF映画'],
  },
});
applyQuizCards({ answer: 'スター・ウォーズ<br><span style="font-size:0.62em">エピソード4／新たなる希望</span>', info: 'Disney+｜映画・121分', answerSize: 104 });
