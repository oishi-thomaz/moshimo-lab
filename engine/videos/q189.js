import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #189 HUNTER×HUNTER（アニメ・日本・2011年版・全148話。Netflix・Prime Video などで見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/hantaxhanta（HUNTER×HUNTER (2011)。定額：Disney Plus・Netflix・Hulu・Amazon Prime Video・Anime Times／dアニメ Amazon Channel）で
//   2026/12/04確認。Filmarks 4.5・レビュー31,208件 filmarks.com/animes/1397/1856 ＝2011年版・マッドハウス）
// 確かめた事実（2026/12/04）：
//   ・Filmarks filmarks.com/animes/1397/1856 と アニメ！アニメ！の作品ページ anime.eiga.com/program/102336/ ：くじら島で暮らす少年・ゴンの夢は、幼い頃に別れた父と同じ「ハンター」になること。
//     世界中に散らばる、財宝、秘宝、珍品、珍獣……「未知」への挑戦に命を賭けるプロハンターになる決意を胸に旅立つゴンは、同じハンター試験合格を目指す受験生のクラピカ、レオリオ、キルアと出会う。
//     超難関で知られるハンター試験を見事突破し、「世界一のハンター」になれるのか。原作 冨樫義博（集英社「週刊少年ジャンプ」掲載）・制作 マッドハウス・2011年秋アニメ
//   ・allcinema・thetv.jp：日本テレビ系で 2011年10月放送開始。全148話（MyAnimeList）
// 構成（ヒント6段）：1 島で育った少年が、ひとりで船に乗る・向かう先は、命がけの超難関試験 → 2 少年の夢は、幼い頃に別れた父と同じ仕事・その道で、世界一を目指す
//   → 3 財宝、秘境、まぼろしの生き物・未知に命をかける者たちの世界 → 4 試験で出会った、年も性格もバラバラの3人・いっしょに、難関を突破していく
//   → 5 2011年放送の、日本のアニメ・原作は、少年ジャンプの大人気漫画 → 6 決め手：目指すのは、プロのハンター・タイトルは、同じ英単語を「×」でつなぐ
// 結末・試験の結果・後半の敵や仲間の過去は言わない。登場人物・島の名前は出さない。アニメの絵・キャラクターの見た目（髪型・服）・ロゴ・ライセンスの形・有名な場面の構図は使わない。
//   人は汎用の3D、小物は色や模様のない汎用の形
const S = quizStage({ bg: '#8ab8e0', floor: '#4a6a8a', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(18910);

const KID = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#3a6ab0', pants: '#4a4a52', scale: 0.82 };
const AUNT = { skin: '#f4d3b5', hair: '#b85a2a', shirt: '#e8e0d0', pants: '#6a5a4a', long: true, skirt: true };
const DAD = { skin: '#e0b08a', hair: '#1a1a1e', shirt: '#4a4a44', pants: '#3a3a34' };
const MATES = [{ skin: '#f4d3b5', hair: '#8a6a4a', shirt: '#6a3a8a', pants: '#3a3a44' }, { skin: '#e8b98f', hair: '#1a1a1e', shirt: '#2a2e3a', pants: '#2a2e3a', tie: true }, { skin: '#f4d3b5', hair: '#5a4a3a', shirt: '#5a8a5a', pants: '#3a3a44', scale: 0.82 }];
const RIVALS = [{ skin: '#d9a57c', hair: '#3a2a20', shirt: '#8a4a3a', pants: '#3a3028' }, { skin: '#f1c9a5', hair: '#6a6a6a', shirt: '#4a5a6a', pants: '#2a2e3a' }, { skin: '#c89a74', hair: '#1a1a1e', shirt: '#a88a4a', pants: '#3a3028' }, { skin: '#f4d3b5', hair: '#2a2018', shirt: '#5a3a3a', pants: '#2a2e3a', bald: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function tree(x, z, s = 1) { const t = box(0.3 * s, 1.6 * s, 0.3 * s, mat('#6a4a2a')); t.position.set(x, 0.8 * s, z); qs.add(t); const l = new THREE.Mesh(new THREE.ConeGeometry(1.1 * s, 2.4 * s, 7), mat('#3a7a3a')); l.position.set(x, 2.6 * s, z); qs.add(l); }

// ---------- 1段目. 朝の海（x=20）。小さな船の甲板に立つ少年、遠ざかる緑の島 ----------
const AX = 20;
const SEA1 = box(80, 0.04, 80, mat('#2a6aa8')); SEA1.position.set(AX, 0.0, -20); qs.add(SEA1);
const WAVES1 = []; for (let i = 0; i < 24; i++) { const w = box(1.2, 0.03, 0.12, gl('#cfe4f4')); w.position.set(AX - 12 + R() * 24, 0.05, -2 - R() * 30); qs.add(w); WAVES1.push(w); }
const ISLE1 = new THREE.Group(); { const g = new THREE.Mesh(new THREE.ConeGeometry(9, 5, 9), mat('#4a8a4a')); g.position.y = 1.5; ISLE1.add(g); const s = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10, 0.6, 9), mat('#e0d0a0')); s.position.y = 0.1; ISLE1.add(s); } ISLE1.position.set(AX - 10, 0, -40); qs.add(ISLE1);
const SHIP1 = new THREE.Group(); { const hull = box(2.4, 0.9, 6, mat('#7a4a2a')); hull.position.y = 0.45; SHIP1.add(hull); const deck = box(2.2, 0.06, 5.8, mat('#b8905a')); deck.position.y = 0.92; SHIP1.add(deck);
  const mast = box(0.14, 5, 0.14, mat('#5a3a1a')); mast.position.set(0, 3.4, 0.5); SHIP1.add(mast); const sail = box(0.04, 3, 2.4, mat('#f0ece0')); sail.position.set(0.1, 3.6, 0.5); SHIP1.add(sail); SHIP1.userData.sail = sail;
  const bow = box(1.6, 0.9, 1.0, mat('#7a4a2a')); bow.position.set(0, 0.45, -3.3); bow.rotation.y = Math.PI / 4; bow.scale.z = 0.7; SHIP1.add(bow); } SHIP1.position.set(AX, 0, -4); qs.add(SHIP1);
const KID1 = person(KID, AX, -5.6, Math.PI, 0.95);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tShip = tag('島で育った少年が、ひとりで船に乗る', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tShip);
const tExam = tag('向かう先は、命がけの超難関試験', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tExam);

// ---------- 2段目. 島の丘（x=80）。海を見る少年、うしろで見送る女性。空に浮かぶ、うすい大人の影 ----------
const BX = 80;
{ const fl = box(30, 0.04, 30, mat('#5a9a4a')); fl.position.set(BX, 0.03, -6); qs.add(fl); const sea = box(80, 0.02, 40, mat('#2a6aa8')); sea.position.set(BX, 0.0, -36); qs.add(sea);
  for (let i = 0; i < 8; i++) tree(BX - 12 + i * 3.4 + R(), -2 - R() * 6, 0.9 + R() * 0.4);
  const hut = box(2.4, 1.8, 2.0, mat('#c8a878')); hut.position.set(BX + 4.5, 0.9, -5); qs.add(hut); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.2, 4), mat('#8a3a2a')); rf.rotation.y = Math.PI / 4; rf.position.set(BX + 4.5, 2.4, -5); qs.add(rf); }
