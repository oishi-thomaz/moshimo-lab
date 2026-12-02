import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #176 アベンジャーズ（映画・アメリカ・2012年製作・144分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/abenziyazu（「アベンジャーズ」は Disney Plus で配信中です。FOD・Amazon Video・Apple TV Store はレンタル）で
//   2026/12/02確認。Filmarks 3.9・レビュー189,352件 filmarks.com/movies/37609）
// 確かめた事実（2026/12/02）：
//   ・公式サイト marvel.disney.co.jp/movie/avengers1 ：全世界興収10億ドル最速突破など、世界中で数々の新記録を樹立した話題のアクション超大作。
//     地球侵略へのカウントダウンが開始された時、70億人もの人類の未来は、“最強”の力を持つヒーローたちに託された。彼らの名は、“アベンジャーズ”。
//     だが、意思に反して集結させられた彼らはそれぞれの心の傷に囚われ、ひとつのチームとして戦うことを拒み続ける。
//     次第に明らかにされる“アベンジャーズ”の知られざる過去と苦悩…。人類史上最大の敵を前に、果たして彼らは地球を救うことができるのか？
//   ・ジョルダン movie.jorudan.co.jp/film/54324 ：アイアンマン、キャプテン・アメリカ、ソー、ハルクなど、マーベル社のヒーローたちが集結し、壮大なバトルを繰り広げる。
//     制作国 アメリカ（2012）・上映時間 144分・監督 ジョス・ウェドン
// 構成（ヒント6段）：1 地球侵略への、カウントダウンが始まった・70億人の未来が、かかっている → 2 集められたのは、最強の力を持つ者たち・でも、チームで戦うのを拒み続ける
//   → 3 それぞれが、心の傷を抱えている・明かされていく、知られざる過去 → 4 目の前には、人類史上最大の敵・地球を救うことが、できるのか
//   → 5 2012年の、アメリカ映画・世界興収10億ドルを、最速で突破 → 6 決め手：鉄のスーツ、丸い盾、雷のハンマー、緑の巨人・最強のヒーローたちが、ひとつのチームに
// 結末・敵の正体や名前は言わない。ヒーローの名前・チーム名は出さない。俳優の顔・ポスター・ロゴ・ヒーローの有名な見た目（赤と金のスーツ・星の盾・ハンマーの形）は使わない。
// 有名な場面の構図（街なかでヒーローが背中合わせに円になる・空の裂け目）はなぞらない。人は汎用の3D、小物は色や模様のない汎用の形
const S = quizStage({ bg: '#1a2034', floor: '#2a3040', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(17610);

const HEROES = [
  { skin: '#e8b98f', hair: '#2a2018', shirt: '#8a8e98', pants: '#5a5e68' },
  { skin: '#f1c9a5', hair: '#c8a060', shirt: '#2a3a6a', pants: '#2a2e3a' },
  { skin: '#f4d3b5', hair: '#d8b070', shirt: '#4a4a52', pants: '#3a3a42', long: true },
  { skin: '#f1c9a5', hair: '#8a3a2a', shirt: '#1a1a1e', pants: '#1a1a1e', long: true, skirt: true },
  { skin: '#e0b08a', hair: '#4a3426', shirt: '#6a4a8a', pants: '#3a3a44' },
  { skin: '#e8b98f', hair: '#5a4030', shirt: '#4a5a3a', pants: '#3a4030' },
];
const CROWD = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#c84a3a', pants: '#2a2e3a' }, { skin: '#d9a57c', hair: '#1a1a22', shirt: '#3a7a5a', pants: '#3a3a44', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#d8c060', pants: '#2a2e3a' }, { skin: '#c89070', hair: '#1a1410', shirt: '#4a6aa0', pants: '#2a2e3a' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function tower(x, z, w, h, d, c = '#2a3248') { const b = box(w, h, d, mat(c)); b.position.set(x, h / 2, z); qs.add(b);
  for (let y = 1.2; y < h - 0.6; y += 1.3) for (let i = 0; i < 3; i++) if (R() > 0.35) { const wn = box(w / 5, 0.5, 0.04, gl('#ffd88a')); wn.position.set(x - w / 3 + i * w / 3, y, z + d / 2 + 0.03); qs.add(wn); } return b; }

// ---------- 1段目. 司令室の大画面（x=20）。地球と数字が減っていく → 夜の街、空を見上げる人々 ----------
const AX = 20;
{ const fl = box(14, 0.04, 12, mat('#1e2430')); fl.position.set(AX, 0.02, -3); qs.add(fl); const wl = box(30, 24, 0.2, mat('#141824')); wl.position.set(AX, 12, -7); qs.add(wl);
  for (let i = 0; i < 4; i++) { const desk = box(2.2, 0.8, 0.9, mat('#3a4250')); desk.position.set(AX - 3.3 + i * 2.2, 0.4, -2.6); qs.add(desk); const mon = box(1.6, 0.6, 0.06, gl('#3a8ac8')); mon.position.set(AX - 3.3 + i * 2.2, 1.15, -2.9); qs.add(mon); } }
const SCREEN1 = box(7.6, 4.2, 0.08, gl('#0c1a2c')); SCREEN1.position.set(AX, 3.6, -6.85); qs.add(SCREEN1);
const EARTH1 = new THREE.Group(); { const e = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 16), gl('#2a7ac8')); EARTH1.add(e); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.42 + R() * 0.2, 10, 8), gl('#4aa05a')); const a = R() * Math.PI * 2, b = (R() - 0.5) * 1.6; c.position.set(Math.cos(a) * Math.cos(b) * 1.05, Math.sin(b) * 1.05, Math.sin(a) * Math.cos(b) * 1.05); c.scale.set(1, 0.5, 1); EARTH1.add(c); } }
EARTH1.position.set(AX - 1.6, 3.6, -6.4); qs.add(EARTH1);
const CD1 = tag('03:00', { size: 110, w: 420, h: 170, bg: '#c82a3a', sx: 1.4 }); qs.add(CD1);
const STAFF1 = [0, 1, 2, 3].map(i => person(CROWD[i], AX - 3.3 + i * 2.2, -1.6, Math.PI));
const CITY1 = new THREE.Group(); qs.add(CITY1);
const CX1 = AX + 40;
{ const fl = box(40, 0.04, 40, mat('#2a2e38')); fl.position.set(CX1, 0.02, -10); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), new THREE.MeshBasicMaterial({ color: '#4a1a2a', fog: false })); sky.position.set(CX1, 20, -60); qs.add(sky); }
for (let i = 0; i < 6; i++) { tower(CX1 - 12 + i * 4.8, -18 - (i % 2) * 4, 3.6, 8 + R() * 10, 3.6); }
const PEOPLE1 = []; for (let i = 0; i < 10; i++) { const p = person(CROWD[i % 4], CX1 - 3 + (i % 5) * 1.4 + R() * 0.3, -3 - Math.floor(i / 5) * 1.4, Math.PI + (R() - 0.5) * 0.6); p.userData.head.rotation.x = -0.5; PEOPLE1.push(p); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCount = tag('地球侵略への、カウントダウンが始まった', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCount);
const tSeven = tag('70億人の未来が、かかっている', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tSeven);

// ---------- 2段目. 空の上の会議室（x=100）。テーブルを囲む6人 → 立ち上がって背を向ける ----------
const BX = 100;
{ const fl = box(14, 0.04, 12, mat('#3a4250')); fl.position.set(BX, 0.02, -3); qs.add(fl); const wl = box(14, 6, 0.2, mat('#2a3240')); wl.position.set(BX, 3, -8); qs.add(wl);
  const win = box(8, 2.4, 0.06, gl('#7ab0e0')); win.position.set(BX, 3, -7.85); qs.add(win); for (let i = 0; i < 5; i++) { const cl = new THREE.Mesh(new THREE.SphereGeometry(0.5 + R() * 0.4, 8, 6), gl('#ffffff')); cl.scale.y = 0.4; cl.position.set(BX - 3 + i * 1.5, 2.4 + R() * 0.8, -7.8); qs.add(cl); } }
const TABLE2 = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.12, 32), mat('#c8ccd4')); TABLE2.position.set(BX, 0.85, -3); qs.add(TABLE2);
{ const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.8, 12), mat('#8a8e96')); leg.position.set(BX, 0.4, -3); qs.add(leg); }
const H2 = HEROES.map((o, i) => { const a = i / 6 * Math.PI * 2 + 0.3; return person(o, BX + Math.cos(a) * 2.6, -3 + Math.sin(a) * 2.6, Math.atan2(-Math.cos(a), -Math.sin(a))); });
const tStrong = tag('集められたのは、最強の力を持つ者たち', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tStrong);
const tRefuse = tag('でも、チームで戦うのを拒み続ける', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tRefuse);

