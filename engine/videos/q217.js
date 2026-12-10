import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #217 チ。 ―地球の運動について―（アニメ・日本・2024年10月放送開始。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/chikyu_chi（定額：Amazon Prime Video・FOD・Hulu・Netflix・U-NEXT ほか）と
//   Filmarks の作品ページの配信欄（Prime Video・U-NEXT・DMM TV・FOD・Hulu・Netflix ほか 見放題）で2026/12/10確認。
//   Filmarks 4.3・レビュー39,041件 filmarks.com/animes/4523/6116（放送開始 2024年10月5日））
// 確かめた事実（2026/12/10）：
//   ・Filmarks の作品ページ（第1話『地動説』、とでも呼ぼうか のあらすじ）：舞台は15世紀のヨーロッパ某国。飛び級で大学への進学を認められた神童・ラファウ。
//     彼は周囲の期待に応え、当時最も重要とされていた神学を専攻すると宣言。が、以前から熱心に打ち込んでいる天文への情熱は捨てられずにいた。
//     ある日、彼はフベルトという謎めいた学者と出会う。異端思想に基づく禁忌に触れたため拷問を受け、投獄されていたというフベルト。彼が研究していたのは、宇宙に関する衝撃…
//     原作 魚豊、監督 清水健一。放送開始 2024年10月5日
//   ・ja.wikipedia.org（検索結果）：魚豊による漫画。『ビッグコミックスピリッツ』（小学館）に2020年から2022年まで連載。15世紀のヨーロッパを舞台に、
//     禁じられた地動説を命がけで研究する人間たちの生き様と信念を描いたフィクション。テレビアニメ化
// 構成（ヒント6段）：1 ある日、少年は謎めいた学者と出会う・その学者は、牢に入れられていた → 2 主人公は、飛び級で大学に進む神童・みんなの期待どおり、神学を学ぶと宣言
//   → 3 考えが外れれば、異端と呼ばれる時代・学者が触れたのは、禁じられた考え → 4 それでも少年は、星を見るのをやめられない・学者が調べていたのは、宇宙のこと
//   → 5 2024年放送の、日本のアニメ・舞台は、15世紀のヨーロッパ → 6 決め手：動いているのは空？それとも大地？・タイトルは、カタカナ1文字と句点
// 拷問・処刑などのむごい場面は出さない・言わない。物語の先（主人公が変わっていくこと・結末）は言わない。人物・国の名前は字幕・札・小物に出さない。
//   アニメの絵・キャラクター・ロゴ・有名な場面の構図は使わない。宗教の印も出さない。人と小物は汎用の3D
const S = quizStage({ bg: '#141826', floor: '#2a2a30', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21710);

const BOY = { skin: '#f4d3b5', hair: '#e8d8a8', shirt: '#4a5a8a', pants: '#3a3a44', scale: 0.86 };
const SAGE = { skin: '#d8b898', hair: '#6a5a4a', shirt: '#6a5a48', pants: '#4a4038' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 6, 0.2, mat(wall)); bw.position.set(x, 3, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 6, d, mat(wall)); sw.position.set(x + s * w / 2, 3, zBack + d / 2); qs.add(sw); } }
function stones(x, z, w, h) { for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const s = box(0.96, 0.46, 0.1, mat(['#6a6258', '#5e574e', '#746b60'][(r + c) % 3])); s.position.set(x - w / 2 + 0.5 + c + (r % 2) * 0.5, 0.25 + r * 0.5, z); qs.add(s); } }
function candle(x, y, z) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 8), mat('#f4ecd8')); c.position.set(x, y + 0.12, z); qs.add(c);
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 8), gl('#ffc850')); f.position.set(x, y + 0.29, z); qs.add(f); const l = new THREE.PointLight('#ffb050', 2.2, 5); l.position.set(x, y + 0.4, z); qs.add(l); return l; }
const STARS = new THREE.Group(); for (let i = 0; i < 220; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06 + R() * 0.06, 6, 4), gl('#fff8e0')); const a = R() * Math.PI * 2, e = 0.15 + R() * 1.2;
  s.position.set(Math.cos(a) * Math.cos(e) * 60, Math.sin(e) * 60, Math.sin(a) * Math.cos(e) * 60); STARS.add(s); }