const KID2 = person(KID, BX, -9, Math.PI);
const AUNT2 = person(AUNT, BX + 3.0, -6.4, Math.PI * 0.8);
const DAD2 = person(DAD, BX - 1.0, -24, 0, 6); DAD2.scale.setScalar(4.0); DAD2.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0; o.material.depthWrite = false; } });
const tDream = tag('少年の夢は、幼い頃に別れた父と同じ仕事', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tDream);
const tBest = tag('その道で、世界一を目指す', { size: 50, w: 800, bg: '#e24050', sx: 1.85 }); qs.add(tBest);

// ---------- 3段目. 秘境の洞窟（x=140）。光る宝石と宝箱 → 霧の森の奥にそびえる、まぼろしの大きな生き物の影 ----------
const CX = 140;
{ const fl = box(14, 0.04, 12, mat('#3a3440')); fl.position.set(CX, 0.03, -4); qs.add(fl);
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + R() * 1.4), mat('#4a4450')); r.position.set(CX - 7 + i, 1 + R() * 3, -9 - R() * 2); qs.add(r); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4), mat('#3e3846')); r.position.set(CX + s * 6.5, 1.2 + i * 1.6, -2 - i * 2); qs.add(r); } }
const CHEST3 = new THREE.Group(); { const b = box(1.2, 0.7, 0.8, mat('#8a5a2a')); b.position.y = 0.35; CHEST3.add(b); const lid = box(1.24, 0.3, 0.84, mat('#a06a30')); lid.position.y = 0.85; CHEST3.add(lid); CHEST3.userData.lid = lid;
  for (const x of [-0.45, 0.45]) { const bd = box(0.08, 0.72, 0.86, mat('#d8b040')); bd.position.set(x, 0.36, 0); CHEST3.add(bd); } } CHEST3.position.set(CX, 0, -5); qs.add(CHEST3);
