import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #159 雪の華（曲・中島美嘉・2003年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/11/30）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2025年11月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「雪の華」、トラック・中島 美嘉）
//   ・ソニーミュージック sonymusic.co.jp/Music/Info/mikanakashima/yukinohana15th/ （リリース15周年記念サイト）：2003年10月1日に発売された
//     バラードナンバー（作詞 Satomi・作曲 松本良喜）
// 物語：曲が描く状況（寒い夜にふたりで出かける → 恋をしたばかりで、ひとりで平気なふりをしてきた主人公 → 風が痛いほどの夜の駅前
//   → となりにいるだけで心がほどける → 空から降る白いものを花にたとえた曲）を自分の言葉で作り直したもの。
//   歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人は汎用の3D。雪（曲名の一部）は6段目まで見せない
// 構成（ヒント6段）：1 天気予報が今夜はぐっと冷えこむと言っている・それでも出かける約束をした → 2 主人公は恋人ができたばかりの女性・ずっと平気なふりをしてきた
//   → 3 駅前はほおが痛いほどの風・ツリーの電飾がちかちか光る → 4 となりにいるだけで心がほどける・寒いのに、帰りたくない
//   → 5 2003年に発売されたしっとりバラード・ストリーミングは1億回をこえた → 6 決め手：空から降る白いものを花にたとえたタイトル・漢字2つをひらがな1文字でつなぐ
const S = quizStage({ bg: '#121a2a', floor: '#2a2e36', fogNear: 30, fogFar: 110 });
const qs = S.scene;
const R = rng(15910);

const HER = { skin: '#f4d3b5', hair: '#3a2418', shirt: '#e8e0d8', pants: '#5a4a6a', long: true, skirt: true };
const HIM = { skin: '#e8c09a', hair: '#1a1410', shirt: '#3a4a5a', pants: '#2a2a30' };
const CROWD = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#7a3a3a', pants: '#2a2a30' }, { skin: '#e0b08a', hair: '#1a1410', shirt: '#3a5a7a', pants: '#3a3a40', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#5a5a3a', pants: '#2a3248' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function scarf(p, c) { const s = box(0.46, 0.12, 0.34, mat(c)); s.position.y = 1.46; p.add(s); const t = box(0.12, 0.3, 0.04, mat(c)); t.position.set(0.12, 1.28, 0.17); p.add(t); }
function lamp(x, z) { const po = box(0.1, 3.2, 0.1, mat('#3a3a40')); po.position.set(x, 1.6, z); qs.add(po); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), gl('#ffe0a0')); hd.position.set(x, 3.25, z); qs.add(hd);
  const L = new THREE.PointLight('#ffd890', 1.6, 6); L.position.set(x, 3.0, z); qs.add(L); }

// ---------- 1段目. 夜の部屋（x=0）。テレビの天気予報（青い寒そうな地図）と、マフラーを手に窓の外を見る女性 ----------
{ const fl = box(10, 0.04, 8, mat('#b89a74')); fl.position.set(0, 0.02, -3); qs.add(fl); const wl = box(10, 4, 0.3, mat('#e8e0d4')); wl.position.set(0, 2, -6); qs.add(wl);
  const sw = box(0.3, 4, 8, mat('#e8e0d4')); sw.position.set(-4, 2, -3); qs.add(sw);
  const L = new THREE.PointLight('#ffe8c8', 2.0, 10); L.position.set(0, 3.2, -2); qs.add(L); }
