import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #243 BLUE GIANT（アニメ映画・日本・2023年2月17日公開・120分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/blue-giant（定額：Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/99735（Netflix・U-NEXT 見放題）で2026/12/16確認。
//   Filmarks 4.2・レビュー104,926件 filmarks.com/movies/99735（上映日 2023年02月17日・120分））
// 確かめた事実（2026/12/16）：
//   ・ja.wikipedia.org BLUE GIANT：石塚真一・NUMBER8 の漫画。ジャズが題材。劇場アニメは2023年2月17日公開、監督 立川譲、音楽 上原ひろみ、120分。
//     ストーリーは上京編を中心に構成（玉田家での居候、雪祈との出会い、バンド結成、So Blue 出演を目指す）。
//     主人公（宮本大）は仙台の高校生。バスケ部だったがジャズに魅せられ、独学でテナーサックスの練習に励む。高校卒業後プロを目指し上京。
//     兄がテナーサックスを購入しプレゼントした。楽器店の店長が雨の日の練習場所を教えた。
//     上京後あてのない主人公は、進学上京していた同窓生（サッカー部員）の家に居候。その同窓生はドラマーとしてバンドに加わる。
//     ピアニスト（沢辺雪祈）は4歳からピアノ、才能をひけらかす態度・下手な演奏には容赦ない批判、非凡な才能。3人でトリオを組む。
//     小さなジャズバーの店主は膨大な数のジャズレコードを所持し、営業時間以外は3人の練習スタジオとして貸している。
//     憧れのライブハウス（SO BLUE）は国内最高峰のジャズライブハウス。
//     演奏パートは、先にプロ（サックス 馬場智章、ピアノ 上原ひろみ、ドラム 石若駿）の演奏を録音してから映像を作った
// 構成（ヒント6段）：1 雨の日も、ひとり外で楽器を吹く高校生・その楽器は、兄が買ってくれたもの → 2 高校を出て、あてもなく都会へ・同級生の部屋に、転がりこむ
//   → 3 地下の小さな店、壁いっぱいのレコード・閉店後の店が、練習場所になる → 4 腕は一流、口の悪いピアニスト・ドラムは、サッカー部あがりの同級生
//   → 5 2023年の、日本のアニメ映画・3人で目指すのは、国内最高峰のステージ → 6 決め手：サックス・ピアノ・ドラムの、ジャズの3人組・演奏の音は、上原ひろみたちプロが録音
// 結末・3人の行く末は言わない。人物・店・街の名前は字幕・札・小物に出さない（看板・レコード・楽譜は文字なし）。
//   作品の絵・ポスター・ロゴ・有名な場面の構図（大きな舞台での演奏の見せ場）は使わない。人と楽器は汎用の3D
const S = quizStage({ bg: '#161c2a', floor: '#2a2e38', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(24310);

const DAI = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#2a3448', pants: '#2a3448' };
const DAI_T = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#e8e4dc', pants: '#3a3e4a' };
const BRO = { skin: '#e0b898', hair: '#2a2018', shirt: '#5a6a4a', pants: '#3a3a40' };
const TAMA = { skin: '#f0c8a8', hair: '#6a4a2a', shirt: '#c85a3a', pants: '#3a4a6a' };
const YUKI = { skin: '#f2d0b4', hair: '#e8e0d0', shirt: '#14161c', pants: '#14161c' };
const MAMA = { skin: '#f0c8a8', hair: '#3a2a20', shirt: '#7a3a4a', pants: '#2a2228', long: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const GOLD = new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.8, roughness: 0.3, emissive: '#3a2a08' });
// 金色の、ロゴも文字もない木管楽器（くの字の管と、上を向いたベル）
function horn() { const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.62, 12), GOLD); body.position.y = 0.06; g.add(body);
  const bend = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.05, 8, 14, Math.PI), GOLD); bend.position.set(0.08, -0.25, 0); bend.rotation.z = Math.PI; g.add(bend);
  const up = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.26, 12), GOLD); up.position.set(0.16, -0.14, 0); g.add(up);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.065, 0.14, 16, 1, true), GOLD); bell.position.set(0.16, 0.05, 0); g.add(bell);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.2, 8), GOLD); neck.position.set(-0.05, 0.42, 0); neck.rotation.z = 0.7; g.add(neck);
  for (let i = 0; i < 5; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 8), mat('#f4ecd0')); k.rotation.z = Math.PI / 2; k.position.set(-0.05, 0.25 - i * 0.09, 0.03); g.add(k); }
  return g; }
