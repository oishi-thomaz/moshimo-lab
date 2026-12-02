import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #178 007／カジノ・ロワイヤル（映画・イギリス・アメリカ・チェコ・2006年製作・144分。Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/007-kazinorowaiyaru（「007／カジノ・ロワイヤル」は Amazon Prime Video, Amazon Prime Video with Ads で配信中です。
//   U-NEXT・FOD はレンタル）で2026/12/02確認。Filmarks 3.9・レビュー76,739件 filmarks.com/movies/3441）
// 確かめた事実（2026/12/02）：
//   ・映画.com eiga.com/movie/33783 ：6代目ジェームズ・ボンドにシリーズ初となる金髪碧眼のダニエル・クレイグを迎え、イアン・フレミングによる最初の原作を元に
//     ジェームズ・ボンドが007になるまでを描くシリーズ第21作。2006年製作／144分／イギリス・アメリカ・チェコ合作。劇場公開日 2006年12月1日
//   ・ジョルダン movie.jorudan.co.jp/film/37138 ：若かりし日のジェームズ・ボンドが、美しい女パートナーと共に、テロリストへの資金援助組織とその背後の黒幕へと迫るスパイ・サスペンス
//   ・シネマトゥデイ cinematoday.jp/page/A0001989 ：ボンドが殺しのライセンスを取得する前のエピソードから、国際テロネットワークの壊滅を命じられる初任務のいきさつ。
//     モンテネグロのカジノ・ロワイヤルで高額の賭け金が動くポーカー対決に挑む（相手の資金を断つため）。世界中のテロリスト相手に資金洗浄を行う男。
//     巨額の公金を使うボンドのお目付け役として派遣された、財務省の美人職員
// 構成（ヒント6段）：1 ある男が、殺しを許された資格を手にした・命じられたのは、テロ組織をつぶすこと → 2 主人公は、まだ駆け出しの諜報員・標的は、テロリストのお金を動かす男
//   → 3 舞台は、ヨーロッパの豪華なカジノ・大金が動く、ポーカーの勝負 → 4 見張り役は、財務省から来た女性・ねらいは、相手の資金を断つこと
//   → 5 2006年の、イギリス・アメリカ映画・シリーズ21作目、6代目の主人公 → 6 決め手：コードネームは、ダブルオーで始まる番号・タキシードで、カードの勝負にいどむスパイ
// 結末・裏切りや勝負の結果は言わない。登場人物の名前・国名・カジノの名前は出さない。俳優の顔・ポスター・ロゴ・銃口のオープニングや有名な場面の構図
//   （工事現場の追跡・海から上がる場面）は使わない。銃は出さない。人は汎用の3D
const S = quizStage({ bg: '#14161e', floor: '#2a2a30', fogNear: 30, fogFar: 130 });
const qs = S.scene;
const R = rng(17810);