const WIN1 = box(2.2, 1.8, 0.05, gl('#1a2a4a')); WIN1.position.set(1.4, 2.1, -5.82); qs.add(WIN1);
{ const fr = box(2.4, 0.1, 0.12, mat('#d8d0c0')); fr.position.set(1.4, 1.15, -5.75); qs.add(fr); const fr2 = fr.clone(); fr2.position.y = 3.05; qs.add(fr2); }
const TV1 = box(1.6, 1.0, 0.1, mat('#121214')); TV1.position.set(-2.2, 1.5, -5.7); qs.add(TV1);
const SCR1 = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.86), new THREE.MeshBasicMaterial({ color: '#3a7ac8' })); SCR1.position.set(-2.2, 1.5, -5.64); qs.add(SCR1);
const MAP1 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), gl('#8ac8f0')); MAP1.position.set(-2.4, 1.5, -5.63); qs.add(MAP1);
const TEMP1 = tag('2℃', { size: 70, w: 160, h: 110, bg: '#2a5aa8', sx: 0.36 }); TEMP1.position.set(-1.85, 1.55, -5.55); qs.add(TEMP1);
const TVS1 = box(1.4, 0.5, 0.5, mat('#5a4a3a')); TVS1.position.set(-2.2, 0.25, -5.5); qs.add(TVS1);
const HER1 = person(HER, 0.8, -4.0, Math.PI - 0.3);
const SCF1 = box(0.1, 0.6, 0.06, mat('#c83a4a')); SCF1.position.set(0, -0.62, 0.06); HER1.userData.arms[1].add(SCF1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tCold = tag('天気予報は、今夜ぐっと冷えこむ', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tCold);
const tDate = tag('それでも、出かける約束をした', { size: 48, w: 820, bg: SONG_GREEN, sx: 1.85 }); qs.add(tDate);

// ---------- 2段目. 冬の公園のベンチ（x=50）。ひとりで缶コーヒーを持つ女性 → となりに男性がすわる ----------
const AX = 50;
{ const gr = box(20, 0.04, 16, mat('#4a5248')); gr.position.set(AX, 0.03, -6); qs.add(gr);
  const bn = box(2.2, 0.1, 0.6, mat('#8a6a4a')); bn.position.set(AX, 0.5, -4.2); qs.add(bn); const bb = box(2.2, 0.5, 0.08, mat('#8a6a4a')); bb.position.set(AX, 0.85, -4.48); qs.add(bb);
  for (const s of [-1, 1]) { const lg = box(0.08, 0.5, 0.5, mat('#3a3a40')); lg.position.set(AX + s * 0.95, 0.25, -4.2); qs.add(lg); }
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3, 6), mat('#3a2a20')); t.position.set(AX - 8 + i * 2.6, 1.5, -10 - R() * 3); qs.add(t);
    for (let k = 0; k < 3; k++) { const br = box(0.04, 1.0, 0.04, mat('#3a2a20')); br.position.set(t.position.x + (k - 1) * 0.3, 2.8, t.position.z); br.rotation.z = (k - 1) * 0.6; qs.add(br); } }
  lamp(AX + 2.2, -4.6); }
const HER2 = person(HER, AX - 0.5, -4.1, 0); HER2.userData.legs.forEach(l => l.rotation.x = -1.5); HER2.position.y = -0.32;
const CAN2 = box(0.08, 0.14, 0.08, mat('#c8a040')); CAN2.position.set(0, -0.66, 0.08); HER2.userData.arms[0].add(CAN2);
const HIM2 = person(HIM, AX + 0.55, -4.1, 0); HIM2.userData.legs.forEach(l => l.rotation.x = -1.5); HIM2.position.y = -0.32; scarf(HIM2, '#4a5a7a');
const tNew = tag('主人公は、恋人ができたばかりの女性', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tNew);
const tFine = tag('ずっと、平気なふりをしてきた', { size: 48, w: 820, bg: SONG_GREEN, sx: 1.85 }); qs.add(tFine);

// ---------- 3段目. 夜の駅前（x=100）。大きなツリーの電飾、コートの人たち、風にゆれるマフラー ----------
const BX = 100;
{ const pl = box(24, 0.04, 20, mat('#3a3a42')); pl.position.set(BX, 0.03, -8); qs.add(pl);
  const st = box(14, 5, 3, mat('#5a5e6a')); st.position.set(BX, 2.5, -16); qs.add(st);
  for (let i = 0; i < 8; i++) { const w = box(1.2, 1.4, 0.05, gl('#f8e0a0')); w.position.set(BX - 5.6 + i * 1.6, 2.6, -14.47); qs.add(w); }
  lamp(BX - 4, -5); lamp(BX + 4, -5); }
const TREE3 = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.0 - i * 0.4, 1.8, 10), mat('#1e4a2e')); c.position.y = 1.2 + i * 1.1; TREE3.add(c); }
{ const tr = box(0.3, 0.6, 0.3, mat('#5a3a20')); tr.position.y = 0.3; TREE3.add(tr); }
const LIGHTS3 = []; for (let i = 0; i < 40; i++) { const a = i * 2.4, h = 0.6 + (i / 40) * 4.0, r = (1 - i / 44) * 1.9; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), gl(['#ffd060', '#ff6a6a', '#6ac8ff', '#ffffff'][i % 4])); b.position.set(Math.cos(a) * r, h, Math.sin(a) * r); TREE3.add(b); LIGHTS3.push(b); }
TREE3.position.set(BX, 0, -9); qs.add(TREE3);
const CR3 = CROWD.map((o, i) => person(o, BX - 3 + i * 3, -6 - (i % 2) * 2, i % 2 ? -0.8 : 0.8));
const WIND3 = []; for (let i = 0; i < 16; i++) { const w = box(0.5, 0.015, 0.015, gl('#c8d8f0', 0.6)); qs.add(w); WIND3.push(w); }
const tStation = tag('駅前は、ほおが痛いほどの風', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tStation);
const tLights = tag('ツリーの電飾が、ちかちか光る', { size: 48, w: 820, bg: SONG_GREEN, sx: 1.85 }); qs.add(tLights);