function hornCase() { const g = new THREE.Group(); const b = box(0.36, 0.86, 0.16, mat('#2a2420')); g.add(b); const h = box(0.14, 0.04, 0.04, mat('#8a7a5a')); h.position.y = 0.45; g.add(h); return g; }
function piano(col = '#141418') { const g = new THREE.Group(); const b = box(1.5, 0.3, 1.9, mat(col)); b.position.y = 0.9; g.add(b);
  const lid = box(1.5, 0.04, 1.7, mat(col)); lid.position.set(0, 1.5, -0.1); lid.rotation.x = -0.55; g.add(lid);
  const keys = box(1.4, 0.04, 0.2, mat('#f4f0e6')); keys.position.set(0, 0.92, 1.02); g.add(keys);
  for (let i = 0; i < 9; i++) { const k = box(0.06, 0.05, 0.12, mat('#101010')); k.position.set(-0.6 + i * 0.15, 0.95, 0.98); g.add(k); }
  for (const [x, z] of [[-0.6, -0.7], [0.6, -0.7], [0, 0.7]]) { const l = box(0.1, 0.75, 0.1, mat(col)); l.position.set(x, 0.38, z); g.add(l); }
  return g; }
function drums() { const g = new THREE.Group(); const kick = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.4, 20), mat('#c83a3a')); kick.rotation.x = Math.PI / 2; kick.position.y = 0.4; g.add(kick);
  for (const [x, y, r] of [[-0.55, 0.75, 0.22], [0.5, 0.8, 0.2], [0.05, 0.95, 0.18]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 16), mat('#c83a3a')); d.position.set(x, y, 0.2); g.add(d); const tp = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.01, 16), mat('#f0ece4')); tp.position.set(x, y + 0.105, 0.2); g.add(tp); }
  for (const x of [-0.9, 0.95]) { const st = box(0.03, 1.2, 0.03, mat('#9a9aa0')); st.position.set(x, 0.6, 0); g.add(st); const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.015, 20), mat('#d8b050')); cy.position.set(x, 1.22, 0); cy.rotation.x = 0.2; g.add(cy); }
  return g; }

// ---------- 1段目. 雨の夜の高架下（x=20）。ずぶぬれの高校生が、ひとりで金色の楽器を吹く → 明るい部屋で、兄が黒いケースを手わたす ----------
const AX = 20;
{ const g = box(30, 0.04, 20, mat('#3a3e46')); g.position.set(AX, 0.02, -6); qs.add(g);
  const deck = box(14, 0.8, 5, mat('#6a6e74')); deck.position.set(AX, 5.2, -6); qs.add(deck);
  for (const x of [-4, 4]) { const p = box(0.9, 5, 0.9, mat('#5a5e64')); p.position.set(AX + x, 2.5, -8); qs.add(p); }
  const river = box(30, 0.05, 6, mat('#2a3a4a')); river.position.set(AX, 0.04, -14); qs.add(river);
  for (let i = 0; i < 6; i++) { const b = box(3, 4 + R() * 6, 3, mat('#2a2e38')); b.position.set(AX - 12 + i * 5, 3, -24); qs.add(b);
    for (let k = 0; k < 4; k++) { const w = box(0.4, 0.4, 0.02, gl('#ffd890')); w.position.set(AX - 12.6 + i * 5 + (k % 2) * 1.2, 2.5 + Math.floor(k / 2) * 1.6, -22.48); qs.add(w); } } }
const DAI1 = person(DAI_T, AX + 0.6, -6.8, -0.3);
const HORN1 = horn(); qs.add(HORN1);
const RAIN1 = []; for (let i = 0; i < 120; i++) { const d = box(0.012, 0.42, 0.012, gl('#a8c0e0', 0.55)); d.castShadow = false; d.userData.s = [R(), R(), R()]; qs.add(d); RAIN1.push(d); }
const NOTE1 = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), gl('#e6b450')); h.scale.set(1.3, 1, 0.6); g.add(h); const st = box(0.02, 0.26, 0.02, gl('#e6b450')); st.position.set(0.08, 0.13, 0); g.add(st); g.userData.p = i / 4; qs.add(g); NOTE1.push(g); }
const L1 = new THREE.PointLight('#ffd8a0', 2.0, 8); L1.position.set(AX + 0.6, 4.4, -6.4); qs.add(L1);
const ROOM1X = AX + 30;
room(ROOM1X, 9, 7, '#e8dcc8', '#a8885a', -5);
{ const tb = box(1.6, 0.06, 0.9, mat('#8a6a48')); tb.position.set(ROOM1X + 2.4, 0.74, -3.6); qs.add(tb); const win = box(1.8, 1.4, 0.04, gl('#fff0c8')); win.position.set(ROOM1X - 1.8, 2.5, -4.88); qs.add(win); }
const BRO1 = person(BRO, ROOM1X - 0.7, -2.8, 0.5);
const DAI1B = person(DAI_T, ROOM1X + 0.8, -2.6, -0.6);
const CASE1 = hornCase(); qs.add(CASE1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tRain = tag('雨の日も、ひとり外で楽器を吹く高校生', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tRain);
const tBro = tag('その楽器は、兄が買ってくれたもの', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tBro);

// ---------- 2段目. 高いビルの谷間（x=100）。大きなかばんとケースをさげて歩く → せまいワンルームに、布団をかかえて転がりこむ ----------
const BX = 100;
{ const g = box(40, 0.04, 30, mat('#6a6a70')); g.position.set(BX, 0.02, -8); qs.add(g); const walk = box(4, 0.1, 40, mat('#a8a8a8')); walk.position.set(BX, 0.05, -10); qs.add(walk);
  for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; const h = 10 + R() * 16; const b = box(5, h, 5, mat(['#8a94a6', '#9aa4b4', '#7a8496'][i % 3])); b.position.set(BX + s * 6, h / 2, -4 - Math.floor(i / 2) * 7); qs.add(b);
    for (let k = 0; k < 6; k++) { const w = box(0.6, 0.6, 0.02, gl('#cfe0f0')); w.position.set(BX + s * 3.48, 2 + k * 1.6, -4 - Math.floor(i / 2) * 7 + 1); w.rotation.y = Math.PI / 2; qs.add(w); } } }
