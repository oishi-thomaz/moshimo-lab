import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #209 ハリー・ポッターと秘密の部屋（映画・イギリス／アメリカ・2002年・161分。Prime Video・Hulu で見放題、
//   Filmarks の作品ページの配信欄で Prime Video・Hulu・Lemino が見放題を2026/12/08確認。
//   Filmarks 3.9・レビュー285,242件 filmarks.com/movies/16650（日本の上映日 2002年11月23日・イギリス・161分））
// 確かめた事実（2026/12/08）：
//   ・ジョルダン movie.jorudan.co.jp/film/32988/ ：意地悪なダーズリー一家のもとで夏休みを過ごすハリーのもとに、妖精が現われ、ホグワーツ魔法魔術学校に行ってはいけないと警告する。
//     普通の人間界の暮らしに嫌気がさしたハリーは、空飛ぶ車で迎えに来た友人たちと学校へ向かう。2年生になったハリーのもとで、学校では不気味な出来事が次々に起こる
//   ・eiga.com eiga.com/movie/1077/ ：正体不明の声が聞こえ、魔法族でない家の生徒たちが石にされてしまう。創設者の一人が作ったとされる「秘密の部屋」が事件に関係しているとみて謎を追う。
//     2002年製作・161分・日本公開 2002年11月23日
//   ・ja.wikipedia.org ハリー・ポッターと秘密の部屋 (映画)：イギリス・アメリカ合衆国の映画。『ハリー・ポッター』映画シリーズの第2作。日本での興行収入 173億円
// 構成（ヒント6段）：1 夏休みの夜、部屋に小さな生き物が現れた・学校に戻ってはいけない、と警告する → 2 主人公は、意地悪な親せきの家で暮らす少年・夏休みの毎日に、うんざり
//   → 3 迎えに来たのは、空を飛ぶ車・向かうのは、遠くの古い学校 → 4 学校で聞こえる、正体不明の声・生徒たちが、次々と石のように固まる
//   → 5 2002年の、イギリスとアメリカの映画・日本の興行収入は、173億円 → 6 決め手：魔法の学校の、2年生・学校のどこかに、隠された部屋がある
// 犯人・部屋を開けた人・怪物の正体・結末は言わない。人物・学校・寮の名前は出さない。俳優の顔・ポスター・ロゴ・登場人物の有名な見た目（丸眼鏡・額の傷・制服・妖精の姿）は使わない。
// 有名な場面の構図（列車の上を飛ぶ車・暴れる木）はなぞらない。人と小物は汎用の3D
const S = quizStage({ bg: '#121a2c', floor: '#22283a', fogNear: 30, fogFar: 130 });
const qs = S.scene;
const R = rng(20910);

const BOY = { skin: '#f4d3b5', hair: '#1d1a19', shirt: '#6a7a8a', pants: '#3a3e4a', scale: 0.85 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
// 汎用の小さな生き物（丸い体に大きな目。特定のキャラクターには似せない）
function critter() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mat('#9aa890')); b.scale.set(1, 1.2, 0.9); b.position.y = 0.3; g.add(b);
  for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), gl('#ffffff')); e.position.set(k * 0.08, 0.38, 0.17); g.add(e); const pp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), gl('#1a2a1a')); pp.position.set(k * 0.08, 0.38, 0.23); g.add(pp);
    const lg = box(0.05, 0.12, 0.05, mat('#7a8870')); lg.position.set(k * 0.08, 0.06, 0); g.add(lg); }
  return g; }
function room(cx, wall = '#b8a890', fl = '#6a5040') { const f = box(7, 0.04, 6, mat(fl)); f.position.set(cx, 0.03, -2); qs.add(f); const w = box(7, 3.6, 0.2, mat(wall)); w.position.set(cx, 1.8, -5); qs.add(w);
  for (const s of [-1, 1]) { const sw = box(0.2, 3.6, 6, mat(wall)); sw.position.set(cx + s * 3.5, 1.8, -2); qs.add(sw); } }

