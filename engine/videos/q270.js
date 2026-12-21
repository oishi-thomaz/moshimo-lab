import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #270 AKIRA（アニメ映画・日本・1988年7月16日公開・124分。Netflix・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/akira（定額：Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/34781/vod（Netflix・U-NEXT 見放題）で2026/12/21確認。
//   Filmarks 4.0・レビュー123,372件 filmarks.com/movies/34781）
// 確かめた事実（2026/12/21）：
//   ・Filmarks の作品ページ：上映日 1988年07月16日・日本・124分・アニメ・監督 脚本 原作 大友克洋
//   ・ja.wikipedia.org AKIRA (1988年の映画)：大友克洋の同名の漫画が原作の長編アニメーション映画。1988年7月16日公開。
//     1988年、関東で新型爆弾が炸裂し第三次世界大戦が勃発。それから31年後、2019年の新首都「ネオ東京」では反政府ゲリラとアーミーの衝突が続いていた。
//     不良少年の主人公は仲間とオートバイでの暴走と対立チームとの抗争に明け暮れる。ある日、仲間のひとりが謎の能力を持つ青白い肌の少年との事故をきっかけに
//     アーミーに捕えられる。事故をきっかけに能力に目覚めた仲間を、主人公はラボに潜入して助け出そうとする。旧市街にはオリンピック会場が建設されている
// 構成（ヒント6段）：1 夜の道を、仲間とバイクで飛ばす・その前に、不思議な子どもが → 2 主人公は、バイクで走り回る不良少年・事故のあと、仲間は軍に連れ去られる
//   → 3 見上げるほどの高層ビルと、荒れた古い街・街では、デモと爆発がくり返される → 4 連れ去られた仲間に、不思議な力が目覚める・主人公は、仲間を取り戻しに向かう
//   → 5 1988年の、日本のアニメ映画・大きな戦争から31年後の、2019年 → 6 決め手：新しい首都「ネオ東京」・タイトルは、アルファベット5文字
// 結末・正体・その後の展開は言わない。人物の名前は出さない。アニメの絵・ポスター・ロゴ・キャラクターの見た目・
//   有名な場面の構図（バイクを横滑りさせて止まる場面など）は使わない。人・バイク・街は汎用の3D、看板は文字なし
const S = quizStage({ bg: '#0c0e18', floor: '#1a1c24', fogNear: 30, fogFar: 170 });
const qs = S.scene;
const R = rng(27010);

const HERO = { skin: '#f0c8a8', hair: '#1a1410', shirt: '#b8302a', pants: '#2a2a34' };
const PAL = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#1a1410', '#3a2a1a', '#2a2018'][i % 3], shirt: ['#3a4a6a', '#5a5a3a', '#4a3a5a'][i % 3], pants: '#2a2a30' });
const FRIEND = { skin: '#f0c8a8', hair: '#2a2018', shirt: '#e8e4dc', pants: '#5a5a64' };
const KID = { skin: '#c8ccd4', hair: '#8a8e98', shirt: '#dce4f0', pants: '#dce4f0', scale: 0.62 };
const SOLDIER = { skin: '#e8c0a0', hair: '#2a2a20', shirt: '#4a5a3a', pants: '#3a4a2e' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function ride(p) { p.userData.legs.forEach((l, i) => { l.rotation.x = -1.2; }); p.userData.arms.forEach(a => a.rotation.x = -1.2); p.rotation.x = 0; }
function bike(color) { const g = new THREE.Group();
  const body = box(1.5, 0.42, 0.5, mat(color)); body.position.y = 0.62; g.add(body);
  const nose = box(0.5, 0.36, 0.46, mat(color)); nose.position.set(0.82, 0.74, 0); nose.rotation.z = -0.35; g.add(nose);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 18), mat('#1a1a1e')); w.position.set(s * 0.72, 0.34, 0); g.add(w); }
  const seat = box(0.7, 0.1, 0.4, mat('#202024')); seat.position.set(-0.25, 0.88, 0); g.add(seat);
  const head = box(0.06, 0.14, 0.2, gl('#fff4c8')); head.position.set(1.08, 0.8, 0); g.add(head);
  const tail = box(0.05, 0.1, 0.3, gl('#ff2a2a')); tail.position.set(-0.78, 0.7, 0); g.add(tail);
  qs.add(g); return g; }
