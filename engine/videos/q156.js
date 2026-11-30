import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #156 アベンジャーズ／インフィニティ・ウォー（映画・アメリカ・2018年製作・150分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/abenziyazu-inhuiniteiuo（見放題は Disney Plus）で2026/11/30確認。
//   Filmarks 4.2・レビュー164,100件 filmarks.com/movies/60408）
// 確かめた事実（2026/11/30）：
//   ・映画.com eiga.com/movie/84139 ：2018年製作／150分／アメリカ。マーベル・シネマティック・ユニバースの各作品からヒーローが集結するアクション大作
//     「アベンジャーズ」シリーズの第3作。6つ集めれば世界を滅ぼす無限の力を手にすると言われる「インフィニティ・ストーン」を狙い地球に襲来した
//     宇宙最強の敵に対し、アベンジャーズが全滅の危機に陥るほどの激しい戦いを強いられる。ガーディアンズ・オブ・ギャラクシーなどからも主要ヒーローが参戦
//   ・Filmarks のあらすじ：６つすべてを手に入れると世界を滅ぼす無限大の力を得るインフィニティ・ストーン。その石を狙う最凶の敵を倒すため、
//     最強ヒーローチームが集結
//   ・ja.wikipedia.org アベンジャーズ/インフィニティ・ウォー：ニューヨークの街にも敵が現れる。前作までのアベンジャーズの内乱でヒーローたちは分かれていた
// 構成（ヒント6段）：1 ある夜、街の上に巨大な宇宙船・空から何かが降りてくる → 2 主人公は地球を守るヒーローたち・でも今は仲間割れしたまま
//   → 3 宇宙のあちこちで星がおそわれる・ねらわれているのはふしぎな石 → 4 宇宙の仲間も地球の仲間も集まる・敵に石をわたしてはいけない
//   → 5 2018年のアメリカ映画・ヒーローが集結するシリーズの3作目 → 6 決め手：石は全部で6つ、そろえば世界を滅ぼせる・迎え撃つのはヒーロー大集合
// 結末は言わない。登場人物・ヒーローの名前は出さない。ヒーローのスーツ・敵の見た目・ポスター・ロゴは使わない（人は汎用の3D、色だけ変える）。有名な場面の構図はなぞらない
const S = quizStage({ bg: '#10141e', floor: '#22252c', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(15610);

const CIV = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#4a6a8a', pants: '#2a2a30' }, { skin: '#e0b08a', hair: '#1a1410', shirt: '#c86a4a', pants: '#3a3a40', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#7a8a5a', pants: '#2a3248' }, { skin: '#c8956a', hair: '#0a0a0a', shirt: '#e8e0d0', pants: '#4a4a52' }];
const HERO = [
  { skin: '#f1c9a5', hair: '#3a2418', shirt: '#2a4a8a', pants: '#2a4a8a' },
  { skin: '#e8c09a', hair: '#c8a050', shirt: '#6a6a78', pants: '#3a3a44' },
  { skin: '#f4d3b5', hair: '#8a2a1a', shirt: '#1a1a1e', pants: '#1a1a1e', long: true },
  { skin: '#8a5a3a', hair: '#0a0a0a', shirt: '#2a2a34', pants: '#2a2a34' },
  { skin: '#f1c9a5', hair: '#1a1410', shirt: '#5a2a6a', pants: '#2a2a34' },
  { skin: '#e8c09a', hair: '#2a2018', shirt: '#2a6a5a', pants: '#3a3a44' },
];
const STONE = ['#4a8aff', '#ff3a3a', '#a040ff', '#ffd040', '#30d060', '#ff8a20'];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function gem(c, r = 0.16) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), gl(c)); return m; }
function stars(cx, n = 120, z0 = -50) { for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06 + R() * 0.08, 6, 4), new THREE.MeshBasicMaterial({ color: '#e8ecff', fog: false })); s.position.set(cx - 40 + R() * 80, 2 + R() * 34, z0 - R() * 20); qs.add(s); } }

