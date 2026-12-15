import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #237 ワイルド・スピード MEGA MAX（映画・アメリカ・2011年・130分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/wairudosupido-mega-max（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/9226/vod（U-NEXT・TELASA・Hulu・Netflix・J:COM STREAM 見放題）で2026/12/15確認。
//   Filmarks 4.0・レビュー93,280件 filmarks.com/movies/9226（上映日 2011年10月01日・130分））
// 確かめた事実（2026/12/15）：
//   ・ja.wikipedia.org ワイルド・スピード MEGA MAX：原題 Fast Five。2011年公開のアメリカのカーアクション映画。ワイルド・スピードシリーズ第5作。
//     おもな舞台はブラジル・リオデジャネイロ。懲役25年の判決で護送される主人公の護送車を複数の車が取り囲み、相棒と妹の手引きで脱出。
//     3人は国際指名手配に。リオを牛耳る悪徳実業家の闇金の流れを知り、妹家族が平穏に暮らすための最後の仕事として闇金1億ドルの強奪を計画。
//     かつての仕事仲間たちがリオに集結。金は買収されたブラジル警察署内の巨大金庫に集められる。捜査官（DSS）が主人公たちを追ってリオへ。
//     2台の車で金庫を引っぱり出し、引きずりながら市街を駆け抜ける
// 構成（ヒント6段）：1 荒野を走る護送バスを、数台の車が取り囲む・バスは横転、囚人がひとり消えた → 2 主人公は、凄腕のドライバー・逃げた3人は、国際指名手配
//   → 3 逃げた先は、丘に家がひしめく港町・街を牛耳るのは、悪い実業家 → 4 昔の仲間を、世界中から呼び集める・狙うのは、悪党の隠し金1億ドル
//   → 5 2011年の、アメリカ映画・人気カーアクションの5作目 → 6 決め手：警察署の巨大金庫を、まるごと盗む・2台の車で金庫を引きずり、街を爆走
// 計画の結末・裏切りの中身・人物のその後は言わない。人物・街・国・車種の名前は字幕・札・小物に出さない（手配書・看板・ナンバーは文字なし）。
//   俳優の顔・ポスター・ロゴ・実在の車のデザイン・有名な場面の構図（金庫を引きずる追走を横や後ろから追う絵）は使わない。金庫の場面は真上からの俯瞰だけ。人と車は汎用の3D
const S = quizStage({ bg: '#1a1e28', floor: '#2a2a30', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(23710);

const HERO = { skin: '#d8a888', hair: '#1a1410', shirt: '#2a2c30', pants: '#3a3a40' };
const PALS = [
  { skin: '#f0c8a8', hair: '#c8a060', shirt: '#6a8ab0', pants: '#3a3a48' }, { skin: '#e8c0a0', hair: '#2a1e18', shirt: '#8a3a3a', pants: '#2a2a30', long: true },
  { skin: '#8a5a3a', hair: '#1a1410', shirt: '#d8c060', pants: '#3a3a40' }, { skin: '#a8704a', hair: '#1a1410', shirt: '#3a6a4a', pants: '#2a2a30' },
  { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#e8e4dc', pants: '#4a4a60', long: true }, { skin: '#e0b090', hair: '#1a1410', shirt: '#4a4a8a', pants: '#2a2a30' },
  { skin: '#6a4a30', hair: '#1a1410', shirt: '#c86a3a', pants: '#3a3a40' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 汎用のクーペ（実在の車種ではない形）
function car(color) { const g = new THREE.Group(); const b = box(1.9, 0.62, 4.3, mat(color)); b.position.y = 0.52; g.add(b);
  const c = box(1.6, 0.5, 1.9, mat(color)); c.position.set(0, 1.05, -0.3); g.add(c);
  const ws = box(1.5, 0.42, 0.04, gl('#7a98b8')); ws.position.set(0, 1.05, 0.66); ws.rotation.x = -0.5; g.add(ws);
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 14), mat('#121212')); wh.rotation.z = Math.PI / 2; wh.position.set(a * 0.92, 0.34, z * 1.4); g.add(wh); }
  for (const k of [-1, 1]) { const h = box(0.36, 0.14, 0.04, gl('#fff6d0')); h.position.set(k * 0.62, 0.62, 2.16); g.add(h); const t = box(0.36, 0.12, 0.04, gl('#ff3030')); t.position.set(k * 0.62, 0.66, -2.16); g.add(t); }
  qs.add(g); return g; }

// ---------- 1段目. 荒野の一本道（x=20）。窓に格子の護送バスが走る。左右から3台の車が並ぶ → バスが横倒しで砂煙、開いた扉の前に誰もいない ----------
const AX = 20;
{ const g = box(80, 0.04, 80, mat('#b8946a')); g.position.set(AX, 0.02, -20); qs.add(g); const rd = box(7, 0.02, 80, mat('#4a4a50')); rd.position.set(AX, 0.04, -20); qs.add(rd);
  for (let i = 0; i < 14; i++) { const l = box(0.18, 0.02, 1.6, gl('#e8d8a0')); l.position.set(AX, 0.06, 18 - i * 5); qs.add(l); }
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(4 + R() * 5, 3 + R() * 5, 6), mat(['#a07a52', '#8a6a48', '#b08a60'][i % 3])); m.position.set(AX + (i % 2 ? 1 : -1) * (14 + R() * 18), 2, -20 - i * 6); qs.add(m); }
  for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.2 + R(), 6), mat('#5a7a3a')); c.position.set(AX + (i % 2 ? 1 : -1) * (5 + R() * 8), 0.6, 10 - i * 5); qs.add(c); } }
