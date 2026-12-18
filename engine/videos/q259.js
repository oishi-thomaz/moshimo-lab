import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #259 ブラック・ウィドウ（映画・アメリカ・2021年／日本公開2021年7月8日・133分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/buratsukuuidou（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/84061/vod（ディズニープラス 見放題）で2026/12/18確認。
//   Filmarks 3.9・レビュー79,508件 filmarks.com/movies/84061（133分））
// 確かめた事実（2026/12/18）：
//   ・ja.wikipedia.org ブラック・ウィドウ (映画)：2021年のアメリカ合衆国のスーパーヒーロー映画。「マーベル・シネマティック・ユニバース」シリーズの24作目。日本公開は2021年7月8日。
//     幼くしてロシアのエージェントとなったナターシャは、妹分のエレーナ、父親役のアレクセイ、母親役のメリーナと共に、ある任務のためオハイオ州で仲の良い家族を演じてきた。
//     2016年、アベンジャーズ分裂事件に伴い、ナターシャは協定に違反した者として世界中から追われる身となっていた。ノルウェーのセーフハウスで隠伏する予定だったナターシャは、
//     目にした相手の動きをコピーするタスクマスターに襲撃される。エレーナとブダペストで再会する。レッドルームはまだ壊滅しておらず、空中に浮かぶレッドルーム
//   ・Filmarks の作品ページのあらすじ：姉妹は、自分たちを暗殺者に育てたスパイ組織レッドルームの秘密を知ったことで命を狙われる。唯一の味方は、かつて組織が生み出した“偽りの家族”だけ
// 構成（ヒント6段）：1 どこにでもある家族の、楽しい夕食・でも全員、本当の家族ではなかった → 2 主人公は、腕ききの女スパイ・仲間割れのあと、世界中から追われる身に
//   → 3 雪の森の隠れ家で、身をひそめる・そこへ、相手の動きをまねる謎の刺客 → 4 妹のように育った女性と、再会・2人を育てた組織を、つぶしにいく
//   → 5 2021年の、アメリカ映画・マーベルのヒーロー映画 → 6 決め手：敵の基地は、空に浮かぶ秘密の施設・タイトルは、毒グモの名前
// 結末・刺客の正体・最後の別れは言わない。人物の名前・地名は字幕・札・小物に出さない（看板・画面は文字なし）。
//   俳優の顔・ポスター・ロゴ・ヒーローのマークや衣装・有名な場面の構図は使わない。人と建物は汎用の3D
const S = quizStage({ bg: '#1a1e2a', floor: '#2a2a34', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(25910);

const NAT = { skin: '#f4d0b8', hair: '#b84a2a', shirt: '#1a1a20', pants: '#1a1a20', long: true };
const NATK = { skin: '#f4d0b8', hair: '#b84a2a', shirt: '#7a9ac8', pants: '#3a3a4a', long: true, scale: 0.72 };
const SISK = { skin: '#f4d6c0', hair: '#e8c890', shirt: '#e8a0b0', pants: '#3a3a4a', long: true, scale: 0.6 };
const SIS = { skin: '#f4d6c0', hair: '#e8c890', shirt: '#3a4a3a', pants: '#2a2a2e', long: true };
const DAD = { skin: '#e8c0a0', hair: '#5a4030', shirt: '#8a5a3a', pants: '#3a3a40' };
const MOM = { skin: '#f0d0b8', hair: '#3a2a1a', shirt: '#4a6a5a', pants: '#3a3a40', long: true };
const MASK = { skin: '#3a3a44', hair: '#2a2a30', shirt: '#3a3a44', pants: '#2a2a30', bald: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y * (p.scale.x); }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }

// ---------- 1段目. 郊外の家の食卓（x=20）。父・母・2人の娘が笑って夕食 → 窓の外に黒い車、両親の顔が変わる ----------
const AX = 20;
room(AX, 10, 8, '#e8d8b8', '#9a7a5a', -5);
{ const tb = box(2.8, 0.08, 1.4, mat('#c89a6a')); tb.position.set(AX, 0.82, -2.6); qs.add(tb); const cl = box(2.9, 0.02, 1.5, mat('#f4f0e4')); cl.position.set(AX, 0.87, -2.6); qs.add(cl);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14), mat('#ffffff')); p.position.set(AX - 0.9 + i * 0.6, 0.9, -2.6 + (i % 2 ? 0.35 : -0.35)); qs.add(p); }
  const win = box(2.4, 1.4, 0.05, gl('#2a3a5a')); win.position.set(AX + 2.4, 2.4, -4.88); qs.add(win); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), gl('#ffe0a0')); lamp.position.set(AX, 4.6, -2.6); qs.add(lamp); }
