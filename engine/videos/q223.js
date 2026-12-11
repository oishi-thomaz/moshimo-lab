import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #223 ミッション：インポッシブル／ゴースト・プロトコル（映画・アメリカ・2011年・132分。Prime Video・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/mitsushiyon-inpotsushiburu-gosutopurotokoru（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄（Prime Video・U-NEXT・Hulu・WOWOWオンデマンド 見放題）で2026/12/11確認。
//   Filmarks 3.9・レビュー111,182件 filmarks.com/movies/23934（上映日 2011年12月16日・アメリカ・132分））
// 確かめた事実（2026/12/11）：
//   ・JustWatch の作品紹介（公式のあらすじ）：ロシア・クレムリン爆破事件の犯行容疑がかけられた主人公。アメリカ大統領は政府の関与への疑いを
//     避けるべく、ゴースト・プロトコルを発令。主人公と仲間は組織から登録を消されるも、新たなミッションを言い渡される。真犯人への接近を図る主人公は、
//     世界一の高層ビル、ブルジュ・ハリファの高層階へ外部からの侵入にチャレンジする。
//   ・JustWatch 日本版の同じシリーズ：ミッション：インポッシブル（1996）・フォールアウト（2018）ほか
// 構成（ヒント6段）：1 古い宮殿で、大爆発・その場にいた男が、犯人にされた → 2 主人公は、極秘組織の工作員・政府は、関わりを否定した
//   → 3 組織ごと、なかったことにされる・残ったのは、わずかな仲間だけ → 4 それでも、新しい任務が届く・ねらいは、真犯人に近づくこと
//   → 5 2011年の、アメリカ映画・大人気スパイ映画シリーズ → 6 決め手：世界一高いビルに、外から侵入・発令されたのは、ゴースト・プロトコル
// 真犯人の正体・任務がどうなるか・結末は言わない。人物の名前は字幕・札・小物に出さない。映画の映像・ポスター・ロゴ・テーマ曲・俳優の顔・
//   有名な場面の構図（ビルの外壁をよじ登る場面・砂嵐のカーチェイスなど）は使わない。人と建物は汎用の3D
const S = quizStage({ bg: '#141a26', floor: '#2a2c34', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(22310);

const AGENT = { skin: '#e8c0a0', hair: '#3a2a1c', shirt: '#1e2026', pants: '#1e2026' };
const TEAM = [AGENT, { skin: '#f0c8a8', hair: '#c8a060', shirt: '#3a3a44', pants: '#2a2a30' }, { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#5a2a3a', pants: '#2a2a30', long: true }, { skin: '#d8b090', hair: '#2a2420', shirt: '#4a5a6a', pants: '#2a2a30' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function onion(x, y, z, r, c) { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(c)); d.scale.y = 1.2; g.add(d); const t = new THREE.Mesh(new THREE.ConeGeometry(r * 0.5, r * 1.4, 12), mat(c)); t.position.y = r * 1.5; g.add(t); g.position.set(x, y, z); qs.add(g); return g; }

// ---------- 1段目. 夜の古い宮殿（x=20）。玉ねぎ形の屋根の建物が閃光と煙につつまれる → 瓦礫の前で、腕をつかまれる黒いスーツの男 ----------
const AX = 20;
{ const g = box(50, 0.04, 40, mat('#3a3a40')); g.position.set(AX, 0.02, -10); qs.add(g);
  const wall = box(30, 2.4, 1.2, mat('#8a2a24')); wall.position.set(AX, 1.2, -12); qs.add(wall); for (let i = 0; i < 15; i++) { const m = box(0.8, 0.8, 1.2, mat('#8a2a24')); m.position.set(AX - 14 + i * 2, 2.8, -12); qs.add(m); }
  const pal = box(14, 7, 6, mat('#d8ccb0')); pal.position.set(AX, 3.5, -20); qs.add(pal);
  for (let i = 0; i < 12; i++) { const w = box(0.7, 1.4, 0.04, gl('#f0d890')); w.position.set(AX - 6 + (i % 6) * 2.4, 2.2 + Math.floor(i / 6) * 2.6, -16.96); qs.add(w); }
  onion(AX - 4, 9, -20, 1.4, '#e6b450'); onion(AX + 4, 9, -20, 1.4, '#4a8a5a'); onion(AX, 10.4, -20, 1.8, '#e6b450');
  for (const k of [-1, 1]) { const tw = box(2, 10, 2, mat('#9a2e28')); tw.position.set(AX + k * 12, 5, -12); qs.add(tw); const sp = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3, 4), mat('#2a6a3a')); sp.rotation.y = Math.PI / 4; sp.position.set(AX + k * 12, 11.5, -12); qs.add(sp); } }
const BLAST1 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), gl('#ffb040', 0.9)); BLAST1.position.set(AX + 2, 4, -16.5); qs.add(BLAST1);
const BL1 = new THREE.PointLight('#ff9a40', 0, 40); BL1.position.set(AX + 2, 5, -14); qs.add(BL1);
const SMOKE1 = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.8 + R() * 0.8, 10, 8), gl('#3a3a40', 0.75)); s.userData = { a: R() * 6.28, r: R(), v: 0.6 + R() * 0.6 }; qs.add(s); SMOKE1.push(s); }
const ARRX = AX + 40;
{ const g = box(30, 0.04, 20, mat('#3a3a40')); g.position.set(ARRX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 10; i++) { const d = box(0.4 + R() * 0.8, 0.3 + R() * 0.5, 0.4 + R() * 0.8, mat(['#8a7a6a', '#6a5a4a', '#5a5a5a'][i % 3])); d.position.set(ARRX - 3 + R() * 6, 0.2, -5 - R() * 2); d.rotation.y = R() * 3; qs.add(d); }
  const wl = box(12, 5, 0.6, mat('#8a2a24')); wl.position.set(ARRX, 2.5, -8); qs.add(wl); }
