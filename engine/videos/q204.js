import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #204 レイダース／失われたアーク《聖櫃》（映画・アメリカ・1981年・115分。U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/indeiziyonzu-reidasu-shi-waretaaku-sheng-gui（定額：U-NEXT・Hulu・Amazon Prime Video）で2026/12/07確認。
//   Filmarks の配信欄でも U-NEXT 見放題。Filmarks 3.8・レビュー66,543件 filmarks.com/movies/22096）
// 確かめた事実（2026/12/07）：
//   ・Filmarks filmarks.com/movies/22096 ：日本の上映日 1981年12月5日・アメリカ・115分・アクション／アドベンチャー
//   ・ja.wikipedia.org レイダース/失われたアーク《聖櫃》：1981年公開のアメリカ映画。監督スティーヴン・スピルバーグ、原案ジョージ・ルーカスほか。1936年が舞台。
//     大学で教える考古学者が、愛用のハットと鞭を手に秘境や遺跡を探検する冒険家でもある。アメリカ陸軍情報部から、神秘の力を宿すと伝わる「聖櫃」を
//     敵より先に手に入れるよう依頼される。ネパール・ヒマラヤの寒村で、かつての恋人が営む酒場を訪ね、彼女が手がかりの杖飾りを持っている。
//     エジプトの発掘現場では敵の部隊が発掘を進めている。主人公は生まれつき蛇が大嫌い。「インディ・ジョーンズ」シリーズの1作目
// 構成（ヒント6段）：1 大学の先生のもとに、軍の情報部がやってくる・頼まれたのは、伝説の宝さがし → 2 主人公は、考古学の先生・裏の顔は、世界を飛び回る冒険家
//   → 3 雪山の村の、古い酒場・昔の恋人が、手がかりを持っている → 4 砂漠の発掘現場に、敵の大部隊・先に宝を手にするのは、どっちだ
//   → 5 1981年の、アメリカ映画・監督は、スティーヴン・スピルバーグ → 6 決め手：帽子とムチが、トレードマーク・なのにヘビが、大の苦手
// 結末・宝の箱の中身や力は言わない。人物・敵の国の名前や印は出さない。俳優の顔・ポスター・有名な場面の構図（転がる大岩・金の像のすり替え・地図の上を進む赤い線・
//   倉庫の場面・ヘビの穴）は使わない。人と遺跡は汎用の3D
const S = quizStage({ bg: '#c8a878', floor: '#c8a26a', fogNear: 40, fogFar: 170 });
const qs = S.scene;
const R = rng(20410);

const PROF = { skin: '#ecc4a0', hair: '#6a4a2a', shirt: '#d8ccb0', pants: '#6a5a44' };
const ADV = { skin: '#ecc4a0', hair: '#6a4a2a', shirt: '#c8b088', pants: '#6a5a44' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function hat(p, c = '#6a4a2e') { const g = new THREE.Group(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 20), mat(c)); g.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.2, 16), mat(c)); cr.position.y = 0.11; g.add(cr); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 16), mat('#2a1a10')); band.position.y = 0.04; g.add(band); g.position.y = 1.98; p.add(g); return g; }
function jacket(p) { const j = box(0.54, 0.6, 0.31, mat('#7a5034')); j.position.y = 1.18; p.add(j); }
function whip() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 18), mat('#4a2e1a')); r.rotation.y = Math.PI / 2; r.position.x = i * 0.02; g.add(r); } return g; }