const SPY = { skin: '#f1c9a5', hair: '#c8a060', shirt: '#1a1c22', pants: '#1a1c22', tie: true };
const BOSS = { skin: '#e8d0b8', hair: '#d8d8d8', shirt: '#3a3a42', pants: '#2a2a30', long: true, skirt: true };
const BANKER = { skin: '#e0c0a0', hair: '#1a1410', shirt: '#2a2a30', pants: '#2a2a30', tie: true };
const AGENT = { skin: '#f4d3b5', hair: '#1a1410', shirt: '#2a2e3a', pants: '#2a2e3a', long: true, skirt: true };
const GUESTS = [{ skin: '#e0b08a', hair: '#8a8a8a', shirt: '#1a1a1e', pants: '#1a1a1e', tie: true }, { skin: '#f1c9a5', hair: '#6a3a2a', shirt: '#8a2a3a', pants: '#8a2a3a', long: true, skirt: true }, { skin: '#d9a57c', hair: '#1a1a22', shirt: '#1a1a1e', pants: '#1a1a1e', tie: true }, { skin: '#f4d3b5', hair: '#c8a060', shirt: '#2a4a7a', pants: '#2a4a7a', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, -d / 2 + 2); qs.add(fl); const wl = box(w, 7, 0.2, mat(wall)); wl.position.set(x, 3.5, -d + 2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 7, d, mat(wall)); sw.position.set(x + s * w / 2, 3.5, -d / 2 + 2); qs.add(sw); } const ce = box(w, 0.2, d, mat('#101014')); ce.position.set(x, 5.0, -d / 2 + 2); qs.add(ce); }
function chips(x, y, z, n, c) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 14), mat(c)); ch.position.y = i * 0.027; g.add(ch); } g.position.set(x, y, z); qs.add(g); return g; }
function card(x, y, z, ry = 0) { const c = box(0.14, 0.005, 0.2, mat('#fbfaf6')); c.position.set(x, y, z); c.rotation.y = ry; qs.add(c); return c; }
function pokerTable(x, z) { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.1, 32), mat('#1e6a3a')); top.scale.z = 0.62; top.position.y = 0.78; g.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.07, 8, 40), mat('#4a2a1a')); rim.rotation.x = Math.PI / 2; rim.scale.y = 0.62; rim.position.y = 0.83; g.add(rim);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 0.75, 12), mat('#3a2218')); leg.position.y = 0.38; g.add(leg); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 夜の司令室（x=20）。灰色の髪の女性の上司が、黒いファイルを手わたす → 壁の地図に赤い印が広がる ----------
const AX = 20;
room(AX, 8, 7, '#22262e', '#2a2c32');
const DESK1 = box(2.4, 0.1, 1.0, mat('#3a2a22')); DESK1.position.set(AX, 0.8, -2.6); qs.add(DESK1); { const fr = box(2.4, 0.75, 0.1, mat('#2a1e18')); fr.position.set(AX, 0.4, -3.05); qs.add(fr); }
const LAMP1 = new THREE.PointLight('#ffd8a0', 3, 6); LAMP1.position.set(AX - 0.6, 2.0, -2.4); qs.add(LAMP1);
const MAP1 = box(4.2, 2.2, 0.04, gl('#3a5a7a')); MAP1.position.set(AX, 2.8, -4.88); qs.add(MAP1);
for (let i = 0; i < 6; i++) { const ld = new THREE.Mesh(new THREE.CircleGeometry(0.3 + R() * 0.4, 7), mat('#4a5a5a')); ld.material = gl('#7a9a8a'); ld.position.set(AX - 1.6 + i * 0.65, 2.6 + (R() - 0.5) * 1.2, -4.85); ld.scale.y = 0.6; qs.add(ld); }
const DOTS1 = []; for (let i = 0; i < 7; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), gl('#e2384a')); d.position.set(AX - 1.7 + R() * 3.4, 2.0 + R() * 1.6, -4.84); qs.add(d); DOTS1.push(d); }
const BOSS1 = person(BOSS, AX, -3.5, 0);
const SPY1 = person(SPY, AX - 0.2, -1.6, Math.PI);
const FILE1 = new THREE.Group(); { const f = box(0.34, 0.02, 0.46, mat('#1a1a1e')); FILE1.add(f); const st = box(0.12, 0.005, 0.12, mat('#c82a3a')); st.position.set(0.06, 0.013, 0.1); FILE1.add(st); } qs.add(FILE1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tLicense = tag('ある男が、殺しを許された資格を手にした', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tLicense);
const tOrder = tag('命じられたのは、テロ組織をつぶすこと', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tOrder);

// ---------- 2段目. 雨の夜の港（x=70）。コートの若い男が歩く → 窓の向こう、札束のケースを並べる黒い服の男 ----------
const BX = 70;
{ const fl = box(30, 0.04, 30, mat('#2a2e36')); fl.position.set(BX, 0.02, -8); qs.add(fl); const sea = box(30, 0.05, 20, mat('#1a2a3a')); sea.position.set(BX, -0.3, -24); qs.add(sea);
  for (let i = 0; i < 5; i++) { const ct = box(2.4, 2.4, 5, mat(['#8a3a2a', '#2a5a7a', '#6a6a3a'][i % 3])); ct.position.set(BX + (i % 2 ? 4 : -4), 1.2, -4 - i * 3); qs.add(ct); }
  for (let i = 0; i < 4; i++) { const lp = box(0.1, 4, 0.1, mat('#4a4a52')); lp.position.set(BX + 1.8, 2, -2 - i * 5); qs.add(lp); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), gl('#ffd88a')); bl.position.set(BX + 1.8, 4.05, -2 - i * 5); qs.add(bl); } }
