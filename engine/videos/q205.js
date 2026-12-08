import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #205 アベンジャーズ／エイジ・オブ・ウルトロン（映画・アメリカ・2015年・141分。Disney+ で見放題、
//   Filmarks の作品ページの配信欄で ディズニープラス 見放題（ほかはレンタル・購入）を2026/12/08確認。
//   Filmarks 3.9・レビュー156,358件 filmarks.com/movies/55846（日本の上映日 2015年7月4日・アメリカ・141分））
// 確かめた事実（2026/12/08）：
//   ・公式サイト marvel.disney.co.jp/movie/avengers-age-of-ultron ：暴走する人工知能の前に、アベンジャーズ絶体絶命。トニーは、ヒドラから取り戻した杖のパワーを分析して
//     人工知能による完璧な平和維持システム＜ウルトロン計画＞を開発、密かに推進する。しかし人工知能が暴走を開始。進化と増殖を続けるウルトロンが選択した“究極の平和”とは、
//     地球を脅かす唯一の存在＝人類を抹消することだった。世界中の都市を襲う人類滅亡の脅威に、最強チーム“アベンジャーズ”が再び結集。
//     残された最後の武器は「愛する人を守りたい」という熱い思いだった。監督・脚本 ジョス・ウェドン
//   ・Filmarks filmarks.com/movies/55846 の作品紹介：アイアンマンこと“戦う実業家”トニー・スタークが開発した＜ウルトロン計画＞（上と同じ内容）
//   ・前作『アベンジャーズ』は全世界興収10億ドル最速突破（公式サイト marvel.disney.co.jp/movie/avengers1。q176 で確かめた）
// 構成（ヒント6段）：1 平和を守るために作った、人工知能・それが、勝手に動き出した → 2 作ったのは、天才の発明家・仲間を守りたくて、こっそり進めた計画
//   → 3 世界中の都市を、機械の兵隊が襲う・増え続ける、同じ形のロボット → 4 最強のチームが、もう一度集まる・残された武器は、愛する人を守りたい思い
//   → 5 2015年の、アメリカ映画・前作は、世界興収10億ドルを最速で突破 → 6 決め手：人類を消すのが平和、と考えるAI・ヒーロー大集合の映画の、2作目
// 結末・誰が味方になるか・新しい仲間は言わない。人物・チーム・AI の名前は出さない。俳優の顔・ポスター・ロゴ・ヒーローやロボットの有名な見た目（赤と金のスーツ・星の盾・ハンマー・
// 銀の顔に赤い目）は使わない。有名な場面の構図（宙に浮く街・パーティーでハンマーを持ち上げる）はなぞらない。人とロボットは汎用の3D
const S = quizStage({ bg: '#121826', floor: '#1e2430', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(20510);

function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
// 汎用のロボット（灰色の箱の人形。目は青く光る）
const ROBO = { skin: '#9aa0aa', hair: '#7a808a', shirt: '#80868f', pants: '#6a7078', bald: true };
function robot(x, z, ry = 0, s = 1) { const p = person({ ...ROBO, scale: s }, x, z, ry); const h = p.userData.head;
  for (const k of [-1, 1]) { const e = box(0.07, 0.05, 0.02, gl('#6ad8ff')); e.position.set(k * 0.085, 0.27, 0.205); h.add(e); }
  const vis = box(0.3, 0.03, 0.02, gl('#3a90c0')); vis.position.set(0, 0.14, 0.2); h.add(vis); return p; }

// ---------- 1段目. 暗い研究室（x=20）。台の上の光る球。青 → 赤に変わって脈を打つ ----------
const AX = 20;
{ const fl = box(14, 0.04, 14, mat('#1a1e28')); fl.position.set(AX, 0.03, -5); qs.add(fl);
  const back = box(14, 7, 0.2, mat('#202634')); back.position.set(AX, 3.5, -11); qs.add(back);
  for (let i = 0; i < 5; i++) { const pn = box(1.6, 1.0, 0.05, gl('#1a3a5a')); pn.position.set(AX - 4.4 + i * 2.2, 3.4, -10.85); qs.add(pn); }
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 1.0, 24), mat('#2a303c')); ped.position.set(AX, 0.5, -5); qs.add(ped);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const c = box(0.06, 2.2, 0.06, mat('#3a4250')); c.position.set(AX + Math.cos(a) * 1.3, 1.1, -5 + Math.sin(a) * 1.3); qs.add(c); } }
const CORE = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 24), gl('#5ad0ff')); CORE.position.set(AX, 1.6, -5); qs.add(CORE);
const CORE_L = new THREE.PointLight('#5ad0ff', 3, 9); CORE_L.position.set(AX, 1.8, -4.4); qs.add(CORE_L);
const RINGS = [0, 1].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.75 + i * 0.25, 0.02, 8, 48), gl('#5ad0ff')); r.position.copy(CORE.position); qs.add(r); return r; });
const SCREENS1 = [0, 1, 2, 3, 4].map(i => { const sc = box(1.5, 0.9, 0.02, gl('#3a90c0')); sc.position.set(AX - 4.4 + i * 2.2, 3.4, -10.8); qs.add(sc); return sc; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(Q1);
const tAI = tag('平和を守るために作った、人工知能', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tAI);
const tGo = tag('それが、勝手に動き出した', { size: 46, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tGo);

// ---------- 2段目. 夜の作業場（x=80）。発明家が光る板を並べて設計 → 引くと、部屋にはひとりだけ ----------
const BX = 80;
{ const fl = box(14, 0.04, 12, mat('#2a2e36')); fl.position.set(BX, 0.03, -4); qs.add(fl);
  const back = box(14, 6, 0.2, mat('#262b36')); back.position.set(BX, 3, -10); qs.add(back);
  const bench = box(3.2, 0.1, 1.2, mat('#5a5f6a')); bench.position.set(BX, 0.95, -4.4); qs.add(bench);
  for (const s of [-1, 1]) { const lg = box(0.1, 0.9, 1.0, mat('#3a3f4a')); lg.position.set(BX + s * 1.5, 0.45, -4.4); qs.add(lg); }
  for (let i = 0; i < 4; i++) { const tl = box(0.3 + R() * 0.3, 0.12, 0.2, mat(['#8a8f9a', '#c8a050', '#6a7080'][i % 3])); tl.position.set(BX - 1.2 + i * 0.8, 1.06, -4.7); qs.add(tl); }
  const door = box(1.6, 3.0, 0.08, mat('#3a404c')); door.position.set(BX + 5, 1.5, -9.85); qs.add(door); }
const INV = person({ skin: '#e8b98f', hair: '#2a2018', shirt: '#3a3e48', pants: '#2a2e38' }, BX, -3.4, Math.PI);
const HOLO = [0, 1, 2].map(i => { const h = box(0.9, 0.6, 0.01, gl('#6ad8ff', 0.5)); h.position.set(BX - 1.1 + i * 1.1, 2.25 + (i === 1 ? 0.2 : 0), -4.7); h.rotation.y = (1 - i) * 0.35; qs.add(h); return h; });
const LAMP2 = new THREE.PointLight('#8ad8ff', 2.2, 6); LAMP2.position.set(BX, 2.2, -4); qs.add(LAMP2);
const tInv = tag('作ったのは、天才の発明家', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tInv);
const tSecret = tag('仲間を守りたくて、こっそり進めた計画', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tSecret);

// ---------- 3段目. 夕方の大通り（x=140）。同じ形のロボットが列になって進む → 奥からどんどん増える ----------
const CX = 140;
{ const fl = box(16, 0.04, 70, mat('#3a3e46')); fl.position.set(CX, 0.03, -25); qs.add(fl);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const h = 6 + R() * 10; const b = box(4, h, 5, mat(['#4a5060', '#565a68', '#3e4452'][i % 3])); b.position.set(CX + s * 7.5, h / 2, -4 - i * 6.5); qs.add(b);
    for (let k = 0; k < Math.floor(h / 2); k++) { const w = box(0.04, 0.5, 3.6, gl(R() < 0.4 ? '#f0c070' : '#2a3040')); w.position.set(CX + s * 5.48, 1.2 + k * 1.8, -4 - i * 6.5); qs.add(w); } } }
const ROBOS3 = [];
for (let r = 0; r < 12; r++) for (let c = 0; c < 5; c++) { const p = robot(CX - 3.2 + c * 1.6, -8 - r * 2.6, 0); p.userData.row = r; ROBOS3.push(p); }
const tCity = tag('世界中の都市を、機械の兵隊が襲う', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCity);
const tMany = tag('増え続ける、同じ形のロボット', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tMany);

// ---------- 4段目. 朝の丘（x=200）。ばらばらの方向から6人が集まる → 子どもと母親の前に立つ ----------
const DX = 200;
{ const fl = box(50, 0.04, 40, mat('#5a6a4a')); fl.position.set(DX, 0.03, -12); qs.add(fl);
  for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(7 + R() * 4, 16, 10), mat('#4a5a3e')); h.position.set(DX - 28 + i * 11, -4, -34 - R() * 6); qs.add(h); } }