// ---------- 1段目. 石の牢（x=20）。ろうそくの灯りで、鉄格子の向こうの男と目が合う少年 → 格子ごしに話しかける男 ----------
const AX = 20;
{ const fl = box(12, 0.04, 10, mat('#3a3630')); fl.position.set(AX, 0.03, -3); qs.add(fl); stones(AX, -6.2, 12, 10); for (const s of [-1, 1]) { const w = box(0.2, 5, 10, mat('#4a4440')); w.position.set(AX + s * 6, 2.5, -3); qs.add(w); }
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 8), new THREE.MeshStandardMaterial({ color: '#3a3a40', metalness: 0.7, roughness: 0.4 })); b.position.set(AX - 2.0 + i * 0.5, 1.6, -3.6); qs.add(b); }
  const bar = box(4.4, 0.1, 0.1, mat('#3a3a40')); bar.position.set(AX, 3.1, -3.6); qs.add(bar); const bar2 = bar.clone(); bar2.position.y = 0.3; qs.add(bar2);
  const straw = box(1.6, 0.1, 1.0, mat('#a8905a')); straw.position.set(AX - 1, 0.06, -5.2); qs.add(straw); }
const SAGE1 = person(SAGE, AX + 0.3, -4.4, 0);
const BOY1 = person(BOY, AX - 0.8, -2.3, Math.PI * 0.92);
const CANDLE1 = candle(AX + 1.6, 1.2, -2.8); { const st = box(0.3, 1.2, 0.3, mat('#5a4a3a')); st.position.set(AX + 1.6, 0.6, -2.8); qs.add(st); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tMeet = tag('ある日、少年は謎めいた学者と出会う', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMeet);
const tJail = tag('その学者は、牢に入れられていた', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tJail);

// ---------- 2段目. 大学の講堂（x=100）。大人の学生に混じって座る小さな少年 → 立ち上がって宣言、拍手する大人たち ----------
const BX = 100;
room(BX, 14, 12, '#b8a88a', '#6a5038', -8);
{ for (let i = 0; i < 4; i++) { const w = box(1.2, 3, 0.06, gl('#c8d8e8')); w.position.set(BX - 4.5 + i * 3, 3.4, -7.86); qs.add(w); const arch = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16, 0, Math.PI), gl('#c8d8e8')); arch.position.set(BX - 4.5 + i * 3, 4.9, -7.85); qs.add(arch); }
  for (let r = 0; r < 3; r++) { const bn = box(8, 0.5, 0.6, mat('#5a3a24')); bn.position.set(BX, 0.25 + r * 0.25, -3.6 + r * 1.4); qs.add(bn); }
  const lec = box(1.2, 1.3, 0.8, mat('#4a3020')); lec.position.set(BX, 0.65, -6.4); qs.add(lec); }
const STUD2 = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { if (r === 1 && c === 1) continue; const p = person({ skin: ['#e8c0a0', '#f0c8a8', '#d8b090'][(r + c) % 3], hair: ['#3a2a20', '#6a4a2a', '#2a2020'][c % 3], shirt: ['#3a3a4a', '#5a3a3a', '#3a4a3a'][r], pants: '#2a2a30' }, BX - 2.4 + c * 1.6, -3.0 + r * 1.4, Math.PI); sit(p, -0.42 + r * 0.25); STUD2.push(p); }
const BOY2 = person(BOY, BX - 0.8, -1.6, Math.PI); sit(BOY2, -0.32);
const PROF2 = person({ skin: '#e0b898', hair: '#9a9a9a', shirt: '#2a2a2a', pants: '#2a2a2a' }, BX, -7.0, 0);
const CLAP2 = tag('おおっ', { size: 46, w: 240, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.6 }); qs.add(CLAP2);
const tGenius = tag('主人公は、飛び級で大学に進む神童', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tGenius);
const tTheo = tag('みんなの期待どおり、神学を学ぶと宣言', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tTheo);

