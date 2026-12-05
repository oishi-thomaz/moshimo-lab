import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #194 スパイダーマン：スパイダーバース（アニメ映画・アメリカ・2018年・117分。Prime Video・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/spider-man-into-the-spider-verse（定額：Amazon Prime Video・Disney Plus・U-NEXT ほか）で2026/12/05確認。
//   Filmarks 4.2・レビュー103,111件 filmarks.com/movies/77520）
// 確かめた事実（2026/12/05）：
//   ・Filmarks filmarks.com/movies/77520 ：日本の上映日 2019年03月08日・アメリカ・117分。ブルックリンの少年マイルス・モラレスは名門私立校に通う。
//     スパイダーマンだが、その力をまだ上手くコントロールできずにいた。何者かにより時空が歪められる大事故が起こり、異なる次元＝ユニバースで活躍する
//     様々なスパイダーマンたちが集められる
//   ・ja.wikipedia.org スパイダーマン:スパイダーバース ：2018年公開のアメリカのCGアニメ映画。第91回アカデミー賞長編アニメ映画賞受賞。
//     マイルスは高架下でグラフィティをしている時に、突然変異したクモに噛まれ特殊な能力を得る。悪党たちが加速器を使い、異次元との扉を開く実験をしている。
//     マーベル・コミックの漫画が原作で、複数のスパイダーマンが登場する
// 構成（ヒント6段）：1 高架下で、壁に絵を描く少年・その夜、不思議な虫にかまれる → 2 名門校に通う、ふつうの学生・なのに手が、壁にくっついて離れない
//   → 3 大都会の地下に、巨大な装置・ゆがんだ時空から、何かがやってくる → 4 別の世界から来た、同じ力の仲間たち・年も見た目もバラバラのヒーロー
//   → 5 2018年の、アメリカのアニメ映画・アカデミー賞で、長編アニメ賞 → 6 決め手：赤と黒のスーツで、ビルからビルへ・マンガがそのまま動き出す映像
// 物語の中で起きる死・黒幕・結末は言わない。人物・街の名前は出さない。作品の絵・ポスター・ロゴ・スーツの模様や顔のデザイン・有名な場面の構図
//   （ビルから逆さまに落ちる場面）は使わない。人は汎用の3D、スーツは無地の色の人形
const S = quizStage({ bg: '#181a2a', floor: '#22242e', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(19410);

const BOY = { skin: '#9a6a48', hair: '#1a1410', shirt: '#c83a3a', pants: '#2a2a34' };
const HERO = { skin: '#141418', hair: '#141418', shirt: '#141418', pants: '#141418' };
const PAINT = ['#ff4a7a', '#4ad0ff', '#ffd040', '#7aff6a', '#b06aff', '#ff8a3a'];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function bug() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), gl('#2a2a3a')); g.add(b);
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), gl('#ff3a4a')); d.position.set(0, 0.04, 0); g.add(d);
  for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1; const l = box(0.09, 0.008, 0.008, gl('#4ad0ff')); l.position.set(s * 0.06, 0, (i % 4 - 1.5) * 0.025); l.rotation.y = s * (i % 4 - 1.5) * 0.3; g.add(l); } return g; }

// ---------- 1段目. 夜の高架下（x=20）。色とりどりに塗られた壁の前で、少年がスプレーを向ける → 手の甲に光る小さな虫 ----------
const AX = 20;
{ const fl = box(20, 0.04, 12, mat('#3a3a44')); fl.position.set(AX, 0.03, -4); qs.add(fl);
  const deck = box(20, 0.8, 5, mat('#4a4a54')); deck.position.set(AX, 6, -6); qs.add(deck);
  for (const x of [-6, 6]) { const p = box(1, 6, 1, mat('#5a5a64')); p.position.set(AX + x, 3, -6); qs.add(p); }
  const wl = box(20, 6, 0.3, mat('#5a5660')); wl.position.set(AX, 3, -8.6); qs.add(wl);
  for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.3 + R() * 0.7, 16), gl(PAINT[i % 6])); b.position.set(AX - 5 + R() * 10, 0.8 + R() * 3.4, -8.43); b.scale.x = 1 + R(); qs.add(b); }
  const lamp = new THREE.PointLight('#ffd8a0', 2.0, 10); lamp.position.set(AX, 5, -4); qs.add(lamp); }