const DAD1 = person(DAD, AX - 0.6, -3.6, 0); sit(DAD1);
const MOM1 = person(MOM, AX + 0.6, -3.6, 0); sit(MOM1);
const KID1 = person(NATK, AX - 0.6, -1.6, Math.PI); sit(KID1);
const SIS1 = person(SISK, AX + 0.6, -1.6, Math.PI); sit(SIS1);
const CAR1 = new THREE.Group(); { const b = box(4, 0.9, 1.8, mat('#0a0a0e')); b.position.y = 0.7; CAR1.add(b); for (const s of [-1, 1]) { const hl = box(0.05, 0.14, 0.4, gl('#fff4c8')); hl.position.set(2.02, 0.75, s * 0.6); CAR1.add(hl); } }
CAR1.position.set(AX + 2.4, 0, -9); qs.add(CAR1);
const L1 = new THREE.PointLight('#ffd8a0', 3, 8); L1.position.set(AX, 2.6, -2.2); qs.add(L1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tDinner = tag('どこにでもある家族の、楽しい夕食', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tDinner);
const tFake = tag('でも全員、本当の家族ではなかった', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tFake);

// ---------- 2段目. 夜の街角（x=100）。フードの女が身をかくす → 壁の画面に並ぶ、顔の写らない手配書 ----------
const BX = 100;
{ const road = box(30, 0.04, 14, mat('#2a2a30')); road.position.set(BX, 0.02, -5); qs.add(road); for (let i = 0; i < 6; i++) { const h = 7 + R() * 6; const b = box(4.4, h, 4, mat(['#2a2e3e', '#34384a'][i % 2])); b.position.set(BX - 11 + i * 4.6, h / 2, -12); qs.add(b); } }
const NAT2 = person(NAT, BX, -4, 0.2);
const HOOD2 = box(0.5, 0.5, 0.46, mat('#2a2a34')); HOOD2.position.set(0, 0.3, -0.04); NAT2.userData.head.add(HOOD2);
const SRX = BX + 30;
room(SRX, 10, 7, '#141822', '#1a1e28', -4.5);
const SCR2 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const g = new THREE.Group(); const s = box(1.3, 0.85, 0.05, gl('#1a3a6a')); g.add(s); const sil = box(0.36, 0.5, 0.01, gl('#c8d8e8')); sil.position.set(-0.3, -0.05, 0.03); g.add(sil); const hd = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), gl('#c8d8e8')); hd.position.set(-0.3, 0.27, 0.03); g.add(hd);
  const red = box(0.5, 0.1, 0.01, gl('#e24050')); red.position.set(0.3, 0.15, 0.03); g.add(red); g.position.set(SRX - 2.1 + c * 1.4, 1.6 + r * 1.0, -4.3); qs.add(g); SCR2.push(g); }
const L2 = new THREE.PointLight('#6aa8ff', 2.2, 8); L2.position.set(SRX, 2, -2); qs.add(L2);
const tSpy = tag('主人公は、腕ききの女スパイ', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tSpy);
const tHunted = tag('仲間割れのあと、世界中から追われる身に', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tHunted);

// ---------- 3段目. 雪の森の小屋（x=180）。窓辺の女 → 雪の中、同じ構えをまねる仮面の刺客 ----------
const CX = 180;
{ const g = box(40, 0.04, 30, mat('#e8ecf0')); g.position.set(CX, 0.02, -8); qs.add(g); for (let i = 0; i < 16; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.4, 7), mat('#2e3e34')); tr.position.set(CX - 14 + (i % 8) * 4 + R(), 2.2, -12 - Math.floor(i / 8) * 5); qs.add(tr); }
  const hut = box(5, 3, 4, mat('#6a4a30')); hut.position.set(CX + 3, 1.5, -7); qs.add(hut); const rf = box(5.4, 0.3, 4.4, mat('#e8ecf0')); rf.position.set(CX + 3, 3.1, -7); qs.add(rf); const win = box(1.2, 0.8, 0.05, gl('#ffd890')); win.position.set(CX + 2.4, 1.8, -4.97); qs.add(win); }