// ---------- 3段目. 石の広場（x=170）。黒いマントの見張りが巡る → 机の上で、封をされた古い本に鎖 ----------
const CX = 170;
{ const g = box(40, 0.04, 30, mat('#7a7468')); g.position.set(CX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 6; i++) { const h = 6 + R() * 4; const b = box(4, h, 4, mat(['#8a7a68', '#9a8a74', '#7a6c5c'][i % 3])); b.position.set(CX - 11 + i * 4.4, h / 2, -14); qs.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(3, 2.4, 4), mat('#6a3a2a')); rf.rotation.y = Math.PI / 4; rf.position.set(CX - 11 + i * 4.4, h + 1.2, -14); qs.add(rf);
    for (let k = 0; k < 2; k++) { const w = box(0.6, 1.0, 0.04, gl('#2a2420')); w.position.set(CX - 11.8 + i * 4.4 + k * 1.6, h * 0.6, -11.98); qs.add(w); } }
  const well = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.8, 16), mat('#8a8278')); well.position.set(CX - 3.5, 0.4, -6); qs.add(well); }
const GUARDS3 = [0, 1].map(i => { const p = person({ skin: '#d8b898', hair: '#1a1a1a', shirt: '#1a1a20', pants: '#1a1a20' }, CX - 1 + i * 2.4, -7 + i, 0); const cape = box(0.6, 1.1, 0.06, mat('#141418')); cape.position.set(0, 1.0, -0.17); p.add(cape); return p; });
const TOWNS3 = [0, 1, 2].map(i => person({ skin: ['#e8c0a0', '#f0c8a8', '#d8b090'][i], hair: '#4a3a2a', shirt: ['#8a6a4a', '#6a7a5a', '#7a5a5a'][i], pants: '#4a4038', long: i === 1, skirt: i === 1 }, CX + 2.4 + i * 0.7, -4 - i * 0.4, -Math.PI / 2 - 0.3));
const BOOKX = CX + 40;
room(BOOKX, 8, 7, '#5a4a3a', '#3a2a20', -5);
{ const dk = box(3, 0.08, 1.4, mat('#4a3020')); dk.position.set(BOOKX, 0.8, -3.6); qs.add(dk); for (const a of [-1, 1]) { const l = box(0.1, 0.8, 1.2, mat('#3a2418')); l.position.set(BOOKX + a * 1.3, 0.4, -3.6); qs.add(l); } }
const BOOK3 = new THREE.Group(); { const b = box(0.9, 0.18, 0.66, mat('#6a2a1a')); BOOK3.add(b); const pg = box(0.86, 0.14, 0.62, mat('#f0e4c8')); pg.position.y = 0; pg.position.x = 0.03; BOOK3.add(pg);
  for (const z of [-0.18, 0.18]) { for (let k = 0; k < 6; k++) { const lk = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 10), new THREE.MeshStandardMaterial({ color: '#8a8a90', metalness: 0.8, roughness: 0.3 })); lk.position.set(-0.5 + k * 0.2, 0.1, z); lk.rotation.y = k % 2 ? Math.PI / 2 : 0; BOOK3.add(lk); } }
  const lock = box(0.16, 0.2, 0.08, mat('#c8a040')); lock.position.set(0.48, 0.02, 0); BOOK3.add(lock); } BOOK3.position.set(BOOKX, 0.95, -3.6); qs.add(BOOK3);
const C3 = candle(BOOKX - 1.0, 0.84, -3.4);
const tHeresy = tag('考えが外れれば、異端と呼ばれる時代', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tHeresy);
const tForbid = tag('学者が触れたのは、禁じられた考え', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tForbid);

// ---------- 4段目. 夜の屋根の上（x=250）。満天の星を見上げる少年 → 石の床に描いた円と点、星の動きを測る道具 ----------
const DX = 250;
{ const rf = box(8, 0.3, 5, mat('#6a3a2a')); rf.position.set(DX, 3.0, -4); rf.rotation.x = 0.0; qs.add(rf);
  for (let i = 0; i < 5; i++) { const h = 2 + R() * 2; const b = box(3, h, 3, mat('#3a3a44')); b.position.set(DX - 8 + i * 4, h / 2, -16); qs.add(b); } }