const RAIN2 = []; for (let i = 0; i < 40; i++) { const d = box(0.012, 0.3, 0.012, gl('#9ab8e0', 0.6)); qs.add(d); RAIN2.push(d); }
const SPY2 = person({ ...SPY, shirt: '#3a3630', pants: '#2a2a30' }, BX, -6, 0);
const L2 = new THREE.PointLight('#ffd88a', 2.5, 10); L2.position.set(BX + 1.8, 3.6, -5); qs.add(L2);
const BR = BX + 16; // 窓の中の部屋
room(BR, 6, 6, '#3a2a24', '#4a3a30');
const BANK2 = person(BANKER, BR, -2.8, 0); sit(BANK2); { const ch = box(0.6, 0.5, 0.6, mat('#2a1a14')); ch.position.set(BR, 0.25, -2.85); qs.add(ch); }
const TBL2 = box(2.2, 0.08, 1.0, mat('#3a2218')); TBL2.position.set(BR, 0.78, -1.9); qs.add(TBL2);
const CASES2 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const c = box(0.6, 0.06, 0.4, mat('#2a2a2e')); g.add(c); for (let j = 0; j < 6; j++) { const b = box(0.16, 0.06, 0.08, mat('#7aa06a')); b.position.set(-0.2 + (j % 3) * 0.2, 0.06, -0.08 + Math.floor(j / 3) * 0.16); g.add(b); } g.position.set(BR - 0.7 + i * 0.7, 0.85, -1.8); qs.add(g); CASES2.push(g); }
const L2b = new THREE.PointLight('#ffc070', 2.5, 6); L2b.position.set(BR, 2.4, -1.2); qs.add(L2b);
const tRookie = tag('主人公は、まだ駆け出しの諜報員', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tRookie);
const tTarget = tag('標的は、テロリストのお金を動かす男', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tTarget);