const NAT3 = person(NAT, CX - 0.6, -4.0, 0.3);
const MASK3 = person(MASK, CX + 1.8, -4.4, -0.6);
const VIS3 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.05), gl('#e8e8f0')); VIS3.position.set(0, 0.28, 0.2); MASK3.userData.head.add(VIS3);
const SNOW3 = []; for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 4), gl('#ffffff', 0.85)); s.userData.s = [R(), R(), R()]; qs.add(s); SNOW3.push(s); }
const tHide = tag('雪の森の隠れ家で、身をひそめる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tHide);
const tCopy = tag('そこへ、相手の動きをまねる謎の刺客', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tCopy);

// ---------- 4段目. 古い街のアパート（x=260）。2人の女が向かい合い、やがて肩を並べる → 2人で暗い廊下を進む ----------
const DX = 260;
room(DX, 10, 8, '#8a7a6a', '#5a4a3a', -5);
{ const win = box(2, 1.6, 0.05, gl('#f0c8a0')); win.position.set(DX, 2.4, -4.88); qs.add(win); }
const NAT4 = person(NAT, DX - 1.0, -3.0, 0.9);
const SIS4 = person(SIS, DX + 1.0, -3.0, -0.9);
const HLX = DX + 30;
{ const fl = box(4, 0.04, 30, mat('#2a2a30')); fl.position.set(HLX, 0.03, -12); qs.add(fl); for (const s of [-1, 1]) { const w = box(0.2, 4, 30, mat('#3a3a44')); w.position.set(HLX + s * 2, 2, -12); qs.add(w); }
  for (let i = 1; i < 6; i++) { const l = box(1.2, 0.08, 0.3, gl('#e24050')); l.position.set(HLX, 3.6, -2 - i * 4.4); qs.add(l); } }
const NAT4B = person(NAT, HLX - 0.5, -4, Math.PI), SIS4B = person(SIS, HLX + 0.5, -4, Math.PI);
const tSis = tag('妹のように育った女性と、再会', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tSis);
const tOrg = tag('2人を育てた組織を、つぶしにいく', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tOrg);

// ---------- 5段目. 2021（x=340）。夜の部屋のテレビ → 街を見下ろす屋上に、並び立つ影 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#c8d8e8')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#7a6a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#c8d8ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N21 = tag('2021', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N21);
const RFX = EX + 30;
{ const roof = box(14, 0.4, 8, mat('#3a3a44')); roof.position.set(RFX, 6, -3); qs.add(roof); for (let i = 0; i < 14; i++) { const h = 3 + R() * 10; const b = box(3, h, 3, mat(['#2a2e3e', '#34384a', '#3e4256'][i % 3])); b.position.set(RFX - 20 + i * 3.2, h / 2, -22 - R() * 6); qs.add(b);
  for (let k = 0; k < 4; k++) { const w = box(0.4, 0.5, 0.05, gl(R() > 0.4 ? '#ffd890' : '#2a2e3a')); w.position.set(b.position.x - 0.8 + (k % 2) * 1.6, 1 + R() * (h - 1.5), b.position.z + 1.53); qs.add(w); } } }
const TEAM5 = [NAT, SIS, DAD, MOM].map((o, i) => person(o, RFX - 1.8 + i * 1.2, -4, Math.PI, 6.2));
const t2021 = tag('2021年の、アメリカ映画', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2021);
const tMarvel = tag('マーベルのヒーロー映画', { size: 46, w: 900, bg: '#e24050', sx: 1.95 }); qs.add(tMarvel);

// ---------- 6段目. 決め手（x=440）。雲の上に浮かぶ巨大な施設 → 黒いクモが糸で降りてくる ----------
const FX = 440;
const CL6 = []; for (let i = 0; i < 24; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.4 + R() * 1.6, 10, 8), gl('#c8ccd8', 0.9)); c.position.set(FX - 30 + R() * 60, -3 - R() * 2, -10 - R() * 30); c.scale.y = 0.45; qs.add(c); CL6.push(c); }
const BASE6 = new THREE.Group(); { const m = mat('#3a3e48'); const core = new THREE.Mesh(new THREE.CylinderGeometry(4, 6, 3, 8), m); BASE6.add(core); const top = new THREE.Mesh(new THREE.CylinderGeometry(2, 4, 2, 8), m); top.position.y = 2.5; BASE6.add(top);
  for (let i = 0; i < 4; i++) { const arm = box(9, 0.5, 1.2, m); arm.rotation.y = i * Math.PI / 4; arm.position.y = -0.4; BASE6.add(arm); const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.2, 12), mat('#2a2a30')); eng.position.set(Math.cos(i * Math.PI / 2 + 0.3) * 6, -1.2, Math.sin(i * Math.PI / 2 + 0.3) * 6); BASE6.add(eng); const fl = new THREE.Mesh(new THREE.CircleGeometry(0.6, 14), gl('#ff6a3a')); fl.rotation.x = Math.PI / 2; fl.position.set(eng.position.x, -1.85, eng.position.z); BASE6.add(fl); }
  for (let i = 0; i < 16; i++) { const w = box(0.4, 0.3, 0.05, gl('#e24050')); const a = i / 16 * Math.PI * 2; w.position.set(Math.cos(a) * 5.0, 0, Math.sin(a) * 5.0); w.rotation.y = -a + Math.PI / 2; BASE6.add(w); } }
