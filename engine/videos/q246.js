import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #246 インディ・ジョーンズ／最後の聖戦（映画・アメリカ・1989年／日本公開1989年7月8日・127分。Prime Video・Hulu・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/indeiziyonzu-zui-hou-nosheng-zhan（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/34707（Hulu ほか見放題）で2026/12/16確認。
//   Filmarks 3.8・レビュー58,980件 filmarks.com/movies/34707（上映日 1989年07月08日・127分））
// 確かめた事実（2026/12/16）：
//   ・ja.wikipedia.org インディ・ジョーンズ/最後の聖戦：1989年公開のアメリカ合衆国の映画。製作総指揮ジョージ・ルーカス、監督スティーヴン・スピルバーグ。
//     出演ハリソン・フォード、ショーン・コネリーら。考古学者が父親と共に、ナチス・ドイツ軍との争奪戦を繰り広げながら聖杯を探す。「インディ・ジョーンズ」シリーズの第3作。
//     1912年、ボーイスカウトの活動で荒野を訪れた少年時代の主人公は、洞窟で盗掘団が十字架を発掘したところを目撃し、隙を見て奪い取って逃げる。
//     （少年は逃亡中にライオンの檻でムチを使い、盗掘団のリーダーから帽子を贈られる）
//     1938年、嵐の船上で大立ち回りの末に十字架を取り返した冒険家にして考古学教授。聖杯を探していた調査隊の隊長（父）が行方不明に。
//     父の聖杯手帳。かつて教会だった図書館の地下で十字軍の騎士の墓所を見つけ、聖杯捜しの鍵となる石板が完全な形で刻まれた楯を発見。
//     父とは確執がある（家庭を顧みず聖杯探索にのめり込んでいた父）。父の役はショーン・コネリー
// 構成（ヒント6段）：1 荒野の洞窟で、少年が見たのは盗掘・少年はお宝を奪って、必死に逃げる → 2 主人公は、大学で教える考古学の先生・でも本当は、世界をめぐる冒険家
//   → 3 古い図書館の床の下に、騎士の墓・盾に刻まれていたのは、お宝のありかの手がかり → 4 行方不明になったのは、仲の悪い父親・父がさがしていたのは、伝説の聖なる杯
//   → 5 1989年の、アメリカの冒険映画・人気冒険シリーズの、3作目 → 6 決め手：帽子とムチがトレードマークの考古学者・父親役は、ショーン・コネリー
// 結末・聖杯の行方・裏切り者は言わない。人物・街・城の名前は字幕・札・小物に出さない（本・地図・黒板は文字なし）。敵の軍隊の旗や紋章は出さない。
//   俳優の顔・ポスター・ロゴ・テーマ曲・有名な場面の構図（転がる大岩・崖の見えない橋・戦車の上の格闘・飛行船）は使わない。人と遺跡は汎用の3D
const S = quizStage({ bg: '#1e1a18', floor: '#3a3028', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(24610);

const BOY = { skin: '#f0c8a8', hair: '#7a5a3a', shirt: '#b8a070', pants: '#7a6a4a', scale: 0.62 };
const ROBBER = { skin: '#d8a880', hair: '#2a2018', shirt: '#6a5a4a', pants: '#4a3e30' };
const PROF = { skin: '#e8c0a0', hair: '#5a3e28', shirt: '#7a6a52', pants: '#5a4a3a', tie: true };
const INDY = { skin: '#e8c0a0', hair: '#5a3e28', shirt: '#c8b890', pants: '#7a6448' };
const STU = ['#5a6a8a', '#8a5a5a', '#6a8a6a', '#8a7a5a', '#6a5a8a'];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const GOLDM = new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.8, roughness: 0.3, emissive: '#3a2a08' });
function cross() { const g = new THREE.Group(); const v = box(0.06, 0.34, 0.04, GOLDM); g.add(v); const h = box(0.22, 0.06, 0.04, GOLDM); h.position.y = 0.06; g.add(h); return g; }
function fedora(c = '#6a4a2a') { const g = new THREE.Group(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 20), mat(c)); g.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.2, 18), mat(c)); cr.position.y = 0.1; g.add(cr); const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 18), mat('#2a1a10')); bd.position.y = 0.03; g.add(bd); return g; }
function rocks(cx, cz, n, spread, col = '#b8784a') { for (let i = 0; i < n; i++) { const h = 2 + R() * 6; const r = box(2 + R() * 3, h, 2 + R() * 3, mat(col)); r.position.set(cx + (R() - 0.5) * spread, h / 2, cz - R() * 8); r.rotation.y = R(); qs.add(r); } }