function trail(color, len = 8) { const t = box(len, 0.05, 0.05, gl(color, 0.85)); qs.add(t); return t; }
function tower(x, z, w, h, d, c = '#1e2232') { const b = box(w, h, d, mat(c)); b.position.set(x, h / 2, z); qs.add(b);
  const wins = []; for (let i = 0; i < Math.floor(h / 2.2); i++) { const wd = box(w * 0.8, 0.12, 0.02, gl(R() > 0.4 ? '#ffd890' : '#6ab0f0', 0.8)); wd.position.set(x, 1.2 + i * 2.2, z + d / 2 + 0.02); qs.add(wd); wins.push(wd); } return b; }
function ruin(x, z, w, h, d) { const b = box(w, h, d, mat('#3a3630')); b.position.set(x, h / 2, z); b.rotation.y = (R() - 0.5) * 0.3; qs.add(b);
  const c = box(w * 0.5, h * 0.3, d * 0.6, mat('#2a2622')); c.position.set(x + w * 0.3, h + h * 0.1, z); c.rotation.z = 0.4; qs.add(c); return b; }

// ---------- 1段目. 夜の高架道路（x=20）。光の線を引いて走るバイクの群れ → 道の真ん中に小さな子ども → 白い光と火花 ----------
const AX = 20;
{ const road = box(60, 0.1, 8, mat('#24262e')); road.position.set(AX, 0.05, -2); qs.add(road);
  for (let i = 0; i < 14; i++) { const ln = box(1.6, 0.02, 0.12, mat('#d8d8c0')); ln.position.set(AX - 28 + i * 4.2, 0.12, -2); qs.add(ln); }
  for (const s of [-1, 1]) { const rail = box(60, 0.6, 0.15, mat('#3a3c44')); rail.position.set(AX, 0.4, -2 + s * 4); qs.add(rail); }
  for (let i = 0; i < 16; i++) { const h = 8 + R() * 22; tower(AX - 36 + i * 5 + R() * 2, -22 - R() * 8, 3 + R() * 2, h, 3, '#141824'); }
  for (let i = 0; i < 7; i++) { const lp = box(0.1, 4, 0.1, mat('#5a5a64')); lp.position.set(AX - 24 + i * 8, 2, -6.2); qs.add(lp); const bulb = box(0.5, 0.12, 0.3, gl('#ffe0a0')); bulb.position.set(AX - 24 + i * 8, 4, -5.8); qs.add(bulb); } }
