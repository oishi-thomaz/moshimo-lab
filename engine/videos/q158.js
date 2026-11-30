import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #158 グリーンマイル（映画・アメリカ・1999年製作・188分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/gurinmairu（見放題は U-NEXT）で2026/11/30確認。Filmarks 4.0・レビュー173,104件 filmarks.com/movies/16900）
// 確かめた事実（2026/11/30）：
//   ・映画.com eiga.com/movie/1852 ：1999年製作／188分／アメリカ。不思議な力を持つ死刑囚と看守たちの交流を描いたスティーブン・キングのベストセラー小説を、
//     同じくキング原作の映画「ショーシャンクの空に」を手がけたフランク・ダラボン監督が映画化したヒューマンドラマ。1935年、大恐慌時代のアメリカ南部。
//     刑務所で死刑囚棟の看守主任を務める主人公のもとに、死刑判決を受けた男が送られてくる。彼はその巨体と罪状からは考えられないほど臆病で、
//     優しく純粋な心の持ち主だった。やがて主人公は、彼が不思議な癒やしの力を備えていることに気づく
//   ・Filmarks のあらすじ：1930年代の死刑囚舎房の看守が、死刑囚が不思議な癒しの力の保持者ということを発見する
//   ・ja.wikipedia.org グリーンマイル：題名は獄舎から電気椅子へとつながる古びた長い緑色の通路を指す。突然グリーンマイルに現れた利口なネズミが
//     死刑囚に可愛がられる
// 構成（ヒント6段）：1 刑務所に1匹のネズミがあらわれた・看守たちが思わず笑顔になる → 2 主人公は死刑囚の棟を見張る看守・ある日大きな体の男が送られてくる
//   → 3 鉄格子が並ぶうす暗い通路・ここに来た人は二度と出られない → 4 大男は見た目とちがってやさしくて臆病・ふしぎな、いやしの力を持っている
//   → 5 1999年のアメリカ映画・原作はスティーヴン・キングの小説 → 6 決め手：死刑囚が最後に歩く緑色の床の通路・ショーシャンクの空にと同じ監督
// 結末（大男の運命）・罪の中身は言わない。登場人物の名前は出さない。処刑の場面・電気椅子は出さない。俳優の顔・ポスター・ロゴは使わない。人は汎用の3D
// 緑の床（決め手）は6段目まで見せない（1〜4段目の通路の床は灰色）
const S = quizStage({ bg: '#14161a', floor: '#2a2a2a', fogNear: 20, fogFar: 80 });
const qs = S.scene;
const R = rng(15810);

const GUARD = { skin: '#f1c9a5', hair: '#5a3a1e', shirt: '#3a4a6a', pants: '#2a3248', tie: true };
const GUARDS = [GUARD, { skin: '#e8c09a', hair: '#2a2018', shirt: '#3a4a6a', pants: '#2a3248', tie: true }, { skin: '#f4d3b5', hair: '#8a6a3a', shirt: '#3a4a6a', pants: '#2a3248', tie: true }];
const BIG = { skin: '#5a3a28', hair: '#1a1410', shirt: '#c8c0a8', pants: '#5a5a4a', bald: true, scale: 1.35 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function cap(p) { const c = box(0.46, 0.1, 0.46, mat('#2a3248')); c.position.y = 0.55; p.userData.head.add(c); const b = box(0.44, 0.03, 0.18, mat('#1a1e28')); b.position.set(0, 0.5, 0.28); p.userData.head.add(b); }
function block(x, floorCol) { // 牢屋の通路：中央の床、両側に鉄格子の部屋
  const fl = box(3, 0.04, 22, mat(floorCol)); fl.position.set(x, 0.03, -9); qs.add(fl);
  for (const s of [-1, 1]) { const wl = box(0.3, 3.6, 22, mat('#5a564e')); wl.position.set(x + s * 4.5, 1.8, -9); qs.add(wl);
    const cf = box(3, 0.04, 22, mat('#3a3834')); cf.position.set(x + s * 3, 0.02, -9); qs.add(cf);
    for (let i = 0; i < 4; i++) { for (let k = 0; k < 9; k++) { const b = box(0.05, 2.8, 0.05, mat('#4a4a50')); b.position.set(x + s * 1.5, 1.4, -1.6 - i * 4.8 - k * 0.4); qs.add(b); }
      const sep = box(3, 2.8, 0.15, mat('#5a564e')); sep.position.set(x + s * 3, 1.4, -1.2 - i * 4.8); qs.add(sep);
      const cot = box(1.0, 0.4, 2.0, mat('#6a6458')); cot.position.set(x + s * 3.6, 0.2, -3.4 - i * 4.8); qs.add(cot); } }
  const ceil = box(9.3, 0.2, 22, mat('#3a3834')); ceil.position.set(x, 3.6, -9); qs.add(ceil);
  for (let i = 0; i < 4; i++) { const lb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), gl('#ffe0a0')); lb.position.set(x, 3.3, -2 - i * 5); qs.add(lb); const L = new THREE.PointLight('#ffd890', 1.6, 7); L.position.set(x, 3.0, -2 - i * 5); qs.add(L); } }