// ---------- 1段目. 夕方の荒野の洞窟（x=20）。ランプの下で男たちが掘る。岩かげからのぞく少年 → 金の十字架をかかえて荒野を走る少年、追う男たち ----------
const AX = 20;
{ const g = box(40, 0.04, 30, mat('#c89a6a')); g.position.set(AX, 0.02, -8); qs.add(g); rocks(AX, -12, 8, 26);
  const cave = box(10, 6, 6, mat('#9a6a44')); cave.position.set(AX, 3, -9); qs.add(cave); const mouth = box(4, 3.2, 0.1, mat('#1a120c')); mouth.position.set(AX - 0.6, 1.6, -5.94); qs.add(mouth); }
const ROCK1 = box(1.0, 1.05, 1.6, mat('#a8704a')); ROCK1.position.set(AX + 1.5, 0.52, -4.4); qs.add(ROCK1);
const DIG1 = [person(ROBBER, AX - 1.4, -5.4, 0.3), person({ ...ROBBER, shirt: '#8a6a4a' }, AX + 0.2, -5.6, -0.2)];
const LAMP1 = new THREE.PointLight('#ffb060', 3, 7); LAMP1.position.set(AX - 0.6, 1.6, -4.6); qs.add(LAMP1);
const LMP1 = box(0.16, 0.22, 0.16, gl('#ffd080')); LMP1.position.set(AX - 0.6, 0.15, -4.8); qs.add(LMP1);
const BOY1 = person(BOY, AX + 2.15, -4.4, -Math.PI / 2 - 0.2);
const CROSS1 = cross(); qs.add(CROSS1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const RNX = AX + 30;
{ const g = box(40, 0.04, 30, mat('#d0a070')); g.position.set(RNX, 0.02, -8); qs.add(g); rocks(RNX, -16, 10, 30, '#c08050'); }
const BOY1B = person(BOY, RNX, -4, 0);
const CROSS1B = cross(); qs.add(CROSS1B);
const CHASE1 = [person(ROBBER, RNX - 1, -9, 0), person({ ...ROBBER, shirt: '#8a6a4a' }, RNX + 1.2, -10, 0)];
const DUST1 = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), gl('#e8c8a0', 0.6)); d.userData.s = [R(), R()]; qs.add(d); DUST1.push(d); }
const tCave = tag('荒野の洞窟で、少年が見たのは盗掘', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCave);
const tRun = tag('少年はお宝を奪って、必死に逃げる', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRun);

// ---------- 2段目. 大学の階段教室（x=100）。黒板の前で、蝶ネクタイの先生が話す → 嵐の夜の船の上で、男が荒くれと取っ組み合う ----------
const BX = 100;
room(BX, 12, 10, '#d8ccb4', '#8a6a4a', -6);
{ const bb = box(5, 2, 0.06, mat('#2a3a2e')); bb.position.set(BX, 2.4, -5.85); qs.add(bb);
  for (let i = 0; i < 5; i++) { const l = box(0.8 + R() * 1.6, 0.05, 0.01, gl('#e8e8e0')); l.position.set(BX - 1.5 + R() * 2.4, 2.0 + i * 0.3, -5.8); qs.add(l); }
  const pyr = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.5, 4), mat('#e8e8e0')); pyr.position.set(BX + 1.6, 2.6, -5.8); pyr.scale.z = 0.05; qs.add(pyr);
  const desk = box(2, 0.9, 0.7, mat('#6a4a30')); desk.position.set(BX + 1.6, 0.45, -4.4); qs.add(desk);
  for (let r = 0; r < 3; r++) { const st = box(10, 0.4 + r * 0.4, 1.4, mat('#a8885e')); st.position.set(BX, (0.4 + r * 0.4) / 2, -1.6 + r * 1.4); qs.add(st); } }
const PROF2 = person(PROF, BX - 0.6, -4.6, 0.2);
const BOOK2 = box(0.3, 0.06, 0.24, mat('#6a2a2a')); qs.add(BOOK2);
const STUD2 = []; for (let r = 1; r < 3; r++) for (let c = 0; c < 5; c++) { const p = person({ skin: '#f0c8a8', hair: ['#2a2018', '#7a5a3a', '#c8a060'][(r + c) % 3], shirt: STU[(r * 2 + c) % 5], pants: '#3a3a40', long: (r + c) % 2 === 0 }, BX - 3.6 + c * 1.8, -1.6 + r * 1.4, Math.PI, 0.4 + r * 0.4); sit(p, 0.4 + r * 0.4 - 0.38); STUD2.push(p); }
const SHX = BX + 30;
const SEA2 = box(40, 0.05, 30, mat('#1a2a3a')); SEA2.position.set(SHX, 0.0, -8); qs.add(SEA2);
const SHIP2 = new THREE.Group(); { const hull = box(5, 1.2, 12, mat('#4a3a30')); hull.position.y = 0.6; SHIP2.add(hull); const dk = box(4.6, 0.1, 11.6, mat('#8a6a4a')); dk.position.y = 1.25; SHIP2.add(dk);
  const mast = box(0.2, 7, 0.2, mat('#6a4a30')); mast.position.set(0, 4.5, -2); SHIP2.add(mast); for (let i = 0; i < 4; i++) { const c = box(1.0, 0.7, 0.7, mat('#7a5a3a')); c.position.set(-1.6 + (i % 2) * 3.2, 1.65, 1 + Math.floor(i / 2) * 1.4); SHIP2.add(c); } }