const MAN1 = person(AGENT, ARRX, -3.4, 0);
const COPS1 = [person({ skin: '#f0c8a8', hair: '#2a2420', shirt: '#3a4a3a', pants: '#2a2a2a' }, ARRX - 0.7, -3.6, 0.6), person({ skin: '#e8c0a0', hair: '#1a1a1a', shirt: '#3a4a3a', pants: '#2a2a2a' }, ARRX + 0.7, -3.6, -0.6)];
const RED1 = new THREE.PointLight('#ff3030', 0, 14); RED1.position.set(ARRX - 2, 2.5, -1); qs.add(RED1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tBoom = tag('古い宮殿で、大爆発', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tBoom);
const tFrame = tag('その場にいた男が、犯人にされた', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tFrame);

// ---------- 2段目. 暗い通路（x=100）。耳に小さな無線、壁ぞいに進む黒いスーツの男 → テレビの会見、演台で首を横にふる人影 ----------
const BX = 100;
room(BX, 4, 16, '#4a4e58', '#2a2c34', -12);
{ for (let i = 0; i < 5; i++) { const l = box(0.6, 0.06, 0.6, gl('#c8e0ff')); l.position.set(BX, 4.9, -10 + i * 3); qs.add(l); } }
const CL2 = new THREE.PointLight('#c8e0ff', 3, 10); CL2.position.set(BX, 4, -3); qs.add(CL2);
const SPY2 = person(AGENT, BX - 1.2, -6, 0); const EAR2 = box(0.04, 0.08, 0.04, mat('#e8e8e8')); EAR2.position.set(-0.21, 1.76, 0.04); SPY2.add(EAR2);
const NEWSX = BX + 30;
room(NEWSX, 8, 6, '#c8bca8', '#5a4a3a', -4);
const TV2 = box(3.4, 2.0, 0.06, gl('#2a4a7a')); TV2.position.set(NEWSX, 2.2, -3.86); qs.add(TV2);
const POD2 = box(0.8, 0.7, 0.02, gl('#6a5a4a')); POD2.position.set(NEWSX, 1.65, -3.8); qs.add(POD2);
const FIG2 = new THREE.Group(); { const b = box(0.7, 0.6, 0.02, gl('#14161c')); b.position.y = 0; FIG2.add(b); const h = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), gl('#14161c')); h.position.y = 0.48; FIG2.add(h); } FIG2.position.set(NEWSX, 2.25, -3.79); qs.add(FIG2);
const FLAG2 = box(0.5, 0.34, 0.02, gl('#e8e8e8')); FLAG2.position.set(NEWSX + 1.1, 2.6, -3.8); qs.add(FLAG2);
const VIEW2 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, NEWSX - 0.6, -0.8, Math.PI); sit(VIEW2);
const tAgent = tag('主人公は、極秘組織の工作員', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tAgent);
const tDeny = tag('政府は、関わりを否定した', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tDeny);