function mouse() { const g = new THREE.Group(); const b = box(0.14, 0.1, 0.22, mat('#b8b0a8')); b.position.y = 0.06; g.add(b); const h = box(0.1, 0.09, 0.1, mat('#b8b0a8')); h.position.set(0, 0.08, 0.14); g.add(h);
  for (const s of [-1, 1]) { const e = box(0.05, 0.05, 0.02, mat('#d8a0a0')); e.position.set(s * 0.05, 0.14, 0.12); g.add(e); }
  const tl = box(0.02, 0.02, 0.26, mat('#c8a0a0')); tl.position.set(0, 0.04, -0.22); g.add(tl); g.userData.tail = tl; return g; }

// ---------- 1段目. 牢屋の通路（x=0）。灰色の床をちょこちょこ走る小さなネズミ、しゃがんで見つめる看守たち ----------
block(0, '#6a6660');
const MOUSE1 = mouse(); MOUSE1.position.set(0, 0.05, -3); MOUSE1.scale.setScalar(1.4); qs.add(MOUSE1);
const G1 = GUARDS.map((o, i) => { const p = person(o, -0.7 + i * 0.7, -1.2 + (i % 2) * 0.3, Math.PI); cap(p); return p; });
const CRUMB1 = box(0.06, 0.04, 0.06, mat('#e8c070')); CRUMB1.position.set(0, 0.05, -2.0); qs.add(CRUMB1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tMouse = tag('刑務所に、1匹のネズミがあらわれた', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tMouse);
const tSmile = tag('看守たちが、思わず笑顔になる', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tSmile);

// ---------- 2段目. 刑務所の入口（x=50）。机に向かう看守 → 重い扉が開き、見上げるほど大きな男が連れてこられる ----------
const AX = 50;
{ const fl = box(12, 0.04, 10, mat('#5a5650')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#6a665e')); wl.position.set(AX, 2, -9); qs.add(wl);
  const dr = box(2.4, 3.0, 0.2, mat('#3a3a40')); dr.position.set(AX - 2.4, 1.5, -8.8); qs.add(dr);
  const dk = box(1.6, 0.8, 0.8, mat('#6a4a30')); dk.position.set(AX + 2.0, 0.4, -4.4); qs.add(dk);
  const L = new THREE.PointLight('#ffd8a0', 2.2, 12); L.position.set(AX, 3.4, -3); qs.add(L); }
const BOSS2 = person(GUARD, AX + 2.0, -5.2, 0.2); cap(BOSS2);
const BIG2 = person(BIG, AX - 2.4, -8.0, 0);
const ESC2 = GUARDS.slice(1).map((o, i) => { const p = person(o, AX - 3.2 + i * 1.6, -7.8, 0); cap(p); return p; });
const tGuard = tag('主人公は、死刑囚の棟を見張る看守', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tGuard);
const tBig = tag('ある日、大きな体の男が送られてくる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tBig);

// ---------- 3段目. 夜の牢屋の通路（x=100）。鉄格子ごしの暗い部屋、ゆれる電球、閉まる扉 ----------
const BX = 100;
block(BX, '#5a5650');
const BULB3 = new THREE.PointLight('#ffd890', 2.4, 6); BULB3.position.set(BX, 2.8, -6); qs.add(BULB3);
const GATE3 = new THREE.Group(); for (let k = 0; k < 8; k++) { const b = box(0.05, 3.2, 0.05, mat('#4a4a50')); b.position.set(-1.4 + k * 0.4, 1.6, 0); GATE3.add(b); } { const h = box(3, 0.08, 0.08, mat('#4a4a50')); h.position.y = 1.6; GATE3.add(h); }
GATE3.position.set(BX, 0, -0.6); qs.add(GATE3);
const IN3 = [0, 1].map(i => person({ skin: '#e8c09a', hair: '#3a2a1a', shirt: '#c8c0a8', pants: '#5a5a4a' }, BX + (i ? 3.4 : -3.4), -3.6 - i * 4.8, i ? -Math.PI / 2 : Math.PI / 2));
const tDark = tag('鉄格子が並ぶ、うす暗い通路', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tDark);
const tNoOut = tag('ここに来た人は、二度と出られない', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tNoOut);

// ---------- 4段目. 牢屋の中（x=150）。小さく座りこむ大男 → 手のひらから広がるやわらかな光 ----------
const CX = 150;
block(CX, '#5a5650');
const BIG4 = person(BIG, CX - 3.2, -3.6, Math.PI / 2); BIG4.userData.legs.forEach(l => l.rotation.x = -1.4); BIG4.position.y = -0.45;
const HL4 = []; for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), gl('#fff2b0')); qs.add(s); HL4.push(s); }
const GLOW4 = new THREE.PointLight('#fff0b0', 0, 6); GLOW4.position.set(CX - 2.4, 1.4, -3.6); qs.add(GLOW4);
const G4 = person(GUARD, CX + 0.2, -3.4, -Math.PI / 2); cap(G4);
const tKind = tag('大男は、見た目とちがってやさしくて臆病', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tKind);
const tHeal = tag('ふしぎな、いやしの力を持っている', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tHeal);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶ古い本 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#c89a6a' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#ffc890', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const BOOK5 = new THREE.Group(); { const cv = box(0.7, 0.95, 0.16, mat('#5a2a2a')); BOOK5.add(cv); const pg = box(0.66, 0.9, 0.14, mat('#f4ead0')); pg.position.set(0.03, 0, 0.02); BOOK5.add(pg);
  const ln = box(0.4, 0.05, 0.01, mat('#c8a050')); ln.position.set(0, 0.25, -0.085); BOOK5.add(ln); }