// ---------- 1段目. 夜の街（x=0）。ビルの上に浮かぶ巨大な円盤、下に光の柱、見上げる人たち ----------
{ const rd = box(16, 0.04, 30, mat('#3a3a40')); rd.position.set(0, 0.02, -10); qs.add(rd);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const h = 6 + R() * 8; const b = box(4, h, 4, mat('#2e3440')); b.position.set(s * 6.5, h / 2, -2 - i * 5.5); qs.add(b);
    for (let k = 0; k < 8; k++) if (R() > 0.35) { const w = box(0.05, 0.5, 0.6, gl('#ffd890')); w.position.set(s * 4.48, 1.2 + k * 1.2, -1 - i * 5.5 + (k % 2) * 1.2); qs.add(w); } }
  stars(0); }
const SHIP1 = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(7, 9, 1.4, 32), mat('#4a4e58')); SHIP1.add(d);
  const top = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a3e48')); top.position.y = 0.6; SHIP1.add(top);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), gl('#ffb040')); l.position.set(Math.cos(a) * 8.6, -0.5, Math.sin(a) * 8.6); SHIP1.add(l); } }
SHIP1.scale.setScalar(0.75); SHIP1.position.set(0, 17, -30); qs.add(SHIP1);
const RIM1 = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.18, 8, 48), gl('#ffb040')); RIM1.rotation.x = Math.PI / 2; RIM1.position.y = -0.55; SHIP1.add(RIM1);
const UND1 = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), gl('#ffd890', 0.9)); UND1.rotation.x = Math.PI / 2; UND1.position.y = -0.72; SHIP1.add(UND1);
const BEAM1 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 3.0, 26, 24, 1, true), gl('#ffc870', 0.22)); BEAM1.position.set(0, 4, -30); qs.add(BEAM1);
const SL1 = new THREE.PointLight('#ffb050', 0, 30); SL1.position.set(0, 8, -18); qs.add(SL1);
const CIV1 = CIV.map((o, i) => person(o, -1.6 + i * 1.1, -2.6 - (i % 2) * 0.7, Math.PI));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tShip = tag('ある夜、街の上に巨大な宇宙船', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tShip);
const tDown = tag('空から、何かが降りてくる', { size: 50, w: 760, bg: '#8e5bd0', sx: 1.8 }); qs.add(tDown);

