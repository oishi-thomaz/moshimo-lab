import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #224 鬼滅の刃（アニメ・日本・2019年「竈門炭治郎 立志編」。Netflix・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/gui-mie-noren（定額：Amazon Prime Video・FOD・Hulu・Netflix・U-NEXT・Disney Plus ほか）と
//   Filmarks の作品ページの配信欄（Prime Video・U-NEXT・DMM TV・FOD・Netflix ほか 見放題）で2026/12/11確認。
//   Filmarks 4.1・レビュー70,666件 filmarks.com/animes/2/3（鬼滅の刃 竈門炭治郎 立志編））
// 確かめた事実（2026/12/11）：
//   ・JustWatch の作品紹介（公式のあらすじ）：時は大正、日本。炭を売る心優しき少年は、ある日鬼に家族を皆殺しにされてしまう。
//     唯一生き残った妹は鬼に変貌してしまった。少年は妹を人間に戻し、家族を殺した鬼を討つため、「鬼狩り」の道を進む決意をする。
//   ・公式サイト kimetsu.com：週刊少年ジャンプで連載された吾峠呼世晴の漫画が原作。2019年 テレビアニメ「竈門炭治郎 立志編」
//   ・q074（劇場版 無限列車編）とは別の作品（テレビアニメの第1作）。答えは 鬼滅の刃
// 構成（ヒント6段）：1 雪の日、家族が何者かに襲われた・生き残ったのは、妹ひとりだけ → 2 主人公は、炭を売る心優しい少年・でも、妹のようすが何かおかしい
//   → 3 時代は、大正の日本・夜になると、人を襲うものがいる → 4 妹を、人間に戻すために・家族の仇を討つと、心に決めた
//   → 5 2019年の、日本のアニメ・原作は、週刊少年ジャンプの漫画 → 6 決め手：人を襲うのは、鬼・主人公は、鬼を狩る道へ
// 襲われた場面そのもの・血・結末は見せない・言わない。人物の名前は字幕・札・小物に出さない。アニメの絵・キャラクターのデザイン
//   （市松模様や柄の羽織・耳飾り・口にくわえた竹など）・ロゴ・有名な場面の構図は使わない。人と鬼は汎用の3D
const S = quizStage({ bg: '#1a2030', floor: '#e8eef4', fogNear: 26, fogFar: 120 });
const qs = S.scene;
const R = rng(22410);

const BOY = { skin: '#f0c8a8', hair: '#5a2a1a', shirt: '#2a3a3a', pants: '#2a2a30' };
const SIS = { skin: '#f4d3b5', hair: '#1a1414', shirt: '#d87a9a', pants: '#5a2a3a', long: true, skirt: true, scale: 0.88 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function pine(x, z, h = 5, snow = true) { const g = new THREE.Group(); const tr = box(0.3, h * 0.4, 0.3, mat('#4a3020')); tr.position.y = h * 0.2; g.add(tr);
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * 0.32 - i * 0.3, h * 0.4, 8), mat('#1e3a2a')); c.position.y = h * 0.4 + i * h * 0.2; g.add(c); if (snow) { const s = new THREE.Mesh(new THREE.ConeGeometry(h * 0.2 - i * 0.2, h * 0.14, 8), mat('#f4f8fc')); s.position.y = h * 0.56 + i * h * 0.2; g.add(s); } }
  g.position.set(x, 0, z); qs.add(g); return g; }
function hut(x, z, open = false) { const g = new THREE.Group(); const b = box(5, 2.6, 4, mat('#6a5038')); b.position.y = 1.3; g.add(b);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.2, 4), mat('#5a4a3a')); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; rf.position.y = 3.7; g.add(rf);
  const sn = new THREE.Mesh(new THREE.ConeGeometry(4.0, 1.0, 4), mat('#f4f8fc')); sn.rotation.y = Math.PI / 4; sn.scale.z = 0.8; sn.position.y = 4.4; g.add(sn);
  const dr = box(1.1, 1.9, 0.06, mat(open ? '#14100c' : '#8a6a48')); dr.position.set(0, 0.95, 2.02); g.add(dr);
  g.position.set(x, 0, z); qs.add(g); return g; }
