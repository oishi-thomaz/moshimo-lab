import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #192 ワイルド・スピード（映画・アメリカ・2001年・107分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/the-fast-and-the-furious（定額：Hulu・Netflix・U-NEXT）で2026/12/05確認。
//   Filmarks 3.8・レビュー120,281件 filmarks.com/movies/37949）
// 確かめた事実（2026/12/05）：
//   ・Filmarks filmarks.com/movies/37949 ：上映日 2001年10月20日・アメリカ・107分。ストリート・カーレースに大金を賭ける若者たちが夜な夜な集まるロサンゼルス。
//     凄腕ドライバーのドミニクは1レースで1万ドルを稼ぎ出す。驚異のドライビング・テクニックを持つブライアンが現れ勝負を挑む。彼は、高級品を積んだトラックが
//     改造スポーツカーに次々と襲われる事件を追って潜入捜査を行っていた
//   ・ja.wikipedia.org ワイルド・スピード ：2001年公開のアメリカ映画。ロサンゼルスを舞台にドラッグレース（ゼロヨン）に熱中するストリート・レーサーたちを題材とした
//     カーアクション映画。NOS（亜酸化窒素）を噴射して加速。ブライアンはドミニクと友人としての関係を深めていく。続編は ファイヤーブースト（2023年）まで続くシリーズ
// 構成（ヒント6段）：1 夜の街に、改造車が集まる・1回のレースに、大金が賭けられる → 2 新顔の若者が、凄腕の走り屋に挑む・でも彼には、隠した目的がある
//   → 3 西海岸の、眠らない大都市・夜の道路で、トラックが次々襲われる → 4 若者の正体は、潜入した捜査官・走り屋のリーダーと、友情が芽生える
//   → 5 2001年の、アメリカ映画・長く続く、人気シリーズの1作目 → 6 決め手：ボタンひとつで、ニトロ全開・荒々しいスピードの、カーアクション
// 事件の犯人・結末・レースの勝ち負けは言わない。人物・街・車種の名前は出さない。俳優の顔・ポスター・ロゴ・実在の車のデザイン・有名な場面の構図
//   （ウイリーする黒い車・橋をくぐるトラックの場面）は使わない。人と車は汎用の3D、ナンバーや看板は文字なし
const S = quizStage({ bg: '#141822', floor: '#22242c', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(19210);

const NEW = { skin: '#f1c9a5', hair: '#d8b070', shirt: '#3a5a8a', pants: '#3a4a6a' };
const DOM = { skin: '#d9a57c', hair: '#d9a57c', shirt: '#1e1e22', pants: '#3a3a40', bald: true };
const FLAG = { skin: '#c89a74', hair: '#1a1a1e', shirt: '#e8e4dc', pants: '#2a2a30', long: true };
const CARC = ['#e8402a', '#2a7ae8', '#f0c020', '#2ac86a', '#e8e8ec', '#8a3ae8', '#ff7a1a'];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function car(c, glow = '#5ae0ff') { // 低い2ドアの車（無地。前は +x）
  const g = new THREE.Group(); const body = box(2.4, 0.45, 1.1, new THREE.MeshStandardMaterial({ color: c, metalness: 0.5, roughness: 0.35 })); body.position.y = 0.42; g.add(body);
  const cab = box(1.1, 0.36, 0.95, mat('#1a1e26')); cab.position.set(-0.15, 0.8, 0); g.add(cab);
  const wing = box(0.2, 0.06, 1.1, mat(c)); wing.position.set(-1.15, 0.86, 0); g.add(wing); for (const s of [-1, 1]) { const st = box(0.06, 0.2, 0.06, mat('#2a2a2e')); st.position.set(-1.12, 0.72, s * 0.4); g.add(st); }
  for (const x of [-0.75, 0.75]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 14), mat('#141416')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.22, s * 0.52); g.add(w); }
  for (const s of [-1, 1]) { const hl = box(0.04, 0.1, 0.22, gl('#fff6d8')); hl.position.set(1.21, 0.48, s * 0.34); g.add(hl); const tl = box(0.04, 0.08, 0.26, gl('#ff2a2a')); tl.position.set(-1.21, 0.5, s * 0.34); g.add(tl); }
  const under = box(2.2, 0.02, 1.2, gl(glow, 0.7)); under.position.y = 0.06; g.add(under);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 10), gl('#5ab4ff', 0.85)); fl.rotation.z = Math.PI / 2; fl.position.set(-1.55, 0.3, 0.3); fl.visible = false; g.add(fl); g.userData.flame = fl;
  return g; }

