import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #220 池袋ウエストゲートパーク（ドラマ・日本・2000年4月14日〜6月23日 TBS系 金曜9時。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/chi-dai-uesutogetopaku-2000（定額：Amazon Prime Video・Hulu・Netflix）と
//   Filmarks の作品ページの配信欄（Prime Video・U-NEXT・Hulu・Netflix 見放題）で2026/12/11確認。
//   Filmarks 4.3・レビュー34,368件 filmarks.com/dramas/862/1991）
// 確かめた事実（2026/12/11）：
//   ・JustWatch の作品紹介（公式のあらすじ）：池袋を舞台に今時の若者を等身大に描いた青春群像劇。街で一目置かれるマコトは親友のマサらと
//     遊びまくっているチーマーくずれ。西口公園で出会った女子高生・ヒカルらと仲良くなり、様々な事件に巻き込まれる。
//   ・ja.wikipedia.org 池袋ウエストゲートパーク (テレビドラマ)：2000年4月14日から6月23日までTBS系「金曜9時」枠で放送。宮藤官九郎の初の連続ドラマ執筆作品
// 構成（ヒント6段）：1 夜の公園に、若者たちがたむろ・この街では、いろんな事件が起きる → 2 主人公は、街で一目置かれる若者・親友と、遊んでばかりの毎日
//   → 3 舞台は、大きな駅のすぐそば・ネオンの下に、若者が集まる → 4 公園で、女子高生と仲良くなる・気づけば、事件に巻き込まれていく
//   → 5 2000年の、日本のドラマ・宮藤官九郎が、初めて書いた連ドラ → 6 決め手：舞台は、東京・池袋・駅の西口の公園が、たまり場
// 事件の中身・犯人・結末は言わない。人物の名前は字幕・札・小物に出さない。ドラマの映像・ポスター・ロゴ・俳優の顔や衣装・有名な場面の構図は使わない。
//   人と街は汎用の3D。駅名・地名・店名の看板の文字は6段目まで出さない
const S = quizStage({ bg: '#141826', floor: '#2a2c34', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(22010);

const HERO = { skin: '#e8c0a0', hair: '#3a2a1c', shirt: '#3a3a40', pants: '#4a5a7a' };
const PAL = { skin: '#d8a880', hair: '#1a1a1a', shirt: '#c8582a', pants: '#2a2a30' };
const GIRL = { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#f0f0f0', pants: '#2a3a5a', long: true, skirt: true };
const KIDC = ['#c8582a', '#5a8ac8', '#e8c040', '#8a5ac8', '#3a3a40', '#e85a7a', '#5ab07a', '#f0f0f0'];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function youth(i, x, z, ry) { return person({ skin: ['#f0c8a8', '#e0b48c', '#d8a880'][i % 3], hair: ['#1a1a1a', '#c89040', '#6a3a20', '#2a2420'][i % 4], shirt: KIDC[i % KIDC.length], pants: ['#2a2a30', '#4a5a7a', '#5a4a3a'][i % 3], long: i % 3 === 1, skirt: i % 5 === 1 }, x, z, ry); }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function bench(x, z, ry = 0) { const g = new THREE.Group(); const s = box(1.8, 0.08, 0.5, mat('#7a5a3a')); s.position.y = 0.45; g.add(s); for (const k of [-0.75, 0.75]) { const l = box(0.08, 0.45, 0.45, mat('#4a4a4e')); l.position.set(k, 0.22, 0); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function lamp(x, z, c = '#ffe0a0') { const p = box(0.12, 4, 0.12, mat('#5a5a60')); p.position.set(x, 2, z); qs.add(p); const h = box(0.4, 0.16, 0.4, gl(c)); h.position.set(x, 4.05, z); qs.add(h); const L = new THREE.PointLight(c, 3, 9); L.position.set(x, 3.8, z); qs.add(L); return L; }
function tower(x, z, w, h, d, seed) { const b = box(w, h, d, mat(['#2a2e3a', '#323644', '#262a36'][seed % 3])); b.position.set(x, h / 2, z); qs.add(b);
  const cols = Math.max(2, Math.floor(w / 1.1)), rows = Math.floor(h / 1.4);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (R() > 0.55) { const wd = box(0.36, 0.42, 0.04, gl(R() > 0.2 ? '#f0d890' : '#8ac8f0')); wd.position.set(x - w / 2 + 0.6 + c * (w - 1.2) / Math.max(1, cols - 1), 1.2 + r * 1.4, z + d / 2 + 0.03); qs.add(wd); } }
function neon(x, y, z, w, h, c) { const n = box(w, h, 0.06, gl(c)); n.position.set(x, y, z); qs.add(n); return n; }

// ---------- 1段目. 夜の公園（x=20）。丸い広場のまわりに、カラフルな服の若者たちがたむろ → 路地で回る赤と青のランプ、黄色いテープ ----------
const AX = 20;
{ const g = box(40, 0.04, 30, mat('#4a4a50')); g.position.set(AX, 0.02, -8); qs.add(g);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.3, 32), mat('#6a6a70')); ring.position.set(AX, 0.15, -6); qs.add(ring);
  const in1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.32, 32), mat('#3a4a5a')); in1.position.set(AX, 0.17, -6); qs.add(in1);
  for (let i = 0; i < 6; i++) tower(AX - 15 + i * 6, -22, 5, 10 + R() * 10, 4, i);
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), mat('#1e3a2a')); t.position.set(AX - 10 + i * 5, 2.6, -12); qs.add(t); const tr = box(0.2, 2, 0.2, mat('#3a2a1a')); tr.position.set(AX - 10 + i * 5, 1, -12); qs.add(tr); } }
const L1 = [lamp(AX - 4, -3), lamp(AX + 4, -3)];
const GANG1 = []; for (let i = 0; i < 8; i++) { const a = Math.PI * 0.15 + i * 0.32; const p = youth(i, AX + Math.cos(a) * 3.0, -6 + Math.sin(a) * 3.0, -a - Math.PI / 2); if (i % 3 === 0) sit(p, -0.12); GANG1.push(p); }
const ALLEYX = AX + 30;
{ const g = box(20, 0.04, 20, mat('#2a2a30')); g.position.set(ALLEYX, 0.02, -6); qs.add(g);
  for (const k of [-1, 1]) { const w = box(0.4, 8, 20, mat('#3a3a44')); w.position.set(ALLEYX + k * 2.6, 4, -8); qs.add(w); }
  for (let i = 0; i < 6; i++) { const p = box(0.08, 0.9, 0.08, mat('#4a4a4e')); p.position.set(ALLEYX - 1.8 + i * 0.72, 0.45, -3); qs.add(p); }
  for (let i = 0; i < 5; i++) { const tp = box(0.74, 0.12, 0.02, mat(i % 2 ? '#f0d020' : '#1a1a1a')); tp.position.set(ALLEYX - 1.44 + i * 0.72, 0.8, -2.98); qs.add(tp); } }