const BUS1 = new THREE.Group(); { const b = box(2.4, 2.4, 9, mat('#d8d8d0')); b.position.y = 1.5; BUS1.add(b); const st = box(2.42, 0.4, 9.02, mat('#2a3a5a')); st.position.y = 1.0; BUS1.add(st);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const w = box(0.04, 0.6, 1.0, gl('#3a4a5a')); w.position.set(s * 1.22, 2.0, -3.4 + i * 1.3); BUS1.add(w); for (let k = 0; k < 4; k++) { const bar = box(0.05, 0.62, 0.04, mat('#1a1a1e')); bar.position.set(s * 1.24, 2.0, -3.8 + i * 1.3 + k * 0.26); BUS1.add(bar); } }
  for (const a of [-1, 1]) for (const z of [-3, 3]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14), mat('#121212')); wh.rotation.z = Math.PI / 2; wh.position.set(a * 1.2, 0.5, z); BUS1.add(wh); }
  const door = box(0.06, 1.8, 1.0, mat('#2a3a5a')); door.position.set(1.23, 1.2, 3.6); door.name = 'door'; BUS1.add(door); }
qs.add(BUS1);
const CARS1 = ['#c83030', '#2a2a2e', '#d8a020'].map(c => car(c));
const DUST1 = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.3 + R() * 0.4, 8, 6), gl('#d8c098', 0.35)); d.userData = { x: (R() - 0.5) * 8, y: R() * 2, z: (R() - 0.5) * 10, p: R() }; qs.add(d); DUST1.push(d); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tBus = tag('護送バスを、数台の車が取り囲む', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tBus);
const tGone = tag('バスは横転。囚人がひとり消えた', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tGone);

// ---------- 2段目. 夜のガレージ（x=100）。持ち上げた車の横、ハンドルを握る男の手元 → 壁に貼られた、顔のない3枚の手配書（文字なし） ----------
const BX = 100;
room(BX, 12, 9, '#3a3a40', '#4a4a50', -6);
const CAR2 = car('#1a1a1e'); CAR2.position.set(BX - 1.2, 0, -2.6); CAR2.rotation.y = 0.5;
const HERO2 = person(HERO, BX - 1.55, -2.8, 0.5, 0.25); HERO2.userData.legs.forEach(l => l.rotation.x = -1.4); HERO2.position.y = -0.05; HERO2.visible = false;
const LAMP2 = new THREE.PointLight('#ffd8a0', 4, 12); LAMP2.position.set(BX, 3.6, -1); qs.add(LAMP2);
{ for (let i = 0; i < 5; i++) { const t = box(0.5, 0.08, 0.08, mat('#8a8a90')); t.position.set(BX + 3.2, 1.2 + i * 0.3, -5.85); t.rotation.z = R() - 0.5; qs.add(t); } const bench = box(2.6, 0.9, 0.8, mat('#6a4a2a')); bench.position.set(BX + 3.4, 0.45, -5.4); qs.add(bench); }
const WANT2 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const p = box(1.1, 1.4, 0.02, mat('#e8dcc0')); g.add(p);
  const sil = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), gl('#5a5048')); sil.position.set(0, 0.22, 0.02); g.add(sil); const sh = box(0.62, 0.32, 0.01, gl('#5a5048')); sh.position.set(0, -0.12, 0.02); g.add(sh);
  for (let k = 0; k < 3; k++) { const ln = box(0.8, 0.05, 0.01, gl('#8a7a68')); ln.position.set(0, -0.42 - k * 0.1, 0.02); g.add(ln); }
  const x = box(0.5, 0.08, 0.01, gl('#c83030')); x.position.set(0, 0.56, 0.02); g.add(x);
  g.position.set(BX + 30 - 1.5 + i * 1.5, 2.2, -5.86); g.userData.i = i; qs.add(g); WANT2.push(g); }