// ---------- 1段目. 大学の教室（x=20）。黒板の前の先生。ドアの前に、制服の男が2人 → 机の上に広げた古い地図 ----------
const AX = 20;
{ const fl = box(9, 0.04, 8, mat('#8a6a4a')); fl.position.set(AX, 0.03, -2.5); qs.add(fl);
  const wl = box(9, 3.6, 0.2, mat('#e0d4bc')); wl.position.set(AX, 1.8, -6.4); qs.add(wl);
  for (const s of [-1, 1]) { const w = box(0.2, 3.6, 8, mat('#d8ccb4')); w.position.set(AX + s * 4.5, 1.8, -2.5); qs.add(w); }
  const bb = box(4, 1.6, 0.06, mat('#2a3a2e')); bb.position.set(AX, 1.9, -6.25); qs.add(bb);
  for (let i = 0; i < 4; i++) { const ln = box(0.8 + R() * 1.2, 0.04, 0.01, gl('#e8e8e0')); ln.position.set(AX - 1.2 + R() * 0.6, 2.4 - i * 0.3, -6.2); qs.add(ln); }
  const desk = box(2.0, 0.08, 1.0, mat('#7a5a3a')); desk.position.set(AX, 0.85, -4.2); qs.add(desk); const dl = box(1.8, 0.8, 0.8, mat('#5a4028')); dl.position.set(AX, 0.42, -4.2); qs.add(dl);
  const door = box(1.0, 2.2, 0.08, mat('#6a4a2a')); door.position.set(AX + 4.42, 1.1, -3.4); door.rotation.y = Math.PI / 2; qs.add(door); }
const MAP1 = box(0.9, 0.01, 0.6, mat('#e8d8a8')); MAP1.position.set(AX, 0.9, -4.1); qs.add(MAP1);
for (let i = 0; i < 5; i++) { const ln = box(0.3 + R() * 0.3, 0.012, 0.02, mat('#8a5a3a')); ln.position.set(AX - 0.25 + R() * 0.4, 0.905, -4.3 + i * 0.1); ln.rotation.y = R() - 0.5; qs.add(ln); }
const XMARK1 = tag('×', { size: 90, w: 120, h: 120, bg: 'rgba(0,0,0,0)', color: '#c8281e', sx: 0.16 }); qs.add(XMARK1);
const PROF1 = person(PROF, AX - 0.6, -4.9, 0.3); const TIE1 = box(0.08, 0.4, 0.02, mat('#6a2a2a')); TIE1.position.set(0, 1.24, 0.15); PROF1.add(TIE1);
const GLS1 = box(0.32, 0.06, 0.02, gl('#2a2a2a')); GLS1.position.set(0, 1.78, 0.2); PROF1.add(GLS1);
const AGENTS1 = [0, 1].map(i => { const p = person({ skin: '#e8c4a4', hair: '#2a2420', shirt: '#4a5040', pants: '#4a5040' }, AX + 2.2 + i * 0.7, -3.0 - i * 0.5, -Math.PI / 2 - 0.3); const cap = box(0.42, 0.1, 0.44, mat('#3a4030')); cap.position.y = 1.98; p.add(cap); return p; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tAgent = tag('大学の先生のもとに、軍の情報部がやってくる', { size: 34, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tAgent);
const tTreasure = tag('頼まれたのは、伝説の宝さがし', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tTreasure);

// ---------- 2段目. 同じ教室 → 密林の入口（x=80）。ジャケットと帽子の男が、草をかき分けて進む ----------
const BX = 80;
{ const fl = box(40, 0.04, 30, mat('#4a6a30')); fl.position.set(BX, 0.03, -10); qs.add(fl);
  for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, r = 3 + R() * 14; const tr = box(0.4, 5 + R() * 4, 0.4, mat('#5a4028')); tr.position.set(BX + Math.cos(a) * r, 3, -8 + Math.sin(a) * r); qs.add(tr);
    const lf = new THREE.Mesh(new THREE.SphereGeometry(1.4 + R(), 10, 8), mat(['#2a5a2a', '#3a6a2a', '#1a4a22'][i % 3])); lf.position.set(tr.position.x, 6 + R() * 2, tr.position.z); qs.add(lf); }
  for (let i = 0; i < 30; i++) { const g = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.0, 5), mat('#3a7a2a')); g.position.set(BX - 3 + R() * 6, 0.5, -1 - R() * 8); qs.add(g); }
  const ruin = box(3, 3, 1.4, mat('#8a8470')); ruin.position.set(BX + 1.0, 1.5, -13); qs.add(ruin); }