// ---------- 1段目. 夜の倉庫街の通り（x=20）。足元が光る改造車がずらりと並び、人が集まる ----------
const AX = 20;
{ const fl = box(40, 0.04, 20, mat('#2a2c32')); fl.position.set(AX, 0.03, -5); qs.add(fl);
  for (let i = 0; i < 6; i++) { const b = box(6, 6 + R() * 4, 4, mat('#2a2a34')); b.position.set(AX - 15 + i * 6.2, 3.5, -14); qs.add(b); }
  for (let i = 0; i < 5; i++) { const l = box(0.1, 4.5, 0.1, mat('#3a3a40')); l.position.set(AX - 10 + i * 5, 2.25, -9); qs.add(l); const b = box(0.6, 0.1, 0.3, gl('#ffd890')); b.position.set(AX - 10 + i * 5, 4.5, -8.8); qs.add(b); } }
const CARS1 = []; for (let i = 0; i < 7; i++) { const c = car(CARC[i], ['#5ae0ff', '#ff5ad0', '#7aff7a'][i % 3]); c.position.set(AX - 7 + i * 2.3, 0, -6 + (i % 2) * 0.3); c.rotation.y = -Math.PI / 2 + 0.25; qs.add(c); CARS1.push(c); }
const CROWD1 = []; for (let i = 0; i < 12; i++) { const p = person({ skin: ['#f1c9a5', '#d9a57c', '#c89a74', '#8a5a3a'][i % 4], hair: ['#1a1a1e', '#4a3a2a', '#d8b070'][i % 3], shirt: CARC[(i + 3) % 7], pants: '#2a2a30', long: i % 3 === 0 }, AX - 6.5 + i * 1.2, -8.2 - (i % 3) * 0.4, R() * 0.8 - 0.4); CROWD1.push(p); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCars = tag('夜の街に、改造車が集まる', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tCars);
const tBet = tag('1回のレースに、大金が賭けられる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tBet);

// ---------- 2段目. まっすぐな道のスタートライン（x=80）。2台が並び、間に旗を持つ人 → 2台が並んで飛び出す ----------
const BX = 80;
{ const rd = box(60, 0.04, 8, mat('#34363c')); rd.position.set(BX + 20, 0.04, -3); qs.add(rd);
  const ln = box(0.3, 0.02, 8, gl('#e8e8e8')); ln.position.set(BX + 1.5, 0.07, -3); qs.add(ln);
  for (let i = 0; i < 14; i++) { const d = box(1.2, 0.02, 0.12, gl('#e8c040')); d.position.set(BX + i * 4, 0.07, -3); qs.add(d); } }
const RC2 = [car('#e8402a', '#ff5ad0'), car('#2a7ae8', '#5ae0ff')]; RC2.forEach((c, i) => { c.position.set(BX, 0, -3 + (i ? 1.2 : -1.2)); qs.add(c); });
const NEW2 = person(NEW, BX + 1.0, -0.7, 0.9);
const FLAG2 = person(FLAG, BX + 3, -3, -Math.PI / 2); FLAG2.userData.arms.forEach(a => a.rotation.x = -2.8);
const CROWD2 = []; for (let i = 0; i < 8; i++) { const p = person({ skin: ['#f1c9a5', '#d9a57c', '#8a5a3a'][i % 3], hair: '#2a2a2e', shirt: CARC[i % 7], pants: '#2a2a30' }, BX - 2 + i * 1.3, -7.6, 0); CROWD2.push(p); }
const tNew = tag('新顔の若者が、凄腕の走り屋に挑む', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tNew);
const tSecret = tag('でも彼には、隠した目的がある', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tSecret);

// ---------- 3段目. 夜の大都市を見下ろす高速道路（x=140）。並ぶ高層ビル → 走るトラックを3台の車が囲む ----------
const CX = 140;
{ const fl = box(120, 0.04, 80, mat('#1e2028')); fl.position.set(CX, 0.02, -30); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 60), new THREE.MeshBasicMaterial({ color: '#2a1e3a', fog: false })); sky.position.set(CX, 18, -95); qs.add(sky);
  for (let i = 0; i < 16; i++) { const h = 10 + R() * 30, w = 3 + R() * 4; const b = box(w, h, w, mat('#2a2c3a')); const x = CX - 36 + i * 4.8, z = -60 - R() * 15; b.position.set(x, h / 2, z); qs.add(b);
    for (let y = 2; y < h - 1; y += 2) if (R() < 0.7) { const wl = box(w * 0.7, 0.35, 0.05, gl(R() < 0.6 ? '#ffe0a0' : '#a0c8ff')); wl.position.set(x, y, z + w / 2 + 0.03); qs.add(wl); } }
  for (let i = 0; i < 30; i++) { const l = box(0.3, 0.12, 0.12, gl(i % 2 ? '#fff0c0' : '#ff3a3a')); l.position.set(CX - 40 + i * 2.8, 0.2, -40 - (i % 3) * 1.2); qs.add(l); } }