// ---------- 4段目. 街灯の並ぶ夜道（x=150）。ゆっくり歩くふたり、つないだ手のあたりにあたたかい光 ----------
const CX = 150;
{ const rd = box(4, 0.04, 30, mat('#4a4a50')); rd.position.set(CX, 0.03, -10); qs.add(rd);
  for (let i = 0; i < 5; i++) { lamp(CX - 2.4, -2 - i * 5); }
  for (let i = 0; i < 6; i++) { const h = box(3, 3 + R() * 2, 3, mat('#3a3e4a')); h.position.set(CX + 4.2, 1.8, -3 - i * 4.4); qs.add(h); const w = box(0.05, 0.8, 0.8, gl('#ffd890')); w.position.set(CX + 2.68, 1.6, -3 - i * 4.4); qs.add(w); } }
const HER4 = person(HER, CX - 0.35, -4, Math.PI); scarf(HER4, '#c83a4a');
const HIM4 = person(HIM, CX + 0.35, -4, Math.PI); scarf(HIM4, '#4a5a7a');
const WARM4 = new THREE.PointLight('#ffb070', 0, 3); qs.add(WARM4);
const HEART4 = tag('♥', { size: 90, w: 130, h: 130, bg: 'rgba(0,0,0,0)', color: '#ff7a8a', sx: 0.4 }); qs.add(HEART4);
const tMelt = tag('となりにいるだけで、心がほどける', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tMelt);
const tStay = tag('寒いのに、まだ帰りたくない', { size: 48, w: 820, bg: SONG_GREEN, sx: 1.85 }); qs.add(tStay);