const ADV2 = person(ADV, BX, -4, Math.PI); jacket(ADV2); hat(ADV2);
const tProf = tag('主人公は、考古学の先生', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tProf);
const tAdv = tag('裏の顔は、世界を飛び回る冒険家', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tAdv);

// ---------- 3段目. 雪山の村（x=140）。吹雪の中、灯りのともる木の酒場 → 中のカウンターに女性、首元に光る小さな飾り ----------
const CX = 140;
{ const fl = box(40, 0.04, 30, mat('#e8ecf0')); fl.position.set(CX, 0.03, -10); qs.add(fl);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(8 + R() * 4, 14 + R() * 6, 6), mat('#d8dce4')); m.position.set(CX - 25 + i * 10, 6, -40 - R() * 6); qs.add(m); }
  const hut = box(5, 3, 4, mat('#6a4a30')); hut.position.set(CX, 1.5, -9); qs.add(hut); const rf = new THREE.Mesh(new THREE.ConeGeometry(4, 1.6, 4), mat('#f0f0f4')); rf.position.set(CX, 3.8, -9); rf.rotation.y = Math.PI / 4; qs.add(rf);
  const win = box(1.0, 0.7, 0.05, gl('#ffc860')); win.position.set(CX - 1.2, 1.7, -6.98); qs.add(win); const dr = box(0.9, 1.8, 0.05, mat('#3a2418')); dr.position.set(CX + 1.0, 0.9, -6.98); qs.add(dr);
  // 中（x=140 の手前に別の小部屋）
  const fl2 = box(6, 0.04, 5, mat('#5a3a24')); fl2.position.set(CX + 10, 0.03, -2.5); qs.add(fl2);
  const wl2 = box(6, 3, 0.2, mat('#4a3020')); wl2.position.set(CX + 10, 1.5, -5); qs.add(wl2);
  const ctr = box(3, 1.0, 0.6, mat('#7a5034')); ctr.position.set(CX + 10, 0.5, -3.2); qs.add(ctr);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 8), gl(['#6a3a1a', '#2a5a2a', '#8a6a2a'][i % 3], 0.85)); b.position.set(CX + 8.8 + i * 0.4, 1.85, -4.8); qs.add(b); }
  const shelf = box(3, 0.05, 0.3, mat('#5a3a24')); shelf.position.set(CX + 10, 1.68, -4.8); qs.add(shelf); }
const SNOW3 = Array.from({ length: 60 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 4), gl('#ffffff')); s.userData.o = [R() * 12 - 6, R() * 6, R() * 8 - 6]; qs.add(s); return s; });
const LAMP3 = new THREE.PointLight('#ffb060', 2.5, 7); LAMP3.position.set(CX + 10, 2.4, -2.0); qs.add(LAMP3);
const BAR3 = person({ skin: '#f0d0b4', hair: '#5a3a22', shirt: '#e8e0d0', pants: '#5a4a3a' }, CX + 10.3, -3.9, 0);
const MED3 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), new THREE.MeshStandardMaterial({ color: '#e6b450', emissive: '#6a4a10', metalness: 0.6, roughness: 0.3 })); MED3.rotation.x = Math.PI / 2; MED3.position.set(0, 1.36, 0.16); BAR3.add(MED3);
const ADV3 = person(ADV, CX + 9.0, -2.2, -0.6); jacket(ADV3); hat(ADV3);
const tSnow = tag('雪山の村の、古い酒場', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tSnow);
const tEx = tag('昔の恋人が、手がかりを持っている', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tEx);