// ---------- 2段目. がらんとした基地（x=50）。左右に分かれて背を向けあうヒーローたち、間に割れた床 ----------
const AX = 50;
{ const fl = box(14, 0.04, 10, mat('#4a4e56')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(14, 5, 0.3, mat('#3a3e48')); wl.position.set(AX, 2.5, -9); qs.add(wl);
  for (let i = 0; i < 5; i++) { const p = box(0.6, 5, 0.6, mat('#5a5e68')); p.position.set(AX - 6 + i * 3, 2.5, -8.6); qs.add(p); }
  for (let i = 0; i < 7; i++) { const c = box(0.12, 0.05, 0.9, mat('#16181c')); c.position.set(AX + (R() - 0.5) * 0.4, 0.06, -1.0 - i * 0.9); c.rotation.y = (R() - 0.5) * 0.8; qs.add(c); }
  const L = new THREE.PointLight('#c8d8ff', 2.6, 16); L.position.set(AX, 4.4, -3); qs.add(L); }
const H2 = HERO.map((o, i) => { const left = i < 3; return person(o, AX + (left ? -1.6 - i * 0.9 : 1.6 + (i - 3) * 0.9), -4.2 - (i % 3) * 0.5, left ? 0.9 : -0.9); });
const tHero = tag('主人公は、地球を守るヒーローたち', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tHero);
const tSplit = tag('でも今は、仲間割れしたまま', { size: 48, w: 820, bg: '#8e5bd0', sx: 1.85 }); qs.add(tSplit);

// ---------- 3段目. 宇宙（x=100）。燃える小さな星、こわれた岩、闇の中に光るふしぎな石 ----------
const BX = 100;
stars(BX, 200, -30);
const PLANET3 = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 20), mat('#3a5a8a')); PLANET3.position.set(BX - 3, 6, -24); qs.add(PLANET3);
const FIRE3 = []; for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.6 + R() * 0.6, 10, 8), gl(i % 2 ? '#ff7a30' : '#ffcf50', 0.85)); const a = R() * 6.28; f.position.set(BX - 3 + Math.cos(a) * 3.6, 6 + Math.sin(a) * 3.6, -21.5); qs.add(f); FIRE3.push(f); }
const ROCK3 = []; for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + R() * 0.5, 0), mat('#5a5048')); r.position.set(BX - 6 + R() * 12, 1 + R() * 8, -6 - R() * 12); qs.add(r); ROCK3.push(r); }
const GEM3 = gem(STONE[2], 0.4); GEM3.position.set(BX + 0.6, 3.2, -4.4); qs.add(GEM3);
const GL3 = new THREE.PointLight(STONE[2], 0, 6); GL3.position.set(BX + 0.6, 3.2, -3.6); qs.add(GL3);
const tSpace = tag('宇宙のあちこちで、星がおそわれる', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tSpace);
const tStone = tag('ねらわれているのは、ふしぎな石', { size: 46, w: 860, bg: '#8e5bd0', sx: 1.95 }); qs.add(tStone);

// ---------- 4段目. 夕方の草原（x=150）。四方から歩いてきて集まるヒーローたち、真ん中に守る石 ----------
const CX = 150;
{ const gr = box(30, 0.04, 30, mat('#4a6a3a')); gr.position.set(CX, 0.03, -8); qs.add(gr);
  for (let i = 0; i < 10; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.6, 8), mat('#2e4a2a')); t.position.set(CX - 12 + i * 2.6, 1.8, -18 - R() * 4); qs.add(t); }
  const L = new THREE.PointLight('#ffb870', 2.4, 20); L.position.set(CX + 3, 6, -2); qs.add(L); }
const PED4 = box(0.7, 1.0, 0.7, mat('#8a8a90')); PED4.position.set(CX, 0.5, -6); qs.add(PED4);
const GEM4 = gem(STONE[3], 0.3); GEM4.position.set(CX, 1.35, -6); qs.add(GEM4);
const H4 = HERO.map((o, i) => { const a = -0.3 + i * 0.75; return person(o, CX + Math.sin(a) * 6, -6 + Math.cos(a) * 3.5, 0); });
const tGather = tag('宇宙の仲間も、地球の仲間も、集まる', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGather);
const tKeep = tag('敵に、石をわたしてはいけない', { size: 48, w: 820, bg: '#8e5bd0', sx: 1.85 }); qs.add(tKeep);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶカチンコと「3」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#8a6aba' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#b08aff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const CLAP5 = new THREE.Group(); { const b = box(0.9, 0.6, 0.04, mat('#1a1a1a')); CLAP5.add(b); const tp = new THREE.Group(); tp.position.set(-0.45, 0.32, 0); const st = box(0.9, 0.12, 0.04, mat('#f0f0f0')); st.position.x = 0.45; tp.add(st);
  for (let i = 0; i < 4; i++) { const k = box(0.1, 0.12, 0.045, mat('#1a1a1a')); k.position.set(0.1 + i * 0.22, 0, 0); k.rotation.z = 0.5; tp.add(k); } CLAP5.add(tp); CLAP5.userData.top = tp;
  for (let i = 0; i < 3; i++) { const ln = box(0.7, 0.02, 0.05, mat('#e8e8e8')); ln.position.set(0, 0.12 - i * 0.16, 0.01); CLAP5.add(ln); } }