const SIREN1 = [new THREE.PointLight('#ff2a2a', 0, 14), new THREE.PointLight('#2a5aff', 0, 14)]; SIREN1.forEach((l, i) => { l.position.set(ALLEYX + (i ? 1 : -1), 2.4, -9); qs.add(l); });
const SIRB1 = [box(0.5, 0.2, 0.3, gl('#ff3030')), box(0.5, 0.2, 0.3, gl('#3060ff'))]; SIRB1.forEach((b, i) => { b.position.set(ALLEYX + (i ? 0.3 : -0.3), 1.6, -10); qs.add(b); });
const CAR1 = box(2.0, 1.1, 4, mat('#d8d8dc')); CAR1.position.set(ALLEYX, 0.8, -11.6); qs.add(CAR1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tPark = tag('夜の公園に、若者たちがたむろ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tPark);
const tCase = tag('この街では、いろんな事件が起きる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCase);

// ---------- 2段目. 主人公（x=100）。手すりにもたれる若者に、まわりがさっと道をあける → 夜の歩道を、肩を組んでふざけ合う3人 ----------
const BX = 100;
{ const g = box(30, 0.04, 20, mat('#3a3a40')); g.position.set(BX, 0.02, -6); qs.add(g); const rl = box(8, 0.08, 0.08, mat('#8a8a90')); rl.position.set(BX, 1.0, -4.6); qs.add(rl);
  for (let i = 0; i < 5; i++) { const p = box(0.08, 1.0, 0.08, mat('#8a8a90')); p.position.set(BX - 4 + i * 2, 0.5, -4.6); qs.add(p); }
  for (let i = 0; i < 5; i++) tower(BX - 12 + i * 6, -16, 5, 8 + R() * 8, 4, i + 1); }
const L2 = lamp(BX - 2.5, -3.5);
const HERO2 = person(HERO, BX, -4.2, 0); HERO2.userData.arms.forEach(a => a.rotation.x = 0.2);
const MOB2 = []; for (let i = 0; i < 6; i++) { const p = youth(i + 2, BX - 3 + i * 1.2, -1.0, Math.PI); MOB2.push(p); }
const WALKX = BX + 30;
{ const g = box(30, 0.04, 20, mat('#3a3a40')); g.position.set(WALKX, 0.02, -6); qs.add(g); for (let i = 0; i < 5; i++) tower(WALKX - 12 + i * 6, -10, 5, 8 + R() * 8, 4, i);
  neon(WALKX - 4, 3.2, -7.9, 1.6, 0.5, '#ff5ab0'); neon(WALKX + 3, 3.6, -7.9, 2.0, 0.4, '#5af0ff'); neon(WALKX + 0.2, 2.6, -7.9, 1.2, 0.8, '#f0e050'); }
const L2b = lamp(WALKX + 2, -4);
const TRIO2 = [person(HERO, WALKX, -3, Math.PI / 2), person(PAL, WALKX, -3, Math.PI / 2), youth(4, WALKX, -3, Math.PI / 2)];
const tHero = tag('主人公は、街で一目置かれる若者', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tHero);
const tPlay = tag('親友と、遊んでばかりの毎日', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tPlay);

// ---------- 3段目. 大きな駅（x=180）。高架を電車が通り、駅舎から人が次々に出てくる → ネオンの通りに若者が集まる ----------
const CX = 180;
{ const g = box(60, 0.04, 40, mat('#3a3a40')); g.position.set(CX, 0.02, -10); qs.add(g);
  const st = box(24, 7, 6, mat('#5a5e6a')); st.position.set(CX, 3.5, -16); qs.add(st);
  for (let i = 0; i < 10; i++) { const w = box(1.6, 2.2, 0.04, gl('#f0e0b0')); w.position.set(CX - 10.8 + i * 2.4, 2.0, -12.96); qs.add(w); }
  const via = box(40, 0.6, 3, mat('#4a4a52')); via.position.set(CX, 8.0, -16); qs.add(via);
  for (let i = 0; i < 6; i++) tower(CX - 20 + i * 8, -30, 6, 14 + R() * 12, 5, i); }
const TRAIN3 = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = box(7.6, 2.2, 2.6, mat('#d8dce4')); c.position.set(i * 8, 0, 0); TRAIN3.add(c); const s = box(7.6, 0.3, 2.62, mat('#3a9a5a')); s.position.set(i * 8, -0.3, 0); TRAIN3.add(s);
  for (let k = 0; k < 5; k++) { const w = box(0.9, 0.7, 2.64, gl('#f0e6c0')); w.position.set(i * 8 - 3 + k * 1.5, 0.4, 0); TRAIN3.add(w); } } TRAIN3.position.set(CX - 40, 9.5, -16); qs.add(TRAIN3);
const OUT3 = []; for (let i = 0; i < 16; i++) { const p = youth(i, CX, -12, 0); p.userData.o = { x: -6 + (i % 8) * 1.6, k: i, ph: R() * 10 }; OUT3.push(p); }
const NEONX = CX + 40;
{ const g = box(30, 0.04, 30, mat('#2a2a30')); g.position.set(NEONX, 0.02, -8); qs.add(g);
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const b = box(4, 9 + R() * 5, 4, mat('#262a34')); b.position.set(NEONX + k * 5, 5, -4 - i * 4.4); qs.add(b);
    for (let j = 0; j < 3; j++) neon(NEONX + k * 2.96, 2.2 + j * 1.6, -4 - i * 4.4 + (R() - 0.5) * 2, 0.06, 0.9, ['#ff5ab0', '#5af0ff', '#f0e050', '#ff8a3a', '#8aff6a'][(i + j) % 5]).rotation.y = Math.PI / 2; } }
const CROWD3 = []; for (let i = 0; i < 14; i++) CROWD3.push(youth(i, NEONX - 2 + (i % 5) * 1.0 + R() * 0.4, -3 - Math.floor(i / 5) * 2.4 - R(), R() * 6));
const tStation = tag('舞台は、大きな駅のすぐそば', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tStation);
const tNeon = tag('ネオンの下に、若者が集まる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tNeon);

// ---------- 4段目. 公園のベンチ（x=260）。制服の女子高生と、隣に座る主人公 → 暗い路地を走って逃げる主人公、追ってくる影 ----------
const DX = 260;
{ const g = box(30, 0.04, 20, mat('#4a4a50')); g.position.set(DX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), mat('#2a4a34')); t.position.set(DX - 6 + i * 4, 3.0, -8); qs.add(t); const tr = box(0.2, 2.4, 0.2, mat('#3a2a1a')); tr.position.set(DX - 6 + i * 4, 1.2, -8); qs.add(tr); }
  for (let i = 0; i < 4; i++) tower(DX - 9 + i * 6, -18, 5, 10 + R() * 8, 4, i); }