// ---------- 1段目. 夜の子ども部屋（x=20）。ベッドの上に、小さな生き物がぴょこんと現れる → 両手をふって何かを訴える ----------
const AX = 20;
room(AX);
{ const bed = box(1.2, 0.45, 2.2, mat('#d8d0c4')); bed.position.set(AX - 1.6, 0.23, -3.6); qs.add(bed); const bl = box(1.2, 0.1, 1.4, mat('#5a3a3a')); bl.position.set(AX - 1.6, 0.5, -3.3); qs.add(bl);
  const desk = box(1.2, 0.8, 0.6, mat('#7a5a3a')); desk.position.set(AX + 1.8, 0.4, -4.5); qs.add(desk);
  const win = box(1.4, 1.2, 0.04, gl('#1e2a4a')); win.position.set(AX, 2.2, -4.88); qs.add(win); }
const CR1 = critter(); CR1.position.set(AX - 1.2, 0.55, -3.0); qs.add(CR1);
const BOY1 = person(BOY, AX + 0.4, -1.8, -0.8);
const LAMP1 = new THREE.PointLight('#ffd890', 1.8, 6); LAMP1.position.set(AX + 1.8, 1.4, -4.2); qs.add(LAMP1);
const WARN1 = tag('！', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.36 }); qs.add(WARN1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.26 }); qs.add(Q1);
const tCreature = tag('夏休みの夜、部屋に小さな生き物が現れた', { size: 34, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCreature);
const tWarn = tag('学校に戻ってはいけない、と警告する', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWarn);

// ---------- 2段目. 親せきの家の食卓（x=80）。大柄な親せきたちがテーブルを囲み、少年だけ隅で小さくなる ----------
const BX = 80;
room(BX, '#e0d0b0', '#8a7a5a');
{ const tb = box(2.4, 0.08, 1.2, mat('#a07a50')); tb.position.set(BX, 0.8, -3); qs.add(tb); const tl = box(2.2, 0.76, 1.0, mat('#7a5a3a')); tl.position.set(BX, 0.38, -3); qs.add(tl);
  for (let i = 0; i < 3; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16), mat('#f4f4ee')); pl.position.set(BX - 0.8 + i * 0.8, 0.86, -2.7); qs.add(pl); } }
const FAM2 = [person({ skin: '#f0c0a0', hair: '#4a3426', shirt: '#7a8a5a', pants: '#3a3a42', scale: 1.25 }, BX - 0.8, -3.9, 0), person({ skin: '#f4d3b5', hair: '#c8a060', shirt: '#c87a9a', pants: '#3a3a42', long: true, skirt: true }, BX + 0.8, -3.9, 0), person({ skin: '#f0c0a0', hair: '#c8a060', shirt: '#4a6aa0', pants: '#3a3a42', scale: 1.1 }, BX, -3.9, 0)];
const BOY2 = person(BOY, BX + 2.6, -4.3, -0.4);
const tBoy = tag('主人公は、意地悪な親せきの家で暮らす少年', { size: 32, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBoy);
const tBored = tag('夏休みの毎日に、うんざり', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tBored);

// ---------- 3段目. 夜空（x=140）。雲の海の上を、青い古い車が飛んでいく → 遠くの丘に、明かりのついた古い建物 ----------
const CX = 140;
const CLOUD3 = []; for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.6 + R() * 1.6, 12, 8), mat('#5a6a8a')); c.position.set(CX + (R() - 0.5) * 30, -1 - R() * 1.2, -4 - R() * 40); c.scale.y = 0.4; qs.add(c); CLOUD3.push(c); }
const CAR3 = new THREE.Group(); { const b = box(1.6, 0.45, 0.8, mat('#4a7ab0')); b.position.y = 0.4; CAR3.add(b); const tp = box(0.9, 0.38, 0.74, mat('#4a7ab0')); tp.position.set(-0.1, 0.8, 0); CAR3.add(tp);
  const wd = box(0.92, 0.3, 0.76, gl('#bfe0ff', 0.7)); wd.position.set(-0.1, 0.82, 0); CAR3.add(wd);
  for (const [x, z] of [[-0.55, 0.4], [0.55, 0.4], [-0.55, -0.4], [0.55, -0.4]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 14), mat('#1a1a1e')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.18, z); CAR3.add(w); }
  for (const z of [-0.25, 0.25]) { const hl = box(0.04, 0.1, 0.14, gl('#fff6c0')); hl.position.set(0.81, 0.45, z); CAR3.add(hl); } }