room(BX + 30, 8, 6, '#c8c0b0', '#6a6a70', -6);
const tDriver = tag('主人公は、凄腕のドライバー', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tDriver);
const tWanted = tag('逃げた3人は、国際指名手配に', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tWanted);

// ---------- 3段目. 丘の斜面にカラフルな家がひしめく港町（x=180）。遠くに海 → 豪華な部屋で、窓から街を見下ろす白いスーツの男と護衛 ----------
const CX = 180;
const HOUSES3 = [];
{ const sea = box(120, 0.02, 60, gl('#3a7ab0')); sea.position.set(CX, 0.01, -70); qs.add(sea);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#6a8a4a')); hill.scale.set(1.4, 0.5, 0.7); hill.position.set(CX, 0, -26); qs.add(hill);
  const cols = ['#e86a5a', '#f0c040', '#5ab0d8', '#8ad06a', '#f09060', '#d070b0', '#e8e0d0', '#60c0a0'];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 16; c++) { const w = 1.2 + R() * 0.8, h = 1.0 + R() * 0.9; const x = CX - 16 + c * 2.1 + (r % 2) * 1.0 + (R() - 0.5) * 0.5;
    const dz = -12 - r * 1.6; const hy = Math.max(0, 13 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 36) ** 2 - ((dz + 26) / 18) ** 2)));
    const hb = box(w, h, 1.2, mat(cols[(r * 5 + c * 3) % cols.length])); hb.position.set(x, hy + h / 2 - 0.3, dz); qs.add(hb); HOUSES3.push(hb);
    const win = box(0.3, 0.3, 0.02, gl('#2a2a30')); win.position.set(x, hy + h / 2 - 0.2, dz + 0.61); qs.add(win); } }
const OFFX = CX + 40;
room(OFFX, 12, 9, '#e8e0d0', '#a88a5a', -6);
const PANO3 = box(8, 3.2, 0.06, gl('#e8a868')); PANO3.position.set(OFFX, 2.4, -5.85); qs.add(PANO3);
const DOTS3 = []; for (let i = 0; i < 40; i++) { const d = box(0.24, 0.2, 0.02, gl(['#e86a5a', '#f0c040', '#5ab0d8', '#8ad06a'][i % 4])); d.position.set(OFFX - 3.6 + (i % 10) * 0.8, 1.2 + Math.floor(i / 10) * 0.35 + (i % 3) * 0.06, -5.8); qs.add(d); DOTS3.push(d); }
const BOSS3 = person({ skin: '#d8b090', hair: '#2a2018', shirt: '#f0ece4', pants: '#f0ece4' }, OFFX + 0.6, -4.2, Math.PI);
const GUARDS3 = [-1, 1].map(s => person({ skin: '#a8805a', hair: '#1a1410', shirt: '#1a1a1e', pants: '#1a1a1e' }, OFFX + s * 3.2, -3.0, Math.PI + s * 0.5));
{ const desk = box(3, 0.9, 1.2, mat('#4a2e1a')); desk.position.set(OFFX - 0.6, 0.45, -1.8); qs.add(desk); }
const tTown = tag('逃げた先は、丘に家がひしめく港町', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tTown);
const tBoss = tag('街を牛耳るのは、悪い実業家', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tBoss);