// ---------- 3段目. 白い部屋（x=180）。壁いっぱいの顔写真のカードが、1枚ずつ灰色に消えていく → 雪の道ばたの車に、4人だけ ----------
const CX = 180;
room(CX, 10, 8, '#d8dce4', '#8a8e96', -5.4);
const CARDS3 = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const g = new THREE.Group(); const b = box(1.0, 0.7, 0.02, mat('#f4f4f4')); g.add(b); const f = box(0.3, 0.36, 0.02, mat(['#c8a888', '#e0c0a0', '#b88a6a'][(r + c) % 3])); f.position.set(-0.26, 0.04, 0.012); g.add(f);
  for (let k = 0; k < 3; k++) { const l = box(0.4, 0.05, 0.02, mat('#8a8e96')); l.position.set(0.2, 0.14 - k * 0.12, 0.012); g.add(l); } g.position.set(CX - 3.2 + c * 1.28, 1.4 + r * 0.9, -5.28); qs.add(g); g.userData.k = R(); CARDS3.push(g); }
const SNOWX = CX + 40;
{ const g = box(40, 0.04, 30, mat('#e8eef4')); g.position.set(SNOWX, 0.02, -8); qs.add(g); const rd = box(6, 0.02, 30, mat('#6a6e76')); rd.position.set(SNOWX, 0.03, -8); qs.add(rd);
  for (let i = 0; i < 10; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.6, 8), mat('#2e4a3a')); t.position.set(SNOWX + (i % 2 ? 6 : -6) + R(), 1.8, -2 - i * 2.4); qs.add(t); } }
const VAN3 = new THREE.Group(); { const b = box(2.0, 1.6, 4.4, mat('#3a3e48')); b.position.y = 1.1; VAN3.add(b); const w = box(1.8, 0.7, 0.06, gl('#8ab0d0')); w.position.set(0, 1.5, 2.22); VAN3.add(w);
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12), mat('#141414')); wh.rotation.z = Math.PI / 2; wh.position.set(a * 1.0, 0.36, z * 1.4); VAN3.add(wh); } } VAN3.position.set(SNOWX + 0.4, 0, -6); qs.add(VAN3);
const TEAM3 = TEAM.map((o, i) => person(o, SNOWX - 1.6 + i * 0.9, -2.8, Math.PI * 0.95));
const FLAKES3 = []; for (let i = 0; i < 60; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 4), gl('#ffffff')); f.userData = { x: (R() - 0.5) * 12, z: -1 - R() * 9, p: R() }; qs.add(f); FLAKES3.push(f); }
const tErase = tag('組織ごと、なかったことにされる', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tErase);
const tFew = tag('残ったのは、わずかな仲間だけ', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFew);

// ---------- 4段目. 走る車の中（x=260）。小さな画面に新しい指令が光る → 夜の高速道路を、ライトをつけた車が走る ----------
const DX = 260;
{ const g = box(20, 0.04, 20, mat('#14161c')); g.position.set(DX, 0.02, -6); qs.add(g); const seat = box(3, 0.4, 1.4, mat('#2a2a30')); seat.position.set(DX, 0.6, -3.4); qs.add(seat); const sb = box(3, 1.2, 0.3, mat('#2a2a30')); sb.position.set(DX, 1.3, -4.1); qs.add(sb);
  const roof = box(3.2, 0.1, 3, mat('#1e1e24')); roof.position.set(DX, 2.6, -3.2); qs.add(roof); }