const BOY1 = person(BOY, AX - 0.6, -7.2, Math.PI); BOY1.userData.arms[1].rotation.x = -2.2;
const CAN1 = box(0.08, 0.2, 0.08, mat('#e8e8ec')); CAN1.position.set(0, -0.66, 0.05); BOY1.userData.arms[1].add(CAN1);
const MIST1 = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), gl('#4ad0ff', 0.5)); qs.add(m); MIST1.push(m); }
const BUG1 = bug(); qs.add(BUG1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tPaint = tag('高架下で、壁に絵を描く少年', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tPaint);
const tBite = tag('その夜、不思議な虫にかまれる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tBite);

// ---------- 2段目. 学校の廊下（x=80）。制服の生徒が行き交う → ロッカーに手が張りついて焦る少年 ----------
const BX = 80;
{ const fl = box(16, 0.04, 6, mat('#c8c0b0')); fl.position.set(BX, 0.03, -2.5); qs.add(fl); const wl = box(16, 4, 0.2, mat('#e8e4dc')); wl.position.set(BX, 2, -5.4); qs.add(wl);
  for (let i = 0; i < 14; i++) { const l = box(0.9, 1.9, 0.4, mat(i % 2 ? '#3a6aa8' : '#3462a0')); l.position.set(BX - 6.3 + i * 0.95, 0.95, -5.1); qs.add(l); const h = box(0.06, 0.2, 0.04, mat('#d8d8dc')); h.position.set(BX - 6.0 + i * 0.95, 1.0, -4.88); qs.add(h); }
  for (let i = 0; i < 4; i++) { const lt = box(1.6, 0.06, 0.4, gl('#f4f4ff')); lt.position.set(BX - 6 + i * 4, 3.9, -2.5); qs.add(lt); } }
const BOY2 = person({ ...BOY, shirt: '#2a3a6a', tie: true }, BX + 0.2, -4.3, -0.4); BOY2.userData.arms[0].rotation.x = -1.3; BOY2.userData.arms[0].rotation.z = 0.4;
const KIDS2 = []; for (let i = 0; i < 5; i++) { const k = person({ skin: ['#f1c9a5', '#d9a57c', '#8a5a3a'][i % 3], hair: ['#1a1a1e', '#6a4a2a', '#d8b070'][i % 3], shirt: '#2a3a6a', pants: '#3a3a44', long: i % 2 === 1, skirt: i % 2 === 1 }, BX - 5 + i * 2.4, -2.4 + (i % 2) * 0.6, Math.PI / 2); KIDS2.push(k); }
const tSchool = tag('名門校に通う、ふつうの学生', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tSchool);
const tStick = tag('なのに手が、壁にくっついて離れない', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tStick);

// ---------- 3段目. 地下の巨大な実験場（x=140）。光る輪が何重にも回り、空間がゆがんで色がずれる ----------
const CX = 140;
{ const fl = box(40, 0.04, 30, mat('#1e2028')); fl.position.set(CX, 0.02, -10); qs.add(fl);
  for (let i = 0; i < 8; i++) { const c = box(1.2, 14, 1.2, mat('#2e303a')); c.position.set(CX - 14 + i * 4, 7, -20); qs.add(c); } }
const RINGS3 = []; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(3.2 - i * 0.45, 0.18, 10, 48), gl(['#ff4a7a', '#4ad0ff', '#b06aff', '#ffd040', '#4ad0ff'][i])); r.position.set(CX, 4, -12); qs.add(r); RINGS3.push(r); }
const CORE3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 20, 14), gl('#ffffff', 0.9)); CORE3.position.set(CX, 4, -12); qs.add(CORE3);
const SHARDS3 = []; for (let i = 0; i < 30; i++) { const s = box(0.3 + R() * 0.8, 0.3 + R() * 0.8, 0.02, gl(PAINT[i % 6], 0.6)); qs.add(s); SHARDS3.push([s, R() * Math.PI * 2, 2 + R() * 6, R() * 4 - 2]); }
const tLab = tag('大都会の地下に、巨大な装置', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tLab);
const tWarp = tag('ゆがんだ時空から、何かがやってくる', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWarp);