SHIP2.position.set(SHX, 0, -6); qs.add(SHIP2);
const INDY2 = person(INDY, SHX - 0.4, -6, 0.9, 1.3);
const FOE2 = person({ skin: '#d8a880', hair: '#1a1410', shirt: '#2a3a4a', pants: '#2a2a30' }, SHX + 0.4, -5.8, -2.2, 1.3);
const HAT2 = fedora(); qs.add(HAT2);
const RAIN2 = []; for (let i = 0; i < 100; i++) { const d = box(0.015, 0.5, 0.015, gl('#a8c0e0', 0.5)); d.castShadow = false; d.userData.s = [R(), R(), R()]; qs.add(d); RAIN2.push(d); }
const WAVE2 = []; for (let i = 0; i < 8; i++) { const w = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 6), mat('#2a4a5a')); w.scale.y = 0.3; w.position.set(SHX - 8 + i * 2.4, 0, -1 - (i % 2) * 2); qs.add(w); WAVE2.push(w); }
const tProf = tag('主人公は、大学で教える考古学の先生', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tProf);
const tAdv = tag('でも本当は、世界をめぐる冒険家', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tAdv);

// ---------- 3段目. 天井の高い古い図書館（x=180）。床の石をこじあける男 → 地下の暗い墓所、ろうそくの光に、騎士の棺と古い盾 ----------
const CX = 180;
room(CX, 12, 10, '#c8b898', '#8a7a62', -6);
{ for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const sh = box(0.6, 4.6, 2.4, mat('#5a3e28')); sh.position.set(CX + s * 5.4, 2.3, -4.6 + i * 2.8); qs.add(sh);
      for (let r = 0; r < 6; r++) { const b = box(0.06, 0.5, 2.2, mat(['#7a2a2a', '#2a4a6a', '#6a5a2a', '#3a5a3a'][(i + r) % 4])); b.position.set(CX + s * 5.08, 0.5 + r * 0.7, -4.6 + i * 2.8); qs.add(b); } }
  for (const x of [-2.4, 2.4]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 5, 12), mat('#d8ccb0')); col.position.set(CX + x, 2.5, -3.4); qs.add(col); }
  const win = box(1.6, 2.6, 0.04, gl('#f8e8b8')); win.position.set(CX, 3.0, -5.88); qs.add(win);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const t = box(0.95, 0.03, 0.95, mat((i + j) % 2 ? '#b8a888' : '#a89878')); t.position.set(CX - 2.5 + i, 0.06, -3.5 + j); qs.add(t); } }
const SLAB3 = box(0.95, 0.12, 0.95, mat('#a89878')); qs.add(SLAB3);
const HOLE3 = box(0.9, 0.02, 0.9, gl('#060404')); HOLE3.position.set(CX + 0.5, 0.075, -1.5); qs.add(HOLE3);
const INDY3 = person(PROF, CX + 0.9, -1.2, -1.2);
const TMX = CX + 30;
room(TMX, 9, 8, '#3a3026', '#2a2420', -6);
{ for (let i = 0; i < 5; i++) { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat('#d8d0b8')); sk.position.set(TMX - 3.6 + i * 0.3, 0.14, -5.4 + (i % 2) * 0.2); qs.add(sk); }
  const cof = box(1.2, 0.8, 2.6, mat('#7a6a58')); cof.position.set(TMX, 0.4, -3.6); qs.add(cof); const lid = box(1.3, 0.14, 2.7, mat('#8a7a66')); lid.position.set(TMX, 0.87, -3.6); qs.add(lid);
  const ef = box(0.5, 0.1, 1.8, mat('#9a8a74')); ef.position.set(TMX, 0.98, -3.6); qs.add(ef); }
const SHIELD3 = new THREE.Group(); { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 6), mat('#8a7a5a')); sh.rotation.x = Math.PI / 2; sh.scale.set(1, 1, 1.3); SHIELD3.add(sh);
  for (let i = 0; i < 7; i++) { const l = box(0.04 + R() * 0.06, 0.04, 0.02, mat('#4a3a2a')); l.position.set(-0.3 + R() * 0.6, -0.4 + i * 0.12, 0.05); SHIELD3.add(l); } }