const TEAM = [
  { skin: '#e8b98f', hair: '#2a2018', shirt: '#7a2a2a', pants: '#3a3a42' },
  { skin: '#f1c9a5', hair: '#c8a060', shirt: '#2a3a6a', pants: '#2a2e3a' },
  { skin: '#f4d3b5', hair: '#d8b070', shirt: '#4a4a52', pants: '#3a3a42', long: true },
  { skin: '#f1c9a5', hair: '#8a3a2a', shirt: '#1a1a1e', pants: '#1a1a1e', long: true },
  { skin: '#e0b08a', hair: '#4a3426', shirt: '#5a6a3a', pants: '#3a3a44' },
  { skin: '#e8c09a', hair: '#5a4030', shirt: '#6a4a8a', pants: '#2a2a34' },
].map((o, i) => person(o, DX, -6, 0));
const FROM4 = [[-9, -14], [9, -16], [-11, -4], [11, -6], [-6, -20], [6, -22]];
const TO4 = [[-2.0, -5.2], [-1.2, -5.8], [-0.4, -6.2], [0.4, -6.2], [1.2, -5.8], [2.0, -5.2]];
const MOM = person({ skin: '#f1c9a5', hair: '#3a2a20', shirt: '#c87a5a', pants: '#3a3a44', long: true, skirt: true }, DX - 0.9, -3.0, 0.2);
const KID = person({ skin: '#f4d3b5', hair: '#2a2018', shirt: '#e6b450', pants: '#3a4a6a', scale: 0.6 }, DX - 0.2, -2.8, 0.2);
const tTeam = tag('最強のチームが、もう一度集まる', { size: 42, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tTeam);
const tLove = tag('残された武器は、愛する人を守りたい思い', { size: 34, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tLove);

// ---------- 5段目. 夜の映画館（x=260）。白いスクリーンに大きな年号、客席に地球儀のような球 ----------
const EX = 260;
{ const fl = box(14, 0.04, 14, mat('#2a1e24')); fl.position.set(EX, 0.03, -4); qs.add(fl);
  const scr = box(8, 4.4, 0.1, gl('#d8dce4')); scr.position.set(EX, 3.4, -10); qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const st = box(0.6, 0.8, 0.6, mat('#7a2a34')); st.position.set(EX - 3.5 + c * 1.0, 0.4, -3 + r * 1.3); qs.add(st); } }
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 2.6 }); qs.add(N15);
const GLOBE5 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 20), gl('#3a8ad0')); GLOBE5.position.set(EX, 3.4, -9.4); qs.add(GLOBE5);
const BIL5 = tag('10億ドル', { size: 90, w: 480, h: 160, bg: '#e6b450', color: '#14161c', sx: 1.2 }); qs.add(BIL5);
const PROJ5 = new THREE.PointLight('#fff4d8', 1.6, 18); PROJ5.position.set(EX, 3.6, -5); qs.add(PROJ5);
const t2015 = tag('2015年の、アメリカ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2015);
const tPrev = tag('前作は、世界興収10億ドルを最速で突破', { size: 34, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tPrev);

// ---------- 6段目. 決め手（x=320）。台の上の大きなロボットが、小さな地球を見下ろす → 6人が並び、大きな「2」の札 ----------
const FX = 320;
{ const fl = box(24, 0.04, 24, mat('#1a1e2a')); fl.position.set(FX, 0.03, -6); qs.add(fl);
  const ped = box(3, 1.2, 3, mat('#2a303c')); ped.position.set(FX, 0.6, -10); qs.add(ped); }
const BIG6 = robot(FX, -10, 0, 2.6); BIG6.position.y = 1.2;
const EARTH6 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 20), new THREE.MeshStandardMaterial({ color: '#3a7ac0', roughness: 0.6 })); EARTH6.position.set(FX, 0.75, -6.6); qs.add(EARTH6);
const XM6 = tag('×', { size: 120, w: 160, h: 160, bg: 'rgba(0,0,0,0)', color: '#ff4a4a', sx: 1.0 }); qs.add(XM6);
const LINE6 = [0, 1, 2, 3, 4, 5].map(i => { const o = [TEAM[i]][0]; const p = person({ skin: ['#e8b98f', '#f1c9a5', '#f4d3b5', '#f1c9a5', '#e0b08a', '#e8c09a'][i], hair: ['#2a2018', '#c8a060', '#d8b070', '#8a3a2a', '#4a3426', '#5a4030'][i], shirt: ['#7a2a2a', '#2a3a6a', '#4a4a52', '#1a1a1e', '#5a6a3a', '#6a4a8a'][i], pants: '#2a2e38', long: i === 2 || i === 3 }, FX - 2.5 + i * 1.0, -3.0, Math.PI); return p; });
const TWO6 = tag('2', { size: 150, w: 220, h: 220, bg: '#e6b450', color: '#14161c', sx: 0.7 }); qs.add(TWO6);
const tErase = tag('人類を消すのが平和、と考えるAI', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tErase);
const tSecond = tag('ヒーロー大集合の映画の、2作目', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tSecond);