const BOY4 = person(BOY, DX, -4, Math.PI * 0.85, 3.15); sit(BOY4, 2.75);
const ST4 = STARS.clone(); ST4.position.set(DX, 0, -4); qs.add(ST4);
const MOON4 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 14), gl('#f4ecd0')); MOON4.position.set(DX - 14, 18, -40); qs.add(MOON4);
const ARMX = DX + 40;
room(ARMX, 8, 7, '#5a4a3a', '#4a3a2a', -5);
const ARM4 = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#c8a040', metalness: 0.85, roughness: 0.3 });
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.025, 8, 48), m); r.rotation.set(i === 0 ? Math.PI / 2 : 0, i === 2 ? Math.PI / 2 : 0, i === 1 ? 0.4 : 0); ARM4.add(r); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat('#4a7ab0')); ARM4.add(c); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.2, 1.0, 10), m); st.position.y = -1.1; ARM4.add(st); } ARM4.position.set(ARMX, 1.7, -3.4); qs.add(ARM4);
const PAPER4 = box(1.2, 0.02, 0.9, mat('#f0e4c8')); PAPER4.position.set(ARMX + 1.4, 0.9, -3.0); qs.add(PAPER4); { const dk = box(1.6, 0.08, 1.2, mat('#4a3020')); dk.position.set(ARMX + 1.4, 0.84, -3.0); qs.add(dk); }
const DOTS4 = []; for (let i = 0; i < 7; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), mat('#2a2a3a')); d.rotation.x = -Math.PI / 2; const a = i / 7 * Math.PI * 1.6; d.position.set(ARMX + 1.4 + Math.cos(a) * 0.32, 0.92, -3.0 + Math.sin(a) * 0.26); qs.add(d); DOTS4.push(d); }
const C4 = candle(ARMX + 2.0, 0.88, -3.3);
const tStars = tag('それでも少年は、星を見るのをやめられない', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tStars);
const tCosmos = tag('学者が調べていたのは、宇宙のこと', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCosmos);

// ---------- 5段目. テレビ（x=330）2024 → 石畳と赤い屋根の古い町並み ----------
const EX = 330;
room(EX, 10, 8, '#c8bca8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#6a8a6a', pants: '#4a4a5a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N24 = tag('2024', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N24);
const OLDX = EX + 40;
{ const g = box(40, 0.04, 40, mat('#8a8074')); g.position.set(OLDX, 0.02, -12); qs.add(g);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) { const st = box(0.9, 0.03, 0.9, mat(['#9a9084', '#8a8074', '#a89c8e'][(r + c) % 3])); st.position.set(OLDX - 2.5 + c, 0.05, -1 - r); qs.add(st); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const h = 5 + R() * 3; const b = box(3, h, 3, mat(['#e8dcc0', '#d8c8a8', '#e0d0b8', '#c8b898'][i % 4])); b.position.set(OLDX + s * 4.6, h / 2, -2 - i * 3.4); qs.add(b);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.2, 4), mat(['#b84a2a', '#a8402a', '#c85a3a'][i % 3])); rf.rotation.y = Math.PI / 4; rf.position.set(OLDX + s * 4.6, h + 1.1, -2 - i * 3.4); qs.add(rf);
    for (let k = 0; k < 2; k++) { const w = box(0.04, 0.9, 0.6, gl('#3a3a44')); w.position.set(OLDX + s * 3.08, 2.4 + k * 1.8, -2 - i * 3.4); qs.add(w); } }
  const tw = box(2.4, 14, 2.4, mat('#a89a88')); tw.position.set(OLDX, 7, -22); qs.add(tw); const tr = new THREE.Mesh(new THREE.ConeGeometry(2.0, 4, 4), mat('#5a4a3a')); tr.rotation.y = Math.PI / 4; tr.position.set(OLDX, 16, -22); qs.add(tr); }
const t2024 = tag('2024年放送の、日本のアニメ', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2024);
const tEurope = tag('舞台は、15世紀のヨーロッパ', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tEurope);