const HW3 = new THREE.Group(); HW3.position.set(CX + 40, 0, 0); qs.add(HW3);
{ const rd = box(80, 0.04, 9, mat('#34363c')); rd.position.set(0, 0.04, -4); HW3.add(rd); for (let i = 0; i < 20; i++) { const d = box(1.6, 0.02, 0.12, gl('#e8e8e8')); d.position.set(-38 + i * 4, 0.07, -4); HW3.add(d); }
  for (const s of [-1, 1]) { const rail = box(80, 0.4, 0.15, mat('#6a6a70')); rail.position.set(0, 0.3, -4 + s * 4.6); HW3.add(rail); } }
const TRUCK3 = new THREE.Group(); { const tr = box(6, 2.6, 2.2, mat('#d8d8dc')); tr.position.set(-1, 1.6, 0); TRUCK3.add(tr); const cb = box(1.8, 2.0, 2.2, mat('#3a5a8a')); cb.position.set(3, 1.3, 0); TRUCK3.add(cb);
  for (const x of [-3, -1, 3]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), mat('#141416')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.45, s * 1.1); TRUCK3.add(w); } }
TRUCK3.position.set(CX + 40, 0, -5.4); qs.add(TRUCK3);
const CHASE3 = [0, 1, 2].map(i => { const c = car('#1e1e24', '#7aff7a'); qs.add(c); return c; });
const tCity = tag('西海岸の、眠らない大都市', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tCity);
const tTruck = tag('夜の道路で、トラックが次々襲われる', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tTruck);

// ---------- 4段目. 夜のオフィス（x=200）。金色のバッジを手にした若者 → 整備工場で、坊主頭の男と並んで車をいじる ----------
const DX = 200;
{ const fl = box(10, 0.04, 8, mat('#3a3e46')); fl.position.set(DX, 0.03, -2.5); qs.add(fl); const wl = box(10, 4, 0.2, mat('#4a5058')); wl.position.set(DX, 2, -6.4); qs.add(wl);
  const blind = box(3, 1.6, 0.05, gl('#8aa0c0', 0.6)); blind.position.set(DX + 2, 2.4, -6.28); qs.add(blind); for (let i = 0; i < 8; i++) { const sl = box(3, 0.04, 0.06, mat('#3a3e46')); sl.position.set(DX + 2, 1.7 + i * 0.2, -6.25); qs.add(sl); }
  const desk = box(2.4, 0.8, 1.0, mat('#5a4a3a')); desk.position.set(DX - 1.2, 0.4, -4.4); qs.add(desk); }
const NEW4 = person({ ...NEW, shirt: '#e8e4dc' }, DX, -2.8, 0); NEW4.userData.arms[1].rotation.x = -0.9;
const BADGE4 = new THREE.Group(); { const sh = new THREE.Shape(); sh.moveTo(0, 0.13); sh.lineTo(0.1, 0.07); sh.lineTo(0.08, -0.08); sh.lineTo(0, -0.13); sh.lineTo(-0.08, -0.08); sh.lineTo(-0.1, 0.07); sh.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#e6b450', side: THREE.DoubleSide })); BADGE4.add(m);
  const st = new THREE.Mesh(new THREE.CircleGeometry(0.045, 5), gl('#b8862a')); st.position.z = 0.005; BADGE4.add(st); }