const BIKES1 = ['#b8302a', '#3a4a8a', '#4a6a4a', '#6a4a7a'].map(c => bike(c));
const RIDERS1 = [HERO, PAL(0), PAL(1), FRIEND].map(o => { const p = makePerson(o); ride(p); qs.add(p); return p; });
const TRAILS1 = BIKES1.map(() => trail('#ff3a3a', 9));
const KID1 = person(KID, AX + 6, -2.4, Math.PI / 2);
const FLASH1 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), gl('#f4f8ff', 0.0)); FLASH1.position.set(AX + 5, 1.0, -2.4); qs.add(FLASH1);
const SPARK1 = []; for (let i = 0; i < 14; i++) { const s = box(0.08, 0.08, 0.08, gl('#ffd060')); s.userData.v = new THREE.Vector3((R() - 0.5) * 6, R() * 4, (R() - 0.5) * 6); qs.add(s); SPARK1.push(s); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tNight = tag('夜の道を、仲間とバイクで飛ばす', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tNight);
const tKid = tag('その前に、不思議な子どもが', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tKid);

// ---------- 2段目. たまり場（x=100）、赤いバイクに寄りかかる主人公と仲間 → 夜の道路（x=130）、軍のトラックに乗せられる仲間 ----------
const BX = 100;
{ const g = box(24, 0.04, 16, mat('#2a2a30')); g.position.set(BX, 0.02, -5); qs.add(g);
  const wall = box(24, 6, 0.3, mat('#3a3a40')); wall.position.set(BX, 3, -8); qs.add(wall);
  for (let i = 0; i < 6; i++) { const sp = box(1.0 + R() * 1.4, 0.5 + R() * 0.6, 0.02, gl(['#e24050', '#e8c04a', '#4ac0e8', '#a04ae8'][i % 4], 0.85)); sp.position.set(BX - 7 + i * 2.6, 1.6 + R() * 2.4, -7.83); sp.rotation.z = (R() - 0.5) * 0.4; qs.add(sp); }
  const neon = box(3, 0.3, 0.05, gl('#ff4a8a')); neon.position.set(BX + 3, 4.6, -7.8); qs.add(neon); }
const BIKE2 = bike('#b8302a'); BIKE2.position.set(BX, 0, -3.6); BIKE2.rotation.y = 0.3;
const OTHERB2 = [bike('#3a4a8a'), bike('#4a6a4a')]; OTHERB2[0].position.set(BX - 3.4, 0, -4.4); OTHERB2[1].position.set(BX + 3.2, 0, -4.8); OTHERB2[1].rotation.y = -0.4;
const HERO2 = person(HERO, BX + 0.9, -2.9, -0.4);
const PALS2 = [0, 1, 2].map(i => person(PAL(i), BX - 2.6 + i * 1.6 + (i === 2 ? 2.4 : 0), -3.4 - (i % 2) * 0.6, 0.2 - i * 0.2));
const TX2 = BX + 30;
{ const road = box(30, 0.1, 10, mat('#24262e')); road.position.set(TX2, 0.05, -3); qs.add(road); }
const TRUCK2 = new THREE.Group(); { const cab = box(1.8, 1.8, 2.2, mat('#4a5a3a')); cab.position.set(1.8, 1.2, 0); TRUCK2.add(cab); const bed = box(3.6, 0.3, 2.2, mat('#3a4a2e')); bed.position.set(-0.9, 0.7, 0); TRUCK2.add(bed);
  const cover = box(3.6, 1.8, 2.3, mat('#5a6a46')); cover.position.set(-0.9, 1.8, 0); TRUCK2.add(cover);
  for (const s of [-1, 1]) for (const x of [-1.8, 1.8]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), mat('#1a1a1e')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.45, s * 1.1); TRUCK2.add(w); }
  const lamp = box(0.3, 0.14, 0.3, gl('#ff9a2a')); lamp.position.set(1.8, 2.2, 0); TRUCK2.add(lamp); }