const GEMS3 = []; for (let i = 0; i < 16; i++) { const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.12 + R() * 0.12), gl(['#ffd050', '#5ae0ff', '#ff6a9a', '#9aff7a'][i % 4])); g.position.set(CX - 1.6 + R() * 3.2, 0.12 + R() * 0.3, -4.2 - R() * 1.6); qs.add(g); GEMS3.push(g); }
const GL3 = new THREE.PointLight('#ffd890', 2.4, 7); GL3.position.set(CX, 1.6, -4); qs.add(GL3);
const FOREST3 = new THREE.Group(); FOREST3.position.set(CX + 40, 0, 0); qs.add(FOREST3);
{ const fl = box(30, 0.04, 30, mat('#3a5a3a')); fl.position.set(0, 0.03, -10); FOREST3.add(fl); }
for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; tree(CX + 40 + s * (2.5 + R() * 6), -2 - Math.floor(i / 2) * 3, 1.4 + R() * 0.6); }
const BEAST3 = new THREE.Group(); { const m = mat('#1e2826'); const body = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), m); body.scale.set(1.4, 1, 1); body.position.y = 4; BEAST3.add(body);
  const neck = box(1.4, 4, 1.4, m); neck.position.set(3.2, 6.4, 0); neck.rotation.z = -0.5; BEAST3.add(neck); const head = box(2.2, 1.4, 1.6, m); head.position.set(4.8, 8.4, 0); BEAST3.add(head);
  for (const s of [-1, 1]) { const e = box(0.3, 0.2, 0.05, gl('#ffe070')); e.position.set(5.4, 8.6, s * 0.81); BEAST3.add(e); }
  for (const [x, z] of [[-2, -1.4], [2, -1.4], [-2, 1.4], [2, 1.4]]) { const l = box(0.9, 2.4, 0.9, m); l.position.set(x, 1.2, z); BEAST3.add(l); } }
BEAST3.position.set(CX + 40, 0, -26); BEAST3.rotation.y = -0.6; qs.add(BEAST3);
const tTreasure = tag('財宝、秘境、まぼろしの生き物', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tTreasure);
const tUnknown = tag('未知に命をかける者たちの世界', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tUnknown);