const PHONE4 = box(0.5, 0.06, 0.32, mat('#1a1a1a')); PHONE4.position.set(DX, 1.0, -2.6); qs.add(PHONE4);
const SCR4 = box(0.44, 0.01, 0.26, gl('#40c8ff')); SCR4.position.set(DX, 1.035, -2.6); qs.add(SCR4);
const LINES4 = []; for (let i = 0; i < 4; i++) { const l = box(0.3 - i * 0.04, 0.012, 0.025, gl('#e8f8ff')); l.position.set(DX - 0.04, 1.045, -2.68 + i * 0.05); qs.add(l); LINES4.push(l); }
const SPY4 = person(AGENT, DX + 0.2, -3.4, Math.PI); sit(SPY4, 0.2); SPY4.userData.arms.forEach(a => a.rotation.x = -1.0);
const HWX = DX + 40;
{ const g = box(60, 0.04, 40, mat('#101218')); g.position.set(HWX, 0.02, -10); qs.add(g); const rd = box(8, 0.02, 60, mat('#2a2c34')); rd.position.set(HWX, 0.03, -10); qs.add(rd);
  for (let i = 0; i < 14; i++) { const ln = box(0.16, 0.02, 1.6, gl('#e8e0a0')); ln.position.set(HWX, 0.05, 10 - i * 4); qs.add(ln); }
  for (let i = 0; i < 10; i++) { const p = box(0.12, 5, 0.12, mat('#4a4a50')); p.position.set(HWX + 5, 2.5, 10 - i * 6); qs.add(p); const lt = box(0.8, 0.12, 0.3, gl('#ffd890')); lt.position.set(HWX + 4.6, 5, 10 - i * 6); qs.add(lt); }
  for (let i = 0; i < 8; i++) { const h = 6 + R() * 14; const b = box(4, h, 4, mat('#1e222c')); b.position.set(HWX - 16 + (i % 2) * 34, h / 2, -20 - i * 4); qs.add(b); } }
const CAR4 = new THREE.Group(); { const b = box(1.9, 0.8, 4.2, mat('#3a3e48')); b.position.y = 0.6; CAR4.add(b); const c = box(1.6, 0.6, 2.2, mat('#2a2e38')); c.position.set(0, 1.25, -0.2); CAR4.add(c);
  for (const k of [-1, 1]) { const h = box(0.36, 0.16, 0.04, gl('#fff6d0')); h.position.set(k * 0.6, 0.65, 2.12); CAR4.add(h); const t = box(0.36, 0.14, 0.04, gl('#ff3030')); t.position.set(k * 0.6, 0.7, -2.12); CAR4.add(t); } } qs.add(CAR4);
const HL4 = new THREE.SpotLight('#fff6d0', 30, 30, 0.5, 0.6, 1.2); qs.add(HL4); qs.add(HL4.target);
const tNew = tag('それでも、新しい任務が届く', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tNew);
const tChase = tag('ねらいは、真犯人に近づくこと', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tChase);