// ---------- 4段目. 倉庫（x=260）。地球儀のような丸い地図に光の線が集まり、ひとりずつ仲間が入ってくる → 札束の山とスポットライト ----------
const DX = 260;
room(DX, 14, 10, '#4a4a52', '#5a5a60', -7);
const MAP4 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 28, 20), new THREE.MeshStandardMaterial({ color: '#2a5a8a', roughness: 0.6 })); MAP4.position.set(DX, 2.6, -5.2); qs.add(MAP4);
const LAND4 = []; for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28 + R() * 0.2, 10, 8), mat('#6aa05a')); const a = R() * 6.28, b = (R() - 0.5) * 1.8; l.position.set(Math.cos(a) * Math.cos(b) * 1.0, Math.sin(b) * 1.0, Math.sin(a) * Math.cos(b) * 1.0); l.scale.set(1, 1, 0.3); l.lookAt(0, 0, 0); MAP4.add(l); LAND4.push(l); }
const CREW4 = PALS.map((o, i) => person(o, DX - 4.2 + i * 1.4, -1.6 + (i % 2) * 0.5, Math.PI));
const HERO4 = person(HERO, DX + 0.2, -3.8, 0);
const CASHX = DX + 34;
room(CASHX, 10, 8, '#2a2a30', '#3a3a40', -6);
const CASH4 = []; for (let i = 0; i < 60; i++) { const b = box(0.5, 0.14, 0.24, mat(i % 3 ? '#5a8a4a' : '#6a9a5a')); const lv = Math.floor(i / 15); b.position.set(CASHX - 1.1 + (i % 5) * 0.55, 0.1 + lv * 0.15, -3.4 + (Math.floor(i / 5) % 3) * 0.28); b.rotation.y = (R() - 0.5) * 0.2; qs.add(b); CASH4.push(b); }
const SPOT4 = new THREE.SpotLight('#fff0c8', 60, 12, 0.5, 0.4, 1.2); SPOT4.position.set(CASHX, 5, -3); SPOT4.target.position.set(CASHX, 0, -3.2); qs.add(SPOT4); qs.add(SPOT4.target);
const N100 = tag('1億ドル', { size: 90, w: 420, h: 160, bg: '#e6b450', color: '#14161c', sx: 1.3 }); qs.add(N100);
const tTeam = tag('昔の仲間を、世界中から呼び集める', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tTeam);
const tMoney = tag('狙うのは、悪党の隠し金1億ドル', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tMoney);

// ---------- 5段目. 映画館（x=340）。暗い客席とスクリーンの光、金色の 2011 → 5台の車が並ぶスタートライン、5台目にライト ----------
const EX = 340;
{ const fl = box(14, 0.04, 12, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const scr = box(8, 4, 0.1, gl('#e8d0b0')); scr.position.set(EX, 3, -7.8); scr.name = 'scr5'; qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const st = box(0.7, 0.9, 0.6, mat('#8a2a2a')); st.position.set(EX - 3 + c * 1.0, 0.45 + r * 0.25, -2 + r * 1.1); qs.add(st); } }
const SCR5 = qs.getObjectByName('scr5');
const N11 = tag('2011', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N11);
const LINEX = EX + 34;
{ const g = box(30, 0.04, 30, mat('#2a2a30')); g.position.set(LINEX, 0.02, -8); qs.add(g); for (let i = 0; i < 10; i++) { const c = box(0.6, 0.03, 0.6, gl(i % 2 ? '#f0f0f0' : '#1a1a1a')); c.position.set(LINEX - 5.4 + i * 1.2, 0.05, -2.6); qs.add(c); } }
const LINE5 = ['#3a5ab0', '#c83030', '#2a2a2e', '#d8a020', '#e8e8e8'].map((c, i) => { const k = car(c); k.position.set(LINEX - 4.4 + i * 2.2, 0, -5); k.rotation.y = 0; return k; });
const L5 = new THREE.SpotLight('#fff0c8', 0, 14, 0.22, 0.4, 1.2); L5.position.set(LINEX + 4.4, 7, -4.6); L5.target.position.set(LINEX + 4.4, 0, -5); qs.add(L5); qs.add(L5.target);
const N5 = tag('5', { size: 120, w: 200, h: 180, bg: '#e24050', sx: 0.9 }); qs.add(N5);
const t2011 = tag('2011年の、アメリカ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2011);
const tFive = tag('人気カーアクションの5作目', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tFive);

// ---------- 6段目. 決め手（x=420）。警察署の中、天井まで届く巨大な金庫にフックとワイヤー → 真上から見た夜の街、2台の車が金庫を引きずって走る ----------
const FX = 420;
room(FX, 12, 9, '#7a8090', '#5a5e66', -6);
const VAULT6 = new THREE.Group(); { const v = box(2.6, 3.0, 2.0, mat('#7a7e86')); v.position.y = 1.5; VAULT6.add(v); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 24), mat('#a8acb4')); d.rotation.x = Math.PI / 2; d.position.set(0, 1.6, 1.02); VAULT6.add(d);
  for (let i = 0; i < 4; i++) { const sp = box(0.1, 0.9, 0.06, mat('#5a5e66')); sp.position.set(0, 1.6, 1.08); sp.rotation.z = i * Math.PI / 4; VAULT6.add(sp); } }