bench(DX, -4);
const L4 = lamp(DX + 2, -4.6);
const GIRL4 = person(GIRL, DX - 0.4, -4, 0); sit(GIRL4, 0.03); const HERO4 = person(HERO, DX + 0.45, -4, 0); sit(HERO4, 0.03);
const RIBBON4 = box(0.16, 0.1, 0.04, mat('#c82a3a')); RIBBON4.position.set(DX - 0.4, 1.32 + 0.03, -3.84); qs.add(RIBBON4);
const RUNX = DX + 40;
{ const g = box(20, 0.04, 30, mat('#26262c')); g.position.set(RUNX, 0.02, -8); qs.add(g); for (const k of [-1, 1]) { const w = box(0.4, 9, 30, mat('#30303a')); w.position.set(RUNX + k * 2.4, 4.5, -8); qs.add(w); }
  for (let i = 0; i < 6; i++) { const bx = box(0.6, 0.5, 0.6, mat('#5a4a3a')); bx.position.set(RUNX + (i % 2 ? 1.8 : -1.8), 0.25, -2 - i * 3); qs.add(bx); } }
const L4b = new THREE.PointLight('#ffd8a0', 7, 14); L4b.position.set(RUNX, 4, -4); qs.add(L4b);
const RUN4 = person(HERO, RUNX, -4, 0);
const CHASE4 = [0, 1].map(i => person({ skin: '#1a1a20', hair: '#0a0a0c', shirt: '#14141a', pants: '#14141a' }, RUNX + (i ? 0.7 : -0.6), -10, 0));
const tGirl = tag('公園で、女子高生と仲良くなる', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGirl);
const tTrap = tag('気づけば、事件に巻き込まれていく', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tTrap);