BASE6.position.set(FX, 6, -30); qs.add(BASE6);
const SPX = FX + 60;
room(SPX, 8, 6, '#b8b8c4', '#8a8a94', -4);
const SPIDER6 = new THREE.Group(); { const k = mat('#0a0a0c'); const ab = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), k); ab.position.y = 0.1; SPIDER6.add(ab); const th = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), k); th.position.set(0, -0.32, 0.08); SPIDER6.add(th);
  for (let s of [-1, 1]) for (let i = 0; i < 4; i++) { const lg = box(0.04, 0.6, 0.04, k); lg.position.set(s * 0.32, -0.32 + (i - 1.5) * 0.06, 0.08); lg.rotation.z = s * (1.1 + (i - 1.5) * 0.3); SPIDER6.add(lg); }
  const mark = box(0.12, 0.16, 0.02, gl('#d82a2a')); mark.position.set(0, 0.1, 0.34); SPIDER6.add(mark); }
qs.add(SPIDER6);
const THREAD6 = box(0.01, 3, 0.01, gl('#e8e8f0', 0.8)); qs.add(THREAD6);
const L6 = new THREE.PointLight('#ff4a4a', 1.6, 6); L6.position.set(SPX, 2, -1); qs.add(L6);
const tSky = tag('敵の基地は、空に浮かぶ秘密の施設', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tSky);
const tSpider = tag('タイトルは、毒グモの名前', { size: 44, w: 920, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tSpider);

// ---------- shots ----------
const ALL = [tDinner, tFake, tSpy, tHunted, tHide, tCopy, tSis, tOrg, t2021, tMarvel, tSky, tSpider, Q1, N21];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SNOW3.forEach(s => s.visible = false); }
function snow(t) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); SNOW3.forEach(s => { const [a, b, c] = s.userData.s; s.visible = true; s.position.copy(cam.position).addScaledVector(_f, 2 + c * 8); s.position.x += (a - 0.5) * 8; s.position.y = cam.position.y - 3 + ((b * 7 - t * 1.0) % 7 + 7) % 7; }); }