SHIELD3.position.set(TMX, 1.6, -5.8); qs.add(SHIELD3);
const CANDLE3 = [-1.4, 1.4].map(x => { const c = box(0.1, 0.4, 0.1, mat('#e8e0c8')); c.position.set(TMX + x, 0.2, -4.8); qs.add(c); const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl('#ffc060')); f.position.set(TMX + x, 0.46, -4.8); qs.add(f); return f; });
const L3 = new THREE.PointLight('#ffb060', 3, 7); L3.position.set(TMX, 1.8, -3.2); qs.add(L3);
const tLib = tag('古い図書館の床の下に、騎士の墓', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tLib);
const tShield = tag('盾に刻まれていたのは、お宝のありかの手がかり', { size: 30, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tShield);

// ---------- 4段目. 荒らされた書斎（x=260）。散らばる紙と、空っぽの椅子と、開いた手帳 → 暗やみの台の上で、光る素朴な杯 ----------
const DX = 260;
room(DX, 9, 8, '#a89070', '#6a5040', -5);
{ const desk = box(2.4, 0.9, 1.0, mat('#5a3e28')); desk.position.set(DX, 0.45, -3.6); qs.add(desk); const ch = box(0.6, 0.5, 0.6, mat('#3a2a1a')); ch.position.set(DX + 1.4, 0.25, -2.4); ch.rotation.z = 1.4; qs.add(ch);
  for (let i = 0; i < 22; i++) { const p = box(0.22, 0.005, 0.3, mat('#f0e8d0')); p.position.set(DX - 3 + R() * 6, 0.06, -4.4 + R() * 3.6); p.rotation.y = R() * 3; qs.add(p); }
  for (const s of [-1, 1]) { const sh = box(0.5, 3, 2, mat('#5a3e28')); sh.position.set(DX + s * 4.2, 1.5, -3.6); qs.add(sh); }
  const fr = box(0.5, 0.4, 0.04, mat('#c8a050')); fr.position.set(DX + 0.6, 1.0, -3.4); fr.rotation.x = -1.4; qs.add(fr); }
const NOTEB4 = new THREE.Group(); { const l = box(0.3, 0.03, 0.4, mat('#6a3a1a')); l.position.x = -0.16; l.rotation.z = 0.1; NOTEB4.add(l); const r = box(0.3, 0.03, 0.4, mat('#6a3a1a')); r.position.x = 0.16; r.rotation.z = -0.1; NOTEB4.add(r);
  for (const s of [-1, 1]) { const pg = box(0.26, 0.01, 0.36, mat('#f0e4c4')); pg.position.set(s * 0.15, 0.03, 0); NOTEB4.add(pg); for (let i = 0; i < 4; i++) { const l2 = box(0.18, 0.012, 0.01, mat('#5a4a3a')); l2.position.set(s * 0.15, 0.04, -0.12 + i * 0.07); NOTEB4.add(l2); } } }
NOTEB4.position.set(DX - 0.3, 0.92, -3.4); qs.add(NOTEB4);
const L4 = new THREE.PointLight('#ffd8a0', 1.6, 7); L4.position.set(DX, 2.2, -2.6); qs.add(L4);
const CUPX = DX + 30;
{ const ped = box(0.8, 1.1, 0.8, mat('#5a5048')); ped.position.set(CUPX, 0.55, -4); qs.add(ped); }
const CUP4 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.24, 16), mat('#9a7a52')); b.position.y = 0.3; CUP4.add(b); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 10), mat('#9a7a52')); st.position.y = 0.1; CUP4.add(st); const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.03, 16), mat('#9a7a52')); CUP4.add(ft); }
CUP4.position.set(CUPX, 1.11, -4); qs.add(CUP4);
const BEAM4 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.2, 6, 20, 1, true), gl('#fff0c0', 0.12)); BEAM4.position.set(CUPX, 4, -4); qs.add(BEAM4);
const LC4 = new THREE.PointLight('#ffe0a0', 3, 6); LC4.position.set(CUPX, 2, -3.4); qs.add(LC4);
const SPK4 = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.04), gl('#fff0b0')); s.userData.p = i / 10; qs.add(s); SPK4.push(s); }
const tDad = tag('行方不明になったのは、仲の悪い父親', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tDad);
const tCup = tag('父がさがしていたのは、伝説の聖なる杯', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tCup);