// ---------- 5段目. 部屋のテレビ（x=340）2000 → 机の上に台本の束とペン ----------
const EX = 340;
{ const fl = box(10, 0.04, 8, mat('#5a4a3a')); fl.position.set(EX, 0.03, -2); qs.add(fl); const bw = box(10, 5, 0.2, mat('#c8bca8')); bw.position.set(EX, 2.5, -5.4); qs.add(bw);
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.8); qs.add(tvb); const tvBody = box(2.0, 1.4, 1.0, mat('#2a2a2e')); tvBody.position.set(EX - 1.6, 1.2, -4.9); qs.add(tvBody);
  const desk = box(2.4, 0.08, 1.2, mat('#8a6a4a')); desk.position.set(EX + 2.4, 0.9, -4.4); qs.add(desk); for (const k of [-1, 1]) { const l = box(0.08, 0.9, 1.0, mat('#6a4a2a')); l.position.set(EX + 2.4 + k * 1.1, 0.45, -4.4); qs.add(l); } }
const TV5 = box(1.7, 1.1, 0.04, gl('#6ab0f0')); TV5.position.set(EX - 1.6, 1.25, -4.38); qs.add(TV5);
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.6, -1.6, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.6, 1.3, -3.6); qs.add(L5);
const PAGES5 = []; for (let i = 0; i < 8; i++) { const p = box(0.6, 0.02, 0.84, mat(i % 2 ? '#f4f0e4' : '#ece6d6')); p.position.set(EX + 2.2, 0.95 + i * 0.025, -4.4); p.rotation.y = (R() - 0.5) * 0.1; qs.add(p); PAGES5.push(p); }
const PEN5 = box(0.04, 0.04, 0.6, mat('#1a1a1a')); PEN5.position.set(EX + 2.9, 0.96, -4.3); PEN5.rotation.y = 0.5; qs.add(PEN5);
const LS5 = new THREE.PointLight('#ffe8b0', 0, 5); LS5.position.set(EX + 2.4, 2.4, -3.6); qs.add(LS5);
const N00 = tag('2000', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N00);
const t2000 = tag('2000年の、日本のドラマ', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2000);
const tKudo = tag('宮藤官九郎が、初めて書いた連ドラ', { size: 38, w: 980, bg: '#e24050', sx: 2.15 }); qs.add(tKudo);