// ---------- 4段目. 地下の試験会場（x=200）。大勢の受験者の中、少年と3人が並んで立つ → 長いトンネルを4人で走る ----------
const DX = 200;
{ const fl = box(20, 0.04, 16, mat('#4a4a50')); fl.position.set(DX, 0.03, -5); qs.add(fl); const wl = box(20, 6, 0.3, mat('#3a3a42')); wl.position.set(DX, 3, -13); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.3, 6, 16, mat('#42424a')); sw.position.set(DX + s * 10, 3, -5); qs.add(sw); }
  for (let i = 0; i < 5; i++) { const l = box(0.8, 0.1, 0.4, gl('#ffe8b0')); l.position.set(DX - 8 + i * 4, 5.9, -6); qs.add(l); } }
const CROWD4 = []; for (let i = 0; i < 26; i++) { const p = person(RIVALS[i % 4], DX - 8 + R() * 16, -6 - R() * 6, Math.PI + (R() - 0.5) * 0.8); CROWD4.push(p); }
const KID4 = person(KID, DX - 0.4, -2.2, 0);
const MATES4 = MATES.map((o, i) => person(o, DX + [-1.5, 0.8, 0.5][i], [-2.8, -2.9, -1.9][i], [0.3, -0.3, -0.5][i]));
const TUN4 = new THREE.Group(); TUN4.position.set(DX + 40, 0, 0); qs.add(TUN4);
{ const fl = box(4, 0.04, 60, mat('#3a3a40')); fl.position.set(0, 0.03, -25); TUN4.add(fl); for (const s of [-1, 1]) { const w = box(0.2, 4, 60, mat('#2a2a30')); w.position.set(s * 2, 2, -25); TUN4.add(w); }
  const ce = box(4.2, 0.2, 60, mat('#26262c')); ce.position.set(0, 4.05, -25); TUN4.add(ce);
  for (let i = 0; i < 12; i++) { const l = box(0.6, 0.06, 0.3, gl('#ffe8b0')); l.position.set(0, 3.9, -i * 5); TUN4.add(l); } }
const RUN4 = [KID, ...MATES].map((o, i) => person(o, DX + 40 + [-0.6, 0.6, -0.9, 0.9][i], -4 - i * 0.8, Math.PI));
const tThree = tag('試験で出会った、年も性格もバラバラの3人', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tThree);
const tTogether = tag('いっしょに、難関を突破していく', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tTogether);

// ---------- 5段目. 夜の部屋（x=260）。テレビの光と、机に積んだ無地の漫画、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2420')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#1e1a20')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  const tvb = box(1.8, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.6); qs.add(tvb); const desk = box(1.4, 0.7, 0.8, mat('#5a4030')); desk.position.set(EX + 1.6, 0.35, -3.8); qs.add(desk);
  for (let i = 0; i < 9; i++) { const b = box(0.36, 0.06, 0.5, mat(['#e84a3a', '#f0c040', '#4a8ae8', '#f0f0e8'][i % 4])); b.position.set(EX + 1.4 + (i % 2) * 0.05, 0.73 + i * 0.065, -3.8); b.rotation.y = (i % 3) * 0.1; qs.add(b); } }
const TV5 = box(1.6, 0.95, 0.06, gl('#f0c070')); TV5.position.set(EX - 1.6, 1.05, -4.6); qs.add(TV5);
const TVL5 = new THREE.PointLight('#f0c070', 2.0, 7); TVL5.position.set(EX - 1.6, 1.1, -3.6); qs.add(TVL5);
const N11 = tag('2011', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N11);
const NMG = tag('漫画', { size: 100, w: 420, h: 170, bg: '#5a6a8a', color: '#ffffff', sx: 1.4 }); qs.add(NMG);
const t2011 = tag('2011年放送の、日本のアニメ', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2011);
const tJump = tag('原作は、少年ジャンプの大人気漫画', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tJump);