function basket() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.6, 10, 1, true), new THREE.MeshStandardMaterial({ color: '#a88a5a', side: THREE.DoubleSide })); b.position.y = 0.3; g.add(b);
  for (let i = 0; i < 6; i++) { const c = box(0.12, 0.1, 0.12, mat('#141414')); c.position.set((R() - 0.5) * 0.3, 0.58, (R() - 0.5) * 0.3); g.add(c); } qs.add(g); return g; }
function oni(s = 1) { const g = new THREE.Group(); const m = mat('#2a1a24'); const b = box(0.9, 1.4, 0.5, m); b.position.y = 1.6; g.add(b); const h = box(0.56, 0.6, 0.5, m); h.position.y = 2.6; g.add(h);
  for (const k of [-1, 1]) { const hn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 6), mat('#e8dcc8')); hn.position.set(k * 0.18, 3.05, 0); hn.rotation.z = -k * 0.3; g.add(hn); const e = box(0.1, 0.05, 0.02, gl('#ff3030')); e.position.set(k * 0.12, 2.66, 0.26); g.add(e);
    const a = box(0.22, 1.2, 0.22, m); a.position.set(k * 0.6, 1.5, 0.1); a.rotation.z = k * 0.3; g.add(a); const l = box(0.26, 0.9, 0.26, m); l.position.set(k * 0.22, 0.45, 0); g.add(l); }
  g.scale.setScalar(s); qs.add(g); return g; }
function sword() { const g = new THREE.Group(); const bl = box(0.04, 1.1, 0.08, new THREE.MeshStandardMaterial({ color: '#d8dce4', metalness: 0.9, roughness: 0.2 })); bl.position.y = 0.65; g.add(bl); const gd = box(0.16, 0.03, 0.16, mat('#2a2a2a')); gd.position.y = 0.1; g.add(gd); const hd = box(0.05, 0.22, 0.05, mat('#1a1a1a')); g.add(hd); qs.add(g); return g; }

// ---------- 1段目. 雪山の一軒家（x=20）。戸があいたままの家、雪の上に転がる炭のかご → 暗い家の中、ひとり座りこむ少女 ----------
const AX = 20;
{ const g = box(50, 0.04, 40, mat('#e8eef4')); g.position.set(AX, 0.02, -10); qs.add(g); for (let i = 0; i < 12; i++) pine(AX - 16 + i * 3, -14 - (i % 2) * 3, 5 + R() * 2);
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(10, 12, 7), mat('#c8d4e0')); m.position.set(AX - 18 + i * 12, 6, -32); qs.add(m); } }
hut(AX, -7, true);
const BASK1 = basket(); BASK1.position.set(AX + 1.4, 0, -3.6); BASK1.rotation.z = 1.3;
const CHAR1 = []; for (let i = 0; i < 6; i++) { const c = box(0.14, 0.1, 0.14, mat('#141414')); c.position.set(AX + 1.8 + R() * 1.2, 0.06, -3.8 + R() * 0.8); qs.add(c); CHAR1.push(c); }
const STEP1 = []; for (let i = 0; i < 8; i++) { const s = box(0.18, 0.02, 0.3, mat('#b8c4d0')); s.position.set(AX + 0.6 + (i % 2) * 0.3, 0.05, -1 - i * 0.6); qs.add(s); STEP1.push(s); }
const INX = AX + 30;
room(INX, 7, 6, '#4a3a2a', '#5a4630', -4);
{ const irori = box(1.2, 0.1, 1.2, mat('#3a2a1a')); irori.position.set(INX - 1.2, 0.08, -2.0); qs.add(irori); const ash = box(0.9, 0.04, 0.9, mat('#6a6a6a')); ash.position.set(INX - 1.2, 0.14, -2.0); qs.add(ash);
  const shoji = box(2.0, 2.0, 0.04, mat('#e8dcc4')); shoji.position.set(INX + 1.4, 1.2, -3.88); qs.add(shoji); }