// ---------- 6段目. 決め手（x=420）。東京の夜景と、高い塔のビル → 駅の西口の公園に、仲間がずらり ----------
const FX = 420;
{ const g = box(60, 0.04, 40, mat('#2a2a30')); g.position.set(FX, 0.02, -10); qs.add(g);
  for (let i = 0; i < 9; i++) tower(FX - 24 + i * 6, -26 - (i % 2) * 4, 5, 10 + R() * 14, 4, i);
  tower(FX + 6, -34, 7, 40, 7, 2);
  const st = box(20, 5, 5, mat('#4a4e5a')); st.position.set(FX - 6, 2.5, -16); qs.add(st); for (let i = 0; i < 6; i++) { const w = box(2, 1.8, 0.04, gl('#f0e0b0')); w.position.set(FX - 14 + i * 3.2, 2.0, -13.46); qs.add(w); } }
const WGX = FX + 40;
{ const g = box(40, 0.04, 30, mat('#4a4a50')); g.position.set(WGX, 0.02, -8); qs.add(g);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.3, 32), mat('#6a6a70')); ring.position.set(WGX, 0.15, -6); qs.add(ring);
  for (let i = 0; i < 6; i++) tower(WGX - 15 + i * 6, -20, 5, 10 + R() * 10, 4, i); }
const L6 = [lamp(WGX - 4.5, -3), lamp(WGX + 4.5, -3)];
const GANG6 = []; for (let i = 0; i < 9; i++) GANG6.push(youth(i, WGX - 4 + i * 1.0, -5.2 + Math.abs(i - 4) * 0.25, 0));
const tIke = tag('舞台は、東京・池袋', { size: 50, w: 800, bg: '#14161c', sx: 1.85 }); qs.add(tIke);
const tWest = tag('駅の西口の公園が、たまり場', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tWest);