// ---------- 3段目. 雨の夜の窓辺（x=150）。ひとりで座る男、壁には古い写真 → 暗い部屋に並ぶ6つの小さな明かり ----------
const CXX = 150;
{ const fl = box(10, 0.04, 8, mat('#2a2a30')); fl.position.set(CXX, 0.02, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#22242c')); wl.position.set(CXX, 2.5, -5.2); qs.add(wl);
  const win = box(2.6, 2.0, 0.05, gl('#30405a')); win.position.set(CXX + 1.4, 2.4, -5.05); qs.add(win); }
const RAIN3 = []; for (let i = 0; i < 26; i++) { const d = box(0.015, 0.25, 0.01, gl('#9ab8e0', 0.8)); qs.add(d); RAIN3.push(d); }
const MAN3 = person(HEROES[1], CXX - 0.8, -3.6, 0.3); MAN3.userData.legs.forEach(l => l.rotation.x = -1.5); MAN3.position.y = -0.36; MAN3.userData.head.rotation.x = 0.4; MAN3.userData.arms.forEach(a => a.rotation.x = -0.7);
{ const seat = box(0.8, 0.45, 0.7, mat('#4a3a30')); seat.position.set(CXX - 0.8, 0.22, -3.7); qs.add(seat); }
const PHOTO3 = new THREE.Group(); { const f = box(0.7, 0.5, 0.03, mat('#b8a888')); PHOTO3.add(f); for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), mat('#5a4a3a')); h.position.set(-0.18 + i * 0.18, 0.04, 0.02); PHOTO3.add(h); } } PHOTO3.position.set(CXX - 1.6, 2.6, -5.05); qs.add(PHOTO3);
const L3 = new THREE.PointLight('#ffc88a', 2.2, 6); L3.position.set(CXX - 0.6, 2.2, -2.6); qs.add(L3);
const tWound = tag('それぞれが、心の傷を抱えている', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tWound);
const tPast = tag('明かされていく、知られざる過去', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tPast);