// ---------- shots ----------
const ALL = [tAI, tGo, tInv, tSecret, tCity, tMany, tTeam, tLove, t2015, tPrev, tErase, tSecond, Q1, N15, BIL5, XM6, TWO6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; CORE_L.intensity = 0; LAMP2.intensity = 0; PROJ5.intensity = 0; }

function shotLab(t, quiz = 0) { // 1段目 0〜9：平和を守るために作った、人工知能。それが、勝手に動き出した（0秒目がサムネ）
  base(); if (S.floor) S.floor.visible = false; S.aim(AX, -5); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.4;
  const k = quiz ? 6.0 : t;
  const red = clamp((k - 4.6) / 0.6);
  const col = new THREE.Color('#5ad0ff').lerp(new THREE.Color('#ff3a3a'), red);
  const pulse = 1 + (red > 0 ? Math.sin(k * 9) * 0.08 : Math.sin(k * 2) * 0.03);
  CORE.material.color.copy(col); CORE.scale.setScalar(pulse); CORE_L.color.copy(col); CORE_L.intensity = 3 + red * 2;
  RINGS.forEach((r, i) => { r.material.color.copy(col); r.rotation.x = k * (0.6 + i * 0.5) * (1 + red * 2); r.rotation.y = k * 0.4 * (i ? -1 : 1); });
  SCREENS1.forEach((s, i) => s.material.color.copy(new THREE.Color('#3a90c0').lerp(new THREE.Color(Math.sin(k * 10 + i) > 0 ? '#ff3a3a' : '#5a1010'), red)));
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(-0.6, -0.3, u), lerp(1.9, 1.8, u), lerp(-1.0, -1.8, u), AX, 1.7, -5, 58); }
  else { const v = ease(clamp((k - 4.6) / 4.4)); look(AX + lerp(1.6, 2.2, v), lerp(1.2, 1.0, v), lerp(-2.2, -1.4, v), AX, 1.8, -5.4, 60); }
  Q1.position.set(AX + 0.55, 2.2, -5); if (k < 4.6) Q1.userData.pop(1); else Q1.visible = false;
  pin(tAI, 1.05); pin(tGo, 1.05);
  if (!quiz) { tAI.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tAI.visible = false; tGo.userData.pop((t - 4.8) / 0.35); }
  return qs;
}
function shotWork(t) { // 2段目 9〜17：作ったのは、天才の発明家。仲間を守りたくて、こっそり進めた計画
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; LAMP2.intensity = 2.2;
  const late = t > 4.3;
  INV.userData.arms.forEach((a, i) => { a.rotation.x = -1.1 + Math.sin(t * 3 + i * 2) * 0.25; });
  HOLO.forEach((h, i) => { h.material.opacity = 0.45 + Math.sin(t * 4 + i) * 0.12; });
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(2.0, 1.6, u), lerp(2.3, 2.2, u), lerp(-8.6, -8.0, u), BX, 1.5, -3.6, 54); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); LAMP2.intensity = 1.8; look(BX + lerp(-2.6, -3.4, v), lerp(3.0, 3.6, v), lerp(0.6, 2.2, v), BX + 0.6, 1.2, -5, 56); }
  pin(tInv, 1.05); pin(tSecret, 1.05);
  tInv.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tInv.visible = false; tSecret.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25：世界中の都市を、機械の兵隊が襲う。増え続ける、同じ形のロボット
  base(); S.aim(CX, -10); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.3, '#c86a3a');
  const late = t > 4.3;
  const shown = late ? Math.min(12, 4 + Math.floor((t - 4.3) * 3)) : 4;
  ROBOS3.forEach((p, i) => { const r = p.userData.row; p.visible = r < shown; poseWalk(p, t * 6 + (i % 5), 0.8); p.position.z = -8 - r * 2.6 + t * 0.6; });
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(0.6, 0.4, u), lerp(0.9, 1.0, u), lerp(-0.6, -1.4, u), CX, 1.6, -8, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(2.6, 3.2, v), lerp(4.5, 6.5, v), lerp(2.0, 3.0, v), CX, 0.8, -14, 58); }
  pin(tCity, 1.05); pin(tMany, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tMany.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTeam(t) { // 4段目 25〜33：最強のチームが、もう一度集まる。残された武器は、愛する人を守りたい思い
  base(); S.aim(DX, -6); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.1; S.darken(0.25, '#f0b070');
  const late = t > 4.3;
  const u = ease(clamp(t / 3.8));
  TEAM.forEach((p, i) => { const [fx, fz] = FROM4[i], [tx, tz] = TO4[i]; p.position.set(DX + lerp(fx, tx, u), 0, lerp(fz, tz, u));
    p.rotation.y = u < 1 ? Math.atan2(tx - fx, tz - fz) : 0; poseWalk(p, t * 7, u < 1 ? 1 : 0); });
  MOM.visible = late; KID.visible = late;
  if (late) TEAM.forEach((p, i) => { p.rotation.y = 0; p.userData.arms.forEach(a => a.rotation.x = -0.15); });
  if (!late) look(DX + lerp(0.8, 0.4, u), lerp(1.6, 1.4, u), lerp(3.2, 1.6, u), DX, 1.0, -6, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); KID.userData.arms[0].rotation.x = -0.9; look(DX + lerp(3.4, 3.0, v), lerp(1.4, 1.5, v), lerp(1.4, 0.8, v), DX, 1.0, -4.0, 58); }
  pin(tTeam, 1.05); pin(tLove, 1.05);
  tTeam.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTeam.visible = false; tLove.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2015年の、アメリカ映画。前作は、世界興収10億ドルを最速で突破
  base(); S.aim(EX, -5); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.6, '#0a0e1e'); PROJ5.intensity = 1.6;
  const late = t > 4.3;
  N15.position.set(EX, 3.5, -9.6); N15.userData.pop((t - 0.9) / 0.3); if (late) N15.visible = false;
  GLOBE5.visible = late; GLOBE5.rotation.y = t * 0.8;
  BIL5.position.set(EX, 2.0, -9.0); if (late) BIL5.userData.pop((t - 4.8) / 0.3); else BIL5.visible = false;
  const u = ease(t / 9); look(EX + lerp(-0.5, 0.5, u), lerp(2.8, 3.0, u), lerp(-3.0, -4.4, u), EX, 3.4, -9.6, 58);
  pin(t2015, 1.05); pin(tPrev, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; tPrev.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：人類を消すのが平和、と考えるAI。ヒーロー大集合の映画の、2作目
  base(); if (S.floor) S.floor.visible = false; S.aim(FX, -8); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.7; S.darken(0.3, '#2a0a10');
  const late = t > 3.4;
  EARTH6.rotation.y = t * 0.6; BIG6.userData.head.rotation.x = 0.35;
  XM6.position.set(FX, 0.8, -6.2); if (!late) XM6.userData.pop((t - 1.2) / 0.3); else XM6.visible = false;
  LINE6.forEach(p => p.visible = late);
  TWO6.position.set(FX, 2.9, -3.0); if (late) TWO6.userData.pop((t - 4.0) / 0.3); else TWO6.visible = false;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(2.8, 2.2, u), lerp(1.5, 1.6, u), lerp(-0.6, -1.4, u), FX, 2.6, -9, 62); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.4, 0.2, v), lerp(1.6, 1.7, v), lerp(3.8, 3.0, v), FX, 1.7, -3.6, 62); }
  pin(tErase, 1.05); pin(tSecond, 1.05);
  if (!late) tErase.userData.pop((t - 0.3) / 0.35); else tSecond.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（研究室に戻る）
  shotLab(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotLab(t, 0) },
  { a: 9, b: 17, f: shotWork },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotTeam },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '平和を守るために作った、<br>人工知能。'],
  [5.0, 9.0, 'それが、<br>勝手に動き出した。'],
  [9.2, 13.2, '作ったのは、<br>天才の発明家。'],
  [13.2, 17.0, '仲間を守りたくて、<br>こっそり進めた計画。'],
  [17.2, 21.0, '世界中の都市を、<br>機械の兵隊が襲う。'],
  [21.0, 25.0, '増え続ける、<br>同じ形のロボット。'],
  [25.2, 29.0, '最強のチームが、<br>もう一度集まる。'],
  [29.0, 33.0, '残された武器は、<br>愛する人を守りたい思い。'],
  [33.2, 37.4, '2015年の、<br>アメリカ映画。'],
  [37.4, 41.8, '前作は、世界興収10億ドルを<br>最速で突破。'],
  [42.2, 45.6, '人類を消すのが平和、<br>と考えるAI。'],
  [45.6, 49.0, 'ヒーロー大集合の映画の、<br>2作目。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、アベンジャーズ<br>エイジ・オブ・ウルトロン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q205', v2: true, answer: 'アベンジャーズ／エイジ・オブ・ウルトロン',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 20510,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [4.8, 'alarm', 0.3], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'アベンジャーズ': 'アベンジャーズ', 'エイジ・オブ・ウルトロン': 'エイジ、オブ、ウルトロン', '平和を守る': 'へいわをまもる', '作った': 'つくった', '人工知能': 'じんこうちのう', '勝手に動き出した': 'かってにうごきだした', '天才の発明家': 'てんさいのはつめいか', '仲間を守りたくて': 'なかまをまもりたくて', 'こっそり進めた計画': 'こっそりすすめたけいかく', '世界中の都市': 'せかいじゅうのとし', '機械の兵隊': 'きかいのへいたい', '襲う': 'おそう', '増え続ける': 'ふえつづける', '同じ形': 'おなじかたち', '最強': 'さいきょう', 'もう一度集まる': 'もういちどあつまる', '残された武器': 'のこされたぶき', '愛する人': 'あいするひと', '守りたい思い': 'まもりたいおもい', '2015年': 'にせんじゅうごねん', 'アメリカ映画': 'アメリカえいが', '前作': 'ぜんさく', '世界興収10億ドル': 'せかいこうしゅう、じゅうおくドル', '最速で突破': 'さいそくでとっぱ', '人類を消す': 'じんるいをけす', '平和': 'へいわ', '考える': 'かんがえる', 'AI': 'エーアイ', 'ヒーロー大集合': 'ヒーローだいしゅうごう', '映画': 'えいが', '2作目': 'にさくめ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n平和を守るために作った、人工知能。それが、勝手に動き出した。作ったのは、天才の発明家。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'アベンジャーズ／<br><span style="font-size:0.78em">エイジ・オブ・ウルトロン</span>', info: 'Disney+｜映画・141分', answerSize: 96 });