// ---------- shots ----------
const ALL = [tPark, tCase, tHero, tPlay, tStation, tNeon, tGirl, tTrap, t2000, tKudo, tIke, tWest, Q1, N00];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SIREN1.forEach(l => l.intensity = 0); LS5.intensity = 0; }

function shotPark(t, quiz = 0) { // 1段目 0〜9：夜の公園に、若者たちがたむろ。この街では、いろんな事件が起きる（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -6); S.hemi.intensity = 0.6; S.key.intensity = 0.35; S.darken(0.6, '#04060c');
    GANG1.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(k * 1.4 + i) * 0.4; if (i % 3 !== 0) p.userData.arms[i % 2].rotation.x = -0.6 + Math.sin(k * 3 + i) * 0.3; });
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-2.4, -1.4, u), lerp(2.8, 2.4, u), lerp(2.6, 1.4, u), AX, 0.9, -6, 58);
    Q1.position.set(AX + 1.8, 2.6, -6); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(ALLEYX, -6); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#02030a');
    const on = Math.floor(c * 4) % 2; SIREN1[0].intensity = on ? 9 : 1; SIREN1[1].intensity = on ? 1 : 9; SIRB1[0].material.color.set(on ? '#ff3030' : '#601010'); SIRB1[1].material.color.set(on ? '#102060' : '#3060ff');
    const v = ease(clamp(c / 4.6)); look(ALLEYX + lerp(0.8, 0.4, v), lerp(1.0, 0.9, v), lerp(0.4, -0.6, v), ALLEYX, 1.0, -9, 58); }
  pin(tPark, 1.05); pin(tCase, 1.05);
  if (!quiz) { tPark.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tPark.visible = false; tCase.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotHero(t) { // 2段目 9〜17：主人公は、街で一目置かれる若者。親友と、遊んでばかりの毎日
  base(); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.6, '#04060c');
  if (t < 4.3) { S.aim(BX, -3);
    MOB2.forEach((p, i) => { const side = i < 3 ? -1 : 1; const f = ease(clamp((t - 1.0) / 1.4)); p.position.set(BX - 3 + i * 1.2 + side * f * 1.0, 0, -1.0 - f * 0.6); p.rotation.y = Math.PI + side * f * 0.6; p.userData.head.rotation.y = -side * f * 0.4; });
    HERO2.userData.head.rotation.y = Math.sin(t) * 0.2;
    const u = ease(t / 4.3); look(BX + lerp(0.3, 0.1, u), lerp(3.0, 2.7, u), lerp(2.6, 1.8, u), BX, 1.2, -4.2, 58); }
  else { const c = t - 4.3; S.aim(WALKX, -3);
    TRIO2.forEach((p, i) => { p.position.set(WALKX + (i - 1) * 0.72, 0, -6 + c * 0.8); p.rotation.y = (i - 1) * -0.12; poseWalk(p, c * 6 + i, 0.8); });
    TRIO2[0].userData.arms[0].rotation.x = -2.4; TRIO2[1].userData.arms[1].rotation.x = -2.6; TRIO2[1].userData.head.rotation.y = -0.6;
    const v = ease(clamp(c / 3.7)); look(WALKX + 0.6, 1.5, -6 + c * 0.8 + lerp(6.4, 5.6, v), WALKX, 1.7, -6 + c * 0.8, 58); }
  pin(tHero, 1.05); pin(tPlay, 1.05);
  tHero.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHero.visible = false; tPlay.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25：舞台は、大きな駅のすぐそば。ネオンの下に、若者が集まる
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -12); S.hemi.intensity = 0.75; S.key.intensity = 0.5; S.darken(0.55, '#06081a');
    TRAIN3.position.x = CX - 40 + t * 10;
    OUT3.forEach(p => { const o = p.userData.o; const z = -12.6 + ((t * 1.2 + o.k * 0.37) % 6); p.position.set(CX + o.x, 0, z); p.rotation.y = 0; poseWalk(p, t * 7 + o.ph, 0.9); });
    const u = ease(t / 4.3); look(CX + lerp(-3, 1, u), lerp(3.2, 3.6, u), lerp(8, 6, u), CX, 4.0, -14, 62); }
  else { const c = t - 4.3; S.aim(NEONX, -6); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.8, '#04040c');
    CROWD3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 1.6 + i) * 0.4; if (i % 2) p.userData.arms[0].rotation.x = -0.5 + Math.sin(c * 4 + i) * 0.4; });
    const v = ease(clamp(c / 3.7)); look(NEONX + lerp(0.4, 0.2, v), lerp(1.8, 1.7, v), lerp(3.6, 2.4, v), NEONX, 1.6, -8, 60); }
  pin(tStation, 1.05); pin(tNeon, 1.05);
  tStation.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tStation.visible = false; tNeon.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGirl(t) { // 4段目 25〜33：公園で、女子高生と仲良くなる。気づけば、事件に巻き込まれていく
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.65; S.key.intensity = 0.45; S.darken(0.55, '#06081a');
    GIRL4.userData.head.rotation.y = t > 1.5 ? -0.5 : 0; HERO4.userData.head.rotation.y = t > 2.2 ? 0.45 : 0; GIRL4.userData.arms[1].rotation.x = t > 2.6 ? -1.2 - Math.sin(t * 5) * 0.2 : -0.6;
    const u = ease(t / 4.3); look(DX + lerp(0.4, 0.1, u), lerp(1.5, 1.4, u), lerp(1.8, 1.0, u), DX, 1.0, -4, 56); }
  else { const c = t - 4.3; S.aim(RUNX, -6); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.8, '#02030a'); L4b.position.z = -2 + c * 1.6;
    RUN4.position.set(RUNX, 0, -4 + c * 1.6); RUN4.rotation.y = 0; poseWalk(RUN4, c * 12, 1.4);
    CHASE4.forEach((p, i) => { p.position.set(RUNX + (i ? 0.7 : -0.6), 0, -11 + c * 1.9); poseWalk(p, c * 12 + i, 1.4); });
    const v = ease(clamp(c / 3.7)); look(RUNX + 0.4, lerp(1.4, 1.5, v), -4 + c * 1.6 + 3.6, RUNX, 1.1, -6 + c * 1.6, 58); }
  pin(tGirl, 1.05); pin(tTrap, 1.05);
  tGirl.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGirl.visible = false; tTrap.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2000年の、日本のドラマ。宮藤官九郎が、初めて書いた連ドラ
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.58 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N00.position.set(EX - 1.6, 1.3, -4.2); N00.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N00.visible = false;
  LS5.intensity = t > 4.3 ? 3 : 0; PAGES5.forEach((p, i) => { if (i === 7) p.rotation.z = t > 5.5 ? -Math.min(1, (t - 5.5) / 0.4) * 0.5 : 0; });
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.0, -0.2, u), lerp(1.9, 1.8, u), lerp(1.4, 0.6, u), EX - 1.5, 1.2, -4.4, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.6, 2.5, v), lerp(2.3, 2.1, v), lerp(-2.4, -2.9, v), EX + 2.3, 0.95, -4.4, 56); }
  pin(t2000, 1.05); pin(tKudo, 1.05);
  t2000.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2000.visible = false; tKudo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotIke(t) { // 6段目 42〜49（決め手）：舞台は、東京・池袋。駅の西口の公園が、たまり場
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -14); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.6, '#06081a');
    const u = ease(t / 3.4); look(FX + lerp(-2, 2, u), lerp(4, 5, u), lerp(8, 6, u), FX + 2, 8, -24, 62); }
  else { const c = t - 3.4; S.aim(WGX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.45; S.darken(0.55, '#04060c');
    GANG6.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 1.2 + i) * 0.2; if (i === 4) p.userData.arms[1].rotation.x = -2.8; });
    const v = ease(clamp(c / 3.6)); look(WGX + lerp(0.2, 0.0, v), lerp(1.7, 1.6, v), lerp(1.8, 0.6, v), WGX, 1.2, -5.6, 60); }
  pin(tIke, 1.05); pin(tWest, 1.05);
  if (!late) tIke.userData.pop((t - 0.3) / 0.35); else tWest.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：このドラマ、わかった？（夜の公園に戻る）
  shotPark(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotPark(t, 0) },
  { a: 9, b: 17, f: shotHero },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotGirl },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotIke },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '夜の公園に、<br>若者たちがたむろ。'],
  [4.6, 9.0, 'この街では、<br>いろんな事件が起きる。'],
  [9.2, 13.2, '主人公は、街で<br>一目置かれる若者。'],
  [13.2, 17.0, '親友と、<br>遊んでばかりの毎日。'],
  [17.2, 21.0, '舞台は、<br>大きな駅のすぐそば。'],
  [21.0, 25.0, 'ネオンの下に、<br>若者が集まる。'],
  [25.2, 29.0, '公園で、<br>女子高生と仲良くなる。'],
  [29.0, 33.0, '気づけば、<br>事件に巻き込まれていく。'],
  [33.2, 37.4, '2000年の、<br>日本のドラマ。'],
  [37.4, 41.8, '宮藤官九郎が、<br>初めて書いた連ドラ。'],
  [42.2, 45.6, '舞台は、<br>東京・池袋。'],
  [45.6, 49.0, '駅の西口の公園が、<br>たまり場。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>池袋ウエストゲートパーク。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q220', v2: true, answer: '池袋ウエストゲートパーク',
    title: 'このドラマのタイトルは？',
    titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'tension', seed: 22010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.8, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [2.8, 'bubble', 0.4], [4.4, 'whoosh'], [4.8, 'alarm', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.6, 'drone', 0.3], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [30.0, 'skitter', 0.4], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [46.0, 'bubble', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '池袋ウエストゲートパーク': 'いけぶくろウエストゲートパーク', '夜の公園': 'よるのこうえん', '若者たち': 'わかものたち', 'たむろ': 'たむろ', 'この街では': 'このまちでは', 'いろんな事件': 'いろんなじけん', '起きる': 'おきる', '主人公': 'しゅじんこう', '街で': 'まちで', '一目置かれる若者': 'いちもくおかれるわかもの', '親友と': 'しんゆうと', '遊んでばかりの毎日': 'あそんでばかりのまいにち', '舞台': 'ぶたい', '大きな駅のすぐそば': 'おおきなえきのすぐそば', 'ネオンの下に': 'ネオンのしたに', '若者が集まる': 'わかものがあつまる', '公園で': 'こうえんで', '女子高生と仲良くなる': 'じょしこうせいとなかよくなる', '気づけば': 'きづけば', '事件に巻き込まれていく': 'じけんにまきこまれていく', '2000年': 'にせんねん', '日本のドラマ': 'にほんのドラマ', '宮藤官九郎': 'くどうかんくろう', '初めて書いた連ドラ': 'はじめてかいたれんドラ', '東京・池袋': 'とうきょう、いけぶくろ', '駅の西口の公園': 'えきのにしぐちのこうえん', 'たまり場': 'たまりば', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n夜の公園に、若者たちがたむろ。この街では、いろんな事件が起きる。主人公は、街で一目置かれる若者。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', 'ドラマ好き', '日本のドラマ'],
  },
});
applyQuizCards({ answer: '池袋ウエスト<br>ゲートパーク', info: 'Netflix・Hulu｜日本のドラマ', answerSize: 112 });