BADGE4.position.set(DX + 0.2, 1.25, -2.42); BADGE4.scale.setScalar(1.3); qs.add(BADGE4);
const GAR4 = new THREE.Group(); GAR4.position.set(DX + 40, 0, 0); qs.add(GAR4);
{ const fl = box(12, 0.04, 8, mat('#4a4844')); fl.position.set(0, 0.03, -2); GAR4.add(fl); const wl = box(12, 5, 0.2, mat('#5a5650')); wl.position.set(0, 2.5, -5.4); GAR4.add(wl);
  for (let i = 0; i < 6; i++) { const t = box(0.08, 0.5, 0.04, mat('#a0a4ac')); t.position.set(-2 + i * 0.4, 2.2, -5.25); GAR4.add(t); }
  const lt = box(3, 0.1, 0.4, gl('#f0f4ff')); lt.position.set(0, 4.2, -2); GAR4.add(lt); }
const CAR4 = car('#f0a020', '#5ae0ff'); CAR4.position.set(DX + 40, 0, -2.4); qs.add(CAR4);
const HOOD4 = box(0.9, 0.04, 1.0, mat('#f0a020')); HOOD4.position.set(DX + 40 + 1.2, 1.1, -2.4); HOOD4.rotation.z = 1.1; qs.add(HOOD4);
const DOM4 = person(DOM, DX + 40 + 1.9, -2.0, -Math.PI / 2 - 0.3); DOM4.userData.arms.forEach(a => a.rotation.x = -0.9);
const NEW4B = person({ ...NEW, shirt: '#7a8a9a' }, DX + 40 + 1.9, -3.0, -Math.PI / 2 + 0.3); NEW4B.userData.arms.forEach(a => a.rotation.x = -0.9);
const GL4 = new THREE.PointLight('#f0f4ff', 2.0, 8); GL4.position.set(DX + 40, 3.6, -1.5); qs.add(GL4);
const tCop = tag('若者の正体は、潜入した捜査官', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCop);
const tFriend = tag('走り屋のリーダーと、友情が芽生える', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tFriend);

// ---------- 5段目. 夜のドライブインシアター（x=260）。大きな白いスクリーンの前に車が並ぶ。金色の年号 ----------
const EX = 260;
{ const fl = box(30, 0.04, 24, mat('#2a2a2e')); fl.position.set(EX, 0.03, -6); qs.add(fl);
  const scr = box(10, 5, 0.2, gl('#e8e4f0')); scr.position.set(EX, 4.5, -16); qs.add(scr); for (const s of [-1, 1]) { const p = box(0.4, 7, 0.4, mat('#3a3a40')); p.position.set(EX + s * 5.2, 3.5, -16.2); qs.add(p); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#141a34', fog: false })); sky.position.set(EX, 14, -40); qs.add(sky);
  for (let i = 0; i < 40; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.06, 4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); st.position.set(EX - 30 + R() * 60, 10 + R() * 14, -39); qs.add(st); } }