// ---------- 4段目. 夜の大都市（x=200）。空をおおう黒い船の群れ、逃げる人々 ----------
const DX = 200;
{ const fl = box(50, 0.04, 50, mat('#2a2e36')); fl.position.set(DX, 0.02, -14); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshBasicMaterial({ color: '#2a1a30', fog: false })); sky.position.set(DX, 24, -70); qs.add(sky); }
for (let i = 0; i < 8; i++) { tower(DX - 16 - R() * 3, 2 - i * 6, 4, 8 + R() * 14, 4); tower(DX + 16 + R() * 3, 2 - i * 6, 4, 8 + R() * 14, 4); }
const SHIPS4 = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4.0, 5), mat('#14141a')); b.rotation.x = Math.PI / 2; g.add(b);
  const wg = box(4.2, 0.12, 1.0, mat('#1e1e26')); wg.position.z = 0.6; g.add(wg); const eng = box(0.5, 0.3, 0.2, gl('#ff6a3a')); eng.position.set(0, 0, 2.05); g.add(eng); qs.add(g); SHIPS4.push(g); }
const RUN4 = []; for (let i = 0; i < 8; i++) RUN4.push(person(CROWD[i % 4], DX - 4 + i * 1.1, -2, 0));
const tEnemy = tag('目の前には、人類史上最大の敵', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tEnemy);
const tSave = tag('地球を救うことが、できるのか', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tSave);