const DAI2 = person(DAI, BX, -8, 0);
const BAG2 = box(0.5, 0.4, 0.3, mat('#4a5a3a')); qs.add(BAG2);
const CASE2 = hornCase(); qs.add(CASE2);
const CROWD2 = []; for (let i = 0; i < 8; i++) { const p = person({ skin: '#e8c0a0', hair: '#2a2420', shirt: ['#3a3e4a', '#5a5a64', '#2a2e3a', '#6a6a74'][i % 4], pants: '#2a2a30', tie: i % 2 === 0 }, BX + (i % 2 ? 2.3 : -2.3), -4 - i * 2.4, i % 2 ? 0 : Math.PI); p.userData.ph = R() * 6; CROWD2.push(p); }
const APX = BX + 30;
room(APX, 6, 5, '#d8d0c0', '#8a7a62', -4);
{ const desk = box(1.4, 0.06, 0.6, mat('#7a5a3a')); desk.position.set(APX + 1.8, 0.74, -3.4); qs.add(desk); const bk = box(0.9, 0.3, 0.6, mat('#3a6a9a')); bk.position.set(APX + 1.8, 0.92, -3.4); qs.add(bk);
  const bed = box(1.2, 0.4, 2.0, mat('#c8c0b0')); bed.position.set(APX - 2.0, 0.2, -2.8); qs.add(bed); }
const TAMA2 = person(TAMA, APX + 0.9, -2.6, -0.6);
const DAI2B = person(DAI, APX - 0.4, -1.2, 0.5);
const FUTON2 = box(0.7, 0.36, 0.4, mat('#e8e0f0')); qs.add(FUTON2);
const HUH2 = tag('え？', { size: 54, w: 200, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(HUH2);
const tCity = tag('高校を出て、あてもなく都会へ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tCity);
const tRoom = tag('同級生の部屋に、転がりこむ', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tRoom);

// ---------- 3段目. 地下の小さな店（x=180）。壁いっぱいのレコードと、回るターンテーブル → 灯りを落とした店で、3人が楽器を出す ----------
const CX = 180;
room(CX, 9, 7, '#3a2a22', '#4a3226', -5);
const SLEEVES3 = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { const s = box(0.26, 0.3, 0.02, mat(['#c84a3a', '#3a6a9a', '#e6b450', '#2a2a30', '#5a8a5a', '#e8e0d0', '#8a4a8a'][(r * 3 + c * 5) % 7])); s.position.set(CX - 3.6 + c * 0.32, 1.1 + r * 0.36, -4.86); s.rotation.y = (R() - 0.5) * 0.1; qs.add(s); SLEEVES3.push(s); }
for (let r = 0; r < 5; r++) { const sh = box(4.7, 0.04, 0.2, mat('#6a4a30')); sh.position.set(CX - 1.5, 0.94 + r * 0.36, -4.8); qs.add(sh); }
{ const ct = box(3, 1.0, 0.7, mat('#5a3a26')); ct.position.set(CX + 1.8, 0.5, -2.6); qs.add(ct); const tt = box(0.7, 0.14, 0.6, mat('#2a2a2a')); tt.position.set(CX + 2.4, 1.07, -2.6); qs.add(tt); }
const DISC3 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.012, 28), mat('#0e0e10')); DISC3.position.set(CX + 2.4, 1.15, -2.6); qs.add(DISC3);
const LBL3 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.014, 16), mat('#e24050')); LBL3.position.set(CX + 2.4, 1.152, -2.6); qs.add(LBL3);
const MAMA3 = person(MAMA, CX + 2.0, -3.4, 0.2);
const L3 = new THREE.PointLight('#ffb870', 2.4, 8); L3.position.set(CX, 3.2, -2.4); qs.add(L3);
const NTX = CX + 30;
room(NTX, 9, 7, '#3a2a22', '#4a3226', -5);
{ for (let c = 0; c < 10; c++) { const s = box(0.26, 0.3, 0.02, mat(['#c84a3a', '#3a6a9a', '#e6b450', '#2a2a30'][c % 4])); s.position.set(NTX - 3.6 + c * 0.32, 1.8, -4.86); qs.add(s); }
  const chairs = [[-2.6, -1.0], [2.8, -1.2]]; chairs.forEach(([x, z]) => { const c = box(0.5, 0.06, 0.5, mat('#6a4a30')); c.position.set(NTX + x, 0.5, z); qs.add(c); const cb = box(0.5, 0.06, 0.5, mat('#6a4a30')); cb.position.set(NTX + x, 0.9, z); cb.rotation.x = Math.PI / 2; qs.add(cb); }); }