// ---------- 4段目. 屋上（x=200）。色も背丈もちがうスーツの人影が、光の割れ目から一人ずつ降り立つ ----------
const DX = 200;
{ const fl = box(16, 0.04, 10, mat('#4a4a52')); fl.position.set(DX, 0.03, -3); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#3a2a5a', fog: false })); sky.position.set(DX, 12, -40); qs.add(sky);
  for (let i = 0; i < 10; i++) { const h = 6 + R() * 16; const b = box(4, h, 4, mat('#2a2a3a')); b.position.set(DX - 20 + i * 4.6, h / 2 - 4, -26 - R() * 6); qs.add(b); } }
const CRACK4 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 5), gl('#ffffff', 0.85)); CRACK4.position.set(DX, 3, -6); qs.add(CRACK4);
const CREW4 = [
  person({ skin: '#e8e8ec', hair: '#e8e8ec', shirt: '#f0f0f4', pants: '#ff6aa0' }, DX - 2.1, -4, 0.2),
  person({ skin: '#2a2a2e', hair: '#1a1a1a', shirt: '#4a4a4e', pants: '#2a2a2e', scale: 1.1 }, DX - 0.7, -4.4, 0.1),
  person({ skin: '#c83a3a', hair: '#c83a3a', shirt: '#3a5ac8', pants: '#c83a3a', scale: 1.05 }, DX + 0.7, -4.4, -0.1),
  person({ skin: '#ff8aa0', hair: '#ff8aa0', shirt: '#ffb0c0', pants: '#ff8aa0', scale: 0.6 }, DX + 1.8, -3.8, -0.2),
  person({ skin: '#2a8ac8', hair: '#2a8ac8', shirt: '#1a3a6a', pants: '#2a8ac8', scale: 0.9 }, DX + 2.8, -4.2, -0.3),
];
const tCrew = tag('別の世界から来た、同じ力の仲間たち', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCrew);
const tMix = tag('年も見た目もバラバラのヒーロー', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tMix);

// ---------- 5段目. 映画館の舞台（x=260）。スポットライトに金色のトロフィー、年号 ----------
const EX = 260;
{ const fl = box(12, 0.04, 10, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(12, 6, 0.2, mat('#5a1a22')); wl.position.set(EX, 3, -6.4); qs.add(wl);
  for (let i = 0; i < 10; i++) { const c = box(0.5, 6, 0.3, mat(i % 2 ? '#7a2230' : '#6a1e2a')); c.position.set(EX - 5.4 + i * 1.2, 3, -6.2); qs.add(c); }
  const st = box(2.4, 0.8, 1.6, mat('#2a2a30')); st.position.set(EX, 0.4, -3.4); qs.add(st); }
const CUP5 = new THREE.Group(); { const g = new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.9, roughness: 0.25, emissive: '#5a3a10' });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.15, 0.7, 24), g); c.position.y = 0.85; CUP5.add(c); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 12), g); s.position.y = 0.3; CUP5.add(s);
  const b = box(0.6, 0.14, 0.6, g); b.position.y = 0.07; CUP5.add(b); for (const x of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16, Math.PI), g); h.position.set(x * 0.48, 0.95, 0); h.rotation.z = x * -Math.PI / 2; CUP5.add(h); } }
CUP5.position.set(EX, 0.8, -3.4); qs.add(CUP5);
const SPOT5 = new THREE.SpotLight('#fff4d8', 6, 12, 0.35, 0.5); SPOT5.position.set(EX, 6, -1); SPOT5.target.position.set(EX, 1, -3.4); qs.add(SPOT5); qs.add(SPOT5.target);
const N18 = tag('2018', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.8 }); qs.add(N18);
const t2018 = tag('2018年の、アメリカのアニメ映画', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(t2018);
const tOscar = tag('アカデミー賞で、長編アニメ賞', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tOscar);

// ---------- 6段目. 夜のビル街（x=320）。赤と黒のスーツの少年が糸でビルの間を飛ぶ。まわりにマンガのコマ枠と色のずれ ----------
const FX = 320;
{ const fl = box(60, 0.04, 40, mat('#1e1e28')); fl.position.set(FX, 0.02, -10); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ color: '#2a1e4a', fog: false })); sky.position.set(FX, 20, -60); qs.add(sky);
  for (let i = 0; i < 14; i++) { const h = 14 + R() * 20; const s = i % 2 ? -1 : 1; const b = box(5, h, 5, mat(['#3a3a50', '#4a3a5a', '#2e3448'][i % 3])); b.position.set(FX + s * (5 + R() * 3), h / 2, -4 - Math.floor(i / 2) * 7); qs.add(b);
    for (let y = 2; y < h; y += 2.4) { const w = box(0.05, 0.6, 3.6, gl(R() < 0.5 ? '#ffd890' : '#4ad0ff')); w.position.set(b.position.x - s * 2.53, y, b.position.z); qs.add(w); } } }