TRUCK2.position.set(TX2, 0, -4.2); qs.add(TRUCK2);
const SOL2 = [0, 1, 2].map(i => person(SOLDIER, TX2 - 3.4 + i * 0.9, -2.4, Math.PI / 2));
const FR2 = person(FRIEND, TX2 - 2.6, -2.4, Math.PI / 2);
const BIKE2B = bike('#4a3a5a'); BIKE2B.position.set(TX2 - 7, 0, -1.6); BIKE2B.rotation.z = Math.PI / 2.3; BIKE2B.position.y = 0.3;
const tHero = tag('主人公は、バイクで走り回る不良少年', { size: 36, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tHero);
const tTaken = tag('事故のあと、仲間は軍に連れ去られる', { size: 36, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tTaken);

// ---------- 3段目. 光る高層ビル群（x=180）を見上げる → ふもとの崩れた古い街（x=210）、群衆と盾の列、遠くで爆発 ----------
const CX = 180;
{ const g = box(60, 0.04, 40, mat('#1a1c24')); g.position.set(CX, 0.02, -10); qs.add(g);
  for (let i = 0; i < 12; i++) tower(CX - 14 + (i % 6) * 5.4 + R(), -10 - Math.floor(i / 6) * 8, 3.4, 26 + R() * 24, 3.4, ['#1a2030', '#20283a'][i % 2]); }
const SX = CX + 30;
{ const g = box(40, 0.04, 30, mat('#2a2824')); g.position.set(SX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 9; i++) ruin(SX - 14 + i * 3.6, -14 - R() * 3, 2.4 + R(), 3 + R() * 4, 2.4);
  for (let i = 0; i < 4; i++) tower(SX - 10 + i * 7, -34, 3.4, 30 + R() * 10, 3.4, '#1a2030'); }
const CROWD3 = []; for (let i = 0; i < 12; i++) { const p = person(PAL(i), SX - 4.5 + (i % 6) * 1.5 + R() * 0.4, -3.4 - Math.floor(i / 6) * 1.2, Math.PI); CROWD3.push(p); }
const SIGNS3 = CROWD3.filter((_, i) => i % 3 === 0).map(p => { const s = box(0.8, 0.5, 0.04, mat('#e8e4dc')); s.position.set(p.position.x, 2.5, p.position.z); qs.add(s); return s; });
const SHIELD3 = []; for (let i = 0; i < 7; i++) { const p = person(SOLDIER, SX - 4.2 + i * 1.4, -8.2, 0); const sh = box(0.9, 1.4, 0.08, gl('#9ab0c8', 0.7)); sh.position.set(0, 1.0, 0.4); p.add(sh); SHIELD3.push(p); }
const BOOM3 = new THREE.Mesh(new THREE.SphereGeometry(1.6, 18, 12), gl('#ff8a2a', 0.0)); BOOM3.position.set(SX + 6, 3.5, -16); qs.add(BOOM3);
const SMOKE3 = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.2 + R(), 12, 8), gl('#4a4440', 0.7)); s.position.set(SX + 4 + R() * 4, 4 + i * 1.4, -17 - R() * 2); qs.add(s); SMOKE3.push(s); }
const tCity = tag('見上げるほどの高層ビルと、荒れた古い街', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tCity);
const tRiot = tag('街では、デモと爆発がくり返される', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRiot);

// ---------- 4段目. 白い部屋（x=260）、ベッドの仲間のまわりで物が浮き、ガラスにひび → 夜の道（x=290）を赤いバイクが走り出す ----------
const DX = 260;
{ const fl = box(10, 0.04, 8, mat('#c8ccd4')); fl.position.set(DX, 0.03, -2); qs.add(fl); const bw = box(10, 5, 0.2, mat('#dce0e8')); bw.position.set(DX, 2.5, -5.5); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, 8, mat('#d0d4dc')); sw.position.set(DX + s * 5, 2.5, -2); qs.add(sw); }
  const bed = box(2.2, 0.5, 1.0, mat('#f4f4f4')); bed.position.set(DX, 0.5, -3.2); qs.add(bed); }
const FR4 = person(FRIEND, DX, -3.2, 0); FR4.rotation.x = -Math.PI / 2; FR4.position.set(DX - 0.1, 0.85, -3.7);
const GLASS4 = box(4, 2.4, 0.04, gl('#a8d8f0', 0.3)); GLASS4.position.set(DX, 1.6, -0.8); qs.add(GLASS4);
const CRACK4 = []; for (let i = 0; i < 8; i++) { const c = box(0.9 + R() * 0.6, 0.025, 0.01, gl('#ffffff')); c.position.set(DX + (R() - 0.5) * 0.4, 1.7 + (R() - 0.5) * 0.4, -0.77); c.rotation.z = i * 0.8 + R() * 0.3; qs.add(c); CRACK4.push(c); }
const FLOAT4 = []; for (let i = 0; i < 7; i++) { const o = box(0.25 + R() * 0.2, 0.25 + R() * 0.2, 0.25, mat(['#8a8e98', '#c8c8d0', '#5a6a8a'][i % 3])); qs.add(o); FLOAT4.push(o); }
const AURA4 = new THREE.PointLight('#6ab0ff', 0, 6); AURA4.position.set(DX, 1.6, -3.0); qs.add(AURA4);
const EX4 = DX + 30;
{ const road = box(60, 0.1, 8, mat('#24262e')); road.position.set(EX4, 0.05, -2); qs.add(road);
  for (let i = 0; i < 10; i++) tower(EX4 - 20 + i * 4.4, -16 - R() * 6, 3, 10 + R() * 16, 3, '#141824');
  const fac = box(10, 7, 6, mat('#2a2e3a')); fac.position.set(EX4 + 14, 3.5, -10); qs.add(fac); const fl = box(10.2, 0.3, 6.2, gl('#6ab0ff')); fl.position.set(EX4 + 14, 7.1, -10); qs.add(fl); }