const SIS1 = person(SIS, INX + 0.4, -2.4, 0.3); sit(SIS1, -0.1); SIS1.userData.head.rotation.x = 0.45;
const MOON1 = new THREE.PointLight('#9ab8ff', 3, 9); MOON1.position.set(INX + 1, 3, 0.6); qs.add(MOON1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tAttack = tag('雪の日、家族が何者かに襲われた', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tAttack);
const tOnly = tag('生き残ったのは、妹ひとりだけ', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tOnly);

// ---------- 2段目. 雪の山道（x=100）。炭のかごを背負い、町へ下りていく少年 → 暗がりで、少女の目が赤く光る ----------
const BX = 100;
{ const g = box(40, 0.04, 40, mat('#e8eef4')); g.position.set(BX, 0.02, -10); qs.add(g); for (let i = 0; i < 14; i++) pine(BX - 10 + (i % 7) * 3.2 + (i > 6 ? 1.4 : 0), -3 - (i > 6 ? 9 : 5) - R() * 2, 4.4 + R() * 2);
  const path = box(2.2, 0.02, 40, mat('#d0d8e0')); path.position.set(BX, 0.03, -10); qs.add(path); }
const BOY2 = person(BOY, BX, -4, Math.PI); const BASK2 = basket(); BASK2.scale.setScalar(1.2);
const DARKX = BX + 30;
room(DARKX, 6, 6, '#2a2228', '#3a2e28', -4);
const SIS2 = person({ ...SIS, shirt: '#6a3a4a' }, DARKX, -2.6, 0);
const EYE2 = [-1, 1].map(k => { const e = box(0.06, 0.04, 0.02, gl('#ff4a6a')); e.position.set(DARKX + k * 0.075, 1.77 * 0.88, -2.6 + 0.18); qs.add(e); return e; });
const tSell = tag('主人公は、炭を売る心優しい少年', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tSell);
const tOdd = tag('でも、妹のようすが何かおかしい', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tOdd);

// ---------- 3段目. 大正の町（x=180）。瓦屋根の木の町並み、ガス灯、着物と洋服の人 → 月夜の森、木の間に光る赤い目 ----------
const CX = 180;
{ const g = box(60, 0.04, 40, mat('#8a7a68')); g.position.set(CX, 0.02, -10); qs.add(g); const rd = box(6, 0.02, 40, mat('#a89a84')); rd.position.set(CX, 0.03, -10); qs.add(rd);
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -2 - i * 3.6; const h = box(3.2, 3.0 + (i % 2) * 1.4, 3.2, mat(['#6a4a30', '#7a5a3a', '#5a4028'][i % 3])); h.position.set(CX + k * 5, 1.6 + (i % 2) * 0.7, z); qs.add(h);
    const rf = box(3.8, 0.3, 3.8, mat('#3a3a44')); rf.position.set(CX + k * 5, 3.2 + (i % 2) * 1.4, z); qs.add(rf);
    const nr = box(0.04, 0.8, 2.4, gl(i % 2 ? '#e8d8b0' : '#c84a3a')); nr.position.set(CX + k * 3.38, 2.0, z); qs.add(nr); }
  for (let i = 0; i < 4; i++) { const p = box(0.1, 3, 0.1, mat('#2a2a2a')); p.position.set(CX + (i % 2 ? 2.6 : -2.6), 1.5, -3 - i * 5); qs.add(p); const l = box(0.4, 0.5, 0.4, gl('#ffe0a0')); l.position.set(CX + (i % 2 ? 2.6 : -2.6), 3.1, -3 - i * 5); qs.add(l); } }