VAULT6.position.set(FX, 0, -3.4); qs.add(VAULT6);
const HOOK6 = []; for (const s of [-1, 1]) { const w = box(0.05, 0.05, 5, mat('#b8b8b8')); w.position.set(FX + s * 0.8, 0.6, 0.2); qs.add(w); HOOK6.push(w); }
const BEAM6 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4, 6), gl('#ffd060')); qs.add(BEAM6);
const CITYX = FX + 40;
{ const g = box(80, 0.04, 80, mat('#1e2028')); g.position.set(CITYX, 0.01, -20); qs.add(g);
  for (const z of [-2, -30]) { const r = box(80, 0.02, 7, mat('#34363e')); r.position.set(CITYX, 0.03, z); qs.add(r); }
  for (let i = 0; i < 26; i++) { const h = 3 + R() * 8; const b = box(5, h, 5, mat(['#3a3e4a', '#2e323e', '#464a56'][i % 3])); b.position.set(CITYX - 34 + (i % 13) * 6, h / 2, i < 13 ? -9 : 6); qs.add(b);
    const roof = box(5.02, 0.05, 5.02, gl(['#5a6070', '#4a5060'][i % 2])); roof.position.set(b.position.x, h + 0.03, b.position.z); qs.add(roof); } }
const RUN6 = [car('#2a2a2e'), car('#2a2a2e')]; const BOX6 = box(2.4, 2.6, 2.0, mat('#7a7e86')); qs.add(BOX6);
const CAB6 = [0, 1].map(() => { const c = box(0.08, 0.08, 1, gl('#d8d8d8')); qs.add(c); return c; });
const SPARK6 = []; for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 4, 3), gl(i % 2 ? '#ffd060' : '#ff8a30')); s.userData = { p: R(), x: (R() - 0.5) * 2 }; qs.add(s); SPARK6.push(s); }
const POL6 = [0, 1, 2].map(() => { const c = car('#e8e8ec'); const lt = box(0.8, 0.12, 0.3, gl('#3060ff')); lt.position.y = 1.35; lt.name = 'lt'; c.add(lt); return c; });
const tVault = tag('警察署の巨大金庫を、まるごと盗む', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tVault);
const tDrag = tag('2台の車で金庫を引きずり、街を爆走', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tDrag);