qs.add(CAR3);
const MOON3 = new THREE.Mesh(new THREE.SphereGeometry(2, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4f0d8', fog: false })); MOON3.position.set(CX - 8, 14, -50); qs.add(MOON3);
const FAR3 = new THREE.Group(); { const hill = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 10), mat('#2a3040')); hill.position.y = -5; FAR3.add(hill);
  for (let i = 0; i < 5; i++) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 3 + i % 3 * 1.5, 10), mat('#4a4e5a')); tw.position.set(-3 + i * 1.5, 3 + (i % 3) * 0.7, 0); FAR3.add(tw); const rf = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.4, 10), mat('#2a2e3a')); rf.position.set(-3 + i * 1.5, 5.2 + (i % 3) * 1.4, 0); FAR3.add(rf);
    const w = box(0.2, 0.3, 0.05, gl('#ffd890')); w.position.set(-3 + i * 1.5, 3.2 + (i % 3) * 0.7, 0.6); FAR3.add(w); } }
FAR3.position.set(CX + 2, 0, -34); qs.add(FAR3);
const tCar = tag('迎えに来たのは、空を飛ぶ車', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCar);
const tSchool = tag('向かうのは、遠くの古い学校', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tSchool);

// ---------- 4段目. 石の廊下（x=200）。たいまつの明かり。壁から「…」の声 → 灰色に固まった生徒と、驚く生徒たち ----------
const DX = 200;
{ const fl = box(6, 0.04, 30, mat('#5a5650')); fl.position.set(DX, 0.03, -10); qs.add(fl);
  for (const s of [-1, 1]) { const w = box(0.4, 5, 30, mat('#7a766c')); w.position.set(DX + s * 3, 2.5, -10); qs.add(w);
    for (let i = 0; i < 5; i++) { const tch = box(0.1, 0.4, 0.1, mat('#5a3a2a')); tch.position.set(DX + s * 2.75, 2.2, -2 - i * 5); qs.add(tch); const fl2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), gl('#ffb040')); fl2.position.set(DX + s * 2.75, 2.5, -2 - i * 5); qs.add(fl2); } }
  const ceil = box(6, 0.3, 30, mat('#4a4640')); ceil.position.set(DX, 5, -10); qs.add(ceil); }
const TORCH4 = new THREE.PointLight('#ffb050', 2.2, 12); TORCH4.position.set(DX, 2.6, -5); qs.add(TORCH4);
const STONE4 = person({ skin: '#a8a8a4', hair: '#8a8a86', shirt: '#9a9a96', pants: '#8a8a86' }, DX + 0.2, -7, 0.3); STONE4.userData.arms[0].rotation.x = -1.2; STONE4.userData.arms[1].rotation.x = -0.4;
const STUD4 = [person({ skin: '#f1c9a5', hair: '#8a3a2a', shirt: '#2a2a30', pants: '#2a2a30' }, DX - 1.2, -4.6, Math.PI * 0.9), person({ skin: '#e8b98f', hair: '#2c2421', shirt: '#2a2a30', pants: '#2a2a30', long: true, skirt: true }, DX + 1.4, -4.4, -Math.PI * 0.85)];
const VOICE4 = [0, 1, 2].map(i => { const b = tag('…', { size: 60, w: 160, h: 110, bg: 'rgba(200,220,200,.85)', color: '#14161c', sx: 0.6 }); qs.add(b); return b; });
const tVoice = tag('学校で聞こえる、正体不明の声', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tVoice);
const tStone = tag('生徒たちが、次々と石のように固まる', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tStone);

// ---------- 5段目. 夜の映画館（x=260）。スクリーンに年号 → 大きな金額 ----------
const EX = 260;
{ const fl = box(14, 0.04, 14, mat('#2a1e24')); fl.position.set(EX, 0.03, -4); qs.add(fl);
  const scr = box(8, 4.4, 0.1, gl('#d8dce4')); scr.position.set(EX, 3.4, -10); qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const st = box(0.6, 0.8, 0.6, mat('#7a2a34')); st.position.set(EX - 3.5 + c * 1.0, 0.4, -3 + r * 1.3); qs.add(st); } }