const CARS5 = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const c = car(CARC[(i + r * 2) % 7], '#2a2a30'); c.position.set(EX - 6 + i * 3, 0, -8 + r * 3.4); c.rotation.y = Math.PI / 2; qs.add(c); CARS5.push(c); }
const BEAM5 = new THREE.Mesh(new THREE.ConeGeometry(3.2, 18, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false })); BEAM5.rotation.x = -Math.PI / 2; BEAM5.position.set(EX, 4.5, -7); qs.add(BEAM5);
const N01 = tag('2001', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 4.2 }); qs.add(N01);
const t2001 = tag('2001年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2001);
const tSeries = tag('長く続く、人気シリーズの1作目', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tSeries);

// ---------- 6段目. 夜の直線道路（x=320）。ハンドルの横の赤いボタン → 青い炎を吹いて、車が一気に加速する ----------
const FX = 320;
{ const rd = box(200, 0.04, 8, mat('#2e3036')); rd.position.set(FX + 60, 0.04, -3); qs.add(rd);
  for (let i = 0; i < 50; i++) { const d = box(1.6, 0.02, 0.12, gl('#e8c040')); d.position.set(FX - 10 + i * 4, 0.07, -3); qs.add(d); }
  for (let i = 0; i < 40; i++) { const l = box(0.1, 4, 0.1, mat('#3a3a40')); l.position.set(FX - 10 + i * 5, 2, -8); qs.add(l); const b = box(0.5, 0.08, 0.3, gl('#ffd890')); b.position.set(FX - 10 + i * 5, 4, -7.8); qs.add(b); } }
const DASH6 = new THREE.Group(); DASH6.position.set(FX, 20, 0); qs.add(DASH6);
{ const d = box(3, 0.8, 0.6, mat('#1e1e22')); DASH6.add(d); const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 28), mat('#2a2a2e')); wheel.position.set(-0.6, 0.5, 0.35); wheel.rotation.x = -0.4; DASH6.add(wheel);
  for (let i = 0; i < 3; i++) { const gg = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), gl(['#5ae0ff', '#e8e8e8', '#5ae0ff'][i])); gg.position.set(0.3 + i * 0.32, 0.42, 0.31); DASH6.add(gg); }
  const cover = box(0.24, 0.06, 0.24, gl('#e8e8ec', 0.4)); cover.position.set(0.9, 0.06, 0.42); DASH6.add(cover); }
const BTN6 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), gl('#ff2a2a')); BTN6.position.set(FX + 0.9, 20.43, 0.42); qs.add(BTN6);
const HAND6 = box(0.12, 0.12, 0.3, mat('#f1c9a5')); qs.add(HAND6);
const HERO6 = car('#e8402a', '#ff5ad0'); HERO6.position.set(FX, 0, -3); qs.add(HERO6);
const LINES6 = []; for (let i = 0; i < 26; i++) { const l = box(1.8 + R() * 2, 0.02, 0.02, gl('#ffffff', 0.5)); qs.add(l); LINES6.push([l, R() * 2.4 + 0.2, R() * 6 - 6, R() * 20]); }
const tNitro = tag('ボタンひとつで、ニトロ全開', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tNitro);
const tAction = tag('荒々しいスピードの、カーアクション', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tAction);

// ---------- shots ----------
const ALL = [tCars, tBet, tNew, tSecret, tCity, tTruck, tCop, tFriend, t2001, tSeries, tNitro, tAction, Q1, N01];
function base() { S.reset(); ALL.forEach(x => x.visible = false); HERO6.userData.flame.visible = false; }