// ---------- 5段目. 映画館（x=250）。光るスクリーンと客席、金色の数字 ----------
const EX = 250;
{ const fl = box(12, 0.04, 12, mat('#2a1a1e')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(12, 7, 0.2, mat('#1a1014')); wl.position.set(EX, 3.5, -8); qs.add(wl); const ce = box(12.4, 0.2, 14, mat('#140c10')); ce.position.set(EX, 7, -2); qs.add(ce);
  for (const s of [-1, 1]) { const sw = box(0.2, 7, 12, mat('#3a1a22')); sw.position.set(EX + s * 6, 3.5, -2); qs.add(sw); } }
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.6), new THREE.MeshBasicMaterial({ color: '#8ab0e0' })); SCR5.position.set(EX, 3.6, -7.85); qs.add(SCR5);
for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const st = box(0.7, 0.8, 0.7, mat('#8a2a3a')); st.position.set(EX - 3 + i * 1.0, 0.4 + r * 0.25, -1.5 + r * 1.3); qs.add(st);
  if ((r * 7 + i) % 3 === 0) { const hd = box(0.36, 0.4, 0.36, mat(['#2a2018', '#4a3426', '#1a1a22'][i % 3])); hd.position.set(EX - 3 + i * 1.0, 1.15 + r * 0.25, -1.5 + r * 1.3); qs.add(hd); } }
const L5 = new THREE.PointLight('#a0c0ff', 3, 12); L5.position.set(EX, 3, -5); qs.add(L5);
const N10 = tag('10億ドル', { size: 100, w: 480, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.6 }); qs.add(N10);
const t2012 = tag('2012年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2012);
const tBox = tag('世界興収10億ドルを、最速で突破', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tBox);

// ---------- 6段目. 夜明けのビルの屋上（x=300）。台の上に、鉄のスーツ・丸い盾・ハンマー・緑の大きな手 → 並んで立つヒーローたち ----------
const FX = 300;
{ const fl = box(20, 0.3, 14, mat('#4a4e58')); fl.position.set(FX, 0.15, -4); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshBasicMaterial({ color: '#f0a878', fog: false })); sky.position.set(FX, 16, -60); qs.add(sky); }
for (let i = 0; i < 7; i++) tower(FX - 24 + i * 8, -30 - (i % 2) * 6, 5, 10 + R() * 14, 5, '#5a5a6a');
const PEDS6 = []; for (let i = 0; i < 4; i++) { const p = box(0.9, 0.9, 0.9, mat('#2a2e36')); p.position.set(FX - 1.65 + i * 1.1, 0.75, -4); qs.add(p); PEDS6.push(p); }
const SUIT6 = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#9aa0aa', metalness: 0.8, roughness: 0.3 }); const t = box(0.5, 0.6, 0.3, m); t.position.y = 0.3; SUIT6.add(t); const h = box(0.36, 0.4, 0.34, m); h.position.y = 0.82; SUIT6.add(h); const c = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), gl('#bfe8ff')); c.position.set(0, 0.4, 0.16); SUIT6.add(c); }
SUIT6.position.set(FX - 1.65, 1.2, -4); qs.add(SUIT6);
const SHIELD6 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 32), new THREE.MeshStandardMaterial({ color: '#a8acb4', metalness: 0.7, roughness: 0.35 })); SHIELD6.rotation.x = Math.PI / 2; SHIELD6.position.set(FX - 0.55, 1.7, -4); qs.add(SHIELD6);
const HAMMER6 = new THREE.Group(); { const hd = box(0.6, 0.34, 0.34, mat('#6a6e78')); hd.position.y = 0.55; HAMMER6.add(hd); const hn = box(0.08, 0.55, 0.08, mat('#5a3a2a')); hn.position.y = 0.2; HAMMER6.add(hn); } HAMMER6.position.set(FX + 0.55, 1.2, -4); qs.add(HAMMER6);
const BOLT6 = []; for (let i = 0; i < 4; i++) { const b = box(0.04, 0.5, 0.04, gl('#d8f0ff')); qs.add(b); BOLT6.push(b); }
const FIST6 = new THREE.Group(); { const m = mat('#5a9a4a'); const f = box(0.6, 0.55, 0.5, m); f.position.y = 0.3; FIST6.add(f); for (let i = 0; i < 4; i++) { const k = box(0.13, 0.14, 0.14, m); k.position.set(-0.22 + i * 0.145, 0.62, 0.1); FIST6.add(k); } } FIST6.position.set(FX + 1.65, 1.2, -4); qs.add(FIST6);
const H6 = HEROES.map((o, i) => person(o, FX - 2.2 + i * 0.75, -5.4, 0, 0.3));
const GIANT6 = person({ skin: '#5a9a4a', hair: '#1a1a14', shirt: '#5a9a4a', pants: '#4a3a6a', scale: 1.7 }, FX + 2.6, -6.0, -0.3, 0.3);
const tProps = tag('鉄のスーツ、丸い盾、雷のハンマー、緑の巨人', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tProps);
const tTeam = tag('最強のヒーローたちが、ひとつのチームに', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tTeam);