const N02 = tag('2002', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 2.6 }); qs.add(N02);
const YEN5 = tag('173億円', { size: 100, w: 480, h: 170, bg: '#e24050', sx: 2.6 }); qs.add(YEN5);
const t2002 = tag('2002年の、イギリスとアメリカの映画', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(t2002);
const tYen = tag('日本の興行収入は、173億円', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tYen);

// ---------- 6段目. 決め手（x=320）。夜の古い学校の石壁。ろうそくが並ぶ壁に、ぼんやり光る扉の形が浮かぶ。「2年生」の札 ----------
const FX = 320;
{ const fl = box(12, 0.04, 12, mat('#4a4640')); fl.position.set(FX, 0.03, -3); qs.add(fl); const w = box(12, 7, 0.4, mat('#6a665c')); w.position.set(FX, 3.5, -7); qs.add(w);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const bk = box(1.4, 0.06, 0.05, mat('#5a564c')); bk.position.set(FX - 5 + c * 1.45 + (r % 2) * 0.7, 0.6 + r * 1.1, -6.78); qs.add(bk); }
  for (let i = 0; i < 6; i++) { const cd = box(0.08, 0.3, 0.08, mat('#f4ecd8')); cd.position.set(FX - 3 + i * 1.2, 2.6 + Math.sin(i) * 0.3, -6.6); qs.add(cd); const fl2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl('#ffc060')); fl2.position.set(FX - 3 + i * 1.2, 2.8 + Math.sin(i) * 0.3, -6.6); qs.add(fl2); } }