// ---------- 3段目. 豪華なカジノ（x=130）。シャンデリア、赤いじゅうたん、緑のテーブルとチップの山 ----------
const CX = 130;
room(CX, 14, 12, '#5a2a24', '#7a1e24');
const CHAND = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2; const c = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), gl('#ffe8a0')); c.position.set(Math.cos(a) * 0.5, -Math.abs(Math.sin(a * 2)) * 0.2, Math.sin(a) * 0.5); g.add(c); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), gl('#fff4c8')); g.add(core); g.position.set(CX - 4 + i * 4, 4.3, -4); qs.add(g); CHAND.push(g); const pl = new THREE.PointLight('#ffd890', 2.4, 9); pl.position.set(CX - 4 + i * 4, 3.8, -4); qs.add(pl); }
for (let i = 0; i < 6; i++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 5, 12), mat('#d8c8a0')); col.position.set(CX - 6 + (i % 2) * 12, 2.5, -1 - Math.floor(i / 2) * 3.5); qs.add(col); }
const TABLE3 = pokerTable(CX, -3.2);
const STACK3 = []; for (let i = 0; i < 6; i++) STACK3.push(chips(CX - 0.6 + i * 0.24, 0.85, -3.2 + (i % 2) * 0.2, 4 + (i * 3) % 9, ['#c82a3a', '#1a1a1e', '#2a5ac8', '#e8e4da'][i % 4]));
const PLAY3 = GUESTS.map((o, i) => { const a = i / 4 * Math.PI * 2 + Math.PI / 4; const p = person(o, CX + Math.cos(a) * 1.75, -3.2 + Math.sin(a) * 1.1, Math.atan2(-Math.cos(a), -Math.sin(a) * 0.62)); sit(p); return p; });
const tCasino = tag('舞台は、ヨーロッパの豪華なカジノ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCasino);
const tPoker = tag('大金が動く、ポーカーの勝負', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tPoker);

// ---------- 4段目. 夜の列車の個室（x=180）。書類のケースを持った黒髪の女性が向かいに座る → テーブルに積まれるチップ ----------
const DX = 180;
room(DX, 4, 5, '#4a3226', '#3a2a22');
{ const win = box(0.05, 1.2, 2.2, gl('#1a2a44')); win.position.set(DX - 1.88, 1.9, -0.6); qs.add(win); for (let i = 0; i < 6; i++) { const l = box(0.03, 0.08, 0.3, gl('#ffd88a')); l.position.set(DX - 1.85, 1.6 + (i % 3) * 0.3, -1.4 + i * 0.35); qs.add(l); }
  const tb = box(0.9, 0.06, 0.6, mat('#e8e0d0')); tb.position.set(DX - 1.3, 0.8, -0.6); qs.add(tb);
  for (const z of [-1.6, 0.4]) { const st = box(1.0, 0.45, 0.7, mat('#6a2a2a')); st.position.set(DX - 1.1, 0.23, z); qs.add(st); const bk = box(1.0, 1.0, 0.15, mat('#6a2a2a')); bk.position.set(DX - 1.1, 0.9, z + (z < 0 ? -0.35 : 0.35)); qs.add(bk); } }
const AGENT4 = person(AGENT, DX - 1.15, -1.6, 0); sit(AGENT4, -0.2);
const SPY4 = person(SPY, DX - 1.15, 0.4, Math.PI); sit(SPY4, -0.2);
const CASE4 = box(0.5, 0.35, 0.12, mat('#3a2a1e')); CASE4.position.set(DX - 0.5, 0.65, -1.55); qs.add(CASE4);
const L4 = new THREE.PointLight('#ffd8a0', 2.5, 5); L4.position.set(DX - 0.6, 2.2, -0.6); qs.add(L4);
const TBL4 = pokerTable(DX + 30, -2); const CH4 = []; for (let i = 0; i < 5; i++) CH4.push(chips(DX + 29.5 + i * 0.25, 0.85, -2 + (i % 2) * 0.15, 14, ['#c82a3a', '#1a1a1e', '#2a5ac8', '#e8e4da', '#c82a3a'][i]));
const L4b = new THREE.PointLight('#ffd890', 3, 6); L4b.position.set(DX + 30, 2.4, -1.4); qs.add(L4b);
const tWatch = tag('見張り役は、財務省から来た女性', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tWatch);
const tAim = tag('ねらいは、相手の資金を断つこと', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tAim);

// ---------- 5段目. 夜の居間のテレビ（x=250）。数字の札 21 ----------
const EX = 250;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(8, 8, 0.2, mat('#2e2a34')); wl.position.set(EX, 4, -5.2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 8, 7, mat('#2a2630')); sw.position.set(EX + s * 4, 4, -2); qs.add(sw); } const ce = box(8, 0.2, 7, mat('#141418')); ce.position.set(EX, 4.5, -2); qs.add(ce);
  const sofa = box(2.6, 0.5, 0.9, mat('#3a3a5a')); sofa.position.set(EX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(EX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#3a6a5a' })); SCR5.position.set(EX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(EX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#a0e0c0', 3, 8); L5.position.set(EX, 1.6, -3.8); qs.add(L5);
const N21 = tag('21', { size: 96, w: 200, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.6 }); qs.add(N21);
const t2006 = tag('2006年の、イギリス・アメリカ映画', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2006);
const tSix = tag('シリーズ21作目、6代目の主人公', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tSix);

// ---------- 6段目. カジノのテーブル（x=130 を使い回し）→ タキシードの男の手元のカード ----------
const SPY6 = person(SPY, CX, -2.0, Math.PI); sit(SPY6);
const CARDS6 = [card(CX - 0.09, 0.84, -2.55, 0.15), card(CX + 0.09, 0.845, -2.55, -0.12)];
const MY6 = chips(CX + 0.4, 0.85, -2.6, 12, '#1a1a1e');
const tCode = tag('コードネームは、ダブルオーで始まる番号', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCode);
const tTux = tag('タキシードで、カードの勝負にいどむスパイ', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTux);

// ---------- shots ----------
const ALL = [tLicense, tOrder, tRookie, tTarget, tCasino, tPoker, tWatch, tAim, t2006, tSix, tCode, tTux, Q1, N21];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SPY6.visible = false; CARDS6.forEach(c => c.visible = false); MY6.visible = false; }

function shotFile(t, quiz = 0) { // 1段目 0〜9：ある男が、殺しを許された資格を手にした。命じられたのは、テロ組織をつぶすこと（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.6, '#05060a');
  const map = !quiz && t > 4.6; const k = quiz ? 2.0 : t;
  const give = ease(clamp(k / 2.0)); BOSS1.userData.arms[0].rotation.x = -1.2 * (1 - give * 0.3); SPY1.userData.arms[1].rotation.x = -1.2 * give;
  BOSS1.updateMatrixWorld(); BOSS1.userData.arms[0].localToWorld(FILE1.position.set(0, -0.66, 0.14)); if (give > 0.6) FILE1.position.z = lerp(FILE1.position.z, -2.0, (give - 0.6) / 0.4);
  DOTS1.forEach((d, i) => { d.visible = map ? t - 4.6 > i * 0.35 : quiz ? true : false; d.scale.setScalar(1 + Math.sin(t * 5 + i) * 0.15); });
  Q1.position.set(AX - 0.9, 2.3, -3.3); Q1.userData.pop(0);
  const u = ease(t / 4.6);
  if (!map) look(AX + lerp(1.6, 1.4, u), lerp(1.8, 1.75, u), lerp(-0.6, -1.0, u), AX - 0.1, 1.45, -2.6, 56);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(-0.4, -0.2, v), lerp(2.4, 2.6, v), lerp(0.4, -0.4, v), AX, 2.7, -4.9, 58); }
  pin(tLicense, 1.0); pin(tOrder, 1.0);
  if (!quiz) { tLicense.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tLicense.visible = false; tOrder.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotPort(t) { // 2段目 9〜17：主人公は、まだ駆け出しの諜報員。標的は、テロリストのお金を動かす男
  base(); lift(0); const room2 = t > 4.3;
  if (!room2) { S.aim(BX, -6); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.55, '#05070c');
    SPY2.position.set(BX, 0, -9 + t * 0.9); SPY2.rotation.y = 0; poseWalk(SPY2, t * 6, 0.8);
    RAIN2.forEach((d, i) => { d.visible = true; d.position.set(BX - 2.5 + (i % 10) * 0.55, 3.6 - ((t * 5 + i * 0.29) % 3.6), SPY2.position.z + 1.4 - Math.floor(i / 10) * 0.9); });
    const u = ease(t / 4.3); look(BX + lerp(0.8, 0.6, u), lerp(1.7, 1.6, u), SPY2.position.z + lerp(3.4, 3.0, u), BX, 1.4, SPY2.position.z, 56); }
  else { S.aim(BR, -2); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.6, '#05060a'); RAIN2.forEach(d => d.visible = false);
    const v = ease(clamp((t - 4.3) / 3.7)); CASES2.forEach((c, i) => { c.visible = t - 4.3 > i * 0.6; });
    BANK2.userData.arms.forEach(a => a.rotation.x = -1.0); BANK2.userData.head.rotation.x = 0.3;
    look(BR + lerp(0.6, 0.3, v), lerp(2.2, 2.1, v), lerp(1.2, 0.6, v), BR, 1.1, -2.4, 56); }
  pin(tRookie, 1.0); pin(tTarget, 1.0);
  tRookie.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRookie.visible = false; tTarget.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCasino(t) { // 3段目 17〜25：舞台は、ヨーロッパの豪華なカジノ。大金が動く、ポーカーの勝負
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.8;
  CHAND.forEach((c, i) => c.rotation.y = t * 0.2 + i);
  PLAY3.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -1.0); p.userData.head.rotation.x = 0.25; });
  const near = t > 4.3;
  STACK3.forEach((s, i) => { s.position.x = CX - 0.6 + i * 0.24 + (near ? Math.sin(t * 2 + i) * 0.01 : 0); });
  const u = ease(t / 4.3);
  if (!near) look(CX + lerp(-0.8, 0.0, u), lerp(2.8, 2.6, u), lerp(1.8, 1.0, u), CX, 1.4, -4, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.6, 0.3, v), lerp(1.7, 1.55, v), lerp(-1.0, -1.6, v), CX, 0.9, -3.2, 54); }
  pin(tCasino, 1.0); pin(tPoker, 1.0);
  tCasino.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCasino.visible = false; tPoker.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTrain(t) { // 4段目 25〜33：見張り役は、財務省から来た女性。ねらいは、相手の資金を断つこと
  base(); lift(0); const chipsOn = t > 4.3;
  if (!chipsOn) { S.aim(DX, -1); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.5, '#05060a'); AGENT4.userData.head.rotation.y = Math.sin(t * 0.8) * 0.1; AGENT4.userData.arms.forEach(a => a.rotation.x = -0.8);
    const u = ease(t / 4.3); look(DX + lerp(-0.4, -0.5, u), lerp(1.75, 1.7, u), lerp(0.9, 0.6, u), DX - 1.15, 1.35, -1.6, 54); }
  else { S.aim(DX + 30, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.85, '#05060a'); const v = ease(clamp((t - 4.3) / 3.7));
    CH4.forEach((c, i) => { const n = Math.min(14, Math.floor((t - 4.3) * 5) + i); c.children.forEach((m, j) => m.visible = j < n); });
    look(DX + 30 + lerp(0.2, 0.0, v), lerp(1.5, 1.4, v), lerp(-0.6, -0.9, v), DX + 30, 0.95, -2, 52); }
  pin(tWatch, 1.0); pin(tAim, 1.0);
  tWatch.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWatch.visible = false; tAim.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2006年の、イギリス・アメリカ映画。シリーズ21作目、6代目の主人公
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#020204');
  SCR5.material.color.setHSL(0.42, 0.35, 0.35 + Math.sin(t * 3.1) * 0.06); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  N21.position.set(EX, 2.75, -4.4); N21.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.3, 0.3, u), 1.9, lerp(1.8, 0.8, u), EX, 2.0, -4.8, 62);
  pin(t2006, 1.0); pin(tSix, 1.0);
  t2006.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2006.visible = false; tSix.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTux(t) { // 6段目 42〜49（決め手）：コードネームは、ダブルオーで始まる番号。タキシードで、カードの勝負にいどむスパイ
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.8;
  SPY6.visible = true; CARDS6.forEach(c => c.visible = true); MY6.visible = true; PLAY3.forEach((p, i) => p.visible = i !== 2 && i !== 3);
  SPY6.userData.arms.forEach(a => a.rotation.x = -1.05); SPY6.userData.head.rotation.x = 0.15;
  const two = t > 3.6;
  CARDS6[1].rotation.z = two ? 0 : 0; CARDS6.forEach((c, i) => c.position.y = 0.84 + (two ? ease(clamp((t - 3.8) / 0.4)) * 0.0 : 0));
  const u = ease(t / 3.6);
  if (!two) look(CX + lerp(0.2, 0.1, u), lerp(1.6, 1.55, u), lerp(-4.4, -4.1, u), CX, 1.45, -2.0, 52);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(CX + lerp(0.5, 0.35, v), lerp(1.5, 1.4, v), lerp(-3.7, -3.5, v), CX, 0.9, -2.45, 52); }
  pin(tCode, 1.0); pin(tTux, 1.0);
  if (!two) tCode.userData.pop((t - 0.3) / 0.35); else tTux.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（司令室に戻る）
  shotFile(2.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotFile(t, 0) },
  { a: 9, b: 17, f: shotPort },
  { a: 17, b: 25, f: shotCasino },
  { a: 25, b: 33, f: shotTrain },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotTux },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, 'ある男が、殺しを許された<br>資格を手にした。'],
  [5.6, 9.0, '命じられたのは、<br>テロ組織をつぶすこと。'],
  [9.2, 13.2, '主人公は、<br>まだ駆け出しの諜報員。'],
  [13.2, 17.0, '標的は、テロリストの<br>お金を動かす男。'],
  [17.2, 21.0, '舞台は、<br>ヨーロッパの豪華なカジノ。'],
  [21.0, 25.0, '大金が動く、<br>ポーカーの勝負。'],
  [25.2, 29.0, '見張り役は、<br>財務省から来た女性。'],
  [29.0, 33.0, 'ねらいは、<br>相手の資金を断つこと。'],
  [33.2, 37.4, '2006年の、<br>イギリス・アメリカ映画。'],
  [37.4, 41.8, 'シリーズ21作目。<br>6代目の主人公。'],
  [42.2, 45.4, 'コードネームは、<br>ダブルオーで始まる番号。'],
  [45.4, 49.0, 'タキシードで、<br>カードの勝負にいどむスパイ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ダブルオーセブン<br>カジノ・ロワイヤル。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q178', v2: true, answer: '007／カジノ・ロワイヤル',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 17810,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.4], [5.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ダブルオーセブン': 'ダブルオーセブン', 'カジノ・ロワイヤル': 'カジノロワイヤル', '殺しを許された': 'ころしをゆるされた', '資格': 'しかく', '手にした': 'てにした', '命じられた': 'めいじられた', 'テロ組織': 'テロそしき', '主人公': 'しゅじんこう', '駆け出し': 'かけだし', '諜報員': 'ちょうほういん', '標的': 'ひょうてき', 'お金': 'おかね', '動かす男': 'うごかすおとこ', '舞台': 'ぶたい', '豪華': 'ごうか', '大金': 'たいきん', '動く': 'うごく', '勝負': 'しょうぶ', '見張り役': 'みはりやく', '財務省': 'ざいむしょう', '来た女性': 'きたじょせい', '相手': 'あいて', '資金': 'しきん', '断つ': 'たつ', '2006年': 'にせんろくねん', 'アメリカ映画': 'アメリカえいが', '21作目': 'にじゅういっさくめ', '6代目': 'ろくだいめ', '番号': 'ばんごう', '始まる': 'はじまる', 'いどむ': 'いどむ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nある男が、殺しを許された資格を手にした。命じられたのは、テロ組織をつぶすこと。主人公は、まだ駆け出しの諜報員。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', '映画好き', '洋画', 'スパイ映画'],
  },
});
applyQuizCards({ answer: '007／<br>カジノ・ロワイヤル', info: 'Prime Video｜映画・144分', answerSize: 100 });