// ---------- 5段目. 夜の部屋の棚（x=200）。ジャケットのない無地のディスクと、音のバー ----------
const FX = 200;
{ const fl = box(8, 0.04, 7, mat('#2e2a30')); fl.position.set(FX, 0.03, -2); qs.add(fl); const wl = box(8, 4, 0.2, mat('#1e2230')); wl.position.set(FX, 2, -5); qs.add(wl);
  const L = new THREE.PointLight('#a8ffc8', 2.6, 8); L.position.set(FX, 3, -1); qs.add(L); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(FX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(FX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const t2003 = tag('2003年に発売された、しっとりバラード', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2003);
const t1oku = tag('ストリーミングは、1億回をこえた', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(t1oku);

// ---------- 6段目. 夜空（x=250）。ふたりの上に、白いものが降りはじめる → ひとつひとつが小さな花の形になる ----------
const EX = 250;
{ const gd = box(20, 0.04, 16, mat('#3a3e48')); gd.position.set(EX, 0.03, -6); qs.add(gd); lamp(EX - 2.2, -4.6); lamp(EX + 2.6, -7); }
const HER6 = person(HER, EX - 0.35, -4.4, 0); scarf(HER6, '#c83a4a');
const HIM6 = person(HIM, EX + 0.35, -4.4, 0); scarf(HIM6, '#4a5a7a');
const FLAKE6 = []; for (let i = 0; i < 70; i++) { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const pt = box(0.04, 0.012, 0.1, gl('#ffffff')); pt.position.set(Math.cos(k / 5 * 6.28) * 0.05, 0, Math.sin(k / 5 * 6.28) * 0.05); pt.rotation.y = -k / 5 * 6.28; g.add(pt); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), gl('#fff8c0')); g.add(c); g.position.set(EX, -5, 0); qs.add(g); FLAKE6.push(g); }
const tFlower = tag('空から降る白いものを、花にたとえた', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tFlower);
const tKanji = tag('漢字2つを、ひらがな1文字でつなぐ', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tKanji);

// ---------- shots ----------
const ALL = [tCold, tDate, tNew, tFine, tStation, tLights, tMelt, tStay, t2003, t1oku, tFlower, tKanji, Q1, HEART4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotRoom(t, quiz = 0) { // 1段目 0〜9：天気予報は、今夜ぐっと冷えこむ。それでも、出かける約束をした（0秒目がサムネ）
  base(); S.aim(0, -4); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.6; S.darken(0.2, '#06080c');
  SCR1.material.color.setHSL(0.6, 0.55, 0.5 + Math.sin(t * 2) * 0.04); TEMP1.visible = true;
  const go = !quiz && t > 4.6;
  HER1.rotation.y = go ? Math.PI - 1.2 : Math.PI - 0.3; HER1.userData.arms[1].rotation.x = go ? -0.9 : -0.2; HER1.userData.head.rotation.x = go ? 0 : -0.1;
  Q1.position.set(1.4, 2.4, -4.6); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  look(lerp(0.6, 0.2, u), lerp(1.8, 1.7, u), lerp(1.8, 1.0, u), -0.4, 1.5, -5.2, 64);
  pin(tCold, 1.05); pin(tDate, 1.05);
  if (!quiz) { tCold.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tCold.visible = false; tDate.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotBench(t) { // 2段目 9〜17：主人公は、恋人ができたばかりの女性。ずっと、平気なふりをしてきた
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.35; S.darken(0.5, '#04060c');
  const two = t < 4.3; HIM2.visible = two;
  HER2.userData.head.rotation.y = two ? 0.5 : 0; HER2.userData.arms[0].rotation.x = -0.8; HER2.userData.head.rotation.x = two ? 0 : 0.3;
  const u = ease(t / 8);
  if (two) look(AX + lerp(-0.4, 0.0, u), lerp(1.3, 1.3, u), lerp(-0.6, -1.0, u), AX, 0.8, -4.2, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX - 0.5 + lerp(1.4, 1.1, v), lerp(1.3, 1.35, v), lerp(-0.9, -1.3, v), AX - 0.5, 0.9, -4.2, 58); }
  pin(tNew, 1.05); pin(tFine, 1.05);
  tNew.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNew.visible = false; tFine.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStation(t) { // 3段目 17〜25：駅前は、ほおが痛いほどの風。ツリーの電飾が、ちかちか光る
  base(); S.aim(BX, -8); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.6, '#030510');
  WIND3.forEach((w, i) => { const k = ((t * 0.7 + i / 16) % 1); w.position.set(BX - 6 + k * 12, 0.6 + (i % 5) * 0.5, -3 - (i % 4) * 1.5); });
  CR3.forEach((p, i) => { poseWalk(p, t * 5 + i, 0.6); p.position.x = BX - 3 + i * 3 + Math.sin(i) * 0.2 + (i % 2 ? -1 : 1) * t * 0.15; });
  LIGHTS3.forEach((b, i) => b.visible = t < 4.3 || (Math.floor(t * 5) + i) % 3 !== 0);
  const u = ease(t / 8);
  look(BX + lerp(1.0, 0.4, u), lerp(1.8, 2.2, u), lerp(2.2, 0.6, u), BX, 2.6, -9, 62);
  pin(tStation, 1.05); pin(tLights, 1.05);
  tStation.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tStation.visible = false; tLights.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWalk(t) { // 4段目 25〜33：となりにいるだけで、心がほどける。寒いのに、まだ帰りたくない
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.55, '#04060c');
  const z = -4 - t * 0.5; HER4.position.z = z; HIM4.position.z = z; poseWalk(HER4, t * 4, 0.45); poseWalk(HIM4, t * 4 + 0.3, 0.45);
  HER4.userData.arms[0].rotation.x = 0; HER4.userData.arms[0].rotation.z = -0.25; HIM4.userData.arms[1].rotation.x = 0; HIM4.userData.arms[1].rotation.z = 0.25;
  WARM4.position.set(CX, 0.9, z); WARM4.intensity = 1.5 + Math.sin(t * 3) * 0.4;
  HEART4.position.set(CX, 1.0, z + 0.25); HEART4.userData.pop((t - 1.2) / 0.3); if (t > 4.3) HEART4.visible = false;
  const st = t > 4.3;
  if (!st) { const u = ease(t / 4.3); look(CX + lerp(0.6, 0.4, u), lerp(1.4, 1.5, u), z + lerp(3.2, 2.8, u), CX, 1.2, z, 60); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); HER4.userData.head.rotation.y = -0.5; HIM4.userData.head.rotation.y = 0.5; look(CX + lerp(1.4, 1.2, v), lerp(1.5, 1.6, v), z - lerp(2.6, 2.4, v), CX, 1.4, z, 58); }
  pin(tMelt, 1.05); pin(tStay, 1.05);
  tMelt.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMelt.visible = false; tStay.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFacts(t) { // 5段目 33〜42：2003年に発売された、しっとりバラード。ストリーミングは、1億回をこえた
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#020204');
  DISC.rotation.z = t * 1.4; DISC.rotation.y = Math.sin(t * 0.6) * 0.3; BARS.userData.update(t);
  const u = ease(t / 9);
  look(FX + lerp(-0.4, 0.4, u), lerp(1.8, 1.7, u), lerp(3.0, 2.4, u), FX, 1.6, -2.2, 62);
  pin(t2003, 1.05); pin(t1oku, 1.05);
  t2003.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2003.visible = false; t1oku.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFlower(t) { // 6段目 42〜49（決め手）：空から降る白いものを、花にたとえた。漢字2つを、ひらがな1文字でつなぐ
  base(); S.aim(EX, -5); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.35; S.darken(0.55, '#04060c');
  FLAKE6.forEach((g, i) => { const k = ((t * 0.18 + (i * 0.618) % 1) % 1); g.position.set(EX - 3 + ((i * 37) % 60) / 10, 4.6 - k * 4.6, -3.2 - ((i * 13) % 40) / 10); g.rotation.set(0.6 + Math.sin(t + i), t * 0.8 + i, 0); g.scale.setScalar(t > 3.6 ? 1.15 : 0.6); });
  HER6.userData.head.rotation.x = -0.45; HIM6.userData.head.rotation.x = -0.45; HER6.userData.arms[0].rotation.x = -1.6;
  const u = ease(t / 7);
  look(EX + lerp(0.6, 0.2, u), lerp(1.0, 1.1, u), lerp(-0.6, -1.2, u), EX, 2.6, -4.6, 66);
  pin(tFlower, 1.05); pin(tKanji, 1.05);
  if (t < 3.6) tFlower.userData.pop((t - 0.3) / 0.35); else tKanji.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（夜の部屋に戻る）
  shotRoom(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRoom(t, 0) },
  { a: 9, b: 17, f: shotBench },
  { a: 17, b: 25, f: shotStation },
  { a: 25, b: 33, f: shotWalk },
  { a: 33, b: 42, f: shotFacts },
  { a: 42, b: 49, f: shotFlower },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '天気予報は、今夜<br>ぐっと冷えこむ。'],
  [5.6, 9.0, 'それでも、<br>出かける約束をした。'],
  [9.2, 13.2, '主人公は、恋人が<br>できたばかりの女性。'],
  [13.2, 17.0, 'ずっと、平気な<br>ふりをしてきた。'],
  [17.2, 21.0, '駅前は、ほおが<br>痛いほどの風。'],
  [21.0, 25.0, 'ツリーの電飾が、<br>ちかちか光る。'],
  [25.2, 29.0, 'となりにいるだけで、<br>心がほどける。'],
  [29.0, 33.0, '寒いのに、<br>まだ帰りたくない。'],
  [33.2, 37.4, '2003年に発売された、<br>しっとりバラード。'],
  [37.4, 41.8, 'ストリーミングは、<br>1億回をこえた。'],
  [42.2, 45.4, '空から降る白いものを、<br>花にたとえた。'],
  [45.4, 49.0, '漢字2つを、<br>ひらがな1文字でつなぐ。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、中島美嘉の、<br>雪の華。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q159', v2: true, answer: '雪の華', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'hopeful', seed: 15910,
    hits: [5.6, 29.0, 42.2, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 13.2, 17.4, 21.4, 29.2, 37.6, 42.6, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [5.6, 'bubble'], [9.0, 'whoosh'], [17.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '中島美嘉': 'なかしまみか', '雪の華': 'ゆきのはな', '天気予報': 'てんきよほう', '今夜': 'こんや', '冷えこむ': 'ひえこむ', '出かける': 'でかける', '約束': 'やくそく', '主人公': 'しゅじんこう', '恋人': 'こいびと', '女性': 'じょせい', '平気': 'へいき', '駅前': 'えきまえ', 'ほお': 'ほお', '痛い': 'いたい', '風': 'かぜ', '電飾': 'でんしょく', '光る': 'ひかる', '心': 'こころ', '寒い': 'さむい', '帰りたくない': 'かえりたくない', '2003年': 'にせんさんねん', '発売': 'はつばい', 'ストリーミング': 'ストリーミング', '1億回': 'いちおくかい', '空から降る': 'そらからふる', '白いもの': 'しろいもの', '花': 'はな', '漢字2つ': 'かんじふたつ', 'ひらがな1文字': 'ひらがないちもじ', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n天気予報は、今夜ぐっと冷えこむ。それでも、出かける約束をした。主人公は、恋人ができたばかりの女性。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '冬うた'],
  },
});
applyQuizCards({ answer: '雪の華', info: '中島美嘉｜2003年', answerSize: 150, kind: '曲' });