// ---------- 6段目. 夜明けの崖の上（x=320）。広い世界を見下ろす少年、空に浮かぶ大きな「×」 ----------
const FX = 320;
{ const cl = box(8, 6, 8, mat('#6a5a4a')); cl.position.set(FX, -2.95, -2); qs.add(cl); const gr = box(8, 0.1, 8, mat('#5a8a4a')); gr.position.set(FX, 0.05, -2); qs.add(gr);
  const land = box(160, 0.04, 120, mat('#4a7a4a')); land.position.set(FX, -6, -60); qs.add(land);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(6 + R() * 6, 10 + R() * 14, 6), mat('#5a6a7a')); m.position.set(FX - 50 + i * 12, -1, -80 - R() * 20); qs.add(m); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(200, 80), new THREE.MeshBasicMaterial({ color: '#f0b080', fog: false })); sky.position.set(FX, 20, -110); qs.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshBasicMaterial({ color: '#fff0c0', fog: false })); sun.position.set(FX + 10, 4, -108); qs.add(sun); }
const KID6 = person(KID, FX, -4.2, Math.PI);
const X6 = new THREE.Group(); for (const s of [-1, 1]) { const b = box(5, 0.9, 0.3, gl('#e6b450')); b.rotation.z = s * Math.PI / 4; X6.add(b); } X6.position.set(FX + 0.5, 9, -30); qs.add(X6);
const tHunter = tag('目指すのは、プロのハンター', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tHunter);
const tWord = tag('タイトルは、同じ英単語を「×」でつなぐ', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tWord);