// ---------- 5段目. テレビ（x=340）2011 → 棚にならぶ4本のフィルム缶 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb); const shelf = box(2.4, 0.1, 0.6, mat('#8a6a4a')); shelf.position.set(EX + 2.4, 1.4, -5.0); qs.add(shelf); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const CANS5 = []; for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 24), new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: 0.7, roughness: 0.35 })); c.rotation.x = Math.PI / 2; c.position.set(EX + 1.6 + i * 0.55, 1.72, -5.0); qs.add(c); CANS5.push(c); }
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.2, -1.2, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.PointLight('#ffe8a0', 0, 5); SP5.position.set(EX + 2.4, 2.6, -3.8); qs.add(SP5);
const N11 = tag('2011', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N11);
const t2011 = tag('2011年の、アメリカ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2011);
const tSeries = tag('大人気スパイ映画シリーズ', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tSeries);

// ---------- 6段目. 決め手（x=420）。机の上で青く光る手袋 → 砂の街の夕暮れ、雲を突きぬける世界一高いビルを下から見上げる ----------
const FX = 420;
room(FX, 8, 6, '#3a3e48', '#22242a', -4);
{ const t = box(2.4, 0.08, 1.2, mat('#4a4e58')); t.position.set(FX, 0.9, -2.6); qs.add(t); }
const GLOVES6 = [0, 1].map(i => { const g = new THREE.Group(); const p = box(0.26, 0.05, 0.34, mat('#1e2026')); g.add(p); for (let k = 0; k < 4; k++) { const f = box(0.05, 0.04, 0.2, mat('#1e2026')); f.position.set(-0.09 + k * 0.06, 0, 0.26); g.add(f); }
  const pad = box(0.22, 0.01, 0.28, gl('#40b0ff')); pad.position.y = 0.03; g.add(pad); g.position.set(FX - 0.3 + i * 0.6, 0.96, -2.6); g.rotation.y = (i ? -0.2 : 0.2); qs.add(g); g.userData.pad = pad; return g; });
const GL6 = new THREE.PointLight('#40b0ff', 2, 4); GL6.position.set(FX, 1.6, -2.4); qs.add(GL6);
const TOWX = FX + 40;
{ const g = box(80, 0.04, 60, mat('#c8a878')); g.position.set(TOWX, 0.02, -20); qs.add(g);
  const tiers = [[6, 40], [4.6, 70], [3.2, 100], [2.0, 125], [1.0, 140]]; tiers.forEach(([w, h], i) => { const b = box(w, h, w, new THREE.MeshStandardMaterial({ color: '#a8c0d8', metalness: 0.6, roughness: 0.25 })); b.position.set(TOWX + (i % 2 ? 0.6 : -0.6) * (i ? 1 : 0), h / 2, -40); qs.add(b); });
  const sp = box(0.3, 30, 0.3, mat('#d8e0e8')); sp.position.set(TOWX, 155, -40); qs.add(sp);
  for (let i = 0; i < 8; i++) { const h = 8 + R() * 16; const b = box(5, h, 5, mat(['#c8b898', '#b8a888', '#d8c8a8'][i % 3])); b.position.set(TOWX - 26 + i * 7.4, h / 2, -22 - (i % 3) * 4); qs.add(b); } }
const TEAM6 = TEAM.slice(0, 3).map((o, i) => person(o, TOWX - 1 + i * 1.0, -2, Math.PI));
const tTower = tag('世界一高いビルに、外から侵入', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tTower);
const tGhost = tag('発令されたのは、ゴースト・プロトコル', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tGhost);

// ---------- shots ----------
const ALL = [tBoom, tFrame, tAgent, tDeny, tErase, tFew, tNew, tChase, t2011, tSeries, tTower, tGhost, Q1, N11];
function base() { S.reset(); ALL.forEach(x => x.visible = false); BL1.intensity = 0; RED1.intensity = 0; SP5.intensity = 0; }

function shotBlast(t, quiz = 0) { // 1段目 0〜9：古い宮殿で、大爆発。その場にいた男が、犯人にされた（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -14); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#04060e');
    const b = clamp((k + 0.4) / 0.6); BLAST1.scale.setScalar(0.3 + b * 3.4 + Math.sin(k * 9) * 0.1); BLAST1.material.opacity = 0.9 - clamp((k - 0.6) / 3) * 0.5; BL1.intensity = 30 * (1 - clamp((k - 0.4) / 3.5)) + 6;
    SMOKE1.forEach(s => { const d = s.userData; const r = 1.5 + k * d.v * 1.6; s.position.set(AX + 2 + Math.cos(d.a) * r, 4 + k * d.v * 1.4 + d.r * 2, -16 + Math.sin(d.a) * r * 0.5); });
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-3, -2, u), lerp(1.8, 2.0, u), lerp(8, 6, u), AX + 1, 7.4, -16, 62);
    Q1.position.set(AX - 1.0, 3.0, 0.9); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(ARRX, -4); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.8, '#04060e'); RED1.intensity = Math.floor(c * 3) % 2 ? 8 : 2;
    COPS1.forEach((p, i) => { p.position.x = ARRX + (i ? 0.55 : -0.55); p.userData.arms[i ? 0 : 1].rotation.x = -1.3; });
    MAN1.userData.head.rotation.x = 0.2; MAN1.userData.head.rotation.y = Math.sin(c * 2) * 0.3;
    const v = ease(clamp(c / 4.6)); look(ARRX + lerp(0.8, 0.5, v), lerp(1.7, 1.6, v), lerp(0.6, -0.4, v), ARRX, 1.4, -3.6, 56); }
  pin(tBoom, 1.05); pin(tFrame, 1.05);
  if (!quiz) { tBoom.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tBoom.visible = false; tFrame.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotAgent(t) { // 2段目 9〜17：主人公は、極秘組織の工作員。政府は、関わりを否定した
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -6); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.6, '#04060e');
    SPY2.position.z = -6 + t * 0.7; poseWalk(SPY2, t * 5, 0.6); SPY2.userData.arms[0].rotation.x = -2.2; SPY2.userData.head.rotation.y = Math.sin(t * 1.6) * 0.4; CL2.position.z = SPY2.position.z + 1;
    const u = ease(t / 4.3); look(BX + 0.6, 1.7, SPY2.position.z + lerp(3.2, 2.6, u), BX - 1.0, 1.4, SPY2.position.z, 56); }
  else { const c = t - 4.3; S.aim(NEWSX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.25; S.darken(0.8, '#04060e');
    FIG2.rotation.y = Math.sin(c * 5) * 0.25; TV2.material.color.setHSL(0.6, 0.4, 0.34 + Math.sin(c * 2) * 0.03);
    const v = ease(clamp(c / 3.7)); look(NEWSX + lerp(0.6, 0.3, v), lerp(1.8, 1.9, v), lerp(1.4, 0.4, v), NEWSX, 2.1, -3.8, 56); }
  pin(tAgent, 1.05); pin(tDeny, 1.05);
  tAgent.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAgent.visible = false; tDeny.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotErase(t) { // 3段目 17〜25：組織ごと、なかったことにされる。残ったのは、わずかな仲間だけ
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.8;
    CARDS3.forEach(g => { const off = t > 0.6 + g.userData.k * 3.2; g.children[0].material = off ? mat('#5a5e66') : mat('#f4f4f4'); g.children[1].visible = !off; });
    const u = ease(t / 4.3); look(CX + lerp(0.6, 0.2, u), lerp(2.6, 2.6, u), lerp(2.6, 1.4, u), CX, 2.6, -5.2, 58); }
  else { const c = t - 4.3; S.aim(SNOWX, -4); S.hemi.intensity = 1.1; S.key.intensity = 0.8; qs.background.set('#9aa8b8'); qs.fog.color.set('#9aa8b8');
    FLAKES3.forEach(f => { const u = (c * 0.2 + f.userData.p) % 1; f.position.set(SNOWX + f.userData.x, 4.4 - u * 4.4, f.userData.z); });
    TEAM3.forEach((p, i) => p.userData.head.rotation.y = Math.sin(c * 0.8 + i) * 0.3);
    const v = ease(clamp(c / 3.7)); look(SNOWX + lerp(-0.6, -0.4, v), lerp(1.9, 1.8, v), lerp(3.6, 2.6, v), SNOWX - 0.2, 1.3, -3.6, 58); }
  pin(tErase, 1.05); pin(tFew, 1.05);
  tErase.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tErase.visible = false; tFew.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMission(t) { // 4段目 25〜33：それでも、新しい任務が届く。ねらいは、真犯人に近づくこと
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.9, '#02030a');
    LINES4.forEach((l, i) => l.visible = t > 0.8 + i * 0.35); SCR4.material.color.set(t > 0.6 ? '#40c8ff' : '#0a2a3a');
    const u = ease(t / 4.3); look(DX + lerp(0.5, 0.3, u), lerp(2.0, 1.85, u), lerp(-1.4, -1.8, u), DX, 1.0, -2.6, 56); }
  else { const c = t - 4.3; S.aim(HWX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.8, '#02030a');
    const z = 6 - c * 6; CAR4.position.set(HWX - 1.8, 0, z); HL4.position.set(HWX - 1.8, 0.8, z - 2.2); HL4.target.position.set(HWX - 1.8, 0, z - 12);
    const v = ease(clamp(c / 3.7)); look(HWX + lerp(3.0, 2.0, v), lerp(3.0, 2.4, v), z + lerp(-7, -6, v), HWX - 1.8, 0.8, z, 58); }
  pin(tNew, 1.05); pin(tChase, 1.05);
  tNew.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNew.visible = false; tChase.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2011年の、アメリカ映画。大人気スパイ映画シリーズ
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N11.position.set(EX - 1.2, 1.3, -4.6); N11.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N11.visible = false;
  SP5.intensity = t > 4.3 ? 2.6 : 0; CANS5.forEach((c, i) => { c.visible = t > 4.3 + i * 0.3; c.rotation.z = t * 0.6; });
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + 2.4, lerp(2.0, 1.95, v), lerp(-1.4, -2.0, v), EX + 2.4, 1.7, -5.0, 56); }
  pin(t2011, 1.05); pin(tSeries, 1.05);
  t2011.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2011.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTower(t) { // 6段目 42〜49（決め手）：世界一高いビルに、外から侵入。発令されたのは、ゴースト・プロトコル
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.85, '#02040a');
    GLOVES6.forEach((g, i) => { g.userData.pad.material.color.setHSL(0.57, 1, 0.45 + Math.sin(t * 4 + i) * 0.12); });
    const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(1.9, 1.7, u), lerp(-1.0, -1.5, u), FX, 0.95, -2.6, 56); }
  else { const c = t - 3.4; S.aim(TOWX, -30); S.hemi.intensity = 1.1; S.key.intensity = 1.0; qs.background.set('#e8a870'); qs.fog.color.set('#e8a870'); qs.fog.far = 400;
    TEAM6.forEach((p, i) => { p.userData.head.rotation.x = -0.5; });
    const v = ease(clamp(c / 3.6)); look(TOWX + lerp(2.4, 1.8, v), lerp(1.2, 1.0, v), lerp(4.0, 3.2, v), TOWX, lerp(40, 70, v), -40, 64); }
  pin(tTower, 1.05); pin(tGhost, 1.05);
  if (!late) tTower.userData.pop((t - 0.3) / 0.35); else tGhost.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（宮殿の爆発に戻る）
  shotBlast(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBlast(t, 0) },
  { a: 9, b: 17, f: shotAgent },
  { a: 17, b: 25, f: shotErase },
  { a: 25, b: 33, f: shotMission },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTower },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '古い宮殿で、<br>大爆発。'],
  [4.6, 9.0, 'その場にいた男が、<br>犯人にされた。'],
  [9.2, 13.2, '主人公は、<br>極秘組織の工作員。'],
  [13.2, 17.0, '政府は、<br>関わりを否定した。'],
  [17.2, 21.0, '組織ごと、<br>なかったことにされる。'],
  [21.0, 25.0, '残ったのは、<br>わずかな仲間だけ。'],
  [25.2, 29.0, 'それでも、<br>新しい任務が届く。'],
  [29.0, 33.0, 'ねらいは、<br>真犯人に近づくこと。'],
  [33.2, 37.4, '2011年の、<br>アメリカ映画。'],
  [37.4, 41.8, '大人気<br>スパイ映画シリーズ。'],
  [42.2, 45.6, '世界一高いビルに、<br>外から侵入。'],
  [45.6, 49.0, '発令されたのは、<br>ゴースト・プロトコル。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ミッション：インポッシブル<br>ゴースト・プロトコル。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q223', v2: true, answer: 'ミッション：インポッシブル／ゴースト・プロトコル',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 22310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'poof', 0.9], [0.3, 'drone', 0.4], [4.4, 'whoosh'], [4.8, 'alarm', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.8, 'buzz', 0.3], [21.4, 'whoosh'], [25.0, 'whoosh'], [25.8, 'meter', 0.4], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [42.6, 'buzz', 0.3], [46.0, 'drone', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ミッション：インポッシブル': 'ミッション・インポッシブル', 'ゴースト・プロトコル': 'ゴースト・プロトコル', '古い宮殿': 'ふるいきゅうでん', '大爆発': 'だいばくはつ', 'その場にいた男': 'そのばにいたおとこ', '犯人にされた': 'はんにんにされた', '主人公': 'しゅじんこう', '極秘組織の工作員': 'ごくひそしきのこうさくいん', '政府は': 'せいふは', '関わりを否定した': 'かかわりをひていした', '組織ごと': 'そしきごと', 'なかったことにされる': 'なかったことにされる', '残ったのは': 'のこったのは', 'わずかな仲間だけ': 'わずかななかまだけ', 'それでも': 'それでも', '新しい任務が届く': 'あたらしいにんむがとどく', 'ねらいは': 'ねらいは', '真犯人に近づくこと': 'しんはんにんにちかづくこと', '2011年': 'にせんじゅういちねん', 'アメリカ映画': 'アメリカえいが', '大人気': 'だいにんき', 'スパイ映画シリーズ': 'スパイえいがシリーズ', '世界一高いビル': 'せかいいちたかいビル', '外から侵入': 'そとからしんにゅう', '発令された': 'はつれいされた', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n古い宮殿で、大爆発。その場にいた男が、犯人にされた。主人公は、極秘組織の工作員。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ミッション：<br>インポッシブル／<br>ゴースト・<br>プロトコル', info: 'Prime Video・U-NEXT｜映画・132分', answerSize: 92 });