// ---------- 6段目. 決め手（x=420）。暗い空間に、空の星々が回る → 視点が変わり、まんなかの光の玉のまわりを青い玉が回る。下に カタカナ1文字＋。の札 ----------
const FX = 420;
const ST6 = STARS.clone(); ST6.position.set(FX, 0, -4); qs.add(ST6);
const GROUND6 = new THREE.Mesh(new THREE.CircleGeometry(30, 40), mat('#1e2a22')); GROUND6.rotation.x = -Math.PI / 2; GROUND6.position.set(FX, 0.03, -4); qs.add(GROUND6);
const SUN6 = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 16), gl('#ffc850')); qs.add(SUN6);
const SUNL6 = new THREE.PointLight('#ffd890', 0, 12); qs.add(SUNL6);
const ORBIT6 = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.012, 6, 80), gl('#8a9ab0', 0.6)); ORBIT6.rotation.x = Math.PI / 2; qs.add(ORBIT6);
const EARTH6 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), mat('#3a7ac8')); qs.add(EARTH6);
const BOX6 = [tag('?', { size: 80, w: 140, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.36 }), tag('。', { size: 90, w: 140, h: 140, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.36 })]; BOX6.forEach(b => qs.add(b));
const tWhich = tag('動いているのは空？それとも大地？', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWhich);
const tTitle = tag('タイトルは、カタカナ1文字と句点', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tMeet, tJail, tGenius, tTheo, tHeresy, tForbid, tStars, tCosmos, t2024, tEurope, tWhich, tTitle, Q1, CLAP2, N24, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; SUNL6.intensity = 0; }