BOOK5.position.set(DX + 0.6, 1.95, -3.4); qs.add(BOOK5);
const t1999 = tag('1999年の、アメリカ映画', { size: 52, w: 720, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t1999);
const tKing = tag('原作は、スティーヴン・キングの小説', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tKing);

// ---------- 6段目. 緑色の床の通路（x=250）。まっすぐのびる緑の床を、ゆっくり進む足もと ----------
const EX = 250;
block(EX, '#3a8a4a');
const GRN6 = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 22), gl('#3aa05a', 0.35)); GRN6.rotation.x = -Math.PI / 2; GRN6.position.set(EX, 0.06, -9); qs.add(GRN6);
const BIG6 = person(BIG, EX, -7.6, Math.PI);
const G6 = [0, 1].map(i => { const p = person(GUARDS[i], EX + (i ? 0.9 : -0.9), -7.2, Math.PI); cap(p); return p; });
const tGreen = tag('死刑囚が最後に歩く、緑色の床の通路', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGreen);
const tShaw = tag('ショーシャンクの空にと、同じ監督', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tShaw);

// ---------- shots ----------
const ALL = [tMouse, tSmile, tGuard, tBig, tDark, tNoOut, tKind, tHeal, t1999, tKing, tGreen, tShaw, Q1];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotMouse(t, quiz = 0) { // 1段目 0〜9：刑務所に、1匹のネズミがあらわれた。看守たちが、思わず笑顔になる（0秒目がサムネ）
  base(); S.aim(0, -4); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.3, '#060606');
  const k = quiz ? 0.4 : clamp(t / 4.4); MOUSE1.position.set(Math.sin(k * 7) * 0.4, 0.05, -5.0 + k * 2.8); MOUSE1.rotation.y = Math.cos(k * 7) * 0.6; MOUSE1.userData.tail.rotation.y = Math.sin(t * 9) * 0.4;
  const sm = !quiz && t > 4.6;
  G1.forEach((p, i) => { p.userData.legs.forEach(l => l.rotation.x = sm ? -0.9 : 0); p.position.y = sm ? -0.3 : 0; p.userData.head.rotation.x = 0.4; p.userData.arms[1].rotation.x = sm && i === 1 ? -0.9 : 0; });
  Q1.position.set(1.15, 1.75, -3.2); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  look(lerp(0.7, 0.4, u), lerp(1.1, 1.0, u), lerp(-7.4, -7.0, u), 0, 0.7, -2.4, 60);
  pin(tMouse, 1.05); pin(tSmile, 1.05);
  if (!quiz) { tMouse.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tMouse.visible = false; tSmile.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotArrive(t) { // 2段目 9〜17：主人公は、死刑囚の棟を見張る看守。ある日、大きな体の男が送られてくる
  base(); S.aim(AX, -5); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#060606');
  const ar = t > 4.3; const k = ease(clamp((t - 4.3) / 3.2));
  BIG2.visible = ar; ESC2.forEach(p => p.visible = ar);
  BIG2.position.z = -8.0 + k * 3.0; ESC2.forEach((p, i) => p.position.z = -7.8 + k * 3.0); if (ar && k < 1) { poseWalk(BIG2, t * 5, 0.5); ESC2.forEach((p, i) => poseWalk(p, t * 5 + i, 0.5)); }
  BOSS2.rotation.y = ar ? -0.9 : 0.2; BOSS2.userData.head.rotation.x = ar ? -0.25 : 0.3;
  const u = ease(t / 8);
  if (!ar) look(AX + lerp(3.2, 3.0, u), lerp(2.0, 1.9, u), lerp(-2.0, -2.4, u), AX + 2.0, 1.2, -5.2, 60);
  else look(AX + lerp(1.8, 1.6, k), lerp(1.4, 1.3, k), lerp(-2.2, -2.6, k), AX - 2.0, 2.0, -6.4, 62);
  pin(tGuard, 1.05); pin(tBig, 1.05);
  tGuard.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGuard.visible = false; tBig.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDark(t) { // 3段目 17〜25：鉄格子が並ぶ、うす暗い通路。ここに来た人は、二度と出られない
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.7, '#030303');
  BULB3.position.x = BX + Math.sin(t * 1.4) * 0.3; BULB3.intensity = 2.2 + Math.sin(t * 7) * 0.3;
  const cl = t > 4.3; GATE3.position.x = BX + (cl ? -3.0 * (1 - ease(clamp((t - 4.3) / 1.2))) : -3.0);
  const u = ease(t / 8);
  if (!cl) look(BX + lerp(0.2, -0.2, u), lerp(1.6, 1.6, u), lerp(-0.4, -2.6, u), BX, 1.4, -14, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.3, 0.1, v), lerp(1.6, 1.7, v), lerp(3.4, 3.0, v), BX, 1.4, -6, 62); }
  pin(tDark, 1.05); pin(tNoOut, 1.05);
  tDark.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDark.visible = false; tNoOut.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHeal(t) { // 4段目 25〜33：大男は、見た目とちがってやさしくて臆病。ふしぎな、いやしの力を持っている
  base(); S.aim(CX, -4); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.5, '#040404');
  const hl = t > 4.3; const k = ease(clamp((t - 4.3) / 1.0));
  BIG4.userData.head.rotation.x = hl ? 0 : 0.5; BIG4.userData.arms.forEach((a, i) => { a.rotation.x = hl ? -1.4 * k : -0.5; a.rotation.z = hl ? (i ? -0.2 : 0.2) : 0; });
  GLOW4.intensity = hl ? 4 * k + Math.sin(t * 5) * 0.5 : 0;
  HL4.forEach((s, i) => { s.visible = hl; const a = i / 24 * Math.PI * 2 + t; const r = 0.3 + ((t * 0.6 + i / 24) % 1) * 0.9; s.position.set(CX - 2.4 + Math.cos(a) * r * 0.4, 1.4 + Math.sin(a) * r * 0.6, -3.6 + Math.sin(a * 1.3) * r * 0.5); });
  G4.userData.head.rotation.x = 0.2;
  const u = ease(t / 8);
  if (!hl) look(CX + lerp(-0.2, -0.6, u), lerp(1.5, 1.4, u), lerp(-0.6, -1.2, u), CX - 3.2, 0.9, -3.6, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(-0.4, -0.8, v), lerp(1.5, 1.4, v), lerp(-1.4, -2.0, v), CX - 2.6, 1.2, -3.6, 58); }
  pin(tKind, 1.05); pin(tHeal, 1.05);
  tKind.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tKind.visible = false; tHeal.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：1999年の、アメリカ映画。原作は、スティーヴン・キングの小説
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.08, 0.4, 0.5 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  BOOK5.visible = t > 4.3; BOOK5.rotation.y = -0.3 + Math.sin(t) * 0.25;
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t1999, 1.05); pin(tKing, 1.05);
  t1999.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1999.visible = false; tKing.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGreen(t) { // 6段目 42〜49（決め手）：死刑囚が最後に歩く、緑色の床の通路。ショーシャンクの空にと、同じ監督
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#040404');
  GRN6.material.opacity = 0.3 + Math.sin(t * 2) * 0.08;
  const u = ease(t / 7);
  look(EX + lerp(0.2, 0.0, u), lerp(0.9, 1.2, u), lerp(-0.6, -1.6, u), EX, 0.5, -12, 64);
  BIG6.position.z = -7.6 - t * 0.25; G6.forEach((p, i) => { p.position.z = -7.2 - t * 0.25; poseWalk(p, t * 3 + i, 0.3); }); poseWalk(BIG6, t * 3, 0.3);
  pin(tGreen, 1.05); pin(tShaw, 1.05);
  if (t < 3.6) tGreen.userData.pop((t - 0.3) / 0.35); else tShaw.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（ネズミの通路に戻る）
  shotMouse(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotMouse(t, 0) },
  { a: 9, b: 17, f: shotArrive },
  { a: 17, b: 25, f: shotDark },
  { a: 25, b: 33, f: shotHeal },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotGreen },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '刑務所に、1匹の<br>ネズミがあらわれた。'],
  [5.6, 9.0, '看守たちが、<br>思わず笑顔になる。'],
  [9.2, 13.2, '主人公は、死刑囚の棟を<br>見張る看守。'],
  [13.2, 17.0, 'ある日、大きな体の男が<br>送られてくる。'],
  [17.2, 21.0, '鉄格子が並ぶ、<br>うす暗い通路。'],
  [21.0, 25.0, 'ここに来た人は、<br>二度と出られない。'],
  [25.2, 29.0, '大男は、見た目とちがって<br>やさしくて臆病。'],
  [29.0, 33.0, 'ふしぎな、いやしの力を<br>持っている。'],
  [33.2, 37.4, '1999年の、<br>アメリカ映画。'],
  [37.4, 41.8, '原作は、スティーヴン・<br>キングの小説。'],
  [42.2, 45.4, '死刑囚が最後に歩く、<br>緑色の床の通路。'],
  [45.4, 49.0, 'ショーシャンクの空にと、<br>同じ監督。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>グリーンマイル。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q158', v2: true, answer: 'グリーンマイル',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 15810,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 5.6, 9.4, 13.2, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [5.6, 'bubble'], [9.0, 'whoosh'], [13.2, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'グリーンマイル': 'グリーンマイル', '1999年': 'せんきゅうひゃくきゅうじゅうきゅうねん', '刑務所': 'けいむしょ', '1匹': 'いっぴき', '看守': 'かんしゅ', '思わず': 'おもわず', '笑顔': 'えがお', '主人公': 'しゅじんこう', '死刑囚': 'しけいしゅう', '棟': 'とう', '見張る': 'みはる', 'ある日': 'あるひ', '大きな体': 'おおきなからだ', '男': 'おとこ', '送られてくる': 'おくられてくる', '鉄格子': 'てつごうし', '並ぶ': 'ならぶ', '通路': 'つうろ', '来た人': 'きたひと', '二度と': 'にどと', '出られない': 'でられない', '大男': 'おおおとこ', '見た目': 'みため', '臆病': 'おくびょう', '力': 'ちから', '持っている': 'もっている', '映画': 'えいが', '原作': 'げんさく', '小説': 'しょうせつ', '最後に': 'さいごに', '歩く': 'あるく', '緑色': 'みどりいろ', '床': 'ゆか', 'ショーシャンクの空に': 'ショーシャンクのそらに', '同じ': 'おなじ', '監督': 'かんとく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n刑務所に、1匹のネズミがあらわれた。看守たちが、思わず笑顔になる。主人公は、死刑囚の棟を見張る看守。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', '映画好き', '名作映画', '感動映画'],
  },
});
applyQuizCards({ answer: 'グリーンマイル', info: 'U-NEXT｜映画・188分', answerSize: 118 });