// ---------- 5段目. 夜の部屋のテレビ 1989（x=340）→ 夕焼けの荒野を、馬で駆ける3つの影 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N89 = tag('1989', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N89);
const HRX = EX + 30;
{ const g = box(60, 0.04, 30, mat('#b8804a')); g.position.set(HRX, 0.02, -8); qs.add(g); rocks(HRX, -20, 8, 40, '#8a5030'); }
const SUN5 = new THREE.Mesh(new THREE.CircleGeometry(3, 32), gl('#ffb050')); SUN5.position.set(HRX + 4, 4, -40); qs.add(SUN5);
function horse() { const g = new THREE.Group(); const b = box(0.5, 0.6, 1.5, mat('#1a120c')); b.position.y = 1.2; g.add(b); const n = box(0.3, 0.7, 0.35, mat('#1a120c')); n.position.set(0, 1.65, 0.75); n.rotation.x = 0.5; g.add(n); const h = box(0.25, 0.25, 0.5, mat('#1a120c')); h.position.set(0, 1.95, 1.0); g.add(h);
  const legs = []; for (const [x, z] of [[-0.18, 0.55], [0.18, 0.55], [-0.18, -0.55], [0.18, -0.55]]) { const l = new THREE.Group(); l.position.set(x, 0.95, z); const m = box(0.12, 0.95, 0.12, mat('#1a120c')); m.position.y = -0.47; l.add(m); g.add(l); legs.push(l); }
  const rider = box(0.4, 0.7, 0.3, mat('#1a120c')); rider.position.set(0, 1.85, -0.1); g.add(rider); const rh = box(0.26, 0.26, 0.26, mat('#1a120c')); rh.position.set(0, 2.35, -0.1); g.add(rh); const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 12), mat('#1a120c')); rb.position.set(0, 2.5, -0.1); g.add(rb);
  g.userData.legs = legs; qs.add(g); return g; }
const REELS5 = [0, 1, 2].map(i => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.25, 28), mat(i === 2 ? '#e6b450' : '#5a4a3a')); d.rotation.x = Math.PI / 2; g.add(d);
  for (let k = 0; k < 5; k++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.27, 12), mat('#2a1a10')); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(k * 1.256) * 0.55, Math.sin(k * 1.256) * 0.55, 0); g.add(h); }
  g.position.set(HRX - 3 + i * 3, 1.3, -10); qs.add(g); return g; });
const N3 = tag('3', { size: 110, w: 200, h: 170, bg: '#e24050', sx: 0.75 }); qs.add(N3);
const t1989 = tag('1989年の、アメリカの冒険映画', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(t1989);
const t3rd = tag('人気冒険シリーズの、3作目', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(t3rd);

// ---------- 6段目. 決め手（x=420）。壁にかかった、つばの広い帽子と、巻いたムチ → 書斎の机で、メガネに白いひげの父と、息子が並ぶ ----------
const FX = 420;
room(FX, 8, 6, '#8a7458', '#5a4430', -4);
const HAT6 = fedora(); HAT6.position.set(FX - 0.5, 2.2, -3.75); HAT6.rotation.x = Math.PI / 2; qs.add(HAT6);
const PEG6 = box(0.06, 0.06, 0.3, mat('#3a2a1a')); PEG6.position.set(FX - 0.5, 2.2, -3.8); qs.add(PEG6);
const WHIP6 = new THREE.Group(); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.28 - i * 0.03, 0.025, 8, 24), mat('#3a2414')); r.position.z = i * 0.02; WHIP6.add(r); } { const hd = box(0.06, 0.4, 0.06, mat('#2a1a0c')); hd.position.set(0.3, -0.25, 0.05); hd.rotation.z = 0.5; WHIP6.add(hd); }
WHIP6.position.set(FX + 0.6, 1.9, -3.82); qs.add(WHIP6);
const SP6 = new THREE.SpotLight('#ffe0b0', 0, 8, 0.5, 0.5, 1); SP6.position.set(FX, 4.5, -1); SP6.target.position.set(FX, 2, -3.8); qs.add(SP6); qs.add(SP6.target);
const STX = FX + 30;
room(STX, 9, 7, '#a89070', '#6a5040', -5);
{ const desk = box(2.6, 0.9, 1.0, mat('#5a3e28')); desk.position.set(STX, 0.45, -3.8); qs.add(desk); const lamp = box(0.3, 0.4, 0.3, gl('#ffd890')); lamp.position.set(STX + 1.0, 1.1, -3.8); qs.add(lamp);
  for (const s of [-1, 1]) { const sh = box(0.5, 3, 2, mat('#5a3e28')); sh.position.set(STX + s * 4.2, 1.5, -3.6); qs.add(sh); } }
const FATHER6 = person({ skin: '#e8c4a8', hair: '#e8e4dc', shirt: '#6a6a5a', pants: '#4a4a40', tie: true }, STX - 0.5, -3.0, 0.2);
{ const bd = box(0.36, 0.2, 0.06, mat('#e8e4dc')); bd.position.set(0, 0.08, 0.2); FATHER6.userData.head.add(bd); for (const s of [-1, 1]) { const gls = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12), mat('#2a2a2a')); gls.position.set(s * 0.085, 0.27, 0.21); FATHER6.userData.head.add(gls); } }
const SON6 = person(INDY, STX + 0.5, -3.0, -0.2);
const HAT6B = fedora(); qs.add(HAT6B);
const L6 = new THREE.PointLight('#ffd8a0', 1.4, 7); L6.position.set(STX + 1.4, 3.0, -1.4); qs.add(L6);
const tTrade = tag('帽子とムチがトレードマークの考古学者', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tTrade);
const tSean = tag('父親役は、ショーン・コネリー', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tSean);