function shotCell(t, quiz = 0) { // 1段目 0〜9：ある日、少年は謎めいた学者と出会う。その学者は、牢に入れられていた（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.25; S.darken(0.8, '#06080e');
  const k = quiz ? 3.0 : t;
  CANDLE1.intensity = 2.2 + Math.sin(k * 11) * 0.3;
  SAGE1.userData.head.rotation.x = k < 1.4 ? 0.4 : -0.05; SAGE1.userData.arms.forEach(a => a.rotation.x = k > 5 ? -0.9 : 0);
  SAGE1.position.z = k > 4.4 ? -3.95 : -4.4;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(1.5, 1.3, u), lerp(1.6, 1.55, u), lerp(-0.2, -0.7, u), AX - 0.15, 1.4, -4.2, 56);
    Q1.position.set(AX - 0.5, 1.95, -4.0); Q1.userData.pop(quiz ? 0 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(0.6, 0.4, v), lerp(1.7, 1.65, v), lerp(-1.6, -2.0, v), AX + 0.3, 1.7, -3.95, 52); }
  pin(tMeet, 1.05); pin(tJail, 1.05);
  if (!quiz) { tMeet.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tMeet.visible = false; tJail.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotHall(t) { // 2段目 9〜17：主人公は、飛び級で大学に進む神童。みんなの期待どおり、神学を学ぶと宣言
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.2, '#3a2a10');
  const stand = t > 4.6;
  BOY2.userData.legs.forEach(l => l.rotation.x = stand ? 0 : -1.5); BOY2.position.y = stand ? 0.25 : -0.32; BOY2.rotation.y = stand ? 0 : Math.PI; BOY2.userData.arms[1].rotation.x = stand ? -2.6 : -0.9;
  STUD2.forEach((p, i) => { p.userData.head.rotation.y = stand ? (p.position.x > BOY2.position.x ? 0.6 : -0.6) : 0; p.userData.arms.forEach((a, j) => a.rotation.x = stand && i % 2 ? -1.2 - Math.abs(Math.sin(t * 12 + j)) * 0.3 : -0.8); });
  CLAP2.position.set(BX + 1.0, 2.4, -2.6); CLAP2.userData.pop(stand ? (t - 5.2) / 0.3 : 0);
  if (t < 4.3) { const u = ease(t / 4.3); look(BX + lerp(-2.6, -2.2, u), lerp(2.2, 2.1, u), lerp(1.4, 0.8, u), BX - 0.6, 1.0, -2.2, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-0.4, -0.6, v), lerp(2.0, 1.9, v), lerp(-5.0, -5.4, v), BX - 0.6, 1.4, -1.4, 58); }
  pin(tGenius, 1.05); pin(tTheo, 1.05);
  tGenius.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGenius.visible = false; tTheo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPlaza(t) { // 3段目 17〜25：考えが外れれば、異端と呼ばれる時代。学者が触れたのは、禁じられた考え
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -8); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.45, '#3a3a50');
    GUARDS3.forEach((p, i) => { p.position.x = CX - 1 + i * 2.4 + (i ? -1 : 1) * t * 0.4; p.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; poseWalk(p, t * 4 + i, 0.7); });
    TOWNS3.forEach((p, i) => { p.userData.head.rotation.x = 0.4; p.userData.head.rotation.y = 0.5; });
    const u = ease(t / 4.3); look(CX + lerp(3.6, 3.2, u), lerp(1.9, 1.8, u), lerp(2.0, 1.2, u), CX, 1.4, -6, 58); }
  else { const c = t - 4.3; S.aim(BOOKX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.7, '#06080e');
    C3.intensity = 2.2 + Math.sin(c * 11) * 0.3;
    const v = ease(clamp(c / 3.7)); look(BOOKX + lerp(0.6, 0.3, v), lerp(2.0, 1.8, v), lerp(-1.6, -2.2, v), BOOKX, 0.95, -3.6, 54); }
  pin(tHeresy, 1.05); pin(tForbid, 1.05);
  tHeresy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHeresy.visible = false; tForbid.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSky(t) { // 4段目 25〜33：それでも少年は、星を見るのをやめられない。学者が調べていたのは、宇宙のこと
  base(); lift(0);
  if (t < 4.3) { if (S.floor) S.floor.visible = false; S.aim(DX, -4); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.9, '#04060e');
    BOY4.userData.head.rotation.x = -0.6; ST4.rotation.y = t * 0.03;
    const u = ease(t / 4.3); look(DX + lerp(1.0, 0.8, u), lerp(3.5, 3.6, u), lerp(-1.2, -1.6, u), DX - 0.6, 5.2, -9, 62); }
  else { const c = t - 4.3; S.aim(ARMX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.7, '#06080e');
    ARM4.rotation.y = c * 0.6; ARM4.children[1].rotation.x = 0.4 + c * 0.3; C4.intensity = 2.2 + Math.sin(c * 11) * 0.3;
    DOTS4.forEach((d, i) => d.visible = c > 0.4 + i * 0.35);
    const v = ease(clamp(c / 3.7)); look(ARMX + lerp(0.2, 0.5, v), lerp(2.2, 2.1, v), lerp(-0.4, -0.8, v), ARMX + 0.6, 1.4, -3.2, 58); }
  pin(tStars, 1.05); pin(tCosmos, 1.05);
  tStars.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tStars.visible = false; tCosmos.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2024年放送の、日本のアニメ。舞台は、15世紀のヨーロッパ
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N24.position.set(EX, 1.3, -4.6); N24.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(OLDX, -8); S.hemi.intensity = 1.2; S.key.intensity = 1.1; S.darken(0.2, '#e8b070');
    const v = ease(clamp(c / 4.7)); look(OLDX + lerp(-0.4, 0.2, v), lerp(1.8, 2.0, v), lerp(2.4, 0.4, v), OLDX, 4.0, -20, 62); }
  pin(t2024, 1.05); pin(tEurope, 1.05);
  t2024.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2024.visible = false; tEurope.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotOrbit(t) { // 6段目 42〜49（決め手）：動いているのは空？それとも大地？ タイトルは、カタカナ1文字と句点
  base(); if (S.floor) S.floor.visible = false; S.aim(FX, -4); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.95, '#02030a');
  const late = t > 3.4;
  ST6.rotation.y = t * (late ? 0.0 : 0.12);
  const sw = ease(clamp((t - 1.6) / 1.4));
  SUN6.position.set(FX, 1.6, -4); SUN6.scale.setScalar(0.001 + sw); SUNL6.intensity = sw * 6; SUNL6.position.copy(SUN6.position);
  ORBIT6.position.copy(SUN6.position); ORBIT6.visible = sw > 0.5; EARTH6.visible = sw > 0.2;
  const a = t * 1.4; EARTH6.position.set(FX + Math.cos(a) * 1.8, 1.6, -4 + Math.sin(a) * 1.8);
  GROUND6.visible = !late;
  BOX6.forEach((b, i) => { b.position.set(FX - 0.25 + i * 0.5, 2.55, -2.4); if (late) b.userData.pop((t - 3.7 - i * 0.15) / 0.25); else b.visible = false; });
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.2, 0.0, u), lerp(1.0, 1.8, u), lerp(2.6, 2.2, u), FX, lerp(4.0, 1.6, u), -4, 60); }
  else look(FX, 3.6, 1.4, FX, 1.2, -4, 58);
  pin(tWhich, 1.05); pin(tTitle, 1.05);
  if (!late) tWhich.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（牢に戻る）
  shotCell(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCell(t, 0) },
  { a: 9, b: 17, f: shotHall },
  { a: 17, b: 25, f: shotPlaza },
  { a: 25, b: 33, f: shotSky },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotOrbit },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'ある日、少年は<br>謎めいた学者と出会う。'],
  [4.6, 9.0, 'その学者は、<br>牢に入れられていた。'],
  [9.2, 13.2, '主人公は、飛び級で<br>大学に進む神童。'],
  [13.2, 17.0, 'みんなの期待どおり、<br>神学を学ぶと宣言。'],
  [17.2, 21.0, '考えが外れれば、<br>異端と呼ばれる時代。'],
  [21.0, 25.0, '学者が触れたのは、<br>禁じられた考え。'],
  [25.2, 29.0, 'それでも少年は、<br>星を見るのをやめられない。'],
  [29.0, 33.0, '学者が調べていたのは、<br>宇宙のこと。'],
  [33.2, 37.4, '2024年放送の、<br>日本のアニメ。'],
  [37.4, 41.8, '舞台は、<br>15世紀のヨーロッパ。'],
  [42.2, 45.6, '動いているのは空？<br>それとも大地？'],
  [45.6, 49.0, 'タイトルは、<br>カタカナ1文字と句点。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、チ。<br>地球の運動について。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q217', v2: true, answer: 'チ。 ―地球の運動について―',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 21710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 14.0, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.9, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'drone', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.2, 'bubble'], [17.0, 'whoosh'], [17.6, 'drone', 0.3], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [30.0, 'meter', 0.4], [33.0, 'whoosh'], [37.6, 'whoosh'], [42.0, 'whoosh'], [43.6, 'drone', 0.5], [45.9, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'チ。': 'チ', '地球の運動について': 'ちきゅうのうんどうについて', 'ある日': 'あるひ', '少年': 'しょうねん', '謎めいた学者': 'なぞめいたがくしゃ', '出会う': 'であう', 'その学者': 'そのがくしゃ', '牢に入れられていた': 'ろうにいれられていた', '主人公': 'しゅじんこう', '飛び級': 'とびきゅう', '大学に進む神童': 'だいがくにすすむしんどう', '期待どおり': 'きたいどおり', '神学を学ぶ': 'しんがくをまなぶ', '宣言': 'せんげん', '考えが外れれば': 'かんがえがはずれれば', '異端': 'いたん', '呼ばれる時代': 'よばれるじだい', '学者が触れた': 'がくしゃがふれた', '禁じられた考え': 'きんじられたかんがえ', '星を見る': 'ほしをみる', 'やめられない': 'やめられない', '学者が調べていた': 'がくしゃがしらべていた', '宇宙のこと': 'うちゅうのこと', '2024年放送': 'にせんにじゅうよねんほうそう', '日本のアニメ': 'にほんのアニメ', '舞台': 'ぶたい', '15世紀': 'じゅうごせいき', 'ヨーロッパ': 'ヨーロッパ', '動いている': 'うごいている', '空？': 'そら？', '大地？': 'だいち？', 'カタカナ1文字': 'カタカナいちもじ', '句点': 'くてん', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\nある日、少年は謎めいた学者と出会う。その学者は、牢に入れられていた。主人公は、飛び級で大学に進む神童。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '日本のアニメ', 'アニメ好き'],
  },
});
applyQuizCards({ answer: 'チ。<span style="display:block;font-size:60px;margin-top:14px">―地球の運動について―</span>', info: 'Netflix・U-NEXT｜日本のアニメ', answerSize: 150 });