CLAP5.position.set(DX + 0.9, 2.25, -3.4); qs.add(CLAP5);
const N3 = tag('3', { size: 110, w: 160, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.5 }); qs.add(N3);
const t2018 = tag('2018年の、アメリカ映画', { size: 52, w: 720, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2018);
const tThird = tag('ヒーローが集結するシリーズの、3作目', { size: 42, w: 940, bg: '#8e5bd0', sx: 2.05 }); qs.add(tThird);

// ---------- 6段目. 宇宙の岩場（x=250）。大きな黒い影のまわりを回る6色の石 → ずらりと並ぶヒーローたち ----------
const EX = 250;
stars(EX, 160, -30);
{ const gd = box(20, 0.04, 16, mat('#5a4a46')); gd.position.set(EX, 0.03, -6); qs.add(gd);
  for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + R() * 1.2, 0), mat('#6a5650')); r.position.set(EX - 9 + R() * 18, 0.5, -10 - R() * 6); qs.add(r); }
  const L = new THREE.PointLight('#ffb0a0', 2.4, 18); L.position.set(EX, 5, -2); qs.add(L); }
const BIG6 = makePerson({ skin: '#2a2a34', hair: '#2a2a34', shirt: '#2a2a34', pants: '#1e1e26', bald: true, scale: 2.6 }); BIG6.position.set(EX, 0, -9); qs.add(BIG6);
const GEMS6 = STONE.map(c => { const g = gem(c, 0.32); g.position.set(EX, 3.4, -8.4); qs.add(g); return g; });
const GL6 = new THREE.PointLight('#ffffff', 0, 10); GL6.position.set(EX, 4, -6); qs.add(GL6);
const H6 = HERO.map((o, i) => person(o, EX - 2.5 + i * 1.0, -3.2 - Math.abs(i - 2.5) * 0.25, Math.PI));
const tSix = tag('石は全部で6つ。そろえば、世界を滅ぼせる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tSix);
const tAll = tag('迎え撃つのは、ヒーロー大集合', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(tAll);

// ---------- shots ----------
const ALL = [tShip, tDown, tHero, tSplit, tSpace, tStone, tGather, tKeep, t2018, tThird, tSix, tAll, Q1, N3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotCity(t, quiz = 0) { // 1段目 0〜9：ある夜、街の上に巨大な宇宙船。空から、何かが降りてくる（0秒目がサムネ）
  base(); S.aim(0, -6); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.5, '#04060c');
  const k = quiz ? 0.6 : clamp(t / 9); SHIP1.position.y = 19 - k * 4; BEAM1.position.y = SHIP1.position.y - 13.5; SHIP1.rotation.y = t * 0.15;
  const bm = quiz || t > 4.6; BEAM1.visible = bm; BEAM1.material.opacity = bm ? 0.16 + Math.sin(t * 5) * 0.05 : 0; SL1.intensity = bm ? 4 : 1.2;
  CIV1.forEach((p, i) => { p.userData.head.rotation.x = -0.5; if (i % 2) p.userData.arms[1].rotation.x = -2.4; });
  Q1.position.set(1.7, 3.0, -4.6); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  if (!quiz) { tShip.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tShip.visible = false; tDown.userData.pop((t - 5.5) / 0.35); }
  const u = ease(t / 9);
  look(lerp(-0.6, -0.2, u), lerp(1.3, 1.1, u), lerp(3.4, 2.6, u), 0.2, 6.4, -16, 66);
  pin(tShip, 1.05); pin(tDown, 1.05);
  return qs;
}
function shotSplit(t) { // 2段目 9〜17：主人公は、地球を守るヒーローたち。でも今は、仲間割れしたまま
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#06080c');
  const sp = t > 4.3; const k = sp ? ease(clamp((t - 4.3) / 1.2)) : 0;
  H2.forEach((p, i) => { const left = i < 3; p.rotation.y = left ? lerp(0.9, Math.PI * 0.85, k) : lerp(-0.9, -Math.PI * 0.85, k); p.userData.head.rotation.x = sp ? 0.25 : 0; });
  const u = ease(t / 8);
  look(AX + lerp(-0.3, 0.3, u), lerp(2.2, 2.3, u), lerp(3.8, 3.0, u), AX, 1.2, -4.6, 64);
  tHero.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHero.visible = false; tSplit.userData.pop((t - 4.3) / 0.35);
  pin(tHero, 1.05); pin(tSplit, 1.05);
  return qs;
}
function shotSpace(t) { // 3段目 17〜25：宇宙のあちこちで、星がおそわれる。ねらわれているのは、ふしぎな石
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.4; S.darken(0.85, '#020208');
  FIRE3.forEach((f, i) => f.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.25)); ROCK3.forEach((r, i) => { r.rotation.x = t * 0.4 + i; r.rotation.y = t * 0.3; });
  PLANET3.rotation.y = t * 0.1;
  const st = t > 4.3; GEM3.visible = st; GEM3.rotation.y = t * 1.5; GEM3.scale.setScalar(1 + Math.sin(t * 5) * 0.1); GL3.intensity = st ? 4 + Math.sin(t * 5) : 0;
  const u = ease(t / 8);
  if (!st) look(BX + lerp(1.0, 0.4, u), lerp(2.6, 3.0, u), lerp(4.0, 3.0, u), BX - 2.5, 5.6, -20, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.4, 1.0, v), lerp(3.6, 3.4, v), lerp(-1.4, -2.0, v), BX + 0.6, 3.0, -4.4, 60); }
  tSpace.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSpace.visible = false; tStone.userData.pop((t - 4.3) / 0.35);
  pin(tSpace, 1.05); pin(tStone, 1.05);
  return qs;
}
function shotGather(t) { // 4段目 25〜33：宇宙の仲間も、地球の仲間も、集まる。敵に、石をわたしてはいけない
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.15, '#2a1a10');
  const k = ease(clamp(t / 5));
  H4.forEach((p, i) => { const a = -0.3 + i * 0.75; const r = lerp(1, 0.38, k); p.position.set(CX + Math.sin(a) * 6 * r, 0, -6 + Math.cos(a) * 3.5 * r); p.rotation.y = a + Math.PI; if (k < 1) poseWalk(p, t * 8 + i, 0.8); else { p.userData.legs.forEach(l => l.rotation.x = 0); p.userData.arms.forEach(a2 => a2.rotation.x = 0); } });
  GEM4.rotation.y = t * 1.6;
  const u = ease(t / 8);
  look(CX + lerp(-1.0, -0.4, u), lerp(3.2, 2.8, u), lerp(1.4, 0.6, u), CX, 0.8, -6.2, 62);
  tGather.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGather.visible = false; tKeep.userData.pop((t - 4.3) / 0.35);
  pin(tGather, 1.05); pin(tKeep, 1.05);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2018年の、アメリカ映画。ヒーローが集結するシリーズの、3作目
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.72, 0.3, 0.45 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  CLAP5.visible = t <= 4.3; CLAP5.rotation.y = -0.3 + Math.sin(t) * 0.2; CLAP5.userData.top.rotation.z = Math.max(0, Math.sin(t * 3)) * 0.4;
  N3.position.set(DX + 0.9, 2.2, -3.4); N3.userData.pop((t - 4.5) / 0.3);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  t2018.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2018.visible = false; tThird.userData.pop((t - 4.3) / 0.35);
  pin(t2018, 1.05); pin(tThird, 1.05);
  return qs;
}
function shotSix(t) { // 6段目 42〜49（決め手）：石は全部で6つ。そろえば、世界を滅ぼせる。迎え撃つのは、ヒーロー大集合
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#04020a');
  const on = t > 3.6;
  GEMS6.forEach((g, i) => { const a = t * 0.9 + i / 6 * Math.PI * 2; g.position.set(EX + Math.cos(a) * 2.4, 3.4 + Math.sin(a * 2) * 0.3, -8.4 + Math.sin(a) * 1.2); g.rotation.y = t * 2; });
  GL6.intensity = 2 + Math.sin(t * 4); H6.forEach(p => p.visible = on);
  const u = ease(t / 7);
  if (!on) look(EX + lerp(0.6, 0.2, u), lerp(2.6, 3.0, u), lerp(-1.0, -1.8, u), EX, 3.6, -8.6, 62);
  else { const v = ease(clamp((t - 3.6) / 1.2)); look(EX + lerp(0.4, 0.0, v), lerp(2.6, 2.4, v), lerp(2.6, 3.4, v), EX, 2.0, -6, 62); }
  if (t < 3.6) tSix.userData.pop((t - 0.3) / 0.35); else tAll.userData.pop((t - 3.7) / 0.3);
  pin(tSix, 1.05); pin(tAll, 1.05);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の街に戻る）
  shotCity(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCity(t, 0) },
  { a: 9, b: 17, f: shotSplit },
  { a: 17, b: 25, f: shotSpace },
  { a: 25, b: 33, f: shotGather },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotSix },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, 'ある夜、街の上に<br>巨大な宇宙船。'],
  [5.6, 9.0, '空から、何かが<br>降りてくる。'],
  [9.2, 13.2, '主人公は、地球を守る<br>ヒーローたち。'],
  [13.2, 17.0, 'でも今は、<br>仲間割れしたまま。'],
  [17.2, 21.0, '宇宙のあちこちで、<br>星がおそわれる。'],
  [21.0, 25.0, 'ねらわれているのは、<br>ふしぎな石。'],
  [25.2, 29.0, '宇宙の仲間も、<br>地球の仲間も、集まる。'],
  [29.0, 33.0, '敵に、石を<br>わたしてはいけない。'],
  [33.2, 37.4, '2018年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'ヒーローが集結する<br>シリーズの、3作目。'],
  [42.2, 45.4, '石は全部で6つ。<br>そろえば、世界を滅ぼせる。'],
  [45.4, 49.0, '迎え撃つのは、<br>ヒーロー大集合。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、アベンジャーズ<br>インフィニティ・ウォー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q156', v2: true, answer: 'アベンジャーズ／インフィニティ・ウォー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 15610,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 5.6, 9.4, 13.2, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [4.6, 'drone', 0.4], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'bubble'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'アベンジャーズ': 'アベンジャーズ', 'インフィニティ・ウォー': 'インフィニティウォー', '2018年': 'にせんじゅうはちねん', 'ある夜': 'あるよる', '街の上': 'まちのうえ', '巨大な': 'きょだいな', '宇宙船': 'うちゅうせん', '空から': 'そらから', '何か': 'なにか', '降りてくる': 'おりてくる', '主人公': 'しゅじんこう', '地球': 'ちきゅう', '守る': 'まもる', '今は': 'いまは', '仲間割れ': 'なかまわれ', '宇宙': 'うちゅう', '星': 'ほし', '石': 'いし', '仲間': 'なかま', '集まる': 'あつまる', '敵': 'てき', '映画': 'えいが', '集結': 'しゅうけつ', '3作目': 'さんさくめ', '全部で6つ': 'ぜんぶでむっつ', '世界': 'せかい', '滅ぼせる': 'ほろぼせる', '迎え撃つ': 'むかえうつ', '大集合': 'だいしゅうごう', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nある夜、街の上に巨大な宇宙船。空から、何かが降りてくる。主人公は、地球を守るヒーローたち。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画', 'マーベル'],
  },
});
applyQuizCards({ answer: 'アベンジャーズ／<br><span style="font-size:0.78em">インフィニティ・ウォー</span>', info: 'Disney+｜映画・150分', answerSize: 96 });