// ---------- shots ----------
const ALL = [tCave, tRun, tProf, tAdv, tLib, tShield, tDad, tCup, t1989, t3rd, tTrade, tSean, Q1, N89, N3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP6.intensity = 0; }
function hold(p, obj, arm = 1, off = [0, -0.62, 0.12]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }
function wearHat(p, h) { p.updateMatrixWorld(); const hd = p.userData.head; hd.updateMatrixWorld(); h.position.copy(new THREE.Vector3(0, 0.55, 0).applyMatrix4(hd.matrixWorld)); h.quaternion.copy(hd.getWorldQuaternion(new THREE.Quaternion())); }

function shotCave(t, quiz = 0) { // 1段目 0〜9：荒野の洞窟で、少年が見たのは盗掘。少年はお宝を奪って、必死に逃げる（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.6) { S.aim(AX, -5); S.hemi.intensity = 0.8; S.key.intensity = 0.9; qs.background.set('#e8a870'); qs.fog.color.set('#e8a870');
    DIG1.forEach((p, i) => { const s = Math.sin(k * 4 + i * 2); p.userData.arms.forEach(a => a.rotation.x = -0.6 - s * 0.6); p.rotation.x = 0.2; });
    const up = ease(clamp((k - 1.6) / 1.0)); DIG1[1].userData.arms.forEach(a => a.rotation.x = -0.6 - up * 1.6); hold(DIG1[1], CROSS1, 1, [0.1, -0.7, 0.1]); CROSS1.rotation.set(0, 0, 0); CROSS1.visible = up > 0;
    BOY1.position.y = 0; BOY1.userData.head.rotation.x = 0.05; BOY1.position.x = AX + 2.25 - Math.min(0.2, k * 0.08); BOY1.userData.arms[0].rotation.x = -1.4; BOY1.userData.arms[1].rotation.x = -1.4;
    LAMP1.intensity = 2.6 + Math.sin(k * 9) * 0.3;
    const u = ease(clamp(k / 4.6)); look(AX + lerp(3.4, 3.2, u), lerp(1.7, 1.65, u), lerp(1.6, 1.0, u), AX + 0.7, 1.0, -5.0, 56);
    pin(Q1, 0.62, 3.4, -0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.6; S.aim(RNX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.3; qs.background.set('#f0b878'); qs.fog.color.set('#f0b878');
    const z = -4 + c * 1.8; BOY1B.position.set(RNX, 0, z); poseWalk(BOY1B, c * 9, 1.1); BOY1B.userData.arms[1].rotation.x = -1.2; hold(BOY1B, CROSS1B, 1, [0, -0.5, 0.15]);
    CHASE1.forEach((p, i) => { p.position.z = -9 - i + c * 1.7; poseWalk(p, c * 8 + i, 1); p.userData.arms[0].rotation.x = -1.6; });
    DUST1.forEach(d => { const [a, b] = d.userData.s; const u = (c * 1.2 + a) % 1; d.position.set(RNX + (b - 0.5) * 0.6, 0.15 + u * 0.4, z - 0.4 - u * 1.4); d.scale.setScalar(0.5 + u); });
    const v = ease(clamp(c / 4.4)); look(RNX + lerp(1.4, 1.0, v), lerp(1.3, 1.4, v), z + lerp(3.0, 2.6, v), RNX, 1.0, z - 2.4, 58); }
  DUST1.forEach(d => d.visible = k >= 4.6); CROSS1B.visible = k >= 4.6;
  pin(tCave, 1.05); pin(tRun, 1.05);
  if (!quiz) { tCave.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCave.visible = false; tRun.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotProf(t) { // 2段目 9〜17：主人公は、大学で教える考古学の先生。でも本当は、世界をめぐる冒険家
  base(); lift(0);
  RAIN2.forEach(d => d.visible = false);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    PROF2.userData.arms[0].rotation.x = -1.2 - Math.sin(t * 2) * 0.3; PROF2.userData.arms[1].rotation.x = -0.8; hold(PROF2, BOOK2, 1); BOOK2.rotation.y = 0.2;
    STUD2.forEach((p, i) => { p.userData.head.rotation.x = Math.sin(t * 2 + i) * 0.05; });
    const u = ease(t / 4.3); look(BX + lerp(1.2, 0.9, u), lerp(3.4, 3.2, u), lerp(1.2, 0.6, u), BX - 0.4, 1.4, -4.6, 56); }
  else { const c = t - 4.3; S.aim(SHX, -6); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#060a12');
    SHIP2.rotation.z = Math.sin(c * 1.6) * 0.06; SHIP2.position.y = Math.sin(c * 1.2) * 0.15;
    const sw = Math.sin(c * 6); INDY2.userData.arms[0].rotation.x = -1.6 - sw * 0.5; INDY2.userData.arms[1].rotation.x = -1.0 + sw * 0.4; FOE2.userData.arms.forEach((a, i) => a.rotation.x = -1.4 + (i ? sw : -sw) * 0.4);
    INDY2.position.y = 1.3 + SHIP2.position.y; FOE2.position.y = 1.3 + SHIP2.position.y; wearHat(INDY2, HAT2);
    RAIN2.forEach(d => { d.visible = true; const [a, b, e] = d.userData.s; d.position.set(SHX - 4 + a * 8, 6 - ((c * 8 + b * 6) % 6), -9 + e * 7); d.rotation.z = 0.3; });
    WAVE2.forEach((w, i) => w.position.y = Math.sin(c * 2 + i) * 0.3);
    const v = ease(clamp(c / 3.7)); look(SHX + lerp(-2.4, -2.0, v), lerp(3.0, 2.9, v), lerp(-1.6, -2.2, v), SHX, 2.4, -6, 58); }
  HAT2.visible = t >= 4.3;
  pin(tProf, 1.05); pin(tAdv, 1.05);
  tProf.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tProf.visible = false; tAdv.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLib(t) { // 3段目 17〜25：古い図書館の床の下に、騎士の墓。盾に刻まれていたのは、お宝のありかの手がかり
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
    const o = ease(clamp((t - 0.8) / 1.6)); SLAB3.position.set(CX + 0.5 + o * 0.9, 0.08 + o * 0.25, -1.5); SLAB3.rotation.z = -o * 0.9;
    INDY3.rotation.x = 0.35; INDY3.position.y = -0.12; INDY3.userData.arms.forEach(a => a.rotation.x = -1.2 - o * 0.4); INDY3.userData.legs.forEach(l => l.rotation.x = -0.5);
    const u = ease(t / 4.3); look(CX + lerp(-1.6, -1.2, u), lerp(2.4, 2.2, u), lerp(1.4, 0.8, u), CX + 0.5, 0.6, -1.6, 58); }
  else { const c = t - 4.3; S.aim(TMX, -4); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.85, '#060402');
    L3.intensity = 2.6 + Math.sin(c * 11) * 0.3; CANDLE3.forEach((f, i) => f.scale.setScalar(1 + Math.sin(c * 13 + i) * 0.2));
    const v = ease(clamp(c / 3.7)); look(TMX + lerp(1.2, 0.6, v), lerp(1.9, 1.8, v), lerp(-0.4, -1.4, v), TMX, 1.3, -5.0, 58); }
  pin(tLib, 1.05); pin(tShield, 1.05);
  tLib.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLib.visible = false; tShield.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDad(t) { // 4段目 25〜33：行方不明になったのは、仲の悪い父親。父がさがしていたのは、伝説の聖なる杯
  base(); lift(0);
  SPK4.forEach(s => s.visible = false);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.5, '#0a0806');
    const u = ease(t / 4.3); look(DX + lerp(-1.8, -1.2, u), lerp(2.4, 2.1, u), lerp(0.6, -0.4, u), DX, 0.8, -3.4, 58); }
  else { const c = t - 4.3; S.aim(CUPX, -4); S.hemi.intensity = 0.15; S.key.intensity = 0.1; S.darken(0.95, '#020202');
    CUP4.rotation.y = c * 0.4; BEAM4.material.opacity = 0.1 + Math.sin(c * 2) * 0.03;
    SPK4.forEach((s, i) => { const u = (c * 0.3 + s.userData.p) % 1; const a = s.userData.p * 6.28 + c; s.position.set(CUPX + Math.cos(a) * 0.5, 1.2 + u * 1.2, -4 + Math.sin(a) * 0.5); s.visible = true; });
    const v = ease(clamp(c / 3.7)); look(CUPX + lerp(0.4, 0.2, v), lerp(1.7, 1.6, v), lerp(-1.2, -1.8, v), CUPX, 1.35, -4, 54); }
  pin(tDad, 1.05); pin(tCup, 1.05);
  tDad.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDad.visible = false; tCup.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：1989年の、アメリカの冒険映画。人気冒険シリーズの、3作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N89.position.set(EX, 1.3, -4.6); N89.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(HRX, -10); S.hemi.intensity = 0.6; S.key.intensity = 0.6; qs.background.set('#f0905a'); qs.fog.color.set('#f0905a');
    REELS5.forEach((g, i) => { g.visible = c > 0.3 + i * 0.4; g.rotation.z = c * (i === 2 ? 1.5 : 0.6); g.position.y = 1.3 + (i === 2 ? ease(clamp((c - 1.4) / 0.6)) * 0.5 : 0); });
    N3.position.set(HRX + 3, 3.4, -9.6); N3.userData.pop((c - 1.8) / 0.3);
    const v = ease(clamp(c / 4.7)); look(HRX + lerp(0.6, 0.3, v), lerp(1.8, 1.9, v), lerp(3.2, 2.2, v), HRX, 1.9, -10, 62); }
  pin(t1989, 1.05); pin(t3rd, 1.05);
  t1989.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1989.visible = false; t3rd.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHat(t) { // 6段目 42〜49（決め手）：帽子とムチがトレードマークの考古学者。父親役は、ショーン・コネリー
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7, '#080604'); SP6.intensity = 5;
    const u = ease(t / 3.4); look(FX + lerp(0.2, 0.05, u), lerp(2.1, 2.05, u), lerp(0.6, -0.4, u), FX, 2.05, -3.8, 56); }
  else { const c = t - 3.4; S.aim(STX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
    FATHER6.userData.arms[0].rotation.x = -0.7; FATHER6.userData.head.rotation.y = -0.3; SON6.userData.head.rotation.y = 0.3; SON6.userData.arms[1].rotation.x = -0.4;
    wearHat(SON6, HAT6B);
    const v = ease(clamp(c / 3.6)); look(STX + lerp(0.3, 0.1, v), lerp(1.9, 1.85, v), lerp(1.0, 0.4, v), STX, 1.5, -3.0, 56); }
  HAT6B.visible = late;
  pin(tTrade, 1.05); pin(tSean, 1.05);
  if (!late) tTrade.userData.pop((t - 0.3) / 0.35); else tSean.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（洞窟に戻る）
  shotCave(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCave(t, 0) },
  { a: 9, b: 17, f: shotProf },
  { a: 17, b: 25, f: shotLib },
  { a: 25, b: 33, f: shotDad },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotHat },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '荒野の洞窟で、<br>少年が見たのは盗掘。'],
  [4.6, 9.0, '少年はお宝を奪って、<br>必死に逃げる。'],
  [9.2, 13.2, '主人公は、大学で教える<br>考古学の先生。'],
  [13.2, 17.0, 'でも本当は、<br>世界をめぐる冒険家。'],
  [17.2, 21.0, '古い図書館の床の下に、<br>騎士の墓。'],
  [21.0, 25.0, '盾に刻まれていたのは、<br>お宝のありかの手がかり。'],
  [25.2, 29.0, '行方不明になったのは、<br>仲の悪い父親。'],
  [29.0, 33.0, '父がさがしていたのは、<br>伝説の聖なる杯。'],
  [33.2, 37.4, '1989年の、<br>アメリカの冒険映画。'],
  [37.4, 41.8, '人気冒険シリーズの、<br>3作目。'],
  [42.2, 45.6, '帽子とムチが<br>トレードマークの考古学者。'],
  [45.6, 49.0, '父親役は、<br>ショーン・コネリー。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、インディ・ジョーンズ<br>最後の聖戦。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q246', v2: true, answer: 'インディ・ジョーンズ／最後の聖戦',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 24610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 1.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.4], [0.3, 'whoosh'], [2.6, 'bubble'], [4.8, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'poof', 0.3], [17.0, 'whoosh'], [18.2, 'poof', 0.35], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [30.0, 'meter', 0.35], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'インディ・ジョーンズ': 'インディジョーンズ', '最後の聖戦': 'さいごのせいせん', '荒野の洞窟': 'こうやのどうくつ', '少年': 'しょうねん', '見たのは': 'みたのは', '盗掘': 'とうくつ', 'お宝を奪って': 'おたからをうばって', '必死に逃げる': 'ひっしににげる', '主人公': 'しゅじんこう', '大学で教える': 'だいがくでおしえる', '考古学の先生': 'こうこがくのせんせい', '本当は': 'ほんとうは', '世界': 'せかい', '冒険家': 'ぼうけんか', '古い図書館の床の下': 'ふるいとしょかんのゆかのした', '騎士の墓': 'きしのはか', '盾に刻まれていた': 'たてにきざまれていた', 'お宝のありか': 'おたからのありか', '手がかり': 'てがかり', '行方不明': 'ゆくえふめい', '仲の悪い父親': 'なかのわるいちちおや', '父が': 'ちちが', '伝説の聖なる杯': 'でんせつのせいなるさかずき', '1989年': 'せんきゅうひゃくはちじゅうきゅうねん', '冒険映画': 'ぼうけんえいが', '人気冒険シリーズ': 'にんきぼうけんシリーズ', '3作目': 'さんさくめ', '帽子とムチ': 'ぼうしとムチ', '考古学者': 'こうこがくしゃ', '父親役': 'ちちおややく', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n荒野の洞窟で、少年が見たのは盗掘。少年はお宝を奪って、必死に逃げる。主人公は、大学で教える考古学の先生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'インディ・<br>ジョーンズ／<br>最後の聖戦', info: 'Prime Video・Hulu｜映画・127分', answerSize: 96 });