const BIKE4 = bike('#b8302a'); const HERO4 = makePerson(HERO); ride(HERO4); qs.add(HERO4); const TRAIL4 = trail('#ff3a3a', 10);
const tPower = tag('連れ去られた仲間に、不思議な力が目覚める', { size: 33, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tPower);
const tGo = tag('主人公は、仲間を取り戻しに向かう', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tGo);

// ---------- 5段目. 夜の部屋（x=340）テレビ 1988 → 海辺の大きなくぼみ（x=370）と 2019 の札 ----------
const FX5 = 340;
{ const fl = box(10, 0.04, 8, mat('#6a5040')); fl.position.set(FX5, 0.03, -1.4); qs.add(fl); const bw = box(10, 5, 0.2, mat('#d8ccb8')); bw.position.set(FX5, 2.5, -5.4); qs.add(bw);
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(FX5, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(FX5, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, FX5, -1.4, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(FX5, 1.3, -3.8); qs.add(L5);
const N88 = tag('1988', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N88);
const BAYX = FX5 + 30;
{ const sea = box(60, 0.04, 40, mat('#1a3048')); sea.position.set(BAYX, 0.01, -16); qs.add(sea);
  const crater = new THREE.Mesh(new THREE.TorusGeometry(7, 1.4, 10, 40), mat('#3a3630')); crater.rotation.x = Math.PI / 2; crater.position.set(BAYX, 0.3, -18); qs.add(crater);
  const pit = new THREE.Mesh(new THREE.CircleGeometry(6.2, 40), mat('#0e1420')); pit.rotation.x = -Math.PI / 2; pit.position.set(BAYX, 0.05, -18); qs.add(pit);
  for (let i = 0; i < 10; i++) tower(BAYX - 26 + i * 2.2 + (i > 4 ? 30 : 0), -22 - R() * 6, 1.8, 12 + R() * 20, 1.8, '#1a2030'); }
const N2019 = tag('2019', { size: 110, w: 420, h: 170, bg: '#c83a4a', sx: 1.4 }); qs.add(N2019);
const tYear = tag('1988年の、日本のアニメ映画', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tYear);
const tWar = tag('大きな戦争から31年後の、2019年', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWar);

// ---------- 6段目. 決め手（x=420）。工事中の大きな競技場とクレーン、そのまわりに光る新しい首都 → マス5つ（x=450）、アルファベット5文字 ----------
const GX = 420;
{ const g = box(60, 0.04, 40, mat('#1a1c24')); g.position.set(GX, 0.02, -12); qs.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 4, 36, 1, true), new THREE.MeshStandardMaterial({ color: '#5a5e68', side: THREE.DoubleSide })); st.position.set(GX, 2, -16); qs.add(st);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const p = box(0.3, 5 + (i % 3), 0.3, mat('#8a8e98')); p.position.set(GX + Math.cos(a) * 7.6, 2.5, -16 + Math.sin(a) * 7.6); qs.add(p); }
  for (const s of [-1, 1]) { const cr = box(0.4, 14, 0.4, mat('#e8a83a')); cr.position.set(GX + s * 9, 7, -18); qs.add(cr); const arm = box(8, 0.3, 0.3, mat('#e8a83a')); arm.position.set(GX + s * 9 - s * 3, 14, -18); qs.add(arm); }
  for (let i = 0; i < 14; i++) tower(GX - 26 + i * 4 + R(), -32 - R() * 6, 3, 20 + R() * 26, 3, '#1a2030'); }
const BOXES6 = []; const TBX = GX + 30;
{ const wall = box(14, 8, 0.2, mat('#1e2028')); wall.position.set(TBX, 4, -3.2); qs.add(wall); }
for (let i = 0; i < 5; i++) { const b = tag('？', { size: 80, w: 150, h: 150, bg: '#f4f0e6', color: '#14161c', sx: 0.42 }); b.position.set(TBX - 1.0 + i * 0.5, 2.3, -3.0); qs.add(b); BOXES6.push(b); }
const AB6 = tag('A B C … アルファベット', { size: 50, w: 760, h: 120, bg: '#e6b450', color: '#14161c', sx: 1.7 }); qs.add(AB6);
const tNeo = tag('舞台は、新しい首都「ネオ東京」', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tNeo);
const tTitle = tag('タイトルは、アルファベット5文字', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tNight, tKid, tHero, tTaken, tCity, tRiot, tPower, tGo, tYear, tWar, tNeo, tTitle, Q1, N88, N2019, AB6, ...BOXES6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }
function placeRider(b, p, x, z, ry = 0) { b.position.set(x, 0, z); b.rotation.set(0, ry, 0); p.position.set(x - 0.25 * Math.cos(ry), 0.12, z + 0.25 * Math.sin(ry)); p.rotation.set(0, ry + Math.PI / 2, 0); }

function shotRide(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -2); S.hemi.intensity = 1.1; S.key.intensity = 0.8; S.darken(0.5, '#04060c');
  const k = quiz ? 3.6 : t;
  const stop = k > 4.6;
  BIKES1.forEach((b, i) => { const lane = [-1.0, 0.6, -2.6, 1.8][i]; const lag = [0, 1.6, 2.8, 0.8][i];
    const x = stop ? AX + 1.6 - lag * 0.9 : AX - 5 + k * 2.2 - lag; placeRider(b, RIDERS1[i], x, -2 + lane * 0.5 - 0.3, 0);
    TRAILS1[i].position.set(x - 5.3, 0.7, -2 + lane * 0.5 - 0.3); TRAILS1[i].visible = !stop; });
  KID1.visible = k > 2.2; KID1.position.set(AX + 6, 0, -2.4);
  FLASH1.material.opacity = stop ? Math.max(0, 0.75 - (k - 4.6) * 0.5) : 0; FLASH1.scale.setScalar(stop ? 1 + (k - 4.6) * 1.2 : 1);
  SPARK1.forEach(s => { s.visible = stop && k < 7.5; const c = k - 4.6; s.position.set(AX + 3.6 + s.userData.v.x * c * 0.3, 0.6 + s.userData.v.y * c * 0.3 - c * c * 0.4, -2.4 + s.userData.v.z * c * 0.3); });
  if (!stop) { const lx = AX - 5 + k * 2.2; look(lx + 3.2, 1.5, 3.0, lx + 0.6, 0.8, -2.4, 60); }
  else { const v = ease(clamp((k - 4.6) / 4.4)); look(AX + lerp(9.6, 9.2, v), lerp(1.4, 1.6, v), lerp(1.6, 1.2, v), AX + 5, 0.8, -2.4, 56); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tNight, 1.05); pin(tKid, 1.05);
  if (!quiz) { tNight.userData.pop((t - 1.0) / 0.35); if (t > 4.4) tNight.visible = false; tKid.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotGang(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.4, '#06040c');
    HERO2.userData.head.rotation.y = Math.sin(t * 1.2) * 0.2; PALS2.forEach((p, i) => { p.userData.arms[0].rotation.x = Math.sin(t * 2 + i) * 0.3; });
    const u = ease(t / 4.3); look(BX + lerp(2.6, 1.8, u), lerp(1.6, 1.7, u), lerp(2.6, 1.6, u), BX + 0.2, 1.2, -3.4, 58); }
  else { const c = t - 4.3; S.aim(TX2, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.55, '#04060c');
    const u = clamp((c - 0.4) / 2.6);
    SOL2.forEach((p, i) => { p.position.x = TX2 - 3.4 + i * 0.9 + u * 1.6; poseWalk(p, c * 6 + i, u > 0 && u < 1 ? 1 : 0); });
    FR2.position.x = TX2 - 2.6 + u * 1.6; poseWalk(FR2, c * 6, u > 0 && u < 1 ? 0.6 : 0); FR2.userData.head.rotation.x = 0.3;
    const v = ease(clamp(c / 3.7)); look(TX2 + lerp(-5.6, -4.8, v), lerp(1.8, 2.0, v), lerp(3.6, 2.8, v), TX2 - 1.2, 1.2, -3.0, 58); }
  pin(tHero, 1.05); pin(tTaken, 1.05);
  tHero.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tHero.visible = false; tTaken.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -12); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.6, '#04060c');
    const u = ease(t / 4.3); look(CX + lerp(-2, 2, u), 1.6, 8, CX, lerp(14, 26, u), -14, 64); }
  else { const c = t - 4.3; S.aim(SX, -6); S.hemi.intensity = 0.95; S.key.intensity = 0.7; S.darken(0.3, '#0c0604');
    CROWD3.forEach((p, i) => { p.userData.arms[1].rotation.x = -2.6 + Math.sin(c * 4 + i) * 0.3; });
    SIGNS3.forEach((s, i) => { s.position.y = 2.5 + Math.sin(c * 4 + i * 3) * 0.1; });
    const b = clamp((c - 1.0) / 1.2); BOOM3.material.opacity = b > 0 && b < 1 ? 0.9 * (1 - b) : 0; BOOM3.scale.setScalar(0.4 + b * 1.6);
    SMOKE3.forEach((s, i) => { s.position.y = 4 + i * 1.4 + c * 0.3; });
    const v = ease(clamp(c / 3.7)); look(SX + lerp(1.6, 0.8, v), lerp(3.4, 3.6, v), lerp(4.0, 3.2, v), SX + 0.6, 1.6, -7, 62); }
  pin(tCity, 1.05); pin(tRiot, 1.05);
  tCity.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tCity.visible = false; tRiot.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPower(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.6;
    AURA4.intensity = 2 + Math.sin(t * 6) * 1.2;
    FLOAT4.forEach((o, i) => { const a = i / FLOAT4.length * Math.PI * 2 + t * 0.6; const h = clamp((t - 0.6) / 1.4); o.position.set(DX + Math.cos(a) * 1.4, 0.2 + h * (1.2 + Math.sin(t * 2 + i) * 0.2), -3.2 + Math.sin(a) * 0.8); o.rotation.set(t + i, t * 0.7, 0); });
    CRACK4.forEach((c, i) => { c.visible = t > 2.2 + i * 0.12; });
    const u = ease(t / 4.3); look(DX + lerp(0.6, 0.3, u), lerp(2.2, 2.0, u), lerp(2.6, 1.6, u), DX, 1.0, -3.2, 60); }
  else { const c = t - 4.3; S.aim(EX4 - 8 + c * 5.2, -2); S.hemi.intensity = 1.1; S.key.intensity = 0.8; S.darken(0.55, '#04060c');
    const x = EX4 - 8 + c * 5.2; placeRider(BIKE4, HERO4, x, -1.8, 0); TRAIL4.position.set(x - 5.8, 0.7, -1.8);
    const v = ease(clamp(c / 3.7)); look(x + 3.2, 1.5, 2.8, x + 0.6, 0.8, -2.0, 60); }
  pin(tPower, 1.05); pin(tGo, 1.05);
  tPower.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tPower.visible = false; tGo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(FX5, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N88.position.set(FX5, 1.3, -4.6); N88.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(FX5 + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), FX5, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(BAYX, -16); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.4, '#0a0c18');
    N2019.position.set(BAYX, 7.5, -18); N2019.scale.multiplyScalar(1); N2019.userData.pop((c - 0.8) / 0.3); N2019.scale.multiplyScalar(4);
    const v = ease(clamp(c / 4.7)); look(BAYX + lerp(-2, 2, v), lerp(16, 15, v), lerp(6, 3, v), BAYX, 2, -18, 60); }
  pin(tYear, 1.05); pin(tWar, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tWar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(GX, -16); S.hemi.intensity = 1.1; S.key.intensity = 0.9; S.darken(0.45, '#04060c');
    const u = ease(t / 3.4); look(GX + lerp(-6, -2, u), lerp(6, 8, u), lerp(8, 5, u), GX, 3, -16, 62); }
  else { const c = t - 3.4; S.aim(TBX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#08080a');
    BOXES6.forEach((b, i) => b.userData.pop((c - 0.2 - i * 0.15) / 0.25));
    AB6.position.set(TBX, 1.55, -3.0); AB6.userData.pop((c - 1.2) / 0.3);
    look(TBX, 2.1, lerp(2.0, 1.8, ease(clamp(c / 3.6))), TBX, 2.0, -3, 58); }
  pin(tNeo, 1.05); pin(tTitle, 1.05);
  if (!late) tNeo.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の道に戻る）
  shotRide(3.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRide(t, 0) },
  { a: 9, b: 17, f: shotGang },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotPower },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.0, 4.6, '夜の道を、<br>仲間とバイクで飛ばす。'],
  [4.6, 9.0, 'その前に、<br>不思議な子どもが。'],
  [9.2, 13.2, '主人公は、バイクで<br>走り回る不良少年。'],
  [13.2, 17.0, '事故のあと、仲間は<br>軍に連れ去られる。'],
  [17.2, 21.0, '見上げるほどの高層ビルと、<br>荒れた古い街。'],
  [21.0, 25.0, '街では、デモと爆発が<br>くり返される。'],
  [25.2, 29.0, '連れ去られた仲間に、<br>不思議な力が目覚める。'],
  [29.0, 33.0, '主人公は、仲間を<br>取り戻しに向かう。'],
  [33.2, 37.4, '1988年の、<br>日本のアニメ映画。'],
  [37.4, 41.8, '大きな戦争から31年後の、<br>2019年。'],
  [42.2, 45.6, '舞台は、新しい首都<br>「ネオ東京」。'],
  [45.6, 49.0, 'タイトルは、<br>アルファベット5文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>AKIRA。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q270', v2: true, answer: 'AKIRA',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 27010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.8, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.8, 'bubble'], [4.6, 'alarm', 0.4], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.4, 'drone', 0.4], [21.4, 'whoosh'], [22.4, 'poof'], [25.0, 'whoosh'], [27.4, 'buzz', 0.4], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [45.8, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'AKIRA': 'アキラ', '夜の道': 'よるのみち', '仲間': 'なかま', '飛ばす': 'とばす', '不思議な子ども': 'ふしぎなこども', '前に': 'まえに', '主人公': 'しゅじんこう', '走り回る': 'はしりまわる', '不良少年': 'ふりょうしょうねん', '事故': 'じこ', '軍に連れ去られる': 'ぐんにつれさられる', '見上げる': 'みあげる', '高層ビル': 'こうそうビル', '荒れた古い街': 'あれたふるいまち', '街では': 'まちでは', '爆発': 'ばくはつ', '連れ去られた': 'つれさられた', '不思議な力': 'ふしぎなちから', '目覚める': 'めざめる', '取り戻しに向かう': 'とりもどしにむかう', '1988年': 'せんきゅうひゃくはちじゅうはちねん', '日本のアニメ映画': 'にほんのアニメえいが', '大きな戦争': 'おおきなせんそう', '31年後': 'さんじゅういちねんご', '2019年': 'にせんじゅうきゅうねん', '舞台': 'ぶたい', '新しい首都': 'あたらしいしゅと', 'ネオ東京': 'ネオとうきょう', '5文字': 'ごもじ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夜の道を、仲間とバイクで飛ばす。その前に、不思議な子どもが。事故のあと、仲間は連れ去られて――。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', 'アニメ映画', '名作アニメ'],
  },
});
applyQuizCards({ answer: 'AKIRA', info: 'Netflix・U-NEXT｜アニメ映画・124分', answerSize: 150 });