// ---------- shots ----------
const ALL = [tCount, tSeven, tStrong, tRefuse, tWound, tPast, tEnemy, tSave, t2012, tBox, tProps, tTeam, Q1, CD1, N10];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotCount(t, quiz = 0) { // 1段目 0〜9：地球侵略への、カウントダウンが始まった。70億人の未来が、かかっている（0秒目がサムネ）
  base(); lift(0);
  const city = !quiz && t > 4.6;
  if (!city) { S.aim(AX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#06080e');
    const k = quiz ? 1.0 : t; EARTH1.rotation.y = k * 0.3; SCREEN1.material.color.setHSL(0.6, 0.6, 0.08 + Math.abs(Math.sin(k * 3)) * 0.04);
    const sec = Math.max(0, 180 - Math.floor(k * 7)); CD1.userData.set && CD1.userData.set(`0${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`);
    CD1.position.set(AX + 1.8, 3.7, -6.6); CD1.userData.pop(1);
    STAFF1.forEach((p, i) => { p.userData.head.rotation.x = -0.35; p.userData.arms.forEach(a => a.rotation.x = -0.6); });
    const u = ease(t / 4.6); look(AX + lerp(-0.6, -0.3, u), lerp(2.2, 2.4, u), lerp(3.6, 2.6, u), AX, 3.2, -6.8, 60);
    Q1.position.set(AX - 1.6, 5.0, -6.0); Q1.userData.pop(0); }
  else { S.aim(CX1, -10); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.3, '#2a0a14'); const v = ease(clamp((t - 4.6) / 4.4));
    PEOPLE1.forEach((p, i) => { p.userData.head.rotation.x = -0.5 - Math.sin(t * 2 + i) * 0.05; });
    look(CX1 + lerp(1.0, 0.6, v), lerp(1.2, 1.0, v), lerp(3.0, 2.2, v), CX1, 6, -30, 64); }
  pin(tCount, 1.05); pin(tSeven, 1.05);
  if (!quiz) { tCount.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCount.visible = false; tSeven.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotTable(t) { // 2段目 9〜17：集められたのは、最強の力を持つ者たち。でも、チームで戦うのを拒み続ける
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const away = t > 4.3; const k = ease(clamp((t - 4.3) / 1.6));
  H2.forEach((p, i) => { const a = i / 6 * Math.PI * 2 + 0.3; const r = 2.6 + (away ? k * 1.2 : 0); p.position.set(BX + Math.cos(a) * r, 0, -3 + Math.sin(a) * r); p.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)) + (away ? Math.PI * k : 0); p.userData.arms.forEach(x => x.rotation.z = 0); if (away && k < 1) poseWalk(p, t * 7 + i, 0.6); else poseWalk(p, 0, 0); });
  const u = ease(t / 8);
  look(BX + lerp(-0.6, 0.6, u), lerp(5.6, 5.2, u), lerp(5.4, 5.0, u), BX, 0.6, -3.4, 58);
  pin(tStrong, 1.05); pin(tRefuse, 1.05);
  tStrong.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tStrong.visible = false; tRefuse.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRain(t) { // 3段目 17〜25：それぞれが、心の傷を抱えている。明かされていく、知られざる過去
  base(); S.aim(CXX, -3); lift(0); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.8, '#05060a');
  RAIN3.forEach((d, i) => { const y = 3.4 - ((t * 3 + i * 0.37) % 2.0); d.position.set(CXX + 0.2 + (i % 13) * 0.2, y, -5.0); });
  const past = t > 4.3;
  const u = ease(t / 4.3);
  if (!past) look(CXX + lerp(1.4, 1.0, u), lerp(1.7, 1.6, u), lerp(-0.4, -1.0, u), CXX - 0.8, 1.0, -3.6, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CXX + lerp(-0.6, -0.9, v), lerp(2.2, 2.4, v), lerp(-2.6, -3.4, v), CXX - 1.6, 2.5, -5.05, 52); }
  pin(tWound, 1.05); pin(tPast, 1.05);
  tWound.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWound.visible = false; tPast.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotShips(t) { // 4段目 25〜33：目の前には、人類史上最大の敵。地球を救うことが、できるのか
  base(); S.aim(DX, -14); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.3, '#1a0a1a');
  SHIPS4.forEach((g, i) => { g.position.set(DX - 10 + (i % 5) * 5 + Math.sin(t + i) * 0.6, 9 + (i % 3) * 2.5, -30 + t * 2.2 + Math.floor(i / 5) * 5); g.rotation.y = 0; });
  RUN4.forEach((p, i) => { p.position.z = -2 + t * 1.6; p.rotation.y = 0; poseWalk(p, t * 9 + i, 1.2); });
  const u = ease(t / 8);
  look(DX + lerp(0.6, 0.2, u), lerp(1.4, 1.2, u), lerp(10, 12, u), DX, 7, -20, 64);
  pin(tEnemy, 1.05); pin(tSave, 1.05);
  tEnemy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tEnemy.visible = false; tSave.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTheater(t) { // 5段目 33〜42：2012年の、アメリカ映画。世界興収10億ドルを、最速で突破
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#020204');
  SCR5.material.color.setHSL(0.6, 0.5, 0.55 + Math.sin(t * 2.3) * 0.08);
  N10.position.set(EX, 3.3, -3.4); N10.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.4, 0.4, u), lerp(2.8, 2.6, u), lerp(4.6, 3.6, u), EX, 3.0, -7.8, 60);
  pin(t2012, 1.05); pin(tBox, 1.05);
  t2012.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2012.visible = false; tBox.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoof(t) { // 6段目 42〜49（決め手）：鉄のスーツ、丸い盾、雷のハンマー、緑の巨人。最強のヒーローたちが、ひとつのチームに
  base(); S.aim(FX, -5); lift(0); S.hemi.intensity = 1.5; S.key.intensity = 1.4;
  const team = t > 3.6;
  SHIELD6.rotation.y = t * 0.8; BOLT6.forEach((b, i) => { b.visible = !team && Math.sin(t * 17 + i * 2) > 0.2; b.position.set(FX + 0.55 + Math.sin(i * 2.1) * 0.35, 2.1 + Math.cos(i * 1.7) * 0.2, -4); b.rotation.z = i * 0.8; });
  [SUIT6, SHIELD6, HAMMER6, FIST6].forEach((o, i) => { o.visible = true; const s = team ? 1 : ease(clamp((t - 0.2 - i * 0.5) / 0.3)); o.scale.setScalar(Math.max(0.001, s)); });
  H6.forEach(p => p.visible = team); GIANT6.visible = team; PEDS6.forEach(p => p.visible = !team); if (team) [SUIT6, SHIELD6, HAMMER6, FIST6].forEach(o => o.visible = false);
  const u = ease(t / 3.6);
  if (!team) look(FX + lerp(-0.3, 0.3, u), lerp(2.8, 2.6, u), lerp(2.0, 1.4, u), FX, 1.4, -4, 60);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(FX + lerp(0.5, 0.3, v), lerp(2.2, 2.3, v), lerp(3.0, 2.4, v), FX + 0.3, 1.9, -5.6, 62); }
  pin(tProps, 1.05); pin(tTeam, 1.05);
  if (!team) tProps.userData.pop((t - 0.3) / 0.35); else tTeam.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（司令室に戻る）
  shotCount(1.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1); CD1.visible = true;
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCount(t, 0) },
  { a: 9, b: 17, f: shotTable },
  { a: 17, b: 25, f: shotRain },
  { a: 25, b: 33, f: shotShips },
  { a: 33, b: 42, f: shotTheater },
  { a: 42, b: 49, f: shotRoof },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '地球侵略への、<br>カウントダウンが始まった。'],
  [5.6, 9.0, '70億人の未来が、<br>かかっている。'],
  [9.2, 13.2, '集められたのは、<br>最強の力を持つ者たち。'],
  [13.2, 17.0, 'でも、チームで戦うのを<br>拒み続ける。'],
  [17.2, 21.0, 'それぞれが、<br>心の傷を抱えている。'],
  [21.0, 25.0, '明かされていく、<br>知られざる過去。'],
  [25.2, 29.0, '目の前には、<br>人類史上最大の敵。'],
  [29.0, 33.0, '地球を救うことが、<br>できるのか。'],
  [33.2, 37.4, '2012年の、<br>アメリカ映画。'],
  [37.4, 41.8, '世界興収10億ドルを、<br>最速で突破。'],
  [42.2, 45.4, '鉄のスーツ、丸い盾、<br>雷のハンマー、緑の巨人。'],
  [45.4, 49.0, '最強のヒーローたちが、<br>ひとつのチームに。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>アベンジャーズ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q176', v2: true, answer: 'アベンジャーズ',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 17610,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'alarm', 0.3], [5.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'アベンジャーズ': 'アベンジャーズ', '地球侵略': 'ちきゅうしんりゃく', '始まった': 'はじまった', '70億人': 'ななじゅうおくにん', '未来': 'みらい', '集められた': 'あつめられた', '最強': 'さいきょう', '力を持つ者': 'ちからをもつもの', '戦う': 'たたかう', '拒み続ける': 'こばみつづける', '心の傷': 'こころのきず', '抱えて': 'かかえて', '明かされて': 'あかされて', '知られざる過去': 'しられざるかこ', '目の前': 'めのまえ', '人類史上最大': 'じんるいしじょうさいだい', '敵': 'てき', '地球を救う': 'ちきゅうをすくう', '2012年': 'にせんじゅうにねん', 'アメリカ映画': 'アメリカえいが', '世界興収10億ドル': 'せかいこうしゅう、じゅうおくドル', '最速で突破': 'さいそくでとっぱ', '鉄のスーツ': 'てつのスーツ', '丸い盾': 'まるいたて', '雷のハンマー': 'かみなりのハンマー', '緑の巨人': 'みどりのきょじん', 'ひとつ': 'ひとつ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n地球侵略への、カウントダウンが始まった。70億人の未来が、かかっている。集められたのは、最強の力を持つ者たち。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'アベンジャーズ', info: 'Disney+｜映画・144分', answerSize: 120 });