// ---------- shots ----------
const ALL = [tShip, tExam, tDream, tBest, tTreasure, tUnknown, tThree, tTogether, t2011, tJump, tHunter, tWord, Q1, N11, NMG];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotShip(t, quiz = 0) { // 1段目 0〜9：島で育った少年が、ひとりで船に乗る。向かう先は、命がけの超難関試験（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.2;
  const k = quiz ? 6 : t;
  SHIP1.rotation.z = Math.sin(k * 1.2) * 0.04; SHIP1.position.y = Math.sin(k * 1.6) * 0.06; KID1.position.y = 0.95 + SHIP1.position.y;
  WAVES1.forEach((w, i) => w.position.z = -2 - ((i * 1.3 + k * 1.5) % 32));
  ISLE1.position.z = -40 - k * 0.8;
  const late = k > 4.6;
  KID1.rotation.y = Math.PI; KID1.userData.arms[0].rotation.x = late ? -2.6 : 0; KID1.userData.head.rotation.x = late ? -0.15 : 0;
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 2.4, 2.8, -1.4, AX, 1.8, -6, 58);
  else if (!late) look(AX + lerp(2.0, 1.6, u), lerp(2.9, 2.7, u), lerp(0.6, -0.4, u), AX - 1.2, 2.0, -16, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(2.0, 1.6, v), lerp(2.4, 2.2, v), lerp(-1.0, -1.6, v), AX - 0.2, 2.0, -9, 58); }
  Q1.position.set(AX, 3.2, -5.6); Q1.userData.pop(0);
  pin(tShip, 1.05); pin(tExam, 1.05);
  if (!quiz) { tShip.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tShip.visible = false; tExam.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotHill(t) { // 2段目 9〜17：少年の夢は、幼い頃に別れた父と同じ仕事。その道で、世界一を目指す
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.1;
  const late = t > 4.3;
  const o = late ? 0 : 0.35 * ease(clamp((t - 0.6) / 1.5)); DAD2.traverse(m => { if (m.material) m.material.opacity = o; });
  KID2.userData.arms[1].rotation.x = late ? -2.8 : 0; KID2.position.y = late ? Math.abs(Math.sin(t * 5)) * 0.12 : 0;
  AUNT2.userData.arms[0].rotation.x = -0.3;
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(0.8, 0.6, u), lerp(1.4, 1.6, u), lerp(-4.6, -5.4, u), BX - 0.4, 5, -24, 62); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.4, 1.1, v), lerp(1.3, 1.2, v), lerp(-12.4, -12.0, v), BX, 1.0, -9, 54); }
  pin(tDream, 1.05); pin(tBest, 1.05);
  tDream.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDream.visible = false; tBest.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWorld(t) { // 3段目 17〜25：財宝、秘境、まぼろしの生き物。未知に命をかける者たちの世界
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.5);
    CHEST3.userData.lid.rotation.x = -ease(clamp((t - 0.6) / 1.2)) * 1.2; CHEST3.userData.lid.position.set(0, 0.85 + 0.2 * ease(clamp((t - 0.6) / 1.2)), -0.2 * ease(clamp((t - 0.6) / 1.2)));
    GEMS3.forEach((g, i) => g.rotation.y = t * 2 + i); GL3.intensity = 2.0 + Math.sin(t * 4) * 0.3;
    const u = ease(t / 4.3); look(CX + lerp(1.2, 0.8, u), lerp(1.6, 1.4, u), lerp(-0.6, -1.4, u), CX, 0.6, -5, 58); }
  else { S.aim(CX + 40, -10); S.hemi.intensity = 0.9; S.key.intensity = 0.6; S.scene.fog.near = 14; S.scene.fog.far = 75; S.scene.background.set('#8a9aa0'); S.scene.fog.color.set('#8a9aa0');
    BEAST3.position.y = Math.sin(t * 1.2) * 0.1;
    const v = ease(clamp((t - 4.3) / 3.7)); look(CX + 40 + lerp(0.4, 0.0, v), lerp(1.6, 1.8, v), lerp(4, 3, v), CX + 41, 6, -26, 62); }
  pin(tTreasure, 1.05); pin(tUnknown, 1.05);
  tTreasure.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTreasure.visible = false; tUnknown.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotExam(t) { // 4段目 25〜33：試験で出会った、年も性格もバラバラの3人。いっしょに、難関を突破していく
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.2);
    MATES4.forEach((p, i) => p.userData.head.rotation.y = Math.sin(t * 1.2 + i) * 0.3);
    const u = ease(t / 4.3); look(DX + lerp(-0.4, 0.0, u), lerp(1.5, 1.5, u), lerp(2.0, 1.4, u), DX - 0.2, 1.2, -2.5, 58); }
  else { S.aim(DX + 40, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.3);
    const v = clamp((t - 4.3) / 3.7); RUN4.forEach((p, i) => { p.position.z = -4 - i * 0.8 - v * 9; poseWalk(p, t * 11 + i, 1.4); });
    look(DX + 40 + 0.5, 2.0, -4 - v * 9 + 5.2, DX + 40, 1.1, -7 - v * 9, 60); }
  pin(tThree, 1.05); pin(tTogether, 1.05);
  tThree.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tThree.visible = false; tTogether.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2011年放送の、日本のアニメ。原作は、少年ジャンプの大人気漫画
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.85, '#04030a');
  TV5.material.color.set(Math.sin(t * 5) > 0.6 ? '#ffd890' : '#f0c070'); TVL5.intensity = 1.8 + Math.sin(t * 5) * 0.3;
  const late = t > 4.3;
  N11.position.set(EX - 1.6, 2.4, -4.3); N11.userData.pop((t - 0.9) / 0.3); if (late) N11.visible = false;
  NMG.position.set(EX + 1.3, 2.0, -3.6); NMG.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 9);
  if (!late) look(EX + lerp(0.8, 0.4, u), lerp(1.8, 1.7, u), lerp(1.6, 1.0, u), EX - 1.4, 1.6, -4.4, 60);
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(0.6, 0.9, v), lerp(1.7, 1.6, v), lerp(0.6, 0.2, v), EX + 1.4, 1.2, -3.8, 58); }
  pin(t2011, 1.05); pin(tJump, 1.05);
  t2011.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2011.visible = false; tJump.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCliff(t) { // 6段目 42〜49（決め手）：目指すのは、プロのハンター。タイトルは、同じ英単語を「×」でつなぐ
  base(); S.aim(FX, -4); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.2; S.scene.background.set('#f0b080'); S.scene.fog.color.set('#f0b080'); S.scene.fog.far = 200;
  const late = t > 3.4;
  KID6.userData.arms[1].rotation.x = late ? -2.9 : 0; KID6.userData.arms[0].rotation.x = late ? -2.9 : 0;
  X6.visible = late; X6.scale.setScalar(ease(clamp((t - 3.5) / 0.5))); X6.rotation.z = Math.sin(t) * 0.05;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(1.6, 1.2, u), lerp(1.4, 1.5, u), lerp(-1.4, -1.8, u), FX - 0.3, 1.2, -4.4, 54); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.6, 0.4, v), lerp(1.6, 1.8, v), lerp(-0.6, -0.2, v), FX, 4.0, -30, 60); }
  pin(tHunter, 1.05); pin(tWord, 1.05);
  if (!late) tHunter.userData.pop((t - 0.3) / 0.35); else tWord.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（船に戻る）
  shotShip(6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotShip(t, 0) },
  { a: 9, b: 17, f: shotHill },
  { a: 17, b: 25, f: shotWorld },
  { a: 25, b: 33, f: shotExam },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotCliff },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '島で育った少年が、<br>ひとりで船に乗る。'],
  [5.0, 9.0, '向かう先は、<br>命がけの超難関試験。'],
  [9.2, 13.2, '少年の夢は、幼い頃に<br>別れた父と同じ仕事。'],
  [13.2, 17.0, 'その道で、<br>世界一を目指す。'],
  [17.2, 21.0, '財宝、秘境、<br>まぼろしの生き物。'],
  [21.0, 25.0, '未知に命をかける<br>者たちの世界。'],
  [25.2, 29.0, '試験で出会った、<br>年も性格もバラバラの3人。'],
  [29.0, 33.0, 'いっしょに、<br>難関を突破していく。'],
  [33.2, 37.4, '2011年放送の、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は、少年ジャンプの<br>大人気漫画。'],
  [42.2, 45.6, '目指すのは、<br>プロのハンター。'],
  [45.6, 49.0, 'タイトルは、同じ英単語を<br>「×」でつなぐ。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ハンターハンター。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q189', v2: true, answer: 'HUNTER×HUNTER',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'hopeful', seed: 18910,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ハンターハンター': 'ハンターハンター', '島で育った少年': 'しまでそだったしょうねん', '船に乗る': 'ふねにのる', '向かう先': 'むかうさき', '命がけ': 'いのちがけ', '超難関試験': 'ちょうなんかんしけん', '少年の夢': 'しょうねんのゆめ', '幼い頃': 'おさないころ', '別れた父': 'わかれたちち', '同じ仕事': 'おなじしごと', 'その道': 'そのみち', '世界一を目指す': 'せかいいちをめざす', '財宝': 'ざいほう', '秘境': 'ひきょう', 'まぼろしの生き物': 'まぼろしのいきもの', '未知に命をかける': 'みちにいのちをかける', '者たちの世界': 'ものたちのせかい', '試験で出会った': 'しけんでであった', '年も性格もバラバラ': 'としもせいかくもバラバラ', '3人': 'さんにん', '難関を突破': 'なんかんをとっぱ', '2011年放送': 'にせんじゅういちねんほうそう', '日本のアニメ': 'にほんのアニメ', '原作': 'げんさく', '少年ジャンプ': 'しょうねんジャンプ', '大人気漫画': 'だいにんきまんが', '目指す': 'めざす', 'プロのハンター': 'プロのハンター', '同じ英単語': 'おなじえいたんご', '「×」でつなぐ': 'かけるでつなぐ', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n島で育った少年が、ひとりで船に乗る。向かう先は、命がけの超難関試験。少年の夢は、幼い頃に別れた父と同じ仕事。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'PrimeVideo', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: 'HUNTER×HUNTER', info: 'Netflix・Prime Video｜日本のアニメ', answerSize: 84 });