// ---------- 4段目. 砂漠の発掘現場（x=200）。掘り返された穴、テント、トラック、整列した大勢の兵士 → 砂丘の陰からのぞく帽子の男 ----------
const DX = 200;
{ const fl = box(60, 0.04, 40, mat('#d8b878')); fl.position.set(DX, 0.03, -12); qs.add(fl);
  for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(6 + R() * 4, 16, 10), mat('#d0ac6a')); d.position.set(DX - 30 + i * 9, -3.5, -34 - R() * 6); qs.add(d); }
  for (let i = 0; i < 5; i++) { const pit = box(2.4, 0.08, 1.6, mat('#9a7a48')); pit.position.set(DX - 6 + i * 3, 0.06, -14 - (i % 2) * 3); qs.add(pit); }
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.8, 4), mat('#a89a78')); t.position.set(DX - 8 + i * 5, 0.9, -22); t.rotation.y = Math.PI / 4; qs.add(t); }
  for (let i = 0; i < 2; i++) { const tr = box(3.2, 1.6, 1.6, mat('#5a5a48')); tr.position.set(DX + 6 + i * 4, 0.9, -18); qs.add(tr); const cab = box(1.2, 1.2, 1.6, mat('#4a4a3a')); cab.position.set(DX + 4.0 + i * 4, 0.7, -18); qs.add(cab); }
  const dune = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 10), mat('#d8b878')); dune.position.set(DX - 1.5, -1.9, -4); dune.scale.set(1.6, 1, 1); qs.add(dune); }
const TROOPS4 = [];
for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const p = person({ skin: '#e0c0a0', hair: '#2a2420', shirt: '#5a5a4a', pants: '#4a4a3c' }, DX - 4 + i * 1.0, -11 - r * 1.1, Math.PI); const cap = box(0.42, 0.1, 0.44, mat('#3a3a30')); cap.position.y = 1.98; p.add(cap); TROOPS4.push(p); }
const ADV4 = person(ADV, DX - 1.2, -3.0, Math.PI); jacket(ADV4); hat(ADV4); ADV4.position.y = -0.7;
const tArmy = tag('砂漠の発掘現場に、敵の大部隊', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tArmy);
const tRace = tag('先に宝を手にするのは、どっちだ', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tRace);

// ---------- 5段目. 暗い舞台（x=260）。フィルムのリールと、大きな年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2420')); fl.position.set(EX, 0.03, -3); qs.add(fl); }
const REEL5 = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 32), mat('#8a8a92')); d.rotation.x = Math.PI / 2; REEL5.add(d);
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 12), mat('#2a2420')); h.rotation.x = Math.PI / 2; const a = i / 5 * Math.PI * 2; h.position.set(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0); REEL5.add(h); } }
REEL5.position.set(EX, 1.7, -3.4); qs.add(REEL5);
const SPOT5 = new THREE.PointLight('#ffe0a0', 3.0, 7); SPOT5.position.set(EX, 3.0, -1.6); qs.add(SPOT5);
const N81 = tag('1981', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N81);
const t1981 = tag('1981年の、アメリカ映画', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(t1981);
const tDir = tag('監督は、スティーヴン・スピルバーグ', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tDir);

// ---------- 6段目. 遺跡の石の床（x=320）。帽子とムチが置かれた台 → 足もとをはう1匹のヘビに、男が飛びのく ----------
const FX = 320;
{ const fl = box(12, 0.04, 10, mat('#8a8070')); fl.position.set(FX, 0.03, -3); qs.add(fl);
  const wl = box(12, 5, 0.4, mat('#7a7060')); wl.position.set(FX, 2.5, -7); qs.add(wl);
  for (const s of [-1, 1]) { const c = box(0.8, 5, 0.8, mat('#9a9080')); c.position.set(FX + s * 2.4, 2.5, -5); qs.add(c); }
  const ped = box(1.2, 1.0, 0.8, mat('#a89a84')); ped.position.set(FX, 0.5, -3.6); qs.add(ped); }
const TORCH6 = new THREE.PointLight('#ffa040', 2.5, 9); TORCH6.position.set(FX - 1.6, 2.6, -2.0); qs.add(TORCH6);
const HAT6 = new THREE.Group(); qs.add(HAT6); { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 20), mat('#6a4a2e')); HAT6.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.2, 16), mat('#6a4a2e')); cr.position.y = 0.11; HAT6.add(cr); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 16), mat('#2a1a10')); band.position.y = 0.04; HAT6.add(band); }
HAT6.position.set(FX - 0.25, 1.03, -3.6);
const WHIP6 = whip(); WHIP6.position.set(FX + 0.3, 1.04, -3.5); WHIP6.rotation.z = Math.PI / 2; qs.add(WHIP6);
const SNAKE6 = new THREE.Group(); const SEG6 = Array.from({ length: 14 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07 - i * 0.003, 8, 6), mat(i === 0 ? '#3a5a2a' : '#4a6a30')); SNAKE6.add(s); return s; });
qs.add(SNAKE6);
const ADV6 = person(ADV, FX + 0.9, -2.2, -0.4); jacket(ADV6); hat(ADV6);
const tGear = tag('帽子とムチが、トレードマーク', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGear);
const tSnake = tag('なのにヘビが、大の苦手', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tSnake);