const SUIT6 = person(HERO, FX, 10, -Math.PI / 2);
for (const y of [1.0, 1.25]) { const l = box(0.52, 0.03, 0.3, gl('#e8283a')); l.position.y = y; SUIT6.add(l); }
{ const h = SUIT6.userData.head; for (const s of [-1, 1]) { const e = box(0.12, 0.08, 0.02, gl('#f0f0f4')); e.position.set(s * 0.09, 0.28, 0.2); h.add(e); } }
const GHOST6 = [person({ ...HERO, shirt: '#ff2a6a', pants: '#ff2a6a', skin: '#ff2a6a', hair: '#ff2a6a' }, FX, 10, -Math.PI / 2), person({ ...HERO, shirt: '#2ad0ff', pants: '#2ad0ff', skin: '#2ad0ff', hair: '#2ad0ff' }, FX, 10, -Math.PI / 2)];
GHOST6.forEach(g => g.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; } }));
const LINE6 = box(0.02, 1, 0.02, gl('#f0f0f4')); qs.add(LINE6);
const PANEL6 = []; for (let i = 0; i < 4; i++) { const p = box(i % 2 ? 0.06 : 4, i % 2 ? 6 : 0.06, 0.02, gl('#f8f4e8')); qs.add(p); PANEL6.push(p); }
const DOTS6 = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), gl(i % 2 ? '#ff4a7a' : '#ffd040', 0.6)); qs.add(d); DOTS6.push(d); }
const tSwing = tag('赤と黒のスーツで、ビルからビルへ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tSwing);
const tComic = tag('マンガがそのまま動き出す映像', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tComic);

// ---------- shots ----------
const ALL = [tPaint, tBite, tSchool, tStick, tLab, tWarp, tCrew, tMix, t2018, tOscar, tSwing, tComic, Q1, N18];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SPOT5.intensity = 0; }