function shotStreet(t, quiz = 0) { // 1段目 0〜9：夜の街に、改造車が集まる。1回のレースに、大金が賭けられる（0秒目がサムネ）
  base(); S.aim(AX, -5); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.45, '#0a0610');
  const k = quiz ? 7 : t;
  CROWD1.forEach((p, i) => { p.userData.arms[0].rotation.x = (i % 3 === 0 && k > 5) ? -2.6 + Math.sin(k * 7 + i) * 0.3 : 0; p.position.y = i % 3 === 0 && k > 5 ? Math.max(0, Math.sin(k * 7 + i)) * 0.08 : 0; });
  CARS1.forEach((c, i) => c.children[c.children.length - 2].material.opacity = 0.5 + Math.sin(k * 3 + i) * 0.3);
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 0.6, 2.8, 2.4, AX, 0.6, -6, 60);
  else look(AX + lerp(-3, 1.2, u), lerp(2.4, 2.8, u), lerp(2.0, 2.4, u), AX + lerp(-1.5, 0.4, u), 0.6, -6, 60);
  Q1.position.set(AX, 2.8, -5.6); Q1.userData.pop(0);
  pin(tCars, 1.05); pin(tBet, 1.05);
  if (!quiz) { tCars.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tCars.visible = false; tBet.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotStart(t) { // 2段目 9〜17：新顔の若者が、凄腕の走り屋に挑む。でも彼には、隠した目的がある
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.45; S.darken(0.45, '#0a0610');
  const late = t > 4.3;
  CROWD2.forEach((p, i) => p.userData.arms.forEach(a => a.rotation.x = -2.6 + Math.sin(t * 6 + i) * 0.3));
  if (!late) { RC2.forEach(c => c.position.x = BX); NEW2.visible = true; FLAG2.visible = true;
    const u = ease(t / 4.3); look(BX + lerp(4.6, 4.0, u), lerp(1.5, 1.6, u), lerp(2.6, 2.0, u), BX + 0.4, 0.8, -2.2, 58); }
  else { NEW2.visible = false; FLAG2.visible = true; FLAG2.userData.arms.forEach(a => a.rotation.x = -1.4); const v = clamp((t - 4.6) / 3.4);
    RC2.forEach((c, i) => { c.position.x = BX + 12 * v * v * (i ? 1.0 : 0.96); });
    const cx = RC2[0].position.x; look(cx + 5.5, 0.9, 1.6, cx + 0.5, 0.5, -3, 56); }
  pin(tNew, 1.05); pin(tSecret, 1.05);
  tNew.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNew.visible = false; tSecret.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25：西海岸の、眠らない大都市。夜の道路で、トラックが次々襲われる
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -40); S.hemi.intensity = 0.5; S.key.intensity = 0.25; S.darken(0.5, '#0a0614'); const u = ease(t / 4.3); look(CX + lerp(-6, 2, u), lerp(8, 7, u), lerp(6, 4, u), CX, 8, -60, 60); }
  else { S.aim(CX + 40, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.5, '#06060e'); const v = clamp((t - 4.3) / 3.7);
    TRUCK3.position.x = CX + 40 + v * 6;
    CHASE3.forEach((c, i) => { c.position.set(TRUCK3.position.x + [-5, 1.5, -1][i] + Math.sin(t * 3 + i) * 0.3, 0, -5.4 + [0, 2.0, -2.0][i] * (i ? 1 : 0) + (i === 0 ? 0 : 0)); });
    CHASE3[0].position.z = -5.4; CHASE3[1].position.z = -3.0; CHASE3[2].position.z = -7.6;
    look(TRUCK3.position.x + lerp(-10, -7, ease(v)), lerp(5.0, 4.4, ease(v)), lerp(5.4, 6.0, ease(v)), TRUCK3.position.x - 1, 0.8, -5.4, 58); }
  pin(tCity, 1.05); pin(tTruck, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tTruck.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBadge(t) { // 4段目 25〜33：若者の正体は、潜入した捜査官。走り屋のリーダーと、友情が芽生える
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.3); const u = ease(t / 4.3); NEW4.userData.head.rotation.x = 0.35;
    BADGE4.rotation.z = Math.sin(t * 1.5) * 0.15;
    look(DX + lerp(0.9, 0.5, u), lerp(1.7, 1.6, u), lerp(0.4, -0.2, u), DX + 0.05, 1.15, -2.6, 56); }
  else { S.aim(DX + 40, -2); S.hemi.intensity = 0.9; S.key.intensity = 0.7; const v = ease(clamp((t - 4.3) / 3.7));
    DOM4.userData.arms[0].rotation.x = -0.9 + Math.sin(t * 4) * 0.2; NEW4B.userData.arms[1].rotation.x = -0.9 + Math.sin(t * 4 + 1) * 0.2;
    DOM4.userData.head.rotation.y = t > 6 ? -0.5 : 0; NEW4B.userData.head.rotation.y = t > 6 ? 0.5 : 0;
    look(DX + 40 + lerp(4.6, 4.0, v), lerp(2.0, 1.9, v), lerp(0.8, 0.2, v), DX + 40 + 1.4, 1.1, -2.5, 58); }
  pin(tCop, 1.05); pin(tFriend, 1.05);
  tCop.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCop.visible = false; tFriend.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDriveIn(t) { // 5段目 33〜42：2001年の、アメリカ映画。長く続く、人気シリーズの1作目
  base(); S.aim(EX, -8); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.25; S.darken(0.6, '#04040e');
  const late = t > 4.3;
  N01.position.set(EX, 4.6, -15.6); N01.scale.multiplyScalar(1); N01.userData.pop((t - 0.9) / 0.3); if (late) N01.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-1.2, 1.2, u), lerp(2.6, 3.2, u), lerp(2.0, 0.6, u), EX, 3.6, -16, 56);
  pin(t2001, 1.05); pin(tSeries, 1.05);
  t2001.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2001.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotNitro(t) { // 6段目 42〜49（決め手）：ボタンひとつで、ニトロ全開。荒々しいスピードの、カーアクション
  base(); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#06060e');
  const late = t > 3.4;
  if (!late) { S.aim(FX, 0); const press = clamp((t - 1.8) / 0.4); HAND6.position.set(FX + 0.9, 20.62 - press * 0.12, 0.42); BTN6.material.color.set(t > 2.2 ? '#ff8a8a' : '#ff2a2a');
    const u = ease(t / 3.4); look(FX + lerp(0.0, 0.5, u), lerp(21.5, 21.3, u), lerp(3.2, 2.6, u), FX + 0.4, 20.3, 0.3, 54); }
  else { S.aim(FX + 20, -3); const v = clamp((t - 3.4) / 3.6); HERO6.position.x = FX + 30 * v * v + 4 * v; HERO6.userData.flame.visible = true; HERO6.userData.flame.scale.set(1, 1 + Math.sin(t * 40) * 0.3, 1);
    LINES6.forEach(([l, y, z, o]) => { l.position.set(HERO6.position.x + 8 - ((t * 40 + o) % 20), y, -3 + z * 0.6); });
    look(HERO6.position.x - 3.8, 1.3, -0.4, HERO6.position.x + 0.4, 0.6, -3, 58); }
  pin(tNitro, 1.05); pin(tAction, 1.05);
  if (!late) tNitro.userData.pop((t - 0.3) / 0.35); else tAction.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（改造車の通りに戻る）
  shotStreet(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotStreet(t, 0) },
  { a: 9, b: 17, f: shotStart },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotBadge },
  { a: 33, b: 42, f: shotDriveIn },
  { a: 42, b: 49, f: shotNitro },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '夜の街に、<br>改造車が集まる。'],
  [5.0, 9.0, '1回のレースに、<br>大金が賭けられる。'],
  [9.2, 13.2, '新顔の若者が、<br>凄腕の走り屋に挑む。'],
  [13.2, 17.0, 'でも彼には、<br>隠した目的がある。'],
  [17.2, 21.0, '西海岸の、<br>眠らない大都市。'],
  [21.0, 25.0, '夜の道路で、<br>トラックが次々襲われる。'],
  [25.2, 29.0, '若者の正体は、<br>潜入した捜査官。'],
  [29.0, 33.0, '走り屋のリーダーと、<br>友情が芽生える。'],
  [33.2, 37.4, '2001年の、<br>アメリカ映画。'],
  [37.4, 41.8, '長く続く、<br>人気シリーズの1作目。'],
  [42.2, 45.6, 'ボタンひとつで、<br>ニトロ全開。'],
  [45.6, 49.0, '荒々しいスピードの、<br>カーアクション。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ワイルド・スピード。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q192', v2: true, answer: 'ワイルド・スピード',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 19210,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ワイルド・スピード': 'ワイルド・スピード', '夜の街': 'よるのまち', '改造車が集まる': 'かいぞうしゃがあつまる', '1回のレース': 'いっかいのレース', '大金が賭けられる': 'たいきんがかけられる', '新顔の若者': 'しんがおのわかもの', '凄腕の走り屋に挑む': 'すごうでのはしりやにいどむ', '彼には': 'かれには', '隠した目的': 'かくしたもくてき', '西海岸': 'にしかいがん', '眠らない大都市': 'ねむらないだいとし', '夜の道路': 'よるのどうろ', '次々襲われる': 'つぎつぎおそわれる', '若者の正体': 'わかもののしょうたい', '潜入した捜査官': 'せんにゅうしたそうさかん', '走り屋': 'はしりや', '友情が芽生える': 'ゆうじょうがめばえる', '2001年': 'にせんいちねん', 'アメリカ映画': 'アメリカえいが', '長く続く': 'ながくつづく', '人気シリーズの1作目': 'にんきシリーズのいっさくめ', 'ボタンひとつ': 'ボタンひとつ', 'ニトロ全開': 'ニトロぜんかい', '荒々しい': 'あらあらしい', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夜の街に、改造車が集まる。1回のレースに、大金が賭けられる。新顔の若者が、凄腕の走り屋に挑む。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ワイルド・スピード', info: 'Netflix・U-NEXT｜映画・107分', answerSize: 104 });