function shotDinner(t, quiz = 0) { // 1段目 0〜9：どこにでもある家族の、楽しい夕食。でも全員、本当の家族ではなかった（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  S.aim(AX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.4, '#0a0806');
  const tense = k > 4.6 ? ease(clamp((k - 5.0) / 0.6)) : 0;
  [DAD1, MOM1, KID1, SIS1].forEach((p, i) => { p.userData.head.rotation.x = Math.sin(k * 3 + i) * 0.06 * (1 - tense); p.userData.arms[1].rotation.x = -0.9 - Math.sin(k * 2 + i) * 0.2 * (1 - tense); });
  DAD1.userData.head.rotation.y = 0.8 * tense; MOM1.userData.head.rotation.y = 0.8 * tense;
  CAR1.position.x = AX + 2.4 - 6 + ease(clamp((k - 4.8) / 2.0)) * 6;
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(-2.2, -1.8, u), lerp(2.3, 2.2, u), lerp(1.2, 0.4, u), AX, 1.0, -2.6, 58); }
  else { const c = k - 4.6; const v = ease(clamp(c / 4.4)); look(AX + lerp(-0.6, -0.4, v), lerp(1.7, 1.65, v), lerp(-1.2, -1.5, v), AX + 0.4, 1.45, -3.6, 62); }
  pin(Q1, 0.62, 3.4, 0.75); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tDinner, 1.05); pin(tFake, 1.05);
  if (!quiz) { tDinner.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tDinner.visible = false; tFake.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotSpy(t) { // 2段目 9〜17：主人公は、腕ききの女スパイ。仲間割れのあと、世界中から追われる身に
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.7; S.darken(0.3, '#04060c');
    NAT2.position.x = BX - 1 + t * 0.4; poseWalk(NAT2, t * 5, 0.6); NAT2.userData.head.rotation.y = Math.sin(t * 1.5) * 0.4;
    const u = ease(t / 4.3); look(BX + lerp(1.8, 1.4, u), lerp(1.8, 1.7, u), lerp(-0.4, -1.2, u), BX - 0.4 + t * 0.4, 1.5, -4, 58); }
  else { const c = t - 4.3; S.aim(SRX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#020408');
    SCR2.forEach((g, i) => g.visible = c > 0.2 + i * 0.12);
    const v = ease(clamp(c / 3.7)); look(SRX + lerp(0.4, 0.2, v), lerp(2.1, 2.1, v), lerp(1.6, 0.8, v), SRX, 2.1, -4.3, 60); }
  pin(tSpy, 1.05); pin(tHunted, 1.05);
  tSpy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSpy.visible = false; tHunted.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSnow(t) { // 3段目 17〜25：雪の森の隠れ家で、身をひそめる。そこへ、相手の動きをまねる謎の刺客
  base(); lift(0);
  S.aim(CX, -5); S.hemi.intensity = 0.9; S.key.intensity = 0.6; qs.background.set('#8a98a8'); qs.fog.color.set('#8a98a8');
  if (t < 4.3) { MASK3.visible = false; NAT3.rotation.y = 0.3; NAT3.userData.head.rotation.y = Math.sin(t) * 0.3;
    const u = ease(t / 4.3); look(CX + lerp(-2.6, -2.2, u), lerp(2.0, 1.9, u), lerp(0.8, 0.0, u), CX + 0.4, 1.4, -5, 58); }
  else { const c = t - 4.3; MASK3.visible = true; NAT3.rotation.y = 1.0;
    const g = Math.sin(c * 3); [NAT3, MASK3].forEach(p => { p.userData.arms[0].rotation.set(-1.4 - g * 0.3, 0, 0.3); p.userData.arms[1].rotation.set(-0.8 + g * 0.3, 0, -0.2); p.userData.legs[0].rotation.x = -0.3; p.userData.legs[1].rotation.x = 0.3; });
    const v = ease(clamp(c / 3.7)); look(CX + lerp(0.6, 0.6, v), lerp(1.8, 1.7, v), lerp(0.4, -0.6, v), CX + 0.6, 1.3, -4.2, 60); }
  snow(t);
  pin(tHide, 1.05); pin(tCopy, 1.05);
  tHide.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHide.visible = false; tCopy.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSister(t) { // 4段目 25〜33：妹のように育った女性と、再会。2人を育てた組織を、つぶしにいく
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.3, '#1a1008');
    const m = ease(clamp((t - 1.6) / 1.2)); NAT4.rotation.y = lerp(0.9, 0.2, m); SIS4.rotation.y = lerp(-0.9, -0.2, m); NAT4.position.x = DX - 1.0 + m * 0.4; SIS4.position.x = DX + 1.0 - m * 0.4;
    const u = ease(t / 4.3); look(DX + lerp(0.2, 0.0, u), lerp(1.8, 1.75, u), lerp(1.4, 0.6, u), DX, 1.4, -3.0, 58); }
  else { const c = t - 4.3; S.aim(HLX, -6); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.5, '#0a0204');
    [NAT4B, SIS4B].forEach((p, i) => { p.position.z = -4 - c * 1.0; poseWalk(p, c * 6 + i, 0.6); });
    const v = ease(clamp(c / 3.7)); look(HLX + lerp(0.2, 0.0, v), lerp(1.7, 1.7, v), -0.6 - c * 1.0, HLX, 1.0, -8 - c * 1.0, 62); }
  pin(tSis, 1.05); pin(tOrg, 1.05);
  tSis.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSis.visible = false; tOrg.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2021年の、アメリカ映画。マーベルのヒーロー映画
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.58 + Math.sin(t * 1.3) * 0.03, 0.3, 0.75 + Math.sin(t * 3.1) * 0.04);
    N21.position.set(EX, 1.3, -4.6); N21.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(RFX, -6); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.55, '#0a0a1a');
    const v = ease(clamp(c / 4.7)); look(RFX + lerp(0.6, 0.2, v), lerp(7.6, 7.4, v), lerp(1.2, 0.4, v), RFX, 7.2, -8, 62); }
  pin(t2021, 1.05); pin(tMarvel, 1.05);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; tMarvel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSky(t) { // 6段目 42〜49（決め手）：敵の基地は、空に浮かぶ秘密の施設。タイトルは、毒グモの名前
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -20); S.hemi.intensity = 0.9; S.key.intensity = 0.7; qs.background.set('#6a7a94'); qs.fog.color.set('#6a7a94');
    BASE6.rotation.y = t * 0.08; BASE6.position.y = 6 + Math.sin(t) * 0.3;
    const u = ease(t / 3.4); look(FX + lerp(-6, -4, u), lerp(3.0, 3.6, u), lerp(6, 4, u), FX, 6, -30, 60); }
  else { const c = t - 3.4; S.aim(SPX, -2); S.hemi.intensity = 0.9; S.key.intensity = 0.6; S.darken(0.3, '#06020a');
    const y = 3.6 - ease(clamp(c / 2.0)) * 1.2; SPIDER6.position.set(SPX, y, -2.4); SPIDER6.rotation.y = Math.sin(c * 2) * 0.2;
    THREAD6.scale.y = (4.8 - y) / 3; THREAD6.position.set(SPX, (4.8 + y) / 2, -2.4);
    const v = ease(clamp(c / 3.6)); look(SPX + lerp(0.2, 0.1, v), lerp(2.4, 2.3, v), lerp(1.8, 1.4, v), SPX, 2.0, -2.4, 56); }
  pin(tSky, 1.05); pin(tSpider, 1.05);
  if (!late) tSky.userData.pop((t - 0.3) / 0.35); else tSpider.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（家族の食卓に戻る）
  shotDinner(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotDinner(t, 0) },
  { a: 9, b: 17, f: shotSpy },
  { a: 17, b: 25, f: shotSnow },
  { a: 25, b: 33, f: shotSister },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotSky },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'どこにでもある家族の、<br>楽しい夕食。'],
  [4.6, 9.0, 'でも全員、<br>本当の家族ではなかった。'],
  [9.2, 13.2, '主人公は、<br>腕ききの女スパイ。'],
  [13.2, 17.0, '仲間割れのあと、<br>世界中から追われる身に。'],
  [17.2, 21.0, '雪の森の隠れ家で、<br>身をひそめる。'],
  [21.0, 25.0, 'そこへ、相手の動きを<br>まねる謎の刺客。'],
  [25.2, 29.0, '妹のように育った<br>女性と、再会。'],
  [29.0, 33.0, '2人を育てた組織を、<br>つぶしにいく。'],
  [33.2, 37.4, '2021年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'マーベルの、<br>ヒーロー映画。'],
  [42.2, 45.6, '敵の基地は、空に<br>浮かぶ秘密の施設。'],
  [45.6, 49.0, 'タイトルは、<br>毒グモの名前。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ブラック・ウィドウ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q259', v2: true, answer: 'ブラック・ウィドウ',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 25910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [4.8, 'whoosh'], [5.4, 'meter', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.0, 'meter', 0.4], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'poof', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ブラック・ウィドウ': 'ブラックウィドウ', 'どこにでもある家族': 'どこにでもあるかぞく', '楽しい夕食': 'たのしいゆうしょく', '全員': 'ぜんいん', '本当の家族': 'ほんとうのかぞく', '主人公': 'しゅじんこう', '腕ききの女スパイ': 'うでききのおんなスパイ', '仲間割れ': 'なかまわれ', '世界中から追われる身': 'せかいじゅうからおわれるみ', '雪の森の隠れ家': 'ゆきのもりのかくれが', '身をひそめる': 'みをひそめる', '相手の動き': 'あいてのうごき', '謎の刺客': 'なぞのしかく', '妹のように育った': 'いもうとのようにそだった', '女性と、再会': 'じょせいと、さいかい', '2人を育てた組織': 'ふたりをそだてたそしき', '2021年': 'にせんにじゅういちねん', 'アメリカ映画': 'アメリカえいが', 'ヒーロー映画': 'ヒーローえいが', '敵の基地': 'てきのきち', '空に': 'そらに', '浮かぶ秘密の施設': 'うかぶひみつのしせつ', '毒グモの名前': 'どくグモのなまえ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nどこにでもある家族の、楽しい夕食。でも全員、本当の家族ではなかった。主人公は、腕ききの女スパイ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画', 'マーベル'],
  },
});
applyQuizCards({ answer: 'ブラック・<br>ウィドウ', info: 'Disney+｜映画・133分', answerSize: 128 });