const PIANO3 = piano(); PIANO3.position.set(NTX - 1.6, 0, -3.2); PIANO3.rotation.y = 0.4; qs.add(PIANO3);
const DRUM3 = drums(); DRUM3.position.set(NTX + 1.6, 0, -3.6); DRUM3.rotation.y = -0.3; qs.add(DRUM3);
const SIGN3 = box(1.0, 0.5, 0.04, gl('#3a3a40')); SIGN3.position.set(NTX, 2.9, -4.85); qs.add(SIGN3);
const DAI3 = person(DAI, NTX, -2.0, 0);
const HORN3 = horn(); qs.add(HORN3);
const LN3 = new THREE.SpotLight('#ffe0b0', 0, 12, 0.6, 0.5, 1); LN3.position.set(NTX, 4.6, -1.6); LN3.target.position.set(NTX, 0, -2.6); qs.add(LN3); qs.add(LN3.target);
const tRecord = tag('地下の小さな店、壁いっぱいのレコード', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tRecord);
const tAfter = tag('閉店後の店が、練習場所になる', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tAfter);

// ---------- 4段目. 白い髪の青年が、黒いピアノを弾きながら冷たい顔（x=260）→ 赤いドラムを、ぎこちなくたたく同級生 ----------
const DX = 260;
room(DX, 10, 8, '#2a2a34', '#3a3a44', -5);
const PIANO4 = piano(); PIANO4.position.set(DX, 0, -2.6); qs.add(PIANO4);
const YUKI4 = person(YUKI, DX, -1.0, Math.PI); sit(YUKI4, -0.3); YUKI4.position.z = -1.05;
const SPOT4 = new THREE.SpotLight('#dce8ff', 0, 12, 0.5, 0.5, 1); SPOT4.position.set(DX, 5, -0.6); SPOT4.target.position.set(DX, 0, -1.6); qs.add(SPOT4); qs.add(SPOT4.target);
const HMPH4 = tag('ヘタ', { size: 54, w: 200, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(HMPH4);
const DMX = DX + 30;
room(DMX, 9, 7, '#c8c0b0', '#7a6a5a', -5);
{ const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mat('#f4f4f4')); ball.position.set(DMX + 3.2, 0.22, -3.8); qs.add(ball); for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.07, 5), mat('#1a1a1a')); p.position.set(DMX + 3.2 + Math.cos(i * 1.25) * 0.15, 0.22 + Math.sin(i * 1.25) * 0.15, -3.58); qs.add(p); } }
const DRUM4 = drums(); DRUM4.position.set(DMX, 0, -3.0); qs.add(DRUM4);
const TAMA4 = person(TAMA, DMX, -3.85, 0); sit(TAMA4, -0.28);
const STICK4 = [0, 1].map(() => { const s = box(0.03, 0.42, 0.03, mat('#e8d8b0')); qs.add(s); return s; });
const SWEAT4 = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl('#9ad0ff')); qs.add(d); return d; });
const tYuki = tag('腕は一流、口の悪いピアニスト', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tYuki);
const tTama = tag('ドラムは、サッカー部あがりの同級生', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tTama);

// ---------- 5段目. 夜の部屋のテレビ 2023（x=340）→ 夜の街の奥に、青く光る大きな扉と、見上げる3人 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N23 = tag('2023', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N23);
const STX = EX + 30;
{ const g = box(30, 0.04, 20, mat('#2a2a34')); g.position.set(STX, 0.02, -6); qs.add(g); const wall = box(16, 9, 1, mat('#1a1c28')); wall.position.set(STX, 4.5, -10); qs.add(wall);
  for (let i = 0; i < 4; i++) { const b = box(3.4, 7 + R() * 5, 3, mat('#22242e')); b.position.set(STX + (i < 2 ? -7.5 - i * 3.6 : 7.5 + (i - 2) * 3.6), 5, -9); qs.add(b); } }