const LAMPS3 = [0, 1, 2, 3].map(i => { const L = new THREE.PointLight('#ffd8a0', 3, 8); L.position.set(CX + (i % 2 ? 2.6 : -2.6), 3.0, -3 - i * 5); qs.add(L); return L; });
const TOWN3 = []; for (let i = 0; i < 8; i++) { const kimono = i % 2 === 0; TOWN3.push(person({ skin: ['#f0c8a8', '#e8c0a0', '#e0b48c'][i % 3], hair: '#1a1a1a', shirt: kimono ? ['#8a4a5a', '#4a5a7a', '#6a7a4a'][i % 3] : ['#3a3a44', '#5a4a3a'][i % 2], pants: kimono ? ['#8a4a5a', '#4a5a7a', '#6a7a4a'][i % 3] : '#2a2a30', long: i % 4 === 0, skirt: kimono }, CX - 1.6 + (i % 4) * 1.1, -3 - Math.floor(i / 4) * 4, i % 2 ? Math.PI : 0)); }
const FORX = CX + 40;
{ const g = box(40, 0.04, 30, mat('#1e2a24')); g.position.set(FORX, 0.02, -8); qs.add(g); for (let i = 0; i < 14; i++) pine(FORX - 10 + (i % 7) * 3.2, -4 - Math.floor(i / 7) * 5 - R() * 2, 5 + R() * 2, false); }
const MOON3 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 14), gl('#f4ecd0')); MOON3.position.set(FORX + 4, 11, -30); qs.add(MOON3);
const EYES3 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); for (const k of [-1, 1]) { const e = box(0.18, 0.08, 0.02, gl('#ff3030')); e.position.x = k * 0.18; g.add(e); } g.position.set(FORX - 1.3 + i * 1.3, 1.7 + (i % 2) * 0.5, -2.6 - i * 0.3); qs.add(g); EYES3.push(g); }
const tEra = tag('時代は、大正の日本', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tEra);
const tNight = tag('夜になると、人を襲うものがいる', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tNight);

// ---------- 4段目. 雪の墓前（x=260）。小さな石が並ぶ前で、手を合わせる兄と、となりの妹 → 森の中、木の刀で素振りをくり返す少年 ----------
const DX = 260;
{ const g = box(40, 0.04, 30, mat('#e8eef4')); g.position.set(DX, 0.02, -8); qs.add(g); for (let i = 0; i < 10; i++) pine(DX - 12 + i * 2.8, -9 - (i % 2) * 2, 5); }
const STONES4 = []; for (let i = 0; i < 5; i++) { const s = box(0.4, 0.5 + (i % 2) * 0.12, 0.3, mat('#8a8a90')); s.position.set(DX - 1.6 + i * 0.8, 0.28, -5); qs.add(s); STONES4.push(s); }
const BOY4 = person(BOY, DX - 0.4, -3.2, Math.PI); const SIS4 = person(SIS, DX + 0.5, -3.2, Math.PI);
const TRX = DX + 40;
{ const g = box(40, 0.04, 30, mat('#3a5a3a')); g.position.set(TRX, 0.02, -8); qs.add(g); for (let i = 0; i < 12; i++) pine(TRX - 12 + (i % 6) * 4.4, -6 - Math.floor(i / 6) * 5, 5.5, false);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), mat('#7a7a80')); rock.scale.set(1.4, 1.1, 1); rock.position.set(TRX + 2.6, 1.0, -5.2); qs.add(rock); }
const BOY4b = person(BOY, TRX, -3.4, 0.3);
const WOOD4 = new THREE.Group(); { const w = box(0.06, 1.1, 0.06, mat('#a8885a')); w.position.y = 0.55; WOOD4.add(w); } qs.add(WOOD4);
const tBack = tag('妹を、人間に戻すために', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tBack);
const tVow = tag('家族の仇を討つと、心に決めた', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tVow);

// ---------- 5段目. テレビ（x=340）2019 → 本棚の漫画（背表紙は文字なし） ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb); const sh = box(2.2, 2.6, 0.5, mat('#8a6a4a')); sh.position.set(EX + 2.6, 1.3, -5.0); qs.add(sh); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const b = box(0.14, 0.62, 0.42, mat(['#f0ece0', '#3a6a5a', '#c84a3a', '#2a2a30'][(i + r) % 4])); b.position.set(EX + 1.7 + i * 0.16, 0.45 + r * 0.8, -4.7); qs.add(b); }
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.2, -1.2, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.PointLight('#ffe8a0', 0, 5); SP5.position.set(EX + 2.6, 2.6, -3.6); qs.add(SP5);
const N19 = tag('2019', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N19);
const t2019 = tag('2019年の、日本のアニメ', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2019);
const tJump = tag('原作は、週刊少年ジャンプの漫画', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tJump);