const DOOR6 = box(1.6, 2.6, 0.04, gl('#6af0c0', 0)); DOOR6.position.set(FX, 1.35, -6.77); qs.add(DOOR6);
const DOORL6 = new THREE.PointLight('#6af0c0', 0, 7); DOORL6.position.set(FX, 1.5, -6); qs.add(DOORL6);
const BOY6 = person(BOY, FX + 0.3, -3.2, Math.PI);
const G2 = tag('2年生', { size: 90, w: 340, h: 150, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(G2);
const tMagic = tag('魔法の学校の、2年生', { size: 50, w: 760, bg: '#14161c', sx: 1.75 }); qs.add(tMagic);
const tRoom = tag('学校のどこかに、隠された部屋がある', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tRoom);

// ---------- shots ----------
const ALL = [tCreature, tWarn, tBoy, tBored, tCar, tSchool, tVoice, tStone, t2002, tYen, tMagic, tRoom, Q1, WARN1, N02, YEN5, G2, ...VOICE4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; LAMP1.intensity = 0; TORCH4.intensity = 0; DOORL6.intensity = 0; }

function shotRoom(t, quiz = 0) { // 1段目 0〜9：夏休みの夜、部屋に小さな生き物が現れた。学校に戻ってはいけない、と警告する（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.4, '#06080e'); LAMP1.intensity = 1.8;
  const k = quiz ? 3.0 : t;
  CR1.position.y = 0.55 + Math.abs(Math.sin(k * 3)) * (k > 4.6 ? 0.18 : 0.05); CR1.rotation.y = 0.6 + Math.sin(k * 2) * 0.2;
  BOY1.userData.head.rotation.x = 0.1;
  WARN1.position.set(AX - 1.2, 1.5, -3.0); if (k > 4.6 && !quiz) WARN1.userData.pop((k - 5.0) / 0.3); else WARN1.visible = false;
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(0.2, 0.0, u), lerp(1.0, 0.95, u), lerp(-0.6, -1.2, u), AX - 1.2, 0.7, -3.0, 56); }
  else { const v = ease(clamp((k - 4.6) / 4.4)); look(AX + lerp(1.4, 1.6, v), lerp(1.8, 2.0, v), lerp(0.6, 1.0, v), AX - 0.4, 0.9, -2.6, 56); }
  Q1.position.set(AX - 0.72, 1.0, -3.0); if (k < 4.6) Q1.userData.pop(1); else Q1.visible = false;
  pin(tCreature, 1.05); pin(tWarn, 1.05);
  if (!quiz) { tCreature.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCreature.visible = false; tWarn.userData.pop((t - 4.8) / 0.35); }
  return qs;
}
function shotHome(t) { // 2段目 9〜17：主人公は、意地悪な親せきの家で暮らす少年。夏休みの毎日に、うんざり
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.1;
  const late = t > 4.3;
  FAM2.forEach((p, i) => { p.userData.arms[i % 2].rotation.x = -1.0 + Math.sin(t * 6 + i) * 0.3; p.userData.head.rotation.y = Math.sin(t * 2 + i) * 0.3; });
  BOY2.userData.head.rotation.x = late ? 0.45 : 0.15; BOY2.userData.arms.forEach(a => a.rotation.x = late ? -0.2 : 0);
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(-0.6, -0.4, u), lerp(2.0, 1.9, u), lerp(1.6, 1.0, u), BX + 0.8, 1.1, -3.8, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.4, 1.6, v), lerp(1.4, 1.35, v), lerp(-1.6, -2.0, v), BX + 2.6, 1.0, -4.3, 54); }
  pin(tBoy, 1.05); pin(tBored, 1.05);
  tBoy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoy.visible = false; tBored.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSky(t) { // 3段目 17〜25：迎えに来たのは、空を飛ぶ車。向かうのは、遠くの古い学校
  base(); if (S.floor) S.floor.visible = false; S.aim(CX, -8); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.55, '#0a1030');
  const late = t > 4.3;
  CAR3.position.set(CX + Math.sin(t * 0.6) * 0.3, 2.0 + Math.sin(t * 1.4) * 0.15, -6 - t * 1.6); CAR3.rotation.set(Math.sin(t * 1.4) * 0.05, Math.PI / 2, Math.sin(t) * 0.06);
  const cz = CAR3.position.z;
  if (!late) look(CX + 3.2, 2.6, cz + 2.4, CX, 2.1, cz, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.6, 0.4, v), lerp(3.4, 3.6, v), cz + lerp(4.4, 5.2, v), CX + 1, 2.2, cz - 14, 58); }
  pin(tCar, 1.05); pin(tSchool, 1.05);
  tCar.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCar.visible = false; tSchool.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHall(t) { // 4段目 25〜33：学校で聞こえる、正体不明の声。生徒たちが、次々と石のように固まる
  base(); S.aim(DX, -5); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.6, '#0a0806'); TORCH4.intensity = 2.2;
  const late = t > 4.3;
  VOICE4.forEach((b, i) => { b.position.set(DX + (i % 2 ? 0.7 : -0.7), 1.3 + i * 0.35, -4 - i * 1.6); if (!late) b.userData.pop((t - 1.0 - i * 0.6) / 0.3); else b.visible = false; });
  STONE4.visible = late; STUD4.forEach(p => { p.visible = late; p.userData.arms.forEach(a => a.rotation.x = -2.4); });
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(0.3, 0.1, u), lerp(1.6, 1.6, u), lerp(1.0, -0.6, u), DX, 2.0, -12, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(0.6, 0.4, v), lerp(1.5, 1.5, v), lerp(-1.4, -2.0, v), DX + 0.2, 1.2, -7, 56); }
  pin(tVoice, 1.05); pin(tStone, 1.05);
  tVoice.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tVoice.visible = false; tStone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2002年の、イギリスとアメリカの映画。日本の興行収入は、173億円
  base(); S.aim(EX, -5); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.4; S.darken(0.6, '#0a0e1e');
  const late = t > 4.3;
  N02.position.set(EX, 3.4, -9.6); N02.userData.pop((t - 0.9) / 0.3); if (late) N02.visible = false;
  YEN5.position.set(EX, 3.4, -9.6); if (late) YEN5.userData.pop((t - 4.8) / 0.3); else YEN5.visible = false;
  const u = ease(t / 9); look(EX + lerp(-0.5, 0.5, u), lerp(2.8, 3.0, u), lerp(-3.0, -4.4, u), EX, 3.4, -9.6, 58);
  pin(t2002, 1.05); pin(tYen, 1.05);
  t2002.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2002.visible = false; tYen.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：魔法の学校の、2年生。学校のどこかに、隠された部屋がある
  base(); if (S.floor) S.floor.visible = false; S.aim(FX, -5); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.6, '#06080a');
  const late = t > 3.4;
  const glow = late ? clamp((t - 3.6) / 1.5) * (0.75 + Math.sin(t * 5) * 0.15) : 0;
  DOOR6.material.opacity = glow; DOORL6.intensity = glow * 3;
  G2.position.set(FX + 0.3, 2.2, -3.2); if (!late) G2.userData.pop((t - 1.0) / 0.3); else G2.visible = false;
  const u = ease(t / 7); look(FX + lerp(-0.6, -0.3, u), lerp(1.6, 1.7, u), lerp(0.4, -0.4, u), FX, 1.6, -6, 56);
  pin(tMagic, 1.05); pin(tRoom, 1.05);
  if (!late) tMagic.userData.pop((t - 0.3) / 0.35); else tRoom.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（子ども部屋に戻る）
  shotRoom(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRoom(t, 0) },
  { a: 9, b: 17, f: shotHome },
  { a: 17, b: 25, f: shotSky },
  { a: 25, b: 33, f: shotHall },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '夏休みの夜、部屋に<br>小さな生き物が現れた。'],
  [5.0, 9.0, '学校に戻ってはいけない、<br>と警告する。'],
  [9.2, 13.2, '主人公は、意地悪な<br>親せきの家で暮らす少年。'],
  [13.2, 17.0, '夏休みの毎日に、<br>うんざり。'],
  [17.2, 21.0, '迎えに来たのは、<br>空を飛ぶ車。'],
  [21.0, 25.0, '向かうのは、<br>遠くの古い学校。'],
  [25.2, 29.0, '学校で聞こえる、<br>正体不明の声。'],
  [29.0, 33.0, '生徒たちが、次々と<br>石のように固まる。'],
  [33.2, 37.4, '2002年の、<br>イギリスとアメリカの映画。'],
  [37.4, 41.8, '日本の興行収入は、<br>173億円。'],
  [42.2, 45.6, '魔法の学校の、<br>2年生。'],
  [45.6, 49.0, '学校のどこかに、<br>隠された部屋がある。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ハリー・ポッターと<br>秘密の部屋。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q209', v2: true, answer: 'ハリー・ポッターと秘密の部屋',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 20910,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'alarm', 0.3], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.2, 'drone', 0.4], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'drone', 0.3], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ハリー・ポッターと秘密の部屋': 'ハリー、ポッターと、ひみつのへや', '夏休みの夜': 'なつやすみのよる', '部屋': 'へや', '小さな生き物': 'ちいさないきもの', '現れた': 'あらわれた', '学校に戻って': 'がっこうにもどって', '警告': 'けいこく', '主人公': 'しゅじんこう', '意地悪な': 'いじわるな', '親せきの家': 'しんせきのいえ', '暮らす少年': 'くらすしょうねん', '夏休みの毎日': 'なつやすみのまいにち', '迎えに来た': 'むかえにきた', '空を飛ぶ車': 'そらをとぶくるま', '向かう': 'むかう', '遠くの古い学校': 'とおくのふるいがっこう', '学校で聞こえる': 'がっこうできこえる', '正体不明の声': 'しょうたいふめいのこえ', '生徒たち': 'せいとたち', '次々と': 'つぎつぎと', '石のように固まる': 'いしのようにかたまる', '2002年': 'にせんにねん', 'イギリスとアメリカの映画': 'イギリスとアメリカのえいが', '日本の興行収入': 'にほんのこうぎょうしゅうにゅう', '173億円': 'ひゃくななじゅうさんおくえん', '魔法の学校': 'まほうのがっこう', '2年生': 'にねんせい', '学校のどこか': 'がっこうのどこか', '隠された部屋': 'かくされたへや', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夏休みの夜、部屋に小さな生き物が現れた。学校に戻ってはいけない、と警告する。主人公は、意地悪な親せきの家で暮らす少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ハリー・ポッターと<br>秘密の部屋', info: 'Prime Video・Hulu｜映画・161分', answerSize: 96 });