const DOOR5 = box(3.0, 4.2, 0.1, gl('#2a6ad8')); DOOR5.position.set(STX, 2.1, -9.44); qs.add(DOOR5);
const FRAME5 = box(3.4, 4.5, 0.08, gl('#9ac8ff')); FRAME5.position.set(STX, 2.25, -9.48); qs.add(FRAME5);
const GLOW5 = new THREE.PointLight('#4a8aff', 3.5, 12); GLOW5.position.set(STX, 2.4, -8.2); qs.add(GLOW5);
const TRIO5 = [person(YUKI, STX - 1.0, -5.4, Math.PI), person(DAI, STX, -5.6, Math.PI), person(TAMA, STX + 1.0, -5.4, Math.PI)];
const t2023 = tag('2023年の、日本のアニメ映画', { size: 44, w: 920, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2023);
const tTop = tag('3人で目指すのは、国内最高峰のステージ', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tTop);

// ---------- 6段目. 決め手（x=420）。暗い店で、サックス・ピアノ・ドラムの3人が音を出す → 録音スタジオの、マイクと3つの楽器 ----------
const FX = 420;
room(FX, 10, 8, '#22202a', '#2e2a30', -5);
const PIANO6 = piano(); PIANO6.position.set(FX - 2.0, 0, -3.2); PIANO6.rotation.y = 0.5; qs.add(PIANO6);
const YUKI6 = person(YUKI, FX - 1.4, -2.0, 0.5 + Math.PI); sit(YUKI6, -0.3);
const DRUM6 = drums(); DRUM6.position.set(FX + 2.0, 0, -3.4); DRUM6.rotation.y = -0.4; qs.add(DRUM6);
const TAMA6 = person(TAMA, FX + 2.3, -4.3, -0.4); sit(TAMA6, -0.28);
const DAI6 = person(DAI, FX, -1.6, 0);
const HORN6 = horn(); qs.add(HORN6);
const SP6 = new THREE.SpotLight('#ffe8c0', 0, 14, 0.55, 0.5, 1); SP6.position.set(FX, 6, 0.4); SP6.target.position.set(FX, 0, -2.4); qs.add(SP6); qs.add(SP6.target);
const NOTES6 = []; for (let i = 0; i < 8; i++) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), gl(['#e6b450', '#9ac8ff', '#f0f0f0'][i % 3])); h.scale.set(1.3, 1, 0.6); g.add(h); const st = box(0.025, 0.3, 0.025, gl(['#e6b450', '#9ac8ff', '#f0f0f0'][i % 3])); st.position.set(0.1, 0.15, 0); g.add(st); g.userData.p = i / 8; qs.add(g); NOTES6.push(g); }
const RECX = FX + 30;
room(RECX, 10, 8, '#3a4048', '#4a4a50', -5);
{ const glass = box(6, 1.6, 0.06, gl('#9ab8d0', 0.35)); glass.position.set(RECX, 2.4, -4.6); qs.add(glass); const desk = box(4, 0.9, 0.8, mat('#2a2a30')); desk.position.set(RECX, 0.45, -5.6); qs.add(desk); }
const PIANO6B = piano('#2a2a30'); PIANO6B.position.set(RECX - 2.4, 0, -2.4); PIANO6B.rotation.y = 0.4; qs.add(PIANO6B);
const DRUM6B = drums(); DRUM6B.position.set(RECX + 2.4, 0, -2.6); qs.add(DRUM6B);
const STAND6 = new THREE.Group(); { const st = box(0.04, 1.5, 0.04, mat('#2a2a2a')); st.position.y = 0.75; STAND6.add(st); const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.24, 12), mat('#8a8a90')); mic.position.set(0, 1.6, 0.05); mic.rotation.x = 0.8; STAND6.add(mic); } STAND6.position.set(RECX, 0, -1.8); qs.add(STAND6);
const HORN6B = horn(); HORN6B.position.set(RECX + 0.5, 1.0, -1.6); HORN6B.rotation.z = -0.3; qs.add(HORN6B);
const REC6 = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), gl('#ff3030')); REC6.position.set(RECX, 3.1, -4.55); qs.add(REC6);
const tTrio = tag('サックス・ピアノ・ドラムの、ジャズの3人組', { size: 32, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tTrio);
const tRec = tag('演奏の音は、上原ひろみたちプロが録音', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tRec);

// ---------- shots ----------
const ALL = [tRain, tBro, tCity, tRoom, tRecord, tAfter, tYuki, tTama, t2023, tTop, tTrio, tRec, Q1, HUH2, HMPH4, N23];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }
function blow(p, h, t, amp = 1) { // 楽器を口にあてて吹く（体を少しゆらす）
  p.userData.arms.forEach((a, i) => { a.rotation.x = -1.0 - i * 0.25; a.rotation.z = (i ? -1 : 1) * 0.35; });
  p.userData.head.rotation.x = -0.15 - Math.sin(t * 3) * 0.08 * amp; p.rotation.z = Math.sin(t * 2.2) * 0.05 * amp;
  p.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.08, 0.3).applyMatrix4(p.matrixWorld); h.position.copy(v); h.rotation.set(0.15, p.rotation.y, 0.25 + p.rotation.z); }