// ---------- 6段目. 決め手（x=420）。月夜の森、角の生えた大きな影と、刀をかまえる少年 → 木の箱を背負って、夜明けの山道を歩きだす少年 ----------
const FX = 420;
{ const g = box(40, 0.04, 30, mat('#1e2a24')); g.position.set(FX, 0.02, -8); qs.add(g); for (let i = 0; i < 12; i++) pine(FX - 12 + (i % 6) * 4.6, -8 - Math.floor(i / 6) * 4, 6, false); }
const MOON6 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 14), gl('#f4ecd0')); MOON6.position.set(FX - 3, 9, -26); qs.add(MOON6);
const ONI6 = oni(1.25); ONI6.position.set(FX, 0, -5.5);
const BOY6 = person(BOY, FX + 1.1, -2.4, Math.PI - 0.5); const SW6 = sword();
const ML6 = new THREE.PointLight('#b8c8ff', 5, 16); ML6.position.set(FX + 2, 5, -1); qs.add(ML6);
const DAWNX = FX + 40;
{ const g = box(40, 0.04, 40, mat('#d8e0e8')); g.position.set(DAWNX, 0.02, -10); qs.add(g); const path = box(2.2, 0.02, 40, mat('#c0c8d0')); path.position.set(DAWNX, 0.03, -10); qs.add(path);
  for (let i = 0; i < 12; i++) pine(DAWNX + (i % 2 ? 3.6 : -3.6) + R(), -2 - Math.floor(i / 2) * 3.2, 5); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(10, 12, 7), mat('#a8b4c8')); m.position.set(DAWNX - 18 + i * 12, 6, -36); qs.add(m); } }
const BOY6b = person(BOY, DAWNX, -3, Math.PI);
const BOX6 = box(0.6, 0.9, 0.5, mat('#8a6a44')); BOX6.position.set(0, 1.3, -0.4); BOY6b.add(BOX6); const STRAP6 = box(0.62, 0.06, 0.52, mat('#3a2a1a')); STRAP6.position.set(0, 1.55, -0.4); BOY6b.add(STRAP6);
const tOni = tag('人を襲うのは、鬼', { size: 50, w: 800, bg: '#14161c', sx: 1.85 }); qs.add(tOni);
const tHunt = tag('主人公は、鬼を狩る道へ', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tHunt);

// ---------- shots ----------
const ALL = [tAttack, tOnly, tSell, tOdd, tEra, tNight, tBack, tVow, t2019, tJump, tOni, tHunt, Q1, N19];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; }