// ---------- shots ----------
const ALL = [tBus, tGone, tDriver, tWanted, tTown, tBoss, tTeam, tMoney, t2011, tFive, tVault, tDrag, Q1, N100, N11, N5];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotBus(t, quiz = 0) { // 1段目 0〜9：護送バスを、数台の車が取り囲む。バスは横転。囚人がひとり消えた（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.6; qs.background.set('#e8c898'); qs.fog.color.set('#e8c898'); qs.fog.near = 30; qs.fog.far = 120;
  const k = quiz ? 3.2 : t;
  const door = BUS1.getObjectByName('door');
  if (k < 4.4) { const z = 4 - k * 3.0; BUS1.position.set(AX, 0, z); BUS1.rotation.set(0, 0, 0); door.position.z = 3.6; door.rotation.y = 0;
    CARS1.forEach((c, i) => { const close = ease(clamp((k - 0.2 - i * 0.3) / 1.6)); const side = [-1, 1, -1][i]; c.position.set(AX + side * lerp(4.2, 2.5, close), 0, z + [1.5, -0.5, -3.5][i] - lerp(2.5, 0, close)); c.rotation.y = Math.PI; });
    DUST1.forEach(d => d.visible = false);
    if (k > 3.2) { const f = ease(clamp((k - 3.2) / 1.2)); BUS1.rotation.z = -f * 1.2; BUS1.position.x = AX + f * 0.8; }
    const u = ease(clamp(k / 4.4)); look(AX + lerp(10, 9, u), lerp(7.5, 6.8, u), z + lerp(13, 11.5, u), AX, 0.8, z - 1.0, 56);
    pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; const z = 4 - 4.4 * 3.0; BUS1.position.set(AX + 1.2, 0.2, z); BUS1.rotation.z = -Math.PI / 2;
    door.rotation.y = 0; door.position.z = 3.6 + Math.min(c, 1) * 0.9;
    CARS1.forEach((cr, i) => { cr.position.set(AX - 5 - i * 3 - c * 4, 0, z + 12 + i * 2 + c * 3); cr.rotation.y = 0.2; });
    DUST1.forEach(d => { d.visible = true; const u = (c * 0.15 + d.userData.p) % 1; d.position.set(AX + 1.2 + d.userData.x * (0.6 + u), 0.5 + d.userData.y + u * 1.5, z + d.userData.z); d.material.opacity = 0.35 * (1 - u * 0.7); });
    const v = ease(clamp(c / 4.6)); look(AX + lerp(10, 9, v), lerp(4.6, 4.2, v), z + lerp(11, 9.5, v), AX + 1.2, 0.8, z + 1.0, 56);
    pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(1); }
  pin(tBus, 1.05); pin(tGone, 1.05);
  if (!quiz) { tBus.userData.pop((t - 1.4) / 0.35); if (t > 4.4) tBus.visible = false; tGone.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotGarage(t) { // 2段目 9〜17：主人公は、凄腕のドライバー。逃げた3人は、国際指名手配に
  base(); lift(0); DUST1.forEach(d => d.visible = false);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.5, '#08090c');
    HERO2.visible = true; HERO2.userData.arms.forEach(a => a.rotation.x = -1.2 - Math.sin(t * 4) * 0.08); HERO2.userData.head.rotation.y = Math.sin(t * 0.8) * 0.15;
    const u = ease(t / 4.3); look(BX + lerp(2.6, 2.2, u), lerp(1.9, 1.8, u), lerp(1.8, 1.2, u), BX - 1.3, 1.2, -2.6, 54); }
  else { const c = t - 4.3; S.aim(BX + 30, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.8; HERO2.visible = false;
    WANT2.forEach(g => { const k = ease(clamp((c - 0.2 - g.userData.i * 0.45) / 0.3)); g.scale.setScalar(0.01 + k); g.rotation.z = (g.userData.i - 1) * 0.06; });
    const v = ease(clamp(c / 3.7)); look(BX + 30 + lerp(0.3, 0.1, v), lerp(2.2, 2.2, v), lerp(0.4, -0.6, v), BX + 30, 2.1, -5.8, 56); }
  pin(tDriver, 1.05); pin(tWanted, 1.05);
  tDriver.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDriver.visible = false; tWanted.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25：逃げた先は、丘に家がひしめく港町。街を牛耳るのは、悪い実業家
  base(); lift(0); WANT2.forEach(g => g.scale.setScalar(1));
  if (t < 4.3) { S.aim(CX, -18); S.hemi.intensity = 1.3; S.key.intensity = 1.6; qs.background.set('#8ac8f0'); qs.fog.color.set('#8ac8f0'); qs.fog.near = 40; qs.fog.far = 140;
    const u = ease(t / 4.3); look(CX + lerp(-6, 4, u), lerp(9, 10, u), lerp(14, 12, u), CX, 6, -20, 56); }
  else { const c = t - 4.3; S.aim(OFFX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
    BOSS3.userData.arms[1].rotation.x = -0.4; BOSS3.userData.head.rotation.y = Math.sin(c * 0.7) * 0.2;
    const v = ease(clamp(c / 3.7)); look(OFFX + lerp(1.6, 1.2, v), lerp(2.0, 1.9, v), lerp(2.6, 1.8, v), OFFX + 0.2, 1.7, -4.8, 56); }
  pin(tTown, 1.05); pin(tBoss, 1.05);
  tTown.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTown.visible = false; tBoss.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTeam(t) { // 4段目 25〜33：昔の仲間を、世界中から呼び集める。狙うのは、悪党の隠し金1億ドル
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.9; S.darken(0.3, '#0a0b10');
    MAP4.rotation.y = t * 0.6;
    CREW4.forEach((p, i) => { const k = ease(clamp((t - 0.3 - i * 0.42) / 0.6)); p.visible = k > 0; p.position.z = lerp(4, -1.6 + (i % 2) * 0.5, k); p.rotation.y = Math.PI; poseWalk(p, t * 6 + i, k < 1 ? 0.8 : 0); });
    HERO4.userData.arms[0].rotation.x = -0.8;
    const u = ease(t / 4.3); look(DX + lerp(0.6, 0.3, u), lerp(3.0, 2.8, u), lerp(5.4, 4.6, u), DX, 1.6, -3.0, 58); }
  else { const c = t - 4.3; S.aim(CASHX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.8, '#040406');
    CASH4.forEach((b, i) => { b.visible = i < 10 + c * 22; });
    N100.position.set(CASHX, 1.05, -3.0); N100.userData.pop((c - 1.2) / 0.3);
    const v = ease(clamp(c / 3.7)); look(CASHX + lerp(0.4, 0.2, v), lerp(1.7, 1.6, v), lerp(1.8, 1.0, v), CASHX, 0.55, -3.2, 56); }
  pin(tTeam, 1.05); pin(tMoney, 1.05);
  tTeam.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTeam.visible = false; tMoney.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2011年の、アメリカ映画。人気カーアクションの5作目
  base(); lift(0); CASH4.forEach(b => b.visible = true); CREW4.forEach(p => p.visible = true);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#04040a');
    SCR5.material.color.setHSL(0.06 + Math.sin(t) * 0.02, 0.5, 0.65 + Math.sin(t * 3) * 0.05);
    N11.position.set(EX, 3.0, -7.4); N11.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.3, u), lerp(2.6, 1.6, u), EX, 2.4, -7.6, 58); }
  else { const c = t - 4.3; S.aim(LINEX, -5); S.hemi.intensity = c > 1.2 ? 0.35 : 0.6; S.key.intensity = c > 1.2 ? 0.2 : 0.5; S.darken(0.6, '#06070c');
    L5.intensity = c > 1.2 ? 120 : 0;
    N5.position.set(LINEX + 4.4, 2.5, -5); N5.userData.pop((c - 1.3) / 0.3);
    const v = ease(clamp(c / 4.7)); look(LINEX + lerp(2.0, 2.6, v), lerp(3.4, 3.2, v), lerp(6.0, 5.2, v), LINEX + 2.8, 1.3, -5, 58); }
  pin(t2011, 1.05); pin(tFive, 1.05);
  t2011.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2011.visible = false; tFive.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotVault(t) { // 6段目 42〜49（決め手）：警察署の巨大金庫を、まるごと盗む。2台の車で金庫を引きずり、街を爆走
  base(); lift(0);
  const late = t > 3.3;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.7;
    const h = ease(clamp(t / 1.6)); HOOK6.forEach((w, i) => { w.scale.z = 0.2 + h * 0.8; w.position.set(FX + (i ? 0.8 : -0.8), 0.6, -2.4 + 2.5 * (0.2 + h * 0.8)); });
    BEAM6.visible = t > 1.8; BEAM6.position.set(FX, 3.2, -2.3); BEAM6.rotation.z = Math.PI / 2; BEAM6.scale.y = 0.9;
    const u = ease(t / 3.3); look(FX + lerp(3.4, 2.8, u), lerp(1.6, 1.8, u), lerp(3.2, 2.4, u), FX, 1.7, -3.4, 58); }
  else { const c = t - 3.3; S.aim(CITYX, -2); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.75, '#05060a');
    const x = CITYX - 16 + c * 8;
    RUN6.forEach((r, i) => { r.position.set(x + 6, 0, -2 + (i ? 1.4 : -1.4)); r.rotation.y = Math.PI / 2; });
    BOX6.position.set(x, 1.3, -2); BOX6.rotation.y = Math.sin(c * 3) * 0.25;
    CAB6.forEach((cb, i) => { cb.position.set(x + 2.9, 0.6, -2 + (i ? 0.7 : -0.7)); cb.scale.z = 1; cb.rotation.y = Math.PI / 2 + (i ? -0.25 : 0.25); cb.scale.set(1, 1, 3.6); });
    SPARK6.forEach(s => { const u = (c * 1.6 + s.userData.p) % 1; s.position.set(x - 1.2 - u * 2.4, 0.1 + Math.sin(u * 3) * 0.4, -2 + s.userData.x); });
    POL6.forEach((p, i) => { p.position.set(x - 7 - i * 4, 0, -2 + (i - 1) * 1.8); p.rotation.y = Math.PI / 2; p.getObjectByName('lt').material.color.set(Math.sin(c * 14 + i) > 0 ? '#3060ff' : '#ff3040'); });
    look(x + 1.5, 26, -1.6, x + 1.5, 0, -2.2, 52); }
  pin(tVault, 1.05); pin(tDrag, 1.05);
  if (!late) tVault.userData.pop((t - 0.3) / 0.35); else tDrag.userData.pop((t - 3.4) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（荒野のバスに戻る）
  shotBus(3.2, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBus(t, 0) },
  { a: 9, b: 17, f: shotGarage },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotTeam },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotVault },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.4, 4.6, '護送バスを、<br>数台の車が取り囲む。'],
  [4.6, 9.0, 'バスは横転。<br>囚人がひとり消えた。'],
  [9.2, 13.2, '主人公は、<br>凄腕のドライバー。'],
  [13.2, 17.0, '逃げた3人は、<br>国際指名手配に。'],
  [17.2, 21.0, '逃げた先は、<br>丘に家がひしめく港町。'],
  [21.0, 25.0, '街を牛耳るのは、<br>悪い実業家。'],
  [25.2, 29.0, '昔の仲間を、<br>世界中から呼び集める。'],
  [29.0, 33.0, '狙うのは、<br>悪党の隠し金1億ドル。'],
  [33.2, 37.4, '2011年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気カーアクションの、<br>5作目。'],
  [42.2, 45.6, '警察署の巨大金庫を、<br>まるごと盗む。'],
  [45.6, 49.0, '2台の車で金庫を引きずり、<br>街を爆走。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ワイルド・スピード MEGA MAX。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q237', v2: true, answer: 'ワイルド・スピード MEGA MAX',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 23710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 3.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 30.6, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.4], [0.3, 'whoosh'], [3.4, 'poof', 0.7], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.6, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [30.6, 'meter', 0.4], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.8, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ワイルド・スピード MEGA MAX': 'ワイルドスピード メガマックス', '護送バス': 'ごそうバス', '数台の車': 'すうだいのくるま', '取り囲む': 'とりかこむ', '横転': 'おうてん', '囚人': 'しゅうじん', '消えた': 'きえた', '主人公': 'しゅじんこう', '凄腕': 'すごうで', '逃げた3人': 'にげたさんにん', '国際指名手配': 'こくさいしめいてはい', '逃げた先': 'にげたさき', '丘に家がひしめく港町': 'おかにいえがひしめくみなとまち', '街を牛耳る': 'まちをぎゅうじる', '悪い実業家': 'わるいじつぎょうか', '昔の仲間': 'むかしのなかま', '世界中': 'せかいじゅう', '呼び集める': 'よびあつめる', '狙う': 'ねらう', '悪党の隠し金': 'あくとうのかくしがね', '1億ドル': 'いちおくドル', '2011年': 'にせんじゅういちねん', 'アメリカ映画': 'アメリカえいが', '人気': 'にんき', '5作目': 'ごさくめ', '警察署': 'けいさつしょ', '巨大金庫': 'きょだいきんこ', '盗む': 'ぬすむ', '2台の車': 'にだいのくるま', '引きずり': 'ひきずり', '街を爆走': 'まちをばくそう', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n護送バスを、数台の車が取り囲む。バスは横転。囚人がひとり消えた。主人公は、凄腕のドライバー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ワイルド・スピード<br>MEGA MAX', info: 'Netflix・U-NEXT｜映画・130分', answerSize: 104 });