function shotRain(t, quiz = 0) { // 1段目 0〜9：雨の日も、ひとり外で楽器を吹く高校生。その楽器は、兄が買ってくれたもの（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.6) { S.aim(AX, -6); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.7, '#060a14');
    RAIN1.forEach(d => { d.visible = true; const [a, b, c] = d.userData.s; d.position.set(AX - 4 + a * 9, 6 - ((k * 6 + b * 6) % 6), -2 - c * 9); });
    blow(DAI1, HORN1, k); HORN1.visible = true;
    NOTE1.forEach((n, i) => { const u = (k * 0.35 + n.userData.p) % 1; n.position.set(AX + 0.9 + u * 1.4, 2.0 + u * 1.2 + Math.sin(u * 8 + i) * 0.1, -6.6 + u * 0.4); n.visible = true; });
    const u = ease(clamp(k / 4.6)); look(AX + lerp(2.6, 2.0, u), lerp(1.7, 1.65, u), lerp(-1.4, -2.4, u), AX + 0.5, 1.5, -6.8, 56);
    pin(Q1, 0.62, 3.4, -0.55); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.6; RAIN1.forEach(d => d.visible = false); NOTE1.forEach(n => n.visible = false); HORN1.visible = false;
    S.aim(ROOM1X, -3); S.hemi.intensity = 1.25; S.key.intensity = 1.1;
    const u2 = ease(clamp(c / 1.4)); BRO1.userData.arms.forEach(a => a.rotation.x = -1.2); DAI1B.userData.arms.forEach(a => a.rotation.x = -1.1 * u2);
    CASE1.position.set(lerp(ROOM1X - 0.25, ROOM1X + 0.2, u2), 1.05, lerp(-2.3, -2.2, u2)); CASE1.rotation.set(0, 0.2, Math.PI / 2);
    DAI1B.userData.head.rotation.x = 0.2;
    const v = ease(clamp(c / 4.4)); look(ROOM1X + lerp(1.4, 1.1, v), lerp(1.9, 1.85, v), lerp(1.6, 1.2, v), ROOM1X, 1.3, -2.7, 58); }
  pin(tRain, 1.05); pin(tBro, 1.05);
  if (!quiz) { tRain.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tRain.visible = false; tBro.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotCity(t) { // 2段目 9〜17：高校を出て、あてもなく都会へ。同級生の部屋に、転がりこむ
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -8); S.hemi.intensity = 1.2; S.key.intensity = 1.2; qs.background.set('#b8d0e8'); qs.fog.color.set('#b8d0e8');
    const z = -12 + t * 1.0; DAI2.position.set(BX, 0, z); DAI2.rotation.y = 0; poseWalk(DAI2, t * 5, 0.7);
    DAI2.updateMatrixWorld(); BAG2.position.copy(new THREE.Vector3(0.36, 0.9, 0.05).applyMatrix4(DAI2.matrixWorld)); CASE2.position.copy(new THREE.Vector3(-0.38, 0.6, 0).applyMatrix4(DAI2.matrixWorld)); CASE2.rotation.y = 0;
    DAI2.userData.head.rotation.x = -0.3; DAI2.userData.head.rotation.y = Math.sin(t * 1.4) * 0.5;
    CROWD2.forEach((p, i) => { const dir = i % 2 ? 1 : -1; p.position.z = -4 - i * 2.4 + dir * t * 1.3; poseWalk(p, t * 6 + p.userData.ph, 0.8); });
    const u = ease(t / 4.3); look(BX + lerp(0.7, 0.5, u), lerp(1.2, 1.3, u), z + lerp(4.2, 3.6, u), BX, 2.6, z - 4, 62); }
  else { const c = t - 4.3; S.aim(APX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    const u2 = ease(clamp(c / 1.6)); DAI2B.position.set(APX - 2.4 + u2 * 1.8, 0, -1.2); poseWalk(DAI2B, c * 6, u2 < 1 ? 0.6 : 0);
    DAI2B.userData.arms.forEach(a => a.rotation.x = -1.3); DAI2B.updateMatrixWorld(); FUTON2.position.copy(new THREE.Vector3(0, 1.25, 0.35).applyMatrix4(DAI2B.matrixWorld)); FUTON2.rotation.y = DAI2B.rotation.y;
    TAMA2.userData.arms[0].rotation.x = -0.8; TAMA2.userData.arms[0].rotation.z = 0.5; TAMA2.userData.head.rotation.z = 0.15;
    HUH2.position.set(APX + 0.9, 2.5, -2.5); HUH2.userData.pop((c - 1.2) / 0.3);
    const v = ease(clamp(c / 3.7)); look(APX + lerp(0.6, 0.4, v), lerp(2.0, 1.9, v), lerp(2.4, 1.8, v), APX + 0.2, 1.2, -2.2, 60); }
  pin(tCity, 1.05); pin(tRoom, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tRoom.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRecord(t) { // 3段目 17〜25：地下の小さな店、壁いっぱいのレコード。閉店後の店が、練習場所になる
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.45; S.darken(0.6, '#0c0806');
    DISC3.rotation.y = t * 4; LBL3.rotation.y = t * 4; MAMA3.userData.arms[1].rotation.x = -0.9; MAMA3.userData.head.rotation.y = -0.3;
    const u = ease(t / 4.3); look(CX + lerp(-2.4, -1.0, u), lerp(2.0, 1.9, u), lerp(0.4, -0.4, u), CX - 1.0, 1.7, -4.8, 58); }
  else { const c = t - 4.3; S.aim(NTX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.85, '#050404');
    LN3.intensity = 4 * clamp(c / 0.6);
    const lift3 = ease(clamp((c - 0.8) / 1.2)); blow(DAI3, HORN3, c, lift3); HORN3.visible = true;
    const v = ease(clamp(c / 3.7)); look(NTX + lerp(0.4, 0.2, v), lerp(2.4, 2.2, v), lerp(3.0, 2.0, v), NTX, 1.3, -2.6, 60); }
  pin(tRecord, 1.05); pin(tAfter, 1.05);
  tRecord.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRecord.visible = false; tAfter.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBand(t) { // 4段目 25〜33：腕は一流、口の悪いピアニスト。ドラムは、サッカー部あがりの同級生
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -2); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#04040a'); SPOT4.intensity = 6;
    YUKI4.userData.arms.forEach((a, i) => { a.rotation.x = -1.2 + Math.sin(t * 14 + i * 2) * 0.1; a.rotation.z = (i ? -1 : 1) * 0.12; });
    YUKI4.userData.head.rotation.y = t > 1.8 ? 0.6 : 0; YUKI4.userData.head.rotation.x = 0.1;
    HMPH4.position.set(DX - 0.6, 2.25, -1.3); HMPH4.userData.pop((t - 2.0) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(-2.6, -2.3, u), lerp(1.5, 1.45, u), lerp(-2.9, -2.6, u), DX, 1.35, -1.3, 52); }
  else { const c = t - 4.3; SPOT4.intensity = 0; S.aim(DMX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    TAMA4.userData.arms.forEach((a, i) => { a.rotation.x = -1.0 - Math.abs(Math.sin(c * (i ? 7 : 9.5) + i)) * 0.6; a.rotation.z = (i ? -1 : 1) * 0.3; });
    TAMA4.updateMatrixWorld(); STICK4.forEach((s, i) => { const a = TAMA4.userData.arms[i]; a.updateMatrixWorld(); s.position.copy(new THREE.Vector3(0, -0.75, 0.12).applyMatrix4(a.matrixWorld)); s.quaternion.copy(a.getWorldQuaternion(new THREE.Quaternion())); s.rotateX(-1.2); });
    TAMA4.userData.head.rotation.z = Math.sin(c * 3) * 0.12;
    SWEAT4.forEach((d, i) => { const u = (c * 0.8 + i / 3) % 1; d.position.set(DMX + 0.35 - i * 0.3, 2.0 - u * 0.5, -3.6); d.visible = c > 0.6; });
    const v = ease(clamp(c / 3.7)); look(DMX + lerp(0.9, 0.6, v), lerp(1.9, 1.85, v), lerp(0.6, 0.0, v), DMX, 1.1, -3.4, 56); }
  pin(tYuki, 1.05); pin(tTama, 1.05);
  tYuki.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tYuki.visible = false; tTama.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGoal(t) { // 5段目 33〜42：2023年の、日本のアニメ映画。3人で目指すのは、国内最高峰のステージ
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N23.position.set(EX, 1.3, -4.6); N23.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(STX, -6); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#030512');
    GLOW5.intensity = 3 + Math.sin(c * 3) * 0.6; DOOR5.material.color.setHSL(0.6, 0.7, 0.45 + Math.sin(c * 2.4) * 0.05);
    TRIO5.forEach((p, i) => { p.userData.head.rotation.x = -0.25; p.position.z = -5.4 - ease(clamp(c / 3)) * 1.2 - (i === 1 ? 0.2 : 0); });
    const v = ease(clamp(c / 4.7)); look(STX + lerp(0.6, 0.3, v), lerp(0.9, 1.0, v), lerp(-0.4, -1.4, v), STX, 2.8, -9, 62); }
  pin(t2023, 1.05); pin(tTop, 1.05);
  t2023.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2023.visible = false; tTop.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTrio(t) { // 6段目 42〜49（決め手）：サックス・ピアノ・ドラムの、ジャズの3人組。演奏の音は、上原ひろみたちプロが録音
  base(); lift(0);
  const late = t > 3.4;
  NOTES6.forEach(n => n.visible = false);
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#050408'); SP6.intensity = 6;
    blow(DAI6, HORN6, t); HORN6.visible = true;
    YUKI6.userData.arms.forEach((a, i) => a.rotation.x = -1.2 + Math.sin(t * 13 + i * 2) * 0.12);
    TAMA6.userData.arms.forEach((a, i) => a.rotation.x = -1.0 - Math.abs(Math.sin(t * 8 + i * 1.6)) * 0.5);
    NOTES6.forEach((n, i) => { const u = (t * 0.4 + n.userData.p) % 1; n.position.set(FX - 2 + n.userData.p * 4, 1.6 + u * 1.6, -2.6 + Math.sin(u * 6 + i) * 0.4); n.visible = true; });
    const u = ease(t / 3.4); look(FX + lerp(0.8, 0.5, u), lerp(2.2, 2.1, u), lerp(3.0, 2.4, u), FX, 1.3, -2.4, 60); }
  else { const c = t - 3.4; SP6.intensity = 0; S.aim(RECX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
    REC6.visible = Math.sin(c * 6) > -0.2;
    const v = ease(clamp(c / 3.6)); look(RECX + lerp(-0.6, -0.3, v), lerp(2.2, 2.1, v), lerp(2.4, 1.8, v), RECX, 1.4, -2.6, 62); }
  pin(tTrio, 1.05); pin(tRec, 1.05);
  if (!late) tTrio.userData.pop((t - 0.3) / 0.35); else tRec.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（雨の高架下に戻る）
  shotRain(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRain(t, 0) },
  { a: 9, b: 17, f: shotCity },
  { a: 17, b: 25, f: shotRecord },
  { a: 25, b: 33, f: shotBand },
  { a: 33, b: 42, f: shotGoal },
  { a: 42, b: 49, f: shotTrio },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '雨の日も、ひとり外で<br>楽器を吹く高校生。'],
  [4.6, 9.0, 'その楽器は、<br>兄が買ってくれたもの。'],
  [9.2, 13.2, '高校を出て、<br>あてもなく都会へ。'],
  [13.2, 17.0, '同級生の部屋に、<br>転がりこむ。'],
  [17.2, 21.0, '地下の小さな店、<br>壁いっぱいのレコード。'],
  [21.0, 25.0, '閉店後の店が、<br>練習場所になる。'],
  [25.2, 29.0, '腕は一流、<br>口の悪いピアニスト。'],
  [29.0, 33.0, 'ドラムは、<br>サッカー部あがりの同級生。'],
  [33.2, 37.4, '2023年の、<br>日本のアニメ映画。'],
  [37.4, 41.8, '3人で目指すのは、<br>国内最高峰のステージ。'],
  [42.2, 45.6, 'サックス・ピアノ・ドラムの、<br>ジャズの3人組。'],
  [45.6, 49.0, '演奏の音は、<br>上原ひろみたちプロが録音。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>BLUE GIANT。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q243', v2: true, answer: 'BLUE GIANT',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 24310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.35], [0.3, 'whoosh'], [2.6, 'bubble'], [4.8, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.6, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [27.2, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [45.8, 'meter', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'BLUE GIANT': 'ブルージャイアント', '雨の日': 'あめのひ', '外で': 'そとで', '楽器を吹く': 'がっきをふく', '高校生': 'こうこうせい', 'その楽器': 'そのがっき', '兄が買ってくれた': 'あにがかってくれた', '高校を出て': 'こうこうをでて', '都会へ': 'とかいへ', '同級生の部屋': 'どうきゅうせいのへや', '転がりこむ': 'ころがりこむ', '地下の小さな店': 'ちかのちいさなみせ', '壁いっぱい': 'かべいっぱい', '閉店後の店': 'へいてんごのみせ', '練習場所': 'れんしゅうばしょ', '腕は一流': 'うではいちりゅう', '口の悪い': 'くちのわるい', 'サッカー部': 'サッカーぶ', '2023年': 'にせんにじゅうさんねん', '日本のアニメ映画': 'にほんのアニメえいが', '3人で目指す': 'さんにんでめざす', '国内最高峰': 'こくないさいこうほう', '3人組': 'さんにんぐみ', '演奏の音': 'えんそうのおと', '上原ひろみ': 'うえはらひろみ', '録音': 'ろくおん', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n雨の日も、ひとり外で楽器を吹く高校生。その楽器は、兄が買ってくれたもの。高校を出て、あてもなく都会へ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', 'アニメ映画', '映画好き'],
  },
});
applyQuizCards({ answer: 'BLUE GIANT', info: 'Netflix・U-NEXT｜アニメ映画・120分', answerSize: 120 });