function shotSnow(t, quiz = 0) { // 1段目 0〜9：雪の日、家族が何者かに襲われた。生き残ったのは、妹ひとりだけ（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -6); S.hemi.intensity = 0.9; S.key.intensity = 0.6; qs.background.set('#8a98b0'); qs.fog.color.set('#8a98b0');
    const u = ease(clamp(k / 4.4)); look(AX + lerp(3.2, 2.4, u), lerp(1.6, 1.7, u), lerp(2.8, 1.4, u), AX, 1.4, -5.4, 58);
    Q1.position.set(AX - 0.2, 3.0, -4.6); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(INX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.75, '#04060e');
    SIS1.userData.head.rotation.x = 0.45 + Math.sin(c * 1.2) * 0.05;
    const v = ease(clamp(c / 4.6)); look(INX + lerp(-0.6, -0.3, v), lerp(1.6, 1.4, v), lerp(1.4, 0.6, v), INX + 0.4, 0.8, -2.4, 56); }
  pin(tAttack, 1.05); pin(tOnly, 1.05);
  if (!quiz) { tAttack.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tAttack.visible = false; tOnly.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotBoy(t) { // 2段目 9〜17：主人公は、炭を売る心優しい少年。でも、妹のようすが何かおかしい
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -6); S.hemi.intensity = 1.1; S.key.intensity = 0.9; qs.background.set('#b8c8dc'); qs.fog.color.set('#b8c8dc');
    BOY2.position.z = -6 + t * 0.6; poseWalk(BOY2, t * 5, 0.6); BOY2.rotation.y = 0; BASK2.position.set(BX, 1.0, BOY2.position.z - 0.32);
    const u = ease(t / 4.3); look(BX + lerp(1.8, 1.4, u), lerp(1.6, 1.5, u), BOY2.position.z + lerp(3.4, 2.8, u), BX, 1.2, BOY2.position.z, 58); }
  else { const c = t - 4.3; S.aim(DARKX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.1; S.darken(0.9, '#02020a');
    EYE2.forEach(e => e.visible = c > 1.2); SIS2.userData.head.rotation.x = c > 1.2 ? 0 : 0.4;
    const v = ease(clamp(c / 3.7)); look(DARKX + lerp(0.3, 0.1, v), lerp(1.55, 1.5, v), lerp(0.4, -0.6, v), DARKX, 1.4, -2.6, 54); }
  pin(tSell, 1.05); pin(tOdd, 1.05);
  tSell.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSell.visible = false; tOdd.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25：時代は、大正の日本。夜になると、人を襲うものがいる
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -8); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.45, '#1a1430');
    TOWN3.forEach((p, i) => { p.position.z += 0; poseWalk(p, t * 5 + i, 0.6); p.position.z = -3 - Math.floor(i / 4) * 4 + (i % 2 ? -1 : 1) * t * 0.5; });
    const u = ease(t / 4.3); look(CX + lerp(-0.6, 0.4, u), lerp(1.8, 2.0, u), lerp(3.0, 2.2, u), CX, 1.6, -10, 60); }
  else { const c = t - 4.3; S.aim(FORX, -6); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.75, '#02040c');
    EYES3.forEach((e, i) => e.visible = c > 0.6 + i * 0.6);
    const v = ease(clamp(c / 3.7)); look(FORX + lerp(0.4, 0.2, v), lerp(1.7, 1.8, v), lerp(2.4, 1.4, v), FORX, 2.2, -7, 58); }
  pin(tEra, 1.05); pin(tNight, 1.05);
  tEra.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tEra.visible = false; tNight.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotVow(t) { // 4段目 25〜33：妹を、人間に戻すために。家族の仇を討つと、心に決めた
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.7; qs.background.set('#a8b4c8'); qs.fog.color.set('#a8b4c8');
    BOY4.userData.arms.forEach(a => { a.rotation.x = -1.1; }); BOY4.userData.arms[0].rotation.z = 0.55; BOY4.userData.arms[1].rotation.z = -0.55; BOY4.userData.head.rotation.x = 0.3;
    SIS4.userData.head.rotation.y = 0.4;
    const u = ease(t / 4.3); look(DX + lerp(1.4, 1.0, u), lerp(1.3, 1.4, u), lerp(-8.4, -7.6, u), DX, 1.0, -3.2, 58); }
  else { const c = t - 4.3; S.aim(TRX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
    const sw = Math.sin(c * 5); BOY4b.userData.arms.forEach(a => a.rotation.x = -2.6 + (sw + 1) * 0.9);
    const a = BOY4b.userData.arms[1]; a.updateWorldMatrix(true, false); const hp = new THREE.Vector3(0, -0.62, 0).applyMatrix4(a.matrixWorld); WOOD4.position.copy(hp); WOOD4.rotation.set(-(-2.6 + (sw + 1) * 0.9) - Math.PI, 0.3, 0);
    WOOD4.rotation.order = 'YXZ'; WOOD4.rotation.set(-2.6 + (sw + 1) * 0.9 + Math.PI, 0.3, 0);
    const v = ease(clamp(c / 3.7)); look(TRX + lerp(-2.2, -1.8, v), lerp(1.5, 1.4, v), lerp(0.2, -0.4, v), TRX, 1.4, -3.4, 58); }
  pin(tBack, 1.05); pin(tVow, 1.05);
  tBack.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBack.visible = false; tVow.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2019年の、日本のアニメ。原作は、週刊少年ジャンプの漫画
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.45 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N19.position.set(EX - 1.2, 1.3, -4.6); N19.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N19.visible = false;
  SP5.intensity = t > 4.3 ? 3 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.2, 2.6, v), lerp(1.6, 1.4, v), lerp(-1.2, -2.2, v), EX + 2.6, 1.3, -4.8, 56); }
  pin(t2019, 1.05); pin(tJump, 1.05);
  t2019.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2019.visible = false; tJump.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotOni(t) { // 6段目 42〜49（決め手）：人を襲うのは、鬼。主人公は、鬼を狩る道へ
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -4); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.8, '#02040c');
    ONI6.rotation.y = Math.sin(t * 0.8) * 0.15; ONI6.children.forEach(() => {});
    BOY6.userData.arms.forEach(a => a.rotation.x = -1.3); const a = BOY6.userData.arms[1]; a.updateWorldMatrix(true, false); const hp = new THREE.Vector3(0, -0.62, 0).applyMatrix4(a.matrixWorld); SW6.position.copy(hp); SW6.rotation.set(-0.5, 0, 0); SW6.visible = true;
    const u = ease(t / 3.4); look(FX + lerp(-1.4, -1.0, u), lerp(1.5, 1.6, u), lerp(1.8, 1.2, u), FX + 0.3, 2.0, -4.6, 60); }
  else { const c = t - 3.4; S.aim(DAWNX, -6); S.hemi.intensity = 1.1; S.key.intensity = 1.0; qs.background.set('#f0c0a0'); qs.fog.color.set('#f0c0a0'); SW6.visible = false;
    BOY6b.position.z = -3 - c * 0.7; poseWalk(BOY6b, c * 5, 0.7);
    const v = ease(clamp(c / 3.6)); look(DAWNX + lerp(1.2, 0.9, v), lerp(1.8, 1.9, v), BOY6b.position.z + lerp(3.0, 3.6, v), DAWNX, 1.4, BOY6b.position.z - 2, 58); }
  pin(tOni, 1.05); pin(tHunt, 1.05);
  if (!late) tOni.userData.pop((t - 0.3) / 0.35); else tHunt.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（雪山の家に戻る）
  shotSnow(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotSnow(t, 0) },
  { a: 9, b: 17, f: shotBoy },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotVow },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotOni },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '雪の日、家族が<br>何者かに襲われた。'],
  [4.6, 9.0, '生き残ったのは、<br>妹ひとりだけ。'],
  [9.2, 13.2, '主人公は、炭を売る<br>心優しい少年。'],
  [13.2, 17.0, 'でも、妹のようすが<br>何かおかしい。'],
  [17.2, 21.0, '時代は、<br>大正の日本。'],
  [21.0, 25.0, '夜になると、<br>人を襲うものがいる。'],
  [25.2, 29.0, '妹を、<br>人間に戻すために。'],
  [29.0, 33.0, '家族の仇を討つと、<br>心に決めた。'],
  [33.2, 37.4, '2019年の、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は、<br>週刊少年ジャンプの漫画。'],
  [42.2, 45.6, '人を襲うのは、<br>鬼。'],
  [45.6, 49.0, '主人公は、<br>鬼を狩る道へ。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>鬼滅の刃。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q224', v2: true, answer: '鬼滅の刃',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'emotional', seed: 22410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 14.6, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.3], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.6, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.0, 'caw', 0.3], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [42.6, 'howl', 0.3], [46.0, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '鬼滅の刃': 'きめつのやいば', '雪の日': 'ゆきのひ', '家族が': 'かぞくが', '何者かに襲われた': 'なにものかにおそわれた', '生き残ったのは': 'いきのこったのは', '妹ひとりだけ': 'いもうとひとりだけ', '主人公': 'しゅじんこう', '炭を売る': 'すみをうる', '心優しい少年': 'こころやさしいしょうねん', '妹のようす': 'いもうとのようす', '何かおかしい': 'なにかおかしい', '時代は': 'じだいは', '大正の日本': 'たいしょうのにほん', '夜になると': 'よるになると', '人を襲うもの': 'ひとをおそうもの', '妹を': 'いもうとを', '人間に戻すために': 'にんげんにもどすために', '家族の仇を討つ': 'かぞくのかたきをうつ', '心に決めた': 'こころにきめた', '2019年': 'にせんじゅうきゅうねん', '日本のアニメ': 'にほんのアニメ', '原作は': 'げんさくは', '週刊少年ジャンプの漫画': 'しゅうかんしょうねんジャンプのまんが', '人を襲うのは': 'ひとをおそうのは', '鬼を狩る道へ': 'おにをかるみちへ', '鬼。': 'おに。', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n雪の日、家族が何者かに襲われた。生き残ったのは、妹ひとりだけ。主人公は、炭を売る心優しい少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'FOD', '日本のアニメ', 'アニメ好き'],
  },
});
applyQuizCards({ answer: '鬼滅の刃', info: 'Netflix・FOD｜日本のアニメ', answerSize: 128 });