function shotWall(t, quiz = 0) { // 1段目 0〜9：高架下で、壁に絵を描く少年。その夜、不思議な虫にかまれる（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.4, '#0a0614');
  const k = quiz ? 7 : t;
  const late = k > 4.8;
  BOY1.rotation.y = late ? Math.PI - 2.6 : Math.PI; BOY1.userData.arms[1].rotation.x = late ? -1.3 : -2.0 + Math.sin(k * 3) * 0.3;
  MIST1.forEach((m, i) => { const u = (k * 1.5 + i / 10) % 1; m.visible = !late; m.position.set(AX - 0.4 + u * 0.4 + Math.sin(i) * 0.1, 2.0 + Math.cos(i * 2) * 0.15, -7.6 - u * 0.8); });
  BOY1.updateMatrixWorld(); BUG1.visible = late; if (late) { const hv = new THREE.Vector3(0, -0.62, 0.1); BOY1.userData.arms[1].localToWorld(hv); BUG1.position.copy(hv).add(new THREE.Vector3(0, 0.08, 0)); BUG1.rotation.y = k * 2; }
  const u = ease(clamp(t / 9));
  if (quiz) look(AX - 0.2, 1.7, -4.8, AX - 0.6, 1.3, -7.4, 56);
  else if (!late) look(AX + lerp(1.6, 1.0, u), lerp(1.6, 1.7, u), lerp(-3.0, -3.8, u), AX - 0.8, 1.9, -8.2, 60);
  else look(AX - 0.2, 1.7, -5.2, BUG1.position.x, BUG1.position.y - 0.1, BUG1.position.z, 44);
  Q1.position.set(AX - 0.6, 3.2, -7.4); Q1.userData.pop(0);
  pin(tPaint, 1.05); pin(tBite, 1.05);
  if (!quiz) { tPaint.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tPaint.visible = false; tBite.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotSchool(t) { // 2段目 9〜17：名門校に通う、ふつうの学生。なのに手が、壁にくっついて離れない
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 0.8;
  KIDS2.forEach((k, i) => { k.position.x = BX - 5 + i * 2.4 + t * 0.8; poseWalk(k, t * 6 + i, 1); });
  const late = t > 4.3;
  BOY2.userData.arms[1].rotation.x = late ? -0.8 + Math.sin(t * 9) * 0.3 : 0; BOY2.position.x = BX + 0.2 + (late ? Math.sin(t * 9) * 0.06 : 0);
  BOY2.userData.head.rotation.y = late ? -0.6 + Math.sin(t * 5) * 0.3 : 0.3;
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(-2.4, -1.0, u), lerp(1.6, 1.6, u), lerp(1.0, 0.4, u), BX, 1.2, -4.3, 60); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.8, 1.5, v), lerp(1.6, 1.5, v), lerp(-1.6, -2.0, v), BX - 0.3, 1.3, -4.7, 54); }
  pin(tSchool, 1.05); pin(tStick, 1.05);
  tSchool.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSchool.visible = false; tStick.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLab(t) { // 3段目 17〜25：大都会の地下に、巨大な装置。ゆがんだ時空から、何かがやってくる
  base(); S.aim(CX, -10); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.7, '#06040e');
  RINGS3.forEach((r, i) => { r.rotation.x = t * (0.4 + i * 0.25); r.rotation.y = t * (0.3 + i * 0.15) * (i % 2 ? 1 : -1); });
  const late = t > 4.3; CORE3.scale.setScalar(1 + (late ? Math.sin(t * 9) * 0.25 + 0.3 : 0));
  SHARDS3.forEach(([s, a, r, y], i) => { s.visible = late; const k = a + t * 0.8; s.position.set(CX + Math.cos(k) * r, 4 + y + Math.sin(t * 2 + i) * 0.3, -12 + Math.sin(k) * r * 0.4 + 2); s.rotation.z = t + i; });
  const u = ease(t / 8);
  look(CX + lerp(-3, 3, u), lerp(2.0, 3.2, u), lerp(2, 0, u), CX, 4, -12, 62);
  pin(tLab, 1.05); pin(tWarp, 1.05);
  tLab.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLab.visible = false; tWarp.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCrew(t) { // 4段目 25〜33：別の世界から来た、同じ力の仲間たち。年も見た目もバラバラのヒーロー
  base(); S.aim(DX, -4); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#1a0e2a');
  CRACK4.scale.x = 1 + Math.sin(t * 7) * 0.2;
  CREW4.forEach((p, i) => { const a = ease(clamp((t - 0.4 - i * 0.9) / 0.5)); p.visible = a > 0; p.position.y = (1 - a) * 3; });
  const u = ease(t / 8);
  look(DX + lerp(-0.4, 0.6, u), lerp(1.9, 1.8, u), lerp(3.6, 2.8, u), DX + 0.4, 1.1, -4.2, 64);
  pin(tCrew, 1.05); pin(tMix, 1.05);
  tCrew.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCrew.visible = false; tMix.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAward(t) { // 5段目 33〜42：2018年の、アメリカのアニメ映画。アカデミー賞で、長編アニメ賞
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.6, '#0a0406'); SPOT5.intensity = 6;
  CUP5.rotation.y = t * 0.6;
  const late = t > 4.3;
  N18.position.set(EX, 2.55, -3.2); N18.userData.pop((t - 0.9) / 0.3); if (late) N18.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.8, 0.6, u), lerp(2.0, 1.8, u), lerp(1.4, 0.6, u), EX, 1.6, -3.4, 60);
  pin(t2018, 1.05); pin(tOscar, 1.05);
  t2018.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2018.visible = false; tOscar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSwing(t) { // 6段目 42〜49（決め手）：赤と黒のスーツで、ビルからビルへ。マンガがそのまま動き出す映像
  base(); S.aim(FX, -10); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.3, '#1a0e2a');
  const w = t / 7; const z = lerp(4, -24, w); const sw = Math.sin(w * Math.PI * 3);
  const px = FX + sw * 2.2, py = 9 + Math.abs(Math.cos(w * Math.PI * 3)) * -2.5;
  SUIT6.position.set(px, py, z); SUIT6.rotation.set(0, Math.PI, sw * 0.4); SUIT6.userData.arms[0].rotation.x = -3.0; SUIT6.userData.legs.forEach((l, i) => l.rotation.x = i ? 0.5 : -0.3);
  const late = t > 3.4;
  GHOST6.forEach((g, i) => { g.visible = late; g.position.set(px + (i ? 0.08 : -0.08), py + (i ? -0.04 : 0.04), z); g.rotation.copy(SUIT6.rotation); g.userData.arms[0].rotation.x = -3.0; });
  const ax = sw > 0 ? FX + 5 : FX - 5; LINE6.position.set((px + ax) / 2, (py + 2.2 + 18) / 2, z - 3); LINE6.scale.y = Math.hypot(ax - px, 18 - py - 2.2) + 1; LINE6.rotation.z = Math.atan2(ax - px, 18 - py - 2.2) * -1;
  look(px + 0.6, py + 1.2, z + 5.2, px, py + 0.8, z, 62);
  PANEL6.forEach((p, i) => { p.visible = late; p.position.set(px + (i === 1 ? -1.6 : i === 3 ? 1.6 : 0), py + 1.0 + (i === 0 ? 2.4 : i === 2 ? -2.4 : 0), z + 2.2); });
  DOTS6.forEach((d, i) => { d.visible = late; d.position.set(px - 1.5 + (i % 8) * 0.2, py + 3.0 - Math.floor(i / 8) * 0.2, z + 2.0); });
  pin(tSwing, 1.05); pin(tComic, 1.05);
  if (!late) tSwing.userData.pop((t - 0.3) / 0.35); else tComic.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（高架下に戻る）
  shotWall(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotWall(t, 0) },
  { a: 9, b: 17, f: shotSchool },
  { a: 17, b: 25, f: shotLab },
  { a: 25, b: 33, f: shotCrew },
  { a: 33, b: 42, f: shotAward },
  { a: 42, b: 49, f: shotSwing },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '高架下で、<br>壁に絵を描く少年。'],
  [5.0, 9.0, 'その夜、<br>不思議な虫にかまれる。'],
  [9.2, 13.2, '名門校に通う、<br>ふつうの学生。'],
  [13.2, 17.0, 'なのに手が、<br>壁にくっついて離れない。'],
  [17.2, 21.0, '大都会の地下に、<br>巨大な装置。'],
  [21.0, 25.0, 'ゆがんだ時空から、<br>何かがやってくる。'],
  [25.2, 29.0, '別の世界から来た、<br>同じ力の仲間たち。'],
  [29.0, 33.0, '年も見た目も<br>バラバラのヒーロー。'],
  [33.2, 37.4, '2018年の、<br>アメリカのアニメ映画。'],
  [37.4, 41.8, 'アカデミー賞で、<br>長編アニメ賞。'],
  [42.2, 45.6, '赤と黒のスーツで、<br>ビルからビルへ。'],
  [45.6, 49.0, 'マンガがそのまま<br>動き出す映像。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>スパイダーマン：スパイダーバース。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q194', v2: true, answer: 'スパイダーマン：スパイダーバース',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 19410,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'スパイダーマン：スパイダーバース': 'スパイダーマン、スパイダーバース', '高架下': 'こうかした', '壁に絵を描く少年': 'かべにえをかくしょうねん', 'その夜': 'そのよる', '不思議な虫': 'ふしぎなむし', '名門校に通う': 'めいもんこうにかよう', 'ふつうの学生': 'ふつうのがくせい', '手が': 'てが', '壁にくっついて離れない': 'かべにくっついてはなれない', '大都会の地下': 'だいとかいのちか', '巨大な装置': 'きょだいなそうち', 'ゆがんだ時空': 'ゆがんだじくう', '何かが': 'なにかが', '別の世界から来た': 'べつのせかいからきた', '同じ力の仲間': 'おなじちからのなかま', '年も見た目も': 'としもみためも', '2018年': 'にせんじゅうはちねん', 'アメリカのアニメ映画': 'アメリカのアニメえいが', '長編アニメ賞': 'ちょうへんアニメしょう', '赤と黒': 'あかとくろ', 'ビルからビルへ': 'ビルからビルへ', '動き出す映像': 'うごきだすえいぞう', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n高架下で、壁に絵を描く少年。その夜、不思議な虫にかまれる。名門校に通う、ふつうの学生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', '映画好き', 'アニメ映画'],
  },
});
applyQuizCards({ answer: 'スパイダーマン<span style="display:block;font-size:84px;margin-top:10px">スパイダーバース</span>', info: 'Prime Video・U-NEXT｜アニメ映画・117分', answerSize: 104 });