// ---------- shots ----------
const ALL = [tAgent, tTreasure, tProf, tAdv, tSnow, tEx, tArmy, tRace, t1981, tDir, tGear, tSnake, Q1, N81, XMARK1];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = false; LAMP3.intensity = 0; SPOT5.intensity = 0; TORCH6.intensity = 0; }

function shotClass(t, quiz = 0) { // 1段目 0〜9：大学の先生のもとに、軍の情報部がやってくる。頼まれたのは、伝説の宝さがし（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const k = quiz ? 3.0 : t;
  AGENTS1.forEach((p, i) => { const w = clamp(k / 1.6); p.position.x = AX + lerp(2.6, 1.6, w) + i * 0.7; if (w < 1) poseWalk(p, k * 6 + i, 0.6); else { p.userData.legs.forEach(l => l.rotation.x = 0); p.userData.arms.forEach(a => a.rotation.x = 0); } });
  if (k < 4.8) { PROF1.rotation.y = 0.3 + clamp(k / 2) * 0.9; const u = ease(clamp(k / 4.8)); look(AX + lerp(0.7, 0.9, u), lerp(1.8, 1.7, u), lerp(1.8, 1.2, u), AX + 1.1, 1.2, -4.0, 64); }
  else { const v = ease(clamp((k - 4.8) / 4.2)); XMARK1.position.set(AX + 0.15, 0.93, -4.0); XMARK1.userData.pop((k - 5.6) / 0.3);
    look(AX + lerp(0.2, 0.1, v), lerp(2.2, 2.0, v), lerp(-2.6, -3.0, v), AX, 0.9, -4.2, 52); }
  Q1.position.set(AX + 1.9, 2.35, -3.4); if (k < 4.8) Q1.userData.pop(1); else Q1.visible = false;
  pin(tAgent, 1.05); pin(tTreasure, 1.05);
  if (!quiz) { tAgent.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tAgent.visible = false; tTreasure.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotJungle(t) { // 2段目 9〜17：主人公は、考古学の先生。裏の顔は、世界を飛び回る冒険家
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(AX, -4); S.hemi.intensity = 1.1; S.key.intensity = 1.0; PROF1.rotation.y = 0; PROF1.userData.arms[1].rotation.x = -1.6 - Math.sin(t * 2) * 0.2;
    const u = ease(t / 4.3); look(AX + lerp(-0.4, -0.5, u), 1.75, lerp(-1.8, -2.4, u), AX - 0.6, 1.6, -4.9, 54); }
  else { S.aim(BX, -6); S.hemi.intensity = 1.0; S.key.intensity = 1.1; S.darken(0.2, '#3a5a2a'); const v = clamp((t - 4.3) / 3.7);
    ADV2.position.z = -4 - v * 2; poseWalk(ADV2, t * 5, 0.7); ADV2.rotation.y = Math.PI;
    look(BX + 0.6, 1.8, ADV2.position.z + 3.0, BX, 1.4, ADV2.position.z - 3, 58); }
  pin(tProf, 1.05); pin(tAdv, 1.05);
  tProf.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tProf.visible = false; tAdv.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSnow(t) { // 3段目 17〜25：雪山の村の、古い酒場。昔の恋人が、手がかりを持っている
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -9); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.45, '#8a98b0');
    SNOW3.forEach(s => { const o = s.userData.o; s.visible = true; s.position.set(CX + o[0] + t * 0.8, ((o[1] - t * 1.2) % 6 + 6) % 6, -2 + o[2]); });
    const u = ease(t / 4.3); look(CX + lerp(-0.6, 0.0, u), lerp(1.8, 1.7, u), lerp(2.0, 0.6, u), CX, 1.6, -8, 56); }
  else { SNOW3.forEach(s => s.visible = false); S.aim(CX + 10, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#1a1008'); LAMP3.intensity = 2.5;
    const v = ease(clamp((t - 4.3) / 3.7)); look(CX + 9.0 + lerp(0.2, 0.4, v), lerp(1.8, 1.7, v), lerp(-1.0, -1.6, v), CX + 10.3, 1.4, -3.9, 54); }
  pin(tSnow, 1.05); pin(tEx, 1.05);
  tSnow.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSnow.visible = false; tEx.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDig(t) { // 4段目 25〜33：砂漠の発掘現場に、敵の大部隊。先に宝を手にするのは、どっちだ
  base(); S.aim(DX, -12); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.6; S.darken(0.2, '#f0c880');
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(-6, -3, u), lerp(7, 5, u), lerp(2, 0, u), DX, 0.8, -14, 58); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); ADV4.position.y = -0.7 + Math.min(1, v * 2) * 0.35;
    look(DX - 1.2 + lerp(0.3, 0.5, v), 1.3, lerp(-0.6, -1.0, v), DX - 0.4, 0.9, -10, 56); }
  pin(tArmy, 1.05); pin(tRace, 1.05);
  tArmy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tArmy.visible = false; tRace.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：1981年の、アメリカ映画。監督は、スティーヴン・スピルバーグ
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.7, '#0a0806'); SPOT5.intensity = 3.0;
  const late = t > 4.3;
  REEL5.rotation.z = -t * 1.2;
  N81.position.set(EX, 2.75, -3.4); N81.userData.pop((t - 0.9) / 0.3); if (late) N81.visible = false;
  const u = ease(t / 9); look(EX + lerp(-0.5, 0.5, u), lerp(2.0, 1.8, u), lerp(0.6, 0.0, u), EX, 1.9, -3.4, 58);
  pin(t1981, 1.05); pin(tDir, 1.05);
  t1981.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1981.visible = false; tDir.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSnake(t) { // 6段目 42〜49（決め手）：帽子とムチが、トレードマーク。なのにヘビが、大の苦手
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.5, '#1a1008'); TORCH6.intensity = 2.5 + Math.sin(t * 9) * 0.3;
  const late = t > 3.4;
  ADV6.visible = late; HAT6.visible = !late; WHIP6.visible = !late;
  SEG6.forEach((s, i) => { const x = FX + 0.6 - (late ? (t - 3.4) * 0.15 : 0) + i * 0.07; s.position.set(x, 0.07, -1.6 + Math.sin(t * 4 - i * 0.6) * 0.08); });
  SNAKE6.visible = late;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(-0.6, 0.4, u), lerp(1.7, 1.6, u), lerp(-1.6, -2.0, u), FX, 1.05, -3.6, 52); }
  else { const v = clamp((t - 3.4) / 3.6); const jump = Math.min(1, v * 3); ADV6.position.set(FX + 0.9 + jump * 0.3, Math.sin(Math.min(1, v * 3) * Math.PI) * 0.35, -2.2 - jump * 0.3);
    ADV6.userData.arms.forEach(a => a.rotation.x = -2.6 * jump); ADV6.userData.head.rotation.x = 0.35;
    look(FX - 0.8, 1.3, 0.6, FX + 0.7, 0.8, -2.0, 58); }
  pin(tGear, 1.05); pin(tSnake, 1.05);
  if (!late) tGear.userData.pop((t - 0.3) / 0.35); else tSnake.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（教室に戻る）
  shotClass(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotClass(t, 0) },
  { a: 9, b: 17, f: shotJungle },
  { a: 17, b: 25, f: shotSnow },
  { a: 25, b: 33, f: shotDig },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotSnake },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '大学の先生のもとに、<br>軍の情報部がやってくる。'],
  [5.0, 9.0, '頼まれたのは、<br>伝説の宝さがし。'],
  [9.2, 13.2, '主人公は、<br>考古学の先生。'],
  [13.2, 17.0, '裏の顔は、<br>世界を飛び回る冒険家。'],
  [17.2, 21.0, '雪山の村の、<br>古い酒場。'],
  [21.0, 25.0, '昔の恋人が、<br>手がかりを持っている。'],
  [25.2, 29.0, '砂漠の発掘現場に、<br>敵の大部隊。'],
  [29.0, 33.0, '先に宝を手にするのは、<br>どっちだ。'],
  [33.2, 37.4, '1981年の、<br>アメリカ映画。'],
  [37.4, 41.8, '監督は、<br>スティーヴン・スピルバーグ。'],
  [42.2, 45.6, '帽子とムチが、<br>トレードマーク。'],
  [45.6, 49.0, 'なのにヘビが、<br>大の苦手。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、レイダース、<br>失われたアーク。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q204', v2: true, answer: 'レイダース／失われたアーク《聖櫃》',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 20410,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'レイダース': 'レイダース', '失われたアーク': 'うしなわれたアーク', '大学の先生': 'だいがくのせんせい', '軍の情報部': 'ぐんのじょうほうぶ', 'やってくる': 'やってくる', '頼まれた': 'たのまれた', '伝説の宝さがし': 'でんせつのたからさがし', '主人公': 'しゅじんこう', '考古学の先生': 'こうこがくのせんせい', '裏の顔': 'うらのかお', '世界を飛び回る冒険家': 'せかいをとびまわるぼうけんか', '雪山の村': 'ゆきやまのむら', '古い酒場': 'ふるいさかば', '昔の恋人': 'むかしのこいびと', '手がかり': 'てがかり', '持っている': 'もっている', '砂漠の発掘現場': 'さばくのはっくつげんば', '敵の大部隊': 'てきのだいぶたい', '先に宝を手にする': 'さきにたからをてにする', '1981年': 'せんきゅうひゃくはちじゅういちねん', 'アメリカ映画': 'アメリカえいが', '監督': 'かんとく', 'スティーヴン・スピルバーグ': 'スティーヴン・スピルバーグ', '帽子とムチ': 'ぼうしとムチ', 'トレードマーク': 'トレードマーク', 'ヘビ': 'ヘビ', '大の苦手': 'だいのにがて', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n大学の先生のもとに、軍の情報部がやってくる。頼まれたのは、伝説の宝さがし。主人公は、考古学の先生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '洋画', '映画好き'],
  },
});
applyQuizCards({ answer: 'レイダース<span style="display:block;font-size:66px;margin-top:10px">失われたアーク《聖櫃》</span>', info: 'U-NEXT・Hulu｜映画・115分', answerSize: 110 });
